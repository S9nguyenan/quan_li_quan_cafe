import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import {
  createMenuItem,
  deleteMenuItem,
  listCategories,
  listMenuIngredients,
  listMenuItems,
  updateMenuItem
} from "./menu.controller.js";

export const menuRouter = Router();

menuRouter.use(requireAuth);
menuRouter.get("/categories", listCategories);
menuRouter.get("/ingredients", requireRole("ADMIN"), listMenuIngredients);
menuRouter.get("/", listMenuItems);
menuRouter.post("/", requireRole("ADMIN"), createMenuItem);
menuRouter.patch("/:id", requireRole("ADMIN"), updateMenuItem);
menuRouter.delete("/:id", requireRole("ADMIN"), deleteMenuItem);
