import { NextResponse } from "next/server";
import { jsonError } from "@/lib/utils/api-response";

function normalizeHost(raw: string | null): string | null {
  if (!raw) return null;
  const first = raw.split(",")[0]?.trim().toLowerCase();
  return first || null;
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const expectedHost =
    normalizeHost(request.headers.get("x-forwarded-host")) ??
    normalizeHost(request.headers.get("host"));

  if (!expectedHost) {
    return false;
  }

  const candidateUrl = origin ?? referer;
  if (!candidateUrl) {
    // Allow non-browser clients (e.g., server tests / curl) only when Fetch-Site is not cross-site
    const secFetchSite = request.headers.get("sec-fetch-site");
    return secFetchSite !== "cross-site";
  }

  try {
    const parsed = new URL(candidateUrl);
    return parsed.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

export function verifyCsrfOrigin(request: Request): NextResponse | null {
  if (!isSameOriginRequest(request)) {
    return jsonError(403, "CSRF_FORBIDDEN", "Asal permintaan tidak diizinkan.");
  }
  return null;
}
