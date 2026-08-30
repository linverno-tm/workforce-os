"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireManager } from "@/lib/auth/guard";
import { createEmployee, findEmployeeById, setEmployeeActive } from "@/lib/db/employees";
import { createPayrollSettings } from "@/lib/db/payroll-settings";
import { todayTashkentString } from "@/lib/period/period";

export interface FormState {
  error?: string;
  success?: boolean;
}

const employeeSchema = z.object({
  fullName: z.string().trim().min(2, "Ism-familiyani kiriting"),
  startDate: z.string().min(1, "Ish boshlagan sanani kiriting"),
  fixedSalary: z.coerce.number().min(0, "Fiksa oylik manfiy bo'lmasligi kerak"),
  monthlyPlan: z.coerce.number().min(0, "Reja manfiy bo'lmasligi kerak"),
  bonusPerUnit: z.coerce
    .number()
    .min(0, "Bonus stavkasi manfiy bo'lmasligi kerak"),
});

export async function createEmployeeAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await requireManager();

  const parsed = employeeSchema.safeParse({
    fullName: formData.get("fullName"),
    startDate: formData.get("startDate"),
    fixedSalary: formData.get("fixedSalary"),
    monthlyPlan: formData.get("monthlyPlan"),
    bonusPerUnit: formData.get("bonusPerUnit"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  const employee = await createEmployee({
    managerId: session.managerId,
    fullName: parsed.data.fullName,
    startDate: parsed.data.startDate,
  });

  await createPayrollSettings({
    employeeId: employee.id,
    fixedSalary: parsed.data.fixedSalary,
    monthlyPlan: parsed.data.monthlyPlan,
    bonusPerUnit: parsed.data.bonusPerUnit,
    effectiveDate: todayTashkentString(),
  });

  revalidatePath("/dashboard/employees");
  return { success: true };
}

const settingsSchema = z.object({
  fixedSalary: z.coerce.number().min(0),
  monthlyPlan: z.coerce.number().min(0),
  bonusPerUnit: z.coerce.number().min(0),
  effectiveDate: z.string().min(1),
});

export async function updatePayrollSettingsAction(
  employeeId: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await requireManager();
  const employee = await findEmployeeById(employeeId);
  if (!employee || employee.manager_id !== session.managerId) {
    return { error: "Xodim topilmadi" };
  }

  const parsed = settingsSchema.safeParse({
    fixedSalary: formData.get("fixedSalary"),
    monthlyPlan: formData.get("monthlyPlan"),
    bonusPerUnit: formData.get("bonusPerUnit"),
    effectiveDate: formData.get("effectiveDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlar noto'g'ri" };
  }

  await createPayrollSettings({
    employeeId,
    fixedSalary: parsed.data.fixedSalary,
    monthlyPlan: parsed.data.monthlyPlan,
    bonusPerUnit: parsed.data.bonusPerUnit,
    effectiveDate: parsed.data.effectiveDate,
  });

  revalidatePath(`/dashboard/employees/${employeeId}`);
  return { success: true };
}

export async function toggleEmployeeActiveAction(
  employeeId: string,
  isActive: boolean
): Promise<void> {
  const session = await requireManager();
  const employee = await findEmployeeById(employeeId);
  if (!employee || employee.manager_id !== session.managerId) {
    throw new Error("Xodim topilmadi");
  }
  await setEmployeeActive(employeeId, session.managerId, isActive);
  revalidatePath("/dashboard/employees");
  revalidatePath(`/dashboard/employees/${employeeId}`);
}
