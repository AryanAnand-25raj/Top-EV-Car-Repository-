import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Document, NodeIO } from '@gltf-transform/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'apps', 'client', 'public', 'models', 'raw');
const OUTPUT_GLB = path.join(RAW_DIR, 'ev-silhouette-sample.glb');

/**
 * Generates an indexed box primitive centered at (cx, cy, cz) with dimensions (sx, sy, sz).
 */
function createBoxGeometry(sx, sy, sz, cx, cy, cz) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const faces = [
    // +Z
    { n: [0, 0, 1], v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
    // -Z
    { n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    // +X
    { n: [1, 0, 0], v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
    // -X
    { n: [-1, 0, 0], v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
    // +Y
    { n: [0, 1, 0], v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
    // -Y
    { n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
  ];

  const positions = [];
  const normals = [];
  const indices = [];

  faces.forEach((face, fi) => {
    const base = fi * 4;
    for (const [x, y, z] of face.v) {
      positions.push(x + cx, y + cy, z + cz);
      normals.push(face.n[0], face.n[1], face.n[2]);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

async function main() {
  const doc = new Document();
  const buffer = doc.createBuffer('ev-buffer');
  const scene = doc.createScene('OriginalEVSample');

  const bodyMat = doc
    .createMaterial('BodyPaint')
    .setBaseColorFactor([0.11, 0.16, 0.26, 1])
    .setMetallicFactor(0.65)
    .setRoughnessFactor(0.22);

  const glassMat = doc
    .createMaterial('Glasshouse')
    .setBaseColorFactor([0.05, 0.08, 0.14, 1])
    .setMetallicFactor(0.2)
    .setRoughnessFactor(0.08);

  const wheelMat = doc
    .createMaterial('WheelTire')
    .setBaseColorFactor([0.08, 0.09, 0.12, 1])
    .setMetallicFactor(0.2)
    .setRoughnessFactor(0.82);

  const drlMat = doc
    .createMaterial('FrontDRL')
    .setBaseColorFactor([0.85, 0.96, 1.0, 1])
    .setEmissiveFactor([0.75, 0.92, 1.0]);

  const tailMat = doc
    .createMaterial('RearLightbar')
    .setBaseColorFactor([1.0, 0.15, 0.25, 1])
    .setEmissiveFactor([1.0, 0.12, 0.22]);

  const parts = [
    { name: 'LowerBody', size: [1.92, 0.62, 4.65], pos: [0, 0.53, 0], mat: bodyMat },
    { name: 'Cabin', size: [1.54, 0.52, 2.42], pos: [0, 1.08, -0.15], mat: glassMat },
    { name: 'FrontLightbar', size: [1.68, 0.06, 0.04], pos: [0, 0.64, 2.33], mat: drlMat },
    { name: 'RearLightbar', size: [1.72, 0.06, 0.04], pos: [0, 0.68, -2.33], mat: tailMat },
    { name: 'WheelFL', size: [0.28, 0.72, 0.72], pos: [-0.9, 0.36, 1.42], mat: wheelMat },
    { name: 'WheelFR', size: [0.28, 0.72, 0.72], pos: [0.9, 0.36, 1.42], mat: wheelMat },
    { name: 'WheelRL', size: [0.28, 0.72, 0.72], pos: [-0.9, 0.36, -1.42], mat: wheelMat },
    { name: 'WheelRR', size: [0.28, 0.72, 0.72], pos: [0.9, 0.36, -1.42], mat: wheelMat },
  ];

  const rootNode = doc.createNode('EVSilhouetteRoot');
  scene.addChild(rootNode);

  for (const part of parts) {
    const geom = createBoxGeometry(
      part.size[0],
      part.size[1],
      part.size[2],
      part.pos[0],
      part.pos[1],
      part.pos[2]
    );
    const posAccessor = doc.createAccessor(`${part.name}_POS`).setType('VEC3').setArray(geom.positions).setBuffer(buffer);
    const normAccessor = doc.createAccessor(`${part.name}_NORM`).setType('VEC3').setArray(geom.normals).setBuffer(buffer);
    const idxAccessor = doc.createAccessor(`${part.name}_IDX`).setType('SCALAR').setArray(geom.indices).setBuffer(buffer);

    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', posAccessor)
      .setAttribute('NORMAL', normAccessor)
      .setIndices(idxAccessor)
      .setMaterial(part.mat);

    const mesh = doc.createMesh(part.name).addPrimitive(prim);
    const node = doc.createNode(part.name).setMesh(mesh);
    rootNode.addChild(node);
  }

  fs.mkdirSync(RAW_DIR, { recursive: true });
  const io = new NodeIO();
  await io.write(OUTPUT_GLB, doc);
  const bytes = fs.statSync(OUTPUT_GLB).size;
  console.log(`[generate-sample-ev-glb] wrote ${path.relative(ROOT, OUTPUT_GLB)} (${bytes} bytes)`);
}

main().catch((err) => {
  console.error('[generate-sample-ev-glb] failed:', err);
  process.exit(1);
});
