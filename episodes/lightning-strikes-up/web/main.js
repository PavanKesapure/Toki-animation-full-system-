// Lightning Actually Strikes UP! — Three.js inserts (cloud / leader / return).
// One 3D set: slate-teal cloud cutaway upar, wet ground + tower + tree neeche,
// warm amber dusk (anti-default: no dark-navy neon). Deterministic renderTime(t);
// three.quarks VFX via lib/vfx.js (chargeDust, leaderTrail, streamerBurst,
// returnPlume, thunderRing, rainStreaks, embers), vfx.seek(t) per frame,
// sequential render only. Camera: named moves per PLAN (punch-in, pull-back
// reveal, orbit arc, crane rise/drop, tracking, whip, freeze, slow-mo ramp).
// Toki projected from 3D anchors inside the set — floats in cloud, descends
// with leader, rides return stroke up. Never corner statue.
import * as THREE from 'three';
import * as Q from 'three.quarks';
import { seg, envelope, lerp, clamp01, seededRandom, smooth, easeOutCubic,
  CameraRig, LabelProjector, projectToScreen } from './lib/kit.js';
import { createVFX } from './lib/vfx.js';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true });
renderer.setSize(1920, 1080, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8a5c38, 26, 55);
const camera = new THREE.PerspectiveCamera(38, 1920 / 1080, 0.1, 120);
scene.add(new THREE.HemisphereLight(0xffd9a8, 0x4a3a2c, 1.3));
const key = new THREE.DirectionalLight(0xffc98a, 2.4); key.position.set(-7, 4, 8); scene.add(key);
const rim = new THREE.DirectionalLight(0x7fd8c8, 0.7); rim.position.set(6, 6, -6); scene.add(rim);
const boltLight = new THREE.PointLight(0xfff2d0, 0, 30); scene.add(boltLight);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- sky backdrop (warm amber dusk, painted canvas) ----------
function skyTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'); const rng = seededRandom(31);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2e4a54'); gr.addColorStop(0.38, '#6e5a4a');
  gr.addColorStop(0.66, '#c97a38'); gr.addColorStop(0.85, '#e89a4a'); gr.addColorStop(1, '#5a3a26');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const sun = g.createRadialGradient(210, 400, 8, 210, 400, 260);
  sun.addColorStop(0, 'rgba(255,230,180,0.95)'); sun.addColorStop(0.25, 'rgba(255,180,90,0.55)');
  sun.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = sun; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,240,210,0.9)'; g.beginPath(); g.arc(210, 400, 34, 0, 7); g.fill();
  for (let i = 0; i < 46; i++) { // distant slate cloud bands
    g.fillStyle = `rgba(46,66,74,${0.16 + rng() * 0.3})`;
    const x = rng() * 1024, y = rng() * 300, w = 130 + rng() * 320, h = 16 + rng() * 42;
    g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 500; i++) { // grain
    g.fillStyle = `rgba(255,240,220,${rng() * 0.05})`;
    g.fillRect(rng() * 1024, rng() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const sky = new THREE.Mesh(new THREE.PlaneGeometry(78, 38),
  new THREE.MeshBasicMaterial({ map: skyTexture(), fog: false }));
sky.position.set(0, 4, -17); scene.add(sky);

function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(0.4, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const creamGlow = glowTexture('rgba(255,248,225,1)', 'rgba(255,190,90,.4)');
const tealGlow = glowTexture('rgba(190,255,240,.95)', 'rgba(47,191,168,.35)');
function glowSprite(tex, scale) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(scale); scene.add(s); return s;
}
const pulseGlow = glowSprite(creamGlow, 2.5);
const connectGlow = glowSprite(creamGlow, 2.4);
const cloudGlow = glowSprite(creamGlow, 5.5); cloudGlow.position.set(-0.2, 2.6, 0);
const towerGlow = glowSprite(tealGlow, 1.8); towerGlow.position.set(2.6, -0.6, 0);

// ---------- ground, hills, wet reflections ----------
const GROUND_Y = -3.4;
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(95, 40),
    new THREE.MeshStandardMaterial({ color: 0x4a3628, roughness: 0.55, metalness: 0.25 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, GROUND_Y, 2); scene.add(ground);
  const rng = seededRandom(9);
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x425e5a, roughness: 1, flatShading: true });
  [[-13, -9, 7, 3.4], [-6, -11, 9, 4.2], [5, -11, 10, 4.6], [13, -9, 8, 3.6], [0, -13, 12, 5]].forEach(([x, z, w, h]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w / 2, h, 7), hillMat);
    hill.position.set(x, GROUND_Y + h / 2 - 0.2, z); hill.rotation.y = rng() * 3; scene.add(hill);
  });
  for (let i = 0; i < 16; i++) { // amber wet streaks / puddles
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.5 + rng() * 1.1, 20),
      new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.10 + rng() * 0.13,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    p.rotation.x = -Math.PI / 2; p.scale.y = 0.32;
    p.position.set(-9 + rng() * 18, GROUND_Y + 0.02, -2 + rng() * 7); scene.add(p);
  }
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x2f554c, roughness: 1, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1 });
  [[-7.5, -3.5, 1.1], [-5.8, -4.5, 1.4], [6.8, -4, 1.3], [8.6, -3, 1.0], [5.4, -5, 1.5]].forEach(([x, z, s]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.14 * s, 0.9 * s, 7), trunkMat);
    tr.position.set(x, GROUND_Y + 0.45 * s, z); scene.add(tr);
    [0, 1, 2].forEach(j => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((1.05 - j * 0.28) * s, 1.5 * s, 8), pineMat);
      cone.position.set(x, GROUND_Y + (1.3 + j * 0.75) * s, z); scene.add(cone);
    });
  });
}
// positive shadow blob (amber glow disc on ground)
const shadowBlob = new THREE.Mesh(new THREE.CircleGeometry(2.3, 36),
  new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false }));
shadowBlob.rotation.x = -Math.PI / 2; shadowBlob.scale.y = 0.45;
shadowBlob.position.set(-0.3, GROUND_Y + 0.04, 0.4); scene.add(shadowBlob);
const shadowRing = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.35, 40),
  new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
shadowRing.rotation.x = -Math.PI / 2; shadowRing.scale.y = 0.45;
shadowRing.position.copy(shadowBlob.position); scene.add(shadowRing);

// ---------- tower, tree, house ----------
const TOWER_TOP = V3(2.6, -0.62, 0), TREE_TOP = V3(-2.9, -1.35, 0.3);
{
  const steel = new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 0.45, metalness: 0.7 });
  const tower = new THREE.Group(); tower.position.set(2.6, GROUND_Y, 0); scene.add(tower);
  const legAt = (sx, sz, y) => [sx * lerp(0.85, 0.22, y / 2.55), y, sz * lerp(0.85, 0.22, y / 2.55)];
  function bar(a, b, r = 0.045, mat = steel, parent = tower) {
    const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); parent.add(m); return m;
  }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => bar(legAt(sx, sz, 0), legAt(sx, sz, 2.55), 0.06));
  for (let i = 0; i < 4; i++) {
    const y0 = i * 0.64, y1 = y0 + 0.64;
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([sx, sz], j, arr) => {
      const [nx, nz] = arr[(j + 1) % 4];
      bar(legAt(sx, sz, y0), legAt(nx, nz, y0), 0.032);
      bar(legAt(sx, sz, y0), legAt(nx, nz, y1), 0.028);
    });
  }
  bar([0, 2.5, 0], [0, 2.95, 0], 0.05);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xff5a3c, emissive: 0xff3c1e, emissiveIntensity: 0.9 }));
  tip.position.set(0, 2.98, 0); tower.add(tip);
  // tree (hero, left)
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x503622, roughness: 1 }));
  trunk.position.set(-2.9, GROUND_Y + 0.75, 0.3); scene.add(trunk);
  const leafMats = [0x2a5248, 0x356355, 0x22453e].map(c =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
  [[0, 1.95, 0, 1.05], [-0.65, 1.6, 0.15, 0.75], [0.62, 1.66, -0.1, 0.8], [0.05, 2.45, 0, 0.7]].forEach(([dx, dy, dz, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMats[i % 3]);
    m.position.set(-2.9 + dx, GROUND_Y + dy, 0.3 + dz); m.scale.y = 0.85; scene.add(m);
  });
  // house with warm window
  const house = new THREE.Group(); house.position.set(-5.3, GROUND_Y, -0.6); scene.add(house);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.25, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x8a6a4e, roughness: 0.9 }));
  walls.position.y = 0.63; house.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.85, 4),
    new THREE.MeshStandardMaterial({ color: 0x5a3426, roughness: 0.95, flatShading: true }));
  roof.position.y = 1.68; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.78; house.add(roof);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5),
    new THREE.MeshBasicMaterial({ color: 0xffd98a }));
  win.position.set(-0.4, 0.7, 0.76); house.add(win);
  const win2 = win.clone(); win2.position.x = 0.45; house.add(win2);
}

// ---------- storm cloud cutaway ----------
const cloud = new THREE.Group(); cloud.position.set(-0.3, 3.65, -0.6); scene.add(cloud);
const cloudMats = [];
{
  const rng = seededRandom(47);
  const tints = [0x5f828a, 0x6d9198, 0x52737c, 0x7d9ea3, 0x49676f];
  for (let i = 0; i < 30; i++) {
    const a = rng() * Math.PI * 2, rr = Math.pow(rng(), 0.6);
    const x = Math.cos(a) * rr * 4.3, y = Math.sin(a) * rr * 1.15 + (rng() - 0.5) * 0.5, z = (rng() - 0.5) * 2.2;
    const front = z > 0.45; // cutaway: front puffs translucent so inside shows
    const mat = new THREE.MeshStandardMaterial({ color: tints[i % tints.length],
      roughness: 1, flatShading: true, emissive: 0x22383e, emissiveIntensity: 0.55, transparent: front, opacity: front ? 0.20 : 0.96 });
    cloudMats.push(mat);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68 + rng() * 0.72, 1), mat);
    m.position.set(x, y, z); m.scale.y = 0.72; m.rotation.set(rng() * 3, rng() * 3, 0);
    cloud.add(m);
  }
  // anvil top slab
  const anvil = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshStandardMaterial({ color: 0x6d9198, roughness: 1, flatShading: true, transparent: true, opacity: 0.92 }));
  anvil.position.set(0.4, 1.35, -0.7); anvil.scale.set(1.45, 0.36, 0.8); cloud.add(anvil);
}
// ice crystals (rise) + graupel (fall) inside cloud — pure fn of t
const iceCrystals = [], graupel = [];
{
  const rng = seededRandom(61);
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xdff6f2, emissive: 0x9fd8d0,
    emissiveIntensity: 0.55, roughness: 0.25, flatShading: true, transparent: true });
  for (let i = 0; i < 42; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.075 + rng() * 0.06), iceMat);
    m.userData = { x: -3.6 + rng() * 7.2, z: 1.25 + rng() * 0.8, ph: rng(), sp: 0.10 + rng() * 0.09, rot: rng() * 6 };
    cloud.add(m); iceCrystals.push(m);
  }
  const grMat = new THREE.MeshStandardMaterial({ color: 0xf2e4cc, roughness: 0.7, transparent: true });
  for (let i = 0; i < 42; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.065 + rng() * 0.05, 8, 6), grMat);
    m.userData = { x: -3.6 + rng() * 7.2, z: 1.25 + rng() * 0.8, ph: rng(), sp: 0.13 + rng() * 0.1 };
    cloud.add(m); graupel.push(m);
  }
  iceCrystals.mat = iceMat; graupel.mat = grMat;
}
// charge pools: amber + top, teal - bottom
function chargePool(color, emissive, yBase, seed) {
  const rng = seededRandom(seed); const group = new THREE.Group(); cloud.add(group);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
  const dots = [];
  for (let i = 0; i < 56; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055 + rng() * 0.045, 8, 6), mat);
    m.userData = { x: (rng() - 0.5) * 7.4, y: yBase + (rng() - 0.5) * 0.85, z: 1.35 + rng() * 0.7, ph: rng() * 6.28 };
    group.add(m); dots.push(m);
  }
  return { group, mat, dots, emissive };
}
const poolPlus = chargePool(0xffb84d, 0xff9a2e, 0.95, 71);
const poolMinus = chargePool(0x2fbfa8, 0x1e9a86, -1.0, 73);

// ---------- leader channel (seeded random walk) + branches ----------
const CONNECT = V3(2.45, 0.12, 0);
const channelPts = (() => {
  const rng = seededRandom(97); const pts = []; const N = 13;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const x = lerp(-0.25, CONNECT.x, Math.pow(k, 1.25)) + (i > 0 && i < N ? (rng() - 0.5) * 0.85 : 0);
    const y = lerp(2.5, CONNECT.y, k) + (i > 0 && i < N ? (rng() - 0.5) * 0.22 : 0);
    pts.push(V3(x, y, (rng() - 0.5) * 0.35));
  }
  pts[N] = CONNECT.clone(); return pts;
})();
const branchPtsList = (() => {
  const rng = seededRandom(113); const out = [];
  [3, 5, 7, 9].forEach((idx, bi) => {
    const dir = bi % 2 ? 1 : -1; const pts = [channelPts[idx].clone()];
    let p = channelPts[idx].clone();
    for (let j = 0; j < 3; j++) {
      p = p.clone().add(V3(dir * (0.35 + rng() * 0.45), -(0.32 + rng() * 0.3), (rng() - 0.5) * 0.3));
      pts.push(p.clone());
    }
    out.push(pts);
  });
  return out;
})();
function tubeSeg(a, b, r, mat) {
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, len, 7), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  scene.add(m); return m;
}
const channelSegs = [], branchSegs = [];
for (let i = 0; i < channelPts.length - 1; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false });
  channelSegs.push({ mesh: tubeSeg(channelPts[i], channelPts[i + 1], 0.078, mat), mat });
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false });
  channelSegs[i].halo = tubeSeg(channelPts[i], channelPts[i + 1], 0.23, haloMat);
  channelSegs[i].haloMat = haloMat;
}
branchPtsList.forEach(pts => {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xbfe8dd, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false });
    segs.push({ mesh: tubeSeg(pts[i], pts[i + 1], 0.032, mat), mat });
  }
  branchSegs.push(segs);
});
// upward streamers (tower wins, others die)
const streamers = [
  { from: TOWER_TOP.clone().add(V3(0, 0.36, 0)), to: CONNECT.clone(), win: true },
  { from: TREE_TOP.clone(), to: V3(-2.15, -0.25, 0.3), win: false },
  { from: V3(0.7, GROUND_Y, 0.6), to: V3(0.95, -2.05, 0.6), win: false },
  { from: V3(-5.3, GROUND_Y + 2.15, -0.6), to: V3(-4.9, -0.35, -0.6), win: false },
].map(s => {
  const mid = s.from.clone().lerp(s.to, 0.5).add(V3(0.14, 0, 0.08));
  const mat = new THREE.MeshBasicMaterial({ color: 0xd8fff4, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false });
  const a = tubeSeg(s.from, mid, 0.03, mat), b = tubeSeg(mid, s.to, 0.02, mat);
  return { ...s, mat, meshes: [a, b] };
});
// invisible wall + cracks
const wall = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 2.4),
  new THREE.MeshBasicMaterial({ color: 0xbfd8d2, transparent: true, opacity: 0,
    side: THREE.DoubleSide, depthWrite: false }));
wall.position.set(0, 0.95, -0.9); scene.add(wall);
const crackSegs = [];
{
  const rng = seededRandom(127); let p = V3(0.1, 1.55, -0.85);
  for (let i = 0; i < 9; i++) {
    const q = p.clone().add(V3((rng() - 0.35) * 0.85, -(0.16 + rng() * 0.22), 0));
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false });
    crackSegs.push({ mesh: tubeSeg(p, q, 0.022, mat), mat }); p = q;
  }
}
// thunder shock rings + distance rings
const shockRings = [0, 1, 2].map(() => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(1.1, 1.0, 0); scene.add(m); return m;
});
const distRings = [0, 1, 2].map(() => {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 64),
    new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(2.6, GROUND_Y + 0.05, 0); scene.add(m); return m;
});
// height ruler (L18) + step ruler ticks (L11)
const ruler = new THREE.Group(); scene.add(ruler);
{
  const mat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0 });
  ruler.userData.mat = mat;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, CONNECT.y - GROUND_Y, 6), mat);
  post.position.set(3.55, (CONNECT.y + GROUND_Y) / 2, 0); ruler.add(post);
  for (let i = 0; i <= 7; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(i % 7 === 0 ? 0.5 : 0.3, 0.045, 0.045), mat);
    tick.position.set(3.55, GROUND_Y + i * (CONNECT.y - GROUND_Y) / 7, 0); ruler.add(tick);
  }
}
// sun disc for L23 compare (right sky)
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40),
  new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, fog: false }));
sunDisc.position.set(-6.4, 2.7, -5); scene.add(sunDisc);
const sunGlow = glowSprite(glowTexture('rgba(255,236,190,1)', 'rgba(255,170,80,.4)'), 5);
sunGlow.position.copy(sunDisc.position);
// up arrow (hero, L1/L36) — shaft + head, cream, beside channel
const upArrow = new THREE.Group(); scene.add(upArrow);
{
  const mat = new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false });
  upArrow.userData.mat = mat;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 10), mat);
  shaft.position.y = 0; upArrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 14), mat);
  head.position.y = 2.15; upArrow.add(head);
  upArrow.position.set(4.35, 0.1, 0);
}

// ---------- labels (elbow leader lines to 3D anchors, max 2-3) ----------
const labelDefs = [
  { id: 'ice', x: 1560, y: 380, color: '#BFE8DD', t: 'ICE CRYSTALS', s: 'rise up', ins: 'cloud', seg: 2, anchor: [-2.6, 4.3, 0.4] },
  { id: 'hail', x: 1560, y: 580, color: '#FFD98A', t: 'SOFT HAIL', s: 'falls down', ins: 'cloud', seg: 2, anchor: [-1.4, 2.9, 0.4] },
  { id: 'plus', x: 1560, y: 380, color: '#FFB84D', t: '+ POSITIVE', s: 'gathers at the top', ins: 'cloud', seg: 4, anchor: [-2.2, 4.75, 0.4] },
  { id: 'minus', x: 1560, y: 580, color: '#2FBFA8', t: '− NEGATIVE', s: 'pools below', ins: 'cloud', seg: 4, anchor: [-2.0, 2.7, 0.4] },
  { id: 'shadow', x: 370, y: 330, color: '#FFB84D', t: 'POSITIVE SHADOW', s: 'follows the cloud', ins: 'cloud', seg: 6, anchor: [0.4, -3.3, 0.6] },
  { id: 'wall', x: 1560, y: 460, color: '#BFE8DD', t: 'INVISIBLE WALL', s: 'air blocks the gap', ins: 'cloud', seg: 7, anchor: [-0.8, 1.0, -0.6] },
  { id: 'crack', x: 1560, y: 460, color: '#FFF6E0', t: 'THE WALL CRACKS', s: 'first spark', ins: 'cloud', seg: 9, anchor: [0.2, 1.1, -0.6] },
  { id: 'jumps', x: 370, y: 330, color: '#BFE8DD', t: 'STEPPED LEADER', s: 'jumps of ~50 metres', ins: 'leader', seg: 0, anchor: [0.4, 1.7, 0] },
  { id: 'blind', x: 370, y: 330, color: '#FFD98A', t: 'SEARCHING BLINDLY', s: 'branches = guesses', ins: 'leader', seg: 1, anchor: [0.9, 1.1, 0] },
  { id: 'guesses', x: 1560, y: 420, color: '#FFB84D', t: 'FAILED GUESSES', s: 'the crooked record', ins: 'leader', seg: 3, anchor: [0.2, 1.5, 0] },
  { id: 'streamers', x: 370, y: 360, color: '#2FBFA8', t: 'STREAMERS', s: 'reach back UP', ins: 'leader', seg: 5, anchor: [2.6, -0.5, 0] },
  { id: 'touch', x: 1560, y: 420, color: '#FFF6E0', t: 'ONE TOUCHES', s: 'connection!', ins: 'leader', seg: 6, anchor: [2.45, 0.12, 0] },
  { id: 'third', x: 370, y: 330, color: '#FFB84D', t: '⅓ LIGHT SPEED', s: 'racing upward', ins: 'return', seg: 0, anchor: [1.2, 1.4, 0] },
  { id: 'cm', x: 1560, y: 460, color: '#FFF6E0', t: 'CENTIMETRES WIDE', s: 'the whole channel', ins: 'return', seg: 1, anchor: [1.35, 1.2, 0] },
  { id: 'shock', x: 370, y: 330, color: '#FFD98A', t: 'SHOCKWAVE', s: 'air explodes outward', ins: 'return', seg: 3, anchor: [1.1, 1.0, 0] },
  { id: 'dart', x: 370, y: 330, color: '#BFE8DD', t: 'DART LEADER', s: 'same channel, again', ins: 'return', seg: 6, anchor: [1.0, 1.3, 0] },
  { id: 'forks', x: 350, y: 300, color: '#9AB8B0', t: 'FORKS', s: 'never connected', ins: 'return', seg: 8, anchor: [-0.4, 1.2, 0] },
  { id: 'main', x: 350, y: 510, color: '#FFB84D', t: 'MAIN CHANNEL', s: 'completed the circuit', ins: 'return', seg: 8, anchor: [1.5, 0.7, 0] },
  { id: 'first', x: 370, y: 360, color: '#2FBFA8', t: 'REACHES UP FIRST', s: 'same tower, again', ins: 'return', seg: 9, anchor: [2.6, -0.4, 0] },
  { id: 'road', x: 370, y: 330, color: '#FFB84D', t: 'THE ROAD', s: 'leader only builds it', ins: 'return', seg: 10, anchor: [0.8, 1.1, 0] },
];
labelDefs.forEach(d => {
  const el = document.createElement('div'); el.className = 'label'; el.id = 'lab-' + d.id;
  el.style.borderLeftColor = d.color;
  el.innerHTML = `<div class="t">${d.t}</div><div class="s">${d.s}</div>`;
  $('labels').appendChild(el); d.el = el;
});

// ---------- config / segments ----------
const BASE = { cloud: 1, leader: 11, return: 21 };
let cfg = { insert: 'cloud', fps: 30, start: 0, segments: {} };
let segTimes = [0], duration = 0, tl = null, rig = null, vfx = null;
function lineAt(t) {
  if (segTimes.length < 2) return { si: 0, k: 0, L: BASE[cfg.insert] };
  let si = 0; const n = segTimes.length - 1;
  while (si < n - 1 && t >= segTimes[si + 1]) si++;
  const k = clamp01((t - segTimes[si]) / Math.max(0.01, segTimes[si + 1] - segTimes[si]));
  return { si, k, L: BASE[cfg.insert] + si };
}
const labelProjector = new LabelProjector({
  svg: $('leaders'), camera, width: 1920, height: 1080,
  labels: labelDefs.map(d => ({
    id: 'lab-' + d.id, x: d.x, y: d.y, color: d.color, elbow: true, lineFrom: [d.x > 960 ? -150 : 150, 0],
    anchor: () => ({ x: d.anchor[0], y: d.anchor[1], z: d.anchor[2] }),
    show: t => {
      if (cfg.insert !== d.ins) return 0;
      const s0 = segTimes[d.seg] ?? 0, s1 = segTimes[d.seg + 1] ?? duration;
      return envelope(t, s0 + 0.4, s0 + 0.9, s1 - 0.45, s1 - 0.05);
    },
  })),
});

// ---------- camera grammar: named move per segment (PLAN table) ----------
// pose [az, el, rad, tx, ty, tz]; move = fraction of segment spent moving,
// then HOLD (label read). Vertical target travel = crane rise/drop.
const POSES = {
  cloud: [
    { p: [0.30, 0.02, 14.5, 0.4, 0.3, 0], move: 0.35, from: [0.35, -0.05, 17.5, 0.4, 0.1, 0] }, // LOW-ANGLE PUNCH-IN hook
    { p: [-0.25, 0.18, 16.5, 0, 0.4, 0], move: 0.55 },   // PULL-BACK REVEAL
    { p: [0.55, 0.22, 10.5, -0.3, 3.3, 0], move: 0.25 }, // WHIP PAN up + ORBIT cloud
    { p: [0.20, 0.15, 8.6, -0.3, 3.4, 0], move: 0.55 },  // PUSH-IN collisions
    { p: [-0.35, 0.28, 11, -0.3, 3.5, 0], move: 0.55 },  // TILT + HOLD pools
    { p: [-0.70, 0.24, 11.5, -0.3, 3.4, 0], move: 0.7 }, // slow ORBIT (honest beat)
    { p: [0.30, 0.85, 13, 0, -1.8, 0], move: 0.6 },      // CRANE DROP + TOP SHOT shadow
    { p: [0.45, 0.10, 10.5, 0.2, 0.9, 0], move: 0.55 },  // PUSH-IN wall, HOLD
    { p: [0.15, 0.12, 13, 0.2, 0.8, 0], move: 0.3 },     // PUNCH-IN voltage
    { p: [0.60, 0.05, 7.8, 0.2, 1.0, 0], move: 0.45 },   // INSERT CLOSE-UP crack
  ],
  leader: [
    { p: [0.40, 0.15, 11, 0.6, 1.5, 0], move: 0.7 },     // TRACKING leader down
    { p: [-0.45, 0.18, 11.5, 0.8, 0.9, 0], move: 0.6 },  // ORBIT ARC branches
    { p: [0.25, -0.02, 12, 0.6, -0.9, 0], move: 0.55 },  // LOW-ANGLE TILT to targets
    { p: [-0.20, 0.16, 16, 0.6, 0.4, 0], move: 0.55 },   // PULL-BACK + FREEZE shape
    { p: [0.50, 0.20, 13, 0.8, 0.6, 0], move: 0.2 },     // WHIP replay
    { p: [0.55, -0.06, 9.5, 2.2, -0.7, 0], move: 0.5 },  // LOW-ANGLE HERO tower
    { p: [0.35, 0.08, 8.2, 2.3, 0, 0], move: 0.55 },     // PUSH-IN connection HOLD
    { p: [0.20, 0.25, 11, 2.2, -1.2, 0], move: 0.55 },   // TILT DOWN ruler HOLD
    { p: [-0.30, 0.20, 16, 0.6, 0.4, 0], move: 0.55 },   // PULL-BACK circuit FREEZE
    { p: [0.30, 0.10, 10, 1.2, 0.8, 0], move: 0.8 },     // slow PUSH-IN dark channel
  ],
  return: [
    { p: [0.35, 0.12, 13.5, 0.8, 1.9, 0], move: 0.75 },  // CRANE RISE tracking stroke
    { p: [0.70, 0.10, 7.2, 1.4, 1.2, 0], move: 0.4 },    // INSERT CLOSE-UP channel
    { p: [-0.50, 0.20, 12, 0, 1.4, 0], move: 0.6 },      // ORBIT Sun compare HOLD
    { p: [-0.15, 0.30, 16, 0.6, 0.4, 0], move: 0.55 },   // PULL-BACK shock ring
    { p: [0.45, 0.12, 12, 1.8, -1.4, 0], move: 0.6 },    // TRACKING ring, handheld
    { p: [0.10, 0.18, 13.5, 0.4, 0.2, 0], move: 0.4 },   // HOLD speed bars
    { p: [0.50, 0.15, 12, 1.0, 0.8, 0], move: 0.2 },     // WHIP PAN down dart
    { p: [0.30, 0.14, 13.5, 0.8, 1.6, 0], move: 0.65 },  // CRANE RISE flicker
    { p: [-0.55, 0.20, 14, 0.8, 0.8, 0], move: 0.6 },    // ORBIT bolt autopsy HOLD
    { p: [0.55, -0.06, 9.5, 2.2, -0.7, 0], move: 0.5 },  // LOW-ANGLE HERO (match L16)
    { p: [0.80, 0.65, 13, 0.8, 0.6, 0], move: 0.6 },     // TOP-ISH ORBIT road
    { p: [0.25, 0.16, 15.5, 0.6, 0.9, 0], move: 0.7 },   // CRANE RISE + PULL-BACK hero
    { p: [0.20, 0.08, 10.2, -1.4, -1.55, 0], move: 0.25 }, // WHIP to Toki close (interrupt)
    { p: [0.15, 0.95, 15, 0.6, -2.2, 0], move: 0.55 },   // TOP SHOT distance rings
    { p: [-0.40, 0.14, 15, 0.6, 0.5, 0], move: 0.75 },   // slow ORBIT hero still
    { p: [0.30, 0.10, 12, 0.8, 0.8, 0], move: 0.3 },     // PUNCH-IN stamp
    { p: [-0.15, 0.18, 16.5, 0.4, 0.4, 0], move: 0.65 }, // PULL-BACK wide HOLD end
  ],
};
function buildRig() {
  const list = POSES[cfg.insert];
  const keys = [];
  const toKey = (t, p) => ({ t, az: p[0], el: p[1], rad: p[2], target: [p[3], p[4], p[5]], fov: 38 });
  list.forEach((s, i) => {
    const t0 = segTimes[i] ?? 0, t1 = segTimes[i + 1] ?? t0 + 4;
    if (i === 0) keys.push(toKey(t0, s.from || s.p));
    const moveDur = Math.max(0.25, (t1 - t0) * (s.move ?? 0.5));
    keys.push(toKey(Math.min(t1 - 0.05, t0 + moveDur), s.p));
    keys.push(toKey(t1, s.p));
  });
  rig = new CameraRig(keys);
}

// ---------- Toki: anchor [x,y,z,scale] per line + pose per line ----------
const TOKI = [
  [-1.7, -2.1, 1.3, 1.05], [-1.9, -1.5, 1.3, 1.0], [-2.7, 3.1, 1.5, 0.95], [-0.4, 2.95, 1.7, 0.95],
  [-3.4, 4.4, 1.3, 0.9], [3.2, 2.1, 1.5, 0.95], [-1.6, -2.25, 1.7, 1.05], [-1.8, 0.6, 1.5, 1.0],
  [-2.9, 0.5, 1.5, 1.0], [-2.0, 0.3, 1.5, 1.0],
  [-0.9, 1.9, 1.5, 0.95], [-0.9, 0.9, 1.6, 1.0], [1.1, -2.25, 1.6, 1.05], [-2.0, 0.8, 1.5, 1.0],
  [3.7, 1.3, 1.3, 0.95], [4.0, -0.5, 1.3, 1.0], [1.0, -0.3, 1.6, 1.0], [3.9, -1.9, 1.4, 1.0],
  [-2.7, -1.5, 1.5, 1.05], [-1.7, -0.7, 1.9, 1.15],
  [0, 0, 1.4, 1.0], [0.1, 0.9, 1.7, 1.0], [-2.7, 1.7, 1.5, 1.0], [-2.5, -0.9, 1.5, 1.05],
  [3.9, -2.25, 1.6, 1.05], [-2.3, -0.5, 1.6, 1.05], [-0.7, 1.5, 1.6, 1.0], [3.7, 0.5, 1.4, 1.0],
  [-1.9, 1.1, 1.5, 1.0], [4.0, -0.6, 1.3, 1.0], [0.1, 0.1, 1.6, 1.0], [0, 0, 1.4, 1.05],
  [-1.45, -1.75, 1.9, 1.32], [2.9, -2.35, 1.7, 1.05], [-2.0, -2.15, 1.5, 1.05],
  [-1.8, -1.0, 1.7, 1.1], [-1.9, -2.05, 1.6, 1.1],
];
const SEG_POSES = {
  cloud: ['pointUp', 'present', 'explain', 'explain', 'present', 'shrug', 'presentL', 'think', 'surprised', 'worried'],
  leader: ['present', 'think', 'wave', 'explain', 'dizzy', 'present', 'surprised', 'present', 'celebrate', 'pointUp'],
  return: ['celebrate', 'explain', 'presentL', 'surprised', 'worried', 'explain', 'present', 'surprised',
    'explain', 'thumbsUp', 'present', 'celebrate', 'think', 'present', 'relieved', 'determined', 'wave'],
};
function buildTimeline() {
  if (tl) tl.kill();
  tl = gsap.timeline({ paused: true });
  const cues = (window.CUES || []).filter(c => c.start >= cfg.start - 0.1 && c.start < cfg.start + duration);
  Mascot.lipSync(tl, cues, -cfg.start);
  const blinks = []; for (let t = 2.4; t < duration; t += 5.7) blinks.push(t);
  Mascot.blink(tl, blinks);
  (SEG_POSES[cfg.insert] || []).forEach((pose, i) => {
    const at = (segTimes[i] ?? 0) + 0.35;
    Mascot.pose(tl, pose, at, Math.max(1.2, (segTimes[i + 1] - segTimes[i]) - 0.7));
    Mascot.explainBeats(tl, [at + 1.1]);
  });
}

// ---------- mechanism state: pure fn of (line, k) ----------
function pulseProgAt(L, k) {
  if (L === 1) return clamp01(k * 1.25);
  if (L === 19) return (k * 1.3) % 1;
  if (L === 21) return seg(k, 0.14, 0.78);
  if (L === 28) return (k * 3) % 1;
  if (L === 32) return seg(k, 0.08, 0.82);
  if (L === 36) return seg(k, 0.1, 0.7);
  if (L === 37) return (k * 1.15) % 1;
  return -1;
}
function leaderProgAt(L, k) {
  if (L === 11) { const s = k * 6; return clamp01((Math.floor(s) + seg(s % 1, 0, 0.45)) / 6); }
  if (L === 15) return clamp01(k * 1.15);
  if (L === 27) return clamp01(k * 1.3);
  if (L === 31) return clamp01(k * 1.1);
  if (L >= 12 && L <= 30) return 1;
  if (L === 1 || L === 2 || L >= 32) return 1;
  return 0;
}
const pulsePath = [TOWER_TOP.clone().add(V3(0, 0.36, 0)), CONNECT.clone(),
  ...[...channelPts].reverse().slice(1), V3(-0.25, 2.9, 0)];
function pointOnPath(pts, p) {
  const f = clamp01(p) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f));
  return pts[i].clone().lerp(pts[i + 1], f - i);
}
const pulsePosAt = (L, k) => pointOnPath(pulsePath, Math.max(0, pulseProgAt(L, k)));
const leaderHeadAt = (L, k) => pointOnPath(channelPts, leaderProgAt(L, k));

function stateAt(L, k, t) {
  const s = { leader: leaderProgAt(L, k), branch: 0, branchDim: 1, channel: 0, pulse: pulseProgAt(L, k),
    streamer: 0, streamerDie: 0, wall: 0, crack: 0, shadow: 0, pool: 0, ice: 0, flash: 0,
    arrow: 0, ring: -1, distRing: -1, ruler: 0, sun: 0, road: 0, dip: 0, connect: 0, agitate: 0 };
  if (L === 1) { s.branch = 1; s.branchDim = 0.45; s.channel = 0.22; s.arrow = 1; s.streamer = 1;
    s.flash = Math.max(0, 1 - k * 3.2) * 0.55; s.pool = 0.25; s.connect = 1; }
  else if (L === 2) { s.branch = 0.8; s.branchDim = 0.4; s.channel = 0.10; s.arrow = 1 - seg(k, 0, 0.4); s.pool = 0.3; }
  else if (L >= 3 && L <= 6) { s.pool = 0.35 + (L - 3) * 0.18 + k * 0.1; s.ice = 1; }
  else if (L === 7) { s.pool = 0.85; s.ice = 0.7; s.shadow = seg(k, 0.05, 0.3); }
  else if (L === 8) { s.pool = 0.9; s.wall = 0.10 + Math.sin(t * 2.4) * 0.025; s.shadow = 0.5; }
  else if (L === 9) { s.pool = 1; s.agitate = 1; s.wall = 0.13 + Math.sin(t * 5) * 0.03; }
  else if (L === 10) { s.pool = 1; s.agitate = 1; s.wall = 0.13; s.crack = seg(k, 0.1, 0.85); s.connect = seg(k, 0.75, 1) * 0.7; }
  else if (L === 11) { s.pool = 0.8; s.channel = 0.40; }
  else if (L === 12) { s.branch = seg(k, 0.05, 0.8); s.channel = 0.40; s.pool = 0.7; }
  else if (L === 13) { s.branch = 1; s.branchDim = 0.8; s.channel = 0.36; s.pool = 0.6; }
  else if (L === 14) { s.branch = 1; s.branchDim = 0.8; s.channel = 0.48; s.pool = 0.6; }
  else if (L === 15) { s.branch = seg(k, 0.2, 0.9); s.branchDim = 0.8; s.channel = 0.42; }
  else if (L === 16) { s.branch = 1; s.branchDim = 0.7; s.channel = 0.38; s.streamer = seg(k, 0.08, 0.8); }
  else if (L === 17) { s.branch = 1; s.branchDim = 0.45; s.channel = 0.2; s.streamer = 1;
    s.streamerDie = seg(k, 0.15, 0.55); s.connect = seg(k, 0.55, 0.7); s.flash = seg(k, 0.55, 0.62) * (1 - seg(k, 0.62, 0.85)) * 0.4; }
  else if (L === 18) { s.branch = 0.7; s.branchDim = 0.4; s.channel = 0.22; s.streamer = 1; s.streamerDie = 1; s.ruler = seg(k, 0.1, 0.4); s.connect = 0.8; }
  else if (L === 19) { s.branch = 0.8; s.branchDim = 0.4; s.channel = 0.45; s.streamer = 1; s.streamerDie = 1; s.pool = 0.9; s.connect = 1; }
  else if (L === 20) { s.branch = 0.6; s.branchDim = 0.35; s.channel = 0.16; s.dip = seg(k, 0, 0.4) * 0.5; s.streamer = 0.6; s.streamerDie = 1; }
  else if (L === 21) { s.branch = 0.8; s.branchDim = 0.4; s.channel = 0.3; s.streamer = 1; s.streamerDie = 1;
    s.flash = seg(k, 0.14, 0.2) * (1 - seg(k, 0.2, 0.45)) * 0.5; s.connect = 1; }
  else if (L === 22) { s.branch = 0.5; s.branchDim = 0.35; s.channel = 0.95; s.streamer = 1; s.streamerDie = 1; }
  else if (L === 23) { s.branch = 0.5; s.branchDim = 0.35; s.channel = 0.8; s.sun = seg(k, 0.1, 0.45); }
  else if (L === 24) { s.branch = 0.6; s.branchDim = 0.4; s.channel = 0.55; s.ring = k; }
  else if (L === 25) { s.branch = 0.5; s.branchDim = 0.4; s.channel = 0.4; s.ring = k; }
  else if (L === 26) { s.branch = 0.5; s.branchDim = 0.35; s.channel = 0.32; }
  else if (L === 27) { s.branch = 0.6; s.branchDim = 0.4; s.channel = 0.22; s.connect = seg(k, 0.7, 0.9); }
  else if (L === 28) { s.branch = 0.7; s.branchDim = 0.4; s.channel = 0.35 + 0.55 * Math.pow(Math.sin(k * Math.PI * 3), 2);
    s.streamer = 1; s.streamerDie = 1; s.flash = Math.pow(Math.max(0, Math.sin(k * Math.PI * 3)), 6) * 0.35; }
  else if (L === 29) { s.branch = 1; s.branchDim = 0.85; s.channel = 0.7; }
  else if (L === 30) { s.branch = 0.7; s.branchDim = 0.45; s.channel = 0.25; s.streamer = seg(k, 0.1, 0.75); s.connect = seg(k, 0.75, 0.95); }
  else if (L === 31) { s.branch = 0.5; s.branchDim = 0.4; s.channel = 0.5; s.road = 1; }
  else if (L === 32) { s.branch = 0.8; s.branchDim = 0.45; s.channel = 0.4; s.arrow = 0.85; s.streamer = 1; s.streamerDie = 1;
    s.flash = seg(k, 0.08, 0.14) * (1 - seg(k, 0.14, 0.4)) * 0.45; }
  else if (L === 33) { s.channel = 0.14; s.branch = 0.5; s.branchDim = 0.35; s.flash = seg(k, 0.18, 0.24) * (1 - seg(k, 0.24, 0.5)) * 0.5; }
  else if (L === 34) { s.channel = 0.2; s.branch = 0.5; s.branchDim = 0.35; s.distRing = k; }
  else if (L === 35) { s.channel = 0.62; s.branch = 0.9; s.branchDim = 0.5; s.pool = 0.4; }
  else if (L === 36) { s.channel = 0.55; s.branch = 0.8; s.branchDim = 0.45; s.arrow = 1; }
  else if (L === 37) { s.channel = 0.6; s.branch = 0.7; s.branchDim = 0.45; s.pool = 0.65; s.ice = 0.5;
    s.streamer = seg(k, 0, 0.4); s.streamerDie = 0.6; s.shadow = 0.6; s.connect = 0.8; }
  return s;
}

// ---------- three.quarks VFX (presets mapped to PLAN moments) ----------
function rangeEnv(t, l0, l1) { // 0..1 while global line-float in [l0, l1]
  const { L, k } = lineAt(t), lf = L + k;
  return seg(lf, l0 - 0.15, l0 + 0.35) * (1 - seg(lf, l1 - 0.35, l1 + 0.15));
}
function buildVFX() {
  if (vfx) vfx.dispose();
  const seed = { cloud: 11, leader: 22, return: 33 }[cfg.insert];
  vfx = createVFX({ THREE, Q, scene, seed });
  const at = t => { const { L, k } = lineAt(t); return { L, k }; };
  // rainStreaks — ambient counter-motion (sparks preset, stretched streaks)
  vfx.add('sparks', { rate: 75, direction: [0.22, -1, 0], gravity: 1.1,
    colorFrom: [0.78, 0.88, 0.92, 0.5], colorTo: [0.78, 0.88, 0.92, 0],
    path: t => [Math.sin(t * 0.23) * 5.5, 6.4, 1.2],
    intensity: t => 0.32 + 0.68 * Math.max(rangeEnv(t, 13, 14), rangeEnv(t, 33, 34)) });
  if (cfg.insert === 'cloud') {
    // returnPlume teaser (plume) racing UP in hook
    vfx.add('plume', { rate: 240, direction: [0, 1, 0],
      colorFrom: [1, 0.96, 0.85, 0.95], colorTo: [1, 0.62, 0.22, 0],
      path: t => { const { L, k } = at(t); const p = pulsePosAt(L, k); return [p.x, p.y, p.z]; },
      intensity: t => rangeEnv(t, 1, 1.95) });
    // chargeDust amber + (sparks, negative gravity = drift up)
    vfx.add('sparks', { rate: 55, direction: [0, 1, 0], gravity: -0.22,
      colorFrom: [1, 0.72, 0.30, 0.95], colorTo: [1, 0.55, 0.15, 0],
      path: t => [-0.3 + Math.sin(t * 0.4) * 2.2, 4.15, 0.3],
      intensity: t => rangeEnv(t, 3, 10.9) });
    // chargeDust teal − (sparks falling to cloud base)
    vfx.add('sparks', { rate: 55, direction: [0, -1, 0], gravity: 0.22,
      colorFrom: [0.18, 0.85, 0.72, 0.95], colorTo: [0.10, 0.55, 0.50, 0],
      path: t => [-0.3 + Math.cos(t * 0.33) * 2.2, 3.15, 0.3],
      intensity: t => rangeEnv(t, 3, 10.9) });
    // streamerBurst small at wall crack
    vfx.add('sparks', { rate: 170, direction: [0, 1, 0], gravity: 0.6,
      colorFrom: [1, 0.98, 0.9, 1], colorTo: [1, 0.7, 0.3, 0],
      position: [0.15, 1.15, -0.5],
      intensity: t => rangeEnv(t, 10.55, 10.95) });
  } else if (cfg.insert === 'leader') {
    // leaderTrail (trail ribbon behind leader head)
    vfx.add('trail', { rate: 3, length: 46,
      colorFrom: [0.75, 0.98, 0.92, 0.85], colorTo: [0.18, 0.75, 0.66, 0],
      path: t => { const { L, k } = at(t); const p = leaderHeadAt(L, k); return [p.x, p.y, p.z]; },
      intensity: t => Math.max(rangeEnv(t, 11, 12.9), rangeEnv(t, 15, 15.95)) });
    // streamerBurst from tower top
    vfx.add('sparks', { rate: 190, direction: [0, 1, 0], gravity: 0.5,
      colorFrom: [0.85, 1, 0.96, 1], colorTo: [0.18, 0.85, 0.72, 0],
      position: [TOWER_TOP.x, TOWER_TOP.y + 0.4, 0],
      intensity: t => rangeEnv(t, 16.1, 17.75) });
    // streamerBurst smaller from tree (dies)
    vfx.add('sparks', { rate: 110, direction: [0.2, 1, 0], gravity: 0.5,
      colorFrom: [0.85, 1, 0.96, 0.9], colorTo: [0.18, 0.85, 0.72, 0],
      position: [TREE_TOP.x, TREE_TOP.y + 0.2, 0.3],
      intensity: t => rangeEnv(t, 16.1, 17.4) });
    // chargeDust surge at connection / circuit
    vfx.add('sparks', { rate: 150, direction: [0, 1, 0], gravity: -0.4,
      colorFrom: [1, 0.85, 0.5, 0.95], colorTo: [1, 0.55, 0.15, 0],
      position: [CONNECT.x, CONNECT.y, 0],
      intensity: t => Math.max(rangeEnv(t, 17.55, 18.2), rangeEnv(t, 19, 19.9)) });
    // embers faint in dark beat
    vfx.add('sparks', { rate: 42, direction: [0, -1, 0], gravity: 0.35,
      colorFrom: [1, 0.72, 0.3, 0.8], colorTo: [0.9, 0.4, 0.1, 0],
      path: t => [1.2 + Math.sin(t * 0.5) * 1.4, 2.2, 0.4],
      intensity: t => rangeEnv(t, 20, 20.95) });
  } else {
    // returnPlume HERO (plume) — L21, flicker L28, replay L32, callback L36-37
    vfx.add('plume', { rate: 300, direction: [0, 1, 0],
      colorFrom: [1, 0.97, 0.88, 0.98], colorTo: [1, 0.60, 0.20, 0],
      path: t => { const { L, k } = at(t); const p = pulsePosAt(L, k); return [p.x, p.y, p.z]; },
      intensity: t => Math.max(rangeEnv(t, 21, 22.6), rangeEnv(t, 28, 28.95),
        rangeEnv(t, 32, 32.95), rangeEnv(t, 36, 37.95)) });
    // thunderRing (sparks emitter circling outward — particles form ring)
    vfx.add('sparks', { rate: 200, direction: [0, 0, 1], gravity: 0,
      colorFrom: [1, 0.88, 0.6, 0.9], colorTo: [1, 0.65, 0.3, 0],
      path: t => { const { L, k } = at(t); const r = 0.6 + k * 5.2, a = t * 7;
        return L === 34 ? [2.6 + Math.cos(a) * (0.5 + k * 5), GROUND_Y + 0.25, Math.sin(a) * (0.5 + k * 5) * 0.5]
          : [1.1 + Math.cos(a) * r, 1.0 + Math.sin(a) * r * 0.72, 0.3]; },
      intensity: t => Math.max(rangeEnv(t, 24, 25.95), rangeEnv(t, 34, 34.95)) });
    // embers falling after superheat + hero still
    vfx.add('sparks', { rate: 60, direction: [0, -1, 0], gravity: 0.5,
      colorFrom: [1, 0.75, 0.32, 0.9], colorTo: [0.9, 0.38, 0.08, 0],
      path: t => [1.0 + Math.sin(t * 0.45) * 1.8, 2.6, 0.4],
      intensity: t => Math.max(rangeEnv(t, 23, 24.4), rangeEnv(t, 35, 35.95)) });
    // leaderTrail dart leader down + road building
    vfx.add('trail', { rate: 3, length: 46,
      colorFrom: [0.85, 1, 0.96, 0.9], colorTo: [0.18, 0.75, 0.66, 0],
      path: t => { const { L, k } = at(t); const p = leaderHeadAt(L, k); return [p.x, p.y, p.z]; },
      intensity: t => Math.max(rangeEnv(t, 27, 27.95), rangeEnv(t, 31, 31.95)) });
    // streamerBurst tower again + final loop
    vfx.add('sparks', { rate: 180, direction: [0, 1, 0], gravity: 0.5,
      colorFrom: [0.85, 1, 0.96, 1], colorTo: [0.18, 0.85, 0.72, 0],
      position: [TOWER_TOP.x, TOWER_TOP.y + 0.4, 0],
      intensity: t => Math.max(rangeEnv(t, 30.1, 30.95), rangeEnv(t, 37, 37.95)) });
    // chargeDust warm at end
    vfx.add('sparks', { rate: 50, direction: [0, 1, 0], gravity: -0.2,
      colorFrom: [1, 0.76, 0.38, 0.9], colorTo: [1, 0.55, 0.15, 0],
      path: t => [-0.3 + Math.sin(t * 0.4) * 2.0, 3.4, 0.3],
      intensity: t => rangeEnv(t, 37, 37.95) });
  }
}

// ---------- DOM overlays ----------
const wrap = $('mascot-wrap');
function mega(html, op, scale = 1) {
  const m = $('mega'); m.innerHTML = html; m.style.opacity = op;
  m.style.transform = `scale(${scale})`; m.style.transformOrigin = '0 0';
}
function hud(html, op) { const h = $('hud'); h.innerHTML = html; h.style.opacity = op; }
function chip(text, op) { const c = $('chip'); c.textContent = text; c.style.opacity = op; }
function stamp(text, op) { const s = $('stamp'); s.textContent = text; s.style.opacity = op; }
const fmt = n => Math.round(n).toLocaleString('en-US');
function overlays(L, k, t, env) {
  mega('', 0); hud('', 0); chip('', 0); stamp('', 0);
  const lf = L + k;
  if (L <= 10) { // voltage meter climbs from frame 1 (cold-viewer fix)
    const v = 100000000 * Math.pow(clamp01((lf - 1) / 8.2), 2.1);
    hud(`<div class="lab">VOLTAGE BUILDING</div><div class="big">${fmt(v)}</div>
      <div class="row"><span>volts</span><span>${L >= 9 ? '100 MILLION!' : 'climbing…'}</span></div>
      <div class="track"><div id="hud-fill" style="width:${clamp01(v / 1e8) * 100}%"></div></div>`, 0.96);
  }
  if (L === 1) mega('UP, NOT DOWN<div class="sub">the flash travels UP ↑</div>', env(0.25, 0.1));
  if (L === 2) chip('watch what connects first…', env(0.3, 0.15));
  if (L === 6) chip('still debated — honestly', env(0.3, 0.15));
  if (L === 14) chip('FREEZE: failed guesses', env(0.35, 0.15));
  if (L === 15) hud(`<div class="lab">WHOLE DESCENT</div><div class="big">${Math.round(seg(k, 0.1, 0.8) * 30)} ms</div>
    <div class="row"><span>cloud → ground</span><span>blink = ~100 ms</span></div>
    <div class="track"><div id="hud-fill" style="width:${seg(k, 0.1, 0.8) * 100}%"></div></div>`, env(0.15, 0.1));
  if (L === 17) chip('one touches the leader!', env(0.5, 0.12));
  if (L === 18) hud(`<div class="lab">TOUCH POINT</div><div class="big">HIGH UP ↑</div>
    <div class="row"><span>tens of metres</span><span>above ground</span></div>`, env(0.2, 0.1));
  if (L === 19) mega('ONE CIRCUIT<div class="sub">cloud ↔ ground</div>', env(0.3, 0.12));
  if (L === 20) chip('now — the part you SEE', env(0.3, 0.12));
  if (L === 21) mega('RETURN STROKE ↑<div class="sub">ground → cloud</div>', env(0.35, 0.12));
  if (L === 22) hud(`<div class="lab">CURRENT SURGE</div><div class="big">${fmt(seg(k, 0.1, 0.7) * 30000)} A</div>
    <div class="row"><span>amps</span><span>channel: centimetres</span></div>
    <div class="track"><div id="hud-fill" style="width:${seg(k, 0.1, 0.7) * 100}%"></div></div>`, env(0.15, 0.1));
  if (L === 23) hud(`<div class="lab">AIR TEMPERATURE</div><div class="big">30,000°</div>
    <div class="row"><span>Sun surface ~6,000°</span><span>5× HOTTER</span></div>
    <div class="track"><div id="hud-fill" style="width:${20 + seg(k, 0.15, 0.75) * 80}%"></div></div>`, env(0.15, 0.1));
  if (L === 25) chip('THUNDER = the explosion', env(0.3, 0.15));
  if (L === 26) hud(`<div class="lab">RACE TO YOUR EYES + EARS</div><div class="big" style="font-size:54px">LIGHT vs SOUND</div>
    <div class="row"><span>⚡ LIGHT</span><span>instant</span></div>
    <div class="track"><div id="hud-fill" style="width:${seg(k, 0.1, 0.35) * 100}%"></div></div>
    <div class="row"><span>🔊 SOUND</span><span>takes its time</span></div>
    <div class="track"><div id="hud-fill" style="width:${seg(k, 0.1, 0.95) * 38}%"></div></div>`, env(0.15, 0.1));
  if (L === 28) chip('flicker = stroke, stroke, stroke', env(0.3, 0.15));
  if (L === 32) mega('FLASH DRIVES UP<div class="sub">up the leader’s road</div>', env(0.35, 0.12));
  if (L === 33) chip(`count: ${k < 0.35 ? '1…' : k < 0.65 ? '1… 2…' : '1… 2… 3!'}`, env(0.15, 0.12));
  if (L === 34) hud(`<div class="lab">DISTANCE RULE</div><div class="big">3 s = 1 km</div>
    <div class="row"><span>flash → thunder</span><span>count the gap</span></div>`, env(0.2, 0.1));
  if (L === 36) stamp('NOT FALLING', env(0.3, 0.1));
  if (L === 37) chip('the ground answering the sky', env(0.35, 0.05));
}

// ---------- render ----------
function tokiAt(anchor, rot, scale) {
  const p = projectToScreen(anchor, camera, 1920, 1080);
  const dist = camera.position.distanceTo(V3(anchor.x, anchor.y, anchor.z));
  const s = (clamp01((13 / Math.max(6.5, dist)) - 0.16) * 0.55 + 0.66) * scale;
  wrap.style.transform = `translate(${p.x - 150 * s}px,${p.y - 330 * s}px) rotate(${rot}deg) scale(${s})`;
  wrap.style.transformOrigin = '150px 330px';
}
function renderTime(t) {
  t = Math.max(0, Math.min(duration || t, t));
  const { si, k, L } = lineAt(t);
  const env = (a, b) => envelope(t, segTimes[si] + a, segTimes[si] + a + 0.45,
    segTimes[si + 1] - b - 0.45, segTimes[si + 1] - b);
  const s = stateAt(L, k, t);

  rig.apply(camera, t);
  if (L === 25) { // handheld inertia on thunder beat
    camera.position.x += Math.sin(t * 23) * 0.05 * (1 - k);
    camera.position.y += Math.cos(t * 19) * 0.04 * (1 - k);
    camera.lookAt(1.8, -1.4, 0);
  }
  // cloud heavy-slow settle (weight rule: no overshoot), ambient counter-drift
  cloud.position.y = 3.65 + Math.sin(t * 0.35) * 0.07;
  cloud.position.x = -0.3 + Math.sin(t * 0.11) * 0.28;
  iceCrystals.forEach(m => {
    const u = m.userData, ph = (u.ph + t * u.sp) % 1;
    m.position.set(u.x, -1.15 + ph * 2.3, u.z); m.rotation.set(t * 1.4 + u.rot, u.rot, 0);
    m.visible = s.ice > 0.03;
  });
  graupel.forEach(m => {
    const u = m.userData, ph = (u.ph + t * u.sp) % 1;
    m.position.set(u.x, 1.15 - ph * 2.3, u.z); m.visible = s.ice > 0.03;
  });
  iceCrystals.mat.opacity = s.ice; graupel.mat.opacity = s.ice;
  [poolPlus, poolMinus].forEach(pool => {
    pool.mat.opacity = s.pool * 0.95;
    pool.dots.forEach(m => {
      const u = m.userData, j = s.agitate ? 0.09 : 0.03;
      m.position.set(u.x + Math.sin(t * (2 + j * 30) + u.ph) * j,
        u.y + Math.cos(t * 1.7 + u.ph) * j, u.z);
    });
  });
  // channel + branches
  const nSeg = channelSegs.length;
  channelSegs.forEach((c, i) => {
    const revealed = (i + 0.5) / nSeg <= s.leader + 0.001;
    const fromGround = 1 - (i + 0.5) / nSeg;
    const lit = s.pulse >= 0 && fromGround <= s.pulse;
    const flick = 0.92 + 0.08 * Math.sin(t * 47 + i * 2.1);
    c.mat.opacity = revealed ? clamp01((s.channel + (lit ? 0.75 : 0)) * flick) : 0;
    c.haloMat.opacity = revealed ? clamp01(s.channel * 0.30 + (lit ? 0.42 : 0)) : 0;
    c.mat.color.setHex(s.road ? 0xffc98a : 0xfff6e0);
    c.mesh.visible = c.halo.visible = c.mat.opacity > 0.004;
  });
  branchSegs.forEach((segs, bi) => segs.forEach((c, i) => {
    const on = (bi * 3 + i + 0.5) / 12 <= s.branch;
    c.mat.opacity = on ? 0.78 * s.branchDim : 0;
    c.mat.color.setHex(L === 29 || L === 14 ? 0x9ab8b0 : 0xbfe8dd);
    c.mesh.visible = c.mat.opacity > 0.004;
  }));
  streamers.forEach(st => {
    const die = st.win ? 0 : s.streamerDie;
    st.mat.opacity = clamp01(s.streamer * (1 - die)) * 0.9;
    st.meshes.forEach(m => m.visible = st.mat.opacity > 0.004);
  });
  wall.material.opacity = s.wall; wall.visible = s.wall > 0.004;
  crackSegs.forEach((c, i) => {
    c.mat.opacity = (i + 0.5) / crackSegs.length <= s.crack ? 0.95 : 0;
    c.mesh.visible = c.mat.opacity > 0.004;
  });
  const shadowX = L === 7 ? lerp(-2.6, 1.6, seg(k, 0.05, 0.9)) : cloud.position.x + 0.3;
  shadowBlob.position.x = shadowX; shadowRing.position.x = shadowX;
  shadowBlob.material.opacity = s.shadow * 0.34;
  shadowRing.material.opacity = s.shadow * 0.8;
  ruler.userData.mat.opacity = s.ruler * 0.95;
  sunDisc.material.opacity = s.sun * 0.95; sunGlow.material.opacity = s.sun * 0.8;
  upArrow.userData.mat.opacity = s.arrow * (0.82 + 0.18 * Math.sin(t * 6));
  upArrow.position.y = 0.1 + Math.sin(t * 2.6) * 0.16;
  upArrow.visible = s.arrow > 0.01;
  shockRings.forEach((r, i) => {
    if (s.ring < 0) { r.material.opacity = 0; return; }
    const p = clamp01(s.ring * 1.25 - i * 0.14);
    const sc = 0.5 + p * 6.5; r.scale.set(sc, sc * 0.74, 1);
    r.material.opacity = (1 - p) * 0.75; r.quaternion.copy(camera.quaternion);
  });
  distRings.forEach((r, i) => {
    if (s.distRing < 0) { r.material.opacity = 0; return; }
    const p = clamp01(s.distRing * 1.2 - i * 0.22);
    const sc = 0.6 + p * 5.6; r.scale.set(sc, sc, 1);
    r.material.opacity = (1 - p * 0.55) * 0.85;
  });
  // glows + bolt light
  const pp = pulsePosAt(L, k);
  pulseGlow.position.copy(pp);
  pulseGlow.material.opacity = s.pulse >= 0 ? 0.95 : 0;
  connectGlow.position.copy(CONNECT);
  connectGlow.material.opacity = s.connect * (0.75 + 0.25 * Math.sin(t * 9));
  cloudGlow.material.opacity = Math.max(s.pool * 0.28, s.pulse > 0.85 ? 0.8 : 0);
  towerGlow.material.opacity = s.streamer * 0.75;
  boltLight.position.copy(s.pulse >= 0 ? pp : CONNECT);
  boltLight.intensity = (s.pulse >= 0 ? 90 : 0) + s.connect * 26 + s.channel * 18;
  $('flash').style.opacity = clamp01(s.flash + s.dip * -0.0);
  renderer.toneMappingExposure = 1.18 - s.dip * 0.55;

  overlays(L, k, t, env);

  // Toki anchor: travel prev->current (light-bouncy), special rides
  const cur = TOKI[L - 1], prev = TOKI[Math.max(0, L - 2)];
  const travel = seg(k, 0, 0.55, easeOutCubic);
  let ax = lerp(prev[0], cur[0], travel), ay = lerp(prev[1], cur[1], travel),
      az = lerp(prev[2], cur[2], travel), asc = lerp(prev[3], cur[3], travel);
  if (L === 5) { ax = -3.4 + Math.sin(k * Math.PI) * 0.5; ay = lerp(4.55, 2.65, seg(k, 0.15, 0.9)); }
  if (L === 7) { ax = shadowX - 0.85; ay = -2.25 + Math.abs(Math.sin(t * 7)) * 0.14; }
  if (L === 11 || L === 12) { const h = leaderHeadAt(L, k); ax = h.x - 1.15; ay = h.y - 0.25; }
  if (L === 21 || L === 32) { ax = pp.x - 1.05; ay = pp.y - 0.15; az = 1.45; }
  if (L === 27) { const h = leaderHeadAt(L, k); ax = h.x - 1.2; ay = h.y + 0.35; }
  if (L === 31) { const h = leaderHeadAt(L, k); ax = h.x - 1.05; ay = h.y - 0.5; }
  if (L === 34) ay += Math.abs(Math.sin(t * 5.5)) * 0.22;
  ay += Math.sin(t * 2.2) * 0.07; // idle bob, secondary motion
  let rot = Math.sin(t * 1.6) * 3;
  if (L === 25) rot += Math.sin(t * 28) * 2.2 * (1 - k);
  if (L === 21 || L === 32) rot += -7;

  if (tl) tl.seek(t);
  if (vfx) vfx.seek(t);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
  tokiAt({ x: ax, y: ay, z: az }, rot, asc);
  labelProjector.update(t);
}

window.setConfig = c => {
  cfg = Object.assign({}, cfg, c);
  segTimes = [0]; let acc = 0;
  for (const v of Object.values(cfg.segments)) { acc += v; segTimes.push(acc); }
  duration = acc; buildRig(); buildTimeline(); buildVFX(); renderTime(0);
  return duration;
};
window.getConfig = () => cfg;
window.renderFrame = f => renderTime(f / (cfg.fps || 30));
window.renderTime = renderTime;
window.setConfig(cfg);
window.ready = true;
