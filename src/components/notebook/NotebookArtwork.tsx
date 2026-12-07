"use client";

import React, { useId } from "react";

function useArtworkIds(prefix: string) {
  const raw = useId().replace(/:/g, "");
  return {
    grain: `${prefix}-grain-${raw}`,
    gradA: `${prefix}-gradA-${raw}`,
    gradB: `${prefix}-gradB-${raw}`,
    gradC: `${prefix}-gradC-${raw}`,
    glow: `${prefix}-glow-${raw}`,
  };
}

/**
 * Detailed layered botanical art: multi-petal watercolor blooms, textured foliage,
 * pollen sparkles, and soft horizon wash for Cover & Intro Spread.
 */
export function IntroBotanicalArt({ className = "" }: { className?: string }) {
  const ids = useArtworkIds("intro");

  return (
    <svg
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={ids.grain} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" result="noise" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.16 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
          <feBlend mode="multiply" in2="SourceGraphic" />
        </filter>
        <radialGradient id={ids.gradA} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </radialGradient>
        <radialGradient id={ids.gradB} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="58%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id={ids.gradC} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      <g filter={`url(#${ids.grain})`}>
        {/* Layered sunlit hills at base */}
        <path d="M0 280 C160 235 370 295 600 245 L600 340 L0 340 Z" fill="#FDE68A" opacity="0.55" />
        <path d="M0 305 C210 278 410 315 600 280 L600 340 L0 340 Z" fill="#A7F3D0" opacity="0.55" />

        {/* Watercolor aura halos behind blooms */}
        <circle cx="145" cy="122" r="76" fill="#BAE6FD" opacity="0.38" />
        <circle cx="300" cy="176" r="62" fill="#FECDD3" opacity="0.4" />
        <circle cx="456" cy="102" r="82" fill="#FEF08A" opacity="0.42" />

        {/* Graceful organic stems & secondary tendrils */}
        <path d="M145 340 C142 262 140 194 145 122" stroke="#0F766E" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M142 292 C110 275 88 250 78 228" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M300 340 C302 275 298 222 300 176" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M456 340 C460 255 456 175 456 102" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M458 282 C492 260 518 232 528 205" stroke="#14B8A6" strokeWidth="1.8" strokeLinecap="round" />

        {/* Detailed ribbed leaves */}
        <g>
          <path d="M143 242 C108 228 84 210 74 188 C102 192 126 212 143 236 Z" fill="#10B981" />
          <path d="M143 240 C118 222 98 206 82 194" stroke="#065F46" strokeWidth="1.1" opacity="0.55" />

          <path d="M144 268 C176 254 202 238 212 218 C184 222 160 238 144 262 Z" fill="#059669" />
          <path d="M300 264 C270 248 248 230 242 210 C266 215 286 232 300 256 Z" fill="#34D399" />
          <path d="M301 286 C326 274 348 260 356 242 C332 246 314 262 301 280 Z" fill="#0D9488" />

          <path d="M456 226 C422 210 398 192 390 170 C416 176 438 194 456 218 Z" fill="#14B8A6" />
          <path d="M457 254 C490 238 514 222 524 202 C496 206 474 224 457 248 Z" fill="#0F766E" />
        </g>

        {/* Left Multi-Petal Azure Dahlia Bloom */}
        <g transform="translate(145, 122)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-28"
              rx="17"
              ry="28"
              fill={`url(#${ids.gradA})`}
              opacity="0.88"
              transform={`rotate(${deg})`}
            />
          ))}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-19"
              rx="12"
              ry="20"
              fill="#38BDF8"
              opacity="0.72"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="14" fill="#0C4A6E" />
          <circle cx="-3" cy="-3" r="6" fill="#FDE047" opacity="0.85" />
        </g>

        {/* Center Coral Rose-Peony Bloom */}
        <g transform="translate(300, 176)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-21"
              rx="16"
              ry="22"
              fill={`url(#${ids.gradB})`}
              opacity="0.9"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="18" fill="#FB7185" />
          <path d="M-9,-4 C-2,-13 10,-9 11,2 C11,11 -2,15 -9,7" stroke="#881337" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="5" fill="#FEF08A" />
        </g>

        {/* Right Golden Sunflower-Lotus Bloom */}
        <g transform="translate(456, 102)">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-31"
              rx="14"
              ry="29"
              fill={`url(#${ids.gradC})`}
              opacity="0.92"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="21" fill="#78350F" />
          <circle cx="0" cy="0" r="15" fill="#9A3412" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <circle
              key={`seed-${deg}`}
              cx={Math.cos((deg * Math.PI) / 180) * 9}
              cy={Math.sin((deg * Math.PI) / 180) * 9}
              r="2"
              fill="#FDE047"
            />
          ))}
        </g>

        {/* Delicate floating golden pollen sparkles & tiny butterfly */}
        <g fill="#F59E0B" opacity="0.75">
          <circle cx="88" cy="84" r="2.5" />
          <circle cx="222" cy="96" r="2" />
          <circle cx="378" cy="78" r="2.8" />
          <circle cx="534" cy="142" r="2.2" />
          <circle cx="218" cy="196" r="1.8" fill="#E11D48" />
        </g>
        {/* Tiny teal-violet butterfly hovering near center */}
        <g transform="translate(232, 118) rotate(-18)">
          <ellipse cx="-6" cy="-4" rx="7" ry="10" fill="#8B5CF6" opacity="0.85" />
          <ellipse cx="6" cy="-4" rx="7" ry="10" fill="#38BDF8" opacity="0.85" />
          <ellipse cx="-4" cy="6" rx="4.5" ry="6" fill="#C084FC" opacity="0.8" />
          <ellipse cx="4" cy="6" rx="4.5" ry="6" fill="#7DD3FC" opacity="0.8" />
          <line x1="0" y1="-8" x2="0" y2="10" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Spread 2 Art: Dreamy Starlit River Valley with swimming koi, crescent moon,
 * layered hills, and delicate lakeside trees flowing across the center spine.
 */
export function ColorfulRiverSpreadArt({ className = "" }: { className?: string }) {
  const ids = useArtworkIds("river");

  return (
    <svg
      viewBox="0 0 1200 740"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={ids.grain} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" result="noise" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.14 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
          <feBlend mode="multiply" in2="SourceGraphic" />
        </filter>
        <linearGradient id={ids.gradA} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      <g filter={`url(#${ids.grain})`}>
        {/* Soft distant watercolor sky hills */}
        <path d="M0 430 C210 385 430 475 690 420 C910 375 1060 415 1200 390 L1200 740 L0 740 Z" fill="#BAE6FD" opacity="0.45" />

        {/* Luminous crescent moon peeking in upper right margin */}
        <g transform="translate(1085, 92)">
          <circle cx="0" cy="0" r="32" fill="#FDE047" opacity="0.35" />
          <path d="M6 -20 C-8 -18 -16 -6 -14 8 C-12 20 0 26 12 22 C-2 20 -6 4 6 -20 Z" fill="#F59E0B" opacity="0.82" />
        </g>

        {/* Winding vibrant turquoise-to-indigo river sweeping across spine */}
        <path
          d="M0 535 C195 445 315 265 475 188 C595 130 680 175 760 282 C855 410 975 452 1200 380 L1200 635 C985 685 835 612 715 470 C625 362 545 362 460 470 C340 615 200 680 0 700 Z"
          fill={`url(#${ids.gradA})`}
          opacity="0.36"
        />

        {/* Shimmering river current lines */}
        <path d="M375 278 C465 205 565 190 645 255" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <path d="M745 455 C855 540 995 545 1135 485" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

        {/* Graceful colorful koi fish swimming in river bend */}
        <g transform="translate(565, 265) rotate(22)">
          <path d="M-24 0 C-8 -12 16 -10 28 0 C16 10 -8 12 -24 0 Z" fill="#FB7185" />
          <path d="M-22 0 L-36 -10 L-32 0 L-36 10 Z" fill="#F43F5E" />
          <circle cx="15" cy="-2" r="2.2" fill="#FFFFFF" />
        </g>
        <g transform="translate(625, 315) rotate(32)">
          <path d="M-18 0 C-6 -9 12 -8 22 0 C12 8 -6 9 -18 0 Z" fill="#F59E0B" />
          <path d="M-16 0 L-28 -8 L-24 0 L-28 8 Z" fill="#EA580C" />
        </g>

        {/* Emerald rolling foreground */}
        <path
          d="M0 645 C235 615 385 495 535 435 C650 390 735 445 845 530 C955 615 1070 630 1200 590 L1200 740 L0 740 Z"
          fill="#0F766E"
          opacity="0.3"
        />

        {/* Multi-layered blossom & cypress trees along bank */}
        {[
          { x: 165, y: 605, r: 30, c: "#F43F5E", h: 95 },
          { x: 255, y: 570, r: 24, c: "#F59E0B", h: 92 },
          { x: 430, y: 525, r: 36, c: "#10B981", h: 118 },
          { x: 675, y: 602, r: 26, c: "#8B5CF6", h: 92 },
          { x: 980, y: 578, r: 32, c: "#0EA5E9", h: 112 },
          { x: 1065, y: 552, r: 24, c: "#EC4899", h: 105 },
        ].map((t, i) => (
          <g key={i} opacity="0.88">
            <path d={`M${t.x} ${t.y} L${t.x} ${t.y + t.h}`} stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx={t.x} cy={t.y} r={t.r} fill={t.c} />
            <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.25} r={t.r * 0.45} fill="#FFFFFF" opacity="0.28" />
            <circle cx={t.x + t.r * 0.25} cy={t.y + t.r * 0.2} r={t.r * 0.35} fill="#0F172A" opacity="0.12" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Spread 3 Art: Vibrant Hilltop Citadel, Glowing Windows, Bridges & Flowing Aurora Ribbons.
 */
export function ColorfulCitySpreadArt({ className = "" }: { className?: string }) {
  const ids = useArtworkIds("city");

  return (
    <svg
      viewBox="0 0 1200 740"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={ids.grain} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.58" numOctaves="3" result="noise" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
          <feBlend mode="multiply" in2="SourceGraphic" />
        </filter>
        <linearGradient id={ids.gradA} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>

      <g filter={`url(#${ids.grain})`}>
        {/* Flowing multi-hue aurora ribbon across sky */}
        <path
          d="M0 0 L1200 0 L1200 132 C1000 105 830 165 650 116 C440 62 270 148 110 112 C50 98 20 78 0 58 Z"
          fill={`url(#${ids.gradA})`}
          opacity="0.24"
        />

        {/* Sweeping coral/amber smoke ribbon curling across spine */}
        <path
          d="M320 435 C305 332 375 275 495 215 C610 158 700 125 795 82 C730 190 645 262 525 316 C432 358 378 408 355 462 Z"
          fill="#FB7185"
          opacity="0.34"
        />
        <path
          d="M205 465 C185 370 218 300 282 252 C245 318 242 385 255 458 Z"
          fill="#38BDF8"
          opacity="0.32"
        />

        {/* Teal & indigo rolling hilltop */}
        <path
          d="M0 740 C85 570 255 510 430 530 C635 552 845 630 1200 580 L1200 740 Z"
          fill="#0D9488"
          opacity="0.28"
        />

        {/* Stylized colorful architectural citadel with spires & archways */}
        <g opacity="0.9">
          <rect x="125" y="472" width="38" height="92" rx="2" fill="#3B82F6" />
          <polygon points="120,472 144,440 168,472" fill="#1D4ED8" />

          <rect x="172" y="492" width="34" height="75" rx="2" fill="#8B5CF6" />
          <path d="M181 567 L181 542 C181 535 197 535 197 542 L197 567 Z" fill="#1E1B4B" opacity="0.6" />

          <rect x="216" y="418" width="54" height="148" rx="2" fill="#0EA5E9" />
          <polygon points="210,418 243,378 276,418" fill="#0369A1" />
          <line x1="243" y1="378" x2="243" y2="354" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="243" cy="352" r="4" fill="#FDE047" />

          <rect x="280" y="470" width="44" height="98" rx="2" fill="#F59E0B" />
          <polygon points="276,470 302,445 328,470" fill="#D97706" />

          <rect x="334" y="495" width="32" height="72" rx="2" fill="#EC4899" />
        </g>

        {/* Warm glowing architectural windows */}
        <g fill="#FEF9C3" opacity="0.95">
          <rect x="137" y="490" width="6" height="11" rx="1" />
          <rect x="149" y="490" width="6" height="11" rx="1" />
          <rect x="230" y="442" width="9" height="14" rx="1" />
          <rect x="247" y="442" width="9" height="14" rx="1" />
          <rect x="230" y="468" width="9" height="14" rx="1" />
          <rect x="247" y="468" width="9" height="14" rx="1" />
          <rect x="295" y="488" width="7" height="12" rx="1" />
          <rect x="307" y="488" width="7" height="12" rx="1" />
        </g>

        {/* Subtle starlight sparkles in upper sky */}
        <g fill="#FDE047" opacity="0.85">
          <circle cx="480" cy="72" r="2.2" />
          <circle cx="595" cy="94" r="1.8" />
          <circle cx="725" cy="54" r="2.5" />
          <circle cx="965" cy="76" r="2" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Spread 4 Art: Detailed Migrating Birds with Layered Wings, Sunbeams & Coastal Pines.
 */
export function ColorfulBirdsSpreadArt({ className = "" }: { className?: string }) {
  const ids = useArtworkIds("birds");

  return (
    <svg
      viewBox="0 0 1200 740"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={ids.grain} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.58" numOctaves="3" result="noise" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.14 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
          <feBlend mode="multiply" in2="SourceGraphic" />
        </filter>
        <linearGradient id={ids.gradA} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <g filter={`url(#${ids.grain})`}>
        {/* Soft golden diagonal sunbeams */}
        <polygon points="760,0 920,0 640,740 430,740" fill={`url(#${ids.gradA})`} />

        {/* Layered emerald & azure hills */}
        <path
          d="M0 440 C220 460 390 545 585 595 C800 650 990 640 1200 605 L1200 740 L0 740 Z"
          fill="#34D399"
          opacity="0.3"
        />
        <path
          d="M0 560 C190 565 360 620 550 660 C770 705 975 695 1200 665 L1200 740 L0 740 Z"
          fill="#0284C7"
          opacity="0.26"
        />

        {/* Poetic coastal branches on left edge */}
        <g stroke="#0F766E" strokeWidth="2.8" strokeLinecap="round" opacity="0.7">
          <path d="M72 480 L72 340" />
          <path d="M72 405 L38 365 M72 385 L104 348" />
        </g>

        {/* Detailed colorful soaring birds across the spine */}
        {/* Bird 1 (Emerald) */}
        <g transform="translate(468, 212)">
          <path d="M0 12 C20 2 44 4 62 14 C42 25 20 25 0 12 Z" fill="#10B981" />
          <path d="M22 10 C10 -14 26 -30 40 -14 C36 -2 30 6 30 10 Z" fill="#059669" />
          <path d="M26 12 C22 -2 32 -12 42 -4" stroke="#A7F3D0" strokeWidth="1.5" />
          <path d="M-14 5 L4 12 L-12 20 Z" fill="#047857" />
          <circle cx="48" cy="11" r="1.6" fill="#0F172A" />
        </g>

        {/* Bird 2 (Crimson) */}
        <g transform="translate(555, 310)">
          <path d="M0 12 C22 2 50 4 72 14 C50 26 20 26 0 12 Z" fill="#F43F5E" />
          <path d="M24 10 C14 -18 30 -36 46 -16 C40 -2 35 6 34 10 Z" fill="#E11D48" />
          <path d="M30 12 C26 -2 36 -14 48 -4" stroke="#FECDD3" strokeWidth="1.6" />
          <path d="M-16 4 L4 12 L-14 22 Z" fill="#BE123C" />
          <circle cx="56" cy="11" r="1.8" fill="#0F172A" />
        </g>

        {/* Bird 3 (Amber) */}
        <g transform="translate(615, 162)">
          <path d="M0 10 C18 3 40 4 54 11 C38 19 18 19 0 10 Z" fill="#F59E0B" />
          <path d="M16 8 C8 -12 20 -26 32 -10 C28 -2 23 5 22 8 Z" fill="#D97706" />
          <path d="M-10 4 L3 10 L-8 16 Z" fill="#B45309" />
        </g>

        {/* Bird 4 (Violet) */}
        <g transform="translate(390, 275) scale(0.8)">
          <path d="M0 10 C18 3 40 4 54 11 C38 19 18 19 0 10 Z" fill="#8B5CF6" />
          <path d="M16 8 C8 -12 20 -26 32 -10 C28 -2 23 5 22 8 Z" fill="#7C3AED" />
          <path d="M-10 4 L3 10 L-8 16 Z" fill="#6D28D9" />
        </g>

        {/* Layered sky clouds with soft coral sunset rim */}
        <g opacity="0.5">
          <path d="M775 118 C765 92 792 68 820 78 C836 52 882 54 894 82 C920 80 936 104 922 126 C904 138 794 138 775 118 Z" fill="#7DD3FC" />
          <path d="M955 138 C942 108 974 82 1008 94 C1028 64 1082 66 1098 100 C1130 96 1154 126 1138 152 C1118 168 980 168 955 138 Z" fill="#BAE6FD" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Spread 5 & 6 Art: Lush Botanical Meadow with Multi-Petal Blooms, Ferns & Butterflies.
 */
export function ColorfulGardenSpreadArt({ className = "" }: { className?: string }) {
  const ids = useArtworkIds("garden");

  const blooms = [
    { x: 92, y: 540, r: 34, c: "#F43F5E", core: "#FDE047" },
    { x: 225, y: 488, r: 42, c: "#3B82F6", core: "#BAE6FD" },
    { x: 370, y: 530, r: 36, c: "#F59E0B", core: "#78350F" },
    { x: 525, y: 570, r: 28, c: "#10B981", core: "#ECFDF5" },
    { x: 695, y: 522, r: 38, c: "#8B5CF6", core: "#FDE047" },
    { x: 850, y: 546, r: 40, c: "#EC4899", core: "#FEF08A" },
    { x: 1020, y: 495, r: 44, c: "#06B6D4", core: "#0C4A6E" },
  ];

  return (
    <svg
      viewBox="0 0 1200 740"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={ids.grain} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.58" numOctaves="3" result="noise" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.14 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
          <feBlend mode="multiply" in2="SourceGraphic" />
        </filter>
      </defs>

      <g filter={`url(#${ids.grain})`}>
        {/* Soft meadow horizon */}
        <path
          d="M0 640 C280 605 510 638 760 612 C950 592 1090 618 1200 588 L1200 740 L0 740 Z"
          fill="#10B981"
          opacity="0.24"
        />

        {/* Delicate grass blades & curving ferns */}
        {[50, 145, 305, 445, 610, 775, 935, 1110].map((gx, i) => (
          <path
            key={i}
            d={`M${gx} 740 Q${gx + (i % 2 === 0 ? -18 : 18)} 660 ${gx + (i % 2 === 0 ? -8 : 10)} 615`}
            stroke="#059669"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.45"
          />
        ))}

        {/* Stems & leaves */}
        {blooms.map((b, idx) => (
          <g key={idx}>
            <line x1={b.x} y1={b.y} x2={b.x} y2="740" stroke="#0F766E" strokeWidth="2.6" />
            <path
              d={`M ${b.x} ${b.y + 95} C ${b.x - 24} ${b.y + 82}, ${b.x - 36} ${b.y + 68}, ${b.x - 40} ${b.y + 52} C ${b.x - 20} ${b.y + 56}, ${b.x - 8} ${b.y + 72}, ${b.x} ${b.y + 90} Z`}
              fill="#10B981"
              opacity="0.82"
            />
          </g>
        ))}

        {/* Multi-petal blooms */}
        {blooms.map((b, idx) => (
          <g key={`bloom-${idx}`} transform={`translate(${b.x}, ${b.y})`} opacity="0.9">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy={-b.r * 0.45}
                rx={b.r * 0.42}
                ry={b.r * 0.56}
                fill={b.c}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r={b.r * 0.34} fill={b.core} />
          </g>
        ))}

        {/* Fluttering butterflies & firefly sparks */}
        <g transform="translate(565, 455) rotate(14)">
          <ellipse cx="-7" cy="-4" rx="8" ry="11" fill="#F59E0B" opacity="0.9" />
          <ellipse cx="7" cy="-4" rx="8" ry="11" fill="#FB7185" opacity="0.9" />
          <line x1="0" y1="-9" x2="0" y2="9" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g fill="#FDE047" opacity="0.85">
          <circle cx="165" cy="435" r="2.8" />
          <circle cx="485" cy="495" r="2.4" />
          <circle cx="940" cy="450" r="3" />
        </g>
      </g>
    </svg>
  );
}
