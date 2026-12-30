"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, CheckCircle2 } from "lucide-react";
import { CopyLinkButton } from "@/components/guests/CopyLinkButton";
import { SendWhatsappButton } from "@/components/guests/SendWhatsappButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { formatWhatsappDisplay } from "@/lib/utils/whatsapp";
import type { AdminGuestItem } from "@/types/api";

interface LineError {
  line: number;
  value: string;
  message: string;
}

export default function CreateGuestPage() {
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [singleName, setSingleName] = useState("");
  const [singleWhatsapp, setSingleWhatsapp] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lineErrors, setLineErrors] = useState<LineError[]>([]);
  const [duplicateNames, setDuplicateNames] = useState<string[]>([]);
  const [createdGuests, setCreatedGuests] = useState<AdminGuestItem[]>([]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setLineErrors([]);
    setDuplicateNames([]);
    setCreatedGuests([]);
    setIsSubmitting(true);

    try {
      const body =
        mode === "single"
          ? { name: singleName, whatsapp: singleWhatsapp.trim() || null }
          : { bulkText };

      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(payload?.error?.message ?? "Gagal menyimpan tamu.");
        if (Array.isArray(payload?.error?.details?.lineErrors)) {
          setLineErrors(payload.error.details.lineErrors);
        }
        return;
      }

      if (mode === "single") {
        setCreatedGuests([payload.guest as AdminGuestItem]);
        if (payload.duplicateWarning) {
          setDuplicateNames([payload.guest.name]);
        }
        setSingleName("");
        setSingleWhatsapp("");
      } else {
        setCreatedGuests(payload.guests as AdminGuestItem[]);
        setDuplicateNames((payload.duplicateNames as string[]) ?? []);
        setBulkText("");
      }
    } catch {
      setErrorMsg("Koneksi gagal. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/guests"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-sage hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Tamu
        </Link>
        <h1 className="font-serif text-3xl font-semibold text-forest">
          Tambah Tamu
        </h1>
        <p className="text-sm text-muted">
          Tambahkan nama beserta nomor WhatsApp (opsional) untuk mengirim undangan dengan 1 klik.
        </p>
      </div>

      <div className="inline-flex rounded-full border border-border-soft bg-white p-1">
        <button
          type="button"
          onClick={() => {
            setMode("single");
            setErrorMsg(null);
            setLineErrors([]);
          }}
          className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
            mode === "single"
              ? "bg-sage text-white"
              : "text-muted hover:text-forest"
          }`}
        >
          Tambah Satu
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("bulk");
            setErrorMsg(null);
            setLineErrors([]);
          }}
          className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
            mode === "bulk"
              ? "bg-sage text-white"
              : "text-muted hover:text-forest"
          }`}
        >
          Tambah Massal
        </button>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === "single" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="single-name"
                label="Nama Tamu"
                required
                minLength={2}
                maxLength={150}
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                placeholder="Contoh: Ahmad Fauzi & Partner"
                hint="2–150 karakter. Slug link unik dibuat otomatis."
              />
              <Input
                id="single-wa"
                label="Nomor WhatsApp (Opsional)"
                type="tel"
                value={singleWhatsapp}
                onChange={(e) => setSingleWhatsapp(e.target.value)}
                placeholder="Contoh: 081234567890"
                hint="Awalan 0 otomatis dinormalisasi ke format 62."
              />
            </div>
          ) : (
            <Textarea
              id="bulk-text"
              label="Daftar Tamu (1 tamu per baris)"
              required
              rows={10}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={
                "Budi Santoso, 081234567890\nSiti Aminah, 085712345678\nKeluarga Besar Hendra"
              }
              hint="Format: Nama atau Nama, NomorWA (pemisah koma, titik koma, pipa, atau tab). Baris kosong diabaikan, maksimal 200 tamu."
            />
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p className="font-medium">{errorMsg}</p>
              {lineErrors.length > 0 && (
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
                  {lineErrors.map((err, idx) => (
                    <li key={idx}>
                      {err.line > 0 ? `Baris ${err.line}: ` : ""}
                      {err.message}
                      {err.value ? ` ("${err.value}")` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting
                ? "Menyimpan..."
                : mode === "single"
                ? "Simpan Tamu"
                : "Simpan Semua Tamu"}
            </Button>
          </div>
        </form>
      </Card>

      {duplicateNames.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">Peringatan Nama Sama</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Nama berikut sudah ada sebelumnya atau duplikat di daftar, tetapi
              tetap disimpan dengan link unik yang berbeda:{" "}
              <strong>{duplicateNames.join(", ")}</strong>.
            </p>
          </div>
        </div>
      )}

      {createdGuests.length > 0 && (
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2 text-forest">
            <CheckCircle2 className="h-5 w-5 text-sage" />
            <h2 className="font-serif text-2xl font-semibold">
              {createdGuests.length} Tamu Berhasil Disimpan
            </h2>
          </div>

          <ul className="invitation-scroll max-h-96 divide-y divide-border-soft overflow-y-auto pr-1">
            {createdGuests.map((guest) => (
              <li
                key={guest.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-forest">
                    {guest.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    /undangan/{guest.slug}
                    {guest.whatsapp
                      ? ` · ${formatWhatsappDisplay(guest.whatsapp)}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SendWhatsappButton
                    whatsapp={guest.whatsapp}
                    guestName={guest.name}
                    slug={guest.slug}
                  />
                  <CopyLinkButton slug={guest.slug} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
