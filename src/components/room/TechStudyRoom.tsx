"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import AnimatedHpLogo from "../AnimatedHpLogo";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  BookOpen,
  Columns2,
  DoorOpen,
  Eye,
  Lightbulb,
  Moon,
  RotateCcw,
  Sun,
  Sunset,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  LightingMode,
  createWoodFloorTextures,
  createWoodFurnitureTexture,
  createRealWallTextures,
  createFabricTextures,
  createRugTextures,
  createLeafClusterTexture,
  createAnalogClockTexture,
  createLaptopDeckTexture,
  createLaptopScreenTexture,
  createMonitorScreenTexture,
  createCalendarTexture,
  createNotebookCoverTexture,
  createDustParticleTexture,
  createContactShadowTexture,
  createTabbyCatTexture,
  createFramedPrintTexture,
  createPhoneScreenTexture,
  createDigitalClockTexture,
} from "./roomTextures";
import { buildOutdoorNature } from "./roomNature";
import { createRoomAudioEngine } from "./roomAudio";

interface TechStudyRoomProps {
  onOpenNotebook: () => void;
}

type CameraPreset = "overview" | "desk" | "window" | "door";

interface MovableItem {
  id: string;
  label: string;
  object: THREE.Object3D;
  homePos: THREE.Vector3;
  targetPos: THREE.Vector3 | null;
  baseOffsetY: number;
  floorOnly?: boolean;
  isNotebook?: boolean;
  onClick?: () => void;
  shadow?: THREE.Mesh;
  bounds?: { minX: number; maxX: number; minZ: number; maxZ: number };
}

interface SupportSurface {
  name: string;
  mesh: THREE.Object3D;
  y: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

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
    pos: [2.15, 1.92, 2.75],
    target: [-0.45, 1.05, -0.85],
    label: "Room",
  },
  desk: {
    pos: [-1.42, 1.48, -0.28],
    target: [-3.02, 0.9, -0.95],
    label: "Desk",
  },
  window: {
    pos: [-0.15, 1.45, -0.25],
    target: [0.65, 1.32, -3.2],
    label: "Nature",
  },
  door: {
    pos: [-0.95, 1.52, 1.95],
    target: [-3.55, 1.1, 0.98],
    label: "Door",
  },
};

function buildRealisticPlant(
  stemCount: number,
  leafMat: THREE.Material,
  potColor: string,
  scale = 1,
  withBlossoms = false
): THREE.Group {
  const group = new THREE.Group();

  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.068 * scale, 0),
    new THREE.Vector2(0.092 * scale, 0.13 * scale),
    new THREE.Vector2(0.098 * scale, 0.148 * scale),
    new THREE.Vector2(0.086 * scale, 0.148 * scale),
    new THREE.Vector2(0.076 * scale, 0.126 * scale),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potProfile, 20),
    new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.64, metalness: 0.04 })
  );
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Subtle terracotta saucer dish under pot
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.072 * scale, 0.012 * scale, 18),
    new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.72 })
  );
  saucer.position.y = 0.006 * scale;
  saucer.receiveShadow = true;
  group.add(saucer);

  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(0.076 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#2B1D14", roughness: 0.96 })
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.128 * scale;
  group.add(soil);

  const stemMat = new THREE.MeshStandardMaterial({ color: "#2D5232", roughness: 0.75 });
  const leafCardGeo = new THREE.PlaneGeometry(0.16 * scale, 0.16 * scale);

  for (let i = 0; i < stemCount; i++) {
    const angle = (i / stemCount) * Math.PI * 2 + (i % 2) * 0.28;
    const reach = (0.085 + (i % 3) * 0.036) * scale;
    const height = (0.19 + (i % 3) * 0.055) * scale;

    const endX = Math.cos(angle) * reach;
    const endZ = Math.sin(angle) * reach;

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.12 * scale, 0),
      new THREE.Vector3(endX * 0.45, height * 0.88, endZ * 0.45),
      new THREE.Vector3(endX, height * 0.76, endZ)
    );
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.0045 * scale, 5, false),
      stemMat
    );
    stem.castShadow = true;
    group.add(stem);

    // Real alpha-cutout leaf spray cluster
    const leafCard = new THREE.Mesh(leafCardGeo, leafMat);
    leafCard.position.set(endX, height * 0.78, endZ);
    leafCard.rotation.order = "YXZ";
    leafCard.rotation.y = -angle + Math.PI / 2;
    leafCard.rotation.x = 0.55 + (i % 3) * 0.2;
    leafCard.castShadow = true;
    group.add(leafCard);

    if (withBlossoms && i % 3 === 0) {
      const petal = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.02 * scale, 0),
        new THREE.MeshStandardMaterial({ color: "#F48A94", roughness: 0.55 })
      );
      petal.position.set(endX * 0.9, height * 0.92, endZ * 0.9);
      group.add(petal);
    }
  }

  return group;
}

function buildDetailedBook(w: number, h: number, d: number, coverColor: string): THREE.Group {
  const g = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.58 });
  const pagesMat = new THREE.MeshStandardMaterial({ color: "#F5EFE0", roughness: 0.92 });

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
    new THREE.MeshStandardMaterial({ color: "#F3F1EC", roughness: 0.82 })
  );
  sole.position.y = 0.0125;
  sole.castShadow = true;
  shoe.add(sole);

  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(0.098, 0.065, 0.21, 3, 0.022),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 })
  );
  upper.position.set(0, 0.05, -0.005);
  upper.castShadow = true;
  shoe.add(upper);

  const toeCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#ECEAE4", roughness: 0.7 })
  );
  toeCap.scale.set(1, 0.55, 1.15);
  toeCap.position.set(0, 0.036, 0.088);
  shoe.add(toeCap);

  return shoe;
}

function buildCurtainPanel(width: number, height: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 18, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const wave = Math.sin(x * 26) * 0.032;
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
    new THREE.MeshStandardMaterial({ color: "#B87342", roughness: 0.38, metalness: 0.06 })
  );
  body.position.y = 0.22;
  body.castShadow = true;
  guitar.add(body);

  const soundHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 20),
    new THREE.MeshStandardMaterial({ color: "#1C120B", roughness: 0.95 })
  );
  soundHole.position.set(0, 0.26, 0.095);
  guitar.add(soundHole);

  const rosette = new THREE.Mesh(
    new THREE.RingGeometry(0.048, 0.056, 24),
    new THREE.MeshStandardMaterial({ color: "#E6C79C", roughness: 0.5 })
  );
  rosette.position.set(0, 0.26, 0.096);
  guitar.add(rosette);

  const bridge = new THREE.Mesh(
    new RoundedBoxGeometry(0.1, 0.022, 0.014, 1, 0.003),
    new THREE.MeshStandardMaterial({ color: "#2D1B10", roughness: 0.55 })
  );
  bridge.position.set(0, 0.12, 0.095);
  guitar.add(bridge);

  const neck = new THREE.Mesh(
    new RoundedBoxGeometry(0.048, 0.46, 0.028, 2, 0.004),
    new THREE.MeshStandardMaterial({ color: "#5C3317", roughness: 0.5 })
  );
  neck.position.set(0, 0.64, 0.068);
  neck.castShadow = true;
  guitar.add(neck);

  // 6 fine metallic strings
  const stringMat = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    metalness: 0.9,
    roughness: 0.2,
  });
  for (let s = 0; s < 6; s++) {
    const sx = -0.018 + s * 0.0072;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.72, 4), stringMat);
    wire.position.set(sx, 0.48, 0.096);
    guitar.add(wire);
  }

  const headstock = new THREE.Mesh(
    new RoundedBoxGeometry(0.072, 0.12, 0.024, 2, 0.005),
    new THREE.MeshStandardMaterial({ color: "#3E210F", roughness: 0.45 })
  );
  headstock.position.set(0, 0.9, 0.068);
  guitar.add(headstock);

  return guitar;
}

export default function TechStudyRoom({ onOpenNotebook }: TechStudyRoomProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLButtonElement>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [isHoveringNotebook, setIsHoveringNotebook] = useState(false);
  const [isZoomingIn, setIsZoomingIn] = useState(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>("golden");
  const [curtainsClosed, setCurtainsClosed] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hoverTip, setHoverTip] = useState<string | null>(null);
  const [hasMovedItems, setHasMovedItems] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const isZoomingRef = useRef(false);
  const notebookRef = useRef<THREE.Group | null>(null);
  const applyLightingRef = useRef<((mode: LightingMode) => void) | null>(null);
  const toggleCurtainsRef = useRef<(() => void) | null>(null);
  const toggleRoomLightRef = useRef<(() => void) | null>(null);
  const setSoundEnabledRef = useRef<((enabled: boolean) => void) | null>(null);
  const resetLayoutRef = useRef<(() => void) | null>(null);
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

  const selectLightingMode = useCallback((mode: LightingMode) => {
    setLightingMode(mode);
    applyLightingRef.current?.(mode);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setSoundEnabledRef.current?.(next);
      return next;
    });
  }, []);

  const triggerNotebookOpen = useCallback(() => {
    if (isZoomingRef.current) return;
    isZoomingRef.current = true;
    setIsZoomingIn(true);

    if (!cameraRef.current || !controlsRef.current || !notebookRef.current) {
      onOpenRef.current();
      return;
    }

    const nbPos = new THREE.Vector3();
    notebookRef.current.getWorldPosition(nbPos);
    // Approach smoothly along camera direction toward wherever the user placed the notebook
    const approach = cameraRef.current.position.clone().sub(nbPos);
    approach.y = 0;
    if (approach.lengthSq() < 0.01) approach.set(1, 0, 0.25);
    approach.normalize();
    const endPos = nbPos
      .clone()
      .addScaledVector(approach, 0.85)
      .add(new THREE.Vector3(0, 0.54, 0));
    endPos.x = THREE.MathUtils.clamp(endPos.x, -3.1, 3.1);
    endPos.y = THREE.MathUtils.clamp(endPos.y, 0.72, 2.95);
    endPos.z = THREE.MathUtils.clamp(endPos.z, -2.25, 2.75);

    controlsRef.current.enabled = false;
    // Start the time-travel vortex immediately with zero click delay while gently pushing camera in!
    onOpenRef.current();
    glideRef.current = {
      startPos: cameraRef.current.position.clone(),
      startTarget: controlsRef.current.target.clone(),
      endPos,
      endTarget: nbPos.clone(),
      startTime: performance.now(),
      durationMs: 280,
      openOnArrival: false,
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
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
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#C9B7A2");
    scene.fog = new THREE.Fog("#E6D4BE", 12, 34);

    // Physical PBR Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(width, height),
      width / height,
      0.1,
      60
    );
    camera.position.set(...PRESETS.overview.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    if (width < height) {
      controls.target.set(-0.68, 1.05, -0.85);
    } else {
      controls.target.set(...PRESETS.overview.target);
    }
    controls.minDistance = 1.15;
    controls.maxDistance = 5.1;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.49;
    // Allow generous orbiting inside the room while strictly clamping camera position inside walls
    controls.minAzimuthAngle = -Math.PI * 0.9;
    controls.maxAzimuthAngle = Math.PI * 0.9;
    controlsRef.current = controls;

    // ── Physical Lighting Rig (Supports Golden Hour / Daylight / Night) ──
    const hemiLight = new THREE.HemisphereLight("#FFF1DC", "#6B5642", 0.85);
    scene.add(hemiLight);

    // Real Sun DirectionalLight placed OUTSIDE the casement bay window casting real pane shadows
    const sunDir = new THREE.DirectionalLight("#FFD08A", 3.2);
    sunDir.position.set(1.9, 2.9, -5.8);
    sunDir.target.position.set(-1.3, 0.35, 0.45);
    sunDir.castShadow = true;
    sunDir.shadow.mapSize.set(2048, 2048);
    sunDir.shadow.camera.near = 0.8;
    sunDir.shadow.camera.far = 16;
    sunDir.shadow.camera.left = -4.5;
    sunDir.shadow.camera.right = 4.5;
    sunDir.shadow.camera.top = 4.5;
    sunDir.shadow.camera.bottom = -4.5;
    sunDir.shadow.bias = -0.0004;
    sunDir.shadow.normalBias = 0.02;
    scene.add(sunDir);
    scene.add(sunDir.target);

    const windowBounce = new THREE.PointLight("#FFCB85", 2.4, 8.5, 1.5);
    windowBounce.position.set(0.65, 1.65, -2.15);
    scene.add(windowBounce);

    const ceilingLight = new THREE.PointLight("#FFF1D4", 0, 14, 1.15);
    ceilingLight.position.set(0, 3.05, 0.2);
    scene.add(ceilingLight);

    const ceilingFill = new THREE.PointLight("#FFE6C2", 0, 16, 1.0);
    ceilingFill.position.set(0.35, 2.25, -0.45);
    scene.add(ceilingFill);

    const hallwayLight = new THREE.PointLight("#FFE1B8", 1.6, 4.5, 1.5);
    hallwayLight.position.set(-4.15, 2.25, 1.07);
    scene.add(hallwayLight);

    // Ambient procedural nature soundscape (Day birds, Golden evening, Night crickets & owl)
    const audio = createRoomAudioEngine();
    setSoundEnabledRef.current = (enabled: boolean) => {
      audio.setEnabled(enabled);
    };

    // ── Real PBR Textures & Materials ──
    const floorTextures = createWoodFloorTextures();
    const wallTextures = createRealWallTextures();
    const oakTex = createWoodFurnitureTexture("#C29B72", "#7C5A3D", false);
    const doorOakTex = createWoodFurnitureTexture("#A87E58", "#65472D", true);
    const walnutTex = createWoodFurnitureTexture("#5B4332", "#2F2016", false);
    const fabricTextures = createFabricTextures();
    const rugTextures = createRugTextures();
    const calendarTex = createCalendarTexture();
    const analogClockTex = createAnalogClockTexture();
    const laptopDeckTex = createLaptopDeckTexture();
    const laptopScreenTex = createLaptopScreenTexture();
    const monitorScreenTex = createMonitorScreenTexture();
    const coverTex = createNotebookCoverTexture();
    const dustTex = createDustParticleTexture();
    const contactShadowTex = createContactShadowTexture();
    const tabbyTex = createTabbyCatTexture();
    const printBotanicalTex = createFramedPrintTexture("botanical");
    const printSunsetTex = createFramedPrintTexture("sunset");
    const phoneScreenTex = createPhoneScreenTexture();
    let clockTex = createDigitalClockTexture(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
    );
    const leafTexIndoorA = createLeafClusterTexture(["#286133", "#3D7E42", "#5D9F50"]);
    const leafTexIndoorB = createLeafClusterTexture(["#1F5638", "#327549", "#4B975C"]);

    const indoorLeafMatA = new THREE.MeshStandardMaterial({
      map: leafTexIndoorA,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.62,
    });
    const indoorLeafMatB = new THREE.MeshStandardMaterial({
      map: leafTexIndoorB,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.6,
    });

    const addContactShadow = (x: number, y: number, z: number, sx: number, sz: number) => {
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(x, y, z);
      scene.add(sh);
      return sh;
    };

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTextures.map,
      bumpMap: wallTextures.bumpMap,
      bumpScale: 0.008,
      roughness: 0.9,
      side: THREE.FrontSide,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: "#F9F8F5",
      roughness: 0.48,
    });

    const oakMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.005,
      roughness: 0.48,
      metalness: 0.03,
    });

    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.005,
      roughness: 0.5,
      metalness: 0.04,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: "#D8B15B",
      metalness: 0.88,
      roughness: 0.24,
    });

    const addWall = (w: number, h: number, pos: [number, number, number], rotY: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
      m.position.set(...pos);
      m.rotation.y = rotY;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };

    // ── REAL 3D OUTDOOR NATURE WORLD (Sky Dome, Clouds, Trees, Hills, Balcony) ──
    const nature = buildOutdoorNature("golden");
    scene.add(nature.group);

    // ── ROOM SHELL: Oak Plank Floor, Woven Area Rug, Plaster Walls, Ceiling & Downlights ──
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 6.0),
      new THREE.MeshStandardMaterial({
        map: floorTextures.map,
        bumpMap: floorTextures.bumpMap,
        bumpScale: 0.014,
        roughnessMap: floorTextures.roughnessMap,
        roughness: 0.55,
        metalness: 0.04,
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
        bumpScale: 0.014,
        roughness: 0.94,
      })
    );
    rug.position.set(-1.1, 0.008, -0.35);
    rug.receiveShadow = true;
    scene.add(rug);

    // Subtle Rug Fringes
    const fringeMat = new THREE.MeshStandardMaterial({ color: "#E5DDD0", roughness: 0.95 });
    for (let f = -1.0; f <= 1.0; f += 0.12) {
      [-2.52, 0.32].forEach((fx) => {
        const tassel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.005, 0.025), fringeMat);
        tassel.position.set(fx, 0.004, -0.35 + f);
        scene.add(tassel);
      });
    }

    // Real Matte Architectural Ceiling + Crown Molding + 4 Recessed Downlights + Ceiling Fan
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 6.0),
      new THREE.MeshStandardMaterial({
        color: "#FAF9F6",
        bumpMap: wallTextures.bumpMap,
        bumpScale: 0.004,
        roughness: 0.94,
      })
    );
    ceiling.position.set(0, 3.4, 0.2);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.receiveShadow = true;
    scene.add(ceiling);

    const downlightMats: THREE.MeshBasicMaterial[] = [];
    [
      [-1.7, -1.1],
      [1.7, -1.1],
      [-1.7, 1.5],
      [1.7, 1.5],
    ].forEach(([dx, dz]) => {
      const bezel = new THREE.Mesh(
        new THREE.RingGeometry(0.065, 0.095, 24),
        new THREE.MeshStandardMaterial({ color: "#DCD6CC", roughness: 0.4, side: THREE.DoubleSide })
      );
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(dx, 3.394, dz);
      scene.add(bezel);
      const lensMat = new THREE.MeshBasicMaterial({ color: "#56534F" });
      downlightMats.push(lensMat);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(dx, 3.393, dz);
      scene.add(lens);
    });

    // Sleek Modern Matte-Black & Walnut Ceiling Fan
    const fanGroup = new THREE.Group();
    fanGroup.position.set(0, 3.04, 0.2);
    const fanRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: "#27272A", metalness: 0.7, roughness: 0.35 })
    );
    fanRod.position.y = 0.2;
    fanGroup.add(fanRod);
    const fanHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.1, 0.08, 22),
      new THREE.MeshStandardMaterial({ color: "#27272A", metalness: 0.65, roughness: 0.35 })
    );
    fanGroup.add(fanHub);
    const bladesPivot = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const arm = new THREE.Group();
      arm.rotation.y = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new RoundedBoxGeometry(0.58, 0.012, 0.11, 2, 0.004),
        walnutMat
      );
      blade.position.set(0.36, 0, 0);
      blade.rotation.x = 0.1;
      blade.castShadow = true;
      arm.add(blade);
      bladesPivot.add(arm);
    }
    fanGroup.add(bladesPivot);
    scene.add(fanGroup);

    // Front & Right solid walls
    addWall(7.2, 3.4, [0, 1.7, 3.2], Math.PI);
    addWall(6.0, 3.4, [3.6, 1.7, 0.2], -Math.PI / 2);

    // Back wall built around REAL window aperture (x: -0.58..1.88, y: 0.76..2.54)
    addWall(3.02, 3.4, [-2.09, 1.7, -2.8], 0);
    addWall(1.72, 3.4, [2.74, 1.7, -2.8], 0);
    addWall(2.46, 0.76, [0.65, 0.38, -2.8], 0);
    addWall(2.46, 0.86, [0.65, 2.97, -2.8], 0);

    // Left wall built around REAL bedroom door aperture (z: 0.62..1.52, y: 0..2.12)
    addWall(3.42, 3.4, [-3.6, 1.7, -1.09], Math.PI / 2);
    addWall(1.68, 3.4, [-3.6, 1.7, 2.36], Math.PI / 2);
    addWall(0.9, 1.28, [-3.6, 2.76, 1.07], Math.PI / 2);

    // Architectural Baseboards & Crown Molding
    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    // Left baseboard split around real door!
    addBox(0.03, 0.12, 3.42, -3.585, 0.06, -1.09, trimMat);
    addBox(0.03, 0.12, 1.68, -3.585, 0.06, 2.36, trimMat);
    addBox(7.2, 0.12, 0.03, 0, 0.06, -2.785, trimMat);
    addBox(0.03, 0.12, 6.0, 3.585, 0.06, 0.2, trimMat);
    addBox(7.2, 0.12, 0.03, 0, 0.06, 3.185, trimMat);

    // Crown molding
    addBox(0.06, 0.08, 6.0, -3.57, 3.36, 0.2, trimMat);
    addBox(7.2, 0.08, 0.06, 0, 3.36, -2.77, trimMat);
    addBox(0.06, 0.08, 6.0, 3.57, 3.36, 0.2, trimMat);
    addBox(7.2, 0.08, 0.06, 0, 3.36, 3.17, trimMat);

    // ── REAL RECESSED HALLWAY ALCOVE & INTERACTIVE HINGED BEDROOM DOOR ──
    const hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 2.4),
      new THREE.MeshStandardMaterial({
        map: floorTextures.map,
        roughness: 0.6,
      })
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(-4.17, 0.002, 1.07);
    hallFloor.receiveShadow = true;
    scene.add(hallFloor);

    const hallBackMat = new THREE.MeshStandardMaterial({ color: "#DFD7CC", roughness: 0.9 });
    addWall(2.4, 2.6, [-4.72, 1.3, 1.07], Math.PI / 2).material = hallBackMat;
    addBox(1.14, 0.05, 2.4, -4.16, 2.6, 1.07, hallBackMat);
    addBox(1.14, 2.6, 0.05, -4.16, 1.3, -0.1, hallBackMat);
    addBox(1.14, 2.6, 0.05, -4.16, 1.3, 2.24, hallBackMat);
    addBox(0.03, 0.12, 2.34, -4.7, 0.06, 1.07, trimMat);

    // Door jamb casing & threshold
    addBox(0.14, 2.18, 0.065, -3.6, 1.09, 0.59, trimMat);
    addBox(0.14, 2.18, 0.065, -3.6, 1.09, 1.55, trimMat);
    addBox(0.14, 0.075, 1.03, -3.6, 2.14, 1.07, trimMat);
    addBox(0.14, 0.015, 0.9, -3.6, 0.008, 1.07, walnutMat);

    // Real Hinged Shaker Oak Door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-3.58, 0, 0.635);
    const doorWoodMat = new THREE.MeshStandardMaterial({
      map: doorOakTex,
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.006,
      roughness: 0.52,
    });
    const doorPanelGroup = new THREE.Group();
    const doorSlab = new THREE.Mesh(
      new RoundedBoxGeometry(0.048, 2.09, 0.87, 2, 0.004),
      doorWoodMat
    );
    doorSlab.position.set(0, 1.055, 0.435);
    doorSlab.castShadow = true;
    doorSlab.receiveShadow = true;
    doorPanelGroup.add(doorSlab);

    // 3D Recessed Shaker Rails/Stiles Panels on both sides
    [0.435].forEach((cz) => {
      [0.48, 1.15, 1.66].forEach((py, idx) => {
        const ph = idx === 0 ? 0.52 : idx === 1 ? 0.56 : 0.34;
        const insetFrame = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, ph, 0.58),
          new THREE.MeshStandardMaterial({ color: "#805436", roughness: 0.62 })
        );
        insetFrame.position.set(0, py, cz);
        doorPanelGroup.add(insetFrame);
        const insetCenter = new THREE.Mesh(
          new THREE.BoxGeometry(0.066, ph - 0.06, 0.52),
          doorWoodMat
        );
        insetCenter.position.set(0, py, cz);
        doorPanelGroup.add(insetCenter);
      });
    });

    // Brass Hinges
    [0.32, 1.05, 1.78].forEach((hy) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 10), brassMat);
      hinge.position.set(0.025, hy, 0.008);
      doorPanelGroup.add(hinge);
    });

    // Brushed Brass Lever Handles on Both Sides
    [-0.042, 0.042].forEach((hx) => {
      const plate = new THREE.Mesh(
        new RoundedBoxGeometry(0.012, 0.16, 0.048, 2, 0.003),
        brassMat
      );
      plate.position.set(hx > 0 ? 0.026 : -0.026, 0.96, 0.77);
      doorPanelGroup.add(plate);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.045, 10), brassMat);
      stem.rotation.z = Math.PI / 2;
      stem.position.set(hx, 0.98, 0.77);
      doorPanelGroup.add(stem);
      const lever = new THREE.Mesh(
        new RoundedBoxGeometry(0.018, 0.022, 0.11, 2, 0.005),
        brassMat
      );
      lever.position.set(hx > 0 ? 0.062 : -0.062, 0.98, 0.72);
      doorPanelGroup.add(lever);
    });

    doorPivot.add(doorPanelGroup);
    scene.add(doorPivot);
    let doorOpen = false;
    let doorAngle = 0;

    // Clickable Real Wall Light Switch (beside door) + Outlet
    const plateMat = new THREE.MeshStandardMaterial({ color: "#F5F2EC", roughness: 0.35 });
    const switchGroup = new THREE.Group();
    switchGroup.position.set(-3.588, 1.18, 0.42);
    const switchPlate = new THREE.Mesh(
      new RoundedBoxGeometry(0.016, 0.115, 0.075, 2, 0.003),
      plateMat
    );
    switchGroup.add(switchPlate);
    const switchRocker = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.042, 0.024),
      new THREE.MeshStandardMaterial({ color: "#E2DFD9", roughness: 0.4 })
    );
    switchRocker.position.set(0.012, 0, 0);
    switchRocker.rotation.z = 0.22;
    switchGroup.add(switchRocker);
    scene.add(switchGroup);
    let roomLightOn = false;

    const outlet = new THREE.Mesh(
      new RoundedBoxGeometry(0.014, 0.11, 0.075, 1, 0.003),
      plateMat
    );
    outlet.position.set(-3.59, 0.34, -0.35);
    scene.add(outlet);

    // ── REAL RECESSED CASEMENT BAY WINDOW (Clickable Sashes + Marble Sill!) ──
    const revealMat = new THREE.MeshStandardMaterial({ color: "#DDD5C8", roughness: 0.86 });
    addBox(0.05, 1.82, 0.34, -0.58, 1.65, -2.96, revealMat);
    addBox(0.05, 1.82, 0.34, 1.88, 1.65, -2.96, revealMat);
    addBox(2.52, 0.05, 0.34, 0.65, 2.54, -2.96, revealMat);
    // Natural stone / oak interior windowsill
    const windowSill = new THREE.Mesh(
      new RoundedBoxGeometry(2.64, 0.05, 0.34, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: "#EAE5DC", roughness: 0.32 })
    );
    windowSill.position.set(0.65, 0.74, -2.92);
    windowSill.castShadow = true;
    windowSill.receiveShadow = true;
    scene.add(windowSill);

    const frameMat = new THREE.MeshStandardMaterial({ color: "#523B2D", roughness: 0.56 });
    [
      [2.56, 0.08, 0.09, 0.65, 2.54, -2.92],
      [0.08, 1.84, 0.09, -0.58, 1.65, -2.92],
      [0.08, 1.84, 0.09, 1.88, 1.65, -2.92],
    ].forEach(([w, h, d, x, y, z]) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.008), frameMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#E8F4FA",
      transparent: true,
      opacity: 0.14,
      roughness: 0.06,
      metalness: 0.08,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    });

    // Helper: real hinged wooden casement window sash
    const buildWindowSash = (w: number, h: number, side: "left" | "right"): THREE.Group => {
      const pivot = new THREE.Group();
      const sign = side === "left" ? 1 : -1;
      const body = new THREE.Group();
      // Top/bottom/side stiles
      const tBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, 0.045), frameMat);
      tBar.position.set(sign * (w / 2), h / 2 - 0.0275, 0);
      tBar.castShadow = true;
      body.add(tBar);
      const bBar = tBar.clone();
      bBar.position.y = -h / 2 + 0.0275;
      body.add(bBar);
      const sOuter = new THREE.Mesh(new THREE.BoxGeometry(0.055, h, 0.045), frameMat);
      sOuter.position.set(sign * 0.0275, 0, 0);
      sOuter.castShadow = true;
      body.add(sOuter);
      const sInner = sOuter.clone();
      sInner.position.x = sign * (w - 0.0275);
      body.add(sInner);
      // Muntin crossbars for classic mullion shadows
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.032, 0.035), frameMat);
      crossH.castShadow = true;
      crossH.position.set(sign * (w / 2), 0, 0);
      body.add(crossH);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.032, h - 0.08, 0.035), frameMat);
      crossV.castShadow = true;
      crossV.position.set(sign * (w / 2), 0, 0);
      body.add(crossV);

      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.09, h - 0.09), glassMat);
      pane.position.set(sign * (w / 2), 0, 0);
      body.add(pane);

      // Brass casement latch
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.08, 0.036), brassMat);
      latch.position.set(sign * (w - 0.04), -0.05, 0.03);
      body.add(latch);

      pivot.add(body);
      return pivot;
    };

    const sashLeft = buildWindowSash(1.19, 1.72, "left");
    sashLeft.position.set(-0.54, 1.65, -2.92);
    scene.add(sashLeft);

    const sashRight = buildWindowSash(1.19, 1.72, "right");
    sashRight.position.set(1.84, 1.65, -2.92);
    scene.add(sashRight);

    let windowsOpen = false;
    let windowAngle = 0;

    // Brass Curtain Rod & Full-Coverage Sliding Blackout Linen Curtains
    const curtainRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 3.06, 14),
      brassMat
    );
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(0.65, 2.66, -2.66);
    scene.add(curtainRod);
    [-0.84, 2.14].forEach((fx) => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), brassMat);
      finial.position.set(fx, 2.66, -2.66);
      scene.add(finial);
    });
    // Wall mount brackets for rod
    [-0.68, 1.98].forEach((bx) => {
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.14), brassMat);
      brk.position.set(bx, 2.66, -2.73);
      scene.add(brk);
    });

    const curtainMat = new THREE.MeshStandardMaterial({
      color: "#CFC7BA", // Warm architectural oatmeal blackout linen
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.016,
      roughness: 0.94,
      side: THREE.DoubleSide,
    });
    const curtainWidth = 1.32;
    // Left curtain pivot anchored on outer rod edge (-0.65), expanding inward (+X)
    const curtainLeftPivot = new THREE.Group();
    curtainLeftPivot.position.set(-0.65, 1.67, -2.64);
    const curtainLeft = buildCurtainPanel(curtainWidth, 1.98, curtainMat);
    curtainLeft.position.set(curtainWidth / 2, 0, 0);
    curtainLeftPivot.add(curtainLeft);
    for (let r = 0; r < 6; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 6, 14), brassMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0.08 + r * 0.22, 0.99, -0.02);
      curtainLeftPivot.add(ring);
    }
    curtainLeftPivot.scale.x = 0.34;
    scene.add(curtainLeftPivot);

    // Right curtain pivot anchored on outer rod edge (+1.95), expanding inward (-X)
    const curtainRightPivot = new THREE.Group();
    curtainRightPivot.position.set(1.95, 1.67, -2.63);
    const curtainRight = buildCurtainPanel(curtainWidth, 1.98, curtainMat);
    curtainRight.position.set(-curtainWidth / 2, 0, 0);
    curtainRightPivot.add(curtainRight);
    for (let r = 0; r < 6; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 6, 14), brassMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-0.08 - r * 0.22, 0.99, -0.02);
      curtainRightPivot.add(ring);
    }
    curtainRightPivot.scale.x = 0.34;
    scene.add(curtainRightPivot);

    let curtainsClosedLocal = false;
    let curtainProgress = 0; // 0 = open (bright daylight), 1 = closed (room darkness!)

    // Volumetric Daylight Sunbeam Shafts pouring diagonally across the room
    const beamCanvas = document.createElement("canvas");
    beamCanvas.width = 128;
    beamCanvas.height = 256;
    const bCtx = beamCanvas.getContext("2d");
    if (bCtx) {
      const bGrad = bCtx.createLinearGradient(0, 0, 0, 256);
      bGrad.addColorStop(0, "rgba(255, 248, 224, 0.55)");
      bGrad.addColorStop(0.45, "rgba(255, 236, 185, 0.2)");
      bGrad.addColorStop(1, "rgba(255, 236, 185, 0)");
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(0, 0, 128, 256);
    }
    const sunbeamTex = new THREE.CanvasTexture(beamCanvas);
    const sunbeamMat = new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      color: "#FFE7B3",
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const sunbeamGroup = new THREE.Group();
    [-0.08, 0.65, 1.38].forEach((bx) => {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 3.3), sunbeamMat);
      shaft.position.set(bx - 0.52, 1.25, -1.35);
      shaft.rotation.set(0.64, -0.32, -0.22);
      sunbeamGroup.add(shaft);
    });
    scene.add(sunbeamGroup);

    // Subtle Draped Warm Fairy Lights Above Window
    const fairyWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 2.64, -2.65),
      new THREE.Vector3(0.05, 2.48, -2.64),
      new THREE.Vector3(0.65, 2.42, -2.64),
      new THREE.Vector3(1.25, 2.48, -2.64),
      new THREE.Vector3(1.92, 2.64, -2.65),
    ]);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(fairyWireCurve, 24, 0.0035, 5, false),
        new THREE.MeshBasicMaterial({ color: "#3B332E" })
      )
    );
    const fairyBulbs: THREE.Mesh[] = [];
    for (let fb = 0; fb < 9; fb++) {
      const pt = fairyWireCurve.getPoint(fb / 8);
      const bulbMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 10, 10),
        new THREE.MeshBasicMaterial({ color: "#FFE8A8" })
      );
      bulbMesh.position.set(pt.x, pt.y - 0.016, pt.z);
      scene.add(bulbMesh);
      fairyBulbs.push(bulbMesh);
    }

    // ── COZY WINDOW SEAT BENCH ──
    const windowBench = new THREE.Mesh(
      new RoundedBoxGeometry(2.74, 0.1, 0.88, 3, 0.018),
      oakMat
    );
    windowBench.position.set(0.65, 0.68, -2.38);
    windowBench.castShadow = true;
    windowBench.receiveShadow = true;
    scene.add(windowBench);

    const benchBase = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.63, 0.76), oakMat);
    benchBase.position.set(0.65, 0.315, -2.42);
    benchBase.castShadow = true;
    benchBase.receiveShadow = true;
    scene.add(benchBase);

    const benchPad = new THREE.Mesh(
      new RoundedBoxGeometry(2.2, 0.07, 0.74, 3, 0.025),
      new THREE.MeshStandardMaterial({
        color: "#6E777E", // Crisp slate linen pad
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.012,
        roughness: 0.92,
      })
    );
    benchPad.position.set(0.45, 0.75, -2.38);
    benchPad.receiveShadow = true;
    scene.add(benchPad);

    // ── CENTER-BACK 6-DRAWER OAK DRESSER + WALL CORKBOARD ──
    const dresserTopMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.04, 0.62, 2, 0.01),
      oakMat
    );
    dresserTopMesh.position.set(-2.35, 1.54, -2.35);
    dresserTopMesh.castShadow = true;
    dresserTopMesh.receiveShadow = true;
    scene.add(dresserTopMesh);

    const dresserBody = new THREE.Mesh(
      new RoundedBoxGeometry(0.88, 1.52, 0.58, 3, 0.012),
      oakMat
    );
    dresserBody.position.set(-2.35, 0.76, -2.35);
    dresserBody.castShadow = true;
    dresserBody.receiveShadow = true;
    scene.add(dresserBody);

    for (let d = 0; d < 6; d++) {
      const dr = new THREE.Mesh(
        new RoundedBoxGeometry(0.74, 0.19, 0.03, 2, 0.006),
        new THREE.MeshStandardMaterial({ color: "#C59870", roughness: 0.56 })
      );
      dr.position.set(-2.35, 0.18 + d * 0.24, -2.05);
      scene.add(dr);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.024), brassMat);
      handle.position.set(-2.35, 0.18 + d * 0.24, -2.025);
      scene.add(handle);
    }

    // Framed Back-Wall Corkboard with Pinned Notes
    const corkGroup = new THREE.Group();
    corkGroup.position.set(-2.35, 2.38, -2.785);
    const corkFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.78, 0.54, 0.026, 2, 0.005),
      walnutMat
    );
    corkGroup.add(corkFrame);
    const corkBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.71, 0.47),
      new THREE.MeshStandardMaterial({ color: "#B88B58", roughness: 0.94 })
    );
    corkBoard.position.z = 0.014;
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
      card.position.set(item.x, item.y, 0.017);
      card.rotation.z = item.rot;
      corkGroup.add(card);
      const pinHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.01, 8, 8),
        new THREE.MeshStandardMaterial({ color: item.pin, roughness: 0.35 })
      );
      pinHead.position.set(item.x, item.y + item.h * 0.38, 0.023);
      corkGroup.add(pinHead);
    });
    scene.add(corkGroup);

    // ── LEFT WALL: SOLID-OAK STUDY DESK ──
    const tabletop = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.056, 1.86, 4, 0.014),
      oakMat
    );
    tabletop.position.set(-3.12, 0.76, -0.88);
    tabletop.castShadow = true;
    tabletop.receiveShadow = true;
    scene.add(tabletop);

    const deskPedestal = new THREE.Mesh(
      new RoundedBoxGeometry(0.82, 0.73, 0.48, 3, 0.012),
      oakMat
    );
    deskPedestal.position.set(-3.12, 0.365, -0.22);
    deskPedestal.castShadow = true;
    deskPedestal.receiveShadow = true;
    scene.add(deskPedestal);

    for (let dd = 0; dd < 3; dd++) {
      const df = new THREE.Mesh(
        new RoundedBoxGeometry(0.025, 0.18, 0.4, 2, 0.005),
        new THREE.MeshStandardMaterial({ color: "#C59870", roughness: 0.54 })
      );
      df.position.set(-2.7, 0.16 + dd * 0.22, -0.22);
      scene.add(df);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), brassMat);
      knob.position.set(-2.68, 0.16 + dd * 0.22, -0.22);
      scene.add(knob);
    }

    const legMat = new THREE.MeshStandardMaterial({ color: "#27272A", metalness: 0.55, roughness: 0.42 });
    [
      [-3.48, 0.365, -1.72],
      [-2.74, 0.365, -1.72],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.73, 0.055, 2, 0.01), legMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      scene.add(leg);
    });

    const deskMat = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.008, 1.08, 2, 0.004),
      new THREE.MeshStandardMaterial({
        color: "#2C2E33",
        bumpMap: rugTextures.bumpMap,
        bumpScale: 0.004,
        roughness: 0.9,
      })
    );
    deskMat.position.set(-3.04, 0.792, -1.0);
    deskMat.receiveShadow = true;
    scene.add(deskMat);

    // Wall Calendar, Framed Prints, Live Analog Clock & Floating Shelf above Study Desk
    const calendar = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.38),
      new THREE.MeshStandardMaterial({ map: calendarTex, roughness: 0.8 })
    );
    calendar.position.set(-3.57, 1.56, -0.82);
    calendar.rotation.y = Math.PI / 2;
    scene.add(calendar);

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
      const border = new THREE.Mesh(
        new RoundedBoxGeometry(w + 0.04, h + 0.04, 0.024, 2, 0.004),
        walnutMat
      );
      border.castShadow = true;
      f.add(border);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32 })
      );
      art.position.z = 0.014;
      f.add(art);
      scene.add(f);
    };
    addWallFrame(printBotanicalTex, 0.34, 0.42, -3.57, 1.78, -1.48, Math.PI / 2);
    addWallFrame(printSunsetTex, 0.28, 0.35, -3.57, 1.74, -0.3, Math.PI / 2);

    // Live-ticking Real Analog Wall Clock on Back Wall (between dresser & window)
    const wallClock = new THREE.Group();
    wallClock.position.set(-1.26, 2.18, -2.78);
    const clockRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.036, 32),
      walnutMat
    );
    clockRim.rotation.x = Math.PI / 2;
    wallClock.add(clockRim);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 32),
      new THREE.MeshStandardMaterial({ map: analogClockTex, roughness: 0.55 })
    );
    clockFace.position.z = 0.02;
    wallClock.add(clockFace);

    const makeHand = (len: number, thick: number, color: string, z: number) => {
      const pivot = new THREE.Group();
      pivot.position.z = z;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(thick, len, 0.005),
        new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
      );
      bar.position.y = len * 0.4;
      pivot.add(bar);
      return pivot;
    };
    const hourHand = makeHand(0.085, 0.011, "#1E293B", 0.024);
    const minHand = makeHand(0.12, 0.008, "#334155", 0.028);
    const secHand = makeHand(0.135, 0.004, "#E11D48", 0.032);
    wallClock.add(hourHand, minHand, secHand);
    scene.add(wallClock);

    // Floating Oak Wall Shelf above Desk
    const wallShelf = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.045, 1.25, 2, 0.01),
      oakMat
    );
    wallShelf.position.set(-3.45, 2.22, -1.12);
    wallShelf.castShadow = true;
    wallShelf.receiveShadow = true;
    scene.add(wallShelf);

    // ── MODERN FLOOR-TO-CEILING BUILT-IN WARDROBE (Seamlessly Linked to Right Wall, Back Wall, Floor & Ceiling) ──
    const wardrobeGroup = new THREE.Group();
    // Flush against right wall (x=3.60), back wall (z=-2.80), floor (y=0), and ceiling (y=3.40)
    // Outer span: x 2.86..3.60 (depth 0.74), z -2.80..-1.12 (width 1.68), y 0..3.40
    wardrobeGroup.position.set(3.23, 0, -1.96);

    const wardFrontMat = new THREE.MeshStandardMaterial({
      color: "#DBD5CB", // Matte warm greige architectural lacquer
      roughness: 0.42,
      metalness: 0.04,
    });
    const wardSideMat = new THREE.MeshStandardMaterial({
      color: "#CFC8BC",
      roughness: 0.48,
      metalness: 0.03,
    });
    const wardWalnutMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      bumpMap: floorTextures.bumpMap,
      bumpScale: 0.004,
      roughness: 0.46,
      metalness: 0.04,
    });
    const wardDarkTrimMat = new THREE.MeshStandardMaterial({
      color: "#2F2B27",
      roughness: 0.55,
      metalness: 0.15,
    });

    const addWPart = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      wardrobeGroup.add(m);
      return m;
    };

    // Wall-to-ceiling architectural carcass & bulkhead shadow-gap trim
    addWPart(0.04, 3.4, 1.68, 0.35, 1.7, 0, wardWalnutMat); // back panel against right wall
    addWPart(0.74, 3.4, 0.04, 0, 1.7, -0.82, wardSideMat); // north panel flush to back wall
    addWPart(0.74, 3.4, 0.04, 0, 1.7, 0.82, wardSideMat); // south gable panel linked to wall
    addWPart(0.74, 0.08, 1.68, 0, 3.36, 0, wardFrontMat); // ceiling-linked bulkhead fascia
    addWPart(0.72, 0.02, 1.6, -0.01, 3.31, 0, wardDarkTrimMat); // sleek recessed shadow gap
    addWPart(0.74, 0.08, 1.68, 0, 0.04, 0, wardDarkTrimMat); // recessed toe-kick plinth

    // Walnut warm interior divider, lower built-in drawer bank & upper shelf
    addWPart(0.68, 0.03, 1.6, 0.01, 2.38, 0, wardWalnutMat); // divider between upper & main section
    addWPart(0.68, 0.028, 1.6, 0.01, 1.94, 0, wardWalnutMat); // top folded-linen shelf
    addWPart(0.66, 0.026, 1.6, 0.02, 0.56, 0, wardWalnutMat); // lower drawer bank deck
    // Folded neutral linens on top interior shelf
    [
      { z: -0.46, w: 0.3, h: 0.14, col: "#EDE8DF" },
      { z: -0.08, w: 0.32, h: 0.16, col: "#8C958E" },
      { z: 0.36, w: 0.34, h: 0.12, col: "#C9BCA9" },
    ].forEach((ln) => {
      const stack = new THREE.Mesh(
        new RoundedBoxGeometry(0.38, ln.h, ln.w, 3, 0.022),
        new THREE.MeshStandardMaterial({ color: ln.col, roughness: 0.92 })
      );
      stack.position.set(0.06, 1.954 + ln.h / 2, ln.z);
      wardrobeGroup.add(stack);
    });
    // Internal built-in drawers (2 side-by-side modern handleless fronts)
    [-0.38, 0.38].forEach((dz) => {
      addWPart(0.58, 0.2, 0.74, 0.04, 0.42, dz, wardWalnutMat);
      addWPart(0.58, 0.2, 0.74, 0.04, 0.19, dz, wardWalnutMat);
      const lip1 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.012, 0.22), brassMat);
      lip1.position.set(-0.258, 0.51, dz);
      wardrobeGroup.add(lip1);
      const lip2 = lip1.clone();
      lip2.position.y = 0.28;
      wardrobeGroup.add(lip2);
    });

    // Warm LED Interior Cabinet Strip + Point Light (lights up smoothly when doors open!)
    const wardLedMat = new THREE.MeshBasicMaterial({ color: "#FFE2A8" });
    const wardLedStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.012, 1.54),
      wardLedMat
    );
    wardLedStrip.position.set(-0.24, 2.358, 0);
    wardrobeGroup.add(wardLedStrip);
    const wardLight = new THREE.PointLight("#FFD28A", 0, 2.4, 1.8);
    wardLight.position.set(-0.1, 1.95, 0);
    wardrobeGroup.add(wardLight);

    // Brushed-brass hanging rod & neatly spaced modern shirts/blazers
    const clothesRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 1.58, 14),
      brassMat
    );
    clothesRod.rotation.x = Math.PI / 2;
    clothesRod.position.set(0.03, 1.84, 0);
    wardrobeGroup.add(clothesRod);
    ["#6B7C8C", "#E5DFD5", "#43594F", "#A16E5B", "#2B323C", "#C2B49F"].forEach(
      (col, i) => {
        const hanger = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, 0.09, 0.012),
          brassMat
        );
        hanger.position.set(0.03, 1.79, -0.56 + i * 0.22);
        wardrobeGroup.add(hanger);
        const garment = new THREE.Mesh(
          new RoundedBoxGeometry(0.42, 0.86, 0.085, 2, 0.02),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })
        );
        garment.position.set(0.03, 1.33, -0.56 + i * 0.22);
        wardrobeGroup.add(garment);
      }
    );

    // Overhead Floor-to-Ceiling Built-In Upper Cabinet Doors (flush with thin walnut reveal)
    addWPart(0.036, 0.9, 0.785, -0.352, 2.85, -0.398, wardFrontMat);
    addWPart(0.036, 0.9, 0.785, -0.352, 2.85, 0.398, wardFrontMat);
    addWPart(0.02, 0.9, 0.014, -0.348, 2.85, 0, wardDarkTrimMat);

    // Decorative vertical walnut feature flute edge along front-south cabinet side
    addWPart(0.035, 3.22, 0.04, -0.352, 1.69, 0.8, wardWalnutMat);

    // Clickable Hinged Main Double Doors (sleek floor-line matte greige slabs + slim vertical brass pulls)
    const wardDoorL = new THREE.Group();
    wardDoorL.position.set(-0.352, 1.23, -0.795);
    const wdlSlab = new THREE.Mesh(
      new RoundedBoxGeometry(0.036, 2.28, 0.788, 2, 0.004),
      wardFrontMat
    );
    wdlSlab.position.set(0, 0, 0.394);
    wdlSlab.castShadow = true;
    wdlSlab.receiveShadow = true;
    wardDoorL.add(wdlSlab);
    const wdlInlay = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 2.08, 0.024),
      wardWalnutMat
    );
    wdlInlay.position.set(-0.02, 0, 0.74);
    wardDoorL.add(wdlInlay);
    const wdlPull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.56, 12),
      brassMat
    );
    wdlPull.position.set(-0.036, -0.04, 0.71);
    wardDoorL.add(wdlPull);
    wardrobeGroup.add(wardDoorL);

    const wardDoorR = new THREE.Group();
    wardDoorR.position.set(-0.352, 1.23, 0.795);
    const wdrSlab = new THREE.Mesh(
      new RoundedBoxGeometry(0.036, 2.28, 0.788, 2, 0.004),
      wardFrontMat
    );
    wdrSlab.position.set(0, 0, -0.394);
    wdrSlab.castShadow = true;
    wdrSlab.receiveShadow = true;
    wardDoorR.add(wdrSlab);
    const wdrInlay = wdlInlay.clone();
    wdrInlay.position.z = -0.74;
    wardDoorR.add(wdrInlay);
    const wdrPull = wdlPull.clone();
    wdrPull.position.z = -0.71;
    wardDoorR.add(wdrPull);
    wardrobeGroup.add(wardDoorR);
    scene.add(wardrobeGroup);
    let wardrobeOpen = false;
    let wardAngle = 0;

    // ── MODERN FLOATING UPHOLSTERED PLATFORM BED (Vertical Fluted Headboard + Recessed LED Plinth) ──
    const bedGroup = new THREE.Group();
    bedGroup.position.set(2.5, 0, 1.02);

    // Recessed dark-walnut floating plinth base
    const bedPlinth = new THREE.Mesh(
      new RoundedBoxGeometry(1.76, 0.14, 1.56, 2, 0.012),
      walnutMat
    );
    bedPlinth.position.set(0.08, 0.07, 0);
    bedPlinth.castShadow = true;
    bedPlinth.receiveShadow = true;
    bedGroup.add(bedPlinth);

    // Warm recessed under-bed LED accent glow strip
    const underBedLedMat = new THREE.MeshBasicMaterial({ color: "#FFCA7A" });
    const ledFront = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 1.54), underBedLedMat);
    ledFront.position.set(-0.8, 0.135, 0);
    bedGroup.add(ledFront);
    const ledLeft = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.016, 0.012), underBedLedMat);
    ledLeft.position.set(0.08, 0.135, -0.78);
    bedGroup.add(ledLeft);
    const ledRight = ledLeft.clone();
    ledRight.position.z = 0.78;
    bedGroup.add(ledRight);
    const underBedLight = new THREE.PointLight("#FFBE6B", 0.75, 2.8, 1.7);
    underBedLight.position.set(-0.35, 0.12, 0);
    bedGroup.add(underBedLight);

    // Floating wide modern walnut platform deck (projects cleanly past plinth!)
    const bedPlatform = new THREE.Mesh(
      new RoundedBoxGeometry(2.14, 0.18, 1.88, 3, 0.024),
      walnutMat
    );
    bedPlatform.position.set(-0.02, 0.23, 0);
    bedPlatform.castShadow = true;
    bedPlatform.receiveShadow = true;
    bedGroup.add(bedPlatform);

    // Flush-to-wall Architectural Fluted Upholstered Headboard (x = 3.53..3.59 flush with right wall!)
    const headboardBack = new THREE.Mesh(
      new RoundedBoxGeometry(0.06, 1.24, 2.04, 2, 0.012),
      walnutMat
    );
    headboardBack.position.set(1.06, 0.62, 0);
    headboardBack.castShadow = true;
    headboardBack.receiveShadow = true;
    bedGroup.add(headboardBack);

    const fluteMat = new THREE.MeshStandardMaterial({
      color: "#D2CBC1", // Soft linen-taupe upholstery
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.9,
    });
    for (let f = 0; f < 9; f++) {
      const fz = -0.84 + f * 0.21;
      const flute = new THREE.Mesh(
        new RoundedBoxGeometry(0.085, 0.96, 0.195, 4, 0.036),
        fluteMat
      );
      flute.position.set(1.005, 0.71, fz);
      flute.castShadow = true;
      flute.receiveShadow = true;
      bedGroup.add(flute);
    }

    // Crisp Layered Ivory Linen Mattress & Duvet (top at y = 0.56!)
    const mattress = new THREE.Mesh(
      new RoundedBoxGeometry(2.04, 0.24, 1.76, 5, 0.055),
      new THREE.MeshStandardMaterial({
        map: fabricTextures.quiltMap,
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.014,
        roughness: 0.92,
      })
    );
    mattress.position.set(-0.04, 0.44, 0);
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    bedGroup.add(mattress);

    // Folded top linen collar turned back smoothly near pillows
    const duvetCollar = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.045, 1.79, 4, 0.02),
      new THREE.MeshStandardMaterial({
        color: "#F6F4EF",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.008,
        roughness: 0.92,
      })
    );
    duvetCollar.position.set(0.24, 0.556, 0);
    duvetCollar.castShadow = true;
    bedGroup.add(duvetCollar);

    // Draped Charcoal-Slate Knit Throw Runner across foot of bed
    const bedRunner = new THREE.Mesh(
      new RoundedBoxGeometry(0.68, 0.044, 1.81, 4, 0.022),
      new THREE.MeshStandardMaterial({
        color: "#3E4752",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.012,
        roughness: 0.92,
      })
    );
    bedRunner.position.set(-0.62, 0.555, 0);
    bedRunner.castShadow = true;
    bedGroup.add(bedRunner);
    scene.add(bedGroup);

    // Modern Wall-Mounted Floating Oak Nightstand (flush against right wall beside bed!)
    const nightstandGroup = new THREE.Group();
    const nightstand = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.24, 0.46, 3, 0.014),
      oakMat
    );
    nightstand.position.set(3.34, 0.44, -0.56);
    nightstand.castShadow = true;
    nightstand.receiveShadow = true;
    nightstandGroup.add(nightstand);
    const nsDrawerLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.008, 0.38),
      wardDarkTrimMat
    );
    nsDrawerLine.position.set(3.098, 0.44, -0.56);
    nightstandGroup.add(nsDrawerLine);
    const nsPull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10),
      brassMat
    );
    nsPull.rotation.x = Math.PI / 2;
    nsPull.position.set(3.09, 0.48, -0.56);
    nightstandGroup.add(nsPull);
    scene.add(nightstandGroup);

    // ── REGISTER SUPPORT SURFACES FOR SMART MULTI-SURFACE DRAGGING ──
    const supportSurfaces: SupportSurface[] = [
      {
        name: "Wall Shelf",
        mesh: wallShelf,
        y: 2.243,
        minX: -3.56,
        maxX: -3.32,
        minZ: -1.7,
        maxZ: -0.54,
      },
      {
        name: "Dresser",
        mesh: dresserTopMesh,
        y: 1.56,
        minX: -2.76,
        maxX: -1.94,
        minZ: -2.6,
        maxZ: -2.1,
      },
      {
        name: "Study Desk",
        mesh: tabletop,
        y: 0.79,
        minX: -3.52,
        maxX: -2.7,
        minZ: -1.76,
        maxZ: 0.0,
      },
      {
        name: "Window Bench Pad",
        mesh: benchPad,
        y: 0.785,
        minX: -0.62,
        maxX: 1.52,
        minZ: -2.72,
        maxZ: -2.02,
      },
      {
        name: "Window Bench",
        mesh: windowBench,
        y: 0.73,
        minX: 1.52,
        maxX: 1.98,
        minZ: -2.72,
        maxZ: -2.02,
      },
      {
        name: "Bed",
        mesh: mattress,
        y: 0.56,
        minX: 1.5,
        maxX: 3.36,
        minZ: 0.2,
        maxZ: 1.84,
      },
      {
        name: "Nightstand",
        mesh: nightstand,
        y: 0.56,
        minX: 3.12,
        maxX: 3.54,
        minZ: -0.77,
        maxZ: -0.35,
      },
      {
        name: "Rug",
        mesh: rug,
        y: 0.016,
        minX: -2.48,
        maxX: 0.28,
        minZ: -1.42,
        maxZ: 0.72,
      },
      {
        name: "Floor",
        mesh: floor,
        y: 0.0,
        minX: -3.35,
        maxX: 3.35,
        minZ: -2.55,
        maxZ: 2.9,
      },
    ];

    // ── MOVABLE ITEMS REGISTRY ──
    const movables: MovableItem[] = [];
    const registerMovable = (
      id: string,
      label: string,
      object: THREE.Object3D,
      opts: {
        baseOffsetY?: number;
        floorOnly?: boolean;
        isNotebook?: boolean;
        onClick?: () => void;
        shadow?: THREE.Mesh;
      } = {}
    ) => {
      scene.add(object);
      movables.push({
        id,
        label,
        object,
        homePos: object.position.clone(),
        targetPos: null,
        baseOffsetY: opts.baseOffsetY ?? 0,
        floorOnly: opts.floorOnly,
        isNotebook: opts.isNotebook,
        onClick: opts.onClick,
        shadow: opts.shadow,
      });
    };

    // ── 1) HERO CLICKABLE & MOVABLE 3D NOTEBOOK ──
    const notebookGroup = new THREE.Group();
    notebookGroup.position.set(-2.92, 0.79, -0.74);
    notebookGroup.rotation.y = Math.PI * 0.42;
    notebookRef.current = notebookGroup;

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
          roughness: 0.36,
          metalness: 0.05,
        }),
        coverMatSide,
        coverMatSide,
        coverMatSide,
      ]
    );
    coverTop.position.y = 0.036;
    coverTop.castShadow = true;
    notebookGroup.add(coverTop);

    ["#FF8FA3", "#FFD166", "#74C0FC", "#63E6BE", "#C084FC", "#FFA96B"].forEach((col, i) => {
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
    beaconRing.position.set(0, 0.004, 0);
    notebookGroup.add(beaconRing);

    registerMovable("notebook", "Portfolio Notebook (Click to open · Drag to move)", notebookGroup, {
      isNotebook: true,
      onClick: triggerNotebookOpen,
    });

    // ── 2) DESK TECH & ACCESSORIES (ALL MOVABLE!) ──
    const aluMat = new THREE.MeshStandardMaterial({
      color: "#CBD5E1",
      metalness: 0.8,
      roughness: 0.24,
    });

    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-3.12, 0.79, -1.24);
    laptopGroup.rotation.y = Math.PI * 0.48;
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
    laptopBase.position.y = 0.007;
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
    laptopLid.position.set(0, 0.142, -0.142);
    laptopLid.rotation.x = -0.18;
    laptopLid.castShadow = true;
    laptopGroup.add(laptopLid);

    const screenGlow = new THREE.PointLight("#7DD3FC", 0.45, 1.35, 1.8);
    screenGlow.position.set(0, 0.22, 0.18);
    laptopGroup.add(screenGlow);
    registerMovable("laptop", "Laptop", laptopGroup);

    // Movable & Clickable Architect Desk Lamp
    const deskLampGroup = new THREE.Group();
    deskLampGroup.position.set(-3.38, 0.79, -1.62);
    const chromeMat = new THREE.MeshStandardMaterial({
      color: "#E2E8F0",
      metalness: 0.85,
      roughness: 0.22,
    });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.022, 24), chromeMat);
    lampBase.position.y = 0.011;
    lampBase.castShadow = true;
    deskLampGroup.add(lampBase);
    const lampStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 10), chromeMat);
    lampStem1.position.set(-0.02, 0.2, 0);
    lampStem1.rotation.z = 0.22;
    deskLampGroup.add(lampStem1);
    const lampStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.38, 10), chromeMat);
    lampStem2.position.set(0.1, 0.53, 0.04);
    lampStem2.rotation.z = -0.65;
    deskLampGroup.add(lampStem2);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.14, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: "#2E333B",
        metalness: 0.55,
        roughness: 0.32,
        side: THREE.DoubleSide,
      })
    );
    lampShade.position.set(0.24, 0.65, 0.1);
    lampShade.rotation.z = -0.75;
    lampShade.rotation.x = 0.28;
    lampShade.castShadow = true;
    deskLampGroup.add(lampShade);
    const deskBulbMat = new THREE.MeshBasicMaterial({ color: "#FFF6CC" });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), deskBulbMat);
    bulb.position.set(0.26, 0.62, 0.12);
    deskLampGroup.add(bulb);
    const deskLampLight = new THREE.SpotLight("#FFE8A3", 3.6, 4.5, Math.PI * 0.3, 0.6, 1.4);
    deskLampLight.position.set(0.26, 0.62, 0.12);
    deskLampLight.target.position.set(0.38, 0, 0.78);
    deskLampLight.castShadow = true;
    deskLampLight.shadow.mapSize.set(1024, 1024);
    deskLampLight.shadow.bias = -0.0004;
    deskLampGroup.add(deskLampLight);
    deskLampGroup.add(deskLampLight.target);
    let deskLampOn = true;
    registerMovable("deskLamp", "Desk Lamp (Click ON/OFF · Drag to move)", deskLampGroup, {
      onClick: () => {
        deskLampOn = !deskLampOn;
        deskLampLight.intensity = deskLampOn ? 3.6 : 0;
        deskBulbMat.color.set(deskLampOn ? "#FFF6CC" : "#64748B");
        audio.playClick("lamp");
      },
    });

    // Hollow Ceramic Pencil Cup + Pencils
    const penCupGroup = new THREE.Group();
    penCupGroup.position.set(-3.16, 0.79, -1.66);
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
      new THREE.MeshStandardMaterial({ color: "#E8E2D6", roughness: 0.38 })
    );
    penCup.castShadow = true;
    penCupGroup.add(penCup);
    [
      [-0.01, -0.01, 0.16, "#D97706"],
      [0.01, 0.01, -0.18, "#0284C7"],
      [0, 0, 0.05, "#E11D48"],
    ].forEach(([px, pz, tilt, col]) => {
      const pen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6),
        new THREE.MeshStandardMaterial({ color: col as string, roughness: 0.45 })
      );
      pen.position.set(px as number, 0.082, pz as number);
      pen.rotation.z = tilt as number;
      penCupGroup.add(pen);
    });
    registerMovable("penCup", "Pencil Cup", penCupGroup);

    // Desk Plant (aligned neatly at front corner of desk)
    const deskPlant = buildRealisticPlant(9, indoorLeafMatA, "#B86B4B", 0.92, false);
    deskPlant.position.set(-3.26, 0.79, -0.16);
    registerMovable("deskPlant", "Desk Plant", deskPlant);

    // External Secondary Coding Monitor on Aluminum Stand
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-3.44, 0.79, -1.16);
    monitorGroup.rotation.y = Math.PI * 0.48;
    const monBase = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.012, 0.12, 2, 0.004), aluMat);
    monBase.position.y = 0.006;
    monitorGroup.add(monBase);
    const monNeck = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.24, 0.02, 2, 0.004), aluMat);
    monNeck.position.set(0, 0.125, -0.025);
    monitorGroup.add(monNeck);
    const monPanel = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 0.34, 0.018, 2, 0.005),
      [
        new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.4 }),
        new THREE.MeshBasicMaterial({ map: monitorScreenTex }),
        new THREE.MeshStandardMaterial({ color: "#272C35", roughness: 0.45 }),
      ]
    );
    monPanel.position.set(0, 0.28, 0);
    monPanel.castShadow = true;
    monitorGroup.add(monPanel);
    registerMovable("monitor", "External Monitor", monitorGroup);

    // Glass Water Bottle / Carafe on Desk
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(-2.82, 0.79, -0.34);
    const bottleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.038, 0.21, 18),
      new THREE.MeshPhysicalMaterial({
        color: "#D8F0F8",
        transparent: true,
        opacity: 0.52,
        roughness: 0.08,
        metalness: 0.05,
        reflectivity: 0.9,
      })
    );
    bottleBody.position.y = 0.105;
    bottleGroup.add(bottleBody);
    const bottleCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.028, 16),
      aluMat
    );
    bottleCap.position.y = 0.22;
    bottleGroup.add(bottleCap);
    registerMovable("waterBottle", "Water Bottle", bottleGroup);

    // Desk Sticky-Note Pad
    const notePad = new THREE.Mesh(
      new RoundedBoxGeometry(0.09, 0.016, 0.09, 1, 0.002),
      new THREE.MeshStandardMaterial({ color: "#FDE68A", roughness: 0.85 })
    );
    notePad.position.set(-2.82, 0.798, -1.18);
    notePad.rotation.y = 0.14;
    registerMovable("stickyPad", "Sticky Note Pad", notePad, { baseOffsetY: 0.008 });

    // Under-Desk Surge Protector Power Strip
    const powerStrip = new THREE.Mesh(
      new RoundedBoxGeometry(0.075, 0.032, 0.34, 2, 0.005),
      new THREE.MeshStandardMaterial({ color: "#ECEAE5", roughness: 0.48 })
    );
    powerStrip.position.set(-3.42, 0.016, -0.72);
    scene.add(powerStrip);
    const powerLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.005, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#22C55E" })
    );
    powerLed.position.set(-3.42, 0.034, -0.59);
    scene.add(powerLed);

    // Matte-Black Metal Trash Bin / Wastebasket Beside Desk
    const binProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.14, 0.28),
      new THREE.Vector2(0.132, 0.28),
      new THREE.Vector2(0.104, 0.012),
    ];
    const wasteBasket = new THREE.Mesh(
      new THREE.LatheGeometry(binProfile, 22),
      new THREE.MeshStandardMaterial({ color: "#27272A", metalness: 0.45, roughness: 0.5 })
    );
    wasteBasket.position.set(-2.68, 0, 0.22);
    wasteBasket.castShadow = true;
    registerMovable("wasteBasket", "Wastebasket", wasteBasket, { floorOnly: true });

    // Over-Ear Studio Headphones on Wooden Stand
    const hpStand = new THREE.Group();
    hpStand.position.set(-3.4, 0.79, -0.44);
    const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.014, 16), oakMat);
    hpBase.position.y = 0.007;
    hpStand.add(hpBase);
    const hpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8), oakMat);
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
    registerMovable("headphones", "Studio Headphones", hpStand);

    // Wireless Mouse
    const wirelessMouse = new THREE.Mesh(
      new RoundedBoxGeometry(0.065, 0.028, 0.105, 3, 0.012),
      new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.32, metalness: 0.15 })
    );
    wirelessMouse.position.set(-2.96, 0.804, -1.52);
    wirelessMouse.castShadow = true;
    registerMovable("mouse", "Wireless Mouse", wirelessMouse, { baseOffsetY: 0.014 });

    // Smartphone on Aluminum Dock
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(-3.26, 0.79, -0.84);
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
    registerMovable("phone", "Smartphone", phoneGroup);

    // Live Digital Walnut LED Desk Clock
    const clockFaceMat = new THREE.MeshBasicMaterial({ map: clockTex });
    const deskClock = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.065, 0.145, 2, 0.006),
      [clockFaceMat, walnutMat, walnutMat, walnutMat, walnutMat, walnutMat]
    );
    deskClock.position.set(-3.42, 0.823, -0.7);
    deskClock.rotation.y = 0.18;
    deskClock.castShadow = true;
    registerMovable("deskClock", "LED Desk Clock", deskClock, { baseOffsetY: 0.0325 });

    // Steaming Ceramic Chai/Coffee Mug + Coaster
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-2.82, 0.79, -1.58);
    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.006, 20),
      new THREE.MeshStandardMaterial({ color: "#B88456", roughness: 0.9 })
    );
    coaster.position.y = 0.003;
    mugGroup.add(coaster);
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
    mugMesh.position.y = 0.006;
    mugMesh.castShadow = true;
    mugGroup.add(mugMesh);
    const coffeeDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.035, 16),
      new THREE.MeshStandardMaterial({ color: "#4A2A1A", roughness: 0.18 })
    );
    coffeeDisk.rotation.x = -Math.PI / 2;
    coffeeDisk.position.y = 0.084;
    mugGroup.add(coffeeDisk);
    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.025, 0.005, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#FAF7F0", roughness: 0.25 })
    );
    mugHandle.position.set(0.04, 0.049, 0);
    mugHandle.rotation.z = -Math.PI / 2;
    mugGroup.add(mugHandle);

    const steamCount = 14;
    const steamPos = new Float32Array(steamCount * 3);
    for (let s = 0; s < steamCount; s++) {
      steamPos[s * 3] = (Math.random() - 0.5) * 0.035;
      steamPos[s * 3 + 1] = 0.1 + (s / steamCount) * 0.2;
      steamPos[s * 3 + 2] = (Math.random() - 0.5) * 0.035;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    const steamPoints = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({
        map: dustTex,
        color: "#FFFFFF",
        size: 0.05,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    mugGroup.add(steamPoints);
    registerMovable("chaiMug", "Ceramic Chai Mug", mugGroup);

    // ── 3) SWIVEL DESK CHAIR / STOOL ──
    const stoolShadow = addContactShadow(-2.32, 0.019, -0.92, 0.65, 0.65);
    const stoolGroup = new THREE.Group();
    stoolGroup.position.set(-2.22, 0.016, -0.94);
    const stoolCushion = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.08, 0.46, 6, 0.038),
      new THREE.MeshStandardMaterial({
        color: "#8D5538",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.008,
        roughness: 0.62,
      })
    );
    stoolCushion.position.y = 0.5;
    stoolCushion.castShadow = true;
    stoolGroup.add(stoolCushion);
    // Low curved backrest for realistic desk chair comfort
    const backrest = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.34, 0.42, 4, 0.025),
      new THREE.MeshStandardMaterial({
        color: "#8D5538",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.008,
        roughness: 0.62,
      })
    );
    backrest.position.set(0.22, 0.72, 0);
    backrest.castShadow = true;
    stoolGroup.add(backrest);
    const backPost = new THREE.Mesh(
      new RoundedBoxGeometry(0.025, 0.26, 0.04, 2, 0.005),
      legMat
    );
    backPost.position.set(0.22, 0.56, 0);
    stoolGroup.add(backPost);

    const stoolPost = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.4, 14), legMat);
    stoolPost.position.y = 0.27;
    stoolGroup.add(stoolPost);
    const wheelMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.6 });
    for (let w = 0; w < 5; w++) {
      const ang = (w / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.022, 0.028, 2, 0.008), legMat);
      spoke.position.set(Math.cos(ang) * 0.11, 0.06, Math.sin(ang) * 0.11);
      spoke.rotation.y = -ang;
      spoke.rotation.z = -0.14;
      stoolGroup.add(spoke);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(Math.cos(ang) * 0.21, 0.022, Math.sin(ang) * 0.21);
      stoolGroup.add(wheel);
    }
    registerMovable("chair", "Swivel Desk Chair", stoolGroup, {
      floorOnly: true,
      shadow: stoolShadow,
    });

    // ── 4) MOVABLE PLANTS, BOOKS, GUITAR, CAT, PILLOWS, BEAR, LAMP, BASKET, SHOES, PACK ──
    const dresserPlantA = buildRealisticPlant(10, indoorLeafMatA, "#B86B4B", 1.2, true);
    dresserPlantA.position.set(-2.6, 1.56, -2.38);
    registerMovable("dresserPlantA", "Flowering Houseplant", dresserPlantA);

    const dresserPlantB = buildRealisticPlant(9, indoorLeafMatB, "#6B7280", 1.05, false);
    dresserPlantB.position.set(-2.08, 1.56, -2.38);
    registerMovable("dresserPlantB", "Trailing Plant", dresserPlantB);

    const shelfPlant = buildRealisticPlant(8, indoorLeafMatB, "#B86B4B", 0.9, false);
    shelfPlant.position.set(-3.44, 2.243, -1.45);
    registerMovable("shelfPlant", "Shelf Plant", shelfPlant);

    const bookPalette = ["#335C67", "#9E2A2B", "#D9923B", "#4A5568"];
    for (let sb = 0; sb < 4; sb++) {
      const sbook = buildDetailedBook(0.18, 0.24, 0.055, bookPalette[sb]);
      sbook.position.set(-3.45, 2.243, -0.78 - sb * 0.068);
      registerMovable(`shelfBook${sb}`, "Hardcover Book", sbook);
    }

    const windowFlower = buildRealisticPlant(10, indoorLeafMatA, "#C57B4C", 1.15, true);
    windowFlower.position.set(1.76, 0.73, -2.36);
    registerMovable("windowFlower", "Blooming Window Plant", windowFlower);

    // Metal Watering Can
    const canMat = new THREE.MeshStandardMaterial({
      color: "#C5CBD3",
      metalness: 0.76,
      roughness: 0.26,
    });
    const canGroup = new THREE.Group();
    canGroup.position.set(1.44, 0.785, -2.2);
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
    registerMovable("wateringCan", "Watering Can", canGroup);

    // Sleeping Orange Tabby Cat
    const catGroup = new THREE.Group();
    catGroup.position.set(0.76, 0.865, -2.32);
    const catMat = new THREE.MeshStandardMaterial({
      map: tabbyTex,
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.006,
      roughness: 0.88,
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
    catGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.02, 8, false), catMat));
    registerMovable("cat", "Sleeping Tabby Cat", catGroup, { baseOffsetY: 0.08 });

    // Window Seat Pillows
    const cushionMat = new THREE.MeshStandardMaterial({
      color: "#8E6C56", // Warm camel linen
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.01,
      roughness: 0.9,
    });
    const pillowA = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.36, 0.14, 4, 0.05), cushionMat);
    pillowA.position.set(-0.36, 0.96, -2.55);
    pillowA.rotation.set(-0.22, 0.25, 0.12);
    pillowA.castShadow = true;
    registerMovable("pillowA", "Throw Pillow", pillowA, { baseOffsetY: 0.17 });

    const pillowC = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.28, 0.12, 4, 0.045),
      new THREE.MeshStandardMaterial({
        color: "#EAE6DF",
        bumpMap: fabricTextures.bumpMap,
        bumpScale: 0.01,
        roughness: 0.92,
      })
    );
    pillowC.position.set(0.04, 0.91, -2.52);
    pillowC.rotation.set(-0.18, -0.15, -0.08);
    pillowC.castShadow = true;
    registerMovable("pillowC", "Lumbar Pillow", pillowC, { baseOffsetY: 0.13 });

    // Layered Hotel Sleeping Pillows + Modern Accent Cushions on Platform Bed
    const hotelPillowMat = new THREE.MeshStandardMaterial({
      color: "#F6F4EF",
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.01,
      roughness: 0.9,
    });
    const pillowBed = new THREE.Mesh(
      new RoundedBoxGeometry(0.44, 0.14, 0.68, 5, 0.055),
      hotelPillowMat
    );
    pillowBed.position.set(3.16, 0.63, 0.6);
    pillowBed.rotation.set(0, -0.06, 0.16);
    pillowBed.castShadow = true;
    registerMovable("pillowBed", "Hotel Pillow", pillowBed, { baseOffsetY: 0.07 });

    const pillowBedB = new THREE.Mesh(
      new RoundedBoxGeometry(0.44, 0.14, 0.68, 5, 0.055),
      hotelPillowMat
    );
    pillowBedB.position.set(3.16, 0.63, 1.44);
    pillowBedB.rotation.set(0, 0.06, 0.16);
    pillowBedB.castShadow = true;
    registerMovable("pillowBedB", "Hotel Pillow", pillowBedB, { baseOffsetY: 0.07 });

    const accentPillowMatA = new THREE.MeshStandardMaterial({
      color: "#6C7C72", // Muted sage accent
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.92,
    });
    const bedAccentA = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.24, 0.42, 4, 0.05),
      accentPillowMatA
    );
    bedAccentA.position.set(2.86, 0.66, 0.72);
    bedAccentA.rotation.set(0, -0.1, 0.28);
    bedAccentA.castShadow = true;
    registerMovable("bedAccentA", "Accent Cushion", bedAccentA, { baseOffsetY: 0.1 });

    const accentPillowMatB = new THREE.MeshStandardMaterial({
      color: "#C4B49D", // Warm sand accent
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.92,
    });
    const bedAccentB = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.24, 0.42, 4, 0.05),
      accentPillowMatB
    );
    bedAccentB.position.set(2.86, 0.66, 1.32);
    bedAccentB.rotation.set(0, 0.08, 0.28);
    bedAccentB.castShadow = true;
    registerMovable("bedAccentB", "Accent Cushion", bedAccentB, { baseOffsetY: 0.1 });

    // Detailed Plush Teddy Bear
    const bearMat = new THREE.MeshStandardMaterial({
      color: "#8D725C",
      bumpMap: fabricTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.94,
    });
    const bear = new THREE.Group();
    bear.position.set(2.86, 0.72, 0.34);
    bear.rotation.y = -0.82;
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
      new THREE.MeshStandardMaterial({ color: "#DFCEBE", roughness: 0.9 })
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
    registerMovable("bear", "Plush Bear", bear, { baseOffsetY: 0.16 });

    // Movable & Clickable Bedside Table Lamp
    const nightLampGroup = new THREE.Group();
    nightLampGroup.position.set(3.32, 0.56, -0.62);
    const nightLampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: "#E2DED6", roughness: 0.35 })
    );
    nightLampBase.position.y = 0.07;
    nightLampGroup.add(nightLampBase);
    const nightShadeMat = new THREE.MeshStandardMaterial({
      color: "#FFF1D6",
      emissive: "#FFB85C",
      emissiveIntensity: 0.65,
      roughness: 0.88,
    });
    const nightLampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 0.16, 20, 1, false),
      nightShadeMat
    );
    nightLampShade.position.y = 0.22;
    nightLampGroup.add(nightLampShade);
    const bedsideLight = new THREE.PointLight("#FFBC66", 1.8, 3.6, 1.5);
    bedsideLight.position.set(-0.08, 0.24, 0);
    nightLampGroup.add(bedsideLight);
    let bedsideOn = true;
    registerMovable("bedsideLamp", "Bedside Lamp (Click ON/OFF · Drag to move)", nightLampGroup, {
      onClick: () => {
        bedsideOn = !bedsideOn;
        bedsideLight.intensity = bedsideOn ? 1.8 : 0;
        nightShadeMat.emissiveIntensity = bedsideOn ? 0.65 : 0;
        audio.playClick("lamp");
      },
    });

    // Nightstand Hardcover Book
    const nightBook = buildDetailedBook(0.18, 0.036, 0.24, "#4A5568");
    nightBook.position.set(3.26, 0.56, -0.42);
    nightBook.rotation.y = 0.24;
    registerMovable("nightBook", "Bedside Book", nightBook);

    // Tall Minimalist Brass Floor Lamp (Movable & Clickable ON/OFF)
    const floorLampGroup = new THREE.Group();
    floorLampGroup.position.set(3.08, 0, 2.52);
    const flBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.03, 24),
      new THREE.MeshStandardMaterial({ color: "#2B2D31", roughness: 0.4, metalness: 0.6 })
    );
    flBase.position.y = 0.015;
    flBase.castShadow = true;
    floorLampGroup.add(flBase);
    const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.56, 12), brassMat);
    flPole.position.y = 0.8;
    flPole.castShadow = true;
    floorLampGroup.add(flPole);
    const flShadeMat = new THREE.MeshStandardMaterial({
      color: "#FFF4DC",
      emissive: "#FFBA5C",
      emissiveIntensity: 0.55,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const flShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.28, 22, 1, true),
      flShadeMat
    );
    flShade.position.y = 1.56;
    floorLampGroup.add(flShade);
    const floorLampLight = new THREE.PointLight("#FFC168", 1.9, 5.2, 1.45);
    floorLampLight.position.set(-0.04, 1.52, -0.04);
    floorLampGroup.add(floorLampLight);
    let floorLampOn = true;
    registerMovable("floorLamp", "Floor Lamp (Click ON/OFF · Drag to move)", floorLampGroup, {
      floorOnly: true,
      onClick: () => {
        floorLampOn = !floorLampOn;
        floorLampLight.intensity = floorLampOn ? 1.9 : 0;
        flShadeMat.emissiveIntensity = floorLampOn ? 0.55 : 0;
        audio.playClick("lamp");
      },
    });

    // Dresser Scented Jar Candle with Flickering Warm Flame
    const candleGroup = new THREE.Group();
    candleGroup.position.set(-2.34, 1.56, -2.2);
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.045, 0.088, 18),
      new THREE.MeshPhysicalMaterial({
        color: "#F6E7D2",
        transparent: true,
        opacity: 0.82,
        roughness: 0.2,
      })
    );
    jar.position.y = 0.044;
    candleGroup.add(jar);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#FFD166" })
    );
    flame.scale.set(0.7, 1.45, 0.7);
    flame.position.y = 0.1;
    candleGroup.add(flame);
    const candleLight = new THREE.PointLight("#FFAA44", 0.55, 1.8, 1.8);
    candleLight.position.y = 0.14;
    candleGroup.add(candleLight);
    registerMovable("candle", "Scented Candle", candleGroup);

    // Mini Smart Speaker on Wall Shelf
    const speaker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.058, 0.11, 20),
      new THREE.MeshStandardMaterial({ color: "#3A3F47", roughness: 0.82 })
    );
    speaker.position.set(-3.45, 2.298, -1.12);
    speaker.castShadow = true;
    registerMovable("speaker", "Smart Speaker", speaker, { baseOffsetY: 0.055 });

    // Round Oak Side / Coffee Table on Rug
    const sideTableGroup = new THREE.Group();
    sideTableGroup.position.set(-0.98, 0.016, 0.36);
    const stTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.032, 28), oakMat);
    stTop.position.y = 0.42;
    stTop.castShadow = true;
    stTop.receiveShadow = true;
    sideTableGroup.add(stTop);
    [0, 2.09, 4.19].forEach((ang) => {
      const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.43, 10), walnutMat);
      sLeg.position.set(Math.cos(ang) * 0.17, 0.21, Math.sin(ang) * 0.17);
      sLeg.rotation.set(Math.sin(ang) * 0.14, 0, -Math.cos(ang) * 0.14);
      sLeg.castShadow = true;
      sideTableGroup.add(sLeg);
    });
    const stCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.04, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: "#D9D2C5", roughness: 0.4 })
    );
    stCup.position.set(0.06, 0.466, -0.04);
    sideTableGroup.add(stCup);
    registerMovable("sideTable", "Oak Side Table", sideTableGroup, { floorOnly: true });

    // Leaning Full-Length Oak Mirror on Front Wall (facing room cleanly)
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(2.2, 0, 2.98);
    mirrorGroup.rotation.order = "YXZ";
    mirrorGroup.rotation.y = Math.PI - 0.16;
    mirrorGroup.rotation.x = -0.1;
    const mirrorFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 1.56, 0.04, 2, 0.008),
      oakMat
    );
    mirrorFrame.position.y = 0.78;
    mirrorFrame.castShadow = true;
    mirrorGroup.add(mirrorFrame);
    const mirrorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 1.48),
      new THREE.MeshStandardMaterial({
        color: "#DDE6EC",
        metalness: 0.94,
        roughness: 0.06,
      })
    );
    mirrorGlass.position.set(0, 0.78, 0.022);
    mirrorGroup.add(mirrorGlass);
    registerMovable("mirror", "Full-Length Mirror", mirrorGroup, { floorOnly: true });

    // Realistic Wall-Mounted Split AC Unit on Left Wall above Bedroom Door (clear of ceiling-high wardrobe!)
    const acUnit = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.27, 0.22, 3, 0.025),
      new THREE.MeshStandardMaterial({ color: "#F7F6F3", roughness: 0.34 })
    );
    acUnit.position.set(-3.48, 2.84, 1.07);
    acUnit.rotation.y = Math.PI / 2;
    acUnit.castShadow = true;
    scene.add(acUnit);
    const acVent = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.032, 0.02),
      new THREE.MeshStandardMaterial({ color: "#3F434A", roughness: 0.6 })
    );
    acVent.position.set(-3.368, 2.73, 1.07);
    acVent.rotation.y = Math.PI / 2;
    scene.add(acVent);

    // Pair of Canvas Sneakers
    const shoeL = buildSneaker("#4E6E81");
    shoeL.position.set(0.26, 0.016, -1.68);
    shoeL.rotation.y = 0.45;
    registerMovable("shoeL", "Sneaker", shoeL);

    const shoeR = buildSneaker("#4E6E81");
    shoeR.position.set(0.44, 0.016, -1.62);
    shoeR.rotation.y = 0.22;
    registerMovable("shoeR", "Sneaker", shoeR);

    // Woven Laundry Basket
    const basketShadow = addContactShadow(-1.58, 0.005, -2.32, 0.45, 0.45);
    const basketGroup = new THREE.Group();
    basketGroup.position.set(-1.58, 0, -2.32);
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
        color: "#B68C63",
        bumpMap: rugTextures.bumpMap,
        bumpScale: 0.02,
        roughness: 0.9,
      })
    );
    basket.castShadow = true;
    basketGroup.add(basket);
    const rolledBlanket = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.14, 0.2, 4, 0.05),
      new THREE.MeshStandardMaterial({ color: "#E9DFD2", roughness: 0.92 })
    );
    rolledBlanket.position.set(0, 0.3, 0);
    rolledBlanket.rotation.set(0.2, 0.4, 0.15);
    basketGroup.add(rolledBlanket);
    registerMovable("basket", "Woven Laundry Basket", basketGroup, {
      floorOnly: true,
      shadow: basketShadow,
    });

    // Backpack
    const packShadow = addContactShadow(-0.82, 0.005, -1.78, 0.48, 0.42);
    const packGroup = new THREE.Group();
    packGroup.position.set(-0.82, 0, -1.78);
    packGroup.rotation.y = 0.35;
    const packMain = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.42, 0.18, 4, 0.045),
      new THREE.MeshStandardMaterial({ color: "#C86A3B", roughness: 0.8 })
    );
    packMain.position.y = 0.21;
    packMain.castShadow = true;
    packGroup.add(packMain);
    const packPocket = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.2, 0.06, 3, 0.025),
      new THREE.MeshStandardMaterial({ color: "#DF7F4E", roughness: 0.78 })
    );
    packPocket.position.set(0, 0.13, 0.1);
    packGroup.add(packPocket);
    registerMovable("backpack", "Backpack", packGroup, {
      floorOnly: true,
      shadow: packShadow,
    });

    // Floor Book Stack
    const booksShadow = addContactShadow(-0.28, 0.005, -1.68, 0.42, 0.36);
    const floorBooks = new THREE.Group();
    floorBooks.position.set(-0.28, 0, -1.68);
    for (let b = 0; b < 4; b++) {
      const bk = buildDetailedBook(0.28, 0.052, 0.2, bookPalette[b]);
      bk.position.y = b * 0.053;
      bk.rotation.y = (b % 2 === 0 ? 1 : -1) * 0.15;
      floorBooks.add(bk);
    }
    registerMovable("floorBooks", "Book Stack", floorBooks, {
      floorOnly: true,
      shadow: booksShadow,
    });

    // Acoustic Guitar (resting neatly along front wall clear of built-in cabinet doors)
    const guitar = buildAcousticGuitar();
    guitar.position.set(1.5, 0, 2.86);
    guitar.rotation.order = "YXZ";
    guitar.rotation.set(-0.12, Math.PI - 0.28, 0);
    registerMovable("guitar", "Acoustic Guitar", guitar, { floorOnly: true });

    // Lush Foreground Indoor Floor Plant (moved well clear of swinging bedroom door!)
    const fgShadow = addContactShadow(-2.98, 0.005, 2.38, 0.68, 0.68);
    const fgPlant = buildRealisticPlant(14, indoorLeafMatA, "#5A4E44", 1.7, false);
    fgPlant.position.set(-2.98, 0, 2.38);
    registerMovable("floorPlant", "Indoor Fern Plant", fgPlant, {
      floorOnly: true,
      shadow: fgShadow,
    });

    // Soft Hanging Ceiling Plants near Window
    [
      [0.05, 2.38, -2.15, indoorLeafMatA, 1.2],
      [1.45, 2.48, -2.15, indoorLeafMatB, 1.05],
    ].forEach(([px, py, pz, mat, sc]) => {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 3.4 - (py as number), 6),
        new THREE.MeshStandardMaterial({ color: "#D6CEC0", roughness: 0.9 })
      );
      cord.position.set(px as number, ((py as number) + 3.4) / 2, pz as number);
      scene.add(cord);
      const hp = buildRealisticPlant(10, mat as THREE.Material, "#B86B4B", sc as number, false);
      hp.position.set(px as number, py as number, pz as number);
      scene.add(hp);
    });

    // Grounded Contact Shadows under static furniture
    addContactShadow(-3.12, 0.019, -0.22, 1.1, 0.85);
    addContactShadow(-2.35, 0.019, -2.35, 1.25, 0.85);
    addContactShadow(2.35, 0.005, 1.05, 2.1, 2.45);

    // ── Golden Sunlight Floating Dust Motes ──
    const moteCount = 72;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = -2.8 + Math.random() * 4.4;
      motePos[i * 3 + 1] = 0.55 + Math.random() * 2.1;
      motePos[i * 3 + 2] = -2.4 + Math.random() * 2.4;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: dustTex,
      size: 0.052,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(moteGeo, moteMat));

    // Placement highlight ring visible while dragging any item
    const dropRing = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.18, 32),
      new THREE.MeshBasicMaterial({
        color: "#38BDF8",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      })
    );
    dropRing.rotation.x = -Math.PI / 2;
    dropRing.visible = false;
    scene.add(dropRing);

    // ── LIGHTING MODE SWITCHER (Smooth Day / Golden / Night + Switch Glow When Curtains Close!) ──
    let currentLightingMode: LightingMode = "golden";
    let targetSunIntensity = 3.4;
    let targetWindowIntensity = 2.4;
    let targetHemiIntensity = 0.88;
    let targetEnvIntensity = 0.52;
    let targetBeamOpacity = 0.24;
    let targetMoteOpacity = 0.5;
    let roomLightFactor = 0;

    const targetBgColor = new THREE.Color("#C9B7A2");
    const targetFogColor = new THREE.Color("#E6D4BE");
    const targetHemiSky = new THREE.Color("#FFF1DC");
    const targetHemiGround = new THREE.Color("#6B5A49");
    const targetSunColor = new THREE.Color("#FFD08A");
    const targetSunPos = new THREE.Vector3(1.9, 2.9, -5.8);
    const targetWindowColor = new THREE.Color("#FFCB85");
    const targetBeamColor = new THREE.Color("#FFE4A6");

    const applyLighting = (mode: LightingMode) => {
      currentLightingMode = mode;
      nature.setMode(mode);
      audio.setMode(mode);
      if (mode === "golden") {
        targetBgColor.set("#C9B7A2");
        targetFogColor.set("#E6D4BE");
        targetHemiSky.set("#FFF1DC");
        targetHemiGround.set("#6B5A49");
        targetSunColor.set("#FFD08A");
        targetSunPos.set(1.9, 2.9, -5.8);
        targetWindowColor.set("#FFCB85");
        targetBeamColor.set("#FFE4A6");
        targetSunIntensity = 3.4;
        targetWindowIntensity = 2.4;
        targetHemiIntensity = 0.88;
        targetEnvIntensity = 0.52;
        targetBeamOpacity = 0.24;
        targetMoteOpacity = 0.5;
      } else if (mode === "day") {
        targetBgColor.set("#D6EAF8");
        targetFogColor.set("#E3F2FC");
        targetHemiSky.set("#F7FBFF");
        targetHemiGround.set("#8C8274");
        targetSunColor.set("#FFFDF7");
        targetSunPos.set(2.4, 5.2, -4.8);
        targetWindowColor.set("#EDF6FF");
        targetBeamColor.set("#FFFDF0");
        targetSunIntensity = 4.1;
        targetWindowIntensity = 2.8;
        targetHemiIntensity = 1.22;
        targetEnvIntensity = 0.68;
        targetBeamOpacity = 0.3;
        targetMoteOpacity = 0.26;
      } else {
        targetBgColor.set("#101728");
        targetFogColor.set("#121B2F");
        targetHemiSky.set("#6F88B8");
        targetHemiGround.set("#222024");
        targetSunColor.set("#A8C5F0");
        targetSunPos.set(1.8, 3.8, -5.5);
        targetWindowColor.set("#6488C4");
        targetBeamColor.set("#99BCEE");
        targetSunIntensity = 0.55;
        targetWindowIntensity = 0.6;
        targetHemiIntensity = 0.26;
        targetEnvIntensity = 0.18;
        targetBeamOpacity = 0.08;
        targetMoteOpacity = 0.14;
      }
      downlightMats.forEach((m) =>
        m.color.set(roomLightOn ? "#FFF9E8" : "#56534F")
      );
    };
    const toggleRoomLight = () => {
      roomLightOn = !roomLightOn;
      switchRocker.rotation.z = roomLightOn ? -0.22 : 0.22;
      setLightsOn(roomLightOn);
      audio.playClick("switch");
      applyLighting(currentLightingMode);
    };
    applyLightingRef.current = applyLighting;
    toggleRoomLightRef.current = toggleRoomLight;
    toggleCurtainsRef.current = () => {
      curtainsClosedLocal = !curtainsClosedLocal;
      setCurtainsClosed(curtainsClosedLocal);
      audio.playClick("curtain");
    };
    applyLighting("golden");

    resetLayoutRef.current = () => {
      movables.forEach((item) => {
        item.targetPos = item.homePos.clone();
      });
      setHasMovedItems(false);
    };

    // ── INTERACTIVE FIXTURES (Door, Casement Windows, Wardrobe, Light Switch) ──
    const fixtures: Array<{
      label: string;
      objects: THREE.Object3D[];
      onClick: () => void;
    }> = [
      {
        label: "Bedroom Door · Click to open / close",
        objects: [doorPanelGroup],
        onClick: () => {
          doorOpen = !doorOpen;
          audio.playClick("wood");
        },
      },
      {
        label: "Casement Windows · Click to open / close",
        objects: [sashLeft, sashRight],
        onClick: () => {
          windowsOpen = !windowsOpen;
          audio.playClick("wood");
        },
      },
      {
        label: "Blackout Curtains · Click to close / open",
        objects: [curtainLeftPivot, curtainRightPivot],
        onClick: () => {
          toggleCurtainsRef.current?.();
        },
      },
      {
        label: "Built-In Wardrobe · Click to open / close",
        objects: [wardDoorL, wardDoorR],
        onClick: () => {
          wardrobeOpen = !wardrobeOpen;
          audio.playClick("wood");
        },
      },
      {
        label: "Wall Light Switch · Click ON / OFF",
        objects: [switchGroup],
        onClick: () => {
          toggleRoomLight();
        },
      },
    ];

    // ── POINTER DRAG-AND-DROP + CLICK ENGINE ──
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const fallbackPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();

    const setPointerNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickMovable = () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        movables.map((m) => m.object),
        true
      );
      if (hits.length === 0) return null;
      const obj = hits[0].object;
      return (
        movables.find((m) => {
          let cur: THREE.Object3D | null = obj;
          while (cur) {
            if (cur === m.object) return true;
            cur = cur.parent;
          }
          return false;
        }) ?? null
      );
    };

    const pickFixture = () => {
      raycaster.setFromCamera(pointer, camera);
      const allObjs = fixtures.flatMap((f) => f.objects);
      const hits = raycaster.intersectObjects(allObjs, true);
      if (hits.length === 0) return null;
      const obj = hits[0].object;
      return (
        fixtures.find((f) =>
          f.objects.some((root) => {
            let cur: THREE.Object3D | null = obj;
            while (cur) {
              if (cur === root) return true;
              cur = cur.parent;
            }
            return false;
          })
        ) ?? null
      );
    };

    const resolveDropTarget = (item: MovableItem): { x: number; y: number; z: number } => {
      raycaster.setFromCamera(pointer, camera);

      const allowedSurfaces = item.floorOnly
        ? supportSurfaces.filter((s) => s.name === "Rug" || s.name === "Floor")
        : supportSurfaces;

      const hits = raycaster.intersectObjects(
        allowedSurfaces.map((s) => s.mesh),
        false
      );

      let targetX = item.object.position.x;
      let targetZ = item.object.position.z;
      let surfaceY = item.object.position.y - item.baseOffsetY;

      if (hits.length > 0) {
        const hit = hits[0];
        const surf = allowedSurfaces.find((s) => s.mesh === hit.object);
        if (surf) {
          targetX = THREE.MathUtils.clamp(hit.point.x, surf.minX, surf.maxX);
          targetZ = THREE.MathUtils.clamp(hit.point.z, surf.minZ, surf.maxZ);
          surfaceY = surf.y;
        }
      } else {
        fallbackPlane.constant = -(item.object.position.y - item.baseOffsetY);
        if (raycaster.ray.intersectPlane(fallbackPlane, hitPoint)) {
          targetX = THREE.MathUtils.clamp(hitPoint.x, -3.35, 3.35);
          targetZ = THREE.MathUtils.clamp(hitPoint.z, -2.55, 2.9);
        }
      }

      return { x: targetX, y: surfaceY + item.baseOffsetY, z: targetZ };
    };

    let activeDrag: MovableItem | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let hasDragged = false;
    let downFixture: (typeof fixtures)[number] | null = null;
    let hoveringNotebookLocal = false;

    const onPointerDown = (e: PointerEvent) => {
      if (isZoomingRef.current) return;
      if (glideRef.current && !glideRef.current.openOnArrival) {
        glideRef.current = null;
      }

      setPointerNDC(e.clientX, e.clientY);
      pointerDownPos = { x: e.clientX, y: e.clientY };
      hasDragged = false;
      downFixture = null;

      const movableHit = pickMovable();
      if (movableHit) {
        activeDrag = movableHit;
        activeDrag.targetPos = null;
        controls.enabled = false;
        renderer.domElement.style.cursor = "grabbing";
        setHoverTip(`Moving: ${movableHit.label.split(" (")[0]}`);
        try {
          renderer.domElement.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        return;
      }

      const fixtureHit = pickFixture();
      if (fixtureHit) {
        downFixture = fixtureHit;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isZoomingRef.current) return;
      setPointerNDC(e.clientX, e.clientY);

      if (activeDrag) {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (dist > 7) hasDragged = true;

        if (hasDragged) {
          const drop = resolveDropTarget(activeDrag);
          // Slight smooth floating lift while dragging
          activeDrag.object.position.x = THREE.MathUtils.lerp(
            activeDrag.object.position.x,
            drop.x,
            0.42
          );
          activeDrag.object.position.z = THREE.MathUtils.lerp(
            activeDrag.object.position.z,
            drop.z,
            0.42
          );
          activeDrag.object.position.y = THREE.MathUtils.lerp(
            activeDrag.object.position.y,
            drop.y + 0.045,
            0.38
          );
          if (activeDrag.shadow) {
            activeDrag.shadow.position.set(drop.x, Math.max(0.004, drop.y - activeDrag.baseOffsetY + 0.003), drop.z);
          }
          dropRing.visible = true;
          dropRing.position.set(drop.x, drop.y - activeDrag.baseOffsetY + 0.008, drop.z);
          setHasMovedItems(true);
        }
        return;
      }

      // Hover feedback
      const mHit = pickMovable();
      const nbHovered = mHit?.isNotebook === true;
      if (nbHovered !== hoveringNotebookLocal) {
        hoveringNotebookLocal = nbHovered;
        setIsHoveringNotebook(nbHovered);
      }

      if (mHit) {
        renderer.domElement.style.cursor = "grab";
        setHoverTip(
          mHit.isNotebook
            ? null
            : mHit.label.includes("Drag")
            ? mHit.label
            : `${mHit.label} · Drag to move`
        );
        return;
      }

      const fHit = pickFixture();
      if (fHit) {
        renderer.domElement.style.cursor = "pointer";
        setHoverTip(fHit.label);
        return;
      }

      renderer.domElement.style.cursor = "grab";
      setHoverTip(null);
    };

    const finishPointer = (e: PointerEvent) => {
      if (activeDrag) {
        const item = activeDrag;
        activeDrag = null;
        dropRing.visible = false;
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        try {
          renderer.domElement.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }

        if (hasDragged) {
          setPointerNDC(e.clientX, e.clientY);
          const finalDrop = resolveDropTarget(item);
          item.targetPos = new THREE.Vector3(finalDrop.x, finalDrop.y, finalDrop.z);
          if (item.shadow) {
            item.shadow.position.set(
              finalDrop.x,
              Math.max(0.004, finalDrop.y - item.baseOffsetY + 0.003),
              finalDrop.z
            );
          }
        } else if (item.onClick) {
          item.onClick();
        }
        setHoverTip(null);
        return;
      }

      if (downFixture) {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (dist < 10) {
          downFixture.onClick();
        }
        downFixture = null;
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", finishPointer);
    renderer.domElement.addEventListener("pointercancel", finishPointer);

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

    // ── Live Digital Clock Update Every 20s ──
    const updateDigitalClock = () => {
      const nextText = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const oldTex = clockTex;
      clockTex = createDigitalClockTexture(nextText);
      clockFaceMat.map = clockTex;
      clockFaceMat.needsUpdate = true;
      oldTex.dispose();
    };
    const clockInterval = setInterval(updateDigitalClock, 20000);

    // ── Animation Loop ──
    let rafId = 0;
    let lastAudioOpen = -1;
    let lastAudioWin = false;
    const clock = new THREE.Clock();
    const projectedPos = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Real-time analog clock hands
      const now = new Date();
      const secs = now.getSeconds() + now.getMilliseconds() / 1000;
      const mins = now.getMinutes() + secs / 60;
      const hrs = (now.getHours() % 12) + mins / 60;
      secHand.rotation.z = -(secs / 60) * Math.PI * 2;
      minHand.rotation.z = -(mins / 60) * Math.PI * 2;
      hourHand.rotation.z = -(hrs / 12) * Math.PI * 2;

      // Smooth bedroom door, casement window sashes & wardrobe doors
      const targetDoor = doorOpen ? Math.PI * 0.42 : 0;
      doorAngle += (targetDoor - doorAngle) * 0.085;
      doorPivot.rotation.y = doorAngle;

      const targetWin = windowsOpen ? 0.68 : 0;
      windowAngle += (targetWin - windowAngle) * 0.08;
      // Swing casement window sashes outward (-Z) toward the garden & balcony
      sashLeft.rotation.y = windowAngle;
      sashRight.rotation.y = -windowAngle;

      const targetWard = wardrobeOpen ? 1.15 : 0;
      wardAngle += (targetWard - wardAngle) * 0.08;
      wardDoorL.rotation.y = -wardAngle;
      wardDoorR.rotation.y = wardAngle;
      // Built-in wardrobe warm interior LED smoothly brightens when doors open
      wardLight.intensity = THREE.MathUtils.lerp(
        wardLight.intensity,
        wardrobeOpen ? 1.45 : 0,
        0.12
      );

      // Smoothly settle dropped / reset movable items
      for (let i = 0; i < movables.length; i++) {
        const item = movables[i];
        if (item.targetPos && item !== activeDrag) {
          item.object.position.lerp(item.targetPos, 0.2);
          if (item.shadow) {
            item.shadow.position.set(
              item.object.position.x,
              Math.max(0.004, item.object.position.y - item.baseOffsetY + 0.003),
              item.object.position.z
            );
          }
          if (item.object.position.distanceTo(item.targetPos) < 0.004) {
            item.object.position.copy(item.targetPos);
            item.targetPos = null;
          }
        }
      }

      // Gentle ceiling fan spin when room power is ON
      bladesPivot.rotation.y += roomLightOn ? 0.025 : 0.002;

      // Smooth sliding blackout curtains + REAL daylight darkening & wall switch glow physics!
      const targetCurtain = curtainsClosedLocal ? 1 : 0;
      curtainProgress += (targetCurtain - curtainProgress) * 0.065;
      const openFactor = 1 - curtainProgress;
      const panelScaleX = 0.34 + curtainProgress * 0.66;
      curtainLeftPivot.scale.x = panelScaleX;
      curtainRightPivot.scale.x = panelScaleX;

      if (Math.abs(openFactor - lastAudioOpen) > 0.02 || windowsOpen !== lastAudioWin) {
        lastAudioOpen = openFactor;
        lastAudioWin = windowsOpen;
        audio.setAcoustics(openFactor, windowsOpen);
      }

      // Smoothly crossfade sky, sun, bounce & fog colors between Day / Golden / Night
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBgColor, 0.06);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.lerp(targetFogColor, 0.06);
      }
      hemiLight.color.lerp(targetHemiSky, 0.06);
      hemiLight.groundColor.lerp(targetHemiGround, 0.06);
      sunDir.color.lerp(targetSunColor, 0.06);
      sunDir.position.lerp(targetSunPos, 0.06);
      windowBounce.color.lerp(targetWindowColor, 0.06);
      sunbeamMat.color.lerp(targetBeamColor, 0.06);

      // Smooth room wall-switch boost so turning switch ON glows the whole room richly even with curtains closed!
      roomLightFactor += ((roomLightOn ? 1 : 0) - roomLightFactor) * 0.11;
      const closedWeight = 1 - openFactor;
      const desiredCeiling = roomLightFactor * (1.85 + closedWeight * 1.45);
      const desiredFill = roomLightFactor * (0.72 + closedWeight * 0.78);
      const desiredSun = targetSunIntensity * (0.025 + 0.975 * openFactor);
      const desiredBounce = targetWindowIntensity * (0.025 + 0.975 * openFactor);
      const desiredHemi =
        targetHemiIntensity * (0.09 + 0.91 * openFactor) +
        roomLightFactor * (0.28 + closedWeight * 0.42);
      const desiredEnv =
        targetEnvIntensity * (0.08 + 0.92 * openFactor) +
        roomLightFactor * (0.18 + closedWeight * 0.28);
      const desiredExposure =
        0.58 + openFactor * 0.48 + roomLightFactor * (0.1 + closedWeight * 0.36);

      sunDir.intensity = THREE.MathUtils.lerp(sunDir.intensity, desiredSun, 0.08);
      windowBounce.intensity = THREE.MathUtils.lerp(windowBounce.intensity, desiredBounce, 0.08);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, desiredHemi, 0.08);
      scene.environmentIntensity = THREE.MathUtils.lerp(
        scene.environmentIntensity,
        desiredEnv,
        0.08
      );
      ceilingLight.intensity = THREE.MathUtils.lerp(
        ceilingLight.intensity,
        desiredCeiling,
        0.12
      );
      ceilingFill.intensity = THREE.MathUtils.lerp(
        ceilingFill.intensity,
        desiredFill,
        0.12
      );
      underBedLight.intensity = THREE.MathUtils.lerp(
        underBedLight.intensity,
        0.45 + closedWeight * 0.55 + (currentLightingMode === "night" ? 0.35 : 0),
        0.08
      );
      sunbeamMat.opacity = THREE.MathUtils.lerp(
        sunbeamMat.opacity,
        targetBeamOpacity * openFactor,
        0.08
      );
      moteMat.opacity = THREE.MathUtils.lerp(
        moteMat.opacity,
        targetMoteOpacity * openFactor,
        0.08
      );
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        renderer.toneMappingExposure,
        Math.min(1.18, desiredExposure),
        0.08
      );

      // Flickering warm candle flame
      const cFlicker = 0.9 + Math.sin(t * 11) * 0.08 + Math.cos(t * 7.3) * 0.05;
      flame.scale.set(0.7 * cFlicker, 1.45 * cFlicker, 0.7 * cFlicker);
      candleLight.intensity = 0.45 + Math.sin(t * 9.5) * 0.1;

      // Gentle linen curtain sway in the breeze (stronger when open & windows ajar!)
      const breeze = windowsOpen ? 2.1 : 1.0;
      nature.update(t, breeze);
      const swayAmt = 0.025 * breeze * (0.35 + 0.65 * openFactor);
      curtainLeftPivot.rotation.y = Math.sin(t * 1.35) * swayAmt;
      curtainRightPivot.rotation.y = -Math.sin(t * 1.25 + 0.7) * swayAmt;

      // Sleeping cat gentle breathing
      catBody.scale.y = 0.7 + Math.sin(t * 1.8) * 0.028;

      // Golden dust motes & mug steam
      const attr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let py = attr.getY(i) + 0.0006;
        if (py > 2.65) py = 0.55;
        attr.setY(i, py);
      }
      attr.needsUpdate = true;

      const sAttr = steamGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let s = 0; s < steamCount; s++) {
        let sy = sAttr.getY(s) + 0.001;
        if (sy > 0.34) sy = 0.1;
        sAttr.setY(s, sy);
        sAttr.setX(s, Math.sin(t * 2 + s) * 0.015);
      }
      sAttr.needsUpdate = true;

      fairyBulbs.forEach((b, idx) => {
        b.scale.setScalar(0.92 + Math.sin(t * 2.5 + idx * 0.8) * 0.12);
      });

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
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.12, 3.12);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.65, 3.02);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.25, 2.75);
        camera.lookAt(controls.target);
      }

      renderer.render(scene, camera);

      if (labelRef.current) {
        projectedPos.set(
          notebookGroup.position.x,
          notebookGroup.position.y + 0.24,
          notebookGroup.position.z
        );
        projectedPos.project(camera);
        const curW = container.clientWidth || window.innerWidth;
        const curH = container.clientHeight || window.innerHeight;
        const visible =
          !isZoomingRef.current &&
          activeDrag !== movables[0] &&
          projectedPos.z < 1 &&
          projectedPos.z > -1;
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
      clearInterval(clockInterval);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", finishPointer);
      renderer.domElement.removeEventListener("pointercancel", finishPointer);
      audio.dispose();
      nature.dispose();
      controls.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmrem.dispose();
      floorTextures.map.dispose();
      floorTextures.bumpMap.dispose();
      floorTextures.roughnessMap.dispose();
      wallTextures.map.dispose();
      wallTextures.bumpMap.dispose();
      oakTex.dispose();
      doorOakTex.dispose();
      walnutTex.dispose();
      fabricTextures.quiltMap.dispose();
      fabricTextures.bumpMap.dispose();
      rugTextures.map.dispose();
      rugTextures.bumpMap.dispose();
      calendarTex.dispose();
      analogClockTex.dispose();
      laptopDeckTex.dispose();
      laptopScreenTex.dispose();
      monitorScreenTex.dispose();
      sunbeamTex.dispose();
      coverTex.dispose();
      dustTex.dispose();
      contactShadowTex.dispose();
      tabbyTex.dispose();
      printBotanicalTex.dispose();
      printSunsetTex.dispose();
      phoneScreenTex.dispose();
      clockTex.dispose();
      leafTexIndoorA.dispose();
      leafTexIndoorB.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [triggerNotebookOpen]);

  if (webglUnsupported) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#2A1E35] text-white p-6 text-center space-y-4">
        <p className="font-space font-bold text-xl">Himang Panchal</p>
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
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#1E1B18] select-none">
      <div ref={mountRef} className="w-full h-full" />

      {/* Dynamic Notebook Hero Pill (Follows Notebook Even After Dragging It!) */}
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
            : "bg-[#1E1B18]/85 backdrop-blur-md text-white border-[#FFD166]/85 hover:bg-[#FFD166] hover:text-[#0F172A]"
        } ${isZoomingIn ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <BookOpen className="w-3.5 h-3.5 shrink-0" />
        <span className="sm:hidden">Tap Notebook</span>
        <span className="hidden sm:inline">Click to Open · Drag to Move</span>
      </button>

      {/* Top Header: Clean HP Logo + Name Only & Notebook CTA */}
      <header className="pointer-events-none absolute top-3 sm:top-4 pt-[env(safe-area-inset-top)] inset-x-3 sm:inset-x-6 flex flex-wrap items-center justify-between gap-2 sm:gap-3 z-30">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 bg-[#1E1B18]/80 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 text-white shadow-lg">
          <AnimatedHpLogo
            variant="mark"
            rounded="rounded-lg"
            className="w-8 h-8 sm:w-9 sm:h-9"
          />
          <span className="font-space font-extrabold text-sm sm:text-base tracking-wide">
            Himang Panchal
          </span>
        </div>

        <button
          type="button"
          onClick={triggerNotebookOpen}
          className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#FFD166] hover:bg-[#FDE047] text-[#0F172A] font-space font-extrabold text-xs sm:text-sm shadow-[0_10px_25px_rgba(0,0,0,0.28)] border border-black/20 transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Open Notebook →</span>
          <span className="hidden sm:inline">Open Notebook on Table →</span>
        </button>
      </header>

      {/* Dynamic Hover/Drag Item Label */}
      {hoverTip && !isZoomingIn && (
        <div className="pointer-events-none absolute bottom-16 sm:bottom-20 inset-x-4 flex justify-center z-30">
          <span className="px-3 py-1 rounded-full bg-[#1E1B18]/85 backdrop-blur-md border border-white/15 text-amber-50 font-space text-[11px] font-bold shadow-lg">
            {hoverTip}
          </span>
        </div>
      )}

      {/* Bottom Floating Camera, Lighting & Reset Bar */}
      <div className="pointer-events-none absolute bottom-3 sm:bottom-5 pb-[env(safe-area-inset-bottom)] inset-x-3 sm:inset-x-4 flex flex-col items-center gap-1.5 z-30">
        {!hoverTip && (
          <p className="hidden sm:block font-inter text-[10px] text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
            Drag any item to move · Click curtains, door, windows, wardrobe, lamps &amp; switch
          </p>
        )}

        <div className="pointer-events-auto max-w-full overflow-x-auto inline-flex items-center gap-1 bg-[#1E1B18]/82 backdrop-blur-md border border-white/15 rounded-full p-1 sm:p-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => flyToPreset("overview")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span>{PRESETS.overview.label}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToPreset("desk")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#FFD166] shrink-0" />
            <span>{PRESETS.desk.label}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToPreset("window")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <Sun className="w-3.5 h-3.5 text-[#86EFAC] shrink-0" />
            <span>{PRESETS.window.label}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToPreset("door")}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-white/15 text-white font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
          >
            <DoorOpen className="w-3.5 h-3.5 text-[#FDBA74] shrink-0" />
            <span>{PRESETS.door.label}</span>
          </button>

          <span className="h-4 w-px bg-white/20 mx-0.5 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={() => toggleCurtainsRef.current?.()}
            title="Open or close window curtains"
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              curtainsClosed
                ? "bg-[#374151] hover:bg-[#4B5563] text-amber-200"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            <Columns2 className="w-3.5 h-3.5 text-[#E5E7EB] shrink-0" />
            <span>{curtainsClosed ? "Open Curtains" : "Curtains"}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleRoomLightRef.current?.()}
            title="Turn ceiling room light ON or OFF"
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              lightsOn
                ? "bg-[#FFD166] hover:bg-[#FDE047] text-[#0F172A]"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            <Lightbulb
              className={`w-3.5 h-3.5 shrink-0 ${lightsOn ? "text-[#0F172A]" : "text-[#FDE047]"}`}
            />
            <span>{lightsOn ? "Lights On" : "Lights"}</span>
          </button>

          <div
            className="shrink-0 inline-flex items-center rounded-full bg-white/10 p-0.5 gap-0.5"
            role="group"
            aria-label="Time of day"
          >
            {(
              [
                { mode: "day", label: "Day", icon: Sun, activeColor: "text-[#0F172A]" },
                { mode: "golden", label: "Golden", icon: Sunset, activeColor: "text-[#0F172A]" },
                { mode: "night", label: "Night", icon: Moon, activeColor: "text-[#0F172A]" },
              ] as const
            ).map(({ mode, label, icon: Icon }) => {
              const active = lightingMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => selectLightingMode(mode)}
                  title={`Switch to ${label} atmosphere & soundscape`}
                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full font-space text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#FFD166] text-[#0F172A]"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? "Mute nature audio" : "Play nature audio"}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full font-space text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              soundEnabled
                ? "bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16]"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-white/75 shrink-0" />
            )}
            <span className="hidden md:inline">{soundEnabled ? "Sound" : "Audio"}</span>
          </button>

          {hasMovedItems && (
            <button
              type="button"
              onClick={() => resetLayoutRef.current?.()}
              title="Reset moved items back to original spots"
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFD166] hover:bg-[#FDE047] text-[#0F172A] font-space text-[11px] sm:text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5 shrink-0" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
