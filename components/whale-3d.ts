/**
 * The home page's 3D whale (the founder, 21 Dec 2026: 3D on the Deyora website as well as on dokydoc.com). It is the
 * humpback of Whale.tsx in the round: a long jaw, the grooves under its throat, knobs on its head, long scalloped
 * flippers and swept flukes, swimming in dark blue water with light falling from the surface. Every six seconds a sonar
 * pulse leaves its head, and as the pulse passes each of the four hidden shapes (a document, a box, a coin and a
 * calendar), the shape lights for a moment, as in the drawing.
 *
 * Built to the World taste process (direction "blue water at midday, ten metres down"): one sun high on the left,
 * matching the hero's glow, so the light shafts lean the same way and the whale's back takes the light. The colours
 * are the site's two blues (app/globals.css, --accent and --accent-soft) and the hero's own ground, read at run time.
 * Plain three.js, loaded by WhaleCanvas.tsx only on a wide screen whose user allows motion; the SVG drawing is the
 * figure everywhere else.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  FogExp2,
  FrontSide,
  Group,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  SplineCurve,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

export type WhaleColours = { accent: string; soft: string; ground: string };

/** The site's two blues ("r g b" custom properties) and the colour of the ground the canvas sits on. */
export function readColours(el: Element): WhaleColours {
  const style = getComputedStyle(el);
  const rgb = (name: string) => `rgb(${style.getPropertyValue(name).trim().split(/\s+/).join(",")})`;
  let ground = "";
  for (let node = el.parentElement; node && !ground; node = node.parentElement) {
    const bg = getComputedStyle(node).backgroundColor;
    if (bg && bg !== "transparent" && !/,\s*0\)$/.test(bg)) ground = bg;
  }
  return { accent: rgb("--accent"), soft: rgb("--accent-soft"), ground: ground || "rgb(9,11,16)" };
}

type View = { position: [number, number, number]; target: [number, number, number]; fov: number };

/** The fixed views: `hero` is the one the page shows; the rest are for the browser check (World taste, step 4). */
export const WHALE_VIEWS: Record<"hero" | "wide" | "eye" | "away" | "motion", View> = {
  hero: { position: [2.6, -4.6, 22], target: [1.6, 1.4, -1], fov: 28 },
  wide: { position: [2, -1.5, 40], target: [2, 4.2, -2], fov: 34 },
  eye: { position: [3.4, -1.2, 7.5], target: [-1.2, -0.2, 1.4], fov: 42 },
  away: { position: [15, -1, 9], target: [-5, 0.6, 0], fov: 40 },
  motion: { position: [-8.5, -1.2, 10], target: [-9.5, -0.2, -1], fov: 40 },
};

// ── The whale, in metres: the body from the tail stock (x = X0) to the snout (x = X0 + LENGTH), facing +x ───────────
const LENGTH = 13;
const X0 = -LENGTH / 2;
/** [s, upper, lower, half-width], s from the tail stock (0) to the snout (1): a flat head, a deep rounded throat and
 *  the widest girth a little ahead of the middle, as a humpback is from the side and from above. */
const PROFILE: [number, number, number, number][] = [
  [0, 0.3, 0.3, 0.13],
  [0.08, 0.42, 0.45, 0.22],
  [0.2, 0.72, 0.8, 0.55],
  [0.35, 1.12, 1.26, 1.06],
  [0.5, 1.3, 1.56, 1.38],
  [0.62, 1.24, 1.66, 1.44],
  [0.74, 1.02, 1.58, 1.34],
  [0.85, 0.68, 1.24, 1.04],
  [0.93, 0.42, 0.86, 0.74],
  [0.98, 0.18, 0.44, 0.4],
  [1, 0.03, 0.06, 0.06],
];
const DORSAL_S = 0.31;
/** The swim: a wave that runs to the tail, nothing at the head and the most at the flukes. */
const AMP = 0.5;
const OMEGA = (Math.PI * 2) / 3.2;
const K = (Math.PI * 2) / (LENGTH * 1.25);
const waveAmp = (x: number) => AMP * Math.pow(1 - Math.min(1, Math.max(0, (x - X0) / LENGTH)), 2.2);
const waveY = (x: number, t: number) => waveAmp(x) * Math.sin(t * OMEGA + x * K);
const WAVE_GLSL = `
uniform float uTime;
float waveY(float x) {
  float u = clamp((x - (${X0.toFixed(3)})) / ${LENGTH.toFixed(3)}, 0.0, 1.0);
  return ${AMP.toFixed(3)} * pow(1.0 - u, 2.2) * sin(uTime * ${OMEGA.toFixed(5)} + x * ${K.toFixed(5)});
}
`;

/** The profile as smooth curves, sampled once; `station(s)` reads them. */
const STATION = (() => {
  const curves = [1, 2, 3].map((i) => new SplineCurve(PROFILE.map((p) => new Vector2(p[0], p[i]))).getPoints(600));
  return (s: number): [number, number, number] =>
    curves.map((pts) => {
      let i = 1;
      while (i < pts.length - 1 && pts[i].x < s) i++;
      const a = pts[i - 1];
      const b = pts[i];
      return a.y + ((b.y - a.y) * (s - a.x)) / (b.x - a.x || 1);
    }) as [number, number, number];
})();

/** A point on the skin at length `s` and angle `a` round the body (0 on the back, PI under the belly, +PI/2 on the
 *  right flank, which faces +z). */
function skin(s: number, a: number, out = new Vector3()) {
  const [up, low, half] = STATION(Math.min(1, Math.max(0, s)));
  const c = Math.cos(a);
  const n = Math.sin(a);
  const round = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / 2.3);
  const dorsal = 0.34 * Math.exp(-(((s - DORSAL_S) / 0.032) ** 2)) * Math.pow(Math.max(0, c), 14);
  return out.set(X0 + LENGTH * s, c > 0 ? round(c) * up + dorsal : round(c) * low, round(n) * half);
}

/** A seeded random, so the scene is the same every time. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bodyGeometry(back: Color, belly: Color) {
  const U = 150;
  const V = 64;
  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  const p = new Vector3();
  const c = new Color();
  for (let i = 0; i <= U; i++) {
    const s = i / U;
    for (let j = 0; j < V; j++) {
      const a = (j / V) * Math.PI * 2;
      skin(s, a, p);
      pos.push(p.x, p.y, p.z);
      // The pale throat and belly, its edge wavering as a humpback's does, darker towards the tail.
      const mottle = 0.12 * Math.sin(s * 53 + a * 7) * Math.sin(s * 31 - a * 11);
      const pale = smooth(-0.15, -0.7, Math.cos(a) + mottle) * (0.45 + 0.55 * smooth(0.3, 0.7, s));
      c.copy(back).lerp(belly, pale);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const a = i * V + j;
      const b = i * V + ((j + 1) % V);
      index.push(a, a + V, b, b, a + V, b + V);
    }
  }
  // Close both ends with a fan round a centre point.
  for (const [ring, s, flip] of [
    [0, 0, true],
    [U, 1.004, false],
  ] as const) {
    const centre = pos.length / 3;
    const [up, low] = STATION(Math.min(s, 1));
    pos.push(X0 + LENGTH * s, (up - low) / 2, 0);
    col.push(back.r, back.g, back.b);
    for (let j = 0; j < V; j++) {
      const a = ring * V + j;
      const b = ring * V + ((j + 1) % V);
      if (flip) index.push(centre, b, a);
      else index.push(centre, a, b);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** The throat grooves, the line of the mouth on each side: lines a hair outside the skin. */
function grooveGeometry() {
  const pts: number[] = [];
  const p = new Vector3();
  const q = new Vector3();
  const line = (s0: number, s1: number, a: (s: number) => number, steps = 48) => {
    for (let k = 0; k < steps; k++) {
      const sa = s0 + ((s1 - s0) * k) / steps;
      const sb = s0 + ((s1 - s0) * (k + 1)) / steps;
      skin(sa, a(sa), p);
      p.set(p.x, p.y * 1.012, p.z * 1.012);
      skin(sb, a(sb), q);
      q.set(q.x, q.y * 1.012, q.z * 1.012);
      pts.push(p.x, p.y, p.z, q.x, q.y, q.z);
    }
  };
  for (let g = -7; g <= 7; g++) {
    const a = Math.PI + g * 0.13;
    line(0.985 - Math.abs(g) * 0.004, 0.56 + Math.abs(g) * 0.012, () => a);
  }
  for (const side of [1, -1]) line(0.995, 0.8, (s) => side * (Math.PI / 2 + 0.32 - (0.995 - s) * 0.6), 24);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pts, 3));
  return g;
}

/** The flukes in their own frame: span along z, trailing edge to -x, root at the origin. */
function flukeGeometry(top: Color, under: Color) {
  const half: Vector2[] = [];
  half.push(new Vector2(0, 0.2));
  for (let k = 1; k <= 16; k++) {
    const t = k / 16;
    // The leading edge sweeps back to a pointed tip.
    half.push(new Vector2(-1.3 * t * t - 0.05 * t, 0.2 + 2.1 * Math.sin((t * Math.PI) / 2)));
  }
  half.push(new Vector2(-1.5, 2.2));
  for (let k = 1; k <= 18; k++) {
    const t = k / 18;
    // The trailing edge back to the notch, ragged as a humpback's is.
    const ragged = k % 2 ? 0.05 : -0.03;
    half.push(new Vector2(-1.5 + 0.62 * t + ragged * (1 - t), 2.2 * (1 - t) ** 1.15 + 0.06));
  }
  half.push(new Vector2(-0.74, 0));
  const outline = [...half, ...half.slice(0, -1).reverse().map((v) => new Vector2(v.x, -v.y))];
  const g = new ExtrudeGeometry(new Shape(outline), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.04);
  g.rotateX(-Math.PI / 2);
  return twoTone(g, top, under, 1);
}

/** A flipper in its own frame: length along +x (about a third of the body, as a humpback's), leading edge +y. */
function finGeometry(top: Color, under: Color) {
  const n = 40;
  const trail: Vector2[] = [];
  const lead: Vector2[] = [];
  for (let k = 0; k <= n; k++) {
    const x = (4.3 * k) / n;
    const u = x / 4.45;
    // The knobs along the leading edge: the humpback's own.
    const knob = 0.05 * Math.abs(Math.sin(x * Math.PI * 2.3)) * (1 - u);
    lead.push(new Vector2(x, 0.46 * Math.pow(1 - u, 0.55) + knob));
    trail.push(new Vector2(x, -0.4 * Math.pow(1 - u, 1.1) - 0.1 * Math.sin(u * Math.PI)));
  }
  const outline = [...trail, new Vector2(4.42, 0.02), ...lead.reverse()];
  const g = new ExtrudeGeometry(new Shape(outline), {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.03);
  return twoTone(g, top, under, 2);
}

/** Colours a thin part by which way each face looks: `under` on the side facing -axis. */
function twoTone(g: BufferGeometry, top: Color, under: Color, axis: 1 | 2) {
  const normals = g.getAttribute("normal");
  const col: number[] = [];
  const c = new Color();
  for (let i = 0; i < normals.count; i++) {
    const n = axis === 1 ? normals.getY(i) : normals.getZ(i);
    c.copy(top).lerp(under, smooth(0.3, -0.3, n));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}

/** The skin: lit, its vertex colours, and a rim of the light blue where it turns from the eye, as the drawing's
 *  outline. `swim` bends it with the body's wave. */
function skinMaterial(rim: Color, swim: boolean, uniforms: { uTime: { value: number } }) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: swim ? FrontSide : DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uRim = { value: rim };
    if (swim) {
      shader.vertexShader = WAVE_GLSL + shader.vertexShader;
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
          {
            float slope = (waveY(position.x + 0.05) - waveY(position.x - 0.05)) / 0.1;
            objectNormal = normalize(vec3(objectNormal.x - slope * objectNormal.y, objectNormal.y + slope * objectNormal.x, objectNormal.z));
          }`,
        )
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y += waveY(position.x);");
    }
    shader.fragmentShader = "uniform vec3 uRim;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
      totalEmissiveRadiance += uRim * rim * 1.4;`,
    );
  };
  m.customProgramCacheKey = () => (swim ? "whale-skin-swim" : "whale-skin-part");
  return m;
}

/** A line material that bends with the body, for the grooves. */
function swimLines(material: Material, uniforms: { uTime: { value: number } }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = (WAVE_GLSL + shader.vertexShader).replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.y += waveY(position.x);",
    );
  };
  material.customProgramCacheKey = () => "whale-grooves";
  return material;
}

/** A soft round dot and a light shaft, drawn on a canvas so nothing is fetched. */
function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.5, "rgba(255,255,255,0.35)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function shaftTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  const img = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) {
    const down = 1 - y / 255;
    for (let x = 0; x < 64; x++) {
      const across = Math.exp(-(((x - 31.5) / 14) ** 2));
      const v = Math.round(255 * across * Math.pow(down, 1.6));
      const i = (y * 64 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = v;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

type Hidden = { group: Group; line: LineBasicMaterial; fill: MeshBasicMaterial; home: Vector3; spin: number };

/** The hidden shapes in line, as the drawing has them: each a few edges and a faint face. */
function hiddenShapes(colour: Color, fillColour: Color) {
  const make = (solid: BufferGeometry, extra: number[], home: [number, number, number], spin: number): Hidden => {
    const line = new LineBasicMaterial({ color: colour, transparent: true, opacity: 0.1, depthWrite: false });
    const fill = new MeshBasicMaterial({ color: fillColour, transparent: true, opacity: 0.02, depthWrite: false, side: DoubleSide });
    const edges = new EdgesGeometry(solid, 25);
    const marks = new BufferGeometry();
    marks.setAttribute("position", new Float32BufferAttribute(extra, 3));
    const group = new Group();
    group.add(new LineSegments(edges, line), new LineSegments(marks, line), new Mesh(solid, fill));
    group.position.set(...home);
    return { group, line, fill, home: new Vector3(...home), spin };
  };
  const seg = (pts: [number, number][], z: number, scale = 1) =>
    pts.flatMap(([x, y], i) => (i % 2 ? [] : [x * scale, y * scale, z, pts[i + 1][0] * scale, pts[i + 1][1] * scale, z]));

  // The coin's rupee sign, from the drawing's own strokes (Whale.tsx), its cubic sampled.
  const rupee: [number, number][] = [[-15, -15], [15, -15], [-15, -4], [15, -4]];
  let prev: [number, number] = [-15, -15];
  for (let k = 1; k <= 12; k++) {
    const t = k / 12;
    const m = 1 - t;
    const x = m * m * m * -15 + 3 * m * m * t * 7 + 3 * m * t * t * 7 + t * t * t * -15;
    const y = m * m * m * -15 + 3 * m * m * t * -15 + 3 * m * t * t * 7 + t * t * t * 7;
    rupee.push(prev, [x, y]);
    prev = [x, y];
  }
  rupee.push([-15, 7], [11, 29]);
  const glyph = rupee.map(([x, y]) => [x / 38, -y / 38] as [number, number]);
  const coin = new CylinderGeometry(1, 1, 0.16, 48);
  coin.rotateX(Math.PI / 2);

  const ring = (cx: number, cy: number, r: number, z: number) => {
    const out: [number, number][] = [];
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      const b = ((k + 1) / 20) * Math.PI * 2;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * Math.cos(b), cy + r * Math.sin(b)]);
    }
    return seg(out, z);
  };

  return [
    make(new BoxGeometry(1.5, 2, 0.05), seg([[-0.5, 0.45], [0.5, 0.45], [-0.5, 0.05], [0.5, 0.05], [-0.5, -0.35], [0.15, -0.35]], 0.03), [4.8, 2.2, -1], 0.35),
    make(new BoxGeometry(1.7, 1.3, 1.7), [-0.85, 0.65, 0, 0.85, 0.65, 0, 0.85, 0.65, 0, 0.85, -0.2, 0], [8.6, -1.6, -3.2], -0.28),
    make(coin, seg(glyph, 0.09), [12, 1.6, -1.6], 0.42),
    make(
      new BoxGeometry(1.8, 1.6, 0.2),
      [...seg([[-0.9, 0.35], [0.9, 0.35], [-0.45, 0.62], [-0.45, 1.0], [0.45, 0.62], [0.45, 1.0]], 0.1), ...ring(-0.35, -0.3, 0.12, 0.1)],
      [15.4, -0.4, -4.6],
      -0.22,
    ),
  ];
}

/** The pulse: a sphere seen only at its edge, so it reads as a ring wherever it is, and only ahead of the head. */
function pulseMaterial(colour: Color) {
  return new ShaderMaterial({
    uniforms: { uColor: { value: colour }, uOpacity: { value: 0 }, uOrigin: { value: new Vector3() }, uRadius: { value: 1 } },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        vec4 mv = viewMatrix * w;
        vView = -mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform vec3 uOrigin;
      uniform float uRadius;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vWorld;
      void main() {
        float edge = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 14.0);
        float ahead = smoothstep(-0.1, 0.35, (vWorld.x - uOrigin.x) / uRadius);
        gl_FragColor = vec4(uColor, edge * ahead * uOpacity);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
}

/** The open water all round: a sphere seen from inside, lighter upwards and towards the sun. */
function seaMaterial(surface: Color, level: Color, deep: Color, sun: Vector3) {
  return new ShaderMaterial({
    uniforms: { uSurface: { value: surface }, uLevel: { value: level }, uDeep: { value: deep }, uSun: { value: sun } },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uSurface;
      uniform vec3 uLevel;
      uniform vec3 uDeep;
      uniform vec3 uSun;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        vec3 c = mix(uDeep, uLevel, smoothstep(-0.75, 0.05, d.y));
        c = mix(c, uSurface, smoothstep(0.0, 0.85, d.y));
        c += uSurface * 0.45 * pow(max(dot(d, uSun), 0.0), 5.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: BackSide,
    depthWrite: false,
  });
}

const CYCLE = 6;
const REACH = 20;

export function mountWhale(canvas: HTMLCanvasElement, { colours, onFirstFrame }: { colours: WhaleColours; onFirstFrame?: () => void }) {
  const accent = new Color(colours.accent);
  const soft = new Color(colours.soft);
  const ground = new Color(colours.ground);
  const white = new Color(1, 1, 1);
  const light = soft.clone().lerp(white, 0.5);
  const back = accent.clone().lerp(ground, 0.55);
  const belly = soft.clone().lerp(accent, 0.35);
  // The water: brighter towards the surface and the sun, the fog's colour at eye level, near the hero's ground below.
  const water = accent.clone().lerp(ground, 0.6);
  const surface = accent.clone().lerp(soft, 0.3);
  const deep = ground.clone().lerp(accent, 0.1);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  scene.fog = new FogExp2(water, 0.02);

  // One sun, high on the left: the hero's glow is there, so the shafts and the light on the back agree with it.
  const sun = new DirectionalLight(light, 3.2);
  sun.position.set(-8, 16, 7);
  scene.add(sun, new HemisphereLight(soft.clone().lerp(accent, 0.4), ground, 1.25));

  const sea = new Mesh(new SphereGeometry(140, 32, 16), seaMaterial(surface, water, deep, sun.position.clone().normalize()));
  sea.renderOrder = -1;
  scene.add(sea);

  const uniforms = { uTime: { value: 0 } };
  const skinSwim = skinMaterial(soft.clone().multiplyScalar(0.55), true, uniforms);
  const skinPart = skinMaterial(soft.clone().multiplyScalar(0.55), false, uniforms);
  const grooveLine = swimLines(new LineBasicMaterial({ color: soft, transparent: true, opacity: 0.55 }), uniforms);

  const whale = new Group();
  whale.position.set(-4.8, 0, 0);
  whale.rotation.set(-0.28, -0.3, 0.06);
  scene.add(whale);
  const body = new Mesh(bodyGeometry(back, belly), skinSwim);
  whale.add(body, new LineSegments(grooveGeometry(), grooveLine));

  // The knobs on the head and the jaw: rows of small pale dots, as the drawing has them (Whale.tsx, KNOBS).
  const knobs: [number, number, number][] = [];
  const bumps = seeded(7);
  for (const [a, from, n] of [[0, 0.84, 9], [0.3, 0.86, 7], [-0.3, 0.86, 7], [0.56, 0.9, 4], [-0.56, 0.9, 4]] as const)
    for (let k = 0; k < n; k++) knobs.push([from + k * 0.017 + bumps() * 0.006, a + (bumps() - 0.5) * 0.08, 0.026 + bumps() * 0.012]);
  for (const side of [1, -1]) for (let k = 0; k < 4; k++) knobs.push([0.93 + k * 0.016, side * (Math.PI / 2 + 0.5), 0.026]);
  const knobMat = new MeshBasicMaterial({ color: soft, transparent: true, opacity: 0.8 });
  const knob = new InstancedMesh(new SphereGeometry(1, 8, 6), knobMat, knobs.length);
  const o = new Object3D();
  knobs.forEach(([s, a, r], i) => {
    skin(s, a, o.position);
    o.scale.setScalar(r);
    o.updateMatrix();
    knob.setMatrixAt(i, o.matrix);
  });
  whale.add(knob);
  const eyeMat = new MeshBasicMaterial({ color: light });
  for (const side of [1, -1]) {
    const eye = new Mesh(new SphereGeometry(0.06, 10, 8), eyeMat);
    skin(0.79, side * (Math.PI / 2 + 0.04), eye.position);
    eye.position.z *= 1.01;
    whale.add(eye);
  }

  const fluke = new Mesh(flukeGeometry(back, belly), skinPart);
  const flukePivot = new Group();
  flukePivot.position.x = X0 + 0.04;
  flukePivot.add(fluke);
  whale.add(flukePivot);

  const finGeo = finGeometry(back.clone().lerp(belly, 0.5), belly.clone().lerp(white, 0.15));
  const fins = [1, -1].map((side) => {
    const mirror = new Group();
    mirror.scale.z = side;
    const outer = new Group();
    skin(0.665, Math.PI / 2 + 0.75, outer.position).multiplyScalar(0.94);
    const middle = new Group();
    middle.rotation.y = -Math.PI / 2 - 0.72;
    const fin = new Mesh(finGeo, skinPart);
    // The near flipper turns its pale underside to the hero's camera, as in the photographs; the far one lies flatter.
    fin.rotation.x = side > 0 ? 0.6 : -Math.PI / 2 + 0.12;
    middle.add(fin);
    outer.add(middle);
    mirror.add(outer);
    whale.add(mirror);
    return outer;
  });

  // ── The hidden shapes and the pulses ───────────────────────────────────────────────────────────────────────────
  const hidden = hiddenShapes(light, accent);
  for (const h of hidden) scene.add(h.group);
  const pulseGeo = new SphereGeometry(1, 72, 36);
  const pulses = [0, 0.45].map((delay) => {
    const material = pulseMaterial(soft);
    const mesh = new Mesh(pulseGeo, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { delay, mesh, material };
  });

  // ── The water: falling light and drifting specks, near, middle and far ─────────────────────────────────────────
  const shaftTex = shaftTexture();
  const random = seeded(23);
  const shafts = Array.from({ length: 9 }, (_, i) => {
    const m = new MeshBasicMaterial({
      map: shaftTex,
      color: soft,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    const g = new PlaneGeometry(1.4 + random() * 2.6, 34);
    g.translate(0, -17, 0);
    const mesh = new Mesh(g, m);
    const x = -16 + i * 4.4 + random() * 2;
    mesh.position.set(x, 13, -12 + random() * 9);
    mesh.rotation.z = 0.24 + random() * 0.05;
    scene.add(mesh);
    return { mesh, m, x, base: 0.08 + random() * 0.09, phase: random() * 6 };
  });

  const SPECKS = 900;
  const box = { x0: -24, x1: 26, y0: -9, y1: 10, z0: -18, z1: 16 };
  const speckPos = new Float32Array(SPECKS * 3);
  for (let i = 0; i < SPECKS; i++) {
    speckPos[i * 3] = box.x0 + random() * (box.x1 - box.x0);
    speckPos[i * 3 + 1] = box.y0 + random() * (box.y1 - box.y0);
    speckPos[i * 3 + 2] = box.z0 + random() * (box.z1 - box.z0);
  }
  const speckGeo = new BufferGeometry();
  const speckAttr = new Float32BufferAttribute(speckPos, 3);
  speckGeo.setAttribute("position", speckAttr);
  const dot = dotTexture();
  const speckMat = new PointsMaterial({ map: dot, color: soft, size: 0.12, transparent: true, opacity: 0.6, depthWrite: false });
  const specks = new Points(speckGeo, speckMat);
  specks.frustumCulled = false;
  scene.add(specks);

  // ── Camera and time ─────────────────────────────────────────────────────────────────────────────────────────────
  const camera = new PerspectiveCamera(WHALE_VIEWS.hero.fov, 1, 0.3, 300);
  const setView = (v: View) => {
    camera.position.set(...v.position);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(...v.target);
  };
  setView(WHALE_VIEWS.hero);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const head = new Vector3();
  const snout = new Vector3(X0 + LENGTH + 0.1, -0.1, 0);
  let timeScale = 1;
  let t = 2.2;
  let last = performance.now();
  let lastSpecks = t;

  const frame = () => {
    uniforms.uTime.value = t;
    sea.position.copy(camera.position);
    whale.position.y = 0.3 * Math.sin(t * 0.45);
    whale.rotation.z = 0.06 + 0.035 * Math.sin(t * 0.45 + 1.2);
    // The flukes ride the end of the wave and tip a little further than the stock.
    const xs = flukePivot.position.x;
    flukePivot.position.y = waveY(xs, t);
    flukePivot.rotation.z = Math.atan((waveY(xs + 0.05, t) - waveY(xs - 0.05, t)) / 0.1) * 1.35;
    fins.forEach((fin, i) => (fin.rotation.x = 0.85 + 0.1 * Math.sin(t * OMEGA * 0.5 + i * 0.4)));

    whale.updateMatrixWorld();
    head.copy(snout).applyMatrix4(whale.matrixWorld);
    const now = ((t % CYCLE) + CYCLE) % CYCLE;
    for (const p of pulses) {
      const u = ((((t - p.delay) % CYCLE) + CYCLE) % CYCLE) / CYCLE;
      const r = REACH * (0.04 + 0.96 * u);
      p.mesh.position.copy(head);
      p.mesh.scale.setScalar(r);
      p.material.uniforms.uOrigin.value.copy(head);
      p.material.uniforms.uRadius.value = r;
      // The drawing's fade: up fast, then out (app/globals.css, dl-fade).
      const fade = u < 0.06 ? u / 0.06 : u < 0.7 ? 1 - ((u - 0.06) / 0.64) * 0.76 : 0.24 * (1 - (u - 0.7) / 0.3);
      p.material.uniforms.uOpacity.value = 0.8 * fade * (p.delay ? 0.55 : 1);
    }
    for (const h of hidden) {
      h.group.position.set(h.home.x, h.home.y + 0.18 * Math.sin(t * 0.5 + h.home.x), h.home.z);
      h.group.rotation.set(0.12 * Math.sin(t * 0.3 + h.home.y), h.spin + 0.25 * Math.sin(t * 0.2 + h.home.x), 0);
      // Lit as the first pulse reaches it, then back to almost nothing (dl-reveal).
      const hit = ((h.group.position.distanceTo(head) / REACH - 0.04) / 0.96) * CYCLE;
      const since = (((now - hit) % CYCLE) + CYCLE) % CYCLE;
      const lit = since < 2.7 ? (1 - since / 2.7) ** 2 : 0;
      h.line.opacity = 0.12 + 0.83 * lit;
      h.fill.opacity = 0.02 + 0.1 * lit;
    }
    for (const s of shafts) {
      s.m.opacity = s.base * (0.7 + 0.3 * Math.sin(t * 0.35 + s.phase));
      s.mesh.position.x = s.x + 0.4 * Math.sin(t * 0.12 + s.phase);
    }
    // The water runs past the swimming whale, and the specks sink a little.
    const dt = t - lastSpecks;
    lastSpecks = t;
    for (let i = 0; i < SPECKS; i++) {
      let x = speckPos[i * 3] - dt * 0.55;
      let y = speckPos[i * 3 + 1] - dt * 0.05;
      if (x < box.x0) x += box.x1 - box.x0;
      if (y < box.y0) y += box.y1 - box.y0;
      speckPos[i * 3] = x;
      speckPos[i * 3 + 1] = y;
    }
    speckAttr.needsUpdate = true;
    renderer.render(scene, camera);
  };

  let raf = 0;
  let visible = true;
  const loop = (stamp: number) => {
    t += Math.min((stamp - last) / 1000, 0.1) * timeScale;
    last = stamp;
    frame();
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  });
  const sized = new ResizeObserver(() => {
    resize();
    frame();
  });

  frame();
  onFirstFrame?.();
  sized.observe(canvas);
  seen.observe(canvas);

  return {
    camera,
    /** Moves to a fixed view and draws it (the browser check). */
    show(name: keyof typeof WHALE_VIEWS) {
      setView(WHALE_VIEWS[name]);
      frame();
    },
    setTimeScale(s: number) {
      timeScale = s;
    },
    /** Sets the clock and draws (the browser check's stills). */
    at(seconds: number) {
      t = seconds;
      lastSpecks = seconds;
      frame();
    },
    destroy() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof LineSegments || node instanceof Points) {
          node.geometry.dispose();
          const m = node.material as Material | Material[];
          for (const each of Array.isArray(m) ? m : [m]) each.dispose();
        }
      });
      for (const tex of [shaftTex, dot]) tex.dispose();
      renderer.dispose();
    },
  };
}
