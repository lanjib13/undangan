"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import type { PublicSettings } from "@/types/api";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import { formatEventDate } from "@/lib/utils/date";
import { getShortDisplayName } from "@/lib/utils/names";
import { ScriptCoupleTitle } from "./BotanicalOrnaments";
import { ParallaxStage } from "./ParallaxStage";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface HeroSectionProps {
  settings: PublicSettings;
  replayKey?: number;
}

export function HeroSection({ settings, replayKey = 0 }: HeroSectionProps) {
  const { scrollToSection, isOpened, motionEnabled } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bloomGroupRef = useRef<HTMLDivElement | null>(null);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLButtonElement | null>(null);

  const shortGroom =
    getShortDisplayName(settings.groomName) || settings.groomName || "Reza";
  const shortBride =
    getShortDisplayName(settings.brideName) || settings.brideName || "Aisyah";
  const eventDate = formatEventDate(
    settings.akadAt || settings.receptionAt,
    settings.timezone
  );

  // Synchronized intro bloom (t = 2.1s -> 3.4s) right after diorama pull-back settles
  useEffect(() => {
    const group = bloomGroupRef.current;
    if (!group || !isOpened) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const items = group.querySelectorAll<HTMLElement>("[data-bloom]");
      const cue = cueRef.current;

      if (!motionEnabled) {
        gsap.set(items, { opacity: 1, y: 0, scale: 1 });
        if (cue) gsap.set(cue, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(items, { opacity: 0, y: 24, scale: 0.88 });
      if (cue) gsap.set(cue, { opacity: 0, y: 12 });

      const tl = gsap.timeline({ delay: 2.1 });
      tl.to(items, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        stagger: 0.16,
        ease: "power3.out",
      });
      if (cue) {
        tl.to(cue, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.35");
      }
    }, group);

    return () => ctx.revert();
  }, [isOpened, motionEnabled, replayKey]);

  // Reverse scroll fly-through exit (00:16 -> 00:17 of reference video)
  useEffect(() => {
    const section = sectionRef.current;
    const wrap = scrollWrapRef.current;
    const cue = cueRef.current;
    if (!section || !wrap || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { opacity: 1, y: 0, scale: 1 },
        {
          opacity: 0.25,
          y: -40,
          scale: 0.96,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "45% top",
            end: "bottom top",
            scrub: MOTION_CONFIG.scrubTight,
            invalidateOnRefresh: true,
          },
        }
      );

      if (cue) {
        gsap.to(cue, {
          opacity: 0,
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "28% top",
            scrub: MOTION_CONFIG.scrubTight,
            invalidateOnRefresh: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [motionEnabled]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-5 pb-28 pt-20 text-center"
    >
      <ParallaxStage variant="hero" replayKey={replayKey} />

      <div
        ref={scrollWrapRef}
        className="relative z-20 flex flex-1 flex-col items-center justify-center gap-4 will-change-transform"
      >
        <div
          ref={bloomGroupRef}
          className="flex flex-col items-center justify-center gap-2"
        >
          {/* Upper sunlit sky title area */}
          <p
            data-bloom
            className="font-serif text-sm font-medium tracking-[0.14em] text-ink drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]"
          >
            The Wedding of
          </p>

          <div data-bloom className="drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)]">
            <ScriptCoupleTitle
              groom={shortGroom}
              bride={shortBride}
              size="md"
            />
          </div>

          {eventDate && (
            <p
              data-bloom
              className="mt-1 rounded-full border border-gold/55 bg-ivory/82 px-4 py-1 font-serif text-xs font-semibold tracking-[0.12em] text-ink shadow-sm backdrop-blur-sm"
            >
              {eventDate}
            </p>
          )}

          {/* Full transparent watercolor Javanese couple illustration — zero background box */}
          <div data-bloom className="mt-2">
            <img
              src="/images/royal/couple-illustration.png"
              alt={`${shortGroom} & ${shortBride}`}
              className="mx-auto h-[230px] w-auto object-contain drop-shadow-[0_10px_22px_rgba(61,51,39,0.16)] sm:h-[255px]"
            />
          </div>
        </div>
      </div>

      <button
        ref={cueRef}
        type="button"
        onClick={() => scrollToSection("#mempelai")}
        className="animate-float-gentle relative z-30 mt-2 flex items-center gap-1.5 rounded-full border border-gold/65 bg-ivory/90 px-4 py-1.5 text-gold-deep shadow-sm backdrop-blur-sm transition hover:bg-cream"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.24em]">
          Gulir
        </span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
