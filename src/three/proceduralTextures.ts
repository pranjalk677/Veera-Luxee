import * as THREE from "three";

export interface ProceduralMaterialSet {
  marbleMap: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  shadowDiscMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

export function createArchitecturalTextures(
  maxAnisotropy: number
): ProceduralMaterialSet {
  // 1. Dark Veined Obsidian Marble (Color + Bump)
  const [marbleCanvas, mCtx] = createCanvas(512);
  mCtx.fillStyle = "#161619";
  mCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    mCtx.strokeStyle =
      i % 4 === 0
        ? "rgba(201, 164, 108, 0.28)"
        : "rgba(232, 226, 216, 0.16)";
    mCtx.lineWidth = i % 3 === 0 ? 1.8 : 0.9;
    mCtx.beginPath();
    let x = (i * 53) % 512;
    let y = 0;
    mCtx.moveTo(x, y);
    while (y < 512) {
      y += 28;
      x += Math.sin(y * 0.025 + i) * 26 + ((i % 2 === 0 ? 1 : -1) * 7);
      mCtx.lineTo(x, y);
    }
    mCtx.stroke();
  }
  const marbleMap = new THREE.CanvasTexture(marbleCanvas);
  marbleMap.colorSpace = THREE.SRGBColorSpace;
  marbleMap.wrapS = marbleMap.wrapT = THREE.RepeatWrapping;
  marbleMap.anisotropy = maxAnisotropy;

  const [marbleBumpCanvas, mbCtx] = createCanvas(512);
  mbCtx.fillStyle = "#888888";
  mbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    mbCtx.strokeStyle = "rgba(180,180,180,0.45)";
    mbCtx.lineWidth = 1.4;
    mbCtx.beginPath();
    let x = (i * 53) % 512;
    let y = 0;
    mbCtx.moveTo(x, y);
    while (y < 512) {
      y += 28;
      x += Math.sin(y * 0.025 + i) * 26;
      mbCtx.lineTo(x, y);
    }
    mbCtx.stroke();
  }
  const marbleBump = new THREE.CanvasTexture(marbleBumpCanvas);
  marbleBump.wrapS = marbleBump.wrapT = THREE.RepeatWrapping;
  marbleBump.anisotropy = maxAnisotropy;

  // 2. Vertical Smoked Walnut Woodgrain
  const [woodCanvas, wCtx] = createCanvas(512);
  wCtx.fillStyle = "#483224";
  wCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 4) {
    const shade = 52 + Math.floor(Math.sin(x * 0.12) * 14 + ((x * 17) % 11));
    wCtx.fillStyle = `rgb(${shade + 16}, ${shade - 4}, ${shade - 18})`;
    wCtx.fillRect(x, 0, 3, 512);
  }
  for (let k = 0; k < 40; k++) {
    wCtx.strokeStyle = "rgba(24, 15, 10, 0.25)";
    wCtx.lineWidth = 1.5;
    wCtx.beginPath();
    const baseX = (k * 37) % 512;
    wCtx.moveTo(baseX, 0);
    wCtx.bezierCurveTo(baseX + 8, 170, baseX - 8, 340, baseX + 2, 512);
    wCtx.stroke();
  }
  const woodMap = new THREE.CanvasTexture(woodCanvas);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.anisotropy = maxAnisotropy;

  const [woodBumpCanvas, wbCtx] = createCanvas(512);
  wbCtx.fillStyle = "#808080";
  wbCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 6) {
    wbCtx.fillStyle = x % 12 === 0 ? "#9c9c9c" : "#666666";
    wbCtx.fillRect(x, 0, 3, 512);
  }
  const woodBump = new THREE.CanvasTexture(woodBumpCanvas);
  woodBump.wrapS = woodBump.wrapT = THREE.RepeatWrapping;
  woodBump.anisotropy = maxAnisotropy;

  // 3. Vein-Cut Roman Travertine
  const [travCanvas, tCtx] = createCanvas(512);
  tCtx.fillStyle = "#DFD6C7";
  tCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 6) {
    const delta = Math.sin(y * 0.08) * 10;
    tCtx.fillStyle =
      y % 18 === 0
        ? `rgba(182, 168, 149, 0.35)`
        : `rgba(245, 240, 232, ${0.15 + Math.abs(delta) * 0.01})`;
    tCtx.fillRect(0, y, 512, 3);
  }
  const travertineMap = new THREE.CanvasTexture(travCanvas);
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.anisotropy = maxAnisotropy;

  // 4. Boucle / Woven Textile Micro-Bump
  const [fabCanvas, fCtx] = createCanvas(256);
  fCtx.fillStyle = "#808080";
  fCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const v = 112 + ((x * 7 + y * 13) % 40);
      fCtx.fillStyle = `rgb(${v},${v},${v})`;
      fCtx.fillRect(x, y, 3, 3);
    }
  }
  const fabricBump = new THREE.CanvasTexture(fabCanvas);
  fabricBump.wrapS = fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(6, 6);
  fabricBump.anisotropy = maxAnisotropy;

  // 5. Soft Radial Contact Shadow Disc
  const [shadCanvas, sCtx] = createCanvas(256);
  const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, "rgba(0,0,0,0.85)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.35)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const shadowDiscMap = new THREE.CanvasTexture(shadCanvas);

  return {
    marbleMap,
    marbleBump,
    woodMap,
    woodBump,
    travertineMap,
    fabricBump,
    shadowDiscMap,
    dispose: () => {
      marbleMap.dispose();
      marbleBump.dispose();
      woodMap.dispose();
      woodBump.dispose();
      travertineMap.dispose();
      fabricBump.dispose();
      shadowDiscMap.dispose();
    },
  };
}
