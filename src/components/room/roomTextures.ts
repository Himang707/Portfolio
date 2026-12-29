"use client";

import * as THREE from "three";

export type LightingMode = "golden" | "day" | "night";

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createWoodFloorTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");
  const rand = seededRandom(101);

  if (cCtx && bCtx && rCtx) {
    const plankRows = 8;
    const plankH = size / plankRows;

    cCtx.fillStyle = "#8C6241";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#7D7D7D";
    rCtx.fillRect(0, 0, size, size);

    // Natural honey-oak hardwood planks
    const tones = ["#9F7854", "#906947", "#AE8661", "#856040", "#99724E", "#A77F5A"];

    for (let row = 0; row < plankRows; row++) {
      const y = row * plankH;
      const offset = (row % 3) * (size * 0.31) + 90;
      const splits = [0, offset, Math.min(size, offset + size * 0.5), size];

      for (let s = 0; s < splits.length - 1; s++) {
        const x1 = splits[s];
        const w = splits[s + 1] - x1;
        if (w <= 2) continue;

        const base = tones[(row * 5 + s * 3) % tones.length];
        cCtx.fillStyle = base;
        cCtx.fillRect(x1, y, w, plankH);

        // Subtle longitudinal shading variation per board
        const shade = cCtx.createLinearGradient(x1, y, x1, y + plankH);
        shade.addColorStop(0, "rgba(255,238,215,0.06)");
        shade.addColorStop(0.5, "rgba(0,0,0,0)");
        shade.addColorStop(1, "rgba(40,22,10,0.09)");
        cCtx.fillStyle = shade;
        cCtx.fillRect(x1, y, w, plankH);

        // Satin wood roughness variation
        const rVal = 112 + Math.floor(rand() * 52);
        rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
        rCtx.fillRect(x1, y, w, plankH);

        // Curved wood grain fibers
        for (let g = 0; g < 18; g++) {
          const gy = y + (g / 18) * plankH;
          const amp = (rand() - 0.5) * 4.5;
          const alpha = 0.04 + rand() * 0.065;
          cCtx.strokeStyle =
            g % 2 === 0 ? `rgba(52,29,14,${alpha})` : `rgba(222,175,130,${alpha * 0.85})`;
          cCtx.lineWidth = 1 + rand() * 1.4;
          cCtx.beginPath();
          cCtx.moveTo(x1, gy);
          cCtx.bezierCurveTo(
            x1 + w * 0.33,
            gy + amp,
            x1 + w * 0.66,
            gy - amp,
            x1 + w,
            gy + amp * 0.4
          );
          cCtx.stroke();

          bCtx.strokeStyle =
            g % 2 === 0 ? "rgba(110,110,110,0.45)" : "rgba(155,155,155,0.38)";
          bCtx.lineWidth = 1;
          bCtx.beginPath();
          bCtx.moveTo(x1, gy);
          bCtx.lineTo(x1 + w, gy);
          bCtx.stroke();
        }

        // Occasional natural oak knot
        if (rand() > 0.62 && w > 120) {
          const kx = x1 + 40 + rand() * (w - 80);
          const ky = y + 20 + rand() * (plankH - 40);
          const kr = 5 + rand() * 6;
          cCtx.fillStyle = "rgba(58, 32, 16, 0.48)";
          cCtx.beginPath();
          cCtx.ellipse(kx, ky, kr * 1.6, kr * 0.85, (rand() - 0.5) * 0.25, 0, Math.PI * 2);
          cCtx.fill();
        }

        // Vertical plank end seam
        if (x1 > 2) {
          cCtx.fillStyle = "rgba(38, 20, 8, 0.65)";
          cCtx.fillRect(x1 - 1, y, 2.5, plankH);
          bCtx.fillStyle = "#222222";
          bCtx.fillRect(x1 - 1, y, 3, plankH);
          rCtx.fillStyle = "#ECECEC";
          rCtx.fillRect(x1 - 1, y, 3, plankH);
        }
      }

      // Horizontal plank bevel seam
      cCtx.fillStyle = "rgba(36, 18, 8, 0.72)";
      cCtx.fillRect(0, y, size, 2.5);
      bCtx.fillStyle = "#1E1E1E";
      bCtx.fillRect(0, y, size, 3.5);
      rCtx.fillStyle = "#EBEBEB";
      rCtx.fillRect(0, y, size, 3.5);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.2, 2.8);
    t.anisotropy = 4;
  });
  return { map, bumpMap, roughnessMap };
}

export function createWoodFurnitureTexture(
  baseHex: string,
  grainHex: string,
  vertical = false
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(vertical ? 303 : 202);
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 65; i++) {
      const p = (i / 65) * size;
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.08 + rand() * 0.14;
      ctx.lineWidth = 1 + rand() * 2.2;
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(p, 0);
        ctx.bezierCurveTo(
          p + (rand() - 0.5) * 14,
          size * 0.33,
          p + (rand() - 0.5) * 14,
          size * 0.66,
          p + (rand() - 0.5) * 8,
          size
        );
      } else {
        ctx.moveTo(0, p);
        ctx.bezierCurveTo(
          size * 0.33,
          p + (rand() - 0.5) * 14,
          size * 0.66,
          p + (rand() - 0.5) * 14,
          size,
          p + (rand() - 0.5) * 8
        );
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createRealWallTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext("2d");
  const bCtx = bCanvas.getContext("2d");
  const rand = seededRandom(404);

  if (cCtx && bCtx) {
    // Crisp architectural alabaster / eggshell white painted drywall
    cCtx.fillStyle = "#F2EFEA";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Subtle soft roller/plaster tonal variation
    for (let i = 0; i < 42; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const r = 40 + rand() * 85;
      const light = rand() > 0.5;
      const grad = cCtx.createRadialGradient(cx, cy, 4, cx, cy, r);
      grad.addColorStop(0, light ? "rgba(255,255,255,0.09)" : "rgba(155,148,138,0.05)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      cCtx.fillStyle = grad;
      cCtx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    // Fine matte plaster micro-grain
    for (let i = 0; i < 6500; i++) {
      const x = Math.floor(rand() * size);
      const y = Math.floor(rand() * size);
      const v = 114 + Math.floor(rand() * 34);
      bCtx.fillStyle = `rgb(${v},${v},${v})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
  });
  return { map, bumpMap };
}

export function createPlasterBumpMap(): THREE.CanvasTexture {
  return createRealWallTextures().bumpMap;
}

export function createFabricTextures(): {
  quiltMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const qCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  qCanvas.width = bCanvas.width = size;
  qCanvas.height = bCanvas.height = size;

  const qCtx = qCanvas.getContext("2d");
  const bCtx = bCanvas.getContext("2d");
  const rand = seededRandom(505);

  if (qCtx && bCtx) {
    // Realistic crisp ivory linen duvet with soft stitched channels
    qCtx.fillStyle = "#F3F0EA";
    qCtx.fillRect(0, 0, size, size);

    for (let r = 0; r < 6; r++) {
      const y = (r / 6) * size;
      const h = size / 6;
      const grad = qCtx.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, "rgba(110,98,84,0.09)");
      grad.addColorStop(0.5, "rgba(255,255,255,0.14)");
      grad.addColorStop(1, "rgba(110,98,84,0.09)");
      qCtx.fillStyle = grad;
      qCtx.fillRect(0, y, size, h);
    }

    // Fine linen cross-weave
    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 4) {
      qCtx.fillStyle = i % 8 === 0 ? "rgba(255,255,255,0.05)" : "rgba(120,108,95,0.04)";
      qCtx.fillRect(0, i, size, 1);
      qCtx.fillRect(i, 0, 1, size);

      bCtx.fillStyle = i % 8 === 0 ? "#A4A4A4" : "#6D6D6D";
      bCtx.fillRect(0, i, size, 2);
      bCtx.fillRect(i, 0, 2, size);
    }

    // Natural organic slubs
    for (let s = 0; s < 140; s++) {
      qCtx.fillStyle = "rgba(130,118,105,0.05)";
      qCtx.fillRect(rand() * size, rand() * size, 12 + rand() * 35, 1.5);
    }
  }

  const quiltMap = new THREE.CanvasTexture(qCanvas);
  quiltMap.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  return { quiltMap, bumpMap };
}

export function createRugTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement("canvas");
  const b = document.createElement("canvas");
  c.width = b.width = size;
  c.height = b.height = size;
  const ctx = c.getContext("2d");
  const bCtx = b.getContext("2d");
  if (ctx && bCtx) {
    // Modern stone-cream & slate woven area rug
    ctx.fillStyle = "#DDD8CF";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(62, 66, 72, 0.34)";
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    ctx.strokeStyle = "rgba(110, 102, 92, 0.38)";
    ctx.lineWidth = 3;
    const step = 128;
    for (let y = 64; y < size - 64; y += step) {
      for (let x = 64; x < size - 64; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y + 12);
        ctx.lineTo(x + step - 12, y + step / 2);
        ctx.lineTo(x + step / 2, y + step - 12);
        ctx.lineTo(x + 12, y + step / 2);
        ctx.closePath();
        ctx.stroke();
      }
    }

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? "rgba(255,255,255,0.06)" : "rgba(65,55,45,0.06)";
      ctx.fillRect(0, i, size, 2);
      bCtx.fillStyle = i % 8 === 0 ? "#B2B2B2" : "#565656";
      bCtx.fillRect(0, i, size, 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

export function createOutdoorGrassTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(707);
  if (ctx) {
    ctx.fillStyle = "#487439";
    ctx.fillRect(0, 0, size, size);

    // Soft lawn color patches
    for (let i = 0; i < 60; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 24 + rand() * 54;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(
        0,
        rand() > 0.45 ? "rgba(105, 148, 66, 0.28)" : "rgba(42, 74, 34, 0.25)"
      );
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Crisp individual grass blades
    for (let b = 0; b < 5500; b++) {
      const x = rand() * size;
      const y = rand() * size;
      const h = 4 + rand() * 7;
      ctx.strokeStyle =
        b % 3 === 0 ? "#6C9B44" : b % 3 === 1 ? "#3F6930" : "#80A84E";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 4, y - h);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export function createLeafClusterTexture(
  palette: [string, string, string] = ["#2D6A35", "#438740", "#6CA64B"]
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(808 + palette[0].charCodeAt(1));
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Subtle twigs radiating from center-bottom
    ctx.strokeStyle = "#4B3624";
    ctx.lineWidth = 3;
    for (let t = 0; t < 4; t++) {
      const ang = -Math.PI * 0.8 + t * 0.35;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.72);
      ctx.quadraticCurveTo(
        size * 0.5 + Math.cos(ang) * 42,
        size * 0.5,
        size * 0.5 + Math.cos(ang) * 84,
        size * 0.5 + Math.sin(ang) * 78
      );
      ctx.stroke();
    }

    // Lush layered natural leaves
    for (let i = 0; i < 48; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 88;
      const lx = size * 0.5 + Math.cos(angle) * dist;
      const ly = size * 0.48 + Math.sin(angle) * dist * 0.86;
      const lw = 12 + rand() * 14;
      const lh = 22 + rand() * 20;
      const rot = rand() * Math.PI * 2;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.5);
      ctx.quadraticCurveTo(lw * 0.65, 0, 0, lh * 0.5);
      ctx.quadraticCurveTo(-lw * 0.65, 0, 0, -lh * 0.5);
      ctx.fill();

      // Subtle central leaf vein
      ctx.strokeStyle = "rgba(255,255,220,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.35);
      ctx.lineTo(0, lh * 0.35);
      ctx.stroke();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDomeTexture(mode: LightingMode): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(mode === "golden" ? 901 : mode === "day" ? 902 : 903);

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === "golden") {
      grad.addColorStop(0, "#355C8C");
      grad.addColorStop(0.28, "#7D88A8");
      grad.addColorStop(0.46, "#E3A378");
      grad.addColorStop(0.56, "#FFE0A3");
      grad.addColorStop(0.7, "#D9C3A8");
      grad.addColorStop(1, "#5C6848");
    } else if (mode === "day") {
      grad.addColorStop(0, "#3B82C4");
      grad.addColorStop(0.3, "#7EC0EE");
      grad.addColorStop(0.52, "#CFEAF9");
      grad.addColorStop(0.62, "#EBF5FA");
      grad.addColorStop(1, "#6C8A5E");
    } else {
      grad.addColorStop(0, "#0A1024");
      grad.addColorStop(0.36, "#14213D");
      grad.addColorStop(0.56, "#243554");
      grad.addColorStop(0.7, "#1C2436");
      grad.addColorStop(1, "#0D1518");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (mode === "night") {
      for (let i = 0; i < 220; i++) {
        const sx = rand() * w;
        const sy = rand() * (h * 0.48);
        const r = 0.6 + rand() * 1.4;
        ctx.fillStyle = `rgba(255,250,235,${0.4 + rand() * 0.6})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crisp glowing full moon
      const moon = ctx.createRadialGradient(540, 175, 10, 540, 175, 95);
      moon.addColorStop(0, "rgba(255,252,235,1)");
      moon.addColorStop(0.24, "rgba(225,235,255,0.8)");
      moon.addColorStop(1, "rgba(180,205,255,0)");
      ctx.fillStyle = moon;
      ctx.fillRect(440, 75, 200, 200);
    } else {
      // Soft atmospheric sun glow centered towards the window direction
      const sunX = mode === "golden" ? 545 : 610;
      const sunY = mode === "golden" ? 252 : 165;
      const sunR = mode === "golden" ? 190 : 140;
      const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
      sun.addColorStop(0, "rgba(255,255,246,1)");
      sun.addColorStop(
        0.22,
        mode === "golden" ? "rgba(255,234,166,0.9)" : "rgba(255,252,220,0.75)"
      );
      sun.addColorStop(
        0.55,
        mode === "golden" ? "rgba(255,180,96,0.34)" : "rgba(255,245,205,0.22)"
      );
      sun.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createExteriorSunsetTexture(): THREE.CanvasTexture {
  return createSkyDomeTexture("golden");
}

export function createAnalogClockTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF7F2";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "#2E2A26";
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      const r1 = isHour ? 92 : 104;
      const r2 = 114;
      ctx.lineWidth = isHour ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(ang) * r1, 128 + Math.sin(ang) * r1);
      ctx.lineTo(128 + Math.cos(ang) * r2, 128 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.fillStyle = "#334155";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("12", 128, 52);
    ctx.fillText("3", 204, 128);
    ctx.fillText("6", 128, 204);
    ctx.fillText("9", 52, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLaptopDeckTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#C3C9D1";
    ctx.fillRect(0, 0, 512, 360);

    ctx.fillStyle = "#1E242D";
    ctx.fillRect(34, 24, 444, 184);

    for (let r = 0; r < 5; r++) {
      const cols = r === 4 ? 10 : 14;
      const kw = (424 - (cols - 1) * 4) / cols;
      for (let c = 0; c < cols; c++) {
        const kx = 44 + c * (kw + 4);
        const ky = 34 + r * 34;
        ctx.fillStyle = "#0F131A";
        ctx.fillRect(kx, ky, kw, 28);
        ctx.strokeStyle = "rgba(186, 230, 253, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(kx, ky, kw, 28);
      }
    }

    ctx.fillStyle = "#A4ACB8";
    ctx.fillRect(156, 224, 200, 118);
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 2;
    ctx.strokeRect(156, 224, 200, 118);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 0, 640, 400);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, 640, 32);
    ["#FB7185", "#FBBF24", "#34D399"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(18 + i * 16, 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "bold 13px monospace";
    ctx.fillText("himang@studio  —  udyra/auth.go", 78, 21);

    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 32, 130, 344);
    ["auth.go", "custody.py", "vector.ts", "vision.py"].forEach((f, idx) => {
      ctx.fillStyle = idx === 0 ? "#38BDF8" : "#94A3B8";
      ctx.font = "12px monospace";
      ctx.fillText(f, 16, 68 + idx * 28);
    });

    const lines = [
      "package auth",
      "",
      "func RotateToken(ctx context.Context, tok Token) error {",
      "  mu.Lock()",
      "  defer mu.Unlock()",
      "  if store.IsReplayed(tok.JTI) { return ErrReplay }",
      "  return store.IssueNext(ctx, tok.Subject)",
      "}",
      "// SIH-2026 & RELAY services active",
    ];
    lines.forEach((line, idx) => {
      ctx.fillStyle = idx % 3 === 0 ? "#FFD166" : idx % 2 === 0 ? "#F8FAFC" : "#7DD3FC";
      ctx.font = "13px monospace";
      ctx.fillText(line, 152, 68 + idx * 31);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCalendarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF5EE";
    ctx.fillRect(0, 0, 256, 220);
    ctx.fillStyle = "#3F624D";
    ctx.fillRect(0, 0, 256, 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("DECEMBER 2026", 54, 23);
    ctx.strokeStyle = "#CBD5D0";
    ctx.lineWidth = 2;
    for (let x = 20; x <= 236; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 52);
      ctx.lineTo(x, 200);
      ctx.stroke();
    }
    for (let y = 52; y <= 200; y += 37) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(236, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#E06A4E";
    ctx.fillRect(94, 91, 32, 32);
    ctx.fillStyle = "#3B82A6";
    ctx.fillRect(166, 128, 32, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNotebookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FCFBF7";
    ctx.fillRect(0, 0, 512, 680);

    ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    for (let x = 68; x < 470; x += 22) {
      for (let y = 30; y < 650; y += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, 54, 680);
    ctx.fillStyle = "#E11D48";
    ctx.fillRect(464, 0, 18, 680);

    ctx.fillStyle = "#FFD166";
    ctx.fillRect(88, 68, 224, 30);
    ctx.fillStyle = "#1E1B18";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("FIELD NOTEBOOK • @HIMANG707", 96, 88);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText("Himang", 88, 168);
    ctx.fillText("Panchal", 88, 224);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("Frontend Developer & AI/ML", 88, 266);

    ctx.fillStyle = "#1B4332";
    ctx.fillRect(76, 308, 368, 260);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (typeof window !== "undefined") {
    const coverImg = new window.Image();
    coverImg.onload = () => {
      const c = canvas.getContext("2d");
      if (!c) return;
      c.save();
      c.fillStyle = "#1E293B";
      c.fillRect(72, 304, 376, 268);
      c.drawImage(coverImg, 76, 308, 368, 260);
      c.restore();
      tex.needsUpdate = true;
    };
    coverImg.src = "/images/notebook-cover-technical.jpg";
  }

  return tex;
}

export function createDustParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 248, 220, 1)");
    grad.addColorStop(0.4, "rgba(255, 228, 160, 0.45)");
    grad.addColorStop(1, "rgba(255, 215, 130, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, "rgba(20, 14, 10, 0.52)");
    grad.addColorStop(0.55, "rgba(20, 14, 10, 0.2)");
    grad.addColorStop(1, "rgba(20, 14, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createTabbyCatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#D97938";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#A04615";
    for (let y = 16; y < 256; y += 28) {
      ctx.beginPath();
      ctx.ellipse(128, y, 120, 7, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 236, 212, 0.38)";
    ctx.fillRect(0, 196, 256, 60);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFramedPrintTexture(
  variant: "botanical" | "sunset" | "blueprint"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FBF8F3";
    ctx.fillRect(0, 0, 256, 320);

    ctx.fillStyle = variant === "blueprint" ? "#0F172A" : "#ECE7DE";
    ctx.fillRect(28, 32, 200, 256);

    if (variant === "botanical") {
      ctx.fillStyle = "#EAE4D9";
      ctx.fillRect(28, 32, 200, 256);
      ctx.strokeStyle = "#355E43";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 278);
      ctx.quadraticCurveTo(116, 175, 136, 98);
      ctx.stroke();
      ctx.fillStyle = "#487A54";
      [
        [102, 212, -0.55],
        [154, 186, 0.55],
        [106, 150, -0.6],
        [150, 128, 0.5],
      ].forEach(([lx, ly, lr]) => {
        ctx.beginPath();
        ctx.ellipse(lx, ly, 26, 11, lr, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (variant === "sunset") {
      const grad = ctx.createLinearGradient(0, 32, 0, 288);
      grad.addColorStop(0, "#4B6B8A");
      grad.addColorStop(0.55, "#D9926C");
      grad.addColorStop(1, "#F5D79E");
      ctx.fillStyle = grad;
      ctx.fillRect(28, 32, 200, 256);
      ctx.fillStyle = "#FFF8E6";
      ctx.beginPath();
      ctx.arc(128, 174, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2E3F47";
      ctx.beginPath();
      ctx.moveTo(28, 288);
      ctx.lineTo(96, 218);
      ctx.lineTo(164, 252);
      ctx.lineTo(228, 206);
      ctx.lineTo(228, 288);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.strokeRect(46, 54, 164, 212);
      ctx.beginPath();
      ctx.arc(128, 140, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FFD166";
      ctx.font = "bold 14px monospace";
      ctx.fillText("UDYRA // GO", 76, 224);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "11px monospace";
      ctx.fillText("SYSTEM ARCH", 84, 244);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPhoneScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 160, 320);
    grad.addColorStop(0, "#1C3144");
    grad.addColorStop(0.5, "#3E6B89");
    grad.addColorStop(1, "#D08C60");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 160, 320);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("16:01", 34, 92);
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("Himang • Studio", 36, 114);
    ctx.fillStyle = "rgba(15,23,42,0.55)";
    ctx.fillRect(14, 145, 132, 42);
    ctx.fillStyle = "#FFD166";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText("SIH-2026 Build", 22, 164);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "9px sans-serif";
    ctx.fillText("Custody seal verified", 22, 179);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, 640, 360);
    // Top browser bar
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, 640, 28);
    ["#F87171", "#FBBF24", "#4ADE80"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(16 + i * 16, 14, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#94A3B8";
    ctx.font = "12px monospace";
    ctx.fillText("localhost:3000  —  Portfolio 3D Studio", 76, 18);

    // Split panes: sidebar + clean architecture graph
    ctx.fillStyle = "#111827";
    ctx.fillRect(14, 42, 160, 294);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(186, 42, 440, 178);
    ctx.fillStyle = "#131C2E";
    ctx.fillRect(186, 232, 440, 104);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 13px monospace";
    ctx.fillText("SYSTEM STATUS", 28, 68);
    ["UDYRA   ● LIVE", "RELAY   ● 112ms", "SIH-26  ● OK", "NEXT.JS ● 14.2"].forEach((t, i) => {
      ctx.fillStyle = i % 2 === 0 ? "#E2E8F0" : "#86EFAC";
      ctx.font = "12px monospace";
      ctx.fillText(t, 28, 100 + i * 32);
    });

    // Subtle UI preview card & bars
    ctx.fillStyle = "#FFD166";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("Himang Panchal · Workspace", 208, 76);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "12px sans-serif";
    ctx.fillText("Realtime build metrics & deployment telemetry", 208, 98);
    [72, 118, 96, 140, 108, 152, 132].forEach((val, idx) => {
      const h = val * 0.45;
      ctx.fillStyle = idx % 2 === 0 ? "#38BDF8" : "#60A5FA";
      ctx.fillRect(212 + idx * 54, 198 - h, 34, h);
    });

    ctx.fillStyle = "#7DD3FC";
    ctx.font = "12px monospace";
    ctx.fillText("$ next build  →  Compiled successfully (0 errors)", 208, 272);
    ctx.fillStyle = "#86EFAC";
    ctx.fillText("$ ready on http://localhost:3000", 208, 298);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDigitalClockTexture(timeText = "16:01"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#18141A";
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#FFB347";
    ctx.font = "bold 52px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(timeText, 128, 50);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
