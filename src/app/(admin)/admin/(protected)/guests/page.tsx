"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CopyLinkButton } from "@/components/guests/CopyLinkButton";
import { SendWhatsappButton } from "@/components/guests/SendWhatsappButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { formatWhatsappDisplay } from "@/lib/utils/whatsapp";
import type { AdminGuestItem } from "@/types/api";

interface GuestListResponse {
  items: AdminGuestItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminGuestsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<GuestListResponse>({
    items: [],
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<AdminGuestItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const fetchGuests = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        ...(searchQuery ? { search: searchQuery } : {}),
      });
      const res = await fetch(`/api/guests?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const err = await res.json();
        setToast({
          type: "error",
          text: err?.error?.message ?? "Gagal memuat daftar tamu.",
        });
        return;
      }
      setData((await res.json()) as GuestListResponse);
    } catch {
      setToast({ type: "error", text: "Koneksi gagal saat memuat tamu." });
    } finally {
      setIsLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    void fetchGuests();
  }, [fetchGuests]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/guests/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json();
        setToast({
          type: "error",
          text: err?.error?.message ?? "Gagal menghapus tamu.",
        });
        return;
      }
      setToast({
        type: "success",
        text: `Tamu "${deleteTarget.name}" dan ucapannya berhasil dihapus.`,
      });
      setDeleteTarget(null);
      await fetchGuests();
    } catch {
      setToast({ type: "error", text: "Koneksi gagal saat menghapus tamu." });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">
            Daftar Tamu
          </h1>
          <p className="text-sm text-muted">
            Total {data.total} tamu terdaftar. Bagikan tautan pribadi melalui salin link atau tombol Kirim WA.
          </p>
        </div>

        <Link
          href="/admin/guests/create"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sage-dark"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Tamu
        </Link>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama tamu..."
            className="w-full rounded-xl border border-border-soft bg-ivory/60 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/25"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-muted">
            Memuat daftar tamu...
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted">
            {searchQuery
              ? `Tidak ada tamu dengan nama "${searchQuery}".`
              : "Belum ada tamu. Klik \"Tambah Tamu\" untuk memulai."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-soft bg-cream/70 text-xs uppercase tracking-wider text-taupe">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Nama Tamu</th>
                  <th className="px-5 py-3.5 font-semibold">WhatsApp</th>
                  <th className="px-5 py-3.5 font-semibold">Slug Link</th>
                  <th className="px-5 py-3.5 font-semibold">Ucapan</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {data.items.map((guest) => (
                  <tr key={guest.id} className="hover:bg-ivory/70">
                    <td className="px-5 py-3.5 font-medium text-forest">
                      {guest.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted">
                      {formatWhatsappDisplay(guest.whatsapp)}
                    </td>
                    <td className="px-5 py-3.5">
                      <a
                        href={`/undangan/${guest.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-sage hover:text-forest hover:underline"
                      >
                        <span className="max-w-[160px] truncate">
                          {guest.slug}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">
                      {guest.wishCount}/3
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <SendWhatsappButton
                          whatsapp={guest.whatsapp}
                          guestName={guest.name}
                          slug={guest.slug}
                        />
                        <CopyLinkButton slug={guest.slug} />
                        <Link
                          href={`/admin/guests/${guest.id}/edit`}
                          aria-label={`Ubah ${guest.name}`}
                          className="rounded-full p-2 text-muted hover:bg-sage/10 hover:text-forest"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(guest)}
                          aria-label={`Hapus ${guest.name}`}
                          className="rounded-full p-2 text-red-700/80 hover:bg-red-50 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border-soft px-5 py-3.5 text-xs text-muted">
            <span>
              Halaman {data.page} dari {data.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                Berikutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(deleteTarget)}
        title="Hapus Tamu?"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm leading-relaxed text-muted">
          Anda yakin ingin menghapus{" "}
          <strong className="text-forest">{deleteTarget?.name}</strong>? Seluruh
          ucapan yang dikirimkan oleh tamu ini juga akan ikut terhapus secara
          permanen.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={isDeleting}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Menghapus..." : "Hapus Tamu"}
          </Button>
        </div>
      </Modal>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
