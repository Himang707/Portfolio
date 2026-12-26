"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Home } from "lucide-react";
import AnimatedHpLogo from "./AnimatedHpLogo";

interface PortfolioLandingProps {
  onEnterNotebook: () => void;
  onEnterRoom: () => void;
}

/**
 * Atmospheric loading & entry chooser giving visitors two direct paths:
 *  1. Open Notebook — enters directly through the Time-Travel vortex illusion
 *  2. Enter 3D Room — explores the interactive 3D study room first
 */
export default function PortfolioLanding({
  onEnterNotebook,
  onEnterRoom,
}: PortfolioLandingProps) {
  const [progress, setProgress] = useState(18);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Smooth decorative warm-up meter; both buttons stay immediately interactive
    const steps = [
      { delay: 140, value: 48 },
      { delay: 320, value: 78 },
      { delay: 540, value: 100 },
    ];
    const timers = steps.map(({ delay, value }) =>
      setTimeout(() => {
        setProgress(value);
        if (value === 100) setReady(true);
      }, delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <main
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center overflow-hidden px-4 py-10 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] select-none"
      style={{
        background:
          "radial-gradient(circle at 50% 38%, #1E2142 0%, #0F1429 48%, #070A16 100%)",
      }}
    >
      {/* Subtle Ambient Portal Rings Echoing the Time-Travel Illusion */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="w-[340px] h-[340px] sm:w-[520px] sm:h-[520px] lg:w-[680px] lg:h-[680px] rounded-full border border-[#FFD166]/15 border-dashed animate-[spin_46s_linear_infinite]" />
        <div className="absolute w-[240px] h-[240px] sm:w-[370px] sm:h-[370px] lg:w-[490px] lg:h-[490px] rounded-full border border-[#38BDF8]/15 animate-[spin_32s_linear_infinite_reverse]" />
        <div
          className="absolute w-[220px] h-[220px] sm:w-[320px] sm:h-[320px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(255,209,102,0.55) 0%, rgba(56,189,248,0.25) 55%, transparent 75%)",
          }}
        />
      </div>

      {/* Center Content */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center gap-6 sm:gap-8">
        {/* Identity Header (Animated Neon HP Logo + Wordmark) */}
        <div className="flex flex-col items-center gap-3.5">
          <AnimatedHpLogo
            variant="full"
            rounded="rounded-3xl"
            float
            priority
            className="w-40 h-40 sm:w-48 sm:h-48 shadow-[0_22px_56px_rgba(0,0,0,0.58)]"
          />

          <h1 className="sr-only">Himang Panchal</h1>
          <p className="font-inter text-xs sm:text-sm text-slate-300/90 max-w-md mx-auto">
            Frontend Developer &amp; AI/ML Enthusiast · Ahmedabad · Rai University &apos;29
          </p>

          {/* Crisp Loading Warm-Up Progress Bar */}
          <div className="w-48 sm:w-56 space-y-1.5 pt-1">
            <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#FFD166] to-[#F59E0B] transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="font-space text-[10px] font-bold uppercase tracking-[0.24em] text-[#FFE8A3]/80">
              {ready ? "Choose Your Entrance" : "Preparing Experience..."}
            </p>
          </div>
        </div>

        {/* Two Clean Entry Options (No Spoiler Descriptions) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
          {/* Option 1: Open Notebook */}
          <button
            type="button"
            onClick={onEnterNotebook}
            className="group relative flex items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#FFFDF7]/95 hover:bg-white border-2 border-[#FFD166] shadow-[0_18px_46px_rgba(0,0,0,0.38)] hover:shadow-[0_22px_54px_rgba(255,209,102,0.22)] hover:-translate-y-1 active:translate-y-0 transition-all duration-200 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-[#FFD166] border border-black/15 flex items-center justify-center text-[#0F172A] shadow-sm shrink-0">
                <BookOpen className="w-5 h-5" />
              </span>
              <h2 className="font-space font-extrabold text-lg sm:text-xl text-[#0F172A] truncate">
                Open Notebook
              </h2>
            </div>
            <ArrowRight className="w-5 h-5 text-[#0F172A] shrink-0 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Option 2: Enter 3D Room */}
          <button
            type="button"
            onClick={onEnterRoom}
            className="group relative flex items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25 hover:border-[#38BDF8]/80 shadow-[0_18px_46px_rgba(0,0,0,0.34)] hover:-translate-y-1 active:translate-y-0 transition-all duration-200 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/50 flex items-center justify-center text-[#7DD3FC] shrink-0">
                <Home className="w-5 h-5" />
              </span>
              <h2 className="font-space font-extrabold text-lg sm:text-xl text-white truncate">
                Enter 3D Room
              </h2>
            </div>
            <ArrowRight className="w-5 h-5 text-[#7DD3FC] shrink-0 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </main>
  );
}
