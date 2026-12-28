import { getDb } from "@/lib/db";
import type { AttendanceRow } from "@/lib/db/types";

export async function findAttendanceForDate(
  employeeId: string,
  date: string
): Promise<AttendanceRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?")
    .bind(employeeId, date)
    .first<AttendanceRow>();
  return row ?? null;
}

export async function recordCheckin(params: {
  employeeId: string;
  date: string;
  checkinTime: string;
  isLate: boolean;
}): Promise<{ row: AttendanceRow; created: boolean }> {
  const db = await getDb();
  const id = crypto.randomUUID();
  // Ikki so'rov bir vaqtda kelsa, birinchisi yozadi, ikkinchisi UNIQUE
  // xatosiga uchramasdan mavjud yozuvni oladi.
  await db
    .prepare(
      `INSERT INTO attendance (id, employee_id, date, checkin_time, is_late)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (employee_id, date) DO NOTHING`
    )
    .bind(
      id,
      params.employeeId,
      params.date,
      params.checkinTime,
      params.isLate ? 1 : 0
    )
    .run();
  const row = await findAttendanceForDate(params.employeeId, params.date);
  if (!row) throw new Error("Davomat yozuvini yaratishda xatolik");
  return { row, created: row.id === id };
}

export async function listAttendanceForEmployee(
  employeeId: string,
  limit = 60
): Promise<AttendanceRow[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      "SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC LIMIT ?"
    )
    .bind(employeeId, limit)
    .all<AttendanceRow>();
  return results ?? [];
}

export async function setUniformApproval(params: {
  attendanceId: string;
  approved: boolean;
  managerId: string;
}): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `UPDATE attendance
       SET uniform_approved = ?, approved_by_manager_id = ?, approved_at = datetime('now')
       WHERE id = ?`
    )
    .bind(params.approved ? 1 : 0, params.managerId, params.attendanceId)
    .run();
}
