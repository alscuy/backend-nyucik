import { Response } from "express";
import { pool, query, queryOne } from "../config/database";
import { success, fail } from "../utils/response";
import { notFound } from "../utils/http-error";
import { employeeSchema } from "../validators";
import { AuthRequest } from "../middlewares/auth.middleware";

export const listEmployees = async (_req: AuthRequest, res: Response) => {
  const rows = await query("SELECT * FROM employees ORDER BY is_ready DESC, name ASC");
  return success(res, rows, "Employees fetched", 200);
};

export const createEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const data = employeeSchema.parse(req.body);
    const result: any = await pool.query(
      `INSERT INTO employees (name, position, phone, is_ready) VALUES (?, ?, ?, ?)`,
      [data.name, data.position, data.phone, data.is_ready]
    );
    const employee: any = await queryOne("SELECT * FROM employees WHERE id = ?", [result[0].insertId]);
    return success(res, employee, "Employee added", 201);
  } catch (err: any) {
    if (err.name === "ZodError") return fail(res, err.errors.map((issue: any) => issue.message).join(", "), 400);
    console.error(err);
    return fail(res);
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const existing: any = await queryOne("SELECT * FROM employees WHERE id = ?", [req.params.id]);
    if (!existing) return notFound("Employee not found");

    const data = employeeSchema.partial().parse(req.body);

    const fields: string[] = [];
    const values: unknown[] = [];
    for (const [key, val] of Object.entries(data)) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
    if (fields.length === 0) return fail(res, "No changes provided", 400);

    values.push(req.params.id);
    await pool.query(`UPDATE employees SET ${fields.join(", ")} WHERE id = ?`, values);

    const updated: any = await queryOne("SELECT * FROM employees WHERE id = ?", [req.params.id]);
    return success(res, updated, "Employee updated");
  } catch (err: any) {
    if (err.name === "ZodError") return fail(res, err.errors.map((issue: any) => issue.message).join(", "), 400);
    console.error(err);
    return fail(res);
  }
};

export const deleteEmployee = async (req: AuthRequest, res: Response) => {
  const existing: any = await queryOne("SELECT id FROM employees WHERE id = ?", [req.params.id]);
  if (!existing) return notFound("Employee not found");
  await pool.query("DELETE FROM employees WHERE id = ?", [req.params.id]);
  return success(res, null, "Employee deleted");
};
