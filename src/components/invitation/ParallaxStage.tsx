"use client";

import { useEffect, useRef } from "react";
import { getGsap, MOTION_CONFIG } from "@/lib/motion/gsap";
import {
  MistyMountainsBackdrop,
  SkyBirdsLayer,
} from "./BotanicalOrnaments";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface ParallaxStageProps {
  variant: "hero" | "desktop-panel";
  replayKey?: number;
}

/**
 * Clean 5-Plane Cinematic 3D Diorama Dolly-Out & Scroll Fly-Through Parallax Stage.
 * Zero clipped horizontal edges (h-auto natural silhouettes) and zero piled-up clutter:
 *   Plane 0 (sky): Warm sunlit pearl-ivory sky + gliding birds
 *   Plane 1 (mountains): Watercolor layered Javanese mountains
 *   Plane 2 (pendopo): Centered Pendopo Joglo right above the flower bed
 *   Plane 3 (canopy): Hanging swaying ronce melati top-left & top-right ONLY
 *   Plane 4 (gunungan-l/r): Lower flanking gold gunungan (handles tucked behind roses)
 *   Plane 5 (hedge): Single full-width true-alpha white-rose hedge (100% unclipped)
 *
 * Wrapper hierarchy guarantees ZERO tween conflicts:
 *   [data-scroll="..."]  -> ScrollTrigger scrubbed fly-through parallax
 *     [data-diorama="..."] -> 3.8s dolly-out intro timeline on open/replay
 *       [data-ptr="..."]   -> smooth 3D pointer parallax (desktop panel only)
 */
export function ParallaxStage({ variant, replayKey = 0 }: ParallaxStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { isOpened, motionEnabled } = useSmoothScroll();

  // 1. Cinematic 3.8s Dolly-Out Pull-Back Intro Timeline (plays on open & replay)
  useEffect(() => {
    const root = stageRef.current;
    if (!root || !isOpened) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const q = (id: string) =>
        root.querySelector<HTMLElement>(`[data-diorama="${id}"]`);

      const mountains = q("mountains");
      const pendopo = q("pendopo");
      const canopy = q("canopy");
      const gunL = q("gunungan-l");
      const gunR = q("gunungan-r");
      const veil = q("veil");
      const hedge = q("hedge");

      if (!motionEnabled) {
        gsap.set(
          [mountains, pendopo, canopy, gunL, gunR, hedge].filter(Boolean),
          { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, opacity: 1, clearProps: "filter" }
        );
        if (veil) gsap.set(veil, { opacity: 0.44 });
        return;
      }

      // Initial zoomed-in diorama state
      if (mountains) {
        gsap.set(mountains, { scale: 1.38, yPercent: 8, filter: "blur(3px)" });
      }
      if (pendopo) {
        gsap.set(pendopo, { scale: 1.48, yPercent: -8 });
      }
      if (canopy) {
        gsap.set(canopy, { yPercent: -85, scale: 1.24, opacity: 0 });
      }
      if (gunL) {
        gsap.set(gunL, { xPercent: -120, yPercent: 24, rotation: -12, opacity: 0 });
      }
      if (gunR) {
        gsap.set(gunR, { xPercent: 120, yPercent: 24, rotation: 12, opacity: 0 });
      }
      if (hedge) {
        gsap.set(hedge, { yPercent: 70, scale: 1.28, filter: "blur(3px)" });
      }
      if (veil) {
        gsap.set(veil, { opacity: 0 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set([mountains, hedge].filter(Boolean), { clearProps: "filter" });
        },
      });

      // Phase A (0.15s -> 2.2s): Camera dolly-out pull-back reveal
      if (mountains) {
        tl.to(
          mountains,
          { scale: 1, yPercent: 0, filter: "blur(0px)", duration: 2.05, ease: "power2.inOut" },
          0.15
        );
      }
      if (pendopo) {
        tl.to(
          pendopo,
          { scale: 1, yPercent: 0, duration: 2.05, ease: "power2.inOut" },
          0.15
        );
      }
      if (canopy) {
        tl.to(
          canopy,
          { yPercent: 0, scale: 1, opacity: 1, duration: 1.75, ease: "power2.out" },
          0.35
        );
      }
      if (hedge) {
        tl.to(
          hedge,
          { yPercent: 0, scale: 1, filter: "blur(0px)", duration: 1.85, ease: "power2.out" },
          0.25
        );
      }

      // Phase B (1.2s -> 2.7s): Flanking gunungan sweep smoothly into frame
      if (gunL) {
        tl.to(
          gunL,
          { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.94, duration: 1.5, ease: "power3.out" },
          1.2
        );
      }
      if (gunR) {
        tl.to(
          gunR,
          { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.94, duration: 1.5, ease: "power3.out" },
          1.2
        );
      }

      // Phase C (2.0s -> 3.0s): Soft sunlit pearl-ivory veil brightens behind centerpiece
      if (veil) {
        tl.to(veil, { opacity: 0.44, duration: 1.0, ease: "power2.out" }, 2.0);
      }
    }, root);

    return () => ctx.revert();
  }, [isOpened, motionEnabled, replayKey]);

  // 2. Scroll-Scrubbed Fly-Through Parallax + Desktop 3D Pointer Parallax
  useEffect(() => {
    const root = stageRef.current;
    if (!root || !motionEnabled) return;

    const { gsap } = getGsap();
    const isDesktopPanel = variant === "desktop-panel";

    const ctx = gsap.context(() => {
      const qs = (id: string) =>
        root.querySelector<HTMLElement>(`[data-scroll="${id}"]`);

      const mountains = qs("mountains");
      const pendopo = qs("pendopo");
      const canopy = qs("canopy");
      const gunL = qs("gunungan-l");
      const gunR = qs("gunungan-r");
      const hedge = qs("hedge");

      if (isDesktopPanel) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: MOTION_CONFIG.scrubSmooth,
            invalidateOnRefresh: true,
          },
        });

        if (mountains) {
          tl.fromTo(
            mountains,
            { yPercent: 0, scale: 1 },
            { yPercent: 8, scale: 1.08, ease: "none" },
            0
          );
        }
        if (pendopo) {
          tl.fromTo(
            pendopo,
            { yPercent: 0, scale: 1 },
            { yPercent: -8, scale: 1.12, ease: "none" },
            0
          );
        }
        if (canopy) {
          tl.fromTo(
            canopy,
            { yPercent: 0, scale: 1 },
            { yPercent: -12, scale: 1.03, ease: "none" },
            0
          );
        }
        if (gunL) {
          tl.to(
            gunL,
            {
              keyframes: [
                { xPercent: -16, yPercent: -4, rotation: -3 },
                { xPercent: -6, yPercent: -8, rotation: 1 },
                { xPercent: -18, yPercent: -12, rotation: -4 },
              ],
              ease: "none",
            },
            0
          );
        }
        if (gunR) {
          tl.to(
            gunR,
            {
              keyframes: [
                { xPercent: 16, yPercent: -4, rotation: 3 },
                { xPercent: 6, yPercent: -8, rotation: -1 },
                { xPercent: 18, yPercent: -12, rotation: 4 },
              ],
              ease: "none",
            },
            0
          );
        }
        if (hedge) {
          tl.fromTo(
            hedge,
            { yPercent: 0, scale: 1 },
            { yPercent: -6, scale: 1.05, ease: "none" },
            0
          );
        }
      } else {
        // Hero reverse fly-through — stays cleanly framed without vanishing
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.parentElement ?? root,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        if (canopy) {
          tl.fromTo(
            canopy,
            { yPercent: 0, scale: 1 },
            { yPercent: -35, scale: 1.12, ease: "none" },
            0
          );
        }
        if (gunL) {
          tl.fromTo(
            gunL,
            { xPercent: 0, rotation: 0, scale: 1 },
            { xPercent: -48, rotation: -8, scale: 1.08, ease: "none" },
            0
          );
        }
        if (gunR) {
          tl.fromTo(
            gunR,
            { xPercent: 0, rotation: 0, scale: 1 },
            { xPercent: 48, rotation: 8, scale: 1.08, ease: "none" },
            0
          );
        }
        if (hedge) {
          tl.fromTo(
            hedge,
            { yPercent: 0, scale: 1 },
            { yPercent: -12, scale: 1.08, ease: "none" },
            0
          );
        }
        if (pendopo) {
          tl.fromTo(
            pendopo,
            { yPercent: 0, scale: 1 },
            { yPercent: -10, scale: 1.14, ease: "none" },
            0
          );
        }
        if (mountains) {
          tl.fromTo(
            mountains,
            { yPercent: 0, scale: 1 },
            { yPercent: 12, scale: 1.08, ease: "none" },
            0
          );
        }
      }
    }, root);

    // Smooth 3D pointer parallax on desktop left showcase
    let cleanupPointer: (() => void) | undefined;
    if (isDesktopPanel) {
      const makeMover = (id: string, strength: number) => {
        const el = root.querySelector<HTMLElement>(`[data-ptr="${id}"]`);
        if (!el) return null;
        return {
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
          strength,
        };
      };

      const movers = [
        makeMover("mountains", 8),
        makeMover("pendopo", 14),
        makeMover("canopy", 14),
        makeMover("gunungan-l", 16),
        makeMover("gunungan-r", 16),
        makeMover("hedge", 18),
      ].filter((m): m is NonNullable<typeof m> => m !== null);

      const onPointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        movers.forEach((m) => {
          m.x(nx * m.strength);
          m.y(ny * m.strength * 0.65);
        });
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      cleanupPointer = () => {
        window.removeEventListener("pointermove", onPointerMove);
      };
    }

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, [variant, motionEnabled]);

  const isDesktop = variant === "desktop-panel";

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#F5ECDC] via-[#FCFBF7] to-[#EFE6D4]"
    >
      {/* Plane 0: Warm sunlit sky + gliding birds */}
      <div data-diorama="sky" className="absolute inset-0 z-0">
        <SkyBirdsLayer className={isDesktop ? "top-[10%]" : "top-[12%]"} />
      </div>

      {/* Plane 1: Multi-layered watercolor Javanese mountains */}
      <div
        data-scroll="mountains"
        className="absolute inset-x-0 bottom-0 z-[1] will-change-transform"
      >
        <div
          data-diorama="mountains"
          className="origin-bottom will-change-transform"
        >
          <div data-ptr="mountains" className="will-change-transform">
            <MistyMountainsBackdrop className="h-[50vh] min-h-[280px]" />
          </div>
        </div>
      </div>

      {/* Plane 2: Centered Pendopo Joglo seated cleanly above the flower hedge */}
      <div
        data-scroll="pendopo"
        className={`absolute bottom-16 left-1/2 z-[3] -translate-x-1/2 will-change-transform ${
          isDesktop ? "w-[380px] xl:w-[440px]" : "w-[270px]"
        }`}
      >
        <div
          data-diorama="pendopo"
          className="origin-bottom will-change-transform"
        >
          <div data-ptr="pendopo" className="will-change-transform">
            <img
              src="/images/royal/pendopo-clean.png"
              alt=""
              className="h-auto w-full opacity-90 mix-blend-multiply drop-shadow-[0_12px_20px_rgba(92,74,45,0.12)]"
            />
          </div>
        </div>
      </div>

      {/* Plane 3: Hanging swaying ronce melati top corners ONLY — plenty of sky between */}
      <div
        data-scroll="canopy"
        className="pointer-events-none absolute inset-x-0 top-0 z-[10] will-change-transform"
      >
        <div
          data-diorama="canopy"
          className="relative origin-top will-change-transform"
        >
          <div data-ptr="canopy" className="relative will-change-transform">
            <img
              src="/images/royal/melati-left.png"
              alt=""
              className={`animate-sway-gentle absolute -left-2 top-0 h-auto mix-blend-multiply ${
                isDesktop ? "w-36 xl:w-44" : "w-24"
              }`}
            />
            <img
              src="/images/royal/melati-right.png"
              alt=""
              className={`animate-sway-gentle absolute -right-2 top-0 h-auto mix-blend-multiply ${
                isDesktop ? "w-36 xl:w-44" : "w-24"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Plane 4: Lower flanking gold gunungan (wooden handles tucked behind flower hedge) */}
      <div
        data-scroll="gunungan-l"
        className={`absolute -bottom-8 z-[12] will-change-transform ${
          isDesktop ? "-left-4 w-36 xl:w-44" : "-left-8 w-24"
        }`}
      >
        <div
          data-diorama="gunungan-l"
          className="origin-bottom will-change-transform"
        >
          <div data-ptr="gunungan-l" className="will-change-transform">
            <img
              src="/images/royal/gunungan.png"
              alt=""
              className="h-auto w-full mix-blend-multiply"
            />
          </div>
        </div>
      </div>
      <div
        data-scroll="gunungan-r"
        className={`absolute -bottom-8 z-[12] will-change-transform ${
          isDesktop ? "-right-4 w-36 xl:w-44" : "-right-8 w-24"
        }`}
      >
        <div
          data-diorama="gunungan-r"
          className="origin-bottom will-change-transform"
        >
          <div data-ptr="gunungan-r" className="will-change-transform">
            <img
              src="/images/royal/gunungan.png"
              alt=""
              className="h-auto w-full scale-x-[-1] mix-blend-multiply"
            />
          </div>
        </div>
      </div>

      {/* Soft sunlit pearl-ivory veil fading in behind title & medallion */}
      <div
        data-diorama="veil"
        className="absolute inset-0 z-[14] bg-[radial-gradient(ellipse_58%_54%_at_50%_46%,rgba(255,253,248,0.92)_0%,rgba(252,251,247,0.52)_55%,transparent_88%)] opacity-0"
      />

      {/* Plane 5: Single clean full-width true-alpha flower hedge with horizontal bleed */}
      <div
        data-scroll="hedge"
        className={`absolute z-[18] origin-bottom will-change-transform ${
          isDesktop ? "-bottom-20 -inset-x-10 xl:-bottom-28" : "-inset-x-4 bottom-3"
        }`}
      >
        <div
          data-diorama="hedge"
          className="origin-bottom will-change-transform"
        >
          <div data-ptr="hedge" className="will-change-transform">
            <img
              src="/images/parallax/bottom-garden-hedge.png"
              alt=""
              className="block h-auto w-full drop-shadow-[0_-6px_16px_rgba(92,74,45,0.12)]"
            />
          </div>
        </div>
      </div>

      {/* Continuous seamless vector SVG antique-gold batik border strip */}
      <div
        className={`batik-strip absolute inset-x-0 bottom-0 z-[22] ${
          isDesktop ? "h-5" : "h-4"
        }`}
      />
    </div>
  );
}
