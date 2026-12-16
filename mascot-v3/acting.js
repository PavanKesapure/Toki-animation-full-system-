// Toki acting/locomotion extension (2026-12-16) — explain karte hue move.
// Loads AFTER mascot-v3.js; adds methods to global Mascot. All seek-safe:
// finite tweens only, no clocks/rAF/callbacks/random. Wrapper element
// (#mascot-wrap) carries travel x; rig carries walk cycle + secondary lag.
(function (global) {
  "use strict";
  var M = global.Mascot;
  if (!M) throw new Error("acting.js: mascot-v3.js pehle load karo");
  var ANT = "320 118", SCARF = "428 452", ROOT = "320 740";

  // travel: walk cycle + wrapper x move + lean into direction + settle.
  // opts: {x: target wrapper x px, dur, poseAtEnd}
  function travel(tl, wrap, at, opts) {
    opts = opts || {};
    var dur = opts.dur || 1.6;
    var dir = (opts.x || 0) >= 0 ? 1 : -1;
    M.walk(tl, at, dur);
    tl.to(wrap, { x: opts.x || 0, duration: dur, ease: "power1.inOut" }, at);
    tl.to("#mascot-root", { rotation: dir * 4, svgOrigin: ROOT,
      duration: 0.3, ease: "power2.out" }, at + 0.05);
    tl.to("#mascot-root", { rotation: 0, duration: 0.35, ease: "elastic.out(1,0.5)" }, at + dur - 0.1);
    tl.to("#antenna", { rotation: dir * -10, svgOrigin: ANT,
      duration: 0.5, ease: "elastic.out(1,0.4)" }, at + dur - 0.05);
    tl.to("#scarf-tail", { rotation: dir * -12, svgOrigin: SCARF,
      duration: 0.55, ease: "elastic.out(1,0.45)" }, at + dur);
    tl.to("#scarf-fringe", { rotation: dir * -16, svgOrigin: "430 600",
      duration: 0.6, ease: "elastic.out(1,0.4)" }, at + dur + 0.06);
    if (opts.poseAtEnd) M.pose(tl, opts.poseAtEnd, at + dur + 0.15, opts.hold);
    return tl;
  }

  // paceExplain: chhote steps idhar-udhar + speech-beat gestures.
  // points: wrapper x positions; beatTimes: gesture sync times.
  function paceExplain(tl, wrap, at, points, beatTimes) {
    var t = at;
    points.forEach(function (x, i) {
      var dur = 1.1;
      travel(tl, wrap, t, { x: x, dur: dur });
      t += dur + 0.9; // ruk kar explain
      if (beatTimes && beatTimes[i] != null) {
        M.explainBeats(tl, [beatTimes[i], beatTimes[i] + 0.55]);
      }
    });
    return tl;
  }

  // hopTo: chhota hop dusri jagah (pattern interrupt / scene entry)
  function hopTo(tl, wrap, at, x) {
    tl.to("#mascot-root", { scaleY: 0.88, svgOrigin: ROOT, duration: 0.13, ease: "power2.in" }, at);
    tl.to(wrap, { x: x, duration: 0.5, ease: "power1.inOut" }, at + 0.13);
    tl.to("#mascot-root", { y: -64, scaleY: 1.05, duration: 0.26, ease: "power2.out" }, at + 0.13);
    tl.to("#mascot-root", { y: 0, scaleY: 0.92, duration: 0.24, ease: "power2.in" }, at + 0.4);
    tl.to("#mascot-root", { scaleY: 1, duration: 0.4, ease: "elastic.out(1,0.4)" }, at + 0.66);
    tl.to("#ground-shadow", { scaleX: 0.65, opacity: 0.6, transformOrigin: "50% 50%", duration: 0.26 }, at + 0.13);
    tl.to("#ground-shadow", { scaleX: 1, opacity: 1, duration: 0.35 }, at + 0.42);
    tl.to("#antenna", { rotation: 14, svgOrigin: ANT, duration: 0.55, ease: "elastic.out(1,0.35)" }, at + 0.55);
    return tl;
  }

  // gestureAt: ek speech beat par bada gesture + head + gaze (acting accent)
  function gestureAt(tl, at, kind, gazeDx) {
    var poses = { point: "present", idea: "pointUp", both: "explain",
                  think: "think", shrug: "shrug", wow: "surprised" };
    M.pose(tl, poses[kind] || "explain", at, 1.6);
    if (gazeDx != null) M.lookAt(tl, gazeDx, -2, at + 0.15);
    return tl;
  }

  // idleLife: lambe hold mein bhi zinda — blink + gaze shift + weight shift.
  // times: array of {t, dx} gaze targets; blinkTimes alag.
  function idleLife(tl, gazeShifts, blinkTimes) {
    (gazeShifts || []).forEach(function (g) { M.lookAt(tl, g.dx, g.dy || 0, g.t); });
    if (blinkTimes && blinkTimes.length) M.blink(tl, blinkTimes);
    return tl;
  }

  M.travel = travel; M.paceExplain = paceExplain; M.hopTo = hopTo;
  M.gestureAt = gestureAt; M.idleLife = idleLife;
  M.ACTING_VERSION = "1.0";
})(typeof window !== "undefined" ? window : globalThis);
