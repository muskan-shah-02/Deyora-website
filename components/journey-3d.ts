/**
 * The home page's story in 3D (the founder, 25 Dec 2026: "more 3D, more about the company… how you touch a human";
 * "Keep the whale"). One place, seen through seven moments as the visitor scrolls: a person in a small boat who can see
 * only the surface; the company's records lost in the water below; a humpback that dives, circles and breathes out a
 * ring of bubbles (a real bubble net: humpbacks gather scattered fish this way); the records drawn together and joined;
 * the whale close by; the gathered records lifted to the boat, where the person decides; and many boats in clear light.
 *
 * `set(p)` moves the story: 0 to 6, a whole number at the middle of each part of the page. Everything on screen is a
 * function of p and the clock, so it runs backwards as well as forwards. Plain three.js; components/Journey.tsx loads it
 * after the page has drawn and never for a visitor who asked for less motion.
 */
import {
  BackSide,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Material,
  Mesh,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  QuadraticBezierCurve3,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeWhale, WATER_GLSL } from "./whale-3d";

const SURFACE = 12;
const BOAT = 1.5;
const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth path through keys [p, ...values] (a cubic through the points, so nothing stops and starts). */
type Key = [number, ...number[]];
function track(keys: Key[]) {
  const slope = (i: number, k: number) => {
    const a = keys[Math.max(0, i - 1)];
    const b = keys[Math.min(keys.length - 1, i + 1)];
    return (b[k] - a[k]) / (b[0] - a[0] || 1);
  };
  return (p: number, out: number[] = []) => {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const w = b[0] - a[0];
    const t = clamp((p - a[0]) / w);
    const t2 = t * t;
    const t3 = t2 * t;
    for (let k = 1; k < a.length; k++)
      out[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * w * slope(i, k) + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * w * slope(i + 1, k);
    return out;
  };
}

// ── The story's timing ──────────────────────────────────────────────────────────────────────────────────────────────
const NET_IN = 1.32;
const NET_OUT = 2.78;
const RING = 7.4;
const netAngle = (n: number) => (-150 + 420 * n) * (Math.PI / 180);
/** The whale's way through the water: across the opening, down, round the net, close by, and up. */
const whalePath = track([
  [-0.6, 13, 6.6, -5],
  [0, 4.4, 2.7, 2.6],
  [0.5, -3, -1.2, 3.6],
  [0.78, -9, -3.3, 4.2],
  [0.98, -12.4, -5.2, 2],
  [1.15, -11, -6.6, -1.4],
  ...Array.from({ length: 9 }, (_, i): Key => {
    const n = i / 8;
    const a = netAngle(n);
    return [mix(NET_IN, NET_OUT, n), RING * Math.cos(a), -7.5 + 1.5 * n, RING * Math.sin(a)];
  }),
  [3.08, 6.5, -5.2, -7],
  [3.5, 12, -3.2, -2.5],
  [4, 6.2, -0.6, 5.2],
  [4.5, -4, 0, 6],
  [4.8, -11, -0.5, 4],
  [5.1, -13, 0, -1],
  [5.4, -9, 0.8, -3],
  [5.7, -3.5, 1.3, 1.5],
  [6, 1.2, 1.6, 5.4],
  [6.6, 12, 4, 7],
]);
/** Camera: position, what it looks at, field of view. */
const cameraPath = track([
  [0, 0.5, -3.2, 21.6, 0.8, 5.3, 0, 47],
  [0.55, 1.5, -2, 18, 0.5, 0.5, 0, 48],
  [1, 1.2, -1, 15.5, 1.5, -1.2, 0, 50],
  [1.5, -2, 0.5, 18, 0.2, -3.6, 0, 48],
  [2, -4, 0.4, 23, 1.2, -3, 0, 46],
  [2.6, 3, -7.5, 19, 0, -0.6, 0, 47],
  [3, 5.6, -3.4, 15.6, 0, -0.5, 0, 47],
  [3.4, 7.5, -1.4, 15, 1, -0.4, 0.5, 44],
  [4, 0.2, -0.3, 13.8, 2.7, -0.6, 5, 40],
  [4.5, 2.5, 0.5, 16, 0, 5, 0, 46],
  [5, 4.4, 5.6, 12.6, 0.2, 10.5, 0.6, 46],
  [5.5, 0, 3.4, 16, 0.6, 8.6, -3, 52],
  [6, -3.5, 2.6, 20, 1.2, 7.4, -8, 56],
]);
/** How deep it feels (0 bright, 1 dark), how high the gathered records hang, how far they have turned. */
const moodPath = track([
  [0, 0.34, 0, 0],
  [1, 0.8, 0, 0],
  [2, 0.92, 0, 0],
  [3, 0.74, 0, 0],
  [3.4, 0.62, 0.8, 0.2],
  [4, 0.46, 9.4, 0.9],
  [5, 0.24, 5.4, 1.5],
  [6, 0, 5.6, 2.1],
]);

// ── The records: what a company knows, on paper and in chats ────────────────────────────────────────────────────────
const CELL_W = 256;
const CELL_H = 320;
/** Five kinds, drawn once: an order, a bill in rupees, a sheet, a chat and a date. No words and no figures. */
function recordTexture() {
  const c = document.createElement("canvas");
  c.width = CELL_W * 5;
  c.height = CELL_H;
  const g = c.getContext("2d")!;
  const ink = "#33507f";
  const pale = "#b9c8e0";
  const bar = (x: number, y: number, w: number, h = 9, colour = pale) => {
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(x, y, w, h, h / 2);
    g.fill();
  };
  for (let k = 0; k < 5; k++) {
    g.save();
    g.translate(k * CELL_W, 0);
    g.fillStyle = k === 3 ? "#dfeae6" : "#f3f6fb";
    g.fillRect(0, 0, CELL_W, CELL_H);
    if (k === 0) {
      bar(26, 30, 108, 16, ink);
      bar(26, 58, 70);
      for (let i = 0; i < 6; i++) {
        bar(26, 104 + i * 32, 104 - (i % 3) * 18);
        bar(188, 104 + i * 32, 42, 9, ink);
        g.fillStyle = "#dbe4f1";
        g.fillRect(26, 122 + i * 32, 204, 2);
      }
    } else if (k === 1) {
      g.strokeStyle = ink;
      g.lineWidth = 11;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(30, 34);
      g.lineTo(92, 34);
      g.moveTo(30, 58);
      g.lineTo(92, 58);
      g.moveTo(30, 34);
      g.bezierCurveTo(82, 34, 82, 84, 30, 84);
      g.lineTo(80, 124);
      g.stroke();
      bar(142, 34, 88);
      bar(166, 56, 64);
      for (let i = 0; i < 4; i++) {
        bar(26, 156 + i * 26, 118 - (i % 2) * 30);
        bar(184, 156 + i * 26, 46);
      }
      bar(118, 272, 112, 20, ink);
    } else if (k === 2) {
      g.fillStyle = "#cfdbec";
      g.fillRect(16, 22, 224, 30);
      g.fillRect(16, 22, 44, 276);
      g.strokeStyle = "#b9c8e0";
      g.lineWidth = 2;
      for (let i = 0; i <= 9; i++) g.strokeRect(16, 22 + i * 30.7, 224, 0.01);
      for (const x of [16, 60, 120, 180, 240]) g.strokeRect(x, 22, 0.01, 276);
      for (let i = 1; i < 9; i++) for (let j = 0; j < 3; j++) if ((i * 3 + j * 5) % 4) bar(70 + j * 60, 33 + i * 30.7, 24 + ((i + j) % 3) * 9, 8, j === 2 ? ink : pale);
    } else if (k === 3) {
      const bubble = (x: number, y: number, w: number, h: number, colour: string) => {
        g.fillStyle = colour;
        g.beginPath();
        g.roundRect(x, y, w, h, 16);
        g.fill();
      };
      bubble(18, 28, 158, 66, "#ffffff");
      bar(34, 46, 118);
      bar(34, 68, 76);
      bubble(80, 112, 158, 52, "#bfe3cf");
      bar(96, 132, 112, 9, "#6f9f88");
      bubble(18, 182, 132, 46, "#ffffff");
      bar(34, 200, 90);
      bubble(62, 246, 176, 52, "#bfe3cf");
      bar(78, 266, 128, 9, "#6f9f88");
    } else {
      g.fillStyle = ink;
      g.fillRect(0, 0, CELL_W, 66);
      g.fillStyle = "#f3f6fb";
      for (const x of [70, 186]) {
        g.beginPath();
        g.arc(x, 33, 12, 0, TAU);
        g.fill();
      }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          g.fillStyle = pale;
          g.beginPath();
          g.arc(40 + j * 44, 106 + i * 44, 9, 0, TAU);
          g.fill();
        }
      g.strokeStyle = ink;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(172, 194, 23, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const TIERS = 3;
const PER_TIER = 12;
const COUNT = TIERS * PER_TIER;
/** Records under each of the other boats. */
const FEW = 14;
/** The one that does not agree, and the record it is checked against. */
const FOUND = PER_TIER + 3;
const AGAINST = 2 * PER_TIER + 5;
const slotAngle = (i: number) => (((i % PER_TIER) + (Math.floor(i / PER_TIER) % 2) * 0.5) / PER_TIER) * TAU;
const slot = (i: number, out = new Vector3()) => {
  const a = slotAngle(i);
  return out.set(3.7 * Math.cos(a), (Math.floor(i / PER_TIER) - 1) * 2.55, 3.7 * Math.sin(a));
};

/** A wooden boat with a person leaning over its side, and its oars: bow to +x, the waterline at y = 0. */
function boatGeometry() {
  const parts: BufferGeometry[] = [];
  const add = (g: BufferGeometry, colour: string, m?: (o: Object3D) => void) => {
    const o = new Object3D();
    m?.(o);
    o.updateMatrix();
    const plain = g.index ? g.toNonIndexed() : g;
    plain.applyMatrix4(o.matrix);
    plain.deleteAttribute("uv");
    const c = new Color(colour);
    const n = plain.getAttribute("position").count;
    plain.setAttribute("color", new Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    parts.push(plain);
  };
  const hull = (scale: number) => {
    const pos: number[] = [];
    const index: number[] = [];
    const U = 40;
    const V = 18;
    for (let i = 0; i <= U; i++) {
      const u = (i / U) * 2 - 1;
      const beam = 0.86 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), 0.8) * scale + 0.015;
      const rise = 0.42 * Math.pow(Math.abs(u), 3);
      for (let j = 0; j <= V; j++) {
        const a = (j / V) * Math.PI;
        pos.push(2.75 * u, 0.34 + rise - (0.86 - 0.1 * u * u) * Math.pow(Math.sin(a), 0.72) * (scale < 1 ? 0.92 : 1), -Math.cos(a) * beam);
      }
    }
    for (let i = 0; i < U; i++)
      for (let j = 0; j < V; j++) {
        const a = i * (V + 1) + j;
        index.push(a, a + V + 1, a + 1, a + 1, a + V + 1, a + V + 2);
      }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  add(hull(1), "#6d4a2c");
  add(hull(0.93), "#8d6a45");
  // The person: kneeling at the near side, leaning out to look down, one hand on the boat and one in the water.
  const limb = (from: [number, number, number], to: [number, number, number], r: number, colour: string) => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    add(new CapsuleGeometry(r, a.distanceTo(b), 6, 12), colour, (o) => {
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
    });
  };
  limb([0.4, 0.42, 0.5], [0.4, 0.95, 1.3], 0.27, "#e9eef5");
  add(new SphereGeometry(0.215, 22, 18), "#9a6b49", (o) => o.position.set(0.42, 0.98, 1.88));
  add(new SphereGeometry(0.235, 22, 18), "#121419", (o) => o.position.set(0.42, 1.07, 1.83));
  limb([0.12, 0.88, 1.25], [-0.14, 0.44, 1.0], 0.085, "#e9eef5");
  limb([0.68, 0.88, 1.28], [0.86, 0.2, 1.6], 0.09, "#e9eef5");
  limb([0.86, 0.2, 1.6], [0.8, -0.5, 1.7], 0.065, "#9a6b49");
  add(new SphereGeometry(0.1, 14, 10), "#9a6b49", (o) => {
    o.position.set(0.8, -0.64, 1.72);
    o.scale.set(0.75, 1.4, 0.55);
  });
  for (const side of [1, -1]) {
    add(new CylinderGeometry(0.028, 0.028, 2.9, 8), "#a88458", (o) => {
      o.position.set(-0.75, 0.1, side * 1.75);
      o.rotation.x = -side * 1.12;
    });
    add(new SphereGeometry(1, 12, 8), "#a88458", (o) => {
      o.position.set(-0.75, -0.66, side * 3.2);
      o.rotation.x = -side * 1.12;
      o.scale.set(0.12, 0.42, 0.02);
    });
  }
  return mergeGeometries(parts)!;
}

/** Light falling from the sun, spreading as it goes down. */
const RAYS_GLSL = `
vec3 rays(vec3 d) {
  vec3 u = normalize(cross(uSun, vec3(0.0, 0.0, 1.0)));
  vec3 v = cross(u, uSun);
  float turn = atan(dot(d, v), dot(d, u));
  float away = acos(clamp(dot(d, uSun), -1.0, 1.0));
  float r = noise(vec2(turn * 8.0 + 40.0, uTime * 0.10)) * noise(vec2(turn * 21.0 + 90.0, 7.0 - uTime * 0.07));
  return uTop * smoothstep(0.16, 0.8, r) * exp(-away * 1.0) * smoothstep(0.35, 1.0, away) * 0.95;
}`;
const OUT = "#include <tonemapping_fragment>\n#include <colorspace_fragment>";

export function mountJourney(canvas: HTMLCanvasElement, { onFirstFrame }: { onFirstFrame?: () => void } = {}) {
  const phone = matchMedia("(max-width: 1023px)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.6 : 2);
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;

  // The water, bright near the surface and dark below; both ends are the site's blue, lighter and deeper.
  const shallow = { top: new Color("#7cc4f5"), mid: new Color("#1f6fd6"), deep: new Color("#0a3a94") };
  const depths = { top: new Color("#134a9e"), mid: new Color("#052361"), deep: new Color("#010617") };
  const sun = new Vector3(-0.42, 0.86, 0.3).normalize();
  const water = {
    uTime: { value: 0 },
    uSun: { value: sun },
    uTop: { value: new Color() },
    uMid: { value: new Color() },
    uDeep: { value: new Color() },
    uDensity: { value: 0.022 },
    uSurface: { value: SURFACE },
  };

  const scene = new Scene();
  const sea = new Mesh(
    new SphereGeometry(180, 40, 24),
    new ShaderMaterial({
      uniforms: water,
      side: BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 vDir;\nvoid main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `${WATER_GLSL}${RAYS_GLSL}
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec3 c = water(d);
  c += rays(d);
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 170.0, 1.0);
  ${OUT}
}`,
    }),
  );
  sea.renderOrder = -3;
  scene.add(sea);

  // The surface from below: the bright window overhead, the water's own dark beyond it, broken by waves.
  const top = new Mesh(
    new PlaneGeometry(320, 320),
    new ShaderMaterial({
      uniforms: water,
      side: DoubleSide,
      depthWrite: false,
      vertexShader: "varying vec3 vWorld;\nvoid main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `${WATER_GLSL}${RAYS_GLSL}
varying vec3 vWorld;
float waves(vec2 p) {
  float t = uTime;
  return fbm(p * 0.34 + vec2(t * 0.10, -t * 0.06)) + 0.5 * fbm(p * 0.95 - vec2(t * 0.16, t * 0.12)) + 0.18 * noise(p * 3.2 + t * 0.7);
}
void main() {
  vec3 to = vWorld - cameraPosition;
  float far = length(to);
  vec3 d = to / far;
  float e = 0.12 + far * 0.006;
  float h = waves(vWorld.xz);
  vec2 slope = vec2(waves(vWorld.xz + vec2(e, 0.0)) - h, waves(vWorld.xz + vec2(0.0, e)) - h) / e;
  float calm = exp(-far * 0.028);
  vec3 n = normalize(vec3(-slope.x * 0.75 * calm, 1.0, -slope.y * 0.75 * calm));
  float through = smoothstep(0.50, 0.80, dot(d, n));
  vec3 sky = mix(uTop * 1.5 + 0.10, vec3(0.93, 0.98, 1.0), 0.62);
  float glint = pow(max(dot(normalize(d + (n - vec3(0.0, 1.0, 0.0)) * 1.6), uSun), 0.0), 60.0);
  vec3 under = mix(uMid * 1.25, uTop * 1.25, clamp(h * 1.1 - 0.35, 0.0, 1.0));
  vec3 c = mix(under, sky, through) + vec3(0.80, 0.95, 1.0) * glint * 1.3;
  gl_FragColor = vec4(mix(c, water(d), 1.0 - exp(-far * uDensity * 1.15)) + rays(d), 1.0);
  ${OUT}
}`,
    }),
  );
  top.rotation.x = Math.PI / 2;
  top.position.y = SURFACE;
  top.renderOrder = -2;
  scene.add(top);

  const whale = makeWhale(water, { back: new Color("#2a3f60"), belly: new Color("#e4edf5") });
  scene.add(whale.mesh);

  // The boats: one above the water's middle, the others only in the last part.
  const random = seeded(29);
  const others = [
    [-9, -13, 0.5], [9, -10, -0.7], [17, -19, 0.2], [-17, -5, 1.1], [3, -25, -0.3], [-4, -34, 0.8], [21, -4, 1.6], [-24, -24, 0.1], [12, -36, 1.2], [28, -30, -0.9], [-13, -44, 0.4],
  ];
  const boatMaterial = new ShaderMaterial({
    uniforms: water,
    side: DoubleSide,
    vertexColors: true,
    vertexShader: `
uniform float uTime;
uniform float uSurface;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vC;
varying vec3 vOwn;
void main() {
  vOwn = position;
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  float over = max(w.y - uSurface, 0.0);
  w.x += sin(w.y * 7.0 + uTime * 1.8) * 0.05 * min(over, 1.0);
  vWorld = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vC = color;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `${WATER_GLSL}
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vC;
varying vec3 vOwn;
void main() {
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float wood = step(vC.b, 0.1) * step(vOwn.z, 0.9);
  vec3 c = vC * mix(1.0, 0.8 + 0.4 * noise(vec2(vOwn.x * 1.5, vOwn.y * 24.0)), wood);
  float plank = smoothstep(0.0, 0.12, abs(fract(vOwn.y * 7.0) - 0.5));
  c *= mix(1.0, 0.75 + 0.25 * plank, wood);
  vec3 l = lit(c, vWorld, n, 0.1) + c * uTop * 0.6 * caustic(vWorld.xz * 1.6, uTime * 0.7) * step(vWorld.y, uSurface);
  l *= 1.0 - 0.3 * smoothstep(0.0, 0.5, vWorld.y - uSurface);
  gl_FragColor = vec4(fade(l, vWorld), 1.0);
  ${OUT}
}`,
  });
  const boats = new InstancedMesh(boatGeometry(), boatMaterial, 1 + others.length);
  boats.frustumCulled = false;
  scene.add(boats);

  // The records, their threads and the bubbles share one centre, the net's.
  const net = new Group();
  scene.add(net);
  const paper = new PlaneGeometry(1.36, 1.7, 8, 10);
  // Then a small ring of records for each of the other boats, for the last part.
  const ALL = COUNT + others.length * FEW;
  const cells = new Float32Array(ALL);
  const marks = new InstancedBufferAttribute(new Float32Array(ALL * 3), 3);
  marks.setUsage(DynamicDrawUsage);
  const kinds = [0, 1, 2, 3, 4];
  for (let i = 0; i < ALL; i++) cells[i] = i === FOUND ? 0 : i === AGAINST ? 4 : kinds[(i * 3 + Math.floor(i / PER_TIER)) % 5];
  paper.setAttribute("aCell", new InstancedBufferAttribute(cells, 1));
  paper.setAttribute("aMark", marks);
  const recordMap = recordTexture();
  const recordMaterial = new ShaderMaterial({
    uniforms: { ...water, uMap: { value: recordMap } },
    side: DoubleSide,
    vertexShader: `
attribute float aCell;
attribute vec3 aMark;
uniform float uTime;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vMark;
varying vec2 vEdge;
void main() {
  vMark = aMark;
  vEdge = uv;
  vUv = vec2(aCell, uv.y);
  // Paper in water: it cups and lifts slowly until it is gathered (aMark.z), then hangs flat.
  float t = uTime * 0.7 + aMark.x * 40.0;
  float loose = 1.0 - 0.8 * aMark.z;
  float bow = 0.30 * loose;
  float ph = position.y * 1.7 + t;
  vec3 q = position + vec3(0.0, 0.0, bow * (position.x * position.x * 1.1 * sin(t * 0.6) + 0.42 * sin(ph)));
  vec3 n = normalize(vec3(-bow * 2.2 * position.x * sin(t * 0.6), -bow * 0.71 * cos(ph), 1.0));
  vec4 w = modelMatrix * instanceMatrix * vec4(q, 1.0);
  vWorld = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `${WATER_GLSL}
uniform sampler2D uMap;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vMark;
varying vec2 vEdge;
void main() {
  bool front = gl_FrontFacing;
  vec3 n = normalize(vN) * (front ? 1.0 : -1.0);
  vec3 c = texture2D(uMap, vec2((vUv.x + (front ? vEdge.x : 1.0 - vEdge.x)) / 5.0, vUv.y)).rgb;
  vec2 e = min(vEdge, 1.0 - vEdge) * vec2(1.36, 1.7);
  float edge = 1.0 - smoothstep(0.03, 0.055, min(e.x, e.y));
  vec3 l = lit(c * 0.82, vWorld, n, 0.0) + c * 0.10;
  // Light passes through paper, so a sheet between the eye and the sun still glows.
  l += c * uTop * 0.35 * max(dot(-n, uSun), 0.0);
  l += c * vec3(0.16, 0.30, 0.42) * vMark.z;
  // The one that does not agree: red, and it gives off its own light.
  float red = vMark.y;
  l = mix(l, c * c * vec3(1.05, 0.20, 0.23) + vec3(1.0, 0.13, 0.16) * edge * 1.4, red);
  gl_FragColor = vec4(mix(fade(l, vWorld), l, 0.55 * red), 1.0);
  ${OUT}
}`,
  });
  const records = new InstancedMesh(paper, recordMaterial, ALL);
  records.instanceMatrix.setUsage(DynamicDrawUsage);
  records.frustumCulled = false;
  net.add(records);

  // Where each record drifts before it is gathered: a few near the eye, the rest far and wide.
  const near: [number, number, number][] = [[5.2, 1.6, 7.4], [-1.4, -4.2, 3.4], [8, -2.2, 3.4], [0.4, 3.4, 4.6], [-3.2, -4.4, 5.8], [6.6, 4.6, 0.4], [-5.4, 2.4, 3.2]];
  const homes = Array.from({ length: COUNT }, (_, i) => {
    const far = near[i % 5 === 0 ? i / 5 : -1];
    const at = far ? new Vector3(...far) : new Vector3((random() * 2 - 1) * 17, -6 + random() * 13.5, -15 + random() * 20);
    const r = Math.hypot(at.x, at.z);
    const a = Math.atan2(at.z, at.x);
    // Round with the whale (its angle grows), at least half a turn, into its own place.
    let to = slotAngle(i);
    while (to < a + Math.PI * 1.1) to += TAU;
    return {
      r,
      a,
      y: at.y,
      to,
      tier: (Math.floor(i / PER_TIER) - 1) * 2.55,
      delay: random() * (far ? 0.06 : 0.42),
      spin: new Vector3(random() * 6, random() * 6, random() * 6),
      rate: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.22),
      face: far ? new Vector3(-0.15 + random() * 0.3, -0.5 + random(), -0.4 + random() * 0.8) : null,
    };
  });

  // The threads: each joins two records of different kinds; the red one joins the two that do not agree.
  const threadParts: BufferGeometry[] = [];
  const a0 = new Vector3();
  const b0 = new Vector3();
  const thread = (i: number, j: number, red: number, delay: number) => {
    slot(i, a0).multiplyScalar(1);
    slot(j, b0);
    a0.x *= 0.97; a0.z *= 0.97; b0.x *= 0.97; b0.z *= 0.97;
    const mid = a0.clone().add(b0).multiplyScalar(0.5);
    mid.x *= red ? 0.82 : 0.4;
    mid.z *= red ? 0.82 : 0.4;
    const g = new TubeGeometry(new QuadraticBezierCurve3(a0.clone(), mid, b0.clone()), 28, red ? 0.05 : 0.026, 6);
    const n = g.getAttribute("position").count;
    const along = g.getAttribute("uv");
    g.setAttribute("aLine", new Float32BufferAttribute(Array.from({ length: n }, (_, k) => [along.getX(k), delay, red]).flat(), 3));
    g.deleteAttribute("uv");
    threadParts.push(g);
  };
  for (let i = 0; i < COUNT; i++) {
    const j = (i + 2 + Math.floor(random() * 5)) % COUNT;
    const k = (i + PER_TIER + 3 + Math.floor(random() * 4)) % COUNT;
    if (i !== FOUND && j !== FOUND) thread(i, j, 0, random() * 0.6);
    if (i % 2 && k !== FOUND) thread(i, k, 0, random() * 0.6);
  }
  thread(FOUND, AGAINST, 1, 0.7);
  const threadUniforms = { ...water, uGrow: { value: 0 }, uRed: { value: 1 } };
  const threads = new Mesh(
    mergeGeometries(threadParts)!,
    new ShaderMaterial({
      uniforms: threadUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: "attribute vec3 aLine;\nvarying vec3 vLine;\nvarying vec3 vWorld;\nvoid main() { vLine = aLine; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `${WATER_GLSL}
uniform float uGrow;
uniform float uRed;
varying vec3 vLine;
varying vec3 vWorld;
void main() {
  float grown = clamp((uGrow - vLine.y * 0.6) / 0.4, 0.0, 1.0);
  if (vLine.x > grown) discard;
  float spark = exp(-abs(fract(vLine.x - uTime * 0.16 - vLine.y * 7.0) - 0.5) * 26.0);
  vec3 c = mix(vec3(0.50, 0.80, 1.0) * (0.95 + 1.2 * spark), vec3(1.0, 0.22, 0.25) * 1.25, vLine.z);
  gl_FragColor = vec4(mix(fade(c, vWorld), c, 0.4), mix(0.8, uRed, vLine.z));
  ${OUT}
}`,
    }),
  );
  net.add(threads);

  // The bubbles. Each belongs to a moment of the whale's circle: it shows once the whale has passed, then keeps rising.
  const BUBBLES = phone ? 2600 : 5200;
  const seeds = new Float32Array(BUBBLES * 4);
  for (let i = 0; i < BUBBLES; i++) {
    seeds[i * 4] = i / BUBBLES;
    seeds[i * 4 + 1] = random();
    seeds[i * 4 + 2] = random();
    seeds[i * 4 + 3] = random();
  }
  const bubbleGeometry = new BufferGeometry();
  bubbleGeometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(BUBBLES * 3), 3));
  bubbleGeometry.setAttribute("aSeed", new Float32BufferAttribute(seeds, 4));
  const bubbleUniforms = { ...water, uNet: { value: 0 }, uShow: { value: 0 }, uPixels: { value: 1 } };
  const bubbles = new Points(
    bubbleGeometry,
    new ShaderMaterial({
      uniforms: bubbleUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
attribute vec4 aSeed;
uniform float uTime;
uniform float uNet;
uniform float uPixels;
uniform float uSurface;
varying float vAlpha;
varying vec3 vWorld;
varying float vSmall;
void main() {
  float age = uNet - aSeed.x;
  float angle = radians(-150.0 + 420.0 * aSeed.x) + (aSeed.z - 0.5) * 0.12;
  float y0 = -7.0 + 1.5 * aSeed.x;
  float high = clamp(age * 34.0, 0.001, uSurface - 0.4 - y0);
  float big = pow(aSeed.w, 11.0);
  float rise = mod(aSeed.y * high + uTime * (0.9 + 0.9 * aSeed.w), high);
  float wide = 0.10 + 0.050 * rise;
  float r = 6.3 + (aSeed.z - 0.5) * wide * 4.0 + sin(uTime * 1.7 + aSeed.y * 40.0) * 0.07;
  angle += sin(rise * 0.9 + aSeed.y * 30.0) * 0.03 + rise * 0.012;
  vec3 q = vec3(r * cos(angle), y0 + rise, r * sin(angle));
  vWorld = q;
  vec4 mv = viewMatrix * vec4(q, 1.0);
  float size = mix(0.05 + 0.07 * aSeed.y, 0.40, big) * (0.75 + 0.05 * rise);
  vSmall = 1.0 - big;
  vAlpha = step(0.0, age) * smoothstep(0.0, 0.9, rise) * (1.0 - smoothstep(high - 1.4, high, rise));
  gl_PointSize = max(size * uPixels / -mv.z, 1.0);
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `${WATER_GLSL}
uniform float uShow;
varying float vAlpha;
varying vec3 vWorld;
varying float vSmall;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  // A bubble is bright at its edge and where it catches the sun; small ones are only bright.
  float shell = smoothstep(0.55, 0.95, r) * (1.0 - smoothstep(0.92, 1.0, r));
  float shine = exp(-dot(q - vec2(-0.32, -0.38), q - vec2(-0.32, -0.38)) * 16.0);
  float a = mix(0.16 + 0.75 * shell + shine, 1.0 - smoothstep(0.35, 1.0, r), smoothstep(0.5, 0.95, vSmall));
  vec3 c = mix(uTop * 1.3, vec3(0.86, 0.96, 1.0), 0.72);
  float far = length(vWorld - cameraPosition);
  gl_FragColor = vec4(mix(c, water(normalize(vWorld - cameraPosition)), 1.0 - exp(-far * uDensity * 0.8)), a * vAlpha * uShow * 0.85);
  ${OUT}
}`,
    }),
  );
  bubbles.frustumCulled = false;
  scene.add(bubbles);

  // Specks in the water, near the eye and far: they give the camera's movement its depth.
  const SPECKS = phone ? 500 : 1100;
  const speckSeeds = new Float32Array(SPECKS * 3).map(() => random());
  const speckGeometry = new BufferGeometry();
  speckGeometry.setAttribute("position", new Float32BufferAttribute(speckSeeds, 3));
  const speckUniforms = { ...water, uPixels: bubbleUniforms.uPixels };
  const specks = new Points(
    speckGeometry,
    new ShaderMaterial({
      uniforms: speckUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
uniform float uTime;
uniform float uPixels;
varying float vA;
void main() {
  // A box of water that travels with the eye.
  vec3 size = vec3(34.0, 22.0, 34.0);
  vec3 q = position * size + vec3(uTime * 0.12, -uTime * 0.07, uTime * 0.05);
  q = cameraPosition + mod(q - cameraPosition, size) - size * 0.5;
  vec4 mv = viewMatrix * vec4(q, 1.0);
  float d = -mv.z;
  vA = smoothstep(0.6, 3.0, d) * (1.0 - smoothstep(12.0, 17.0, d)) * step(q.y, ${(SURFACE - 0.2).toFixed(1)});
  gl_PointSize = (0.02 + 0.045 * fract(position.x * 91.0)) * uPixels / max(d, 0.6);
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `${WATER_GLSL}
varying float vA;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  gl_FragColor = vec4(uTop * 1.2 + 0.18, (1.0 - smoothstep(0.1, 1.0, r)) * 0.42 * vA);
  ${OUT}
}`,
    }),
  );
  specks.frustumCulled = false;
  scene.add(specks);

  // ── Each frame ────────────────────────────────────────────────────────────────────────────────────────────────────
  const camera = new PerspectiveCamera(46, 1, 0.2, 400);
  let w = 1;
  let h = 1;
  const resize = () => {
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
  };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (matchMedia("(hover: hover)").matches) window.addEventListener("pointermove", onPointer, { passive: true });

  const cam: number[] = [];
  const mood: number[] = [];
  const at: number[] = [];
  const ahead: number[] = [];
  const o = new Object3D();
  const q1 = new Quaternion();
  const heading = new Vector3();
  const look = new Vector3();

  const draw = (p: number, t: number) => {
    water.uTime.value = t;
    moodPath(p, mood);
    const deep = clamp(mood[0]);
    water.uTop.value.copy(shallow.top).lerp(depths.top, deep);
    water.uMid.value.copy(shallow.mid).lerp(depths.mid, deep);
    water.uDeep.value.copy(shallow.deep).lerp(depths.deep, deep);
    water.uDensity.value = mix(0.017, 0.026, deep);

    // The camera, set aside so the scene sits beside the words on a wide screen and above them on a tall one.
    cameraPath(p, cam);
    const tall = clamp((1.25 - w / h) / 0.75);
    const back = 1 + 0.34 * tall;
    camera.fov = cam[6] * (1 + 0.16 * tall);
    camera.aspect = w / h;
    // On a tall screen the circling whale would sit below the words' edge and off to the side: look further down at it.
    const low = tall * ease(1.2, 2, p) * (1 - ease(2, 2.7, p));
    cam[0] += 3 * low;
    cam[3] += 3 * low;
    cam[4] -= 3.4 * low;
    look.set(cam[3], cam[4], cam[5]);
    camera.position.set(mix(cam[3], cam[0], back) + pointer.sx * 0.7, mix(cam[4], cam[1], back) - pointer.sy * 0.4 + 0.12 * Math.sin(t * 0.4), mix(cam[5], cam[2], back));
    camera.position.y = Math.min(camera.position.y, SURFACE - 1.2);
    camera.lookAt(look);
    const wide = clamp((w / h - 1.1) / 0.5);
    const centred = 0.55 * ease(5.4, 6, p);
    camera.setViewOffset(w, h, -w * 0.17 * wide * (1 - centred), h * mix(0.19, 0.02, wide), w, h);
    camera.updateProjectionMatrix();
    sea.position.copy(camera.position);

    // The whale faces the way it goes, leans into its turns, and its spine follows the curve.
    whalePath(p, at);
    whalePath(p + 0.02, ahead);
    whale.mesh.position.set(at[0], at[1] + 0.25 * Math.sin(t * 0.5), at[2]);
    heading.set(ahead[0] - at[0], ahead[1] - at[1], ahead[2] - at[2]).normalize();
    const yaw = Math.atan2(-heading.z, heading.x);
    whalePath(p + 0.1, ahead);
    whalePath(p + 0.08, at);
    let turn = Math.atan2(-(ahead[2] - at[2]), ahead[0] - at[0]) - yaw;
    turn -= TAU * Math.round(turn / TAU);
    const bend = clamp(-turn * 0.11, -0.085, 0.085);
    whale.mesh.rotation.set(clamp(-turn * 0.7, -0.6, 0.6), yaw, Math.asin(clamp(heading.y, -0.55, 0.55)), "YZX");
    whale.pose(t * 1.45, bend, 1);

    // The boats rise and fall with the water.
    const many = ease(5.15, 5.8, p);
    for (let i = 0; i <= others.length; i++) {
      const [x, z, r] = i ? others[i - 1] : [0, 0, 0.42];
      o.position.set(x, SURFACE - 0.05 + 0.1 * Math.sin(t * 0.9 + i * 2), z);
      o.rotation.set(0.05 * Math.sin(t * 0.8 + i), r + 0.04 * Math.sin(t * 0.2 + i), 0.035 * Math.sin(t * 0.7 + i * 3));
      o.scale.setScalar(BOAT * (i ? Math.max(many, 0.0001) : 1));
      o.updateMatrix();
      boats.setMatrixAt(i, o.matrix);
    }
    boats.instanceMatrix.needsUpdate = true;

    // The records: adrift, then round with the whale and into their places.
    const n = clamp((p - NET_IN) / (NET_OUT - NET_IN));
    const found = ease(2.72, 3, p);
    net.position.y = mood[1] - 0.4;
    net.rotation.y = 0.5 + mood[2] + 0.05 * Math.sin(t * 0.25);
    const turnBack = net.rotation.y;
    const lift = ease(4.25, 4.9, p);
    homes.forEach((s, i) => {
      const g = ease(0.12 + s.delay, 0.52 + s.delay, n);
      const angle = mix(s.a + turnBack, s.to, g);
      const r = mix(s.r, 3.7, g);
      o.position.set(r * Math.cos(angle), mix(s.y + 0.35 * Math.sin(t * 0.3 + i), s.tier + 0.05 * Math.sin(t * 0.8 + i), g), r * Math.sin(angle));
      // Before the story starts they lie below the picture.
      o.position.y -= 7.5 * (1 - ease(0.05, 0.8, p));
      if (s.face) o.rotation.set(s.face.x + 0.22 * Math.sin(t * 0.31 + i), s.face.y + turnBack + 0.35 * Math.sin(t * 0.23 + i * 2), s.face.z + 0.12 * Math.sin(t * 0.27 + i));
      else o.rotation.set(s.spin.x + t * s.rate.x, s.spin.y + t * s.rate.y, s.spin.z + t * s.rate.z);
      q1.copy(o.quaternion);
      o.rotation.set(0, Math.PI / 2 - s.to, 0);
      q1.slerp(o.quaternion, g);
      o.quaternion.copy(q1);
      if (i === FOUND && lift > 0) {
        // The one that needs a decision rises to the person's hand.
        look.set(2.2, SURFACE - 2.0 + 0.08 * Math.sin(t * 0.9), 1.98).sub(net.position).applyAxisAngle(UP, -net.rotation.y);
        o.position.lerp(look, lift);
        o.rotation.set(-0.12, 0.42 - net.rotation.y, 0.06 * Math.sin(t * 0.7));
        o.quaternion.copy(q1.slerp(o.quaternion, lift));
      }
      const mark = i === FOUND ? found : 0;
      o.scale.setScalar(1 + 0.22 * mark + (i === AGAINST ? 0.1 * found : 0));
      o.updateMatrix();
      records.setMatrixAt(i, o.matrix);
      marks.setXYZ(i, i / COUNT, mark, g);
    });
    for (let i = COUNT; i < ALL; i++) {
      const [x, z] = others[Math.floor((i - COUNT) / FEW)];
      const k = (i - COUNT) % FEW;
      const a = ((k % 7) / 7) * TAU + (k > 6 ? 0.45 : 0) + x;
      o.position.set(x + 1.5 * Math.cos(a), SURFACE - 2.3 - (k > 6 ? 1.15 : 0) + 0.05 * Math.sin(t * 0.8 + i), z + 1.5 * Math.sin(a)).sub(net.position).applyAxisAngle(UP, -net.rotation.y);
      o.rotation.set(0, Math.PI / 2 - a - net.rotation.y, 0);
      o.scale.setScalar(Math.max(0.0001, 0.56 * ease(5.3 + (k / FEW) * 0.25, 5.75 + (k / FEW) * 0.25, p)));
      o.updateMatrix();
      records.setMatrixAt(i, o.matrix);
      marks.setXYZ(i, i / ALL, 0, 1);
    }
    records.instanceMatrix.needsUpdate = true;
    marks.needsUpdate = true;
    threadUniforms.uGrow.value = ease(2.5, 3.02, p) * 1.05;
    threads.visible = p > 2.45;
    threadUniforms.uRed.value = 1 - ease(4.2, 4.5, p);
    bubbleUniforms.uNet.value = n;
    bubbleUniforms.uShow.value = 1 - ease(3.25, 3.75, p);
    bubbles.visible = n > 0 && p < 3.76;
    bubbleUniforms.uPixels.value = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    renderer.render(scene, camera);
  };

  let target = 0;
  let p = 0;
  let t = 8;
  let speed = 1;
  let raf = 0;
  let last = 0;
  let visible = false;
  let slow = 0;
  let frames = 0;
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    t += dt * speed;
    p += (target - p) * (1 - Math.exp(-dt * 4.5));
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 2.5));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 2.5));
    draw(p, t);
    // A slower device draws fewer pixels instead of dropping frames.
    slow += dt;
    if (++frames === 45) {
      if (slow / frames > 0.03 && ratio > 1) {
        ratio = Math.max(1, ratio * 0.8);
        resize();
      }
      slow = frames = 0;
    }
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (!visible || raf) return;
    last = performance.now();
    slow = frames = 0;
    raf = requestAnimationFrame(loop);
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  const sized = new ResizeObserver(() => {
    resize();
    draw(p, t);
  });

  resize();
  draw(0, t);
  onFirstFrame?.();
  sized.observe(canvas);
  seen.observe(canvas);

  return {
    /** Moves the story: 0 to 6. `now` skips the glide (the first call, and the browser check). */
    set(to: number, now = false) {
      target = clamp(to, 0, 6);
      if (now) p = target;
    },
    /** Draws one exact moment (the browser check and the still pictures) and gives where the whale and the eye are. */
    at(to: number, seconds: number) {
      target = p = to;
      t = seconds;
      draw(p, t);
      return [whale.mesh.position.toArray(), whale.mesh.quaternion.toArray(), camera.position.toArray()];
    },
    setTimeScale(s: number) {
      speed = s;
    },
    destroy() {
      visible = false;
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof Points) {
          node.geometry.dispose();
          (node.material as Material).dispose();
        }
      });
      recordMap.dispose();
      renderer.dispose();
    },
  };
}
