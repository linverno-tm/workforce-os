"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireManager } from "@/lib/auth/guard";
import { findEmployeeById } from "@/lib/db/employees";
import {
  findSalesPeriodById,
  reviewSalesPeriod,
  upsertSalesPeriodAmount,
} from "@/lib/db/sales-periods";
import { isValidSalesPeriod } from "@/lib/period/period";
import type { FormState } from "@/app/actions/employees";

export async function reviewSalesPeriodAction(
  salesPeriodId: string,
  status: "approved" | "rejected"
): Promise<void> {
  const session = await requireManager();

  const period = await findSalesPeriodById(salesPeriodId);
  if (!period) throw new Error("Savdo davri topilmadi");

  const employee = await findEmployeeById(period.employee_id);
  if (!employee || employee.manager_id !== session.managerId) {
    throw new Error("Ruxsat yo'q");
  }

  await reviewSalesPeriod({
    id: salesPeriodId,
    status,
    managerId: session.managerId,
  });

  revalidatePath(`/dashboard/employees/${employee.id}`);
}

const managerSalesSchema = z.object({
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1),
  amount: z.coerce.number().min(0, "Summa manfiy bo'lmasligi kerak"),
});

export async function managerSetSalesAction(
  employeeId: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await requireManager();
  const employee = await findEmployeeById(employeeId);
  if (!employee || employee.manager_id !== session.managerId) {
    return { error: "Xodim topilmadi" };
  }

  const parsed = managerSalesSchema.safeParse({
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

  await upsertSalesPeriodAmount({
    employeeId,
    periodStart: parsed.data.periodStart,
    periodEnd: parsed.data.periodEnd,
    amount: parsed.data.amount,
    enteredBy: "manager",
    autoApproveManagerId: session.managerId,
  });

  revalidatePath(`/dashboard/employees/${employeeId}`);
  return { success: true };
}
