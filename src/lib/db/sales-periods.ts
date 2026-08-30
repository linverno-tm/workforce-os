import { getDb } from "@/lib/db";
import type { EnteredBy, SalesPeriodRow } from "@/lib/db/types";

export async function findSalesPeriod(
  employeeId: string,
  periodStart: string,
  periodEnd: string
): Promise<SalesPeriodRow | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT * FROM sales_periods
       WHERE employee_id = ? AND period_start = ? AND period_end = ?`
    )
    .bind(employeeId, periodStart, periodEnd)
    .first<SalesPeriodRow>();
  return row ?? null;
}

export async function upsertSalesPeriodAmount(params: {
  employeeId: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  enteredBy: EnteredBy;
  /** manager kiritsa/tahrirlasa, avtomatik tasdiqlangan holatda saqlanadi */
  autoApproveManagerId?: string;
}): Promise<SalesPeriodRow> {
  const db = await getDb();
  const existing = await findSalesPeriod(
    params.employeeId,
    params.periodStart,
    params.periodEnd
  );

  const status = params.autoApproveManagerId ? "approved" : "pending";

  if (existing) {
    await db
      .prepare(
        `UPDATE sales_periods
         SET amount = ?, status = ?, entered_by = ?, entered_at = datetime('now'),
             reviewed_by_manager_id = ?, reviewed_at = ?
         WHERE id = ?`
      )
      .bind(
        params.amount,
        status,
        params.enteredBy,
        params.autoApproveManagerId ?? null,
        params.autoApproveManagerId ? new Date().toISOString() : null,
        existing.id
      )
      .run();
  } else {
    const id = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO sales_periods
          (id, employee_id, period_start, period_end, amount, status, entered_by,
           entered_at, reviewed_by_manager_id, reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)`
      )
      .bind(
        id,
        params.employeeId,
        params.periodStart,
        params.periodEnd,
        params.amount,
        status,
        params.enteredBy,
        params.autoApproveManagerId ?? null,
        params.autoApproveManagerId ? new Date().toISOString() : null
      )
      .run();
  }

  const row = await findSalesPeriod(
    params.employeeId,
    params.periodStart,
    params.periodEnd
  );
  if (!row) throw new Error("Savdo davri yozuvini saqlashda xatolik");
  return row;
}

export async function reviewSalesPeriod(params: {
  id: string;
  status: "approved" | "rejected";
  managerId: string;
}): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `UPDATE sales_periods
       SET status = ?, reviewed_by_manager_id = ?, reviewed_at = datetime('now')
       WHERE id = ?`
    )
    .bind(params.status, params.managerId, params.id)
    .run();
}

export async function listSalesPeriodsForEmployee(
  employeeId: string,
  limit = 24
): Promise<SalesPeriodRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT * FROM sales_periods
       WHERE employee_id = ?
       ORDER BY period_start DESC
       LIMIT ?`
    )
    .bind(employeeId, limit)
    .all<SalesPeriodRow>();
  return results ?? [];
}

/** Berilgan oy (YYYY-MM) ichidagi barcha TASDIQLANGAN davrlarni qaytaradi. */
export async function listApprovedSalesPeriodsForMonth(
  employeeId: string,
  monthKey: string
): Promise<SalesPeriodRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT * FROM sales_periods
       WHERE employee_id = ? AND status = 'approved'
         AND substr(period_start, 1, 7) = ?
       ORDER BY period_start ASC`
    )
    .bind(employeeId, monthKey)
    .all<SalesPeriodRow>();
  return results ?? [];
}

export async function findSalesPeriodById(
  id: string
): Promise<SalesPeriodRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM sales_periods WHERE id = ?")
    .bind(id)
    .first<SalesPeriodRow>();
  return row ?? null;
}
