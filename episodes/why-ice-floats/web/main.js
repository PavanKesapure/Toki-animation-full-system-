// Why Does Ice Float? — one Three.js 3D set (glass tank + ice cube +
// molecule cage + measuring columns), three.quarks VFX, Toki projected
// from 3D anchors riding the cube. Deterministic renderTime(t).
import * as THREE from 'three';
import * as Q from 'three.quarks';
import { seg, envelope, lerp, clamp01, seededRandom, smooth, easeOutCubic,
  CameraRig, projectToScreen } from './lib/kit.js';
import { createVFX } from './lib/vfx.js';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
renderer.setSize(1920, 1080, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x1d4a52, 30, 70);
const camera = new THREE.PerspectiveCamera(38, 1920 / 1080, 0.1, 140);
scene.add(new THREE.HemisphereLight(0xd8f4ee, 0x2c3a34, 1.25));
const key = new THREE.DirectionalLight(0xffe0b0, 2.3); key.position.set(-7, 8, 9); scene.add(key);
const rim = new THREE.DirectionalLight(0x7fd8e8, 0.9); rim.position.set(7, 4, -6); scene.add(rim);

// backdrop: painted teal-to-amber gradient + soft blobs
{
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'); const rng = seededRandom(5);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#16414c'); gr.addColorStop(0.55, '#1d5a5e'); gr.addColorStop(1, '#7a5a34');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const sun = g.createRadialGradient(820, 110, 10, 820, 110, 300);
  sun.addColorStop(0, 'rgba(255,224,170,0.9)'); sun.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = sun; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(220,245,240,${0.05 + rng() * 0.12})`;
    g.beginPath(); g.arc(rng() * 1024, rng() * 512, 6 + rng() * 40, 0, 7); g.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(90, 45),
    new THREE.MeshBasicMaterial({ map: tex, fog: false }));
  bg.position.set(0, 5, -20); scene.add(bg);
}
// table
{
  const table = new THREE.Mesh(new THREE.BoxGeometry(34, 0.7, 16),
    new THREE.MeshStandardMaterial({ color: 0x8a5f38, roughness: 0.8 }));
  table.position.set(0, -3.55, 0); scene.add(table);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 40),
    new THREE.MeshStandardMaterial({ color: 0x2c4a48, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -3.92, 4); scene.add(floor);
}

const WATER_Y = 0.55;
// glass tank + water volume + animated surface
const tank = new THREE.Group(); scene.add(tank);
const tankMats = [];
{
  const glass = new THREE.Mesh(new THREE.BoxGeometry(7.4, 4.6, 4.6),
    new THREE.MeshStandardMaterial({ color: 0xbfe8e8, transparent: true, opacity: 0.13,
      roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = -0.9; tank.add(glass); tankMats.push([glass.material, 0.13]);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry),
    new THREE.LineBasicMaterial({ color: 0xdff6f2 }));
  edges.position.copy(glass.position); tank.add(edges);
  const water = new THREE.Mesh(new THREE.BoxGeometry(7.1, 3.7, 4.3),
    new THREE.MeshStandardMaterial({ color: 0x1f7fa8, transparent: true, opacity: 0.42,
      roughness: 0.25, depthWrite: false }));
  water.position.y = WATER_Y - 1.85; water.renderOrder = 3; tank.add(water); tankMats.push([water.material, 0.42]);
}
const surfGeo = new THREE.PlaneGeometry(7.1, 4.3, 36, 20);
const surfBase = surfGeo.attributes.position.array.slice();
const surface = new THREE.Mesh(surfGeo,
  new THREE.MeshStandardMaterial({ color: 0x5fc4dc, transparent: true, opacity: 0.75,
    roughness: 0.15, side: THREE.DoubleSide }));
surface.rotation.x = -Math.PI / 2; surface.position.y = WATER_Y; surface.renderOrder = 4; scene.add(surface); tankMats.push([surface.material, 0.75]);

// hero ice cube (outer shell + white core + edges)
const cube = new THREE.Group(); scene.add(cube);
const cubeMat = new THREE.MeshStandardMaterial({ color: 0xeaf7fc, transparent: true,
  opacity: 0.96, roughness: 0.32, flatShading: true, emissive: 0x9fd4e8, emissiveIntensity: 0.35 });
const cubeMesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), cubeMat);
cube.add(cubeMesh);
const core = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7),
  new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55,
    roughness: 0.6, flatShading: true }));
core.rotation.set(0.4, 0.5, 0.2); cube.add(core);
cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cubeMesh.geometry),
  new THREE.LineBasicMaterial({ color: 0xffffff })));
// 10%-above highlight cap (segment 7)
const cap = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.28, 2.56),
  new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0 }));
cap.position.y = 1.12; cube.add(cap);

// metal cube (shrinks, segment 2) on left pedestal
const metal = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7),
  new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.35, metalness: 0.85, flatShading: true }));
metal.position.set(-6.8, -1.7, -2.6); scene.add(metal);
const iceSide = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), cubeMat.clone());
iceSide.position.set(6.8, -1.7, -2.6); scene.add(iceSide);
for (const x of [-6.8, 6.8]) {
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.9, 24),
    new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 0.9 }));
  ped.position.set(x, -2.8, -2.6); scene.add(ped);
}

// molecule cage: hexagonal rings of water molecules (teal O + white H)
const cage = new THREE.Group(); cage.position.set(0, 0.4, 0); scene.add(cage);
const molPos = [];
{
  const oGeo = new THREE.SphereGeometry(0.34, 20, 14);
  const hGeo = new THREE.SphereGeometry(0.17, 12, 10);
  const oMat = new THREE.MeshStandardMaterial({ color: 0x2fbfa8, roughness: 0.35 });
  const hMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const bondMat = new THREE.MeshStandardMaterial({ color: 0xbfe8e0, roughness: 0.5 });
  const ring = (y, r, rot) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return pts;
  };
  const layers = [ring(-1.15, 1.9, 0), ring(0, 2.15, Math.PI / 6), ring(1.15, 1.9, 0)];
  const all = layers.flat();
  for (const p of all) {
    molPos.push(p.clone());
    const m = new THREE.Group();
    m.add(new THREE.Mesh(oGeo, oMat));
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(hGeo, hMat);
      h.position.set(0.3 * s, 0.3, 0.12); m.add(h);
    }
    m.position.copy(p); cage.add(m);
  }
  const bond = (a, b) => {
    const d = b.clone().sub(a); const len = d.length();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 8), bondMat);
    cyl.position.copy(a).addScaledVector(d, 0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    cage.add(cyl);
  };
  for (const pts of layers) for (let i = 0; i < 6; i++) bond(pts[i], pts[(i + 1) % 6]);
  for (let i = 0; i < 6; i++) { bond(layers[0][i], layers[1][i]); bond(layers[1][i], layers[2][i]); }
}
cage.visible = false;

// measuring columns (segment 5): water vs ice height
const cols = new THREE.Group(); cols.position.set(0, -3.2, 0.6); scene.add(cols);
let colWater, colIce;
{
  const mk = (x, color) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 5.4, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xdff6f2, transparent: true, opacity: 0.22,
        side: THREE.DoubleSide, depthWrite: false }));
    tube.position.set(x, 2.7, 0); cols.add(tube);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1, 24),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3, transparent: true, opacity: 0.9 }));
    fill.position.set(x, 0, 0); cols.add(fill);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.35, 24),
      new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 0.9 }));
    base.position.set(x, 0.17, 0); cols.add(base);
    return fill;
  };
  colWater = mk(-2.1, 0x1f7fa8); colIce = mk(2.1, 0xcfeef8);
}
cols.visible = false;

// bubbles under cube (segment 7 trail feel)
const bubbles = [];
{
  const rng = seededRandom(11);
  const bGeo = new THREE.SphereGeometry(0.09, 10, 8);
  const bMat = new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.7 });
  for (let i = 0; i < 26; i++) {
    const b = new THREE.Mesh(bGeo, bMat);
    b.userData = { x: (rng() - 0.5) * 5.6, z: (rng() - 0.5) * 3.2, ph: rng() * 6.28, sp: 0.25 + rng() * 0.4 };
    scene.add(b); bubbles.push(b);
  }
}

// VFX (three.quarks): cold mist smoke, splash sparks, ending sparks
const vfx = createVFX({ THREE, Q, scene, seed: 7 });
vfx.add('smoke', { position: [0, 1.6, 0], direction: [0.1, 1, 0], scale: 0.65, rate: 24,
  colorFrom: [0.85, 0.95, 1, 0.26], colorTo: [0.85, 0.95, 1, 0], start: 0.8, end: 37.5 });
vfx.add('sparks', { position: [0, WATER_Y + 0.2, 0], direction: [0, 1, 0], scale: 1.6,
  colorFrom: [0.7, 0.92, 1, 1], colorTo: [0.4, 0.75, 0.95, 0], start: 0.55, end: 1.15, gravity: -5 });
vfx.add('sparks', { position: [0, 2.4, 0], direction: [0, 1, 0], scale: 1.8,
  colorFrom: [1, 0.85, 0.45, 1], colorTo: [1, 0.55, 0.25, 0], start: 34.6, end: 36.4, gravity: -2.5 });
vfx.add('trail', { path: t => [Math.sin(t * 0.9) * 2.6, 0.4 + Math.cos(t * 1.3) * 1.8, 1.6],
  colorFrom: [0.55, 0.95, 0.88, 0.9], colorTo: [0.55, 0.95, 0.88, 0], start: 8.2, end: 16.4 });

const rig = new CameraRig([
  { t: 0, az: -0.32, el: 0.1, rad: 13.5, target: [0, 0.2, 0] },
  { t: 4.4, az: -0.12, el: 0.16, rad: 11.5, target: [0, 0.1, 0] },
  { t: 7.9, az: 0.38, el: 0.24, rad: 14.5, target: [0, -0.4, 0] },
  { t: 10.5, az: 0.15, el: 0.18, rad: 8.2, target: [0, 0.4, 0] },
  { t: 16.6, az: -0.42, el: 0.22, rad: 8.6, target: [0, 0.4, 0] },
  { t: 20.8, az: 0.1, el: 0.14, rad: 12.5, target: [0, -0.3, 0] },
  { t: 28, az: -0.2, el: 0.08, rad: 11.8, target: [0, 0, 0] },
  { t: 32.9, az: 0.02, el: 0.05, rad: 10.2, target: [0, 0.2, 0] },
  { t: 38, az: -0.3, el: 0.2, rad: 13.8, target: [0, 0.3, 0] },
]);

const mega = $('mega'), hud = $('hud'), wrap = $('mascot-wrap');
const labels = { expand: $('lab-expand'), cage: $('lab-cage'),
  space: $('lab-space'), tenth: $('lab-tenth') };

let CFG = { duration: 38, fps: 30 };
window.setConfig = c => { CFG = { ...CFG, ...c }; return CFG.duration; };
window.getConfig = () => CFG;

function cubeY(t) {
  // drop 0.15-0.65, splash bob, settle with ~90% submerged (top ~0.25 above water)
  const drop = seg(t, 0.15, 0.65, easeOutCubic);
  let y = lerp(4.6, -0.72, drop);
  const bobA = t < 4.4 ? 0.34 * Math.exp(-Math.max(0, t - 0.65) * 0.9) : 0.07;
  y += Math.sin(Math.max(0, t - 0.65) * 5.2) * bobA * seg(t, 0.65, 0.8);
  y += Math.sin(t * 1.7) * 0.05;
  if (t > 32.9) y += Math.sin((t - 32.9) * 2.4) * 0.16 * seg(t, 32.9, 33.6);
  return y;
}

window.renderTime = t => {
  rig.apply(camera, t);
  // surface ripple (stronger after splash)
  const pos = surfGeo.attributes.position;
  const amp = 0.03 + 0.16 * Math.exp(-Math.max(0, t - 0.65) * 1.1) * seg(t, 0.6, 0.75);
  for (let i = 0; i < pos.count; i++) {
    const x = surfBase[i * 3], y = surfBase[i * 3 + 1];
    pos.setZ(i, Math.sin(x * 2.1 + t * 5) * Math.cos(y * 2.6 + t * 4.2) * amp);
  }
  pos.needsUpdate = true;

  // hero cube: drop/bob, grow 9% in seg2, fade for cage/columns, return seg6
  const grow = 1 + 0.09 * seg(t, 6.6, 7.7);
  const fadeOut = envelope(t, 7.9, 8.6, 19.9, 20.7); // 1 while cage/cols own frame
  cube.position.set(0, cubeY(t), 0);
  cube.rotation.set(Math.sin(t * 1.3) * 0.045, 0.5 + Math.sin(t * 0.6) * 0.08,
    Math.cos(t * 1.1) * 0.05);
  cube.scale.setScalar(grow);
  cubeMat.opacity = 0.96 * (1 - fadeOut);
  for (const [m, base] of tankMats) m.opacity = base * (1 - fadeOut * 0.92);
  core.material.opacity = 0.55 * (1 - fadeOut);
  cube.visible = fadeOut < 0.98;
  cap.material.opacity = 0.92 * envelope(t, 28.6, 29.4, 32.2, 32.9);

  // seg2 comparison cubes
  const cmp = envelope(t, 4.4, 5.0, 7.5, 8.1);
  metal.visible = iceSide.visible = cmp > 0.02;
  metal.scale.setScalar(Math.max(0.01, cmp * (1 - 0.16 * seg(t, 5.2, 6.2))));
  iceSide.scale.setScalar(Math.max(0.01, cmp * (1 + 0.13 * seg(t, 6.6, 7.7))));
  metal.rotation.y = iceSide.rotation.y = 0.5 + t * 0.15;

  // molecule cage seg3-4: molecules fly in + lock, spacing expands seg4
  const cageIn = envelope(t, 8.2, 9.2, 16.1, 16.9);
  cage.visible = cageIn > 0.02;
  if (cage.visible) {
    const lock = seg(t, 9.4, 12.6);
    const spread = 1 + 0.22 * seg(t, 13.6, 15.4);
    cage.scale.setScalar((0.55 + 0.45 * lock) * spread);
    cage.rotation.y = t * 0.22;
    cage.position.y = 0.4 + Math.sin(t * 1.4) * 0.08;
    cage.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = cageIn; } });
  }

  // measuring columns seg5
  const colIn = envelope(t, 16.7, 17.4, 20.1, 20.8);
  cols.visible = colIn > 0.02;
  if (cols.visible) {
    const hW = 3.9 * seg(t, 17.2, 18.4), hI = 4.25 * seg(t, 17.8, 18.8);
    colWater.scale.y = Math.max(0.01, hW); colWater.position.y = hW / 2 + 0.3;
    colIce.scale.y = Math.max(0.01, hI); colIce.position.y = hI / 2 + 0.3;
  }

  for (const b of bubbles) {
    const u = b.userData;
    const yy = -2.9 + ((t * u.sp + u.ph) % 3.1);
    b.position.set(u.x + Math.sin(t * 2 + u.ph) * 0.08, yy, u.z);
    b.visible = fadeOut < 0.6;
  }

  vfx.seek(t);

  // mega text hook + ending
  const m1 = envelope(t, 0.9, 1.4, 3.7, 4.3);
  const m2 = envelope(t, 34.7, 35.3, 37.4, 38);
  mega.textContent = m2 > m1 ? 'FREEZING MADE IT BIGGER' : "IT WON'T SINK!";
  mega.style.opacity = Math.max(m1, m2);
  mega.style.transform = `scale(${0.92 + 0.08 * Math.max(m1, m2)})`;

  labels.expand.style.opacity = envelope(t, 6.7, 7.2, 7.6, 8.1);
  labels.cage.style.opacity = envelope(t, 11.4, 12.0, 15.9, 16.5);
  labels.space.style.opacity = envelope(t, 18.3, 18.9, 20.2, 20.8);
  labels.tenth.style.opacity = envelope(t, 28.7, 29.3, 32.3, 32.9);

  // HUD: temperature seg2, density seg6
  const tempIn = envelope(t, 4.6, 5.1, 7.5, 8.0);
  const densIn = envelope(t, 21.0, 21.6, 27.4, 28.0);
  if (densIn > tempIn && densIn > 0.02) {
    const k = seg(t, 22.6, 25.6);
    hud.innerHTML = `<div class="lab">DENSITY</div>
      <div class="row"><span>ICE</span><span>${(0.92 * k).toFixed(2)}</span></div>
      <div class="track"><div class="fill" style="width:${92 * k}%;background:#5fc4dc"></div></div>
      <div class="row"><span>WATER</span><span>${(1.0 * k).toFixed(2)}</span></div>
      <div class="track"><div class="fill" style="width:${100 * k}%;background:#ffb84d"></div></div>`;
    hud.style.opacity = densIn;
  } else if (tempIn > 0.02) {
    const temp = Math.round(lerp(20, 0, seg(t, 4.8, 7.4)));
    hud.innerHTML = `<div class="lab">TEMPERATURE</div><div class="big">${temp}°C</div>
      <div class="track"><div class="fill" style="width:${100 - temp * 5}%;background:#5fc4dc"></div></div>`;
    hud.style.opacity = tempIn;
  } else hud.style.opacity = 0;

  // Toki: rides cube, floats beside cage/columns, celebrate hop at end
  let anchor;
  const sideK = envelope(t, 8.0, 8.8, 19.9, 20.7);
  const cubeAnchor = new THREE.Vector3(0.4, cubeY(t) + 1.45 * grow, 0.4);
  const sideAnchor = new THREE.Vector3(-3.6, 0.9 + Math.sin(t * 1.8) * 0.22, 1.2);
  anchor = cubeAnchor.lerp(sideAnchor, sideK);
  const hop = t > 34.6 ? Math.abs(Math.sin((t - 34.6) * 4.4)) * 0.55 * seg(t, 34.6, 35.1) : 0;
  anchor.y += hop;
  const p = projectToScreen(anchor, camera, 1920, 1080);
  const tilt = Math.sin(t * 2.2) * 4 + (t < 1.6 ? Math.sin(t * 9) * 7 * seg(t, 0.6, 0.8) : 0);
  const wob = 1 + Math.sin(t * 3.1) * 0.02;
  wrap.style.transform =
    `translate(${p.x - 150}px, ${p.y - 330}px) rotate(${tilt}deg) scale(${wob})`;

  renderer.render(scene, camera);
};
window.renderFrame = f => window.renderTime(f / CFG.fps);
window.ready = true;
window.renderTime(0);
