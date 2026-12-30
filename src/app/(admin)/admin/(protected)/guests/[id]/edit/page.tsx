"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { CopyLinkButton } from "@/components/guests/CopyLinkButton";
import { SendWhatsappButton } from "@/components/guests/SendWhatsappButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { AdminGuestItem } from "@/types/api";

export default function EditGuestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [guest, setGuest] = useState<AdminGuestItem | null>(null);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/guests/${id}`, { cache: "no-store" });
        const payload = await res.json();
        if (!res.ok) {
          setError(payload?.error?.message ?? "Tamu tidak ditemukan.");
          return;
        }
        setGuest(payload.guest);
        setName(payload.guest.name);
        setWhatsapp(payload.guest.whatsapp ?? "");
      } catch {
        setError("Gagal memuat data tamu.");
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const res = await fetch(`/api/guests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsapp: whatsapp.trim() || null,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message ?? "Gagal menyimpan perubahan.");
        return;
      }

      setGuest(payload.guest);
      router.push("/admin/guests");
      router.refresh();
    } catch {
      setError("Koneksi gagal saat menyimpan perubahan.");
    } finally {
      setIsSaving(false);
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
          Ubah Data Tamu
        </h1>
      </div>

      <Card className="p-6">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-muted">Memuat data...</p>
        ) : !guest ? (
          <p className="py-6 text-center text-sm text-red-700">
            {error ?? "Data tamu tidak ditemukan."}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="guest-name"
                label="Nama Tamu"
                required
                minLength={2}
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                id="guest-wa"
                label="Nomor WhatsApp (Opsional)"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Contoh: 081234567890"
                hint="Kosongkan jika ingin menghapus nomor WA."
              />
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-sage/30 bg-sage-mist/50 p-4 text-xs leading-relaxed text-forest">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <div className="flex-1 space-y-2">
                <p>
                  Mengubah nama atau nomor WhatsApp <strong>tidak</strong> akan
                  mengubah link undangan yang sudah dibagikan.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded bg-white px-2 py-1 text-[11px]">
                    /undangan/{guest.slug}
                  </code>
                  <CopyLinkButton slug={guest.slug} />
                  <SendWhatsappButton
                    whatsapp={guest.whatsapp}
                    guestName={guest.name}
                    slug={guest.slug}
                  />
                </div>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Link href="/admin/guests">
                <Button variant="outline">Batal</Button>
              </Link>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
