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
const FLIP_DURATION_MS = 740;
const CASCADE_FLIP_MS = 260;

interface NotebookPortfolioProps {
  onBackToRoom?: () => void;
  autoOpenOnMount?: boolean;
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
 * Front cover visual used on the hinged 3D opening cover leaf.
 */
export default function NotebookPortfolio({
  onBackToRoom,
  autoOpenOnMount = false,
}: NotebookPortfolioProps) {
  const [step, setStep] = useState<number>(CLOSED_FRONT);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [coverTransition, setCoverTransition] = useState<
    "opening-front" | "closing-front" | "opening-back" | "closing-back" | null
  >(null);
  const [flipState, setFlipState] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
    durationMs: number;
  } | null>(null);

  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (paperRef.current) {
      paperRef.current.scrollTop = 0;
    }
  }, [step]);

  const clearTimers = () => {
    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  };

  const cascadeSpreads = useCallback((startSpread: number, targetSpread: number) => {
    const stepNext = (current: number) => {
      if (current === targetSpread) {
        setFlipState(null);
        return;
      }
      const dir: 1 | -1 = targetSpread > current ? 1 : -1;
      const next = current + dir;
      setDirection(dir);
      setFlipState({ from: current, to: next, dir, durationMs: CASCADE_FLIP_MS });
      setStep(next);
      flipTimerRef.current = setTimeout(() => {
        stepNext(next);
      }, CASCADE_FLIP_MS);
    };
    stepNext(startSpread);
  }, []);

  const openBookTo = useCallback(
    (targetSpread: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, targetSpread));
      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Opening from Front Cover with real 3D hinged -180deg cover turn in place
      if (step === CLOSED_FRONT) {
        clearTimers();
        if (!isDesktop || reducedMotion) {
          setDirection(1);
          setStep(clamped);
          return;
        }
        setCoverTransition("opening-front");
        setDirection(1);
        setStep(0);
        flipTimerRef.current = setTimeout(() => {
          setCoverTransition(null);
          if (clamped > 0) {
            cascadeSpreads(0, clamped);
          }
        }, FLIP_DURATION_MS);
        return;
      }

      // Reopening from Back Cover with real 3D hinged +180deg back cover turn
      if (step === CLOSED_BACK) {
        clearTimers();
        if (!isDesktop || reducedMotion) {
          setDirection(-1);
          setStep(clamped);
          return;
        }
        setCoverTransition("opening-back");
        setDirection(-1);
        setStep(TOTAL_SPREADS - 1);
        flipTimerRef.current = setTimeout(() => {
          setCoverTransition(null);
          if (clamped < TOTAL_SPREADS - 1) {
            cascadeSpreads(TOTAL_SPREADS - 1, clamped);
          }
        }, FLIP_DURATION_MS);
        return;
      }

      if (clamped === step && !coverTransition && !flipState) return;

      // Realistic 3D page-by-page turning between open spreads
      clearTimers();
      setCoverTransition(null);
      const dir: 1 | -1 = clamped > step ? 1 : -1;
      setDirection(dir);

      if (!isDesktop || reducedMotion) {
        setFlipState(null);
        setStep(clamped);
        return;
      }

      const distance = Math.abs(clamped - step);
      if (distance <= 1) {
        const prevStep = step;
        setFlipState({
          from: prevStep,
          to: clamped,
          dir,
          durationMs: FLIP_DURATION_MS,
        });
        setStep(clamped);
        flipTimerRef.current = setTimeout(() => {
          setFlipState(null);
        }, FLIP_DURATION_MS);
      } else {
        cascadeSpreads(step, clamped);
      }
    },
    [step, coverTransition, flipState, cascadeSpreads]
  );

  // Trigger optional automatic opening if explicitly requested
  const didAutoOpenRef = useRef(false);
  useEffect(() => {
    if (!autoOpenOnMount || didAutoOpenRef.current) return;
    const t = setTimeout(() => {
      didAutoOpenRef.current = true;
      openBookTo(0);
    }, 180);
    return () => clearTimeout(t);
  }, [autoOpenOnMount, openBookTo]);

  const goStep = useCallback(
    (nextStep: number) => {
      if (nextStep < CLOSED_FRONT || nextStep > CLOSED_BACK || nextStep === step) return;

      if (nextStep >= 0 && nextStep < TOTAL_SPREADS) {
        openBookTo(nextStep);
        return;
      }

      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      clearTimers();
      setFlipState(null);

      // Smooth 3D hinged closing to Front Cover from Spread 0
      if (nextStep === CLOSED_FRONT && step === 0 && isDesktop && !reducedMotion) {
        setDirection(-1);
        setCoverTransition("closing-front");
        flipTimerRef.current = setTimeout(() => {
          setCoverTransition(null);
          setStep(CLOSED_FRONT);
        }, FLIP_DURATION_MS);
        return;
      }

      // Smooth 3D hinged closing to Back Cover from Last Spread
      if (
        nextStep === CLOSED_BACK &&
        step === TOTAL_SPREADS - 1 &&
        isDesktop &&
        !reducedMotion
      ) {
        setDirection(1);
        setCoverTransition("closing-back");
        flipTimerRef.current = setTimeout(() => {
          setCoverTransition(null);
          setStep(CLOSED_BACK);
        }, FLIP_DURATION_MS);
        return;
      }

      setCoverTransition(null);
      setDirection(nextStep > step ? 1 : -1);
      setStep(nextStep);
    },
    [step, openBookTo]
  );

  const goNext = useCallback(() => goStep(step + 1), [step, goStep]);
  const goPrev = useCallback(() => goStep(step - 1), [step, goStep]);

  // Smooth CSS custom property parallax
  const handleDeskMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!deskRef.current || window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = deskRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    deskRef.current.style.setProperty("--px", nx.toFixed(3));
    deskRef.current.style.setProperty("--py", ny.toFixed(3));
  };

  const resetDeskParallax = () => {
    if (!deskRef.current) return;
    deskRef.current.style.setProperty("--px", "0");
    deskRef.current.style.setProperty("--py", "0");
  };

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

  // Debounced desktop wheel / trackpad gesture for 1-by-1 page turning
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
      if (now - wheelLockRef.current < 660) return;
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

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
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
  const isHalfRightStage =
    coverTransition === "opening-front" || coverTransition === "closing-front";
  const isHalfLeftStage =
    coverTransition === "opening-back" || coverTransition === "closing-back";
  const isDesktopSingleHalf = isHalfRightStage || isHalfLeftStage;

  const stageTranslateClass =
    (step === CLOSED_FRONT && coverTransition === null) ||
    coverTransition === "closing-front"
      ? "lg:-translate-x-1/4"
      : (step === CLOSED_BACK && coverTransition === null) ||
        coverTransition === "closing-back"
      ? "lg:translate-x-1/4"
      : "lg:translate-x-0";

  return (
    <div
      ref={deskRef}
      onMouseMove={handleDeskMouseMove}
      onMouseLeave={resetDeskParallax}
      className="relative min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col justify-between p-2 sm:p-3 lg:p-5 pb-[max(0.65rem,env(safe-area-inset-bottom))] lg:overflow-hidden select-none sm:select-auto animate-book-open"
      style={{
        background:
          "radial-gradient(circle at 50% 35%, #EFE6D8 0%, #DFD3C0 58%, #CFC0AA 100%)",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {(isClosed || isDesktopSingleHalf) && <DeskFlatLayProps />}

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
                className={`shrink-0 px-3 py-1.5 rounded-t-md border border-black/25 font-space text-[11px] font-extrabold transition-transform cursor-pointer ${
                  active ? "translate-y-0 shadow-md ring-2 ring-[#0F172A]" : "opacity-80 translate-y-0.5"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Center Stage: Unified Fixed Book Size & Position Across Closed & Open */}
      <div className="relative z-20 flex-1 min-h-0 flex items-center justify-center">
        <div
          className={`relative w-full h-full lg:flex-none lg:w-[820px] xl:w-[960px] lg:h-[min(76dvh,640px)] flex items-stretch justify-center lg:transition-transform lg:duration-[740ms] lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${stageTranslateClass}`}
        >
          {step === CLOSED_FRONT ? (
            <div className="w-full h-full flex items-center justify-center lg:justify-end">
              <div className="w-full h-full lg:w-1/2">
                <ClosedFrontCover
                  onOpen={() => openBookTo(0)}
                  onJumpTo={openBookTo}
                  isOpening={false}
                />
              </div>
            </div>
          ) : step === CLOSED_BACK ? (
            <div className="w-full h-full flex items-center justify-center lg:justify-start">
              <div className="w-full h-full lg:w-1/2">
                <ClosedBackCover
                  onReopen={() => openBookTo(TOTAL_SPREADS - 1)}
                  onRestart={() => goStep(CLOSED_FRONT)}
                />
              </div>
            </div>
          ) : (
            <div className="relative w-full max-w-2xl lg:max-w-none h-full flex items-stretch">
              {/* Colorful Physical Index Divider Tabs along Right Edge (Desktop) */}
              <nav
                aria-label="Notebook divider tabs"
                className={`hidden lg:flex flex-col justify-center gap-2.5 absolute top-0 bottom-0 left-[calc(100%-6px)] z-10 py-6 transition-opacity duration-200 ${
                  isDesktopSingleHalf ? "opacity-0 pointer-events-none" : "opacity-100"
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
                        backgroundColor: tab.tabColor,
                        color: tab.tabText,
                      }}
                      className={`flex items-center justify-between pl-3.5 pr-3 py-2 rounded-r-lg border-y border-r border-black/20 font-space text-xs font-extrabold whitespace-nowrap shadow-[3px_3px_0px_rgba(15,23,42,0.18)] transition-all cursor-pointer ${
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

              {/* Outer Hardcover Book Frame (with Perspective for 3D Cover Open/Close) */}
              <div
                style={{ perspective: "2400px" }}
                className={`relative z-20 w-full h-full p-1.5 sm:p-2 lg:p-3 flex flex-col ${
                  isDesktopSingleHalf
                    ? "bg-transparent"
                    : "bg-[#1E293B] rounded-[12px] shadow-[0_24px_60px_rgba(15,23,42,0.34),0_6px_18px_rgba(15,23,42,0.18)] border border-black/30"
                }`}
              >
                {/* Half-Book Hardcover Backing During Hinged Cover Open/Close */}
                {isHalfRightStage && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-1/2 right-0 bg-[#1E293B] rounded-l-[6px] rounded-r-[12px] shadow-[0_24px_58px_rgba(15,23,42,0.28),8px_8px_0px_#E6DEC8,12px_12px_0px_#1E293B] border border-black/30 pointer-events-none"
                  />
                )}
                {isHalfLeftStage && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-y-0 left-0 right-1/2 bg-[#1E293B] rounded-r-[6px] rounded-l-[12px] shadow-[0_24px_58px_rgba(15,23,42,0.28),-8px_8px_0px_#E6DEC8,-12px_12px_0px_#0F172A] border border-black/30 pointer-events-none"
                  />
                )}

                {/* REAL 3D HINGED FRONT COVER OPENING (0deg -> -180deg, 1:1 with ClosedFrontCover) */}
                {coverTransition === "opening-front" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "left center",
                      animationDuration: `${FLIP_DURATION_MS}ms`,
                    }}
                    className="hidden lg:block absolute inset-y-0 left-1/2 w-1/2 z-50 pointer-events-none animate-real-flip-next"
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
                      className="absolute inset-0 bg-[#1E293B] rounded-l-[12px] py-1.5 sm:py-2 lg:py-3 pl-1.5 sm:pl-2 lg:pl-3 pr-0 flex"
                    >
                      <div
                        aria-hidden="true"
                        className="w-3 shrink-0 rounded-l-[3px] border-y border-l border-[#CBD5E1]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #FDFBF5 0px, #E6DEC8 1.5px, #FAF7EE 3px)",
                        }}
                      />
                      <div className="relative flex-1 overflow-hidden bg-[#FFFDF7] rounded-l-[2px] border-y border-l border-black/15">
                        <RuledPaperBackdrop side="left" />
                        <div className="relative z-10 w-[200%] h-full">
                          {renderSpreadByIdx(0)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* REAL 3D HINGED FRONT COVER CLOSING (0deg -> +180deg) */}
                {coverTransition === "closing-front" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "right center",
                      animationDuration: `${FLIP_DURATION_MS}ms`,
                    }}
                    className="hidden lg:block absolute inset-y-0 left-0 w-1/2 z-50 pointer-events-none animate-real-flip-prev"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-[#1E293B] rounded-l-[12px] py-1.5 sm:py-2 lg:py-3 pl-1.5 sm:pl-2 lg:pl-3 pr-0 flex"
                    >
                      <div
                        aria-hidden="true"
                        className="w-3 shrink-0 rounded-l-[3px] border-y border-l border-[#CBD5E1]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #FDFBF5 0px, #E6DEC8 1.5px, #FAF7EE 3px)",
                        }}
                      />
                      <div className="relative flex-1 overflow-hidden bg-[#FFFDF7] rounded-l-[2px] border-y border-l border-black/15">
                        <RuledPaperBackdrop side="left" />
                        <div className="relative z-10 w-[200%] h-full">
                          {renderSpreadByIdx(0)}
                        </div>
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

                {/* REAL 3D HINGED BACK COVER CLOSING (0deg -> -180deg) */}
                {coverTransition === "closing-back" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "left center",
                      animationDuration: `${FLIP_DURATION_MS}ms`,
                    }}
                    className="hidden lg:block absolute inset-y-0 left-1/2 w-1/2 z-50 pointer-events-none animate-real-flip-next"
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-[#1E293B] rounded-r-[12px] py-1.5 sm:py-2 lg:py-3 pr-1.5 sm:pr-2 lg:pr-3 pl-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden bg-[#FFFDF7] rounded-r-[2px] border-y border-r border-black/15">
                        <RuledPaperBackdrop side="right" />
                        <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                          {renderSpreadByIdx(TOTAL_SPREADS - 1)}
                        </div>
                      </div>
                      <div
                        aria-hidden="true"
                        className="w-3 shrink-0 rounded-r-[3px] border-y border-r border-[#CBD5E1]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #FAF7EE 0px, #E6DEC8 1.5px, #FDFBF5 3px)",
                        }}
                      />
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

                {/* REAL 3D HINGED BACK COVER OPENING (0deg -> +180deg) */}
                {coverTransition === "opening-back" && (
                  <div
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "right center",
                      animationDuration: `${FLIP_DURATION_MS}ms`,
                    }}
                    className="hidden lg:block absolute inset-y-0 left-0 w-1/2 z-50 pointer-events-none animate-real-flip-prev"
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
                      className="absolute inset-0 bg-[#1E293B] rounded-r-[12px] py-1.5 sm:py-2 lg:py-3 pr-1.5 sm:pr-2 lg:pr-3 pl-0 flex"
                    >
                      <div className="relative flex-1 overflow-hidden bg-[#FFFDF7] rounded-r-[2px] border-y border-r border-black/15">
                        <RuledPaperBackdrop side="right" />
                        <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                          {renderSpreadByIdx(TOTAL_SPREADS - 1)}
                        </div>
                      </div>
                      <div
                        aria-hidden="true"
                        className="w-3 shrink-0 rounded-r-[3px] border-y border-r border-[#CBD5E1]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #FAF7EE 0px, #E6DEC8 1.5px, #FDFBF5 3px)",
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Hardcover Inner Spine Band */}
                {!isDesktopSingleHalf && (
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
                      isHalfRightStage ? "opacity-0" : ""
                    }`}
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, #FDFBF5 0px, #E6DEC8 1.5px, #FAF7EE 3px)",
                    }}
                  />

                  {/* 3D Perspective Stage (NO overflow-hidden on preserve-3d parent!) */}
                  <div
                    style={{ perspective: "2400px" }}
                    className={`relative flex-1 min-h-0 rounded-[3px] ${
                      isDesktopSingleHalf ? "" : "border border-black/15"
                    }`}
                  >
                    {/* Base Open Paper Layer */}
                    {isHalfRightStage ? (
                      /* Right-Only Open Base During Front Cover Open/Close */
                      <div className="hidden lg:grid grid-cols-2 w-full h-full">
                        <div aria-hidden="true" className="pointer-events-none" />
                        <div className="relative overflow-hidden bg-[#FFFDF7] rounded-r-[3px] border border-black/15">
                          <RuledPaperBackdrop side="right" />
                          <div className="relative z-10 w-[200%] h-full -translate-x-1/2">
                            {renderSpreadByIdx(0)}
                          </div>
                        </div>
                      </div>
                    ) : isHalfLeftStage ? (
                      /* Left-Only Open Base During Back Cover Open/Close */
                      <div className="hidden lg:grid grid-cols-2 w-full h-full">
                        <div className="relative overflow-hidden bg-[#FFFDF7] rounded-l-[3px] border border-black/15">
                          <RuledPaperBackdrop side="left" />
                          <div className="relative z-10 w-[200%] h-full">
                            {renderSpreadByIdx(TOTAL_SPREADS - 1)}
                          </div>
                        </div>
                        <div aria-hidden="true" className="pointer-events-none" />
                      </div>
                    ) : flipState ? (
                      /* Mid-Flip Stationary Base Pages Underneath Turning Leaf */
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
                      /* Resting Active Spread (100% Interactive) */
                      <div
                        ref={paperRef}
                        data-scrollable="true"
                        className="relative w-full h-full bg-[#FFFDF7] rounded-[3px] shadow-inner overflow-y-auto"
                      >
                        <RuledPaperBackdrop side="both" />
                        <div
                          key={step}
                          className={`relative z-10 w-full h-full lg:animate-none ${
                            direction === 1 ? "animate-notebook-next" : "animate-notebook-prev"
                          }`}
                        >
                          {renderSpreadByIdx(step)}
                        </div>
                      </div>
                    )}

                    {/* REAL 3D DOUBLE-SIDED PAGE-BY-PAGE FLIPPING SHEET */}
                    {flipState && (
                      <>
                        {/* Dynamic soft shadow across opposite page during flip */}
                        <div
                          aria-hidden="true"
                          style={{ animationDuration: `${flipState.durationMs}ms` }}
                          className={`hidden lg:block absolute inset-y-0 ${
                            flipState.dir === 1 ? "left-0" : "left-1/2"
                          } w-1/2 bg-[#0F172A] pointer-events-none z-20 animate-real-flip-shadow`}
                        />

                        <div
                          key={`${flipState.from}-${flipState.to}-${flipState.dir}`}
                          style={{
                            transformStyle: "preserve-3d",
                            transformOrigin:
                              flipState.dir === 1 ? "left center" : "right center",
                            animationDuration: `${flipState.durationMs}ms`,
                          }}
                          className={`hidden lg:block absolute inset-y-0 ${
                            flipState.dir === 1
                              ? "left-1/2 w-1/2 animate-real-flip-next"
                              : "left-0 w-1/2 animate-real-flip-prev"
                          } z-40 pointer-events-none`}
                        >
                          {/* Front Face of Turning Page */}
                          <div
                            style={{ backfaceVisibility: "hidden" }}
                            className="absolute inset-0 overflow-hidden bg-[#FFFDF7]"
                          >
                            <RuledPaperBackdrop
                              side={flipState.dir === 1 ? "right" : "left"}
                            />
                            <div
                              className={`relative z-10 w-[200%] h-full ${
                                flipState.dir === 1 ? "-translate-x-1/2" : ""
                              }`}
                            >
                              {renderSpreadByIdx(flipState.from)}
                            </div>
                            {/* Spine crease highlight on turning leaf */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-8 pointer-events-none"
                              style={{
                                background:
                                  flipState.dir === 1
                                    ? "linear-gradient(90deg, rgba(15,23,42,0.16), transparent)"
                                    : "none",
                              }}
                            />
                          </div>

                          {/* Back Face of Turning Page */}
                          <div
                            style={{
                              backfaceVisibility: "hidden",
                              transform: "rotateY(180deg)",
                            }}
                            className="absolute inset-0 overflow-hidden bg-[#FFFDF7]"
                          >
                            <RuledPaperBackdrop
                              side={flipState.dir === 1 ? "left" : "right"}
                            />
                            <div
                              className={`relative z-10 w-[200%] h-full ${
                                flipState.dir === 1 ? "" : "-translate-x-1/2"
                              }`}
                            >
                              {renderSpreadByIdx(flipState.to)}
                            </div>
                            <div
                              aria-hidden="true"
                              className="absolute inset-y-0 right-0 w-8 pointer-events-none"
                              style={{
                                background:
                                  flipState.dir === 1
                                    ? "linear-gradient(270deg, rgba(15,23,42,0.14), transparent)"
                                    : "none",
                              }}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Curved Paper Shading Toward Center Spine */}
                    {!isHalfRightStage && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block absolute inset-y-0 left-0 w-1/2 pointer-events-none z-20"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(15,23,42,0.04) 0%, rgba(255,255,255,0) 14%, rgba(255,255,255,0.22) 78%, rgba(15,23,42,0.08) 96%, rgba(15,23,42,0.20) 100%)",
                        }}
                      />
                    )}
                    {!isHalfLeftStage && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block absolute inset-y-0 right-0 w-1/2 pointer-events-none z-20"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(15,23,42,0.20) 0%, rgba(15,23,42,0.08) 4%, rgba(255,255,255,0.22) 22%, rgba(255,255,255,0) 86%, rgba(15,23,42,0.04) 100%)",
                        }}
                      />
                    )}

                    {/* Stitched Thread Spine Seam */}
                    {!isDesktopSingleHalf && (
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

                    {/* Outer Edge Click Strips */}
                    {!isDesktopSingleHalf && (
                      <>
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Previous spread"
                          title="Previous page (←)"
                          className="hidden lg:flex items-center justify-start pl-1.5 absolute inset-y-0 left-0 w-8 z-30 opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-r from-[#0F172A]/10 to-transparent cursor-w-resize"
                        >
                          <ChevronLeft className="w-5 h-5 text-[#0F172A]" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Next spread"
                          title="Next page (→)"
                          className="hidden lg:flex items-center justify-end pr-1.5 absolute inset-y-0 right-0 w-8 z-30 opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-l from-[#0F172A]/10 to-transparent cursor-e-resize"
                        >
                          <ChevronRight className="w-5 h-5 text-[#0F172A]" />
                        </button>

                        {/* Interactive Lifting Dog-Ear Page Corner Curls */}
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Turn back one spread"
                          title="Turn back (←)"
                          className="hidden lg:block group/curl-left absolute bottom-0 left-0 w-9 h-9 z-40 cursor-pointer"
                        >
                          <span className="block w-full h-full page-curl-left transition-transform duration-200 group-hover/curl-left:scale-125" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Turn forward one spread"
                          title="Turn next (→)"
                          className="hidden lg:block group/curl-right absolute bottom-0 right-0 w-9 h-9 z-40 cursor-pointer"
                        >
                          <span className="block w-full h-full page-curl-right transition-transform duration-200 group-hover/curl-right:scale-125" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Right Stacked Pages Edge */}
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block w-2 lg:w-3 shrink-0 rounded-r-[3px] border-y border-r border-[#CBD5E1] ${
                      isHalfLeftStage ? "opacity-0" : ""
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
                    isDesktopSingleHalf ? "opacity-0" : ""
                  }`}
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(180deg, #FDFBF5 0px, #E4DCC8 1.5px, #FAF7EE 3px)",
                  }}
                />

                {/* Hanging Coral Ribbon Bookmark */}
                {!isDesktopSingleHalf && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute -bottom-5 left-1/2 -translate-x-1/2 w-5 h-7 bg-[#E11D48] shadow-md z-10 pointer-events-none"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)",
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Desk Controls Strip */}
      <footer className="relative z-30 pt-2.5 lg:pt-3 max-w-[960px] mx-auto w-full flex flex-wrap items-center justify-between gap-2 px-1 shrink-0">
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
            <span>{step === CLOSED_FRONT ? "Open" : step === TOTAL_SPREADS - 1 ? "Close" : "Next"}</span>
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
          <div className="hidden sm:flex items-center gap-1.5" role="tablist" aria-label="Notebook steps">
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
