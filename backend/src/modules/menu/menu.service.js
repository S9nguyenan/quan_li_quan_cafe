import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const moneySchema = z.union([z.string(), z.number()]).transform((value) => {
  if (typeof value === "number") {
    return value;
  }

  const normalized = value.replace(/\./g, "").replace(/,/g, ".").trim();
  const numberValue = Number(normalized);
  return Number.isFinite(numberValue) ? numberValue : Number.NaN;
});

const sizeSchema = z.object({
  label: z.string().trim().min(1),
  priceAdd: moneySchema.default(0)
});

const optionGroupSchema = z.object({
  name: z.string().trim().min(1),
  choices: z.array(z.string().trim().min(1)).default([])
});

const recipeSchema = z.object({
  ingredientId: z.coerce.number().int().positive(),
  quantity: moneySchema.refine((value) => value > 0, "So luong nguyen lieu phai lon hon 0.")
});

const menuItemSchema = z.object({
  name: z.string().trim().min(1, "Tên món không được để trống."),
  category: z.string().trim().min(1, "Danh mục không được để trống."),
  description: z.string().trim().optional().or(z.literal("")),
  price: moneySchema.refine((value) => value > 0, "Giá món phải lớn hơn 0."),
  imageUrl: z.string().trim().url("Link ảnh không hợp lệ.").optional().or(z.literal("")),
  active: z.boolean().default(true),
  sizes: z.array(sizeSchema).default([]),
  optionGroups: z.array(optionGroupSchema).default([]),
  recipes: z.array(recipeSchema).default([])
});

const updateMenuItemSchema = menuItemSchema.partial();

function decimal(value) {
  return new Prisma.Decimal(value || 0);
}

function getStockInfo(item) {
  if (!item.recipes.length) {
    return {
      availableQuantity: null,
      stockStatus: "not_configured"
    };
  }

  const availableQuantity = item.recipes.reduce((currentMin, recipe) => {
    const requiredQuantity = Number(recipe.quantity);
    const stock = Number(recipe.ingredient?.stock ?? 0);
    const ingredientAvailable = requiredQuantity > 0 ? Math.floor(stock / requiredQuantity) : 0;

    return Math.min(currentMin, ingredientAvailable);
  }, Number.POSITIVE_INFINITY);

  return {
    availableQuantity,
    stockStatus: availableQuantity <= 0 ? "out" : availableQuantity <= 5 ? "low" : "ok"
  };
}

function toClientMenuItem(item) {
  const stockInfo = getStockInfo(item);

  return {
    id: item.id,
    name: item.name,
    category: item.category?.name ?? "",
    price: Number(item.price),
    imageUrl: item.imageUrl ?? "",
    description: item.description ?? "",
    active: item.isActive,
    sizes: item.sizes.map((size) => ({
      id: size.id,
      label: size.label,
      priceAdd: Number(size.priceAdd)
    })),
    optionGroups: item.optionGroups.map((group) => ({
      id: group.id,
      name: group.name,
      choices: group.choices.map((choice) => choice.name)
    })),
    recipes: item.recipes.map((recipe) => ({
      id: recipe.id,
      ingredientId: recipe.ingredientId,
      ingredientName: recipe.ingredient?.name ?? "",
      unit: recipe.ingredient?.unit ?? "",
      quantity: Number(recipe.quantity),
      stock: Number(recipe.ingredient?.stock ?? 0)
    })),
    ...stockInfo,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt
  };
}

function menuInclude() {
  return {
    category: true,
    sizes: { orderBy: { sortOrder: "asc" } },
    optionGroups: {
      orderBy: { sortOrder: "asc" },
      include: { choices: { orderBy: { sortOrder: "asc" } } }
    },
    recipes: {
      orderBy: { id: "asc" },
      include: { ingredient: true }
    }
  };
}

async function getCategoryId(tx, categoryName) {
  const category = await tx.category.upsert({
    where: { name: categoryName },
    update: {},
    create: { name: categoryName }
  });

  return category.id;
}

function buildCustomizationData(data) {
  return {
    sizes: {
      create: (data.sizes ?? []).map((size, index) => ({
        label: size.label,
        priceAdd: decimal(size.priceAdd),
        sortOrder: index
      }))
    },
    optionGroups: {
      create: (data.optionGroups ?? []).map((group, groupIndex) => ({
        name: group.name,
        sortOrder: groupIndex,
        choices: {
          create: group.choices.map((choice, choiceIndex) => ({
            name: choice,
            sortOrder: choiceIndex
          }))
        }
      }))
    },
    recipes: {
      create: (data.recipes ?? []).map((recipe) => ({
        ingredientId: recipe.ingredientId,
        quantity: decimal(recipe.quantity)
      }))
    }
  };
}

export const menuService = {
  async list() {
    const items = await prisma.menuItem.findMany({
      where: { isActive: true },
      include: menuInclude(),
      orderBy: { name: "asc" }
    });

    return items.map(toClientMenuItem);
  },

  async listCategories() {
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    return categories.map((category) => category.name);
  },

  async listIngredients() {
    const ingredients = await prisma.ingredient.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" }
    });

    return ingredients.map((ingredient) => ({
      id: ingredient.id,
      name: ingredient.name,
      unit: ingredient.unit,
      stock: Number(ingredient.stock)
    }));
  },

  async create(payload) {
    const data = menuItemSchema.parse(payload);

    return prisma.$transaction(async (tx) => {
      const categoryId = await getCategoryId(tx, data.category);
      const item = await tx.menuItem.create({
        data: {
          name: data.name,
          description: data.description || null,
          price: decimal(data.price),
          imageUrl: data.imageUrl || null,
          isActive: data.active,
          categoryId,
          ...buildCustomizationData(data)
        },
        include: menuInclude()
      });

      return toClientMenuItem(item);
    });
  },

  async update(id, payload) {
    const data = updateMenuItemSchema.parse(payload);

    return prisma.$transaction(async (tx) => {
      const existingItem = await tx.menuItem.findUnique({ where: { id }, select: { id: true } });
      if (!existingItem) {
        throw httpError(404, "Không tìm thấy món.");
      }

      const categoryId = data.category ? await getCategoryId(tx, data.category) : undefined;

      await tx.productOptionChoice.deleteMany({
        where: { group: { productId: id } }
      });
      await tx.productOptionGroup.deleteMany({ where: { productId: id } });
      await tx.productSize.deleteMany({ where: { productId: id } });
      await tx.productRecipe.deleteMany({ where: { productId: id } });

      const item = await tx.menuItem.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description === undefined ? undefined : data.description || null,
          price: data.price === undefined ? undefined : decimal(data.price),
          imageUrl: data.imageUrl === undefined ? undefined : data.imageUrl || null,
          isActive: data.active,
          categoryId,
          ...buildCustomizationData({
            sizes: data.sizes ?? [],
            optionGroups: data.optionGroups ?? [],
            recipes: data.recipes ?? []
          })
        },
        include: menuInclude()
      });

      return toClientMenuItem(item);
    });
  },

  async remove(id) {
    const usedInOrder = await prisma.orderItem.findFirst({
      where: { menuItemId: id },
      select: { id: true }
    });

    if (usedInOrder) {
      const item = await prisma.menuItem.update({
        where: { id },
        data: { isActive: false },
        include: menuInclude()
      });

      return { mode: "deactivated", item: toClientMenuItem(item) };
    }

    await prisma.menuItem.delete({ where: { id } });
    return { mode: "deleted", id };
  }
};
