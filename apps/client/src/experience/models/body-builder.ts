import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { vehicleShape } from './coachwork.js';

type Point = [number, number, number];
type Finish = 'paint' | 'chrome' | 'glass' | 'rubber' | 'carbon' | 'led' | 'red' | 'trim' | 'rotor';
const { lerp, smoothstep } = T.MathUtils;

// Batch by finish so slats, light clusters, panel lines and spokes don't
// each cost a draw call. All vertices are authored locally in car space.
function batch() {
  const parts = new Map<Finish, T.BufferGeometry[]>();
  function add(m: Finish, g: T.BufferGeometry) {
    if (!parts.has(m)) parts.set(m, []);
    parts.get(m)!.push(g.index ? g.toNonIndexed() : g);
  }
  function box(m: Finish, p: Point, size: Point, bevel = 0, rotation: Point = [0, 0, 0]) {
    const g = bevel ? new RoundedBoxGeometry(...size, 2, bevel) : new T.BoxGeometry(...size);
    add(
      m,
      g
        .rotateX(rotation[0])
        .rotateY(rotation[1])
        .rotateZ(rotation[2])
        .translate(...p)
    );
  }
  function line(m: Finish, r: number, ...points: Point[]) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      false,
      'catmullrom',
      0.18
    );
    add(m, new T.TubeGeometry(curve, Math.max(4, points.length * 2), r, 6));
  }
  function surface(m: Finish, uCount: number, vCount: number, at: (u: number, v: number) => Point) {
    const vertices: number[] = [],
      uv: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= uCount; i++)
      for (let j = 0; j <= vCount; j++) {
        const u = i / uCount,
          v = j / vCount;
        vertices.push(...at(u, v));
        uv.push(u, v);
        const a = i * (vCount + 1) + j,
          b = a + vCount + 1;
        if (i < uCount && j < vCount) indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(m, g);
  }
  function finish() {
    return [...parts].map(([material, list]) => ({ material, geometry: mergeGeometries(list) }));
  }
  return { add, box, line, surface, finish };
}

export function buildCoachwork(spec: ReturnType<typeof vehicleShape>) {
  const {
    length,
    width,
    height,
    base,
    radius: r,
    nose,
    belt,
    glass: [a, b, c, d],
    face,
    tail,
  } = spec;
  const { box, line, surface, finish } = batch();
  const w = width / 2,
    l = length / 2,
    axle = base / 2,
    sill = r * 0.47;
  const aero = nose < 0.84,
    open = face === 'roadster',
    luxury = face === 'pantheon' || face === 'kidney';
  const darkRoof = ['solar', 'halo', 'hammer', 'star', 'harrier', 'tri', 'hook', 'clean', 'bow'].includes(
    face
  );
  const samples = (n: number, fn: (t: number) => Point) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const arch = (z: number) => Math.max(0, 1 - Math.pow((Math.abs(z) - axle) / (r * 1.1), 2));
  const shoulder = (z: number) =>
    w * (0.985 + 0.016 * arch(z) - 0.103 * smoothstep(Math.abs(z), l - 0.44, l));
  const deck = (z: number) =>
    belt + (nose - belt) * smoothstep(z, a, l) + 0.03 * arch(z) - 0.035 * smoothstep(-z, -c, l);
  // Continuous shoulders, fender flares and cut-out arches, with a curved hood crown.
  for (const side of [-1, 1]) {
    const flank = (z: number, t: number): Point => {
      const opening = arch(z);
      const low = opening > 0 ? r + 1.1 * r * Math.sqrt(opening) : sill;
      return [
        side * (shoulder(z) - 0.048 * (1 - t) ** 3 + 0.022 * Math.sin(t * 3.14) + 0.015 * opening),
        lerp(low, Math.max(low + 0.02, deck(z) - 0.075), t),
        z,
      ];
    };
    surface('paint', 160, 10, (u, v) => flank(lerp(-l, l, u), v));
    surface('paint', 100, 14, (u, v) => {
      const z = lerp(-l, l, u),
        edge = flank(z, 1);
      return [edge[0] * v, lerp(deck(z) + 0.012, edge[1], v ** 6) + 0.018 * Math.sin(v * Math.PI) ** 2, z];
    });
    for (const end of [-1, 1]) {
      const z = end * l;
      surface('paint', 12, 12, (u, v) => {
        const edge = flank(z, v);
        return [
          edge[0] * u,
          edge[1] + 0.087 * (1 - u ** 6) * v,
          z + end * 0.043 * (1 - u ** 3) * Math.sin(v * Math.PI),
        ];
      });
      const archPts = samples(32, (t) => {
        const angle = t * Math.PI,
          z = end * axle + 1.1 * r * Math.cos(angle);
        return [side * (shoulder(z) - 0.016), r + 1.1 * r * Math.sin(angle), z];
      });
      line(aero || luxury ? 'paint' : 'trim', aero ? 0.014 : 0.031, ...archPts);
      surface('rubber', 32, 3, (u, v) => {
        const p = archPts[Math.round(u * 32)];
        return [p[0] - side * 0.3 * v, p[1] - 0.01, p[2]];
      });
      box('rubber', [side * (w - 0.24), r, end * axle], [0.12, r * 1.65, r * 2.1], 0.05);
    }
    line('chrome', 0.008, ...samples(40, (t) => flank(lerp(-l + 0.14, l - 0.14, t), 0.91)));
    line(
      'trim',
      0.008,
      ...samples(15, (t) => [
        side * w * (0.53 + 0.13 * t),
        deck(lerp(a, l - 0.04, t)) + 0.022,
        lerp(a, l - 0.04, t),
      ])
    );
    const doorSpan = axle - r * 1.1;
    box('carbon', [side * (w - 0.05), sill + 0.012, 0], [0.115, 0.093, doorSpan * 2], 0.03);
    box('chrome', [side * w, sill + 0.04, 0], [0.019, 0.014, doorSpan * 1.9]);
    const pillar = face === 'pantheon' ? -0.75 : -0.14;
    for (const z of [doorSpan - 0.05, pillar, -doorSpan + 0.05]) {
      if ((open || face === 'pantheon' || face === 'solar') && z < -0.8) continue;
      line('trim', 0.006, ...samples(10, (t) => flank(z + 0.045 * t, t)));
    }
    for (const z of [pillar + 0.18, -doorSpan + 0.25]) {
      if (z < -0.68 && (open || face === 'pantheon' || face === 'solar')) continue;
      const p = flank(z, 0.79);
      box('chrome', p, [0.03, 0.034, 0.17], 0.014);
    }
    // Window belt tapers inwards towards the roof. Keep pillars on the glass.
    const point = (t: number, u: number): Point => {
      const z = lerp(lerp(a, b, t), lerp(d, c, t), u);
      return [
        side * w * (0.913 - 0.155 * t + 0.022 * Math.sin(t * Math.PI)),
        lerp(deck(z) - 0.05, height - 0.046, t * (1.52 - 0.52 * t)) + 0.028 * Math.sin(u * Math.PI),
        z,
      ];
    };
    if (!open) {
      surface('glass', 14, 22, point);
      line('chrome', 0.014, ...samples(24, (u) => point(0, u)));
      line('paint', 0.028, ...samples(24, (u) => point(1, u)));
      const divider = (a - pillar) / (a - d);
      line('trim', 0.044, ...samples(8, (t) => point(t, divider)));
      if (!aero && face !== 'solar') line('trim', 0.028, ...samples(8, (t) => point(t, 0.8 - 0.055 * t)));
      line('paint', 0.066, ...samples(14, (t) => point(t, 1)));
    }
    line('paint', 0.032, ...samples(12, (t) => point(t, 0)));
    line('trim', 0.029, [side * w * 0.88, belt + 0.09, a - 0.18], [side * w * 1.055, belt + 0.13, a - 0.17]);
    box('paint', [side * w * 1.1, belt + 0.15, a - 0.17], [0.21, 0.106, 0.155], 0.049);
    box('glass', [side * w * 1.1, belt + 0.15, a - 0.243], [0.17, 0.082, 0.024], 0.01);
    box('led', [side * w * 1.1, belt + 0.15, a - 0.09], [0.14, 0.009, 0.01]);
    if (open) {
      box('trim', [side * 0.39, 0.98, -0.51], [0.41, 0.5, 0.19], 0.08, [0.18, 0, 0]);
      box('trim', [side * 0.39, 1.23, -0.55], [0.26, 0.17, 0.14], 0.06);
    }
  }
  for (const end of open ? [1] : [1, -1]) {
    surface('glass', 18, 24, (u, v) => {
      const x = v * 2 - 1,
        z = lerp(end === 1 ? a : d, end === 1 ? b : c, u);
      return [
        x * w * (0.913 - 0.155 * u + 0.022 * Math.sin(u * Math.PI)),
        lerp(deck(z) - 0.05, height - 0.046, u * (1.52 - 0.52 * u)) + 0.058 * (1 - x * x),
        z + end * 0.045 * (1 - x * x),
      ];
    });
  }
  if (open) box('trim', [0, belt + 0.02, (a + d) / 2], [width * 0.82, 0.09, a - d], 0.04);
  else
    surface(darkRoof ? 'glass' : 'paint', 18, 24, (u, v) => {
      const x = v * 2 - 1;
      return [
        x * w * 0.765,
        height - 0.046 + 0.058 * (1 - x * x) + 0.028 * Math.sin(u * Math.PI),
        lerp(b, c, u) + 0.045 * (1 - x * x) * (1 - 2 * u),
      ];
    });
  if (face === 'solar')
    for (let i = 0; i < 8; i++) box('glass', [0, height + 0.044, c + 0.11 + i * 0.13], [0.82, 0.018, 0.12]);
  box('carbon', [0, sill + 0.045, l - 0.034], [width * 0.87, 0.094, 0.17], 0.04);
  box('trim', [0, sill + 0.155, l + 0.032], [width * 0.63, 0.128, 0.052], 0.02);
  box('carbon', [0, sill + 0.074, -l + 0.022], [width * 0.88, 0.16, 0.18], 0.06);
  for (let i = -3; i <= 3; i++) box('trim', [i * w * 0.19, sill + 0.055, -l - 0.063], [0.018, 0.137, 0.085]);

  const y = nose - 0.136,
    z = l + 0.058,
    ty = deck(-l) - 0.16;
  if (luxury) {
    const split = face === 'kidney';
    for (const x of split ? [-0.216, 0.216] : [0]) {
      const size = split ? 0.425 : 0.88;
      box('chrome', [x, y - 0.113, l + 0.037], [size, 0.471, 0.105], split ? 0.052 : 0.016);
      box('trim', [x, y - 0.11, l + 0.089], [size - 0.045, 0.406, 0.023], 0.01);
      for (let i = -9; i <= 9; i++)
        box('chrome', [x + (i * size) / 21, y - 0.11, l + 0.104], [split ? 0.007 : 0.015, 0.39, 0.018]);
    }
    if (!split) {
      box('chrome', [0, nose - 0.004, l + 0.028], [0.94, 0.065, 0.154], 0.016);
      line('chrome', 0.012, [0, nose, l - 0.055], [0, nose + 0.071, l - 0.04], [0, nose + 0.105, l - 0.087]);
    }
  } else if (['hex', 'cat', 'bow', 'halo'].includes(face)) {
    const gw = face === 'hex' ? 1.24 : face === 'halo' ? 0.94 : 0.88;
    box('chrome', [0, y - 0.117, l + 0.012], [gw, 0.35, 0.11], 0.055);
    box(face === 'hex' ? 'paint' : 'glass', [0, y - 0.117, l + 0.042], [gw - 0.05, 0.302, 0.069], 0.033);
    for (let j = -2; j <= 2; j++)
      box('trim', [0, y - 0.117 + j * 0.046, l + 0.078], [gw - 0.12, 0.012, 0.012]);
  }
  for (const s of [-1, 1]) {
    const x = s * w * 0.67;
    const strip = (...pts: [number, number][]) =>
      line('led', 0.014, ...pts.map(([u, v]): Point => [s * u * w, y + v, z]));
    const tall = face === 'star' || face === 'halo';
    box(
      'glass',
      [x, y, l + 0.011],
      [w * (luxury ? 0.37 : tall ? 0.25 : 0.415), tall ? 0.23 : 0.121, 0.083],
      0.04
    );
    switch (face) {
      case 'matrix':
      case 'pixel':
        for (const i of [-1, 1])
          for (const j of [-1, 1])
            box(
              'led',
              [x + s * i * 0.083, y + j * 0.031, z],
              [face === 'pixel' ? 0.091 : 0.043, 0.032, 0.018]
            );
        if (face === 'matrix') strip([0.85, 0], [0.79, -0.173], [0.69, -0.24]);
        break;
      case 'pantheon':
      case 'kidney':
        strip([0.49, 0.064], [0.72, 0.061], [0.87, 0.072]);
        box('trim', [x, y - 0.11, l + 0.026], [0.304, 0.09, 0.046], 0.02);
        for (const i of [-1, 1]) box('chrome', [x + i * 0.066, y - 0.11, z], [0.078, 0.038, 0.018]);
        break;
      case 'star':
        strip([0.3, 0.115], [0.78, 0.115], [0.78, -0.18], [0.685, -0.1]);
        break;
      case 'hammer':
        strip([0.49, 0], [0.82, 0]);
        strip([0.56, 0.05], [0.56, -0.05]);
        break;
      case 'halo':
        strip(
          [0.56, 0.02],
          [0.61, 0.09],
          [0.74, 0.09],
          [0.78, 0],
          [0.74, -0.09],
          [0.58, -0.09],
          [0.56, 0.02]
        );
        break;
      case 'harrier':
      case 'fang':
        strip([0, 0.048], [0.65, 0.048], [0.85, 0.03], [0.78, face === 'fang' ? -0.27 : -0.1]);
        box('glass', [s * w * 0.74, y - 0.237, l + 0.012], [0.16, 0.233, 0.055], 0.025);
        break;
      case 'vee':
        strip([0, -0.052], [0.14, 0.044], [0.61, 0.044], [0.84, 0.02]);
        break;
      case 'chevron':
        for (const v of [-0.035, 0.035]) strip([0, v + 0.049], [0.13, v], [0.62, v], [0.86, v * 2]);
        break;
      case 'tri':
        for (const u of [0.5, 0.625, 0.75]) strip([u, -0.046], [u + 0.09, 0.046]);
        break;
      case 'twin':
      case 'ocean':
        for (const v of [-0.036, 0.029]) strip([0.49, v], [0.74, v + 0.015], [0.86, v + 0.07]);
        break;
      case 'hook':
        strip([0.25, 0.022], [0.8, 0.022], [0.68, -0.062]);
        break;
      case 'clean':
      case 'roadster':
        strip([0.48, -0.04], [0.72, 0.016], [0.853, 0.118]);
        break;
      default:
        strip([0.47, 0.026], [0.78, 0.034], [0.86, -0.039]);
        break;
    }
    if (face === 'bow' || face === 'solar') strip([0, 0.039], [0.49, 0.026]);
    if (!luxury && face !== 'solar')
      box('carbon', [s * w * 0.763, sill + 0.165, l + 0.006], [0.195, 0.142, 0.042], 0.018);
    const rear = (...pts: [number, number][]) =>
      line('red', 0.019, ...pts.map(([u, v]): Point => [s * u * w, ty + v, -l - 0.052]));
    box('glass', [s * w * 0.69, ty, -l - 0.008], [0.38 * w, 0.13, 0.076], 0.035);
    if (tail === 'lantern') box('red', [s * w * 0.77, ty - 0.046, -l - 0.05], [0.1, 0.206, 0.033], 0.016);
    else if (tail === 'pixel')
      for (let i = 0; i < 6; i++) box('red', [s * (0.47 + i * 0.055), ty, -l - 0.052], [0.04, 0.06, 0.02]);
    else {
      rear([tail === 'split' ? 0.422 : 0, tail === 'vee' ? -0.09 : 0], [0.49, 0], [0.831, 0.025]);
      if (tail === 'arrow' || tail === 'notch') rear([0.71, 0.09], [0.84, 0.025], [0.72, -0.064]);
      if (tail === 'fork') rear([0.77, -0.13], [0.845, 0.05], [0.75, 0.125]);
    }
  }
  box('trim', [0, ty - 0.213, -l - 0.041], [0.45, 0.118, 0.028], 0.012);
  return finish();
}

export function buildWheel(r: number, spokes: number) {
  const { add, box, finish } = batch();
  const disc = (m: Finish, rad: number, depth: number, x: number) =>
    add(m, new T.CylinderGeometry(rad, rad, depth, 48).rotateZ(Math.PI / 2).translate(x, 0, 0));
  disc('rubber', r * 0.932, 0.245, 0);
  for (const s of [-1, 1])
    add(
      'rubber',
      new T.TorusGeometry(r * 0.9, r * 0.1, 10, 48).rotateY(Math.PI / 2).translate(s * 0.09, 0, 0)
    );
  disc('trim', r * 0.76, 0.256, 0);
  disc('rotor', r * 0.594, 0.012, 0.132);
  add('chrome', new T.TorusGeometry(r * 0.725, 0.012, 6, 48).rotateY(Math.PI / 2).translate(0.147, 0, 0));
  for (let i = 0; i < spokes; i++) {
    const t = (i * 2 * Math.PI) / spokes;
    for (const s of spokes < 10 ? [-1, 1] : [1]) {
      box(
        'chrome',
        [0.154, Math.sin(t + s * 0.065) * r * 0.4, Math.cos(t + s * 0.065) * r * 0.4],
        [0.025, spokes < 10 ? 0.033 : 0.022, r * 0.61],
        0,
        [-t - s * 0.168, 0, 0]
      );
    }
  }
  disc('chrome', 0.076, 0.035, 0.161);
  disc('trim', 0.047, 0.018, 0.18);
  return finish();
}
