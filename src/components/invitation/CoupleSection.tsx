"use client";

import type { PublicSettings } from "@/types/api";
import { getShortDisplayName } from "@/lib/utils/names";
import {
  BotanicalCrest,
  SacredArchFrame,
} from "./BotanicalOrnaments";
import {
  ImageScaleParallax,
  ParallaxLayer,
  RevealOnScroll,
} from "./ParallaxMotion";

interface CoupleSectionProps {
  settings: PublicSettings;
}

function getInitial(name: string, fallback: string): string {
  const clean = name.trim();
  return clean ? clean.charAt(0).toUpperCase() : fallback;
}

export function CoupleSection({ settings }: CoupleSectionProps) {
  const hasGroom = Boolean(settings.groomName.trim());
  const hasBride = Boolean(settings.brideName.trim());

  if (!hasGroom && !hasBride) return null;

  return (
    <section
      id="mempelai"
      className="royal-paper-bg relative overflow-hidden px-6 py-24 text-center"
    >
      <ParallaxLayer
        speedY={-0.4}
        speedX={-0.08}
        maxOffset={120}
        className="pointer-events-none absolute -left-8 -top-2 z-0 w-32"
      >
        <img
          src="/images/royal/orchid-top-right.png"
          alt=""
          aria-hidden="true"
          className="w-full scale-x-[-1] opacity-55 mix-blend-multiply"
        />
      </ParallaxLayer>
      <ParallaxLayer
        speedY={0.35}
        speedX={0.08}
        maxOffset={115}
        className="pointer-events-none absolute -bottom-4 -right-6 z-0 w-36"
      >
        <img
          src="/images/royal/orchid-bouquet-left.png"
          alt=""
          aria-hidden="true"
          className="w-full scale-x-[-1] opacity-55 mix-blend-multiply"
        />
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-sm">
        <RevealOnScroll>
          <p className="font-serif text-xs font-medium tracking-wide text-taupe">
            Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </p>
          <h2 className="mt-2 font-script text-5xl text-gold-deep">
            Mempelai
          </h2>
          <img
            src="/images/royal/gold-divider.png"
            alt=""
            aria-hidden="true"
            className="mx-auto my-2 w-28 mix-blend-multiply"
          />
        </RevealOnScroll>

        <div className="mt-10 space-y-12">
          {hasGroom && (
            <RevealOnScroll variant="slide-left" delayMs={60}>
              <article className="space-y-4">
                {settings.groomPhoto ? (
                  <SacredArchFrame className="h-60 w-44">
                    <ImageScaleParallax
                      src={settings.groomPhoto}
                      alt={settings.groomName}
                      className="object-cover object-top"
                    />
                  </SacredArchFrame>
                ) : (
                  <BotanicalCrest
                    initials={getInitial(settings.groomName, "P")}
                  />
                )}

                <div className="px-2">
                  <p className="font-script text-4xl text-gold-deep">
                    {getShortDisplayName(settings.groomName) || settings.groomName}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-snug text-ink">
                    {settings.groomName}
                  </h3>
                  {settings.groomParents && (
                    <p className="mt-2 font-serif text-sm leading-relaxed text-forest">
                      {settings.groomParents}
                    </p>
                  )}
                  {settings.groomDescription && (
                    <p className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed text-muted">
                      {settings.groomDescription}
                    </p>
                  )}
                </div>
              </article>
            </RevealOnScroll>
          )}

          {hasGroom && hasBride && (
            <RevealOnScroll variant="zoom-in">
              <div className="flex items-center justify-center gap-4">
                <span className="h-px w-12 bg-gold/50" />
                <span className="font-script text-5xl text-gold">&amp;</span>
                <span className="h-px w-12 bg-gold/50" />
              </div>
            </RevealOnScroll>
          )}

          {hasBride && (
            <RevealOnScroll variant="slide-right" delayMs={60}>
              <article className="space-y-4">
                {settings.bridePhoto ? (
                  <SacredArchFrame className="h-60 w-44">
                    <ImageScaleParallax
                      src={settings.bridePhoto}
                      alt={settings.brideName}
                      className="object-cover object-top"
                    />
                  </SacredArchFrame>
                ) : (
                  <BotanicalCrest
                    initials={getInitial(settings.brideName, "W")}
                  />
                )}

                <div className="px-2">
                  <p className="font-script text-4xl text-gold-deep">
                    {getShortDisplayName(settings.brideName) || settings.brideName}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-snug text-ink">
                    {settings.brideName}
                  </h3>
                  {settings.brideParents && (
                    <p className="mt-2 font-serif text-sm leading-relaxed text-forest">
                      {settings.brideParents}
                    </p>
                  )}
                  {settings.brideDescription && (
                    <p className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed text-muted">
                      {settings.brideDescription}
                    </p>
                  )}
                </div>
              </article>
            </RevealOnScroll>
          )}
        </div>
      </div>
    </section>
  );
}
