import { describe, expect, it } from "vitest";
import { calculateMonthlySalary } from "./calculate";

describe("calculateMonthlySalary", () => {
  const settings = {
    fixedSalary: 3_000_000,
    monthlyPlan: 50_000_000,
    bonusPerUnit: 0.05,
  };

  it("reja bajarilmasa ham to'liq fiksa oylik beradi", () => {
    const result = calculateMonthlySalary(20_000_000, settings);
    expect(result.calculatedAmount).toBe(3_000_000);
    expect(result.bonusAmount).toBe(0);
    expect(result.planMet).toBe(false);
  });

  it("savdo 0 bo'lsa ham fiksa oylik saqlanadi", () => {
    const result = calculateMonthlySalary(0, settings);
    expect(result.calculatedAmount).toBe(3_000_000);
    expect(result.planMet).toBe(false);
  });

  it("reja aniq bajarilganda (tenglik) bonus 0 bo'ladi, lekin planMet true", () => {
    const result = calculateMonthlySalary(50_000_000, settings);
    expect(result.planMet).toBe(true);
    expect(result.bonusAmount).toBe(0);
    expect(result.calculatedAmount).toBe(3_000_000);
  });

  it("reja oshganda bonus (ortiqcha_savdo * bonus_stavka) qo'shiladi", () => {
    const result = calculateMonthlySalary(70_000_000, settings);
    // (70_000_000 - 50_000_000) * 0.05 = 1_000_000
    expect(result.bonusAmount).toBe(1_000_000);
    expect(result.calculatedAmount).toBe(4_000_000);
    expect(result.planMet).toBe(true);
  });

  it("bonus_per_unit 0 bo'lsa, reja oshsa ham faqat fiksa beriladi", () => {
    const result = calculateMonthlySalary(100_000_000, {
      ...settings,
      bonusPerUnit: 0,
    });
    expect(result.calculatedAmount).toBe(3_000_000);
  });

  it("juda katta savdo summasi bilan to'g'ri hisoblaydi", () => {
    const result = calculateMonthlySalary(1_000_000_000, settings);
    expect(result.bonusAmount).toBe((1_000_000_000 - 50_000_000) * 0.05);
    expect(result.calculatedAmount).toBe(
      3_000_000 + (1_000_000_000 - 50_000_000) * 0.05
    );
  });

  it("manfiy totalSales uchun xato tashlaydi", () => {
    expect(() => calculateMonthlySalary(-1, settings)).toThrow();
  });

  it("chekli bo'lmagan totalSales (NaN) uchun xato tashlaydi", () => {
    expect(() => calculateMonthlySalary(NaN, settings)).toThrow();
  });

  it("manfiy fixedSalary uchun xato tashlaydi", () => {
    expect(() =>
      calculateMonthlySalary(10, { ...settings, fixedSalary: -1 })
    ).toThrow();
  });

  it("monthlyPlan 0 bo'lsa, har qanday musbat savdo bonus beradi", () => {
    const result = calculateMonthlySalary(1000, { ...settings, monthlyPlan: 0 });
    expect(result.planMet).toBe(true);
    expect(result.bonusAmount).toBe(1000 * 0.05);
  });
});
