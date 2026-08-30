import { getDb } from "@/lib/db";
import type { MonthlyPayrollRow } from "@/lib/db/types";
import type { PayrollResult } from "@/lib/payroll/calculate";

export async function upsertMonthlyPayroll(params: {
  employeeId: string;
  month: string;
  result: PayrollResult;
}): Promise<MonthlyPayrollRow> {
  const db = await getDb();
  const existing = await db
    .prepare(
      "SELECT id FROM monthly_payroll WHERE employee_id = ? AND month = ?"
    )
    .bind(params.employeeId, params.month)
    .first<{ id: string }>();

  const id = existing?.id ?? crypto.randomUUID();

  if (existing) {
    await db
      .prepare(
        `UPDATE monthly_payroll
         SET total_sales = ?, fixed_salary = ?, monthly_plan = ?, bonus_per_unit = ?,
             calculated_amount = ?, calculated_at = datetime('now')
         WHERE id = ?`
      )
      .bind(
        params.result.totalSales,
        params.result.fixedSalary,
        params.result.monthlyPlan,
        params.result.bonusPerUnit,
        params.result.calculatedAmount,
        id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO monthly_payroll
          (id, employee_id, month, total_sales, fixed_salary, monthly_plan,
           bonus_per_unit, calculated_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        params.employeeId,
        params.month,
        params.result.totalSales,
        params.result.fixedSalary,
        params.result.monthlyPlan,
        params.result.bonusPerUnit,
        params.result.calculatedAmount
      )
      .run();
  }

  const row = await db
    .prepare("SELECT * FROM monthly_payroll WHERE id = ?")
    .bind(id)
    .first<MonthlyPayrollRow>();
  if (!row) throw new Error("Oylikni saqlashda xatolik");
  return row;
}

export async function listMonthlyPayrollForManager(
  managerId: string,
  month: string
): Promise<(MonthlyPayrollRow & { full_name: string })[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT mp.*, e.full_name
       FROM monthly_payroll mp
       JOIN employees e ON e.id = mp.employee_id
       WHERE e.manager_id = ? AND mp.month = ?
       ORDER BY e.full_name ASC`
    )
    .bind(managerId, month)
    .all<MonthlyPayrollRow & { full_name: string }>();
  return results ?? [];
}

export async function listMonthlyPayrollForEmployee(
  employeeId: string
): Promise<MonthlyPayrollRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      "SELECT * FROM monthly_payroll WHERE employee_id = ? ORDER BY month DESC"
    )
    .bind(employeeId)
    .all<MonthlyPayrollRow>();
  return results ?? [];
}
