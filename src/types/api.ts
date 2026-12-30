import type {
  GalleryRow,
  GiftBankAccount,
  WeddingSettingsRow,
  WishOrder,
} from "./database";

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PublicSettings {
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  groomDescription: string;
  brideDescription: string;
  groomPhoto: string | null;
  bridePhoto: string | null;
  quoteText: string;
  quoteSource: string;
  invitationText: string;
  closingText: string;
  akadAt: string | null;
  receptionAt: string | null;
  timezone: string;
  akadVenue: string;
  akadAddress: string;
  akadMapsUrl: string | null;
  receptionVenue: string;
  receptionAddress: string;
  receptionMapsUrl: string | null;
  coverImage: string | null;
  musicUrl: string | null;
  giftEnabled: boolean;
  giftTitle: string;
  giftDescription: string;
  giftBankAccounts: GiftBankAccount[];
  giftQrImage: string | null;
  giftQrLabel: string;
  giftAddress: string;
  wishOrder: WishOrder;
}

export interface PublicGalleryItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

export interface PublicWishItem {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
}

export interface PublicInvitationPayload {
  guestName: string;
  remainingWishes: number;
  maxWishes: number;
  settings: PublicSettings;
  gallery: PublicGalleryItem[];
}

export interface PublicWishesPage {
  items: PublicWishItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface AdminGuestItem {
  id: string;
  name: string;
  whatsapp: string | null;
  slug: string;
  wishCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminWishItem {
  id: string;
  guestId: string;
  guestName: string;
  guestSlug: string;
  message: string;
  isVisible: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalGuests: number;
  totalWishes: number;
  recentGuests: AdminGuestItem[];
  recentWishes: AdminWishItem[];
}

export function toPublicSettings(row: WeddingSettingsRow): PublicSettings {
  return {
    groomName: row.groom_name,
    brideName: row.bride_name,
    groomParents: row.groom_parents,
    brideParents: row.bride_parents,
    groomDescription: row.groom_description,
    brideDescription: row.bride_description,
    groomPhoto: row.groom_photo,
    bridePhoto: row.bride_photo,
    quoteText: row.quote_text,
    quoteSource: row.quote_source,
    invitationText: row.invitation_text,
    closingText: row.closing_text,
    akadAt: row.akad_at,
    receptionAt: row.reception_at,
    timezone: row.timezone || "Asia/Jakarta",
    akadVenue: row.akad_venue,
    akadAddress: row.akad_address,
    akadMapsUrl: row.akad_maps_url,
    receptionVenue: row.reception_venue,
    receptionAddress: row.reception_address,
    receptionMapsUrl: row.reception_maps_url,
    coverImage: row.cover_image,
    musicUrl: row.music_url,
    giftEnabled: row.gift_enabled,
    giftTitle: row.gift_title,
    giftDescription: row.gift_description,
    giftBankAccounts: Array.isArray(row.gift_bank_accounts)
      ? row.gift_bank_accounts
      : [],
    giftQrImage: row.gift_qr_image,
    giftQrLabel: row.gift_qr_label,
    giftAddress: row.gift_address,
    wishOrder: row.wish_order,
  };
}

export function toPublicGalleryItem(row: GalleryRow): PublicGalleryItem {
  return {
    id: row.id,
    imageUrl: row.image_url,
    caption: row.caption,
    sortOrder: row.sort_order,
  };
}
