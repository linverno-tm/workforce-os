/**
 * 10-kunlik savdo davrlarini aniqlash: 1-10, 11-20, 21-oy oxiri.
 *
 * Server har doim UTC'da ishlaydi, lekin biznes "bugun"i O'zbekiston vaqti
 * (Asia/Tashkent, UTC+5, DST yo'q) bo'yicha aniqlanadi — shuning uchun barcha
 * "hozirgi sana/davr" hisob-kitoblari shu offset bilan ishlaydi.
 */

const TASHKENT_OFFSET_MINUTES = 5 * 60;

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
}

/** Berilgan (yoki joriy) vaqtni Toshkent kalendar sanasiga aylantiradi. */
export function tashkentDateParts(date: Date = new Date()): DateParts {
  const shifted = new Date(date.getTime() + TASHKENT_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function formatDate({ year, month, day }: DateParts): string {
  return `${year.toString().padStart(4, "0")}-${month
    .toString()
    .padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}

export function todayTashkentString(date: Date = new Date()): string {
  return formatDate(tashkentDateParts(date));
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export interface SalesPeriod {
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
}

/**
 * Berilgan kalendar kuni qaysi 10-kunlik davrga tegishli ekanini aniqlaydi:
 *  - 1..10  -> [1, 10]
 *  - 11..20 -> [11, 20]
 *  - 21..oy oxiri -> [21, oy oxirigi kun]
 */
export function periodForDate({ year, month, day }: DateParts): SalesPeriod {
  const lastDay = daysInMonth(year, month);
  let startDay: number;
  let endDay: number;

  if (day <= 10) {
    startDay = 1;
    endDay = 10;
  } else if (day <= 20) {
    startDay = 11;
    endDay = 20;
  } else {
    startDay = 21;
    endDay = lastDay;
  }

  return {
    periodStart: formatDate({ year, month, day: startDay }),
    periodEnd: formatDate({ year, month, day: endDay }),
  };
}

/** Joriy (Toshkent vaqti bo'yicha "bugun"ga mos) 10-kunlik davrni qaytaradi. */
export function currentSalesPeriod(now: Date = new Date()): SalesPeriod {
  return periodForDate(tashkentDateParts(now));
}

export function monthKeyForDate({ year, month }: DateParts): string {
  return `${year.toString().padStart(4, "0")}-${month
    .toString()
    .padStart(2, "0")}`;
}

export function currentMonthKey(now: Date = new Date()): string {
  return monthKeyForDate(tashkentDateParts(now));
}

/** period_start sanasidan oyning kalit (YYYY-MM) qiymatini oladi. */
export function monthKeyFromPeriodStart(periodStart: string): string {
  return periodStart.slice(0, 7);
}

/**
 * Juftlik haqiqiy 10-kunlik davrga aniq mos keladimi va hali boshlanmagan
 * davr emasmi. Oylik shu davrlar yig'indisidan hisoblanadi, shuning uchun
 * kesishadigan yoki o'ylab topilgan davr savdoni ikki marta qo'shib yuboradi.
 */
export function isValidSalesPeriod(
  periodStart: string,
  periodEnd: string,
  now: Date = new Date()
): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(periodStart);
  if (!match) return false;

  const [year, month, day] = match.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return false;
  }

  const expected = periodForDate({ year, month, day });
  return (
    expected.periodStart === periodStart &&
    expected.periodEnd === periodEnd &&
    periodStart <= todayTashkentString(now)
  );
}
