import "server-only";
import { randomUUID } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import type { Gallery } from "@prisma/client";
import { isPrismaKnownError, prisma } from "@/lib/prisma";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/utils/api-response";
import { MAX_GALLERY_ITEMS } from "@/lib/validation/schemas";
import type { GalleryRow } from "@/types/database";
import { MEDIA_BUCKET, removeStorageObjectByUrl } from "./storage.helper";

function toGalleryRow(record: Gallery): GalleryRow {
  return {
    id: record.id,
    image_url: record.imageUrl,
    caption: record.caption,
    sort_order: record.sortOrder,
    created_at: record.createdAt.toISOString(),
  };
}

async function fetchGalleryFromDb(): Promise<GalleryRow[]> {
  try {
    const rows = await prisma.gallery.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.map(toGalleryRow);
  } catch {
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat galeri foto.");
  }
}

const getCachedGallery = unstable_cache(fetchGalleryFromDb, ["gallery-list"], {
  revalidate: 60,
  tags: ["gallery"],
});

function safeRevalidateGallery() {
  if (process.env.VITEST === "true") return;
  try {
    revalidateTag("gallery");
  } catch {
    // Ignore outside Next.js request context
  }
}

export async function listGallery(): Promise<GalleryRow[]> {
  if (process.env.VITEST === "true") {
    return fetchGalleryFromDb();
  }
  try {
    return await getCachedGallery();
  } catch {
    return fetchGalleryFromDb();
  }
}

export async function uploadGalleryPhoto(
  buffer: Buffer,
  mimeType: string,
  extension: string,
  caption?: string | null
): Promise<GalleryRow> {
  const count = await prisma.gallery.count();
  if (count >= MAX_GALLERY_ITEMS) {
    throw new AppError(
      409,
      "GALLERY_LIMIT_REACHED",
      `Batas maksimal ${MAX_GALLERY_ITEMS} foto galeri telah tercapai.`
    );
  }

  const lastItem = await prisma.gallery.findFirst({
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  const nextOrder = lastItem ? lastItem.sortOrder + 1 : 0;

  const supabase = createServiceRoleClient();
  const storagePath = `gallery/${Date.now()}-${randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    throw new AppError(500, "STORAGE_ERROR", "Gagal mengunggah foto galeri.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

  const cleanCaption = caption?.trim() ? caption.trim().slice(0, 255) : null;

  try {
    const created = await prisma.gallery.create({
      data: {
        imageUrl: publicUrl,
        caption: cleanCaption,
        sortOrder: nextOrder,
      },
    });
    safeRevalidateGallery();
    return toGalleryRow(created);
  } catch {
    await removeStorageObjectByUrl(publicUrl);
    throw new AppError(500, "DATABASE_ERROR", "Gagal menyimpan data foto galeri.");
  }
}

export async function updateGalleryItem(
  id: string,
  payload: { caption?: string | null; sort_order?: number }
): Promise<GalleryRow> {
  try {
    const updated = await prisma.gallery.update({
      where: { id },
      data: {
        ...(payload.caption !== undefined ? { caption: payload.caption } : {}),
        ...(payload.sort_order !== undefined
          ? { sortOrder: payload.sort_order }
          : {}),
      },
    });
    safeRevalidateGallery();
    return toGalleryRow(updated);
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Foto galeri tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal memperbarui foto galeri.");
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  try {
    const deleted = await prisma.gallery.delete({
      where: { id },
      select: { imageUrl: true },
    });
    safeRevalidateGallery();
    await removeStorageObjectByUrl(deleted.imageUrl);
  } catch (err) {
    if (isPrismaKnownError(err, "P2025")) {
      throw new AppError(404, "NOT_FOUND", "Foto galeri tidak ditemukan.");
    }
    throw new AppError(500, "DATABASE_ERROR", "Gagal menghapus foto galeri.");
  }
}
