// three-kit — reusable helpers for deterministic Three.js mechanism inserts.
// Dependency-free: works with any Three.js version via duck-typing, and the
// pure-math parts run/test in plain Node (see test.mjs).
// Rule zero: everything here is a pure function of time t (seconds).
// No Date, no Math.random, no accumulated state — frame N must render
// identically whether rendered first, last, or after a seek backwards.

// ---------- easing / timeline ----------
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); }; // smoothstep
export const easeInOutCubic = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const easeOutCubic = v => 1 - Math.pow(1 - clamp01(v), 3);
export const easeInCubic = v => Math.pow(clamp01(v), 3);
export const easeOutBack = (v, s = 1.70158) => { v = clamp01(v) - 1; return 1 + (s + 1) * v * v * v + s * v * v; };

/** Eased 0→1 progress of t inside [a,b]. The workhorse for narration beats. */
export const seg = (t, a, b, ease = smooth) => (b <= a ? (t >= b ? 1 : 0) : ease((t - a) / (b - a)));
/** 0→1→0 envelope: fade in [a,b], hold, fade out [c,d]. For labels/titles. */
export const envelope = (t, a, b, c, d, ease = smooth) => seg(t, a, b, ease) * (1 - seg(t, c, d, ease));
/** Asymmetric pulse (fast attack, slow release) — blinks, wiper strokes, pops. */
export function pulseAt(t, start, dur, attack = 0.38) {
  const k = (t - start) / dur;
  if (k < 0 || k > 1) return 0;
  return k < attack ? smooth(k / attack) : 1 - smooth((k - attack) / (1 - attack));
}

/** Deterministic RNG (mulberry32). Seed once at build; never Math.random. */
export function seededRandom(seed = 7) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- camera rig ----------
// Keyframes in spherical coords around a drifting target — how mechanism
// inserts are authored (orbit / push-in / return), not free XYZ paths:
//   { t, az, el, rad, target:[x,y,z], fov?, ease? }
// az/el in radians, rad = distance. `ease` on a keyframe shapes the move
// INTO that keyframe (default smooth). A keyframe may instead give
// pos:[x,y,z] for a cartesian move. Holds = two keyframes, same values.
export class CameraRig {
  constructor(keyframes) {
    if (!keyframes?.length) throw new Error('CameraRig: need >=1 keyframe');
    this.keys = [...keyframes].sort((a, b) => a.t - b.t);
  }
  poseAt(t) {
    const ks = this.keys;
    if (t <= ks[0].t) return this.#pose(ks[0], ks[0], 0);
    if (t >= ks[ks.length - 1].t) return this.#pose(ks[ks.length - 1], ks[ks.length - 1], 0);
    let i = 0;
    while (t > ks[i + 1].t) i++;
    const a = ks[i], b = ks[i + 1];
    const k = (b.ease || smooth)((t - a.t) / (b.t - a.t));
    return this.#pose(a, b, k);
  }
  #pose(a, b, k) {
    const target = [0, 1, 2].map(i => lerp(a.target?.[i] ?? 0, b.target?.[i] ?? 0, k));
    let pos;
    if (a.pos && b.pos) {
      pos = [0, 1, 2].map(i => lerp(a.pos[i], b.pos[i], k));
    } else {
      const az = lerp(a.az ?? 0, b.az ?? 0, k);
      const el = lerp(a.el ?? 0, b.el ?? 0, k);
      const rad = lerp(a.rad ?? 5, b.rad ?? 5, k);
      pos = [
        target[0] + rad * Math.cos(el) * Math.sin(az),
        target[1] + rad * Math.sin(el),
        target[2] + rad * Math.cos(el) * Math.cos(az),
      ];
    }
    return { pos, target, fov: (a.fov != null || b.fov != null) ? lerp(a.fov ?? 38, b.fov ?? 38, k) : undefined };
  }
  /** Apply poseAt(t) to a THREE.PerspectiveCamera (duck-typed). */
  apply(camera, t) {
    const p = this.poseAt(t);
    camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
    camera.lookAt(p.target[0], p.target[1], p.target[2]);
    if (p.fov != null && Math.abs(camera.fov - p.fov) > 1e-4) {
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
    }
    return p;
  }
}

// ---------- projection (3D anchor -> screen px) ----------
// Manual column-major mat4 transform so this works without importing THREE
// and can be unit-tested. `camera` needs matrixWorldInverse + projectionMatrix
// (THREE cameras have both; call scene.updateMatrixWorld(true) and
// camera.updateMatrixWorld() before projecting, AFTER moving things).
function xform(m, x, y, z) {
  const e = m.elements;
  const w = e[3] * x + e[7] * y + e[11] * z + e[15];
  return [
    (e[0] * x + e[4] * y + e[8] * z + e[12]) / w,
    (e[1] * x + e[5] * y + e[9] * z + e[13]) / w,
    (e[2] * x + e[6] * y + e[10] * z + e[14]) / w,
    w,
  ];
}
/** point: {x,y,z} in WORLD space. Returns {x, y, behind, ndc:[x,y,z]} in px. */
export function projectToScreen(point, camera, width, height) {
  if (camera.updateMatrixWorld) camera.updateMatrixWorld();
  const v = xform(camera.matrixWorldInverse, point.x, point.y, point.z);
  const ndc = xform(camera.projectionMatrix, v[0], v[1], v[2]);
  return {
    x: (ndc[0] * 0.5 + 0.5) * width,
    y: (-ndc[1] * 0.5 + 0.5) * height,
    behind: v[2] > 0, // view-space +z is behind the camera
    ndc: [ndc[0], ndc[1], ndc[2]],
  };
}
/** Local point on an Object3D -> world {x,y,z} (duck-typed, no THREE import). */
export function localToWorld(object, local) {
  if (object.updateWorldMatrix) object.updateWorldMatrix(true, false);
  const e = object.matrixWorld.elements;
  return {
    x: e[0] * local.x + e[4] * local.y + e[8] * local.z + e[12],
    y: e[1] * local.x + e[5] * local.y + e[9] * local.z + e[13],
    z: e[2] * local.x + e[6] * local.y + e[10] * local.z + e[14],
  };
}

// ---------- 2D labels with leader lines ----------
// Labels live in HTML (crisp text, episode label style), leader lines + anchor
// dots in an SVG overlay. Label screen positions are FIXED (authored in a
// clear area); only the anchor end tracks the 3D object. Def:
//   { id, x, y, color, anchor: () => ({x,y,z} world), show: t => 0..1,
//     lineFrom?: [dx,dy] offset from label centre where the line starts,
//     elbow?: true for an L-shaped polyline instead of a straight line }
export class LabelProjector {
  constructor({ svg, camera, width = 1920, height = 1080, labels, doc = globalThis.document }) {
    this.svg = svg; this.camera = camera; this.width = width; this.height = height;
    this.labels = labels.map(d => {
      const el = d.el || doc.getElementById(d.id);
      el.style.left = d.x + 'px'; el.style.top = d.y + 'px';
      const line = doc.createElementNS('http://www.w3.org/2000/svg', d.elbow ? 'polyline' : 'line');
      line.setAttribute('stroke', d.color || '#ffffff');
      line.setAttribute('stroke-width', d.lineWidth || 4);
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('fill', 'none');
      const dot = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', d.dotRadius || 11);
      dot.setAttribute('fill', d.color || '#ffffff');
      dot.setAttribute('stroke', '#100f24'); dot.setAttribute('stroke-width', 4);
      svg.append(line, dot);
      return { ...d, el, line, dot };
    });
  }
  /** Call AFTER renderer.render() each frame, with the same t. */
  update(t) {
    for (const d of this.labels) {
      const o = d.show ? clamp01(d.show(t)) : 1;
      d.el.style.opacity = o;
      d.line.setAttribute('opacity', o);
      d.dot.setAttribute('opacity', o);
      if (o <= 0) continue;
      const p = projectToScreen(d.anchor(), this.camera, this.width, this.height);
      const lx = d.x + (d.lineFrom?.[0] ?? 0), ly = d.y + (d.lineFrom?.[1] ?? 0);
      if (d.elbow) {
        const midX = (lx + p.x) / 2;
        d.line.setAttribute('points', `${lx},${ly} ${midX},${ly} ${midX},${p.y} ${p.x},${p.y}`);
      } else {
        d.line.setAttribute('x1', lx); d.line.setAttribute('y1', ly);
        d.line.setAttribute('x2', p.x); d.line.setAttribute('y2', p.y);
      }
      d.dot.setAttribute('cx', p.x); d.dot.setAttribute('cy', p.y);
    }
  }
}

// ---------- explode layers ----------
/** 0→1→0 explode amount from narration beats. */
export const explodeFactor = (t, inA, inB, outA, outB) => envelope(t, inA, inB, outA, outB);
/**
 * Move layer objects apart along authored directions.
 * items: [{ object, base:[x,y,z], dir:[x,y,z], dist, maxOpacity?, baseScale? }]
 * dir need not be normalized. Sets position, scale, material.opacity, visible.
 */
export function applyExplode(items, k) {
  for (const it of items) {
    const o = it.object;
    o.position.set(
      it.base[0] + it.dir[0] * it.dist * k,
      it.base[1] + it.dir[1] * it.dist * k,
      it.base[2] + it.dir[2] * it.dist * k,
    );
    if (it.baseScale != null) o.scale.setScalar(it.baseScale * (1 + (it.scaleGrow ?? 0) * k));
    if (it.maxOpacity != null && o.material) o.material.opacity = it.maxOpacity * k;
    o.visible = k > 0.01;
  }
}

// ---------- clipping plane (cross-section) ----------
/**
 * Cross-section helper. Pass your THREE namespace (version stays yours).
 *   const clip = createClip(THREE, renderer, { normal: [-1,0,0] });
 *   mesh.material.clippingPlanes = [clip.plane];
 *   clip.set(k) // k 0 = nothing clipped, 1 = fully past `to`
 * WARNING: clipping shows a hollow shell. Add an inner surface / cap disc in
 * a contrasting material, or the cross-section reads as broken geometry.
 */
export function createClip(THREE, renderer, { normal = [-1, 0, 0], from = 10, to = 0 } = {}) {
  renderer.localClippingEnabled = true;
  const n = new THREE.Vector3(...normal).normalize();
  const plane = new THREE.Plane(n, from);
  return {
    plane,
    set(k) { plane.constant = lerp(from, to, clamp01(k)); },
  };
}
