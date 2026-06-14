import { dashboardService } from "./dashboard.service.js";

export async function dashboardSummary(req, res, next) {
  try {
    res.json(await dashboardService.summary(req.query));
  } catch (error) {
    next(error);
  }
}
