"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import {
  NOTEBOOK_SPREADS,
  IntroSpread,
  AboutSpread,
  SystemsSpread,
  ProjectsSpread,
  SprintsAndStackSpread,
  ContactSpread,
} from "./NotebookSpreads";
import {
  DeskFlatLayProps,
  ClosedFrontCover,
  ClosedBackCover,
} from "./NotebookDeskScene";

const TOTAL_SPREADS = NOTEBOOK_SPREADS.length;
const CLOSED_FRONT = -1;
const CLOSED_BACK = TOTAL_SPREADS;
const PAGE_FLIP_MS = 780;
const CASCADE_FLIP_MS = 320;
const CURVE_STRIPS = 6;

interface NotebookPortfolioProps {
  onBackToRoom?: () => void;
  autoOpenOnMount?: boolean;
}

function CurvedPageStrip({
  index,
  dir,
  durationMs,
  fromNode,
  toNode,
}: {
  index: number;
  dir: 1 | -1;
  durationMs: number;
  fromNode: React.ReactNode;
  toNode: React.ReactNode;
}) {
  const isRoot = index === 0;
  const isLast = index === CURVE_STRIPS - 1;
  // Root sits inside full 2-page spread (inset-0), so 1 page = 50% width!
  const stripWidthPct = 50 / CURVE_STRIPS;

  // Front & back horizontal slice positions (mirrored cleanly on back face after 180° turn)
  const frontSliceIdx = dir === 1 ? index : CURVE_STRIPS - 1 - index;
  const backSliceIdx = dir === 1 ? CURVE_STRIPS - 1 - index : index;

  // Progressive crest lighting intensity along the flexible sheet
  const shadeStrength = 0.04 + (index / (CURVE_STRIPS - 1)) * 0.1;

  const animClass =
    dir === 1
      ? isRoot
        ? "animate-curve-root-next"
        : "animate-curve-seg-next"
      : isRoot
      ? "animate-curve-root-prev"
      : "animate-curve-seg-prev";

  const positionStyle: React.CSSProperties =
    dir === 1
      ? {
          left: isRoot ? "50%" : "100%",
          width: isRoot ? `${stripWidthPct}%` : "100%",
          transformOrigin: "left center",
        }
      : {
          right: isRoot ? "50%" : "100%",
          width: isRoot ? `${stripWidthPct}%` : "100%",
          transformOrigin: "right center",
        };

  return (
    <div
      style={{
        ...positionStyle,
        transformStyle: "preserve-3d",
        animationDuration: `${durationMs}ms`,
        willChange: "transform",
      }}
      className={`absolute inset-y-0 ${animClass} ${isRoot ? "z-40" : ""}`}
    >
      {/* Front Face Slice (+1px overlap eliminates subpixel cracks between curving segments) */}
      <div
        style={{ backfaceVisibility: "hidden" }}
        className={`absolute inset-y-0 left-0 w-[calc(100%+1px)] overflow-hidden bg-[#FFFDF7] ${
          isLast
            ? dir === 1
              ? "border-r border-[#D6CEBF]"
              : "border-l border-[#D6CEBF]"
            : ""
        }`}
      >
        <div
          style={{
            width: `${CURVE_STRIPS * 100}%`,
            left: `-${frontSliceIdx * 100}%`,
          }}
          className="absolute inset-y-0"
        >
          <RuledPaperBackdrop side={dir === 1 ? "right" : "left"} />
          <div
            className={`relative z-10 w-[200%] h-full ${
              dir === 1 ? "-translate-x-1/2" : ""
            }`}
          >
            {fromNode}
          </div>
        </div>
        {/* Cylindrical highlight/shadow rolling across each bent segment */}
        <div
          aria-hidden="true"
          style={{
            animationDuration: `${durationMs}ms`,
            background:
              dir === 1
                ? `linear-gradient(90deg, rgba(15,23,42,${shadeStrength}) 0%, rgba(255,255,255,0.28) 55%, rgba(15,23,42,${shadeStrength * 0.45}) 100%)`
                : `linear-gradient(270deg, rgba(15,23,42,${shadeStrength}) 0%, rgba(255,255,255,0.28) 55%, rgba(15,23,42,${shadeStrength * 0.45}) 100%)`,
          }}
          className="absolute inset-0 pointer-events-none z-20 animate-page-flip-sheen"
        />
      </div>

      {/* Back Face Slice (rotated 180deg, mirrored horizontal index reads cleanly left-to-right!) */}
      <div
        style={{
          backfaceVisibility: "hidden",
          transform: "rotateY(180deg)",
        }}
        className={`absolute inset-y-0 left-0 w-[calc(100%+1px)] overflow-hidden bg-[#FFFDF7] ${
          isLast
            ? dir === 1
              ? "border-l border-[#D6CEBF]"
              : "border-r border-[#D6CEBF]"
            : ""
        }`}
      >
        <div
          style={{
            width: `${CURVE_STRIPS * 100}%`,
            left: `-${backSliceIdx * 100}%`,
          }}
          className="absolute inset-y-0"
        >
          <RuledPaperBackdrop side={dir === 1 ? "left" : "right"} />
          <div
            className={`relative z-10 w-[200%] h-full ${
              dir === 1 ? "" : "-translate-x-1/2"
            }`}
          >
            {toNode}
          </div>
        </div>
        <div
          aria-hidden="true"
          style={{
            animationDuration: `${durationMs}ms`,
            background:
              dir === 1
                ? `linear-gradient(270deg, rgba(15,23,42,${shadeStrength}) 0%, rgba(255,255,255,0.24) 55%, rgba(15,23,42,${shadeStrength * 0.45}) 100%)`
                : `linear-gradient(90deg, rgba(15,23,42,${shadeStrength}) 0%, rgba(255,255,255,0.24) 55%, rgba(15,23,42,${shadeStrength * 0.45}) 100%)`,
          }}
          className="absolute inset-0 pointer-events-none z-20 animate-page-flip-sheen"
        />
      </div>

      {/* Nest next curved paper strip seamlessly onto outer edge */}
      {!isLast && (
        <CurvedPageStrip
          index={index + 1}
          dir={dir}
          durationMs={durationMs}
          fromNode={fromNode}
          toNode={toNode}
        />
      )}
    </div>
  );
}

function RuledPaperBackdrop({ side }: { side: "left" | "right" | "both" }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, transparent 0px, transparent 31px, rgba(59, 130, 246, 0.08) 31px, rgba(59, 130, 246, 0.08) 32px)",
        }}
      />
      {(side === "left" || side === "both") && (
        <div
          aria-hidden="true"
          className="block absolute inset-y-0 left-4 sm:left-6 lg:left-[7%] w-px bg-[#FB7185]/20 pointer-events-none"
        />
      )}
      {(side === "right" || side === "both") && (
        <div
          aria-hidden="true"
          className={`hidden lg:block absolute inset-y-0 ${
            side === "both" ? "left-[57%]" : "left-[14%]"
          } w-px bg-[#FB7185]/20 pointer-events-none`}
        />
      )}
    </>
  );
}

/**
 * Stationary flat hardcover notebook portfolio with 3D page-only turning around
 * the center spine (the outer book frame and covers never tilt or rotate in 3D).
 * Each page scrolls independently on desktop so details never overlap the spine,
 * seam, page numbers, or neighboring cards.
 */
export default function NotebookPortfolio({
  onBackToRoom,
  autoOpenOnMount = false,
}: NotebookPortfolioProps) {
  const [step, setStep] = useState<number>(CLOSED_FRONT);
  const [flipState, setFlipState] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
    durationMs: number;
  } | null>(null);
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFlipTimer = useCallback(() => {
    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearFlipTimer, [clearFlipTimer]);

  const cascadeSpreads = useCallback(
    (startSpread: number, targetSpread: number) => {
      const stepNext = (current: number) => {
        if (current === targetSpread) {
          setFlipState(null);
          return;
        }
        const dir: 1 | -1 = targetSpread > current ? 1 : -1;
        const next = current + dir;
        setFlipState({ from: current, to: next, dir, durationMs: CASCADE_FLIP_MS });
        setStep(next);
        flipTimerRef.current = setTimeout(() => {
          stepNext(next);
        }, CASCADE_FLIP_MS);
      };
      stepNext(startSpread);
    },
    []
  );

  const goStep = useCallback(
    (nextStep: number) => {
      if (nextStep < CLOSED_FRONT || nextStep > CLOSED_BACK || nextStep === step) return;
      clearFlipTimer();

      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Opening/closing between cover and book stays completely flat/stationary (pages only flip in 3D!)
      if (
        nextStep === CLOSED_FRONT ||
        nextStep === CLOSED_BACK ||
        step === CLOSED_FRONT ||
        step === CLOSED_BACK ||
        !isDesktop ||
        reducedMotion
      ) {
        setFlipState(null);
        setStep(nextStep);
        return;
      }

      // 3D flip ONLY for the inner paper pages around the fixed center spine
      const distance = Math.abs(nextStep - step);
      if (distance <= 1) {
        const dir: 1 | -1 = nextStep > step ? 1 : -1;
        setFlipState({ from: step, to: nextStep, dir, durationMs: PAGE_FLIP_MS });
        setStep(nextStep);
        flipTimerRef.current = setTimeout(() => {
          setFlipState(null);
        }, PAGE_FLIP_MS);
      } else {
        cascadeSpreads(step, nextStep);
      }
    },
    [step, clearFlipTimer, cascadeSpreads]
  );

  const openBookTo = useCallback(
    (targetSpread: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, targetSpread));
      goStep(clamped);
    },
    [goStep]
  );

  const goNext = useCallback(() => goStep(step + 1), [step, goStep]);
  const goPrev = useCallback(() => goStep(step - 1), [step, goStep]);

  const didAutoOpenRef = useRef(false);
  useEffect(() => {
    if (!autoOpenOnMount || didAutoOpenRef.current) return;
    didAutoOpenRef.current = true;
    setStep(0);
  }, [autoOpenOnMount]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goStep(CLOSED_FRONT);
      } else if (e.key === "End") {
        e.preventDefault();
        goStep(CLOSED_BACK);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, goStep]);

  // Debounced desktop wheel / trackpad gesture for switching spreads
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;
      const target = e.target as HTMLElement | null;
      if (target?.tagName === "TEXTAREA") return;

      const scrollable = target?.closest("[data-scrollable='true']") as HTMLElement | null;
      if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 6) {
        const atTop = scrollable.scrollTop <= 1;
        const atBottom =
          scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 2;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) {
          return;
        }
      }

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 28) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 420) return;
      wheelLockRef.current = now;

      if (delta > 0) goNext();
      else goPrev();
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const renderSpreadByIdx = (idx: number) => {
    switch (idx) {
      case 0:
        return <IntroSpread onNext={goNext} onJumpTo={openBookTo} />;
      case 1:
        return <AboutSpread />;
      case 2:
        return <SystemsSpread />;
      case 3:
        return <ProjectsSpread />;
      case 4:
        return <SprintsAndStackSpread />;
      case 5:
        return <ContactSpread onCloseBook={() => goStep(CLOSED_BACK)} />;
      default:
        return <IntroSpread onNext={goNext} onJumpTo={openBookTo} />;
    }
  };

  const isClosed = step === CLOSED_FRONT || step === CLOSED_BACK;
  const activeSpreadMeta =
    step >= 0 && step < TOTAL_SPREADS ? NOTEBOOK_SPREADS[step] : null;

  return (
    <div
      className="relative min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col justify-between p-2 sm:p-3 lg:p-5 pb-[max(0.65rem,env(safe-area-inset-bottom))] lg:overflow-hidden select-none sm:select-auto"
      style={{
        background:
          "radial-gradient(circle at 50% 35%, #EFE6D8 0%, #DFD3C0 58%, #CFC0AA 100%)",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {isClosed && <DeskFlatLayProps />}

      {/* Mobile Colorful Divider Tab Strip */}
      {!isClosed && (
        <nav
          aria-label="Notebook divider tabs"
          className="relative z-20 flex lg:hidden items-center gap-1.5 overflow-x-auto pb-2 px-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => goStep(CLOSED_FRONT)}
            className="shrink-0 px-2.5 py-1.5 rounded-t-md border border-black/25 bg-[#1E293B] text-white font-space text-[11px] font-bold cursor-pointer"
          >
            Cover
          </button>
          {NOTEBOOK_SPREADS.map((tab, idx) => {
            const active = idx === step;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openBookTo(idx)}
                style={{ backgroundColor: tab.tabColor, color: tab.tabText }}
                className={`shrink-0 px-3 py-1.5 rounded-t-md border border-black/25 font-space text-[11px] font-extrabold cursor-pointer ${
                  active ? "shadow-md ring-2 ring-[#0F172A]" : "opacity-80"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Center Stage: Flat Hardcover Notebook */}
      <div className="relative z-20 flex-1 min-h-0 flex items-center justify-center">
        {step === CLOSED_FRONT ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full h-full lg:w-[460px] xl:w-[490px] lg:h-[min(78dvh,650px)]">
              <ClosedFrontCover
                onOpen={() => openBookTo(0)}
                onJumpTo={openBookTo}
                isOpening={false}
              />
            </div>
          </div>
        ) : step === CLOSED_BACK ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full h-full lg:w-[460px] xl:w-[490px] lg:h-[min(78dvh,650px)]">
              <ClosedBackCover
                onReopen={() => openBookTo(TOTAL_SPREADS - 1)}
                onRestart={() => goStep(CLOSED_FRONT)}
              />
            </div>
          </div>
        ) : (
          <div className="relative w-full max-w-2xl lg:max-w-none lg:w-[880px] xl:w-[980px] h-full lg:h-[min(78dvh,650px)] flex items-stretch">
            {/* Protruding Index Divider Tabs along Right Edge (Desktop) */}
            <nav
              aria-label="Notebook divider tabs"
              className="hidden lg:flex flex-col justify-center gap-2.5 absolute top-0 bottom-0 left-[calc(100%-6px)] z-10 py-6"
            >
              {NOTEBOOK_SPREADS.map((tab, idx) => {
                const active = idx === step;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => openBookTo(idx)}
                    style={{
                      backgroundColor: tab.tabColor,
                      color: tab.tabText,
                    }}
                    className={`flex items-center justify-between pl-3.5 pr-3 py-2 rounded-r-lg border-y border-r border-black/20 font-space text-xs font-extrabold whitespace-nowrap shadow-[3px_3px_0px_rgba(15,23,42,0.18)] transition-transform cursor-pointer ${
                      active
                        ? "w-28 translate-x-1 shadow-[4px_4px_0px_rgba(15,23,42,0.28)] z-20"
                        : "w-24 opacity-90 hover:opacity-100 hover:translate-x-1"
                    }`}
                  >
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Outer Hardcover Book Frame */}
            <div className="relative z-20 w-full h-full p-1.5 sm:p-2 lg:p-3 flex flex-col bg-[#1E293B] rounded-[12px] shadow-[0_20px_50px_rgba(15,23,42,0.28),0_4px_14px_rgba(15,23,42,0.16)] border border-black/30">
              {/* Hardcover Inner Spine Band */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-[#0F172A] pointer-events-none"
              />

              <div className="relative flex-1 min-h-0 flex items-stretch">
                {/* Left Stacked Pages Edge */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block w-2 lg:w-3 shrink-0 rounded-l-[3px] border-y border-l border-[#CBD5E1]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #FDFBF5 0px, #E6DEC8 1.5px, #FAF7EE 3px)",
                  }}
                />

                {/* Paper Spread Stage: Stationary book frame, 3D perspective strictly for turning inner pages */}
                <div
                  style={{ perspective: "2200px" }}
                  className="relative flex-1 min-h-0 bg-[#FFFDF7] rounded-[3px] border border-black/15"
                >
                  {flipState ? (
                    /* Base Stationary Left & Right Half Pages Underneath Turning Leaf */
                    <div className="hidden lg:grid grid-cols-2 w-full h-full rounded-[3px] overflow-hidden bg-[#FFFDF7]">
                      <div className="relative overflow-hidden bg-[#FFFDF7]">
                        <RuledPaperBackdrop side="left" />
                        <div className="relative z-10 w-[200%] h-full">
                          {renderSpreadByIdx(
                            flipState.dir === 1 ? flipState.from : flipState.to
                          )}
                        </div>
                      </div>
                      <div className="relative overflow-hidden bg-[#FFFDF7]">
                        <RuledPaperBackdrop side="right" />
                        <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                          {renderSpreadByIdx(
                            flipState.dir === 1 ? flipState.to : flipState.from
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Resting Active Spread (Fixed seam & corners; independent page scroll inside!) */
                    <div className="relative w-full h-full overflow-hidden rounded-[3px]">
                      <RuledPaperBackdrop side="both" />
                      <div
                        key={step}
                        className="relative z-10 w-full h-full overflow-y-auto lg:overflow-hidden"
                      >
                        {renderSpreadByIdx(step)}
                      </div>
                    </div>
                  )}

                  {/* REAL 3D SMOOTH CURVED PAGE LEAF (6 Nested Strips; Book Frame Stays Still!) */}
                  {flipState && (
                    <>
                      {/* Dynamic cast shadow sweeping over opposite page */}
                      <div
                        aria-hidden="true"
                        style={{ animationDuration: `${flipState.durationMs}ms` }}
                        className={`hidden lg:block absolute inset-y-0 ${
                          flipState.dir === 1 ? "left-0" : "left-1/2"
                        } w-1/2 bg-[#0F172A] pointer-events-none z-20 animate-page-flip-shadow`}
                      />

                      <div
                        key={`${flipState.from}-${flipState.to}-${flipState.dir}`}
                        style={{ transformStyle: "preserve-3d" }}
                        className="hidden lg:block absolute inset-0 pointer-events-none z-40"
                      >
                        <CurvedPageStrip
                          index={0}
                          dir={flipState.dir}
                          durationMs={flipState.durationMs}
                          fromNode={renderSpreadByIdx(flipState.from)}
                          toNode={renderSpreadByIdx(flipState.to)}
                        />
                      </div>
                    </>
                  )}

                  {/* Subtle Center Gutter Shading */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-0 w-1/2 pointer-events-none z-20"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(15,23,42,0.04) 0%, rgba(255,255,255,0) 14%, rgba(255,255,255,0.2) 78%, rgba(15,23,42,0.08) 96%, rgba(15,23,42,0.18) 100%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 right-0 w-1/2 pointer-events-none z-20"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.08) 4%, rgba(255,255,255,0.2) 22%, rgba(255,255,255,0) 86%, rgba(15,23,42,0.04) 100%)",
                    }}
                  />

                  {/* Stitched Thread Spine Seam */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:flex flex-col justify-evenly items-center absolute inset-y-6 left-1/2 -translate-x-1/2 w-2 pointer-events-none z-30"
                  >
                    {[0, 1, 2, 3, 4, 5].map((stitch) => (
                      <span
                        key={stitch}
                        className="w-[2px] h-5 rounded-full bg-[#334155]/45 shadow-sm"
                      />
                    ))}
                  </div>

                  {/* Outer Edge Click Strips */}
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous spread"
                    title="Previous page (←)"
                    className="hidden lg:flex items-center justify-start pl-1.5 absolute inset-y-0 left-0 w-7 z-30 opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-r from-[#0F172A]/10 to-transparent cursor-w-resize"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#0F172A]" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next spread"
                    title="Next page (→)"
                    className="hidden lg:flex items-center justify-end pr-1.5 absolute inset-y-0 right-0 w-7 z-30 opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-l from-[#0F172A]/10 to-transparent cursor-e-resize"
                  >
                    <ChevronRight className="w-5 h-5 text-[#0F172A]" />
                  </button>

                  {/* Corner Turn Triggers */}
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Turn back one spread"
                    title="Turn back (←)"
                    className="hidden lg:block group/curl-left absolute bottom-0 left-0 w-8 h-8 z-40 cursor-pointer"
                  >
                    <span className="block w-full h-full page-curl-left transition-transform duration-150 group-hover/curl-left:scale-110" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Turn forward one spread"
                    title="Turn next (→)"
                    className="hidden lg:block group/curl-right absolute bottom-0 right-0 w-8 h-8 z-40 cursor-pointer"
                  >
                    <span className="block w-full h-full page-curl-right transition-transform duration-150 group-hover/curl-right:scale-110" />
                  </button>
                </div>

                {/* Right Stacked Pages Edge */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block w-2 lg:w-3 shrink-0 rounded-r-[3px] border-y border-r border-[#CBD5E1]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #FAF7EE 0px, #E6DEC8 1.5px, #FDFBF5 3px)",
                  }}
                />
              </div>

              {/* Bottom Stacked Pages Thickness Strip */}
              <div
                aria-hidden="true"
                className="hidden sm:block mx-2 lg:mx-3 h-1.5 rounded-b-[2px] border-x border-b border-[#CBD5E1]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(180deg, #FDFBF5 0px, #E4DCC8 1.5px, #FAF7EE 3px)",
                }}
              />

              {/* Hanging Coral Ribbon Bookmark */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute -bottom-5 left-1/2 -translate-x-1/2 w-5 h-7 bg-[#E11D48] shadow-md z-10 pointer-events-none"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Desk Controls Strip */}
      <footer className="relative z-30 pt-2.5 lg:pt-3 max-w-[980px] mx-auto w-full flex flex-wrap items-center justify-between gap-2 px-1 shrink-0">
        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
          {onBackToRoom && (
            <button
              type="button"
              onClick={onBackToRoom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 lg:py-1 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white font-space text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>3D Room</span>
            </button>
          )}

          <button
            type="button"
            onClick={goPrev}
            disabled={step === CLOSED_FRONT}
            className="inline-flex items-center gap-1 px-3 py-1.5 lg:py-1 rounded-md bg-white border border-[#1E293B]/25 hover:bg-[#1E293B] hover:text-white disabled:opacity-40 disabled:pointer-events-none font-space text-xs font-bold text-[#0F172A] shadow-sm transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {activeSpreadMeta ? (
            <span
              style={{
                backgroundColor: activeSpreadMeta.tabColor,
                color: activeSpreadMeta.tabText,
              }}
              className="px-2.5 sm:px-3 py-1.5 lg:py-1 rounded-md border border-black/20 font-space text-xs font-extrabold shadow-sm"
            >
              Pages {activeSpreadMeta.folio} · {step + 1}/{TOTAL_SPREADS}
            </span>
          ) : (
            <span className="px-2.5 sm:px-3 py-1.5 lg:py-1 rounded-md border border-black/20 bg-[#1E293B] text-white font-space text-xs font-extrabold shadow-sm">
              {step === CLOSED_FRONT ? "Front Cover" : "Back Cover"}
            </span>
          )}

          <button
            type="button"
            onClick={goNext}
            disabled={step === CLOSED_BACK}
            className="inline-flex items-center gap-1 px-3 py-1.5 lg:py-1 rounded-md bg-white border border-[#1E293B]/25 hover:bg-[#1E293B] hover:text-white disabled:opacity-40 disabled:pointer-events-none font-space text-xs font-bold text-[#0F172A] shadow-sm transition-colors cursor-pointer"
          >
            <span>
              {step === CLOSED_FRONT
                ? "Open"
                : step === TOTAL_SPREADS - 1
                ? "Close"
                : "Next"}
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {!isClosed ? (
            <button
              type="button"
              onClick={() => goStep(CLOSED_BACK)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/85 hover:bg-[#1E293B] hover:text-white border border-[#1E293B]/20 font-space text-[11px] font-bold text-[#334155] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3 h-3" />
              <span>Close Book</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openBookTo(0)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFD166] hover:bg-[#FDE047] border border-black/20 font-space text-[11px] font-extrabold text-[#0F172A] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3 h-3" />
              <span>Open Book</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div
            className="hidden sm:flex items-center gap-1.5"
            role="tablist"
            aria-label="Notebook steps"
          >
            <button
              type="button"
              role="tab"
              aria-selected={step === CLOSED_FRONT}
              aria-label="Front Cover"
              onClick={() => goStep(CLOSED_FRONT)}
              className={`h-2 rounded-full border border-black/25 transition-all cursor-pointer ${
                step === CLOSED_FRONT ? "w-5 bg-[#1E293B]" : "w-2 bg-white/80 hover:bg-white"
              }`}
            />
            {NOTEBOOK_SPREADS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={step === idx}
                aria-label={`Go to ${s.label}`}
                onClick={() => openBookTo(idx)}
                style={step === idx ? { backgroundColor: s.tabColor } : undefined}
                className={`h-2 rounded-full border border-black/20 transition-all cursor-pointer ${
                  step === idx ? "w-6" : "w-2 bg-white/80 hover:bg-white"
                }`}
              />
            ))}
            <button
              type="button"
              role="tab"
              aria-selected={step === CLOSED_BACK}
              aria-label="Back Cover"
              onClick={() => goStep(CLOSED_BACK)}
              className={`h-2 rounded-full border border-black/25 transition-all cursor-pointer ${
                step === CLOSED_BACK ? "w-5 bg-[#1E293B]" : "w-2 bg-white/80 hover:bg-white"
              }`}
            />
          </div>

          <span className="hidden lg:inline font-inter text-[11px] font-medium text-[#473E34]">
            ← → keys, scroll, or divider tabs
          </span>
        </div>
      </footer>
    </div>
  );
}
