import { employeesService } from "./employees.service.js";

export async function listEmployees(_req, res, next) {
  try {
    res.json(await employeesService.list());
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(req, res, next) {
  try {
    res.status(201).json(await employeesService.create(req.body));
  } catch (error) {
    next(error);
  }
}

export async function updateEmployee(req, res, next) {
  try {
    res.json(await employeesService.update(req.user.id, Number(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}

export async function toggleEmployeeStatus(req, res, next) {
  try {
    res.json(await employeesService.toggleStatus(req.user.id, Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function resetEmployeePassword(req, res, next) {
  try {
    res.json(await employeesService.resetPassword(Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    res.json(await employeesService.remove(req.user.id, Number(req.params.id)));
  } catch (error) {
    next(error);
  }
}
