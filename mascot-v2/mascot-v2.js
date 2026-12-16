// Toki v2 helpers — pose library + acting (2026-12-15).
// Superset of v1 Mascot API (expression/mouth/lipSync/bob/wave/point/think/blink)
// plus pose(tl,name,at,hold), lookAt, walk, celebrate, shrug, explain.
// All tweens seekable (no clocks/rAF) for HyperFrames frame-seeking.
// Arm rotation sign convention (v1 rig): arm-right negative = raise outward/up,
// arm-left positive = raise outward/up. Neutral arms hang down (rotation 0).
(function (global) {
  "use strict";
  var EXPRESSIONS = ["neutral", "happy", "surprised", "thinking", "worried"];
  var MOUTHS = ["A", "B", "C", "D", "E", "F", "G", "H", "X"];

  function expression(tl, name, at) {
    if (EXPRESSIONS.indexOf(name) < 0) throw new Error("unknown expression: " + name);
    EXPRESSIONS.forEach(function (e) {
      tl.set('.expr-eyes[data-expr="' + e + '"]',
             { display: e === name ? "block" : "none" }, at);
    });
    return tl;
  }
  function mouth(tl, shape, at) {
    if (MOUTHS.indexOf(shape) < 0) throw new Error("unknown mouth shape: " + shape);
    MOUTHS.forEach(function (m) {
      tl.set("#mouth-" + m, { display: m === shape ? "block" : "none" }, at);
    });
    return tl;
  }
  function lipSync(tl, cues, offset) {
    offset = offset || 0;
    cues.forEach(function (cue) { mouth(tl, cue.value, offset + cue.start); });
    return tl;
  }

  // ---- idle life: breathing bob + antenna/scarf secondary lag ----
  function bob(tl, start, duration) {
    var rep = Math.max(0, Math.floor(duration / 0.8) - 1); // total <= duration
    tl.to("#mascot-root", { y: -10, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    tl.to("#ground-shadow", { scaleX: 0.94, opacity: 0.18, transformOrigin: "50% 50%",
                              duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    tl.to("#antenna", { rotation: 6, svgOrigin: "320 118", duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.12);
    tl.to("#scarf-tail", { rotation: 4, svgOrigin: "428 452", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.2);
    tl.to("#antenna-glow", { opacity: 0.45, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    return tl;
  }

  // ---- gaze: move irises toward a point (dx,dy in rig px, clamped feel) ----
  function lookAt(tl, dx, dy, at, dur) {
    tl.to(".iris", { x: dx, y: dy, duration: dur || 0.28, ease: "power3.out" }, at);
    tl.to("#head-group", { rotation: dx * 0.12, svgOrigin: "320 420", x: dx * 0.35, duration: (dur || 0.28) + 0.15,
                           ease: "power2.out" }, at);
    return tl;
  }

  function blink(tl, times) { // squash whole eye-ball (lid close), any expression
    times.forEach(function (t) {
      tl.to(".eye-ball", { scaleY: 0.08, duration: 0.055, ease: "power2.in" }, t);
      tl.to(".eye-ball", { scaleY: 1, duration: 0.1, ease: "power2.out" }, t + 0.065);
    });
    return tl;
  }

  // ---- POSE LIBRARY ----
  // Each pose: anticipation -> settle with overshoot, hold, optional auto-return.
  // pose(tl, "present", at, holdSeconds) — returns at at+hold if hold given.
  var POSES = {
    idle:      { armL: 0,    armR: 0,    head: 0,  lean: 0,  expr: "neutral" },
    present:   { armL: 18,   armR: -96,  head: 5,  lean: 3,  expr: "neutral" },  // point at diagram (right)
    presentL:  { armL: 96,   armR: -18,  head: -5, lean: -3, expr: "neutral" },
    explain:   { armL: 58,   armR: -58,  head: 0,  lean: 0,  expr: "neutral" },  // both hands open
    think:     { armL: 122,  armR: -14,  head: -7, lean: -2, expr: "thinking" },
    surprised: { armL: 148,  armR: -148, head: 0,  lean: 0,  expr: "surprised" },
    celebrate: { armL: 162,  armR: -162, head: 0,  lean: 0,  expr: "happy" },
    shrug:     { armL: 74,   armR: -74,  head: 6,  lean: 0,  expr: "worried" },
    worried:   { armL: 26,   armR: -26,  head: -4, lean: -2, expr: "worried" },
    wave:      { armL: 10,   armR: -140, head: 4,  lean: 2,  expr: "happy" }
  };

  function pose(tl, name, at, hold) {
    var p = POSES[name];
    if (!p) throw new Error("unknown pose: " + name);
    // anticipation dip then overshoot settle (12 principles, seek-safe)
    tl.to("#mascot-root", { scaleY: 0.965, svgOrigin: "320 740",
                            duration: 0.12, ease: "power2.in" }, at);
    tl.to("#arm-left",  { rotation: p.armL, svgOrigin: "196 478", duration: 0.42, ease: "back.out(1.5)" }, at + 0.1);
    tl.to("#arm-right", { rotation: p.armR, svgOrigin: "444 478", duration: 0.42, ease: "back.out(1.5)" }, at + 0.14);
    tl.to("#head-group", { rotation: p.head, svgOrigin: "320 420", duration: 0.45, ease: "back.out(1.2)" }, at + 0.12);
    tl.to("#mascot-root", { rotation: p.lean, scaleY: 1.02, svgOrigin: "320 740",
                            duration: 0.3, ease: "power2.out" }, at + 0.12);
    tl.to("#mascot-root", { scaleY: 1, duration: 0.25, ease: "sine.out" }, at + 0.45);
    tl.to("#antenna", { rotation: -p.lean * 2.2, svgOrigin: "320 118", duration: 0.5, ease: "elastic.out(1,0.45)" }, at + 0.2);
    tl.to("#scarf-tail", { rotation: -p.lean * 1.6, svgOrigin: "428 452", duration: 0.55, ease: "elastic.out(1,0.5)" }, at + 0.24);
    if (p.expr) expression(tl, p.expr, at + 0.1);
    if (hold) { // ease back to idle after hold
      var t = at + hold;
      tl.to("#arm-left",  { rotation: 0, svgOrigin: "196 478", duration: 0.45, ease: "power2.inOut" }, t);
      tl.to("#arm-right", { rotation: 0, svgOrigin: "444 478", duration: 0.45, ease: "power2.inOut" }, t + 0.04);
      tl.to("#head-group", { rotation: 0, svgOrigin: "320 420", duration: 0.45, ease: "power2.inOut" }, t);
      tl.to("#mascot-root", { rotation: 0, duration: 0.45, ease: "power2.inOut" }, t);
      expression(tl, "neutral", t + 0.1);
    }
    return tl;
  }

  // explain-beat: alternating open-hand gestures synced to speech beats
  function explainBeats(tl, times) {
    times.forEach(function (t, i) {
      var left = i % 2 === 0;
      tl.to(left ? "#arm-left" : "#arm-right",
            { rotation: left ? 72 : -72, svgOrigin: left ? "196 478" : "444 478", duration: 0.3, ease: "back.out(1.6)" }, t);
      tl.to(left ? "#arm-right" : "#arm-left",
            { rotation: left ? -34 : 34, svgOrigin: left ? "444 478" : "196 478", duration: 0.3, ease: "power2.out" }, t);
      tl.to("#head-group", { rotation: left ? -3.5 : 3.5, svgOrigin: "320 420", duration: 0.35, ease: "sine.inOut" }, t);
      tl.to("#mascot-root", { y: -7, duration: 0.18, ease: "power2.out" }, t);
      tl.to("#mascot-root", { y: 0, duration: 0.24, ease: "sine.in" }, t + 0.2);
    });
    return tl;
  }

  // walk-in-place / walk cycle: legs swing, arms counter-swing, body bob,
  // shadow pulses. Move the wrapper x separately for travel.
  function walk(tl, at, duration) {
    var steps = Math.max(2, Math.round(duration / 0.42));
    var rep = steps - 1;
    tl.to("#leg-left",  { rotation: 17, svgOrigin: "272 600", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#leg-right", { rotation: -17, svgOrigin: "368 600", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#arm-left",  { rotation: -20, svgOrigin: "196 478", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#arm-right", { rotation: 20, svgOrigin: "444 478", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#mascot-root", { y: -13, duration: 0.21, ease: "sine.out", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#scarf-tail", { rotation: 9, svgOrigin: "428 452", duration: 0.42, ease: "sine.inOut", yoyo: true, repeat: rep }, at + 0.1);
    var end = at + duration;
    [["#leg-left","272 600"],["#leg-right","368 600"],
     ["#arm-left","196 478"],["#arm-right","444 478"]].forEach(function (pair) {
      tl.to(pair[0], { rotation: 0, svgOrigin: pair[1], duration: 0.3, ease: "power2.out" }, end);
    });
    tl.to("#mascot-root", { y: 0, duration: 0.3 }, end);
    return tl;
  }

  function jump(tl, at, height) {
    height = height || 70;
    tl.to("#mascot-root", { scaleY: 0.88, svgOrigin: "320 740", duration: 0.14, ease: "power2.in" }, at);
    tl.to("#mascot-root", { y: -height, scaleY: 1.06, duration: 0.34, ease: "power2.out" }, at + 0.14);
    tl.to("#ground-shadow", { scaleX: 0.62, opacity: 0.1, transformOrigin: "50% 50%", duration: 0.34 }, at + 0.14);
    tl.to("#mascot-root", { y: 0, scaleY: 0.9, duration: 0.3, ease: "power2.in" }, at + 0.52);
    tl.to("#ground-shadow", { scaleX: 1.08, opacity: 0.24, duration: 0.3 }, at + 0.52);
    tl.to("#mascot-root", { scaleY: 1, duration: 0.4, ease: "elastic.out(1,0.4)" }, at + 0.84);
    tl.to("#ground-shadow", { scaleX: 1, opacity: 0.22, duration: 0.4 }, at + 0.84);
    tl.to("#antenna", { rotation: 14, svgOrigin: "320 118", duration: 0.6, ease: "elastic.out(1,0.35)" }, at + 0.5);
    tl.to("#scarf-tail", { rotation: 16, svgOrigin: "428 452", duration: 0.7, ease: "elastic.out(1,0.4)" }, at + 0.55);
    return tl;
  }

  // v1-compatible shorthands
  function wave(tl, at) {
    pose(tl, "wave", at);
    tl.to("#arm-right", { rotation: -118, svgOrigin: "444 478", duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 3 }, at + 0.55);
    tl.to("#arm-right", { rotation: 0, svgOrigin: "444 478", duration: 0.4, ease: "power2.inOut" }, at + 1.45);
    tl.to("#arm-left", { rotation: 0, svgOrigin: "196 478", duration: 0.4 }, at + 1.45);
    tl.to("#head-group", { rotation: 0, svgOrigin: "320 420", duration: 0.4 }, at + 1.45);
    tl.to("#mascot-root", { rotation: 0, duration: 0.4 }, at + 1.45);
    expression(tl, "neutral", at + 1.55);
    return tl;
  }
  function point(tl, at, side) { return pose(tl, side === "left" ? "presentL" : "present", at, 1.4); }
  function think(tl, at) { return pose(tl, "think", at, 1.9); }

  global.Mascot = { EXPRESSIONS: EXPRESSIONS, MOUTHS: MOUTHS, POSES: POSES,
    expression: expression, mouth: mouth, lipSync: lipSync, bob: bob,
    blink: blink, lookAt: lookAt, pose: pose, explainBeats: explainBeats,
    walk: walk, jump: jump, wave: wave, point: point, think: think };
})(typeof window !== "undefined" ? window : globalThis);
