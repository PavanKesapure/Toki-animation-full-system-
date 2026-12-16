// Stealth-plane Three.js inserts (mechanism / secret / payoff).
// Deterministic: renderTime(t) pure function of t. Camera grammar via
// three-kit CameraRig (hold->move->hold, orbit/dolly/punch/whip), labels via
// LabelProjector with elbow leader lines to real 3D anchors, Toki projected
// from 3D anchors (wing/plate/dish/cockpit), scale by camera distance.
// Rays use real reflection math: r = d - 2(d.n)n.
import * as THREE from 'three';
import { seg, envelope, lerp, clamp01, seededRandom, smooth, easeOutCubic,
  CameraRig, LabelProjector, projectToScreen, localToWorld } from './lib/kit.js';

const $ = id => document.getElementById(id);
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(1920, 1080, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.24;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1920 / 1080, 0.1, 120);
scene.add(new THREE.HemisphereLight(0xbdd8ff, 0x2a2440, 1.12));
const key = new THREE.DirectionalLight(0xfff1d6, 2.55); key.position.set(5, 6, 7); scene.add(key);
const rim = new THREE.DirectionalLight(0x7fd0ff, 1.7); rim.position.set(-6, 3, -6); scene.add(rim);
const dishLight = new THREE.PointLight(0x2ee6a8, 26, 22); scene.add(dishLight);

// ---------- procedural textures ----------
function panelTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); const rng = seededRandom(23);
  g.fillStyle = '#c3cbdd'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = 168 + Math.floor(rng() * 52);
    g.fillStyle = `rgb(${v},${v + 6},${v + 22})`;
    g.fillRect(rng() * 512, rng() * 512, 3, 3);
  }
  g.strokeStyle = 'rgba(30,34,52,.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
  }
  g.fillStyle = 'rgba(24,28,44,.8)';
  for (let x = 16; x < 512; x += 32) for (let y = 16; y < 512; y += 128) {
    g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(0.4, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const panelTex = panelTexture();
const glowTex = glowTexture('rgba(190,255,225,.95)', 'rgba(46,230,168,.35)');
const warmGlowTex = glowTexture('rgba(255,240,200,.95)', 'rgba(255,170,60,.32)');

// ---------- faceted stealth jet (original, from primitives/panels) ----------
const jet = new THREE.Group(); scene.add(jet);
const panels = []; // {mesh, centroid:Vector3, normal:Vector3, baseColor}
const panelTints = [0x59637e, 0x49536e, 0x66718e, 0x3f4a63, 0x5d6884, 0x505a75];
function addPanel(pts, tintIdx, opts = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = [];
  for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const uv = []; for (let i = 0; i < pos.length / 3; i++) uv.push((pos[i * 3] + 4) / 8, (pos[i * 3 + 2] + 4) / 8);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: opts.color ?? panelTints[tintIdx % panelTints.length], map: opts.noTex ? null : panelTex,
    roughness: opts.rough ?? 0.52, metalness: opts.metal ?? 0.42, flatShading: true,
    side: THREE.DoubleSide, emissive: 0x000000, emissiveIntensity: 1,
  });
  const mesh = new THREE.Mesh(geo, mat); jet.add(mesh);
  const centroid = new THREE.Vector3();
  pts.forEach(p => centroid.add(new THREE.Vector3(...p))); centroid.divideScalar(pts.length);
  const n = new THREE.Vector3(); geo.computeVertexNormals();
  const na = geo.attributes.normal; n.set(na.getX(0), na.getY(0), na.getZ(0));
  if (n.dot(centroid.clone().sub(new THREE.Vector3(0, 0, 0))) < 0 && !opts.keepNormal) n.negate();
  panels.push({ mesh, centroid, normal: n, tint: tintIdx });
  return mesh;
}
{ // fuselage sections: [x, halfWidth, topY, botY]
  const secs = [[3.6, 0.02, 0.02, -0.02], [2.6, 0.55, 0.38, -0.3], [1.4, 1.0, 0.62, -0.42],
    [0.2, 1.25, 0.55, -0.5], [-1.6, 1.15, 0.48, -0.45], [-3.0, 0.85, 0.4, -0.35]];
  const ring = s => { const [x, w, t, b] = s; return [
    [x, t, 0], [x, t * 0.35, w], [x, b * 0.4, w * 0.92],
    [x, b, 0], [x, b * 0.4, -w * 0.92], [x, t * 0.35, -w]]; };
  let pi = 0;
  for (let i = 0; i < secs.length - 1; i++) {
    const a = ring(secs[i]), b = ring(secs[i + 1]);
    for (let j = 0; j < 6; j++) {
      const j2 = (j + 1) % 6;
      addPanel([a[j], b[j], b[j2], a[j2]], pi++);
    }
  }
  // delta wings (tilted flat panels, split for facet read)
  [1, -1].forEach(s => {
    addPanel([[1.3, -0.02, 0.85 * s], [-0.6, 0.06, 2.2 * s], [-2.5, 0.12, 3.15 * s], [-1.2, 0.02, 0.95 * s]], pi++);
    addPanel([[-1.2, 0.02, 0.95 * s], [-2.5, 0.12, 3.15 * s], [-3.0, 0.16, 3.05 * s], [-2.95, 0.08, 0.8 * s]], pi++);
    // canted tail fin
    addPanel([[-2.1, 0.35, 0.5 * s], [-2.75, 1.35, 0.95 * s], [-3.25, 1.3, 1.0 * s], [-3.05, 0.3, 0.55 * s]], pi++);
    // intake trapezoid
    addPanel([[0.9, 0.28, 1.06 * s], [0.1, 0.3, 1.28 * s], [0.1, -0.34, 1.16 * s], [0.9, -0.3, 0.96 * s]],
      pi++, { color: 0x11131f, rough: 0.8, metal: 0.2 });
  });
  // canopy pyramid (gold-dark glass)
  addPanel([[2.15, 0.42, 0], [1.55, 0.86, 0.34], [1.0, 0.6, 0]], pi++, { color: 0x8a5a1e, rough: 0.22, metal: 0.65, noTex: true });
  addPanel([[2.15, 0.42, 0], [1.0, 0.6, 0], [1.55, 0.86, -0.34]], pi++, { color: 0x6e4716, rough: 0.22, metal: 0.65, noTex: true });
  addPanel([[1.55, 0.86, 0.34], [1.55, 0.86, -0.34], [1.0, 0.6, 0]], pi++, { color: 0xa06a24, rough: 0.22, metal: 0.65, noTex: true });
  // exhaust
  addPanel([[-3.02, 0.32, 0.5], [-3.02, 0.32, -0.5], [-3.02, -0.28, -0.45], [-3.02, -0.28, 0.45]],
    pi++, { color: 0x0c0e16, rough: 0.9, metal: 0.3, keepNormal: true });
}
// edge lines (fade out while assembling)
const edgeMat = new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.5 });
const edgeLines = (() => {
  const pts = [];
  panels.forEach(p => {
    const pos = p.mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      for (let e = 0; e < 3; e++) {
        const a = i + e, b = i + (e + 1) % 3;
        pts.push(pos.getX(a), pos.getY(a), pos.getZ(a), pos.getX(b), pos.getY(b), pos.getZ(b));
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(g, edgeMat); jet.add(l); return l;
})();
// RAM coating shell (scaled clone look: transparent teal panels)
const ramShell = new THREE.Group(); jet.add(ramShell);
panels.forEach(p => {
  const m = new THREE.Mesh(p.mesh.geometry, new THREE.MeshStandardMaterial({
    color: 0x1d7a68, transparent: true, opacity: 0, roughness: 0.35, metalness: 0.1,
    emissive: 0x0d5c4a, emissiveIntensity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  m.position.copy(p.normal.clone().multiplyScalar(0.045)); ramShell.add(m);
});

// ---------- smooth (normal / modern) jet ----------
function smoothJet(color, rough) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.35 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 4.6, 6, 18), mat);
  body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.7, 18), mat);
  nose.rotation.z = -Math.PI / 2; nose.position.x = 3.55; g.add(nose);
  [1, -1].forEach(s => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.09, 2.5), mat);
    wing.position.set(-0.7, -0.08, 1.55 * s); wing.rotation.y = -0.42 * s; g.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 1.2), mat);
    tail.position.set(-2.85, 0.12, 0.85 * s); tail.rotation.y = -0.4 * s; g.add(tail);
  });
  const fin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 0.09), mat);
  fin.position.set(-2.8, 0.75, 0); fin.rotation.z = 0.35; g.add(fin);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0x3a6a9c, roughness: 0.18, metalness: 0.5 }));
  canopy.scale.set(1.7, 0.72, 0.85); canopy.position.set(1.75, 0.5, 0); g.add(canopy);
  scene.add(g); return g;
}
const normalJet = smoothJet(0x9aa4b8, 0.45);
const modernJet = smoothJet(0x2e364e, 0.52);

// ---------- radar dish ----------
const dish = new THREE.Group(); dish.position.set(-5.7, -2.55, 2.3); scene.add(dish);
const dishHead = new THREE.Group(); dishHead.position.y = 1.55; dish.add(dishHead);
{
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 1.6, 14),
    new THREE.MeshStandardMaterial({ color: 0x4a5268, roughness: 0.6, metalness: 0.4 }));
  ped.position.y = 0.8; dish.add(ped);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x333a4e, roughness: 0.7 }));
  base.position.y = 0.18; dish.add(base);
  const openDir = new THREE.Vector3(0.52, 0.78, 0.34).normalize();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.65, 28, 14, 0, Math.PI * 2, 0, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x9fb2c8, roughness: 0.42, metalness: 0.55, side: THREE.DoubleSide }));
  bowl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), openDir.clone().negate());
  bowl.position.y = 0.45; dishHead.add(bowl);
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.05, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0x2ee6a8 }));
  rimT.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), openDir);
  rimT.position.copy(openDir.clone().multiplyScalar(1.12)).y += 0.45; dishHead.add(rimT);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x8a94aa, roughness: 0.4, metalness: 0.6 }));
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), openDir);
  arm.position.copy(openDir.clone().multiplyScalar(0.8)).y += 0.45; dishHead.add(arm);
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x7cffc4 }));
  feed.position.copy(openDir.clone().multiplyScalar(1.58)).y += 0.45; dishHead.add(feed);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
  glow.scale.set(1.5, 1.5, 1); glow.position.copy(feed.position); dishHead.add(glow);
}
const dishFeedWorld = () => localToWorld(dishHead, { x: 0.83, y: 1.7, z: 0.54 });
// pulse rings from dish
const pulseRings = [];
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0x2ee6a8, transparent: true, opacity: 0 }));
  scene.add(r); pulseRings.push(r);
}
// range rings on ground around dish
const rangeRings = [];
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(2.2 + i * 1.7, 0.045, 8, 64),
    new THREE.MeshBasicMaterial({ color: i === 2 ? 0xffc24b : 0x2ee6a8, transparent: true, opacity: 0 }));
  r.rotation.x = Math.PI / 2; r.position.set(-5.7, -2.5, 2.3); scene.add(r); rangeRings.push(r);
}

// ---------- mirror plate ----------
const plate = new THREE.Group(); plate.position.set(0.4, 0.15, 0); scene.add(plate);
const plateFace = new THREE.Group(); plate.add(plateFace);
{
  const face = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.14, metalness: 0.85,
      emissive: 0x2a4a66, emissiveIntensity: 0.55 }));
  plateFace.add(face);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.7, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffc24b, roughness: 0.45, metalness: 0.4 }));
  frame.position.z = -0.07; plateFace.add(frame);
  [-1.3, 1.3].forEach(x => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 8),
      new THREE.MeshStandardMaterial({ color: 0x4a5268, roughness: 0.6 }));
    leg.position.set(x, -2.1, -0.2); plate.add(leg);
  });
}
const plateSource = new THREE.Vector3(-5.4, 1.0, 3.4);
const sourceGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowTex, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false }));
sourceGlow.scale.set(1.6, 1.6, 1); sourceGlow.position.copy(plateSource); scene.add(sourceGlow);

// ---------- bird ----------
const bird = new THREE.Group(); scene.add(bird);
let birdWingL, birdWingR;
{
  const blue = new THREE.MeshStandardMaterial({ color: 0x4a9ce8, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), blue);
  body.scale.set(1.35, 0.9, 0.9); bird.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), blue);
  head.position.set(0.42, 0.22, 0); bird.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0xff9a3c, roughness: 0.5 }));
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.72, 0.2, 0); bird.add(beak);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xeaf6ff, roughness: 0.7 }));
  belly.scale.set(1.2, 0.75, 0.8); belly.position.set(0.08, -0.14, 0); bird.add(belly);
  const wingGeo = new THREE.ConeGeometry(0.34, 1.15, 4);
  birdWingL = new THREE.Mesh(wingGeo, blue); birdWingL.scale.set(1, 1, 0.18);
  birdWingL.position.set(-0.05, 0.18, 0.55); bird.add(birdWingL);
  birdWingR = new THREE.Mesh(wingGeo, blue); birdWingR.scale.set(1, 1, 0.18);
  birdWingR.position.set(-0.05, 0.18, -0.55); bird.add(birdWingR);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 4), blue);
  tail.scale.set(1, 1, 0.16); tail.rotation.z = Math.PI / 2.3; tail.position.set(-0.55, 0.08, 0); bird.add(tail);
}

// ---------- environment ----------
{
  const ground = new THREE.Mesh(new THREE.CircleGeometry(26, 40),
    new THREE.MeshStandardMaterial({ color: 0x141a2e, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -2.62; scene.add(ground);
  const grid = new THREE.PolarGridHelper(13, 12, 6, 48, 0x2a4a66, 0x1d2c44);
  grid.position.y = -2.58; grid.material.transparent = true; grid.material.opacity = 0.5; scene.add(grid);
  const rng = seededRandom(9);
  for (let i = 0; i < 9; i++) {
    const h = 2.2 + rng() * 2.6;
    const m = new THREE.Mesh(new THREE.ConeGeometry(2.4 + rng() * 2, h, 5),
      new THREE.MeshStandardMaterial({ color: 0x1c2440, roughness: 1, flatShading: true }));
    m.position.set(-16 + i * 4 + rng() * 2, -2.62 + h / 2, -11 - rng() * 4); scene.add(m);
  }
  const n = 520, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i*3] = (rng()-0.5)*44; pos[i*3+1] = rng()*15-2; pos[i*3+2] = -9-rng()*10; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xb9c8ff, size: 0.055, transparent: true, opacity: 0.85 })));
  for (let i = 0; i < 5; i++) {
    const cl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.1, depthWrite: false }));
    cl.scale.set(9 + rng() * 7, 3.2, 1); cl.position.set(-13 + i * 6.5, 4.6 + rng() * 2.4, -8.5); scene.add(cl);
  }
}
// mini jets grid (59)
const miniJets = (() => {
  const shape = new THREE.Shape();
  const pts = [[0,-1.5],[.28,-.55],[1.35,.75],[.45,.62],[.38,1.05],[.16,.78],[-.16,.78],[-.38,1.05],[-.45,.62],[-1.35,.75],[-.28,-.55]];
  shape.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => shape.lineTo(p[0], p[1]));
  const geo = new THREE.ShapeGeometry(shape);
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x6f96c4, transparent: true, opacity: 0.9, side: THREE.DoubleSide }), 59);
  inst.position.set(0, 1.6, -4.5); scene.add(inst); return inst;
})();
// correction arrows + spike arrows (cones pool)
function conePool(n, color) {
  const arr = [];
  for (let i = 0; i < n; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.62, 10),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 }));
    scene.add(c); arr.push(c);
  }
  return arr;
}
const corrArrows = conePool(4, 0xffc24b);
const spikeArrows = conePool(5, 0xff9a3c);
// lock reticle
const reticle = new THREE.Group(); scene.add(reticle);
{
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.06, 8, 56),
    new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.95 }));
  reticle.add(ring);
  for (let i = 0; i < 4; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    const a = i * Math.PI / 2;
    tick.position.set(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0); tick.rotation.z = a + Math.PI / 2;
    reticle.add(tick);
  }
}
// hall of mirrors (torch)
const hall = new THREE.Group(); scene.add(hall);
const hallPlates = [];
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 2 + 0.4;
  const p = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.5, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.16, metalness: 0.85,
      emissive: 0x2a4a66, emissiveIntensity: 0.5 }));
  p.position.set(Math.cos(a) * 4.6, 0.5, Math.sin(a) * 4.6);
  p.lookAt(0, 0.5, 0); p.rotateY(0.5 + (i % 3) * 0.22);
  hall.add(p); hallPlates.push(p);
}
const torchGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowTex, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false }));
torchGlow.scale.set(2, 2, 1); torchGlow.position.set(-3.4, 1.4, 2.6); scene.add(torchGlow);

// ---------- rays (reflection math) ----------
const MAXSEG = 260;
const rayPos = new Float32Array(MAXSEG * 6), rayCol = new Float32Array(MAXSEG * 6);
const rayGeo = new THREE.BufferGeometry();
rayGeo.setAttribute('position', new THREE.BufferAttribute(rayPos, 3));
rayGeo.setAttribute('color', new THREE.BufferAttribute(rayCol, 3));
const rayLines = new THREE.LineSegments(rayGeo,
  new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 }));
rayLines.frustumCulled = false; scene.add(rayLines);
const MAXP = 260, pulsePos = new Float32Array(MAXP * 3);
const pulseGeo = new THREE.BufferGeometry();
pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
const pulses = new THREE.Points(pulseGeo, new THREE.PointsMaterial({ color: 0xbfffe0,
  size: 0.26, transparent: true, opacity: 0.95 }));
pulses.frustumCulled = false; scene.add(pulses);
const hitGlows = [];
for (let i = 0; i < 12; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  s.scale.set(0.9, 0.9, 1); scene.add(s); hitGlows.push(s);
}
let raySegs = [], rayPaths = [], hitPts = [];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function addSeg(a, b, color, alpha = 1) { raySegs.push({ a, b, color, alpha }); }
function addPath(pts, color, alpha = 1) {
  for (let i = 0; i < pts.length - 1; i++) addSeg(pts[i], pts[i + 1], color, alpha);
  rayPaths.push({ pts, color });
}
function reflect(d, n) { return d.clone().sub(n.clone().multiplyScalar(2 * d.dot(n))).normalize(); }
const COL = { in: new THREE.Color(0x4dffb8), out: new THREE.Color(0xffd24b),
  back: new THREE.Color(0xff5a5a), beam: new THREE.Color(0xffe29a), ghost: new THREE.Color(0x5a6a8a) };
// fan of rays: source -> panel hits -> reflected away (real normals)
function panelFan(source, count, opts = {}) {
  const hits = panels.filter((p, i) => i % 3 === 0 && p.centroid.y > -0.2).slice(0, count);
  hits.forEach((p, i) => {
    const hit = localToWorld(jet, p.centroid); const hitV = V3(hit.x, hit.y, hit.z);
    const n = p.normal.clone().applyQuaternion(jet.quaternion).normalize();
    const d = hitV.clone().sub(source).normalize();
    if (d.dot(n) > -0.05) return; // facing away from source
    const r = reflect(d, n);
    addPath([source.clone(), hitV, hitV.clone().add(r.multiplyScalar(opts.len ?? 4.2))],
      COL.in, opts.alpha ?? 0.9);
    // recolor outgoing segment amber by splitting path colors: add overlay seg
    addSeg(hitV, hitV.clone().add(reflect(d, n).multiplyScalar(opts.len ?? 4.2)), COL.out, 0.95);
    hitPts.push(hitV);
  });
}
function returnFan(source, target, count) {
  for (let i = 0; i < count; i++) {
    const local = V3(2.4 - i * 1.05, 0.35 - (i % 2) * 0.5, (i % 3 - 1) * 0.55);
    const hit = localToWorld(target, local); const hitV = V3(hit.x, hit.y, hit.z);
    addPath([source.clone(), hitV, source.clone()], COL.back, 0.95);
    hitPts.push(hitV);
  }
}
function flushRays(t) {
  let s = 0;
  for (const r of raySegs.slice(0, MAXSEG)) {
    rayPos.set([r.a.x, r.a.y, r.a.z, r.b.x, r.b.y, r.b.z], s * 6);
    const c = r.color, a = r.alpha;
    rayCol.set([c.r * a, c.g * a, c.b * a, c.r * a, c.g * a, c.b * a], s * 6);
    s++;
  }
  rayGeo.setDrawRange(0, s);
  rayGeo.attributes.position.needsUpdate = true;
  rayGeo.attributes.color.needsUpdate = true;
  let pi = 0;
  rayPaths.forEach((path, idx) => {
    for (let j = 0; j < 9 && pi < MAXP; j++) {
      const ph = (t * 0.55 + idx * 0.17 + j / 9) % 1;
      const pts = path.pts;
      const totalSeg = pts.length - 1;
      const f = ph * totalSeg, si = Math.min(totalSeg - 1, Math.floor(f)), k = f - si;
      const p = pts[si].clone().lerp(pts[si + 1], k);
      pulsePos.set([p.x, p.y, p.z], pi * 3); pi++;
    }
  });
  pulseGeo.setDrawRange(0, pi);
  pulseGeo.attributes.position.needsUpdate = true;
  hitGlows.forEach((g, i) => {
    if (i < hitPts.length) { g.position.copy(hitPts[i]); g.material.opacity = 0.55 + 0.3 * Math.sin(t * 6 + i); }
    else g.material.opacity = 0;
  });
}

// ---------- DOM helpers ----------
const wrap = $('mascot-wrap');
function mega(html, op, scale) {
  const m = $('mega'); m.innerHTML = html; m.style.opacity = op;
  m.style.transform = `scale(${scale || 1})`; m.style.transformOrigin = '0 0';
}
function hud(html, op) { const h = $('hud'); h.innerHTML = html; h.style.opacity = op; }
function chip(text, op) {
  const c = $('chip'); c.textContent = text; c.style.opacity = op;
  c.style.left = '620px'; c.style.right = 'auto'; c.style.top = 'auto'; c.style.bottom = '150px';
}
function stamp(text, op) { const s = $('stamp'); s.textContent = text; s.style.opacity = op; }
function scope(op, birdOp, jetOp, jetSize, bigOp) {
  $('scope').style.opacity = op; $('scope-lab').style.opacity = op;
  $('blip-bird').style.opacity = birdOp;
  const bj = $('blip-jet'); bj.style.opacity = jetOp;
  bj.style.width = bj.style.height = jetSize + 'px';
  $('blip-big').style.opacity = bigOp;
}
function meterHud(title, pct, sub, op) {
  hud(`<div class="lab">${title}</div><div class="big">${Math.round(pct)}<span style="font-size:36px">%</span></div>
    <div class="row"><span>${sub}</span></div>
    <div class="track"><div id="hud-fill" style="width:${clamp01(pct / 100) * 100}%"></div></div>`, op);
}

// ---------- labels with leader lines ----------
const labelDefs = [
  { id: 'bird', x: 330, y: 345, color: '#7CFFC4', t: 'BIRD', s: 'big blip', ins: 'mechanism', seg: 0,
    anchor: () => localToWorld(bird, { x: 0, y: 0.3, z: 0 }) },
  { id: 'metal', x: 350, y: 215, color: '#FFC24B', t: 'METAL+ENGINES', s: '20 metres of it', ins: 'mechanism', seg: 2,
    anchor: () => localToWorld(jet, { x: -2.6, y: 0.5, z: 0 }) },
  { id: 'pilot', x: 350, y: 395, color: '#7FD0FF', t: 'PILOT INSIDE', s: 'pretending: sparrow', ins: 'mechanism', seg: 2, off: 0.45,
    anchor: () => localToWorld(jet, { x: 1.55, y: 0.9, z: 0 }) },
  { id: 'dish', x: 360, y: 225, color: '#2EE6A8', t: 'RADAR DISH', s: 'shout, then listen', ins: 'mechanism', seg: 3,
    anchor: () => dishFeedWorld() },
  { id: 'normal', x: 370, y: 225, color: '#FF9A3C', t: 'NORMAL PLANE', s: 'echo straight back', ins: 'mechanism', seg: 4,
    anchor: () => localToWorld(normalJet, { x: 0.6, y: 0.6, z: 0 }) },
  { id: 'stealth', x: 370, y: 405, color: '#FFC24B', t: 'STEALTH JET', s: 'echo thrown away', ins: 'mechanism', seg: 6, off: 0.4,
    anchor: () => localToWorld(jet, { x: 0.4, y: 0.6, z: 0 }) },
  { id: 'mirrors', x: 370, y: 225, color: '#FFC24B', t: 'TILTED MIRRORS', s: 'every panel angled', ins: 'mechanism', seg: 7,
    anchor: () => { const p = panels[4]; const w = localToWorld(jet, p.centroid); return w; } },
  { id: 'plate', x: 370, y: 225, color: '#7FD0FF', t: 'MIRROR PLATE', s: 'tilt = bounce moves', ins: 'mechanism', seg: 8, seg2: 9,
    anchor: () => localToWorld(plateFace, { x: -0.8, y: 0.7, z: 0.1 }) },
  { id: 'panel', x: 370, y: 225, color: '#FFC24B', t: 'EVERY PANEL', s: 'different angle', ins: 'mechanism', seg: 11,
    anchor: () => localToWorld(jet, panels[9].centroid) },
  { id: 'edges', x: 370, y: 225, color: '#FF9A3C', t: 'EDGES ALIGN', s: 'spikes: few directions', ins: 'mechanism', seg: 14,
    anchor: () => localToWorld(jet, { x: -2.5, y: 0.15, z: 3.0 }) },
  { id: 'unstable', x: 380, y: 225, color: '#FF5A5A', t: 'UNSTABLE SHAPE', s: 'computer keeps it flying', ins: 'secret', seg: 3,
    anchor: () => localToWorld(jet, { x: 1.2, y: 0.8, z: 0 }) },
  { id: 'ram', x: 380, y: 225, color: '#2EE6A8', t: 'COATING SOAKS', s: 'soaks leftover energy', ins: 'secret', seg: 4,
    anchor: () => localToWorld(jet, panels[7].centroid) },
  { id: 'shape', x: 380, y: 225, color: '#FFC24B', t: 'SHAPE WINS', s: 'coating only helps', ins: 'secret', seg: 5,
    anchor: () => localToWorld(jet, { x: -0.6, y: 0.5, z: 1.8 }) },
  { id: 'hall', x: 380, y: 225, color: '#FFE29A', t: 'TILTED MIRRORS', s: 'light never returns', ins: 'secret', seg: 6,
    anchor: () => { const p = hallPlates[1].position; return { x: p.x, y: p.y + 0.8, z: p.z }; } },
  { id: 'range', x: 380, y: 225, color: '#2EE6A8', t: 'DETECTION RANGE', s: 'shrinks, not vanishes', ins: 'payoff', seg: 1, seg2: 2,
    anchor: () => ({ x: -5.7, y: -0.6, z: 2.3 }) },
  { id: 'modern', x: 380, y: 225, color: '#7FD0FF', t: 'MODERN STEALTH', s: 'smoother, same trick', ins: 'payoff', seg: 5,
    anchor: () => localToWorld(modernJet, { x: 0.4, y: 0.6, z: 0 }) },
  { id: 'angle', x: 380, y: 225, color: '#FFC24B', t: 'EVERY ANGLE', s: 'chosen on purpose', ins: 'payoff', seg: 6,
    anchor: () => localToWorld(jet, panels[5].centroid) },
  { id: 'lab-mirrors', x: 340, y: 200, color: '#FFC24B', t: 'MIRRORS', s: '', ins: 'payoff', seg: 7,
    anchor: () => localToWorld(jet, panels[4].centroid) },
  { id: 'lab-maths', x: 340, y: 340, color: '#7FD0FF', t: 'MATHEMATICS', s: '', ins: 'payoff', seg: 7, off: 0.35,
    anchor: () => localToWorld(jet, { x: 1.55, y: 0.9, z: 0 }) },
  { id: 'lab-mis', x: 340, y: 480, color: '#2EE6A8', t: 'MISDIRECTION', s: '', ins: 'payoff', seg: 7, off: 0.7,
    anchor: () => localToWorld(jet, { x: -2.5, y: 0.15, z: 2.6 }) },
];
labelDefs.forEach(d => {
  const el = document.createElement('div'); el.className = 'label'; el.id = 'lab-' + d.id;
  el.style.borderLeftColor = d.color;
  el.innerHTML = `<div class="t">${d.t}</div>${d.s ? `<div class="s">${d.s}</div>` : ''}`;
  $('labels').appendChild(el); d.el = el;
});
let cfg = { insert: 'mechanism', fps: 30, start: 0, segments: {} };
let segTimes = [0], duration = 0, tl = null, rig = null;
const labelProjector = new LabelProjector({
  svg: $('leaders'), camera, width: 1920, height: 1080,
  labels: labelDefs.map(d => ({
    id: 'lab-' + d.id, x: d.x, y: d.y, color: d.color, elbow: true,
    lineFrom: [120, 0], anchor: d.anchor,
    show: t => {
      if (cfg.insert !== d.ins) return 0;
      const s0 = segTimes[d.seg] ?? 0, s1 = segTimes[(d.seg2 ?? d.seg) + 1] ?? duration;
      const off = (d.off ?? 0) * Math.max(0.6, (segTimes[d.seg + 1] ?? s1) - s0);
      return envelope(t, s0 + 0.35 + off, s0 + 0.85 + off, s1 - 0.45, s1 - 0.05);
    },
  })),
});

// ---------- camera grammar (hold -> move -> hold per segment) ----------
// pose = [az, el, rad, tx, ty, tz]; move = fraction of segment spent moving
const POSES = {
  mechanism: [
    { p: [0.55, 0.30, 10.4, 0.2, 0.3, 0], move: 0.3, from: [0.55, 0.30, 12.6, 0.2, 0.3, 0] }, // punch-in hook
    { p: [1.0, 0.38, 11.2, 0.2, 0.3, 0], move: 0.5 },   // orbit introduce
    { p: [0.62, 0.5, 9.2, 0.4, 0.4, 0], move: 0.5 },    // dolly panels
    { p: [-0.55, 0.34, 10.6, -2.4, -0.5, 0.8], move: 0.18, whip: true }, // whip to dish
    { p: [-0.95, 0.3, 11.4, -1.2, 0.1, 0], move: 0.5 },  // orbit normal
    { p: [-0.35, 0.26, 12.2, -0.6, 0.2, 0], move: 0.45 },
    { p: [0.3, 0.34, 12.6, 0, 0.3, 0], move: 0.5 },      // compare wide
    { p: [0.85, 0.42, 9.6, 0.2, 0.4, 0], move: 0.5 },    // orbit mirrors
    { p: [0.12, 0.2, 9.4, -0.6, 0.2, 0.6], move: 0.18, whip: true }, // whip plate
    { p: [0.42, 0.26, 9.8, -0.4, 0.2, 0.4], move: 0.55 },
    { p: [-0.5, 0.58, 12.8, 0, 0.3, 0], move: 0.55 },    // assemble orbit
    { p: [0.78, 0.44, 9.8, 0.2, 0.4, 0], move: 0.5 },    // fan push
    { p: [-1.12, 0.3, 11.6, -2.0, 0, 0.4], move: 0.5 },  // dish angle
    { p: [0.5, 0.46, 14.2, 0, 0.2, 0], move: 0.5 },      // wide flyby
    { p: [0.92, 0.98, 12.4, 0, 0, 0], move: 0.5 },       // top edges
  ],
  secret: [
    { p: [0.9, 0.32, 11.4, 0, 0.3, 0], move: 0.3, from: [0.9, 0.32, 13.4, 0, 0.3, 0] },
    { p: [0.45, 0.36, 10.6, 0.2, 0.3, 0], move: 0.5 },
    { p: [0.15, 0.42, 13.6, 0, 0.6, -0.6], move: 0.45 }, // pull back grid
    { p: [0.72, 0.3, 9.8, 0.3, 0.4, 0], move: 0.5 },     // wobble follow
    { p: [0.35, 0.48, 8.6, 0.4, 0.4, 0], move: 0.5 },     // RAM close-up
    { p: [0.62, 0.38, 11.0, 0, 0.3, 0], move: 0.45 },
    { p: [-0.4, 0.44, 12.4, 0, 0.4, 0], move: 0.18, whip: true }, // whip hall
  ],
  payoff: [
    { p: [0.55, 0.3, 10.8, 0.2, 0.3, 0], move: 0.3, from: [0.55, 0.3, 12.8, 0.2, 0.3, 0] },
    { p: [-0.7, 0.52, 12.7, -1.8, -0.3, 0.6], move: 0.5 }, // wide rings
    { p: [-0.35, 0.4, 12.2, -1.6, -0.2, 0.4], move: 0.45 },
    { p: [0.7, 0.32, 10.2, 0.2, 0.3, 0], move: 0.5 },     // approach push
    { p: [0.3, 0.26, 11.8, 0, 0.3, 0], move: 0.55 },      // sombre hold
    { p: [0.95, 0.4, 10.8, 0.2, 0.3, 0], move: 0.5 },     // modern orbit
    { p: [0.5, 0.52, 9.4, 0.3, 0.4, 0], move: 0.5 },
    { p: [0.05, 0.36, 11.6, 0, 0.3, 0], move: 0.65 },     // slow hero orbit
    { p: [0.55, 0.34, 13.8, 0.2, 0.2, 0], move: 0.5 },    // loop pull-back
  ],
};
function buildRig() {
  const list = POSES[cfg.insert] || POSES.mechanism;
  const keys = [];
  const toKey = (t, p) => ({ t, az: p[0], el: p[1], rad: p[2], target: [p[3], p[4], p[5]], fov: 38 });
  list.forEach((s, i) => {
    const t0 = segTimes[i] ?? 0, t1 = segTimes[i + 1] ?? t0 + 4;
    if (i === 0) keys.push(toKey(t0, s.from || s.p));
    const moveDur = Math.max(0.25, (t1 - t0) * (s.move ?? 0.5));
    keys.push(toKey(Math.min(t1 - 0.05, t0 + moveDur), s.p));
    keys.push(toKey(t1, s.p)); // hold till segment end
  });
  rig = new CameraRig(keys);
}

// ---------- Toki poses + anchors ----------
const SEG_POSES = {
  mechanism: ['wave', 'present', 'explain', 'presentL', 'present', 'surprised', 'explain',
    'present', 'think', 'determined', 'surprised', 'explain', 'shrug', 'wave', 'present'],
  secret: ['determined', 'present', 'present', 'dizzy', 'explain', 'thumbsUp', 'present'],
  payoff: ['determined', 'presentL', 'surprised', 'worried', 'sad', 'present', 'explain',
    'celebrate', 'wave'],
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
window.setConfig = c => {
  cfg = Object.assign({}, cfg, c);
  segTimes = [0]; let acc = 0;
  for (const v of Object.values(cfg.segments)) { acc += v; segTimes.push(acc); }
  duration = acc; buildRig(); buildTimeline(); renderTime(0);
  return duration;
};
window.getConfig = () => cfg;
window.renderFrame = f => renderTime(f / (cfg.fps || 30));

function tokiAt(anchorWorld, rot, extraScale = 1) {
  const p = projectToScreen(anchorWorld, camera, 1920, 1080);
  const dist = camera.position.distanceTo(V3(anchorWorld.x, anchorWorld.y, anchorWorld.z));
  const sc = clamp01((12.5 / Math.max(6, dist)) - 0.18) * 0.55 + 0.62;
  const s = sc * extraScale;
  wrap.style.transform =
    `translate(${p.x - 150 * s}px,${p.y - 330 * s}px) rotate(${rot}deg) scale(${s})`;
  wrap.style.transformOrigin = '150px 330px';
}
const jetLocal = (x, y, z) => localToWorld(jet, { x, y, z });

function renderTime(t) {
  t = Math.max(0, Math.min(duration || t, t));
  const S = n => segTimes[n] ?? 0;
  const nSeg = segTimes.length - 1;
  let si = 0; while (si < nSeg - 1 && t >= S(si + 1)) si++;
  const k = clamp01((t - S(si)) / Math.max(0.01, S(si + 1) - S(si)));
  const env = (a, b) => envelope(t, S(si) + a, S(si) + a + 0.45, S(si + 1) - b - 0.45, S(si + 1) - b);

  // ---- defaults reset every frame (seek-safe) ----
  raySegs = []; rayPaths = []; hitPts = [];
  jet.visible = true; normalJet.visible = false; modernJet.visible = false;
  plate.visible = false; hall.visible = false; sourceGlow.visible = false;
  torchGlow.visible = false; reticle.visible = false; miniJets.visible = false;
  bird.visible = true;
  jet.position.set(0.4, 0.65 + Math.sin(t * 0.9) * 0.09, 0);
  jet.rotation.set(0, -0.12, Math.sin(t * 0.7) * 0.03);
  jet.scale.setScalar(1);
  panels.forEach(p => { p.mesh.position.set(0, 0, 0); p.mesh.material.emissive.setHex(0x000000); });
  edgeMat.opacity = 0.5; edgeMat.color.setHex(0x9fd8ff);
  ramShell.children.forEach(m => m.material.opacity = 0);
  dish.position.set(-5.7, -2.55, 2.3);
  dishHead.rotation.y = Math.sin(t * 0.55) * 0.7;
  bird.position.set(3.9 + Math.sin(t * 0.8) * 0.5, 2.35 + Math.sin(t * 2.1) * 0.16, -0.8);
  bird.rotation.y = -0.5 + Math.sin(t * 0.8) * 0.3;
  const flap = Math.sin(t * 9) * 0.75;
  birdWingL.rotation.x = 0.9 + flap; birdWingR.rotation.x = -0.9 - flap;
  pulseRings.forEach(r => r.material.opacity = 0);
  rangeRings.forEach(r => r.material.opacity = 0);
  corrArrows.forEach(a => a.material.opacity = 0);
  spikeArrows.forEach(a => a.material.opacity = 0);
  key.intensity = 2.55;
  mega('', 0); hud('', 0); chip('', 0); stamp('', 0); scope(0, 0, 0, 16, 0);
  $('ring').style.opacity = 0;
  $('sweep').style.transform = `rotate(${t * 150}deg)`;
  $('sweepglow').style.transform = `rotate(${t * 150 - 90}deg)`;
  const dishSrc = (() => { const f = dishFeedWorld(); return V3(f.x, f.y, f.z); })();
  dishLight.position.copy(dishSrc);
  let tokiAnchor = jetLocal(-0.6, 0.55, 1.7), tokiRot = Math.sin(t * 1.6) * 3, tokiScale = 1;

  const pulseFromDish = strength => {
    pulseRings.forEach((r, i) => {
      const ph = (t * 0.42 + i / 3) % 1;
      r.position.copy(dishSrc);
      r.lookAt(jet.position);
      const s = 0.6 + ph * 6.2; r.scale.set(s, s, 1);
      r.material.opacity = (1 - ph) * 0.5 * strength;
    });
  };

  if (cfg.insert === 'mechanism') {
    if (si === 0) { // hook: 24 tonnes vs bird
      scene.updateMatrixWorld(true);
      panelFan(dishSrc, 7); pulseFromDish(0.7);
      scope(env(0.2, 0.1), 0.95, 0.5, 15, 0);
      mega('24 TONNES<div class="sub">smaller than a bird?!</div>', env(0.35, 0.15), 1);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
    } else if (si === 1) { // 20 metres ruler + open loop
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6);
      const a = jetLocal(3.6, 1.25, 0), b = jetLocal(-3.1, 1.25, 0);
      addSeg(V3(a.x, a.y, a.z), V3(b.x, b.y, b.z), COL.out, 1);
      for (let i = 0; i <= 10; i++) {
        const p = jetLocal(3.6 - i * 0.67, 1.25, 0);
        addSeg(V3(p.x, p.y - 0.22, p.z), V3(p.x, p.y + 0.22, p.z), COL.out, 0.9);
      }
      chip('where does the wave go?', env(0.5, 0.1));
      mega('20 METRES<div class="sub">of jet</div>', env(0.2, 0.2), 0.9);
      tokiAnchor = jetLocal(lerp(-1.4, 1.6, smooth(k)), 0.55, 1.7);
    } else if (si === 2) { // metal/engines/pilot/sparrow
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6);
      scope(env(0.4, 0.1), 0.95, 0.45, 14, 0);
      chip('all pretending to be a sparrow', env(0.9, 0.1));
      tokiAnchor = jetLocal(lerp(1.2, -1.2, smooth(k)), 0.55, 1.7);
    } else if (si === 3) { // radar shout/listen
      jet.position.set(2.6, 1.5, -1.6); jet.scale.setScalar(0.82);
      scene.updateMatrixWorld(true);
      pulseFromDish(1);
      addPath([dishSrc, V3(1.2, 1.2, -0.6)], COL.in, 0.85);
      chip('shout... then listen for the echo', env(0.3, 0.1));
      tokiAnchor = (() => { const f = dishFeedWorld(); return { x: f.x - 0.9, y: f.y - 1.5, z: f.z + 0.6 }; })();
    } else if (si === 4) { // normal plane echo back
      jet.visible = false; normalJet.visible = true;
      normalJet.position.set(0.9, 0.8, -0.4); normalJet.rotation.y = -0.12;
      scene.updateMatrixWorld(true);
      returnFan(dishSrc, normalJet, 5); pulseFromDish(0.6);
      scope(env(0.3, 0.1), 0, 0, 16, 0.55 + k * 0.45);
      tokiAnchor = (() => { const f = dishFeedWorld(); return { x: f.x - 0.9, y: f.y - 1.5, z: f.z + 0.6 }; })();
    } else if (si === 5) { // screen lights up
      jet.visible = false; normalJet.visible = true;
      normalJet.position.set(0.9, 0.8, -0.4); normalJet.rotation.y = -0.12;
      scene.updateMatrixWorld(true);
      returnFan(dishSrc, normalJet, 6);
      scope(1, 0, 0, 16, 1);
      mega('SOMETHING<br>BIG!', env(0.15, 0.15), 0.95);
      const ring = $('ring');
      ring.style.opacity = envelope(t, S(si) + 0.2, S(si) + 0.5, S(si) + 1.1, S(si) + 1.7) * 0.9;
      ring.style.transform = `scale(${0.5 + seg(t, S(si) + 0.2, S(si) + 1.7) * 1.1})`;
      tokiAnchor = { x: 3.4, y: 1.9, z: 1.6 };
    } else if (si === 6) { // big vs small echo compare
      normalJet.visible = true;
      normalJet.position.set(-2.9, 1.9, -1.4); normalJet.scale.setScalar(0.72); normalJet.rotation.y = -0.1;
      jet.position.set(2.3, -0.7, 0.4); jet.scale.setScalar(0.8);
      scene.updateMatrixWorld(true);
      returnFan(dishSrc, normalJet, 4); panelFan(dishSrc, 6);
      hud(`<div class="lab">ECHO SIZE</div>
        <div class="row"><span>NORMAL</span><span>BIG BLIP</span></div>
        <div class="track"><div id="hud-fill" style="width:92%"></div></div>
        <div class="row"><span>STEALTH</span><span>tiny</span></div>
        <div class="track"><div style="height:100%;width:6%;background:#2EE6A8;border-radius:13px"></div></div>`, env(0.3, 0.1));
      scope(env(0.3, 0.1), 0, 0.5, 14, 0.9);
      tokiAnchor = { x: 0, y: 2.5, z: 0.8 };
    } else if (si === 7) { // tilted mirrors highlight
      scene.updateMatrixWorld(true); panelFan(dishSrc, 8);
      panels.forEach((p, i) => {
        const ph = seg(t, S(si) + 0.3 + (i % 9) * 0.22, S(si) + 0.75 + (i % 9) * 0.22);
        p.mesh.material.emissive.setHex(0x8a5a10);
        p.mesh.material.emissiveIntensity = ph * (1 - seg(t, S(si + 1) - 0.7, S(si + 1) - 0.1)) * 0.85;
      });
      chip('not paint. tilted mirrors.', env(0.6, 0.1));
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
    } else if (si === 8 || si === 9) { // mirror plate demo
      jet.visible = false; bird.visible = false; plate.visible = true; sourceGlow.visible = true;
      const tilt = si === 8 ? Math.sin(t * 1.4) * 0.03 : -0.68 * smooth(clamp01(k * 1.25));
      plateFace.rotation.y = tilt;
      scene.updateMatrixWorld(true);
      const C = V3(0.4, 0.15, 0.1);
      const d = C.clone().sub(plateSource).normalize();
      const n = V3(Math.sin(tilt), 0, Math.cos(tilt));
      const r = reflect(d, n);
      addPath([plateSource.clone(), C, C.clone().add(r.multiplyScalar(5.2))], COL.beam, 1);
      hitPts.push(C);
      const echoPct = si === 8 ? 96 : lerp(96, 7, smooth(clamp01(k * 1.25)));
      meterHud('ECHO BACK TO SOURCE', echoPct, si === 8 ? 'head-on: bounce returns' : 'tilted: bounce flies away', env(0.2, 0.05));
      tokiAnchor = si === 8 ? { x: 2.6, y: -1.1, z: 1.2 } : { x: lerp(2.6, 1.9, smooth(k)), y: -1.1, z: 1.2 };
      tokiRot = si === 9 ? -8 * smooth(k) : 0;
    } else if (si === 10) { // facets assemble
      const ak = easeOutCubic(clamp01(k * 1.15));
      panels.forEach((p, i) => {
        const stag = clamp01(ak * 1.35 - (i % 7) * 0.05);
        p.mesh.position.copy(p.normal.clone().multiplyScalar((1 - stag) * 1.5));
      });
      edgeMat.opacity = 0.5 * seg(t, S(si + 1) - 0.8, S(si + 1) - 0.2);
      scene.updateMatrixWorld(true);
      if (k > 0.72) panelFan(dishSrc, 7);
      chip('lock the mirrors together', env(0.3, 0.1));
      tokiAnchor = jetLocal(0.4, 1.15 + Math.abs(Math.sin(k * Math.PI * 3)) * 0.5, 1.2);
    } else if (si === 11) { // every panel different angle
      scene.updateMatrixWorld(true); panelFan(dishSrc, 10, { len: 4.8 });
      chip('every panel: a different angle', env(0.3, 0.1));
      tokiAnchor = jetLocal(lerp(-1.6, 1.4, smooth(k)), 0.55, 1.7);
    } else if (si === 12) { // almost nothing returns
      scene.updateMatrixWorld(true); panelFan(dishSrc, 8);
      // dashed ghost return path (empty)
      const a = jetLocal(0, 0.4, 0), A = V3(a.x, a.y, a.z);
      for (let i = 0; i < 7; i++) {
        const p0 = A.clone().lerp(dishSrc, i / 7), p1 = A.clone().lerp(dishSrc, (i + 0.45) / 7);
        addSeg(p0, p1, COL.ghost, 0.55);
      }
      scope(env(0.3, 0.1), 0.4, 0.3, 12, 0);
      chip('almost nothing comes back', env(0.3, 0.1));
      tokiAnchor = (() => { const f = dishFeedWorld(); return { x: f.x - 0.9, y: f.y - 1.5, z: f.z + 0.6 }; })();
    } else if (si === 13) { // screen empty overhead
      jet.position.x = lerp(-1.6, 1.8, smooth(k)); jet.position.y = 1.15;
      scene.updateMatrixWorld(true); panelFan(dishSrc, 7); pulseFromDish(0.8);
      scope(1, 0.95, 0.4, 13, 0);
      mega('SCREEN:<br>EMPTY', env(0.25, 0.15), 0.9);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
    } else if (si === 14) { // edges line up, spikes
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6);
      edgeMat.color.setHex(0xffc24b); edgeMat.opacity = 0.95;
      const dirs = [[-0.8, 0.5, 2.6], [-2.6, 0.4, 2.9], [1.8, 0.7, 1.8], [-3.0, 0.5, -1.6], [0.6, 0.9, -2.4]];
      spikeArrows.forEach((a, i) => {
        const from = jetLocal(dirs[i][0] * 0.7, dirs[i][1], dirs[i][2] * 0.7);
        const F = V3(from.x, from.y, from.z);
        const dir = V3(dirs[i][0], 0.55, dirs[i][2]).normalize();
        a.position.copy(F.clone().add(dir.clone().multiplyScalar(1.15)));
        a.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
        a.material.opacity = seg(t, S(si) + 0.4 + i * 0.25, S(si) + 0.8 + i * 0.25);
        addSeg(F, F.clone().add(dir.multiplyScalar(2.4)), COL.out, 0.8);
      });
      chip('strong spikes: only a few directions', env(0.7, 0.1));
      tokiAnchor = jetLocal(-1.8, 0.5, 2.2);
    }
  }

  if (cfg.insert === 'secret') {
    if (si === 0) { // 1981 secret flight
      jet.position.x = lerp(-2.2, 1.4, smooth(k)); jet.position.y = 0.9;
      key.intensity = 1.5;
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6, { alpha: 0.6 });
      mega('1981<div class="sub">first flight. in secret.</div>', env(0.3, 0.15), 1);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
    } else if (si === 1) { // 1988 reveal
      const year = Math.round(lerp(1981, 1988, smooth(k)));
      key.intensity = lerp(1.4, 2.4, smooth(k));
      scene.updateMatrixWorld(true); panelFan(dishSrc, 7);
      hud(`<div class="lab">THE SECRET HOLDS UNTIL</div><div class="big">${year}</div>
        <div class="row"><span>${year < 1988 ? 'public: no idea' : 'public finally learns'}</span></div>`, env(0.2, 0.05));
      tokiAnchor = jetLocal(0.8, 0.55, 1.7);
    } else if (si === 2) { // only 59 built
      miniJets.visible = true; bird.visible = false;
      jet.position.set(0.4, -1.15, 1.2); jet.scale.setScalar(0.78);
      const dummy = new THREE.Object3D();
      const shown = Math.floor(lerp(0, 59, easeOutCubic(k)));
      for (let i = 0; i < 59; i++) {
        const col = i % 10, row = Math.floor(i / 10);
        dummy.position.set(-6.3 + col * 1.4, 2.6 - row * 1.05, 0);
        const s = i < shown ? 0.42 : 0.0001;
        dummy.scale.set(s, s, s); dummy.rotation.set(0, 0, Math.PI);
        dummy.updateMatrix(); miniJets.setMatrixAt(i, dummy.matrix);
      }
      miniJets.instanceMatrix.needsUpdate = true;
      mega('ONLY 59<div class="sub">ever built</div>', env(0.5, 0.1), 0.95);
      tokiAnchor = { x: 3.6, y: -2.2, z: 2.2 };
    } else if (si === 3) { // unstable + corrections
      jet.rotation.z = Math.sin(t * 6.4) * 0.17;
      jet.rotation.x = Math.sin(t * 5.1) * 0.1;
      jet.position.y = 0.65 + Math.sin(t * 4.3) * 0.16;
      scene.updateMatrixWorld(true);
      const spots = [[2.2, 1.1, 1.6], [-2.4, 1.0, -1.8], [0.4, -1.2, 2.4], [-1.2, -1.1, -2.2]];
      corrArrows.forEach((a, i) => {
        const w = jetLocal(...spots[i]); const W = V3(w.x, w.y, w.z);
        const dir = jet.position.clone().sub(W).normalize();
        a.position.copy(W); a.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
        const flash = 0.35 + 0.65 * Math.abs(Math.sin(t * 5 + i * 1.7));
        a.material.opacity = flash; a.scale.setScalar(0.62 + flash * 0.45);
      });
      const corr = Math.floor(k * 240) + 12;
      hud(`<div class="lab">FLY-BY-WIRE CORRECTIONS</div><div class="big">${corr}</div>
        <div class="row"><span>and counting...</span><span>computer = pilot</span></div>`, env(0.25, 0.05));
      tokiAnchor = jetLocal(1.45, 1.0, 0.55);
      tokiRot = Math.sin(t * 6.4) * 13;
    } else if (si === 4) { // RAM coating soak
      scene.updateMatrixWorld(true);
      ramShell.children.forEach(m => m.material.opacity = 0.4 * seg(t, S(si) + 0.2, S(si) + 1));
      // rays dive in and stop at the skin (absorbed)
      panels.filter((p, i) => i % 3 === 0 && p.centroid.y > -0.2).slice(0, 8).forEach(p => {
        const hit = localToWorld(jet, p.centroid); const H = V3(hit.x, hit.y, hit.z);
        addPath([dishSrc.clone(), H], COL.in, 0.9); hitPts.push(H);
      });
      meterHud('LEFTOVER ENERGY', lerp(38, 9, smooth(k)), 'coating soaks it up', env(0.3, 0.05));
      tokiAnchor = jetLocal(-0.2, 0.55, 1.9);
    } else if (si === 5) { // shape vs coating
      scene.updateMatrixWorld(true); panelFan(dishSrc, 9);
      hud(`<div class="lab">WHO HIDES THE JET?</div>
        <div class="row"><span>COATING</span><span>helps</span></div>
        <div class="track"><div style="height:100%;width:${lerp(0, 22, smooth(k))}%;background:#2EE6A8;border-radius:13px"></div></div>
        <div class="row"><span>SHAPE</span><span>heavy lifting</span></div>
        <div class="track"><div id="hud-fill" style="width:${lerp(0, 94, smooth(k))}%"></div></div>`, env(0.25, 0.05));
      tokiAnchor = jetLocal(-1.4, 0.55, 1.8);
    } else if (si === 6) { // torch in hall of mirrors
      jet.visible = false; bird.visible = false; hall.visible = true; torchGlow.visible = true;
      scene.updateMatrixWorld(true);
      // beam chain: source -> plate centres -> away (visual bounce chain)
      const src = V3(-3.4, 1.4, 2.6);
      const order = [2, 5, 1, 4, 0, 3];
      const pts = [src];
      order.forEach(i => { const p = hallPlates[i].position; pts.push(V3(p.x * 0.92, p.y + 0.3, p.z * 0.92)); });
      pts.push(V3(4.8, 2.6, -3.2));
      const shown = Math.max(2, Math.floor(lerp(2, pts.length, clamp01(k * 1.3))));
      addPath(pts.slice(0, shown), COL.beam, 1);
      pts.slice(1, shown).forEach(p => hitPts.push(p));
      chip('light goes everywhere... except back', env(0.5, 0.1));
      tokiAnchor = { x: 0, y: -1.9, z: 1.6 };
    }
  }

  if (cfg.insert === 'payoff') {
    if (si === 0) { // not invisibility
      scene.updateMatrixWorld(true); panelFan(dishSrc, 8);
      stamp('NOT INVISIBLE', env(0.35, 0.1));
      scope(env(0.3, 0.1), 0, 0.55, 16, 0);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
    } else if (si === 1) { // range rings shrink
      jet.position.set(2.5, 1.15, -1.0); jet.scale.setScalar(0.9);
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6);
      const shrink = lerp(1.55, 0.72, smooth(k));
      rangeRings.forEach((r, i) => {
        r.scale.set(shrink, shrink, 1);
        r.material.opacity = seg(t, S(si) + 0.2 + i * 0.25, S(si) + 0.7 + i * 0.25) * 0.9;
      });
      pulseFromDish(0.7);
      chip('noticed much, much later', env(0.5, 0.1));
      tokiAnchor = (() => { const f = dishFeedWorld(); return { x: f.x - 0.9, y: f.y - 1.5, z: f.z + 0.6 }; })();
    } else if (si === 2) { // 50 -> 15 miles, echo 100x collapse
      jet.position.set(2.5, 1.15, -1.0); jet.scale.setScalar(0.9);
      scene.updateMatrixWorld(true); panelFan(dishSrc, 6);
      rangeRings.forEach(r => { r.scale.set(0.72, 0.72, 1); r.material.opacity = 0.85; });
      const miles = Math.round(lerp(50, 15, smooth(k)));
      const echo = Math.max(1, Math.round(100 * Math.pow(0.01, smooth(k))));
      hud(`<div class="lab">DETECTION RANGE</div><div class="big">${miles}<span style="font-size:36px"> miles</span></div>
        <div class="row"><span>echo must collapse</span><span>${echo}x</span></div>
        <div class="track"><div id="hud-fill" style="width:${echo}%"></div></div>`, env(0.2, 0.05));
      if (k > 0.62) mega('100x<div class="sub">echo collapse</div>', env(0.62 * (S(si + 1) - S(si)), 0.1), 0.95);
      tokiAnchor = (() => { const f = dishFeedWorld(); return { x: f.x - 0.9, y: f.y - 1.5, z: f.z + 0.6 }; })();
    } else if (si === 3) { // close enough, blip grows
      jet.position.x = lerp(2.6, -1.4, smooth(k)); jet.position.y = lerp(1.2, 0.5, smooth(k));
      scene.updateMatrixWorld(true); panelFan(dishSrc, 8); pulseFromDish(0.9);
      scope(1, 0, 0.35 + k * 0.65, lerp(13, 74, smooth(k)), 0);
      chip('come close enough...', env(0.3, 0.1));
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7);
      tokiRot = Math.sin(t * 3) * 5;
    } else if (si === 4) { // 1999 shot down (sombre, no explosion)
      key.intensity = 1.35; bird.visible = false;
      jet.rotation.z = lerp(0, -0.34, smooth(clamp01(k * 1.2)));
      jet.position.y = lerp(0.65, -0.5, smooth(clamp01(k * 1.2)));
      panels.forEach(p => { p.mesh.material.emissive.setHex(0x5c0d0d); p.mesh.material.emissiveIntensity = 0.5 * k; });
      reticle.visible = true;
      reticle.position.copy(jet.position); reticle.lookAt(camera.position);
      const rs = lerp(1.7, 1.05, easeOutCubic(clamp01(k * 1.6)));
      reticle.scale.set(rs, rs, 1);
      mega('1999<div class="sub">one was shot down</div>', env(0.3, 0.15), 0.95);
      scope(env(0.2, 0.1), 0, 0.95, 62, 0);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7); tokiScale = 0.92;
    } else if (si === 5) { // modern smoother stealth
      jet.visible = false; modernJet.visible = true;
      modernJet.position.set(0.5, 0.7, 0); modernJet.rotation.y = -0.12;
      scene.updateMatrixWorld(true);
      // rays deflect off smooth body at varied angles
      for (let i = 0; i < 7; i++) {
        const local = V3(2.6 - i * 0.85, 0.45 - (i % 2) * 0.55, (i % 3 - 1) * 0.7);
        const hit = localToWorld(modernJet, local); const H = V3(hit.x, hit.y, hit.z);
        const d = H.clone().sub(dishSrc).normalize();
        const n = V3(0.25, 0.75, (i % 3 - 1) * 0.8).normalize();
        addPath([dishSrc.clone(), H, H.clone().add(reflect(d, n).multiplyScalar(4.4))], COL.in, 0.9);
        hitPts.push(H);
      }
      chip('smoother jets, same geometry trick', env(0.4, 0.1));
      tokiAnchor = (() => { const w = localToWorld(modernJet, { x: -0.6, y: 0.62, z: 1.7 }); return w; })();
    } else if (si === 6) { // every angle chosen
      scene.updateMatrixWorld(true); panelFan(dishSrc, 10, { len: 4.8 });
      edgeMat.color.setHex(0xffc24b); edgeMat.opacity = 0.9;
      chip('the echo goes somewhere else', env(0.4, 0.1));
      tokiAnchor = jetLocal(lerp(-1.5, 1.3, smooth(k)), 0.55, 1.7);
    } else if (si === 7) { // mirrors / mathematics / misdirection
      scene.updateMatrixWorld(true); panelFan(dishSrc, 9);
      mega('GEOMETRY<div class="sub">not magic paint</div>', env(0.25, 0.2), 0.9);
      tokiAnchor = jetLocal(-0.4, 0.6, 1.8); tokiScale = 1.08;
    } else if (si === 8) { // loop ending bird callback
      scene.updateMatrixWorld(true); panelFan(dishSrc, 7); pulseFromDish(0.8);
      scope(1, 0.95, 0.45, 14, 0);
      mega('INVISIBLE?<div class="sub">or just too late?</div>', env(0.3, 0.05), 0.95);
      tokiAnchor = jetLocal(-0.6, 0.55, 1.7); tokiScale = 1.1;
    }
  }

  if (rig) rig.apply(camera, t);
  if (reticle.visible) reticle.lookAt(camera.position);
  if (tl) tl.seek(t);
  scene.updateMatrixWorld(true);
  flushRays(t);
  renderer.render(scene, camera);
  labelProjector.update(t);
  tokiAt(tokiAnchor, tokiRot, tokiScale);
}
window.renderTime = renderTime;
window.setConfig(cfg);
window.ready = true;
