import type { ReactNode } from "react";

export function BismillahCalligraphy({
  className = "h-12 w-56 text-gold-deep",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 72"
      fill="none"
      role="img"
      aria-label="Bismillahirrahmanirrahim"
      className={className}
    >
      <text
        x="180"
        y="46"
        textAnchor="middle"
        fill="currentColor"
        fontSize="30"
        style={{
          fontFamily: "'Traditional Arabic', 'Amiri', 'Scheherazade New', Georgia, serif",
          direction: "rtl",
          letterSpacing: "0.02em",
        }}
      >
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </text>
      <path
        d="M84 61C124 58 156 58 180 61C204 58 236 58 276 61"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="180" cy="61" r="2" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

export function GoldDivider({
  className = "my-4 text-gold",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2.5 ${className}`}
    >
      <span className="h-px w-11 bg-gradient-to-r from-transparent to-current opacity-60" />
      <svg viewBox="0 0 36 16" className="h-3.5 w-8 fill-current opacity-90">
        <path d="M18 1L20.4 6.2L26 8L20.4 9.8L18 15L15.6 9.8L10 8L15.6 6.2L18 1Z" />
        <path
          d="M10 8C7.5 6.3 5 6.2 2.5 8C5 9.8 7.5 9.7 10 8ZM26 8C28.5 6.3 31 6.2 33.5 8C31 9.8 28.5 9.7 26 8Z"
          opacity="0.75"
        />
        <circle cx="18" cy="8" r="1.4" fill="#FCFBF7" />
      </svg>
      <span className="h-px w-11 bg-gradient-to-l from-transparent to-current opacity-60" />
    </div>
  );
}

export function BotanicalSprig({
  className = "w-24 h-12 text-gold/75",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 24C28 24 44 24 60 24C76 24 92 24 112 24"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M60 24C54 14 45 10 38 11C41 18 49 23 60 24Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path
        d="M60 24C66 14 75 10 82 11C79 18 71 23 60 24Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path
        d="M60 24C54 34 45 38 38 37C41 30 49 25 60 24Z"
        fill="currentColor"
        opacity="0.25"
      />
      <path
        d="M60 24C66 34 75 38 82 37C79 30 71 25 60 24Z"
        fill="currentColor"
        opacity="0.25"
      />
      <circle cx="60" cy="24" r="3" fill="currentColor" opacity="0.85" />
    </svg>
  );
}

export function BotanicalCorner({
  className = "w-28 h-28 text-gold/35",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? "scale-x-[-1]" : ""}`}
    >
      <path
        d="M6 114C14 68 42 28 114 6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M20 82C14 67 16 54 25 46C31 58 29 73 20 82Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path
        d="M42 54C30 44 26 31 32 20C43 26 48 41 42 54Z"
        fill="currentColor"
        opacity="0.3"
      />
      <path
        d="M68 32C62 18 66 8 78 6C82 17 77 28 68 32Z"
        fill="currentColor"
        opacity="0.28"
      />
      <circle cx="14" cy="96" r="2.2" fill="currentColor" opacity="0.65" />
      <circle cx="96" cy="14" r="2.2" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

export function SacredArchFrame({
  className = "h-56 w-44",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`sacred-arch-top relative mx-auto border-[1.5px] border-gold/80 bg-ivory p-1.5 shadow-md ${className}`}
    >
      <div className="sacred-arch-top relative h-full w-full overflow-hidden border border-gold-light/85 bg-cream/60">
        {children}
      </div>
    </div>
  );
}

export function BotanicalCrest({
  initials,
  className = "h-52 w-40",
}: {
  initials: string;
  className?: string;
}) {
  return (
    <SacredArchFrame className={className}>
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-ivory to-cream/70">
        <BotanicalSprig className="mb-1 h-5 w-16 text-gold/75" />
        <span className="font-script text-5xl text-gold-deep">
          {initials}
        </span>
        <BotanicalSprig className="mt-1 h-5 w-16 rotate-180 text-gold/55" />
      </div>
    </SacredArchFrame>
  );
}

/**
 * Exact vector stepped-kubah double-line antique-gold arch frame inspired by
 * the royal pearl-ivory wedding reference. Zero distortion at any card height.
 */
export function RoyalKubahFrame({
  children,
  className = "",
  bodyClassName = "px-6 pb-8 pt-2",
  showCrest = true,
}: {
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  showCrest?: boolean;
}) {
  return (
    <div className={`relative mx-auto w-full ${className}`}>
      {/* Fixed-proportion top stepped ogee kubah arch cap */}
      <div className="relative w-full">
        <svg
          viewBox="0 0 360 92"
          fill="none"
          aria-hidden="true"
          className="block h-auto w-full"
        >
          {/* Luminous ivory arch fill seamless with body below */}
          <path
            d="M12 92 L12 80 L44 80 C44 48 64 36 102 32 C136 28 158 22 180 6 C202 22 224 28 258 32 C296 36 316 48 316 80 L348 80 L348 92 Z"
            fill="#FCFBF7"
            fillOpacity="0.93"
          />
          {/* Outer antique-gold double border */}
          <path
            d="M12 92 L12 80 L44 80 C44 48 64 36 102 32 C136 28 158 22 180 6 C202 22 224 28 258 32 C296 36 316 48 316 80 L348 80 L348 92"
            stroke="#B89656"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Inner champagne-gold hairline border */}
          <path
            d="M17.5 92 L17.5 85 L49.5 85 C49.5 53 67 42 104 37.5 C138 33.5 160 27.5 180 12.5 C200 27.5 222 33.5 256 37.5 C293 42 310.5 53 310.5 85 L342.5 85 L342.5 92"
            stroke="#DFC99B"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>

        {showCrest && (
          <img
            src="/images/royal/gold-crest.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 w-14 -translate-x-1/2 mix-blend-multiply sm:w-16"
          />
        )}
      </div>

      {/* Seamless lower frame matching exact X-coordinates (12/360 = 3.333%) */}
      <div className="relative mx-[3.333%] -mt-px border-x-[1.5px] border-b-[1.5px] border-gold/80 bg-[#FCFBF7]/[0.93] shadow-[0_14px_40px_rgba(92,74,45,0.08)]">
        {/* Continuous inner hairline matching inner SVG path (17.5 - 12 = 5.5px approx) */}
        <div className="pointer-events-none absolute inset-[5px] top-0 border-x border-b border-gold-light/85" />
        <div className={`relative z-10 ${bodyClassName}`}>{children}</div>
      </div>
    </div>
  );
}

/**
 * Flowing antique-gold script couple display matching the royal reference ("Irfan & Meysa").
 */
export function ScriptCoupleTitle({
  groom,
  bride,
  size = "lg",
  className = "",
}: {
  groom: string;
  bride: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const nameSize =
    size === "sm"
      ? "text-4xl sm:text-[42px]"
      : size === "md"
        ? "text-[46px] sm:text-5xl"
        : "text-[52px] sm:text-[58px]";

  const ampSize =
    size === "sm" ? "text-2xl" : size === "md" ? "text-3xl" : "text-3xl sm:text-4xl";

  return (
    <div className={`text-center ${className}`}>
      <p
        className={`font-script leading-[1.08] tracking-normal text-gold-deep drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)] ${nameSize}`}
      >
        {groom}
      </p>
      <div
        aria-hidden="true"
        className="my-1 flex items-center justify-center gap-3"
      >
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/80" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold/75" />
        <span className={`font-serif font-light text-gold ${ampSize}`}>
          &amp;
        </span>
        <span className="h-1.5 w-1.5 rotate-45 bg-gold/75" />
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/80" />
      </div>
      <p
        className={`font-script leading-[1.08] tracking-normal text-gold-deep drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)] ${nameSize}`}
      >
        {bride}
      </p>
    </div>
  );
}

/**
 * Rich multi-layered watercolor Javanese mountain & sunlit valley horizon SVG
 * matching the scenic diorama depth in the user's reference video.
 */
export function MistyMountainsBackdrop({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 380"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none block w-full ${className}`}
    >
      <defs>
        <linearGradient id="mtn-peak-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE0D5" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#F4EFE3" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="mtn-peak-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFC7B8" stopOpacity="0.88" />
          <stop offset="65%" stopColor="#D7DBCE" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#F8F3E8" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="mtn-highlight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mtn-gold-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EAD9B7" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F6EFE1" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="mtn-valley-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2D4BE" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FCFBF7" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Distant soft sage-stone peak range */}
      <path
        d="M0 198 L120 112 L240 162 L390 66 L545 148 L705 56 L865 138 L1035 78 L1200 144 L1200 380 L0 380 Z"
        fill="url(#mtn-peak-far)"
      />
      {/* Mid mountain ridge with subtle sunlit slope highlights */}
      <path
        d="M0 228 L150 132 L295 190 L440 118 L590 192 L765 110 L925 186 L1085 136 L1200 182 L1200 380 L0 380 Z"
        fill="url(#mtn-peak-mid)"
      />
      <path
        d="M390 66 L440 118 L368 158 L295 190 Z"
        fill="url(#mtn-highlight)"
      />
      <path
        d="M705 56 L765 110 L690 158 L625 180 Z"
        fill="url(#mtn-highlight)"
      />
      <path
        d="M150 132 L205 170 L145 205 L95 215 Z"
        fill="url(#mtn-highlight)"
      />
      {/* Warm sunlit golden-champagne rolling hill */}
      <path
        d="M0 264 Q190 218 395 248 T845 224 Q1035 208 1200 246 L1200 380 L0 380 Z"
        fill="url(#mtn-gold-hill)"
      />
      {/* Near soft ivory valley mist */}
      <path
        d="M0 296 Q240 258 490 288 T960 272 Q1090 260 1200 290 L1200 380 L0 380 Z"
        fill="url(#mtn-valley-mist)"
      />
    </svg>
  );
}

/**
 * Delicate silhouette birds gliding gently across the upper sky plane.
 */
export function SkyBirdsLayer({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-[10%] h-28 overflow-hidden ${className}`}
    >
      <div className="animate-bird-drift-right absolute left-0 top-2 w-full">
        <svg viewBox="0 0 28 12" className="h-2.5 w-6 fill-sanctuary/55">
          <path d="M14 7 C11 2 6 1 1 3 C6 3 10 5 14 9 C18 5 22 3 27 3 C22 1 17 2 14 7 Z" />
        </svg>
      </div>
      <div
        className="animate-bird-drift-right absolute left-0 top-8 w-full"
        style={{ animationDelay: "-6s", animationDuration: "21s" }}
      >
        <svg viewBox="0 0 28 12" className="h-2 w-5 fill-gold-deep/55">
          <path d="M14 7 C11 2 6 1 1 3 C6 3 10 5 14 9 C18 5 22 3 27 3 C22 1 17 2 14 7 Z" />
        </svg>
      </div>
      <div
        className="animate-bird-drift-left absolute left-0 top-5 w-full"
        style={{ animationDelay: "-10s", animationDuration: "24s" }}
      >
        <svg viewBox="0 0 28 12" className="h-2 w-5 fill-sanctuary/45">
          <path d="M14 7 C11 2 6 1 1 3 C6 3 10 5 14 9 C18 5 22 3 27 3 C22 1 17 2 14 7 Z" />
        </svg>
      </div>
      <div
        className="animate-bird-drift-right absolute left-0 top-14 w-full"
        style={{ animationDelay: "-13s", animationDuration: "19s" }}
      >
        <svg viewBox="0 0 28 12" className="h-1.5 w-4 fill-gold-deep/45">
          <path d="M14 7 C11 2 6 1 1 3 C6 3 10 5 14 9 C18 5 22 3 27 3 C22 1 17 2 14 7 Z" />
        </svg>
      </div>
    </div>
  );
}

/**
 * Symmetrical antique-gold carved Javanese archway canopy framing the top & upper sides,
 * inspired by the carved archway opening in the user's reference video.
 */
export function RoyalArchCanopyTop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 220"
      preserveAspectRatio="xMidYMin slice"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none block w-full ${className}`}
    >
      <defs>
        <linearGradient id="arch-canopy-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFE4CE" stopOpacity="0.96" />
          <stop offset="70%" stopColor="#E6D5B4" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#DFC99B" stopOpacity="0.78" />
        </linearGradient>
      </defs>
      {/* Left & right carved spandrels framing open center sky arch */}
      <path
        d="M0 0 H800 V195 C725 182 678 134 650 86 C622 38 560 22 400 20 C240 22 178 38 150 86 C122 134 75 182 0 195 Z"
        fill="url(#arch-canopy-fill)"
      />
      {/* Outer rich antique-gold arch contour */}
      <path
        d="M0 195 C75 182 122 134 150 86 C178 38 240 22 400 20 C560 22 622 38 650 86 C678 134 725 182 800 195"
        stroke="#9A7839"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Secondary inner filigree hairline */}
      <path
        d="M0 184 C68 172 112 128 138 82 C168 32 232 14 400 12 C568 14 632 32 662 82 C688 128 732 172 800 184"
        stroke="#B89656"
        strokeWidth="1.6"
        strokeDasharray="6 5"
      />
      {/* Third outer decorative trim */}
      <path
        d="M0 170 C58 156 98 116 124 72 C152 24 218 6 400 4 C582 6 648 24 676 72 C702 116 742 156 800 170"
        stroke="#DFC99B"
        strokeWidth="1.2"
      />
      {/* Left filigree flourish */}
      <path
        d="M42 118 C64 88 94 74 114 46 M26 76 C56 56 86 44 128 24"
        stroke="#9A7839"
        strokeWidth="1.4"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Right filigree flourish */}
      <path
        d="M758 118 C736 88 706 74 686 46 M774 76 C744 56 714 44 672 24"
        stroke="#9A7839"
        strokeWidth="1.4"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Center hanging royal finial drop */}
      <path
        d="M386 20 Q400 32 414 20 L404 42 Q400 50 396 42 Z"
        fill="#B89656"
        stroke="#9A7839"
        strokeWidth="1.2"
      />
      <circle cx="400" cy="54" r="3" fill="#9A7839" />
    </svg>
  );
}

/**
 * Ornate oval antique-gold double-ring portrait medallion crowned with gold-crest.png,
 * echoing the iconic framed couple centerpiece in the reference video.
 */
export function RoyalCoupleMedallion({
  groomPhoto,
  bridePhoto,
  groomName,
  brideName,
  size = "lg",
}: {
  groomPhoto?: string | null;
  bridePhoto?: string | null;
  groomName: string;
  brideName: string;
  size?: "sm" | "lg";
}) {
  const outerSize =
    size === "sm"
      ? "h-[168px] w-[138px]"
      : "h-[214px] w-[176px] xl:h-[234px] xl:w-[192px]";

  const gInitial = (groomName.trim().charAt(0) || "R").toUpperCase();
  const bInitial = (brideName.trim().charAt(0) || "A").toUpperCase();

  return (
    <div className="relative mx-auto inline-flex flex-col items-center">
      <img
        src="/images/royal/gold-crest.png"
        alt=""
        aria-hidden="true"
        className={`relative z-20 -mb-2.5 mix-blend-multiply ${
          size === "sm" ? "w-12" : "w-16"
        }`}
      />
      <div
        className={`relative rounded-[9999px] border-[3px] border-gold bg-gradient-to-b from-gold-light/85 via-ivory to-gold/55 p-1.5 shadow-[0_14px_34px_rgba(92,74,45,0.22)] ${outerSize}`}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[9999px] border-[1.5px] border-gold-deep/75 bg-cream">
          {groomPhoto && bridePhoto ? (
            <div className="grid h-full w-full grid-cols-2">
              <img
                src={groomPhoto}
                alt={groomName}
                className="h-full w-full object-cover object-top"
              />
              <img
                src={bridePhoto}
                alt={brideName}
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-gold/30 via-gold-light/90 to-gold/30"
              />
            </div>
          ) : groomPhoto || bridePhoto ? (
            <img
              src={(groomPhoto || bridePhoto) as string}
              alt={groomPhoto ? groomName : brideName}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-ivory to-cream">
              <span className="font-script text-4xl text-gold-deep">
                {gInitial} &amp; {bInitial}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
