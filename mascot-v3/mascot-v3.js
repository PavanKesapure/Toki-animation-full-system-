// Toki v3 helpers — pose library + acting (2026-12-15).
// API-compatible superset of mascot-v2.js: same Mascot global, same method
// names/signatures, same rig ids/coords. New in v3:
//   - 10 expressions (adds celebrating, sad, determined, dizzy, relieved)
//     with per-expression blush intensity
//   - 17 poses (adds pointUp, hold, thumbsUp, sad, determined, dizzy,
//     relieved, bow; presentR alias) using two-bone arms (forearm bend)
//   - hand swaps (point / thumbs-up), #held-object toggle, grain()
//   - blink uses bbox transformOrigin (v2 relied on inline style origin)
// All tweens seekable (no clocks/rAF/callbacks) for HyperFrames frame-seeking.
// Rotation signs: arm-left + = raise outward/up, arm-right - = raise
// outward/up. Forearm-left - = bend hand inward/across body, + = fold hand
// up beside head; forearm-right is the mirror. Neutral arms hang down.
(function (global) {
  "use strict";
  var EXPRESSIONS = ["neutral", "happy", "surprised", "thinking", "worried",
                     "celebrating", "sad", "determined", "dizzy", "relieved"];
  var MOUTHS = ["A", "B", "C", "D", "E", "F", "G", "H", "X"];
  var BLUSH = { neutral: .75, happy: 1, celebrating: 1, surprised: .55,
                thinking: .5, worried: .45, sad: .3, determined: .6,
                dizzy: .8, relieved: .9 };
  var ARM_L = "196 478", ARM_R = "444 478";
  var FORE_L = "124 548", FORE_R = "516 548";
  var HEAD = "320 420", ROOT = "320 740", ANT = "320 118", SCARF = "428 452";

  function expression(tl, name, at, opts) {
    if (EXPRESSIONS.indexOf(name) < 0) throw new Error("unknown expression: " + name);
    EXPRESSIONS.forEach(function (e) {
      tl.set('.expr-eyes[data-expr="' + e + '"]',
             { display: e === name ? "block" : "none" }, at);
    });
    tl.to("#blush-left, #blush-right",
          { opacity: BLUSH[name], duration: 0.25, ease: "sine.out" }, at);
    if (opts && opts.mouth) mouth(tl, opts.mouth, at);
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
  // optional paper-grain texture over head+torso (off by default; render cost)
  function grain(tl, on, at) {
    tl.set("#tk-grain", { display: on ? "block" : "none" }, at);
    return tl;
  }
  function heldObject(tl, on, at) {
    tl.set("#held-object", { display: on ? "block" : "none" }, at);
    return tl;
  }
  function hands(tl, left, right, at) { // left/right: normal|point|thumbs(right)
    tl.set("#hand-left", { display: left === "normal" ? "block" : "none" }, at);
    tl.set("#hand-left-point", { display: left === "point" ? "block" : "none" }, at);
    tl.set("#hand-right", { display: right === "normal" ? "block" : "none" }, at);
    tl.set("#hand-right-point", { display: right === "point" ? "block" : "none" }, at);
    tl.set("#hand-right-thumbs", { display: right === "thumbs" ? "block" : "none" }, at);
    return tl;
  }

  // ---- idle life: breathing bob + antenna/scarf/fringe secondary lag ----
  function bob(tl, start, duration) {
    var rep = Math.max(0, Math.floor(duration / 0.8) - 1); // total <= duration
    tl.to("#mascot-root", { y: -10, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    tl.to("#ground-shadow", { scaleX: 0.94, opacity: 0.9, transformOrigin: "50% 50%",
                              duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    tl.to("#antenna", { rotation: 6, svgOrigin: ANT, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.12);
    tl.to("#antenna-glow", { opacity: 0.38, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start);
    tl.to("#antenna-glow2", { opacity: 0.48, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.08);
    tl.to("#scarf-tail", { rotation: 4, svgOrigin: SCARF, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.2);
    tl.to("#scarf-fringe", { rotation: 7, svgOrigin: "430 600", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep }, start + 0.32);
    return tl;
  }

  // ---- gaze: irises + head follow, clamped so irises stay in sclera ----
  function lookAt(tl, dx, dy, at, dur) {
    dx = Math.max(-14, Math.min(14, dx));
    dy = Math.max(-10, Math.min(10, dy));
    tl.to(".iris", { x: dx, y: dy, duration: dur || 0.28, ease: "power3.out" }, at);
    tl.to("#head-group", { rotation: dx * 0.14, svgOrigin: HEAD, x: dx * 0.4,
                           y: dy * 0.5, duration: (dur || 0.28) + 0.15,
                           ease: "power2.out" }, at);
    return tl;
  }

  function blink(tl, times) { // squash whole eye-ball (lid close), any expression
    times.forEach(function (t) {
      tl.to(".eye-ball", { scaleY: 0.08, transformOrigin: "50% 50%",
                           duration: 0.055, ease: "power2.in" }, t);
      tl.to(".eye-ball", { scaleY: 1, transformOrigin: "50% 50%",
                           duration: 0.1, ease: "power2.out" }, t + 0.065);
    });
    return tl;
  }

  // ---- POSE LIBRARY ----
  // armL/armR = shoulder, foreL/foreR = elbow bend, head/lean degrees,
  // y = root droop(+)/lift(-), handL/handR swaps, fx = special acting.
  var POSES = {
    idle:       { armL: 2,    foreL: -4,   armR: -2,   foreR: 4,    head: 0,  lean: 0,  expr: "neutral" },
    present:    { armL: 14,   foreL: -18,  armR: -80,  foreR: -6,  head: 5,  lean: 3,  expr: "neutral" },
    presentL:   { armL: 80,   foreL: 6,   armR: -14,  foreR: 18,   head: -5, lean: -3, expr: "neutral" },
    explain:    { armL: 88,   foreL: -80,  armR: -88,  foreR: 80,   head: 0,  lean: 0,  expr: "neutral" },
    pointUp:    { armL: 12,   foreL: -16,  armR: -118, foreR: -54,  head: -4, lean: 2,  expr: "happy", handR: "point" },
    think:      { armL: 116,  foreL: -160, armR: -12,  foreR: 30,   head: -7, lean: -2, expr: "thinking" },
    shrug:      { armL: 26,   foreL: 118,  armR: -26,  foreR: -118, head: 7,  lean: 0,  expr: "worried", y: -4 },
    celebrate:  { armL: 124,  foreL: 12,   armR: -124, foreR: -12,  head: 0,  lean: 0,  expr: "celebrating", fx: "jump" },
    worried:    { armL: 78,   foreL: 128,  armR: -78,  foreR: -128, head: -3, lean: -2, expr: "worried" },
    wave:       { armL: 8,    foreL: -10,  armR: -112, foreR: -50,  head: 4,  lean: 2,  expr: "happy" },
    hold:       { armL: -14,  foreL: -80,  armR: 14,   foreR: 80,   head: 3,  lean: 0,  expr: "happy", fx: "hold" },
    thumbsUp:   { armL: 10,   foreL: -14,  armR: 14,   foreR: 96,   head: 4,  lean: 2,  expr: "happy", handR: "thumbs" },
    surprised:  { armL: 118,  foreL: 32,   armR: -118, foreR: -32,  head: 0,  lean: 0,  expr: "surprised", fx: "hop" },
    sad:        { armL: -8,   foreL: 4,    armR: 8,    foreR: -4,   head: 9,  lean: -2, expr: "sad", y: 9 },
    determined: { armL: 34,   foreL: -120, armR: -34,  foreR: 120,  head: -3, lean: 3,  expr: "determined", y: 3 },
    dizzy:      { armL: 48,   foreL: 20,   armR: -48,  foreR: -20,  head: 10, lean: 4,  expr: "dizzy", fx: "dizzy" },
    relieved:   { armL: -4,   foreL: -16,  armR: 4,    foreR: 16,   head: 6,  lean: -1, expr: "relieved", y: 5 },
    bow:        { armL: -26,  foreL: -8,   armR: 26,   foreR: 8,    head: 17, lean: 5,  expr: "happy", y: 12 }
  };
  POSES.presentR = POSES.present;

  function applyPose(tl, p, at, dur, ease) {
    tl.to("#arm-left",     { rotation: p.armL,  svgOrigin: ARM_L,  duration: dur, ease: ease }, at);
    tl.to("#arm-right",    { rotation: p.armR,  svgOrigin: ARM_R,  duration: dur, ease: ease }, at + 0.04);
    tl.to("#forearm-left", { rotation: p.foreL, svgOrigin: FORE_L, duration: dur, ease: ease }, at + 0.08);
    tl.to("#forearm-right",{ rotation: p.foreR, svgOrigin: FORE_R, duration: dur, ease: ease }, at + 0.12);
    tl.to("#head-group",   { rotation: p.head,  svgOrigin: HEAD,   duration: dur + 0.03, ease: ease }, at + 0.02);
  }

  // pose(tl, "present", at, holdSeconds) — anticipation dip, overshoot
  // settle, secondary lag; auto-returns to idle at at+hold if hold given.
  function pose(tl, name, at, hold) {
    var p = POSES[name];
    if (!p) throw new Error("unknown pose: " + name);
    var jumping = p.fx === "jump" || p.fx === "hop";
    if (!jumping) {
      tl.to("#mascot-root", { scaleY: 0.965, svgOrigin: ROOT,
                              duration: 0.12, ease: "power2.in" }, at);
      tl.to("#mascot-root", { rotation: p.lean, y: p.y || 0, scaleY: 1.02,
                              svgOrigin: ROOT, duration: 0.3, ease: "power2.out" }, at + 0.12);
      tl.to("#mascot-root", { scaleY: 1, duration: 0.25, ease: "sine.out" }, at + 0.45);
    }
    applyPose(tl, p, at + 0.1, 0.42, "back.out(1.5)");
    tl.to("#antenna", { rotation: -p.lean * 2.4 - p.head * 0.7, svgOrigin: ANT,
                        duration: 0.55, ease: "elastic.out(1,0.42)" }, at + 0.2);
    tl.to("#scarf-tail", { rotation: -p.lean * 1.7, svgOrigin: SCARF,
                           duration: 0.6, ease: "elastic.out(1,0.48)" }, at + 0.24);
    tl.to("#scarf-fringe", { rotation: -p.lean * 2.6, svgOrigin: "430 600",
                             duration: 0.65, ease: "elastic.out(1,0.4)" }, at + 0.3);
    hands(tl, p.handL || "normal", p.handR || "normal", at + 0.1);
    heldObject(tl, p.fx === "hold", at + 0.1);
    if (p.expr) expression(tl, p.expr, at + 0.1);
    if (p.fx === "jump") jump(tl, at + 0.12, 78);
    if (p.fx === "hop") {
      tl.to("#mascot-root", { y: -30, scaleY: 1.05, svgOrigin: ROOT, duration: 0.16, ease: "power2.out" }, at + 0.08);
      tl.to("#mascot-root", { y: 0, scaleY: 0.94, duration: 0.18, ease: "power2.in" }, at + 0.26);
      tl.to("#mascot-root", { scaleY: 1, duration: 0.35, ease: "elastic.out(1,0.4)" }, at + 0.46);
      tl.to("#ground-shadow", { scaleX: 0.78, opacity: 0.8, transformOrigin: "50% 50%", duration: 0.16 }, at + 0.08);
      tl.to("#ground-shadow", { scaleX: 1, opacity: 1, duration: 0.3 }, at + 0.3);
    }
    if (p.fx === "dizzy") { // sway + orbiting stars, finite + seek-safe
      tl.to("#head-group", { rotation: -9, svgOrigin: HEAD, duration: 0.5,
                             ease: "sine.inOut", yoyo: true, repeat: 3 }, at + 0.55);
      tl.to("#mascot-root", { rotation: -4, svgOrigin: ROOT, duration: 0.5,
                             ease: "sine.inOut", yoyo: true, repeat: 3 }, at + 0.55);
      tl.to("#dizzy-stars", { rotation: 360, svgOrigin: "320 150", duration: 1.6,
                              ease: "none" }, at + 0.15);
      tl.to("#antenna", { rotation: 16, svgOrigin: ANT, duration: 0.5,
                          ease: "sine.inOut", yoyo: true, repeat: 3 }, at + 0.65);
    }
    if (hold) { // ease back to idle after hold
      var t = at + hold, idle = POSES.idle;
      applyPose(tl, idle, t, 0.45, "power2.inOut");
      tl.to("#mascot-root", { rotation: 0, y: 0, scaleY: 1, svgOrigin: ROOT,
                              duration: 0.45, ease: "power2.inOut" }, t);
      tl.to("#antenna", { rotation: 0, svgOrigin: ANT, duration: 0.5, ease: "elastic.out(1,0.5)" }, t + 0.1);
      tl.to("#scarf-tail", { rotation: 0, svgOrigin: SCARF, duration: 0.55, ease: "elastic.out(1,0.5)" }, t + 0.14);
      hands(tl, "normal", "normal", t + 0.15);
      heldObject(tl, false, t + 0.15);
      expression(tl, "neutral", t + 0.1);
    }
    return tl;
  }

  // explain-beat: alternating open-hand gestures synced to speech beats
  function explainBeats(tl, times) {
    times.forEach(function (t, i) {
      var left = i % 2 === 0;
      tl.to(left ? "#arm-left" : "#arm-right",
            { rotation: left ? 62 : -62, svgOrigin: left ? ARM_L : ARM_R, duration: 0.3, ease: "back.out(1.6)" }, t);
      tl.to(left ? "#forearm-left" : "#forearm-right",
            { rotation: left ? -30 : 30, svgOrigin: left ? FORE_L : FORE_R, duration: 0.3, ease: "back.out(1.6)" }, t + 0.04);
      tl.to(left ? "#arm-right" : "#arm-left",
            { rotation: left ? -30 : 30, svgOrigin: left ? ARM_R : ARM_L, duration: 0.3, ease: "power2.out" }, t);
      tl.to(left ? "#forearm-right" : "#forearm-left",
            { rotation: left ? 44 : -44, svgOrigin: left ? FORE_R : FORE_L, duration: 0.3, ease: "power2.out" }, t + 0.04);
      tl.to("#head-group", { rotation: left ? -3.5 : 3.5, svgOrigin: HEAD, duration: 0.35, ease: "sine.inOut" }, t);
      tl.to("#mascot-root", { y: -7, duration: 0.18, ease: "power2.out" }, t);
      tl.to("#mascot-root", { y: 0, duration: 0.24, ease: "sine.in" }, t + 0.2);
      tl.to("#antenna", { rotation: left ? 7 : -7, svgOrigin: ANT, duration: 0.4, ease: "elastic.out(1,0.45)" }, t + 0.08);
    });
    return tl;
  }

  // walk-in-place cycle: legs swing, arms counter-swing w/ elbow bend,
  // body bob, shadow pulse. Move the wrapper x separately for travel.
  function walk(tl, at, duration) {
    var steps = Math.max(2, Math.round(duration / 0.42));
    var rep = steps - 1;
    tl.to("#leg-left",  { rotation: 17, svgOrigin: "272 600", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#leg-right", { rotation: -17, svgOrigin: "368 600", duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#arm-left",  { rotation: -20, svgOrigin: ARM_L, duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#arm-right", { rotation: 20, svgOrigin: ARM_R, duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#forearm-left",  { rotation: -26, svgOrigin: FORE_L, duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at + 0.05);
    tl.to("#forearm-right", { rotation: 26, svgOrigin: FORE_R, duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: rep * 2 }, at + 0.05);
    tl.to("#mascot-root", { y: -13, duration: 0.21, ease: "sine.out", yoyo: true, repeat: rep * 2 }, at);
    tl.to("#scarf-tail", { rotation: 9, svgOrigin: SCARF, duration: 0.42, ease: "sine.inOut", yoyo: true, repeat: rep }, at + 0.1);
    tl.to("#scarf-fringe", { rotation: 13, svgOrigin: "430 600", duration: 0.42, ease: "sine.inOut", yoyo: true, repeat: rep }, at + 0.18);
    var end = at + duration;
    [["#leg-left", "272 600"], ["#leg-right", "368 600"],
     ["#arm-left", ARM_L], ["#arm-right", ARM_R],
     ["#forearm-left", FORE_L], ["#forearm-right", FORE_R]].forEach(function (pair) {
      tl.to(pair[0], { rotation: 0, svgOrigin: pair[1], duration: 0.3, ease: "power2.out" }, end);
    });
    tl.to("#mascot-root", { y: 0, duration: 0.3 }, end);
    return tl;
  }

  function jump(tl, at, height) {
    height = height || 70;
    tl.to("#mascot-root", { scaleY: 0.88, svgOrigin: ROOT, duration: 0.14, ease: "power2.in" }, at);
    tl.to("#mascot-root", { y: -height, scaleY: 1.06, duration: 0.34, ease: "power2.out" }, at + 0.14);
    tl.to("#ground-shadow", { scaleX: 0.6, opacity: 0.55, transformOrigin: "50% 50%", duration: 0.34 }, at + 0.14);
    tl.to("#mascot-root", { y: 0, scaleY: 0.9, duration: 0.3, ease: "power2.in" }, at + 0.52);
    tl.to("#ground-shadow", { scaleX: 1.08, opacity: 1.05, duration: 0.3 }, at + 0.52);
    tl.to("#mascot-root", { scaleY: 1, duration: 0.4, ease: "elastic.out(1,0.4)" }, at + 0.84);
    tl.to("#ground-shadow", { scaleX: 1, opacity: 1, duration: 0.4 }, at + 0.84);
    tl.to("#antenna", { rotation: 15, svgOrigin: ANT, duration: 0.6, ease: "elastic.out(1,0.35)" }, at + 0.5);
    tl.to("#scarf-tail", { rotation: 17, svgOrigin: SCARF, duration: 0.7, ease: "elastic.out(1,0.4)" }, at + 0.55);
    tl.to("#scarf-fringe", { rotation: 24, svgOrigin: "430 600", duration: 0.75, ease: "elastic.out(1,0.35)" }, at + 0.62);
    return tl;
  }

  // v1/v2-compatible shorthands
  function wave(tl, at) {
    pose(tl, "wave", at);
    tl.to("#forearm-right", { rotation: -14, svgOrigin: FORE_R, duration: 0.19,
                              ease: "sine.inOut", yoyo: true, repeat: 5 }, at + 0.55);
    var t = at + 1.75, idle = POSES.idle;
    applyPose(tl, idle, t, 0.42, "power2.inOut");
    tl.to("#mascot-root", { rotation: 0, y: 0, duration: 0.42 }, t);
    expression(tl, "neutral", t + 0.1);
    return tl;
  }
  function point(tl, at, side) { return pose(tl, side === "left" ? "presentL" : "present", at, 1.4); }
  function think(tl, at) { return pose(tl, "think", at, 1.9); }
  function celebrateJump(tl, at, hold) { return pose(tl, "celebrate", at, hold); }

  global.Mascot = { VERSION: "3.0", EXPRESSIONS: EXPRESSIONS, MOUTHS: MOUTHS,
    POSES: POSES, expression: expression, mouth: mouth, lipSync: lipSync,
    bob: bob, blink: blink, lookAt: lookAt, pose: pose,
    explainBeats: explainBeats, walk: walk, jump: jump, wave: wave,
    point: point, think: think, celebrateJump: celebrateJump,
    grain: grain, heldObject: heldObject, hands: hands };
})(typeof window !== "undefined" ? window : globalThis);
