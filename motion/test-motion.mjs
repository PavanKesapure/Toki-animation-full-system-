// Unit test for motion.js — no browser, no render. Run: node motion/test-motion.mjs
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const _g = require("../node_modules/gsap/dist/gsap.min.js");
globalThis.gsap = _g.gsap || _g.default || _g; if (_g.CSSPlugin) globalThis.gsap.registerPlugin(_g.CSSPlugin);

// Minimal DOM stub for splitWords / particles / confetti
class El {
  constructor(tag = "div") { this.tagName = tag; this.children = []; this.style = {}; this._text = ""; this.nodeType = 1; }
  set textContent(v) { this._text = v; this.children = []; }
  get textContent() { return this._text + this.children.map(c => c.textContent ?? c.text ?? "").join(""); }
  get childNodes() { return this.children; }
  appendChild(c) { this.children.push(c); return c; }
  replaceChild(newNode, oldNode) {
    const i = this.children.indexOf(oldNode);
    const nodes = newNode.children ? [...newNode.children] : [newNode];
    if (i >= 0) this.children.splice(i, 1, ...nodes); else this.children.push(...nodes);
    return oldNode;
  }
}
globalThis.document = {
  createElement: (t) => new El(t),
  createTextNode: (t) => ({ nodeType: 3, text: t, textContent: t }),
  createDocumentFragment: () => new El("#fragment"),
  querySelectorAll: () => [],
};
await import("./motion.js");
const Motion = globalThis.Motion;
const gsap = globalThis.gsap;
let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "PASS" : "FAIL"), name); };

const tl = gsap.timeline({ paused: true });
const box = { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0 };
Motion.popIn(tl, box, 0); Motion.pulse(tl, box, 1); Motion.jump(tl, box, 2);
Motion.wiggle(tl, box, 4); Motion.shake(tl, box, 5); Motion.popOut(tl, box, 6);
Motion.cameraPush(tl, box, 0, { duration: 6 });
Motion.parallax(tl, [{ el: { x: 0 }, depth: 0.2 }, { el: { x: 0 }, depth: 1.3 }], 0, {});
check("timeline built with tweens", tl.getChildren().length >= 15);
tl.seek(0.45); check("popIn settles scale~1", Math.abs(box.scale - 1) < 0.25);
tl.seek(3.2); check("jump returns y~0", Math.abs(box.y) < 30);

const num = new El(); const tl2 = gsap.timeline({ paused: true });
Motion.countUp(tl2, num, 0, { to: 20000, suffix: " blinks" });
tl2.seek(1.2); check("countUp reaches 20,000", num.textContent.includes("20,000"));

const title = new El();
title.children.push({ nodeType: 3, textContent: "What if you stopped blinking?" });
const tl3 = gsap.timeline({ paused: true });
Motion.kineticWords(tl3, title, 0);
check("kineticWords splits 5 words", title.children.filter(c => c.className === "motion-word").length === 5);

const cont = new El(); const tl4 = gsap.timeline({ paused: true });
Motion.ambientParticles(tl4, cont, 0, { count: 200 }); // capped at 90
check("particles capped at 90", cont.children.length === 90);
const cont2 = new El(); const tl5 = gsap.timeline({ paused: true });
Motion.confettiBurst(tl5, cont2, 0, {});
check("confetti created", cont2.children.length === 42);
// determinism: same seed -> same first particle position
const cA = new El(), cB = new El();
Motion.ambientParticles(gsap.timeline({ paused: true }), cA, 0, { seed: 99 });
Motion.ambientParticles(gsap.timeline({ paused: true }), cB, 0, { seed: 99 });
check("particles deterministic (seeded)", cA.children[0].style.cssText === cB.children[0].style.cssText);

check("EASE tokens present", Motion.EASE.pop.includes("back.out") && Motion.EASE.camera.includes("inOut"));

// emotion / weight / material profiles (2026-12-16)
const jet = Motion.motionProfile({ emotion: "urgency", weight: "massive", material: "metal" });
check("massive metal: no overshoot", jet.overshoot === 0);
check("massive metal: slower than house enter", jet.durationScale > 1.3);
check("urgency path is straight", jet.path === "straight");
const toki = Motion.motionProfile({ emotion: "joy", weight: "light", material: "rubber" });
check("light rubber joy: overshoots, arcs", toki.overshoot > 0.1 && toki.path === "arc");
check("material beats emotion for ease",
  Motion.motionProfile({ emotion: "joy", material: "metal" }).ease === "power3.out");
const tl6 = gsap.timeline({ paused: true });
const heavyBox = { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0 };
Motion.enterWith(tl6, heavyBox, 0, { weight: "massive", material: "stone" });
tl6.seek(2); check("enterWith settles visible", heavyBox.opacity === 1 && Math.abs(heavyBox.scale - 1) < 0.01);
const amb = { x: 0, y: 0 };
const tl7 = gsap.timeline({ paused: true });
Motion.counterMotion(tl7, amb, 0, { dx: 400, duration: 2 });
tl7.seek(2); check("counterMotion drifts opposite at 25%", Math.abs(amb.x + 100) < 1);
check("thirdRule: 3 of 9 ok, 4 of 9 not",
  Motion.thirdRule(3, 9).ok && !Motion.thirdRule(4, 9).ok && Motion.thirdRule(1, 2).ok);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
