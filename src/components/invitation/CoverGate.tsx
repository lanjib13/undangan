"use client";

import { useState } from "react";
import { MailOpen } from "lucide-react";
import type { PublicSettings } from "@/types/api";
import { getShortDisplayName } from "@/lib/utils/names";
import {
  GoldDivider,
  MistyMountainsBackdrop,
  RoyalKubahFrame,
  ScriptCoupleTitle,
} from "./BotanicalOrnaments";

interface CoverGateProps {
  settings: PublicSettings;
  guestName?: string | null;
  onOpen?: () => void;
  isPublicLanding?: boolean;
  isExiting?: boolean;
}

export function CoverGate({
  settings,
  guestName,
  onOpen,
  isPublicLanding = false,
  isExiting = false,
}: CoverGateProps) {
  const [localClosing, setLocalClosing] = useState(false);
  const closing = isExiting || localClosing;

  const shortGroom =
    getShortDisplayName(settings.groomName) || settings.groomName || "Reza";
  const shortBride =
    getShortDisplayName(settings.brideName) || settings.brideName || "Aisyah";

  function handleOpenClick() {
    if (closing) return;
    setLocalClosing(true);
    onOpen?.();
  }

  return (
    <div
      role="dialog"
      aria-label="Sampul undangan"
      className={`royal-paper-bg fixed inset-0 z-40 overflow-y-auto transition-opacity duration-500 ease-out ${
        closing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Misty Javanese mountain horizon */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-0 transition-all duration-500 ease-out ${
          closing ? "translate-y-6 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <MistyMountainsBackdrop className="h-[40vh] min-h-[220px]" />
      </div>

      {/* Top hanging ronce melati ONLY — clean generous sky between */}
      <img
        src="/images/royal/melati-left.png"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed -left-2 top-0 z-10 h-auto w-28 mix-blend-multiply transition-all duration-500 ease-out sm:w-40 lg:w-48 ${
          closing ? "-translate-y-12 opacity-0" : "animate-sway-gentle translate-y-0 opacity-100"
        }`}
      />
      <img
        src="/images/royal/melati-right.png"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed -right-2 top-0 z-10 h-auto w-28 mix-blend-multiply transition-all duration-500 ease-out sm:w-40 lg:w-48 ${
          closing ? "-translate-y-12 opacity-0" : "animate-sway-gentle translate-y-0 opacity-100"
        }`}
      />

      {/* Lower flanking gold gunungan (handles tucked naturally behind flowers) */}
      <img
        src="/images/royal/gunungan.png"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed -bottom-8 left-0 z-10 hidden h-auto w-32 mix-blend-multiply transition-all duration-500 ease-out md:block lg:left-2 lg:w-40 xl:w-44 ${
          closing ? "-translate-x-24 opacity-0" : "translate-x-0 opacity-92"
        }`}
      />
      <img
        src="/images/royal/gunungan.png"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed -bottom-8 right-0 z-10 hidden h-auto w-32 scale-x-[-1] mix-blend-multiply transition-all duration-500 ease-out md:block lg:right-2 lg:w-40 xl:w-44 ${
          closing ? "translate-x-24 opacity-0" : "translate-x-0 opacity-92"
        }`}
      />

      {/* Single clean full-width true-alpha flower hedge — ZERO max-h, ZERO object-cover */}
      <img
        src="/images/parallax/bottom-garden-hedge.png"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-2 z-20 block h-auto w-full drop-shadow-[0_-4px_14px_rgba(92,74,45,0.12)] transition-all duration-500 ease-out sm:-bottom-12 lg:-bottom-28 xl:-bottom-36 ${
          closing ? "translate-y-14 opacity-0" : "translate-y-0 opacity-100"
        }`}
      />

      {/* Continuous seamless vector SVG antique-gold batik border strip */}
      <div
        aria-hidden="true"
        className="batik-strip pointer-events-none fixed inset-x-0 bottom-0 z-30 h-4 sm:h-5"
      />

      {/* Centered compact Royal Kubah arch card with generous clearance above flower hedge */}
      <div
        className={`relative z-30 flex min-h-full items-center justify-center px-5 pb-28 pt-10 transition-all duration-500 ease-out sm:pb-32 ${
          closing ? "scale-105 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <RoyalKubahFrame
          className="max-w-[336px]"
          bodyClassName="px-6 pb-6 pt-2 text-center"
        >
          <p className="font-serif text-xs font-medium tracking-wide text-ink">
            Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </p>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.28em] text-taupe">
            Walimatul &apos;Urs
          </p>

          <ScriptCoupleTitle
            groom={shortGroom}
            bride={shortBride}
            size="sm"
            className="mt-2.5"
          />

          <GoldDivider className="my-3 text-gold" />

          {guestName ? (
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-taupe">
                Kepada Yth.
              </p>
              <p className="break-words font-serif text-2xl font-semibold tracking-wide text-ink">
                {guestName}
              </p>
            </div>
          ) : (
            <p className="mx-auto max-w-[235px] font-serif text-sm leading-relaxed text-muted">
              {isPublicLanding
                ? "Dengan penuh rasa syukur dan hormat, kami mengundang Anda merayakan hari bahagia kami."
                : "Dengan penuh rasa syukur, kami mengundang Anda."}
            </p>
          )}

          {onOpen && (
            <button
              type="button"
              onClick={handleOpenClick}
              disabled={closing}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-gold/65 bg-sanctuary px-7 py-2.5 text-sm font-medium tracking-wide text-ivory shadow-md transition hover:bg-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <MailOpen className="h-4 w-4 text-gold-light" />
              Buka Undangan
            </button>
          )}
        </RoyalKubahFrame>
      </div>
    </div>
  );
}
