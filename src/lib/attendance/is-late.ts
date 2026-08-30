/**
 * checkin vaqti (Date) menejer belgilagan ish boshlanish vaqtidan (HH:MM,
 * Toshkent vaqti, UTC+5) kech qolganmi, shuni aniqlaydi.
 */
export function isLateCheckin(checkinAt: Date, workStartTime: string): boolean {
  const [hh, mm] = workStartTime.split(":").map((v) => Number.parseInt(v, 10));
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return false;

  const shifted = new Date(checkinAt.getTime() + 5 * 60 * 60_000);
  const minutesOfDay = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  const thresholdMinutes = hh * 60 + mm;

  return minutesOfDay > thresholdMinutes;
}
