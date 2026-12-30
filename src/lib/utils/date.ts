import type { PublicSettings } from "@/types/api";

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isElapsed: boolean;
}

export function getTimezoneLabel(timezone: string): string {
  switch (timezone) {
    case "Asia/Jakarta":
      return "WIB";
    case "Asia/Makassar":
      return "WITA";
    case "Asia/Jayapura":
      return "WIT";
    default:
      return timezone;
  }
}

export function safeTimezone(timezone?: string | null): string {
  const candidate = timezone?.trim() || "Asia/Jakarta";
  try {
    Intl.DateTimeFormat("id-ID", { timeZone: candidate });
    return candidate;
  } catch {
    return "Asia/Jakarta";
  }
}

export function formatEventDate(
  isoDate: string | null | undefined,
  timezone?: string | null
): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: safeTimezone(timezone),
  }).format(date);
}

export function formatShortDate(
  isoDate: string | null | undefined,
  timezone?: string | null
): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: safeTimezone(timezone),
  }).formatToParts(date);

  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${day} . ${month} . ${year}`;
}

export function formatEventTime(
  isoDate: string | null | undefined,
  timezone?: string | null
): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const tz = safeTimezone(timezone);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: tz,
  })
    .format(date)
    .replace(".", ":");

  return `${formatted} ${getTimezoneLabel(tz)}`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Baru saja";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)} menit lalu`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)} jam lalu`;
  if (diffSeconds < 2592000) return `${Math.floor(diffSeconds / 86400)} hari lalu`;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function calculateCountdown(
  targetIso: string | null | undefined,
  nowMs: number = Date.now()
): CountdownState {
  if (!targetIso) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isElapsed: true };
  }

  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs) || targetMs <= nowMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isElapsed: true };
  }

  const totalSeconds = Math.floor((targetMs - nowMs) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isElapsed: false };
}

function toUtcCalendarStamp(ms: number): string {
  return new Date(ms)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

export function buildGoogleCalendarUrl(settings: PublicSettings): string | null {
  const startIso = settings.akadAt || settings.receptionAt;
  if (!startIso) return null;

  const startMs = new Date(startIso).getTime();
  if (Number.isNaN(startMs)) return null;

  const receptionMs = settings.receptionAt
    ? new Date(settings.receptionAt).getTime()
    : NaN;
  const endMs =
    !Number.isNaN(receptionMs) && receptionMs > startMs
      ? receptionMs + 2 * 60 * 60 * 1000
      : startMs + 4 * 60 * 60 * 1000;

  const coupleTitle = [settings.groomName, settings.brideName]
    .filter(Boolean)
    .join(" & ");
  const location = [
    settings.akadVenue || settings.receptionVenue,
    settings.akadAddress || settings.receptionAddress,
  ]
    .filter(Boolean)
    .join(", ");

  const detailsParts: string[] = [];
  if (settings.invitationText) detailsParts.push(settings.invitationText);
  if (settings.akadMapsUrl) detailsParts.push(`Peta: ${settings.akadMapsUrl}`);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: coupleTitle ? `Pernikahan ${coupleTitle}` : "Undangan Pernikahan",
    dates: `${toUtcCalendarStamp(startMs)}/${toUtcCalendarStamp(endMs)}`,
    ctz: safeTimezone(settings.timezone),
    details: detailsParts.join("\n\n"),
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function toDateTimeLocalInput(
  isoDate: string | null | undefined,
  timezone?: string | null
): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const tz = safeTimezone(timezone);
  const parts = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: tz,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

export function fromDateTimeLocalInput(
  localValue: string | null | undefined,
  timezone?: string | null
): string | null {
  if (!localValue || !localValue.trim()) return null;
  const trimmed = localValue.trim();

  // If already contains timezone offset or Z, trust it
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  const tz = safeTimezone(timezone);
  const offsetMap: Record<string, string> = {
    "Asia/Jakarta": "+07:00",
    "Asia/Makassar": "+08:00",
    "Asia/Jayapura": "+09:00",
  };
  const offset = offsetMap[tz] ?? "+07:00";
  const withSeconds = trimmed.length === 16 ? `${trimmed}:00` : trimmed;
  const parsed = new Date(`${withSeconds}${offset}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
