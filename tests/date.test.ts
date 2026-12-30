import { describe, expect, it } from "vitest";
import {
  buildGoogleCalendarUrl,
  calculateCountdown,
  fromDateTimeLocalInput,
} from "@/lib/utils/date";
import { FALLBACK_PUBLIC_SETTINGS } from "@/services/invitation.service";

describe("Date & countdown utilities (SRS-INV-04)", () => {
  it("computes positive countdown parts for future event date", () => {
    const now = Date.parse("2026-12-30T00:00:00Z");
    const target = "2027-01-01T02:03:04Z"; // 2 days, 2 hours, 3 minutes, 4 seconds
    const result = calculateCountdown(target, now);

    expect(result).toEqual({
      days: 2,
      hours: 2,
      minutes: 3,
      seconds: 4,
      isElapsed: false,
    });
  });

  it("never produces negative numbers when event date has passed", () => {
    const now = Date.parse("2026-12-30T00:00:00Z");
    const pastTarget = "2025-12-25T00:00:00Z";
    const result = calculateCountdown(pastTarget, now);

    expect(result).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isElapsed: true,
    });
  });

  it("builds Google Calendar template URL from wedding settings", () => {
    const url = buildGoogleCalendarUrl({
      ...FALLBACK_PUBLIC_SETTINGS,
      groomName: "Reza",
      brideName: "Ulfi",
      akadAt: "2027-06-15T01:00:00Z",
      akadVenue: "Masjid Agung",
      akadAddress: "Jakarta Pusat",
    });

    expect(url).toContain("https://calendar.google.com/calendar/render?");
    expect(url).toContain("Pernikahan+Reza+%26+Ulfi");
    expect(url).toContain("ctz=Asia%2FJakarta");
  });

  it("converts local datetime input using WIB (+07:00) offset", () => {
    const iso = fromDateTimeLocalInput("2027-06-15T08:00", "Asia/Jakarta");
    expect(iso).toBe("2027-06-15T01:00:00.000Z");
  });
});
