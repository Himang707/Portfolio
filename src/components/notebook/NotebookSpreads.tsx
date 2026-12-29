"use client";

import React, { useState, useEffect } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

export interface SpreadMeta {
  id: string;
  label: string;
  folio: string;
  tabColor: string;
  tabText: string;
}

/** Open-book right-edge tab marker accent colors match each spread's highlighter ink */
export const NOTEBOOK_SPREADS: SpreadMeta[] = [
  { id: "intro", label: "01 Intro", folio: "01 — 02", tabColor: "#F2C94C", tabText: "#22201C" },
  { id: "about", label: "02 About", folio: "03 — 04", tabColor: "#6FCF97", tabText: "#22201C" },
  { id: "systems", label: "03 Udyra", folio: "05 — 06", tabColor: "#F08DA8", tabText: "#22201C" },
  { id: "projects", label: "04 SIH & Relay", folio: "07 — 08", tabColor: "#F2A96B", tabText: "#22201C" },
  { id: "sprints", label: "05 Sprints & Stack", folio: "09 — 10", tabColor: "#74B9EE", tabText: "#22201C" },
  { id: "contact", label: "06 Contact", folio: "11 — 12", tabColor: "#B79CED", tabText: "#22201C" },
];

const ROLES = [
  "Frontend Developer",
  "React & Next.js Engineer",
  "AI & Machine Learning Enthusiast",
  "Computer Vision Builder",
  "Full Stack Developer",
];

/** Warm pencil-ruled horizontal lines locked 1:1 to 28px line-height (never slices text!) */
const RULED_LINE_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(180deg, transparent 0px, transparent 27px, rgba(60, 52, 42, 0.13) 27px, rgba(60, 52, 42, 0.13) 28px)",
  backgroundPosition: "0px 0px",
};

type HlColor = "yellow" | "blue" | "pink" | "green" | "peach" | "lavender";

const HL_RGBA: Record<HlColor, string> = {
  yellow: "rgba(255, 228, 86, 0.56)",
  blue: "rgba(138, 206, 255, 0.48)",
  pink: "rgba(255, 166, 194, 0.48)",
  green: "rgba(134, 232, 178, 0.48)",
  peach: "rgba(255, 194, 134, 0.52)",
  lavender: "rgba(206, 178, 255, 0.48)",
};

/**
 * Realistic chisel-tip Mildliner/Stabilo marker swipe.
 * Slightly slanted ends + lower-half ink coverage + clone across line breaks.
 */
function Hl({
  color,
  children,
}: {
  color: HlColor;
  children: React.ReactNode;
}) {
  const c = HL_RGBA[color];
  return (
    <mark
      className="bg-transparent text-[#1F1D1B] font-semibold px-[3px] -mx-[1px] rounded-[2px_4px_2px_3px]"
      style={{
        backgroundImage: `linear-gradient(102deg, transparent 0%, ${c} 2%, ${c} 97%, transparent 100%), linear-gradient(180deg, transparent 14%, ${c} 18%, ${c} 89%, transparent 94%)`,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </mark>
  );
}

/** Real-notebook top header line (warm charcoal ink, simple and organic) */
function PageHeader({ topic, meta }: { topic: string; meta: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 pb-1.5 mb-3.5 border-b border-[#2C2824]/45 font-mono text-[9.5px] tracking-[0.14em] shrink-0">
      <span className="truncate text-[#22201C] font-semibold uppercase">
        {topic}
      </span>
      <span className="shrink-0 font-serif italic normal-case text-[11px] text-[#6B655D]">
        {meta}
      </span>
    </div>
  );
}

/** Plain muted handwritten-feel margin label (zero SaaS gray pill border!) */
function MarginLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="block font-serif italic text-[11px] text-[#6B655D] tracking-wide">
      {children}
    </span>
  );
}

/** Natural notebook section heading with thin pencil underline */
function EntryTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-serif font-bold text-[18px] xl:text-[20px] text-[#22201C] leading-snug pb-1 border-b border-[#2C2824]/25">
      {children}
    </h3>
  );
}

/** Body text written right above exact 28px warm pencil rules */
function RuledParagraph({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      style={RULED_LINE_STYLE}
      className={`font-serif text-[12.5px] xl:text-[13.5px] text-[#2E2A25] leading-[28px] pt-[1px] pb-[2px] ${className}`}
    >
      {children}
    </p>
  );
}

/** Soft handwritten-style side note */
function MarginNote({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-[#2C2824]/35 pl-3 py-0.5 space-y-0.5">
      <div className="font-serif italic text-[10.5px] text-[#6B655D]">{label}</div>
      <div className="font-serif italic text-[12px] text-[#3A3530] leading-relaxed">
        {children}
      </div>
    </div>
  );
}

/** Clean underlined ink link */
function InkLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-0.5 font-mono text-[11px] font-medium text-[#22201C] underline underline-offset-4 decoration-[#2C2824]/40 hover:decoration-[#22201C] transition-colors"
    >
      <span>{children}</span>
      <ArrowUpRight className="w-3 h-3 shrink-0" />
    </a>
  );
}

/** Minimal bottom folio line */
function PageFooter({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 pt-2.5 mt-auto border-t border-[#2C2824]/15 font-serif italic text-[10.5px] text-[#6B655D] shrink-0">
      <span className="truncate">{left}</span>
      <span className="shrink-0 font-mono not-italic text-[9.5px] text-[#4A453F]">{right}</span>
    </div>
  );
}

/**
 * Spread 1 (Pages 01-02): Intro, Contents, Full-Color Taped Portrait & Bio
 */
export function IntroSpread({
  onNext,
  onJumpTo,
}: {
  onNext: () => void;
  onJumpTo: (spreadIdx: number) => void;
}) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setRoleIdx((i) => (i + 1) % ROLES.length), 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (01) */}
      <div
        data-scrollable="true"
        className="relative min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="01 · Introduction" meta="Ahmedabad, 2026" />

        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="font-serif italic text-[11.5px] text-[#4A453F]">
              <Hl color="green">Open to roles &amp; internships</Hl>
            </p>
            <h1 className="font-serif font-bold text-3xl sm:text-[34px] xl:text-[38px] tracking-tight text-[#1F1D1B] leading-tight">
              Himang Panchal
            </h1>
            <p className="font-serif text-[13px] text-[#3A3530] pt-0.5">
              Currently focused on — <Hl color="yellow">{ROLES[roleIdx]}</Hl>
            </p>
          </div>

          <MarginNote label="Personal note">
            &ldquo;Curious about the intersection of design, software, and machine intelligence. Focused on learning by shipping real software and collaborating with great teams.&rdquo;
          </MarginNote>

          {/* Clean Dotted-Leader Notebook Contents */}
          <div className="space-y-1.5 pt-1">
            <MarginLabel>Contents</MarginLabel>
            <div className="space-y-1">
              {NOTEBOOK_SPREADS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpTo(idx);
                  }}
                  className="w-full flex items-baseline gap-2 text-left group cursor-pointer py-1"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0 self-center"
                    style={{ backgroundColor: item.tabColor }}
                  />
                  <span className="font-serif text-[13px] text-[#22201C] group-hover:underline underline-offset-4 shrink-0">
                    {item.label}
                  </span>
                  <span className="flex-1 border-b border-dotted border-[#2C2824]/30 translate-y-[-3px]" />
                  <span className="font-mono text-[10px] text-[#6B655D] shrink-0">
                    p.{item.folio.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <PageFooter left="@himang707" right="p. 01" />
      </div>

      {/* Right Page (02): Full-Color Taped Photo & Bio */}
      <div
        data-scrollable="true"
        className="relative min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
      >
        <PageHeader topic="Profile" meta="Rai University &apos;29" />

        <div className="space-y-4">
          {/* Full-Color Photo Taped Like a Real Photograph Inside a Notebook */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative shrink-0 -rotate-[1.2deg]">
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 bg-[#E7E0CE]/80 border border-[#2C2824]/15 rotate-[2deg] z-10 pointer-events-none"
              />
              <div className="p-1.5 bg-[#FFFEFA] border border-[#2C2824]/25 shadow-[2px_4px_10px_rgba(24,20,14,0.14)]">
                <img
                  src="/images/himang-portrait.jpg"
                  alt="Himang Panchal"
                  className="w-24 h-28 xl:w-28 xl:h-32 object-cover object-top block"
                />
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <MarginLabel>Hi, I&apos;m Himang</MarginLabel>
              <h2 className="font-serif font-bold text-xl xl:text-[24px] text-[#1F1D1B] leading-tight">
                I design top notch <Hl color="blue">websites</Hl> &amp;{" "}
                <Hl color="pink">AI apps</Hl>.
              </h2>
            </div>
          </div>

          <RuledParagraph>
            Hey, I&apos;m <strong>Himang Panchal</strong> — a developer and designer who loves building thoughtful, responsive web applications and experimenting with{" "}
            <Hl color="lavender">machine learning and computer vision</Hl>. I care about the details — making software that is fast, reliable, and weightless to use.
          </RuledParagraph>

          {/* Clean Hairline Summary Strip */}
          <div className="grid grid-cols-3 border-y border-[#2C2824]/25 py-2 text-center divide-x divide-[#2C2824]/15">
            <div>
              <div className="font-serif font-bold text-lg text-[#1F1D1B]">04</div>
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#6B655D]">
                Systems &amp; Org
              </div>
            </div>
            <div>
              <div className="font-serif font-bold text-lg text-[#1F1D1B]">02</div>
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#6B655D]">
                iQOO &amp; SIH &apos;26
              </div>
            </div>
            <div>
              <div className="font-serif font-bold text-base xl:text-lg text-[#1F1D1B]">
                <Hl color="peach">Go + AI</Hl>
              </div>
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#6B655D]">
                Core Focus
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              className="font-mono text-[11px] font-bold text-[#F9F7F1] bg-[#22201C] hover:bg-[#3A3530] px-3 py-1.5 transition-colors cursor-pointer"
            >
              Next: Story →
            </button>
            <InkLink href="https://github.com/himang707">GitHub</InkLink>
            <InkLink href="https://udyra.in">udyra.in</InkLink>
          </div>
        </div>

        <PageFooter left="Tabs, arrows, or corners to turn" right="p. 02" />
      </div>
    </div>
  );
}

/**
 * Spread 2 (Pages 03-04): Story, Pencil Venn Sketch & Highlighted Principles
 */
export function AboutSpread() {
  const pillars: Array<{
    num: string;
    title: string;
    sub: string;
    color: HlColor;
    body: string;
  }> = [
    {
      num: "1.",
      title: "Simplicity First",
      sub: "Intuitive Interaction",
      color: "yellow",
      body: "Great software steps aside and lets users focus. Clean hierarchy, responsive touchpoints, and zero friction.",
    },
    {
      num: "2.",
      title: "Modern Web Architecture",
      sub: "React & Next.js",
      color: "blue",
      body: "Performant web apps using React, Next.js, TypeScript, and Tailwind with maintainable component structure.",
    },
    {
      num: "3.",
      title: "Machine Learning & AI",
      sub: "Applied Intelligence",
      color: "pink",
      body: "Practical computer vision tools, vector embedding retrievers, and pipelines with PyTorch, TensorFlow & Scikit-learn.",
    },
    {
      num: "4.",
      title: "Craft & Rapid Sprints",
      sub: "0-to-1 Shipping",
      color: "green",
      body: "I learn by shipping real things — from 36-hour hackathon sprints to open-source prototypes.",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (03) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="02 · About" meta="Background" />

        <div className="space-y-3.5">
          <EntryTitle>Caring about the details, and building with purpose.</EntryTitle>

          <RuledParagraph>
            I&apos;m <strong>Himang Panchal</strong>, pursuing my degree at{" "}
            <Hl color="green">Rai University &apos;29</Hl> in{" "}
            <strong>Ahmedabad, Gujarat</strong>. My work bridges frontend engineering, tactile interactions, and applied machine learning — building{" "}
            <Hl color="pink">UDYRA</Hl> at <Hl color="blue">UDAYAAN TECH</Hl>, sub-120ms retrieval in{" "}
            <Hl color="lavender">RELAY</Hl>, and <Hl color="peach">NYAY SURAKSHA</Hl> for{" "}
            <strong>SIH 2026</strong>.
          </RuledParagraph>

          {/* Subtle Ink Venn Sketch */}
          <div className="pt-2 border-t border-dotted border-[#2C2824]/25 flex items-center gap-4">
            <svg viewBox="0 0 130 98" className="w-24 h-[74px] shrink-0" aria-hidden="true">
              <circle cx="48" cy="40" r="27" fill="rgba(138,206,255,0.28)" stroke="#2C2824" strokeWidth="1.15" />
              <circle cx="82" cy="40" r="27" fill="rgba(255,166,194,0.28)" stroke="#2C2824" strokeWidth="1.15" strokeDasharray="3 2" />
              <circle cx="65" cy="67" r="25" fill="rgba(134,232,178,0.28)" stroke="#2C2824" strokeWidth="1.15" />
              <text x="65" y="52" textAnchor="middle" className="fill-[#22201C] font-mono font-bold text-[7.5px]">
                CRAFT
              </text>
              <text x="30" y="34" textAnchor="middle" className="fill-[#4A453F] font-mono text-[6.5px]">
                UI
              </text>
              <text x="100" y="34" textAnchor="middle" className="fill-[#4A453F] font-mono text-[6.5px]">
                GO
              </text>
              <text x="65" y="84" textAnchor="middle" className="fill-[#4A453F] font-mono text-[6.5px]">
                AI
              </text>
            </svg>
            <div className="space-y-0.5 min-w-0">
              <MarginLabel>Fig. 01 · Intersection</MarginLabel>
              <p className="font-serif font-bold text-[13px] text-[#1F1D1B]">
                UI + Go Systems + AI / Vision
              </p>
              <p className="font-serif italic text-[11.5px] text-[#5C554C]">
                Fast, reliable, and weightless to use.
              </p>
            </div>
          </div>
        </div>

        <PageFooter left="Ahmedabad, India" right="p. 03" />
      </div>

      {/* Right Page (04) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
      >
        <PageHeader topic="Principles" meta="Four pillars" />

        <div className="space-y-3">
          {pillars.map((p) => (
            <div key={p.num} className="border-b border-dotted border-[#2C2824]/25 pb-2.5 last:border-b-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif font-bold text-[13.5px] text-[#1F1D1B]">
                  <span className="font-serif italic text-[#6B655D] mr-1.5">{p.num}</span>
                  <Hl color={p.color}>{p.title}</Hl>
                </h4>
                <span className="font-serif italic text-[10.5px] text-[#6B655D]">
                  {p.sub}
                </span>
              </div>
              <p className="font-serif text-[12px] text-[#3A3530] leading-[1.62] pl-5">
                — {p.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3">
          <MarginNote label="Takeaway">
            Learn by shipping real software (0-to-1) with thoughtful teams.
          </MarginNote>
        </div>

        <PageFooter left="How I build" right="p. 04" />
      </div>
    </div>
  );
}

/**
 * Spread 3 (Pages 05-06): UDAYAAN TECH & UDYRA Auth Engine
 */
export function SystemsSpread() {
  const [attackBlocked, setAttackBlocked] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (05) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="03 · Work / Org" meta="Active contributor" />

        <div className="space-y-4">
          <div className="space-y-1">
            <MarginLabel>Organization</MarginLabel>
            <EntryTitle>
              <Hl color="blue">UDAYAAN TECH</Hl> — Engineering Organization
            </EntryTitle>
          </div>

          <RuledParagraph>
            Technology organization &amp; engineering team where I work — building{" "}
            <Hl color="yellow">AI operating systems</Hl>, high-performance systems software, and{" "}
            <Hl color="green">nationwide hackathon architectures</Hl>.
          </RuledParagraph>

          <div>
            <InkLink href="https://github.com/udayaan-tech">github.com/udayaan-tech</InkLink>
          </div>

          <div className="pt-1">
            <MarginLabel>Core tracks</MarginLabel>
            <div className="mt-1 divide-y divide-dotted divide-[#2C2824]/25 font-serif text-[12.5px]">
              <div className="flex items-baseline justify-between gap-2 py-2">
                <span>— <Hl color="yellow">AI Systems</Hl></span>
                <span className="font-serif italic text-[11px] text-[#6B655D]">OS &amp; Agents</span>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2">
                <span>— <Hl color="pink">Go Infra</Hl></span>
                <span className="font-serif italic text-[11px] text-[#6B655D]">Auth &amp; Speed</span>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2">
                <span>— <Hl color="green">Hackathons</Hl></span>
                <span className="font-serif italic text-[11px] text-[#6B655D]">National Builds</span>
              </div>
            </div>
          </div>
        </div>

        <PageFooter left="Work log" right="p. 05" />
      </div>

      {/* Right Page (06) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
      >
        <PageHeader topic="System Log" meta="Go · Auth Engine" />

        <div className="space-y-4">
          <div className="space-y-1">
            <MarginLabel>Auth Engine</MarginLabel>
            <EntryTitle>
              <Hl color="pink">UDYRA</Hl> — Authentication &amp; Identity Engine
            </EntryTitle>
          </div>

          <RuledParagraph>
            High-performance Authentication &amp; Identity Engine built in Go. Provides{" "}
            <Hl color="lavender">defense-in-depth protection</Hl> against persistent threats,{" "}
            <Hl color="peach">credential stuffing, replay attacks</Hl>, and high-concurrency race conditions.
          </RuledParagraph>

          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F2EEE4]/70 border border-[#2C2824]/20 p-3 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif italic text-[11px] text-[#4A453F]">
                Fig. 02 · Defense-in-Depth Flow
              </span>
              <button
                type="button"
                onClick={() => setAttackBlocked((prev) => !prev)}
                className={`font-mono text-[9.5px] font-bold px-2.5 py-0.5 border border-[#2C2824]/70 transition-colors cursor-pointer ${
                  attackBlocked
                    ? "bg-[#22201C] text-[#F9F7F1]"
                    : "bg-[#F9F7F1] text-[#22201C] hover:bg-black/5"
                }`}
              >
                {attackBlocked ? "✓ Blocked" : "Simulate Test"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-center">
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                1. Rate Limit
              </div>
              <span className="text-[#6B655D]">→</span>
              <div
                className={`flex-1 border py-1.5 px-1 transition-colors ${
                  attackBlocked
                    ? "bg-[#22201C] border-[#22201C] text-[#F9F7F1] font-bold"
                    : "bg-[#F9F7F1] border-[#2C2824]/25"
                }`}
              >
                2. Replay Guard
              </div>
              <span className="text-[#6B655D]">→</span>
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                3. Atomic Lock
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <InkLink href="https://udyra.in">udyra.in</InkLink>
            <InkLink href="https://github.com/udayaan-tech/udyra">GitHub Repo</InkLink>
          </div>
        </div>

        <PageFooter left="Defense-in-Depth" right="p. 06" />
      </div>
    </div>
  );
}

/**
 * Spread 4 (Pages 07-08): NYAY SURAKSHA (SIH-2026) & RELAY
 */
export function ProjectsSpread() {
  const [tampered, setTampered] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (07) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="04 · SIH 2026" meta="Evaluation pending" />

        <div className="space-y-4">
          <div className="space-y-1">
            <MarginLabel>Legal Tech · MHA / NCRB</MarginLabel>
            <EntryTitle>
              <Hl color="peach">NYAY SURAKSHA (SIH-2026)</Hl>
            </EntryTitle>
          </div>

          <RuledParagraph>
            Secure digital document management platform submitted for Smart India Hackathon 2026 featuring{" "}
            <Hl color="yellow">tamper-evident custody logging</Hl> &amp; a{" "}
            <Hl color="blue">Next.js portal</Hl> — evaluation pending.
          </RuledParagraph>

          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F2EEE4]/70 border border-[#2C2824]/20 p-3 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif italic text-[11px] text-[#4A453F]">
                Fig. 03 · Custody Chain Check
              </span>
              <button
                type="button"
                onClick={() => setTampered((v) => !v)}
                className={`font-mono text-[9.5px] font-bold px-2.5 py-0.5 border border-[#2C2824]/70 transition-colors cursor-pointer ${
                  tampered
                    ? "bg-[#22201C] text-[#F9F7F1]"
                    : "bg-[#F9F7F1] text-[#22201C] hover:bg-black/5"
                }`}
              >
                {tampered ? "Reset Seal" : "Test Tamper"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-center">
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                #01 Valid
              </div>
              <span className="text-[#6B655D]">→</span>
              <div
                className={`flex-1 border py-1.5 px-1 ${
                  tampered
                    ? "bg-[#22201C] border-[#22201C] text-[#F9F7F1] font-bold line-through"
                    : "bg-[#F9F7F1] border-[#2C2824]/25"
                }`}
              >
                {tampered ? "#02 Broken" : "#02 OK"}
              </div>
              <span className="text-[#6B655D]">→</span>
              <div
                className={`flex-1 border py-1.5 px-1 ${
                  tampered
                    ? "border-[#22201C] bg-[#FFE8E8] font-bold"
                    : "bg-[#F9F7F1] border-[#2C2824]/25"
                }`}
              >
                {tampered ? "Alerted!" : "MHA Ready"}
              </div>
            </div>
          </div>

          <div>
            <InkLink href="https://github.com/udayaan-tech/SIH-2026">
              SIH Repo &amp; Architecture
            </InkLink>
          </div>
        </div>

        <PageFooter left="MHA / NCRB" right="p. 07" />
      </div>

      {/* Right Page (08) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
      >
        <PageHeader topic="Project Log" meta="Next.js · FastAPI" />

        <div className="space-y-4">
          <div className="space-y-1">
            <MarginLabel>AI Intelligence</MarginLabel>
            <EntryTitle>
              <Hl color="lavender">RELAY</Hl> — Context Intelligence Platform
            </EntryTitle>
          </div>

          <RuledParagraph>
            AI document context platform engineered for{" "}
            <Hl color="blue">sub-120ms vector retrieval</Hl>, knowledge topology graphs, and{" "}
            <Hl color="green">hallucination-free citation indexing</Hl>.
          </RuledParagraph>

          <div className="bg-[#F2EEE4]/70 border border-[#2C2824]/20 p-3 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-serif italic text-[11px] text-[#4A453F]">
                Fig. 04 · Retrieval Pipeline
              </span>
              <span className="font-mono text-[10px]">
                <Hl color="green">&lt;120ms · 98.4%</Hl>
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-center">
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                1. Chunked
              </div>
              <span className="text-[#6B655D]">→</span>
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                2. Vector DB
              </div>
              <span className="text-[#6B655D]">→</span>
              <div className="flex-1 bg-[#F9F7F1] border border-[#2C2824]/25 py-1.5 px-1">
                3. Cited
              </div>
            </div>
          </div>

          <div>
            <InkLink href="https://github.com/himang707">github.com/himang707</InkLink>
          </div>
        </div>

        <PageFooter left="Vector retrieval" right="p. 08" />
      </div>
    </div>
  );
}

/**
 * Spread 5 (Pages 09-10): Hackathons, Sprint Notes & Highlighted Stack
 */
export function SprintsAndStackSpread() {
  const coreStack: Array<{ group: string; color: HlColor; items: string[] }> = [
    {
      group: "Frontend & UI",
      color: "blue",
      items: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      group: "Systems & Backend",
      color: "pink",
      items: ["Go (Golang)", "Python", "FastAPI", "PostgreSQL"],
    },
    {
      group: "AI, Vision & Infra",
      color: "green",
      items: ["PyTorch", "Computer Vision / OpenCV", "Vector DBs", "Docker"],
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (09) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="05 · Hackathons" meta="2026 sprint log" />

        <div className="space-y-4">
          <div className="space-y-1.5 pb-3 border-b border-dotted border-[#2C2824]/25">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif font-bold text-[15px] text-[#1F1D1B]">
                <Hl color="peach">iQOO Hackathon (2026)</Hl> — RELAY
              </h3>
              <span className="font-serif italic text-[10.5px] text-[#6B655D]">
                Round 1 Pitch
              </span>
            </div>
            <p className="font-serif italic text-[11px] text-[#6B655D]">
              Full-Stack &amp; AI Builder
            </p>
            <RuledParagraph>
              <Hl color="yellow">36-hour build sprint</Hl> competing in the iQOO Hackathon. Engineered RELAY: sub-150ms vector clustering intelligence engine for technical docs and pitched in qualifying rounds.
            </RuledParagraph>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif font-bold text-[15px] text-[#1F1D1B]">
                <Hl color="blue">Smart India Hackathon (2026)</Hl>
              </h3>
              <span className="font-serif italic text-[10.5px] text-[#6B655D]">
                Pending
              </span>
            </div>
            <p className="font-serif italic text-[11px] text-[#6B655D]">
              Systems Lead · NYAY SURAKSHA
            </p>
            <RuledParagraph>
              Submitted official project proposal &amp; architecture for Ministry of Home Affairs / NCRB — tamper-evident custody verification &amp; Next.js portal.
            </RuledParagraph>
          </div>

          <p className="font-mono text-[10px] text-[#3A3530] border-y border-dotted border-[#2C2824]/30 py-2 text-center">
            0h Scope → 12h Engine → 24h UI → 36h Pitch
          </p>
        </div>

        <PageFooter left="Sprint log" right="p. 09" />
      </div>

      {/* Right Page (10) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
      >
        <PageHeader topic="Core Stack" meta="Tools I use" />

        <div className="space-y-4">
          <EntryTitle>Focused Tools I Ship With</EntryTitle>

          <div className="divide-y divide-dotted divide-[#2C2824]/25">
            {coreStack.map((group) => (
              <div key={group.group} className="py-2.5 first:pt-0 space-y-1">
                <div className="font-serif font-bold text-[12px] text-[#22201C]">
                  <Hl color={group.color}>{group.group}</Hl>
                </div>
                <p className="font-serif text-[13px] text-[#3A3530] leading-relaxed">
                  {group.items.join("  ·  ")}
                </p>
              </div>
            ))}
          </div>

          <MarginNote label="How they connect">
            <strong>Next.js + Tailwind</strong> interfaces talk to low-latency{" "}
            <strong>Go / FastAPI</strong> services backed by{" "}
            <strong>PostgreSQL, Vector DBs, and PyTorch/OpenCV</strong> pipelines.
            <span className="block mt-1.5 text-[#6B655D]">
              — Sketched over late-night builds &amp; cutting chai in Ahmedabad.
            </span>
          </MarginNote>
        </div>

        <PageFooter left="Stack notes" right="p. 10" />
      </div>
    </div>
  );
}

/**
 * Spread 6 (Pages 11-12): Contact Ledger & Baseline-Locked Lined Note Form
 */
export function ContactSpread({ onCloseBook }: { onCloseBook: () => void }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const copyEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText("himangpanchal707@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const openMailtoDraft = () => {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name || "Visitor"}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nReply Email: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:himangpanchal707@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === "sending") return;
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = (await res.json()) as { ok?: boolean; mode?: string; error?: string };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Please email himangpanchal707@gmail.com directly.");
        return;
      }

      if (data.mode === "sent") {
        setStatus("sent");
      } else {
        openMailtoDraft();
        setStatus("mailto");
      }
    } catch {
      openMailtoDraft();
      setStatus("mailto");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0 text-[#22201C]">
      {/* Left Page (11) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-8 lg:pr-7 xl:py-6 xl:pl-10 xl:pr-8 flex flex-col border-b lg:border-b-0 border-[#2C2824]/15"
      >
        <PageHeader topic="06 · Contact" meta="Available" />

        <div className="space-y-3.5">
          <EntryTitle>Let&apos;s start designing your project</EntryTitle>

          <RuledParagraph>
            Open to <Hl color="yellow">full-time frontend engineering roles</Hl>, internships, and collaborative 0-to-1 builds. Reach out anytime.
          </RuledParagraph>

          <div className="divide-y divide-dotted divide-[#2C2824]/25 border-y border-[#2C2824]/25 text-[12px]">
            <div className="flex items-center justify-between gap-2 py-2.5 min-w-0">
              <div className="min-w-0">
                <span className="font-serif italic text-[10.5px] text-[#6B655D] block">
                  Email
                </span>
                <span className="font-mono text-[11px] truncate block">
                  <Hl color="blue">himangpanchal707@gmail.com</Hl>
                </span>
              </div>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1 px-2 py-1 border border-[#2C2824]/45 bg-[#F9F7F1] font-mono text-[9.5px] font-bold hover:bg-[#22201C] hover:text-[#F9F7F1] transition-colors shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-2 py-2.5">
              <span className="font-serif italic text-[11px] text-[#6B655D]">
                Phone
              </span>
              <a
                href="tel:+917426053260"
                onClick={(e) => e.stopPropagation()}
                className="font-mono text-[11.5px] text-[#22201C] underline underline-offset-4 decoration-[#2C2824]/40 hover:decoration-[#22201C]"
              >
                +91 7426053260
              </a>
            </div>

            <div className="flex items-baseline justify-between gap-2 py-2.5">
              <span className="font-serif italic text-[11px] text-[#6B655D]">
                GitHub
              </span>
              <InkLink href="https://github.com/himang707">@himang707</InkLink>
            </div>

            <div className="flex items-baseline justify-between gap-2 py-2.5">
              <span className="font-serif italic text-[11px] text-[#6B655D]">
                Base
              </span>
              <span className="font-serif text-[12px] text-[#2E2A25] text-right">
                Ahmedabad · <Hl color="green">IST (24h reply)</Hl>
              </span>
            </div>
          </div>
        </div>

        <PageFooter left="Status: Open" right="p. 11" />
      </div>

      {/* Right Page (12) */}
      <div
        data-scrollable="true"
        className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-5 sm:p-6 lg:py-5 lg:pl-7 lg:pr-8 xl:py-6 xl:pl-8 xl:pr-10 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <PageHeader topic="Leave a Note" meta="Direct inbox" />

        <div className="space-y-3">
          {status === "sent" || status === "mailto" ? (
            <div className="space-y-3 bg-[#F2EEE4]/70 border border-[#2C2824]/30 p-4">
              <p className="font-serif font-bold text-base text-[#1F1D1B]">
                <Hl color="green">{status === "sent" ? "Note sent." : "Email draft opened."}</Hl>
              </p>
              <p className="font-serif text-[12.5px] text-[#3A3530] leading-relaxed">
                {status === "sent"
                  ? `Thanks ${formData.name} — I'll reply promptly at ${formData.email}.`
                  : "Your email client opened pre-filled for himangpanchal707@gmail.com."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setFormData({ name: "", email: "", message: "" });
                }}
                className="font-mono text-[10.5px] font-bold border border-[#2C2824]/60 bg-[#F9F7F1] px-3 py-1 hover:bg-[#22201C] hover:text-[#F9F7F1] transition-colors cursor-pointer"
              >
                Write another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="font-serif italic text-[11px] text-[#6B655D] block mb-0.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-transparent border-b border-[#2C2824]/35 focus:border-[#22201C] py-1 font-serif text-[13px] text-[#22201C] placeholder:text-[#2C2824]/30 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-serif italic text-[11px] text-[#6B655D] block mb-0.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-transparent border-b border-[#2C2824]/35 focus:border-[#22201C] py-1 font-serif text-[13px] text-[#22201C] placeholder:text-[#2C2824]/30 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-serif italic text-[11px] text-[#6B655D] block mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell me about the role, product goals, or idea..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={RULED_LINE_STYLE}
                  className="w-full bg-transparent border-none font-serif text-[13px] text-[#22201C] placeholder:text-[#2C2824]/30 focus:outline-none resize-none leading-[28px] p-0"
                />
              </div>

              {status === "error" && errorMsg && (
                <p className="font-mono text-[10.5px] text-[#9E0B26]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full py-2 bg-[#22201C] hover:bg-[#3A3530] disabled:opacity-55 text-[#F9F7F1] font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                {status === "sending" ? "Sending..." : "Send Note →"}
              </button>
            </form>
          )}
        </div>

        <PageFooter
          left={
            <button
              type="button"
              onClick={onCloseBook}
              className="font-mono not-italic text-[10px] font-bold text-[#22201C] underline underline-offset-4 decoration-[#2C2824]/45 hover:decoration-[#22201C] cursor-pointer"
            >
              Close Notebook →
            </button>
          }
          right="p. 12"
        />
      </div>
    </div>
  );
}
