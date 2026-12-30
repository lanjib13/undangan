"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import type { PublicWishItem, PublicWishesPage } from "@/types/api";
import { refreshScrollTriggers } from "@/lib/motion/gsap";
import { formatRelativeDate } from "@/lib/utils/date";
import { RevealOnScroll } from "./ParallaxMotion";

interface WishesSectionProps {
  slug: string;
  guestName: string;
  initialRemainingWishes: number;
  maxWishes: number;
}

export function WishesSection({
  slug,
  guestName,
  initialRemainingWishes,
  maxWishes,
}: WishesSectionProps) {
  const [wishes, setWishes] = useState<PublicWishItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(initialRemainingWishes);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchWishes = useCallback(
    async (targetPage: number, append: boolean) => {
      try {
        if (append) {
          setIsLoadingMore(true);
        } else {
          setIsLoadingList(true);
        }
        const res = await fetch(
          `/api/invitation/${encodeURIComponent(slug)}/wishes?page=${targetPage}&limit=20`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as PublicWishesPage;
        setWishes((prev) => (append ? [...prev, ...data.items] : data.items));
        setPage(data.page);
        setTotal(data.total);
        setHasMore(data.hasMore);
        refreshScrollTriggers();
      } finally {
        setIsLoadingList(false);
        setIsLoadingMore(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    void fetchWishes(1, false);
  }, [fetchWishes]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setFeedback({
        type: "error",
        text: "Ucapan minimal terdiri dari 3 karakter.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, message: trimmed }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            payload?.error?.message ??
            "Gagal mengirim ucapan. Silakan coba lagi.",
        });
        return;
      }

      setRemaining(payload.remainingWishes ?? Math.max(0, remaining - 1));
      setMessage("");
      setFeedback({
        type: "success",
        text: "Terima kasih atas doa dan ucapan hangat Anda.",
      });
      await fetchWishes(1, false);
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi bermasalah. Pesan Anda tetap tersimpan di kolom input.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="doa" className="royal-paper-bg px-6 py-24">
      <div className="mx-auto max-w-sm">
        <RevealOnScroll className="text-center">
          <h2 className="font-script text-5xl text-gold-deep">
            Ucapan &amp; Doa
          </h2>
          <p className="mt-1.5 font-serif text-sm text-muted">
            Untaian doa terbaik Anda sangat berarti bagi kami.
          </p>
          <img
            src="/images/royal/gold-divider.png"
            alt=""
            aria-hidden="true"
            className="mx-auto my-2 w-28 mix-blend-multiply"
          />
        </RevealOnScroll>

        <RevealOnScroll delayMs={60}>
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-4 rounded-2xl border border-gold/40 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-soft pb-3 text-xs">
              <span className="text-muted">
                Pengirim:{" "}
                <strong className="font-semibold text-sanctuary">
                  {guestName}
                </strong>
              </span>
              <span className="shrink-0 rounded-full bg-cream px-2.5 py-0.5 font-medium text-forest">
                Sisa {remaining}/{maxWishes}
              </span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="wish-message"
                className="block text-sm font-medium text-sanctuary"
              >
                Tulis Ucapan &amp; Doa
              </label>
              <textarea
                id="wish-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={500}
                disabled={isSubmitting || remaining <= 0}
                placeholder={
                  remaining > 0
                    ? "Tuliskan doa & ucapan Anda (3–500 karakter)..."
                    : "Anda telah mencapai batas maksimal pengiriman ucapan."
                }
                className="w-full resize-none rounded-xl border border-border-soft bg-ivory/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 disabled:bg-cream disabled:text-muted"
              />
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>Teks biasa (tanpa HTML)</span>
                <span>{message.trim().length}/500</span>
              </div>
            </div>

            {feedback && (
              <p
                role="status"
                className={`rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                  feedback.type === "success"
                    ? "bg-sage-mist text-sanctuary"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || remaining <= 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sanctuary px-5 py-2.5 text-sm font-medium text-ivory transition hover:bg-forest disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4 text-gold-light" />
              )}
              {isSubmitting ? "Mengirim..." : "Kirim Ucapan"}
            </button>
          </form>
        </RevealOnScroll>

        <div className="mt-8 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-taupe">
              {total} Ucapan
            </h3>
          </div>

          {isLoadingList ? (
            <div className="rounded-2xl border border-border-soft bg-white/70 px-4 py-8 text-center text-sm text-muted">
              Memuat ucapan...
            </div>
          ) : wishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gold/40 bg-white/60 px-4 py-8 text-center text-sm text-muted">
              Jadilah yang pertama memberikan doa dan ucapan.
            </div>
          ) : (
            <div className="invitation-scroll max-h-[440px] space-y-3 overflow-y-auto pr-1">
              {wishes.map((wish) => (
                <article
                  key={wish.id}
                  className="rounded-2xl border border-border-soft bg-white p-4 shadow-sm"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h4 className="break-words text-sm font-semibold text-sanctuary">
                      {wish.guestName}
                    </h4>
                    <time className="shrink-0 text-[11px] text-taupe">
                      {formatRelativeDate(wish.createdAt)}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
                    {wish.message}
                  </p>
                </article>
              ))}
            </div>
          )}

          {hasMore && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => void fetchWishes(page + 1, true)}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-transparent px-5 py-2 text-xs font-medium text-sanctuary transition hover:bg-gold/15 disabled:opacity-55"
              >
                {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Muat Lebih Banyak
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
