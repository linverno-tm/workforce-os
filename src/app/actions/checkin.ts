"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { findEmployeeByToken } from "@/lib/db/employees";
import { findManagerById } from "@/lib/db/managers";
import { findAttendanceForDate, recordCheckin } from "@/lib/db/attendance";
import { upsertSalesPeriodAmount, findSalesPeriod } from "@/lib/db/sales-periods";
import { isLateCheckin } from "@/lib/attendance/is-late";
import { isValidSalesPeriod, todayTashkentString } from "@/lib/period/period";
import type { FormState } from "@/app/actions/employees";

export interface CheckinResult {
  error?: string;
  success?: boolean;
  alreadyCheckedIn?: boolean;
}

export async function checkinAction(token: string): Promise<CheckinResult> {
  const employee = await findEmployeeByToken(token);
  if (!employee || !employee.is_active) {
    return { error: "Xodim topilmadi" };
  }

  const manager = await findManagerById(employee.manager_id);
  if (!manager) {
    return { error: "Tashkilot topilmadi" };
  }

  const today = todayTashkentString();
  const existing = await findAttendanceForDate(employee.id, today);
  if (existing) {
    return { alreadyCheckedIn: true, success: true };
  }

  const now = new Date();
  const { created } = await recordCheckin({
    employeeId: employee.id,
    date: today,
    checkinTime: now.toISOString(),
    isLate: isLateCheckin(now, manager.work_start_time),
  });

  revalidatePath(`/checkin/${token}`);
  return created ? { success: true } : { alreadyCheckedIn: true, success: true };
}

const salesSchema = z.object({
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1),
  amount: z.coerce.number().min(0, "Summa manfiy bo'lmasligi kerak"),
});

export async function employeeSetSalesAction(
  token: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const employee = await findEmployeeByToken(token);
  if (!employee || !employee.is_active) {
    return { error: "Xodim topilmadi" };
  }

  const parsed = salesSchema.safeParse({
    periodStart: formData.get("periodStart"),
    periodEnd: formData.get("periodEnd"),
    amount: formData.get("amount"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  if (!isValidSalesPeriod(parsed.data.periodStart, parsed.data.periodEnd)) {
    return { error: "Savdo davri noto'g'ri, sahifani yangilang" };
  }

  const existing = await findSalesPeriod(
    employee.id,
    parsed.data.periodStart,
    parsed.data.periodEnd
  );
  if (existing && existing.status === "approved") {
    return { error: "Bu davr uchun summa allaqachon tasdiqlangan, o'zgartirib bo'lmaydi" };
  }

  await upsertSalesPeriodAmount({
    employeeId: employee.id,
    periodStart: parsed.data.periodStart,
    periodEnd: parsed.data.periodEnd,
    amount: parsed.data.amount,
    enteredBy: "employee",
  });

  revalidatePath(`/checkin/${token}`);
  return { success: true };
}
