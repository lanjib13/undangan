import { beforeEach, describe, expect, it, vi } from "vitest";

const mockTxQueryRaw = vi.fn();
const mockTxWishCount = vi.fn();
const mockTxWishCreate = vi.fn();
const mockTxGuestCreateManyAndReturn = vi.fn();

const mockGuestFindMany = vi.fn();
const mockRateLimitDeleteMany = vi.fn();
const mockPrismaQueryRaw = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/lib/prisma", () => ({
  isDatabaseConfigured: () => true,
  isPrismaKnownError: (err: unknown, code: string) =>
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === code,
  prisma: {
    guest: {
      findMany: (...args: unknown[]) => mockGuestFindMany(...args),
    },
    rateLimit: {
      deleteMany: (...args: unknown[]) => mockRateLimitDeleteMany(...args),
    },
    $queryRaw: (...args: unknown[]) => mockPrismaQueryRaw(...args),
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

import { enforceWishRateLimit } from "@/lib/security/rate-limit";
import { bulkCreateGuests } from "@/services/guest.service";
import { submitWishBySlug } from "@/services/wish.service";

describe("Prisma services & atomic transactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submitWishBySlug locks guest row FOR UPDATE and saves wish when below limit", async () => {
    const now = new Date("2026-12-30T07:00:00Z");
    mockTxQueryRaw.mockResolvedValue([{ id: "g-1", name: "Ahmad" }]);
    mockTxWishCount.mockResolvedValue(1);
    mockTxWishCreate.mockResolvedValue({
      id: "w-2",
      guestId: "g-1",
      message: "Barakallah!",
      isVisible: true,
      createdAt: now,
    });

    mockTransaction.mockImplementation(
      async (fn: (tx: Record<string, unknown>) => Promise<unknown>) =>
        fn({
          $queryRaw: mockTxQueryRaw,
          wish: {
            count: mockTxWishCount,
            create: mockTxWishCreate,
          },
        })
    );

    const result = await submitWishBySlug("ahmad-12345678", "  Barakallah!  ");
    expect(mockTxQueryRaw).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      wish: {
        id: "w-2",
        guestName: "Ahmad",
        message: "Barakallah!",
        createdAt: now.toISOString(),
      },
      remainingWishes: 1,
    });
  });

  it("submitWishBySlug rejects with 409 when guest already has 3 wishes", async () => {
    mockTxQueryRaw.mockResolvedValue([{ id: "g-1", name: "Ahmad" }]);
    mockTxWishCount.mockResolvedValue(3);

    mockTransaction.mockImplementation(
      async (fn: (tx: Record<string, unknown>) => Promise<unknown>) =>
        fn({
          $queryRaw: mockTxQueryRaw,
          wish: {
            count: mockTxWishCount,
            create: mockTxWishCreate,
          },
        })
    );

    await expect(
      submitWishBySlug("ahmad-12345678", "Ucapan keempat")
    ).rejects.toMatchObject({
      status: 409,
      code: "WISH_LIMIT_REACHED",
    });
    expect(mockTxWishCreate).not.toHaveBeenCalled();
  });

  it("submitWishBySlug returns 404 for unknown slug", async () => {
    mockTxQueryRaw.mockResolvedValue([]);
    mockTransaction.mockImplementation(
      async (fn: (tx: Record<string, unknown>) => Promise<unknown>) =>
        fn({
          $queryRaw: mockTxQueryRaw,
          wish: { count: mockTxWishCount, create: mockTxWishCreate },
        })
    );

    await expect(
      submitWishBySlug("tidak-ada-00000000", "Halo!")
    ).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("enforceWishRateLimit allows <= 5 hits and rejects 6th hit with 429", async () => {
    mockRateLimitDeleteMany.mockResolvedValue({ count: 0 });
    mockPrismaQueryRaw.mockResolvedValueOnce([{ hit_count: 5 }]);

    const req = new Request("https://undangan.test/api/wishes", {
      headers: { "x-forwarded-for": "203.0.113.10" },
    });
    await expect(enforceWishRateLimit(req)).resolves.toBeUndefined();

    mockPrismaQueryRaw.mockResolvedValueOnce([{ hit_count: 6 }]);
    await expect(enforceWishRateLimit(req)).rejects.toMatchObject({
      status: 429,
      code: "TOO_MANY_REQUESTS",
    });
  });

  it("bulkCreateGuests inserts batch in transaction and reports duplicate names", async () => {
    const now = new Date("2026-12-30T07:00:00Z");
    mockGuestFindMany.mockResolvedValue([{ name: "Budi Santoso" }]);
    mockTxGuestCreateManyAndReturn.mockResolvedValue([
      { id: "1", name: "Budi Santoso", whatsapp: null, slug: "budi-santoso-aaaaaaaa", createdAt: now, updatedAt: now },
      { id: "2", name: "Siti Aminah", whatsapp: "6281234567890", slug: "siti-aminah-bbbbbbbb", createdAt: now, updatedAt: now },
    ]);

    mockTransaction.mockImplementation(
      async (fn: (tx: Record<string, unknown>) => Promise<unknown>) =>
        fn({
          guest: {
            createManyAndReturn: mockTxGuestCreateManyAndReturn,
          },
        })
    );

    const result = await bulkCreateGuests(["Budi Santoso", "Siti Aminah"]);
    expect(result.guests).toHaveLength(2);
    expect(result.duplicateNames).toEqual(["Budi Santoso"]);
  });
});
