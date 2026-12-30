"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { getGsap, refreshScrollTriggers } from "@/lib/motion/gsap";

interface SmoothScrollContextValue {
  scrollToSection: (selector: string) => void;
  refresh: () => void;
  isOpened: boolean;
  motionEnabled: boolean;
  toggleMotion: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToSection: (selector) => {
    if (typeof document !== "undefined") {
      document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
    }
  },
  refresh: () => {
    refreshScrollTriggers();
  },
  isOpened: false,
  motionEnabled: true,
  toggleMotion: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  enabled: boolean;
  children: ReactNode;
}

/**
 * Integrates Lenis smooth scrolling cleanly with GSAP ScrollTrigger via
 * gsap.ticker. Defaults motionEnabled to true so Windows "Visual Effects: minimal"
 * settings do not silently disable parallax/scroll animations; users can toggle
 * reduced motion explicitly in-page at any time.
 */
export function SmoothScrollProvider({
  enabled,
  children,
}: SmoothScrollProviderProps) {
  const [motionEnabled, setMotionEnabled] = useState(true);
  const lenisRef = useRef<Lenis | null>(null);

  const toggleMotion = useCallback(() => {
    setMotionEnabled((prev) => !prev);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !motionEnabled) {
      return;
    }

    const { gsap, ScrollTrigger } = getGsap();

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      wheelMultiplier: 1.0,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (!enabled) {
      lenis.stop();
    }

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        lenis.resize();
        refreshScrollTriggers();
      }, 150);
    });
    ro.observe(document.body);

    return () => {
      ro.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
    // Initialize Lenis whenever motionEnabled toggles; start/stop handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionEnabled]);

  useEffect(() => {
    const lenis = lenisRef.current;

    if (enabled) {
      if (lenis) {
        lenis.start();
        lenis.resize();
      }
      refreshScrollTriggers();
      const t1 = setTimeout(() => {
        lenisRef.current?.resize();
        refreshScrollTriggers();
      }, 300);
      const t2 = setTimeout(() => {
        lenisRef.current?.resize();
        refreshScrollTriggers();
      }, 750);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    if (lenis) {
      lenis.stop();
    }
  }, [enabled, motionEnabled]);

  const scrollToSection = useCallback(
    (selector: string) => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return;

      if (lenisRef.current && motionEnabled) {
        lenisRef.current.scrollTo(el, { duration: 1.1, offset: 0 });
        return;
      }

      el.scrollIntoView({ behavior: motionEnabled ? "smooth" : "auto" });
    },
    [motionEnabled]
  );

  const refresh = useCallback(() => {
    lenisRef.current?.resize();
    refreshScrollTriggers();
  }, []);

  return (
    <SmoothScrollContext.Provider
      value={{
        scrollToSection,
        refresh,
        isOpened: enabled,
        motionEnabled,
        toggleMotion,
      }}
    >
      <div data-reduced-motion={motionEnabled ? "false" : "true"}>
        {children}
      </div>
    </SmoothScrollContext.Provider>
  );
}
