import { getDb } from "@/lib/db";
import type { PayrollSettingsRow } from "@/lib/db/types";

export async function listPayrollSettingsHistory(
  employeeId: string
): Promise<PayrollSettingsRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT * FROM employee_payroll_settings
       WHERE employee_id = ?
       ORDER BY effective_date DESC, created_at DESC`
    )
    .bind(employeeId)
    .all<PayrollSettingsRow>();
  return results ?? [];
}

/** Berilgan sanada amalda bo'lgan sozlamani qaytaradi (effective_date <= sana). */
export async function getEffectivePayrollSettings(
  employeeId: string,
  asOfDate: string
): Promise<PayrollSettingsRow | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT * FROM employee_payroll_settings
       WHERE employee_id = ? AND effective_date <= ?
       ORDER BY effective_date DESC, created_at DESC
       LIMIT 1`
    )
    .bind(employeeId, asOfDate)
    .first<PayrollSettingsRow>();
  return row ?? null;
}

export async function createPayrollSettings(params: {
  employeeId: string;
  fixedSalary: number;
  monthlyPlan: number;
  bonusPerUnit: number;
  effectiveDate: string;
}): Promise<PayrollSettingsRow> {
  const db = await getDb();
  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO employee_payroll_settings
        (id, employee_id, fixed_salary, monthly_plan, bonus_per_unit, effective_date)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      params.employeeId,
      params.fixedSalary,
      params.monthlyPlan,
      params.bonusPerUnit,
      params.effectiveDate
    )
    .run();
  const row = await db
    .prepare("SELECT * FROM employee_payroll_settings WHERE id = ?")
    .bind(id)
    .first<PayrollSettingsRow>();
  if (!row) throw new Error("Payroll sozlamasini yaratishda xatolik");
  return row;
}
