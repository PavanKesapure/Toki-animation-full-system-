// Motion — house motion-graphics preset library for HyperFrames + GSAP compositions.
// Deterministic & seekable: every preset only adds tweens/sets to a paused GSAP
// timeline. No rAF, no clocks, no unseeded randomness (particles use a seeded PRNG).
//
// Usage (composition inline script, after gsap.min.js; plugins optional):
//   load gsap.min.js (+ optional DrawSVG/MorphSVG plugins), then motion.js
//   NOTE: never put a literal closing script tag in comments — compositions
//   inline this file, and it would terminate the script block early.
//   const tl = gsap.timeline({ paused: true });
//   Motion.popIn(tl, "#card", 0.2);
//   Motion.kineticWords(tl, "#title", 0.4);
//   Motion.cameraPush(tl, "#scene", 0, 6, 1.08);
//   window.__timelines["main"] = tl;
//
// Every preset: (tl, target, at, opts?) and returns tl. `at` = absolute seconds.
// See MOTION-GUIDE.md for when to use which preset.
(function (global) {
  "use strict";

  // ---- House easing + timing tokens (single source of truth) ----------------
  var EASE = {
    enter:    "power3.out",      // arrivals: fast start, gentle settle
    exit:     "power2.in",       // departures: gentle start, fast end
    move:     "power2.inOut",    // repositioning on screen
    pop:      "back.out(1.7)",   // playful branded overshoot (~110% settle)
    popSoft:  "back.out(1.2)",   // diagrams / labels (less cartoon)
    settle:   "elastic.out(1, 0.55)", // rare: celebration landings only
    camera:   "power1.inOut",    // slow push/pan, never linear
    ambient:  "sine.inOut",      // breathing / bob / sway loops
    whip:     "power4.inOut",    // whip-pan transitions
    draw:     "power1.inOut"     // stroke drawing (DrawSVG)
  };
  var DUR = { micro: 0.18, enter: 0.45, exit: 0.32, move: 0.6, emphasis: 0.5,
              transition: 0.55, camera: 6 };
  var STAGGER = 0.06; // seconds between siblings (0.04 dense, 0.09 sparse)

  function o(opts, key, dflt) { return opts && opts[key] !== undefined ? opts[key] : dflt; }
  function hasPlugin(name) {
    return !!(global.gsap && global.gsap.plugins && global.gsap.plugins[name]) ||
           !!(global[name]);
  }
  // Seeded PRNG (mulberry32) — same seed = same particles every render.
  function rng(seed) {
    var a = (seed || 42) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---- Entrances -------------------------------------------------------------
  // popIn: scale 0.6->1 with overshoot + fade. Default for cards/props/icons.
  function popIn(tl, target, at, opts) {
    tl.fromTo(target,
      { scale: o(opts, "from", 0.6), opacity: 0, transformOrigin: o(opts, "origin", "50% 50%") },
      { scale: 1, opacity: 1, duration: o(opts, "duration", DUR.enter), ease: EASE.pop }, at);
    return tl;
  }
  // riseIn: rise 60px + fade, no overshoot. Text blocks, labels, diagram parts.
  function riseIn(tl, target, at, opts) {
    tl.fromTo(target, { y: o(opts, "distance", 60), opacity: 0 },
      { y: 0, opacity: 1, duration: o(opts, "duration", DUR.enter), ease: EASE.enter }, at);
    return tl;
  }
  // dropIn: falls from above with anticipation squash on landing (secondary).
  function dropIn(tl, target, at, opts) {
    var d = o(opts, "duration", 0.5);
    tl.fromTo(target, { y: -o(opts, "distance", 260), opacity: 0 },
      { y: 0, opacity: 1, duration: d, ease: "power2.in" }, at);
    landSquash(tl, target, at + d, opts);
    return tl;
  }
  // slideIn: from side (dir: 1 = from right, -1 = from left) with slight overshoot.
  function slideIn(tl, target, at, opts) {
    var dir = o(opts, "dir", 1);
    tl.fromTo(target, { x: dir * o(opts, "distance", 420), opacity: 0 },
      { x: 0, opacity: 1, duration: o(opts, "duration", 0.55), ease: EASE.popSoft }, at);
    return tl;
  }
  function fadeIn(tl, target, at, opts) {
    tl.fromTo(target, { opacity: 0 },
      { opacity: o(opts, "to", 1), duration: o(opts, "duration", 0.4), ease: EASE.enter }, at);
    return tl;
  }
  // staggerIn: children/targets pop in sequence. THE diagram/list builder.
  function staggerIn(tl, targets, at, opts) {
    tl.fromTo(targets,
      { scale: 0.6, opacity: 0, y: o(opts, "y", 26), transformOrigin: "50% 50%" },
      { scale: 1, opacity: 1, y: 0, duration: o(opts, "duration", DUR.enter),
        ease: EASE.popSoft, stagger: o(opts, "stagger", STAGGER) }, at);
    return tl;
  }

  // ---- Exits -----------------------------------------------------------------
  function popOut(tl, target, at, opts) { // anticipation dip, then shrink away
    tl.to(target, { scale: 1.08, duration: 0.1, ease: EASE.move }, at);
    tl.to(target, { scale: 0.5, opacity: 0, duration: o(opts, "duration", DUR.exit),
                    ease: EASE.exit, transformOrigin: "50% 50%" }, at + 0.1);
    return tl;
  }
  function slideOut(tl, target, at, opts) {
    var dir = o(opts, "dir", 1);
    tl.to(target, { x: dir * o(opts, "distance", 460), opacity: 0,
                    duration: o(opts, "duration", 0.4), ease: EASE.exit }, at);
    return tl;
  }
  function fadeOut(tl, target, at, opts) {
    tl.to(target, { opacity: 0, duration: o(opts, "duration", DUR.exit), ease: EASE.exit }, at);
    return tl;
  }

  // ---- Emphasis / acting ------------------------------------------------------
  // pulse: one heartbeat scale bump. Use on the word the narration stresses.
  function pulse(tl, target, at, opts) {
    var amt = o(opts, "amount", 1.12);
    tl.to(target, { scale: amt, duration: 0.14, ease: EASE.enter, transformOrigin: "50% 50%" }, at);
    tl.to(target, { scale: 1, duration: 0.28, ease: EASE.pop }, at + 0.14);
    return tl;
  }
  // wiggle: rotation wobble decaying — "look here" without moving layout.
  function wiggle(tl, target, at, opts) {
    var deg = o(opts, "degrees", 5);
    tl.to(target, { rotation: deg, duration: 0.09, ease: EASE.move, transformOrigin: "50% 80%" }, at);
    tl.to(target, { rotation: -deg * 0.7, duration: 0.11, ease: EASE.move }, at + 0.09);
    tl.to(target, { rotation: deg * 0.35, duration: 0.1, ease: EASE.move }, at + 0.2);
    tl.to(target, { rotation: 0, duration: 0.12, ease: EASE.enter }, at + 0.3);
    return tl;
  }
  // shake: horizontal alarm shake (danger / error / impact).
  function shake(tl, target, at, opts) {
    var px = o(opts, "distance", 14), n = o(opts, "times", 5);
    for (var i = 0; i < n; i++) {
      tl.to(target, { x: (i % 2 ? -px : px) * (1 - i / (n + 1)), duration: 0.05, ease: "none" },
            at + i * 0.05);
    }
    tl.to(target, { x: 0, duration: 0.07, ease: EASE.enter }, at + n * 0.05);
    return tl;
  }
  // landSquash: squash on impact then stretch-recover (volume preserving-ish).
  function landSquash(tl, target, at, opts) {
    var amt = o(opts, "amount", 0.14);
    tl.to(target, { scaleY: 1 - amt, scaleX: 1 + amt * 0.8, duration: 0.09,
                    ease: EASE.exit, transformOrigin: "50% 100%" }, at);
    tl.to(target, { scaleY: 1 + amt * 0.5, scaleX: 1 - amt * 0.35, duration: 0.13,
                    ease: EASE.enter }, at + 0.09);
    tl.to(target, { scaleY: 1, scaleX: 1, duration: 0.22, ease: EASE.popSoft }, at + 0.22);
    return tl;
  }
  // anticipationJump: crouch (anticipation) -> arc up (stretch) -> land squash.
  function jump(tl, target, at, opts) {
    var h = o(opts, "height", 180);
    tl.to(target, { scaleY: 0.82, scaleX: 1.12, duration: 0.16, ease: EASE.move,
                    transformOrigin: "50% 100%" }, at);
    tl.to(target, { y: -h, scaleY: 1.14, scaleX: 0.9, duration: 0.32, ease: "power2.out" }, at + 0.16);
    tl.to(target, { y: 0, scaleY: 1, scaleX: 1, duration: 0.3, ease: "power2.in" }, at + 0.48);
    landSquash(tl, target, at + 0.78, opts);
    return tl;
  }
  // secondarySway: follow-through sway for antenna/scarf/props after a move.
  function sway(tl, target, at, opts) {
    var deg = o(opts, "degrees", 7), dur = o(opts, "duration", 1.6);
    tl.fromTo(target, { rotation: -deg },
      { rotation: deg, duration: dur / 2, ease: EASE.ambient, yoyo: true,
        repeat: Math.max(1, Math.round(o(opts, "cycles", 2)) * 2 - 1),
        transformOrigin: o(opts, "origin", "50% 0%") }, at);
    return tl;
  }
  // ambientFloat: gentle bob so nothing is ever fully static (Kurzgesagt rule).
  function float(tl, target, at, opts) {
    var dur = o(opts, "duration", 4), amt = o(opts, "amount", 12);
    tl.to(target, { y: -amt, duration: dur / 2, ease: EASE.ambient, yoyo: true,
                    repeat: Math.max(1, Math.round(dur / 1.6) * 2 - 1) }, at);
    return tl;
  }
  // ringPulse: expanding ring behind an element (attention / sonar / signal).
  // Target should be a ring element centred on the subject.
  function ringPulse(tl, target, at, opts) {
    tl.fromTo(target, { scale: 0.4, opacity: o(opts, "opacity", 0.55), transformOrigin: "50% 50%" },
      { scale: o(opts, "to", 1.9), opacity: 0, duration: o(opts, "duration", 0.9),
        ease: "power1.out" }, at);
    return tl;
  }

  // ---- Kinetic typography -----------------------------------------------------
  // splitWords: wrap each word in a span, preserving <br> and nested markup.
  function splitWords(el) {
    var spans = [];
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span");
            s.className = "motion-word";
            s.style.display = "inline-block";
            s.textContent = part;
            frag.appendChild(s); spans.push(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") { walk(child); }
      });
    }
    walk(el);
    return spans;
  }
  // kineticWords: words rise+pop in stagger — titles, big statements, numbers.
  function kineticWords(tl, target, at, opts) {
    var els = typeof target === "string" ? document.querySelectorAll(target) : [target];
    var spans = [];
    els.forEach(function (el) { spans = spans.concat(splitWords(el)); });
    tl.fromTo(spans, { y: o(opts, "distance", 70), opacity: 0, rotation: o(opts, "rotation", 3) },
      { y: 0, opacity: 1, rotation: 0, duration: o(opts, "duration", 0.5),
        ease: EASE.pop, stagger: o(opts, "stagger", 0.07) }, at);
    return tl;
  }
  // highlightSweep: marker-highlight bar wipes behind text (element = bar div).
  function highlightSweep(tl, target, at, opts) {
    tl.fromTo(target, { scaleX: 0, transformOrigin: "0% 50%" },
      { scaleX: 1, duration: o(opts, "duration", 0.45), ease: EASE.move }, at);
    return tl;
  }
  // countUp: animated number. Stepped tl.set calls (seek-safe: callbacks are
  // suppressed under frame-seeking, sets are not).
  function countUp(tl, el, at, opts) {
    var from = o(opts, "from", 0), to = o(opts, "to", 100);
    var dec = o(opts, "decimals", 0), suffix = o(opts, "suffix", ""), prefix = o(opts, "prefix", "");
    var dur = o(opts, "duration", 1.2), steps = Math.max(8, Math.round(dur * 24));
    var easeFn = global.gsap && global.gsap.parseEase ? global.gsap.parseEase("power2.out")
                                                       : function (t) { return t; };
    function fmt(v) {
      var n = v.toFixed(dec);
      if (o(opts, "commas", true)) n = Number(n).toLocaleString("en-US",
        { minimumFractionDigits: dec, maximumFractionDigits: dec });
      return prefix + n + suffix;
    }
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      tl.set(el, { textContent: fmt(from + (to - from) * easeFn(t)) }, at + t * dur);
    }
    if (o(opts, "pop", true)) pulse(tl, el, at + dur, { amount: 1.08 });
    return tl;
  }

  // ---- Diagram builds ---------------------------------------------------------
  // drawOn: stroke draws itself (DrawSVG if loaded, else dashoffset fallback).
  function drawOn(tl, target, at, opts) {
    var dur = o(opts, "duration", 0.8);
    if (hasPlugin("DrawSVGPlugin")) {
      tl.fromTo(target, { drawSVG: "0%" },
        { drawSVG: "100%", duration: dur, ease: EASE.draw }, at);
    } else {
      var els = typeof target === "string" ? document.querySelectorAll(target) : [target];
      els.forEach(function (el) {
        if (el.getTotalLength) {
          var len = el.getTotalLength();
          tl.set(el, { strokeDasharray: len, strokeDashoffset: len }, at);
          tl.to(el, { strokeDashoffset: 0, duration: dur, ease: EASE.draw }, at);
        } else { fadeIn(tl, el, at, { duration: dur }); }
      });
    }
    return tl;
  }
  // morphTo: shape A morphs into shape B (MorphSVG; fallback crossfade+scale).
  function morphTo(tl, target, at, opts) {
    var dur = o(opts, "duration", 0.7);
    if (hasPlugin("MorphSVGPlugin") && opts && opts.shape) {
      tl.to(target, { morphSVG: opts.shape, duration: dur, ease: EASE.move }, at);
    } else if (opts && opts.shapeEl) {
      tl.to(target, { scale: 0.7, opacity: 0, duration: dur / 2, ease: EASE.exit,
                      transformOrigin: "50% 50%" }, at);
      tl.fromTo(opts.shapeEl, { scale: 0.7, opacity: 0, transformOrigin: "50% 50%" },
        { scale: 1, opacity: 1, duration: dur / 2, ease: EASE.pop }, at + dur / 2);
    }
    return tl;
  }
  // barGrow: chart bar grows from baseline with value label pop at the end.
  function barGrow(tl, target, at, opts) {
    tl.fromTo(target, { scaleY: 0, transformOrigin: "50% 100%" },
      { scaleY: 1, duration: o(opts, "duration", 0.7), ease: EASE.popSoft }, at);
    if (opts && opts.label) popIn(tl, opts.label, at + o(opts, "duration", 0.7) - 0.15,
                                   { from: 0.5, duration: 0.35 });
    return tl;
  }
  // arrowFlow: dashed arrow marches (flow / direction / process).
  function arrowFlow(tl, target, at, opts) {
    var dur = o(opts, "duration", 2);
    tl.fromTo(target, { strokeDashoffset: 0 },
      { strokeDashoffset: -o(opts, "distance", 120), duration: dur, ease: "none" }, at);
    return tl;
  }
  // labelPop: callout label + leader line draw together.
  function labelPop(tl, label, at, opts) {
    if (opts && opts.line) drawOn(tl, opts.line, at, { duration: 0.35 });
    popIn(tl, label, at + 0.18, { from: 0.5, duration: 0.4 });
    return tl;
  }
  // alongPath: element travels an SVG path (MotionPath if loaded).
  function alongPath(tl, target, at, opts) {
    if (hasPlugin("MotionPathPlugin") && opts && opts.path) {
      tl.to(target, { motionPath: { path: opts.path, align: opts.path,
                      alignOrigin: [0.5, 0.5], autoRotate: !!opts.autoRotate },
                      duration: o(opts, "duration", 1.6), ease: EASE.move }, at);
    }
    return tl;
  }

  // ---- Camera / parallax --------------------------------------------------------
  // cameraPush: slow scale-in on scene wrapper (diagram beats, dread build).
  function cameraPush(tl, target, at, opts) {
    tl.fromTo(target, { scale: o(opts, "from", 1) },
      { scale: o(opts, "to", 1.1), duration: o(opts, "duration", DUR.camera),
        ease: EASE.camera, transformOrigin: o(opts, "origin", "50% 50%") }, at);
    return tl;
  }
  // cameraPan: slow drift across a wide scene.
  function cameraPan(tl, target, at, opts) {
    tl.fromTo(target, { x: o(opts, "fromX", 0), y: o(opts, "fromY", 0) },
      { x: o(opts, "toX", -120), y: o(opts, "toY", 0),
        duration: o(opts, "duration", DUR.camera), ease: EASE.camera }, at);
    return tl;
  }
  // parallax: layers move at depth factors during a camera move.
  // layers = [{el, depth}] depth 0.2 far … 1.3 foreground.
  function parallax(tl, layers, at, opts) {
    var dx = o(opts, "dx", -160), dy = o(opts, "dy", 0), dur = o(opts, "duration", DUR.camera);
    layers.forEach(function (l) {
      tl.to(l.el, { x: dx * l.depth, y: dy * l.depth, duration: dur, ease: EASE.camera }, at);
    });
    return tl;
  }

  // ---- Transitions --------------------------------------------------------------
  // whipPan: fast blur-feel pan out + in (location change). outEl/inEl wrappers.
  function whipPan(tl, outEl, inEl, at, opts) {
    var dir = o(opts, "dir", 1), d = o(opts, "duration", DUR.transition);
    tl.to(outEl, { x: -dir * 1920, duration: d, ease: EASE.whip }, at);
    tl.fromTo(inEl, { x: dir * 1920, opacity: 1 },
      { x: 0, duration: d, ease: EASE.whip }, at);
    tl.set(outEl, { opacity: 0 }, at + d);
    return tl;
  }
  // zoomThrough: dive into a detail, next scene scales in (object -> diagram).
  function zoomThrough(tl, outEl, inEl, at, opts) {
    var d = o(opts, "duration", 0.7);
    tl.to(outEl, { scale: o(opts, "scale", 2.6), opacity: 0, duration: d,
                   ease: "power2.in", transformOrigin: o(opts, "origin", "50% 50%") }, at);
    tl.fromTo(inEl, { scale: 0.82, opacity: 0 },
      { scale: 1, opacity: 1, duration: d * 0.8, ease: EASE.enter }, at + d * 0.45);
    return tl;
  }
  // irisReveal: circular mask opens (punchline / spotlight).
  function irisReveal(tl, target, at, opts) {
    var cx = o(opts, "cx", 50), cy = o(opts, "cy", 50);
    tl.fromTo(target, { clipPath: "circle(0% at " + cx + "% " + cy + "%)" },
      { clipPath: "circle(75% at " + cx + "% " + cy + "%)",
        duration: o(opts, "duration", 0.65), ease: EASE.move }, at);
    return tl;
  }
  // wipeReveal: straight wipe (diagram panel / before-after).
  function wipeReveal(tl, target, at, opts) {
    tl.fromTo(target, { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: o(opts, "duration", 0.6),
        ease: EASE.move }, at);
    return tl;
  }

  // ---- Particles / FX (seeded, seekable, capped) --------------------------------
  // ambientParticles: slow drifting dust/stars inside container. Build-time DOM,
  // tween-driven motion. Cap ~90 nodes for capture fps.
  function ambientParticles(tl, container, at, opts) {
    var count = Math.min(o(opts, "count", 60), 90);
    var rand = rng(o(opts, "seed", 42));
    var W = o(opts, "width", 1920), H = o(opts, "height", 1080);
    var dur = o(opts, "duration", 8);
    for (var i = 0; i < count; i++) {
      var d = document.createElement("div");
      var size = 3 + rand() * o(opts, "maxSize", 7);
      d.style.cssText = "position:absolute;border-radius:50%;pointer-events:none;" +
        "width:" + size + "px;height:" + size + "px;" +
        "left:" + (rand() * W) + "px;top:" + (rand() * H) + "px;" +
        "background:" + o(opts, "color", "rgba(255,255,255,0.5)") + ";";
      container.appendChild(d);
      var drift = 30 + rand() * 70, rise = 20 + rand() * 60;
      tl.fromTo(d, { x: 0, y: 0, opacity: 0.15 + rand() * 0.5 },
        { x: (rand() > 0.5 ? drift : -drift), y: -rise, opacity: 0.1,
          duration: dur, ease: EASE.ambient }, at);
    }
    return tl;
  }
  // confettiBurst: celebration pop from a point (payoff moments only).
  function confettiBurst(tl, container, at, opts) {
    var count = Math.min(o(opts, "count", 42), 60);
    var rand = rng(o(opts, "seed", 7));
    var colors = o(opts, "colors", ["#FF6B5E", "#FFC24B", "#7FD1B9", "#8FD8FF"]);
    var cx = o(opts, "cx", 960), cy = o(opts, "cy", 540);
    for (var i = 0; i < count; i++) {
      var d = document.createElement("div");
      var size = 8 + rand() * 10;
      d.style.cssText = "position:absolute;pointer-events:none;" +
        "width:" + size + "px;height:" + (size * 0.55) + "px;" +
        "left:" + cx + "px;top:" + cy + "px;opacity:0;" +
        "background:" + colors[i % colors.length] + ";";
      container.appendChild(d);
      var ang = rand() * Math.PI * 2, dist = 180 + rand() * 420;
      tl.fromTo(d, { x: 0, y: 0, opacity: 1, rotation: 0 },
        { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * 0.7 + 260,
          rotation: (rand() - 0.5) * 720, opacity: 0,
          duration: o(opts, "duration", 1.15), ease: "power2.out" }, at);
    }
    return tl;
  }
  // glowPulse: soft radial glow breathing behind subject (gradient, no blur filter).
  function glowPulse(tl, target, at, opts) {
    var dur = o(opts, "duration", 3.2);
    tl.fromTo(target, { opacity: o(opts, "from", 0.35), scale: 0.96, transformOrigin: "50% 50%" },
      { opacity: o(opts, "to", 0.75), scale: 1.05, duration: dur / 2,
        ease: EASE.ambient, yoyo: true,
        repeat: Math.max(1, Math.round(dur / 1.6) * 2 - 1) }, at);
    return tl;
  }

  // ---- Sound-synced helpers -------------------------------------------------------
  // onBeats: run a preset fn on each narration stress time (word timings).
  // fn(tl, time, index). Keeps motion locked to voice, not wall-clock guesses.
  function onBeats(tl, times, fn) {
    times.forEach(function (t, i) { fn(tl, t, i); });
    return tl;
  }
  // silenceBeat: tiny scale-down + hold before a twist (visual breath).
  function silenceBeat(tl, target, at, opts) {
    tl.to(target, { scale: 0.985, duration: 0.25, ease: EASE.move,
                    transformOrigin: "50% 50%" }, at);
    tl.to(target, { scale: 1, duration: 0.3, ease: EASE.popSoft },
          at + o(opts, "hold", 0.45));
    return tl;
  }

  // ---- Effects v2 (2026-12-15): light, sparkle, grounding, film finish ----
  // lightRays: rotating god-ray fan behind a hero element. Builds SVG rays in
  // container, slow rotation + opacity breathing. Seek-safe.
  function lightRays(tl, container, at, opts) {
    var host = typeof container === "string" ? document.querySelector(container) : container;
    if (!host) return tl;
    var rays = o(opts, "rays", 12), color = o(opts, "color", "#FFE9B8");
    var svg = '<svg viewBox="-500 -500 1000 1000" style="position:absolute;left:50%;top:50%;' +
      'width:150vmax;height:150vmax;transform:translate(-50%,-50%);pointer-events:none">';
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2, w = 0.055;
      svg += '<path d="M0 0 L' + (Math.cos(a - w) * 500).toFixed(0) + ' ' +
        (Math.sin(a - w) * 500).toFixed(0) + ' L' + (Math.cos(a + w) * 500).toFixed(0) + ' ' +
        (Math.sin(a + w) * 500).toFixed(0) + 'Z" fill="' + color + '" opacity="0.16"/>';
    }
    var wrap = document.createElement("div");
    wrap.className = "fx-rays"; wrap.innerHTML = svg + "</svg>";
    wrap.style.cssText = "position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:0";
    host.appendChild(wrap);
    var dur = o(opts, "duration", 8);
    tl.to(wrap, { opacity: o(opts, "opacity", 0.85), duration: 1.4, ease: "sine.out" }, at);
    tl.fromTo(wrap.firstChild, { rotation: 0 },
      { rotation: o(opts, "spin", 24), duration: dur, ease: "none",
        transformOrigin: "50% 50%" }, at);
    return tl;
  }
  // sparkleBurst: 4-point star sparkles pop around a point (celebration/magic).
  function sparkleBurst(tl, container, at, opts) {
    var host = typeof container === "string" ? document.querySelector(container) : container;
    if (!host) return tl;
    var r = rng(o(opts, "seed", 11)), n = o(opts, "count", 16);
    var cx = o(opts, "x", 50), cy = o(opts, "y", 45), spread = o(opts, "spread", 26);
    for (var i = 0; i < n; i++) {
      var s = document.createElement("div");
      var size = 14 + r() * 30;
      s.innerHTML = '<svg viewBox="0 0 40 40" width="100%" height="100%">' +
        '<path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16Z" fill="' +
        o(opts, "color", "#FFD06B") + '"/></svg>';
      s.style.cssText = "position:absolute;pointer-events:none;opacity:0;" +
        "left:" + (cx + (r() - 0.5) * 2 * spread).toFixed(1) + "%;" +
        "top:" + (cy + (r() - 0.5) * 2 * spread * 0.7).toFixed(1) + "%;" +
        "width:" + size.toFixed(0) + "px;height:" + size.toFixed(0) + "px";
      host.appendChild(s);
      var t0 = at + r() * 0.5;
      tl.fromTo(s, { scale: 0, rotation: -40, opacity: 0 },
        { scale: 1, rotation: 25, opacity: 1, duration: 0.32, ease: "back.out(2)" }, t0);
      tl.to(s, { scale: 0, opacity: 0, rotation: 70, duration: 0.4, ease: "power2.in" }, t0 + 0.55);
    }
    return tl;
  }
  // shadowBlob: soft ellipse that tracks a jumping/floating element's height.
  // Pair with jump tweens: call with same at; opts.height = jump px.
  function shadowBlob(tl, target, at, opts) {
    var h = o(opts, "height", 70);
    tl.to(target, { scaleX: 1 - h / 260, opacity: 0.1, transformOrigin: "50% 50%",
                    duration: 0.34, ease: "power2.out" }, at + 0.14);
    tl.to(target, { scaleX: 1.06, opacity: 0.26, duration: 0.3, ease: "power2.in" }, at + 0.52);
    tl.to(target, { scaleX: 1, opacity: 0.22, duration: 0.4, ease: "sine.out" }, at + 0.84);
    return tl;
  }
  // filmFinish: vignette + subtle grain overlay (static seeded noise via SVG
  // feTurbulence, animated by stepping background-position — deterministic).
  // This is the cheapest "not a slide deck" upgrade: unifies flat shapes.
  function filmFinish(container, opts) {
    var host = typeof container === "string" ? document.querySelector(container) : container;
    if (!host) return null;
    var d = document.createElement("div");
    d.className = "fx-film";
    d.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:60;" +
      "background:radial-gradient(ellipse at 50% 46%, transparent 58%, rgba(20,12,36," +
      o(opts, "vignette", 0.34) + ") 100%)";
    var g = document.createElement("div");
    g.style.cssText = "position:absolute;inset:-60px;pointer-events:none;opacity:" +
      o(opts, "grain", 0.055) + ";mix-blend-mode:overlay";
    g.innerHTML = '<svg width="100%" height="100%"><filter id="fx-grain">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>' +
      '<feColorMatrix type="saturate" values="0"/></filter>' +
      '<rect width="100%" height="100%" filter="url(#fx-grain)"/></svg>';
    d.appendChild(g); host.appendChild(d);
    return d;
  }
  // depthBlur: set foreground layer soft (static blur = cheap depth cue).
  function depthBlur(target, px) {
    var els = typeof target === "string" ? document.querySelectorAll(target) : [target];
    els.forEach(function (el) { el.style.filter = "blur(" + (px || 6) + "px)"; });
  }

  // ---- Emotion / weight / material profiles (2026-12-16) -------------------
  // Principles adapted in our own words from the LottieFiles
  // motion-design-skill (MIT; eval: repo-eval-2026-12-16/REPORT.md):
  // how a thing moves should match what it is and what the viewer should
  // feel. UI durations there are scaled up to explainer-video timing here.
  // EMOTION: feeling -> path shape + easing family + tempo.
  var EMOTION = {
    joy:       { ease: EASE.pop,       path: "arc",      durationScale: 0.9,  overshoot: 0.12 },
    wonder:    { ease: EASE.ambient,   path: "arc",      durationScale: 1.35, overshoot: 0.03 },
    curiosity: { ease: EASE.enter,     path: "arc",      durationScale: 1.0,  overshoot: 0.06 },
    urgency:   { ease: "power4.out",   path: "straight", durationScale: 0.6,  overshoot: 0.0 },
    shock:     { ease: "power4.out",   path: "straight", durationScale: 0.5,  overshoot: 0.18 },
    dread:     { ease: EASE.camera,    path: "straight", durationScale: 1.7,  overshoot: 0.0 },
    calm:      { ease: EASE.ambient,   path: "drift",    durationScale: 1.5,  overshoot: 0.0 },
    sadness:   { ease: "power1.out",   path: "sink",     durationScale: 1.6,  overshoot: 0.0 }
  };
  // WEIGHT: heavier = slower to start/stop, less (or no) overshoot,
  // smaller squash. A jet must never bounce like Toki.
  var WEIGHT = {
    feather: { durationScale: 0.7,  overshoot: 0.18, squash: 0.16, ease: EASE.pop },
    light:   { durationScale: 0.85, overshoot: 0.12, squash: 0.12, ease: EASE.pop },
    medium:  { durationScale: 1.0,  overshoot: 0.06, squash: 0.08, ease: EASE.popSoft },
    heavy:   { durationScale: 1.45, overshoot: 0.0,  squash: 0.04, ease: "power2.out" },
    massive: { durationScale: 1.9,  overshoot: 0.0,  squash: 0.015, ease: "power2.out" }
  };
  // MATERIAL: what it is made of bends the same move again.
  var MATERIAL = {
    rubber: { durationScale: 0.9,  overshoot: 0.16, ease: EASE.pop },
    paper:  { durationScale: 1.1,  overshoot: 0.04, ease: EASE.ambient },
    fluid:  { durationScale: 1.5,  overshoot: 0.02, ease: EASE.ambient },
    glass:  { durationScale: 1.0,  overshoot: 0.0,  ease: "power3.out" },
    metal:  { durationScale: 1.2,  overshoot: 0.0,  ease: "power3.out" },
    stone:  { durationScale: 1.6,  overshoot: 0.0,  ease: "power2.out" }
  };
  // motionProfile({emotion, weight, material}) -> merged move character.
  // Precedence for ease/overshoot: material > weight > emotion (what it IS
  // beats how it feels); durationScale multiplies across all three.
  function motionProfile(opts) {
    opts = opts || {};
    var e = EMOTION[opts.emotion] || {}, w = WEIGHT[opts.weight] || {},
        m = MATERIAL[opts.material] || {};
    return {
      ease: m.ease || w.ease || e.ease || EASE.enter,
      path: e.path || "arc",
      durationScale: (e.durationScale || 1) * (w.durationScale || 1) * (m.durationScale || 1),
      overshoot: m.overshoot !== undefined ? m.overshoot
               : w.overshoot !== undefined ? w.overshoot
               : e.overshoot !== undefined ? e.overshoot : 0.06,
      squash: w.squash !== undefined ? w.squash : 0.08
    };
  }
  // enterWith: entrance shaped by emotion/weight/material instead of one
  // house pop for everything. Arc path rises with a slight rotation;
  // straight/sink/drift stay on axis. Overshoot scales the pop amount.
  function enterWith(tl, target, at, opts) {
    var p = motionProfile(opts);
    var dur = o(opts, "duration", DUR.enter) * p.durationScale;
    var from = { scale: 1 - 0.4 * (0.4 + p.overshoot * 4), opacity: 0,
                 transformOrigin: "50% 50%" };
    if (p.path === "arc") { from.y = o(opts, "distance", 70); from.rotation = -3; }
    else if (p.path === "sink") { from.y = -o(opts, "distance", 50); }
    else if (p.path === "straight") { from.x = o(opts, "distance", 160); }
    tl.fromTo(target, from,
      { scale: 1, opacity: 1, x: 0, y: 0, rotation: 0, duration: dur, ease: p.ease }, at);
    return tl;
  }
  // counterMotion: ambient layer drifts opposite the hero move at 20-30%
  // of its travel — depth without stealing focus. Hero dx/dy in px.
  function counterMotion(tl, targets, at, opts) {
    var ratio = o(opts, "ratio", 0.25);
    tl.to(targets, { x: -o(opts, "dx", 160) * ratio, y: -o(opts, "dy", 0) * ratio,
                     duration: o(opts, "duration", DUR.camera), ease: EASE.camera }, at);
    return tl;
  }
  // thirdRule: at any moment at most ~1/3 of visible elements should be in
  // deliberate motion (ambient drift does not count). Planning/QA check:
  // Motion.thirdRule(moving, total) -> {ok, max, moving, total}.
  function thirdRule(moving, total) {
    var max = Math.max(1, Math.ceil(total / 3));
    return { ok: moving <= max, max: max, moving: moving, total: total };
  }

  global.Motion = {
    EASE: EASE, DUR: DUR, STAGGER: STAGGER,
    EMOTION: EMOTION, WEIGHT: WEIGHT, MATERIAL: MATERIAL,
    motionProfile: motionProfile, enterWith: enterWith,
    counterMotion: counterMotion, thirdRule: thirdRule,
    popIn: popIn, riseIn: riseIn, dropIn: dropIn, slideIn: slideIn, fadeIn: fadeIn,
    staggerIn: staggerIn, popOut: popOut, slideOut: slideOut, fadeOut: fadeOut,
    pulse: pulse, wiggle: wiggle, shake: shake, landSquash: landSquash, jump: jump,
    sway: sway, float: float, ringPulse: ringPulse,
    splitWords: splitWords, kineticWords: kineticWords,
    highlightSweep: highlightSweep, countUp: countUp,
    drawOn: drawOn, morphTo: morphTo, barGrow: barGrow, arrowFlow: arrowFlow,
    labelPop: labelPop, alongPath: alongPath,
    cameraPush: cameraPush, cameraPan: cameraPan, parallax: parallax,
    whipPan: whipPan, zoomThrough: zoomThrough, irisReveal: irisReveal,
    wipeReveal: wipeReveal,
    ambientParticles: ambientParticles, confettiBurst: confettiBurst,
    glowPulse: glowPulse, onBeats: onBeats, silenceBeat: silenceBeat,
    lightRays: lightRays, sparkleBurst: sparkleBurst, shadowBlob: shadowBlob,
    filmFinish: filmFinish, depthBlur: depthBlur
  };
})(typeof window !== "undefined" ? window : globalThis);
