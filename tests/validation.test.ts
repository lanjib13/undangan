import { describe, expect, it } from "vitest";
import {
  guestNameSchema,
  isValidGoogleMapsUrl,
  optionalMediaUrlSchema,
  parseBulkGuestLines,
  singleGuestCreateSchema,
  weddingSettingsUpdateSchema,
  wishSubmitSchema,
} from "@/lib/validation/schemas";
import { getShortDisplayName } from "@/lib/utils/names";
import {
  buildWhatsappShareUrl,
  formatWhatsappDisplay,
  normalizeWhatsappNumber,
} from "@/lib/utils/whatsapp";

describe("Validation schemas & WhatsApp helpers", () => {
  it("validates guest name after trimming (2-150 chars)", () => {
    expect(guestNameSchema.safeParse("  Budi  ").success).toBe(true);
    expect(guestNameSchema.safeParse(" A ").success).toBe(false);
    expect(guestNameSchema.safeParse("a".repeat(151)).success).toBe(false);
  });

  it("normalizes and formats Indonesian WhatsApp numbers", () => {
    expect(normalizeWhatsappNumber("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsappNumber("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeWhatsappNumber("")).toBeNull();
    expect(() => normalizeWhatsappNumber("0812abc")).toThrow();
    expect(() => normalizeWhatsappNumber("12345")).toThrow();

    expect(formatWhatsappDisplay("6281234567890")).toBe("+62 812-3456-7890");
    expect(formatWhatsappDisplay(null)).toBe("—");

    const waUrl = buildWhatsappShareUrl({
      whatsapp: "6281234567890",
      guestName: "Lanjib",
      invitationUrl: "https://undangan.test/undangan/lanjib-sakral01",
      coupleName: "Reza & Aisyah",
    });
    expect(waUrl).toContain("https://wa.me/6281234567890?text=");
    expect(waUrl).toContain("Lanjib");
  });

  it("validates single guest creation with optional WhatsApp", () => {
    const parsed = singleGuestCreateSchema.safeParse({
      name: "  Lanjib  ",
      whatsapp: "081234567890",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        name: "Lanjib",
        whatsapp: "6281234567890",
      });
    }
  });

  it("parses bulk guest lines atomically with optional WA numbers", () => {
    const result = parseBulkGuestLines(
      "Andi, 081234567890\n\nX\nSiti Aminah\nBudi; 0812abc\n" + "Z".repeat(151)
    );
    expect(result.validEntries).toEqual([
      { name: "Andi", whatsapp: "6281234567890" },
      { name: "Siti Aminah", whatsapp: null },
    ]);
    expect(result.errors).toHaveLength(3);
    expect(result.errors[0].line).toBe(3);
    expect(result.errors[1].line).toBe(5);
    expect(result.errors[2].line).toBe(6);
  });

  it("rejects bulk input with more than 200 non-empty rows", () => {
    const lines = Array.from({ length: 201 }, (_, i) => `Tamu ${i + 1}`).join("\n");
    const result = parseBulkGuestLines(lines);
    expect(result.validEntries).toEqual([]);
    expect(result.errors).toHaveLength(1);
  });

  it("validates Google Maps HTTPS allowlist strictly", () => {
    expect(isValidGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
    expect(isValidGoogleMapsUrl("https://www.google.com/maps?q=-6.2,106.8")).toBe(true);
    expect(isValidGoogleMapsUrl("https://goo.gl/maps/xyz")).toBe(true);
    expect(isValidGoogleMapsUrl("https://maps.google.co.id/?q=Jakarta")).toBe(true);

    expect(isValidGoogleMapsUrl("http://maps.app.goo.gl/abc123")).toBe(false);
    expect(isValidGoogleMapsUrl("https://google.com/search?q=test")).toBe(false);
    expect(isValidGoogleMapsUrl("https://evil.example.com/maps")).toBe(false);
    expect(isValidGoogleMapsUrl("javascript:alert(1)")).toBe(false);
  });

  it("allows safe local /images/ paths and validates Wedding Gift settings", () => {
    expect(optionalMediaUrlSchema.safeParse("/images/qris-dummy.svg").success).toBe(true);
    expect(optionalMediaUrlSchema.safeParse("/images/../secret").success).toBe(false);

    const giftParsed = weddingSettingsUpdateSchema.safeParse({
      gift_enabled: true,
      gift_title: "Tanda Kasih",
      gift_qr_image: "/images/qris-dummy.svg",
      gift_bank_accounts: [
        {
          bankName: "BSI",
          accountNumber: "7182930456",
          accountHolder: "Muhammad Reza Pratama",
        },
      ],
    });
    expect(giftParsed.success).toBe(true);
  });

  it("extracts concise display names for cover and hero typography", () => {
    expect(getShortDisplayName("Muhammad Reza Pratama, S.E.")).toBe("Reza");
    expect(getShortDisplayName("Aisyah Nurul Hasanah, S.Pd.")).toBe("Aisyah");
    expect(getShortDisplayName("Dr. H. Hendra Wijaya")).toBe("Hendra");
    expect(getShortDisplayName("Lanjib")).toBe("Lanjib");
    expect(getShortDisplayName("")).toBe("");
  });

  it("validates wish message length 3-500 after trim", () => {
    expect(
      wishSubmitSchema.safeParse({ slug: "ahmad-k7m2p9xq", message: "  Selamat!  " })
        .success
    ).toBe(true);
    expect(
      wishSubmitSchema.safeParse({ slug: "ahmad-k7m2p9xq", message: "ok" }).success
    ).toBe(false);
    expect(
      wishSubmitSchema.safeParse({ slug: "ahmad-k7m2p9xq", message: "a".repeat(501) })
        .success
    ).toBe(false);
  });
});
