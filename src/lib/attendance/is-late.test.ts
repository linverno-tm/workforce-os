import { describe, expect, it } from "vitest";
import { isLateCheckin } from "./is-late";

describe("isLateCheckin", () => {
  it("ish boshlanish vaqtidan oldin check-in qilsa, kech qolmagan", () => {
    // 09:00 Toshkentda = 04:00 UTC
    const checkin = new Date("2026-08-30T03:55:00Z");
    expect(isLateCheckin(checkin, "09:00")).toBe(false);
  });

  it("ish boshlanish vaqtida aniq kelsa, kech qolmagan", () => {
    const checkin = new Date("2026-08-30T04:00:00Z");
    expect(isLateCheckin(checkin, "09:00")).toBe(false);
  });

  it("ish boshlanish vaqtidan keyin kelsa, kech qolgan", () => {
    const checkin = new Date("2026-08-30T04:15:00Z");
    expect(isLateCheckin(checkin, "09:00")).toBe(true);
  });
});
