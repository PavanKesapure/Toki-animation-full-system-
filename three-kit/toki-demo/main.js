// toki.js demo — 12s, ek chhota 3D set, Toki scene ke ANDAR (plane mode
// default; ?mode=overlay se Lightning wala overlay mode). Poses, expressions,
// lip-sync mouth, blink, bob, billboard, pillar ke peeche occlusion — sab
// ek saath dikhta hai. Run: node three-kit/toki-demo/run.mjs
import * as THREE from "three";
import { createToki } from "../toki.js";

const MODE = new URLSearchParams(location.search).get("mode") || "plane";
const DURATION = 12;
const $ = (id) => document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true, alpha: true });
renderer.setSize(1280, 720, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8a5c38, 18, 40);
const camera = new THREE.PerspectiveCamera(38, 1280 / 720, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xffd9a8, 0x4a3a2c, 1.25));
const key = new THREE.DirectionalLight(0xffc98a, 2.2);
key.position.set(-6, 5, 8); scene.add(key);

// ---- set: ground, hero cube, pillar (occluder), backdrop boxes ----
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 24),
  new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -1.6; scene.add(ground);

const hero = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7),
  new THREE.MeshStandardMaterial({ color: 0x2fbfa8, roughness: 0.35, metalness: 0.1 }));
hero.position.set(2.6, -0.55, -0.6); scene.add(hero);

const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1),
  new THREE.MeshStandardMaterial({ color: 0xb05a34, roughness: 0.8 }));
pillar.position.set(-0.4, 0.9, 1.6); scene.add(pillar); // camera aur Toki ke beech

for (const [x, y, z, s, c] of [[-5.5, 0.4, -4, 2.2, 0x6e5a4a], [5.8, 0.9, -4.5, 2.8, 0x7a5a44],
                               [0.5, 1.6, -6, 3.4, 0x5c4a3c], [-3.4, -0.6, -2.5, 1.2, 0x8a6a4c]]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(s, s * 1.4, s),
    new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  b.position.set(x, y, z); scene.add(b);
}

// ---- synthetic Rhubarb-jaisi cues (deterministic; asli episode mein
// cues.json Rhubarb se aata hai — tools/setup_rhubarb.sh) ----
function makeCues() {
  const cycle = ["B", "C", "D", "C", "E", "C", "D", "B"];
  const cues = [{ start: 0, end: 0.5, value: "X" }];
  let i = 0;
  for (let t = 0.5; t < 11.4; t += 0.16, i++) {
    const pause = (t > 3.9 && t < 4.5) || (t > 7.9 && t < 8.4); // sochne/wow pause
    cues.push({ start: +t.toFixed(2), end: +(t + 0.16).toFixed(2),
                value: pause ? "X" : cycle[i % cycle.length] });
  }
  cues.push({ start: 11.4, end: 12, value: "X" });
  return cues;
}

// ---- Toki anchor path: left present -> centre explain -> pillar ke
// peeche (occlusion proof) -> right celebrate. Anchor = pair. ----
const PATH = [ // [t, x, y, z, flip]
  [0.0, -3.1, -1.6, 0.4, 1], [2.0, -2.6, -1.6, 0.4, 1],
  [4.0, -2.0, -1.6, 0.2, 1], [6.0, -0.4, -1.6, -0.4, 1], // pillar (z=1.6) ke peeche
  [8.0, 0.9, -1.55, 0.3, 1], [10.0, 1.15, -1.6, 0.5, 1],
  [12.0, 1.15, -1.6, 0.5, 1],
];
const smooth = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
function anchorAt(t) {
  let i = 0;
  while (i < PATH.length - 2 && t > PATH[i + 1][0]) i++;
  const a = PATH[i], b = PATH[i + 1];
  const k = smooth((t - a[0]) / (b[0] - a[0]));
  return { pos: [0, 1, 2].map((j) => a[1 + j] + (b[1 + j] - a[1 + j]) * k),
           scale: 1, flip: 1 };
}

const POSES = ["present", "explain", "think", "presentL", "surprised", "celebrate"];
const SEG_TIMES = [0, 2, 4, 6, 8, 10, 12];

const toki = await createToki({
  THREE, scene, camera, mode: MODE,
  svgUrl: "../../mascot-v3/mascot-v3.svg",
  height: 3.1, width: 1280, heightPx: 720, wrapWidth: 210,
  cues: makeCues(), duration: DURATION, anchorAt,
});
toki.segments(POSES, SEG_TIMES);
toki.lookAt(10, -3, 0.6); toki.lookAt(-8, 0, 6.4); toki.lookAt(6, -4, 10.4);

window.renderTime = async (t) => {
  t = Math.max(0, Math.min(DURATION, t));
  const az = -0.34 + 0.68 * smooth(t / DURATION); // orbit arc — billboard proof
  camera.position.set(Math.sin(az) * 11.5, 1.1 + Math.sin(t * 0.5) * 0.35, Math.cos(az) * 11.5);
  camera.lookAt(0, 0.1, 0);
  hero.rotation.y = 0.5 + t * 0.25;
  hero.position.y = -0.55 + Math.sin(t * 1.8) * 0.12;
  await toki.update(t);
  const seg = Math.min(POSES.length - 1, Math.floor(t / 2));
  const st = toki.debugState();
  $("hud-sub").textContent =
    `mode=${MODE} t=${t.toFixed(2)}s pose=${POSES[seg]} expr=${st.expr} mouth=${st.mouth}`;
  renderer.render(scene, camera);
  return st;
};
window.getDuration = () => DURATION;
window.tokiStats = () => toki.stats;
await window.renderTime(0);
window.ready = true;
