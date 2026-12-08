"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import NotebookPortfolio from "./notebook/NotebookPortfolio";

const TechStudyRoom = dynamic(() => import("./room/TechStudyRoom"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#2D2138] text-white gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#FFD166] border-t-transparent animate-spin" />
      <p className="font-space text-xs uppercase tracking-[0.22em] text-amber-100/80">
        Loading 3D Study Room...
      </p>
    </div>
  ),
});

export default function PortfolioExperience() {
  const [view, setView] = useState<"room" | "notebook">("room");

  if (view === "notebook") {
    return <NotebookPortfolio onBackToRoom={() => setView("room")} />;
  }

  return <TechStudyRoom onOpenNotebook={() => setView("notebook")} />;
}
