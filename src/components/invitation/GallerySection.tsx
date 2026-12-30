"use client";

import { useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import type { PublicGalleryItem } from "@/types/api";
import { getGsap } from "@/lib/motion/gsap";
import { ParallaxLayer } from "./ParallaxMotion";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface GallerySectionProps {
  items: PublicGalleryItem[];
}

/**
 * Sticky Section + Horizontal Scroll Gallery powered by GSAP ScrollTrigger pin.
 * Scrolling vertically glides the photo track smoothly horizontally with subtle
 * scale transitions and a gold progress bar. Falls back cleanly to a 2-column
 * grid under prefers-reduced-motion: reduce.
 */
export function GallerySection({ items }: GallerySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { motionEnabled } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedIndex, items.length]);

  useEffect(() => {
    if (items.length <= 1 || !motionEnabled) return;
    const section = sectionRef.current;
    const wrapper = trackWrapperRef.current;
    const track = trackRef.current;
    if (!section || !wrapper || !track) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - wrapper.clientWidth + 24);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(getScrollDistance(), 320)}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        track,
        {
          x: () => -getScrollDistance(),
          ease: "none",
        },
        0
      );

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: "none" },
          0
        );
      }

      const images = track.querySelectorAll<HTMLImageElement>("img");
      images.forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(getScrollDistance(), 320)}`,
              scrub: 1,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, [items.length, motionEnabled]);

  if (items.length === 0) return null;

  const activeItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="galeri"
      className="royal-paper-bg relative flex min-h-screen flex-col justify-center overflow-hidden py-16"
    >
      <ParallaxLayer
        speedY={-0.36}
        speedX={0.08}
        maxOffset={105}
        className="pointer-events-none absolute -right-10 -top-4 z-0 w-36"
      >
        <img
          src="/images/royal/orchid-top-right.png"
          alt=""
          aria-hidden="true"
          className="w-full opacity-45 mix-blend-multiply"
        />
      </ParallaxLayer>

      <div className="relative z-10 mx-auto mb-8 max-w-sm px-6 text-center">
        <h2 className="font-script text-5xl text-gold-deep">Galeri</h2>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.26em] text-taupe">
          Potret Kenangan
        </p>
        <img
          src="/images/royal/gold-divider.png"
          alt=""
          aria-hidden="true"
          className="mx-auto my-2 w-28 mix-blend-multiply"
        />
        <p className="inline-flex items-center gap-1.5 text-[11px] text-muted">
          <MoveHorizontal className="h-3.5 w-3.5 text-gold" />
          Gulir untuk menelusuri galeri
        </p>
      </div>

      {/* Horizontal pinned track */}
      <div ref={trackWrapperRef} className="relative z-10 w-full overflow-hidden px-6">
        <div
          ref={trackRef}
          className={
            motionEnabled
              ? "flex w-max items-stretch gap-4 will-change-transform"
              : "grid w-full grid-cols-2 gap-4"
          }
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`group relative aspect-[3/4] shrink-0 overflow-hidden rounded-2xl border border-gold/45 bg-white p-1.5 shadow-md transition hover:shadow-xl ${
                motionEnabled ? "w-[260px] sm:w-[275px]" : "w-full"
              }`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <img
                  src={item.imageUrl}
                  alt={item.caption || `Foto galeri ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-sanctuary/70 px-2 py-0.5 font-mono text-[10px] text-gold-light backdrop-blur-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sanctuary/85 via-sanctuary/45 to-transparent p-3 text-left">
                    <p className="line-clamp-2 text-[11px] leading-snug text-ivory">
                      {item.caption}
                    </p>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Gold Horizontal Scroll Progress Indicator */}
      <div className="relative z-10 mx-auto mt-8 h-[2px] w-44 overflow-hidden rounded-full bg-border-soft">
        <div
          ref={progressBarRef}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full origin-left bg-gold"
        />
      </div>

      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Tutup galeri"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(
                    (selectedIndex! - 1 + items.length) % items.length
                  );
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((selectedIndex! + 1) % items.length);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <figure
            className="max-h-[90vh] max-w-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.imageUrl}
              alt={activeItem.caption || "Foto galeri"}
              className="mx-auto max-h-[80vh] w-auto rounded-xl border border-gold-light/40 object-contain"
            />
            {activeItem.caption && (
              <figcaption className="mt-3 text-sm text-ivory/90">
                {activeItem.caption}
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </section>
  );
}
