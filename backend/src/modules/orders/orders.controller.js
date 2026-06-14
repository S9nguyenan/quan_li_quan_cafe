import { ordersService } from "./orders.service.js";

export async function listOrders(_req, res, next) {
  try {
    res.json(await ordersService.list());
  } catch (error) {
    next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    res.json(await ordersService.get(Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function createOrder(req, res, next) {
  try {
    res.status(201).json(await ordersService.create(req.user.id, req.body));
  } catch (error) {
    next(error);
  }
}

export async function addOrderItems(req, res, next) {
  try {
    res.json(await ordersService.addItems(req.user.id, Number(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    res.json(await ordersService.cancel(req.user.id, Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function updateOrderItem(req, res, next) {
  try {
    res.json(
      await ordersService.updateItem(
        req.user.id,
        Number(req.params.id),
        Number(req.params.itemId),
        req.body
      )
    );
  } catch (error) {
    next(error);
  }
}

export async function deleteOrderItem(req, res, next) {
  try {
    res.json(
      await ordersService.removeItem(
        req.user.id,
        Number(req.params.id),
        Number(req.params.itemId)
      )
    );
  } catch (error) {
    next(error);
  }
}
