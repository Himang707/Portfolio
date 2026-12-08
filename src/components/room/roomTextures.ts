"use client";

import * as THREE from "three";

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

  if (cCtx && bCtx && rCtx) {
    const plankRows = 8;
    const plankH = size / plankRows;

    cCtx.fillStyle = "#6F3623";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#7A7A7A";
    rCtx.fillRect(0, 0, size, size);

    const tones = ["#7B3B24", "#89452B", "#6D331E", "#944D31", "#753823"];

    for (let row = 0; row < plankRows; row++) {
      const y = row * plankH;
      const offset = (row % 2) * (size * 0.42);
      const splits = [0, offset, offset + size * 0.5, size];

      for (let s = 0; s < splits.length - 1; s++) {
        const x1 = splits[s] % size;
        const w = (splits[s + 1] - splits[s]) || size * 0.5;
        cCtx.fillStyle = tones[(row * 3 + s) % tones.length];
        cCtx.fillRect(x1, y, w, plankH);

        // Subtle plank roughness variation
        const rVal = 105 + ((row * 17 + s * 29) % 45);
        rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
        rCtx.fillRect(x1, y, w, plankH);
      }

      // Organic wood fibers & knots along each plank
      for (let g = 0; g < 26; g++) {
        const gy = y + (g / 26) * plankH;
        const alpha = 0.04 + ((g * 7 + row) % 5) * 0.015;
        cCtx.fillStyle = g % 2 === 0 ? `rgba(38,16,8,${alpha})` : `rgba(218,142,96,${alpha})`;
        cCtx.fillRect(0, gy, size, 1.5 + (g % 2));

        bCtx.fillStyle = g % 2 === 0 ? "rgba(110,110,110,0.45)" : "rgba(155,155,155,0.45)";
        bCtx.fillRect(0, gy, size, 1.5);
      }

      // Plank horizontal seam
      cCtx.fillStyle = "rgba(28, 10, 4, 0.72)";
      cCtx.fillRect(0, y, size, 3);
      bCtx.fillStyle = "#181818";
      bCtx.fillRect(0, y, size, 4);
      rCtx.fillStyle = "#E8E8E8";
      rCtx.fillRect(0, y, size, 4);

      // Staggered vertical plank end-seam
      const vx = ((row % 3) * 341 + 190) % size;
      cCtx.fillRect(vx, y, 3, plankH);
      bCtx.fillRect(vx, y, 3, plankH);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
  });
  return { map, bumpMap, roughnessMap };
}

export function createPlasterBumpMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4500; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const v = 115 + ((i * 19) % 30);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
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

  if (qCtx && bCtx) {
    const palette = ["#E57A72", "#6A9EC2", "#E6AC5E", "#8D7AA8", "#CC6B62", "#6FA598"];
    const cell = 64;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        qCtx.fillStyle = palette[(r * 3 + c * 5) % palette.length];
        qCtx.fillRect(c * cell, r * cell, cell, cell);

        // Quilted puffy center highlight & stitched perimeter crease
        const grad = qCtx.createRadialGradient(
          c * cell + cell / 2,
          r * cell + cell / 2,
          4,
          c * cell + cell / 2,
          r * cell + cell / 2,
          cell * 0.72
        );
        grad.addColorStop(0, "rgba(255,255,255,0.12)");
        grad.addColorStop(1, "rgba(20,10,20,0.16)");
        qCtx.fillStyle = grad;
        qCtx.fillRect(c * cell, r * cell, cell, cell);

        bCtx.fillStyle = "#B8B8B8";
        bCtx.fillRect(c * cell, r * cell, cell, cell);
        bCtx.strokeStyle = "#484848";
        bCtx.lineWidth = 4;
        bCtx.strokeRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
      }
    }
    // Fine woven linen threads
    bCtx.fillStyle = "rgba(90,90,90,0.22)";
    for (let i = 0; i < size; i += 4) {
      bCtx.fillRect(i, 0, 1, size);
      bCtx.fillRect(0, i, size, 1);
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
    ctx.fillStyle = "#49374B";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(255, 224, 185, 0.16)";
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, size - 48, size - 48);
    ctx.strokeStyle = "rgba(255, 224, 185, 0.08)";
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, size - 84, size - 84);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(0, i, size, 2);
      bCtx.fillStyle = i % 8 === 0 ? "#A5A5A5" : "#626262";
      bCtx.fillRect(0, i, size, 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

export function createStarryCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4E3C59";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "rgba(255, 244, 224, 0.24)";
    const pts = [
      [58, 72], [176, 112], [292, 54], [412, 96], [118, 212], [238, 192],
      [372, 232], [458, 188], [84, 342], [212, 312], [342, 372], [448, 326],
      [142, 444], [276, 430], [408, 466], [48, 276],
    ];
    pts.forEach(([sx, sy], idx) => {
      if (idx % 4 === 0) {
        ctx.beginPath();
        ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4E3C59";
        ctx.beginPath();
        ctx.arc(sx + 3.8, sy - 2, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 244, 224, 0.24)";
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, idx % 2 === 0 ? 3.2 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createExteriorSunsetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich atmospheric golden-hour sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 768);
    sky.addColorStop(0, "#7C5B87");
    sky.addColorStop(0.28, "#D47A6A");
    sky.addColorStop(0.55, "#FFB562");
    sky.addColorStop(0.85, "#FFF3B0");
    sky.addColorStop(1, "#FFE082");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 768);

    // Glowing setting sun orb
    const sun = ctx.createRadialGradient(540, 480, 16, 540, 480, 320);
    sun.addColorStop(0, "rgba(255,255,245,1)");
    sun.addColorStop(0.22, "rgba(255,244,178,0.92)");
    sun.addColorStop(0.55, "rgba(255,190,92,0.35)");
    sun.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 1024, 768);

    // Soft sunset clouds
    ctx.fillStyle = "rgba(255, 228, 196, 0.32)";
    [
      [220, 210, 190, 26],
      [680, 165, 220, 28],
      [420, 300, 260, 24],
    ].forEach(([cx, cy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant twilight cityscape & tree silhouettes
    ctx.fillStyle = "rgba(68, 42, 66, 0.52)";
    ctx.beginPath();
    ctx.moveTo(0, 768);
    for (let x = 0; x <= 1024; x += 48) {
      const h = 640 + Math.sin(x * 0.025) * 28 + ((x * 7) % 45);
      ctx.lineTo(x, h);
    }
    ctx.lineTo(1024, 768);
    ctx.closePath();
    ctx.fill();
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
    ctx.fillStyle = "#B8BFC8";
    ctx.fillRect(0, 0, 512, 360);

    // Recessed dark keyboard well
    ctx.fillStyle = "#1E242D";
    ctx.fillRect(34, 24, 444, 184);

    // Individual backlit keycaps
    for (let r = 0; r < 5; r++) {
      const cols = r === 4 ? 10 : 14;
      const kw = (424 - (cols - 1) * 4) / cols;
      for (let c = 0; c < cols; c++) {
        const kx = 44 + c * (kw + 4);
        const ky = 34 + r * 34;
        ctx.fillStyle = "#0F131A";
        ctx.fillRect(kx, ky, kw, 28);
        ctx.strokeStyle = "rgba(125, 211, 252, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(kx, ky, kw, 28);
      }
    }

    // Trackpad
    ctx.fillStyle = "#9BA3AE";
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
    ctx.fillStyle = "#F7ECE6";
    ctx.fillRect(0, 0, 256, 220);
    ctx.fillStyle = "#B4536E";
    ctx.fillRect(0, 0, 256, 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("DECEMBER 2026", 54, 23);
    ctx.strokeStyle = "#C7B2C2";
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
    ctx.fillStyle = "#F43F5E";
    ctx.fillRect(94, 91, 32, 32);
    ctx.fillStyle = "#38BDF8";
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

    const drawStem = (x: number, topY: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 680);
      ctx.lineTo(x, topY);
      ctx.stroke();
    };
    drawStem(175, 455, "#0F766E");
    drawStem(275, 495, "#15803D");
    drawStem(380, 425, "#0369A1");

    const drawFlower = (cx: number, cy: number, r: number, color: string, inner: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    };
    drawFlower(175, 455, 44, "#0284C7", "#7DD3FC");
    drawFlower(275, 495, 34, "#E11D48", "#FDA4AF");
    drawFlower(380, 425, 48, "#F59E0B", "#78350F");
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
    coverImg.src = "/images/notebook-cover-art.jpg";
  }

  return tex;
}

export function createDustParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 245, 200, 1)");
    grad.addColorStop(0.4, "rgba(255, 224, 145, 0.45)");
    grad.addColorStop(1, "rgba(255, 210, 120, 0)");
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
    grad.addColorStop(0, "rgba(18, 10, 16, 0.55)");
    grad.addColorStop(0.55, "rgba(18, 10, 16, 0.22)");
    grad.addColorStop(1, "rgba(18, 10, 16, 0)");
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
    ctx.fillStyle = "#E57A35";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#B84E16";
    for (let y = 16; y < 256; y += 28) {
      ctx.beginPath();
      ctx.ellipse(128, y, 120, 7, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 232, 204, 0.35)";
    ctx.fillRect(0, 196, 256, 60);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFramedPrintTexture(variant: "botanical" | "sunset" | "blueprint"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF7F0";
    ctx.fillRect(0, 0, 256, 320);

    // Inner mat cutout
    ctx.fillStyle = variant === "blueprint" ? "#0F172A" : "#E8EEF2";
    ctx.fillRect(28, 32, 200, 256);

    if (variant === "botanical") {
      ctx.fillStyle = "#BAE6FD";
      ctx.fillRect(28, 32, 200, 256);
      ctx.strokeStyle = "#0F766E";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 280);
      ctx.quadraticCurveTo(120, 180, 134, 110);
      ctx.stroke();
      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.arc(134, 110, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.ellipse(104, 190, 24, 10, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(154, 165, 24, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === "sunset") {
      const grad = ctx.createLinearGradient(0, 32, 0, 288);
      grad.addColorStop(0, "#6366F1");
      grad.addColorStop(0.55, "#FB7185");
      grad.addColorStop(1, "#FDE047");
      ctx.fillStyle = grad;
      ctx.fillRect(28, 32, 200, 256);
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.arc(128, 178, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#312E81";
      ctx.beginPath();
      ctx.moveTo(28, 288);
      ctx.lineTo(98, 215);
      ctx.lineTo(165, 255);
      ctx.lineTo(228, 205);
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
    grad.addColorStop(0, "#1E293B");
    grad.addColorStop(0.5, "#3B82F6");
    grad.addColorStop(1, "#EC4899");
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

export function createDigitalClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#18141A";
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#FFB347";
    ctx.font = "bold 52px monospace";
    ctx.fillText("16:01", 46, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
