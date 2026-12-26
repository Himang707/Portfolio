"use client";

import React, { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import NotebookPortfolio from "./notebook/NotebookPortfolio";
import PortfolioLanding from "./PortfolioLanding";
import TimeTravelPortal from "./TimeTravelPortal";
import AnimatedHpLogo from "./AnimatedHpLogo";

const TechStudyRoom = dynamic(() => import("./room/TechStudyRoom"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#0F1429] text-white gap-4">
      <AnimatedHpLogo
        variant="mark"
        rounded="rounded-2xl"
        float
        priority
        className="w-16 h-16 shadow-[0_12px_36px_rgba(168,85,247,0.35)]"
      />
      <p className="font-space text-xs uppercase tracking-[0.22em] text-amber-100/80">
        Loading 3D Study Room...
      </p>
    </div>
  ),
});

export default function PortfolioExperience() {
  const [view, setView] = useState<"landing" | "room" | "notebook">("landing");
  const [traveling, setTraveling] = useState(false);

  const handleOpenNotebook = useCallback(() => {
    setTraveling((prev) => (prev ? prev : true));
  }, []);

  const handleEnterRoom = useCallback(() => {
    setTraveling(false);
    setView("room");
  }, []);

  const handlePortalMidpoint = useCallback(() => {
    setView("notebook");
  }, []);

  const handlePortalComplete = useCallback(() => {
    setTraveling(false);
  }, []);

  return (
    <div className="relative w-full min-h-[100dvh]">
      {view === "landing" ? (
        <PortfolioLanding
          onEnterNotebook={handleOpenNotebook}
          onEnterRoom={handleEnterRoom}
        />
      ) : view === "notebook" ? (
        <NotebookPortfolio onBackToRoom={handleEnterRoom} />
      ) : (
        <TechStudyRoom onOpenNotebook={handleOpenNotebook} />
      )}

      {traveling && (
        <TimeTravelPortal
          onMidpoint={handlePortalMidpoint}
          onComplete={handlePortalComplete}
        />
      )}
    </div>
  );
}
