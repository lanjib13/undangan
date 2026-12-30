"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Save,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Music,
  Plus,
  QrCode,
  Gift,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import {
  fromDateTimeLocalInput,
  toDateTimeLocalInput,
} from "@/lib/utils/date";
import type {
  GalleryRow,
  GiftBankAccount,
  MediaSettingField,
  WeddingSettingsRow,
} from "@/types/database";

interface SettingsFormState {
  groom_name: string;
  bride_name: string;
  groom_parents: string;
  bride_parents: string;
  groom_description: string;
  bride_description: string;
  quote_source: string;
  quote_text: string;
  invitation_text: string;
  closing_text: string;
  akad_at_local: string;
  reception_at_local: string;
  timezone: string;
  akad_venue: string;
  akad_address: string;
  akad_maps_url: string;
  reception_venue: string;
  reception_address: string;
  reception_maps_url: string;
  gift_enabled: boolean;
  gift_title: string;
  gift_description: string;
  gift_bank_accounts: GiftBankAccount[];
  gift_qr_label: string;
  gift_address: string;
  wish_order: "asc" | "desc";
}

function rowToForm(row: WeddingSettingsRow): SettingsFormState {
  const tz = row.timezone || "Asia/Jakarta";
  return {
    groom_name: row.groom_name ?? "",
    bride_name: row.bride_name ?? "",
    groom_parents: row.groom_parents ?? "",
    bride_parents: row.bride_parents ?? "",
    groom_description: row.groom_description ?? "",
    bride_description: row.bride_description ?? "",
    quote_source: row.quote_source ?? "",
    quote_text: row.quote_text ?? "",
    invitation_text: row.invitation_text ?? "",
    closing_text: row.closing_text ?? "",
    akad_at_local: toDateTimeLocalInput(row.akad_at, tz),
    reception_at_local: toDateTimeLocalInput(row.reception_at, tz),
    timezone: tz,
    akad_venue: row.akad_venue ?? "",
    akad_address: row.akad_address ?? "",
    akad_maps_url: row.akad_maps_url ?? "",
    reception_venue: row.reception_venue ?? "",
    reception_address: row.reception_address ?? "",
    reception_maps_url: row.reception_maps_url ?? "",
    gift_enabled: row.gift_enabled ?? true,
    gift_title: row.gift_title ?? "Tanda Kasih",
    gift_description: row.gift_description ?? "",
    gift_bank_accounts: Array.isArray(row.gift_bank_accounts)
      ? row.gift_bank_accounts
      : [],
    gift_qr_label: row.gift_qr_label ?? "QRIS",
    gift_address: row.gift_address ?? "",
    wish_order: row.wish_order === "asc" ? "asc" : "desc",
  };
}

export default function AdminSettingsPage() {
  const [settingsRow, setSettingsRow] = useState<WeddingSettingsRow | null>(null);
  const [form, setForm] = useState<SettingsFormState | null>(null);
  const [gallery, setGallery] = useState<GalleryRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [newGalleryCaption, setNewGalleryCaption] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [settingsRes, galleryRes] = await Promise.all([
        fetch("/api/settings", { cache: "no-store" }),
        fetch("/api/gallery", { cache: "no-store" }),
      ]);

      if (settingsRes.ok) {
        const sPayload = await settingsRes.json();
        setSettingsRow(sPayload.settings);
        setForm(rowToForm(sPayload.settings));
      }
      if (galleryRes.ok) {
        const gPayload = await galleryRes.json();
        setGallery(gPayload.items ?? []);
      }
    } catch {
      setToast({ type: "error", text: "Gagal memuat pengaturan." });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function updateField<K extends keyof SettingsFormState>(
    key: K,
    value: SettingsFormState[K]
  ) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function addBankAccount() {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            gift_bank_accounts: [
              ...prev.gift_bank_accounts,
              { bankName: "", accountNumber: "", accountHolder: "" },
            ],
          }
        : prev
    );
  }

  function updateBankAccount(
    index: number,
    key: keyof GiftBankAccount,
    value: string
  ) {
    setForm((prev) => {
      if (!prev) return prev;
      const next = [...prev.gift_bank_accounts];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, gift_bank_accounts: next };
    });
  }

  function removeBankAccount(index: number) {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        gift_bank_accounts: prev.gift_bank_accounts.filter((_, i) => i !== index),
      };
    });
  }

  async function handleSaveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    setIsSaving(true);

    try {
      const cleanedAccounts = form.gift_bank_accounts.filter(
        (acc) =>
          acc.bankName.trim() ||
          acc.accountNumber.trim() ||
          acc.accountHolder.trim()
      );

      const payload = {
        groom_name: form.groom_name,
        bride_name: form.bride_name,
        groom_parents: form.groom_parents,
        bride_parents: form.bride_parents,
        groom_description: form.groom_description,
        bride_description: form.bride_description,
        quote_source: form.quote_source,
        quote_text: form.quote_text,
        invitation_text: form.invitation_text,
        closing_text: form.closing_text,
        timezone: form.timezone,
        akad_at: fromDateTimeLocalInput(form.akad_at_local, form.timezone),
        reception_at: fromDateTimeLocalInput(
          form.reception_at_local,
          form.timezone
        ),
        akad_venue: form.akad_venue,
        akad_address: form.akad_address,
        akad_maps_url: form.akad_maps_url || null,
        reception_venue: form.reception_venue,
        reception_address: form.reception_address,
        reception_maps_url: form.reception_maps_url || null,
        gift_enabled: form.gift_enabled,
        gift_title: form.gift_title,
        gift_description: form.gift_description,
        gift_bank_accounts: cleanedAccounts,
        gift_qr_label: form.gift_qr_label,
        gift_address: form.gift_address,
        wish_order: form.wish_order,
      };

      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          text: data?.error?.message ?? "Gagal menyimpan pengaturan.",
        });
        return;
      }

      setSettingsRow(data.settings);
      setForm(rowToForm(data.settings));
      setToast({ type: "success", text: "Pengaturan undangan tersimpan." });
    } catch {
      setToast({ type: "error", text: "Koneksi gagal saat menyimpan." });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSettingMediaUpload(
    field: MediaSettingField,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingField(field);
    try {
      const formData = new FormData();
      formData.append("field", field);
      formData.append("file", file);

      const res = await fetch("/api/settings/media", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          text: data?.error?.message ?? "Gagal mengunggah berkas.",
        });
        return;
      }

      setSettingsRow(data.settings);
      setToast({ type: "success", text: "Berkas berhasil diunggah." });
    } catch {
      setToast({ type: "error", text: "Koneksi gagal saat mengunggah." });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSettingMediaDelete(field: MediaSettingField) {
    setUploadingField(field);
    try {
      const res = await fetch(`/api/settings/media?field=${field}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          text: data?.error?.message ?? "Gagal menghapus berkas.",
        });
        return;
      }
      setSettingsRow(data.settings);
      setToast({ type: "success", text: "Berkas dihapus." });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleGalleryUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingField("gallery");
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (newGalleryCaption.trim()) {
        formData.append("caption", newGalleryCaption.trim());
      }

      const res = await fetch("/api/gallery", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          text: data?.error?.message ?? "Gagal mengunggah foto galeri.",
        });
        return;
      }

      setGallery((prev) => [...prev, data.item as GalleryRow]);
      setNewGalleryCaption("");
      setToast({ type: "success", text: "Foto galeri ditambahkan." });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleGalleryCaptionSave(id: string, caption: string) {
    const res = await fetch(`/api/gallery/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption: caption.trim() || null }),
    });
    if (!res.ok) {
      setToast({ type: "error", text: "Gagal menyimpan keterangan foto." });
      return;
    }
    const data = await res.json();
    setGallery((prev) =>
      prev.map((item) => (item.id === id ? (data.item as GalleryRow) : item))
    );
    setToast({ type: "success", text: "Keterangan foto diperbarui." });
  }

  async function handleGallerySwap(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= gallery.length) return;

    const currentItem = gallery[index];
    const targetItem = gallery[targetIndex];
    const orderA = currentItem.sort_order;
    const orderB =
      targetItem.sort_order === orderA
        ? orderA + direction
        : targetItem.sort_order;

    await Promise.all([
      fetch(`/api/gallery/${currentItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort_order: orderB }),
      }),
      fetch(`/api/gallery/${targetItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort_order: orderA }),
      }),
    ]);

    const next = [...gallery];
    next[index] = { ...targetItem, sort_order: orderA };
    next[targetIndex] = { ...currentItem, sort_order: orderB };
    setGallery(next);
  }

  async function handleGalleryDelete(id: string) {
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setToast({ type: "error", text: "Gagal menghapus foto." });
      return;
    }
    setGallery((prev) => prev.filter((item) => item.id !== id));
    setToast({ type: "success", text: "Foto galeri dihapus." });
  }

  if (isLoading || !form || !settingsRow) {
    return (
      <div className="py-16 text-center text-sm text-muted">
        Memuat pengaturan undangan...
      </div>
    );
  }

  const mediaSlots: {
    field: MediaSettingField;
    label: string;
    accept: string;
    hint: string;
    isAudio?: boolean;
    isQr?: boolean;
  }[] = [
    {
      field: "cover_image",
      label: "Foto Sampul (Cover & Panel Kiri Desktop)",
      accept: "image/jpeg,image/png,image/webp",
      hint: "JPEG/PNG/WebP, maks 4 MB.",
    },
    {
      field: "groom_photo",
      label: "Foto Mempelai Pria",
      accept: "image/jpeg,image/png,image/webp",
      hint: "JPEG/PNG/WebP, maks 4 MB.",
    },
    {
      field: "bride_photo",
      label: "Foto Mempelai Wanita",
      accept: "image/jpeg,image/png,image/webp",
      hint: "JPEG/PNG/WebP, maks 4 MB.",
    },
    {
      field: "gift_qr_image",
      label: "Gambar QRIS / Amplop Digital",
      accept: "image/jpeg,image/png,image/webp",
      hint: "JPEG/PNG/WebP, maks 4 MB. Tampil di bagian Tanda Kasih.",
      isQr: true,
    },
    {
      field: "music_url",
      label: "Musik Latar (MP3)",
      accept: "audio/mpeg,.mp3",
      hint: "MP3, maks 4 MB. Diputar setelah tamu menekan Buka Undangan.",
      isAudio: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest">
          Pengaturan &amp; Galeri
        </h1>
        <p className="text-sm text-muted">
          Perubahan yang disimpan langsung tampil pada halaman undangan publik.
        </p>
      </div>

      {/* Main Text, Schedule & Wedding Gift Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card className="space-y-5 p-6">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            Data Mempelai
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="groom_name"
              label="Nama Mempelai Pria"
              value={form.groom_name}
              onChange={(e) => updateField("groom_name", e.target.value)}
            />
            <Input
              id="bride_name"
              label="Nama Mempelai Wanita"
              value={form.bride_name}
              onChange={(e) => updateField("bride_name", e.target.value)}
            />
            <Input
              id="groom_parents"
              label="Orang Tua Mempelai Pria"
              value={form.groom_parents}
              onChange={(e) => updateField("groom_parents", e.target.value)}
              placeholder="Putra dari Bapak ... & Ibu ..."
            />
            <Input
              id="bride_parents"
              label="Orang Tua Mempelai Wanita"
              value={form.bride_parents}
              onChange={(e) => updateField("bride_parents", e.target.value)}
              placeholder="Putri dari Bapak ... & Ibu ..."
            />
            <Textarea
              id="groom_description"
              label="Deskripsi Singkat Mempelai Pria (Opsional)"
              rows={2}
              value={form.groom_description}
              onChange={(e) => updateField("groom_description", e.target.value)}
            />
            <Textarea
              id="bride_description"
              label="Deskripsi Singkat Mempelai Wanita (Opsional)"
              rows={2}
              value={form.bride_description}
              onChange={(e) => updateField("bride_description", e.target.value)}
            />
          </div>
        </Card>

        <Card className="space-y-5 p-6">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            Kutipan &amp; Teks Undangan
          </h2>
          <Input
            id="quote_source"
            label="Sumber Kutipan / Ayat (Opsional)"
            value={form.quote_source}
            onChange={(e) => updateField("quote_source", e.target.value)}
            placeholder="QS. Ar-Rum Ayat 21"
          />
          <Textarea
            id="quote_text"
            label="Isi Kutipan / Ayat (Opsional)"
            rows={3}
            value={form.quote_text}
            onChange={(e) => updateField("quote_text", e.target.value)}
          />
          <Textarea
            id="invitation_text"
            label="Teks Pembuka Undangan"
            rows={3}
            value={form.invitation_text}
            onChange={(e) => updateField("invitation_text", e.target.value)}
          />
          <Textarea
            id="closing_text"
            label="Teks Penutup"
            rows={3}
            value={form.closing_text}
            onChange={(e) => updateField("closing_text", e.target.value)}
          />
        </Card>

        <Card className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Jadwal &amp; Lokasi
            </h2>
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="timezone" className="text-muted">
                Zona Waktu:
              </label>
              <select
                id="timezone"
                value={form.timezone}
                onChange={(e) => updateField("timezone", e.target.value)}
                className="rounded-lg border border-border-soft bg-white px-3 py-1.5 text-sm text-forest"
              >
                <option value="Asia/Jakarta">WIB (Asia/Jakarta)</option>
                <option value="Asia/Makassar">WITA (Asia/Makassar)</option>
                <option value="Asia/Jayapura">WIT (Asia/Jayapura)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-border-soft bg-ivory/60 p-4">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Akad Nikah
              </h3>
              <Input
                id="akad_at"
                type="datetime-local"
                label="Tanggal & Waktu Akad"
                value={form.akad_at_local}
                onChange={(e) => updateField("akad_at_local", e.target.value)}
              />
              <Input
                id="akad_venue"
                label="Nama Tempat Akad"
                value={form.akad_venue}
                onChange={(e) => updateField("akad_venue", e.target.value)}
              />
              <Textarea
                id="akad_address"
                label="Alamat Lengkap Akad"
                rows={2}
                value={form.akad_address}
                onChange={(e) => updateField("akad_address", e.target.value)}
              />
              <Input
                id="akad_maps_url"
                type="url"
                label="Link Google Maps Akad"
                value={form.akad_maps_url}
                onChange={(e) => updateField("akad_maps_url", e.target.value)}
                placeholder="https://maps.app.goo.gl/..."
              />
            </div>

            <div className="space-y-4 rounded-xl border border-border-soft bg-ivory/60 p-4">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Resepsi
              </h3>
              <Input
                id="reception_at"
                type="datetime-local"
                label="Tanggal & Waktu Resepsi"
                value={form.reception_at_local}
                onChange={(e) =>
                  updateField("reception_at_local", e.target.value)
                }
              />
              <Input
                id="reception_venue"
                label="Nama Tempat Resepsi"
                value={form.reception_venue}
                onChange={(e) => updateField("reception_venue", e.target.value)}
              />
              <Textarea
                id="reception_address"
                label="Alamat Lengkap Resepsi"
                rows={2}
                value={form.reception_address}
                onChange={(e) =>
                  updateField("reception_address", e.target.value)
                }
              />
              <Input
                id="reception_maps_url"
                type="url"
                label="Link Google Maps Resepsi"
                value={form.reception_maps_url}
                onChange={(e) =>
                  updateField("reception_maps_url", e.target.value)
                }
                placeholder="https://maps.app.goo.gl/..."
              />
            </div>
          </div>
        </Card>

        {/* Wedding Gift Settings Card */}
        <Card className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-gold" />
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Tanda Kasih / Wedding Gift (Transfer &amp; QRIS)
              </h2>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest">
              <input
                type="checkbox"
                checked={form.gift_enabled}
                onChange={(e) => updateField("gift_enabled", e.target.checked)}
                className="h-4 w-4 accent-sage"
              />
              Tampilkan di undangan
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="gift_title"
              label="Judul Bagian Hadiah"
              value={form.gift_title}
              onChange={(e) => updateField("gift_title", e.target.value)}
              placeholder="Tanda Kasih"
            />
            <Input
              id="gift_qr_label"
              label="Label QRIS"
              value={form.gift_qr_label}
              onChange={(e) => updateField("gift_qr_label", e.target.value)}
              placeholder="QRIS a.n. Nama Mempelai"
            />
          </div>

          <Textarea
            id="gift_description"
            label="Teks Pengantar Hadiah"
            rows={2}
            value={form.gift_description}
            onChange={(e) => updateField("gift_description", e.target.value)}
          />

          <Textarea
            id="gift_address"
            label="Alamat Kirim Kado Fisik (Opsional)"
            rows={2}
            value={form.gift_address}
            onChange={(e) => updateField("gift_address", e.target.value)}
          />

          {/* Dynamic Bank Accounts List */}
          <div className="space-y-3 rounded-xl border border-border-soft bg-ivory/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-forest">
                Daftar Rekening Bank / E-Wallet ({form.gift_bank_accounts.length}/10)
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={addBankAccount}
                disabled={form.gift_bank_accounts.length >= 10}
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Rekening
              </Button>
            </div>

            {form.gift_bank_accounts.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted">
                Belum ada rekening ditambahkan.
              </p>
            ) : (
              <div className="space-y-3">
                {form.gift_bank_accounts.map((acc, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-xl border border-border-soft bg-white p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
                  >
                    <Input
                      id={`bank-name-${idx}`}
                      label="Bank / E-Wallet"
                      value={acc.bankName}
                      onChange={(e) =>
                        updateBankAccount(idx, "bankName", e.target.value)
                      }
                      placeholder="BSI / BCA / DANA"
                    />
                    <Input
                      id={`bank-number-${idx}`}
                      label="Nomor Rekening"
                      value={acc.accountNumber}
                      onChange={(e) =>
                        updateBankAccount(idx, "accountNumber", e.target.value)
                      }
                      placeholder="7182930456"
                    />
                    <Input
                      id={`bank-holder-${idx}`}
                      label="Atas Nama"
                      value={acc.accountHolder}
                      onChange={(e) =>
                        updateBankAccount(idx, "accountHolder", e.target.value)
                      }
                      placeholder="Nama Pemilik"
                    />
                    <button
                      type="button"
                      onClick={() => removeBankAccount(idx)}
                      aria-label="Hapus rekening"
                      className="justify-self-end rounded-lg p-2 text-red-700/80 hover:bg-red-50 hover:text-red-800 sm:mb-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-4">
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="wish_order" className="font-medium text-forest">
                Urutan Ucapan Publik:
              </label>
              <select
                id="wish_order"
                value={form.wish_order}
                onChange={(e) =>
                  updateField("wish_order", e.target.value as "asc" | "desc")
                }
                className="rounded-lg border border-border-soft bg-white px-3 py-1.5 text-sm text-forest"
              >
                <option value="desc">Terbaru di atas</option>
                <option value="asc">Terlama di atas</option>
              </select>
            </div>

            <Button type="submit" size="lg" disabled={isSaving}>
              <Save className="h-4 w-4" />
              {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
            </Button>
          </div>
        </Card>
      </form>

      {/* Media Uploads for Settings */}
      <Card className="space-y-5 p-6">
        <h2 className="font-serif text-2xl font-semibold text-forest">
          Foto Utama, QRIS &amp; Musik Latar
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {mediaSlots.map((slot) => {
            const currentUrl = settingsRow[slot.field];
            const busy = uploadingField === slot.field;
            return (
              <div
                key={slot.field}
                className="space-y-3 rounded-xl border border-border-soft bg-ivory/60 p-4"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-forest">
                  {slot.isAudio ? (
                    <Music className="h-4 w-4 text-sage" />
                  ) : slot.isQr ? (
                    <QrCode className="h-4 w-4 text-gold" />
                  ) : (
                    <ImageIcon className="h-4 w-4 text-sage" />
                  )}
                  <span>{slot.label}</span>
                </div>
                <p className="text-xs text-muted">{slot.hint}</p>

                {currentUrl && (
                  <div className="space-y-2">
                    {slot.isAudio ? (
                      <audio controls src={currentUrl} className="w-full" />
                    ) : (
                      <img
                        src={currentUrl}
                        alt={slot.label}
                        className={`h-36 w-full rounded-lg ${
                          slot.isQr
                            ? "bg-white object-contain p-2"
                            : "object-cover"
                        }`}
                      />
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sage px-4 py-1.5 text-xs font-medium text-white hover:bg-sage-dark">
                    <Upload className="h-3.5 w-3.5" />
                    {busy ? "Mengunggah..." : currentUrl ? "Ganti" : "Unggah"}
                    <input
                      type="file"
                      accept={slot.accept}
                      disabled={busy}
                      className="hidden"
                      onChange={(e) =>
                        void handleSettingMediaUpload(slot.field, e)
                      }
                    />
                  </label>
                  {currentUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleSettingMediaDelete(slot.field)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Gallery Management */}
      <Card className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Galeri Foto ({gallery.length}/30)
            </h2>
            <p className="text-xs text-muted">
              Format JPEG, PNG, atau WebP (maks 4 MB per foto). Jika kosong, bagian galeri disembunyikan.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-sage/40 bg-ivory/70 p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id="gallery-caption"
              label="Keterangan Foto Baru (Opsional)"
              maxLength={255}
              value={newGalleryCaption}
              onChange={(e) => setNewGalleryCaption(e.target.value)}
              placeholder="Contoh: Momen pertunangan kami"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-white hover:bg-sage-dark">
            <Upload className="h-4 w-4" />
            {uploadingField === "gallery" ? "Mengunggah..." : "Unggah Foto"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadingField === "gallery" || gallery.length >= 30}
              className="hidden"
              onChange={(e) => void handleGalleryUpload(e)}
            />
          </label>
        </div>

        {gallery.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            Belum ada foto di galeri.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item, idx) => (
              <GalleryItemEditor
                key={item.id}
                item={item}
                isFirst={idx === 0}
                isLast={idx === gallery.length - 1}
                onMoveUp={() => void handleGallerySwap(idx, -1)}
                onMoveDown={() => void handleGallerySwap(idx, 1)}
                onSaveCaption={(caption) =>
                  void handleGalleryCaptionSave(item.id, caption)
                }
                onDelete={() => void handleGalleryDelete(item.id)}
              />
            ))}
          </div>
        )}
      </Card>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function GalleryItemEditor({
  item,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onSaveCaption,
  onDelete,
}: {
  item: GalleryRow;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onSaveCaption: (caption: string) => void;
  onDelete: () => void;
}) {
  const [caption, setCaption] = useState(item.caption ?? "");

  return (
    <div className="space-y-3 rounded-xl border border-border-soft bg-white p-3 shadow-sm">
      <img
        src={item.image_url}
        alt={item.caption || "Foto galeri"}
        className="aspect-[4/3] w-full rounded-lg object-cover"
      />
      <input
        type="text"
        maxLength={255}
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Keterangan foto..."
        className="w-full rounded-lg border border-border-soft px-3 py-1.5 text-xs text-ink focus:border-sage focus:outline-none"
      />
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={onMoveUp}
            aria-label="Geser ke atas"
            className="rounded-lg border border-border-soft p-1.5 text-muted hover:text-forest disabled:opacity-35"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={onMoveDown}
            aria-label="Geser ke bawah"
            className="rounded-lg border border-border-soft p-1.5 text-muted hover:text-forest disabled:opacity-35"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSaveCaption(caption)}
          >
            Simpan
          </Button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Hapus foto"
            className="rounded-lg p-1.5 text-red-700/80 hover:bg-red-50 hover:text-red-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
