import { inventoryService } from "./inventory.service.js";

export async function listIngredients(_req, res, next) {
  try {
    res.json(await inventoryService.listIngredients());
  } catch (error) {
    next(error);
  }
}

export async function createIngredient(req, res, next) {
  try {
    res.status(201).json(await inventoryService.createIngredient(req.body));
  } catch (error) {
    next(error);
  }
}

export async function updateIngredient(req, res, next) {
  try {
    res.json(await inventoryService.updateIngredient(Number(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}

export async function deleteIngredient(req, res, next) {
  try {
    res.json(await inventoryService.removeIngredient(Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function listStockTransactions(_req, res, next) {
  try {
    res.json(await inventoryService.listTransactions());
  } catch (error) {
    next(error);
  }
}

export async function createStockTransaction(req, res, next) {
  try {
    res.status(201).json(await inventoryService.createTransaction(req.user.id, req.body));
  } catch (error) {
    next(error);
  }
}
