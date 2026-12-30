import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { AppError } from "@/lib/utils/api-response";

const RATE_LIMIT_MAX_HITS = 5;
const RATE_LIMIT_WINDOW_SECONDS = 60;
const RETENTION_MS = 24 * 60 * 60 * 1000;

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown-ip";
}

export function hashRateLimitKey(rawIp: string): string {
  const salt =
    process.env.RATE_LIMIT_SALT ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "undangan-rate-limit-default-salt";

  return createHash("sha256").update(`${salt}:${rawIp}`).digest("hex");
}

export async function enforceWishRateLimit(request: Request): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new AppError(
      500,
      "CONFIG_ERROR",
      "Konfigurasi database server belum lengkap."
    );
  }

  const ip = extractClientIp(request);
  const keyHash = hashRateLimitKey(ip);
  const nowMs = Date.now();
  const windowMs = RATE_LIMIT_WINDOW_SECONDS * 1000;
  const windowStart = new Date(Math.floor(nowMs / windowMs) * windowMs);
  const cutoff = new Date(nowMs - RETENTION_MS);

  try {
    // Clean expired rate limit records older than 24 hours (SRS-SEC-06)
    await prisma.rateLimit.deleteMany({
      where: {
        windowStart: { lt: cutoff },
      },
    });

    // Atomic upsert increment on (key_hash, window_start)
    const rows = await prisma.$queryRaw<Array<{ hit_count: number }>>`
      INSERT INTO "rate_limits" ("id", "key_hash", "window_start", "hit_count", "created_at")
      VALUES (${randomUUID()}::uuid, ${keyHash}, ${windowStart}, 1, now())
      ON CONFLICT ("key_hash", "window_start")
      DO UPDATE SET "hit_count" = "rate_limits"."hit_count" + 1
      RETURNING "hit_count"
    `;

    const hitCount = Number(rows[0]?.hit_count ?? 1);
    if (hitCount > RATE_LIMIT_MAX_HITS) {
      const retryAfter = Math.max(
        1,
        Math.ceil((windowStart.getTime() + windowMs - nowMs) / 1000)
      );
      throw new AppError(
        429,
        "TOO_MANY_REQUESTS",
        `Terlalu banyak permintaan. Silakan coba lagi dalam ${retryAfter} detik.`,
        { retryAfterSeconds: retryAfter }
      );
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      500,
      "RATE_LIMIT_ERROR",
      "Tidak dapat memverifikasi batas permintaan saat ini."
    );
  }
}
