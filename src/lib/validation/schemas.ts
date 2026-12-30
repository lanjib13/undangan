import { z } from "zod";
import { safeTimezone } from "@/lib/utils/date";
import { normalizeWhatsappNumber } from "@/lib/utils/whatsapp";

export const MAX_BULK_GUESTS = 200;
export const MAX_WISHES_PER_GUEST = 3;
export const MAX_GALLERY_ITEMS = 30;
export const DEFAULT_PAGE_LIMIT = 20;

const ALLOWED_EXACT_MAPS_HOSTS = new Set([
  "maps.app.goo.gl",
  "maps.google.com",
  "maps.google.co.id",
]);

const ALLOWED_PATH_MAPS_HOSTS = new Set([
  "goo.gl",
  "google.com",
  "www.google.com",
  "google.co.id",
  "www.google.co.id",
]);

export function isValidGoogleMapsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  if (ALLOWED_EXACT_MAPS_HOSTS.has(host)) {
    return true;
  }

  if (ALLOWED_PATH_MAPS_HOSTS.has(host)) {
    return parsed.pathname === "/maps" || parsed.pathname.startsWith("/maps/");
  }

  return false;
}

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").max(255),
  password: z.string().min(1, "Kata sandi wajib diisi.").max(255),
});

export const guestNameSchema = z
  .string()
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(2, "Nama tamu minimal 2 karakter.")
      .max(150, "Nama tamu maksimal 150 karakter.")
  );

export const optionalWhatsappSchema = z
  .string()
  .nullable()
  .optional()
  .transform((val, ctx) => {
    if (val === undefined || val === null || val.trim() === "") {
      return null;
    }
    try {
      return normalizeWhatsappNumber(val);
    } catch (err) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          err instanceof Error
            ? err.message
            : "Format nomor WhatsApp tidak valid.",
      });
      return z.NEVER;
    }
  });

export const singleGuestCreateSchema = z.object({
  name: guestNameSchema,
  whatsapp: optionalWhatsappSchema,
});

export const guestUpdateSchema = z.object({
  name: guestNameSchema,
  whatsapp: optionalWhatsappSchema,
});

export interface BulkLineError {
  line: number;
  value: string;
  message: string;
}

export interface BulkGuestEntry {
  name: string;
  whatsapp: string | null;
}

export interface BulkParseResult {
  validEntries: BulkGuestEntry[];
  validNames: string[];
  errors: BulkLineError[];
}

export function parseBulkGuestLines(rawText: string): BulkParseResult {
  const lines = rawText.split(/\r?\n/);
  const validEntries: BulkGuestEntry[] = [];
  const errors: BulkLineError[] = [];

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    const lineNumber = index + 1;
    // Support separators: comma, semicolon, pipe, or tab
    const parts = trimmed.split(/[,;|\t]/);
    const namePart = (parts[0] ?? "").trim();
    const waPart = parts.slice(1).join("").trim();

    if (namePart.length < 2) {
      errors.push({
        line: lineNumber,
        value: trimmed,
        message: "Nama minimal 2 karakter.",
      });
      return;
    }
    if (namePart.length > 150) {
      errors.push({
        line: lineNumber,
        value: trimmed.slice(0, 40) + "...",
        message: "Nama maksimal 150 karakter.",
      });
      return;
    }

    let normalizedWa: string | null = null;
    if (waPart) {
      try {
        normalizedWa = normalizeWhatsappNumber(waPart);
      } catch (err) {
        errors.push({
          line: lineNumber,
          value: waPart,
          message:
            err instanceof Error
              ? err.message
              : "Format nomor WhatsApp tidak valid.",
        });
        return;
      }
    }

    validEntries.push({
      name: namePart,
      whatsapp: normalizedWa,
    });
  });

  if (validEntries.length + errors.length > MAX_BULK_GUESTS) {
    return {
      validEntries: [],
      validNames: [],
      errors: [
        {
          line: 0,
          value: "",
          message: `Maksimal ${MAX_BULK_GUESTS} nama tamu dalam satu kali simpan.`,
        },
      ],
    };
  }

  return {
    validEntries,
    validNames: validEntries.map((entry) => entry.name),
    errors,
  };
}

export const wishSubmitSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "Link undangan tidak valid.")
    .max(200, "Link undangan tidak valid.")
    .regex(/^[a-z0-9-]+$/, "Link undangan tidak valid."),
  message: z
    .string()
    .transform((val) => val.trim())
    .pipe(
      z
        .string()
        .min(3, "Ucapan minimal 3 karakter.")
        .max(500, "Ucapan maksimal 500 karakter.")
    ),
});

export const wishVisibilitySchema = z.object({
  is_visible: z.boolean(),
});

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((val) => (val === "" ? null : val));

const optionalMapsUrlSchema = z
  .string()
  .trim()
  .max(500, "URL peta maksimal 500 karakter.")
  .nullable()
  .optional()
  .transform((val) => (val === "" ? null : val))
  .refine(
    (val) => val === null || val === undefined || isValidGoogleMapsUrl(val),
    "URL peta harus menggunakan HTTPS dan domain Google Maps yang valid."
  );

const optionalIsoDateSchema = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((val) => (val === "" ? null : val))
  .refine((val) => {
    if (val === null || val === undefined) return true;
    return !Number.isNaN(new Date(val).getTime());
  }, "Format tanggal tidak valid.");

export const optionalMediaUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .nullable()
  .optional()
  .transform((val) => (val === "" ? null : val))
  .refine((val) => {
    if (val === null || val === undefined) return true;
    if (val.startsWith("/images/") && !val.includes("..")) {
      return true;
    }
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL media tidak valid.");

export const giftBankAccountSchema = z.object({
  bankName: z.string().trim().min(2, "Nama bank/e-wallet wajib diisi.").max(80),
  accountNumber: z
    .string()
    .trim()
    .min(4, "Nomor rekening/e-wallet minimal 4 karakter.")
    .max(60),
  accountHolder: z
    .string()
    .trim()
    .min(2, "Nama pemilik rekening wajib diisi.")
    .max(120),
});

export const weddingSettingsUpdateSchema = z.object({
  groom_name: z.string().trim().max(150).optional(),
  bride_name: z.string().trim().max(150).optional(),
  groom_parents: z.string().trim().max(255).optional(),
  bride_parents: z.string().trim().max(255).optional(),
  groom_description: z.string().trim().max(1000).optional(),
  bride_description: z.string().trim().max(1000).optional(),
  groom_photo: optionalMediaUrlSchema,
  bride_photo: optionalMediaUrlSchema,
  quote_text: z.string().trim().max(1000).optional(),
  quote_source: z.string().trim().max(150).optional(),
  invitation_text: z.string().trim().max(1000).optional(),
  closing_text: z.string().trim().max(1000).optional(),
  akad_at: optionalIsoDateSchema,
  reception_at: optionalIsoDateSchema,
  timezone: z
    .string()
    .trim()
    .max(64)
    .optional()
    .transform((val) => (val ? safeTimezone(val) : undefined)),
  akad_venue: z.string().trim().max(255).optional(),
  akad_address: z.string().trim().max(1000).optional(),
  akad_maps_url: optionalMapsUrlSchema,
  reception_venue: z.string().trim().max(255).optional(),
  reception_address: z.string().trim().max(1000).optional(),
  reception_maps_url: optionalMapsUrlSchema,
  cover_image: optionalMediaUrlSchema,
  music_url: optionalMediaUrlSchema,
  gift_enabled: z.boolean().optional(),
  gift_title: z.string().trim().max(150).optional(),
  gift_description: z.string().trim().max(1000).optional(),
  gift_bank_accounts: z.array(giftBankAccountSchema).max(10).optional(),
  gift_qr_image: optionalMediaUrlSchema,
  gift_qr_label: z.string().trim().max(100).optional(),
  gift_address: z.string().trim().max(500).optional(),
  wish_order: z.enum(["asc", "desc"]).optional(),
});

export const galleryUpdateSchema = z.object({
  caption: optionalNullableString(255),
  sort_order: z.number().int().min(0).max(9999).optional(),
});

export const mediaSettingFieldSchema = z.enum([
  "cover_image",
  "groom_photo",
  "bride_photo",
  "music_url",
  "gift_qr_image",
]);
