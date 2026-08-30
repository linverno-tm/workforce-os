"use server";

import { revalidatePath } from "next/cache";
import { requireManager } from "@/lib/auth/guard";
import { listEmployeesForManager } from "@/lib/db/employees";
import { getEffectivePayrollSettings } from "@/lib/db/payroll-settings";
import { listApprovedSalesPeriodsForMonth } from "@/lib/db/sales-periods";
import { upsertMonthlyPayroll } from "@/lib/db/monthly-payroll";
import { calculateMonthlySalary } from "@/lib/payroll/calculate";
import { daysInMonth } from "@/lib/period/period";

export interface GeneratePayrollState {
  error?: string;
  success?: boolean;
  processedCount?: number;
}

function monthEndDate(month: string): string {
  const [year, monthNum] = month.split("-").map((v) => Number.parseInt(v, 10));
  const lastDay = daysInMonth(year, monthNum);
  return `${month}-${lastDay.toString().padStart(2, "0")}`;
}

export async function generateMonthlyPayrollAction(
  month: string
): Promise<GeneratePayrollState> {
  const session = await requireManager();

  if (!/^\d{4}-\d{2}$/.test(month)) {
    return { error: "Oy formati noto'g'ri (YYYY-MM)" };
  }

  const employees = await listEmployeesForManager(session.managerId);
  const asOfDate = monthEndDate(month);

  let processed = 0;
  for (const employee of employees) {
    const settings = await getEffectivePayrollSettings(employee.id, asOfDate);
    if (!settings) continue; // sozlamalar hali belgilanmagan xodim o'tkazib yuboriladi

    const approvedPeriods = await listApprovedSalesPeriodsForMonth(
      employee.id,
      month
    );
    const totalSales = approvedPeriods.reduce(
      (sum, p) => sum + (p.amount ?? 0),
      0
    );

    const result = calculateMonthlySalary(totalSales, {
      fixedSalary: settings.fixed_salary,
      monthlyPlan: settings.monthly_plan,
      bonusPerUnit: settings.bonus_per_unit,
    });

    await upsertMonthlyPayroll({ employeeId: employee.id, month, result });
    processed += 1;
  }

  revalidatePath("/dashboard/payroll");
  return { success: true, processedCount: processed };
}
