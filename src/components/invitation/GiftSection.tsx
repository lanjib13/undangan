"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  CreditCard,
  Download,
  Gift,
  MapPin,
  QrCode,
  X,
} from "lucide-react";
import type { PublicSettings } from "@/types/api";
import { refreshScrollTriggers } from "@/lib/motion/gsap";
import { RoyalKubahFrame } from "./BotanicalOrnaments";
import { ParallaxLayer, RevealOnScroll } from "./ParallaxMotion";

interface GiftSectionProps {
  settings: PublicSettings;
}

export function GiftSection({ settings }: GiftSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    refreshScrollTriggers();
  }, [isExpanded]);

  const accounts = settings.giftBankAccounts ?? [];
  const hasQr = Boolean(settings.giftQrImage);
  const hasAddress = Boolean(settings.giftAddress.trim());

  if (!settings.giftEnabled || (accounts.length === 0 && !hasQr && !hasAddress)) {
    return null;
  }

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  }

  return (
    <section
      id="hadiah"
      className="paper-texture relative overflow-hidden bg-cream px-4 py-20 text-center"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

      <ParallaxLayer
        speedY={-0.3}
        maxOffset={85}
        className="pointer-events-none absolute -left-6 top-10 z-0 w-28"
      >
        <img
          src="/images/royal/batik-corner-left.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-35 mix-blend-multiply"
        />
      </ParallaxLayer>
      <ParallaxLayer
        speedY={0.28}
        maxOffset={85}
        className="pointer-events-none absolute -right-6 bottom-10 z-0 w-28"
      >
        <img
          src="/images/royal/batik-corner-right.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-35 mix-blend-multiply"
        />
      </ParallaxLayer>

      <RevealOnScroll variant="zoom-in" className="relative z-10 mx-auto max-w-sm">
        <RoyalKubahFrame bodyClassName="px-5 pb-10 pt-2 text-center">
          <h2 className="font-script text-5xl text-gold-deep">
            {settings.giftTitle || "Tanda Kasih"}
          </h2>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-taupe">
            Wedding Gift
          </p>
          <img
            src="/images/royal/gold-divider.png"
            alt=""
            aria-hidden="true"
            className="mx-auto my-2 w-28 mix-blend-multiply"
          />

          {settings.giftDescription && (
            <p className="mx-auto mt-2 font-serif text-sm leading-relaxed text-muted">
              {settings.giftDescription}
            </p>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/65 bg-sanctuary px-6 py-2.5 text-sm font-medium tracking-wide text-ivory shadow-sm transition hover:bg-forest"
          >
            <Gift className="h-4 w-4 text-gold-light" />
            {isExpanded ? "Tutup Amplop Digital" : "Kirim Tanda Kasih"}
          </button>

          {isExpanded && (
            <div className="animate-gift-reveal mt-8 space-y-4 text-left">
              {accounts.map((acc, idx) => {
                const key = `acc-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-gold/45 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-gold" />
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                          {acc.bankName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(key, acc.accountNumber)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/55 bg-ivory px-3 py-1 text-[11px] font-medium text-ink transition hover:bg-cream"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-gold-deep" />
                            Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 text-gold" />
                            Salin
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-3 select-text font-mono text-lg font-semibold tracking-wider text-ink tabular-nums">
                      {acc.accountNumber}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      a.n.{" "}
                      <span className="font-medium text-ink">
                        {acc.accountHolder}
                      </span>
                    </p>
                  </div>
                );
              })}

              {hasQr && settings.giftQrImage && (
                <div className="rounded-2xl border border-gold/45 bg-white p-4 text-center shadow-sm">
                  <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    <QrCode className="h-4 w-4 text-gold" />
                    <span>{settings.giftQrLabel || "QRIS"}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setQrModalOpen(true)}
                    className="mx-auto block overflow-hidden rounded-xl border border-border-soft bg-ivory p-2 transition hover:border-gold"
                  >
                    <img
                      src={settings.giftQrImage}
                      alt={settings.giftQrLabel || "Kode QRIS"}
                      className="mx-auto h-52 w-auto object-contain"
                    />
                  </button>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQrModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-ivory px-4 py-1.5 text-xs font-medium text-ink hover:bg-cream"
                    >
                      <QrCode className="h-3.5 w-3.5 text-gold" />
                      Perbesar QR
                    </button>
                    <a
                      href={settings.giftQrImage}
                      download="qris-undangan"
                      className="inline-flex items-center gap-1.5 rounded-full bg-sanctuary px-4 py-1.5 text-xs font-medium text-ivory hover:bg-forest"
                    >
                      <Download className="h-3.5 w-3.5 text-gold-light" />
                      Unduh QR
                    </a>
                  </div>
                </div>
              )}

              {hasAddress && (
                <div className="rounded-2xl border border-gold/45 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                      <MapPin className="h-4 w-4 text-gold" />
                      <span>Kirim Kado</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy("gift-addr", settings.giftAddress)
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-gold/55 bg-ivory px-3 py-1 text-[11px] font-medium text-ink transition hover:bg-cream"
                    >
                      {copiedKey === "gift-addr" ? (
                        <>
                          <Check className="h-3 w-3 text-gold-deep" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-gold" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 select-text text-sm leading-relaxed text-muted">
                    {settings.giftAddress}
                  </p>
                </div>
              )}
            </div>
          )}
        </RoyalKubahFrame>
      </RevealOnScroll>

      {qrModalOpen && settings.giftQrImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau QRIS"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-gold/60 bg-ivory p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              aria-label="Tutup QRIS"
              className="absolute right-3 top-3 rounded-full p-1.5 text-muted hover:bg-cream hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="mb-3 font-serif text-2xl font-semibold text-ink">
              {settings.giftQrLabel || "QRIS"}
            </p>
            <img
              src={settings.giftQrImage}
              alt={settings.giftQrLabel || "QRIS"}
              className="mx-auto max-h-[65vh] w-auto rounded-xl border border-border-soft bg-white p-2"
            />
            <a
              href={settings.giftQrImage}
              download="qris-undangan"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-sanctuary px-6 py-2 text-xs font-medium text-ivory hover:bg-forest"
            >
              <Download className="h-3.5 w-3.5 text-gold-light" />
              Unduh Gambar QRIS
            </a>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
    </section>
  );
}
