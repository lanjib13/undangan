"use client";

import { useEffect, useRef } from "react";
import type { PublicSettings } from "@/types/api";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import { BismillahCalligraphy } from "./BotanicalOrnaments";
import { ParallaxLayer } from "./ParallaxMotion";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface QuoteSectionProps {
  settings: PublicSettings;
}

export function QuoteSection({ settings }: QuoteSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useSmoothScroll();
  const hasQuote = Boolean(settings.quoteText.trim());
  const hasSource = Boolean(settings.quoteSource.trim());
  const hasIntro = Boolean(settings.invitationText.trim());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      if (barRef.current) {
        gsap.fromTo(
          barRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.9,
            ease: MOTION_CONFIG.easeOut,
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              toggleActions: "play none none reverse",
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const targets = section.querySelectorAll<HTMLElement>("[data-reveal]");
      gsap.fromTo(
        targets,
        { opacity: 0, x: 32 },
        {
          opacity: 1,
          x: 0,
          duration: 0.85,
          stagger: 0.14,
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
  }, [motionEnabled]);

  if (!hasQuote && !hasSource && !hasIntro) return null;

  return (
    <section
      ref={sectionRef}
      id="ayat"
      className="paper-texture relative overflow-hidden bg-cream px-7 py-24 text-ink"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

      <ParallaxLayer
        speedY={-0.38}
        speedX={0.08}
        maxOffset={110}
        className="pointer-events-none absolute -right-10 -top-4 z-0 w-36"
      >
        <img
          src="/images/royal/orchid-top-right.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-55 mix-blend-multiply"
        />
      </ParallaxLayer>
      <ParallaxLayer
        speedY={0.32}
        speedX={-0.06}
        maxOffset={95}
        className="pointer-events-none absolute -bottom-6 -left-6 z-0 w-32"
      >
        <img
          src="/images/royal/batik-corner-left.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-40 mix-blend-multiply"
        />
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-sm space-y-10">
        {(hasSource || hasQuote) && (
          <div className="relative pr-5 text-right">
            <div
              ref={barRef}
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-[2px] origin-top bg-gold/75"
            />
            {hasSource && (
              <p
                data-reveal
                className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep"
              >
                {settings.quoteSource}
              </p>
            )}
            {hasQuote && (
              <blockquote
                data-reveal
                className="mt-3 font-serif text-[19px] italic leading-relaxed text-ink"
              >
                &ldquo;{settings.quoteText}&rdquo;
              </blockquote>
            )}
          </div>
        )}

        {hasIntro && (
          <div className="text-center">
            <div data-reveal>
              <BismillahCalligraphy className="mx-auto mb-2 h-10 w-48 text-gold-deep" />
              <img
                src="/images/royal/gold-divider.png"
                alt=""
                aria-hidden="true"
                className="mx-auto my-2 w-28 mix-blend-multiply"
              />
            </div>
            <p
              data-reveal
              className="font-serif text-[15px] leading-relaxed text-muted"
            >
              {settings.invitationText}
            </p>
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
    </section>
  );
}
