import { menuService } from "./menu.service.js";

export async function listMenuItems(_req, res, next) {
  try {
    res.json(await menuService.list());
  } catch (error) {
    next(error);
  }
}

export async function listCategories(_req, res, next) {
  try {
    res.json(await menuService.listCategories());
  } catch (error) {
    next(error);
  }
}

export async function listMenuIngredients(_req, res, next) {
  try {
    res.json(await menuService.listIngredients());
  } catch (error) {
    next(error);
  }
}

export async function createMenuItem(req, res, next) {
  try {
    res.status(201).json(await menuService.create(req.body));
  } catch (error) {
    next(error);
  }
}

export async function updateMenuItem(req, res, next) {
  try {
    res.json(await menuService.update(Number(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}

export async function deleteMenuItem(req, res, next) {
  try {
    res.json(await menuService.remove(Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}
