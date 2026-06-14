import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import {
  createIngredient,
  createStockTransaction,
  deleteIngredient,
  listIngredients,
  listStockTransactions,
  updateIngredient
} from "./inventory.controller.js";

export const inventoryRouter = Router();

inventoryRouter.use(requireAuth, requireRole("ADMIN"));
inventoryRouter.get("/ingredients", listIngredients);
inventoryRouter.post("/ingredients", createIngredient);
inventoryRouter.patch("/ingredients/:id", updateIngredient);
inventoryRouter.delete("/ingredients/:id", deleteIngredient);
inventoryRouter.get("/transactions", listStockTransactions);
inventoryRouter.post("/transactions", createStockTransaction);
