import "server-only";
import { randomUUID } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import type { Prisma, WeddingSettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/utils/api-response";
import type {
  GiftBankAccount,
  MediaSettingField,
  WeddingSettingsRow,
} from "@/types/database";
import { MEDIA_BUCKET, removeStorageObjectByUrl } from "./storage.helper";

function parseGiftBankAccounts(raw: unknown): GiftBankAccount[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      bankName: typeof item.bankName === "string" ? item.bankName : "",
      accountNumber:
        typeof item.accountNumber === "string" ? item.accountNumber : "",
      accountHolder:
        typeof item.accountHolder === "string" ? item.accountHolder : "",
    }))
    .filter((item) => item.bankName && item.accountNumber);
}

function toWeddingSettingsRow(record: WeddingSettings): WeddingSettingsRow {
  return {
    id: record.id,
    singleton_key: record.singletonKey,
    groom_name: record.groomName,
    bride_name: record.brideName,
    groom_parents: record.groomParents,
    bride_parents: record.brideParents,
    groom_description: record.groomDescription,
    bride_description: record.brideDescription,
    groom_photo: record.groomPhoto,
    bride_photo: record.bridePhoto,
    quote_text: record.quoteText,
    quote_source: record.quoteSource,
    invitation_text: record.invitationText,
    closing_text: record.closingText,
    akad_at: record.akadAt ? record.akadAt.toISOString() : null,
    reception_at: record.receptionAt ? record.receptionAt.toISOString() : null,
    timezone: record.timezone,
    akad_venue: record.akadVenue,
    akad_address: record.akadAddress,
    akad_maps_url: record.akadMapsUrl,
    reception_venue: record.receptionVenue,
    reception_address: record.receptionAddress,
    reception_maps_url: record.receptionMapsUrl,
    cover_image: record.coverImage,
    music_url: record.musicUrl,
    gift_enabled: record.giftEnabled,
    gift_title: record.giftTitle,
    gift_description: record.giftDescription,
    gift_bank_accounts: parseGiftBankAccounts(record.giftBankAccounts),
    gift_qr_image: record.giftQrImage,
    gift_qr_label: record.giftQrLabel,
    gift_address: record.giftAddress,
    wish_order: record.wishOrder,
    created_at: record.createdAt.toISOString(),
    updated_at: record.updatedAt.toISOString(),
  };
}

type SettingsPatchInput = Partial<
  Omit<WeddingSettingsRow, "id" | "singleton_key" | "created_at" | "updated_at">
>;

function mapPatchToPrisma(
  payload: SettingsPatchInput
): Prisma.WeddingSettingsUpdateInput {
  const data: Prisma.WeddingSettingsUpdateInput = {};

  if (payload.groom_name !== undefined) data.groomName = payload.groom_name;
  if (payload.bride_name !== undefined) data.brideName = payload.bride_name;
  if (payload.groom_parents !== undefined) data.groomParents = payload.groom_parents;
  if (payload.bride_parents !== undefined) data.brideParents = payload.bride_parents;
  if (payload.groom_description !== undefined)
    data.groomDescription = payload.groom_description;
  if (payload.bride_description !== undefined)
    data.brideDescription = payload.bride_description;
  if (payload.groom_photo !== undefined) data.groomPhoto = payload.groom_photo;
  if (payload.bride_photo !== undefined) data.bridePhoto = payload.bride_photo;
  if (payload.quote_text !== undefined) data.quoteText = payload.quote_text;
  if (payload.quote_source !== undefined) data.quoteSource = payload.quote_source;
  if (payload.invitation_text !== undefined)
    data.invitationText = payload.invitation_text;
  if (payload.closing_text !== undefined) data.closingText = payload.closing_text;
  if (payload.akad_at !== undefined) {
    data.akadAt = payload.akad_at ? new Date(payload.akad_at) : null;
  }
  if (payload.reception_at !== undefined) {
    data.receptionAt = payload.reception_at
      ? new Date(payload.reception_at)
      : null;
  }
  if (payload.timezone !== undefined) data.timezone = payload.timezone;
  if (payload.akad_venue !== undefined) data.akadVenue = payload.akad_venue;
  if (payload.akad_address !== undefined) data.akadAddress = payload.akad_address;
  if (payload.akad_maps_url !== undefined) data.akadMapsUrl = payload.akad_maps_url;
  if (payload.reception_venue !== undefined)
    data.receptionVenue = payload.reception_venue;
  if (payload.reception_address !== undefined)
    data.receptionAddress = payload.reception_address;
  if (payload.reception_maps_url !== undefined)
    data.receptionMapsUrl = payload.reception_maps_url;
  if (payload.cover_image !== undefined) data.coverImage = payload.cover_image;
  if (payload.music_url !== undefined) data.musicUrl = payload.music_url;
  if (payload.gift_enabled !== undefined) data.giftEnabled = payload.gift_enabled;
  if (payload.gift_title !== undefined) data.giftTitle = payload.gift_title;
  if (payload.gift_description !== undefined)
    data.giftDescription = payload.gift_description;
  if (payload.gift_bank_accounts !== undefined) {
    data.giftBankAccounts =
      payload.gift_bank_accounts as unknown as Prisma.InputJsonValue;
  }
  if (payload.gift_qr_image !== undefined) data.giftQrImage = payload.gift_qr_image;
  if (payload.gift_qr_label !== undefined) data.giftQrLabel = payload.gift_qr_label;
  if (payload.gift_address !== undefined) data.giftAddress = payload.gift_address;
  if (payload.wish_order !== undefined) data.wishOrder = payload.wish_order;

  return data;
}

async function fetchWeddingSettingsFromDb(): Promise<WeddingSettingsRow> {
  try {
    const existing = await prisma.weddingSettings.findUnique({
      where: { singletonKey: true },
    });
    if (existing) {
      return toWeddingSettingsRow(existing);
    }

    const created = await prisma.weddingSettings.upsert({
      where: { singletonKey: true },
      update: {},
      create: { singletonKey: true },
    });
    return toWeddingSettingsRow(created);
  } catch {
    throw new AppError(
      500,
      "DATABASE_ERROR",
      "Gagal memuat pengaturan undangan."
    );
  }
}

const getCachedWeddingSettings = unstable_cache(
  fetchWeddingSettingsFromDb,
  ["wedding-settings"],
  { revalidate: 60, tags: ["wedding-settings"] }
);

function safeRevalidateSettings() {
  if (process.env.VITEST === "true") return;
  try {
    revalidateTag("wedding-settings");
  } catch {
    // Ignore outside Next.js request context
  }
}

export async function getWeddingSettings(): Promise<WeddingSettingsRow> {
  if (process.env.VITEST === "true") {
    return fetchWeddingSettingsFromDb();
  }
  try {
    return await getCachedWeddingSettings();
  } catch {
    return fetchWeddingSettingsFromDb();
  }
}

export async function updateWeddingSettings(
  payload: SettingsPatchInput
): Promise<WeddingSettingsRow> {
  const current = await fetchWeddingSettingsFromDb();

  try {
    const updated = await prisma.weddingSettings.update({
      where: { id: current.id },
      data: mapPatchToPrisma(payload),
    });
    safeRevalidateSettings();
    return toWeddingSettingsRow(updated);
  } catch {
    throw new AppError(
      500,
      "DATABASE_ERROR",
      "Gagal menyimpan pengaturan undangan."
    );
  }
}

export async function uploadSettingMedia(
  field: MediaSettingField,
  buffer: Buffer,
  mimeType: string,
  extension: string
): Promise<WeddingSettingsRow> {
  const supabase = createServiceRoleClient();
  const current = await getWeddingSettings();
  const folder =
    field === "music_url" ? "audio" : field === "gift_qr_image" ? "gift" : "settings";
  const storagePath = `${folder}/${field}-${Date.now()}-${randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    throw new AppError(
      500,
      "STORAGE_ERROR",
      "Gagal mengunggah berkas ke penyimpanan."
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

  const oldUrl = current[field];
  const updated = await updateWeddingSettings({ [field]: publicUrl });

  if (oldUrl && oldUrl !== publicUrl) {
    await removeStorageObjectByUrl(oldUrl);
  }

  return updated;
}

export async function deleteSettingMedia(
  field: MediaSettingField
): Promise<WeddingSettingsRow> {
  const current = await getWeddingSettings();
  const oldUrl = current[field];
  const updated = await updateWeddingSettings({ [field]: null });

  if (oldUrl) {
    await removeStorageObjectByUrl(oldUrl);
  }

  return updated;
}
