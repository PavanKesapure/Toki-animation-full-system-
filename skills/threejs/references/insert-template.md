# Mechanism insert — copy-paste skeleton

Layout per insert (copy `three-eye-demo/render.mjs` + `web/lib/three.module.js`):

```
episodes/<ep>/three-<name>/
  render.mjs            (from three-eye-demo, unchanged)
  web/index.html        (canvas + svg#leaders + .label divs + import map)
  web/main.js           (below)
  web/lib/three.module.js   (vendored r160)
  web/lib/kit.js        (copy of ../../../three-kit/kit.js)
```

`index.html`: copy the eye demo's (1920×1080, episode bg gradient, `#c`
canvas, `#leaders` SVG, `.label` pill style) and change label divs/text.

`main.js` skeleton — every animated value is a pure function of `t`:

```js
import * as THREE from 'three';
import { seg, envelope, pulseAt, seededRandom, CameraRig, LabelProjector,
         localToWorld, applyExplode, explodeFactor } from './lib/kit.js';

const W = 1920, H = 1080, FPS = 30;
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('c'), antialias: true, alpha: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xfff1de, 0x33244a, 0.8));
const key = new THREE.DirectionalLight(0xffffff, 2.6);
key.position.set(3.5, 4, 5); scene.add(key);
const rim = new THREE.PointLight(0x6fb7ff, 16, 30);
rim.position.set(-5, 2, -3); scene.add(rim);

const rnd = seededRandom(7);            // build-time randomness only
const hero = new THREE.Group(); scene.add(hero);
// ... build hero procedurally: primitives, canvas textures, shared geometry ...

// Camera: hold -> move -> hold, timed to narration beats (seconds)
const rig = new CameraRig([
  { t: 0,    az: 0,     el: 0.10, rad: 4.7,  target: [0, 0, 0.1] },
  { t: 3.0,  az: 0,     el: 0.10, rad: 4.25, target: [0, 0, 0.1] },  // slow push-in
  { t: 5.2,  az: -1.02, el: 0.20, rad: 4.5,  target: [0, 0, 0.1] },  // orbit to side
  { t: 7.4,  az: -0.68, el: 0.16, rad: 3.65, target: [0, 0, 0.1] },  // push to mechanism
  { t: 9.6,  az: -0.68, el: 0.16, rad: 3.65, target: [0, 0, 0.1] },  // HOLD for labels
  { t: 11.2, az: 0,     el: 0.10, rad: 4.3,  target: [0, 0, 0.1] },  // return for cut-out
  { t: 12.0, az: 0,     el: 0.10, rad: 4.3,  target: [0, 0, 0.1] },
]);

const labels = new LabelProjector({
  svg: document.getElementById('leaders'), camera, width: W, height: H,
  labels: [
    { id: 'lab-a', x: 1560, y: 300, color: '#ffb84d', lineFrom: [-210, 0],
      anchor: () => localToWorld(hero, { x: 0.4, y: 0.3, z: 0.8 }),
      show: t => envelope(t, 7.5, 8.0, 9.4, 9.9) },
  ],
});

window.renderFrame = function (frame) {
  const t = frame / FPS;
  rig.apply(camera, t);
  // hero motion / explode / uniforms: pure functions of t, e.g.
  // const k = explodeFactor(t, 6.9, 8.1, 9.5, 10.3); applyExplode(layers, k);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
  labels.update(t);
};
window.ready = true;
window.renderFrame(0);
```

Render: `RESUME=1 node render.mjs frames/ 0-359` (360 frames = 12 s @30fps).
Stills first: `node render.mjs stills/ 0,90,180,270,359`.
