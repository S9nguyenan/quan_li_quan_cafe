import { Router } from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { employeesRouter } from "./modules/employees/employees.routes.js";
import { inventoryRouter } from "./modules/inventory/inventory.routes.js";
import { menuRouter } from "./modules/menu/menu.routes.js";
import { ordersRouter } from "./modules/orders/orders.routes.js";
import { paymentsRouter } from "./modules/payments/payments.routes.js";
import { tablesRouter } from "./modules/tables/tables.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/tables", tablesRouter);
apiRouter.use("/menu-items", menuRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/payments", paymentsRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/employees", employeesRouter);
apiRouter.use("/inventory", inventoryRouter);
