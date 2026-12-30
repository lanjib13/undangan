"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Check, Clock, Copy, MapPin } from "lucide-react";
import type { PublicSettings } from "@/types/api";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import { formatEventDate, formatEventTime } from "@/lib/utils/date";
import { RoyalKubahFrame } from "./BotanicalOrnaments";
import { ParallaxLayer, RevealOnScroll } from "./ParallaxMotion";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface EventSectionProps {
  settings: PublicSettings;
}

interface EventBlockProps {
  title: string;
  dateTime: string | null;
  timezone: string;
  venue: string;
  address: string;
  mapsUrl: string | null;
}

function EventBlock({
  title,
  dateTime,
  timezone,
  venue,
  address,
  mapsUrl,
}: EventBlockProps) {
  const [copied, setCopied] = useState(false);
  const formattedDate = formatEventDate(dateTime, timezone);
  const formattedTime = formatEventTime(dateTime, timezone);

  async function handleCopyAddress() {
    const full = [venue, address].filter(Boolean).join(", ");
    if (!full) return;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <RevealOnScroll variant="slide-left" className="space-y-4 text-center">
      <h3 className="font-script text-4xl text-gold-deep">{title}</h3>

      {/* Reference-style circular gold icon rows separated by fine horizontal gold lines */}
      <div className="mx-auto max-w-[270px] divide-y divide-gold/30 border-y border-gold/30 text-left">
        {formattedDate && (
          <div className="flex items-center gap-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/75 bg-ivory text-gold-deep">
              <Calendar className="h-4 w-4" />
            </span>
            <span className="font-serif text-[15px] font-semibold text-ink">
              {formattedDate}
            </span>
          </div>
        )}

        {formattedTime && (
          <div className="flex items-center gap-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/75 bg-ivory text-gold-deep">
              <Clock className="h-4 w-4" />
            </span>
            <span className="font-serif text-[15px] font-semibold text-ink">
              {formattedTime} &ndash; Selesai
            </span>
          </div>
        )}

        {(venue || address) && (
          <div className="flex items-start gap-3.5 py-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/75 bg-ivory text-gold-deep">
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              {venue && (
                <p className="font-serif text-[15px] font-semibold text-ink">
                  {venue}
                </p>
              )}
              {address && (
                <p className="select-text text-xs leading-relaxed text-muted">
                  {address}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-gold/65 bg-sanctuary px-5 py-2 text-xs font-medium tracking-[0.08em] text-ivory shadow-sm transition hover:bg-forest"
          >
            <MapPin className="h-3.5 w-3.5 text-gold-light" />
            Google Maps
          </a>
        )}
        {(venue || address) && (
          <button
            type="button"
            onClick={() => void handleCopyAddress()}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/65 bg-ivory px-4 py-2 text-xs font-medium text-ink transition hover:bg-cream"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-gold-deep" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-gold" />
                Salin Alamat
              </>
            )}
          </button>
        )}
      </div>
    </RevealOnScroll>
  );
}

export function EventSection({ settings }: EventSectionProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useSmoothScroll();

  const hasAkad = Boolean(
    settings.akadAt || settings.akadVenue || settings.akadAddress || settings.akadMapsUrl
  );
  const hasReception = Boolean(
    settings.receptionAt ||
      settings.receptionVenue ||
      settings.receptionAddress ||
      settings.receptionMapsUrl
  );

  // Smooth scale & rise card transition linked to scroll progress
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        { scale: 0.9, y: 60 },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 95%",
            end: "top 40%",
            scrub: MOTION_CONFIG.scrubSmooth,
            invalidateOnRefresh: true,
          },
        }
      );
    }, card);

    return () => ctx.revert();
  }, [hasAkad, hasReception, motionEnabled]);

  if (!hasAkad && !hasReception) return null;

  return (
    <section
      id="acara"
      className="royal-paper-bg relative overflow-hidden px-4 py-20"
    >
      <ParallaxLayer
        speedY={-0.38}
        maxOffset={110}
        className="pointer-events-none absolute -left-8 top-14 z-0 w-28"
      >
        <img
          src="/images/royal/orchid-bouquet-left.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-45 mix-blend-multiply"
        />
      </ParallaxLayer>
      <ParallaxLayer
        speedY={0.34}
        maxOffset={110}
        className="pointer-events-none absolute -right-8 bottom-14 z-0 w-28"
      >
        <img
          src="/images/royal/orchid-bouquet-right.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-45 mix-blend-multiply"
        />
      </ParallaxLayer>

      <div ref={cardRef} className="relative z-10 mx-auto max-w-sm will-change-transform">
        <RoyalKubahFrame bodyClassName="px-5 pb-12 pt-2">
          <div className="text-center">
            <ParallaxLayer speedY={-0.2} maxOffset={40}>
              <img
                src="/images/royal/pendopo-clean.png"
                alt="Ilustrasi Pendopo Acara"
                className="mx-auto mb-2 w-52 mix-blend-multiply"
              />
            </ParallaxLayer>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-deep">
              Rangkaian Acara
            </p>
            <img
              src="/images/royal/gold-divider.png"
              alt=""
              aria-hidden="true"
              className="mx-auto my-2 w-28 mix-blend-multiply"
            />
          </div>

          <div className="mt-7 space-y-10">
            {hasAkad && (
              <EventBlock
                title="Akad Nikah"
                dateTime={settings.akadAt}
                timezone={settings.timezone}
                venue={settings.akadVenue}
                address={settings.akadAddress}
                mapsUrl={settings.akadMapsUrl}
              />
            )}

            {hasAkad && hasReception && (
              <img
                src="/images/royal/gold-divider.png"
                alt=""
                aria-hidden="true"
                className="mx-auto w-24 opacity-80 mix-blend-multiply"
              />
            )}

            {hasReception && (
              <EventBlock
                title="Resepsi"
                dateTime={settings.receptionAt}
                timezone={settings.timezone}
                venue={settings.receptionVenue}
                address={settings.receptionAddress}
                mapsUrl={settings.receptionMapsUrl}
              />
            )}
          </div>
        </RoyalKubahFrame>
      </div>
    </section>
  );
}
