import { paymentsService } from "./payments.service.js";

export async function payOrder(req, res, next) {
  try {
    res.status(201).json(await paymentsService.pay(req.user.id, req.body));
  } catch (error) {
    next(error);
  }
}
