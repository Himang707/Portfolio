"use client";

import React from "react";
import Image from "next/image";

interface AnimatedHpLogoProps {
  /** "full" includes HIMANG PANCHAL wordmark; "mark" focuses tightly on the neon HP hexagon */
  variant?: "full" | "mark";
  className?: string;
  rounded?: string;
  float?: boolean;
  priority?: boolean;
}

/**
 * Animated neon HP hexagon emblem with rotating violet-cyan border ring,
 * breathing glow halo, subtle diagonal metallic shimmer, and optional gentle float.
 */
export default function AnimatedHpLogo({
  variant = "mark",
  className = "w-9 h-9",
  rounded = "rounded-xl",
  float = false,
  priority = false,
}: AnimatedHpLogoProps) {
  const src = variant === "full" ? "/images/hp-logo.png" : "/images/hp-logo-mark.png";
  const imgSize = variant === "full" ? 240 : 96;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className} ${
        float ? "animate-hp-logo-float" : ""
      }`}
    >
      {/* Breathing neon violet-to-cyan outer glow halo */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[3px] ${rounded} blur-[6px] opacity-70 animate-hp-logo-glow`}
        style={{
          background:
            "linear-gradient(135deg, #A855F7 0%, #6366F1 50%, #38BDF8 100%)",
        }}
      />

      {/* Slowly spinning conic neon rim */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${rounded} p-[1.5px] overflow-hidden`}
      >
        <span
          className="absolute inset-[-60%] animate-hp-logo-spin"
          style={{
            background:
              "conic-gradient(from 0deg, #A855F7, #38BDF8, #C084FC, #0EA5E9, #A855F7)",
          }}
        />
      </span>

      {/* Crisp black interior housing displaying the logo + sweeping light shimmer */}
      <span
        className={`relative z-10 w-[calc(100%-3px)] h-[calc(100%-3px)] ${rounded} bg-black overflow-hidden flex items-center justify-center`}
      >
        <Image
          src={src}
          alt="Himang Panchal HP Logo"
          width={imgSize}
          height={imgSize}
          priority={priority}
          className="w-full h-full object-contain"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-full w-3/4 animate-hp-logo-shimmer"
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
          }}
        />
      </span>
    </span>
  );
}
