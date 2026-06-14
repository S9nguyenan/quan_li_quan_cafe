import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { dashboardSummary } from "./dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth, requireRole("ADMIN"));
dashboardRouter.get("/summary", dashboardSummary);
