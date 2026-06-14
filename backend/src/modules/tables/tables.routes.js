import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { createTable, deleteTable, listTables, updateTable } from "./tables.controller.js";

export const tablesRouter = Router();

tablesRouter.use(requireAuth);
tablesRouter.get("/", listTables);
tablesRouter.post("/", requireRole("ADMIN"), createTable);
tablesRouter.patch("/:id", requireRole("ADMIN"), updateTable);
tablesRouter.delete("/:id", requireRole("ADMIN"), deleteTable);
