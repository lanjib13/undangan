import "server-only";
import type { Prisma } from "@prisma/client";
import { isPrismaKnownError, prisma } from "@/lib/prisma";
import { AppError } from "@/lib/utils/api-response";
import { generateGuestSlug } from "@/lib/utils/slug";
import {
  DEFAULT_PAGE_LIMIT,
  type BulkGuestEntry,
} from "@/lib/validation/schemas";
import type { AdminGuestItem } from "@/types/api";

export interface GuestListOptions {
  search?: string;
  page?: number;
  limit?: number;
}

export interface GuestListResult {
  items: AdminGuestItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function toAdminGuestItem(row: {
  id: string;
  name: string;
  whatsapp: string | null;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  _count?: { wishes: number };
}): AdminGuestItem {
  return {
    id: row.id,
    name: row.name,
    whatsapp: row.whatsapp,
    slug: row.slug,
    wishCount: row._count?.wishes ?? 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listGuests(
  options: GuestListOptions = {}
): Promise<GuestListResult> {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || DEFAULT_PAGE_LIMIT));
  const search = options.search?.trim() || "";
  const skip = (page - 1) * limit;

  const where: Prisma.GuestWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  try {
    const [rows, total] = await prisma.$transaction([
      prisma.guest.findMany({
        where,
        include: { _count: { select: { wishes: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.guest.count({ where }),
    ]);

    return {
      items: rows.map(toAdminGuestItem),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  } catch {
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat daftar tamu.");
  }
}

export async function getGuestById(id: string): Promise<AdminGuestItem | null> {
  try {
    const row = await prisma.guest.findUnique({
      where: { id },
      include: { _count: { select: { wishes: true } } },
    });
    return row ? toAdminGuestItem(row) : null;
  } catch {
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat data tamu.");
  }
}

async function findExistingLowerNames(names: string[]): Promise<Set<string>> {
  const uniqueNames = Array.from(new Set(names.map((n) => n.trim())));
  if (uniqueNames.length === 0) return new Set();

  try {
    const rows = await prisma.guest.findMany({
      select: { name: true },
    });
    const existing = new Set(rows.map((row) => row.name.trim().toLowerCase()));
    const duplicates = new Set<string>();
    for (const name of uniqueNames) {
      if (existing.has(name.toLowerCase())) {
        duplicates.add(name.toLowerCase());
      }
    }
    return duplicates;
  } catch {
    return new Set();
  }
}

export async function createGuest(
  name: string,
  whatsapp: string | null = null
): Promise<{
  guest: AdminGuestItem;
  duplicateWarning: boolean;
}> {
  const trimmed = name.trim();
  const existingDuplicates = await findExistingLowerNames([trimmed]);

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = generateGuestSlug(trimmed);
    try {
      const row = await prisma.guest.create({
        data: { name: trimmed, whatsapp, slug },
      });

      return {
        guest: toAdminGuestItem(row),
        duplicateWarning: existingDuplicates.has(trimmed.toLowerCase()),
      };
    } catch (err) {
      if (isPrismaKnownError(err, "P2002")) {
        continue;
      }
      throw new AppError(500, "DATABASE_ERROR", "Gagal menyimpan data tamu.");
    }
  }

  throw new AppError(
    500,
    "SLUG_GENERATION_FAILED",
    "Gagal membuat link unik untuk tamu. Silakan coba lagi."
  );
}

export async function bulkCreateGuests(
  entries: Array<string | BulkGuestEntry>
): Promise<{
  guests: AdminGuestItem[];
  duplicateNames: string[];
}> {
  const normalizedEntries: BulkGuestEntry[] = entries.map((entry) =>
    typeof entry === "string"
      ? { name: entry.trim(), whatsapp: null }
      : { name: entry.name.trim(), whatsapp: entry.whatsapp ?? null }
  );

  const trimmedNames = normalizedEntries.map((e) => e.name);
  const existingDuplicates = await findExistingLowerNames(trimmedNames);
  const seenInBatch = new Set<string>();
  const duplicateNamesSet = new Set<string>();

  for (const name of trimmedNames) {
    const lower = name.toLowerCase();
    if (existingDuplicates.has(lower) || seenInBatch.has(lower)) {
      duplicateNamesSet.add(name);
    }
    seenInBatch.add(lower);
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const usedSlugs = new Set<string>();
    const payload = normalizedEntries.map((entry) => {
      let slug = generateGuestSlug(entry.name);
      while (usedSlugs.has(slug)) {
        slug = generateGuestSlug(entry.name);
      }
      usedSlugs.add(slug);
      return { name: entry.name, whatsapp: entry.whatsapp, slug };
    });

    try {
      const created = await prisma.$transaction(async (tx) =>
        tx.guest.createManyAndReturn({
          data: payload,
        })
      );

      return {
        guests: created.map((row) => toAdminGuestItem(row)),
        duplicateNames: Array.from(duplicateNamesSet),
      };
    } catch (err) {
      if (isPrismaKnownError(err, "P2002")) {
        continue;
      }
      throw new AppError(500, "DATABASE_ERROR", "Gagal menyimpan daftar tamu.");
    }
  }

  throw new AppError(
    500,
    "SLUG_GENERATION_FAILED",
    "Gagal membuat link unik untuk daftar tamu."
  );
}

export async function updateGuestName(
  id: string,
  name: string,
  whatsapp?: string | null
): Promise<AdminGuestItem> {
  const trimmed = name.trim();

  try {
    // SRS-GUEST-06: Updating name/WA NEVER updates slug.
    const row = await prisma.guest.update({
      where: { id },
      data: {
        name: trimmed,
        ...(whatsapp !== undefined ? { whatsapp } : {}),
      },
      include: { _count: { select: { wishes: true } } },
    });
    return toAdminGuestItem(row);
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Data tamu tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal memperbarui data tamu.");
  }
}

export async function deleteGuest(id: string): Promise<void> {
  try {
    await prisma.guest.delete({
      where: { id },
    });
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Data tamu tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal menghapus tamu.");
  }
}
