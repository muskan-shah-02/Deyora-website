/**
 * Deyora's humpback, in 3D (the founder: "Keep the whale", 25 Dec 2026). One mesh: a lofted body with a flat head over a
 * deeper jaw, throat grooves, knobs on the head, long pale flippers with a knobbed leading edge, a small dorsal fin and
 * swept flukes. Its proportions follow NOAA's public-domain photographs of humpbacks under water.
 *
 * Everything bends in the vertex shader: the swimming wave that grows towards the tail, the curve of the spine in a
 * turn, and the flippers. The skin (grooves, mouth line, mottling, scars) is drawn in the fragment shader from the
 * position along and round the body, so it stays sharp at any distance. components/journey-3d.ts is the scene.
 */
import { BufferGeometry, Color, Float32BufferAttribute, FrontSide, Mesh, ShaderMaterial, SphereGeometry, SplineCurve, Vector2, Vector3, type IUniform } from "three";

/** The water's colour in a direction, and light falling through it: shared by everything in the scene, so what is far
 *  away fades into exactly the water behind it. */
export const WATER_GLSL = `
precision highp float;
uniform float uTime;
uniform vec3 uSun;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uDeep;
uniform float uDensity;
uniform float uSurface;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return 0.5 * noise(p) + 0.27 * noise(p * 2.03 + 7.1) + 0.15 * noise(p * 4.1 + 3.7) + 0.08 * noise(p * 8.3 + 1.3); }

vec3 water(vec3 d) {
  vec3 c = mix(uDeep, uMid, smoothstep(-0.95, 0.2, d.y));
  c = mix(c, uTop, smoothstep(-0.05, 1.05, d.y));
  return c + uTop * 0.35 * pow(max(dot(d, uSun), 0.0), 7.0);
}
/** Sunlight focused by the waves: the moving net of bright lines on anything below the surface. */
float caustic(vec2 p, float t) {
  p = mod(p * 1.35, 6.28318) - 250.0;
  vec2 i = p;
  float c = 1.0;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / 0.005), p.y / (cos(i.y + tt) / 0.005)));
  }
  return min(pow(abs(1.17 - pow(c / 4.0, 1.4)), 8.0), 1.6);
}
/** One sun through the water: brighter near the surface, with caustics on what faces up. */
vec3 lit(vec3 albedo, vec3 world, vec3 n, float gloss) {
  vec3 v = normalize(cameraPosition - world);
  float depth = max(uSurface - world.y, 0.0);
  float reach = exp(-depth * 0.035);
  float sun = max(dot(n, uSun) * 0.8 + 0.2, 0.0);
  float up = n.y * 0.5 + 0.5;
  float net = caustic(world.xz * 1.15 + world.y * 0.2, uTime * 0.6) * smoothstep(0.0, 0.7, n.y);
  vec3 light = (vec3(0.42, 0.80, 1.0) * sun * 1.8 + vec3(0.34, 0.80, 1.05) * net * 3.4) * reach + mix(uDeep * 2.2 + uMid * 0.5, uTop * 1.5 + 0.12, up) * (0.55 + 0.45 * reach);
  vec3 c = albedo * light;
  float spec = pow(max(dot(n, normalize(uSun + v)), 0.0), 42.0) * gloss * reach;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  return c + vec3(0.35, 0.72, 1.0) * spec + water(-v) * rim * (0.35 + 0.65 * up);
}
vec3 fade(vec3 c, vec3 world) {
  vec3 to = world - cameraPosition;
  float far = length(to);
  return mix(c, water(to / far), 1.0 - exp(-far * uDensity));
}
vec3 bump(vec3 pos, vec3 n, float h) {
  vec3 dx = dFdx(pos), dy = dFdy(pos);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - g);
}
`;

// ── The body, in metres: s runs from the tail stock (0) to the snout (1), facing +x ─────────────────────────────────
export const LENGTH = 13;
const X0 = -LENGTH / 2;
/** [s, above, below, half-width]. */
const PROFILE: [number, number, number, number][] = [
  [-0.05, 0.05, 0.05, 0.2],
  [0, 0.28, 0.28, 0.18],
  [0.1, 0.46, 0.46, 0.29],
  [0.2, 0.72, 0.74, 0.6],
  [0.35, 1.12, 1.28, 1.14],
  [0.5, 1.32, 1.72, 1.5],
  [0.62, 1.29, 1.92, 1.62],
  [0.72, 1.12, 1.84, 1.54],
  [0.82, 0.83, 1.52, 1.3],
  [0.9, 0.58, 1.12, 1.03],
  [0.96, 0.39, 0.76, 0.75],
  [1, 0.25, 0.48, 0.48],
];
const DORSAL = 0.33;
const EYE = 0.7685;
const STATION = (() => {
  const curves = [1, 2, 3].map((i) => new SplineCurve(PROFILE.map((p) => new Vector2(p[0], p[i]))).getPoints(700));
  return (s: number): [number, number, number] =>
    curves.map((pts) => {
      let i = 1;
      while (i < pts.length - 1 && pts[i].x < s) i++;
      const a = pts[i - 1];
      const b = pts[i];
      return a.y + ((b.y - a.y) * Math.min(1, Math.max(0, (s - a.x) / (b.x - a.x || 1))));
    }) as [number, number, number];
})();

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
/** Where the mouth runs on each side: along the side of the head, turning down below the eye. */
const mouth = (s: number) => Math.PI / 2 - 0.1 + 0.42 * smooth(0.87, 0.755, s);

/** A point on the skin at length `s` and angle `a` round the body: 0 on the back, PI under the belly, PI/2 the right
 *  flank (+z). */
function skin(s: number, a: number, out = new Vector3()) {
  const [up, low, half] = STATION(s);
  const round = Math.sqrt(Math.max(0, 1 - Math.max(0, (s - 0.94) / 0.062) ** 2));
  const c = Math.cos(a);
  const n = Math.sin(a);
  const power = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const side = Math.min(a, Math.PI * 2 - a);
  const head = smooth(0.74, 0.9, s);
  // The upper jaw is a flat plate a little narrower than the lower one, which bulges past it.
  const above = 1 - smooth(-0.06, 0.06, side - mouth(s));
  const lip = 1 - head * 0.13 * above + head * 0.05 * Math.exp(-(((side - mouth(s) - 0.12) / 0.14) ** 2));
  const flat = 0.87 - head * 0.17 * above;
  const fin = 0.36 * Math.exp(-(((s - DORSAL) / (s < DORSAL ? 0.013 : 0.045)) ** 2)) * Math.pow(Math.max(0, c), 16);
  const y = (c > 0 ? power(c, flat) * up : power(c, 0.87) * low) * round + fin;
  return out.set(X0 + LENGTH * s, y - 0.34 * smooth(0.78, 1, s), power(n, 0.87) * half * lip * round);
}

const mixTo = (a: number, b: number, t: number) => a + (b - a) * t;

type Parts = { pos: number[]; sa: number[]; part: number[]; pale: number[]; index: number[] };
/** Adds a grid of points as a surface. `part`: 0 body, 1 flipper (with its reach along the fin), 2 fluke, 3 eye. */
function loft(p: Parts, rows: number, cols: number, at: (i: number, j: number, v: Vector3) => { sa: [number, number]; part: [number, number]; pale: number }, flip = false) {
  const base = p.pos.length / 3;
  const v = new Vector3();
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const { sa, part, pale } = at(i, j, v);
      p.pos.push(v.x, v.y, v.z);
      p.sa.push(...sa);
      p.part.push(...part);
      p.pale.push(pale);
    }
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const a = base + i * (cols + 1) + j;
      const b = a + cols + 1;
      if (flip) p.index.push(a, a + 1, b, b, a + 1, b + 1);
      else p.index.push(a, b, a + 1, b, b + 1, a + 1);
    }
}

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function whaleGeometry() {
  const p: Parts = { pos: [], sa: [], part: [], pale: [], index: [] };
  // The body, its rings closer together towards the snout.
  const U = 190;
  const V = 96;
  loft(p, U, V, (i, j, v) => {
    const s = -0.05 + 1.052 * (1 - Math.pow(1 - i / U, 1.3));
    const a = (j / V) * Math.PI * 2;
    skin(s, a, v);
    return { sa: [s, a], part: [0, 0], pale: 0 };
  }, true);

  // The flippers: a third of the body long, thick at the front, knobbed along the leading edge.
  const root = new Vector3();
  for (const side of [1, -1]) {
    skin(0.665, Math.PI / 2 + 0.5, root).multiplyScalar(1);
    const out = new Vector3(-0.42, -0.5, 0.76).normalize();
    const chordWay = new Vector3(0.86, -0.05, 0.44).normalize();
    const thick = new Vector3().crossVectors(out, chordWay).normalize();
    chordWay.crossVectors(thick, out).normalize();
    loft(
      p,
      46,
      24,
      (i, j, v) => {
        const u = i / 46;
        const reach = -0.8 + 5.1 * u;
        const tip = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.86) / 0.142), 2)));
        const chord = (0.5 + 0.12 * Math.sin(Math.min(1, u * 2.4) * Math.PI) - 0.24 * u * u) * tip * mixTo(0.55, 1, smooth(0, 0.22, u));
        const a = (j / 24) * Math.PI * 2;
        const c = Math.cos(a);
        const knob = c > 0 ? 0.075 * Math.pow(Math.abs(Math.sin(u * Math.PI * 5.2 + 0.5)), 2) * smooth(0.12, 0.3, u) * c * tip : 0;
        const along = c * chord + knob - 0.62 * u * u;
        const over = Math.sin(a) * chord * (0.3 - 0.12 * u) * (0.75 + 0.25 * c) + 0.32 * u * u;
        v.copy(root).addScaledVector(out, reach).addScaledVector(chordWay, along).addScaledVector(thick, over);
        v.z *= side;
        return { sa: [u * 3.1, a], part: [1, Math.max(0, u - 0.08) * side], pale: smooth(0.25, -0.35, Math.sin(a)) };
      },
      side > 0,
    );
  }

  // The flukes: two swept lobes with a notch between them, dark above and pale below.
  for (const side of [1, -1])
    loft(
      p,
      34,
      20,
      (i, j, v) => {
        const u = i / 34;
        const lead = 0.75 - 0.35 * u - 1.45 * u ** 2.2;
        const trail = -0.52 - 0.62 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) - 0.02 * Math.sin(u * 46) * (1 - u) * smooth(0, 0.2, u);
        const back = Math.min(trail, lead);
        const mid = (lead + back) / 2;
        const half = ((lead - back) / 2) * Math.sqrt(Math.max(0, 1 - u ** 9));
        const a = (j / 20) * Math.PI * 2;
        const c = Math.cos(a);
        v.set(X0 - 0.05 + mid + c * half, Math.sin(a) * half * (0.2 - 0.09 * u) * (0.8 + 0.2 * c) + 0.12 * u * u, side * (2.35 * u - 0.02));
        return { sa: [u * 2.4 + 5, a], part: [2, u], pale: smooth(0.2, -0.3, Math.sin(a)) };
      },
      side > 0,
    );

  // Knobs on the head and the jaw, and the eyes: small spheres sunk in the skin, coloured as the skin round them.
  const bumps = seeded(11);
  const spots: [number, number, number, number][] = [];
  for (const [off, from, n] of [[0, 0.845, 8], [0.34, 0.86, 7], [-0.34, 0.86, 7], [0.72, 0.85, 7], [-0.72, 0.85, 7]] as const)
    for (let k = 0; k < n; k++) spots.push([from + k * 0.0165 + bumps() * 0.006, off + (bumps() - 0.5) * 0.1, 0.05 + bumps() * 0.025, 0]);
  for (const side of [1, -1]) spots.push([EYE, side * (Math.PI / 2 + 0.05), 0.08, 3]);
  const ball = new SphereGeometry(1, 14, 10);
  const bp = ball.getAttribute("position");
  const v = new Vector3();
  for (const [s, a, r, part] of spots) {
    skin(s, (a + Math.PI * 2) % (Math.PI * 2), v);
    const base = p.pos.length / 3;
    // Sunk into the skin, so only the top of each shows.
    v.multiplyScalar(1 - ((part === 3 ? 0.3 : 0.5) * r) / Math.hypot(v.y, v.z)).setX(X0 + LENGTH * s);
    for (let k = 0; k < bp.count; k++) {
      p.pos.push(v.x + bp.getX(k) * r, v.y + bp.getY(k) * r * (part === 3 ? 0.8 : 1), v.z + bp.getZ(k) * r);
      p.sa.push(s, (a + Math.PI * 2) % (Math.PI * 2));
      p.part.push(part, 0);
      p.pale.push(0);
    }
    for (const n of ball.index!.array) p.index.push(base + n);
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p.pos, 3));
  g.setAttribute("aSkin", new Float32BufferAttribute(p.sa, 2));
  g.setAttribute("aPart", new Float32BufferAttribute(p.part, 2));
  g.setAttribute("aPale", new Float32BufferAttribute(p.pale, 1));
  g.setIndex(p.index);
  g.computeVertexNormals();
  // The body's first and last columns are the same line along the back: one normal, so no seam shows.
  const n = g.getAttribute("normal");
  for (let i = 0; i <= U; i++) {
    const a = i * (V + 1);
    const b = a + V;
    const v2 = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v2.x, v2.y, v2.z);
    n.setXYZ(b, v2.x, v2.y, v2.z);
  }
  return g;
}

const VERTEX = `
attribute vec2 aSkin;
attribute vec2 aPart;
attribute float aPale;
uniform float uSwim;
uniform float uBend;
uniform float uGlide;
varying vec2 vSkin;
varying vec2 vPart;
varying float vPale;
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vOwn;
varying vec3 vAxis;
const float X0 = ${X0.toFixed(3)};
const float LEN = ${LENGTH.toFixed(3)};
float wave(float x) {
  float u = clamp((x - X0) / LEN, -0.1, 1.0);
  return 0.72 * uGlide * pow(1.0 - u, 2.0) * sin(uSwim + x * 0.36);
}
void main() {
  vSkin = aSkin;
  vPart = aPart;
  vPale = aPale;
  vec3 q = position;
  vec3 n = normal;
  // The flippers scull slowly, more towards the tip; the flukes tip further than the stock that drives them.
  if (abs(aPart.x - 1.0) < 0.5) {
    float r = abs(aPart.y);
    q.y += 0.55 * sin(uSwim * 0.5 - r * 1.1 + sign(aPart.y) * 0.25) * r * r + 0.1 * r;
    q.x -= 0.18 * sin(uSwim * 0.5) * r * r;
  }
  float slope = (wave(q.x + 0.05) - wave(q.x - 0.05)) / 0.1;
  if (abs(aPart.x - 2.0) < 0.5) {
    slope = (wave(X0 + 0.05) - wave(X0 - 0.05)) / 0.1 * 1.7;
    q.y += wave(X0) + (q.x - X0) * slope - wave(X0) * 0.0 - 0.1 * sin(uSwim - 3.6) * uGlide * aPart.y * aPart.y;
  } else {
    q.y += wave(q.x);
  }
  n = normalize(vec3(n.x - slope * n.y, n.y + slope * n.x, n.z));
  // The spine curves into a turn.
  float k = uBend;
  if (abs(k) > 0.0005) {
    float th = k * q.x;
    float s = sin(th), c = cos(th);
    q = vec3(s / k - q.z * s, q.y, (1.0 - c) / k + q.z * c);
    n = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
  }
  vOwn = position;
  vAxis = normalize(mat3(modelMatrix) * vec3(cos(k * position.x), slope, sin(k * position.x)));
  vec4 w = modelMatrix * vec4(q, 1.0);
  vWorld = w.xyz;
  vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = `
${WATER_GLSL}
uniform vec3 uBack;
uniform vec3 uBelly;
varying vec2 vSkin;
varying vec2 vPart;
varying float vPale;
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vOwn;
varying vec3 vAxis;
float mouthAt(float s) { return 1.4708 + 0.42 * (1.0 - smoothstep(0.755, 0.87, s)); }
void main() {
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float s = vSkin.x;
  float side = min(vSkin.y, 6.28318 - vSkin.y);
  vec3 o = vOwn;
  float rough = fbm(vec2(o.x * 1.7 + o.y, o.z * 1.7 - o.y * 1.3));
  float h = rough * 0.03;
  float pale;
  float dark = 0.0;
  float tilt = 0.0;
  if (vPart.x < 0.5) {
    // The throat grooves, from the jaw to the belly, and the line of the mouth.
    float jaw = smoothstep(0.1, 0.3, side - mouthAt(min(s, 0.9)));
    float length_ = smoothstep(0.45, 0.6, s + 0.07 * cos(side * 3.0)) * (1.0 - smoothstep(0.955, 0.985, s));
    float turn = (side - 3.14159) * 36.0;
    float soft = 1.0 - smoothstep(0.5, 2.0, fwidth(turn));
    float cut = pow(0.5 + 0.5 * cos(turn), 5.0) * jaw * length_ * soft;
    tilt = sin(turn) * pow(0.5 + 0.5 * cos(turn), 2.0) * jaw * length_ * soft * 0.9;
    float line = side - mouthAt(s);
    float width_ = 0.022 + fwidth(side);
    float lip = exp(-line * line / (width_ * width_)) * smoothstep(0.75, 0.775, s) * (1.0 - smoothstep(0.975, 0.995, s));
    // The folds round the eye.
    vec2 toEye = vec2((s - ${EYE.toFixed(4)}) * 13.0, (side - 1.6208) * 1.5);
    float lid = length(toEye * vec2(0.8, 1.25));
    float fold = exp(-pow((lid - 0.13) / 0.03, 2.0)) + 0.5 * exp(-pow((lid - 0.24) / 0.035, 2.0));
    dark = max(max(cut * 0.8, lip * 0.9), min(fold, 1.0) * 0.7);
    float edge = -cos(side) + (fbm(vec2(o.x * 0.9, side * 2.4)) - 0.5) * 1.0;
    pale = smoothstep(0.2, 0.8, edge) * mix(0.3, 1.0, smoothstep(0.34, 0.62, s));
  } else {
    float ragged = fbm(vec2(o.x * 1.6 + 3.0, o.z * 1.6)) - 0.5;
    pale = smoothstep(0.2, 0.8, vPale + ragged * 0.8);
    if (vPart.x < 1.5) pale = max(pale, 0.38 + 0.9 * ragged);
  }
  // Old scars and pale flecks.
  float scar = smoothstep(0.86, 0.95, noise(vec2(o.x * 0.7 + o.y * 2.1, o.y * 17.0 - o.z * 13.0 + o.x * 2.3)));
  float fleck = smoothstep(0.84, 0.97, noise(o.xy * 11.0 + o.z * 8.0));
  vec3 c = mix(uBack * (0.72 + 0.6 * rough), uBelly * (0.75 + 0.4 * rough), pale);
  c = mix(c, uBelly * 0.8, (scar * 0.16 + fleck * 0.14) * (1.0 - pale));
  c *= 1.0 - dark * 0.72;
  n = normalize(bump(vWorld, n, h) + cross(vAxis, n) * (vSkin.y < 3.14159 ? tilt : -tilt));
  float gloss = 0.35;
  if (vPart.x > 2.5) { c = vec3(0.012, 0.016, 0.026); gloss = 2.4; }
  gl_FragColor = vec4(fade(lit(c, vWorld, n, gloss), vWorld), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Water = Record<"uTime" | "uSun" | "uTop" | "uMid" | "uDeep" | "uDensity" | "uSurface", IUniform>;

/** The whale, ready to place: `swim` is the phase of its stroke, `bend` the curve of its spine (1/metres, + to its
 *  right), `glide` how hard it swims (0 still, 1 a full stroke). */
export function makeWhale(water: Water, colours: { back: Color; belly: Color }) {
  const own = { uSwim: { value: 0 }, uBend: { value: 0 }, uGlide: { value: 1 }, uBack: { value: colours.back }, uBelly: { value: colours.belly } };
  const material = new ShaderMaterial({ uniforms: { ...water, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: FrontSide });
  const mesh = new Mesh(whaleGeometry(), material);
  mesh.frustumCulled = false;
  return {
    mesh,
    pose(swim: number, bend: number, glide: number) {
      own.uSwim.value = swim;
      own.uBend.value = bend;
      own.uGlide.value = glide;
    },
  };
}
