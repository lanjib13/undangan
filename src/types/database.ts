export type WishOrder = "asc" | "desc";

export interface GiftBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface GuestRow {
  id: string;
  name: string;
  whatsapp: string | null;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface WishRow {
  id: string;
  guest_id: string;
  message: string;
  is_visible: boolean;
  created_at: string;
}

export interface WishWithGuestRow extends WishRow {
  guests: { name: string; slug?: string } | { name: string; slug?: string }[] | null;
}

export interface WeddingSettingsRow {
  id: string;
  singleton_key: boolean;
  groom_name: string;
  bride_name: string;
  groom_parents: string;
  bride_parents: string;
  groom_description: string;
  bride_description: string;
  groom_photo: string | null;
  bride_photo: string | null;
  quote_text: string;
  quote_source: string;
  invitation_text: string;
  closing_text: string;
  akad_at: string | null;
  reception_at: string | null;
  timezone: string;
  akad_venue: string;
  akad_address: string;
  akad_maps_url: string | null;
  reception_venue: string;
  reception_address: string;
  reception_maps_url: string | null;
  cover_image: string | null;
  music_url: string | null;
  gift_enabled: boolean;
  gift_title: string;
  gift_description: string;
  gift_bank_accounts: GiftBankAccount[];
  gift_qr_image: string | null;
  gift_qr_label: string;
  gift_address: string;
  wish_order: WishOrder;
  created_at: string;
  updated_at: string;
}

export interface GalleryRow {
  id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}

export type MediaSettingField =
  | "cover_image"
  | "groom_photo"
  | "bride_photo"
  | "music_url"
  | "gift_qr_image";
