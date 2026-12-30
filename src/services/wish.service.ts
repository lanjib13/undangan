import "server-only";
import type { Prisma } from "@prisma/client";
import { isPrismaKnownError, prisma } from "@/lib/prisma";
import { AppError } from "@/lib/utils/api-response";
import {
  DEFAULT_PAGE_LIMIT,
  MAX_WISHES_PER_GUEST,
} from "@/lib/validation/schemas";
import type {
  AdminWishItem,
  PublicWishesPage,
  PublicWishItem,
} from "@/types/api";
import type { WishOrder } from "@/types/database";

export async function listPublicWishes(
  order: WishOrder = "desc",
  page = 1,
  limit = DEFAULT_PAGE_LIMIT
): Promise<PublicWishesPage> {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || DEFAULT_PAGE_LIMIT));
  const skip = (safePage - 1) * safeLimit;

  try {
    // Never select guestId or guest slug for public responses
    const [rows, total] = await prisma.$transaction([
      prisma.wish.findMany({
        where: { isVisible: true },
        select: {
          id: true,
          message: true,
          createdAt: true,
          guest: { select: { name: true } },
        },
        orderBy: { createdAt: order === "asc" ? "asc" : "desc" },
        skip,
        take: safeLimit,
      }),
      prisma.wish.count({ where: { isVisible: true } }),
    ]);

    const items: PublicWishItem[] = rows.map((row) => ({
      id: row.id,
      guestName: row.guest.name,
      message: row.message,
      createdAt: row.createdAt.toISOString(),
    }));

    return {
      items,
      page: safePage,
      limit: safeLimit,
      total,
      hasMore: skip + items.length < total,
    };
  } catch {
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat daftar ucapan.");
  }
}

export async function listPublicWishesForSlug(
  slug: string,
  page = 1,
  limit = DEFAULT_PAGE_LIMIT
): Promise<PublicWishesPage> {
  try {
    const guest = await prisma.guest.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!guest) {
      throw new AppError(404, "NOT_FOUND", "Undangan tidak ditemukan.");
    }

    const settings = await prisma.weddingSettings.findUnique({
      where: { singletonKey: true },
      select: { wishOrder: true },
    });

    const order: WishOrder = settings?.wishOrder === "asc" ? "asc" : "desc";
    return await listPublicWishes(order, page, limit);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(500, "DATABASE_ERROR", "Gagal memeriksa undangan.");
  }
}

export async function submitWishBySlug(
  slug: string,
  message: string
): Promise<{ wish: PublicWishItem; remainingWishes: number }> {
  const trimmed = message.trim();
  if (trimmed.length < 3 || trimmed.length > 500) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Ucapan harus terdiri dari 3 hingga 500 karakter."
    );
  }

  try {
    // SRS-WISH-03: Lock guest row FOR UPDATE inside transaction to enforce max 3 wishes atomically
    return await prisma.$transaction(async (tx) => {
      const lockedGuests = await tx.$queryRaw<Array<{ id: string; name: string }>>`
        SELECT "id", "name" FROM "guests" WHERE "slug" = ${slug} FOR UPDATE
      `;
      const guest = lockedGuests[0];

      if (!guest) {
        throw new AppError(404, "NOT_FOUND", "Undangan tidak ditemukan.");
      }

      const existingCount = await tx.wish.count({
        where: { guestId: guest.id },
      });

      if (existingCount >= MAX_WISHES_PER_GUEST) {
        throw new AppError(
          409,
          "WISH_LIMIT_REACHED",
          `Batas maksimal ${MAX_WISHES_PER_GUEST} ucapan untuk tamu ini telah tercapai.`
        );
      }

      const created = await tx.wish.create({
        data: {
          guestId: guest.id,
          message: trimmed,
          isVisible: true,
        },
      });

      return {
        wish: {
          id: created.id,
          guestName: guest.name,
          message: created.message,
          createdAt: created.createdAt.toISOString(),
        },
        remainingWishes: Math.max(0, MAX_WISHES_PER_GUEST - (existingCount + 1)),
      };
    });
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(500, "DATABASE_ERROR", "Gagal menyimpan ucapan.");
  }
}

export interface AdminWishListOptions {
  page?: number;
  limit?: number;
  visibility?: "all" | "visible" | "hidden";
}

function toAdminWishItem(row: {
  id: string;
  guestId: string;
  message: string;
  isVisible: boolean;
  createdAt: Date;
  guest: { name: string; slug: string };
}): AdminWishItem {
  return {
    id: row.id,
    guestId: row.guestId,
    guestName: row.guest.name,
    guestSlug: row.guest.slug,
    message: row.message,
    isVisible: row.isVisible,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listAdminWishes(
  options: AdminWishListOptions = {}
): Promise<{
  items: AdminWishItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}> {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || DEFAULT_PAGE_LIMIT));
  const skip = (page - 1) * limit;

  const where: Prisma.WishWhereInput =
    options.visibility === "visible"
      ? { isVisible: true }
      : options.visibility === "hidden"
      ? { isVisible: false }
      : {};

  try {
    const [rows, total] = await prisma.$transaction([
      prisma.wish.findMany({
        where,
        include: { guest: { select: { name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.wish.count({ where }),
    ]);

    return {
      items: rows.map(toAdminWishItem),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  } catch {
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat ucapan.");
  }
}

export async function updateWishVisibility(
  id: string,
  isVisible: boolean
): Promise<AdminWishItem> {
  try {
    const row = await prisma.wish.update({
      where: { id },
      data: { isVisible },
      include: { guest: { select: { name: true, slug: true } } },
    });
    return toAdminWishItem(row);
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Ucapan tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal memperbarui status ucapan.");
  }
}

export async function deleteWish(id: string): Promise<void> {
  try {
    await prisma.wish.delete({
      where: { id },
    });
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Ucapan tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal menghapus ucapan.");
  }
}
