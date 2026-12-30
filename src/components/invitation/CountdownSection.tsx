"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus } from "lucide-react";
import type { PublicSettings } from "@/types/api";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import {
  buildGoogleCalendarUrl,
  calculateCountdown,
  type CountdownState,
} from "@/lib/utils/date";
import { GoldDivider } from "./BotanicalOrnaments";
import { ParallaxLayer } from "./ParallaxMotion";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface CountdownSectionProps {
  settings: PublicSettings;
}

export function CountdownSection({ settings }: CountdownSectionProps) {
  const targetIso = settings.akadAt || settings.receptionAt;
  const calendarUrl = buildGoogleCalendarUrl(settings);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useSmoothScroll();

  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    if (!targetIso) return;
    const update = () => setCountdown(calculateCountdown(targetIso, Date.now()));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const boxes = section.querySelectorAll<HTMLElement>("[data-unit-box]");
      if (boxes.length === 0) return;

      gsap.fromTo(
        boxes,
        { opacity: 0, scale: 0.84, y: 38 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: MOTION_CONFIG.easeOut,
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            toggleActions: "play none none reverse",
            invalidateOnRefresh: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [targetIso, motionEnabled]);

  if (!targetIso) return null;

  const units = countdown
    ? [
        { label: "Hari", value: countdown.days },
        { label: "Jam", value: countdown.hours },
        { label: "Menit", value: countdown.minutes },
        { label: "Detik", value: countdown.seconds },
      ]
    : [
        { label: "Hari", value: 0 },
        { label: "Jam", value: 0 },
        { label: "Menit", value: 0 },
        { label: "Detik", value: 0 },
      ];

  return (
    <section
      ref={sectionRef}
      className="paper-texture relative overflow-hidden bg-cream px-6 py-24 text-center"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

      <ParallaxLayer
        speedY={-0.3}
        maxOffset={80}
        className="pointer-events-none absolute -left-2 -top-2 z-0 w-24"
      >
        <img
          src="/images/royal/melati-left.png"
          alt=""
          aria-hidden="true"
          className="animate-sway-gentle w-full opacity-75 mix-blend-multiply"
        />
      </ParallaxLayer>
      <ParallaxLayer
        speedY={-0.3}
        maxOffset={80}
        className="pointer-events-none absolute -right-2 -top-2 z-0 w-24"
      >
        <img
          src="/images/royal/melati-right.png"
          alt=""
          aria-hidden="true"
          className="animate-sway-gentle w-full opacity-75 mix-blend-multiply"
        />
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-sm">
        <img
          src="/images/royal/gold-crest.png"
          alt=""
          aria-hidden="true"
          className="mx-auto mb-2 w-16 mix-blend-multiply"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-deep">
          Menuju Hari Bahagia
        </p>
        <GoldDivider className="my-3.5 text-gold" />

        {countdown?.isElapsed ? (
          <div className="mt-6 rounded-2xl border border-gold/55 bg-ivory px-5 py-6 shadow-sm">
            <p className="font-serif text-2xl font-medium text-ink">
              Acara telah berlangsung
            </p>
            <p className="mt-1.5 text-sm text-muted">
              Terima kasih atas doa dan kehadiran Anda.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-4 gap-2.5">
            {units.map((unit) => (
              <div
                key={unit.label}
                data-unit-box
                className="relative rounded-xl border border-gold/55 bg-ivory px-2 py-4 shadow-sm will-change-transform"
              >
                <div className="pointer-events-none absolute inset-[3px] rounded-lg border border-gold-light/60" />
                <p className="font-serif text-3xl font-semibold tabular-nums leading-none text-gold-deep">
                  {String(unit.value).padStart(2, "0")}
                </p>
                <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-taupe">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {calendarUrl && !countdown?.isElapsed && (
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-gold/70 bg-ivory px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep shadow-sm transition hover:bg-sanctuary hover:text-ivory"
          >
            <CalendarPlus className="h-4 w-4" />
            Simpan di Kalender
          </a>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
    </section>
  );
}
