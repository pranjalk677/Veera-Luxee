import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { createArchitecturalTextures } from "../three/proceduralTextures";

export type AtelierFinish = "obsidian" | "travertine" | "slate";
export type AtelierLighting = "evening" | "golden" | "daylight";
export type AtelierCameraPreset = "lounge" | "hearth" | "plan";

interface SpatialAtelier3DProps {
  finish: AtelierFinish;
  onChangeFinish: (finish: AtelierFinish) => void;
}

const CAMERA_PRESETS: Record<
  AtelierCameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  lounge: {
    pos: [5.4, 2.35, 6.2],
    target: [-0.2, 1.05, -0.8],
    label: "Lounge",
  },
  hearth: {
    pos: [1.6, 1.9, 4.4],
    target: [0, 1.55, -3.1],
    label: "Hearth",
  },
  plan: {
    pos: [0.2, 7.6, 5.8],
    target: [0, 0.4, -0.4],
    label: "Overview",
  },
};

const FINISH_LABELS: Record<AtelierFinish, string> = {
  obsidian: "Obsidian",
  travertine: "Travertine",
  slate: "Slate",
};

const LIGHTING_LABELS: Record<AtelierLighting, string> = {
  evening: "Evening",
  golden: "Golden Hour",
  daylight: "Daylight",
};

// Pre-allocated scratch helpers outside render loop (zero GC)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

export function SpatialAtelier3D({
  finish,
  onChangeFinish,
}: SpatialAtelier3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [lighting, setLighting] = useState<AtelierLighting>("evening");
  const [cameraPreset, setCameraPreset] = useState<AtelierCameraPreset>("lounge");
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const finishRef = useRef<AtelierFinish>(finish);
  const lightingRef = useRef<AtelierLighting>(lighting);
  const presetTriggerRef = useRef<{
    active: boolean;
    preset: AtelierCameraPreset;
  }>({ active: false, preset: "lounge" });
  const applySceneStateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    finishRef.current = finish;
    applySceneStateRef.current?.();
  }, [finish]);

  useEffect(() => {
    lightingRef.current = lighting;
    applySceneStateRef.current?.();
  }, [lighting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "h" || e.key === "H") {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Probe software WebGL (SwiftShader / llvmpipe / WARP)
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement("canvas");
      const gl = probeCanvas.getContext("webgl2");
      if (!gl) {
        setWebglUnsupported(true);
        return;
      }
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        gpu
      );
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 560;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0e);
    scene.fog = new THREE.FogExp2(0x0b0b0e, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.lounge.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.lounge.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.8;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.25;
    controls.update();

    const textures = createArchitecturalTextures(
      renderer.capabilities.getMaxAnisotropy()
    );

    // 2. Materials (mutated cleanly on finish changes)
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.marbleMap,
      bumpMap: textures.marbleBump,
      bumpScale: 0.012,
      roughness: 0.26,
      metalness: 0.08,
    });

    const wallStoneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.marbleMap,
      bumpMap: textures.marbleBump,
      bumpScale: 0.018,
      roughness: 0.34,
      metalness: 0.05,
    });

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodMap,
      bumpMap: textures.woodBump,
      bumpScale: 0.02,
      roughness: 0.62,
      metalness: 0.04,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a46c,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.7,
    });

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b1e,
      metalness: 0.8,
      roughness: 0.35,
    });

    const sofaMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd3,
      bumpMap: textures.fabricBump,
      bumpScale: 0.015,
      roughness: 0.88,
      metalness: 0.0,
    });

    const pillowMat = new THREE.MeshStandardMaterial({
      color: 0x5c4636,
      bumpMap: textures.fabricBump,
      bumpScale: 0.012,
      roughness: 0.82,
      metalness: 0.0,
    });

    const tableStoneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.travertineMap,
      roughness: 0.42,
      metalness: 0.04,
    });

    const rugMat = new THREE.MeshStandardMaterial({
      color: 0x262422,
      bumpMap: textures.fabricBump,
      bumpScale: 0.02,
      roughness: 0.94,
      metalness: 0.0,
    });

    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xffa24c,
      emissive: 0xff6b1a,
      emissiveIntensity: 2.2,
      roughness: 0.4,
    });

    const alabasterMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7efe0,
      emissive: 0xffd7a1,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.05,
      clearcoat: 0.6,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe6ef,
      metalness: 0.0,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 1.0,
      depthWrite: false,
      ior: 1.5,
    });

    const shadowDiscMat = new THREE.MeshBasicMaterial({
      map: textures.shadowDiscMap,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const disposables: Array<{ dispose: () => void }> = [
      floorMat,
      wallStoneMat,
      woodMat,
      brassMat,
      steelMat,
      sofaMat,
      pillowMat,
      tableStoneMat,
      rugMat,
      emberMat,
      alabasterMat,
      glassMat,
      shadowDiscMat,
    ];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };

    // 3. Architectural Pavilion Shell (Floor, Rug, Back & Left Walls, Mullion Windows, Cove Soffit)
    const floorGeo = trackGeo(new THREE.PlaneGeometry(18, 16));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rugGeo = trackGeo(new THREE.BoxGeometry(6.8, 0.03, 4.6));
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rug.position.set(0, 0.025, 0.25); // offset >= 0.02 above floor
    rug.receiveShadow = true;
    scene.add(rug);

    const backWallGeo = trackGeo(new THREE.BoxGeometry(16, 4.8, 0.3));
    const backWall = new THREE.Mesh(backWallGeo, steelMat);
    backWall.position.set(0, 2.4, -3.9);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWallGeo = trackGeo(new THREE.BoxGeometry(0.3, 4.8, 13));
    const leftWall = new THREE.Mesh(leftWallGeo, steelMat);
    leftWall.position.set(-5.6, 2.4, 1.6);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Ceiling cove soffit
    const ceilingGeo = trackGeo(new THREE.BoxGeometry(16, 0.18, 13));
    const ceiling = new THREE.Mesh(ceilingGeo, steelMat);
    ceiling.position.set(0, 4.7, 1.2);
    scene.add(ceiling);

    const coveStripGeo = trackGeo(new THREE.BoxGeometry(8.8, 0.03, 0.08));
    const coveStrip = new THREE.Mesh(coveStripGeo, alabasterMat);
    coveStrip.position.set(0, 4.58, -3.45);
    scene.add(coveStrip);

    // Floor-to-ceiling steel-mullion glazing along right flank (x = 5.4)
    const windowGroup = new THREE.Group();
    const mullionGeo = trackGeo(new THREE.BoxGeometry(0.08, 4.6, 0.1));
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(mullionGeo, steelMat);
      m.position.set(5.4, 2.3, -3.4 + i * 1.45);
      m.castShadow = true;
      windowGroup.add(m);
    }
    const windowPaneGeo = trackGeo(new THREE.PlaneGeometry(7.6, 4.5));
    const windowPane = new THREE.Mesh(windowPaneGeo, glassMat);
    windowPane.rotation.y = -Math.PI / 2;
    windowPane.position.set(5.4, 2.3, 0.2);
    windowPane.renderOrder = 3;
    windowGroup.add(windowPane);
    scene.add(windowGroup);

    // 4. Composite Model A: Obsidian Stone Fireplace Monolith & Fluted Walnut Wings (8 parts)
    const hearthGroup = new THREE.Group();
    hearthGroup.position.set(0, 0, -3.45);

    const slabShape = new THREE.Shape();
    slabShape.moveTo(-1.85, 0);
    slabShape.lineTo(1.85, 0);
    slabShape.lineTo(1.85, 4.45);
    slabShape.lineTo(-1.85, 4.45);
    slabShape.closePath();

    const slabGeo = trackGeo(
      new THREE.ExtrudeGeometry(slabShape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.025,
      })
    );
    const marbleChimney = new THREE.Mesh(slabGeo, wallStoneMat);
    marbleChimney.position.set(0, 0, -0.2);
    marbleChimney.castShadow = true;
    marbleChimney.receiveShadow = true;
    hearthGroup.add(marbleChimney);

    const hearthPlinthGeo = trackGeo(new THREE.BoxGeometry(4.5, 0.28, 0.95));
    const hearthPlinth = new THREE.Mesh(hearthPlinthGeo, tableStoneMat);
    hearthPlinth.position.set(0, 0.14, 0.28);
    hearthPlinth.castShadow = true;
    hearthPlinth.receiveShadow = true;
    hearthGroup.add(hearthPlinth);

    const fireboxGeo = trackGeo(new THREE.BoxGeometry(2.35, 0.56, 0.22));
    const firebox = new THREE.Mesh(fireboxGeo, steelMat);
    firebox.position.set(0, 0.66, 0.2);
    hearthGroup.add(firebox);

    const brassTrimGeo = trackGeo(new THREE.BoxGeometry(2.44, 0.64, 0.04));
    const brassTrim = new THREE.Mesh(brassTrimGeo, brassMat);
    brassTrim.position.set(0, 0.66, 0.26);
    hearthGroup.add(brassTrim);

    const emberGeo = trackGeo(new THREE.BoxGeometry(1.95, 0.08, 0.08));
    const emberLine = new THREE.Mesh(emberGeo, emberMat);
    emberLine.position.set(0, 0.5, 0.25);
    hearthGroup.add(emberLine);

    const woodWingGeo = trackGeo(new THREE.BoxGeometry(1.9, 4.4, 0.18));
    const leftWing = new THREE.Mesh(woodWingGeo, woodMat);
    leftWing.position.set(-2.95, 2.2, -0.15);
    leftWing.receiveShadow = true;
    hearthGroup.add(leftWing);

    const rightWing = new THREE.Mesh(woodWingGeo, woodMat);
    rightWing.position.set(2.95, 2.2, -0.15);
    rightWing.receiveShadow = true;
    hearthGroup.add(rightWing);

    // Fluted timber slats via InstancedMesh (>20 repeated elements)
    const slatGeo = trackGeo(new THREE.BoxGeometry(0.05, 4.35, 0.05));
    const slatCount = 24;
    const slats = new THREE.InstancedMesh(slatGeo, woodMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      const side = i < 12 ? -1 : 1;
      const idx = i % 12;
      dummy.position.set(side * (2.15 + idx * 0.145), 2.2, -0.03);
      dummy.updateMatrix();
      slats.setMatrixAt(i, dummy.matrix);
    }
    slats.computeBoundingSphere();
    hearthGroup.add(slats);
    scene.add(hearthGroup);

    // 5. Composite Model B: Sculptural Modular Boucle Sectional (9 parts + contact shadow)
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-0.25, 0.04, 0.55);

    const plinthGeo = trackGeo(new THREE.BoxGeometry(4.1, 0.1, 1.35));
    const sofaPlinth = new THREE.Mesh(plinthGeo, brassMat);
    sofaPlinth.position.set(0, 0.05, 0);
    sofaPlinth.castShadow = true;
    sofaGroup.add(sofaPlinth);

    const chaisePlinthGeo = trackGeo(new THREE.BoxGeometry(1.45, 0.1, 1.45));
    const chaisePlinth = new THREE.Mesh(chaisePlinthGeo, brassMat);
    chaisePlinth.position.set(-1.32, 0.05, 1.25);
    chaisePlinth.castShadow = true;
    sofaGroup.add(chaisePlinth);

    const cushionGeo = trackGeo(new THREE.BoxGeometry(1.32, 0.34, 1.28));
    for (let i = -1; i <= 1; i++) {
      const seat = new THREE.Mesh(cushionGeo, sofaMat);
      seat.position.set(i * 1.34, 0.27, 0);
      seat.castShadow = true;
      seat.receiveShadow = true;
      sofaGroup.add(seat);
    }

    const chaiseSeatGeo = trackGeo(new THREE.BoxGeometry(1.38, 0.34, 1.4));
    const chaiseSeat = new THREE.Mesh(chaiseSeatGeo, sofaMat);
    chaiseSeat.position.set(-1.32, 0.27, 1.28);
    chaiseSeat.castShadow = true;
    chaiseSeat.receiveShadow = true;
    sofaGroup.add(chaiseSeat);

    const backGeo = trackGeo(new THREE.BoxGeometry(4.06, 0.52, 0.3));
    const sofaBack = new THREE.Mesh(backGeo, sofaMat);
    sofaBack.position.set(0, 0.54, 0.52);
    sofaBack.castShadow = true;
    sofaGroup.add(sofaBack);

    const bolsterGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.42, 0.18));
    for (let i = -1; i <= 1; i++) {
      const pillow = new THREE.Mesh(bolsterGeo, pillowMat);
      pillow.position.set(i * 1.15, 0.58, 0.3);
      pillow.rotation.x = -0.18;
      pillow.castShadow = true;
      sofaGroup.add(pillow);
    }

    const sofaShadowGeo = trackGeo(new THREE.CircleGeometry(2.6, 32));
    const sofaShadow = new THREE.Mesh(sofaShadowGeo, shadowDiscMat);
    sofaShadow.rotation.x = -Math.PI / 2;
    sofaShadow.position.set(0, -0.005, 0.35);
    sofaGroup.add(sofaShadow);
    scene.add(sofaGroup);

    // 6. Composite Model C: Travertine & Bronze Fluted Center Table (5 parts)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0.45, 0.04, -1.05);

    const lathePoints = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.36, 0),
      new THREE.Vector2(0.32, 0.08),
      new THREE.Vector2(0.24, 0.26),
      new THREE.Vector2(0.34, 0.36),
      new THREE.Vector2(0.01, 0.36),
    ];
    const pedestalGeo = trackGeo(new THREE.LatheGeometry(lathePoints, 28));
    const pedestal = new THREE.Mesh(pedestalGeo, brassMat);
    pedestal.castShadow = true;
    tableGroup.add(pedestal);

    const tableTopGeo = trackGeo(new THREE.CylinderGeometry(0.82, 0.78, 0.07, 40));
    const tableTop = new THREE.Mesh(tableTopGeo, tableStoneMat);
    tableTop.position.set(0, 0.39, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    const vesselPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.17, 0.08),
      new THREE.Vector2(0.14, 0.18),
      new THREE.Vector2(0.09, 0.2),
    ];
    const vesselGeo = trackGeo(new THREE.LatheGeometry(vesselPts, 24));
    const vessel = new THREE.Mesh(vesselGeo, brassMat);
    vessel.position.set(0.18, 0.425, -0.08);
    vessel.castShadow = true;
    tableGroup.add(vessel);

    const bookGeo = trackGeo(new THREE.BoxGeometry(0.34, 0.045, 0.26));
    const book = new THREE.Mesh(bookGeo, steelMat);
    book.position.set(-0.22, 0.448, 0.14);
    book.rotation.y = 0.24;
    book.castShadow = true;
    tableGroup.add(book);

    const tableShadowGeo = trackGeo(new THREE.CircleGeometry(0.92, 32));
    const tableShadow = new THREE.Mesh(tableShadowGeo, shadowDiscMat);
    tableShadow.rotation.x = -Math.PI / 2;
    tableShadow.position.set(0, -0.004, 0);
    tableGroup.add(tableShadow);
    scene.add(tableGroup);

    // 7. Composite Model D: Suspended Alabaster & Brass Disc Chandelier (10 parts)
    const luminaireGroup = new THREE.Group();
    luminaireGroup.position.set(0.15, 4.6, -1.3);

    const canopyGeo = trackGeo(new THREE.BoxGeometry(2.2, 0.04, 0.5));
    const canopy = new THREE.Mesh(canopyGeo, brassMat);
    luminaireGroup.add(canopy);

    const discGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.045, 28));
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.055, 0.012, 12, 24));
    const discCoords: Array<[number, number, number, number]> = [
      [-0.78, -1.45, 0.1, 0.85],
      [-0.36, -1.78, -0.14, 1.05],
      [0.08, -1.55, 0.16, 0.95],
      [0.52, -1.86, -0.1, 1.1],
      [0.86, -1.42, 0.12, 0.8],
    ];
    for (const [dx, dy, dz, scale] of discCoords) {
      const rodHeight = Math.abs(dy);
      const rodGeo = trackGeo(
        new THREE.CylinderGeometry(0.008, 0.008, rodHeight, 8)
      );
      const rod = new THREE.Mesh(rodGeo, brassMat);
      rod.position.set(dx, dy / 2, dz);
      luminaireGroup.add(rod);

      const disc = new THREE.Mesh(discGeo, alabasterMat);
      disc.rotation.x = Math.PI / 2;
      disc.scale.setScalar(scale);
      disc.position.set(dx, dy, dz);
      luminaireGroup.add(disc);

      const ring = new THREE.Mesh(ringGeo, brassMat);
      ring.position.set(dx, dy + 0.14 * scale, dz + 0.03);
      luminaireGroup.add(ring);
    }
    scene.add(luminaireGroup);

    // 8. Studio & Architectural 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xc4d4ea, 0x2c241d, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe4c2, 1.85);
    keyLight.position.set(6.5, 5.2, 3.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hearthLight = new THREE.PointLight(0xff9b42, 2.8, 9.5, 1.6);
    hearthLight.position.set(0, 0.9, -2.85);
    scene.add(hearthLight);

    const luminaireLight = new THREE.PointLight(0xffe1b8, 2.6, 11, 1.4);
    luminaireLight.position.set(0.15, 2.9, -1.2);
    scene.add(luminaireLight);

    // Apply Finish & Lighting Presets dynamically without tearing down WebGL
    const applySceneState = () => {
      const f = finishRef.current;
      if (f === "obsidian") {
        floorMat.map = textures.marbleMap;
        floorMat.color.setHex(0xffffff);
        wallStoneMat.map = textures.marbleMap;
        wallStoneMat.color.setHex(0xffffff);
        woodMat.color.setHex(0xffffff);
        sofaMat.color.setHex(0xe5ddd0);
        pillowMat.color.setHex(0x634834);
        tableStoneMat.map = textures.travertineMap;
        tableStoneMat.color.setHex(0xffffff);
        brassMat.color.setHex(0xc9a46c);
        rugMat.color.setHex(0x232120);
      } else if (f === "travertine") {
        floorMat.map = textures.travertineMap;
        floorMat.color.setHex(0xf3ece2);
        wallStoneMat.map = textures.travertineMap;
        wallStoneMat.color.setHex(0xebe2d5);
        woodMat.color.setHex(0xdcc3a6);
        sofaMat.color.setHex(0xf4efe8);
        pillowMat.color.setHex(0x8e6b46);
        tableStoneMat.map = textures.marbleMap;
        tableStoneMat.color.setHex(0xffffff);
        brassMat.color.setHex(0xd4b27c);
        rugMat.color.setHex(0x9a8f82);
      } else {
        floorMat.map = textures.marbleMap;
        floorMat.color.setHex(0xb8bcc4);
        wallStoneMat.map = textures.marbleMap;
        wallStoneMat.color.setHex(0xc7cbd1);
        woodMat.color.setHex(0x878b94);
        sofaMat.color.setHex(0x4b4e54);
        pillowMat.color.setHex(0x1f2124);
        tableStoneMat.map = textures.travertineMap;
        tableStoneMat.color.setHex(0xc8c7c4);
        brassMat.color.setHex(0xbabec4);
        rugMat.color.setHex(0x2c2f36);
      }

      const l = lightingRef.current;
      if (l === "evening") {
        scene.background = new THREE.Color(0x0b0b0e);
        (scene.fog as THREE.FogExp2).color.setHex(0x0b0b0e);
        hemiLight.intensity = 0.65;
        keyLight.color.setHex(0xffd7ad);
        keyLight.intensity = 1.45;
        hearthLight.intensity = 3.2;
        luminaireLight.intensity = 3.0;
        alabasterMat.emissiveIntensity = 0.85;
      } else if (l === "golden") {
        scene.background = new THREE.Color(0x18130f);
        (scene.fog as THREE.FogExp2).color.setHex(0x18130f);
        hemiLight.intensity = 0.82;
        keyLight.color.setHex(0xffc37b);
        keyLight.intensity = 2.65;
        hearthLight.intensity = 2.4;
        luminaireLight.intensity = 2.1;
        alabasterMat.emissiveIntensity = 0.55;
      } else {
        scene.background = new THREE.Color(0x1f242c);
        (scene.fog as THREE.FogExp2).color.setHex(0x1f242c);
        hemiLight.intensity = 1.2;
        keyLight.color.setHex(0xf8fbff);
        keyLight.intensity = 2.45;
        hearthLight.intensity = 1.4;
        luminaireLight.intensity = 1.1;
        alabasterMat.emissiveIntensity = 0.25;
      }

      requestRender();
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 9. On-demand coalesced rendering + software-WebGL afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderDirty = false;

        // Smooth camera preset damping
        if (presetTriggerRef.current.active) {
          const preset = CAMERA_PRESETS[presetTriggerRef.current.preset];
          _camGoalPos.set(...preset.pos);
          _camGoalTarget.set(...preset.target);

          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            presetTriggerRef.current.active = false;
          } else {
            const alpha = 1 - Math.exp(-7 * dt);
            camera.position.lerp(_camGoalPos, alpha);
            controls.target.lerp(_camGoalTarget, alpha);
            if (
              camera.position.distanceTo(_camGoalPos) < 0.02 &&
              controls.target.distanceTo(_camGoalTarget) < 0.02
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              presetTriggerRef.current.active = false;
            } else {
              renderDirty = true;
            }
          }
        }

        const stillMoving = controls.update();
        if (stillMoving && !isSoftwareGl) {
          renderDirty = true;
        }

        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    applySceneStateRef.current = () => {
      presetTriggerRef.current.active =
        presetTriggerRef.current.active || false;
      requestRender();
    };

    // Re-bind applySceneState so finish/lighting changes also update materials
    const fullApply = () => {
      applySceneState();
    };
    applySceneStateRef.current = fullApply;

    const handleControlsStart = () => {
      presetTriggerRef.current.active = false;
    };
    const handleControlsChange = () => {
      requestRender();
    };
    controls.addEventListener("start", handleControlsStart);
    controls.addEventListener("change", handleControlsChange);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener("resize", handleResize);

    // Expose preset jump via custom event on container
    const handlePresetEvent = (e: Event) => {
      const detail = (e as CustomEvent<AtelierCameraPreset>).detail;
      if (detail && CAMERA_PRESETS[detail]) {
        presetTriggerRef.current = { active: true, preset: detail };
        requestRender();
      }
    };
    container.addEventListener("atelier-preset", handlePresetEvent);

    // Initial render
    applySceneState();
    setWebglReady(true);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("atelier-preset", handlePresetEvent);
      controls.removeEventListener("start", handleControlsStart);
      controls.removeEventListener("change", handleControlsChange);
      controls.dispose();
      textures.dispose();
      envTarget.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const triggerCameraPreset = (preset: AtelierCameraPreset) => {
    setCameraPreset(preset);
    mountRef.current?.dispatchEvent(
      new CustomEvent("atelier-preset", { detail: preset })
    );
  };

  return (
    <div
      data-testid="spatial-atelier-3d"
      data-webgl-ready={webglReady ? "true" : "false"}
      data-finish={finish}
      data-lighting={lighting}
      data-camera={cameraPreset}
      className="relative h-[500px] w-full overflow-hidden border border-white/15 bg-[#0B0B0E] md:h-[560px]"
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        aria-label="Interactive 3D architectural interior pavilion viewport"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {webglUnsupported && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#121214] p-8 text-center">
          <p className="font-serif text-2xl text-[#F5F2EC]">
            3D Spatial Viewport Unavailable
          </p>
          <p className="mt-2 max-w-md text-sm text-[#B2ABA0]">
            WebGL rendering is disabled in this browser environment. You can
            still explore our portfolio gallery and AI Concept Studio tools.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Viewport Title */}
      <div className="pointer-events-none absolute left-5 top-5 z-10 border border-white/10 bg-[#0B0B0E]/85 px-4 py-2.5">
        <p className="text-[11px] font-medium tracking-[0.18em] text-[#C9A46C] uppercase">
          3D Spatial Material Study
        </p>
        <p className="mt-0.5 text-xs text-[#E4DED4]">
          {FINISH_LABELS[finish]} · {LIGHTING_LABELS[lighting]}
        </p>
      </div>

      {/* Collapsible Bottom Control Dock (solid/rgba surface — zero backdrop-filter over WebGL) */}
      <div
        style={{ maxWidth: "min(980px, 95%)" }}
        className={`absolute bottom-4 left-1/2 z-20 w-full -translate-x-1/2 transition-transform duration-200 ease-out ${
          dockCollapsed ? "translate-y-[calc(100%-28px)]" : "translate-y-0"
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 border border-b-0 border-white/15 bg-[#121215]/95 px-4 py-1 text-[11px] font-semibold tracking-wider text-[#DCD6CC] uppercase hover:text-[#C9A46C] focus-visible:outline-2 focus-visible:outline-[#C9A46C]"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                Show Controls (H)
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                Hide Controls (H)
              </>
            )}
          </button>
        </div>

        <div className="border border-white/15 bg-[#121215]/95 px-3.5 py-2.5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {/* Material Finishes */}
            <div className="flex items-center gap-1">
              <span className="mr-1 text-[10px] font-medium tracking-wider text-[#8E877D] uppercase">
                Finish
              </span>
              {(["obsidian", "travertine", "slate"] as AtelierFinish[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={finish === key}
                    onClick={() => onChangeFinish(key)}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      finish === key
                        ? "bg-[#C9A46C] text-[#0A0A0B]"
                        : "bg-[#1C1C20] text-[#D0C9BE] hover:text-[#F5F2EC]"
                    }`}
                  >
                    {FINISH_LABELS[key]}
                  </button>
                )
              )}
            </div>

            {/* Lighting Presets */}
            <div className="flex items-center gap-1">
              <span className="mr-1 text-[10px] font-medium tracking-wider text-[#8E877D] uppercase">
                Light
              </span>
              {(["evening", "golden", "daylight"] as AtelierLighting[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={lighting === key}
                    onClick={() => setLighting(key)}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      lighting === key
                        ? "bg-[#F5F2EC] text-[#0A0A0B]"
                        : "bg-[#1C1C20] text-[#D0C9BE] hover:text-[#F5F2EC]"
                    }`}
                  >
                    {LIGHTING_LABELS[key]}
                  </button>
                )
              )}
            </div>

            {/* Camera Views */}
            <div className="flex items-center gap-1">
              <span className="mr-1 text-[10px] font-medium tracking-wider text-[#8E877D] uppercase">
                View
              </span>
              {(["lounge", "hearth", "plan"] as AtelierCameraPreset[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={cameraPreset === key}
                    onClick={() => triggerCameraPreset(key)}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      cameraPreset === key
                        ? "border border-[#C9A46C] text-[#C9A46C]"
                        : "bg-[#1C1C20] text-[#D0C9BE] hover:text-[#F5F2EC]"
                    }`}
                  >
                    {CAMERA_PRESETS[key].label}
                  </button>
                )
              )}
              <button
                type="button"
                aria-label="Reset 3D camera angle"
                onClick={() => triggerCameraPreset("lounge")}
                className="inline-flex h-6 w-6 items-center justify-center bg-[#1C1C20] text-[#D0C9BE] hover:text-[#C9A46C]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
