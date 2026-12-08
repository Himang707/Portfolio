"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, RotateCcw } from "lucide-react";
import { NOTEBOOK_SPREADS } from "./NotebookSpreads";

/**
 * Tactile desk flat-lay props flanking the closed front & back covers
 * so wide desktop viewports look like a sunlit creative workspace.
 */
export function DeskFlatLayProps() {
  return (
    <div
      aria-hidden="true"
      className="hidden lg:block absolute inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Diagonal Warm Sunlight Beam Across Desk */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            "linear-gradient(125deg, rgba(255,253,245,0.65) 0%, rgba(255,248,225,0.22) 32%, transparent 56%)",
        }}
      />

      {/* Left Desk: Warm Ceramic Chai/Coffee Cup with Soft Shadow */}
      <svg
        viewBox="0 0 220 220"
        className="absolute top-12 left-8 xl:left-14 w-40 xl:w-48 h-40 xl:h-48 drop-shadow-[12px_16px_18px_rgba(30,20,10,0.18)]"
      >
        {/* Saucer */}
        <circle cx="105" cy="110" r="82" fill="#FAF7F0" stroke="#D6CEC0" strokeWidth="2" />
        <circle cx="105" cy="110" r="56" fill="#EFEAE0" />
        {/* Cup Handle */}
        <path
          d="M158 96 C188 94 192 126 160 124"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Cup Rim & Tea */}
        <circle cx="105" cy="110" r="52" fill="#FFFFFF" stroke="#E2DACB" strokeWidth="2" />
        <circle cx="105" cy="110" r="43" fill="#B4693E" />
        <circle cx="105" cy="110" r="39" fill="#9A532B" />
        <ellipse cx="92" cy="96" rx="14" ry="7" fill="#FDE68A" opacity="0.22" transform="rotate(-28 92 96)" />
      </svg>

      {/* Left Desk Bottom: Wooden Scale Ruler & Drafting Pen */}
      <div className="absolute bottom-14 left-10 xl:left-16 flex flex-col gap-5 -rotate-6">
        {/* Drafting Pen */}
        <svg viewBox="0 0 260 28" className="w-56 xl:w-64 h-7 drop-shadow-[4px_8px_10px_rgba(15,23,42,0.2)]">
          <polygon points="8,14 30,8 30,20" fill="#E2E8F0" />
          <polygon points="8,14 16,11.5 16,16.5" fill="#0F172A" />
          <rect x="30" y="7" width="175" height="14" rx="2" fill="#1E293B" />
          <rect x="195" y="6" width="12" height="16" fill="#F59E0B" />
          <rect x="207" y="7" width="42" height="14" rx="4" fill="#334155" />
          <path d="M150 7 L200 7 L200 4 L156 4" fill="#F59E0B" />
        </svg>

        {/* Wooden Scale Ruler */}
        <div className="w-60 xl:w-72 h-10 bg-[#E6C79C] border border-[#B0895A] rounded-[3px] shadow-[6px_10px_16px_rgba(30,20,10,0.16)] flex items-end justify-between px-3 pb-1">
          {Array.from({ length: 19 }).map((_, idx) => (
            <div
              key={idx}
              className={`w-px bg-[#5C4024]/60 ${idx % 3 === 0 ? "h-4" : "h-2"}`}
            />
          ))}
        </div>
      </div>

      {/* Left Desk Mid Sticky Note */}
      <div className="hidden xl:block absolute top-[46%] left-12 w-44 bg-[#FEF08A] p-4 rounded-[2px] shadow-[6px_10px_18px_rgba(30,20,10,0.14)] rotate-[-3deg] border border-[#EAB308]/40">
        <div className="w-12 h-3 bg-[#FB7185]/70 mx-auto -mt-5 mb-2 rotate-2" />
        <p className="font-space font-bold text-xs text-[#422006]">
          Notebook Index
        </p>
        <p className="font-inter text-[11px] text-[#713F12] mt-1 leading-snug">
          6 illustrated spreads: Udyra Go Auth, SIH-2026 Custody, Relay AI &amp; Contact.
        </p>
      </div>

      {/* Right Desk Top: Pressed Botanical Leaf & Washi Tape Rolls */}
      <div className="absolute top-12 right-10 xl:right-16 flex flex-col items-end gap-5">
        <div className="flex items-center gap-4 rotate-6">
          {/* Coral Washi Roll */}
          <div className="w-14 h-14 rounded-full bg-[#FF8FA3] border-4 border-[#FB7185] shadow-[4px_8px_14px_rgba(15,23,42,0.16)] flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-[#E5D8C5] border border-black/15" />
          </div>
          {/* Mint Washi Roll */}
          <div className="w-12 h-12 rounded-full bg-[#63E6BE] border-4 border-[#10B981] shadow-[4px_8px_14px_rgba(15,23,42,0.16)] flex items-center justify-center">
            <div className="w-5 h-5 rounded-full bg-[#E5D8C5] border border-black/15" />
          </div>
        </div>

        {/* Pressed Leaf Accent */}
        <svg viewBox="0 0 140 160" className="w-28 xl:w-32 h-32 xl:h-36 rotate-12 drop-shadow-[4px_8px_12px_rgba(15,23,42,0.12)]">
          <path d="M70 150 C68 100 68 50 70 16" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M70 20 C35 42 22 86 70 124 C118 86 105 42 70 20 Z" fill="#10B981" opacity="0.82" />
          <path d="M70 46 L48 64 M70 68 L44 86 M70 54 L94 72 M70 78 L96 96" stroke="#065F46" strokeWidth="1.4" opacity="0.6" />
        </svg>
      </div>

      {/* Right Desk Bottom: Pinned Polaroid-style Stamp Card */}
      <div className="hidden xl:block absolute bottom-14 right-14 w-48 bg-white p-3.5 rounded-[3px] shadow-[8px_12px_20px_rgba(15,23,42,0.16)] rotate-[4deg] border border-black/10">
        <div className="bg-[#E0F2FE] p-3 rounded-[2px] border border-[#0284C7]/20 text-center">
          <p className="font-space font-extrabold text-xs text-[#0C4A6E]">
            @himang707
          </p>
          <p className="font-inter text-[10px] text-[#0369A1] mt-0.5">
            Ahmedabad · Rai University &apos;29
          </p>
        </div>
        <p className="font-inter text-[10px] text-[#475569] mt-2 text-center">
          Click the notebook cover or press → to open
        </p>
      </div>
    </div>
  );
}

/**
 * Shared physical front-cover artwork & details face so ClosedFrontCover and the
 * 3D swinging cover leaf stay pixel-identical at every frame of the flip.
 */
export function FrontCoverFace({
  sheen,
  interactive = false,
}: {
  sheen?: { gx: number; gy: number };
  interactive?: boolean;
}) {
  return (
    <div className="relative w-full h-full bg-[#FCFBF7] rounded-l-[6px] rounded-r-[14px] border-2 border-[#1E293B] overflow-hidden flex flex-col justify-between select-none">
      {/* Left Cloth Spine Binding Band */}
      <div className="absolute inset-y-0 left-0 w-7 sm:w-9 bg-[#1E293B] z-30 flex flex-col justify-between py-6 items-center">
        <span className="w-4 h-px bg-white/25" />
        <span className="font-space text-[9px] font-bold tracking-[0.3em] uppercase text-white/60 [writing-mode:vertical-rl] rotate-180">
          HIMANG PANCHAL · 2026
        </span>
        <span className="w-4 h-px bg-white/25" />
      </div>

      {/* Right Vertical Elastic Closure Strap */}
      <div className="absolute inset-y-0 right-5 sm:right-6 w-3 bg-[#E11D48] shadow-inner z-30 opacity-90" />

      {/* Subtle Paper Dot Grid on Cover */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "radial-gradient(#94A3B8 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Interactive 3D Cover Gloss Light Sheen */}
      {sheen && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${sheen.gx}% ${sheen.gy}%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 38%, transparent 72%)`,
          }}
        />
      )}

      {/* Top Cover Title Plaque */}
      <div className="relative z-20 pl-10 sm:pl-14 pr-10 sm:pr-11 pt-4 sm:pt-7 space-y-1.5 sm:space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#FFD166] border border-black/20 flex items-center justify-center p-0.5 shadow-sm shrink-0">
            <Image
              src="/images/hp-logo-dark.png"
              alt="HP Logo"
              width={24}
              height={24}
              className="w-full h-full object-contain"
            />
          </span>
          <div className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded bg-[#FFD166] border border-black/20 font-space text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1E1B18]">
            <span>Field Notebook</span>
            <span>·</span>
            <span>@himang707</span>
          </div>
        </div>

        <div>
          <h1 className="font-space font-extrabold text-2xl sm:text-3xl xl:text-4xl tracking-tight text-[#0F172A] leading-tight">
            Himang Panchal
          </h1>
          <p className="font-inter text-[11px] sm:text-xs text-[#334155] font-semibold mt-0.5">
            Frontend Developer &amp; AI/ML Enthusiast
          </p>
          <p className="font-inter text-[10px] sm:text-[11px] text-[#475569] truncate">
            Rai University &apos;29 · Ahmedabad · himangpanchal707@gmail.com
          </p>
        </div>

        {/* Colorful Quick Cover Tags */}
        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          <span className="px-1.5 sm:px-2 py-0.5 rounded bg-[#E0F2FE] border border-[#0284C7]/30 font-space text-[9px] sm:text-[10px] font-bold text-[#0369A1]">
            React &amp; Next.js
          </span>
          <span className="px-1.5 sm:px-2 py-0.5 rounded bg-[#FFE4E6] border border-[#FB7185]/40 font-space text-[9px] sm:text-[10px] font-bold text-[#9F1239]">
            Go Auth (Udyra)
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#DCFCE7] border border-[#16A34A]/30 font-space text-[10px] font-bold text-[#166534]">
            SIH-2026 &amp; CV
          </span>
        </div>
      </div>

      {/* Brass corner guard + Woven bookmark ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#D97706]/55 rounded-tr-[6px] z-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 w-3.5 h-8 bg-[#E11D48] shadow-sm z-30 rounded-t-[2px] [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]"
      />

      {/* Taped Portfolio Craft-Mat Art Plate + Open Trigger Pill */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-end gap-2 sm:gap-2.5 pl-10 sm:pl-14 pr-10 sm:pr-11 pb-3 sm:pb-5 pt-2">
        <div className="relative w-full max-w-[330px] mx-auto aspect-[736/520] shrink min-h-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 left-4 w-9 sm:w-11 h-3 bg-[#FDE68A]/85 border border-black/15 -rotate-6 z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 right-4 w-9 sm:w-11 h-3 bg-[#BAE6FD]/85 border border-black/15 rotate-6 z-20"
          />
          <div className="w-full h-full rounded-lg overflow-hidden border-2 border-[#1E293B] shadow-[4px_5px_0px_rgba(15,23,42,0.2)] bg-[#1B4332]">
            <Image
              src="/images/notebook-cover-art.jpg"
              alt="Himang Panchal Creative Portfolio Illustration"
              width={736}
              height={520}
              priority
              className={`w-full h-full object-cover ${
                interactive ? "transition-transform duration-500 group-hover:scale-[1.03]" : ""
              }`}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 relative z-30 shrink-0">
          <p className="font-mono text-[9px] sm:text-[10px] italic text-[#475569]/90 tracking-wide text-center">
            Handwritten field notes · chai &amp; late nights
          </p>
          <span
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#1E293B] text-white font-space text-[11px] sm:text-xs font-bold tracking-wider uppercase shadow-[3px_3px_0px_#FFD166] transition-colors ${
              interactive ? "group-hover:bg-[#0284C7]" : ""
            }`}
          >
            <span>Open Notebook</span>
            <ArrowRight
              className={`w-3.5 h-3.5 transition-transform ${
                interactive ? "group-hover:translate-x-1" : ""
              }`}
            />
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Closed Front Cover (Opening State 0) with 3D mouse-tilt depth & light sheen
 */
export function ClosedFrontCover({
  onOpen,
  onJumpTo,
  isOpening,
}: {
  onOpen: () => void;
  onJumpTo: (spreadIdx: number) => void;
  isOpening: boolean;
}) {
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 6,
      ry: (x - 0.5) * 7,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });

  return (
    <div className="relative z-20 flex items-center justify-center w-full h-full">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={
          !isOpening
            ? {
                transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: "transform 0.18s ease-out",
              }
            : undefined
        }
        className="relative flex items-stretch w-[88vw] max-w-[390px] sm:w-[86vw] sm:max-w-[460px] lg:w-full lg:max-w-none h-[min(76dvh,640px)] min-h-[360px] sm:min-h-[460px] lg:h-full"
      >
        {/* Protruding Colorful Tabs Peeking Out Right Edge of Closed Notebook */}
        <div className="hidden sm:flex flex-col justify-center gap-2 lg:gap-2.5 absolute top-6 bottom-6 left-[calc(100%-6px)] z-10">
          {NOTEBOOK_SPREADS.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onJumpTo(idx)}
              style={{ backgroundColor: tab.tabColor, color: tab.tabText }}
              className="pl-3 pr-2.5 lg:pl-3.5 lg:pr-3 py-1.5 lg:py-2 rounded-r-md border-y border-r border-black/20 font-space text-[10px] lg:text-xs font-extrabold shadow-[2px_2px_0px_rgba(15,23,42,0.18)] hover:translate-x-1.5 transition-transform cursor-pointer whitespace-nowrap"
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Physical Closed Hardcover Book */}
        <div
          onClick={onOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen();
            }
          }}
          className={`relative z-20 w-full h-full rounded-l-[6px] rounded-r-[14px] shadow-[0_24px_58px_rgba(15,23,42,0.28),8px_8px_0px_#E6DEC8,12px_12px_0px_#1E293B] hover:shadow-[0_28px_66px_rgba(15,23,42,0.34),8px_8px_0px_#E6DEC8,12px_12px_0px_#1E293B] cursor-pointer group select-none transition-shadow duration-300 ${
            isOpening ? "animate-cover-swing-open" : ""
          }`}
        >
          <FrontCoverFace sheen={{ gx: tilt.gx, gy: tilt.gy }} interactive />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Back Cover face used both at rest and during smooth 3D closing turns.
 */
export function BackCoverFace({
  interactive = false,
  onReopen,
  onRestart,
}: {
  interactive?: boolean;
  onReopen?: () => void;
  onRestart?: () => void;
}) {
  return (
    <div className="relative w-full h-full bg-[#1E293B] text-[#F8FAFC] rounded-r-[6px] rounded-l-[14px] shadow-[0_28px_65px_rgba(15,23,42,0.34),-8px_8px_0px_#E6DEC8,-12px_12px_0px_#0F172A] border-2 border-[#0F172A] overflow-hidden flex flex-col justify-between p-5 sm:p-8 lg:p-9 select-none">
      {/* Right Cloth Spine Binding */}
      <div className="absolute inset-y-0 right-0 w-7 sm:w-9 bg-[#0F172A] flex items-center justify-center">
        <span className="font-space text-[9px] font-bold tracking-[0.3em] uppercase text-white/45 [writing-mode:vertical-rl]">
          BACK COVER · EDITION 2026
        </span>
      </div>

      {/* Left Vertical Coral Elastic Strap */}
      <div className="absolute inset-y-0 left-5 sm:left-6 w-3 bg-[#E11D48] opacity-90" />

      <div className="pl-8 pr-8 flex items-center justify-between text-[10px] font-space uppercase tracking-[0.22em] text-[#94A3B8]">
        <span>Colophon</span>
        <span>@himang707</span>
      </div>

      <div className="pl-8 pr-8 my-auto space-y-5 text-center">
        <div className="w-12 h-12 rounded-full bg-[#FFD166] text-[#0F172A] flex items-center justify-center p-1.5 mx-auto shadow-[3px_3px_0px_#E11D48]">
          <Image
            src="/images/hp-logo-dark.png"
            alt="Himang Panchal logo"
            width={36}
            height={36}
            className="w-full h-full object-contain"
          />
        </div>

        <div>
          <h2 className="font-space font-extrabold text-2xl sm:text-3xl text-white">
            Thanks for reading.
          </h2>
          <p className="font-inter text-xs sm:text-sm text-[#CBD5E1] mt-2 leading-relaxed max-w-xs mx-auto">
            Frontend Developer &amp; AI/ML Enthusiast · Ahmedabad, Gujarat, India · Rai University &apos;29
          </p>
        </div>

        {interactive && onReopen && onRestart && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onReopen}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 font-space text-xs font-bold text-white transition-colors cursor-pointer"
            >
              ← Reopen Last Spread
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFD166] hover:bg-[#FDE047] text-[#0F172A] font-space text-xs font-extrabold shadow-[3px_3px_0px_#E11D48] transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Back to Front Cover</span>
            </button>
          </div>
        )}
      </div>

      <div className="pl-8 pr-8 text-center font-inter text-[11px] text-[#94A3B8]">
        © {new Date().getFullYear()} Himang Panchal · himangpanchal707@gmail.com
      </div>
    </div>
  );
}

/**
 * Closed Back Cover (Closing State)
 */
export function ClosedBackCover({
  onReopen,
  onRestart,
}: {
  onReopen: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="relative z-20 flex items-center justify-center w-full h-full">
      <div className="relative w-[88vw] max-w-[390px] sm:w-[86vw] sm:max-w-[460px] lg:w-full lg:max-w-none h-[min(76dvh,640px)] min-h-[360px] sm:min-h-[460px] lg:h-full">
        <BackCoverFace interactive onReopen={onReopen} onRestart={onRestart} />
      </div>
    </div>
  );
}
