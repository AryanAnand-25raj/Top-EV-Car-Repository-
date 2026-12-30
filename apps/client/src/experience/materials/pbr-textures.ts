import * as THREE from 'three';

export interface PbrTextureSet {
  carbonMap: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  brakeDiscMap: THREE.CanvasTexture;
}

let cachedSet: PbrTextureSet | null = null;

function createOffscreenCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function makeFallbackTexture(hex: string): THREE.CanvasTexture {
  const data = new Uint8Array([24, 28, 36, 255]);
  const tex = new THREE.DataTexture(data, 1, 1) as unknown as THREE.CanvasTexture;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  void hex;
  return tex;
}

function finalizeRepeat(tex: THREE.CanvasTexture, rx: number, ry: number, srgb: boolean): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Synthesizes cached procedural PBR maps (carbon fiber weave, puddle-varied wet
 * asphalt roughness, ribbed architectural concrete, and cross-drilled brake discs)
 * using offscreen 2D canvases — zero external network image dependencies.
 */
export function getProceduralPbrTextures(): PbrTextureSet {
  if (cachedSet) return cachedSet;

  const carbonCanvas = createOffscreenCanvas(128);
  const carbonBumpCanvas = createOffscreenCanvas(128);
  const asphaltCanvas = createOffscreenCanvas(256);
  const asphaltRoughCanvas = createOffscreenCanvas(256);
  const concreteCanvas = createOffscreenCanvas(256);
  const concreteBumpCanvas = createOffscreenCanvas(256);
  const rotorCanvas = createOffscreenCanvas(128);

  if (
    !carbonCanvas ||
    !carbonBumpCanvas ||
    !asphaltCanvas ||
    !asphaltRoughCanvas ||
    !concreteCanvas ||
    !concreteBumpCanvas ||
    !rotorCanvas
  ) {
    const fb = makeFallbackTexture('#141821');
    cachedSet = {
      carbonMap: fb,
      carbonBump: fb,
      asphaltMap: fb,
      asphaltRoughness: fb,
      concreteMap: fb,
      concreteBump: fb,
      brakeDiscMap: fb,
    };
    return cachedSet;
  }

  // 1. Twill Carbon Fiber Weave
  const cCtx = carbonCanvas.getContext('2d');
  const cbCtx = carbonBumpCanvas.getContext('2d');
  if (cCtx && cbCtx) {
    cCtx.fillStyle = '#0d1016';
    cCtx.fillRect(0, 0, 128, 128);
    cbCtx.fillStyle = '#555555';
    cbCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        const diag = ((x + y) / 8) % 2 === 0;
        cCtx.fillStyle = diag ? '#1c222e' : '#10141d';
        cCtx.fillRect(x, y, 7, 4);
        cCtx.fillStyle = diag ? '#111620' : '#222a38';
        cCtx.fillRect(x, y + 4, 7, 4);

        cbCtx.fillStyle = diag ? '#c8c8c8' : '#707070';
        cbCtx.fillRect(x, y, 7, 4);
        cbCtx.fillStyle = diag ? '#606060' : '#dadada';
        cbCtx.fillRect(x, y + 4, 7, 4);
      }
    }
  }

  // 2. Wet Asphalt & Puddle Roughness Map (dark spots = glassy mirror puddles!)
  const aCtx = asphaltCanvas.getContext('2d');
  const arCtx = asphaltRoughCanvas.getContext('2d');
  if (aCtx && arCtx) {
    aCtx.fillStyle = '#0a0f19';
    aCtx.fillRect(0, 0, 256, 256);
    arCtx.fillStyle = '#6e6e6e';
    arCtx.fillRect(0, 0, 256, 256);

    // Subtle aggregate grain
    let seed = 4217;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4500; i++) {
      const x = Math.floor(rand() * 256);
      const y = Math.floor(rand() * 256);
      const shade = 12 + Math.floor(rand() * 18);
      aCtx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      aCtx.fillRect(x, y, 2, 2);

      const rough = 75 + Math.floor(rand() * 65);
      arCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`;
      arCtx.fillRect(x, y, 2, 2);
    }

    // Smooth glossy puddle patches (low roughness = near black)
    for (let p = 0; p < 14; p++) {
      const px = rand() * 256;
      const py = rand() * 256;
      const r = 18 + rand() * 44;
      const grad = arCtx.createRadialGradient(px, py, 2, px, py, r);
      grad.addColorStop(0, 'rgba(18, 18, 18, 0.92)');
      grad.addColorStop(0.6, 'rgba(34, 34, 34, 0.55)');
      grad.addColorStop(1, 'rgba(110, 110, 110, 0)');
      arCtx.fillStyle = grad;
      arCtx.beginPath();
      arCtx.arc(px, py, r, 0, Math.PI * 2);
      arCtx.fill();
    }
  }

  // 3. Architectural Ribbed Concrete Tunnel Lining
  const cnCtx = concreteCanvas.getContext('2d');
  const cnbCtx = concreteBumpCanvas.getContext('2d');
  if (cnCtx && cnbCtx) {
    cnCtx.fillStyle = '#0e1420';
    cnCtx.fillRect(0, 0, 256, 256);
    cnbCtx.fillStyle = '#808080';
    cnbCtx.fillRect(0, 0, 256, 256);

    // Formwork panel seams
    for (let y = 0; y < 256; y += 64) {
      cnCtx.fillStyle = '#070b12';
      cnCtx.fillRect(0, y, 256, 3);
      cnbCtx.fillStyle = '#252525';
      cnbCtx.fillRect(0, y, 256, 3);
    }
    for (let x = 0; x < 256; x += 64) {
      cnCtx.fillStyle = '#080d16';
      cnCtx.fillRect(x, 0, 2, 256);
      cnbCtx.fillStyle = '#323232';
      cnbCtx.fillRect(x, 0, 2, 256);
    }
    let cSeed = 8821;
    const cRand = () => {
      cSeed = (cSeed * 16807) % 2147483647;
      return (cSeed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i++) {
      const x = Math.floor(cRand() * 256);
      const y = Math.floor(cRand() * 256);
      const v = 14 + Math.floor(cRand() * 20);
      cnCtx.fillStyle = `rgba(${v}, ${v + 5}, ${v + 12}, 0.55)`;
      cnCtx.fillRect(x, y, 3, 2);
      const b = 100 + Math.floor(cRand() * 55);
      cnbCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
      cnbCtx.fillRect(x, y, 3, 2);
    }
  }

  // 4. Cross-Drilled Carbon-Ceramic Brake Rotor
  const rCtx = rotorCanvas.getContext('2d');
  if (rCtx) {
    rCtx.fillStyle = '#737d8c';
    rCtx.fillRect(0, 0, 128, 128);
    rCtx.strokeStyle = '#9aa6b8';
    for (let r = 20; r < 60; r += 4) {
      rCtx.beginPath();
      rCtx.arc(64, 64, r, 0, Math.PI * 2);
      rCtx.stroke();
    }
    rCtx.fillStyle = '#181e28';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      for (const rad of [34, 44, 53]) {
        rCtx.beginPath();
        rCtx.arc(64 + Math.cos(a + rad * 0.015) * rad, 64 + Math.sin(a + rad * 0.015) * rad, 2, 0, Math.PI * 2);
        rCtx.fill();
      }
    }
  }

  cachedSet = {
    carbonMap: finalizeRepeat(new THREE.CanvasTexture(carbonCanvas), 6, 6, true),
    carbonBump: finalizeRepeat(new THREE.CanvasTexture(carbonBumpCanvas), 6, 6, false),
    asphaltMap: finalizeRepeat(new THREE.CanvasTexture(asphaltCanvas), 8, 28, true),
    asphaltRoughness: finalizeRepeat(new THREE.CanvasTexture(asphaltRoughCanvas), 8, 28, false),
    concreteMap: finalizeRepeat(new THREE.CanvasTexture(concreteCanvas), 6, 18, true),
    concreteBump: finalizeRepeat(new THREE.CanvasTexture(concreteBumpCanvas), 6, 18, false),
    brakeDiscMap: finalizeRepeat(new THREE.CanvasTexture(rotorCanvas), 1, 1, true),
  };

  return cachedSet;
}
