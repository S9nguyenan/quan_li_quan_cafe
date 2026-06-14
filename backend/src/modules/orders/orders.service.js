import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const orderItemsSchema = z
  .array(
    z.object({
      menuItemId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive(),
      sizeId: z.coerce.number().int().positive().optional(),
      sizeLabel: z.string().trim().optional().or(z.literal("")),
      selectedOptions: z.record(z.string()).default({})
    })
  )
  .min(1, "Order phai co it nhat mot mon.");

const createOrderSchema = z.object({
  tableId: z.coerce.number().int().positive(),
  note: z.string().trim().optional().or(z.literal("")),
  items: orderItemsSchema
});

const addOrderItemsSchema = z.object({
  items: orderItemsSchema
});

const updateOrderItemSchema = z.object({
  quantity: z.coerce.number().int().positive()
});

function orderInclude() {
  return {
    table: true,
    user: { select: { id: true, fullName: true, role: true } },
    items: {
      include: {
        menuItem: {
          include: {
            recipes: { include: { ingredient: true } }
          }
        }
      }
    },
    payment: true
  };
}

function toClientOrder(order) {
  return {
    id: order.id,
    tableId: order.tableId,
    table: order.table
      ? {
          id: order.table.id,
          name: order.table.name,
          room: order.table.room,
          status: order.table.status?.toLowerCase()
        }
      : null,
    user: order.user,
    status: order.status?.toLowerCase(),
    totalPrice: Number(order.totalPrice),
    note: order.note ?? "",
    items: order.items.map((item) => ({
      id: item.id,
      menuItemId: item.menuItemId,
      name: item.menuItem?.name ?? "",
      quantity: item.quantity,
      sizeLabel: item.sizeLabel ?? "",
      selectedOptions: item.selectedOptions ?? {},
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal)
    })),
    payment: order.payment,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
}

async function buildOrderItems(items) {
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: items.map((item) => item.menuItemId) }, isActive: true },
    include: {
      sizes: true,
      recipes: { include: { ingredient: true } }
    }
  });

  if (menuItems.length !== new Set(items.map((item) => item.menuItemId)).size) {
    throw httpError(400, "Mot hoac nhieu mon khong hop le.");
  }

  const menuItemById = new Map(menuItems.map((item) => [item.id, item]));
  const stockConsumptionByIngredient = new Map();

  const orderItems = items.map((item) => {
    const menuItem = menuItemById.get(item.menuItemId);
    const size = item.sizeId
      ? menuItem.sizes.find((sizeItem) => sizeItem.id === item.sizeId)
      : null;

    if (item.sizeId && !size) {
      throw httpError(400, "Kich co da chon khong hop le.");
    }

    const unitPrice = menuItem.price.add(size?.priceAdd ?? new Prisma.Decimal(0));
    const lineTotal = unitPrice.mul(item.quantity);

    for (const recipe of menuItem.recipes) {
      const existingConsumption = stockConsumptionByIngredient.get(recipe.ingredientId) ?? {
        ingredient: recipe.ingredient,
        quantity: new Prisma.Decimal(0),
        productNames: new Set()
      };

      existingConsumption.quantity = existingConsumption.quantity.add(
        recipe.quantity.mul(item.quantity)
      );
      existingConsumption.productNames.add(menuItem.name);
      stockConsumptionByIngredient.set(recipe.ingredientId, existingConsumption);
    }

    return {
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      sizeLabel: size?.label ?? item.sizeLabel ?? null,
      selectedOptions: item.selectedOptions,
      unitPrice,
      lineTotal
    };
  });

  const subtotal = orderItems.reduce(
    (total, item) => total.add(item.lineTotal),
    new Prisma.Decimal(0)
  );

  return {
    orderItems,
    subtotal,
    stockConsumptions: Array.from(stockConsumptionByIngredient.entries()).map(
      ([ingredientId, consumption]) => ({
        ingredientId,
        ingredient: consumption.ingredient,
        quantity: consumption.quantity,
        productNames: Array.from(consumption.productNames)
      })
    )
  };
}

async function consumeStock(tx, userId, stockConsumptions) {
  for (const consumption of stockConsumptions) {
    const ingredient = await tx.ingredient.findUnique({
      where: { id: consumption.ingredientId }
    });

    if (!ingredient || !ingredient.isActive) {
      throw httpError(400, "Nguyen lieu trong cong thuc khong hop le.");
    }

    if (ingredient.stock.lessThan(consumption.quantity)) {
      throw httpError(
        400,
        `Khong du nguyen lieu ${ingredient.name} cho ${consumption.productNames.join(", ")}.`
      );
    }

    const beforeStock = ingredient.stock;
    const afterStock = beforeStock.sub(consumption.quantity);
    const usedQuantity = consumption.quantity.negated();

    await tx.ingredient.update({
      where: { id: ingredient.id },
      data: { stock: afterStock }
    });

    await tx.stockTransaction.create({
      data: {
        ingredientId: ingredient.id,
        userId,
        type: "CONSUME",
        quantity: usedQuantity,
        beforeStock,
        afterStock,
        note: `Tru kho khi tao order: ${consumption.productNames.join(", ")}`
      }
    });
  }
}

function buildRestoreConsumptions(orderItems) {
  const stockRestoreByIngredient = new Map();

  for (const orderItem of orderItems) {
    for (const recipe of orderItem.menuItem?.recipes ?? []) {
      const existingRestore = stockRestoreByIngredient.get(recipe.ingredientId) ?? {
        ingredient: recipe.ingredient,
        quantity: new Prisma.Decimal(0),
        productNames: new Set()
      };

      existingRestore.quantity = existingRestore.quantity.add(
        recipe.quantity.mul(orderItem.quantity)
      );
      existingRestore.productNames.add(orderItem.menuItem.name);
      stockRestoreByIngredient.set(recipe.ingredientId, existingRestore);
    }
  }

  return Array.from(stockRestoreByIngredient.entries()).map(([ingredientId, restore]) => ({
    ingredientId,
    ingredient: restore.ingredient,
    quantity: restore.quantity,
    productNames: Array.from(restore.productNames)
  }));
}

async function restoreStock(tx, userId, stockRestores) {
  for (const restore of stockRestores) {
    const ingredient = await tx.ingredient.findUnique({
      where: { id: restore.ingredientId }
    });

    if (!ingredient) {
      throw httpError(400, "Nguyen lieu trong cong thuc khong hop le.");
    }

    const beforeStock = ingredient.stock;
    const afterStock = beforeStock.add(restore.quantity);

    await tx.ingredient.update({
      where: { id: ingredient.id },
      data: { stock: afterStock }
    });

    await tx.stockTransaction.create({
      data: {
        ingredientId: ingredient.id,
        userId,
        type: "ADJUST",
        quantity: restore.quantity,
        beforeStock,
        afterStock,
        note: `Hoan kho khi huy order: ${restore.productNames.join(", ")}`
      }
    });
  }
}

export const ordersService = {
  async list() {
    const orders = await prisma.order.findMany({
      include: orderInclude(),
      orderBy: { createdAt: "desc" }
    });

    return orders.map(toClientOrder);
  },

  async get(id) {
    const order = await prisma.order.findUnique({ where: { id }, include: orderInclude() });
    if (!order) {
      throw httpError(404, "Khong tim thay order.");
    }

    return toClientOrder(order);
  },

  async create(userId, payload) {
    const data = createOrderSchema.parse(payload);

    const table = await prisma.cafeTable.findUnique({ where: { id: data.tableId } });
    if (!table) {
      throw httpError(400, "Ban khong ton tai.");
    }

    const existingOpenOrder = await prisma.order.findFirst({
      where: { tableId: data.tableId, status: "OPEN" },
      select: { id: true }
    });
    if (existingOpenOrder) {
      throw httpError(400, "Ban dang co order mo. Hay goi them mon vao order hien tai.");
    }

    const { orderItems, subtotal, stockConsumptions } = await buildOrderItems(data.items);

    return prisma.$transaction(async (tx) => {
      await consumeStock(tx, userId, stockConsumptions);

      const order = await tx.order.create({
        data: {
          tableId: data.tableId,
          userId,
          note: data.note || null,
          totalPrice: subtotal,
          items: { create: orderItems }
        },
        include: orderInclude()
      });

      await tx.cafeTable.update({
        where: { id: data.tableId },
        data: { status: "OCCUPIED" }
      });

      return toClientOrder(order);
    });
  },

  async addItems(userId, id, payload) {
    const data = addOrderItemsSchema.parse(payload);
    const existingOrder = await prisma.order.findUnique({
      where: { id },
      select: { id: true, status: true, totalPrice: true, tableId: true }
    });

    if (!existingOrder) {
      throw httpError(404, "Khong tim thay order.");
    }

    if (existingOrder.status !== "OPEN") {
      throw httpError(400, "Chi co the goi them mon cho order dang mo.");
    }

    const { orderItems, subtotal, stockConsumptions } = await buildOrderItems(data.items);

    return prisma.$transaction(async (tx) => {
      await consumeStock(tx, userId, stockConsumptions);

      await tx.orderItem.createMany({
        data: orderItems.map((item) => ({
          orderId: existingOrder.id,
          ...item
        }))
      });

      const order = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          totalPrice: existingOrder.totalPrice.add(subtotal)
        },
        include: orderInclude()
      });

      await tx.cafeTable.update({
        where: { id: existingOrder.tableId },
        data: { status: "OCCUPIED" }
      });

      return toClientOrder(order);
    });
  },

  async cancel(userId, id) {
    const existingOrder = await prisma.order.findUnique({
      where: { id },
      include: orderInclude()
    });

    if (!existingOrder) {
      throw httpError(404, "Khong tim thay order.");
    }

    if (existingOrder.status !== "OPEN") {
      throw httpError(400, "Chi co the huy order dang mo.");
    }

    const stockRestores = buildRestoreConsumptions(existingOrder.items);

    return prisma.$transaction(async (tx) => {
      await restoreStock(tx, userId, stockRestores);

      const order = await tx.order.update({
        where: { id: existingOrder.id },
        data: { status: "CANCELLED" },
        include: orderInclude()
      });

      await tx.cafeTable.update({
        where: { id: existingOrder.tableId },
        data: { status: "EMPTY" }
      });

      return toClientOrder(order);
    });
  },

  async updateItem(userId, orderId, itemId, payload) {
    const data = updateOrderItemSchema.parse(payload);
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: orderInclude()
    });

    if (!existingOrder) {
      throw httpError(404, "Khong tim thay order.");
    }

    if (existingOrder.status !== "OPEN") {
      throw httpError(400, "Chi co the sua mon trong order dang mo.");
    }

    const targetItem = existingOrder.items.find((item) => item.id === itemId);
    if (!targetItem) {
      throw httpError(404, "Khong tim thay mon trong order.");
    }

    if (data.quantity > targetItem.quantity) {
      throw httpError(400, "Hay dung chuc nang goi them mon neu muon tang so luong.");
    }

    if (data.quantity === targetItem.quantity) {
      return toClientOrder(existingOrder);
    }

    const removedQuantity = targetItem.quantity - data.quantity;
    const stockRestores = buildRestoreConsumptions([
      {
        ...targetItem,
        quantity: removedQuantity
      }
    ]);

    return prisma.$transaction(async (tx) => {
      await restoreStock(tx, userId, stockRestores);

      await tx.orderItem.update({
        where: { id: targetItem.id },
        data: {
          quantity: data.quantity,
          lineTotal: targetItem.unitPrice.mul(data.quantity)
        }
      });

      const remainingItems = existingOrder.items.map((item) =>
        item.id === targetItem.id
          ? { ...item, quantity: data.quantity, lineTotal: targetItem.unitPrice.mul(data.quantity) }
          : item
      );
      const totalPrice = remainingItems.reduce(
        (total, item) => total.add(item.lineTotal),
        new Prisma.Decimal(0)
      );

      const order = await tx.order.update({
        where: { id: existingOrder.id },
        data: { totalPrice },
        include: orderInclude()
      });

      return toClientOrder(order);
    });
  },

  async removeItem(userId, orderId, itemId) {
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: orderInclude()
    });

    if (!existingOrder) {
      throw httpError(404, "Khong tim thay order.");
    }

    if (existingOrder.status !== "OPEN") {
      throw httpError(400, "Chi co the xoa mon trong order dang mo.");
    }

    const targetItem = existingOrder.items.find((item) => item.id === itemId);
    if (!targetItem) {
      throw httpError(404, "Khong tim thay mon trong order.");
    }

    const stockRestores = buildRestoreConsumptions([targetItem]);
    const remainingItems = existingOrder.items.filter((item) => item.id !== targetItem.id);
    const shouldCancelOrder = remainingItems.length === 0;
    const totalPrice = remainingItems.reduce(
      (total, item) => total.add(item.lineTotal),
      new Prisma.Decimal(0)
    );

    return prisma.$transaction(async (tx) => {
      await restoreStock(tx, userId, stockRestores);
      await tx.orderItem.delete({ where: { id: targetItem.id } });

      const order = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          totalPrice,
          ...(shouldCancelOrder ? { status: "CANCELLED" } : {})
        },
        include: orderInclude()
      });

      if (shouldCancelOrder) {
        await tx.cafeTable.update({
          where: { id: existingOrder.tableId },
          data: { status: "EMPTY" }
        });
      }

      return toClientOrder(order);
    });
  }
};
