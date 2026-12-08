"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BookOpen, Eye, RotateCcw, Sun } from "lucide-react";
import {
  createWoodFloorTextures,
  createPlasterBumpMap,
  createFabricTextures,
  createRugTextures,
  createStarryCeilingTexture,
  createExteriorSunsetTexture,
  createLaptopDeckTexture,
  createLaptopScreenTexture,
  createCalendarTexture,
  createNotebookCoverTexture,
  createDustParticleTexture,
  createContactShadowTexture,
  createTabbyCatTexture,
  createFramedPrintTexture,
  createPhoneScreenTexture,
  createDigitalClockTexture,
} from "./roomTextures";

interface TechStudyRoomProps {
  onOpenNotebook: () => void;
}

type CameraPreset = "overview" | "desk" | "window";

const getResponsiveFov = (w: number, h: number) => {
  const aspect = Math.max(0.35, w / Math.max(1, h));
  if (aspect >= 1) return 45;
  return Math.min(72, Math.round(45 / Math.pow(aspect, 0.42)));
};

const getResponsiveDpr = (w: number) =>
  Math.min(window.devicePixelRatio || 1, w < 768 ? 1.65 : 2);

const PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  overview: {
    pos: [2.05, 1.9, 2.75],
    target: [-0.45, 1.1, -0.95],
    label: "Room View",
  },
  desk: {
    pos: [-1.42, 1.48, -0.32],
    target: [-2.95, 0.9, -0.95],
    label: "Study Desk",
  },
  window: {
    pos: [-0.25, 1.45, -0.35],
    target: [0.65, 1.25, -2.4],
    label: "Window Nook",
  },
};

function buildRealisticPlant(
  stemCount: number,
  leafColor: string,
  potColor: string,
  scale = 1,
  withBlossoms = false
): THREE.Group {
  const group = new THREE.Group();

  // Lathe ceramic/terracotta pot with rim
  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.065 * scale, 0),
    new THREE.Vector2(0.088 * scale, 0.13 * scale),
    new THREE.Vector2(0.095 * scale, 0.145 * scale),
    new THREE.Vector2(0.084 * scale, 0.145 * scale),
    new THREE.Vector2(0.075 * scale, 0.125 * scale),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potProfile, 20),
    new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.62, metalness: 0.05 })
  );
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Dark soil disk inside pot
  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(0.075 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#2B1D14", roughness: 0.95 })
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.126 * scale;
  group.add(soil);

  // Tapered organic leaf blade shape
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.045 * scale, 0.055 * scale, 0, 0.14 * scale);
  leafShape.quadraticCurveTo(-0.045 * scale, 0.055 * scale, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 6);
  const leafMat = new THREE.MeshStandardMaterial({
    color: leafColor,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const stemMat = new THREE.MeshStandardMaterial({ color: "#2D5A36", roughness: 0.7 });

  for (let i = 0; i < stemCount; i++) {
    const angle = (i / stemCount) * Math.PI * 2 + (i % 2) * 0.25;
    const reach = (0.09 + (i % 3) * 0.035) * scale;
    const height = (0.2 + (i % 3) * 0.06) * scale;

    const endX = Math.cos(angle) * reach;
    const endZ = Math.sin(angle) * reach;

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.12 * scale, 0),
      new THREE.Vector3(endX * 0.45, height * 0.88, endZ * 0.45),
      new THREE.Vector3(endX, height * 0.78, endZ)
    );
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.005 * scale, 5, false),
      stemMat
    );
    stem.castShadow = true;
    group.add(stem);

    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(endX, height * 0.78, endZ);
    leaf.rotation.order = "YXZ";
    leaf.rotation.y = -angle + Math.PI / 2;
    leaf.rotation.x = 0.85 + (i % 2) * 0.25;
    leaf.castShadow = true;
    group.add(leaf);

    if (withBlossoms && i % 2 === 0) {
      const petal = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.022 * scale, 0),
        new THREE.MeshStandardMaterial({ color: "#FB7185", roughness: 0.5 })
      );
      petal.position.set(endX * 0.9, height * 0.92, endZ * 0.9);
      group.add(petal);
    }
  }

  return group;
}

function buildDetailedBook(
  w: number,
  h: number,
  d: number,
  coverColor: string
): THREE.Group {
  const g = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.55 });
  const pagesMat = new THREE.MeshStandardMaterial({ color: "#F5EFE0", roughness: 0.9 });

  const bottomBoard = new THREE.Mesh(new RoundedBoxGeometry(w, 0.006, d, 2, 0.002), coverMat);
  bottomBoard.position.y = 0.003;
  g.add(bottomBoard);

  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.012, h - 0.012, d - 0.012),
    pagesMat
  );
  pages.position.set(0.004, h / 2, 0);
  pages.castShadow = true;
  g.add(pages);

  const topBoard = new THREE.Mesh(new RoundedBoxGeometry(w, 0.006, d, 2, 0.002), coverMat);
  topBoard.position.y = h - 0.003;
  topBoard.castShadow = true;
  g.add(topBoard);

  const spine = new THREE.Mesh(new RoundedBoxGeometry(0.01, h, d, 2, 0.003), coverMat);
  spine.position.set(-w / 2 + 0.004, h / 2, 0);
  g.add(spine);

  return g;
}

function buildSneaker(colorHex: string): THREE.Group {
  const shoe = new THREE.Group();
  const sole = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 0.025, 0.24, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.8 })
  );
  sole.position.y = 0.0125;
  sole.castShadow = true;
  shoe.add(sole);

  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(0.098, 0.065, 0.21, 3, 0.022),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.82 })
  );
  upper.position.set(0, 0.05, -0.005);
  upper.castShadow = true;
  shoe.add(upper);

  const toeCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#F1F5F9", roughness: 0.65 })
  );
  toeCap.scale.set(1, 0.55, 1.15);
  toeCap.position.set(0, 0.036, 0.088);
  shoe.add(toeCap);

  return shoe;
}

function buildCurtainPanel(width: number, height: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 18, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const wave = Math.sin(x * 24) * 0.032;
    pos.setZ(i, wave);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildAcousticGuitar(): THREE.Group {
  const guitar = new THREE.Group();
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, -0.22);
  bodyShape.bezierCurveTo(0.18, -0.22, 0.19, -0.04, 0.1, 0.02);
  bodyShape.bezierCurveTo(0.15, 0.08, 0.14, 0.21, 0, 0.22);
  bodyShape.bezierCurveTo(-0.14, 0.21, -0.15, 0.08, -0.1, 0.02);
  bodyShape.bezierCurveTo(-0.19, -0.04, -0.18, -0.22, 0, -0.22);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 2,
  });
  const body = new THREE.Mesh(
    bodyGeo,
    new THREE.MeshStandardMaterial({ color: "#B86B35", roughness: 0.42, metalness: 0.05 })
  );
  body.castShadow = true;
  guitar.add(body);

  const soundHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 20),
    new THREE.MeshStandardMaterial({ color: "#1C120B", roughness: 0.95 })
  );
  soundHole.position.set(0, 0.04, 0.095);
  guitar.add(soundHole);

  const neck = new THREE.Mesh(
    new RoundedBoxGeometry(0.048, 0.46, 0.028, 2, 0.004),
    new THREE.MeshStandardMaterial({ color: "#5C3317", roughness: 0.5 })
  );
  neck.position.set(0, 0.42, 0.068);
  neck.castShadow = true;
  guitar.add(neck);

  const headstock = new THREE.Mesh(
    new RoundedBoxGeometry(0.072, 0.12, 0.024, 2, 0.005),
    new THREE.MeshStandardMaterial({ color: "#3E210F", roughness: 0.45 })
  );
  headstock.position.set(0, 0.68, 0.068);
  guitar.add(headstock);

  return guitar;
}

export default function TechStudyRoom({ onOpenNotebook }: TechStudyRoomProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLButtonElement>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [isHoveringNotebook, setIsHoveringNotebook] = useState(false);
  const [isZoomingIn, setIsZoomingIn] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const isZoomingRef = useRef(false);
  const onOpenRef = useRef(onOpenNotebook);
  useEffect(() => {
    onOpenRef.current = onOpenNotebook;
  }, [onOpenNotebook]);

  const glideRef = useRef<{
    startPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endPos: THREE.Vector3;
    endTarget: THREE.Vector3;
    startTime: number;
    durationMs: number;
    openOnArrival: boolean;
  } | null>(null);

  const flyToPreset = useCallback((preset: CameraPreset) => {
    if (isZoomingRef.current || !cameraRef.current || !controlsRef.current) return;
    const p = PRESETS[preset];
    glideRef.current = {
      startPos: cameraRef.current.position.clone(),
      startTarget: controlsRef.current.target.clone(),
      endPos: new THREE.Vector3(...p.pos),
      endTarget: new THREE.Vector3(...p.target),
      startTime: performance.now(),
      durationMs: 560,
      openOnArrival: false,
    };
  }, []);

  const triggerNotebookOpen = useCallback(() => {
    if (isZoomingRef.current) return;
    isZoomingRef.current = true;
    setIsZoomingIn(true);

    if (!cameraRef.current || !controlsRef.current) {
      onOpenRef.current();
      return;
    }

    controlsRef.current.enabled = false;
    glideRef.current = {
      startPos: cameraRef.current.position.clone(),
      startTarget: controlsRef.current.target.clone(),
      endPos: new THREE.Vector3(-2.12, 1.32, -0.54),
      endTarget: new THREE.Vector3(-2.95, 0.8, -0.74),
      startTime: performance.now(),
      durationMs: 580,
      openOnArrival: true,
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(getResponsiveDpr(width));
    renderer.domElement.style.touchAction = "none";
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#2A1E35");
    scene.fog = new THREE.Fog("#2A1E35", 10, 24);

    // Physical PBR Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(width, height),
      width / height,
      0.1,
      40
    );
    camera.position.set(...PRESETS.overview.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    if (width < height) {
      controls.target.set(-0.68, 1.08, -0.95);
    } else {
      controls.target.set(...PRESETS.overview.target);
    }
    controls.minDistance = 1.25;
    controls.maxDistance = 4.9;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minAzimuthAngle = -Math.PI * 0.34;
    controls.maxAzimuthAngle = Math.PI * 0.52;
    controlsRef.current = controls;

    // ── Physical Golden-Hour Interior Lighting ──
    const hemiLight = new THREE.HemisphereLight("#FFD9AC", "#38223A", 0.72);
    scene.add(hemiLight);

    // Real Sun DirectionalLight placed OUTSIDE the bay window casting crisp pane shadows!
    const sunDir = new THREE.DirectionalLight("#FFC26B", 3.1);
    sunDir.position.set(1.85, 2.95, -5.2);
    sunDir.target.position.set(-1.35, 0.35, 0.45);
    sunDir.castShadow = true;
    sunDir.shadow.mapSize.set(2048, 2048);
    sunDir.shadow.camera.near = 0.8;
    sunDir.shadow.camera.far = 14;
    sunDir.shadow.camera.left = -4.2;
    sunDir.shadow.camera.right = 4.2;
    sunDir.shadow.camera.top = 4.2;
    sunDir.shadow.camera.bottom = -4.2;
    sunDir.shadow.bias = -0.0004;
    sunDir.shadow.normalBias = 0.02;
    scene.add(sunDir);
    scene.add(sunDir.target);

    // Warm Sunset Sky Bounce Light at Window Opening
    const windowBounce = new THREE.PointLight("#FFAA44", 2.8, 7.5, 1.6);
    windowBounce.position.set(0.65, 1.65, -2.15);
    scene.add(windowBounce);

    // Desk Lamp Warm Pool aimed at Notebook
    const deskLampLight = new THREE.SpotLight("#FFE8A3", 3.8, 4.5, Math.PI * 0.28, 0.6, 1.4);
    deskLampLight.position.set(-3.08, 1.42, -1.48);
    deskLampLight.target.position.set(-2.95, 0.78, -0.78);
    deskLampLight.castShadow = true;
    deskLampLight.shadow.mapSize.set(1024, 1024);
    deskLampLight.shadow.bias = -0.0004;
    scene.add(deskLampLight);
    scene.add(deskLampLight.target);

    // Subtle Purple Interior Fill
    const fillLight = new THREE.PointLight("#B794F4", 0.65, 8);
    fillLight.position.set(-1.2, 2.7, 1.4);
    scene.add(fillLight);

    // ── Textures & Shared Materials ──
    const floorTextures = createWoodFloorTextures();
    const plasterBump = createPlasterBumpMap();
    const fabricTextures = createFabricTextures();
    const rugTextures = createRugTextures();
    const ceilingTex = createStarryCeilingTexture();
    const sunsetTex = createExteriorSunsetTexture();
    const laptopDeckTex = createLaptopDeckTexture();
    const laptopScreenTex = createLaptopScreenTexture();
    const calendarTex = createCalendarTexture();
    const coverTex = createNotebookCoverTexture();
    const dustTex = createDustParticleTexture();
    const contactShadowTex = createContactShadowTexture();
    const tabbyTex = createTabbyCatTexture();
    const printBotanicalTex = createFramedPrintTexture("botanical");
    const printSunsetTex = createFramedPrintTexture("sunset");
    const printBlueprintTex = createFramedPrintTexture("blueprint");
    const phoneScreenTex = createPhoneScreenTexture();
    const clockTex = createDigitalClockTexture();

    const addContactShadow = (x: number, y: number, z: number, sx: number, sz: number) => {
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(x, y, z);
      scene.add(sh);
    };

    // ── Room Shell: Plank Floor, Woven Rug, Baseboards, Starry Ceiling & Recessed Bay Window Wall ──
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 6.0),
      new THREE.MeshStandardMaterial({
        map: floorTextures.map,
        bumpMap: floorTextures.bumpMap,
        bumpScale: 0.015,
        roughnessMap: floorTextures.roughnessMap,
        roughness: 0.62,
        metalness: 0.05,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rug = new THREE.Mesh(
      new RoundedBoxGeometry(2.8, 0.016, 2.2, 2, 0.006),
      new THREE.MeshStandardMaterial({
        map: rugTextures.map,
        bumpMap: rugTextures.bumpMap,
        bumpScale: 0.012,
        roughness: 0.94,
      })
    );
    rug.position.set(-1.1, 0.008, -0.35);
    rug.receiveShadow = true;
    scene.add(rug);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 6.0),
      new THREE.MeshStandardMaterial({
        map: ceilingTex,
        bumpMap: plasterBump,
        bumpScale: 0.004,
        roughness: 0.92,
        side: THREE.FrontSide,
      })
    );
    ceiling.position.set(0, 3.4, 0.2);
    ceiling.rotation.x = Math.PI / 2;
    scene.add(ceiling);

    const wallMat = new THREE.MeshStandardMaterial({
      color: "#694F6D",
      bumpMap: plasterBump,
      bumpScale: 0.008,
      roughness: 0.88,
      side: THREE.FrontSide,
    });

    const addWall = (w: number, h: number, pos: [number, number, number], rotY: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
      m.position.set(...pos);
      m.rotation.y = rotY;
      m.receiveShadow = true;
      scene.add(m);
    };

    // Front, Left, Right full walls
    addWall(7.2, 3.4, [0, 1.7, 3.2], Math.PI);
    addWall(6.0, 3.4, [-3.6, 1.7, 0.2], Math.PI / 2);
    addWall(6.0, 3.4, [3.6, 1.7, 0.2], -Math.PI / 2);

    // Back wall built around REAL window aperture (x: -0.58..1.88, y: 0.76..2.54)
    addWall(3.02, 3.4, [-2.09, 1.7, -2.8], 0); // Left of window
    addWall(1.72, 3.4, [2.74, 1.7, -2.8], 0); // Right of window
    addWall(2.46, 0.76, [0.65, 0.38, -2.8], 0); // Below window
    addWall(2.46, 0.86, [0.65, 2.97, -2.8], 0); // Above window

    // Architectural Baseboard Trim
    const trimMat = new THREE.MeshStandardMaterial({ color: "#4D2C3A", roughness: 0.6 });
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 6.0), trimMat);
    leftTrim.position.set(-3.585, 0.06, 0.2);
    scene.add(leftTrim);
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.03), trimMat);
    backTrim.position.set(0, 0.06, -2.785);
    scene.add(backTrim);
    const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 6.0), trimMat);
    rightTrim.position.set(3.585, 0.06, 0.2);
    scene.add(rightTrim);

    // Crown Molding along Ceiling Perimeter
    const crownL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 6.0), trimMat);
    crownL.position.set(-3.575, 3.36, 0.2);
    scene.add(crownL);
    const crownB = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 0.05), trimMat);
    crownB.position.set(0, 3.36, -2.775);
    scene.add(crownB);
    const crownR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 6.0), trimMat);
    crownR.position.set(3.575, 3.36, 0.2);
    scene.add(crownR);

    // Subtle Rug Fringes along Left/Right Edges of Woven Rug
    const fringeMat = new THREE.MeshStandardMaterial({ color: "#E9DFD0", roughness: 0.92 });
    for (let f = -1.0; f <= 1.0; f += 0.12) {
      [-2.52, 0.32].forEach((fx) => {
        const tassel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.005, 0.025), fringeMat);
        tassel.position.set(fx, 0.004, -0.35 + f);
        scene.add(tassel);
      });
    }

    // Electrical Wall Switch & Power Outlet near Baseboard
    const plateMat = new THREE.MeshStandardMaterial({ color: "#F1ECE6", roughness: 0.4 });
    const outlet = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.11, 0.075, 1, 0.003), plateMat);
    outlet.position.set(-3.59, 0.34, -0.42);
    scene.add(outlet);
    const lightSwitch = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.11, 0.07, 1, 0.003), plateMat);
    lightSwitch.position.set(-3.59, 1.18, 0.38);
    scene.add(lightSwitch);

    // Soft Grounded Contact AO Shadows under Furniture
    addContactShadow(-2.32, 0.019, -0.92, 0.65, 0.65); // Stool
    addContactShadow(-3.12, 0.019, -0.22, 1.1, 0.85);  // Desk pedestal
    addContactShadow(-2.35, 0.019, -2.35, 1.25, 0.85); // Dresser
    addContactShadow(-0.78, 0.019, -2.02, 0.55, 0.45); // Backpack
    addContactShadow(-0.28, 0.019, -1.85, 0.45, 0.4);  // Floor books
    addContactShadow(2.35, 0.005, 1.05, 2.1, 2.45);    // Bed
    addContactShadow(-2.95, 0.005, 1.35, 0.72, 0.72);  // Foreground plant

    // Panelled Wooden Bedroom Door on Right Front Wall
    const doorGroup = new THREE.Group();
    doorGroup.position.set(3.58, 0, 2.68);
    doorGroup.rotation.y = -Math.PI / 2;
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.18, 0.07), trimMat);
    doorFrame.position.y = 1.09;
    doorGroup.add(doorFrame);
    const doorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 2.1, 0.045),
      new THREE.MeshStandardMaterial({ color: "#5C353C", roughness: 0.62 })
    );
    doorSlab.position.set(0, 1.06, 0.025);
    doorGroup.add(doorSlab);
    const doorknob = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 12),
      new THREE.MeshStandardMaterial({ color: "#EAB308", metalness: 0.85, roughness: 0.25 })
    );
    doorknob.position.set(0.32, 0.98, 0.065);
    doorGroup.add(doorknob);
    scene.add(doorGroup);

    // ── Recessed Exterior Sunset Backdrop & Real Shadow-Casting Bay Window ──
    const skyBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 3.2),
      new THREE.MeshBasicMaterial({ map: sunsetTex })
    );
    skyBackdrop.position.set(0.65, 1.65, -3.55);
    scene.add(skyBackdrop);

    // Bay window alcove side walls
    const alcoveMat = new THREE.MeshStandardMaterial({ color: "#543B4E", roughness: 0.8 });
    const alcoveL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.78, 0.35), alcoveMat);
    alcoveL.position.set(-0.58, 1.65, -2.97);
    scene.add(alcoveL);
    const alcoveR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.78, 0.35), alcoveMat);
    alcoveR.position.set(1.88, 1.65, -2.97);
    scene.add(alcoveR);
    const alcoveTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.35), alcoveMat);
    alcoveTop.position.set(0.65, 2.54, -2.97);
    scene.add(alcoveTop);

    // Semi-reflective glass (does NOT block sun light!)
    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.44, 1.76),
      new THREE.MeshPhysicalMaterial({
        color: "#FFEED6",
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        metalness: 0.1,
        reflectivity: 0.85,
      })
    );
    windowGlass.position.set(0.65, 1.65, -2.92);
    scene.add(windowGlass);

    // Real Shadow-Casting Wooden Window Frame & Muntin Grid + Flowing Curtains + Fairy Lights
    const frameMat = new THREE.MeshStandardMaterial({ color: "#4D2C3A", roughness: 0.58 });
    [
      [2.56, 0.08, 0.08, 0.65, 2.54, -2.84],
      [2.56, 0.08, 0.12, 0.65, 0.76, -2.82],
      [0.08, 1.84, 0.08, -0.58, 1.65, -2.84],
      [0.08, 1.84, 0.08, 1.88, 1.65, -2.84],
    ].forEach(([w, h, d, x, y, z]) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.01), frameMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    });
    [-0.02, 0.65, 1.32].forEach((vx) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.76, 0.05), frameMat);
      bar.position.set(vx, 1.65, -2.84);
      bar.castShadow = true;
      scene.add(bar);
    });
    [1.18, 1.65, 2.12].forEach((hy) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.045, 0.05), frameMat);
      bar.position.set(0.65, hy, -2.84);
      bar.castShadow = true;
      scene.add(bar);
    });

    // Brass Curtain Rod & Pleated Translucent Sheer Linen Curtains
    const rodMat = new THREE.MeshStandardMaterial({ color: "#D4AF37", metalness: 0.85, roughness: 0.24 });
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.95, 12), rodMat);
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(0.65, 2.66, -2.7);
    scene.add(curtainRod);

    const curtainMat = new THREE.MeshStandardMaterial({
      color: "#FFF1DC",
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.008,
      transparent: true,
      opacity: 0.78,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const curtainLeft = buildCurtainPanel(0.46, 1.98, curtainMat);
    curtainLeft.position.set(-0.5, 1.66, -2.68);
    scene.add(curtainLeft);
    const curtainRight = buildCurtainPanel(0.46, 1.98, curtainMat);
    curtainRight.position.set(1.8, 1.66, -2.68);
    scene.add(curtainRight);

    // Draped Warm Fairy Lights Above Window
    const fairyWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 2.64, -2.67),
      new THREE.Vector3(0.05, 2.46, -2.66),
      new THREE.Vector3(0.65, 2.4, -2.66),
      new THREE.Vector3(1.25, 2.46, -2.66),
      new THREE.Vector3(1.92, 2.64, -2.67),
    ]);
    const fairyWire = new THREE.Mesh(
      new THREE.TubeGeometry(fairyWireCurve, 24, 0.004, 5, false),
      new THREE.MeshBasicMaterial({ color: "#2D1F28" })
    );
    scene.add(fairyWire);

    const fairyBulbs: THREE.Mesh[] = [];
    for (let fb = 0; fb < 9; fb++) {
      const pt = fairyWireCurve.getPoint(fb / 8);
      const bulbMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 10, 10),
        new THREE.MeshBasicMaterial({ color: "#FFE58F" })
      );
      bulbMesh.position.set(pt.x, pt.y - 0.018, pt.z);
      scene.add(bulbMesh);
      fairyBulbs.push(bulbMesh);
    }

    // ── Cozy Window Seat Bench, Pillows, Blanket & Sleeping Orange Cat ──
    const benchMat = new THREE.MeshStandardMaterial({ color: "#68393F", roughness: 0.66 });
    const windowBench = new THREE.Mesh(
      new RoundedBoxGeometry(2.74, 0.1, 0.88, 3, 0.02),
      benchMat
    );
    windowBench.position.set(0.65, 0.68, -2.38);
    windowBench.castShadow = true;
    windowBench.receiveShadow = true;
    scene.add(windowBench);

    const benchBase = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.63, 0.76), benchMat);
    benchBase.position.set(0.65, 0.315, -2.42);
    benchBase.castShadow = true;
    benchBase.receiveShadow = true;
    scene.add(benchBase);

    // Cushions & Draped Blanket
    const cushionMat = new THREE.MeshStandardMaterial({
      color: "#E05A6D",
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.01,
      roughness: 0.88,
    });
    const benchPad = new THREE.Mesh(
      new RoundedBoxGeometry(2.2, 0.07, 0.74, 3, 0.025),
      new THREE.MeshStandardMaterial({
        color: "#7E4B64",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.01,
        roughness: 0.9,
      })
    );
    benchPad.position.set(0.45, 0.75, -2.38);
    benchPad.receiveShadow = true;
    scene.add(benchPad);

    const pillowA = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.36, 0.14, 4, 0.05), cushionMat);
    pillowA.position.set(-0.35, 0.92, -2.55);
    pillowA.rotation.set(-0.22, 0.25, 0.12);
    pillowA.castShadow = true;
    scene.add(pillowA);

    const pillowB = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.12, 0.42, 4, 0.04),
      cushionMat
    );
    pillowB.position.set(0.75, 0.82, -2.34);
    pillowB.castShadow = true;
    scene.add(pillowB);

    // Draped Cream Throw Blanket Over Bench Edge
    const throwBlanket = new THREE.Mesh(
      new RoundedBoxGeometry(0.45, 0.42, 0.04, 2, 0.015),
      new THREE.MeshStandardMaterial({
        color: "#F3E5CA",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.008,
        roughness: 0.9,
      })
    );
    throwBlanket.position.set(0.28, 0.56, -1.97);
    throwBlanket.rotation.x = 0.08;
    throwBlanket.castShadow = true;
    scene.add(throwBlanket);

    // Detailed Curled Sleeping Orange Tabby Cat with Striped Coat & Whiskers
    const catGroup = new THREE.Group();
    catGroup.position.set(0.74, 0.91, -2.32);
    const catMat = new THREE.MeshStandardMaterial({
      map: tabbyTex,
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.006,
      roughness: 0.86,
    });
    const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), catMat);
    catBody.scale.set(1.25, 0.7, 0.95);
    catBody.castShadow = true;
    catGroup.add(catBody);

    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), catMat);
    catHead.position.set(-0.1, 0.035, 0.03);
    catHead.castShadow = true;
    catGroup.add(catHead);

    [-0.12, -0.08].forEach((ex, idx) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 4), catMat);
      ear.position.set(ex, 0.1, idx === 0 ? 0.01 : 0.055);
      catGroup.add(ear);
    });
    const catNose = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 8, 8),
      new THREE.MeshStandardMaterial({ color: "#FDA4AF", roughness: 0.6 })
    );
    catNose.position.set(-0.165, 0.028, 0.03);
    catGroup.add(catNose);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.11, -0.02, 0),
      new THREE.Vector3(0.16, -0.03, 0.07),
      new THREE.Vector3(0.08, -0.03, 0.12),
      new THREE.Vector3(-0.02, -0.03, 0.1),
    ]);
    const catTail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.02, 8, false), catMat);
    catGroup.add(catTail);
    scene.add(catGroup);

    // Pair of Lived-In Canvas Sneakers near Window Seat
    const shoeL = buildSneaker("#38BDF8");
    shoeL.position.set(0.12, 0.015, -1.68);
    shoeL.rotation.y = 0.45;
    scene.add(shoeL);
    const shoeR = buildSneaker("#38BDF8");
    shoeR.position.set(0.28, 0.015, -1.58);
    shoeR.rotation.y = 0.22;
    scene.add(shoeR);

    // Woven Laundry/Blanket Basket beside Dresser
    const basketProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.15, 0),
      new THREE.Vector2(0.19, 0.34),
      new THREE.Vector2(0.175, 0.34),
      new THREE.Vector2(0.14, 0.02),
    ];
    const basket = new THREE.Mesh(
      new THREE.LatheGeometry(basketProfile, 22),
      new THREE.MeshStandardMaterial({
        color: "#B4865C",
        bumpMap: rugTextures.bumpMap,
        bumpScale: 0.02,
        roughness: 0.9,
      })
    );
    basket.position.set(-1.66, 0, -2.28);
    basket.castShadow = true;
    scene.add(basket);
    const rolledBlanket = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.14, 0.2, 4, 0.05),
      new THREE.MeshStandardMaterial({ color: "#F5D0FE", roughness: 0.92 })
    );
    rolledBlanket.position.set(-1.66, 0.3, -2.28);
    rolledBlanket.rotation.set(0.2, 0.4, 0.15);
    scene.add(rolledBlanket);

    // Realistic Metal Watering Can + Blooming Pink Window Plant
    const canMat = new THREE.MeshStandardMaterial({
      color: "#D1D5DB",
      metalness: 0.72,
      roughness: 0.28,
    });
    const canGroup = new THREE.Group();
    canGroup.position.set(1.48, 0.73, -2.18);
    const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.085, 0.16, 20), canMat);
    canBody.position.y = 0.08;
    canBody.castShadow = true;
    canGroup.add(canBody);
    const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.18, 10), canMat);
    canSpout.position.set(-0.09, 0.12, 0);
    canSpout.rotation.z = 0.72;
    canGroup.add(canSpout);
    const canHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.01, 8, 16, Math.PI),
      canMat
    );
    canHandle.position.set(0.075, 0.1, 0);
    canHandle.rotation.z = -Math.PI / 2;
    canGroup.add(canHandle);
    scene.add(canGroup);

    const windowFlower = buildRealisticPlant(10, "#10B981", "#D97706", 1.15, true);
    windowFlower.position.set(1.75, 0.73, -2.35);
    scene.add(windowFlower);

    // Hanging Woven Baskets with Cascading Plants
    [
      [0.05, 2.38, -2.15, "#22C55E", 1.25],
      [1.45, 2.48, -2.15, "#10B981", 1.05],
    ].forEach(([px, py, pz, col, sc]) => {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 3.4 - (py as number), 6),
        new THREE.MeshStandardMaterial({ color: "#D6CEC0", roughness: 0.9 })
      );
      cord.position.set(px as number, ((py as number) + 3.4) / 2, pz as number);
      scene.add(cord);
      const hp = buildRealisticPlant(10, col as string, "#B45309", sc as number, false);
      hp.position.set(px as number, py as number, pz as number);
      scene.add(hp);
    });

    // Detailed Orange Backpack + Stacked Hardbound Books
    const packGroup = new THREE.Group();
    packGroup.position.set(-0.78, 0, -2.02);
    packGroup.rotation.y = 0.35;
    const packMat = new THREE.MeshStandardMaterial({ color: "#EA6B20", roughness: 0.78 });
    const packMain = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.42, 0.18, 4, 0.045), packMat);
    packMain.position.y = 0.21;
    packMain.castShadow = true;
    packGroup.add(packMain);
    const packPocket = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.2, 0.06, 3, 0.025),
      new THREE.MeshStandardMaterial({ color: "#F97316", roughness: 0.75 })
    );
    packPocket.position.set(0, 0.13, 0.1);
    packGroup.add(packPocket);
    scene.add(packGroup);

    const bookPalette = ["#2563EB", "#E11D48", "#D97706", "#7C3AED"];
    for (let b = 0; b < 4; b++) {
      const bk = buildDetailedBook(0.28, 0.052, 0.2, bookPalette[b]);
      bk.position.set(-0.28, b * 0.053, -1.85);
      bk.rotation.y = (b % 2 === 0 ? 1 : -1) * 0.15;
      scene.add(bk);
    }

    // ── Center-Back 6-Drawer Mahogany Dresser with Brass Pulls ──
    const dresserMat = new THREE.MeshStandardMaterial({
      color: "#7B3E44",
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.005,
      roughness: 0.56,
    });
    const dresser = new THREE.Mesh(
      new RoundedBoxGeometry(0.88, 1.56, 0.58, 3, 0.015),
      dresserMat
    );
    dresser.position.set(-2.35, 0.78, -2.35);
    dresser.castShadow = true;
    dresser.receiveShadow = true;
    scene.add(dresser);

    const brassMat = new THREE.MeshStandardMaterial({
      color: "#EAB308",
      metalness: 0.85,
      roughness: 0.25,
    });
    for (let d = 0; d < 6; d++) {
      const dr = new THREE.Mesh(
        new RoundedBoxGeometry(0.74, 0.19, 0.03, 2, 0.006),
        new THREE.MeshStandardMaterial({ color: "#8E4B52", roughness: 0.55 })
      );
      dr.position.set(-2.35, 0.18 + d * 0.24, -2.05);
      scene.add(dr);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.024), brassMat);
      handle.position.set(-2.35, 0.18 + d * 0.24, -2.025);
      scene.add(handle);
    }

    const dresserPlantA = buildRealisticPlant(10, "#10B981", "#B45309", 1.2, true);
    dresserPlantA.position.set(-2.52, 1.56, -2.35);
    scene.add(dresserPlantA);
    const dresserPlantB = buildRealisticPlant(9, "#22C55E", "#475569", 1.05, false);
    dresserPlantB.position.set(-2.12, 1.56, -2.35);
    scene.add(dresserPlantB);

    // Framed Back-Wall Corkboard with Pinned Polaroids & Sticky Notes
    const corkGroup = new THREE.Group();
    corkGroup.position.set(-2.35, 2.38, -2.785);
    const corkFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.76, 0.52, 0.024, 2, 0.005),
      new THREE.MeshStandardMaterial({ color: "#6E3A3C", roughness: 0.52 })
    );
    corkGroup.add(corkFrame);
    const corkBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.69, 0.45),
      new THREE.MeshStandardMaterial({ color: "#B88B58", roughness: 0.92 })
    );
    corkBoard.position.z = 0.013;
    corkGroup.add(corkBoard);
    [
      { x: -0.2, y: 0.06, w: 0.14, h: 0.16, rot: 0.09, col: "#FFFDF7", pin: "#E11D48" },
      { x: 0.01, y: 0.09, w: 0.11, h: 0.11, rot: -0.07, col: "#FDE68A", pin: "#0284C7" },
      { x: 0.19, y: 0.04, w: 0.15, h: 0.17, rot: -0.1, col: "#FFFDF7", pin: "#16A34A" },
      { x: -0.1, y: -0.11, w: 0.12, h: 0.1, rot: -0.05, col: "#BAE6FD", pin: "#D97706" },
      { x: 0.09, y: -0.1, w: 0.12, h: 0.1, rot: 0.08, col: "#FECDD3", pin: "#7C3AED" },
    ].forEach((item) => {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(item.w, item.h),
        new THREE.MeshStandardMaterial({ color: item.col, roughness: 0.72 })
      );
      card.position.set(item.x, item.y, 0.016);
      card.rotation.z = item.rot;
      corkGroup.add(card);
      const pinHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.01, 8, 8),
        new THREE.MeshStandardMaterial({ color: item.pin, roughness: 0.35 })
      );
      pinHead.position.set(item.x, item.y + item.h * 0.38, 0.022);
      corkGroup.add(pinHead);
    });
    scene.add(corkGroup);

    // ── LEFT WALL: REALISTIC BEVELED STUDY DESK, TECH GEAR & HERO NOTEBOOK ──
    const studyDesk = new THREE.Group();
    scene.add(studyDesk);

    const deskWoodMat = new THREE.MeshStandardMaterial({
      color: "#783B3F",
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.006,
      roughness: 0.5,
      metalness: 0.04,
    });
    const tabletop = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.056, 1.86, 4, 0.014),
      deskWoodMat
    );
    tabletop.position.set(-3.12, 0.76, -0.88);
    tabletop.castShadow = true;
    tabletop.receiveShadow = true;
    studyDesk.add(tabletop);

    const deskPedestal = new THREE.Mesh(
      new RoundedBoxGeometry(0.82, 0.73, 0.48, 3, 0.012),
      deskWoodMat
    );
    deskPedestal.position.set(-3.12, 0.365, -0.22);
    deskPedestal.castShadow = true;
    deskPedestal.receiveShadow = true;
    studyDesk.add(deskPedestal);

    for (let dd = 0; dd < 3; dd++) {
      const df = new THREE.Mesh(
        new RoundedBoxGeometry(0.025, 0.18, 0.4, 2, 0.005),
        new THREE.MeshStandardMaterial({ color: "#8B464B", roughness: 0.52 })
      );
      df.position.set(-2.7, 0.16 + dd * 0.22, -0.22);
      studyDesk.add(df);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), brassMat);
      knob.position.set(-2.68, 0.16 + dd * 0.22, -0.22);
      studyDesk.add(knob);
    }

    [
      [-3.48, 0.365, -1.72],
      [-2.74, 0.365, -1.72],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.73, 0.06, 2, 0.01), deskWoodMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      studyDesk.add(leg);
    });

    const deskMat = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.008, 1.08, 2, 0.004),
      new THREE.MeshStandardMaterial({
        color: "#252030",
        bumpMap: rugTextures.bumpMap,
        bumpScale: 0.004,
        roughness: 0.9,
      })
    );
    deskMat.position.set(-3.04, 0.792, -1.0);
    deskMat.receiveShadow = true;
    studyDesk.add(deskMat);

    // Realistic Swivel Stool with Contoured Cushion & 5-Star Rolling Caster Base
    const stoolGroup = new THREE.Group();
    stoolGroup.position.set(-2.32, 0, -0.92);
    const stoolCushion = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.08, 0.46, 6, 0.038),
      new THREE.MeshStandardMaterial({
        color: "#B46238",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.006,
        roughness: 0.65,
      })
    );
    stoolCushion.position.y = 0.5;
    stoolCushion.castShadow = true;
    stoolGroup.add(stoolCushion);

    const stoolPost = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.4, 14), brassMat);
    stoolPost.position.y = 0.27;
    stoolGroup.add(stoolPost);

    const wheelMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.6 });
    for (let w = 0; w < 5; w++) {
      const ang = (w / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.022, 0.028, 2, 0.008), brassMat);
      spoke.position.set(Math.cos(ang) * 0.11, 0.06, Math.sin(ang) * 0.11);
      spoke.rotation.y = -ang;
      spoke.rotation.z = -0.14;
      stoolGroup.add(spoke);

      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(Math.cos(ang) * 0.21, 0.022, Math.sin(ang) * 0.21);
      stoolGroup.add(wheel);
    }
    scene.add(stoolGroup);

    // Realistic Aluminum Laptop with Detailed Keyboard Deck & VSCode Display
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-3.16, 0.796, -1.26);
    laptopGroup.rotation.y = Math.PI * 0.48;
    const aluMat = new THREE.MeshStandardMaterial({
      color: "#CBD5E1",
      metalness: 0.78,
      roughness: 0.25,
    });
    const laptopBase = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.014, 0.29, 2, 0.005),
      [
        aluMat,
        aluMat,
        new THREE.MeshStandardMaterial({ map: laptopDeckTex, metalness: 0.35, roughness: 0.45 }),
        aluMat,
        aluMat,
        aluMat,
      ]
    );
    laptopBase.castShadow = true;
    laptopGroup.add(laptopBase);

    const laptopLid = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.27, 0.01, 2, 0.004),
      [
        aluMat,
        aluMat,
        aluMat,
        aluMat,
        new THREE.MeshBasicMaterial({ map: laptopScreenTex }),
        aluMat,
      ]
    );
    laptopLid.position.set(0, 0.135, -0.142);
    laptopLid.rotation.x = -0.18;
    laptopLid.castShadow = true;
    laptopGroup.add(laptopLid);
    studyDesk.add(laptopGroup);

    // Subtle Cyan Screen Glow Casting onto Desk & Notebook Edge
    const screenGlow = new THREE.PointLight("#7DD3FC", 0.42, 1.35, 1.8);
    screenGlow.position.set(-2.98, 1.02, -1.08);
    studyDesk.add(screenGlow);

    // Curved Power Cable from Laptop
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.36, 0.796, -1.26),
      new THREE.Vector3(-3.45, 0.795, -1.36),
      new THREE.Vector3(-3.5, 0.795, -1.52),
    ]);
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 12, 0.005, 6, false),
      new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.6 })
    );
    studyDesk.add(cable);

    // Realistic Articulated Silver Architect Lamp
    const chromeMat = new THREE.MeshStandardMaterial({
      color: "#E2E8F0",
      metalness: 0.85,
      roughness: 0.22,
    });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.022, 24), chromeMat);
    lampBase.position.set(-3.36, 0.8, -1.62);
    lampBase.castShadow = true;
    studyDesk.add(lampBase);

    const lampStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 10), chromeMat);
    lampStem1.position.set(-3.38, 0.99, -1.62);
    lampStem1.rotation.z = 0.22;
    studyDesk.add(lampStem1);
    const lampStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.38, 10), chromeMat);
    lampStem2.position.set(-3.26, 1.32, -1.58);
    lampStem2.rotation.z = -0.65;
    studyDesk.add(lampStem2);

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.14, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: "#CBD5E1",
        metalness: 0.75,
        roughness: 0.28,
        side: THREE.DoubleSide,
      })
    );
    lampShade.position.set(-3.12, 1.44, -1.52);
    lampShade.rotation.z = -0.75;
    lampShade.rotation.x = 0.28;
    lampShade.castShadow = true;
    studyDesk.add(lampShade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      new THREE.MeshBasicMaterial({ color: "#FFF7CC" })
    );
    bulb.position.set(-3.1, 1.41, -1.5);
    studyDesk.add(bulb);

    // Hollow Ceramic Pencil Cup + Pencils
    const cupProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.04, 0),
      new THREE.Vector2(0.045, 0.1),
      new THREE.Vector2(0.039, 0.1),
      new THREE.Vector2(0.036, 0.01),
      new THREE.Vector2(0, 0.01),
    ];
    const penCup = new THREE.Mesh(
      new THREE.LatheGeometry(cupProfile, 18),
      new THREE.MeshStandardMaterial({ color: "#E9D5FF", roughness: 0.32 })
    );
    penCup.position.set(-3.36, 0.788, -1.42);
    penCup.castShadow = true;
    studyDesk.add(penCup);

    [
      [-3.37, -1.43, 0.16, "#F59E0B"],
      [-3.35, -1.41, -0.18, "#38BDF8"],
      [-3.36, -1.42, 0.05, "#F43F5E"],
    ].forEach(([px, pz, tilt, col]) => {
      const pen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6),
        new THREE.MeshStandardMaterial({ color: col as string, roughness: 0.45 })
      );
      pen.position.set(px as number, 0.87, pz as number);
      pen.rotation.z = tilt as number;
      studyDesk.add(pen);
    });

    // Broad-leaf Desk Plant
    const deskPlant = buildRealisticPlant(9, "#10B981", "#A78BFA", 0.92, false);
    deskPlant.position.set(-3.22, 0.788, -0.35);
    studyDesk.add(deskPlant);

    // ── Real-Life Desk Tech & Everyday Accessories ──
    // Over-Ear Studio Headphones on Wooden Stand
    const hpStand = new THREE.Group();
    hpStand.position.set(-3.4, 0.788, -0.58);
    const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.014, 16), deskWoodMat);
    hpBase.position.y = 0.007;
    hpStand.add(hpBase);
    const hpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8), deskWoodMat);
    hpStem.position.y = 0.125;
    hpStand.add(hpStem);
    const hpBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.012, 8, 20, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.5 })
    );
    hpBand.position.y = 0.21;
    hpBand.rotation.y = Math.PI / 2;
    hpStand.add(hpBand);
    [-0.07, 0.07].forEach((hz) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.028, 16),
        new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.4, metalness: 0.25 })
      );
      cup.rotation.x = Math.PI / 2;
      cup.position.set(0, 0.19, hz);
      hpStand.add(cup);
    });
    studyDesk.add(hpStand);

    // Wireless Mouse on Desk Mat
    const wirelessMouse = new THREE.Mesh(
      new RoundedBoxGeometry(0.065, 0.028, 0.105, 3, 0.012),
      new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.35, metalness: 0.15 })
    );
    wirelessMouse.position.set(-2.96, 0.806, -1.48);
    wirelessMouse.castShadow = true;
    studyDesk.add(wirelessMouse);

    // Smartphone on Aluminum Desk Dock
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(-3.4, 0.79, -1.04);
    phoneGroup.rotation.y = Math.PI * 0.44;
    const dock = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.02, 0.07, 2, 0.005), aluMat);
    dock.position.y = 0.01;
    phoneGroup.add(dock);
    const phoneBody = new THREE.Mesh(
      new RoundedBoxGeometry(0.068, 0.138, 0.008, 2, 0.003),
      [
        aluMat,
        aluMat,
        aluMat,
        aluMat,
        new THREE.MeshBasicMaterial({ map: phoneScreenTex }),
        aluMat,
      ]
    );
    phoneBody.position.set(0, 0.08, -0.01);
    phoneBody.rotation.x = -0.28;
    phoneBody.castShadow = true;
    phoneGroup.add(phoneBody);
    studyDesk.add(phoneGroup);

    // Digital Walnut LED Desk Clock
    const deskClock = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.065, 0.145, 2, 0.006),
      [
        new THREE.MeshBasicMaterial({ map: clockTex }),
        deskWoodMat,
        deskWoodMat,
        deskWoodMat,
        deskWoodMat,
        deskWoodMat,
      ]
    );
    deskClock.position.set(-3.42, 0.82, -0.82);
    deskClock.rotation.y = 0.18;
    deskClock.castShadow = true;
    studyDesk.add(deskClock);

    // Steaming Ceramic Chai/Coffee Mug on Cork Coaster
    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.006, 20),
      new THREE.MeshStandardMaterial({ color: "#B88456", roughness: 0.9 })
    );
    coaster.position.set(-2.84, 0.794, -1.52);
    studyDesk.add(coaster);

    const mugProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.036, 0),
      new THREE.Vector2(0.042, 0.09),
      new THREE.Vector2(0.036, 0.09),
      new THREE.Vector2(0.034, 0.012),
      new THREE.Vector2(0, 0.012),
    ];
    const mugMesh = new THREE.Mesh(
      new THREE.LatheGeometry(mugProfile, 20),
      new THREE.MeshStandardMaterial({ color: "#FAF7F0", roughness: 0.25 })
    );
    mugMesh.position.set(-2.84, 0.797, -1.52);
    mugMesh.castShadow = true;
    studyDesk.add(mugMesh);
    const coffeeDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.035, 16),
      new THREE.MeshStandardMaterial({ color: "#3A1F14", roughness: 0.18 })
    );
    coffeeDisk.rotation.x = -Math.PI / 2;
    coffeeDisk.position.set(-2.84, 0.875, -1.52);
    studyDesk.add(coffeeDisk);
    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.025, 0.005, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#FAF7F0", roughness: 0.25 })
    );
    mugHandle.position.set(-2.8, 0.84, -1.52);
    mugHandle.rotation.z = -Math.PI / 2;
    studyDesk.add(mugHandle);

    // Gentle Steam Wisps Above Coffee Mug
    const steamCount = 14;
    const steamPos = new Float32Array(steamCount * 3);
    for (let s = 0; s < steamCount; s++) {
      steamPos[s * 3] = -2.84 + (Math.random() - 0.5) * 0.04;
      steamPos[s * 3 + 1] = 0.9 + (s / steamCount) * 0.22;
      steamPos[s * 3 + 2] = -1.52 + (Math.random() - 0.5) * 0.04;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    const steamPoints = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({
        map: dustTex,
        color: "#FFFFFF",
        size: 0.055,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    studyDesk.add(steamPoints);

    // Wall Calendar, Framed Prints, Sticky Notes & Floating Shelf above Study Desk
    const calendar = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.38),
      new THREE.MeshStandardMaterial({ map: calendarTex, roughness: 0.8 })
    );
    calendar.position.set(-3.57, 1.56, -0.82);
    calendar.rotation.y = Math.PI / 2;
    scene.add(calendar);

    // 2 Real Wooden Framed Art Prints on Left Wall
    const addWallFrame = (
      tex: THREE.Texture,
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      rotY: number
    ) => {
      const f = new THREE.Group();
      f.position.set(x, y, z);
      f.rotation.y = rotY;
      const border = new THREE.Mesh(new RoundedBoxGeometry(w + 0.04, h + 0.04, 0.022, 2, 0.004), trimMat);
      border.castShadow = true;
      f.add(border);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
      );
      art.position.z = 0.013;
      f.add(art);
      scene.add(f);
    };
    addWallFrame(printBotanicalTex, 0.34, 0.42, -3.57, 1.78, -1.48, Math.PI / 2);
    addWallFrame(printSunsetTex, 0.28, 0.35, -3.57, 1.74, -0.3, Math.PI / 2);
    addWallFrame(printBlueprintTex, 0.42, 0.52, 2.855, 1.72, -1.9, -Math.PI / 2);

    [
      [-3.56, 1.35, -1.42, "#FDE047"],
      [-3.56, 1.24, -1.22, "#A7F3D0"],
      [-3.56, 1.48, -0.45, "#F9A8D4"],
    ].forEach(([nx, ny, nz, col]) => {
      const note = new THREE.Mesh(
        new THREE.PlaneGeometry(0.11, 0.11),
        new THREE.MeshStandardMaterial({ color: col as string, roughness: 0.85 })
      );
      note.position.set(nx as number, ny as number, nz as number);
      note.rotation.y = Math.PI / 2;
      scene.add(note);
    });

    const wallShelf = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.045, 1.25, 2, 0.01),
      deskWoodMat
    );
    wallShelf.position.set(-3.45, 2.22, -1.12);
    wallShelf.castShadow = true;
    scene.add(wallShelf);
    const shelfPlant = buildRealisticPlant(8, "#34D399", "#D97706", 0.9, false);
    shelfPlant.position.set(-3.44, 2.24, -1.45);
    scene.add(shelfPlant);
    for (let sb = 0; sb < 4; sb++) {
      const sbook = buildDetailedBook(0.18, 0.24, 0.055, bookPalette[sb]);
      sbook.position.set(-3.45, 2.245, -0.78 - sb * 0.068);
      scene.add(sbook);
    }

    // ── RIGHT WARDROBE & REALISTIC PATCHWORK BED + PLUSH BEAR ──
    const wardrobe = new THREE.Mesh(
      new RoundedBoxGeometry(0.7, 2.4, 1.35, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: "#2F3548", roughness: 0.7 })
    );
    wardrobe.position.set(3.22, 1.2, -1.9);
    wardrobe.castShadow = true;
    scene.add(wardrobe);

    const bedGroup = new THREE.Group();
    bedGroup.position.set(2.35, 0, 1.05);
    const bedBase = new THREE.Mesh(
      new RoundedBoxGeometry(1.78, 0.34, 2.18, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: "#57323F", roughness: 0.72 })
    );
    bedBase.position.y = 0.17;
    bedBase.castShadow = true;
    bedGroup.add(bedBase);

    const headboard = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.92, 1.9, 3, 0.02),
      new THREE.MeshStandardMaterial({ color: "#4D2C3A", roughness: 0.65 })
    );
    headboard.position.set(1.15, 0.46, 0);
    headboard.rotation.y = Math.PI / 2;
    bedGroup.add(headboard);

    const mattress = new THREE.Mesh(
      new RoundedBoxGeometry(1.82, 0.24, 2.22, 5, 0.055),
      new THREE.MeshStandardMaterial({
        map: fabricTextures.quiltMap,
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.015,
        roughness: 0.9,
      })
    );
    mattress.position.y = 0.44;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    bedGroup.add(mattress);

    const pillowBed = new THREE.Mesh(
      new RoundedBoxGeometry(0.72, 0.14, 0.46, 5, 0.05),
      new THREE.MeshStandardMaterial({
        color: "#6A9EC2",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.008,
        roughness: 0.88,
      })
    );
    pillowBed.position.set(0.35, 0.61, -0.46);
    pillowBed.rotation.y = -0.25;
    pillowBed.castShadow = true;
    bedGroup.add(pillowBed);

    // Detailed Plush Teddy Bear with Eyes & Limbs
    const bearMat = new THREE.MeshStandardMaterial({
      color: "#7C6D8A",
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.92,
    });
    const bear = new THREE.Group();
    bear.position.set(0.55, 0.69, -0.82);
    bear.rotation.y = -0.52;
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), bearMat);
    bearBody.scale.set(1, 1.12, 0.88);
    bearBody.castShadow = true;
    bear.add(bearBody);
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.098, 16, 14), bearMat);
    bearHead.position.y = 0.2;
    bearHead.castShadow = true;
    bear.add(bearHead);
    const snout = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#D6CADD", roughness: 0.9 })
    );
    snout.position.set(0, 0.18, 0.088);
    bear.add(snout);
    [-0.032, 0.032].forEach((ex) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.01, 8, 8),
        new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.2 })
      );
      eye.position.set(ex, 0.22, 0.09);
      bear.add(eye);
    });
    [-0.075, 0.075].forEach((bx) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), bearMat);
      ear.position.set(bx, 0.29, 0);
      bear.add(ear);
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), bearMat);
      arm.scale.set(0.8, 1.4, 0.8);
      arm.position.set(bx * 1.8, 0.04, 0.04);
      arm.rotation.z = bx < 0 ? 0.5 : -0.5;
      bear.add(arm);
    });
    bedGroup.add(bear);
    scene.add(bedGroup);

    // Bedside Nightstand + Glowing Warm Table Lamp next to Bed
    const nightstand = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.56, 0.46, 3, 0.015),
      deskWoodMat
    );
    nightstand.position.set(3.26, 0.28, -0.45);
    nightstand.castShadow = true;
    nightstand.receiveShadow = true;
    scene.add(nightstand);

    const nightLampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.3 })
    );
    nightLampBase.position.set(3.26, 0.63, -0.45);
    scene.add(nightLampBase);
    const nightLampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 0.16, 20, 1, false),
      new THREE.MeshStandardMaterial({
        color: "#FFE8B8",
        emissive: "#FFB048",
        emissiveIntensity: 0.55,
        roughness: 0.85,
      })
    );
    nightLampShade.position.set(3.26, 0.78, -0.45);
    scene.add(nightLampShade);
    const bedsideLight = new THREE.PointLight("#FFBC66", 1.5, 3.2, 1.6);
    bedsideLight.position.set(3.15, 0.8, -0.42);
    scene.add(bedsideLight);

    // Acoustic Guitar Leaning against Right Wardrobe
    const guitar = buildAcousticGuitar();
    guitar.position.set(2.74, 0.26, -1.25);
    guitar.rotation.set(-0.14, -0.45, 0.08);
    scene.add(guitar);

    // Lush Foreground Fern Plant
    const fgPlant = buildRealisticPlant(14, "#16A34A", "#57323F", 1.75, false);
    fgPlant.position.set(-2.95, 0, 1.35);
    scene.add(fgPlant);

    // ── Floating Golden Sunlight Dust Motes ──
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = -2.8 + Math.random() * 4.4;
      motePos[i * 3 + 1] = 0.55 + Math.random() * 2.1;
      motePos[i * 3 + 2] = -2.4 + Math.random() * 2.4;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const dustMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        map: dustTex,
        size: 0.055,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(dustMotes);

    // ── THE HERO OBJECT ON THE STUDY TABLE: HIMANG'S CLICKABLE 3D NOTEBOOK ──
    const notebookGroup = new THREE.Group();
    notebookGroup.position.set(-2.95, 0.8, -0.74);
    notebookGroup.rotation.y = Math.PI * 0.42;
    studyDesk.add(notebookGroup);

    const paperBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.03, 0.48),
      new THREE.MeshStandardMaterial({ color: "#FAF5E8", roughness: 0.86 })
    );
    paperBlock.position.y = 0.017;
    paperBlock.castShadow = true;
    notebookGroup.add(paperBlock);

    const coverMatSide = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.48 });
    const coverTop = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.008, 0.5, 2, 0.003),
      [
        coverMatSide,
        coverMatSide,
        new THREE.MeshStandardMaterial({
          map: coverTex,
          roughness: 0.38,
          metalness: 0.06,
        }),
        coverMatSide,
        coverMatSide,
        coverMatSide,
      ]
    );
    coverTop.position.y = 0.036;
    coverTop.castShadow = true;
    notebookGroup.add(coverTop);

    const tabColors = ["#FF8FA3", "#FFD166", "#74C0FC", "#63E6BE", "#C084FC", "#FFA96B"];
    tabColors.forEach((col, i) => {
      const tab = new THREE.Mesh(
        new RoundedBoxGeometry(0.03, 0.004, 0.055, 1, 0.001),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
      );
      tab.position.set(0.195, 0.018 + i * 0.002, -0.17 + i * 0.068);
      notebookGroup.add(tab);
    });

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.31, 44),
      new THREE.MeshBasicMaterial({
        color: "#FFD166",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.set(-2.95, 0.797, -0.74);
    studyDesk.add(beaconRing);

    // ── Raycaster Click Interaction (Notebook + Study Table) ──
    const clickableObjects: THREE.Object3D[] = [notebookGroup, coverTop, paperBlock, deskMat, tabletop];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const checkHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(clickableObjects, true).length > 0;
    };

    let hoveringLocal = false;

    const onPointerMove = (e: PointerEvent) => {
      const hit = checkHit(e.clientX, e.clientY);
      if (hit !== hoveringLocal) {
        hoveringLocal = hit;
        setIsHoveringNotebook(hit);
        renderer.domElement.style.cursor = hit ? "pointer" : "grab";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (glideRef.current && !glideRef.current.openOnArrival) {
        glideRef.current = null;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 14 && checkHit(e.clientX, e.clientY)) {
        triggerNotebookOpen();
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = getResponsiveFov(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getResponsiveDpr(w));
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // ── Animation Loop ──
    let rafId = 0;
    const clock = new THREE.Clock();
    const projectedPos = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      catBody.scale.y = 0.7 + Math.sin(t * 1.8) * 0.028;

      // Gentle upward drift of golden sunlight dust motes & mug steam
      const attr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let py = attr.getY(i) + 0.0007;
        if (py > 2.65) py = 0.55;
        attr.setY(i, py);
      }
      attr.needsUpdate = true;

      const sAttr = steamGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let s = 0; s < steamCount; s++) {
        let sy = sAttr.getY(s) + 0.0011;
        if (sy > 1.14) sy = 0.9;
        sAttr.setY(s, sy);
        sAttr.setX(s, -2.84 + Math.sin(t * 2 + s) * 0.015);
      }
      sAttr.needsUpdate = true;

      // Soft cozy shimmer on fairy light bulbs
      fairyBulbs.forEach((b, idx) => {
        const s = 0.92 + Math.sin(t * 2.5 + idx * 0.8) * 0.12;
        b.scale.setScalar(s);
      });

      const targetY = hoveringLocal ? 0.84 : 0.8;
      notebookGroup.position.y += (targetY - notebookGroup.position.y) * 0.14;
      const targetScale = hoveringLocal ? 1.05 : 1.0;
      notebookGroup.scale.x += (targetScale - notebookGroup.scale.x) * 0.14;
      notebookGroup.scale.y += (targetScale - notebookGroup.scale.y) * 0.14;
      notebookGroup.scale.z += (targetScale - notebookGroup.scale.z) * 0.14;

      const ringScale = 1 + Math.sin(t * 2.6) * 0.06;
      beaconRing.scale.set(ringScale, ringScale, 1);

      if (glideRef.current) {
        const g = glideRef.current;
        const elapsed = performance.now() - g.startTime;
        const rawT = Math.min(1, elapsed / g.durationMs);
        const eased = 1 - Math.pow(1 - rawT, 3);

        camera.position.lerpVectors(g.startPos, g.endPos, eased);
        controls.target.lerpVectors(g.startTarget, g.endTarget, eased);
        camera.lookAt(controls.target);

        if (rawT >= 1) {
          const shouldOpen = g.openOnArrival;
          glideRef.current = null;
          if (shouldOpen) {
            onOpenRef.current();
            return;
          }
        }
      } else {
        controls.update();
        // Keep camera strictly inside physical room walls, floor, and ceiling
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.15, 3.15);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.7, 3.0);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.3, 2.8);
        camera.lookAt(controls.target);
      }

      renderer.render(scene, camera);

      if (labelRef.current) {
        projectedPos.set(
          notebookGroup.position.x,
          notebookGroup.position.y + 0.22,
          notebookGroup.position.z
        );
        projectedPos.project(camera);
        const curW = container.clientWidth || window.innerWidth;
        const curH = container.clientHeight || window.innerHeight;
        const visible = !isZoomingRef.current && projectedPos.z < 1 && projectedPos.z > -1;
        if (visible) {
          labelRef.current.style.display = "inline-flex";
          labelRef.current.style.left = `${(projectedPos.x * 0.5 + 0.5) * curW}px`;
          labelRef.current.style.top = `${(-projectedPos.y * 0.5 + 0.5) * curH}px`;
        } else {
          labelRef.current.style.display = "none";
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmrem.dispose();
      floorTextures.map.dispose();
      floorTextures.bumpMap.dispose();
      floorTextures.roughnessMap.dispose();
      plasterBump.dispose();
      fabricTextures.quiltMap.dispose();
      fabricTextures.bumpMap.dispose();
      rugTextures.map.dispose();
      rugTextures.bumpMap.dispose();
      ceilingTex.dispose();
      sunsetTex.dispose();
      laptopDeckTex.dispose();
      laptopScreenTex.dispose();
      calendarTex.dispose();
      coverTex.dispose();
      dustTex.dispose();
      contactShadowTex.dispose();
      tabbyTex.dispose();
      printBotanicalTex.dispose();
      printSunsetTex.dispose();
      printBlueprintTex.dispose();
      phoneScreenTex.dispose();
      clockTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [triggerNotebookOpen]);

  if (webglUnsupported) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#2A1E35] text-white p-6 text-center space-y-4">
        <p className="font-space font-bold text-xl">Himang&apos;s Sunset Study Room</p>
        <p className="font-inter text-sm text-slate-300 max-w-md">
          WebGL is unavailable on this browser—open the interactive notebook portfolio directly below.
        </p>
        <button
          type="button"
          onClick={onOpenNotebook}
          className="px-5 py-2.5 rounded-lg bg-[#FFD166] text-[#0F172A] font-space font-extrabold text-sm cursor-pointer"
        >
          Open Notebook →
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#2A1E35] select-none">
      <div ref={mountRef} className="w-full h-full" />

      <button
        ref={labelRef}
        type="button"
        onClick={triggerNotebookOpen}
        style={{
          display: "none",
          transform: "translate(-50%, -100%)",
        }}
        className={`absolute z-20 items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border font-space text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap shadow-lg transition-transform cursor-pointer ${
          isHoveringNotebook
            ? "bg-[#FFD166] text-[#0F172A] border-[#0F172A] scale-110"
            : "bg-[#2A1E35]/85 backdrop-blur-md text-white border-[#FFD166]/80 hover:bg-[#FFD166] hover:text-[#0F172A]"
        } ${isZoomingIn ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <BookOpen className="w-3.5 h-3.5 shrink-0" />
        <span className="sm:hidden">Tap Notebook</span>
        <span className="hidden sm:inline">Click Notebook to Open</span>
      </button>

      <header className="pointer-events-none absolute top-3 sm:top-4 pt-[env(safe-area-inset-top)] inset-x-3 sm:inset-x-6 flex flex-wrap items-center justify-between gap-2 sm:gap-3 z-30">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 bg-[#2A1E35]/75 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 text-white shadow-lg">
          <Image
            src="/images/hp-logo-white.png"
            alt="Himang Panchal logo"
            width={36}
            height={36}
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <span className="font-space font-extrabold text-sm sm:text-base tracking-wide">
            Himang Panchal
          </span>
        </div>

        <button
          type="button"
          onClick={triggerNotebookOpen}
          className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#FFD166] hover:bg-[#FDE047] text-[#0F172A] font-space font-extrabold text-xs sm:text-sm shadow-[0_10px_25px_rgba(255,209,102,0.3)] border border-black/20 transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Open Notebook →</span>
          <span className="hidden sm:inline">Open Notebook on Table →</span>
        </button>
      </header>

      <div className="pointer-events-none absolute bottom-3 sm:bottom-5 pb-[env(safe-area-inset-bottom)] inset-x-3 sm:inset-x-4 flex justify-center z-30">
        <div className="pointer-events-auto max-w-full overflow-x-auto inline-flex items-center gap-1 sm:gap-1.5 bg-[#2A1E35]/80 backdrop-blur-md border border-white/15 rounded-full p-1 sm:p-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => flyToPreset("overview")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span>{PRESETS.overview.label}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToPreset("desk")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#FFD166] shrink-0" />
            <span>{PRESETS.desk.label}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToPreset("window")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <Sun className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
            <span>{PRESETS.window.label}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
