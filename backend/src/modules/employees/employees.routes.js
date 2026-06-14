import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  resetEmployeePassword,
  toggleEmployeeStatus,
  updateEmployee
} from "./employees.controller.js";

export const employeesRouter = Router();

employeesRouter.use(requireAuth, requireRole("ADMIN"));
employeesRouter.get("/", listEmployees);
employeesRouter.post("/", createEmployee);
employeesRouter.patch("/:id", updateEmployee);
employeesRouter.patch("/:id/toggle-status", toggleEmployeeStatus);
employeesRouter.patch("/:id/reset-password", resetEmployeePassword);
employeesRouter.delete("/:id", deleteEmployee);
