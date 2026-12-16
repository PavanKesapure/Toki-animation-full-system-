// vfx.js — deterministic particle VFX for three-kit inserts, on top of
// three.quarks 0.12.0 (pinned, MIT, vendored in three-kit/vendor/).
//
// WHY A WRAPPER: quarks is a stateful simulation and uses Math.random
// internally. Our renderer is frame-seek deterministic, so this wrapper:
//   1. installs a seeded RNG as Math.random ONLY while creating systems
//      and while stepping the simulation (restored immediately after —
//      nothing else in the page is affected, and any other Math.random
//      use in the insert is still a bug: use kit.js seededRandom);
//   2. advances the sim in fixed steps (default 1/60 s) — never by
//      wall-clock delta, never by variable frame delta;
//   3. treats seek(t) as "simulate from the last simulated time to t";
//      seeking BACKWARDS (or a cold seek to a still) rebuilds every
//      system from its factory, re-seeds, and replays from t=0.
// Same seed + same sequence of seek() calls => identical frames.
// Sequential rendering (frame 0,1,2,...) costs 2 steps/frame at 30 fps.
// Random access / resume to frame N costs a replay of N/30 s of sim
// (measured: ~72 steps ≈ 170 ms in the 2026-12-16 eval) — budget for it,
// or render VFX inserts sequentially without resume-skipping frames.
//
// Usage (insert web/main.js; copy kit.js, vfx.js, three.module.js and
// vendor/three.quarks.esm.js into web/lib/, importmap: "three" and
// "three.quarks" — quarks imports bare "three" internally):
//
//   import * as THREE from 'three';
//   import * as Q from 'three.quarks';
//   import { createVFX } from './lib/vfx.js';
//
//   const vfx = createVFX({ THREE, Q, scene, seed: 7 });
//   const plume = vfx.add('plume', {
//     position: [-2.1, 0, 0], direction: [-1, 0.05, 0], scale: 1,
//     start: 0.4,                 // emission window (sim seconds)
//     intensity: t => ...,        // optional 0..1 emission envelope
//     path: t => [x, y, z],       // optional emitter motion, fn of t
//   });
//   // per rendered frame, BEFORE renderer.render():
//   vfx.seek(t);
//
// Presets: 'plume' (jet/rocket exhaust), 'sparks' (impact/welding burst
// with gravity), 'smoke' (rising soft puffs), 'trail' (ribbon behind a
// moving emitter — give it a `path`). All accept: position, direction,
// scale (size+rate), rate, size, colorFrom, colorTo ([r,g,b,a] 0..1),
// start, end, intensity(t), path(t). Custom effect: vfx.add(factoryFn)
// where factoryFn(ctx, opts) returns { systems: [ParticleSystem...] }
// (ctx = { THREE, Q, texture }); the wrapper owns stepping/rebuild.

import { seededRandom } from './kit.js';

// ColorOverLife needs a Gradient (function of age/life) and multiplies by
// startColor — so startColor stays white and the gradient carries colour.
// (ColorRange is a per-call RANDOM lerp, not an over-life ramp: using it
// here, as the eval test did, makes colour flicker and alpha square.)
function colorOverLife({ THREE, Q }, from, to) {
  return new Q.ColorOverLife(new Q.Gradient(
    [[new THREE.Vector3(from[0], from[1], from[2]), 0],
     [new THREE.Vector3(to[0], to[1], to[2]), 1]],
    [[from[3], 0], [to[3], 1]]));
}

const PRESETS = {
  // Exhaust plume: fast cone, additive, hot core cooling to transparent.
  plume(ctx, o) {
    const { THREE, Q } = ctx;
    const s = new Q.ParticleSystem({
      duration: 10, looping: true,
      startLife: new Q.IntervalValue(0.45, 0.85),
      startSpeed: new Q.IntervalValue(3.4, 5.2),
      startSize: new Q.IntervalValue(0.30, 0.55),
      startColor: new Q.ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
      emissionOverTime: new Q.ConstantValue(o.rate ?? 260),
      shape: new Q.ConeEmitter({ radius: 0.14, angle: 0.22 }),
      material: new THREE.MeshBasicMaterial({
        map: ctx.texture('soft'), transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending }),
      renderMode: Q.RenderMode.BillBoard,
      worldSpace: true,
    });
    s.addBehavior(colorOverLife(ctx, o.colorFrom || [1, 0.86, 0.55, 0.95], o.colorTo || [0.92, 0.34, 0.10, 0]));
    s.addBehavior(new Q.SizeOverLife(new Q.PiecewiseBezier(
      [[new Q.Bezier(0.55, 0.9, 1.5, 2.0), 0]])));
    s.addBehavior(new Q.Noise(new Q.ConstantValue(1.6), new Q.ConstantValue(0.35),
      new Q.ConstantValue(0.12), new Q.ConstantValue(0)));
    return { systems: [s] };
  },

  // Sparks: bright short streaks that fall under gravity.
  sparks(ctx, o) {
    const { THREE, Q } = ctx;
    const s = new Q.ParticleSystem({
      duration: 10, looping: true,
      startLife: new Q.IntervalValue(0.5, 1.15),
      startSpeed: new Q.IntervalValue(2.4, 4.8),
      startSize: new Q.IntervalValue(0.07, 0.16),
      startColor: new Q.ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
      emissionOverTime: new Q.ConstantValue(o.rate ?? 200),
      shape: new Q.ConeEmitter({ radius: 0.10, angle: 0.65 }),
      material: new THREE.MeshBasicMaterial({
        map: ctx.texture('soft'), transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending }),
      renderMode: Q.RenderMode.StretchedBillBoard,
      rendererEmitterSettings: { speedFactor: 0.12, lengthFactor: 2.2 },
      worldSpace: true,
    });
    s.addBehavior(colorOverLife(ctx, o.colorFrom || [1, 0.80, 0.35, 1], o.colorTo || [1, 0.30, 0.08, 0]));
    s.addBehavior(new Q.SizeOverLife(new Q.PiecewiseBezier(
      [[new Q.Bezier(1, 0.85, 0.4, 0.1), 0]])));
    s.addBehavior(new Q.ApplyForce(new THREE.Vector3(0, -1, 0),
      new Q.ConstantValue(o.gravity ?? 4.5)));
    return { systems: [s] };
  },

  // Smoke: slow, soft, normal-blended puffs that grow and drift up.
  smoke(ctx, o) {
    const { THREE, Q } = ctx;
    const s = new Q.ParticleSystem({
      duration: 10, looping: true,
      startLife: new Q.IntervalValue(1.8, 3.0),
      startSpeed: new Q.IntervalValue(0.55, 1.05),
      startSize: new Q.IntervalValue(0.7, 1.15),
      startRotation: new Q.IntervalValue(0, Math.PI * 2),
      startColor: new Q.ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
      emissionOverTime: new Q.ConstantValue(o.rate ?? 60),
      shape: new Q.SphereEmitter({ radius: 0.28 }),
      material: new THREE.MeshBasicMaterial({
        map: ctx.texture('smoke'), transparent: true, depthWrite: false }),
      renderMode: Q.RenderMode.BillBoard,
      worldSpace: true,
    });
    s.addBehavior(colorOverLife(ctx, o.colorFrom || [0.52, 0.54, 0.62, 0.30], o.colorTo || [0.45, 0.46, 0.55, 0]));
    s.addBehavior(new Q.SizeOverLife(new Q.PiecewiseBezier(
      [[new Q.Bezier(0.7, 1.1, 1.9, 2.6), 0]])));
    s.addBehavior(new Q.RotationOverLife(new Q.IntervalValue(-0.5, 0.5)));
    s.addBehavior(new Q.Noise(new Q.ConstantValue(0.7), new Q.ConstantValue(0.5),
      new Q.ConstantValue(0.25), new Q.ConstantValue(0)));
    return { systems: [s] };
  },

  // Trail: ribbon left behind a MOVING emitter (opts.path required for
  // the ribbon to draw; a static emitter just makes a glowing blob).
  trail(ctx, o) {
    const { THREE, Q } = ctx;
    const s = new Q.ParticleSystem({
      duration: 10, looping: true,
      startLife: new Q.IntervalValue(2.2, 3.2),
      startSpeed: new Q.ConstantValue(0),
      startSize: new Q.IntervalValue(0.06, 0.10),
      startColor: new Q.ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
      emissionOverTime: new Q.ConstantValue(o.rate ?? 3),
      shape: new Q.PointEmitter(),
      // No sprite map: trail UVs run 0..1 along the ribbon and 0/1 across
      // it, so a radial sprite is transparent at both ribbon edges.
      material: new THREE.MeshBasicMaterial({
        transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      renderMode: Q.RenderMode.Trail,
      rendererEmitterSettings: {
        startLength: new Q.ConstantValue(o.length ?? 40),
        followLocalOrigin: true },
      worldSpace: true,
    });
    s.addBehavior(colorOverLife(ctx, o.colorFrom || [0.20, 0.70, 1, 0.55], o.colorTo || [0.10, 0.30, 1, 0]));
    return { systems: [s] };
  },
};

export const VFX_PRESETS = Object.keys(PRESETS);

export function createVFX({ THREE, Q, scene, seed = 7, step = 1 / 60 }) {
  if (!THREE || !Q || !scene) throw new Error('createVFX: {THREE, Q, scene} required');
  let batch = null; // (re)created in build() — see teardown note

  // Canvas sprite textures (procedural, seeded — no external assets).
  const textures = {};
  function texture(kind) {
    if (textures[kind]) return textures[kind];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    if (kind === 'smoke') {
      const rand = seededRandom(1234);
      for (let i = 0; i < 26; i++) {
        const x = 34 + rand() * 60, y = 34 + rand() * 60, r = 14 + rand() * 26;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.16)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      }
    } else { // soft disc
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.4, 'rgba(255,255,255,0.55)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    textures[kind] = tex;
    return tex;
  }
  const ctx = { THREE, Q, texture };
  // Pre-create textures NOW, outside the seeded stream: THREE assigns
  // uuids via Math.random, so creating a texture lazily during the first
  // build (but not on rebuilds, when it is cached) would shift the RNG
  // stream and break rebuild determinism. Verified by vfx-test.
  texture('soft'); texture('smoke');

  let rng = seededRandom(seed);
  // Run fn with the seeded RNG installed as Math.random (quarks calls it
  // internally); always restore, even on throw.
  function withSeededRandom(fn) {
    const orig = Math.random;
    Math.random = rng;
    try { return fn(); } finally { Math.random = orig; }
  }

  const handles = [];   // { factory, opts, systems, baseRates }
  let simSteps = 0;     // fixed steps simulated since (re)build
  let built = false;

  function aim(emitter, direction) {
    if (!direction) return;
    const d = new THREE.Vector3(...direction).normalize();
    emitter.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  }

  function build() {
    rng = seededRandom(seed); // re-seed: rebuild == fresh start
    batch = new Q.BatchedRenderer();
    scene.add(batch);
    withSeededRandom(() => {
      for (const h of handles) {
        const made = h.factory(ctx, h.opts);
        h.systems = made.systems;
        h.baseRates = h.systems.map(s =>
          s.emissionOverTime?.genValue ? s.emissionOverTime.genValue(0) : 0);
        for (const s of h.systems) {
          if (h.opts.position) s.emitter.position.set(...h.opts.position);
          aim(s.emitter, h.opts.direction);
          if (h.opts.scale && h.opts.scale !== 1) {
            // scale size via emitter scale, rate via emission multiplier
            s.emitter.scale.setScalar(h.opts.scale);
          }
          scene.add(s.emitter);
          batch.addSystem(s);
        }
        applyEmission(h, 0);
        applyPath(h, 0);
      }
    });
    simSteps = 0;
    built = true;
  }

  function teardown() {
    for (const h of handles) {
      for (const s of h.systems || []) {
        batch.deleteSystem(s);
        scene.remove(s.emitter);
        s.emitter.traverse?.(n => { n.geometry?.dispose?.(); });
      }
      h.systems = [];
    }
    if (batch) { scene.remove(batch); batch = null; }
    built = false;
  }

  function applyEmission(h, t) {
    const o = h.opts;
    const inWindow = t >= (o.start ?? 0) && t <= (o.end ?? Infinity);
    const k = inWindow ? Math.max(0, o.intensity ? o.intensity(t) : 1) : 0;
    h.systems.forEach((s, i) => {
      s.emissionOverTime = new Q.ConstantValue(h.baseRates[i] * k);
    });
  }
  function applyPath(h, t) {
    if (!h.opts.path) return;
    const p = h.opts.path(t);
    for (const s of h.systems) s.emitter.position.set(p[0], p[1], p[2]);
  }

  const api = {
    get batch() { return batch; },
    get time() { return simSteps * step; },
    get step() { return step; },

    /** add('plume'|'sparks'|'smoke'|'trail'|factoryFn, opts) -> handle */
    add(preset, opts = {}) {
      const factory = typeof preset === 'function' ? preset : PRESETS[preset];
      if (!factory) throw new Error(`vfx.add: unknown preset "${preset}" (have ${VFX_PRESETS.join(', ')})`);
      const h = { factory, opts, systems: [], baseRates: [] };
      handles.push(h);
      // Adding after simulation started invalidates determinism of the
      // existing stream: force a rebuild+replay on next seek.
      if (built) { const t = api.time; teardown(); build(); api.seek(t); }
      return h;
    },

    /** Advance (or replay) the sim to time t seconds. Call before render. */
    seek(t) {
      const target = Math.max(0, Math.round(t / step));
      if (!built || target < simSteps) { teardown(); build(); }
      withSeededRandom(() => {
        while (simSteps < target) {
          const now = simSteps * step;
          for (const h of handles) { applyEmission(h, now); applyPath(h, now); }
          for (const h of handles) for (const s of h.systems) s.emitter.updateMatrixWorld(true);
          batch.update(step);
          simSteps++;
        }
        // Leave emitters/emission posed at exactly t for the render.
        for (const h of handles) { applyEmission(h, t); applyPath(h, t); }
      });
      return api;
    },

    reset() { teardown(); build(); return api; },

    dispose() {
      teardown();
      Object.values(textures).forEach(tx => tx.dispose());
    },
  };
  return api;
}
