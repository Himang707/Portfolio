"use client";

import React from "react";
import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { NOTEBOOK_SPREADS } from "./NotebookSpreads";
import AnimatedHpLogo from "../AnimatedHpLogo";

/**
 * Swiss-editorial technical & coding drafting backdrop matching notebook-cover-technical.jpg
 * (#F4F1EA archival paper, #9E0B26 crimson accent, #0F172A graphite ink).
 * Pure static GPU-friendly markup (zero blur/filter/animations) for locked 60/120fps flips.
 */
export function DeskFlatLayProps({ open = false }: { open?: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{ contain: "layout style paint" }}
      className={`absolute inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-300 ${
        open ? "opacity-45" : "opacity-100"
      }`}
    >
      {/* Subtle Corner Registration Crop Marks */}
      <span className="hidden sm:block absolute top-3.5 left-3.5 w-5 h-5 border-t border-l border-[#0F172A]/35" />
      <span className="hidden sm:block absolute top-3.5 right-3.5 w-5 h-5 border-t border-r border-[#0F172A]/35" />
      <span className="hidden sm:block absolute bottom-3.5 left-3.5 w-5 h-5 border-b border-l border-[#0F172A]/35" />
      <span className="hidden sm:block absolute bottom-3.5 right-3.5 w-5 h-5 border-b border-r border-[#0F172A]/35" />

      {/* Top-Right Echo of the Cover's Deep Crimson Geometric Block + Subtle PCB Hairlines */}
      <div className="hidden lg:block absolute top-0 right-[8%] w-52 xl:w-64 h-44 xl:h-52 bg-[#9E0B26]/[0.075] border-x border-b border-[#9E0B26]/20">
        <div className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] uppercase text-[#9E0B26]/65 font-semibold">
          SYS.KERNEL // V2.6
        </div>
        <div className="absolute bottom-3 right-3 font-mono text-[8.5px] tracking-[0.16em] text-[#9E0B26]/55">
          0x9E 0x0B 0x26
        </div>
      </div>

      {/* Single Lightweight Orbital CAD & PCB Drafting SVG Spanning Viewport */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="hidden lg:block absolute inset-0 w-full h-full"
      >
        <g fill="none" stroke="#0F172A" strokeOpacity="0.11" strokeWidth="1">
          {/* Concentric Orbital Arcs Framing the Notebook Center */}
          <circle cx="720" cy="450" r="390" />
          <circle cx="720" cy="450" r="520" strokeDasharray="5 7" />
          <circle cx="720" cy="450" r="660" strokeOpacity="0.07" />
          {/* Secondary Left Orbit Echoing Cover Node */}
          <circle cx="240" cy="495" r="140" stroke="#9E0B26" strokeOpacity="0.14" strokeDasharray="4 6" />
          <circle cx="240" cy="495" r="68" stroke="#0F172A" strokeOpacity="0.1" />
          {/* Crosshair Guide Axes */}
          <line x1="0" y1="450" x2="1440" y2="450" strokeOpacity="0.06" />
          <line x1="720" y1="0" x2="720" y2="900" strokeOpacity="0.06" />
        </g>

        {/* Delicate PCB Branching Traces Leading From Outer Margins Toward Center */}
        <g fill="none" strokeWidth="1.2">
          <polyline
            points="0,190 128,190 168,230 278,230"
            stroke="#0F172A"
            strokeOpacity="0.16"
          />
          <circle cx="278" cy="230" r="3.5" fill="#9E0B26" fillOpacity="0.45" />
          <polyline
            points="0,210 112,210 148,246 238,246"
            stroke="#9E0B26"
            strokeOpacity="0.2"
          />
          <circle cx="238" cy="246" r="2.5" fill="#0F172A" fillOpacity="0.3" />

          <polyline
            points="1440,680 1296,680 1252,636 1154,636"
            stroke="#0F172A"
            strokeOpacity="0.15"
          />
          <circle cx="1154" cy="636" r="3.5" fill="#9E0B26" fillOpacity="0.42" />
          <polyline
            points="1440,260 1312,260 1272,300 1210,300"
            stroke="#9E0B26"
            strokeOpacity="0.18"
          />
          <circle cx="1210" cy="300" r="3" fill="#0F172A" fillOpacity="0.28" />
        </g>

        {/* Ringed Satellite Nodes */}
        <g>
          <circle cx="240" cy="495" r="9" fill="#F4F1EA" stroke="#9E0B26" strokeOpacity="0.48" strokeWidth="1.5" />
          <circle cx="240" cy="495" r="3.5" fill="#9E0B26" fillOpacity="0.6" />
          <circle cx="1200" cy="450" r="8" fill="#F4F1EA" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="1200" cy="450" r="3" fill="#0F172A" fillOpacity="0.4" />
          <circle cx="330" cy="705" r="6" fill="#F4F1EA" stroke="#0F172A" strokeOpacity="0.28" strokeWidth="1.2" />
          <circle cx="330" cy="705" r="2.2" fill="#0F172A" fillOpacity="0.35" />
        </g>
      </svg>

      {/* Subtle Left Coding Panel (Clean Swiss Monospace — Flanking Margin Only) */}
      <div className="hidden lg:block absolute top-11 left-7 xl:left-12 w-60 xl:w-72 border-l-2 border-[#9E0B26]/35 pl-3.5 py-1 font-mono text-[9.5px] xl:text-[10.5px] leading-relaxed text-[#0F172A]/60">
        <div className="text-[8.5px] font-bold tracking-[0.22em] uppercase text-[#9E0B26]/70 mb-1.5">
          01 // systems.config.ts
        </div>
        <pre className="whitespace-pre overflow-hidden font-mono">{`export const stack = {
  runtime: "next@14 + react",
  render:  "gpu-leaf // 60fps",
  core:    ["TS", "Go", "Py"],
  mode:    "deterministic",
};`}</pre>
      </div>

      {/* Subtle Left Bottom Terminal / Git Log Vibe */}
      <div className="hidden lg:block absolute bottom-16 left-7 xl:left-12 w-64 xl:w-72 font-mono text-[9px] xl:text-[9.5px] leading-[1.65] text-[#0F172A]/55">
        <div className="border-b border-[#0F172A]/15 pb-1 mb-1.5 flex items-center justify-between text-[8.5px] tracking-[0.18em] uppercase font-bold">
          <span>$ git status --short</span>
          <span className="text-[#9E0B26]/70">main</span>
        </div>
        <div>
          <span className="text-[#9E0B26]/70 font-bold">M</span>{" "}
          <span>NotebookPortfolio.tsx</span>
        </div>
        <div>
          <span className="text-[#9E0B26]/70 font-bold">A</span>{" "}
          <span>notebook-cover-technical.jpg</span>
        </div>
        <div className="mt-2 pt-1.5 border-t border-[#0F172A]/15 flex items-end justify-between gap-1 h-4">
          {Array.from({ length: 17 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-px bg-[#0F172A]/30 ${
                idx % 4 === 0 ? "h-3.5" : idx % 2 === 0 ? "h-2" : "h-1.5"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Subtle Right Upper Telemetry / Build Output Readout */}
      <div className="hidden lg:block absolute top-[24%] right-7 xl:right-12 w-56 xl:w-64 text-right font-mono text-[9px] xl:text-[10px] leading-relaxed text-[#0F172A]/58">
        <div className="text-[8.5px] font-bold tracking-[0.2em] uppercase text-[#0F172A]/65 mb-1">
          NODE_01 // BUILD_LOG
        </div>
        <div className="text-[#9E0B26]/75 font-semibold">
          &gt; tsc --noEmit · 0 errors
        </div>
        <div>&gt; next build · static ok</div>
        <div>&gt; frame &lt; 16.6ms · GPU</div>
        <div className="mt-1.5 inline-block px-1.5 py-0.5 border border-[#0F172A]/20 text-[8px] tracking-[0.18em] uppercase">
          BUS: 64-BIT // READY
        </div>
      </div>

      {/* Subtle Right Lower Shader / Graph Snippet */}
      <div className="hidden lg:block absolute bottom-16 right-7 xl:right-12 w-60 xl:w-72 border-r-2 border-[#0F172A]/25 pr-3.5 py-1 text-right font-mono text-[9px] xl:text-[10px] leading-relaxed text-[#0F172A]/52">
        <div className="text-[8.5px] font-bold tracking-[0.2em] uppercase text-[#9E0B26]/65 mb-1">
          shader // pipeline.glsl
        </div>
        <pre className="whitespace-pre overflow-hidden font-mono">{`vec3 trace(vec3 p, vec3 d) {
  float k = dot(p, d);
  return normalize(d * k);
}`}</pre>
        <div className="mt-2 flex items-center justify-end gap-2 text-[8px] tracking-[0.18em] uppercase font-bold text-[#0F172A]/65">
          <span>TS · GO · PY · WEBGL</span>
          <span className="px-1.5 py-0.5 bg-[#0F172A]/85 text-[#F4F1EA]">
            VOL.04
          </span>
        </div>
      </div>

      {/* Faint Mobile/Tablet Watermark Coding Header (Zero Clutter!) */}
      <div className="lg:hidden absolute top-2 inset-x-4 flex items-center justify-between font-mono text-[8px] tracking-[0.18em] uppercase text-[#0F172A]/35">
        <span>SYS.KERNEL // V2.6</span>
        <span className="text-[#9E0B26]/45">0x4F · READY</span>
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
}: {
  sheen?: { gx: number; gy: number };
}) {
  return (
    <div className="relative w-full h-full bg-[#F4F1EA] rounded-l-[6px] rounded-r-[14px] border-2 border-[#0F172A] overflow-hidden select-none">
      {/* Full-Bleed Bespoke Technical Editorial Poster — Locked Completely Still (Zero Hover Move/Zoom) */}
      <Image
        src="/images/notebook-cover-technical.jpg"
        alt="Technical systems notebook front cover"
        fill
        sizes="(max-width: 640px) 90vw, 500px"
        priority
        className="object-cover object-center"
      />

      {/* Subtle Left Spine Crease Shadow for Real Hardcover Feel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-5 z-20"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.14) 42%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Subtle Gloss Light Sheen */}
      {sheen && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            background: `radial-gradient(circle at ${sheen.gx}% ${sheen.gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 38%, transparent 72%)`,
          }}
        />
      )}

      <span className="sr-only">Open Notebook</span>
    </div>
  );
}

/**
 * Closed Front Cover (Opening State 0) — pure clean hardcover book locked still in one spot.
 * Index divider tabs appear ONLY after opening the notebook.
 */
export function ClosedFrontCover({
  onOpen,
  isOpening = false,
}: {
  onOpen: () => void;
  onJumpTo?: (spreadIdx: number) => void;
  isOpening?: boolean;
}) {
  return (
    <div className="relative z-20 flex items-center justify-center w-full h-full">
      <div className="relative flex items-stretch w-[88vw] max-w-[390px] sm:w-[86vw] sm:max-w-[460px] lg:w-full lg:max-w-none h-[min(76dvh,640px)] min-h-[360px] sm:min-h-[460px] lg:h-full">
        {/* Physical Closed Hardcover Book — Fixed Position & Shadow on Hover */}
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
          className={`relative z-20 w-full h-full rounded-l-[6px] rounded-r-[14px] shadow-[0_22px_50px_rgba(24,20,14,0.24),8px_8px_0px_#E6DEC8,12px_12px_0px_#1E293B] cursor-pointer select-none ${
            isOpening ? "animate-mobile-cover-open" : ""
          }`}
        >
          <FrontCoverFace />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Back Cover face — matches the front cover's archival off-white paper (#F4F1EA),
 * deep crimson accent (#9E0B26), and hairline orbital CAD geometry, while staying calm,
 * clean, and distinctly a real book's back cover (zero barcode or gimmicky extras).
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
    <div
      className="relative w-full h-full bg-[#F4F1EA] text-[#141414] rounded-r-[6px] rounded-l-[14px] shadow-[0_24px_56px_rgba(15,23,42,0.26),-8px_8px_0px_#E6DEC8,-12px_12px_0px_#0F172A] border-2 border-[#0F172A] overflow-hidden flex flex-col justify-between p-5 sm:p-7 lg:p-8 select-none"
      style={{
        backgroundImage:
          "radial-gradient(rgba(15,23,42,0.085) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Subtle Bottom-Left Crimson Block (Mirrors Front Cover's Top Crimson Rectangle) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-32 sm:w-40 h-28 sm:h-36 bg-[#9E0B26]"
      >
        <div className="absolute top-3 left-3 font-mono text-[8.5px] font-semibold tracking-[0.2em] uppercase text-[#F4F1EA]/80">
          ED. 2026
        </div>
      </div>

      {/* Minimal Concentric Orbital Hairline Echoing Front Cover */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 640"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <g fill="none" stroke="#0F172A" strokeOpacity="0.11" strokeWidth="1">
          <circle cx="110" cy="520" r="150" />
          <circle cx="110" cy="520" r="245" strokeDasharray="4 6" />
          <circle cx="110" cy="520" r="350" strokeOpacity="0.07" />
        </g>
        <circle cx="238" cy="404" r="4" fill="#9E0B26" fillOpacity="0.85" />
      </svg>

      {/* Right Cloth Spine Binding (Mirror of Front Cover Left Spine Crease) */}
      <div className="absolute inset-y-0 right-0 w-7 sm:w-9 bg-[#0F172A] flex items-center justify-center z-10">
        <span className="font-mono text-[8.5px] font-semibold tracking-[0.28em] uppercase text-white/55 [writing-mode:vertical-rl]">
          SYSTEMS · VOL.04
        </span>
      </div>

      {/* Subtle Corner Registration Marks Echoing Front Cover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t border-l border-[#0F172A]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 right-10 sm:right-12 w-3.5 h-3.5 border-t border-r border-[#0F172A]/45"
      />

      {/* Top Header Line */}
      <div className="relative z-10 pr-8 sm:pr-10 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#3A3A3A] border-b border-[#0F172A]/20 pb-2.5">
        <span className="font-semibold text-[#141414]">Back Cover</span>
        <span className="text-[#9E0B26] font-semibold">VOL. 04</span>
      </div>

      {/* Clean Minimal Center */}
      <div className="relative z-10 pr-8 sm:pr-10 my-auto py-6 flex flex-col items-center text-center space-y-5">
        <AnimatedHpLogo
          variant="mark"
          rounded="rounded-lg"
          className="w-10 h-10"
        />

        <div className="space-y-2 max-w-[270px]">
          <h2 className="font-serif font-bold text-2xl sm:text-[28px] tracking-tight text-[#141414] leading-tight">
            Thanks for reading.
          </h2>
          <div className="w-10 h-px bg-[#9E0B26] mx-auto" />
          <p className="font-serif italic text-[12.5px] sm:text-[13px] text-[#333333] leading-relaxed">
            Frontend Developer &amp; AI/ML Enthusiast · Ahmedabad, India
          </p>
        </div>

        {interactive && onReopen && onRestart && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onReopen}
              className="px-3.5 py-1.5 bg-[#F4F1EA] hover:bg-white border border-[#0F172A]/45 font-mono text-[10.5px] font-medium text-[#141414] transition-colors cursor-pointer"
            >
              ← Last Spread
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0F172A] hover:bg-[#222831] text-[#F4F1EA] font-mono text-[10.5px] font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Front Cover</span>
            </button>
          </div>
        )}
      </div>

      {/* Clean Footer Right of the Crimson Block */}
      <div className="relative z-10 pr-8 sm:pr-10 pl-32 sm:pl-40 text-right font-mono text-[8.5px] leading-relaxed text-[#3A3A3A]">
        <div className="font-semibold text-[#141414] truncate">
          © {new Date().getFullYear()} Himang Panchal
        </div>
        <div className="truncate text-[#555555]">
          himangpanchal707@gmail.com
        </div>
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
