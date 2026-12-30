import { describe, expect, it } from "vitest";
import {
  generateGuestSlug,
  generateRandomCode,
  slugifyName,
} from "@/lib/utils/slug";

describe("Slug utilities (SRS-GUEST-04)", () => {
  it("formats normal guest names into lowercase hyphenated slugs", () => {
    expect(slugifyName("Ahmad Fauzi & Partner")).toBe("ahmad-fauzi-partner");
    expect(slugifyName("  Dr. Siti  Aminah  ")).toBe("dr-siti-aminah");
  });

  it("falls back to 'tamu' when name contains no alphanumeric characters", () => {
    expect(slugifyName("!!! --- @@@")).toBe("tamu");
  });

  it("truncates name part to max 60 chars without trailing hyphen", () => {
    const longName = "A".repeat(45) + " " + "B".repeat(45);
    const result = slugifyName(longName);
    expect(result.length).toBeLessThanOrEqual(60);
    expect(result.endsWith("-")).toBe(false);
  });

  it("generates an 8-character lowercase alphanumeric random code", () => {
    const code = generateRandomCode(8);
    expect(code).toMatch(/^[a-z0-9]{8}$/);
  });

  it("T-03: generates 100 unique slugs even for identical guest names", () => {
    const slugs = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const slug = generateGuestSlug("Budi Santoso");
      expect(slug).toMatch(/^budi-santoso-[a-z0-9]{8}$/);
      slugs.add(slug);
    }
    expect(slugs.size).toBe(100);
  });
});
