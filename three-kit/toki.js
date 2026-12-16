// three-kit/toki.js — Toki (mascot-v3 rig) ko Three.js 3D page ke ANDAR
// animate karne ka ready-made module (2026-12-16).
//
// Kyun bana: Lightning mein Toki asal mein DOM SVG overlay tha jo 3D anchor
// ko screen par project karke set ke andar dikhta tha (poses/expressions/
// lip-sync GSAP timeline se). Wo wiring har episode mein haath se dobara
// likhni padti thi — aur repo-test episode (why-ice-floats) mein agent sirf
// #mascot-wrap ko ghuma/hop kara paya, poses/lip-sync aaye hi nahi. Ye module
// wahi poori wiring ek call mein deta hai, do modes mein:
//
//   mode: "plane"   (default) — Toki asli Three.js scene ke andar ek plane
//                   par hai: depth/occlusion sahi (pillar ke peeche chhupega),
//                   camera ke saath billboard option. Har frame SVG rig ko
//                   canvas texture mein rasterize karta hai.
//   mode: "overlay" — Lightning wala proven raasta: DOM SVG overlay, 3D
//                   anchor screen par project hota hai. Sabse crisp, sync,
//                   lekin hamesha sabke UPAR dikhta hai (occlusion nahi).
//                   acting.js ke travel/hopTo sirf isi mode mein chalte hain.
//
// Dono modes mein EK hi API: pose / expression / lipSync / blink /
// explainBeats / segments — sab mascot-v3 rig + GSAP paused timeline se,
// tl.seek(t) deterministic (koi clock/rAF/Math.random nahi).
//
// Page mein pehle ye classic scripts load karo (Lightning build_insert_page
// pattern — SVG + gsap + mascot js + acting js + cues inline):
//   <div id="mascot-wrap">__MASCOT_SVG__</div>          (overlay mode ke liye;
//                                                        plane mode mein module
//                                                        khud hidden host banata hai)
//   <script>gsap.min.js</script>
//   <script>mascot-v3.js</script>
//   <script>acting.js</script>                          (optional)
//   <script>window.CUES = [...mouthCues...]</script>
// Phir module script mein:
//   import { createToki } from "./lib/toki.js";         // kit.js ke saath copy karo
//   const toki = await createToki({ THREE, scene, camera,
//     svgText: document.querySelector("#mascot-wrap svg").outerHTML,
//     cues: window.CUES, cueOffset: -cfg.start, duration });
//   toki.segments(["present","explain","think"], segTimes); // har line pose+beats
//   // render loop (renderTime ASYNC rakho — render.mjs evaluate await karta hai):
//   window.renderTime = async (t) => {
//     rig.apply(camera, t);
//     toki.setAnchor([x, y, z]);        // ya createToki mein anchorAt: t => [x,y,z]
//     await toki.update(t);             // pose/expr/mouth/blink/bob + position
//     renderer.render(scene, camera);
//   };
//
// Anchor = Toki ke PAIR (feet/shadow centre), dono modes mein. Height =
// poori padded rig height world units mein (antenna + padding samet);
// body uska ~85% hai. Toki frame width ka <=25% rakho (presenter grammar).
//
// Poora guide + copy-list + troubleshooting: three-kit/TOKI-3D.md
// Demo/test: three-kit/toki-demo/  (node three-kit/toki-demo/run.mjs)

const RIG = {
  // mascot-v3.svg viewBox 0 0 640 780 hai, lekin celebrate/wave mein haath
  // box ke bahar jaate hain (overlay mein overflow:visible se dikhte hain).
  // Rasterize karte waqt padded viewBox use karo warna haath kat jayenge.
  padBox: [-110, -170, 860, 990], // x, y, w, h (upar zyada: celebrate jump +78px)
  feet: [320, 748],              // rig coords mein pair/shadow centre
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function projectToScreen(point, camera, width, height) {
  // kit.js wala hi manual mat4 (module standalone rahe, isliye yahan copy).
  if (camera.updateMatrixWorld) camera.updateMatrixWorld();
  const xform = (m, x, y, z) => {
    const e = m.elements;
    const w = e[3] * x + e[7] * y + e[11] * z + e[15];
    return [(e[0] * x + e[4] * y + e[8] * z + e[12]) / w,
            (e[1] * x + e[5] * y + e[9] * z + e[13]) / w,
            (e[2] * x + e[6] * y + e[10] * z + e[14]) / w];
  };
  const v = xform(camera.matrixWorldInverse, point.x, point.y, point.z);
  const ndc = xform(camera.projectionMatrix, v[0], v[1], v[2]);
  return { x: (ndc[0] * 0.5 + 0.5) * width, y: (-ndc[1] * 0.5 + 0.5) * height,
           behind: v[2] > 0 };
}

export async function createToki(opts = {}) {
  const {
    THREE, scene, camera,
    mode = "plane",
    height = 2.6,               // world units (plane) — padded rig height
    billboard = true,           // true | "cylinder" | false (plane mode)
    textureWidth = 768,         // raster texture width px (plane mode)
    width = 1920, heightPx = 1080,
    wrapWidth = 300,            // overlay mode mein Toki ki px width
    cues = null, cueOffset = 0,
    duration = 0,
    blinks = "auto",            // "auto" | [times] | false
    bob = true,                 // idle bob (anchor offset, Lightning jaisa)
    anchorAt = null,            // t => [x,y,z] ya {pos, scale, flip, rot}
    depthWrite = false,
    renderOrder = 10,
    gsap = globalThis.gsap,
    Mascot = globalThis.Mascot,
  } = opts;

  if (!gsap) throw new Error("toki.js: gsap global nahi mila — page mein assets/gsap.min.js pehle load karo");
  if (!Mascot) throw new Error("toki.js: Mascot global nahi mila — page mein mascot-v3/mascot-v3.js pehle load karo");
  if (mode === "plane" && (!THREE || !scene || !camera))
    throw new Error("toki.js: plane mode ke liye { THREE, scene, camera } do");
  if (mode === "overlay" && !camera)
    throw new Error("toki.js: overlay mode ke liye { camera } do");

  // ---- SVG rig host ----
  let svgText = opts.svgText;
  if (!svgText && opts.svgUrl) svgText = await (await fetch(opts.svgUrl)).text();
  if (!svgText && opts.wrap) svgText = opts.wrap.querySelector("svg")?.outerHTML;
  if (!svgText) {
    const existing = document.querySelector("#mascot-wrap svg");
    if (existing) svgText = existing.outerHTML;
  }
  if (!svgText) throw new Error("toki.js: Toki SVG nahi mila — svgText / svgUrl do, ya page mein #mascot-wrap ke andar mascot-v3.svg inline karo");

  let wrap = opts.wrap || null;
  if (mode === "overlay") {
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "mascot-wrap";
      document.body.appendChild(wrap);
    }
    if (!wrap.querySelector("svg")) wrap.innerHTML = svgText;
    Object.assign(wrap.style, {
      position: "absolute", left: "0", top: "0", width: wrapWidth + "px",
      zIndex: "20", transformOrigin: "50% 96%", pointerEvents: "none",
    });
    const svgEl = wrap.querySelector("svg");
    svgEl.style.cssText = "width:100%;height:auto;display:block;overflow:visible;" +
      (opts.shadow === false ? "" : "filter:drop-shadow(0 14px 18px rgba(30,16,4,.55))");
  } else {
    // plane mode: rig ek hidden (lekin rendered) host mein rehta hai taaki
    // GSAP ko layout/bbox mile; dikhai texture deta hai, host nahi.
    wrap = document.createElement("div");
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:fixed;left:-10000px;top:0;width:640px;pointer-events:none";
    wrap.innerHTML = svgText;
    document.body.appendChild(wrap);
  }
  const svg = wrap.querySelector("svg");
  if (!svg) throw new Error("toki.js: svgText mein <svg> nahi mila");

  // ---- GSAP timeline: poses / expressions / lip-sync / blink ----
  const tl = gsap.timeline({ paused: true });
  Mascot.mouth(tl, "X", 0); // pehle cue se pehle munh band

  const api = {
    mode, tl, Mascot, wrap, svg,
    mesh: null,
    stats: { rasters: 0, cacheHits: 0, lastRasterMs: 0 },
    _anchor: [0, 0, 0], _scale: 1, _flip: 1, _rot: 0,

    // --- acting API (sab mascot-v3 rig par, seek-safe) ---
    pose(name, at, hold) { Mascot.pose(tl, name, at, hold); return api; },
    expression(name, at, o) { Mascot.expression(tl, name, at, o); return api; },
    mouth(shape, at) { Mascot.mouth(tl, shape, at); return api; },
    explainBeats(times) { Mascot.explainBeats(tl, times); return api; },
    blink(times) { Mascot.blink(tl, times); return api; },
    lookAt(dx, dy, at, dur) { Mascot.lookAt(tl, dx, dy, at, dur); return api; },
    wave(at) { Mascot.wave(tl, at); return api; },
    jump(at, h) { Mascot.jump(tl, at, h); return api; },
    gestureAt(at, kind, gazeDx) {
      if (!Mascot.gestureAt) throw new Error("toki.js: gestureAt ke liye mascot-v3/acting.js bhi load karo");
      Mascot.gestureAt(tl, at, kind, gazeDx); return api;
    },
    // Rhubarb cues: array [{start,end,value}] ya poora cues.json {mouthCues:[...]}
    lipSync(cueData, offset = 0) {
      const list = Array.isArray(cueData) ? cueData : (cueData?.mouthCues || []);
      if (!list.length) console.warn("toki.js: lipSync cues khaali hain — munh nahi hilega. Rhubarb chala? tools/setup_rhubarb.sh dekho");
      Mascot.lipSync(tl, list, offset);
      return api;
    },
    // Lightning pattern ek call mein: har segment/line par ek pose +
    // explain-beat, hold ke baad khud idle. segTimes = segment start times
    // (length poses+1 ho to aakhri end time bhi; warna duration use hoga).
    segments(poses, segTimes, o = {}) {
      poses.forEach((pose, i) => {
        const at = (segTimes[i] ?? 0) + (o.atPad ?? 0.35);
        const end = segTimes[i + 1] ?? duration ?? at + 3;
        Mascot.pose(tl, pose, at, Math.max(1.2, (end - (segTimes[i] ?? 0)) - (o.holdPad ?? 0.7)));
        if (o.beats !== false) Mascot.explainBeats(tl, [at + 1.1]);
      });
      return api;
    },
    // events: [{at, pose, hold} | {at, expr, mouth} | {at, beats:[t..]} |
    //          {at, look:[dx,dy]} | {at, wave:true} | {at, jump:true}]
    schedule(events) {
      for (const e of events) {
        if (e.pose) api.pose(e.pose, e.at, e.hold);
        if (e.expr) api.expression(e.expr, e.at, e.mouth ? { mouth: e.mouth } : undefined);
        if (e.beats) api.explainBeats(e.beats);
        if (e.look) api.lookAt(e.look[0], e.look[1], e.at);
        if (e.wave) api.wave(e.at);
        if (e.jump) api.jump(e.at, e.jumpHeight);
      }
      return api;
    },

    // --- placement ---
    setAnchor(pos, o = {}) {
      api._anchor = Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z];
      if (o.scale != null) api._scale = o.scale;
      if (o.flip != null) api._flip = o.flip < 0 ? -1 : 1;
      if (o.rot != null) api._rot = o.rot;
      return api;
    },

    debugState() {
      const mouth = [...svg.querySelectorAll('[id^="mouth-"]')]
        .find((el) => el.style.display !== "none" && getComputedStyle(el).display !== "none");
      const expr = [...svg.querySelectorAll(".expr-eyes")]
        .find((el) => el.style.display !== "none" && getComputedStyle(el).display !== "none");
      return { mouth: mouth ? mouth.id.replace("mouth-", "") : null,
               expr: expr ? expr.getAttribute("data-expr") : null };
    },

    dispose() {
      tl.kill();
      if (api.mesh) { scene?.remove(api.mesh); api.mesh.geometry.dispose(); api.mesh.material.map?.dispose(); api.mesh.material.dispose(); }
      if (mode === "plane") wrap.remove();
    },
  };

  if (cues) api.lipSync(cues, cueOffset);
  if (blinks === "auto" && duration > 0) {
    const times = [];
    for (let t = 2.4; t < duration; t += 3.9) times.push(t); // fixed pattern, deterministic
    Mascot.blink(tl, times);
  } else if (Array.isArray(blinks) && blinks.length) {
    Mascot.blink(tl, blinks);
  }

  // ---- plane mode: canvas texture ----
  let canvas, ctx, texture, lastSvg = "";
  if (mode === "plane") {
    const [px, py, pw, ph] = RIG.padBox;
    const texH = Math.round(textureWidth * ph / pw);
    canvas = document.createElement("canvas");
    canvas.width = textureWidth; canvas.height = texH;
    ctx = canvas.getContext("2d");
    svg.setAttribute("viewBox", `${px} ${py} ${pw} ${ph}`);
    svg.setAttribute("width", textureWidth);
    svg.setAttribute("height", texH);

    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const planeH = height, planeW = height * pw / ph;
    const geo = new THREE.PlaneGeometry(planeW, planeH);
    // origin pairon par: feet fraction left se (320+110)/860=0.5,
    // neeche se (990-(748+170))/990≈0.073
    const feetFromBottom = (ph - (RIG.feet[1] - py)) / ph;
    geo.translate(0, planeH * (0.5 - feetFromBottom), 0);
    const mat = new THREE.MeshBasicMaterial({
      map: texture, transparent: true, alphaTest: 0.01,
      depthWrite, side: THREE.DoubleSide, toneMapped: false,
    });
    api.mesh = new THREE.Mesh(geo, mat);
    api.mesh.renderOrder = renderOrder;
    api.mesh.frustumCulled = false;
    scene.add(api.mesh);
  }

  async function rasterize() {
    const text = new XMLSerializer().serializeToString(svg);
    if (text === lastSvg) { api.stats.cacheHits++; return; }
    const t0 = performance.now();
    const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      texture.needsUpdate = true;
      lastSvg = text;
      api.stats.rasters++;
      api.stats.lastRasterMs = performance.now() - t0;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Har frame: await toki.update(t) phir renderer.render().
  // Overlay mode mein ye sync kaam karta hai lekin promise hi return karta
  // hai taaki dono modes ka render loop ek jaisa rahe.
  api.update = async (t) => {
    tl.seek(t);
    let pos = api._anchor, scale = api._scale, flip = api._flip, rot = api._rot;
    if (anchorAt) {
      const a = anchorAt(t);
      if (Array.isArray(a)) pos = a;
      else if (a) { pos = a.pos ?? pos; scale = a.scale ?? scale; flip = a.flip ?? flip; rot = a.rot ?? rot; }
    }
    const bobY = bob ? Math.sin(t * 2.2) * 0.07 : 0; // Lightning idle bob
    const sway = bob ? Math.sin(t * 1.6) * 3 : 0;     // degree

    if (mode === "plane") {
      await rasterize();
      const m = api.mesh;
      m.position.set(pos[0], pos[1] + bobY * scale, pos[2]);
      m.scale.set(scale * (flip < 0 ? -1 : 1), scale, scale);
      if (billboard === "cylinder") {
        m.rotation.set(0, Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]), 0);
      } else if (billboard) {
        m.quaternion.copy(camera.quaternion);
      } else {
        m.rotation.set(0, 0, 0);
      }
      if (rot || sway) m.rotateZ(-(rot + sway) * Math.PI / 180);
    } else {
      scene?.updateMatrixWorld(true);
      const p = projectToScreen({ x: pos[0], y: pos[1] + bobY, z: pos[2] }, camera, width, heightPx);
      const dist = camera.position.distanceTo
        ? camera.position.distanceTo({ x: pos[0], y: pos[1], z: pos[2] }) : 12;
      // Lightning distance-scale formula (door = chhota, paas = bada)
      const s = (clamp01((13 / Math.max(6.5, dist)) - 0.16) * 0.55 + 0.66) * scale;
      const svgH = wrapWidth * 780 / 640, feetPx = svgH * RIG.feet[1] / 780;
      wrap.style.opacity = p.behind ? "0" : "1";
      wrap.style.transform =
        `translate(${p.x - (wrapWidth / 2) * s}px, ${p.y - feetPx * s}px) ` +
        `rotate(${rot + sway}deg) scale(${s * (flip < 0 ? -1 : 1)}, ${s})`;
      wrap.style.transformOrigin = `${wrapWidth / 2}px ${feetPx}px`;
    }
    return api;
  };

  tl.seek(0);
  if (mode === "plane") await rasterize(); // pehla frame khaali na aaye
  return api;
}
