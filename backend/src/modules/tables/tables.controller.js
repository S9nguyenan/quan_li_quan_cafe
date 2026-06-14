import { tablesService } from "./tables.service.js";

export async function listTables(_req, res, next) {
  try {
    res.json(await tablesService.list());
  } catch (error) {
    next(error);
  }
}

export async function createTable(req, res, next) {
  try {
    res.status(201).json(await tablesService.create(req.body));
  } catch (error) {
    next(error);
  }
}

export async function updateTable(req, res, next) {
  try {
    res.json(await tablesService.update(Number(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}

export async function deleteTable(req, res, next) {
  try {
    res.json(await tablesService.remove(Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}
