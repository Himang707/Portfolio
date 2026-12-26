"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Lock,
  BookOpen,
} from "lucide-react";
import {
  IntroBotanicalArt,
  ColorfulRiverSpreadArt,
  ColorfulCitySpreadArt,
  ColorfulBirdsSpreadArt,
  ColorfulGardenSpreadArt,
} from "./NotebookArtwork";

export interface SpreadMeta {
  id: string;
  label: string;
  folio: string;
  tabColor: string;
  tabText: string;
}

export const NOTEBOOK_SPREADS: SpreadMeta[] = [
  { id: "intro", label: "01 Intro", folio: "01 — 02", tabColor: "#FF8FA3", tabText: "#1E1B18" },
  { id: "about", label: "02 About", folio: "03 — 04", tabColor: "#FFD166", tabText: "#1E1B18" },
  { id: "systems", label: "03 Udyra", folio: "05 — 06", tabColor: "#74C0FC", tabText: "#0F172A" },
  { id: "projects", label: "04 SIH & Relay", folio: "07 — 08", tabColor: "#63E6BE", tabText: "#0F172A" },
  { id: "sprints", label: "05 Sprints & Stack", folio: "09 — 10", tabColor: "#C084FC", tabText: "#0F172A" },
  { id: "contact", label: "06 Contact", folio: "11 — 12", tabColor: "#FFA96B", tabText: "#1E1B18" },
];

const ROLES = [
  "Frontend Developer",
  "React & Next.js Engineer",
  "AI & Machine Learning Enthusiast",
  "Computer Vision Builder",
  "Full Stack Developer",
];

function ExternalChip({
  href,
  bg = "bg-[#E0F2FE]",
  children,
}: {
  href: string;
  bg?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md ${bg} border border-[#1E293B]/25 hover:border-[#1E293B] font-space text-xs font-bold text-[#0F172A] shadow-[2px_2px_0px_rgba(15,23,42,0.12)] hover:-translate-y-0.5 transition-all`}
    >
      <span>{children}</span>
      <ArrowUpRight className="w-3.5 h-3.5" />
    </a>
  );
}

/**
 * Spread 1 (Pages 01-02): Intro, Notebook TOC Index, Portrait & Original Hero Bio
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
    <div className="grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
      {/* Left Page (01): Title, Quote & Inside-Book Table of Contents */}
      <div
        data-scrollable="true"
        className="relative min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-3 border-b lg:border-b-0 border-black/10"
      >
        <IntroBotanicalArt className="notebook-parallax-art absolute inset-x-0 bottom-0 w-full h-[38%] opacity-60 pointer-events-none z-0" />

        <div className="relative z-10 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFE5EC] border border-[#FB7185] font-space text-[10px] font-bold text-[#9F1239]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] animate-pulse" />
              Open to roles &amp; internships
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/60 font-space text-[10px] font-bold text-[#92400E]">
              <MapPin className="w-3 h-3 shrink-0" />
              Ahmedabad · Rai University &apos;29
            </span>
          </div>

          <div>
            <p className="font-space text-[10px] font-bold uppercase tracking-[0.2em] text-[#0369A1] mb-0.5">
              Developer Notebook · Edition 2026
            </p>
            <h1 className="font-space font-extrabold text-2xl sm:text-3xl xl:text-[38px] tracking-tight text-[#0F172A] leading-tight">
              Himang Panchal
            </h1>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#E0F2FE] border border-[#0284C7]/40 font-space text-[11px] xl:text-xs font-bold text-[#0C4A6E]">
              <Sparkles className="w-3 h-3 text-[#0284C7] shrink-0" />
              <span>{ROLES[roleIdx]}</span>
            </div>
          </div>

          <blockquote className="w-full bg-white/92 backdrop-blur-sm border-l-4 border-[#F59E0B] px-3 py-2 rounded-r-md font-inter italic text-[11px] xl:text-xs text-[#334155] leading-relaxed shadow-sm">
            &ldquo;Curious about the intersection of design, software, and machine intelligence. Focused on learning by shipping real software and collaborating with great teams.&rdquo;
          </blockquote>

          {/* Inside-Book Index Box */}
          <div className="w-full bg-white/94 backdrop-blur-sm rounded-lg border border-black/15 p-2.5 shadow-sm">
            <div className="font-space text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#475569] mb-1.5">
              Inside This Notebook
            </div>
            <div className="grid grid-cols-2 gap-1">
              {NOTEBOOK_SPREADS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpTo(idx);
                  }}
                  className="flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-[#F1F5F9] text-left transition-colors cursor-pointer min-w-0"
                >
                  <span className="inline-flex items-center gap-1.5 font-space text-[10px] xl:text-[11px] font-bold text-[#0F172A] truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.tabColor }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-inter text-[9.5px] text-[#64748B] shrink-0">
                    {item.folio.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-2 mt-auto shrink-0 lg:pl-7">
          <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
            01
          </span>
          <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
            @himang707
          </span>
        </div>
      </div>

      {/* Right Page (02): Portrait Plate + Headline & Hero Bio + Quick Metrics */}
      <div
        data-scrollable="true"
        className="relative min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-3"
      >
        <div className="space-y-3">
          {/* Portrait & Washi Tape Frame */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
            <div className="relative shrink-0">
              <div className="absolute -top-1.5 left-3 w-10 h-3.5 bg-[#FFD166]/85 border border-black/15 -rotate-6 z-20 pointer-events-none" />
              <div className="absolute -bottom-1 right-2 w-9 h-3 bg-[#74C0FC]/80 border border-black/15 rotate-6 z-20 pointer-events-none" />
              <div className="w-24 h-28 xl:w-28 xl:h-32 rounded-md overflow-hidden border-2 border-[#1E293B] bg-white p-1 shadow-[4px_4px_0px_rgba(30,41,59,0.18)] rotate-[-1.5deg]">
                <img
                  src="/images/himang-portrait.jpg"
                  alt="Himang Panchal"
                  className="w-full h-full object-cover object-top rounded-[2px]"
                />
              </div>
            </div>

            <div className="min-w-0">
              <p className="font-space text-[10px] font-bold uppercase tracking-[0.16em] text-[#E11D48] mb-0.5">
                Hi, I&apos;m Himang Panchal
              </p>
              <h2 className="font-space font-extrabold text-xl sm:text-2xl xl:text-[26px] text-[#0F172A] leading-tight">
                I design top notch{" "}
                <span className="bg-[#BAE6FD] px-1.5 py-0.5 rounded border border-[#0284C7]/35">
                  websites
                </span>{" "}
                &amp; AI apps.
              </h2>
            </div>
          </div>

          {/* Original Hero Bio */}
          <p className="font-inter text-[11.5px] xl:text-[13px] text-[#334155] leading-relaxed bg-white/90 p-3 rounded-lg border border-[#CBD5E1]/80">
            Hey, I&apos;m <strong className="text-[#0F172A]">Himang Panchal</strong> — a developer and designer who loves building thoughtful, responsive web applications and experimenting with machine learning and computer vision. I care about the details — making software that is fast, reliable, and weightless to use.
          </p>

          {/* 3 Notebook Quick Metric Stamps */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[#FEF3C7] border border-[#F59E0B]/50 rounded-lg p-2 text-center shadow-[2px_2px_0px_rgba(15,23,42,0.08)]">
              <div className="font-space font-black text-base xl:text-lg text-[#0F172A]">4</div>
              <div className="font-space font-bold text-[9px] uppercase tracking-wider text-[#92400E]">
                Systems &amp; Org
              </div>
            </div>
            <div className="bg-[#E0F2FE] border border-[#0284C7]/40 rounded-lg p-2 text-center shadow-[2px_2px_0px_rgba(15,23,42,0.08)]">
              <div className="font-space font-black text-base xl:text-lg text-[#0F172A]">2</div>
              <div className="font-space font-bold text-[9px] uppercase tracking-wider text-[#0369A1]">
                iQOO &amp; SIH &apos;26
              </div>
            </div>
            <div className="bg-[#DCFCE7] border border-[#16A34A]/40 rounded-lg p-2 text-center shadow-[2px_2px_0px_rgba(15,23,42,0.08)]">
              <div className="font-space font-black text-sm xl:text-base text-[#0F172A]">Go + AI</div>
              <div className="font-space font-bold text-[9px] uppercase tracking-wider text-[#166534]">
                Core Focus
              </div>
            </div>
          </div>

          {/* Key Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              className="px-3.5 py-1.5 rounded-md bg-[#1E293B] hover:bg-[#0F172A] text-white font-space text-[11px] font-bold shadow-[2px_2px_0px_#64748B] transition-all cursor-pointer"
            >
              Flip to Story →
            </button>
            <ExternalChip href="https://github.com/himang707" bg="bg-[#FEF3C7]">
              GitHub
            </ExternalChip>
            <ExternalChip href="https://udyra.in" bg="bg-[#FCE7F3]">
              udyra.in
            </ExternalChip>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 mt-auto shrink-0 lg:pr-7">
          <span className="font-inter text-[10px] text-[#64748B] truncate">
            Use tabs, arrows, or corners to flip
          </span>
          <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15 shrink-0">
            02
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Spread 2 (Pages 03-04): Original About Story + Craft Venn Sketch + 4 Pillars
 */
export function AboutSpread() {
  const pillars = [
    {
      num: "01",
      title: "Simplicity First",
      sub: "Intuitive Interaction",
      bg: "bg-[#FEF3C7]",
      accent: "border-[#F59E0B]",
      body: "Great software steps aside and lets users focus. I prioritize clean visual hierarchy, responsive touchpoints, and zero friction.",
    },
    {
      num: "02",
      title: "Modern Web Architecture",
      sub: "React & Next.js Ecosystem",
      bg: "bg-[#E0F2FE]",
      accent: "border-[#0284C7]",
      body: "Crafting performant web applications using React, Next.js, TypeScript, and Tailwind with clean, maintainable component architecture.",
    },
    {
      num: "03",
      title: "Machine Learning & AI",
      sub: "Python & Applied Intelligence",
      bg: "bg-[#FCE7F3]",
      accent: "border-[#E11D48]",
      body: "Building practical computer vision tools, vector embedding retrievers, and ML pipelines with PyTorch, TensorFlow, and Scikit-learn.",
    },
    {
      num: "04",
      title: "Craft & Rapid Sprints",
      sub: "Constant Zero-to-One Shipping",
      bg: "bg-[#EDE9FE]",
      accent: "border-[#7C3AED]",
      body: "I learn by shipping real things. From 36-hour hackathon sprints to open-source prototypes, I love pushing the boundaries of what's possible.",
    },
  ];

  return (
    <div className="relative w-full lg:h-full min-h-0 min-w-0 overflow-hidden">
      <ColorfulRiverSpreadArt className="notebook-parallax-art absolute inset-0 w-full h-full opacity-90 pointer-events-none z-0" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
        {/* Left Page (03): About Narrative + Sketched Craft Venn Diagram */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-3 border-b lg:border-b-0 border-black/10"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border border-[#0F172A]/15 shadow-sm space-y-2 w-full">
            <span className="inline-block px-2 py-0.5 rounded bg-[#FFD166] font-space text-[10px] font-extrabold uppercase tracking-wider text-[#1E1B18]">
              About Himang Panchal
            </span>
            <h3 className="font-space font-extrabold text-lg xl:text-2xl text-[#0F172A] leading-tight">
              Caring about the details,{" "}
              <span className="text-[#0284C7]">and building with purpose.</span>
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              I&apos;m <strong className="text-[#0F172A]">Himang Panchal</strong>, currently pursuing my degree at{" "}
              <strong className="text-[#0F172A]">Rai University &apos;29</strong>, based in{" "}
              <strong className="text-[#0F172A]">Ahmedabad, Gujarat, India</strong>. My work bridges frontend engineering, tactile interactions, and applied machine learning — building <strong>UDYRA</strong> at <strong>UDAYAAN TECH</strong>, sub-120ms retrieval in <strong>RELAY</strong>, and <strong>NYAY SURAKSHA</strong> for <strong>SIH 2026</strong>.
            </p>
          </div>

          {/* Sketched Craft Intersection Card */}
          <div className="bg-white/94 backdrop-blur-sm rounded-xl border border-black/15 p-3 w-full shadow-sm flex items-center gap-3">
            <svg viewBox="0 0 130 100" className="w-24 h-16 xl:w-28 xl:h-20 shrink-0" aria-hidden="true">
              <circle cx="48" cy="42" r="28" fill="#74C0FC" fillOpacity="0.42" stroke="#0284C7" strokeWidth="1.5" />
              <circle cx="82" cy="42" r="28" fill="#FF8FA3" fillOpacity="0.42" stroke="#E11D48" strokeWidth="1.5" />
              <circle cx="65" cy="68" r="26" fill="#63E6BE" fillOpacity="0.42" stroke="#059669" strokeWidth="1.5" />
              <text x="65" y="54" textAnchor="middle" className="fill-[#0F172A] font-bold text-[8px]">
                CRAFT
              </text>
            </svg>
            <div className="space-y-0.5 text-[11px] font-inter text-[#334155] min-w-0">
              <p className="font-space font-bold text-xs text-[#0F172A]">
                Where My Work Meets
              </p>
              <p>
                <span className="font-bold text-[#0284C7]">UI</span> +{" "}
                <span className="font-bold text-[#E11D48]">Go Systems</span> +{" "}
                <span className="font-bold text-[#059669]">AI / Vision</span>
              </p>
              <p className="text-[10px] text-[#64748B]">
                Fast, reliable, and weightless to use.
              </p>
            </div>
          </div>

          <div className="mt-auto pt-2 shrink-0 lg:pl-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              03
            </span>
          </div>
        </div>

        {/* Right Page (04): 4 Colorful Sticky-Note Pillars */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-2.5"
        >
          <div className="space-y-2">
            <span className="inline-block px-2 py-0.5 rounded bg-[#E0F2FE] font-space text-[10px] font-extrabold uppercase tracking-wider text-[#0369A1]">
              How I Build · Four Pillars
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pillars.map((p) => (
                <div
                  key={p.num}
                  className={`${p.bg} border-l-4 ${p.accent} border border-black/15 rounded-lg p-2.5 shadow-[2px_2px_0px_rgba(15,23,42,0.1)]`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="font-space font-black text-[11px] text-[#0F172A] opacity-75">
                      {p.num}
                    </span>
                    <span className="font-space text-[9px] font-bold text-[#334155] truncate">
                      {p.sub}
                    </span>
                  </div>
                  <h4 className="font-space font-extrabold text-xs xl:text-[13px] text-[#0F172A] mb-0.5 leading-snug">
                    {p.title}
                  </h4>
                  <p className="font-inter text-[10.5px] xl:text-[11px] text-[#334155] leading-snug">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/92 backdrop-blur-sm border border-dashed border-[#0F172A]/30 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="font-inter text-[10.5px] text-[#334155]">
              <strong className="font-space text-[#0F172A]">Philosophy:</strong> Learn by shipping real software with teams.
            </span>
            <span className="font-space text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] shrink-0">
              0-to-1
            </span>
          </div>

          <div className="flex justify-end mt-auto pt-2 shrink-0 lg:pr-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              04
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Spread 3 (Pages 05-06): UDAYAAN TECH & Interactive UDYRA Defense Diagram
 */
export function SystemsSpread() {
  const [attackBlocked, setAttackBlocked] = useState(false);

  return (
    <div className="relative w-full lg:h-full min-h-0 min-w-0 overflow-hidden">
      <ColorfulCitySpreadArt className="notebook-parallax-art absolute inset-0 w-full h-full opacity-90 pointer-events-none z-0" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
        {/* Left Page (05): UDAYAAN TECH + Organization Tracks Note */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-3 border-b lg:border-b-0 border-black/10"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border-2 border-[#1E293B]/20 shadow-[3px_3px_0px_rgba(59,130,246,0.2)] w-full space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#BAE6FD] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#0C4A6E]">
                01 · Work / Org
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#16A34A]/30 font-space text-[9.5px] font-bold text-[#166534]">
                Active Contributor
              </span>
            </div>

            <h3 className="font-space font-extrabold text-lg xl:text-xl text-[#0F172A] leading-tight">
              UDAYAAN TECH — Engineering Organization
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              Technology organization &amp; engineering team where I work — building AI operating systems, high-performance systems software, and nationwide hackathon architectures.
            </p>

            <div className="pt-0.5">
              <ExternalChip href="https://github.com/udayaan-tech" bg="bg-[#E0F2FE]">
                github.com/udayaan-tech
              </ExternalChip>
            </div>
          </div>

          <div className="bg-[#FFFBEB]/95 backdrop-blur-sm p-3.5 rounded-xl border border-[#F59E0B]/40 w-full shadow-sm space-y-2">
            <div className="font-space text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#92400E]">
              Core Org Tracks
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="bg-white rounded-md p-2 border border-black/10">
                <div className="font-space font-extrabold text-[11px] text-[#0F172A]">AI Systems</div>
                <div className="font-inter text-[9.5px] text-[#64748B]">OS &amp; Agents</div>
              </div>
              <div className="bg-white rounded-md p-2 border border-black/10">
                <div className="font-space font-extrabold text-[11px] text-[#0F172A]">Go Infra</div>
                <div className="font-inter text-[9.5px] text-[#64748B]">Auth &amp; Speed</div>
              </div>
              <div className="bg-white rounded-md p-2 border border-black/10">
                <div className="font-space font-extrabold text-[11px] text-[#0F172A]">Hackathons</div>
                <div className="font-inter text-[9.5px] text-[#64748B]">National Builds</div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-2 shrink-0 lg:pl-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              05
            </span>
          </div>
        </div>

        {/* Right Page (06): Interactive UDYRA Defense Diagram + UDYRA Card */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/94 backdrop-blur-sm p-3 rounded-xl border border-black/15 w-full shadow-sm space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-space text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0369A1]">
                Defense-in-Depth Flow
              </span>
              <button
                type="button"
                onClick={() => setAttackBlocked((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-space font-bold border transition-colors cursor-pointer ${
                  attackBlocked
                    ? "bg-[#DCFCE7] border-[#16A34A] text-[#166534]"
                    : "bg-[#FFE4E6] border-[#FB7185] text-[#9F1239] hover:bg-[#FECDD3]"
                }`}
              >
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>{attackBlocked ? "Blocked!" : "Simulate Test"}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center font-space text-[9.5px] font-bold">
              <div className="p-1.5 rounded bg-[#F1F5F9] border border-black/10 text-[#0F172A]">
                1. Rate Limit
              </div>
              <div
                className={`p-1.5 rounded border transition-colors ${
                  attackBlocked
                    ? "bg-[#DCFCE7] border-[#16A34A] text-[#166534]"
                    : "bg-[#E0F2FE] border-[#0284C7]/35 text-[#0C4A6E]"
                }`}
              >
                2. Replay Guard
              </div>
              <div className="p-1.5 rounded bg-[#EDE9FE] border border-[#7C3AED]/30 text-[#5B21B6]">
                3. Atomic Lock
              </div>
            </div>
          </div>

          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border-2 border-[#1E293B]/20 shadow-[3px_3px_0px_rgba(244,63,94,0.2)] w-full space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#FECDD3] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                02 · Auth Engine
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] border border-[#0284C7]/30 font-space text-[9.5px] font-bold text-[#0369A1]">
                Go · Defense-in-Depth
              </span>
            </div>

            <h3 className="font-space font-extrabold text-lg xl:text-xl text-[#0F172A] leading-tight">
              UDYRA — Authentication &amp; Identity Engine
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              High-performance, MNC-standard Authentication &amp; Identity Engine built in Go. Provides defense-in-depth protection against advanced persistent threats, credential stuffing, replay attacks, and high-concurrency race conditions.
            </p>

            <div className="flex flex-wrap gap-2 pt-0.5">
              <ExternalChip href="https://udyra.in" bg="bg-[#FFE4E6]">
                udyra.in
              </ExternalChip>
              <ExternalChip href="https://github.com/udayaan-tech/udyra" bg="bg-[#F1F5F9]">
                GitHub Repo
              </ExternalChip>
            </div>
          </div>

          <div className="flex justify-end mt-auto pt-2 shrink-0 lg:pr-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              06
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Spread 4 (Pages 07-08): NYAY SURAKSHA (Interactive Custody Chain) & RELAY (Vector Flow)
 */
export function ProjectsSpread() {
  const [tampered, setTampered] = useState(false);

  return (
    <div className="relative w-full lg:h-full min-h-0 min-w-0 overflow-hidden">
      <ColorfulBirdsSpreadArt className="notebook-parallax-art absolute inset-0 w-full h-full opacity-90 pointer-events-none z-0" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
        {/* Left Page (07): NYAY SURAKSHA + Interactive Custody Chain Sketch */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-3 border-b lg:border-b-0 border-black/10"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border-2 border-[#1E293B]/20 shadow-[3px_3px_0px_rgba(245,158,11,0.25)] w-full space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#FDE68A] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#92400E]">
                03 · SIH 2026
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 font-space text-[9.5px] font-bold text-[#92400E]">
                Decision Pending
              </span>
            </div>

            <h3 className="font-space font-extrabold text-lg xl:text-xl text-[#0F172A] leading-tight">
              NYAY SURAKSHA (SIH-2026) — Legal Document System
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              Secure digital document management platform submitted for Smart India Hackathon 2026 (Ministry of Home Affairs / NCRB) featuring tamper-evident custody logging &amp; Next.js portal — evaluation pending.
            </p>

            <div className="pt-0.5">
              <ExternalChip href="https://github.com/udayaan-tech/SIH-2026" bg="bg-[#FEF3C7]">
                SIH Repo &amp; Architecture
              </ExternalChip>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/94 backdrop-blur-sm p-3 rounded-xl border border-black/15 w-full shadow-sm space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-space text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#92400E]">
                Custody Chain Inspector
              </span>
              <button
                type="button"
                onClick={() => setTampered((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-space font-bold border cursor-pointer transition-colors ${
                  tampered
                    ? "bg-[#FFE4E6] border-[#E11D48] text-[#9F1239]"
                    : "bg-[#DCFCE7] border-[#16A34A] text-[#166534]"
                }`}
              >
                {tampered ? <ShieldAlert className="w-3 h-3 shrink-0" /> : <Lock className="w-3 h-3 shrink-0" />}
                <span>{tampered ? "Reset Seal" : "Test Tamper"}</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center font-space text-[9px] sm:text-[9.5px] font-bold">
              <div className="p-1.5 rounded bg-[#DCFCE7] border border-[#16A34A]/35 text-[#166534]">
                #01 Valid
              </div>
              <div
                className={`p-1.5 rounded border ${
                  tampered
                    ? "bg-[#FFE4E6] border-[#E11D48] text-[#9F1239]"
                    : "bg-[#DCFCE7] border-[#16A34A]/35 text-[#166534]"
                }`}
              >
                {tampered ? "#02 Broken!" : "#02 OK"}
              </div>
              <div
                className={`p-1.5 rounded border ${
                  tampered
                    ? "bg-[#FFE4E6] border-[#E11D48] text-[#9F1239]"
                    : "bg-[#E0F2FE] border-[#0284C7]/35 text-[#0369A1]"
                }`}
              >
                {tampered ? "Alerted" : "MHA Ready"}
              </div>
            </div>
          </div>

          <div className="mt-auto pt-2 shrink-0 lg:pl-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              07
            </span>
          </div>
        </div>

        {/* Right Page (08): RELAY Topology Diagram + RELAY Card */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-3"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3 rounded-xl border border-black/15 w-full shadow-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-space text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6B21A8]">
                Retrieval Pipeline
              </span>
              <span className="font-space text-[9.5px] font-bold text-[#6B21A8] bg-[#F3E8FF] px-2 py-0.5 rounded">
                &lt;120ms · 98.4%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center font-space text-[9px] sm:text-[9.5px] font-bold">
              <div className="p-1.5 rounded bg-[#F3E8FF] border border-[#C084FC]/40 text-[#581C87]">
                1. Chunked
              </div>
              <div className="p-1.5 rounded bg-[#E0F2FE] border border-[#74C0FC]/50 text-[#0C4A6E]">
                2. Vector DB
              </div>
              <div className="p-1.5 rounded bg-[#DCFCE7] border border-[#16A34A]/35 text-[#166534]">
                3. Cited
              </div>
            </div>
          </div>

          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border-2 border-[#1E293B]/20 shadow-[3px_3px_0px_rgba(139,92,246,0.22)] w-full space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#E9D5FF] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#6B21A8]">
                04 · AI Intelligence
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F3E8FF] border border-[#A855F7]/35 font-space text-[9.5px] font-bold text-[#6B21A8]">
                Next.js · FastAPI
              </span>
            </div>

            <h3 className="font-space font-extrabold text-lg xl:text-xl text-[#0F172A] leading-tight">
              RELAY — Context Intelligence Platform
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              AI document context platform with sub-120ms vector retrieval, knowledge topology graph, and hallucination-free citation indexing.
            </p>

            <div className="pt-0.5">
              <ExternalChip href="https://github.com/himang707" bg="bg-[#F3E8FF]">
                github.com/himang707
              </ExternalChip>
            </div>
          </div>

          <div className="flex justify-end mt-auto pt-2 shrink-0 lg:pr-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              08
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Spread 5 (Pages 09-10): Hackathons + Sprint Timeline & Streamlined Core Stack
 */
export function SprintsAndStackSpread() {
  const coreStack = [
    {
      group: "Frontend & UI",
      color: "bg-[#E0F2FE] border-[#0284C7]",
      items: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      group: "Systems & Backend",
      color: "bg-[#FEF3C7] border-[#F59E0B]",
      items: ["Go (Golang)", "Python", "FastAPI", "PostgreSQL"],
    },
    {
      group: "AI, Vision & Infra",
      color: "bg-[#DCFCE7] border-[#16A34A]",
      items: ["PyTorch", "Computer Vision / OpenCV", "Vector DBs", "Docker"],
    },
  ];

  return (
    <div className="relative w-full lg:h-full min-h-0 min-w-0 overflow-hidden">
      <ColorfulGardenSpreadArt className="notebook-parallax-art absolute inset-0 w-full h-full opacity-85 pointer-events-none z-0" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
        {/* Left Page (09): Hackathons & Sprint Cadence */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-2.5 border-b lg:border-b-0 border-black/10"
        >
          <div className="space-y-2.5 w-full">
            <span className="inline-block px-2 py-0.5 rounded bg-[#E9D5FF] font-space text-[10px] font-extrabold uppercase tracking-wider text-[#6B21A8]">
              Hackathons &amp; Sprints
            </span>

            <div className="bg-white/94 backdrop-blur-sm p-3 rounded-xl border border-black/15 shadow-sm space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="font-space font-extrabold text-sm text-[#0F172A] leading-snug">
                  iQOO Hackathon (2026) — RELAY
                </h3>
                <span className="px-2 py-0.5 rounded bg-[#FDE68A] font-space text-[9.5px] font-bold text-[#92400E] shrink-0">
                  Round 1 Pitch
                </span>
              </div>
              <p className="font-space text-[10px] font-bold text-[#0284C7]">
                Full-Stack &amp; AI Builder
              </p>
              <p className="font-inter text-[11px] text-[#334155] leading-snug">
                36-hour build sprint competing in the iQOO Hackathon. Engineered RELAY: sub-150ms vector clustering intelligence engine for technical docs and pitched in qualifying rounds.
              </p>
            </div>

            <div className="bg-white/94 backdrop-blur-sm p-3 rounded-xl border border-black/15 shadow-sm space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="font-space font-extrabold text-sm text-[#0F172A] leading-snug">
                  Smart India Hackathon (2026)
                </h3>
                <span className="px-2 py-0.5 rounded bg-[#BAE6FD] font-space text-[9.5px] font-bold text-[#0C4A6E] shrink-0">
                  Pending
                </span>
              </div>
              <p className="font-space text-[10px] font-bold text-[#0284C7]">
                Systems Lead · NYAY SURAKSHA
              </p>
              <p className="font-inter text-[11px] text-[#334155] leading-snug">
                Submitted official project proposal &amp; architecture for Ministry of Home Affairs / NCRB — tamper-evident custody verification &amp; Next.js portal.
              </p>
            </div>

            <div className="bg-[#FFFDF7]/95 border border-black/15 rounded-lg p-2 flex flex-wrap items-center justify-between gap-1 text-[9.5px] font-space font-bold text-[#334155]">
              <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1]">0h Scope</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E]">12h Engine</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-[#FFE4E6] text-[#9F1239]">24h UI</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#166534]">36h Pitch</span>
            </div>
          </div>

          <div className="mt-auto pt-2 shrink-0 lg:pl-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              09
            </span>
          </div>
        </div>

        {/* Right Page (10): Clean Streamlined Core Stack + Architecture Pairing */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-2.5"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border border-black/15 shadow-sm w-full space-y-2.5">
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-[#A7F3D0] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#065F46] mb-1">
                Core Stack
              </span>
              <h3 className="font-space font-extrabold text-lg xl:text-xl text-[#0F172A] leading-tight">
                Focused Tools I Ship With
              </h3>
            </div>

            <div className="space-y-2">
              {coreStack.map((group) => (
                <div key={group.group}>
                  <div className="font-space text-[9.5px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                    {group.group}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((tech) => (
                      <span
                        key={tech}
                        className={`px-2 py-0.5 rounded-md border ${group.color} font-space text-[11px] font-bold text-[#0F172A]`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/92 backdrop-blur-sm p-3 rounded-xl border border-black/15 w-full shadow-sm space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="font-space text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0F172A]">
                How They Connect
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                className="w-5 h-5 text-[#B45309]/35 shrink-0 pointer-events-none"
                fill="none"
              >
                <circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth="2.2" strokeDasharray="52 8 18 5" />
                <circle cx="19" cy="17.5" r="10.5" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
              </svg>
            </div>
            <p className="font-inter text-[11px] text-[#334155] leading-relaxed">
              <strong>Next.js + Tailwind</strong> interfaces talk to low-latency <strong>Go / FastAPI</strong> services backed by <strong>PostgreSQL, Vector DBs, and PyTorch/OpenCV</strong> pipelines.
            </p>
            <p className="font-mono italic text-[9.5px] text-[#78350F]/75">
              — Sketched over late-night builds &amp; cutting chai in Ahmedabad.
            </p>
          </div>

          <div className="flex justify-end mt-auto pt-2 shrink-0 lg:pr-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              10
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Spread 6 (Pages 11-12): Original Contact Info + Working Contact Form + Close Notebook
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
    <div className="relative w-full lg:h-full min-h-0 min-w-0 overflow-hidden">
      <ColorfulGardenSpreadArt className="notebook-parallax-art absolute inset-0 w-full h-full opacity-90 pointer-events-none z-0" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 w-full lg:h-full min-h-0 min-w-0">
        {/* Left Page (11): Himang's Contact Info + Availability Stamp */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-5 lg:pr-6 xl:py-5 xl:pl-7 xl:pr-8 flex flex-col gap-2.5 border-b lg:border-b-0 border-black/10"
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border border-black/15 shadow-sm w-full space-y-2.5">
            <span className="inline-block px-2 py-0.5 rounded bg-[#FED7AA] font-space text-[9.5px] font-extrabold uppercase tracking-wider text-[#9A3412]">
              Let&apos;s Connect
            </span>
            <h3 className="font-space font-extrabold text-lg xl:text-2xl text-[#0F172A] leading-tight">
              Let&apos;s start designing your project
            </h3>
            <p className="font-inter text-[11.5px] xl:text-xs text-[#334155] leading-relaxed">
              Open to full-time frontend engineering roles, internships, and collaborative zero-to-one builds. Whether you have an opening or want to discuss an idea, reach out anytime!
            </p>

            <div className="space-y-2 pt-0.5 text-xs font-space">
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] min-w-0">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A] text-[11px] truncate min-w-0">
                  <Mail className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span className="truncate">himangpanchal707@gmail.com</span>
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-black/20 hover:bg-[#1E293B] hover:text-white text-[10px] font-bold transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold text-[#334155]">
                <a
                  href="tel:+917426053260"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F1F5F9] border border-black/15 hover:bg-[#FFE4E6]"
                >
                  <Phone className="w-3 h-3 text-[#E11D48]" />
                  +91 7426053260
                </a>
                <ExternalChip href="https://github.com/himang707" bg="bg-[#E0F2FE]">
                  @himang707
                </ExternalChip>
              </div>
            </div>
          </div>

          <div className="bg-white/92 backdrop-blur-sm p-3 rounded-xl border border-black/15 w-full shadow-sm flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="font-space font-extrabold text-[11.5px] text-[#0F172A]">
                Ahmedabad, Gujarat, India
              </div>
              <div className="font-inter text-[10.5px] text-[#475569]">
                IST (UTC+5:30) · Reply within 24h
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#16A34A]/35 font-space font-bold text-[9.5px] text-[#166534] shrink-0">
              Available
            </span>
          </div>

          <div className="mt-auto pt-2 shrink-0 lg:pl-7">
            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              11
            </span>
          </div>
        </div>

        {/* Right Page (12): Lined Notebook Contact Form + Close Notebook Trigger */}
        <div
          data-scrollable="true"
          className="min-w-0 min-h-0 lg:h-full lg:overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:py-4 lg:pl-6 lg:pr-5 xl:py-5 xl:pl-8 xl:pr-7 flex flex-col gap-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white/94 backdrop-blur-sm p-3.5 xl:p-4 rounded-xl border border-black/15 shadow-sm w-full space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-space text-[11px] font-extrabold uppercase tracking-wider text-[#0F172A]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 text-[#64748B] -rotate-12 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                </svg>
                <span>Write a Note</span>
              </span>
              <span className="font-mono italic text-[10px] text-[#64748B]">
                Direct Inbox
              </span>
            </div>

            {status === "sent" || status === "mailto" ? (
              <div className="space-y-2.5 bg-[#DCFCE7] border border-[#4ADE80] rounded-lg p-3">
                <p className="font-space font-extrabold text-sm text-[#0F172A]">
                  {status === "sent" ? "Message sent!" : "Email draft opened"}
                </p>
                <p className="font-inter text-[11px] text-[#1E293B] leading-relaxed">
                  {status === "sent"
                    ? `Thanks ${formData.name}! I'll get back to you promptly at ${formData.email}.`
                    : "Your email client opened pre-filled for himangpanchal707@gmail.com."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setFormData({ name: "", email: "", message: "" });
                  }}
                  className="px-3 py-1 rounded bg-white border border-black/25 font-space text-[11px] font-bold hover:bg-[#0F172A] hover:text-white transition-colors cursor-pointer"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="Your Name (e.g. Alex Rivera)"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-transparent border-b-2 border-[#CBD5E1] focus:border-[#0284C7] py-1 font-inter text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email (alex@company.com)"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-transparent border-b-2 border-[#CBD5E1] focus:border-[#0284C7] py-1 font-inter text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Tell me about the role, product goals, or idea..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-transparent border-b-2 border-[#CBD5E1] focus:border-[#0284C7] py-1 font-inter text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none resize-none transition-colors"
                />

                {status === "error" && errorMsg && (
                  <p className="font-inter text-[11px] text-red-700">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white font-space text-xs font-bold tracking-wide shadow-[3px_3px_0px_#0F172A] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  {status === "sending" ? "Sending..." : "Send Message →"}
                </button>
              </form>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 mt-auto pt-2 shrink-0 lg:pr-7">
            <button
              type="button"
              onClick={onCloseBook}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#1E293B] hover:bg-[#0F172A] text-white font-space text-[11px] font-bold shadow-sm transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Close Notebook →</span>
            </button>

            <span className="font-space font-bold text-[10px] text-[#0F172A] bg-white/92 px-2 py-0.5 rounded border border-black/15">
              12
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
