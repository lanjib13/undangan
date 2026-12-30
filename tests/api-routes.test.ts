import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const mockRequireAdminApi = vi.fn();
const mockEnforceWishRateLimit = vi.fn();
const mockUpdateGuestName = vi.fn();
const mockGetPersonalInvitation = vi.fn();
const mockSubmitWishBySlug = vi.fn();
const mockListPublicWishesForSlug = vi.fn();

vi.mock("@/lib/auth/admin", () => ({
  requireAdminApi: () => mockRequireAdminApi(),
}));

vi.mock("@/lib/security/rate-limit", () => ({
  enforceWishRateLimit: (req: Request) => mockEnforceWishRateLimit(req),
}));

vi.mock("@/services/guest.service", () => ({
  listGuests: vi.fn(),
  getGuestById: vi.fn(),
  createGuest: vi.fn(),
  bulkCreateGuests: vi.fn(),
  updateGuestName: (id: string, name: string) => mockUpdateGuestName(id, name),
  deleteGuest: vi.fn(),
}));

vi.mock("@/services/invitation.service", () => ({
  getPersonalInvitation: (slug: string) => mockGetPersonalInvitation(slug),
}));

vi.mock("@/services/wish.service", () => ({
  listAdminWishes: vi.fn(),
  submitWishBySlug: (slug: string, message: string) =>
    mockSubmitWishBySlug(slug, message),
  listPublicWishesForSlug: (slug: string, page: number, limit: number) =>
    mockListPublicWishesForSlug(slug, page, limit),
  updateWishVisibility: vi.fn(),
  deleteWish: vi.fn(),
}));

import { GET as getGuestsRoute } from "@/app/api/guests/route";
import { PATCH as patchGuestRoute } from "@/app/api/guests/[id]/route";
import { GET as getInvitationRoute } from "@/app/api/invitation/[slug]/route";
import { GET as getInvitationWishesRoute } from "@/app/api/invitation/[slug]/wishes/route";
import { POST as postWishRoute } from "@/app/api/wishes/route";
import { AppError } from "@/lib/utils/api-response";

describe("API routes security & business rules (T-02, T-04, T-05, T-06, T-07, T-08)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnforceWishRateLimit.mockResolvedValue(undefined);
  });

  it("T-02: rejects non-admin caller with 403 on admin endpoint", async () => {
    mockRequireAdminApi.mockResolvedValue({
      user: null,
      error: NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Akses khusus admin." } },
        { status: 403 }
      ),
    });

    const req = new Request("https://undangan.test/api/guests");
    const res = await getGuestsRoute(req);
    expect(res.status).toBe(403);
  });

  it("T-04: editing guest name preserves existing slug", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" }, error: null });
    mockUpdateGuestName.mockResolvedValue({
      id: "11111111-1111-4111-8111-111111111111",
      name: "Nama Baru",
      slug: "nama-lama-k7m2p9xq",
      wishCount: 0,
      createdAt: "2026-12-30T00:00:00Z",
      updatedAt: "2026-12-30T01:00:00Z",
    });

    const req = new Request(
      "https://undangan.test/api/guests/11111111-1111-4111-8111-111111111111",
      {
        method: "PATCH",
        headers: {
          host: "undangan.test",
          origin: "https://undangan.test",
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Nama Baru" }),
      }
    );

    const res = await patchGuestRoute(req, {
      params: Promise.resolve({ id: "11111111-1111-4111-8111-111111111111" }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.guest.name).toBe("Nama Baru");
    expect(body.guest.slug).toBe("nama-lama-k7m2p9xq");
  });

  it("T-05: returns 404 without guest data for unknown slug", async () => {
    mockGetPersonalInvitation.mockResolvedValue(null);

    const req = new Request("https://undangan.test/api/invitation/random-slug-0000");
    const res = await getInvitationRoute(req, {
      params: Promise.resolve({ slug: "random-slug-0000" }),
    });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.guestName).toBeUndefined();
  });

  it("T-06: returns 409 when atomic 3-wish cap is reached", async () => {
    mockSubmitWishBySlug.mockRejectedValue(
      new AppError(
        409,
        "WISH_LIMIT_REACHED",
        "Batas maksimal 3 ucapan untuk tamu ini telah tercapai."
      )
    );

    const req = new Request("https://undangan.test/api/wishes", {
      method: "POST",
      headers: {
        host: "undangan.test",
        origin: "https://undangan.test",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        slug: "ahmad-k7m2p9xq",
        message: "Ucapan keempat yang ditolak",
      }),
    });

    const res = await postWishRoute(req);
    const body = await res.json();
    expect(res.status).toBe(409);
    expect(body.error.code).toBe("WISH_LIMIT_REACHED");
  });

  it("T-07: preserves script tag as plain text without server-side stripping crash", async () => {
    const xssPayload = "<script>alert('xss')</script> Selamat!";
    mockSubmitWishBySlug.mockResolvedValue({
      wish: {
        id: "w-1",
        guestName: "Ahmad",
        message: xssPayload,
        createdAt: "2026-12-30T00:00:00Z",
      },
      remainingWishes: 2,
    });

    const req = new Request("https://undangan.test/api/wishes", {
      method: "POST",
      headers: {
        host: "undangan.test",
        origin: "https://undangan.test",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        slug: "ahmad-k7m2p9xq",
        message: xssPayload,
      }),
    });

    const res = await postWishRoute(req);
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.wish.message).toBe(xssPayload);
  });

  it("T-08: public wishes route returns only visible wishes without guest_id or slug", async () => {
    mockListPublicWishesForSlug.mockResolvedValue({
      items: [
        {
          id: "w-visible",
          guestName: "Siti",
          message: "Barakallah!",
          createdAt: "2026-12-30T00:00:00Z",
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
      hasMore: false,
    });

    const req = new Request(
      "https://undangan.test/api/invitation/siti-k7m2p9xq/wishes?page=1&limit=20"
    );
    const res = await getInvitationWishesRoute(req, {
      params: Promise.resolve({ slug: "siti-k7m2p9xq" }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.items).toHaveLength(1);
    expect(body.items[0].guest_id).toBeUndefined();
    expect(body.items[0].slug).toBeUndefined();
  });
});
