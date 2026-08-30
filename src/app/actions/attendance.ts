"use server";

import { revalidatePath } from "next/cache";
import { requireManager } from "@/lib/auth/guard";
import { findEmployeeById } from "@/lib/db/employees";
import { setUniformApproval } from "@/lib/db/attendance";
import { getDb } from "@/lib/db";
import type { AttendanceRow } from "@/lib/db/types";

export async function reviewUniformAction(
  attendanceId: string,
  approved: boolean
): Promise<void> {
  const session = await requireManager();

  const db = await getDb();
  const attendance = await db
    .prepare("SELECT * FROM attendance WHERE id = ?")
    .bind(attendanceId)
    .first<AttendanceRow>();
  if (!attendance) throw new Error("Davomat yozuvi topilmadi");

  const employee = await findEmployeeById(attendance.employee_id);
  if (!employee || employee.manager_id !== session.managerId) {
    throw new Error("Ruxsat yo'q");
  }

  await setUniformApproval({
    attendanceId,
    approved,
    managerId: session.managerId,
  });

  revalidatePath(`/dashboard/employees/${employee.id}`);
}
