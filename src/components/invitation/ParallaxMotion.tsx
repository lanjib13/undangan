"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface ParallaxLayerProps {
  speed?: number;
  speedY?: number;
  speedX?: number;
  rotateDeg?: number;
  scaleRange?: number;
  maxOffset?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Reusable GSAP + ScrollTrigger parallax layer driven strictly by GPU transforms.
 * Controlled via SmoothScrollProvider motionEnabled toggle.
 */
export function ParallaxLayer({
  speed,
  speedY,
  speedX = 0,
  rotateDeg = 0,
  scaleRange = 0,
  maxOffset = 160,
  className = "",
  children,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useSmoothScroll();
  const resolvedSpeedY = speedY ?? speed ?? 0.25;

  useEffect(() => {
    const el = ref.current;
    const triggerEl = el?.parentElement ?? el;
    if (!el || !triggerEl || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const yShift = Math.max(-maxOffset, Math.min(maxOffset, resolvedSpeedY * 300));
      const xShift = Math.max(-maxOffset, Math.min(maxOffset, speedX * 260));

      gsap.fromTo(
        el,
        {
          y: -yShift,
          x: -xShift,
          rotation: -rotateDeg,
          scale: 1,
        },
        {
          y: yShift,
          x: xShift,
          rotation: rotateDeg,
          scale: 1 + scaleRange,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top bottom",
            end: "bottom top",
            scrub: MOTION_CONFIG.scrubSmooth,
            invalidateOnRefresh: true,
          },
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [motionEnabled, resolvedSpeedY, speedX, rotateDeg, scaleRange, maxOffset]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

interface ImageScaleParallaxProps {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

/**
 * Editorial Image Parallax + smooth zoom-out Scale Effect inside an overflow-hidden frame.
 */
export function ImageScaleParallax({
  src,
  alt,
  className = "",
  loading = "lazy",
}: ImageScaleParallaxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const { motionEnabled } = useSmoothScroll();

  useEffect(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { scale: 1.24, yPercent: -11 },
        {
          scale: 1.0,
          yPercent: 11,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: MOTION_CONFIG.scrubSmooth,
            invalidateOnRefresh: true,
          },
        }
      );
    }, container);

    return () => {
      ctx.revert();
    };
  }, [motionEnabled]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        className={`h-full w-full will-change-transform ${className}`}
      />
    </div>
  );
}

/**
 * Thin antique-gold scroll progress bar powered by GSAP ScrollTrigger.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useSmoothScroll();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [motionEnabled]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-sanctuary/15 lg:left-auto lg:w-[440px]"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full origin-left bg-gradient-to-r from-gold-deep via-gold-light to-gold"
      />
    </div>
  );
}

export type RevealVariant = "fade-up" | "zoom-in" | "slide-left" | "slide-right";

interface RevealOnScrollProps {
  delayMs?: number;
  yOffset?: number;
  variant?: RevealVariant;
  once?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Rich, replayable ceremonial scroll reveal powered by GSAP ScrollTrigger.
 */
export function RevealOnScroll({
  delayMs = 0,
  yOffset = 44,
  variant = "fade-up",
  once = false,
  className = "",
  children,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useSmoothScroll();

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionEnabled) return;

    const { gsap } = getGsap();
    const fromVars =
      variant === "zoom-in"
        ? { opacity: 0, scale: 0.86, y: 26, x: 0 }
        : variant === "slide-left"
          ? { opacity: 0, x: -52, y: 12, scale: 1 }
          : variant === "slide-right"
            ? { opacity: 0, x: 52, y: 12, scale: 1 }
            : { opacity: 0, y: yOffset, scale: 0.98, x: 0 };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, fromVars, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.85,
        delay: delayMs / 1000,
        ease: MOTION_CONFIG.easeOut,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          end: "bottom 12%",
          toggleActions: once
            ? "play none none none"
            : "play none none reverse",
          invalidateOnRefresh: true,
        },
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, [motionEnabled, delayMs, yOffset, variant, once]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
