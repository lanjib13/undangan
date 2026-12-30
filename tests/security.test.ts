import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "@/lib/security/csrf";

describe("CSRF origin check (SRS-SEC-04)", () => {
  it("allows matching Origin and Host", () => {
    const req = new Request("https://undangan.test/api/wishes", {
      method: "POST",
      headers: {
        host: "undangan.test",
        origin: "https://undangan.test",
      },
    });
    expect(isSameOriginRequest(req)).toBe(true);
  });

  it("blocks mismatched cross-origin requests", () => {
    const req = new Request("https://undangan.test/api/wishes", {
      method: "POST",
      headers: {
        host: "undangan.test",
        origin: "https://evil.example.com",
      },
    });
    expect(isSameOriginRequest(req)).toBe(false);
  });

  it("supports X-Forwarded-Host behind reverse proxy", () => {
    const req = new Request("http://localhost:3000/api/wishes", {
      method: "POST",
      headers: {
        host: "internal:3000",
        "x-forwarded-host": "undangan-prod.vercel.app",
        origin: "https://undangan-prod.vercel.app",
      },
    });
    expect(isSameOriginRequest(req)).toBe(true);
  });
});
