"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  LightingMode,
  createLeafClusterTexture,
  createOutdoorGrassTexture,
  createSkyDomeTexture,
} from "./roomTextures";

export interface OutdoorNatureHandle {
  group: THREE.Group;
  update: (elapsed: number, breezeStrength: number) => void;
  setMode: (mode: LightingMode) => void;
  dispose: () => void;
}

export function buildOutdoorNature(initialMode: LightingMode = "golden"): OutdoorNatureHandle {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Prebuild swappable sky textures for Golden Hour, Daylight, and Night
  const skyTextures: Record<LightingMode, THREE.CanvasTexture> = {
    golden: createSkyDomeTexture("golden"),
    day: createSkyDomeTexture("day"),
    night: createSkyDomeTexture("night"),
  };
  textures.push(skyTextures.golden, skyTextures.day, skyTextures.night);

  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTextures[initialMode],
      side: THREE.BackSide,
      fog: false,
    })
  );
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(28, 32, 20)), skyMat);
  skyDome.position.set(0.65, 2.0, -4.0);
  // Orient sun/moon disc straight toward the bay window (-Z)
  skyDome.rotation.y = Math.PI * 0.5;
  group.add(skyDome);

  // Textured sunlit lawn & rolling hills visible from window seat & room
  const grassTex = createOutdoorGrassTexture();
  textures.push(grassTex);

  const terrainGeo = trackGeo(new THREE.PlaneGeometry(34, 24, 36, 26));
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    // Keep area close to window relatively flat; lift gentle rolling hills behind z = -7
    const dist = Math.max(0, vy - 2.2);
    const hill =
      Math.sin(vx * 0.28 + 0.6) * 0.65 +
      Math.cos(vx * 0.16 - 0.8) * 0.95 +
      Math.sin(vy * 0.32) * 0.35;
    const elev = Math.min(1, dist / 9) * (0.8 + hill * 0.65);
    posAttr.setZ(i, elev);
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0.65, -0.5, -14.2);
  terrain.receiveShadow = true;
  group.add(terrain);

  // Wooden exterior balcony deck sill & safety railing just outside window glass
  const cedarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: "#7B5138", roughness: 0.78 })
  );
  const deckFloor = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(3.4, 0.08, 0.75, 2, 0.01)),
    cedarMat
  );
  deckFloor.position.set(0.65, 0.62, -3.32);
  deckFloor.receiveShadow = true;
  group.add(deckFloor);

  // Railing top bar + posts + balusters
  const topRail = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(3.4, 0.055, 0.075, 2, 0.01)),
    cedarMat
  );
  topRail.position.set(0.65, 1.06, -3.65);
  group.add(topRail);

  const botRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.04, 0.05)),
    cedarMat
  );
  botRail.position.set(0.65, 0.72, -3.65);
  group.add(botRail);

  for (let bx = -0.95; bx <= 2.25; bx += 0.32) {
    const post = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.032, 0.36, 0.032)),
      cedarMat
    );
    post.position.set(bx, 0.89, -3.65);
    group.add(post);
  }

  // Exterior cedar planter box on the window ledge with lush greenery & flowers
  const planterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: "#8C583C", roughness: 0.82 })
  );
  const planterBox = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(1.55, 0.16, 0.22, 2, 0.012)),
    planterMat
  );
  planterBox.position.set(0.65, 0.75, -3.18);
  group.add(planterBox);

  const soilStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.48, 0.03, 0.17)),
    trackMat(new THREE.MeshStandardMaterial({ color: "#342218", roughness: 0.96 }))
  );
  soilStrip.position.set(0.65, 0.82, -3.18);
  group.add(soilStrip);

  const leafTexA = createLeafClusterTexture(["#2C6934", "#448B41", "#70AE4C"]);
  const leafTexB = createLeafClusterTexture(["#245C36", "#397D45", "#5BA153"]);
  const leafTexWarm = createLeafClusterTexture(["#3F7836", "#64963C", "#94B34A"]);
  textures.push(leafTexA, leafTexB, leafTexWarm);

  const makeLeafMat = (tex: THREE.CanvasTexture) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.72,
      })
    );
  const leafMats = [makeLeafMat(leafTexA), makeLeafMat(leafTexB), makeLeafMat(leafTexWarm)];

  // Small flowering plants inside exterior window box
  const flowerColors = ["#FB7185", "#FBBF24", "#F472B6", "#FFFBEB"];
  const boxFoliageGeo = trackGeo(new THREE.PlaneGeometry(0.28, 0.26));
  const petalGeo = trackGeo(new THREE.DodecahedronGeometry(0.026, 0));
  const swayNodes: Array<{ obj: THREE.Object3D; baseRotZ: number; phase: number; amp: number }> = [];

  for (let i = 0; i < 8; i++) {
    const px = 0.0 + i * 0.185;
    const tuft = new THREE.Group();
    tuft.position.set(px, 0.88, -3.18 + (i % 2 === 0 ? -0.02 : 0.02));
    for (let c = 0; c < 3; c++) {
      const card = new THREE.Mesh(boxFoliageGeo, leafMats[(i + c) % leafMats.length]);
      card.rotation.y = (c / 3) * Math.PI + i * 0.4;
      card.position.y = 0.04;
      tuft.add(card);
    }
    if (i % 2 === 0 || i === 3) {
      const fMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: flowerColors[i % flowerColors.length],
          roughness: 0.6,
        })
      );
      const bloom = new THREE.Mesh(petalGeo, fMat);
      bloom.position.set(((i % 3) - 1) * 0.04, 0.12 + (i % 2) * 0.03, 0.03);
      tuft.add(bloom);
    }
    group.add(tuft);
    swayNodes.push({ obj: tuft, baseRotZ: 0, phase: i * 0.7, amp: 0.045 });
  }

  // Real 3D branching trees with organic alpha-cutout leaf canopies
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: "#4D392B", roughness: 0.92 })
  );
  const crownCardGeo = trackGeo(new THREE.PlaneGeometry(1.45, 1.35));

  const buildTree = (x: number, y: number, z: number, scale: number, seed: number) => {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);

    // Curved tapered main trunk
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.sin(seed) * 0.14 * scale, 1.3 * scale, Math.cos(seed) * 0.1 * scale),
      new THREE.Vector3(Math.cos(seed * 1.4) * 0.18 * scale, 2.7 * scale, Math.sin(seed) * 0.08 * scale),
    ]);
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(trunkCurve, 10, 0.13 * scale, 8, false)),
      barkMat
    );
    trunk.castShadow = false;
    tree.add(trunk);

    const canopy = new THREE.Group();
    canopy.position.set(
      Math.cos(seed * 1.4) * 0.12 * scale,
      2.35 * scale,
      Math.sin(seed) * 0.06 * scale
    );
    tree.add(canopy);

    // Forked secondary limbs
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + seed;
      const limbLen = (0.95 + (b % 2) * 0.35) * scale;
      const limbEnd = new THREE.Vector3(
        Math.cos(ang) * limbLen,
        (0.65 + (b % 2) * 0.35) * scale,
        Math.sin(ang) * limbLen
      );
      const limbCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.15 * scale, 0),
        limbEnd.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.18 * scale, 0)),
        limbEnd,
      ]);
      const limb = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(limbCurve, 6, 0.05 * scale, 6, false)),
        barkMat
      );
      canopy.add(limb);

      // Crossing organic leaf-cluster sprays anchored to each limb tip
      for (let lc = 0; lc < 3; lc++) {
        const card = new THREE.Mesh(crownCardGeo, leafMats[(b + lc + Math.floor(seed)) % leafMats.length]);
        card.scale.setScalar(scale * (0.85 + lc * 0.12));
        card.position.copy(limbEnd).add(
          new THREE.Vector3(
            ((lc - 1) * 0.25) * scale,
            (lc % 2) * 0.18 * scale,
            ((lc === 1 ? 0.2 : -0.15)) * scale
          )
        );
        card.rotation.set((lc - 1) * 0.22, ang + lc * 1.05, (lc - 1) * 0.14);
        canopy.add(card);
      }
    }

    // Lush crown cap sprays
    for (let top = 0; top < 4; top++) {
      const card = new THREE.Mesh(crownCardGeo, leafMats[(top + Math.floor(seed * 3)) % leafMats.length]);
      card.scale.setScalar(scale * 1.05);
      card.position.set(
        Math.cos(top * 1.57) * 0.32 * scale,
        (0.95 + (top % 2) * 0.22) * scale,
        Math.sin(top * 1.57) * 0.32 * scale
      );
      card.rotation.set(0.18, top * 0.8 + seed, 0);
      canopy.add(card);
    }

    group.add(tree);
    swayNodes.push({ obj: canopy, baseRotZ: 0, phase: seed * 1.3, amp: 0.028 });
  };

  // Foreground + midground + distant natural grove clearly framed by bay window
  buildTree(-1.85, -0.45, -6.2, 1.05, 0.7);
  buildTree(2.85, -0.45, -5.8, 1.12, 1.9);
  buildTree(0.25, -0.35, -10.8, 1.38, 3.1);
  buildTree(-4.6, -0.3, -9.5, 1.25, 4.2);
  buildTree(4.9, -0.25, -10.2, 1.3, 5.1);
  buildTree(1.75, -0.2, -14.8, 1.48, 2.4);

  // Garden shrubs framing lower view outside the balcony
  const shrubGeo = trackGeo(new THREE.PlaneGeometry(0.95, 0.72));
  [
    [-0.9, -0.05, -4.7],
    [0.15, -0.1, -5.1],
    [1.35, -0.08, -4.85],
    [2.1, -0.05, -5.3],
  ].forEach(([sx, sy, sz], idx) => {
    const shrub = new THREE.Group();
    shrub.position.set(sx, sy, sz);
    for (let c = 0; c < 3; c++) {
      const m = new THREE.Mesh(shrubGeo, leafMats[(idx + c) % leafMats.length]);
      m.rotation.y = (c / 3) * Math.PI + idx * 0.3;
      m.position.y = 0.3;
      shrub.add(m);
    }
    group.add(shrub);
    swayNodes.push({ obj: shrub, baseRotZ: 0, phase: idx * 1.1, amp: 0.025 });
  });

  // Soft 3D drifting sky clouds
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: "#FFF1DC",
      transparent: true,
      opacity: 0.55,
      fog: false,
    })
  );
  const cloudPuffGeo = trackGeo(new THREE.SphereGeometry(0.9, 10, 8));
  const clouds: Array<{ grp: THREE.Group; speed: number; baseY: number }> = [];
  [
    [-6, 6.2, -18, 1.5, 0.14],
    [2, 7.1, -21, 1.9, 0.1],
    [8.5, 5.8, -19, 1.35, 0.16],
    [-2.5, 8.2, -23, 2.2, 0.08],
  ].forEach(([cx, cy, cz, sc, sp]) => {
    const grp = new THREE.Group();
    grp.position.set(cx, cy, cz);
    for (let p = 0; p < 4; p++) {
      const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
      puff.position.set((p - 1.5) * 0.9 * sc, (p % 2) * 0.25 * sc, (p % 2) * 0.15);
      puff.scale.set(1.3 * sc, 0.45 * sc, 0.7 * sc);
      grp.add(puff);
    }
    group.add(grp);
    clouds.push({ grp, speed: sp, baseY: cy });
  });

  // Tiny gliding distant birds across the sky
  const birdMat = trackMat(
    new THREE.MeshBasicMaterial({ color: "#2D2A32", side: THREE.DoubleSide, fog: false })
  );
  const wingGeo = trackGeo(new THREE.PlaneGeometry(0.18, 0.05));
  const birds: Array<{
    grp: THREE.Group;
    left: THREE.Mesh;
    right: THREE.Mesh;
    speed: number;
    phase: number;
    baseY: number;
    baseZ: number;
  }> = [];
  for (let i = 0; i < 4; i++) {
    const grp = new THREE.Group();
    const left = new THREE.Mesh(wingGeo, birdMat);
    left.position.x = -0.08;
    const right = new THREE.Mesh(wingGeo, birdMat);
    right.position.x = 0.08;
    grp.add(left, right);
    const baseY = 3.2 + i * 0.55;
    const baseZ = -13.5 - i * 1.4;
    grp.position.set(-8 + i * 4.5, baseY, baseZ);
    group.add(grp);
    birds.push({ grp, left, right, speed: 0.42 + i * 0.09, phase: i * 1.7, baseY, baseZ });
  }

  // Outdoor sunlight drifting pollen / floating leaves
  const pollenCount = 36;
  const pollenPos = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    pollenPos[i * 3] = -1.8 + Math.random() * 5.2;
    pollenPos[i * 3 + 1] = 0.6 + Math.random() * 2.8;
    pollenPos[i * 3 + 2] = -7.5 + Math.random() * 4.2;
  }
  const pollenGeo = trackGeo(new THREE.BufferGeometry());
  pollenGeo.setAttribute("position", new THREE.BufferAttribute(pollenPos, 3));
  const pollenMat = trackMat(
    new THREE.PointsMaterial({
      color: "#FFF4C2",
      size: 0.055,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  group.add(pollen);

  const setMode = (mode: LightingMode) => {
    skyMat.map = skyTextures[mode];
    skyMat.needsUpdate = true;

    if (mode === "golden") {
      cloudMat.color.set("#FFE8CC");
      cloudMat.opacity = 0.58;
      terrainMat.color.set("#D8C6A2");
      pollenMat.color.set("#FFF0B8");
      pollenMat.opacity = 0.55;
      birdMat.color.set("#36282E");
      leafMats.forEach((m) => m.color.set("#E2D3B0"));
    } else if (mode === "day") {
      cloudMat.color.set("#FFFFFF");
      cloudMat.opacity = 0.72;
      terrainMat.color.set("#FFFFFF");
      pollenMat.color.set("#FFFFFF");
      pollenMat.opacity = 0.35;
      birdMat.color.set("#2E3B4E");
      leafMats.forEach((m) => m.color.set("#FFFFFF"));
    } else {
      cloudMat.color.set("#3B4E6B");
      cloudMat.opacity = 0.25;
      terrainMat.color.set("#3B4854");
      pollenMat.color.set("#A8DADC");
      pollenMat.opacity = 0.2;
      birdMat.color.set("#0E1726");
      leafMats.forEach((m) => m.color.set("#4F6575"));
    }
  };
  setMode(initialMode);

  const update = (elapsed: number, breezeStrength: number) => {
    // Sway trees, shrubs, and window flower box gently in the wind
    for (let i = 0; i < swayNodes.length; i++) {
      const n = swayNodes[i];
      n.obj.rotation.z =
        n.baseRotZ + Math.sin(elapsed * (1.1 + breezeStrength * 0.45) + n.phase) * n.amp * breezeStrength;
    }

    // Drift 3D clouds smoothly across the sky
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.grp.position.x += c.speed * 0.008;
      if (c.grp.position.x > 16) c.grp.position.x = -16;
      c.grp.position.y = c.baseY + Math.sin(elapsed * 0.2 + i) * 0.08;
    }

    // Glide distant birds with natural wing-flap
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      b.grp.position.x += b.speed * 0.015;
      if (b.grp.position.x > 10.5) b.grp.position.x = -10.5;
      b.grp.position.y = b.baseY + Math.sin(elapsed * 1.4 + b.phase) * 0.14;
      const flap = Math.sin(elapsed * 6.5 + b.phase) * 0.45;
      b.left.rotation.z = flap;
      b.right.rotation.z = -flap;
    }

    // Drift outdoor golden pollen gently past the window
    const pAttr = pollenGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pollenCount; i++) {
      let px = pAttr.getX(i) + 0.004 * breezeStrength;
      let py = pAttr.getY(i) + Math.sin(elapsed * 0.8 + i) * 0.0012;
      if (px > 3.6) px = -1.8;
      if (py > 3.6) py = 0.6;
      if (py < 0.5) py = 3.2;
      pAttr.setX(i, px);
      pAttr.setY(i, py);
    }
    pAttr.needsUpdate = true;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { group, update, setMode, dispose };
}
