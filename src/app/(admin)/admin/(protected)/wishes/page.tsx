"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { formatRelativeDate } from "@/lib/utils/date";
import type { AdminWishItem } from "@/types/api";

interface WishListResponse {
  items: AdminWishItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminWishesPage() {
  const [visibility, setVisibility] = useState<"all" | "visible" | "hidden">("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<WishListResponse>({
    items: [],
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<AdminWishItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const fetchWishes = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        visibility,
      });
      const res = await fetch(`/api/wishes?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const err = await res.json();
        setToast({
          type: "error",
          text: err?.error?.message ?? "Gagal memuat ucapan.",
        });
        return;
      }
      setData((await res.json()) as WishListResponse);
    } catch {
      setToast({ type: "error", text: "Koneksi gagal saat memuat ucapan." });
    } finally {
      setIsLoading(false);
    }
  }, [page, visibility]);

  useEffect(() => {
    void fetchWishes();
  }, [fetchWishes]);

  async function handleToggleVisibility(wish: AdminWishItem) {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/wishes/${wish.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_visible: !wish.isVisible }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast({
          type: "error",
          text: err?.error?.message ?? "Gagal memperbarui ucapan.",
        });
        return;
      }
      setToast({
        type: "success",
        text: wish.isVisible
          ? "Ucapan disembunyikan dari halaman publik."
          : "Ucapan ditampilkan kembali di halaman publik.",
      });
      await fetchWishes();
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/wishes/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json();
        setToast({
          type: "error",
          text: err?.error?.message ?? "Gagal menghapus ucapan.",
        });
        return;
      }
      setToast({ type: "success", text: "Ucapan berhasil dihapus." });
      setDeleteTarget(null);
      await fetchWishes();
    } finally {
      setIsProcessing(false);
    }
  }

  const tabs: { key: "all" | "visible" | "hidden"; label: string }[] = [
    { key: "all", label: "Semua" },
    { key: "visible", label: "Tampil" },
    { key: "hidden", label: "Disembunyikan" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest">
          Moderasi Ucapan
        </h1>
        <p className="text-sm text-muted">
          Total {data.total} ucapan. Sembunyikan atau hapus ucapan yang tidak pantas.
        </p>
      </div>

      <div className="inline-flex rounded-full border border-border-soft bg-white p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setPage(1);
              setVisibility(tab.key);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              visibility === tab.key
                ? "bg-sage text-white"
                : "text-muted hover:text-forest"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card className="divide-y divide-border-soft overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-muted">
            Memuat ucapan...
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted">
            Tidak ada ucapan pada filter ini.
          </div>
        ) : (
          data.items.map((wish) => (
            <article
              key={wish.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-forest">
                    {wish.guestName}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      wish.isVisible
                        ? "bg-sage-mist text-forest"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {wish.isVisible ? "Tampil" : "Disembunyikan"}
                  </span>
                  <span className="text-xs text-muted">
                    {formatRelativeDate(wish.createdAt)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
                  {wish.message}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isProcessing}
                  onClick={() => void handleToggleVisibility(wish)}
                >
                  {wish.isVisible ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Sembunyikan
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Tampilkan
                    </>
                  )}
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(wish)}
                  aria-label="Hapus ucapan"
                  className="rounded-full p-2 text-red-700/80 hover:bg-red-50 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))
        )}

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 text-xs text-muted">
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
        title="Hapus Ucapan?"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm leading-relaxed text-muted">
          Ucapan dari <strong className="text-forest">{deleteTarget?.guestName}</strong>{" "}
          akan dihapus permanen. Lanjutkan?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={isProcessing}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            disabled={isProcessing}
          >
            {isProcessing ? "Menghapus..." : "Hapus"}
          </Button>
        </div>
      </Modal>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
