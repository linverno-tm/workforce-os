/**
 * Oylik ish haqini hisoblash — spec'dagi "Oylik hisoblash mantig'i" bo'limiga
 * so'zma-so'z mos keladi. Bu funksiya pul bilan bog'liq bo'lgani uchun
 * boshqa hech qanday joyda bu mantiq qaytarilmasligi/o'zgartirilmasligi kerak.
 *
 * Qoida:
 * 1. total_sales < monthly_plan  -> calculatedAmount = fixed_salary (kamaytirilmaydi)
 * 2. total_sales >= monthly_plan -> calculatedAmount = fixed_salary +
 *      (total_sales - monthly_plan) * bonus_per_unit
 */

export interface PayrollSettings {
  fixedSalary: number;
  monthlyPlan: number;
  bonusPerUnit: number;
}

export interface PayrollResult {
  totalSales: number;
  fixedSalary: number;
  monthlyPlan: number;
  bonusPerUnit: number;
  bonusAmount: number;
  calculatedAmount: number;
  planMet: boolean;
}

export function calculateMonthlySalary(
  totalSales: number,
  settings: PayrollSettings
): PayrollResult {
  if (!Number.isFinite(totalSales) || totalSales < 0) {
    throw new Error("totalSales manfiy bo'lmagan chekli son bo'lishi kerak");
  }
  if (
    !Number.isFinite(settings.fixedSalary) ||
    !Number.isFinite(settings.monthlyPlan) ||
    !Number.isFinite(settings.bonusPerUnit)
  ) {
    throw new Error("payroll sozlamalari chekli sonlar bo'lishi kerak");
  }
  if (
    settings.fixedSalary < 0 ||
    settings.monthlyPlan < 0 ||
    settings.bonusPerUnit < 0
  ) {
    throw new Error("payroll sozlamalari manfiy bo'lmasligi kerak");
  }

  const planMet = totalSales >= settings.monthlyPlan;
  const bonusAmount = planMet
    ? (totalSales - settings.monthlyPlan) * settings.bonusPerUnit
    : 0;
  const calculatedAmount = settings.fixedSalary + bonusAmount;

  return {
    totalSales,
    fixedSalary: settings.fixedSalary,
    monthlyPlan: settings.monthlyPlan,
    bonusPerUnit: settings.bonusPerUnit,
    bonusAmount,
    calculatedAmount,
    planMet,
  };
}
