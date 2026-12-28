import { describe, expect, it } from "vitest";
import {
  currentSalesPeriod,
  daysInMonth,
  isValidSalesPeriod,
  periodForDate,
  todayTashkentString,
} from "./period";

describe("periodForDate", () => {
  it("1-10 kunlari uchun birinchi davrni qaytaradi", () => {
    expect(periodForDate({ year: 2026, month: 8, day: 1 })).toEqual({
      periodStart: "2026-08-01",
      periodEnd: "2026-08-10",
    });
    expect(periodForDate({ year: 2026, month: 8, day: 10 })).toEqual({
      periodStart: "2026-08-01",
      periodEnd: "2026-08-10",
    });
  });

  it("11-20 kunlari uchun ikkinchi davrni qaytaradi", () => {
    expect(periodForDate({ year: 2026, month: 8, day: 11 })).toEqual({
      periodStart: "2026-08-11",
      periodEnd: "2026-08-20",
    });
    expect(periodForDate({ year: 2026, month: 8, day: 20 })).toEqual({
      periodStart: "2026-08-11",
      periodEnd: "2026-08-20",
    });
  });

  it("21-oy oxiri uchun uchinchi davrni qaytaradi (31 kunlik oy)", () => {
    expect(periodForDate({ year: 2026, month: 8, day: 21 })).toEqual({
      periodStart: "2026-08-21",
      periodEnd: "2026-08-31",
    });
    expect(periodForDate({ year: 2026, month: 8, day: 31 })).toEqual({
      periodStart: "2026-08-21",
      periodEnd: "2026-08-31",
    });
  });

  it("fevral (kabisa bo'lmagan) uchun to'g'ri oxirgi kunni topadi", () => {
    expect(periodForDate({ year: 2026, month: 2, day: 25 })).toEqual({
      periodStart: "2026-02-21",
      periodEnd: "2026-02-28",
    });
  });

  it("kabisa yil fevralida 29-kunni to'g'ri hisoblaydi", () => {
    expect(periodForDate({ year: 2028, month: 2, day: 25 })).toEqual({
      periodStart: "2028-02-21",
      periodEnd: "2028-02-29",
    });
  });

  it("30 kunlik oy uchun to'g'ri ishlaydi", () => {
    expect(periodForDate({ year: 2026, month: 4, day: 25 })).toEqual({
      periodStart: "2026-04-21",
      periodEnd: "2026-04-30",
    });
  });
});

describe("daysInMonth", () => {
  it("turli oylar uchun to'g'ri kun sonini qaytaradi", () => {
    expect(daysInMonth(2026, 1)).toBe(31);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 4)).toBe(30);
  });
});

describe("Toshkent vaqt zonasi konvertatsiyasi (UTC+5)", () => {
  it("UTC kecha kechqurun bo'lsa ham, Toshkentda ertasi kun bo'lishi mumkin", () => {
    // 2026-08-30T20:30:00Z + 5soat = 2026-08-31T01:30 Toshkentda
    const d = new Date("2026-08-30T20:30:00Z");
    expect(todayTashkentString(d)).toBe("2026-08-31");
  });

  it("UTC ertalab bo'lsa, Toshkentda ham o'sha kun bo'ladi", () => {
    const d = new Date("2026-08-30T10:00:00Z");
    expect(todayTashkentString(d)).toBe("2026-08-30");
  });

  it("currentSalesPeriod Toshkent sanasiga mos davrni qaytaradi", () => {
    const d = new Date("2026-08-30T20:30:00Z"); // Toshkentda 2026-08-31
    expect(currentSalesPeriod(d)).toEqual({
      periodStart: "2026-08-21",
      periodEnd: "2026-08-31",
    });
  });
});

describe("isValidSalesPeriod", () => {
  const now = new Date("2026-08-15T10:00:00Z");

  it("joriy va o'tgan davrlarni qabul qiladi", () => {
    expect(isValidSalesPeriod("2026-08-11", "2026-08-20", now)).toBe(true);
    expect(isValidSalesPeriod("2026-08-01", "2026-08-10", now)).toBe(true);
    expect(isValidSalesPeriod("2028-02-21", "2028-02-29", new Date("2028-03-01T00:00:00Z"))).toBe(true);
  });

  it("chegaralari mos kelmaydigan davrni rad etadi", () => {
    expect(isValidSalesPeriod("2026-08-01", "2026-08-05", now)).toBe(false);
    expect(isValidSalesPeriod("2026-08-02", "2026-08-10", now)).toBe(false);
    expect(isValidSalesPeriod("2026-08-01", "2026-08-20", now)).toBe(false);
  });

  it("hali boshlanmagan davrni rad etadi", () => {
    expect(isValidSalesPeriod("2026-08-21", "2026-08-31", now)).toBe(false);
  });

  it("sana bo'lmagan qiymatni rad etadi", () => {
    expect(isValidSalesPeriod("", "", now)).toBe(false);
    expect(isValidSalesPeriod("2026-13-01", "2026-13-10", now)).toBe(false);
    expect(isValidSalesPeriod("bugun", "ertaga", now)).toBe(false);
  });
});
