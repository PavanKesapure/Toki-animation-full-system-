// Fall-through-Earth Three.js inserts — one Earth model reused (hook/dive/centre).
// Deterministic: renderTime(t) pure function of t. Toki = DOM layer inside
// insert (falls/tumbles/flips), GSAP timeline seeked to t for poses/lip-sync.
import * as THREE from 'three';
import { seg, envelope, lerp, clamp01, seededRandom, smooth } from './lib/kit.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(1920, 1080, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1920 / 1080, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xbdd8ff, 0x332244, 0.95));
const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(5, 4, 7); scene.add(key);
const coreLight = new THREE.PointLight(0xff9a3c, 60, 30); scene.add(coreLight);

// ---- procedural crust texture (continents blobs) ----
function crustTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'); const rng = seededRandom(11);
  g.fillStyle = '#2E7FB8'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 170; i++) {
    g.fillStyle = ['#5C8A4A', '#6FA055', '#5C8A4A', '#C9A86A'][i % 4];
    g.beginPath(); g.ellipse(rng() * 1024, 60 + rng() * 390, 14 + rng() * 46, 9 + rng() * 28, rng() * 3, 0, 7); g.fill();
  }
  g.fillStyle = '#EAF6FF'; g.fillRect(0, 0, 1024, 34); g.fillRect(0, 478, 1024, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,220,150,0.9)'); gr.addColorStop(0.4, 'rgba(255,150,60,0.35)');
  gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// ---- Earth: nested layer spheres, wedge cutaway widening inward ----
const earth = new THREE.Group(); scene.add(earth);
const R = 3.0;
function layer(r, mat, wedge) {
  const geo = new THREE.SphereGeometry(r, 72, 48, wedge / 2, Math.PI * 2 - wedge);
  const m = new THREE.Mesh(geo, mat); earth.add(m); return m;
}
const crust = layer(R, new THREE.MeshStandardMaterial({ map: crustTexture(), roughness: 0.75, side: THREE.DoubleSide }), 1.15);
const mantle = layer(R * 0.86, new THREE.MeshStandardMaterial({ color: 0xc96a34, roughness: 0.9, emissive: 0x8a3c08, emissiveIntensity: 1.0, side: THREE.DoubleSide }), 1.55);
const outer = layer(R * 0.55, new THREE.MeshStandardMaterial({ color: 0xe07b2a, roughness: 0.35, emissive: 0xb85c00, emissiveIntensity: 1.5, side: THREE.DoubleSide }), 2.0);
const inner = layer(R * 0.30, new THREE.MeshStandardMaterial({ color: 0xffc24b, roughness: 0.25, emissive: 0xe08a00, emissiveIntensity: 1.7, side: THREE.DoubleSide }), 2.5);
const coreBall = new THREE.Mesh(new THREE.SphereGeometry(R * 0.17, 48, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff3d6 })); earth.add(coreBall);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false }));
glow.scale.set(3.1, 3.1, 1); earth.add(glow);
// tunnel through poles (vertical Y axis)
const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, R * 2 + 1.4, 24, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x14102a, side: THREE.DoubleSide }));
earth.add(tunnel);
const rimMat = new THREE.MeshBasicMaterial({ color: 0xffc24b });
[-1, 1].forEach(s => {
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 32), rimMat);
  rim.position.y = s * R; rim.rotation.x = Math.PI / 2; earth.add(rim);
});
// gravity arrows: cones around tunnel pointing toward centre
const ARROWS = 28;
const arrows = new THREE.InstancedMesh(new THREE.ConeGeometry(0.11, 0.42, 12),
  new THREE.MeshBasicMaterial({ color: 0x7fd0ff }), ARROWS);
earth.add(arrows);
const arrowPos = [];
for (let i = 0; i < ARROWS; i++) {
  const y = -2.7 + (5.4 * i) / (ARROWS - 1);
  const a = (i % 4) * (Math.PI / 2) + 0.5;
  arrowPos.push([Math.cos(a) * 0.62, y, Math.sin(a) * 0.62]);
}
// speed streak particles inside tunnel
const P = 420, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(P * 3), pSeed = [];
{ const rng = seededRandom(7);
  for (let i = 0; i < P; i++) pSeed.push([rng() * Math.PI * 2, 0.05 + rng() * 0.11, rng()]); }
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xfff3d6,
  size: 0.055, transparent: true, opacity: 0.9 }));
earth.add(particles);
// stars
{ const rng = seededRandom(3), n = 500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i*3] = (rng()-0.5)*36; pos[i*3+1] = (rng()-0.5)*20; pos[i*3+2] = -8-rng()*8; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xb9c8ff, size: 0.05, transparent: true, opacity: 0.8 }))); }

// ---- DOM helpers ----
const $ = id => document.getElementById(id);
const labelDefs = {
  india: [1330, 210, 'INDIA', 'jump from here…'], pacific: [1330, 880, 'SOUTH PACIFIC', 'empty ocean'],
  crust: [420, 250, 'CRUST', 'thin skin'], mantle: [380, 470, 'MANTLE', '2,900 km of rock'],
  outer: [400, 700, 'OUTER CORE', 'liquid iron'], inner: [1420, 700, 'INNER CORE', 'solid iron'],
  honey: [1420, 300, 'SLOW HONEY', 'solid rock that creeps'],
  centre: [420, 300, 'THE CENTRE', 'gravity = zero'],
};
const labels = {};
for (const [k, [x, y, t, s]] of Object.entries(labelDefs)) {
  const d = document.createElement('div'); d.className = 'label';
  d.style.left = x + 'px'; d.style.top = y + 'px';
  d.innerHTML = `<div class="t">${t}</div><div class="s">${s}</div>`;
  $('labels').appendChild(d); labels[k] = d;
}
const wrap = $('mascot-wrap');
let cfg = { insert: 'hook', fps: 30, start: 0, segments: { jump: 6, india: 5, loop: 5, fall: 1.2 } };
let segTimes = [], duration = 0, tl = null;

function buildTimeline() {
  if (tl) tl.kill();
  tl = gsap.timeline({ paused: true });
  const S = n => segTimes[n] || 0;
  const cues = (window.CUES || []).filter(c => c.start >= cfg.start - 0.1 && c.start < cfg.start + duration);
  Mascot.lipSync(tl, cues, -cfg.start);
  const blinks = []; for (let t = 2.5; t < duration; t += 5.7) blinks.push(t);
  Mascot.blink(tl, blinks);
  if (cfg.insert === 'hook') {
    Mascot.pose(tl, 'surprised', 0.7, 2); Mascot.pose(tl, 'present', S(1) + 0.4, 2.4);
    Mascot.pose(tl, 'think', S(2) + 0.4, 2.2); Mascot.pose(tl, 'determined', S(3) + 0.1, 1.2);
    Engage.zoomPunch(tl, '#mega', 0.85, 1.07);
  } else if (cfg.insert === 'dive') {
    Mascot.pose(tl, 'surprised', 0.4, 2); Mascot.pose(tl, 'present', S(1) + 0.4, 2.2);
    Mascot.pose(tl, 'explain', S(2) + 0.4, 2.2); Mascot.pose(tl, 'worried', S(3) + 0.4, 2.2);
    Mascot.pose(tl, 'surprised', S(5) + 0.4, 2.2); Mascot.pose(tl, 'determined', S(6) + 0.4, 2);
    Mascot.explainBeats(tl, [S(1) + 1, S(2) + 1, S(4) + 1, S(7) + 1]);
  } else {
    Mascot.pose(tl, 'surprised', 0.5, 2.4); Mascot.pose(tl, 'celebrate', S(1) + 0.5, 2.2);
    Mascot.pose(tl, 'dizzy', S(2) + 0.4, 2.2); Mascot.pose(tl, 'explain', S(3) + 0.3, 2);
    Mascot.pose(tl, 'present', S(4) + 0.4, 2); Mascot.pose(tl, 'thumbsUp', S(5) + 0.6, 2);
    Mascot.pose(tl, 'worried', S(6) + 0.5, 2.2);
    Engage.patternInterrupt(tl, '#hud', '#ring', S(0) + 0.6);
    Engage.zoomPunch(tl, '#mega', S(1) + 0.7, 1.08);
  }
}
window.setConfig = c => {
  cfg = Object.assign({}, cfg, c);
  segTimes = [0]; let acc = 0;
  for (const v of Object.values(cfg.segments)) { acc += v; segTimes.push(acc); }
  duration = acc; buildTimeline(); renderTime(0);
  return duration;
};
window.getConfig = () => cfg;
window.renderFrame = f => renderTime(f / (cfg.fps || 30));

const fmt = n => Math.round(n).toLocaleString('en-US');
function setToki(x, y, rot, scale) {
  wrap.style.transform = `translate(${x - 150}px,${y - 195}px) rotate(${rot}deg) scale(${scale})`;
}
function hud(html, op) { const h = $('hud'); h.innerHTML = html; h.style.opacity = op; }
function mega(html, op, scale) {
  const m = $('mega'); m.innerHTML = html; m.style.opacity = op;
  m.style.transform = `scale(${scale || 1})`; m.style.transformOrigin = '0 0';
}
const dummy = new THREE.Object3D();
function setArrows(strength, flip) {
  for (let i = 0; i < ARROWS; i++) {
    const [x, y, z] = arrowPos[i];
    const dir = (y > 0 ? -1 : 1) * (flip ? 1 : 1); // always toward centre
    const g = strength * (0.55 + 0.45 * Math.min(1, Math.abs(y) / 1.6));
    dummy.position.set(x, y, z);
    dummy.rotation.set(dir > 0 ? 0 : Math.PI, 0, 0);
    dummy.scale.setScalar(Math.max(0.001, g * 0.58));
    dummy.updateMatrix(); arrows.setMatrixAt(i, dummy.matrix);
  }
  arrows.instanceMatrix.needsUpdate = true;
  arrows.visible = strength > 0.02;
}
function setParticles(t, speed, opacity) {
  for (let i = 0; i < P; i++) {
    const [a, r, s] = pSeed[i];
    const y = 3.6 - ((s * 7.2 + t * speed) % 7.2);
    pPos[i*3] = Math.cos(a) * r; pPos[i*3+1] = y; pPos[i*3+2] = Math.sin(a) * r;
  }
  pGeo.attributes.position.needsUpdate = true;
  particles.material.opacity = opacity;
}
function cam(x, y, z, tx, ty) {
  camera.position.set(x, y, z); camera.lookAt(tx || 0, ty || 0, 0);
}

function renderTime(t) {
  t = Math.max(0, Math.min(duration || t, t));
  const S = n => segTimes[n] || 0;
  const inSeg = n => t >= S(n) && t < S(n + 1);
  const segK = n => clamp01((t - S(n)) / Math.max(0.01, S(n + 1) - S(n)));
  // defaults reset every frame (seek-safe)
  earth.rotation.set(0, 1.25, 0); earth.position.set(0.12, 0, 0); earth.scale.setScalar(1);
  glow.material.opacity = 0.75; coreLight.intensity = 60;
  for (const d of Object.values(labels)) d.style.opacity = 0;
  $('chip').style.opacity = 0; $('stamp').style.opacity = 0; $('ring').style.opacity = 0;
  mega('', 0); hud('', 0);

  if (cfg.insert === 'hook') {
    const kJump = segK(0), kIndia = segK(1), kLoop = segK(2), kFall = segK(3);
    earth.rotation.y = 1.25 + seg(t, S(1), S(2)) * 0.9 - seg(t, S(2), S(3)) * 0.55;
    const push = seg(t, S(2), S(2) + 1.6) * (1 - seg(t, S(3), S(3) + 0.5));
    cam(lerp(1.2, 0.4, push), lerp(0.7, 0.2, push), lerp(10.6, 8.7, push) - kFall * 2.2, 0.12, 0);
    glow.material.opacity = 0.6 + push * 0.4;
    setArrows(0.8, false); setParticles(t, 1.2 + kFall * 6, 0.35 + kFall * 0.6);
    // Toki: falls down tunnel during jump, slides to ocean, points at core, drops
    let x = 992, y = lerp(150, 470, smooth(kJump)), rot = Math.sin(t * 3) * 9, sc = 0.92;
    if (inSeg(1)) { y = lerp(470, 880, smooth(kIndia)); rot = lerp(0, 180, seg(t, S(1) + 0.4, S(1) + 1.6)); }
    if (inSeg(2)) { x = lerp(992, 600, smooth(Math.min(1, kLoop * 2))); y = lerp(880, 560, smooth(Math.min(1, kLoop * 2))); rot = lerp(180, 0, seg(t, S(2), S(2) + 1)); }
    if (inSeg(3)) { x = 992; y = lerp(180, 760, kFall * kFall); rot = Math.sin(t * 9) * 16; sc = 1.05; }
    setToki(x, y, rot, sc);
    mega('38<br>MINUTES<div class="sub">through the Earth!</div>',
      envelope(t, 0.55, 0.95, S(2) - 0.3, S(2) + 0.4), 1);
    labels.india.style.opacity = envelope(t, S(1) + 0.5, S(1) + 1, S(2) - 0.4, S(2));
    labels.pacific.style.opacity = envelope(t, S(1) + 1.8, S(1) + 2.3, S(2) - 0.4, S(2));
    const st = $('stamp'); st.textContent = 'NOT AMERICA!';
    st.style.opacity = envelope(t, S(1) + 0.25, S(1) + 0.55, S(2) - 0.5, S(2));
    const chip = $('chip'); chip.textContent = 'the centre is the strangest part…';
    chip.style.opacity = envelope(t, S(2) + 0.4, S(2) + 0.9, S(3) - 0.2, S(3) + 0.3);
    labels.centre.style.opacity = envelope(t, S(2) + 1, S(2) + 1.5, S(3) - 0.2, S(3) + 0.3);
  }

  if (cfg.insert === 'dive') {
    const total = clamp01(t / duration);
    const depth = lerp(0, 5600, smooth(total));               // km toward centre
    const speed = lerp(0, 26500, Math.pow(total, 1.35));      // km/h
    const temp = lerp(15, 5200, Math.pow(total, 1.6));
    earth.rotation.y = 1.25 + Math.sin(total * 3.1) * 0.28;
    cam(lerp(1.4, 0.5, total), lerp(0.9, 0.1, total), lerp(10.8, 8.4, total), 0.12, lerp(0.5, -0.3, total));
    const gBoost = inSeg(3) || inSeg(4) ? 1.45 : 1.0;        // gravity harder beat
    setArrows(0.95 * gBoost, false);
    setParticles(t, 0.6 + total * 7, 0.25 + total * 0.7);
    glow.material.opacity = 0.55 + total * 0.45; coreLight.intensity = 50 + total * 90;
    const y = lerp(120, 500, smooth(total));
    setToki(992 + Math.sin(t * 2.2) * 26, y, Math.sin(t * 3.4) * 14, 0.95);
    hud(`<div class="lab">SPEED</div><div class="big">${fmt(speed)}<span style="font-size:34px"> km/h</span></div>
      <div class="row"><span>DEPTH ${fmt(depth)} km</span><span>${fmt(temp)}°C</span></div>
      <div class="track"><div id="hud-fill" style="width:${total * 100}%"></div></div>`, 1);
    labels.crust.style.opacity = envelope(t, S(1) + 0.3, S(1) + 0.8, S(2) - 0.3, S(2) + 0.4);
    labels.mantle.style.opacity = envelope(t, S(1) + 2.2, S(1) + 2.7, S(4) - 0.3, S(4) + 0.4);
    labels.honey.style.opacity = envelope(t, S(2) + 1.2, S(2) + 1.7, S(3) - 0.3, S(3) + 0.4);
    labels.outer.style.opacity = envelope(t, S(5) + 0.4, S(5) + 0.9, S(7) - 0.3, S(7) + 0.4);
    labels.inner.style.opacity = envelope(t, S(7) + 0.4, S(7) + 0.9, duration - 0.4, duration);
    const chip = $('chip');
    chip.textContent = inSeg(3) ? 'gravity pulls HARDER here!' :
      inSeg(5) ? 'liquid iron ocean!' : inSeg(6) ? '20,000+ km/h!' : '';
    chip.style.opacity = (inSeg(3) || inSeg(5) || inSeg(6)) ? 1 : 0;
  }

  if (cfg.insert === 'centre') {
    earth.rotation.y = 1.25 + Math.sin(clamp01(t / duration) * 3.1) * 0.28;
    cam(0.5, 0.15, 9.2 - seg(t, S(4), S(5)) * 0.8, 0.12, -0.1);
    const k0 = segK(0), k1 = segK(1), k2 = segK(2), k4 = segK(4), k5 = segK(5), k6 = segK(6);
    // gravity: on -> OFF at centre (seg0 end) -> brake arrows back (seg3+)
    const g = t < S(0) + 1.2 ? 1 - seg(t, S(0) + 0.4, S(0) + 1.2)
      : t < S(3) ? 0 : seg(t, S(3), S(3) + 0.8);
    setArrows(g, true);
    const speed = t < S(3) ? 36000 : t < S(5) ? lerp(36000, 0, smooth(clamp01((t - S(3)) / (S(5) - S(3)))))
      : inSeg(6) ? Math.abs(Math.sin(k6 * Math.PI * 2)) * 18000 : 0;
    setParticles(t, 2 + (speed / 36000) * 7, 0.3 + (speed / 36000) * 0.65);
    glow.material.opacity = 0.95; coreLight.intensity = 130;
    // Toki: centre tumble -> flip -> ascend to south exit -> grab -> yo-yo
    let x = 992, y = 540, rot = Math.sin(t * 1.8) * 24, sc = 1.0;
    if (inSeg(1)) rot = lerp(0, 180, seg(t, S(1) + 0.5, S(1) + 2.2)) + Math.sin(t * 2) * 8;
    if (inSeg(2)) { rot = 180 + Math.sin(t * 1.6) * 16; y = 540 + Math.sin(t * 1.3) * 26; }
    if (inSeg(3) || inSeg(4)) { const k = clamp01((t - S(3)) / (S(5) - S(3))); y = lerp(540, 905, smooth(k)); rot = 180; }
    if (inSeg(5)) { y = 905; rot = lerp(180, 360, seg(t, S(5) + 0.3, S(5) + 1.4)); x = lerp(992, 880, seg(t, S(5), S(5) + 1)); }
    if (inSeg(6)) { const k = k6; y = 905 - Math.sin(k * Math.PI * 2) * 330; rot = Math.sin(k * Math.PI * 4) * 30; x = 992; }
    setToki(x, y, rot, sc);
    const timer = t < S(5) ? '38:11' : '38:11';
    hud(`<div class="lab">SPEED</div><div class="big">${fmt(speed)}<span style="font-size:34px"> km/h</span></div>
      <div class="row"><span>TIME ${timer}</span><span>${t < S(3) ? 'GRAVITY: OFF' : inSeg(6) ? 'YO-YO!' : 'BRAKING'}</span></div>
      <div class="track"><div id="hud-fill" style="width:${(speed / 36000) * 100}%"></div></div>`, 1);
    mega('36,000<div class="sub">km/h — fastest here!</div>',
      envelope(t, S(1) + 0.6, S(1) + 1.1, S(2) - 0.3, S(2) + 0.4), 0.92);
    labels.centre.style.opacity = envelope(t, 0.3, 0.8, S(2) - 0.3, S(2) + 0.4);
    const chip = $('chip');
    chip.textContent = inSeg(0) ? 'gravity: OFF' : inSeg(3) ? 'gravity = brake' :
      inSeg(5) ? 'zero speed — grab the edge!' : inSeg(6) ? 'human yo-yo!' : '';
    chip.style.opacity = chip.textContent ? 1 : 0;
    const ring = $('ring');
    ring.style.opacity = envelope(t, S(0) + 0.5, S(0) + 0.8, S(0) + 1.4, S(0) + 2) * 0.9;
    ring.style.transform = `scale(${0.5 + seg(t, S(0) + 0.5, S(0) + 2) * 1.1})`;
  }

  if (tl) tl.seek(t);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
}
window.renderTime = renderTime;
window.setConfig(cfg);
window.ready = true;
