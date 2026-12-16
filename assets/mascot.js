// Toki mascot helpers for HyperFrames + GSAP compositions.
// Usage (composition inline script, after GSAP is loaded and mascot.svg is inlined):
//   const tl = gsap.timeline({ paused: true });
//   Mascot.expression(tl, "surprised", 1.2);
//   Mascot.lipSync(tl, cues);            // cues = Rhubarb JSON mouthCues [{start,end,value}]
//   Mascot.wave(tl, 0.2); Mascot.bob(tl, 0, 6); Mascot.blink(tl, [1.1, 3.4]);
//   window.__timelines["main"] = tl;
// All helpers only add seekable tweens/sets to the timeline — no clocks, no rAF,
// so frame seeking stays deterministic (HyperFrames requirement).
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

  // cues: Rhubarb JSON `mouthCues` array. offset shifts cues to narration start.
  function lipSync(tl, cues, offset) {
    offset = offset || 0;
    cues.forEach(function (cue) { mouth(tl, cue.value, offset + cue.start); });
    return tl;
  }

  // Idle bob + antenna sway over [start, start+duration]; loop-safe via yoyo repeats.
  function bob(tl, start, duration) {
    var cycles = Math.max(1, Math.round(duration / 1.6));
    tl.to("#mascot-root", { y: -12, duration: 0.8, ease: "sine.inOut",
                            yoyo: true, repeat: cycles * 2 - 1 }, start);
    tl.to("#antenna", { rotation: 7, duration: 0.8, ease: "sine.inOut",
                        yoyo: true, repeat: cycles * 2 - 1 }, start);
    return tl;
  }

  function wave(tl, at) {
    tl.to("#arm-right", { rotation: -128, duration: 0.35, ease: "back.out(1.6)" }, at);
    tl.to("#arm-right", { rotation: -104, duration: 0.22, ease: "sine.inOut",
                          yoyo: true, repeat: 3 }, at + 0.35);
    tl.to("#arm-right", { rotation: 0, duration: 0.4, ease: "power2.inOut" }, at + 1.35);
    return tl;
  }

  function point(tl, at, side) { // side: "left" | "right"
    var arm = side === "left" ? "#arm-left" : "#arm-right";
    var rot = side === "left" ? 82 : -82;
    tl.to(arm, { rotation: rot, duration: 0.3, ease: "back.out(1.4)" }, at);
    tl.to(arm, { rotation: 0, duration: 0.35, ease: "power2.inOut" }, at + 1.1);
    return tl;
  }

  function think(tl, at) { // hand-to-chin-ish tilt + thinking face
    expression(tl, "thinking", at);
    tl.to("#head-group", { rotation: -6, duration: 0.4, ease: "power2.out" }, at);
    tl.to("#arm-left", { rotation: 118, duration: 0.45, ease: "power2.out" }, at);
    tl.to("#head-group", { rotation: 0, duration: 0.4 }, at + 1.6);
    tl.to("#arm-left", { rotation: 0, duration: 0.4 }, at + 1.6);
    expression(tl, "neutral", at + 1.7);
    return tl;
  }

  function blink(tl, times) { // neutral/happy eyes only; scaleY squash
    times.forEach(function (t) {
      tl.to('.expr-eyes[data-expr="neutral"] ellipse.plum',
            { scaleY: 0.12, transformOrigin: "50% 50%", duration: 0.06 }, t);
      tl.to('.expr-eyes[data-expr="neutral"] ellipse.plum',
            { scaleY: 1, duration: 0.09 }, t + 0.07);
    });
    return tl;
  }

  global.Mascot = { EXPRESSIONS: EXPRESSIONS, MOUTHS: MOUTHS,
                    expression: expression, mouth: mouth, lipSync: lipSync,
                    bob: bob, wave: wave, point: point, think: think, blink: blink };
})(window);
