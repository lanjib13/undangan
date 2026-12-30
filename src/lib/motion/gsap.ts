"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export const MOTION_CONFIG = {
  easeOut: "power3.out",
  easeSmooth: "power2.out",
  easeInOut: "power2.inOut",
  scrubSmooth: 0.65,
  scrubTight: 0.4,
  reducedMotionQuery: "(prefers-reduced-motion: reduce)",
  motionAllowedQuery: "(prefers-reduced-motion: no-preference)",
} as const;

export function getGsap() {
  if (typeof window !== "undefined" && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(MOTION_CONFIG.reducedMotionQuery).matches;
}

let refreshRaf = 0;

export function refreshScrollTriggers() {
  if (typeof window === "undefined") return;
  if (refreshRaf) cancelAnimationFrame(refreshRaf);
  refreshRaf = requestAnimationFrame(() => {
    const { ScrollTrigger: ST } = getGsap();
    ST.refresh();
  });
}
