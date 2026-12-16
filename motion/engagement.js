// Engagement presets (2026-12-16) — retention grammar, seek-safe GSAP.
// Pattern interrupt / zoom punch / open-loop tease / stakes escalation.
// Sab finite tweens; koi clock/rAF/random nahi. Selector-based, episode
// apne elements deta hai.
(function (global) {
  "use strict";
  var E = {};

  // zoomPunch: claim ke word par halka camera punch-in + settle (scale)
  E.zoomPunch = function (tl, sel, at, amount) {
    amount = amount || 1.06;
    tl.to(sel, { scale: amount, duration: 0.18, ease: "power3.out" }, at);
    tl.to(sel, { scale: 1, duration: 0.5, ease: "power2.inOut" }, at + 0.32);
    return tl;
  };

  // patternInterrupt: flash ring + shake + scale pop ek saath (har 20-30s)
  E.patternInterrupt = function (tl, sel, ringSel, at) {
    tl.fromTo(ringSel, { scale: 0.4, opacity: 0.9 },
      { scale: 1.6, opacity: 0, duration: 0.55, ease: "power2.out" }, at);
    tl.to(sel, { x: -8, duration: 0.05, yoyo: true, repeat: 5, ease: "none" }, at);
    tl.to(sel, { x: 0, duration: 0.08 }, at + 0.32);
    E.zoomPunch(tl, sel, at, 1.05);
    return tl;
  };

  // openLoopTease: "lekin asli khatra..." chip slide-in, hold, slide-out
  E.openLoopTease = function (tl, chipSel, at, hold) {
    hold = hold || 2.2;
    tl.fromTo(chipSel, { x: 340, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, at);
    tl.to(chipSel, { x: 340, opacity: 0, duration: 0.4, ease: "power2.in" }, at + hold);
    return tl;
  };

  // stakesMeter: danger/pressure meter fill + color shift + pulse at red
  E.stakesMeter = function (tl, fillSel, at, dur, toPct) {
    tl.to(fillSel, { width: toPct + "%", duration: dur, ease: "power1.inOut" }, at);
    if (toPct >= 75) {
      tl.to(fillSel, { filter: "brightness(1.5)", duration: 0.22,
        yoyo: true, repeat: 3, ease: "sine.inOut" }, at + dur);
    }
    return tl;
  };

  // countdownTease: number tick-down pop har second (loop ending hook)
  E.countdownTick = function (tl, sel, at) {
    tl.fromTo(sel, { scale: 1.35 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, at);
    return tl;
  };

  // whipCut: tez slide transition do scenes ke beech (x sweep + blur-ish scale)
  E.whipCut = function (tl, outSel, inSel, at) {
    tl.to(outSel, { x: -1920, duration: 0.32, ease: "power3.in" }, at);
    tl.fromTo(inSel, { x: 1920 }, { x: 0, duration: 0.38, ease: "power3.out" }, at + 0.22);
    return tl;
  };

  global.Engage = E;
})(typeof window !== "undefined" ? window : globalThis);
