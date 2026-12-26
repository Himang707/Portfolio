"use client";

import type { LightingMode } from "./roomTextures";

export interface RoomAudioEngine {
  setEnabled: (enabled: boolean) => void;
  setMode: (mode: LightingMode) => void;
  setAcoustics: (curtainOpenFactor: number, windowsOpen: boolean) => void;
  playClick: (kind?: "switch" | "wood" | "curtain" | "lamp") => void;
  dispose: () => void;
}

/**
 * Zero-dependency Web Audio API ambient soundscape engine generating distinct
 * natural audio for Day (breeze + bright birdsong), Golden Hour (warm calm
 * wind + mellow evening birds + soft crickets), and Night (cool wind + rhythmic
 * crickets + occasional distant owl hoot). Acoustics dynamically muffle when
 * curtains close and brighten when casement windows open.
 */
export function createRoomAudioEngine(): RoomAudioEngine {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let outdoorFilter: BiquadFilterNode | null = null;
  let outdoorGain: GainNode | null = null;
  let windGain: GainNode | null = null;
  let windFilter: BiquadFilterNode | null = null;

  let enabled = false;
  let currentMode: LightingMode = "golden";
  let curtainOpenFactor = 1;
  let windowsOpen = false;
  let chirpTimer: ReturnType<typeof setTimeout> | null = null;
  let disposed = false;

  const ensureContext = () => {
    if (ctx || typeof window === "undefined") return false;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return false;

    ctx = new AudioCtor();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // Outdoor acoustics bus (low-pass filtered when curtains close / windows shut)
    outdoorFilter = ctx.createBiquadFilter();
    outdoorFilter.type = "lowpass";
    outdoorFilter.frequency.value = 2600;
    outdoorFilter.Q.value = 0.7;

    outdoorGain = ctx.createGain();
    outdoorGain.gain.value = 0.85;
    outdoorFilter.connect(outdoorGain);
    outdoorGain.connect(masterGain);

    // Soft pink-ish continuous wind noise bed
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.75;

    // Slow gentle breathing LFO modulating breeze pitch
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);
    lfo.start();

    windGain = ctx.createGain();
    windGain.gain.value = 0.28;

    noiseSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(outdoorFilter);
    noiseSrc.start();

    applyWindCharacter();
    applyAcousticsNow();
    return true;
  };

  const applyWindCharacter = () => {
    if (!ctx || !windFilter || !windGain) return;
    const now = ctx.currentTime;
    if (currentMode === "day") {
      windFilter.frequency.setTargetAtTime(520, now, 0.4);
      windGain.gain.setTargetAtTime(0.32, now, 0.4);
    } else if (currentMode === "golden") {
      windFilter.frequency.setTargetAtTime(380, now, 0.4);
      windGain.gain.setTargetAtTime(0.24, now, 0.4);
    } else {
      windFilter.frequency.setTargetAtTime(260, now, 0.4);
      windGain.gain.setTargetAtTime(0.22, now, 0.4);
    }
  };

  const applyAcousticsNow = () => {
    if (!ctx || !outdoorFilter || !outdoorGain) return;
    const now = ctx.currentTime;
    const openBonus = windowsOpen ? 1 : 0;
    const cutoff =
      520 + curtainOpenFactor * 2400 + openBonus * 2600;
    const vol = 0.32 + curtainOpenFactor * 0.45 + openBonus * 0.35;
    outdoorFilter.frequency.setTargetAtTime(cutoff, now, 0.25);
    outdoorGain.gain.setTargetAtTime(Math.min(1.15, vol), now, 0.25);
  };

  const spawnBirdChirp = (mellow = false) => {
    if (!ctx || !outdoorFilter || !enabled || disposed) return;
    const now = ctx.currentTime;
    const notes = mellow ? 2 : 2 + Math.floor(Math.random() * 2);
    const baseFreq = mellow
      ? 1850 + Math.random() * 650
      : 2400 + Math.random() * 1400;

    for (let n = 0; n < notes; n++) {
      const start = now + n * (0.14 + Math.random() * 0.09);
      const dur = mellow ? 0.14 : 0.09 + Math.random() * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * (mellow ? 1.18 : 1.38),
        start + dur * 0.48
      );
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * 0.94,
        start + dur
      );
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(mellow ? 0.035 : 0.05, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(outdoorFilter);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    }
  };

  const spawnCricketPhrase = (soft = false) => {
    if (!ctx || !outdoorFilter || !enabled || disposed) return;
    const now = ctx.currentTime;
    const pulses = 3 + Math.floor(Math.random() * 2);
    const freq = 3950 + Math.random() * 480;

    for (let p = 0; p < pulses; p++) {
      const start = now + p * 0.072;
      const dur = 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(soft ? 0.018 : 0.036, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(outdoorFilter);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  };

  const spawnOwlHoot = () => {
    if (!ctx || !outdoorFilter || !enabled || disposed) return;
    const now = ctx.currentTime;
    [0, 0.42].forEach((offset, idx) => {
      if (!ctx || !outdoorFilter) return;
      const start = now + offset;
      const dur = idx === 0 ? 0.28 : 0.46;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 410 : 380, start);
      osc.frequency.linearRampToValueAtTime(idx === 0 ? 395 : 352, start + dur);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.032, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(outdoorFilter);
      osc.start(start);
      osc.stop(start + dur + 0.04);
    });
  };

  const scheduleNextEvent = () => {
    if (chirpTimer) {
      clearTimeout(chirpTimer);
      chirpTimer = null;
    }
    if (!enabled || disposed) return;

    let delayMs = 2400;
    if (currentMode === "day") {
      spawnBirdChirp(false);
      delayMs = 1500 + Math.random() * 2400;
    } else if (currentMode === "golden") {
      if (Math.random() < 0.65) spawnBirdChirp(true);
      else spawnCricketPhrase(true);
      delayMs = 2100 + Math.random() * 2600;
    } else {
      if (Math.random() < 0.12) spawnOwlHoot();
      else spawnCricketPhrase(false);
      delayMs = 950 + Math.random() * 1400;
    }

    chirpTimer = setTimeout(scheduleNextEvent, delayMs);
  };

  const setEnabled = (next: boolean) => {
    enabled = next;
    if (next) {
      if (!ensureContext() || !ctx || !masterGain) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
          // ignore
        });
      }
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.65, ctx.currentTime, 0.25);
      applyWindCharacter();
      applyAcousticsNow();
      scheduleNextEvent();
    } else {
      if (chirpTimer) {
        clearTimeout(chirpTimer);
        chirpTimer = null;
      }
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
      }
    }
  };

  const setMode = (mode: LightingMode) => {
    currentMode = mode;
    applyWindCharacter();
    if (enabled) scheduleNextEvent();
  };

  const setAcoustics = (openFactor: number, winOpen: boolean) => {
    curtainOpenFactor = openFactor;
    windowsOpen = winOpen;
    applyAcousticsNow();
  };

  const playClick = (kind: "switch" | "wood" | "curtain" | "lamp" = "wood") => {
    if (!enabled || !ctx || !masterGain || disposed) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {
        // ignore
      });
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (kind === "switch" || kind === "lamp") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(kind === "switch" ? 680 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (kind === "curtain") {
      // Soft fabric swoosh
      const len = Math.floor(ctx.sampleRate * 0.28);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(900, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + 0.28);
      flt.Q.value = 0.8;
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(masterGain);
      src.start(now);
    } else {
      // Warm gentle wooden knock/hinge settle
      osc.type = "sine";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  };

  const dispose = () => {
    disposed = true;
    enabled = false;
    if (chirpTimer) {
      clearTimeout(chirpTimer);
      chirpTimer = null;
    }
    if (ctx) {
      ctx.close().catch(() => {
        // ignore
      });
      ctx = null;
    }
  };

  return { setEnabled, setMode, setAcoustics, playClick, dispose };
}
