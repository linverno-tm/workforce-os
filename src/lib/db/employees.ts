import { getDb } from "@/lib/db";
import { generateEmployeeToken } from "@/lib/tokens/employee-token";
import type { EmployeeRow } from "@/lib/db/types";

export async function listEmployeesForManager(
  managerId: string
): Promise<EmployeeRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      "SELECT * FROM employees WHERE manager_id = ? ORDER BY created_at DESC"
    )
    .bind(managerId)
    .all<EmployeeRow>();
  return results ?? [];
}

export async function findEmployeeById(
  id: string
): Promise<EmployeeRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM employees WHERE id = ?")
    .bind(id)
    .first<EmployeeRow>();
  return row ?? null;
}

export async function findEmployeeByToken(
  token: string
): Promise<EmployeeRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM employees WHERE token = ?")
    .bind(token)
    .first<EmployeeRow>();
  return row ?? null;
}

export async function createEmployee(params: {
  managerId: string;
  fullName: string;
  startDate: string;
}): Promise<EmployeeRow> {
  const db = await getDb();
  const id = crypto.randomUUID();
  const token = generateEmployeeToken();
  await db
    .prepare(
      `INSERT INTO employees (id, manager_id, full_name, token, start_date)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(id, params.managerId, params.fullName, token, params.startDate)
    .run();
  const created = await findEmployeeById(id);
  if (!created) throw new Error("Xodim yaratishda xatolik");
  return created;
}

export async function setEmployeeActive(
  id: string,
  managerId: string,
  isActive: boolean
): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      "UPDATE employees SET is_active = ? WHERE id = ? AND manager_id = ?"
    )
    .bind(isActive ? 1 : 0, id, managerId)
    .run();
}
