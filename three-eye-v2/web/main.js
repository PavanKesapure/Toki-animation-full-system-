// Three.js 3D eye v2 — explanation insert (front blink / orbit wiper /
// explode tear-film layers / merge). Deterministic: every visual is a pure
// function of time t. See ../README.md for the config + render API.
import * as THREE from 'three';

const W = 1920, H = 1080;

// ---------------- config (override via window.setConfig / render.mjs) ----
const DEFAULT_CONFIG = {
  fps: 30,
  segments: { front: 3.2, wiper: 3.6, explode: 4.6, merge: 3.4 }, // seconds
  show: { title: false, badge: false, corneaLabel: true, finalLabel: true },
  title: { t: 'THE 3D EYE', s: 'Why blinking keeps your eyes wet' },
  badge: '3D INSERT',
  skinTone: '#e0a678',
  labels: {
    lid:    { t: 'Eyelid = wiper',   s: 'spreads the tear film' },
    oil:    { t: 'Oil layer',        s: 'stops evaporation',   chip: '1' },
    water:  { t: 'Water layer',      s: 'oxygen + nutrients',  chip: '2' },
    mucin:  { t: 'Mucin layer',      s: 'grips the cornea',    chip: '3' },
    cornea: { t: 'Cornea',           s: 'clear window of the eye' },
    final:  { t: 'Blink = fresh tear film', s: 'every 3–4 seconds' },
  },
};
let CFG = structuredClone(DEFAULT_CONFIG);
function mergeCfg(dst, src) {
  for (const k in src) {
    if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]))
      mergeCfg(dst[k] ??= {}, src[k]);
    else dst[k] = src[k];
  }
  return dst;
}

// ---------------- helpers --------------------------------------------------
const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smoother = v => { v = clamp01(v); return v * v * v * (v * (v * 6 - 15) + 10); };
const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => smoother((t - a) / (b - a));
const gauss = (x, s) => Math.exp(-(x * x) / (s * s));
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// blink profile: fast close, optional hold, slower open
function blinkAt(t, start, dur, hold = 0.12) {
  const k = (t - start) / dur;
  if (k < 0 || k > 1) return 0;
  const c = 0.34, o = c + hold;
  if (k < c) return smoother(k / c);
  if (k < o) return 1;
  return 1 - smoother((k - o) / (1 - o));
}

// ---------------- renderer / scene ----------------------------------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.10;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 60);

scene.add(new THREE.HemisphereLight(0xfff1de, 0x35264e, 0.85));
const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(3.2, 4.2, 5.5); scene.add(key);
const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55); fill.position.set(-4, 0.5, 4.5); scene.add(fill);
const rim = new THREE.DirectionalLight(0x6fb7ff, 1.1); rim.position.set(-5, 2.4, -2.5); scene.add(rim);
const warm = new THREE.DirectionalLight(0xffb84d, 0.5); warm.position.set(4.5, -2.6, 2.8); scene.add(warm);

const rig = new THREE.Group(); scene.add(rig);       // whole insert (shifts for labels)
const face = new THREE.Group(); rig.add(face);       // socket mask, lids, brow (no gaze)
const ball = new THREE.Group(); rig.add(ball);       // eyeball (gaze rotation)

// ---------------- procedural textures --------------------------------------
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

function scleraTexture() {
  const [c, x] = makeCanvas(1024, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#e6e0d2'); g.addColorStop(0.5, '#f8f4ec'); g.addColorStop(1, '#e0dacb');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  // warm tint toward canthi (u edges), cool shadow ring near limbus (u=0.25 front)
  for (const ex of [0, 1024]) {
    const rg = x.createRadialGradient(ex, 256, 10, ex, 256, 330);
    rg.addColorStop(0, 'rgba(214,140,110,.34)'); rg.addColorStop(1, 'rgba(214,140,110,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 1024, 512);
  }
  for (let i = 0; i < 30; i++) {
    const fromLeft = rnd() < 0.5;
    let px = fromLeft ? rnd() * 80 : 944 + rnd() * 80, py = 80 + rnd() * 352;
    const tx = 256 + (rnd() - 0.5) * 210, ty = 256 + (rnd() - 0.5) * 220;
    x.strokeStyle = `rgba(${165 + rnd() * 65 | 0},${42 + rnd() * 34 | 0},${42 + rnd() * 30 | 0},${0.08 + rnd() * 0.20})`;
    x.lineWidth = 0.6 + rnd() * 1.4; x.beginPath(); x.moveTo(px, py);
    for (let s = 0; s < 11; s++) {
      px += (tx - px) / (11 - s) + (rnd() - 0.5) * 15;
      py += (ty - py) / (11 - s) + (rnd() - 0.5) * 15;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function irisTexture() {
  const S = 1024, [c, x] = makeCanvas(S, S), cx = S / 2, cy = S / 2;
  const g = x.createRadialGradient(cx, cy, 50, cx, cy, 512);
  g.addColorStop(0, '#4a2a0c'); g.addColorStop(0.32, '#7c4a14'); g.addColorStop(0.58, '#a86e22');
  g.addColorStop(0.82, '#8a571a'); g.addColorStop(0.96, '#3f250a'); g.addColorStop(1, '#241304');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 512, 0, 7); x.fill();
  for (let i = 0; i < 3200; i++) {
    const a = rnd() * Math.PI * 2, r0 = 105 + rnd() * 100, r1 = r0 + 80 + rnd() * 280;
    x.strokeStyle = `hsla(${26 + rnd() * 24},${60 + rnd() * 32}%,${20 + rnd() * 44}%,${0.22 + rnd() * 0.55})`;
    x.lineWidth = 1 + rnd() * 3.4;
    const bend = (rnd() - 0.5) * 0.16;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    x.quadraticCurveTo(cx + Math.cos(a + bend) * (r0 + r1) / 2, cy + Math.sin(a + bend) * (r0 + r1) / 2,
      cx + Math.cos(a + bend * 1.6) * Math.min(r1, 500), cy + Math.sin(a + bend * 1.6) * Math.min(r1, 500));
    x.stroke();
  }
  x.strokeStyle = 'rgba(40,22,4,.8)'; x.lineWidth = 30;
  x.beginPath(); x.arc(cx, cy, 232, 0, 7); x.stroke();                    // collarette
  x.strokeStyle = 'rgba(255,208,128,.55)'; x.lineWidth = 8;
  x.beginPath(); x.arc(cx, cy, 254, 0, 7); x.stroke();
  for (let i = 0; i < 150; i++) {                                          // crypts
    const a = rnd() * Math.PI * 2, r = 265 + rnd() * 200;
    x.fillStyle = `rgba(36,20,4,${0.14 + rnd() * 0.3})`;
    x.beginPath(); x.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4 + rnd() * 14, 2 + rnd() * 6, a, 0, 7); x.fill();
  }
  x.strokeStyle = 'rgba(20,12,3,.95)'; x.lineWidth = 34;                  // limbal ring
  x.beginPath(); x.arc(cx, cy, 494, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function skinTexture() {
  const [c, x] = makeCanvas(512, 512);
  x.fillStyle = '#f2e2d4'; x.fillRect(0, 0, 512, 512); // near-white: vertex colour carries the tone
  for (let i = 0; i < 14000; i++) {
    const v = 215 + rnd() * 40 | 0;
    x.fillStyle = `rgba(${v},${v - 18 - rnd() * 22 | 0},${v - 42 - rnd() * 26 | 0},${0.05 + rnd() * 0.13})`;
    x.fillRect(rnd() * 512, rnd() * 512, 1.5 + rnd() * 4, 1.5 + rnd() * 4);
  }
  for (let i = 0; i < 1300; i++) { // pores
    x.fillStyle = `rgba(150,100,72,${0.03 + rnd() * 0.06})`;
    x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 0.6 + rnd() * 1.3, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function glowTexture() {
  const [c, x] = makeCanvas(256, 256);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.32, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const skinTex = skinTexture(), glowTex = glowTexture();
const skinBase = () => new THREE.Color(CFG.skinTone);

// ---------------- eyeball ---------------------------------------------------
// sclera with a front opening where the iris sits recessed behind the cornea
const scleraGeo = new THREE.SphereGeometry(1, 88, 60, 0, Math.PI * 2, Math.asin(0.44), Math.PI - Math.asin(0.44));
scleraGeo.rotateX(Math.PI / 2);
const sclera = new THREE.Mesh(scleraGeo, new THREE.MeshStandardMaterial({
  map: scleraTexture(), color: 0xf2e7d8, roughness: 0.30 }));
sclera.scale.set(1, 0.985, 1.02); ball.add(sclera);
const seal = new THREE.Mesh(new THREE.CircleGeometry(0.45, 64),
  new THREE.MeshStandardMaterial({ color: 0x2e1c10, roughness: 0.8 }));
seal.position.z = 0.826; ball.add(seal);

// iris: shallow cone from limbus (z .895) down to pupil edge (z .845) = real depth
{
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10, r = lerp(0.152, 0.448, k);
    pts.push(new THREE.Vector2(r, 0.845 + 0.05 * Math.pow(k, 1.6)));
  }
  const g = new THREE.LatheGeometry(pts, 96); g.rotateX(Math.PI / 2);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, pos.getX(i) / 0.896 + 0.5, pos.getY(i) / 0.896 + 0.5);
  const iris = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    map: irisTexture(), roughness: 0.42, side: THREE.DoubleSide }));
  ball.add(iris);
}
const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.156, 64),
  new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.08 }));
pupil.position.z = 0.846; ball.add(pupil);
const pupilRim = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.010, 10, 64),
  new THREE.MeshStandardMaterial({ color: 0x1c0f04, roughness: 0.5 }));
pupilRim.position.z = 0.847; ball.add(pupilRim);

// cornea: bulging clear dome (apex z=1.10, rim r=.462 z=.894)
const CORNEA = { R: 0.62, cz: 0.44, cap: 0.84 };
function capGeo(R, cap, w = 80, h = 40) {
  const g = new THREE.SphereGeometry(R, w, h, 0, Math.PI * 2, 0, cap);
  g.rotateX(Math.PI / 2); return g;
}
const cornea = new THREE.Mesh(capGeo(CORNEA.R, CORNEA.cap), new THREE.MeshPhysicalMaterial({
  color: 0xd6ecff, transparent: true, opacity: 0.13, roughness: 0.03, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.35, iridescenceIOR: 1.3,
  depthWrite: false, side: THREE.DoubleSide }));
cornea.position.z = CORNEA.cz; cornea.renderOrder = 6; ball.add(cornea);
const corneaRim = new THREE.Mesh(new THREE.TorusGeometry(0.462, 0.009, 10, 96),
  new THREE.MeshPhysicalMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.4,
    roughness: 0.1, clearcoat: 1, depthWrite: false }));
corneaRim.position.z = 0.858; corneaRim.renderOrder = 6; ball.add(corneaRim);

// tear-film shell over cornea + front sclera (iridescent fresnel shader)
const tearUniforms = { uGlow: { value: 0.3 }, uSweep: { value: -2 }, uTime: { value: 0 }, uFade: { value: 1 } };
const tear = new THREE.Mesh(capGeo(1.016, 0.98), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  uniforms: tearUniforms,
  vertexShader: `varying vec3 vN; varying vec3 vW; varying vec3 vL;
    void main(){ vN = normalize(mat3(modelMatrix) * normal); vL = position;
      vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vW; varying vec3 vL;
    uniform float uGlow; uniform float uSweep; uniform float uTime; uniform float uFade;
    void main(){
      vec3 V = normalize(cameraPosition - vW);
      float fr = pow(1.0 - abs(dot(V, normalize(vN))), 2.6);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fr * 1.7 + vec3(0.0, 0.33, 0.67)));
      float ang = atan(vL.y, vL.x);
      float streak = 0.5 + 0.5 * sin(ang * 26.0 + uTime * 0.8 + sin(vL.z * 9.0) * 1.5);
      float band = smoothstep(0.17, 0.0, abs(vL.x - uSweep)) * 0.85;
      float a = (fr * (0.30 + uGlow * 0.8) * (0.82 + 0.18 * streak) + band) * uFade;
      gl_FragColor = vec4(mix(vec3(0.55,0.8,1.0), irid, 0.72), a * 0.8);
    }` }));
tear.renderOrder = 7; ball.add(tear);

// catchlights (fake softbox reflections riding on the cornea)
function catchlight(x, y, z, s, o) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.position.set(x, y, z); sp.scale.set(s, s * 1.25, 1); sp.renderOrder = 10; ball.add(sp); return sp;
}
const cl1 = catchlight(-0.23, 0.27, 1.03, 0.24, 0.85);
const cl2 = catchlight(0.26, -0.21, 0.99, 0.10, 0.38);

// ---------------- tear-film layers: solid curved slices with thickness -----
// Lathe profile: inner arc -> bevelled rim -> outer arc (closed solid, clean edge)
function layerSlice(thickness) {
  const R = CORNEA.R, cap = 0.86, pts = [], N = 22;
  for (let i = 0; i <= N; i++) { const a = cap * i / N; pts.push(new THREE.Vector2(Math.max(0.0001, (R - thickness) * Math.sin(a)), (R - thickness) * Math.cos(a))); }
  pts.push(new THREE.Vector2((R - thickness * 0.5) * Math.sin(cap + 0.035), (R - thickness * 0.5) * Math.cos(cap + 0.035)));
  for (let i = N; i >= 0; i--) { const a = cap * i / N; pts.push(new THREE.Vector2(Math.max(0.0001, R * Math.sin(a)), R * Math.cos(a))); }
  const g = new THREE.LatheGeometry(pts, 88); g.rotateX(Math.PI / 2); return g;
}
const LAYER_DEFS = [
  { id: 'oil',   col: 0xffb84d, css: '#ffb84d', th: 0.032, off: 0.80, anchorAng: 0.88 },
  { id: 'water', col: 0x35b6ff, css: '#35b6ff', th: 0.072, off: 0.52, anchorAng: 0.12 },
  { id: 'mucin', col: 0xff8fb3, css: '#ff8fb3', th: 0.044, off: 0.26, anchorAng: -0.32 },
];
const layers = LAYER_DEFS.map(d => {
  const grp = new THREE.Group(); ball.add(grp);
  const shellMat = d.id === 'oil'
    ? new THREE.MeshPhysicalMaterial({ color: d.col, emissive: d.col, emissiveIntensity: 0.09,
        transparent: true, opacity: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.08,
        iridescence: 0.55, iridescenceIOR: 1.32, depthWrite: false, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ color: d.col, emissive: d.col, emissiveIntensity: 0.09,
        transparent: true, opacity: 0, roughness: 0.10, depthWrite: false, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(layerSlice(d.th), shellMat);
  shell.renderOrder = 12; grp.add(shell);
  const rimR = CORNEA.R * Math.sin(0.86), rimZ = CORNEA.R * Math.cos(0.86) - d.th * 0.32;
  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(rimR, d.th * 0.30, 12, 96),
    new THREE.MeshStandardMaterial({ color: d.col, emissive: d.col, emissiveIntensity: 0.28,
      transparent: true, opacity: 0, roughness: 0.15, depthWrite: false }));
  rimMesh.position.z = rimZ; rimMesh.renderOrder = 13; grp.add(rimMesh);
  // fake soft shadow the slice casts back onto the eye (no shadow maps: fast + clean)
  const sh = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x06040f,
    transparent: true, opacity: 0, depthWrite: false }));
  sh.scale.set(1.15, 1.15, 1); sh.renderOrder = 4; ball.add(sh);
  grp.position.z = CORNEA.cz + 0.012;
  return { ...d, grp, shell, rimMesh, shadow: sh, rimR, rimZ, k: 0 };
});

// ---------------- socket mask: brow / cheek / nose-side suggestion ----------
// Polar skin sheet around the eye: hugs behind the lids near the aperture,
// bulges at brow + cheek, recedes and feather-fades at the edges (close-up
// face vignette, stylized — no uncanny full face).
function maskZ(x, y) {
  const d = Math.sqrt((x / 1.18) ** 2 + (y / 1.02) ** 2);
  const r2 = x * x + y * y;
  let zOuter = 0.78 - 0.58 * smoother((Math.sqrt(r2) - 1.55) / 2.3);
  zOuter += 0.25 * gauss(y - 1.06, 0.36) * gauss(x + 0.08, 1.30);          // brow ridge
  zOuter += 0.18 * gauss(y + 1.04, 0.44) * gauss(x, 1.40);                 // cheek
  zOuter += 0.18 * gauss(x + 1.60, 0.38) * gauss(y + 0.1, 1.0);            // nose bridge hint
  zOuter -= 0.10 * gauss(x - 1.68, 0.55);                                  // temple falloff
  // centre sits BEHIND the eyeball; sheet rises around the socket rim only
  return lerp(-0.38, zOuter, smoother((d - 0.84) / 0.46));
}
{
  const TH = 150, RR = 34;
  const pos = [], col = [], uv = [], idx = [];
  const base = skinBase().multiplyScalar(0.965), cTmp = new THREE.Color();
  for (let j = 0; j <= RR; j++) for (let i = 0; i <= TH; i++) {
    const th = i / TH * Math.PI * 2, r = j / RR;
    const x = r * 4.3 * Math.cos(th), y = r * 3.25 * Math.sin(th);
    pos.push(x, y, maskZ(x, y));
    uv.push(x * 0.55 + 0.5, y * 0.55 + 0.5);
    // vertex-colour shading: socket AO, under-brow shadow, cheek warmth, edge fade
    const d = Math.sqrt((x / 1.18) ** 2 + (y / 1.02) ** 2);
    let shade = 1.0;
    shade *= 0.95 + 0.05 * smoother((d - 0.98) / 0.34);                     // socket recess AO
    shade *= 1 - 0.08 * gauss(y - 0.84, 0.20) * gauss(x, 1.15);             // under-brow shadow
    shade *= 1 - 0.16 * gauss(y + 0.80, 0.13) * gauss(x, 1.05);             // under-eye line
    shade *= 1 - 0.20 * smoother((-x - 1.15) / 0.9);                        // nose-side falloff
    cTmp.copy(base).multiplyScalar(shade * (0.97 + 0.03 * Math.sin(x * 2.1 + y * 1.3) * Math.sin(y * 2.7 - x * 0.8)));
    const blush = 0.16 * gauss(y + 0.95, 0.42) * (gauss(x - 0.95, 0.62) + gauss(x + 0.95, 0.62));
    cTmp.lerp(new THREE.Color(0xe88a6d), Math.min(0.35, blush));
    const edge = smoother((1 - r) / 0.20);
    cTmp.lerp(new THREE.Color(0x241f4a), (1 - edge) * 0.72);                // melt into backdrop
    col.push(cTmp.r, cTmp.g, cTmp.b, Math.min(1, edge * 1.15));
  }
  for (let j = 0; j < RR; j++) for (let i = 0; i < TH; i++) {
    const a = j * (TH + 1) + i, b = a + 1, c = a + TH + 1, e = c + 1;
    idx.push(a, c, b, b, c, e);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); // RGBA: feathered edge
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const mask = new THREE.Mesh(g, new THREE.MeshLambertMaterial({
    map: skinTex, vertexColors: true, transparent: true, depthWrite: false }));
  mask.renderOrder = 1; face.add(mask);
}

// halo + dust particles behind
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTex, color: 0x4a5fd9, transparent: true, opacity: 0.32, depthWrite: false }));
halo.position.z = -2.4; halo.scale.setScalar(8); scene.add(halo);
{
  const n = 300, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 3.6 + rnd() * 4.5, th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
    p.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 2], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({
    color: 0x9db8ff, size: 0.065, map: glowTex, transparent: true, opacity: 0.45,
    depthWrite: false, blending: THREE.AdditiveBlending })));
}

// ---------------- hair (lashes + brow): one bent tapered cone, instanced ---
function hairGeo() {
  const g = new THREE.ConeGeometry(0.5, 1, 6, 7);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setZ(i, p.getZ(i) * (1 - y * 0.55) + 0.36 * y * y);   // curl toward +Z
    p.setX(i, p.getX(i) * (1 - y * 0.45));
  }
  g.computeVertexNormals(); return g;
}
const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.42 });
const _m4 = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(),
      _z = new THREE.Vector3(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function setHair(inst, i, base, dir, curl, len, thick) {
  _y.copy(dir).normalize();
  _z.copy(curl).addScaledVector(_y, -curl.dot(_y)).normalize();
  _x.crossVectors(_y, _z);
  _m4.makeBasis(_x, _y, _z);
  _m4.scale(_s.set(thick * 2, len, thick * 2));
  _m4.setPosition(base);
  inst.setMatrixAt(i, _m4);
}

// brow: arc of hairs over the brow ridge, following the mask surface
{
  const N = 300;
  const browMat = hairMaterial.clone(); browMat.color.set(0xffffff);
  const brow = new THREE.InstancedMesh(hairGeo(), browMat, N);
  const cA = new THREE.Color(0x402a16), cB = new THREE.Color(0x6e4a28), cc = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), x = lerp(-1.08, 1.12, k) + (rnd() - 0.5) * 0.05;
    const yArc = 1.005 - 0.19 * ((x - 0.18) / 1.15) ** 2 - 0.09 * smoother((-x - 0.55) / 0.6);
    const y = yArc + (rnd() - 0.5) * 0.105;
    const base = new THREE.Vector3(x, y, maskZ(x, y) + 0.015);
    const dir = new THREE.Vector3(0.92, 0.30 - 0.48 * k + (rnd() - 0.5) * 0.22, 0.26);
    if (x < -0.75) dir.set(0.35, 0.85, 0.3);                 // inner brow grows upward
    setHair(brow, i, base, dir, new THREE.Vector3(0.2, 0.1, 1), 0.07 + rnd() * 0.05, 0.0046 + rnd() * 0.0022);
    brow.setColorAt(i, cc.copy(cA).lerp(cB, rnd()));
  }
  brow.instanceMatrix.needsUpdate = true;
  if (brow.instanceColor) brow.instanceColor.needsUpdate = true;
  face.add(brow);
}

// ---------------- eyelids with real thickness -------------------------------
// Parametric almond bands. Profile rows run: inner surface (pink, against the
// eyeball) -> rolled margin rim -> outer skin with crease groove + AO shading.
// alpha = horizontal angle, beta = vertical angle on the eyeball sphere.
const A_MAX = 1.45;
const upperMargin = (a, close) =>
  0.44 - 0.62 * Math.pow(Math.abs(a) / A_MAX, 2.15) + 0.05 * a
  - close * 0.94 * (1 - 0.28 * Math.pow(Math.abs(a) / A_MAX, 2));
const lowerMargin = (a, close) =>
  -0.505 + 0.36 * Math.pow(Math.abs(a) / A_MAX, 2.15) + 0.05 * a + close * 0.11;
const sph = (a, b, R, out) => out.set(
  R * Math.sin(a) * Math.cos(b), R * Math.sin(b), R * Math.cos(a) * Math.cos(b));

function lidMesh(upper) {
  const COLS = 69, ROWS_IN = 7, ROWS_RIM = 5, ROWS_OUT = 17;
  const ROWS = ROWS_IN + ROWS_RIM + ROWS_OUT;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COLS * ROWS * 3), col = new Float32Array(COLS * ROWS * 3),
        uv = new Float32Array(COLS * ROWS * 2), idx = [];
  for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < COLS - 1; i++) {
    const a = j * COLS + i, b = a + 1, c = a + COLS, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
    map: skinTex, vertexColors: true, side: THREE.DoubleSide }));
  mesh.renderOrder = 5; face.add(mesh);
  const sgn = upper ? 1 : -1;
  const cSkin = skinBase().multiplyScalar(1.045), cInner = new THREE.Color(0xc97a68),
        cRim = new THREE.Color(0xb96a52), cTmp = new THREE.Color(), v = new THREE.Vector3();

  function update(close) {
    for (let i = 0; i < COLS; i++) {
      const a = -A_MAX + 2 * A_MAX * i / (COLS - 1);
      const margin = upper ? upperMargin(a, close) : lowerMargin(a, close);
      const tuck = smoother((Math.abs(a) - 1.12) / 0.33);          // ends tuck into canthi/mask
      const topBeta = sgn * (upper ? 1.40 - 0.42 * (a / A_MAX) ** 2 - close * 0.14
                                   : 1.30 - 0.36 * (a / A_MAX) ** 2);
      const crease = margin + sgn * (upper ? 0.25 * (1 - 0.35 * close) : 0.17);
      let row = 0;
      const put = (beta, R, color) => {
        sph(a, beta, R, v);
        const k = row * COLS + i;
        pos.set([v.x, v.y, v.z], k * 3);
        col.set([color.r, color.g, color.b], k * 3);
        uv.set([i / (COLS - 1) * 2.4, row / (ROWS - 1) * 1.2], k * 2);
        row++;
      };
      // inner surface (behind margin, against eyeball)
      for (let j = 0; j < ROWS_IN; j++) {
        const k = j / (ROWS_IN - 1);
        cTmp.copy(cInner).multiplyScalar(0.72 + 0.28 * k);
        put(margin + sgn * lerp(0.52, 0.015, k), lerp(1.008, 1.016, k), cTmp);
      }
      // rolled margin rim (thickness you can see in profile)
      for (let j = 0; j < ROWS_RIM; j++) {
        const k = j / (ROWS_RIM - 1), ang = k * Math.PI;
        const beta = margin + sgn * (0.015 - 0.052 * k);
        const R = 1.016 + (upper ? 0.046 : 0.033) * Math.sin(ang) ** 0.8;
        cTmp.copy(cRim).lerp(cSkin, k * 0.55).multiplyScalar(0.92 + 0.08 * Math.sin(i * 2.7)); // gland speckle
        put(beta, lerp(R, 1.0, tuck * 0.7), cTmp);
      }
      // outer skin to brow/cheek, crease groove + AO in radius and colour
      const outStart = margin - sgn * 0.037;
      const outEnd = lerp(topBeta, margin + sgn * 0.10, tuck);
      for (let j = 0; j < ROWS_OUT; j++) {
        const k = j / (ROWS_OUT - 1);
        const beta = lerp(outStart, outEnd, Math.pow(k, 1.25));
        let R = lerp(1.058, 1.005, k * k) - 0.017 * gauss(beta - crease, 0.034) * (upper ? 1 : 0.6)
          + close * 0.075 * gauss(beta + 0.05, 0.55); // closed lid rides over cornea bulge
        R = lerp(R, 0.985, tuck);
        let shade = 0.97 + 0.05 * k;
        shade *= 1 - (upper ? 0.34 : 0.20) * gauss(beta - crease, 0.045);       // crease shadow
        shade *= 1 - 0.13 * gauss(beta - (margin + sgn * 0.10), 0.07);          // margin warmth shadow
        shade *= 1 - 0.16 * tuck;                                                // canthus AO
        cTmp.copy(cSkin).multiplyScalar(shade);
        if (k < 0.25) cTmp.lerp(new THREE.Color(0xd98d6b), (0.25 - k) * 0.9);   // rosy near margin
        put(beta, R, cTmp);
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { mesh, update };
}
const upperLid = lidMesh(true), lowerLid = lidMesh(false);

// fake contact shadow the lid casts on the sclera (alpha-gradient band)
function lidShadow(upper) {
  const COLS = 69, ROWS = 5, sgn = upper ? 1 : -1;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COLS * ROWS * 3), col = new Float32Array(COLS * ROWS * 4), idx = [];
  for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < COLS - 1; i++) {
    const a = j * COLS + i, b = a + 1, c = a + COLS, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.renderOrder = 3; face.add(mesh);
  const v = new THREE.Vector3();
  return { update(close) {
    for (let i = 0; i < COLS; i++) {
      const a = -A_MAX + 2 * A_MAX * i / (COLS - 1);
      const margin = upper ? upperMargin(a, close) : lowerMargin(a, close);
      for (let j = 0; j < ROWS; j++) {
        const k = j / (ROWS - 1);
        sph(a, margin - sgn * (0.01 + 0.15 * k), 1.012, v);
        const n = j * COLS + i;
        pos.set([v.x, v.y, v.z], n * 3);
        col.set([0.05, 0.03, 0.08, (upper ? 0.40 : 0.22) * (1 - k) ** 1.6], n * 4);
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  } };
}
const upperShadow = lidShadow(true), lowerShadow = lidShadow(false);

// tear meniscus: glossy wet line along each margin
function meniscus(upper, radius, opacity) {
  const COLS = 69, ROWS = 5, sgn = upper ? 1 : -1;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COLS * ROWS * 3), idx = [];
  for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < COLS - 1; i++) {
    const a = j * COLS + i, b = a + 1, c = a + COLS, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xbfe3ff, transparent: true, opacity,
    roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 8; face.add(mesh);
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  return { mat, baseOpacity: opacity, update(close) {
    for (let i = 0; i < COLS; i++) {
      const a = -1.28 + 2.56 * i / (COLS - 1);
      const margin = (upper ? upperMargin(a, close) : lowerMargin(a, close)) + sgn * 0.004;
      sph(a, margin, 1.038, v); n.copy(v).normalize();
      for (let j = 0; j < ROWS; j++) {
        const ang = (j / (ROWS - 1) - 0.5) * Math.PI * 1.15;
        const off = radius * Math.cos(ang), up = radius * Math.sin(ang) * sgn;
        const k = j * COLS + i;
        pos.set([v.x + n.x * off, v.y + up + n.y * off * 0.4, v.z + n.z * off], k * 3);
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  } };
}
const meniscusUp = meniscus(true, 0.013, 0.38), meniscusLo = meniscus(false, 0.021, 0.55);

// canthi: caruncle (pink tear-duct mound, nose side) + outer skin wedge
const caruncle = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
  new THREE.MeshStandardMaterial({ color: 0xb95f52, roughness: 0.24 }));
caruncle.scale.set(0.064, 0.05, 0.044); caruncle.position.set(-0.915, -0.155, 0.31);
caruncle.rotation.z = 0.5; face.add(caruncle);
const caruncle2 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), caruncle.material);
caruncle2.scale.set(0.034, 0.03, 0.032); caruncle2.position.set(-0.90, -0.09, 0.36); face.add(caruncle2);
const outerWedge = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
  new THREE.MeshStandardMaterial({ map: skinTex, color: skinBase().multiplyScalar(0.94), roughness: 0.6 }));
outerWedge.scale.set(0.11, 0.07, 0.07); outerWedge.position.set(0.98, -0.11, 0.19);
outerWedge.rotation.z = -0.35; face.add(outerWedge);
const innerWedge = outerWedge.clone();
innerWedge.scale.set(0.10, 0.075, 0.07); innerWedge.position.set(-0.98, -0.17, 0.18); face.add(innerWedge);

// puncta: tiny tear-drain dots on the margins near the nose
const punctaMat = new THREE.MeshStandardMaterial({ color: 0x4a2418, roughness: 0.4 });
const puncta = [0, 1].map(() => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), punctaMat);
  face.add(m); return m;
});

// lashes (instanced, re-posed each frame from the margin curve)
const N_UP_LASH = 61, N_LO_LASH = 31;
const upLashes = new THREE.InstancedMesh(hairGeo(), hairMaterial, N_UP_LASH); face.add(upLashes);
const loLashes = new THREE.InstancedMesh(hairGeo(), hairMaterial, N_LO_LASH); face.add(loLashes);
const _base = new THREE.Vector3(), _dir = new THREE.Vector3(), _curl = new THREE.Vector3();
function updateLashes(close) {
  for (let i = 0; i < N_UP_LASH; i++) {
    const k = i / (N_UP_LASH - 1), a = lerp(-1.24, 1.30, k);
    sph(a, upperMargin(a, close) - 0.018, 1.052, _base);
    _dir.copy(_base).normalize();
    _dir.y -= 1.18 - 0.30 * close;                       // sweep down-forward, lift when closed
    _dir.x += Math.sign(a) * 0.38 * Math.pow(Math.abs(a) / 1.3, 2) + Math.sin(i * 12.9898) * 0.055; // fan + jitter
    _dir.z += 0.14;
    const len = (0.125 + 0.095 * Math.exp(-(((k - 0.62) / 0.42) ** 2))) * (1 - 0.25 * smoother((Math.abs(a) - 1.1) / 0.25)) * (0.9 + 0.2 * Math.abs(Math.sin(i * 12.9898)));
    setHair(upLashes, i, _base, _dir, _curl.set(0, 1, 0.55), len * 0.92, 0.0070);
  }
  upLashes.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < N_LO_LASH; i++) {
    const k = i / (N_LO_LASH - 1), a = lerp(-1.12, 1.22, k);
    sph(a, lowerMargin(a, close) + 0.014, 1.048, _base);
    _dir.copy(_base).normalize();
    _dir.y -= 1.0; _dir.z += 0.06;
    _dir.x += Math.sign(a) * 0.25 * Math.pow(Math.abs(a) / 1.25, 2);
    const len = (0.038 + 0.030 * Math.sin(k * Math.PI)) * (0.85 + 0.3 * Math.abs(Math.sin(i * 7.233)));
    setHair(loLashes, i, _base, _dir, _curl.set(0, -0.4, 1), len, 0.0048);
  }
  loLashes.instanceMatrix.needsUpdate = true;
}
function updateLids(close) {
  upperLid.update(close); lowerLid.update(close);
  upperShadow.update(close); lowerShadow.update(close);
  meniscusUp.update(close); meniscusLo.update(close);
  meniscusUp.mat.opacity = meniscusUp.baseOpacity * (1 - close);
  meniscusLo.mat.opacity = meniscusLo.baseOpacity * (1 - close);
  updateLashes(close);
  sph(-1.06, upperMargin(-1.06, close) - 0.01, 1.058, puncta[0].position);
  sph(-1.06, lowerMargin(-1.06, close) + 0.01, 1.055, puncta[1].position);
}
updateLids(0);

// ---------------- labels + elbow leader lines -------------------------------
const LABEL_SLOTS = {
  lid:    { x: 1492, y: 300, side: 'right',  col: '#ffd9a0' },
  oil:    { x: 1548, y: 214, side: 'right',  col: '#ffb84d' },
  water:  { x: 1582, y: 438, side: 'right',  col: '#35b6ff' },
  mucin:  { x: 1548, y: 662, side: 'right',  col: '#ff8fb3' },
  cornea: { x: 338,  y: 906, side: 'left',   col: '#9fd4ff' },
  final:  { x: 960,  y: 950, side: 'bottom', col: '#a0ffd9', w: 478 },
};
const svg = document.getElementById('leaders');
const labelsBox = document.getElementById('labels');
let labelObjs = [];
function buildLabels() {
  labelsBox.innerHTML = ''; svg.innerHTML = ''; labelObjs = [];
  for (const id in LABEL_SLOTS) {
    const slot = LABEL_SLOTS[id], txt = CFG.labels[id] || {};
    const el = document.createElement('div');
    el.className = 'label';
    el.style.width = (slot.w || 392) + 'px';
    el.style.left = slot.x + 'px'; el.style.top = slot.y + 'px';
    el.style.borderLeftColor = slot.col;
    el.innerHTML = `<div class="t">${txt.chip ? `<span class="chip" style="background:${slot.col}">${txt.chip}</span>` : ''}${txt.t || ''}</div>` +
                   (txt.s ? `<div class="s">${txt.s}</div>` : '');
    labelsBox.appendChild(el);
    const NS = 'http://www.w3.org/2000/svg';
    const line = document.createElementNS(NS, 'polyline');
    line.setAttribute('fill', 'none'); line.setAttribute('stroke', slot.col);
    line.setAttribute('stroke-width', '4'); line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', slot.col); ring.setAttribute('stroke-width', '3');
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '10'); dot.setAttribute('fill', slot.col);
    dot.setAttribute('stroke', '#100f24'); dot.setAttribute('stroke-width', '4');
    svg.append(line, ring, dot);
    labelObjs.push({ id, slot, el, line, ring, dot, h: el.offsetHeight || 110 });
  }
  const title = document.getElementById('title');
  title.querySelector('.t').textContent = CFG.title.t;
  title.querySelector('.s').textContent = CFG.title.s;
  const badge = document.getElementById('badge');
  badge.textContent = CFG.badge;
  badge.style.display = CFG.show.badge ? 'block' : 'none';
}

// ---------------- timeline ---------------------------------------------------
let TL = null;
function buildTimeline() {
  const s = CFG.segments;
  const tF = s.front, tW = tF + s.wiper, tE = tW + s.explode, dur = tE + s.merge;
  const wiperBlink = { start: tF + s.wiper * 0.34, dur: Math.min(1.3, s.wiper * 0.38), hold: 0.24 };
  const finalBlink = { start: tE + s.merge * 0.52, dur: 0.42, hold: 0.10 };
  TL = {
    tF, tW, tE, dur,
    blinks: [
      { start: s.front * 0.46, dur: 0.36, hold: 0.10 },
      wiperBlink, finalBlink,
    ],
    sweeps: [wiperBlink.start + wiperBlink.dur + 0.04, finalBlink.start + finalBlink.dur + 0.04],
    // camera keyframes: anticipation counter-move, eased swings, holds, settle
    cam: [
      { t: 0,                    az: 0.07,  el: 0.07, rad: 4.78, fov: 37,   lx: 0,    ly: 0.03, lz: 0.15 },
      { t: s.front * 0.55,       az: -0.01, el: 0.05, rad: 4.52, fov: 36,   lx: 0,    ly: 0.02, lz: 0.15 },
      { t: tF - 0.30,            az: 0.05,  el: 0.06, rad: 4.48, fov: 36,   lx: 0,    ly: 0.02, lz: 0.18 }, // anticipation
      { t: tF + s.wiper * 0.44,  az: -0.80, el: 0.16, rad: 4.48, fov: 35.5, lx: 0.04, ly: 0,    lz: 0.22 }, // orbit to profile
      { t: tW - 0.35,            az: -0.84, el: 0.14, rad: 4.42, fov: 35.5, lx: 0.04, ly: 0,    lz: 0.22 }, // wiper hold
      { t: tW + s.explode * 0.30, az: -0.59, el: 0.11, rad: 3.96, fov: 34,  lx: 0,    ly: 0.01, lz: 0.32 }, // swing + dolly (overshoot)
      { t: tW + s.explode * 0.50, az: -0.63, el: 0.10, rad: 4.06, fov: 34.5, lx: 0,   ly: 0.01, lz: 0.32 }, // settle
      { t: tE - 0.30,            az: -0.67, el: 0.09, rad: 4.00, fov: 34.5, lx: 0,    ly: 0.01, lz: 0.32 }, // slow push, label hold
      { t: tE + s.merge * 0.46,  az: 0.03,  el: 0.06, rad: 4.50, fov: 36,   lx: 0,    ly: 0.02, lz: 0.18 }, // return front
      { t: dur,                  az: -0.01, el: 0.05, rad: 4.60, fov: 36,   lx: 0,    ly: 0.02, lz: 0.15 },
    ],
    gaze: [ // saccade targets (yaw, pitch); fast 90ms hops, then settle for mechanism
      { t: 0, yaw: 0, pitch: 0 },
      { t: s.front * 0.24, yaw: 0.15, pitch: 0.03 },
      { t: s.front * 0.62, yaw: -0.11, pitch: -0.02 },
      { t: s.front * 0.86, yaw: 0.04, pitch: 0.04 },
      { t: tF + 0.4, yaw: 0, pitch: 0 },
      { t: tW + 0.6, yaw: 0.02, pitch: -0.035 },
      { t: tE + 0.4, yaw: 0, pitch: 0 },
    ],
    labelWin: {
      lid:    [tF + 0.80, tW - 0.30],
      oil:    [tW + 0.90, tE + 0.80],
      water:  [tW + 2.30, tE + 0.62],
      mucin:  [tW + 3.70, tE + 0.46],
      cornea: [tW + 4.40, tE + 0.34],
      final:  [tE + s.merge * 0.62, dur + 10],
    },
  };
  if (!CFG.show.corneaLabel) TL.labelWin.cornea = [1e9, 1e9];
  if (!CFG.show.finalLabel) TL.labelWin.final = [1e9, 1e9];
  if (CFG.show.layerLabels === false) { TL.labelWin.oil = TL.labelWin.water = TL.labelWin.mucin = [1e9, 1e9]; }
}
function sampleCam(t) {
  const keys = TL.cam;
  if (t <= keys[0].t) return { ...keys[0] };
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1], b = keys[i], k = smoother((t - a.t) / (b.t - a.t)), o = {};
      for (const f of ['az', 'el', 'rad', 'fov', 'lx', 'ly', 'lz']) o[f] = lerp(a[f], b[f], k);
      return o;
    }
  }
  return { ...keys[keys.length - 1] };
}
function sampleGaze(t) {
  const keys = TL.gaze; let yaw = keys[0].yaw, pitch = keys[0].pitch;
  for (let i = 1; i < keys.length; i++) {
    const k = smoother((t - (keys[i].t - 0.09)) / 0.09);
    yaw = lerp(yaw, keys[i].yaw, k); pitch = lerp(pitch, keys[i].pitch, k);
    if (t < keys[i].t - 0.09) break;
  }
  return [yaw, pitch];
}

// ---------------- per-frame --------------------------------------------------
const _v = new THREE.Vector3();
function project(local, obj) {
  _v.copy(local).applyMatrix4(obj.matrixWorld).project(camera);
  return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H];
}
const focusEl = document.getElementById('focus');
const titleEl = document.getElementById('title');

function anchorFor(id, close) {
  if (id === 'lid') return [sph(-0.12, upperMargin(-0.12, close) + 0.52, 1.075, new THREE.Vector3()), face];
  if (id === 'cornea') return [new THREE.Vector3(-0.30, -0.35, 0.862), ball];
  if (id === 'final') return [sph(0.58, lowerMargin(0.58, close) - 0.15, 1.05, new THREE.Vector3()), face];
  const L = layers.find(l => l.id === id), sc = L.grp.scale.x;
  return [new THREE.Vector3(L.rimR * Math.cos(L.anchorAng) * sc, L.rimR * Math.sin(L.anchorAng) * sc,
    L.grp.position.z + L.rimZ * sc), ball];
}

function renderTime(t) {
  const { tF, tW, tE, dur } = TL;
  // camera (eased keyframes + breathing micro-drift + focus vignette on fast moves)
  const cam = sampleCam(t), camAhead = sampleCam(Math.min(dur, t + 0.06));
  const vel = Math.abs(camAhead.az - cam.az) / 0.06 + Math.abs(camAhead.rad - cam.rad) / 0.06;
  focusEl.style.opacity = clamp01((vel - 0.14) * 0.5) * 0.55;
  const az = cam.az + 0.006 * Math.sin(t * 0.45 + 1);
  const el = cam.el + 0.004 * Math.sin(t * 0.6);
  const rad = cam.rad + 0.018 * Math.sin(t * 0.35);
  camera.position.set(rad * Math.cos(el) * Math.sin(az), rad * Math.sin(el) + 0.04,
    rad * Math.cos(el) * Math.cos(az));
  camera.lookAt(cam.lx, cam.ly, cam.lz);
  camera.fov = cam.fov; camera.updateProjectionMatrix();

  // rig shift so exploded layers + labels share the frame
  const shift = seg(t, tW, tW + 1.35) * (1 - seg(t, tE + 0.15, tE + 1.55));
  rig.position.x = -0.72 * shift - 0.16 * seg(t, tF, tF + 1.2) * (1 - seg(t, tW - 0.2, tW + 0.9));
  rig.position.y = 0.02 * Math.sin(t * 0.9) - 0.03 * shift;

  // gaze + blinks
  const [yaw, pitch] = sampleGaze(t);
  ball.rotation.y = yaw; ball.rotation.x = pitch;
  let close = 0;
  for (const b of TL.blinks) close = Math.max(close, blinkAt(t, b.start, b.dur, b.hold));
  updateLids(close);

  // explode / merge layers (staggered peel out, reverse-order merge)
  let maxK = 0;
  layers.forEach((L, i) => {
    const out = seg(t, tW + 0.55 + i * 0.20, tW + 1.70 + i * 0.20);
    const back = seg(t, tE + 0.05 + (2 - i) * 0.12, tE + 0.85 + (2 - i) * 0.12);
    const k = out * (1 - back); L.k = k; maxK = Math.max(maxK, k);
    const settle = k + 0.045 * Math.sin(Math.min(1, k) * Math.PI) * (k > 0 && k < 1 ? 1 : 0);
    L.grp.position.z = CORNEA.cz + 0.012 + L.off * settle;
    L.grp.scale.setScalar(1 + 0.035 * k);
    const fade = smooth(k * 1.7);
    L.shell.material.opacity = (L.id === 'oil' ? 0.33 : 0.40) * fade;
    L.rimMesh.material.opacity = 0.80 * fade;
    L.grp.visible = k > 0.003;
    L.shadow.position.set(0.07, -0.09, 1.0 + 0.30 * L.off * k);
    L.shadow.material.opacity = 0.20 * k;
    const ss = 1.02 + 0.30 * k; L.shadow.scale.set(ss, ss, 1);
  });
  cornea.material.opacity = 0.13 - 0.055 * maxK;
  corneaRim.material.opacity = 0.40 + 0.38 * maxK;

  // tear film glow / sweep / pupil / catchlights
  let glowPulse = 0;
  for (const b of TL.blinks) { const te = b.start + b.dur; if (t > te) glowPulse += 0.55 * Math.exp(-(t - te) * 2.1); }
  tearUniforms.uGlow.value = 0.30 + 0.55 * maxK + Math.min(0.6, glowPulse);
  tearUniforms.uFade.value = (1 - 0.88 * maxK) * (1 - close * 0.7);
  tearUniforms.uTime.value = t;
  tearUniforms.uSweep.value = -2;
  for (const st of TL.sweeps) {
    const k = (t - st) / 0.85;
    if (k >= 0 && k <= 1) tearUniforms.uSweep.value = lerp(-0.62, 0.62, smoother(k));
  }
  const pd = 1 + 0.09 * Math.sin(t * 0.7) + 0.07 * maxK;
  pupil.scale.set(pd, pd, 1); pupilRim.scale.set(pd, pd, 1);
  cl1.material.opacity = (0.72 + 0.16 * Math.sin(t * 2.0)) * (1 - close) * (1 - 0.35 * maxK);
  cl2.material.opacity = 0.38 * (1 - close) * (1 - 0.35 * maxK);

  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);

  // title + labels with elbow leader lines to exact 3D anchors
  titleEl.style.opacity = CFG.show.title
    ? seg(t, 0.15, 0.7) * (1 - seg(t, tF - 0.45, tF + 0.1)) : 0;
  for (const L of labelObjs) {
    const [a, b] = TL.labelWin[L.id];
    const p = seg(t, a, a + 0.5) * (1 - seg(t, b - 0.45, b));
    const pLine = seg(t, a - 0.06, a + 0.38) * (1 - seg(t, b - 0.45, b));
    const { slot } = L, w = slot.w || 392;
    const dx = slot.side === 'right' ? (1 - p) * 28 : slot.side === 'left' ? -(1 - p) * 28 : 0;
    const dy = slot.side === 'bottom' ? (1 - p) * 20 : 0;
    L.el.style.opacity = p;
    L.el.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${0.96 + 0.04 * p})`;
    if (p <= 0.001 && pLine <= 0.001) {
      L.line.setAttribute('opacity', 0); L.dot.setAttribute('opacity', 0); L.ring.setAttribute('opacity', 0);
      continue;
    }
    const [local, obj] = anchorFor(L.id, close);
    const [ax, ay] = project(local, obj);
    let pts;
    if (slot.side === 'right') {
      const edge = slot.x - w / 2;
      const ex = Math.min(edge - 20, Math.max(edge - 68, ax + 38));
      pts = [[ax, ay], [ex, ay], [ex, slot.y], [edge - 5, slot.y]];
    } else if (slot.side === 'left') {
      const edge = slot.x + w / 2;
      const ex = Math.max(edge + 20, Math.min(edge + 68, ax - 38));
      pts = [[ax, ay], [ex, ay], [ex, slot.y], [edge + 5, slot.y]];
    } else {
      const edgeY = slot.y - L.h / 2, ey = edgeY - 54;
      pts = [[ax, ay], [ax, ey], [slot.x, ey], [slot.x, edgeY + 4]];
    }
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    L.line.setAttribute('points', pts.map(q => q.map(v => v.toFixed(1)).join(',')).join(' '));
    L.line.setAttribute('stroke-dasharray', len.toFixed(1));
    L.line.setAttribute('stroke-dashoffset', (len * (1 - pLine)).toFixed(1));
    L.line.setAttribute('opacity', Math.min(1, pLine * 1.4));
    L.dot.setAttribute('cx', ax); L.dot.setAttribute('cy', ay);
    L.dot.setAttribute('opacity', p);
    L.ring.setAttribute('cx', ax); L.ring.setAttribute('cy', ay);
    L.ring.setAttribute('r', 13 + 16 * (1 - seg(t, a, a + 0.55)));
    L.ring.setAttribute('opacity', 0.75 * p);
  }
}

// ---------------- public API -------------------------------------------------
function applySkinTone() {
  const ratio = new THREE.Color(CFG.skinTone), def = new THREE.Color(DEFAULT_CONFIG.skinTone);
  ratio.setRGB(ratio.r / def.r, ratio.g / def.g, ratio.b / def.b);
  rig.traverse(o => {
    if (o.material && o.material.map === skinTex) {
      o.material.userData.baseColor ??= o.material.color.clone();
      o.material.color.copy(o.material.userData.baseColor).multiply(ratio);
    }
  });
}
window.setConfig = function (cfg) {
  mergeCfg(CFG, cfg || {});
  buildLabels(); buildTimeline(); applySkinTone();
  return TL.dur;
};
window.duration = () => TL.dur;
window.getConfig = () => structuredClone(CFG);
window.renderTime = renderTime;
window.renderFrame = frame => renderTime(frame / CFG.fps);

// optional ?config=<urlencoded JSON> for quick previews
const urlCfg = new URLSearchParams(location.search).get('config');
buildLabels(); buildTimeline();
if (urlCfg) { try { window.setConfig(JSON.parse(urlCfg)); } catch (e) { console.log('bad config', e.message); } }
window.ready = true;
renderTime(0);
