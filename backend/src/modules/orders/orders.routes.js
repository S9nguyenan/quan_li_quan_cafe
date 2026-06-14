import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import {
  addOrderItems,
  cancelOrder,
  createOrder,
  deleteOrderItem,
  getOrder,
  listOrders,
  updateOrderItem
} from "./orders.controller.js";

export const ordersRouter = Router();

ordersRouter.use(requireAuth);
ordersRouter.get("/", listOrders);
ordersRouter.get("/:id", getOrder);
ordersRouter.post("/", createOrder);
ordersRouter.post("/:id/items", addOrderItems);
ordersRouter.patch("/:id/items/:itemId", updateOrderItem);
ordersRouter.delete("/:id/items/:itemId", deleteOrderItem);
ordersRouter.patch("/:id/cancel", cancelOrder);
