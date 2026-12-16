import * as THREE from 'three';

const W = 1920, H = 1080, FPS = 30, DUR = 12;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0xfff1de, 0x33244a, 0.8));
const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(3.5, 4, 5); scene.add(key);
const rim = new THREE.PointLight(0x6fb7ff, 16, 30); rim.position.set(-5, 2, -3); scene.add(rim);
const warm = new THREE.PointLight(0xffb84d, 12, 30); warm.position.set(4.5, -2.5, 2.5); scene.add(warm);

// ---------- procedural textures ----------
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function scleraTexture() {
  const [c, x] = makeCanvas(1024, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#e8e4da'); g.addColorStop(0.5, '#f7f3ea'); g.addColorStop(1, '#e3ded2');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  // veins: wander from the sides toward the front (u=0.25 is +Z front on sphere UV)
  for (let i = 0; i < 26; i++) {
    const fromLeft = rnd() < 0.5;
    let px = fromLeft ? rnd() * 90 : 934 + rnd() * 90;
    let py = 90 + rnd() * 332;
    const tx = 256 + (rnd() - 0.5) * 190, ty = 256 + (rnd() - 0.5) * 200;
    x.strokeStyle = `rgba(${170 + rnd() * 60 | 0},${45 + rnd() * 35 | 0},${45 + rnd() * 30 | 0},${0.10 + rnd() * 0.22})`;
    x.lineWidth = 0.6 + rnd() * 1.3; x.beginPath(); x.moveTo(px, py);
    for (let s = 0; s < 11; s++) {
      px += (tx - px) / (11 - s) + (rnd() - 0.5) * 15;
      py += (ty - py) / (11 - s) + (rnd() - 0.5) * 15;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function irisTexture() {
  const S = 1024, [c, x] = makeCanvas(S, S), cx = S / 2, cy = S / 2;
  const g = x.createRadialGradient(cx, cy, 60, cx, cy, 512);
  g.addColorStop(0, '#5a3410'); g.addColorStop(0.35, '#8a5518'); g.addColorStop(0.62, '#b57a28');
  g.addColorStop(0.85, '#96621e'); g.addColorStop(0.97, '#4a2c0c'); g.addColorStop(1, '#2c1a06');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 512, 0, 7); x.fill();
  // radial fibres
  for (let i = 0; i < 2600; i++) {
    const a = rnd() * Math.PI * 2, r0 = 120 + rnd() * 90, r1 = r0 + 90 + rnd() * 260;
    const hue = 28 + rnd() * 22, li = 22 + rnd() * 42;
    x.strokeStyle = `hsla(${hue},${62 + rnd() * 30}%,${li}%,${0.25 + rnd() * 0.55})`;
    x.lineWidth = 1 + rnd() * 3.2;
    const bend = (rnd() - 0.5) * 0.14;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    x.quadraticCurveTo(cx + Math.cos(a + bend) * (r0 + r1) / 2, cy + Math.sin(a + bend) * (r0 + r1) / 2,
      cx + Math.cos(a + bend * 1.6) * Math.min(r1, 498), cy + Math.sin(a + bend * 1.6) * Math.min(r1, 498));
    x.stroke();
  }
  // collarette ring + crypts
  x.strokeStyle = 'rgba(46,26,6,.75)'; x.lineWidth = 26;
  x.beginPath(); x.arc(cx, cy, 238, 0, 7); x.stroke();
  x.strokeStyle = 'rgba(255,205,120,.5)'; x.lineWidth = 7;
  x.beginPath(); x.arc(cx, cy, 258, 0, 7); x.stroke();
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, r = 270 + rnd() * 190;
    x.fillStyle = `rgba(40,22,4,${0.15 + rnd() * 0.3})`;
    x.beginPath(); x.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4 + rnd() * 13, 2 + rnd() * 6, a, 0, 7); x.fill();
  }
  // limbal ring
  x.strokeStyle = 'rgba(24,14,4,.95)'; x.lineWidth = 30;
  x.beginPath(); x.arc(cx, cy, 496, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function skinTexture() {
  const [c, x] = makeCanvas(512, 512);
  x.fillStyle = '#dda276'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = `rgba(${190 + rnd() * 60 | 0},${120 + rnd() * 45 | 0},${85 + rnd() * 35 | 0},${0.05 + rnd() * 0.12})`;
    x.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 5, 2 + rnd() * 5);
  }
  for (let i = 0; i < 14; i++) { // faint creases
    x.strokeStyle = `rgba(150,90,60,${0.05 + rnd() * 0.1})`; x.lineWidth = 1 + rnd() * 2;
    x.beginPath(); const y = rnd() * 512; x.moveTo(0, y);
    x.bezierCurveTo(170, y + (rnd() - .5) * 40, 340, y + (rnd() - .5) * 40, 512, y + (rnd() - .5) * 30); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3,3); return t;
}

function glowTexture() {
  const [c, x] = makeCanvas(256, 256);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// ---------- eye build ----------
const eye = new THREE.Group(); scene.add(eye);

const scleraGeo = new THREE.SphereGeometry(1, 96, 64, 0, Math.PI * 2, Math.asin(0.44), Math.PI - Math.asin(0.44));
scleraGeo.rotateX(Math.PI / 2);
const sclera = new THREE.Mesh(
  scleraGeo,
  new THREE.MeshStandardMaterial({ map: scleraTexture(), roughness: 0.32, metalness: 0 }));
eye.add(sclera);
const seal = new THREE.Mesh(new THREE.CircleGeometry(0.47, 64),
  new THREE.MeshStandardMaterial({ color: 0x3a2415, roughness: 0.7 }));
seal.position.z = 0.885; eye.add(seal);

// optic nerve (visible on orbit)
const nerve = new THREE.Mesh(
  new THREE.CylinderGeometry(0.24, 0.36, 1.3, 40),
  new THREE.MeshStandardMaterial({ color: 0xd9a08c, roughness: 0.6 }));
nerve.rotation.x = Math.PI / 2; nerve.position.z = -1.45; eye.add(nerve);
const nerveCap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 28),
  nerve.material);
nerveCap.position.z = -2.05; nerveCap.scale.z = 0.6; eye.add(nerveCap);

// iris + pupil: sphere caps hugging the eyeball, planar-remapped UVs
function frontCap(radius, capAngle) {
  const g = new THREE.SphereGeometry(radius, 96, 40, 0, Math.PI * 2, 0, capAngle);
  g.rotateX(Math.PI / 2);
  const pos = g.attributes.position, uv = g.attributes.uv, R = radius * Math.sin(capAngle);
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, pos.getX(i) / (2 * R) + 0.5, pos.getY(i) / (2 * R) + 0.5);
  return g;
}
const iris = new THREE.Mesh(new THREE.CircleGeometry(0.44, 96),
  new THREE.MeshStandardMaterial({ map: irisTexture(), roughness: 0.38 }));
iris.position.z = 0.902; eye.add(iris);
const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.155, 64),
  new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.12 }));
pupil.position.z = 0.908; eye.add(pupil);

// cornea dome + tear film shell + explode layers share one cap geometry
const capGeo = new THREE.SphereGeometry(0.66, 96, 48, 0, Math.PI * 2, 0, 0.72);
capGeo.rotateX(Math.PI / 2);
const cornea = new THREE.Mesh(capGeo, new THREE.MeshPhysicalMaterial({
  color: 0xcfe6ff, transparent: true, opacity: 0.10, roughness: 0.04, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.06, depthWrite: false, side: THREE.DoubleSide }));
cornea.position.z = 0.42; cornea.renderOrder = 5; eye.add(cornea);

const tearUniforms = { uGlow: { value: 0 }, uSweep: { value: -2 }, uTime: { value: 0 } };
const tear = new THREE.Mesh(capGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  uniforms: tearUniforms,
  vertexShader: `varying vec3 vN; varying vec3 vW; varying vec3 vL;
    void main(){ vN = normalize(mat3(modelMatrix) * normal); vL = position;
      vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vW; varying vec3 vL;
    uniform float uGlow; uniform float uSweep; uniform float uTime;
    void main(){
      vec3 V = normalize(cameraPosition - vW);
      float fr = pow(1.0 - abs(dot(V, normalize(vN))), 2.4);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fr * 1.6 + vec3(0.0, 0.33, 0.67)));
      float band = smoothstep(0.16, 0.0, abs(vL.x - uSweep)) * 0.9;
      float a = fr * (0.35 + uGlow * 0.85) + band;
      gl_FragColor = vec4(mix(vec3(0.55,0.8,1.0), irid, 0.75), a * 0.85);
    }` }));
tear.position.z = 0.425; tear.scale.setScalar(1.012); tear.renderOrder = 6; eye.add(tear);

const layerCols = [0xffb84d, 0x4dc3ff, 0xff8fb3];
const layers = layerCols.map((col, i) => {
  const m = new THREE.Mesh(capGeo, new THREE.MeshPhysicalMaterial({
    color: col, transparent: true, opacity: 0, roughness: 0.12, clearcoat: 1,
    depthWrite: false, side: THREE.DoubleSide }));
  m.position.z = 0.42; m.renderOrder = 7 + i; eye.add(m); return m;
});

// specular catchlights on cornea
const glowTex = glowTexture();
function catchlight(x, y, z, s, o) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.position.set(x, y, z); sp.scale.setScalar(s); sp.renderOrder = 9; eye.add(sp); return sp;
}
const cl1 = catchlight(-0.24, 0.28, 1.06, 0.26, 0.85);
const cl2 = catchlight(0.25, -0.20, 1.02, 0.11, 0.4);

// eyelids: parametric almond bands wrapping the front of the eyeball.
// alpha = horizontal angle, beta = vertical angle; margin beta moves with blink.
const skinMat = new THREE.MeshStandardMaterial({
  map: skinTexture(), roughness: 0.6, side: THREE.DoubleSide });
const rimMat = new THREE.MeshStandardMaterial({
  color: 0x7a4526, roughness: 0.55, side: THREE.DoubleSide });
const lashMat = new THREE.MeshStandardMaterial({ color: 0x241611, roughness: 0.5 });

function bandMesh(material) {
  const COLS = 57, ROWS = 14;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COLS * ROWS * 3), uv = new Float32Array(COLS * ROWS * 2);
  const idx = [];
  for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < COLS - 1; i++) {
    const a = j * COLS + i, b = a + 1, c = a + COLS, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, material);
  eye.add(mesh);
  return { mesh, COLS, ROWS,
    update(betaFn) { // betaFn(alpha, v01) -> beta
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        const alpha = -1.18 + 2.36 * (i / (COLS - 1));
        const beta = betaFn(alpha, j / (ROWS - 1));
        const R = 1.035, k = (j * COLS + i);
        pos[k * 3] = R * Math.sin(alpha) * Math.cos(beta);
        pos[k * 3 + 1] = R * Math.sin(beta);
        pos[k * 3 + 2] = R * Math.cos(alpha) * Math.cos(beta);
        uv[k * 2] = i / (COLS - 1) * 2; uv[k * 2 + 1] = j / (ROWS - 1);
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
      geo.computeVertexNormals();
    } };
}
const upperBand = bandMesh(skinMat), upperRim = bandMesh(rimMat);
const crease = bandMesh(new THREE.MeshStandardMaterial({
  color: 0xb57a52, roughness: 0.65, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
const lowerBand = bandMesh(skinMat), lowerRim = bandMesh(rimMat);
const lashes = [];
for (let i = 0; i < 27; i++) {
  const len = 0.09 + 0.06 * Math.cos((i / 26 - 0.5) * Math.PI);
  const lash = new THREE.Mesh(new THREE.ConeGeometry(0.0105, len, 6), lashMat);
  lash.userData = { alpha: -1.02 + 2.04 * (i / 26), len };
  eye.add(lash); lashes.push(lash);
}
const _dir = new THREE.Vector3(), _pt = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function updateLids(close) {
  const upMargin = a => 0.40 - 0.58 * Math.pow(a / 1.18, 2) - close * 0.98;
  const loMargin = a => -0.54 + 0.36 * Math.pow(a / 1.18, 2) + close * 0.20;
  upperBand.update((a, v) => upMargin(a) + v * (1.04 - close * 0.30 - upMargin(a)));
  crease.update((a, v) => upMargin(a) + 0.21 + v * 0.022);
  upperRim.update((a, v) => upMargin(a) - 0.030 + v * 0.038);
  lowerBand.update((a, v) => loMargin(a) + v * (-1.04 - loMargin(a)));
  lowerRim.update((a, v) => loMargin(a) + 0.030 - v * 0.038);
  for (const lash of lashes) {
    const { alpha, len } = lash.userData, beta = upMargin(alpha), R = 1.04;
    _pt.set(R * Math.sin(alpha) * Math.cos(beta), R * Math.sin(beta), R * Math.cos(alpha) * Math.cos(beta));
    _dir.copy(_pt).normalize().add(_pt.clone().set(0, -0.62, 0.30)).normalize();
    lash.position.copy(_pt).addScaledVector(_dir, len / 2);
    lash.quaternion.setFromUnitVectors(_up, _dir);
  }
}
updateLids(0);

// ambient particles
{
  const n = 380, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 3.4 + rnd() * 4.5, th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 1.5], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({
    color: 0x9db8ff, size: 0.07, map: glowTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })));
}

// soft glow disc behind eye
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTex, color: 0x4a5fd9, transparent: true, opacity: 0.35, depthWrite: false }));
halo.position.z = -2.2; halo.scale.setScalar(7.5); scene.add(halo);

// ---------- labels (2D overlay, leader lines to projected 3D anchors) ----------
const svg = document.getElementById('leaders');
const labelDefs = [
  { id: 'lab-lid', x: 1470, y: 300, anchor: new THREE.Vector3(0.45, 0.55, 0.85), col: '#ffd9a0' },
  { id: 'lab-oil', x: 1560, y: 250, anchor: null, layer: 0, col: '#ffb84d' },
  { id: 'lab-water', x: 1600, y: 470, anchor: null, layer: 1, col: '#4dc3ff' },
  { id: 'lab-mucin', x: 1560, y: 690, anchor: null, layer: 2, col: '#ff8fb3' },
  { id: 'lab-final', x: 960, y: 935, anchor: new THREE.Vector3(0, -0.95, 0.5), col: '#a0ffd9' },
];
for (const d of labelDefs) {
  d.el = document.getElementById(d.id);
  d.el.style.left = d.x + 'px'; d.el.style.top = d.y + 'px';
  d.line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  d.line.setAttribute('stroke', d.col); d.line.setAttribute('stroke-width', '4');
  d.line.setAttribute('stroke-linecap', 'round');
  d.dotEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  d.dotEl.setAttribute('r', '11'); d.dotEl.setAttribute('fill', d.col);
  d.dotEl.setAttribute('stroke', '#100f24'); d.dotEl.setAttribute('stroke-width', '4');
  svg.append(d.line, d.dotEl);
}
const titleEl = document.getElementById('title');

// ---------- timeline helpers ----------
const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => smooth((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
// blink: close fast, open slower
function blinkAt(t, start, dur) {
  const k = (t - start) / dur;
  if (k < 0 || k > 1) return 0;
  return k < 0.38 ? smooth(k / 0.38) : 1 - smooth((k - 0.38) / 0.62);
}

const _v = new THREE.Vector3();
function project(anchorLocal) {
  _v.copy(anchorLocal).applyMatrix4(eye.matrixWorld).project(camera);
  return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H];
}

window.renderFrame = function (frame) {
  const t = frame / FPS;
  // camera path: front -> orbit side -> zoom cornea -> return front
  const az = -(lerp(0, 1.02, seg(t, 3, 5.2)) - lerp(0, 0.34, seg(t, 6, 7.4)) - lerp(0, 0.68, seg(t, 9.6, 11.2)));
  const el = 0.10 + 0.10 * seg(t, 3, 5.2) - 0.08 * seg(t, 9.6, 11.2);
  const rad = 4.7 - 0.45 * seg(t, 0, 3) + 0.25 * seg(t, 3, 5.2)
    - 0.85 * seg(t, 6, 7.4) + 0.65 * seg(t, 9.6, 11.2);
  camera.position.set(
    rad * Math.cos(el) * Math.sin(az),
    rad * Math.sin(el) + 0.05,
    rad * Math.cos(el) * Math.cos(az));
  camera.lookAt(0, 0, 0.1);

  // gaze + idle life
  const gazeYaw = 0.16 * Math.sin(t * 0.9) * (1 - seg(t, 3, 4)) + 0.05 * Math.sin(t * 0.7 + 2) * seg(t, 9.6, 10.6);
  eye.rotation.y = gazeYaw;
  eye.rotation.x = 0.05 * Math.sin(t * 0.6 + 1);
  eye.position.y = 0.03 * Math.sin(t * 1.1);
  eye.position.x = -0.55 * (seg(t, 6.9, 8.1) * (1 - seg(t, 9.5, 10.3)));

  // blinks: quick at 1.4, slow wiper blink 4.3-5.3, final 10.75
  const close = Math.max(blinkAt(t, 1.35, 0.34), blinkAt(t, 4.3, 1.05), blinkAt(t, 10.72, 0.4));
  updateLids(close);
  const pd = 1 + 0.13 * Math.sin(t * 0.8) + 0.1 * seg(t, 6, 7.4); pupil.scale.set(pd, pd, 1);

  // tear film glow + shine sweep after blinks
  const explode = seg(t, 6.9, 8.1) * (1 - seg(t, 9.5, 10.3));
  tearUniforms.uGlow.value = 0.25 + 0.75 * explode + 0.5 * blinkAt(t, 5.25, 0.8);
  tearUniforms.uTime.value = t;
  const sweepT = Math.max((t - 5.35) / 0.75, (t - 11.05) / 0.8);
  tearUniforms.uSweep.value = (sweepT >= 0 && sweepT <= 1) ? lerp(-0.55, 0.55, sweepT) : -2;
  cl1.material.opacity = (0.68 + 0.2 * Math.sin(t * 2.1)) * (1 - close);
  cl2.material.opacity = 0.4 * (1 - close);

  // explode layers forward along +Z (eye-local)
  const offs = [0.68, 0.45, 0.22];
  layers.forEach((m, i) => {
    m.position.z = 0.42 + offs[i] * explode;
    m.scale.setScalar(1 + 0.03 * i * explode);
    m.material.opacity = 0.55 * explode;
    m.visible = explode > 0.01;
  });
  cornea.material.opacity = 0.10 * (1 - 0.55 * explode);
  tear.visible = explode < 0.85;

  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);

  // labels
  titleEl.style.opacity = seg(t, 0.15, 0.7) * (1 - seg(t, 2.7, 3.3));
  const show = {
    'lab-lid': seg(t, 3.9, 4.4) * (1 - seg(t, 5.7, 6.2)),
    'lab-oil': seg(t, 7.5, 8.0) * (1 - seg(t, 9.4, 9.9)),
    'lab-water': seg(t, 7.7, 8.2) * (1 - seg(t, 9.4, 9.9)),
    'lab-mucin': seg(t, 7.9, 8.4) * (1 - seg(t, 9.4, 9.9)),
    'lab-final': seg(t, 10.9, 11.4),
  };
  for (const d of labelDefs) {
    const o = show[d.id];
    d.el.style.opacity = o;
    d.line.setAttribute('opacity', o); d.dotEl.setAttribute('opacity', o);
    if (o <= 0) continue;
    let anchor = d.anchor;
    if (d.layer !== undefined) {
      const m = layers[d.layer];
      anchor = new THREE.Vector3(0.38, 0.20 - d.layer * 0.20, m.position.z + 0.52);
    }
    const [ax, ay] = project(anchor);
    const lx = d.x - (d.id === 'lab-final' ? 0 : 210), ly = d.y;
    d.line.setAttribute('x1', lx); d.line.setAttribute('y1', ly);
    d.line.setAttribute('x2', ax); d.line.setAttribute('y2', ay);
    d.dotEl.setAttribute('cx', ax); d.dotEl.setAttribute('cy', ay);
  }
};
window.ready = true;
window.renderFrame(0);
