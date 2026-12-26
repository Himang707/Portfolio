"use client";

import React, { useEffect, useRef } from "react";

interface TimeTravelPortalProps {
  /** Called right at peak bloom so the notebook swaps in seamlessly underneath */
  onMidpoint: () => void;
  /** Called when the vortex completely dissolves and the notebook is revealed */
  onComplete: () => void;
}

const TOTAL_DURATION_MS = 920;
const MIDPOINT_MS = 540;
const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const YEARS = ["2026", "2025", "2024", "2023"];

interface WarpStreak {
  angle: number;
  baseRadius: number;
  z: number;
  speed: number;
  color: string;
  width: number;
}

interface TunnelRing {
  z: number;
  rotSpeed: number;
  phase: number;
  kind: "ticks" | "roman" | "dashed";
}

interface YearEcho {
  label: string;
  z: number;
  angle: number;
  radiusOffset: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

function createRomanRingSprite(): HTMLCanvasElement {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const half = S / 2;
  const r = half * 0.88;

  ctx.strokeStyle = "rgba(255, 232, 163, 0.58)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(half, half, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = "700 28px 'Space Grotesk', system-ui, sans-serif";
  ctx.fillStyle = "#FFE5A3";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(ang);
    ctx.translate(0, -r * 0.86);
    ctx.fillText(ROMAN[i], 0, 0);
    ctx.restore();
  }
  return c;
}

function createTicksRingSprite(): HTMLCanvasElement {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const half = S / 2;
  const r = half * 0.88;

  ctx.strokeStyle = "rgba(255, 209, 102, 0.86)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(half, half, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let k = 0; k < 24; k++) {
    const ang = (k / 24) * Math.PI * 2;
    const len = k % 3 === 0 ? r * 0.12 : r * 0.06;
    ctx.beginPath();
    ctx.moveTo(half + Math.cos(ang) * (r - len), half + Math.sin(ang) * (r - len));
    ctx.lineTo(half + Math.cos(ang) * r, half + Math.sin(ang) * r);
    ctx.stroke();
  }
  return c;
}

function playTemporalWhoosh() {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    const ctx = new AudioCtor();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {
        // ignore
      });
    }

    const now = ctx.currentTime;
    const dur = 0.85;

    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.48);
    filter.frequency.exponentialRampToValueAtTime(380, now + dur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.095, now + 0.36);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.5);
    osc.frequency.exponentialRampToValueAtTime(310, now + dur);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.0001, now);
    oGain.gain.linearRampToValueAtTime(0.048, now + 0.3);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);

    return ctx;
  } catch {
    return null;
  }
}

/**
 * Fast, silky 60/120fps canvas time-travel vortex transition using pre-rendered
 * ring & backdrop sprites so there is zero frame stutter or click delay.
 */
export default function TimeTravelPortal({
  onMidpoint,
  onComplete,
}: TimeTravelPortalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const midpointRef = useRef(onMidpoint);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    midpointRef.current = onMidpoint;
  }, [onMidpoint]);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      const mid = setTimeout(() => midpointRef.current(), 40);
      const end = setTimeout(() => completeRef.current(), 160);
      return () => {
        clearTimeout(mid);
        clearTimeout(end);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      midpointRef.current();
      completeRef.current();
      return;
    }

    const audioCtx = playTemporalWhoosh();
    const romanSprite = createRomanRingSprite();
    const ticksSprite = createTicksRingSprite();
    const bgCanvas = document.createElement("canvas");
    const bgCtx = bgCanvas.getContext("2d")!;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const buildBgSprite = () => {
      bgCanvas.width = w;
      bgCanvas.height = h;
      const cx = w / 2;
      const cy = h / 2;
      const maxDim = Math.hypot(w, h) * 0.54;
      const minDim = Math.min(w, h);

      const bg = bgCtx.createRadialGradient(cx, cy, minDim * 0.04, cx, cy, maxDim);
      bg.addColorStop(0, "#241942");
      bg.addColorStop(0.32, "#0E1530");
      bg.addColorStop(0.72, "#060918");
      bg.addColorStop(1, "#02030A");
      bgCtx.fillStyle = bg;
      bgCtx.fillRect(0, 0, w, h);

      const halo = bgCtx.createRadialGradient(cx, cy, 4, cx, cy, minDim * 0.42);
      halo.addColorStop(0, "rgba(255, 224, 130, 0.7)");
      halo.addColorStop(0.35, "rgba(56, 189, 248, 0.3)");
      halo.addColorStop(0.7, "rgba(192, 132, 252, 0.12)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      bgCtx.fillStyle = halo;
      bgCtx.beginPath();
      bgCtx.arc(cx, cy, minDim * 0.42, 0, Math.PI * 2);
      bgCtx.fill();
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBgSprite();
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#FFD166", "#F59E0B", "#38BDF8", "#FFF7ED", "#A5F3FC", "#FDE68A"];
    const streaks: WarpStreak[] = Array.from({ length: 150 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      baseRadius: 0.12 + Math.random() * 1.12,
      z: 0.08 + Math.random() * 2.1,
      speed: 2.2 + Math.random() * 2.6,
      color: colors[i % colors.length],
      width: 1.1 + Math.random() * 2.1,
    }));

    const rings: TunnelRing[] = Array.from({ length: 10 }, (_, i) => ({
      z: 0.14 + i * 0.24,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.7 + (i % 3) * 0.24),
      phase: i * 0.5,
      kind: i % 3 === 0 ? "roman" : i % 3 === 1 ? "ticks" : "dashed",
    }));

    const years: YearEcho[] = YEARS.map((label, i) => ({
      label,
      z: 0.42 + i * 0.42,
      angle: -Math.PI * 0.25 + i * 1.45,
      radiusOffset: 0.26 + (i % 2) * 0.1,
    }));

    const startTime = performance.now();
    let lastTime = startTime;
    let didFireMidpoint = false;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      const t = clamp01(elapsed / TOTAL_DURATION_MS);

      if (!didFireMidpoint && elapsed >= MIDPOINT_MS) {
        didFireMidpoint = true;
        midpointRef.current();
      }

      // Smooth fade-in (0..0.14) and crisp dissolve (0.62..1.0)
      const enterAlpha = smoothstep(0, 0.14, t);
      const exitAlpha = 1 - smoothstep(0.62, 1.0, t);
      const portalAlpha = enterAlpha * exitAlpha;

      const speedBoost = 1.0 + Math.pow(Math.sin(t * Math.PI), 0.72) * 3.8;
      const cx = w / 2;
      const cy = h / 2;
      const maxDim = Math.hypot(w, h) * 0.54;
      const minDim = Math.min(w, h);

      ctx.clearRect(0, 0, w, h);

      // 1) Pre-rendered Deep Vortex Backdrop
      ctx.globalAlpha = portalAlpha;
      ctx.drawImage(bgCanvas, 0, 0, w, h);

      // 2) Fast Hyperspace Streaks
      ctx.lineCap = "round";
      const twist = t * 1.35;
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        const prevZ = s.z;
        s.z -= dt * s.speed * speedBoost * 0.9;
        if (s.z <= 0.06) {
          s.z = 2.0 + Math.random() * 0.4;
          s.angle = Math.random() * Math.PI * 2;
          continue;
        }
        const a = s.angle + twist * (0.42 / (s.z + 0.45));
        const r1 = (s.baseRadius / s.z) * (minDim * 0.42);
        const tailZ = Math.min(2.6, prevZ + 0.09 * speedBoost);
        const r0 = (s.baseRadius / tailZ) * (minDim * 0.42);

        const depthFade = clamp01(1 - s.z / 2.2);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = portalAlpha * (0.28 + depthFade * 0.72);
        ctx.lineWidth = s.width * (0.7 + depthFade * 1.25);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
      }

      // 3) Pre-rendered Counter-Rotating Clockwork Rings (buttery smooth drawImage!)
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        ring.z -= dt * speedBoost * 1.05;
        if (ring.z <= 0.08) ring.z += 2.4;

        const radius = (minDim * 0.25) / ring.z;
        if (radius > maxDim * 1.3 || radius < 14) continue;

        const fadeNear = clamp01((ring.z - 0.1) / 0.22);
        const fadeFar = clamp01(1 - ring.z / 2.35);
        const rot = ring.phase + elapsed * 0.001 * ring.rotSpeed * (1.4 + speedBoost * 0.45);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = portalAlpha * fadeNear * fadeFar * 0.9;

        if (ring.kind === "dashed") {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
          ctx.lineWidth = Math.max(1.2, 2.2 / ring.z);
          ctx.setLineDash([radius * 0.16, radius * 0.1]);
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          const size = radius * 2.28;
          ctx.drawImage(
            ring.kind === "roman" ? romanSprite : ticksSprite,
            -size / 2,
            -size / 2,
            size,
            size
          );
        }
        ctx.restore();
      }

      // 4) Passing Year Echoes
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < years.length; i++) {
        const y = years[i];
        y.z -= dt * speedBoost * 0.95;
        if (y.z <= 0.12) continue;
        const rad = (minDim * y.radiusOffset) / y.z;
        const px = cx + Math.cos(y.angle + twist * 0.25) * rad;
        const py = cy + Math.sin(y.angle + twist * 0.25) * rad;
        const fSize = Math.max(11, Math.min(40, 17 / y.z));
        ctx.globalAlpha =
          portalAlpha * clamp01((y.z - 0.14) / 0.2) * clamp01(1 - y.z / 2.1) * 0.68;
        ctx.font = `800 ${fSize}px 'Space Grotesk', system-ui, sans-serif`;
        ctx.fillStyle = i % 2 === 0 ? "#FFD166" : "#BAE6FD";
        ctx.fillText(y.label, px, py);
      }

      // 5) Central Accelerating Backward-Spinning Clock Hands
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = portalAlpha * 0.92;
      const handBase = minDim * (0.14 + Math.sin(t * Math.PI) * 0.08);
      const secAng = -elapsed * 0.022 * (1 + speedBoost * 0.5);
      const minAng = -elapsed * 0.008 * (1 + speedBoost * 0.4);

      ctx.strokeStyle = "#FFE8A3";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(minAng) * handBase * 0.68, Math.sin(minAng) * handBase * 0.68);
      ctx.stroke();

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(secAng) * handBase, Math.sin(secAng) * handBase);
      ctx.stroke();

      ctx.fillStyle = "#FFF7ED";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6) Smooth Cosine Golden-Ivory Flash Bloom Blending Straight Into Desk (#EFE6D8)
      const flashCenter = MIDPOINT_MS + 20;
      const flashSpan = 210;
      const flashNorm = clamp01(1 - Math.abs(elapsed - flashCenter) / flashSpan);
      const flashAlpha = flashNorm * flashNorm * (3 - 2 * flashNorm);
      if (flashAlpha > 0.01) {
        ctx.globalAlpha = flashAlpha;
        ctx.fillStyle = "#F6ECDC";
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalAlpha = 1;

      if (elapsed < TOTAL_DURATION_MS) {
        rafId = requestAnimationFrame(frame);
      } else {
        completeRef.current();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      if (audioCtx) {
        audioCtx.close().catch(() => {
          // ignore
        });
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none select-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block will-change-transform" />
    </div>
  );
}
