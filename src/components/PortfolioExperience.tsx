"use client";

import React, { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import NotebookPortfolio from "./notebook/NotebookPortfolio";
import AnimatedHpLogo from "./AnimatedHpLogo";

const TechStudyRoom = dynamic(() => import("./room/TechStudyRoom"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#0F1429] text-white gap-4">
      <AnimatedHpLogo
        variant="mark"
        rounded="rounded-xl"
        float
        priority
        className="w-12 h-12 shadow-[0_10px_28px_rgba(168,85,247,0.35)]"
      />
      <p className="font-space text-xs uppercase tracking-[0.22em] text-amber-100/80">
        Loading 3D Study Room...
      </p>
    </div>
  ),
});

export default function PortfolioExperience() {
  const [view, setView] = useState<"room" | "notebook">("room");

  const handleOpenNotebook = useCallback(() => {
    setView("notebook");
  }, []);

  const handleEnterRoom = useCallback(() => {
    setView("room");
  }, []);

  if (view === "notebook") {
    return <NotebookPortfolio onBackToRoom={handleEnterRoom} />;
  }

  return <TechStudyRoom onOpenNotebook={handleOpenNotebook} />;
}
