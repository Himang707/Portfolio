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
  FrontCoverFace,
  BackCoverFace,
} from "./NotebookDeskScene";

const TOTAL_SPREADS = NOTEBOOK_SPREADS.length;
const CLOSED_FRONT = -1;
const CLOSED_BACK = TOTAL_SPREADS;
const COVER_OPEN_MS = 700;
const FLYLEAF_OPEN_MS = 560;
const COVER_CLOSE_MS = 680;
const MOBILE_OPEN_MS = 500;
const PAGE_FLIP_MS = 540;
const MULTI_JUMP_FLIP_MS = 560;

type CoverPhase =
  | "opening-front"
  | "opening-flyleaf"
  | "closing-front"
  | "closing-back"
  | "opening-back"
  | null;

/** Warm archival cotton endpaper inside the hardcover board */
function InsideCoverEndpaper({ side }: { side: "left" | "right" }) {
  return (
    <div
      className={`relative w-full h-full bg-[#EEE9DC] flex flex-col items-center justify-center p-6 sm:p-8 select-none ${
        side === "left"
          ? "border-r border-[#2C2824]/20"
          : "border-l border-[#2C2824]/20"
      }`}
      style={{
        backgroundImage:
          "linear-gradient(rgba(44,40,36,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(44,40,36,0.055) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="w-full h-full border border-[#2C2824]/20 flex flex-col items-center justify-center gap-2 text-center p-4">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.28em] text-[#5C554C]">
          Ex Libris
        </span>
        <span className="w-10 h-px bg-[#2C2824]/35" />
        <span className="font-serif font-bold text-sm tracking-[0.04em] text-[#22201C]">
          Himang Panchal
        </span>
        <span className="font-serif italic text-[10.5px] text-[#6A6258]">
          Edition 2026
        </span>
      </div>
    </div>
  );
}

/** First warm ivory flyleaf page that peels open after the cover */
function TitleFlyleafPage() {
  return (
    <div className="relative w-full h-full bg-[#F9F7F1] flex flex-col items-center justify-center p-6 sm:p-8 text-center select-none">
      <div className="px-8 py-10 space-y-3 max-w-[280px] w-full">
        <span className="font-serif italic text-[11px] tracking-[0.14em] text-[#6B655D] block">
          Field Notebook · Vol. 04
        </span>
        <div className="w-10 h-px bg-[#2C2824]/30 mx-auto" />
        <h2 className="font-serif font-bold text-2xl sm:text-3xl tracking-tight text-[#22201C] leading-tight pt-1">
          Himang Panchal
        </h2>
        <p className="font-serif italic text-[12px] text-[#4A453F] leading-relaxed">
          Frontend Developer &amp; AI/ML Enthusiast
        </p>
        <div className="w-10 h-px bg-[#2C2824]/30 mx-auto" />
        <p className="font-mono text-[9.5px] text-[#6B655D]">
          Ahmedabad · Rai University &apos;29
        </p>
      </div>
    </div>
  );
}

interface NotebookPortfolioProps {
  onBackToRoom?: () => void;
  autoOpenOnMount?: boolean;
}

/**
 * Single GPU-composited double-sided turning leaf:
 * Renders each half-page ONCE (2 full spreads total instead of 10!),
 * eliminating nested preserve-3d strip overdraw for locked 60/120fps inner flips.
 */
function SingleCurvedPageLeaf({
  dir,
  durationMs,
  fromNode,
  toNode,
  multiSheet = false,
  onDone,
}: {
  dir: 1 | -1;
  durationMs: number;
  fromNode: React.ReactNode;
  toNode: React.ReactNode;
  multiSheet?: boolean;
  onDone?: () => void;
}) {
  const isNext = dir === 1;
  return (
    <div
      style={{
        left: isNext ? "50%" : "0%",
        width: "50%",
        transformOrigin: isNext ? "left center" : "right center",
        transformStyle: "preserve-3d",
        animationDuration: `${durationMs}ms`,
        willChange: "transform",
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) onDone?.();
      }}
      className={`hidden lg:block absolute inset-y-0 z-40 pointer-events-none ${
        isNext ? "animate-single-page-next" : "animate-single-page-prev"
      }`}
    >
      {/* Subtle Fanned Sheet Stack Edge for Multi-Tab Jumps (Pure CSS, Zero Extra DOM Trees!) */}
      {multiSheet && (
        <div
          aria-hidden="true"
          className={`absolute inset-y-[3px] w-[5px] bg-[#E8DFCB] ${
            isNext
              ? "-right-[5px] border-r border-y border-[#C7BCA6]"
              : "-left-[5px] border-l border-y border-[#C7BCA6]"
          }`}
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #FDFBF5 0px, #E2D9C5 1.5px, #FAF7EE 3px)",
            transform: "translateZ(-1px)",
          }}
        />
      )}

      {/* Front Face (Leaving Half) */}
      <div
        style={{
          backfaceVisibility: "hidden",
          contain: "layout style paint",
          transform: "translateZ(0.2px)",
        }}
        className={`absolute inset-0 overflow-hidden bg-[#F9F7F1] ${
          isNext ? "border-r border-[#D6CEBF]" : "border-l border-[#D6CEBF]"
        }`}
      >
        <RuledPaperBackdrop side={isNext ? "right" : "left"} />
        <div
          className={`relative z-10 w-[200%] h-full ${
            isNext ? "-translate-x-1/2" : ""
          }`}
        >
          {fromNode}
        </div>
        {/* Compositor-only moving fold shadow/light crest */}
        <div
          aria-hidden="true"
          style={{
            animationDuration: `${durationMs}ms`,
            background: isNext
              ? "linear-gradient(90deg, rgba(15,23,42,0.16) 0%, rgba(255,255,255,0.22) 48%, rgba(15,23,42,0.12) 100%)"
              : "linear-gradient(270deg, rgba(15,23,42,0.16) 0%, rgba(255,255,255,0.22) 48%, rgba(15,23,42,0.12) 100%)",
          }}
          className="absolute inset-0 pointer-events-none z-20 animate-page-flip-sheen"
        />
      </div>

      {/* Back Face (Arriving Half — rotated 180° so it reads cleanly left-to-right on landing) */}
      <div
        style={{
          backfaceVisibility: "hidden",
          contain: "layout style paint",
          transform: "rotateY(180deg) translateZ(0.2px)",
        }}
        className={`absolute inset-0 overflow-hidden bg-[#F9F7F1] ${
          isNext ? "border-l border-[#D6CEBF]" : "border-r border-[#D6CEBF]"
        }`}
      >
        <RuledPaperBackdrop side={isNext ? "left" : "right"} />
        <div
          className={`relative z-10 w-[200%] h-full ${
            isNext ? "" : "-translate-x-1/2"
          }`}
        >
          {toNode}
        </div>
        <div
          aria-hidden="true"
          style={{
            animationDuration: `${durationMs}ms`,
            background: isNext
              ? "linear-gradient(270deg, rgba(15,23,42,0.16) 0%, rgba(255,255,255,0.18) 48%, rgba(15,23,42,0.10) 100%)"
              : "linear-gradient(90deg, rgba(15,23,42,0.16) 0%, rgba(255,255,255,0.18) 48%, rgba(15,23,42,0.10) 100%)",
          }}
          className="absolute inset-0 pointer-events-none z-20 animate-page-flip-sheen"
        />
      </div>
    </div>
  );
}

/**
 * Natural warm ivory cotton paper (#F9F7F1) with classic left vertical margin line.
 * Horizontal ruled lines live strictly inside RuledParagraph & textarea locked to 28px.
 */
function RuledPaperBackdrop({ side }: { side: "left" | "right" | "both" }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[#F9F7F1]"
      />
      {(side === "left" || side === "both") && (
        <div
          aria-hidden="true"
          className="block absolute inset-y-0 left-3.5 sm:left-4 lg:left-5 w-px bg-[#9E0B26]/14 pointer-events-none"
        />
      )}
      {(side === "right" || side === "both") && (
        <div
          aria-hidden="true"
          className={`hidden lg:block absolute inset-y-0 ${
            side === "both" ? "left-[calc(50%+18px)]" : "left-5"
          } w-px bg-[#9E0B26]/14 pointer-events-none`}
        />
      )}
    </>
  );
}

/**
 * Stationary open hardcover notebook with realistic multi-phase opening:
 *  1) Heavy front cover swings open around the spine onto the table
 *  2) Curved cream title flyleaf peels gently across the spine revealing Pages 01–02
 *  3) Inner spreads turn smoothly via a single GPU-composited curved leaf (60/120fps)
 */
export default function NotebookPortfolio({
  onBackToRoom,
  autoOpenOnMount = false,
}: NotebookPortfolioProps) {
  const [step, setStep] = useState<number>(CLOSED_FRONT);
  const [coverPhase, setCoverPhase] = useState<CoverPhase>(null);
  const [mobileOpening, setMobileOpening] = useState(false);
  const [flipState, setFlipState] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
    durationMs: number;
    multiSheet: boolean;
    id: number;
  } | null>(null);
  const flipSeqRef = useRef(0);
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secondTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFlipTimer = useCallback(() => {
    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (secondTimerRef.current) {
      clearTimeout(secondTimerRef.current);
      secondTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearFlipTimer, [clearFlipTimer]);

  const finishFlip = useCallback(
    (expectedId: number) => {
      setFlipState((prev) => (prev && prev.id === expectedId ? null : prev));
    },
    []
  );

  const startInnerFlip = useCallback(
    (from: number, to: number) => {
      const dir: 1 | -1 = to > from ? 1 : -1;
      const multiSheet = Math.abs(to - from) > 1;
      const durationMs = multiSheet ? MULTI_JUMP_FLIP_MS : PAGE_FLIP_MS;
      const id = ++flipSeqRef.current;
      clearFlipTimer();
      setFlipState({ from, to, dir, durationMs, multiSheet, id });
      setStep(to);
      // Safety fallback in case animationend doesn't fire (e.g. tab backgrounded)
      flipTimerRef.current = setTimeout(() => {
        finishFlip(id);
      }, durationMs + 100);
    },
    [clearFlipTimer, finishFlip]
  );

  const goStep = useCallback(
    (nextStep: number) => {
      if (nextStep < CLOSED_FRONT || nextStep > CLOSED_BACK) return;
      if (nextStep === step && !coverPhase && !mobileOpening) return;
      clearFlipTimer();

      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        setCoverPhase(null);
        setMobileOpening(false);
        setFlipState(null);
        setStep(nextStep);
        return;
      }

      // ── 1) OPENING FROM FRONT COVER (Cover swings open -> Flyleaf peels -> Spread 01–02 or target tab) ──
      if (step === CLOSED_FRONT && nextStep >= 0 && nextStep < TOTAL_SPREADS) {
        setFlipState(null);
        if (!isDesktop) {
          setMobileOpening(true);
          flipTimerRef.current = setTimeout(() => {
            setMobileOpening(false);
            setStep(nextStep);
          }, MOBILE_OPEN_MS);
          return;
        }
        setCoverPhase("opening-front");
        setStep(0);
        flipTimerRef.current = setTimeout(() => {
          setCoverPhase("opening-flyleaf");
          secondTimerRef.current = setTimeout(() => {
            setCoverPhase(null);
            if (nextStep > 0) {
              startInnerFlip(0, nextStep);
            }
          }, FLYLEAF_OPEN_MS);
        }, COVER_OPEN_MS);
        return;
      }

      // ── 2) CLOSING BACK TO FRONT COVER (Heavy front cover swings gently shut) ──
      if (nextStep === CLOSED_FRONT && step >= 0 && step < TOTAL_SPREADS && isDesktop) {
        setFlipState(null);
        setCoverPhase("closing-front");
        flipTimerRef.current = setTimeout(() => {
          setCoverPhase(null);
          setStep(CLOSED_FRONT);
        }, COVER_CLOSE_MS);
        return;
      }

      // ── 3) CLOSING ONTO BACK COVER ──
      if (nextStep === CLOSED_BACK && step === TOTAL_SPREADS - 1 && isDesktop) {
        setFlipState(null);
        setCoverPhase("closing-back");
        flipTimerRef.current = setTimeout(() => {
          setCoverPhase(null);
          setStep(CLOSED_BACK);
        }, COVER_CLOSE_MS);
        return;
      }

      // ── 4) REOPENING FROM BACK COVER ──
      if (step === CLOSED_BACK && nextStep >= 0 && nextStep < TOTAL_SPREADS && isDesktop) {
        setFlipState(null);
        setCoverPhase("opening-back");
        setStep(TOTAL_SPREADS - 1);
        flipTimerRef.current = setTimeout(() => {
          setCoverPhase(null);
          if (nextStep < TOTAL_SPREADS - 1) {
            startInnerFlip(TOTAL_SPREADS - 1, nextStep);
          }
        }, COVER_OPEN_MS);
        return;
      }

      // Non-desktop fallback or direct step change
      if (
        nextStep === CLOSED_FRONT ||
        nextStep === CLOSED_BACK ||
        step === CLOSED_FRONT ||
        step === CLOSED_BACK ||
        !isDesktop
      ) {
        setCoverPhase(null);
        setMobileOpening(false);
        setFlipState(null);
        setStep(nextStep);
        return;
      }

      // ── 5) SINGLE GPU-ACCELERATED CURVED PAGE TURN BETWEEN INNER SPREADS ──
      setCoverPhase(null);
      startInnerFlip(step, nextStep);
    },
    [step, coverPhase, mobileOpening, clearFlipTimer, startInnerFlip]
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
        backgroundColor: "#F4F1EA",
        backgroundImage: `
          radial-gradient(ellipse 56% 52% at 88% 12%, rgba(158, 11, 38, 0.085) 0%, transparent 70%),
          radial-gradient(ellipse 52% 48% at 10% 88%, rgba(15, 23, 42, 0.055) 0%, transparent 72%),
          radial-gradient(rgba(15, 23, 42, 0.13) 1px, transparent 1px),
          linear-gradient(rgba(15, 23, 42, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(15, 23, 42, 0.04) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 100% 100%, 24px 24px, 96px 96px, 96px 96px",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <DeskFlatLayProps open={!isClosed} />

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

      {/* Center Stage: Unified Real-Life Opening Hardcover Notebook */}
      <div className="relative z-20 flex-1 min-h-0 flex items-center justify-center">
        {step === CLOSED_FRONT && !coverPhase ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full h-full lg:w-[460px] xl:w-[490px] lg:h-[min(78dvh,650px)]">
              <ClosedFrontCover
                onOpen={() => openBookTo(0)}
                onJumpTo={openBookTo}
                isOpening={mobileOpening}
              />
            </div>
          </div>
        ) : step === CLOSED_BACK && !coverPhase ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full h-full lg:w-[460px] xl:w-[490px] lg:h-[min(78dvh,650px)]">
              <ClosedBackCover
                onReopen={() => openBookTo(TOTAL_SPREADS - 1)}
                onRestart={() => goStep(CLOSED_FRONT)}
              />
            </div>
          </div>
        ) : (() => {
          const isHalfRight =
            coverPhase === "opening-front" || coverPhase === "closing-front";
          const isHalfLeft =
            coverPhase === "closing-back" || coverPhase === "opening-back";
          const isCoverAnimating = isHalfRight || isHalfLeft;
          const isFlyleaf = coverPhase === "opening-flyleaf";

          const stageSlide =
            coverPhase === "closing-front"
              ? "lg:-translate-x-1/4"
              : coverPhase === "closing-back"
              ? "lg:translate-x-1/4"
              : "lg:translate-x-0";

          return (
            <div
              className={`relative w-full max-w-2xl lg:max-w-none lg:w-[880px] xl:w-[980px] h-full lg:h-[min(78dvh,650px)] flex items-stretch lg:transition-transform lg:duration-[860ms] lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${stageSlide}`}
            >
              {/* Protruding Index Divider Tabs along Right Edge (Shown ONLY When Book Is Open!) */}
              <nav
                aria-label="Notebook divider tabs"
                className={`hidden lg:flex flex-col justify-center gap-2 absolute top-0 bottom-0 left-[calc(100%-4px)] z-10 py-6 transition-opacity duration-300 ${
                  isCoverAnimating ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              >
                {NOTEBOOK_SPREADS.map((tab, idx) => {
                  const active = idx === step;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => openBookTo(idx)}
                      style={{
                        borderRightColor: tab.tabColor,
                      }}
                      className={`flex items-center pl-4 pr-3.5 py-2 rounded-r-[4px] border-y border-r-[5px] border-y-[#2C2824]/20 font-mono text-[10.5px] font-semibold whitespace-nowrap bg-[#F7F4EC] text-[#22201C] shadow-[2px_3px_6px_rgba(24,20,14,0.12)] transition-transform cursor-pointer w-auto min-w-[132px] ${
                        active
                          ? "translate-x-2 bg-[#FFFDF9] font-bold shadow-[3px_4px_10px_rgba(24,20,14,0.18)] z-20"
                          : "opacity-88 hover:opacity-100 hover:translate-x-1"
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Outer Hardcover Book Frame (warm linen binding + natural desk shadow) */}
              <div
                data-flipping={coverPhase || flipState ? "true" : undefined}
                style={{ perspective: "2400px" }}
                className={`relative z-20 w-full h-full p-1.5 sm:p-2 lg:p-3 flex flex-col ${
                  isCoverAnimating
                    ? "bg-transparent"
                    : "bg-[#1C1B19] rounded-[10px] shadow-[0_24px_56px_rgba(24,20,14,0.24),0_6px_14px_rgba(24,20,14,0.14)] border border-black/35"
                }`}
              >
                {/* Solid half-book hardcover backing visible while front/back cover swings open/shut */}
                {isHalfRight && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-1/2 right-0 bg-[#1E293B] rounded-l-[6px] rounded-r-[12px] shadow-[0_22px_54px_rgba(15,23,42,0.28),8px_8px_0px_#E6DEC8,12px_12px_0px_#1E293B] border border-black/30 pointer-events-none"
                  />
                )}
                {isHalfLeft && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-0 right-1/2 bg-[#1E293B] rounded-r-[6px] rounded-l-[12px] shadow-[0_22px_54px_rgba(15,23,42,0.28),-8px_8px_0px_#E6DEC8,-12px_12px_0px_#0F172A] border border-black/30 pointer-events-none"
                  />
                )}

                {/* PHASE 1A: REAL HINGED FRONT COVER OPENING (0deg -> -180deg) */}
                {coverPhase === "opening-front" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "left center",
                      animationDuration: `${COVER_OPEN_MS}ms`,
                      willChange: "transform",
                    }}
                    className="hidden lg:block absolute inset-y-0 left-1/2 w-1/2 z-50 pointer-events-none animate-hardcover-open"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 overflow-hidden rounded-l-[6px] rounded-r-[14px]"
                    >
                      <FrontCoverFace />
                    </div>
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                      className="absolute inset-0 bg-[#1E293B] rounded-l-[12px] p-3 pr-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden rounded-l-[3px]">
                        <InsideCoverEndpaper side="left" />
                      </div>
                    </div>
                  </div>
                )}

                {/* PHASE 1B: REAL HINGED FRONT COVER CLOSING (0deg -> +180deg) */}
                {coverPhase === "closing-front" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "right center",
                      animationDuration: `${COVER_CLOSE_MS}ms`,
                      willChange: "transform",
                    }}
                    className="hidden lg:block absolute inset-y-0 left-0 w-1/2 z-50 pointer-events-none animate-hardcover-close"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-[#1E293B] rounded-l-[12px] p-3 pr-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden rounded-l-[3px]">
                        <InsideCoverEndpaper side="left" />
                      </div>
                    </div>
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-[6px] rounded-r-[14px]"
                    >
                      <FrontCoverFace />
                    </div>
                  </div>
                )}

                {/* PHASE 1C: REAL HINGED BACK COVER CLOSING */}
                {coverPhase === "closing-back" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "left center",
                      animationDuration: `${COVER_CLOSE_MS}ms`,
                      willChange: "transform",
                    }}
                    className="hidden lg:block absolute inset-y-0 left-1/2 w-1/2 z-50 pointer-events-none animate-hardcover-open"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-[#1E293B] rounded-r-[12px] p-3 pl-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden rounded-r-[3px]">
                        <InsideCoverEndpaper side="right" />
                      </div>
                    </div>
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                      className="absolute inset-0 overflow-hidden rounded-r-[6px] rounded-l-[14px]"
                    >
                      <BackCoverFace />
                    </div>
                  </div>
                )}

                {/* PHASE 1D: REAL HINGED BACK COVER OPENING */}
                {coverPhase === "opening-back" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "right center",
                      animationDuration: `${COVER_OPEN_MS}ms`,
                      willChange: "transform",
                    }}
                    className="hidden lg:block absolute inset-y-0 left-0 w-1/2 z-50 pointer-events-none animate-hardcover-close"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 overflow-hidden rounded-r-[6px] rounded-l-[14px]"
                    >
                      <BackCoverFace />
                    </div>
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                      className="absolute inset-0 bg-[#1E293B] rounded-r-[12px] p-3 pl-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden rounded-r-[3px]">
                        <InsideCoverEndpaper side="right" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Hardcover Inner Spine Band */}
                {!isCoverAnimating && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-[#0F172A] pointer-events-none"
                  />
                )}

                <div className="relative flex-1 min-h-0 flex items-stretch">
                  {/* Left Stacked Pages Edge */}
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block w-2 lg:w-3 shrink-0 rounded-l-[3px] border-y border-l border-[#CBD5E1] ${
                      isHalfRight ? "opacity-0" : ""
                    }`}
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, #FDFBF5 0px, #E6DEC8 1.5px, #FAF7EE 3px)",
                    }}
                  />

                  {/* Paper Spread Stage */}
                  <div
                    data-flipping={flipState || isFlyleaf || isCoverAnimating ? "true" : undefined}
                    style={{ perspective: "2200px" }}
                    className={`relative flex-1 min-h-0 rounded-[3px] ${
                      isCoverAnimating ? "" : "bg-[#F9F7F1] border border-black/15"
                    }`}
                  >
                    {(() => {
                      // While front cover swings open/closed: show crisp Title Flyleaf resting on right half!
                      if (isHalfRight) {
                        return (
                          <div className="hidden lg:grid grid-cols-2 w-full h-full">
                            <div aria-hidden="true" className="pointer-events-none" />
                            <div className="relative overflow-hidden bg-[#F9F7F1] rounded-r-[3px] border border-black/15">
                              <TitleFlyleafPage />
                              <div
                                aria-hidden="true"
                                style={{ animationDuration: `${COVER_OPEN_MS}ms` }}
                                className="absolute inset-0 bg-[#0F172A] pointer-events-none animate-page-flip-shadow"
                              />
                            </div>
                          </div>
                        );
                      }

                      // While back cover swings shut/open: show last spread left half underneath
                      if (isHalfLeft) {
                        return (
                          <div className="hidden lg:grid grid-cols-2 w-full h-full">
                            <div className="relative overflow-hidden bg-[#F9F7F1] rounded-l-[3px] border border-black/15">
                              <RuledPaperBackdrop side="left" />
                              <div className="relative z-10 w-[200%] h-full">
                                {renderSpreadByIdx(TOTAL_SPREADS - 1)}
                              </div>
                            </div>
                            <div aria-hidden="true" className="pointer-events-none" />
                          </div>
                        );
                      }

                      // PHASE 2: Curved Cream Title Flyleaf Peels Open Revealing Spread 01 (Pages 01 & 02)!
                      if (isFlyleaf) {
                        const introSpreadEl = renderSpreadByIdx(0);
                        return (
                          <>
                            <div className="hidden lg:grid grid-cols-2 w-full h-full rounded-[3px] overflow-hidden bg-[#F9F7F1]">
                              <div className="relative overflow-hidden">
                                <InsideCoverEndpaper side="left" />
                              </div>
                              <div
                                style={{ contain: "layout style paint" }}
                                className="relative overflow-hidden bg-[#F9F7F1]"
                              >
                                <RuledPaperBackdrop side="right" />
                                <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                                  {introSpreadEl}
                                </div>
                              </div>
                            </div>

                            <div
                              aria-hidden="true"
                              style={{ animationDuration: `${FLYLEAF_OPEN_MS}ms` }}
                              className="hidden lg:block absolute inset-y-0 left-0 w-1/2 bg-[#0F172A] pointer-events-none z-20 animate-page-flip-shadow"
                            />

                            <SingleCurvedPageLeaf
                              dir={1}
                              durationMs={FLYLEAF_OPEN_MS}
                              fromNode={
                                <div className="grid grid-cols-2 w-full h-full">
                                  <div />
                                  <TitleFlyleafPage />
                                </div>
                              }
                              toNode={introSpreadEl}
                            />
                          </>
                        );
                      }

                      if (!flipState) {
                        return (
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
                        );
                      }
                      // Single GPU-accelerated curved leaf (each half mounted once — 5x fewer DOM nodes!)
                      const fromNode = renderSpreadByIdx(flipState.from);
                      const toNode = renderSpreadByIdx(flipState.to);
                      const leftBase = flipState.dir === 1 ? fromNode : toNode;
                      const rightBase = flipState.dir === 1 ? toNode : fromNode;
                      return (
                        <>
                          {/* Base Stationary Left & Right Half Pages Underneath Turning Leaf */}
                          <div className="hidden lg:grid grid-cols-2 w-full h-full rounded-[3px] overflow-hidden bg-[#F9F7F1]">
                            <div
                              style={{ contain: "layout style paint" }}
                              className="relative overflow-hidden bg-[#F9F7F1]"
                            >
                              <RuledPaperBackdrop side="left" />
                              <div className="relative z-10 w-[200%] h-full">{leftBase}</div>
                            </div>
                            <div
                              style={{ contain: "layout style paint" }}
                              className="relative overflow-hidden bg-[#F9F7F1]"
                            >
                              <RuledPaperBackdrop side="right" />
                              <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                                {rightBase}
                              </div>
                            </div>
                          </div>

                          {/* Dynamic cast shadow sweeping over opposite resting page */}
                          <div
                            aria-hidden="true"
                            style={{ animationDuration: `${flipState.durationMs}ms` }}
                            className={`hidden lg:block absolute inset-y-0 ${
                              flipState.dir === 1 ? "left-0" : "left-1/2"
                            } w-1/2 bg-[#0F172A] pointer-events-none z-20 animate-page-flip-shadow`}
                          />

                          {/* Single-layer GPU 3D turning leaf (book frame stays still!) */}
                          <SingleCurvedPageLeaf
                            key={flipState.id}
                            dir={flipState.dir}
                            durationMs={flipState.durationMs}
                            fromNode={fromNode}
                            toNode={toNode}
                            multiSheet={flipState.multiSheet}
                            onDone={() => finishFlip(flipState.id)}
                          />
                        </>
                      );
                    })()}

                  {/* Realistic Soft Center Gutter Curvature Shading */}
                  {!isHalfRight && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute inset-y-0 left-0 w-1/2 pointer-events-none z-20"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(34,28,20,0.06) 0%, rgba(255,253,245,0.12) 10%, rgba(255,255,255,0) 76%, rgba(34,28,20,0.07) 93%, rgba(24,18,12,0.22) 100%)",
                      }}
                    />
                  )}
                  {!isHalfLeft && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute inset-y-0 right-0 w-1/2 pointer-events-none z-20"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(24,18,12,0.22) 0%, rgba(34,28,20,0.07) 7%, rgba(255,255,255,0) 24%, rgba(255,253,245,0.12) 90%, rgba(34,28,20,0.06) 100%)",
                      }}
                    />
                  )}

                  {/* Stitched Thread Spine Seam */}
                  {!isCoverAnimating && (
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
                  )}

                  {/* Outer Edge Click Strips & Corner Turn Triggers */}
                  {!isCoverAnimating && (
                    <>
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
                    </>
                  )}
                </div>

                {/* Right Stacked Pages Edge */}
                <div
                  aria-hidden="true"
                  className={`hidden sm:block w-2 lg:w-3 shrink-0 rounded-r-[3px] border-y border-r border-[#CBD5E1] ${
                    isHalfLeft ? "opacity-0" : ""
                  }`}
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #FAF7EE 0px, #E6DEC8 1.5px, #FDFBF5 3px)",
                  }}
                />
              </div>

              {/* Bottom Stacked Pages Thickness Strip */}
              <div
                aria-hidden="true"
                className={`hidden sm:block mx-2 lg:mx-3 h-1.5 rounded-b-[2px] border-x border-b border-[#CBD5E1] ${
                  isCoverAnimating ? "opacity-0" : ""
                }`}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(180deg, #FDFBF5 0px, #E4DCC8 1.5px, #FAF7EE 3px)",
                }}
              />

              {/* Hanging Coral Ribbon Bookmark */}
              {!isCoverAnimating && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute -bottom-5 left-1/2 -translate-x-1/2 w-5 h-7 bg-[#141414] shadow-md z-10 pointer-events-none"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)",
                  }}
                />
              )}
            </div>
          </div>
          );
        })()}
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
              <ArrowLeft className="w-3.5 h-3.5 text-[#FCFCFA]/80" />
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
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#141414] hover:bg-[#333333] border border-[#141414] font-space text-[11px] font-bold text-[#FCFCFA] transition-colors cursor-pointer"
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
