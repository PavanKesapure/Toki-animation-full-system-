// Infinite-IQ Three.js inserts (5) — deterministic mechanism inserts.
// One page, five inserts; config.insert selects which renders:
//   brain (3D-1, sentences 8-11)   memory (3D-2, 12-13)
//   chess (3D-3, 17-18)            invention (3D-4, 19)
//   city  (3D-5, 20-21)
// Every visual is a pure function of t (three-kit rule zero): no Clock,
// no Math.random, no accumulated state. Segment durations are
// parameterizable per insert; defaults = PLAN.md durations, production
// configs (../configs/insertN.json, emitted by build_episode.py from
// words.json) lock them to narration word boundaries. Within a segment,
// beats are fractions of that segment, so re-timing never breaks sync
// structure. Labels = HTML + leader lines (LabelProjector); meters /
// counters = HUD div (top-right). Layout rule: hero centre-right,
// bottom-left 480x580 (Toki corner crop) and bottom 140px (captions)
// stay clear in every insert. See ../README-PRODUCTION.md.
import * as THREE from 'three';
import { seg, envelope, pulseAt, lerp, clamp01, easeInOutCubic,
         easeOutCubic, easeOutBack, seededRandom, CameraRig,
         LabelProjector, localToWorld } from './lib/kit.js';

const W = 1920, H = 1080;

// ---------------- config ---------------------------------------------------
const DEFAULT_CONFIG = {
  fps: 30,
  insert: 'brain',
  show: { title: false },
  title: { t: 'INFINITE IQ', s: '3D insert' },
  inserts: {
    brain: {
      segments: { watt: 4.1, body: 5.5, neurons: 3.8, overheat: 4.6 }, // 18s
      labels: {
        watt:    { t: '≈20 watts', s: 'your whole brain' },
        bulb:    { t: 'bright bulb', s: 'uses more' },
        neurons: { t: '86 billion neurons', s: 'every signal costs energy' },
        heat:    { t: 'all firing = overheat', s: 'long before all-knowing' },
      },
    },
    memory: {
      segments: { chunks: 3.7, digits: 4.3 }, // 8s
      labels: {
        chunks: { t: '≈4 chunks', s: 'working memory limit' },
        fifth:  { t: 'the 5th falls out', s: '' },
        group:  { t: 'group it: 3 · 3 · 4', s: 'chunks, not digits' },
      },
    },
    chess: {
      segments: { tree: 6.4, atoms: 5.6 }, // 12s
      labels: {
        tree:  { t: 'every move branches', s: 'a glowing tree of moves' },
        games: { t: '10¹²⁰ possible games', s: 'more than…' },
        atoms: { t: '10⁸⁰ atoms', s: 'in the observable universe' },
      },
    },
    invention: {
      segments: { scatter: 2.0, assemble: 3.5, glow: 1.5 }, // 7s
      labels: {
        parts: { t: 'parts fit in your head', s: 'before you build it' },
        tool:  { t: 'tool untouched', s: '' },
      },
    },
    city: {
      segments: { broken: 4.6, redesign: 5.4 }, // 10s
      labels: {
        waste:     { t: 'wasted watts glow red', s: 'a broken grid = a puzzle' },
        traffic:   { t: 'traffic', s: 'flows again' },
        batteries: { t: 'batteries', s: 'balanced' },
        hospitals: { t: 'hospitals', s: 'powered first' },
      },
    },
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
// Top-level {segments, labels} in a production config apply to the
// selected insert (build_episode.py emits exactly that shape).
function normalizeCfg(cfg) {
  const c = structuredClone(cfg || {});
  const name = c.insert || CFG.insert;
  if (c.segments || c.labels) {
    c.inserts = c.inserts || {};
    c.inserts[name] = { ...(c.inserts[name] || {}),
      ...(c.segments ? { segments: c.segments } : {}),
      ...(c.labels ? { labels: c.labels } : {}) };
    delete c.segments; delete c.labels;
  }
  return c;
}

// ---------------- renderer / scene -----------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('c'), antialias: true, alpha: true,
  preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 120);
scene.add(new THREE.HemisphereLight(0xfff1de, 0x35264e, 0.85));
const key = new THREE.DirectionalLight(0xffffff, 2.5);
key.position.set(4, 5, 6); scene.add(key);
const rim = new THREE.PointLight(0x6fb7ff, 60, 40);
rim.position.set(-6, 3, -4); scene.add(rim);
const warm = new THREE.PointLight(0xffb84d, 24, 30);
warm.position.set(6, -3, 4); scene.add(warm);

// ---------------- shared helpers -------------------------------------------
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial(
  { color, roughness: 0.55, metalness: 0.05, ...o });
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const glowTex = canvasTex(256, 256, (x) => {
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.38)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
});
function glowSprite(color, scale, opacity = 0.5) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  m.scale.setScalar(scale);
  return m;
}
// segment bounds: {name:[start,end], ..., dur}
function bounds(segs, order) {
  const b = {}; let t = 0;
  for (const n of order) { b[n] = [t, t + segs[n]]; t += segs[n]; }
  b.dur = t;
  return b;
}
const frac = (t, [a, b], f0, f1, ease) =>
  seg(t, a + (b - a) * f0, a + (b - a) * f1, ease);
const win = (t, [a, b], f0, f1, f2, f3) =>
  envelope(t, a + (b - a) * f0, a + (b - a) * f1,
           a + (b - a) * f2, a + (b - a) * f3);

// HUD (meters/counters). Each insert supplies innerHTML once per
// setConfig; update(t) writes text/width/opacity as pure functions of t.
const hudEl = document.getElementById('hud');
const hudCache = {};
function hudSet(id, text) {
  const el = hudCache[id] || (hudCache[id] = document.getElementById(id));
  if (el && el.textContent !== text) el.textContent = text;
}
function hudBar(id, pct, color) {
  const el = hudCache[id] || (hudCache[id] = document.getElementById(id));
  if (!el) return;
  el.style.width = (clamp01(pct) * 100).toFixed(1) + '%';
  if (color) el.style.background = color;
}
function hudOp(id, o) {
  const el = hudCache[id] || (hudCache[id] = document.getElementById(id));
  if (el) el.style.opacity = clamp01(o);
}
const barRow = (id, lab, valId) =>
  `<div class="bar-row" id="${id}-row"><div class="bar-lab"><span>${lab}</span>` +
  `<span id="${valId}"></span></div><div class="bar-track">` +
  `<div class="bar-fill" id="${id}"></div></div></div>`;

// ================= 3D-1 BRAIN (sentences 8-11) =============================
// Stylized displaced-sphere hemispheres (translucent) + neuron network
// (Points + LineSegments + traveling pulse instances). Beats: 20W vs
// bulb -> body 2% vs energy 20% bars -> 86B neurons, signal cost ->
// all-fire overheat (emissive + density + meter into red).
function buildBrain() {
  const g = new THREE.Group(); g.position.x = 0.45; scene.add(g);
  const rnd = seededRandom(101);

  // hemispheres with seeded procedural displacement
  const brainMat = std(0xff8fab, { transparent: true, opacity: 0.85,
    roughness: 0.42, emissive: 0x57182c, emissiveIntensity: 0.55 });
  const hemiGeo = new THREE.SphereGeometry(1.28, 56, 40);
  {
    const p = hemiGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = Math.sin(v.x * 5.1 + v.y * 3.3) * Math.sin(v.z * 4.3 - v.y * 2.1)
              + 0.6 * Math.sin(v.y * 8.7 + v.x * 6.2);
      v.multiplyScalar(1 + 0.045 * n);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    hemiGeo.computeVertexNormals();
  }
  const brain = new THREE.Group(); g.add(brain);
  for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(hemiGeo, brainMat);
    h.scale.set(0.78, 0.8, 1.08);
    h.position.x = sx * 0.34;
    brain.add(h);
  }
  const brainGlow = glowSprite(0xff5f7a, 5.2, 0.22);
  brain.add(brainGlow);

  // neuron network inside the ellipsoid
  const N = 260, pts = [], hash = [];
  for (let i = 0; i < N; i++) {
    let x, y, z;
    do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; }
    while (x * x + y * y + z * z > 1);
    pts.push(V3(x * 1.55, y * 0.92, z * 1.28));
    hash.push(rnd());
  }
  const ptGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const ptCol = new Float32Array(N * 3);
  ptGeo.setAttribute('color', new THREE.BufferAttribute(ptCol, 3));
  const neurons = new THREE.Points(ptGeo, new THREE.PointsMaterial({
    size: 0.075, vertexColors: true, transparent: true, opacity: 0.95,
    depthWrite: false }));
  brain.add(neurons);
  const edges = [];
  for (let i = 0; i < N; i++) {
    const near = pts.map((p, j) => [p.distanceToSquared(pts[i]), j])
      .filter(([d, j]) => j !== i && d < 0.55)
      .sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [, j] of near) if (j > i) edges.push([i, j]);
  }
  const edgeGeo = new THREE.BufferGeometry().setFromPoints(
    edges.flatMap(([a, b]) => [pts[a], pts[b]]));
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x4fd8e8,
    transparent: true, opacity: 0.3 });
  brain.add(new THREE.LineSegments(edgeGeo, edgeMat));
  const PULSES = 90;
  const pulseMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xbdf3ff }), PULSES);
  brain.add(pulseMesh);
  const pulseEdge = Array.from({ length: PULSES },
    () => edges[Math.floor(rnd() * edges.length)]);
  const pulsePhase = Array.from({ length: PULSES }, () => rnd());

  // light bulb (compare, sentence 8)
  const bulb = new THREE.Group(); bulb.position.set(2.85, 0.15, 0); g.add(bulb);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.72, 36, 26),
    std(0xffe9a8, { transparent: true, opacity: 0.5, roughness: 0.15,
      emissive: 0xffb84d, emissiveIntensity: 0.9 }));
  glass.scale.y = 1.18; bulb.add(glass);
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
  filament.position.y = -0.05; bulb.add(filament);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 20),
      std(0x8a93b8, { metalness: 0.6, roughness: 0.35 }));
    ring.position.y = -0.92 - i * 0.16; bulb.add(ring);
  }
  const bulbGlow = glowSprite(0xffc24b, 3.6, 0.55); bulb.add(bulbGlow);

  // body figure (sentence 9: brain shrinks onto its head)
  const body = new THREE.Group(); body.position.set(-2.35, -0.4, 0); g.add(body);
  const bodyMat = std(0x7a5fd0, { roughness: 0.6 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 1.15, 8, 20), bodyMat);
  torso.position.y = -0.25; body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 20),
    std(0xf2c49b, { roughness: 0.6 }));
  head.position.y = 1.05; body.add(head);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.85, 6, 14), bodyMat);
    leg.position.set(sx * 0.26, -1.55, 0); body.add(leg);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.8, 6, 14), bodyMat);
    arm.position.set(sx * 0.72, -0.3, 0); arm.rotation.z = sx * 0.22; body.add(arm);
  }
  body.visible = false;

  const _m = new THREE.Matrix4(), _c = new THREE.Color(),
        _hot = new THREE.Color(0xff4a3d), _cool = new THREE.Color(0x7ae8ff);
  return {
    group: g,
    hud: `<div class="hud-t">BRAIN POWER</div>
      <div class="hud-big" id="hud-big">20 W</div>
      <div class="hud-sub" id="hud-sub">less than a bright bulb</div>
      ${barRow('hud-bar-a', 'body mass', 'hud-val-a')}
      ${barRow('hud-bar-b', 'resting energy', 'hud-val-b')}`,
    timeline(segs) {
      const b = bounds(segs, ['watt', 'body', 'neurons', 'overheat']);
      const rig = new CameraRig([
        { t: 0, az: -0.12, el: 0.1, rad: 7.6, target: [0.7, 0.05, 0] },
        { t: b.watt[1], az: 0.1, el: 0.12, rad: 7.2, target: [0.55, 0.05, 0] },
        { t: b.body[0] + segs.body * 0.45, az: -0.08, el: 0.08, rad: 8.8, target: [0.1, -0.25, 0] },
        { t: b.body[1], az: -0.05, el: 0.1, rad: 8.4, target: [0.2, -0.1, 0] },
        { t: b.neurons[0] + segs.neurons * 0.5, az: 0.28, el: 0.16, rad: 4.7, target: [0.45, 0.1, 0] },
        { t: b.neurons[1], az: 0.34, el: 0.16, rad: 4.5, target: [0.45, 0.1, 0] },
        { t: b.overheat[0] + segs.overheat * 0.6, az: 0.62, el: 0.2, rad: 5.7, target: [0.45, 0.1, 0] },
        { t: b.dur, az: 0.68, el: 0.2, rad: 5.9, target: [0.45, 0.1, 0] },
      ]);
      const labels = [
        { id: 'watt', x: 700, y: 250, color: '#ffc24b', elbow: true,
          lineFrom: [190, 30], anchor: () => localToWorld(brain, { x: -0.9, y: 0.75, z: 0.5 }),
          show: t => win(t, b.watt, 0.12, 0.28, 0.82, 0.98) },
        { id: 'bulb', x: 1560, y: 640, color: '#ffe9a8', elbow: true,
          lineFrom: [-190, -20], anchor: () => localToWorld(bulb, { x: 0.3, y: 0.55, z: 0.4 }),
          show: t => win(t, b.watt, 0.5, 0.66, 0.9, 1.0) },
        { id: 'neurons', x: 720, y: 260, color: '#7ae8ff', elbow: true,
          lineFrom: [210, 30], anchor: () => localToWorld(brain, { x: -0.7, y: 0.5, z: 0.8 }),
          show: t => win(t, b.neurons, 0.15, 0.32, 0.85, 1.0) },
        { id: 'heat', x: 730, y: 760, color: '#ff6b5e', elbow: true,
          lineFrom: [200, -30], anchor: () => localToWorld(brain, { x: -1.0, y: -0.55, z: 0.5 }),
          show: t => win(t, b.overheat, 0.42, 0.58, 0.94, 1.05) },
      ];
      return { b, rig, labels };
    },
    update(t, { b }) {
      const kBody = frac(t, b.body, 0.05, 0.4) * (1 - frac(t, b.neurons, 0.02, 0.3));
      const kHeat = frac(t, b.overheat, 0.08, 0.72, easeInOutCubic);
      const kIn = frac(t, b.neurons, 0.05, 0.45);
      // brain shrinks onto body head for the 2% beat, returns for neurons
      const bs = lerp(1, 0.34, kBody);
      brain.scale.setScalar(bs * (1 + 0.02 * kHeat * Math.sin(t * 9)));
      brain.position.set(lerp(0, -2.35, kBody), lerp(0.12, 0.78, kBody), 0);
      brain.rotation.y = 0.16 * Math.sin(t * 0.35) * (1 - kBody) + 0.3 * kIn;
      brainMat.opacity = lerp(0.85, 0.38, kIn) + 0.25 * kHeat;
      brainMat.emissive.setHex(0x57182c).lerp(new THREE.Color(0xa01608), kHeat);
      brainMat.emissiveIntensity = 0.55 + 1.5 * kHeat;
      brainGlow.material.opacity = 0.2 + 0.55 * kHeat;
      brainGlow.material.color.setHex(0xff5f7a).lerp(_hot, kHeat);
      // firing density: calm -> busy (neurons) -> all firing (overheat)
      const density = 0.22 + 0.38 * kIn + 0.4 * kHeat;
      const rate = 0.55 + 0.9 * kHeat;
      for (let i = 0; i < N; i++) {
        const on = hash[i] < density
          ? 0.35 + 0.65 * pulseAt((t * rate + hash[i] * 7) % 1, 0, 0.55) : 0.1;
        _c.copy(_cool).lerp(_hot, kHeat).multiplyScalar(on);
        ptCol.set([_c.r, _c.g, _c.b], i * 3);
      }
      ptGeo.attributes.color.needsUpdate = true;
      edgeMat.color.setHex(0x4fd8e8).lerp(_hot, kHeat);
      edgeMat.opacity = 0.26 + 0.4 * kHeat;
      for (let i = 0; i < PULSES; i++) {
        const [a, c] = pulseEdge[i];
        const u = (t * rate * 0.8 + pulsePhase[i]) % 1;
        const p = pts[a].clone().lerp(pts[c], u);
        const s = pulsePhase[i] < density ? 1 : 0.0001;
        _m.makeScale(s, s, s).setPosition(p);
        pulseMesh.setMatrixAt(i, _m);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;
      pulseMesh.material.color.setHex(0xbdf3ff).lerp(_hot, kHeat);
      // bulb: bright in watt beat, exits for body beat
      const kBulb = 1 - frac(t, b.body, 0.0, 0.3);
      bulb.visible = kBulb > 0.02;
      bulb.position.x = 2.85 + (1 - kBulb) * 2.2;
      bulbGlow.material.opacity = 0.5 + 0.14 * Math.sin(t * 5);
      body.visible = kBody > 0.02;
      body.position.y = -0.4 - (1 - kBody) * 0.7;
      // HUD
      hudEl.style.opacity = 1;
      const inBody = t >= b.body[0] && t < b.neurons[0];
      const inNeurons = t >= b.neurons[0] && t < b.overheat[0];
      const inHeat = t >= b.overheat[0];
      hudSet('hud-big', inHeat ? 'OVERHEAT' : inNeurons ? '86 billion'
        : inBody ? '2% vs 20%' : '20 W');
      hudSet('hud-sub', inHeat ? 'all neurons firing nonstop'
        : inNeurons ? 'neurons passing signals'
        : inBody ? 'tiny body share, huge energy share'
        : 'less than a bright bulb');
      hudOp('hud-bar-a-row', inBody ? 1 : 0.25);
      hudOp('hud-bar-b-row', inBody ? 1 : 0.25);
      hudBar('hud-bar-a', inBody ? 0.08 * frac(t, b.body, 0.3, 0.55) : 0, // 2/25 scale
        '#7a5fd0');
      hudBar('hud-bar-b', inBody ? 0.8 * frac(t, b.body, 0.45, 0.8) : 0, '#ffc24b'); // 20/25
      hudSet('hud-val-a', inBody ? '2%' : '');
      hudSet('hud-val-b', inBody ? '20%' : '');
      if (inHeat) { // meter slams into the red
        hudBar('hud-bar-a', kHeat, '#ff4a3d');
        hudBar('hud-bar-b', Math.min(1, kHeat * 1.15), '#ff4a3d');
        hudOp('hud-bar-a-row', 1); hudOp('hud-bar-b-row', 1);
      }
    },
  };
}

// ================= 3D-2 MEMORY CUBES (sentences 12-13) =====================
// 4 chunk cubes on a shelf, 5th drops and falls off; then 10 digit cubes
// rain down scattered (vanish) and snap into 3-3-4 groups.
function cubeTex(draw) {
  return canvasTex(256, 256, (x) => {
    x.fillStyle = '#f6f1ff'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(46,34,64,.25)'; x.lineWidth = 10;
    x.strokeRect(8, 8, 240, 240);
    draw(x);
  });
}
function makeCube(size, tex, tint) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, size),
    std(tint, { map: tex, roughness: 0.4 }));
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),
    new THREE.LineBasicMaterial({ color: 0x2e2240, transparent: true, opacity: 0.55 }));
  m.add(e);
  return m;
}
function buildMemory() {
  const g = new THREE.Group(); g.position.x = 0.55; scene.add(g);
  const rnd = seededRandom(202);
  // shelf
  const shelf = new THREE.Group(); shelf.position.y = -1.15; g.add(shelf);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 1.5),
    std(0x8a5a33, { roughness: 0.7 }));
  shelf.add(plank);
  for (const sx of [-2.6, 2.6]) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22),
      std(0x5b44b8));
    br.position.set(sx, -0.62, -0.4); shelf.add(br);
  }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.4, 40),
    std(0x241c52, { roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.35; g.add(floor);

  const shapes = ['★', '●', '▲', '♥', '◆'];
  const tints = [0xffc24b, 0x3ec6b8, 0xff8fab, 0x4fb3e8, 0xf04e3e];
  const chunkCubes = shapes.map((s, i) => {
    const tex = cubeTex(x => {
      x.fillStyle = '#2e2240'; x.font = '900 150px "DejaVu Sans",sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(s, 128, 138);
    });
    const c = makeCube(0.98, tex, tints[i]);
    g.add(c);
    return c;
  });
  const shelfX = i => -1.95 + i * 1.3;

  const digits = [5, 5, 5, 0, 1, 4, 8, 8, 2, 6];
  const digitCubes = digits.map((d, i) => {
    const tex = cubeTex(x => {
      x.fillStyle = '#2e2240'; x.font = '900 168px "DejaVu Sans",sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(String(d), 128, 140);
    });
    const c = makeCube(0.72, tex, 0xfff6e9);
    g.add(c);
    return c;
  });
  // scattered rest spots (seeded) and grouped row spots (3-3-4)
  const scatter = digits.map(() => ({
    x: -3.1 + rnd() * 6.4, y: -1.95 + rnd() * 0.25, z: -0.7 + rnd() * 1.5,
    rx: (rnd() - 0.5) * 1.2, ry: rnd() * Math.PI, rz: (rnd() - 0.5) * 1.2,
  }));
  const grouped = digits.map((_, i) => {
    const grp = i < 3 ? 0 : i < 6 ? 1 : 2;
    const idx = i - [0, 3, 6][grp];
    return { x: -2.95 + grp * 2.55 + idx * 0.82, y: -0.55, z: 0 };
  });
  // group brackets (thin bars under each group, appear on snap)
  const brackets = [0, 1, 2].map(grp => {
    const n = grp < 2 ? 3 : 4;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(n * 0.82 - 0.1, 0.09, 0.09),
      new THREE.MeshBasicMaterial({ color: 0x3ec6b8, transparent: true, opacity: 0 }));
    bar.position.set(-2.95 + grp * 2.55 + (n - 1) * 0.41, -1.12, 0);
    g.add(bar);
    return bar;
  });

  return {
    group: g,
    hud: `<div class="hud-t">WORKING MEMORY</div>
      <div class="hud-big" id="hud-big">≈4</div>
      <div class="hud-sub" id="hud-sub">new chunks at once</div>
      ${barRow('hud-bar-a', 'slots used', 'hud-val-a')}`,
    timeline(segs) {
      const b = bounds(segs, ['chunks', 'digits']);
      const rig = new CameraRig([
        { t: 0, az: -0.14, el: 0.14, rad: 8.2, target: [0.55, -0.35, 0] },
        { t: b.chunks[1], az: 0.08, el: 0.16, rad: 7.8, target: [0.55, -0.35, 0] },
        { t: b.digits[0] + segs.digits * 0.5, az: -0.06, el: 0.2, rad: 8.6, target: [0.55, -0.55, 0] },
        { t: b.dur, az: 0.1, el: 0.18, rad: 8.2, target: [0.55, -0.5, 0] },
      ]);
      const labels = [
        { id: 'chunks', x: 720, y: 250, color: '#ffc24b', elbow: true,
          lineFrom: [200, 30], anchor: () => localToWorld(chunkCubes[1], { x: 0, y: 0.55, z: 0.3 }),
          show: t => win(t, b.chunks, 0.3, 0.45, 0.88, 1.0) },
        { id: 'fifth', x: 1540, y: 700, color: '#ff6b5e', elbow: true,
          lineFrom: [-180, -30], anchor: () => localToWorld(chunkCubes[4], { x: 0.3, y: 0.3, z: 0.3 }),
          show: t => win(t, b.chunks, 0.68, 0.8, 0.95, 1.05) },
        { id: 'group', x: 1180, y: 215, color: '#3ec6b8', elbow: true,
          lineFrom: [0, 60], anchor: () => localToWorld(g, { x: 0.4, y: -0.5, z: 0.4 }),
          show: t => win(t, b.digits, 0.72, 0.84, 0.97, 1.05) },
      ];
      return { b, rig, labels };
    },
    update(t, { b }) {
      const inDigits = t >= b.digits[0];
      shelf.visible = !inDigits || frac(t, b.digits, 0, 0.12) < 1;
      shelf.position.y = -1.15 - 1.6 * frac(t, b.digits, 0, 0.14);
      // chunk cubes drop onto shelf one by one; 5th bounces off
      chunkCubes.forEach((c, i) => {
        if (i < 4) {
          const k = frac(t, b.chunks, 0.06 + i * 0.13, 0.3 + i * 0.13, easeOutCubic);
          c.visible = k > 0 && !inDigits;
          c.position.set(shelfX(i), lerp(2.6, -0.52, k), 0);
          c.rotation.set(0, (1 - k) * 0.8, 0);
          const squash = 1 - 0.16 * pulseAt(k, 0.82, 0.18);
          c.scale.set(1 / squash, squash, 1 / squash);
        } else {
          const kDrop = frac(t, b.chunks, 0.58, 0.74, easeInOutCubic);
          const kFall = frac(t, b.chunks, 0.74, 0.97, easeInOutCubic);
          c.visible = kDrop > 0 && !inDigits;
          c.position.set(
            lerp(shelfX(4), shelfX(4) + 1.7, kFall),
            kFall > 0 ? lerp(-0.52, -3.1, kFall * kFall)
                      : lerp(2.6, -0.52, kDrop),
            0);
          c.rotation.set(kFall * 2.4, 0.4 * (1 - kDrop), kFall * 1.6);
          c.scale.setScalar(1);
        }
      });
      // digit cubes: rain scattered -> vanish-grey -> snap into groups
      digitCubes.forEach((c, i) => {
        const kFall = frac(t, b.digits, 0.04 + i * 0.028, 0.34 + i * 0.028,
          easeInOutCubic);
        const kSnap = frac(t, b.digits, 0.58 + i * 0.022, 0.8 + i * 0.022,
          easeOutBack);
        c.visible = inDigits && kFall > 0;
        const s = scatter[i], gr = grouped[i];
        const fallY = lerp(3.1, s.y, kFall * (2 - kFall));
        c.position.set(
          lerp(lerp(gr.x, s.x, kFall), gr.x, kSnap),
          lerp(fallY, gr.y + 0.35 * Math.sin(Math.min(1, kSnap) * Math.PI), kSnap),
          lerp(s.z * kFall, 0, kSnap));
        c.rotation.set(s.rx * kFall * (1 - kSnap), s.ry * kFall * (1 - kSnap),
          s.rz * kFall * (1 - kSnap));
        const grey = 1 - 0.45 * frac(t, b.digits, 0.4, 0.55) * (1 - kSnap);
        c.material.color.setScalar(grey);
        c.scale.setScalar(1 + 0.12 * pulseAt(kSnap, 0.8, 0.2));
      });
      brackets.forEach((bar, i) => {
        bar.material.opacity = 0.95 * frac(t, b.digits, 0.8 + i * 0.04, 0.9 + i * 0.04);
      });
      hudEl.style.opacity = 1;
      hudSet('hud-big', inDigits ? '555 014 8826' : '≈4');
      hudSet('hud-sub', inDigits
        ? (t > b.digits[0] + (b.digits[1] - b.digits[0]) * 0.6
            ? 'grouped into 3 chunks' : 'ten digits… vanishing')
        : 'new chunks at once');
      hudBar('hud-bar-a', inDigits
        ? frac(t, b.digits, 0.58, 0.88) : frac(t, b.chunks, 0.1, 0.62),
        inDigits ? '#3ec6b8' : '#ffc24b');
      hudSet('hud-val-a', inDigits ? '3 groups' : '4 / 4');
    },
  };
}

// ================= 3D-3 CHESS TREE (sentences 17-18) =======================
// Instanced board + lathe pieces; seeded branching move-tree grows above
// the board (drawRange), then camera pulls back into an atom-dot field
// while the HUD exponent counts to 120 vs 80.
function lathePiece(profile, mat) {
  const pts = profile.map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 26), mat);
}
function buildChess() {
  const g = new THREE.Group(); g.position.x = 0.55; scene.add(g);
  const rnd = seededRandom(303);
  const SQ = 0.62, boardY = -1.55;
  const tiles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(SQ, 0.14, SQ), std(0xffffff, { roughness: 0.5 }), 64);
  {
    const m = new THREE.Matrix4(), c = new THREE.Color();
    let i = 0;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      m.setPosition((f - 3.5) * SQ, boardY, (r - 3.5) * SQ);
      tiles.setMatrixAt(i, m);
      tiles.setColorAt(i, c.setHex((r + f) % 2 ? 0x3a2e5e : 0xfff3d6));
      i++;
    }
  }
  g.add(tiles);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.18, 5.5),
    std(0x241c52, { roughness: 0.6 }));
  frame.position.y = boardY - 0.14; g.add(frame);

  const PAWN = [[0.01, 0], [0.2, 0], [0.2, 0.07], [0.11, 0.16], [0.09, 0.34],
    [0.15, 0.42], [0.15, 0.5], [0.01, 0.56]];
  const ROOK = [[0.01, 0], [0.22, 0], [0.22, 0.08], [0.13, 0.18], [0.13, 0.5],
    [0.2, 0.56], [0.2, 0.72], [0.01, 0.72]];
  const QUEEN = [[0.01, 0], [0.23, 0], [0.23, 0.08], [0.12, 0.2], [0.1, 0.55],
    [0.19, 0.7], [0.13, 0.88], [0.05, 1.0], [0.01, 1.04]];
  const KING = [[0.01, 0], [0.24, 0], [0.24, 0.08], [0.13, 0.2], [0.11, 0.6],
    [0.2, 0.76], [0.14, 0.95], [0.06, 1.08], [0.01, 1.12]];
  const white = std(0xfff6e9, { roughness: 0.35 });
  const black = std(0x2a2150, { roughness: 0.35 });
  const pieces = new THREE.Group(); g.add(pieces);
  const setup = [
    [KING, white, 4, 0], [QUEEN, white, 3, 0], [ROOK, white, 0, 0],
    [ROOK, white, 7, 0], [PAWN, white, 2, 1], [PAWN, white, 4, 2],
    [PAWN, white, 5, 1], [KING, black, 4, 7], [QUEEN, black, 3, 7],
    [ROOK, black, 0, 7], [ROOK, black, 7, 7], [PAWN, black, 3, 5],
    [PAWN, black, 5, 6], [PAWN, black, 6, 5],
  ];
  for (const [prof, mat, f, r] of setup) {
    const p = lathePiece(prof, mat);
    p.position.set((f - 3.5) * SQ, boardY + 0.07, (r - 3.5) * SQ);
    pieces.add(p);
  }
  const heroGlow = glowSprite(0xffc24b, 2.2, 0.5);
  heroGlow.position.set((4 - 3.5) * SQ, boardY + 0.8, (0 - 3.5) * SQ);
  g.add(heroGlow);

  // move tree: generations of seeded branches rising from the board
  const treeNodes = [V3(0, boardY + 1.15, 0)], treeEdges = [];
  let frontier = [0];
  for (let gen = 0; gen < 5; gen++) {
    const next = [];
    for (const ni of frontier) {
      const base = treeNodes[ni];
      const kids = gen < 3 ? 3 : 2;
      for (let k = 0; k < kids; k++) {
        const spread = 0.55 + gen * 0.34;
        const p = V3(
          base.x + (rnd() - 0.5) * 2 * spread + (k - (kids - 1) / 2) * spread * 0.9,
          base.y + 0.78 - gen * 0.05,
          base.z + (rnd() - 0.5) * 1.5);
        treeNodes.push(p);
        treeEdges.push([ni, treeNodes.length - 1, gen]);
        next.push(treeNodes.length - 1);
      }
    }
    frontier = next;
  }
  const edgePos = [], edgeCol = [];
  const cA = new THREE.Color(0xffc24b), cB = new THREE.Color(0x7ae8ff),
        cC = new THREE.Color(0xb18cff);
  for (const [a, b2, gen] of treeEdges) {
    edgePos.push(treeNodes[a], treeNodes[b2]);
    const c = gen < 2 ? cA.clone().lerp(cB, gen / 2)
                      : cB.clone().lerp(cC, (gen - 2) / 3);
    edgeCol.push(c.r, c.g, c.b, c.r, c.g, c.b);
  }
  const treeGeo = new THREE.BufferGeometry().setFromPoints(edgePos);
  treeGeo.setAttribute('color',
    new THREE.BufferAttribute(new Float32Array(edgeCol), 3));
  const tree = new THREE.LineSegments(treeGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.95 }));
  g.add(tree);
  const nodeGeo = new THREE.BufferGeometry().setFromPoints(treeNodes);
  const nodes = new THREE.Points(nodeGeo, new THREE.PointsMaterial({
    color: 0xffe9a8, size: 0.11, transparent: true, opacity: 0.95,
    depthWrite: false }));
  g.add(nodes);

  // atom field (sentence 18)
  const ATOMS = 900, atomPos = [];
  for (let i = 0; i < ATOMS; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 2 - 1);
    const r = 6.5 + rnd() * 5.5;
    atomPos.push(V3(r * Math.sin(ph) * Math.cos(th),
                    r * Math.cos(ph) * 0.72, r * Math.sin(ph) * Math.sin(th) - 2));
  }
  const atomGeo = new THREE.BufferGeometry().setFromPoints(atomPos);
  const atomMat = new THREE.PointsMaterial({ color: 0x9fd8ff, size: 0.09,
    transparent: true, opacity: 0, depthWrite: false });
  const atoms = new THREE.Points(atomGeo, atomMat);
  g.add(atoms);

  return {
    group: g,
    hud: `<div class="hud-t">POSSIBLE CHESS GAMES</div>
      <div class="hud-big" id="hud-big">10⁰</div>
      <div class="hud-sub" id="hud-sub">branching…</div>
      ${barRow('hud-bar-a', 'chess games', 'hud-val-a')}
      ${barRow('hud-bar-b', 'atoms in universe', 'hud-val-b')}`,
    timeline(segs) {
      const b = bounds(segs, ['tree', 'atoms']);
      const rig = new CameraRig([
        { t: 0, az: -0.3, el: 0.42, rad: 8.6, target: [0.55, -0.5, 0] },
        { t: b.tree[0] + segs.tree * 0.45, az: 0.05, el: 0.34, rad: 9.4, target: [0.55, 0.1, 0] },
        { t: b.tree[1], az: 0.3, el: 0.3, rad: 9.8, target: [0.55, 0.35, 0] },
        { t: b.atoms[0] + segs.atoms * 0.55, az: 0.55, el: 0.24, rad: 14.5, target: [0.55, 0.2, 0] },
        { t: b.dur, az: 0.62, el: 0.22, rad: 15.5, target: [0.55, 0.2, 0] },
      ]);
      const labels = [
        { id: 'tree', x: 720, y: 250, color: '#ffc24b', elbow: true,
          lineFrom: [210, 30], anchor: () => localToWorld(g, { x: -0.8, y: 1.6, z: 0 }),
          show: t => win(t, b.tree, 0.35, 0.5, 0.9, 1.0) },
        { id: 'games', x: 730, y: 720, color: '#7ae8ff', elbow: true,
          lineFrom: [210, -30], anchor: () => localToWorld(g, { x: -0.4, y: 2.6, z: 0 }),
          show: t => win(t, b.atoms, 0.3, 0.45, 0.92, 1.05) },
        { id: 'atoms', x: 1540, y: 730, color: '#9fd8ff', elbow: true,
          lineFrom: [-200, -30], anchor: () => localToWorld(g, { x: 3.4, y: 2.2, z: -1 }),
          show: t => win(t, b.atoms, 0.55, 0.7, 0.95, 1.05) },
      ];
      return { b, rig, labels };
    },
    update(t, { b }) {
      const kGrow = frac(t, b.tree, 0.08, 0.92, easeInOutCubic);
      const edgeCount = Math.floor(treeEdges.length * kGrow);
      treeGeo.setDrawRange(0, edgeCount * 2);
      nodeGeo.setDrawRange(0, Math.floor(treeNodes.length * kGrow));
      tree.material.opacity = 0.95;
      nodes.material.size = 0.1 + 0.03 * Math.sin(t * 4);
      heroGlow.material.opacity = 0.35 + 0.2 * Math.sin(t * 3.2);
      pieces.position.y = 0.03 * Math.sin(t * 1.4);
      const kAtoms = frac(t, b.atoms, 0.1, 0.6);
      atomMat.opacity = 0.85 * kAtoms;
      atoms.rotation.y = 0.05 * t;
      const exp = Math.round(120 * frac(t, b.atoms, 0.05, 0.75, easeInOutCubic));
      const sup = String(exp).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
      hudEl.style.opacity = 1;
      hudSet('hud-big', '10' + sup);
      hudSet('hud-sub', t < b.atoms[0] ? 'branching faster than anyone can follow'
        : exp < 120 ? 'counting possible games…' : 'possible chess games');
      hudBar('hud-bar-a', exp / 120, '#7ae8ff');
      hudBar('hud-bar-b', (80 / 120) * frac(t, b.atoms, 0.5, 0.85), '#9fd8ff');
      hudSet('hud-val-a', '10¹²⁰');
      hudSet('hud-val-b', '10⁸⁰');
    },
  };
}

// ================= 3D-4 INVENTION (sentence 19) =============================
// Generic machine (gears/rings/core/arms) in exploded view; parts fly
// together in reverse-explode while the wrench sits untouched.
function gearMesh(r, teeth, depth, mat) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.8;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.3, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape,
    { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, mat);
}
function buildInvention() {
  const g = new THREE.Group(); g.position.x = 0.55; scene.add(g);
  const machine = new THREE.Group(); machine.position.y = 0.1; g.add(machine);
  const parts = []; // {obj, base, dir, dist, spin}
  function part(obj, base, dir, dist, spin = 0) {
    obj.position.copy(base);
    machine.add(obj);
    parts.push({ obj, base: base.clone(), dir: dir.clone().normalize(),
      dist, spin, baseRot: obj.rotation.clone() });
    return obj;
  }
  const coreMat = std(0x7ae8ff, { emissive: 0x1b6e8a, emissiveIntensity: 0.7,
    roughness: 0.25 });
  const core = part(new THREE.Mesh(new THREE.SphereGeometry(0.62, 36, 26), coreMat),
    V3(0, 0.25, 0), V3(0, 1, 0), 0.0);
  const coreGlow = glowSprite(0x7ae8ff, 2.6, 0.4);
  core.add(coreGlow);
  const gearA = part(gearMesh(0.95, 12, 0.3, std(0xffc24b, { metalness: 0.35, roughness: 0.4 })),
    V3(-1.15, 0.55, 0.15), V3(-1, 0.45, 0.3), 2.1, 1.6);
  const gearB = part(gearMesh(0.68, 10, 0.26, std(0xf07f2e, { metalness: 0.35, roughness: 0.4 })),
    V3(1.05, -0.35, 0.2), V3(1, -0.3, 0.35), 2.2, -2.2);
  const ringA = part(new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.11, 14, 56),
    std(0xb18cff, { metalness: 0.4, roughness: 0.35 })),
    V3(0, 0.25, 0), V3(0.2, 0.8, -1), 2.4, 0.8);
  ringA.rotation.x = Math.PI / 2.6;
  parts[parts.length - 1].baseRot = ringA.rotation.clone();
  const ringB = part(new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.09, 14, 48),
    std(0x3ec6b8, { metalness: 0.4, roughness: 0.35 })),
    V3(0, 0.25, 0), V3(-0.7, -0.5, 1), 2.3, -1.1);
  ringB.rotation.y = Math.PI / 3;
  parts[parts.length - 1].baseRot = ringB.rotation.clone();
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.9, 6, 14),
      std(0x8a93b8, { metalness: 0.5, roughness: 0.35 }));
    upper.position.y = 0.45; arm.add(upper);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.62, 18),
      std(0xf04e3e, { roughness: 0.45 }));
    claw.position.y = 1.2; arm.add(claw);
    arm.rotation.z = sx * 0.85;
    part(arm, V3(sx * 1.55, -0.55, -0.2), V3(sx, -0.55, -0.3), 2.0, sx * 0.7);
    parts[parts.length - 1].baseRot = arm.rotation.clone();
  }
  const base = part(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.42, 36),
    std(0x3a2e5e, { roughness: 0.5 })),
    V3(0, -1.35, 0), V3(0, -1, 0.2), 1.7);
  const panel = part(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.8, 0.14),
    std(0x1e1845, { emissive: 0x2e7fb8, emissiveIntensity: 0.55 })),
    V3(1.5, 1.05, -0.5), V3(0.9, 0.9, -0.6), 2.2, 0.5);
  panel.rotation.y = -0.5;
  parts[parts.length - 1].baseRot = panel.rotation.clone();
  const pipe = part(new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.13, 12, 32, Math.PI * 1.25),
    std(0xff8fab, { metalness: 0.3, roughness: 0.4 })),
    V3(-1.35, -0.75, 0.35), V3(-1, -0.7, 0.5), 2.0, 0.9);

  // wrench, untouched on a side pedestal
  const tool = new THREE.Group(); tool.position.set(3.15, -1.5, 0.6); g.add(tool);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.9, 24),
    std(0x3a2e5e));
  ped.position.y = -0.45; tool.add(ped);
  const wrench = new THREE.Group(); wrench.rotation.z = 0.7; tool.add(wrench);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.85, 6, 12),
    std(0xb9c8ff, { metalness: 0.65, roughness: 0.3 }));
  wrench.add(handle);
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.11, 10, 24, Math.PI * 1.5),
    std(0xb9c8ff, { metalness: 0.65, roughness: 0.3 }));
  jaw.position.y = 0.62; jaw.rotation.z = 2.2; wrench.add(jaw);
  wrench.position.y = 0.45;

  return {
    group: g,
    hud: `<div class="hud-t">INVENTION</div>
      <div class="hud-big" id="hud-big">0%</div>
      <div class="hud-sub" id="hud-sub">seeing how parts fit…</div>
      ${barRow('hud-bar-a', 'assembled', 'hud-val-a')}`,
    timeline(segs) {
      const b = bounds(segs, ['scatter', 'assemble', 'glow']);
      const rig = new CameraRig([
        { t: 0, az: -0.42, el: 0.18, rad: 9.2, target: [0.7, -0.1, 0] },
        { t: b.scatter[1], az: -0.2, el: 0.16, rad: 8.8, target: [0.65, -0.05, 0] },
        { t: b.assemble[1], az: 0.22, el: 0.14, rad: 8.0, target: [0.6, 0, 0] },
        { t: b.dur, az: 0.34, el: 0.12, rad: 7.8, target: [0.6, 0, 0] },
      ]);
      const labels = [
        { id: 'parts', x: 720, y: 250, color: '#ffc24b', elbow: true,
          lineFrom: [220, 30], anchor: () => localToWorld(gearA, { x: -0.5, y: 0.6, z: 0.3 }),
          show: t => win(t, b.scatter, 0.25, 0.45, 0.95, 1.1) },
        { id: 'tool', x: 1520, y: 760, color: '#b9c8ff', elbow: true,
          lineFrom: [-170, -40], anchor: () => localToWorld(tool, { x: 0, y: 0.7, z: 0.2 }),
          show: t => win(t, b.glow, 0.05, 0.3, 0.95, 1.1) },
      ];
      return { b, rig, labels };
    },
    update(t, { b }) {
      // k=1 exploded (scatter, slow tumble), k->0 assemble (staggered)
      const kAll = 1 - frac(t, b.assemble, 0.05, 0.95, easeInOutCubic);
      parts.forEach((p, i) => {
        const k = clamp01(kAll * 1.25 - i * 0.035);
        const kk = easeInOutCubic(k);
        p.obj.position.copy(p.base).addScaledVector(p.dir, p.dist * kk);
        p.obj.position.y += 0.09 * Math.sin(t * 1.3 + i * 1.7) * kk;
        p.obj.rotation.set(
          p.baseRot.x + kk * p.spin * 0.7 + (1 - kk) * 0,
          p.baseRot.y + kk * p.spin,
          p.baseRot.z + kk * p.spin * 0.5);
      });
      const kGlow = frac(t, b.glow, 0.05, 0.6);
      const run = Math.max(0, t - b.glow[0]) * kGlow;
      gearA.rotation.z = parts[1].baseRot.z + run * 1.9;
      gearB.rotation.z = parts[2].baseRot.z - run * 2.6;
      ringA.rotation.z = parts[3].baseRot.z + run * 0.9;
      coreMat.emissiveIntensity = 0.7 + 1.6 * kGlow + 0.25 * Math.sin(t * 6) * kGlow;
      coreGlow.material.opacity = 0.35 + 0.5 * kGlow;
      core.scale.setScalar(1 + 0.06 * kGlow * Math.sin(t * 6));
      machine.position.y = 0.1 + 0.05 * Math.sin(t * 0.9);
      const pct = Math.round((1 - kAll) * 100);
      hudEl.style.opacity = 1;
      hudSet('hud-big', kGlow > 0.5 ? 'IT WORKS' : pct + '%');
      hudSet('hud-sub', t < b.assemble[0] ? 'seeing how parts fit…'
        : kGlow > 0.5 ? 'before touching a single tool' : 'assembling in your head…');
      hudBar('hud-bar-a', 1 - kAll, '#3ec6b8');
      hudSet('hud-val-a', pct + '%');
    },
  };
}

// ================= 3D-5 CITY GRID (sentences 20-21) ========================
// Instanced night city, red waste nodes + power lines; redesign sweep
// turns nodes/lines green, traffic speeds up smoothly.
function buildCity() {
  const g = new THREE.Group(); g.position.x = 0.55; scene.add(g);
  const rnd = seededRandom(505);
  const winTex = canvasTex(256, 256, (x) => {
    x.fillStyle = '#2a2150'; x.fillRect(0, 0, 256, 256);
    const r = seededRandom(77);
    for (let row = 0; row < 10; row++) for (let col = 0; col < 6; col++) {
      x.fillStyle = r() < 0.62 ? '#ffe9a8' : '#3a2e5e';
      x.globalAlpha = 0.55 + r() * 0.45;
      x.fillRect(14 + col * 40, 14 + row * 24, 24, 14);
    }
    x.globalAlpha = 1;
  });
  const COLS = 9, ROWS = 7, CELL = 1.15;
  const buildings = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.82, 1, 0.82),
    std(0xffffff, { map: winTex, emissive: 0xffc24b, emissiveMap: winTex,
      emissiveIntensity: 0.5, roughness: 0.7 }), COLS * ROWS);
  const heights = [];
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(),
          pos = new THREE.Vector3(), scl = new THREE.Vector3();
    let i = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const h = 0.7 + rnd() * rnd() * 3.1;
      heights.push(h);
      pos.set((c - (COLS - 1) / 2) * CELL, h / 2 - 1.9,
              (r - (ROWS - 1) / 2) * CELL);
      scl.set(1, h, 1);
      m.compose(pos, q, scl);
      buildings.setMatrixAt(i++, m);
    }
  }
  g.add(buildings);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 10.5),
    std(0x171233, { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.92; g.add(ground);
  // road grid lines
  const roadPos = [];
  for (let c = 0; c <= COLS; c++) {
    const x = (c - COLS / 2) * CELL;
    roadPos.push(V3(x, -1.9, -ROWS * CELL / 2), V3(x, -1.9, ROWS * CELL / 2));
  }
  for (let r = 0; r <= ROWS; r++) {
    const z = (r - ROWS / 2) * CELL;
    roadPos.push(V3(-COLS * CELL / 2, -1.9, z), V3(COLS * CELL / 2, -1.9, z));
  }
  g.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(roadPos),
    new THREE.LineBasicMaterial({ color: 0x4a5da8, transparent: true, opacity: 0.8 })));

  // power nodes on rooftops + lines between neighbours
  const nodeIdx = [];
  for (let i = 0; i < COLS * ROWS; i++) if (rnd() < 0.62) nodeIdx.push(i);
  const nodePos = nodeIdx.map(i => {
    const c = i % COLS, r = Math.floor(i / COLS);
    return V3((c - (COLS - 1) / 2) * CELL, heights[i] - 1.78,
              (r - (ROWS - 1) / 2) * CELL);
  });
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff }), nodePos.length);
  {
    const m = new THREE.Matrix4();
    nodePos.forEach((p, i) => { m.setPosition(p); nodes.setMatrixAt(i, m); });
  }
  g.add(nodes);
  const linePos = [];
  nodePos.forEach((p, i) => {
    const near = nodePos.map((q, j) => [q.distanceToSquared(p), j])
      .filter(([d, j]) => j > i && d < 3.4).slice(0, 2);
    for (const [, j] of near) linePos.push(p, nodePos[j]);
  });
  const lineMat = new THREE.LineBasicMaterial({ color: 0xff4a3d,
    transparent: true, opacity: 0.85 });
  g.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePos), lineMat));
  const cityGlow = glowSprite(0xff4a3d, 11, 0.16);
  cityGlow.position.y = 0.4; g.add(cityGlow);

  // traffic dots on horizontal roads (closed-form position of t)
  const CARS = 130, carSeed = [];
  for (let i = 0; i < CARS; i++) {
    carSeed.push({ lane: Math.floor(rnd() * (ROWS + 1)),
      x0: rnd() * 11, speed: 0.5 + rnd() * 0.9, dir: rnd() < 0.5 ? 1 : -1 });
  }
  const carGeo = new THREE.BufferGeometry();
  const carPos = new Float32Array(CARS * 3);
  carGeo.setAttribute('position', new THREE.BufferAttribute(carPos, 3));
  const cars = new THREE.Points(carGeo, new THREE.PointsMaterial({
    color: 0xffe9a8, size: 0.14, transparent: true, opacity: 0.95,
    depthWrite: false }));
  g.add(cars);

  const _c = new THREE.Color(), _red = new THREE.Color(0xff4a3d),
        _green = new THREE.Color(0x3ec6b8);
  return {
    group: g,
    hud: `<div class="hud-t">CITY GRID</div>
      <div class="hud-big" id="hud-big">WASTE</div>
      <div class="hud-sub" id="hud-sub">every wasted watt glowing red</div>
      ${barRow('hud-bar-a', 'wasted energy', 'hud-val-a')}
      ${barRow('hud-bar-b', 'grid efficiency', 'hud-val-b')}`,
    timeline(segs) {
      const b = bounds(segs, ['broken', 'redesign']);
      const rig = new CameraRig([
        { t: 0, az: -0.5, el: 0.52, rad: 12.5, target: [0.55, -0.7, 0] },
        { t: b.broken[1], az: -0.18, el: 0.48, rad: 11.8, target: [0.55, -0.7, 0] },
        { t: b.redesign[0] + segs.redesign * 0.55, az: 0.28, el: 0.44, rad: 11.2, target: [0.55, -0.7, 0] },
        { t: b.dur, az: 0.42, el: 0.42, rad: 11.6, target: [0.55, -0.7, 0] },
      ]);
      const labels = [
        { id: 'waste', x: 730, y: 250, color: '#ff6b5e', elbow: true,
          lineFrom: [230, 30], anchor: () => localToWorld(g, { x: -2.2, y: 0.9, z: 0.5 }),
          show: t => win(t, b.broken, 0.3, 0.45, 0.9, 1.0) },
        { id: 'traffic', x: 700, y: 720, color: '#ffe9a8', elbow: true,
          lineFrom: [160, -30], anchor: () => localToWorld(g, { x: -3.2, y: -1.7, z: 1.6 }),
          show: t => win(t, b.redesign, 0.12, 0.26, 0.62, 0.76) },
        { id: 'batteries', x: 1560, y: 660, color: '#3ec6b8', elbow: true,
          lineFrom: [-180, -30], anchor: () => localToWorld(g, { x: 3.1, y: 0.4, z: -0.6 }),
          show: t => win(t, b.redesign, 0.34, 0.48, 0.8, 0.92) },
        { id: 'hospitals', x: 1540, y: 300, color: '#ff8fab', elbow: true,
          lineFrom: [-200, 30], anchor: () => localToWorld(g, { x: 2.4, y: 1.5, z: -1.4 }),
          show: t => win(t, b.redesign, 0.55, 0.69, 0.96, 1.08) },
      ];
      return { b, rig, labels };
    },
    update(t, { b }) {
      const sweep = frac(t, b.redesign, 0.08, 0.82, easeInOutCubic);
      nodePos.forEach((p, i) => {
        const local = clamp01(sweep * 1.5 - (p.x + 5) / 10 * 0.5);
        const pulse = 0.72 + 0.28 * Math.sin(t * 5 + i * 1.3);
        _c.copy(_red).multiplyScalar(pulse).lerp(_green, local);
        nodes.setColorAt(i, _c);
      });
      if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
      lineMat.color.copy(_red).lerp(_green, sweep);
      cityGlow.material.color.copy(_red).lerp(_green, sweep);
      cityGlow.material.opacity = 0.16 - 0.05 * sweep;
      // traffic: slow/jerky when broken, smooth+fast after redesign.
      // Closed form: distance = v1*t1 + v2*t2 across the boundary.
      const tb = b.redesign[0];
      carSeed.forEach((s, i) => {
        const v1 = s.speed * 0.55, v2 = s.speed * 1.7;
        const dist = t <= tb ? v1 * t : v1 * tb + v2 * (t - tb);
        const span = 11.5;
        let x = (s.x0 + s.dir * dist) % span;
        if (x < 0) x += span;
        carPos.set([x - span / 2, -1.82,
          (s.lane - ROWS / 2) * CELL + (s.dir > 0 ? 0.14 : -0.14)], i * 3);
      });
      carGeo.attributes.position.needsUpdate = true;
      hudEl.style.opacity = 1;
      hudSet('hud-big', sweep > 0.85 ? 'OPTIMIZED' : sweep > 0.05 ? 'REDESIGN…' : 'WASTE');
      hudSet('hud-sub', sweep > 0.05
        ? 'traffic · batteries · hospitals' : 'every wasted watt glowing red');
      hudBar('hud-bar-a', 1 - sweep * 0.92, sweep > 0.5 ? '#3ec6b8' : '#ff4a3d');
      hudBar('hud-bar-b', 0.18 + sweep * 0.8, '#3ec6b8');
      hudSet('hud-val-a', sweep > 0.85 ? 'low' : 'high');
      hudSet('hud-val-b', sweep > 0.85 ? 'high' : 'low');
    },
  };
}

// ================= registry / public API ====================================
const INSERTS = {
  brain: buildBrain(), memory: buildMemory(), chess: buildChess(),
  invention: buildInvention(), city: buildCity(),
};
let active = null, TL = null, labelProj = null;

function buildLabels(name, defs) {
  const box = document.getElementById('labels');
  const svg = document.getElementById('leaders');
  box.innerHTML = ''; svg.innerHTML = '';
  const texts = CFG.inserts[name].labels || {};
  const full = defs.map(d => {
    const el = document.createElement('div');
    el.className = 'label'; el.id = 'lab-' + d.id;
    el.style.borderLeftColor = d.color;
    const tx = texts[d.id] || {};
    el.innerHTML = `<div class="t">${tx.t || d.id}</div>` +
      (tx.s ? `<div class="s">${tx.s}</div>` : '');
    box.appendChild(el);
    return { ...d, el };
  });
  labelProj = new LabelProjector({ svg, camera, width: W, height: H, labels: full });
}

function applyConfig() {
  const name = CFG.insert;
  if (!INSERTS[name]) throw new Error('unknown insert: ' + name +
    ' (brain|memory|chess|invention|city)');
  for (const [n, ins] of Object.entries(INSERTS))
    ins.group.visible = n === name;
  active = INSERTS[name];
  TL = active.timeline(CFG.inserts[name].segments);
  TL.dur = TL.b.dur;
  hudEl.innerHTML = active.hud;
  for (const k in hudCache) delete hudCache[k];
  buildLabels(name, TL.labels);
  const title = document.getElementById('title');
  title.querySelector('.t').textContent = CFG.title.t;
  title.querySelector('.s').textContent = CFG.title.s;
  title.style.opacity = CFG.show.title ? 1 : 0;
  return TL.dur;
}

function renderTime(t) {
  t = Math.max(0, Math.min(TL.dur, t));
  TL.rig.apply(camera, t);
  active.update(t, TL);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
  labelProj.update(t);
}

window.setConfig = function (cfg) {
  mergeCfg(CFG, normalizeCfg(cfg));
  const dur = applyConfig();
  renderTime(0);
  return dur;
};
window.duration = () => TL.dur;
window.getConfig = () => structuredClone(CFG);
window.renderTime = renderTime;
window.renderFrame = frame => renderTime(frame / CFG.fps);
window.inserts = () => Object.keys(INSERTS);

// optional ?config=<urlencoded JSON> / ?insert=<name> for previews
const qs = new URLSearchParams(location.search);
applyConfig();
const urlCfg = qs.get('config');
if (urlCfg) { try { window.setConfig(JSON.parse(urlCfg)); }
  catch (e) { console.log('bad config', e.message); } }
else if (qs.get('insert')) window.setConfig({ insert: qs.get('insert') });
window.ready = true;
renderTime(0);
