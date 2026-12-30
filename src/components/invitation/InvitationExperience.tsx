"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarHeart,
  Gift,
  Heart,
  Images,
  MessageSquareHeart,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { PublicGalleryItem, PublicSettings } from "@/types/api";
import { getGsap, MOTION_CONFIG, refreshScrollTriggers } from "@/lib/motion/gsap";
import { formatEventDate } from "@/lib/utils/date";
import { getShortDisplayName } from "@/lib/utils/names";
import {
  BismillahCalligraphy,
  RoyalCoupleMedallion,
  ScriptCoupleTitle,
} from "./BotanicalOrnaments";
import { ClosingSection } from "./ClosingSection";
import { CountdownSection } from "./CountdownSection";
import { CoupleSection } from "./CoupleSection";
import { CoverGate } from "./CoverGate";
import { EventSection } from "./EventSection";
import { GallerySection } from "./GallerySection";
import { GiftSection } from "./GiftSection";
import { HeroSection } from "./HeroSection";
import { MusicPlayer } from "./MusicPlayer";
import { ScrollProgressBar } from "./ParallaxMotion";
import { ParallaxStage } from "./ParallaxStage";
import { QuoteSection } from "./QuoteSection";
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from "./SmoothScrollProvider";
import { WishesSection } from "./WishesSection";

interface InvitationExperienceProps {
  mode?: "personal" | "public";
  slug?: string;
  guestName?: string | null;
  remainingWishes?: number;
  maxWishes?: number;
  settings: PublicSettings;
  gallery: PublicGalleryItem[];
}

const CHAPTERS = [
  { id: "hero", label: "Pembuka" },
  { id: "ayat", label: "Firman & Doa" },
  { id: "mempelai", label: "Mempelai" },
  { id: "acara", label: "Rangkaian Acara" },
  { id: "galeri", label: "Galeri" },
  { id: "hadiah", label: "Tanda Kasih" },
  { id: "doa", label: "Ucapan & Doa" },
];

function InvitationContent({
  mode = "personal",
  slug,
  guestName = null,
  remainingWishes = 0,
  maxWishes = 3,
  settings,
  gallery,
  isOpened,
  onOpen,
}: InvitationExperienceProps & {
  isOpened: boolean;
  onOpen: () => void;
}) {
  const { scrollToSection, motionEnabled, toggleMotion } = useSmoothScroll();
  const [showCover, setShowCover] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState("hero");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const desktopCardRef = useRef<HTMLDivElement | null>(null);
  const desktopBloomRef = useRef<HTMLDivElement | null>(null);

  const isPersonal = mode === "personal" && Boolean(slug);
  const shortGroom =
    getShortDisplayName(settings.groomName) || settings.groomName || "Reza";
  const shortBride =
    getShortDisplayName(settings.brideName) || settings.brideName || "Aisyah";
  const eventDate = formatEventDate(
    settings.akadAt || settings.receptionAt,
    settings.timezone
  );

  const hasGift =
    settings.giftEnabled &&
    ((settings.giftBankAccounts?.length ?? 0) > 0 ||
      Boolean(settings.giftQrImage) ||
      Boolean(settings.giftAddress.trim()));

  const activeIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeChapter)
  );
  const activeLabel = CHAPTERS[activeIdx]?.label ?? "Pembuka";
  const chapterProgress = ((activeIdx + 1) / CHAPTERS.length) * 100;

  // Keep CoverGate mounted briefly for curtain-open transition after opening
  useEffect(() => {
    if (!isOpened) return;
    const t = setTimeout(() => setShowCover(false), 550);
    return () => clearTimeout(t);
  }, [isOpened]);

  // Track active section chapter on sticky desktop panel via ScrollTrigger
  useEffect(() => {
    if (!isOpened) return;
    const { gsap, ScrollTrigger } = getGsap();

    const ctx = gsap.context(() => {
      CHAPTERS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => setActiveChapter(id),
          onEnterBack: () => setActiveChapter(id),
        });
      });
    });

    return () => ctx.revert();
  }, [isOpened]);

  // Synchronized desktop centerpiece bloom (t = 2.1s -> 3.4s) after diorama pull-back
  useEffect(() => {
    const group = desktopBloomRef.current;
    if (!group || !isOpened) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const items = group.querySelectorAll<HTMLElement>("[data-desktop-bloom]");
      if (!motionEnabled) {
        gsap.set(items, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.set(items, { opacity: 0, y: 26, scale: 0.88 });
      gsap.to(items, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.88,
        stagger: 0.16,
        delay: 2.1,
        ease: "power3.out",
      });
    }, group);

    return () => ctx.revert();
  }, [isOpened, motionEnabled, replayKey]);

  // Scroll-linked floating parallax on desktop centerpiece
  useEffect(() => {
    const card = desktopCardRef.current;
    if (!card || !motionEnabled) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        { y: 12 },
        {
          y: -20,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: MOTION_CONFIG.scrubSmooth,
            invalidateOnRefresh: true,
          },
        }
      );
    }, card);

    return () => ctx.revert();
  }, [motionEnabled]);

  // Sync audio play/pause state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  // SRS-INV-06: Music plays ONLY after guest presses "Buka Undangan"
  async function handleOpenInvitation() {
    onOpen();
    if (settings.musicUrl && audioRef.current) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      refreshScrollTriggers();
    });
  }

  function handleReplayIntro() {
    scrollToSection("#hero");
    setReplayKey((prev) => prev + 1);
  }

  async function handleToggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  const navItems = [
    { href: "#mempelai", id: "mempelai", label: "Mempelai", icon: Heart, show: true },
    { href: "#acara", id: "acara", label: "Acara", icon: CalendarHeart, show: true },
    { href: "#galeri", id: "galeri", label: "Galeri", icon: Images, show: gallery.length > 0 },
    { href: "#hadiah", id: "hadiah", label: "Hadiah", icon: Gift, show: hasGift },
    { href: "#doa", id: "doa", label: "Doa", icon: MessageSquareHeart, show: isPersonal },
  ].filter((item) => item.show);

  return (
    <div className="min-h-screen w-full bg-ivory">
      {settings.musicUrl && (
        <audio
          ref={audioRef}
          src={settings.musicUrl}
          loop
          preload="none"
          aria-hidden="true"
        />
      )}

      {showCover && (
        <CoverGate
          settings={settings}
          guestName={isPersonal ? guestName : null}
          isPublicLanding={!isPersonal}
          isExiting={isOpened}
          onOpen={handleOpenInvitation}
        />
      )}

      {/* Desktop Left Sticky 7-Plane Diorama Showcase */}
      <aside className="pointer-events-none relative hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[calc(100%-440px)] lg:flex-col lg:items-center lg:justify-center lg:overflow-hidden lg:border-r lg:border-gold-light/60">
        <ParallaxStage variant="desktop-panel" replayKey={replayKey} />

        {/* Top-left frosted ivory-gold live chapter badge + mini progress bar */}
        <div className="absolute left-8 top-8 z-30">
          <div className="rounded-2xl border border-gold/55 bg-ivory/90 px-4 py-2 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span className="font-mono text-[10px] text-taupe">
                {String(activeIdx + 1).padStart(2, "0")}/{String(CHAPTERS.length).padStart(2, "0")}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                {activeLabel}
              </span>
            </div>
            <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-border-soft">
              <div
                style={{ width: `${chapterProgress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold transition-all duration-500"
              />
            </div>
          </div>
        </div>

        {/* Open scenic diorama centerpiece with generous clearance above flowers & below melati */}
        <div
          ref={desktopCardRef}
          className="relative z-20 flex max-w-[440px] flex-col items-center px-6 pb-28 pt-14 text-center will-change-transform"
        >
          <div
            ref={desktopBloomRef}
            className="flex flex-col items-center gap-2"
          >
            <div data-desktop-bloom>
              <BismillahCalligraphy className="mx-auto h-10 w-48 text-gold-deep drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]" />
            </div>

            <p
              data-desktop-bloom
              className="font-serif text-base font-medium tracking-[0.16em] text-ink drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]"
            >
              The Wedding of
            </p>

            <div
              data-desktop-bloom
              className="drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)]"
            >
              <ScriptCoupleTitle
                groom={shortGroom}
                bride={shortBride}
                size="lg"
              />
            </div>

            {eventDate && (
              <p
                data-desktop-bloom
                className="mt-1 rounded-full border border-gold/55 bg-ivory/85 px-5 py-1 font-serif text-sm font-semibold tracking-[0.14em] text-ink shadow-sm backdrop-blur-sm"
              >
                {eventDate}
              </p>
            )}

            <div data-desktop-bloom className="mt-4">
              <RoyalCoupleMedallion
                groomPhoto={settings.groomPhoto}
                bridePhoto={settings.bridePhoto}
                groomName={shortGroom}
                brideName={shortBride}
                size="lg"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Right Scrollable Column */}
      <main className="relative min-h-screen w-full bg-ivory lg:ml-auto lg:w-[440px] lg:shadow-[0_0_40px_rgba(92,74,45,0.1)]">
        <ScrollProgressBar />
        <HeroSection settings={settings} replayKey={replayKey} />
        <QuoteSection settings={settings} />
        <CoupleSection settings={settings} />
        <CountdownSection settings={settings} />
        <EventSection settings={settings} />
        <GallerySection items={gallery} />
        <GiftSection settings={settings} />
        {isPersonal && slug && guestName && (
          <WishesSection
            slug={slug}
            guestName={guestName}
            initialRemainingWishes={remainingWishes}
            maxWishes={maxWishes}
          />
        )}
        <ClosingSection settings={settings} />
      </main>

      {isOpened && (
        <>
          {/* Compact Replay Intro button */}
          <button
            type="button"
            onClick={handleReplayIntro}
            aria-label="Putar ulang animasi pembuka"
            title="Putar ulang intro diorama"
            className="fixed bottom-[120px] left-5 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-gold/65 bg-ivory/94 text-gold-deep shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Unobtrusive in-page Motion Toggle stacked above MusicPlayer */}
          <button
            type="button"
            onClick={toggleMotion}
            aria-label={motionEnabled ? "Matikan animasi parallax" : "Aktifkan animasi parallax"}
            title={motionEnabled ? "Animasi aktif (klik untuk matikan)" : "Animasi nonaktif (klik untuk aktifkan)"}
            className={`fixed bottom-[76px] left-5 z-40 flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              motionEnabled
                ? "border-gold/65 bg-ivory/94 text-gold-deep"
                : "border-border-soft bg-cream/90 text-muted opacity-75"
            }`}
          >
            <Sparkles className="h-4 w-4" />
          </button>

          <MusicPlayer
            isPlaying={isPlaying}
            hasMusic={Boolean(settings.musicUrl)}
            onToggle={handleToggleMusic}
          />

          <nav
            aria-label="Navigasi bagian undangan"
            className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-gold/55 bg-ivory/94 px-2 py-1.5 text-ink shadow-lg backdrop-blur-md lg:left-auto lg:right-[220px] lg:translate-x-1/2"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeChapter === item.id;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => scrollToSection(item.href)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
                    isActive
                      ? "bg-gold/18 text-gold-deep"
                      : "text-ink/80 hover:bg-cream hover:text-gold-deep"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-gold" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}

export function InvitationExperience(props: InvitationExperienceProps) {
  const [isOpened, setIsOpened] = useState(false);

  return (
    <SmoothScrollProvider enabled={isOpened}>
      <InvitationContent
        {...props}
        isOpened={isOpened}
        onOpen={() => setIsOpened(true)}
      />
    </SmoothScrollProvider>
  );
}
