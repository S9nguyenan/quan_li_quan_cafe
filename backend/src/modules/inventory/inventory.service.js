import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const transactionTypeToPrisma = {
  import: "IMPORT",
  adjust: "ADJUST",
  consume: "CONSUME",
  IMPORT: "IMPORT",
  ADJUST: "ADJUST",
  CONSUME: "CONSUME"
};

const transactionTypeToClient = {
  IMPORT: "import",
  ADJUST: "adjust",
  CONSUME: "consume"
};

const numberSchema = z.union([z.string(), z.number()]).transform((value) => {
  if (typeof value === "number") {
    return value;
  }

  const normalized = value.replace(/\./g, "").replace(/,/g, ".").trim();
  const numberValue = Number(normalized);
  return Number.isFinite(numberValue) ? numberValue : Number.NaN;
});

const ingredientSchema = z.object({
  name: z.string().trim().min(1, "Ten nguyen lieu khong duoc de trong."),
  unit: z.string().trim().min(1, "Don vi tinh khong duoc de trong."),
  stock: numberSchema.refine((value) => value >= 0, "Ton kho khong duoc am.").default(0),
  minStock: numberSchema.refine((value) => value >= 0, "Muc canh bao khong duoc am.").default(0),
  active: z.boolean().default(true)
});

const updateIngredientSchema = ingredientSchema
  .omit({ stock: true })
  .partial();

const stockTransactionSchema = z.object({
  ingredientId: z.coerce.number().int().positive(),
  type: z.enum(["import", "adjust", "IMPORT", "ADJUST"]),
  quantity: numberSchema.refine((value) => value > 0, "So luong phai lon hon 0."),
  direction: z.enum(["increase", "decrease"]).optional(),
  note: z.string().trim().optional().or(z.literal(""))
});

function decimal(value) {
  return new Prisma.Decimal(value || 0);
}

function toClientIngredient(ingredient) {
  const stock = Number(ingredient.stock);
  const minStock = Number(ingredient.minStock);

  return {
    id: ingredient.id,
    name: ingredient.name,
    unit: ingredient.unit,
    stock,
    minStock,
    active: ingredient.isActive,
    status: stock <= 0 ? "out" : stock <= minStock ? "low" : "ok",
    createdAt: ingredient.createdAt,
    updatedAt: ingredient.updatedAt
  };
}

function toClientTransaction(transaction) {
  return {
    id: transaction.id,
    ingredientId: transaction.ingredientId,
    ingredientName: transaction.ingredient?.name ?? "",
    unit: transaction.ingredient?.unit ?? "",
    userId: transaction.userId,
    userName: transaction.user?.fullName ?? "He thong",
    type: transactionTypeToClient[transaction.type] ?? transaction.type,
    quantity: Number(transaction.quantity),
    beforeStock: Number(transaction.beforeStock),
    afterStock: Number(transaction.afterStock),
    note: transaction.note ?? "",
    createdAt: transaction.createdAt
  };
}

function getTransactionDelta(data) {
  const quantity = decimal(data.quantity);

  if (transactionTypeToPrisma[data.type] === "IMPORT") {
    return quantity;
  }

  return data.direction === "decrease" ? quantity.negated() : quantity;
}

export const inventoryService = {
  async listIngredients() {
    const ingredients = await prisma.ingredient.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" }
    });

    return ingredients.map(toClientIngredient);
  },

  async createIngredient(payload) {
    const data = ingredientSchema.parse(payload);

    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.create({
        data: {
          name: data.name,
          unit: data.unit,
          stock: decimal(data.stock),
          minStock: decimal(data.minStock),
          isActive: data.active
        }
      });

      return toClientIngredient(ingredient);
    });
  },

  async updateIngredient(id, payload) {
    const data = updateIngredientSchema.parse(payload);
    const existingIngredient = await prisma.ingredient.findUnique({ where: { id } });

    if (!existingIngredient) {
      throw httpError(404, "Khong tim thay nguyen lieu.");
    }

    const ingredient = await prisma.ingredient.update({
      where: { id },
      data: {
        name: data.name,
        unit: data.unit,
        minStock: data.minStock === undefined ? undefined : decimal(data.minStock),
        isActive: data.active
      }
    });

    return toClientIngredient(ingredient);
  },

  async removeIngredient(id) {
    const existingIngredient = await prisma.ingredient.findUnique({ where: { id } });

    if (!existingIngredient) {
      throw httpError(404, "Khong tim thay nguyen lieu.");
    }

    const ingredient = await prisma.ingredient.update({
      where: { id },
      data: { isActive: false }
    });

    return { mode: "deactivated", ingredient: toClientIngredient(ingredient) };
  },

  async listTransactions() {
    const transactions = await prisma.stockTransaction.findMany({
      include: {
        ingredient: true,
        user: { select: { id: true, fullName: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    return transactions.map(toClientTransaction);
  },

  async createTransaction(userId, payload) {
    const data = stockTransactionSchema.parse(payload);
    const type = transactionTypeToPrisma[data.type];
    const delta = getTransactionDelta(data);

    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.findUnique({
        where: { id: data.ingredientId }
      });

      if (!ingredient || !ingredient.isActive) {
        throw httpError(404, "Khong tim thay nguyen lieu.");
      }

      const beforeStock = ingredient.stock;
      const afterStock = beforeStock.add(delta);

      if (afterStock.lessThan(0)) {
        throw httpError(400, "Ton kho sau dieu chinh khong duoc am.");
      }

      const updatedIngredient = await tx.ingredient.update({
        where: { id: ingredient.id },
        data: { stock: afterStock }
      });

      const transaction = await tx.stockTransaction.create({
        data: {
          ingredientId: ingredient.id,
          userId,
          type,
          quantity: delta,
          beforeStock,
          afterStock,
          note: data.note || null
        },
        include: {
          ingredient: true,
          user: { select: { id: true, fullName: true } }
        }
      });

      return {
        transaction: toClientTransaction(transaction),
        ingredient: toClientIngredient(updatedIngredient)
      };
    });
  }
};
