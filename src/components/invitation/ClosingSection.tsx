import type { PublicSettings } from "@/types/api";
import { formatShortDate } from "@/lib/utils/date";
import { getShortDisplayName } from "@/lib/utils/names";
import {
  MistyMountainsBackdrop,
  ScriptCoupleTitle,
} from "./BotanicalOrnaments";
import { ParallaxLayer, RevealOnScroll } from "./ParallaxMotion";

interface ClosingSectionProps {
  settings: PublicSettings;
}

export function ClosingSection({ settings }: ClosingSectionProps) {
  const shortGroom =
    getShortDisplayName(settings.groomName) || settings.groomName || "Reza";
  const shortBride =
    getShortDisplayName(settings.brideName) || settings.brideName || "Aisyah";
  const shortDate = formatShortDate(
    settings.akadAt || settings.receptionAt,
    settings.timezone
  );

  return (
    <section className="royal-paper-bg relative overflow-hidden px-5 pb-56 pt-20 text-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

      <RevealOnScroll variant="zoom-in" className="relative z-20 mx-auto max-w-sm">
        <img
          src="/images/royal/gold-divider.png"
          alt=""
          aria-hidden="true"
          className="mx-auto mb-5 w-28 mix-blend-multiply"
        />

        {settings.closingText && (
          <p className="font-serif text-[15px] leading-relaxed text-muted">
            {settings.closingText}
          </p>
        )}

        <p className="mt-5 font-serif text-sm font-medium text-ink">
          Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
        </p>

        <img
          src="/images/royal/gold-divider.png"
          alt=""
          aria-hidden="true"
          className="mx-auto my-5 w-24 opacity-85 mix-blend-multiply"
        />

        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-taupe">
          Kami yang berbahagia
        </p>

        <ScriptCoupleTitle
          groom={shortGroom}
          bride={shortBride}
          size="md"
          className="mt-3"
        />

        {shortDate && (
          <p className="mt-2 font-serif text-sm font-semibold tracking-[0.28em] text-gold-deep">
            {shortDate}
          </p>
        )}

        <footer className="mt-6 text-[11px] text-taupe">
          <p>
            Undangan Pernikahan Digital &middot; {shortGroom} &amp; {shortBride}
          </p>
        </footer>
      </RevealOnScroll>

      {/* Misty Javanese mountain horizon */}
      <ParallaxLayer
        speedY={-0.16}
        maxOffset={42}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0"
      >
        <MistyMountainsBackdrop className="h-52" />
      </ParallaxLayer>

      {/* Bottom centered pendopo joglo seated cleanly above flower hedge */}
      <ParallaxLayer
        speedY={-0.24}
        maxOffset={56}
        className="pointer-events-none absolute bottom-16 left-1/2 z-10 w-64 -translate-x-1/2"
      >
        <img
          src="/images/royal/pendopo-clean.png"
          alt=""
          aria-hidden="true"
          className="h-auto w-full opacity-85 mix-blend-multiply"
        />
      </ParallaxLayer>

      {/* Single clean full-width true-alpha flower hedge — ZERO max-h, ZERO object-cover */}
      <ParallaxLayer
        speedY={-0.3}
        maxOffset={50}
        className="pointer-events-none absolute inset-x-0 bottom-2 z-20"
      >
        <img
          src="/images/parallax/bottom-garden-hedge.png"
          alt=""
          aria-hidden="true"
          className="block h-auto w-full drop-shadow-[0_-4px_12px_rgba(92,74,45,0.12)]"
        />
      </ParallaxLayer>

      {/* Spotless centered gold emblem right above batik border */}
      <img
        src="/images/royal/gold-emblem.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-1/2 z-30 w-24 -translate-x-1/2 mix-blend-multiply"
      />

      {/* Continuous seamless vector SVG antique-gold batik border strip */}
      <div
        aria-hidden="true"
        className="batik-strip pointer-events-none absolute inset-x-0 bottom-0 z-30 h-4"
      />
    </section>
  );
}
