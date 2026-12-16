// Node test for three-kit pure math (no THREE, no DOM). Run: node test.mjs
import assert from 'node:assert';
import { seg, envelope, pulseAt, seededRandom, CameraRig, projectToScreen, applyExplode, explodeFactor } from './kit.js';

assert.equal(seg(0, 1, 2), 0); assert.equal(seg(3, 1, 2), 1); assert.equal(seg(1.5, 1, 2), 0.5);
assert.equal(envelope(0, 1, 2, 4, 5), 0); assert.equal(envelope(3, 1, 2, 4, 5), 1); assert.equal(envelope(6, 1, 2, 4, 5), 0);
assert.equal(pulseAt(0.5, 1, 1), 0); assert.ok(pulseAt(1.38, 1, 1) > 0.99); assert.equal(pulseAt(2.5, 1, 1), 0);

const r1 = seededRandom(7), r2 = seededRandom(7);
for (let i = 0; i < 100; i++) assert.equal(r1(), r2()); // deterministic

const rig = new CameraRig([
  { t: 0, az: 0, el: 0.1, rad: 4.7, target: [0, 0, 0.1] },
  { t: 3, az: 0, el: 0.1, rad: 4.7, target: [0, 0, 0.1] },       // hold
  { t: 5.2, az: -1.02, el: 0.2, rad: 4.95, target: [0, 0, 0.1] }, // orbit
]);
const p0 = rig.poseAt(0), pHold = rig.poseAt(1.5), pEnd = rig.poseAt(99);
assert.ok(Math.abs(p0.pos[2] - (0.1 + 4.7 * Math.cos(0.1))) < 1e-9);
assert.deepEqual(pHold.pos, p0.pos); // hold really holds
assert.ok(pEnd.pos[0] < 0 && pEnd.pos[2] > 0); // orbited to the side, still front-ish
// seek determinism: same t, same pose, regardless of call order
assert.deepEqual(rig.poseAt(4.1), rig.poseAt(4.1));

// identity camera at origin looking down -z, fov 90, aspect 16/9:
// point (0,0,-5) -> screen centre; point right -> x > centre; behind flagged.
const f = 1 / Math.tan(Math.PI / 4), aspect = 1920 / 1080;
const proj = { elements: [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.002, -1, 0, 0, -0.2002, 0] };
const cam = { matrixWorldInverse: { elements: [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1] }, projectionMatrix: proj };
const c = projectToScreen({ x: 0, y: 0, z: -5 }, cam, 1920, 1080);
assert.ok(Math.abs(c.x - 960) < 1e-6 && Math.abs(c.y - 540) < 1e-6 && !c.behind);
assert.ok(projectToScreen({ x: 2, y: 0, z: -5 }, cam, 1920, 1080).x > 960);
assert.ok(projectToScreen({ x: 0, y: 0, z: 5 }, cam, 1920, 1080).behind);

const fakeObj = () => ({ position: { set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
  scale: { setScalar(s) { this.s = s; } }, material: { opacity: 0 }, visible: false });
const layers = [{ object: fakeObj(), base: [0, 0, 0.42], dir: [0, 0, 1], dist: 0.68, maxOpacity: 0.55, baseScale: 1 }];
applyExplode(layers, 0); assert.equal(layers[0].object.visible, false);
applyExplode(layers, 1);
assert.ok(Math.abs(layers[0].object.position.z - 1.10) < 1e-9);
assert.equal(layers[0].object.material.opacity, 0.55);
assert.equal(explodeFactor(7.5, 6.9, 8.1, 9.5, 10.3) > 0 && explodeFactor(7.5, 6.9, 8.1, 9.5, 10.3) < 1, true);

console.log('three-kit: all tests passed');
