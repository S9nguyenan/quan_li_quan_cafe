import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { payOrder } from "./payments.controller.js";

export const paymentsRouter = Router();

paymentsRouter.use(requireAuth);
paymentsRouter.post("/", payOrder);
