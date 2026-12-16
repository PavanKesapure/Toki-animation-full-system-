#!/usr/bin/env python3
"""Generate compositions/blinking.html from words.json + cues.json (voice-first sync)."""
import json, re, pathlib
HERE = pathlib.Path(__file__).parent
STUDIO = HERE.parent.parent
words = json.load(open(HERE / "words.json"))
cues = json.load(open(HERE / "cues.json"))["mouthCues"]
narration = (HERE / "narration.txt").read_text().strip()
sentences = re.split(r"(?<=[.?!])\s+", narration)
# merge into 20 visual beats: hook pair + rescue pair
sentences = [sentences[0] + " " + sentences[1]] + sentences[2:18] + \
            [sentences[18] + " " + sentences[19]] + sentences[20:]
assert len(sentences) == 20, len(sentences)
# beat start = start time of first word of each sentence (word-count walk)
beats, idx = [], 0
for s in sentences:
    n = len(s.split())
    beats.append(round(words[min(idx, len(words)-1)]["start"], 2))
    idx += n
duration = round(words[-1]["end"] + 1.6, 2)
mascot = (STUDIO / "mascot" / "mascot.svg").read_text()
mascot = re.sub(r"<!--.*?-->", "", mascot, flags=re.S)
# inline all JS so the composition is a single self-contained file
js = ""
for f in ["assets/gsap.min.js","assets/DrawSVGPlugin.min.js","assets/MorphSVGPlugin.min.js","assets/mascot.js","motion/motion.js"]:
    js += "<script>\n" + (STUDIO/f).read_text().replace("</script","<\\/script") + "\n</script>\n"
print("beats", beats, "duration", duration)

html = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
__JS__<style>
:root{--paper:#FFF4E0;--plum:#2E2240;--coral:#FF6B5E;--mustard:#FFC24B;--mint:#7FD1B9;--sky:#8FD8FF;--cream:#FFF6E9}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;overflow:hidden;background:var(--paper);font-family:"DejaVu Sans",sans-serif;color:var(--plum)}
#root{position:relative;width:100%;height:100%}
.scene{position:absolute;inset:0;opacity:0}
.blob{position:absolute;border-radius:50%}
.big{position:absolute;font-weight:800;line-height:1.02;letter-spacing:-.02em}
.pill{position:absolute;background:var(--plum);color:var(--cream);font-weight:800;border-radius:999px;padding:18px 38px;font-size:46px}
.card{position:absolute;background:var(--cream);border:8px solid var(--plum);border-radius:36px}
#mascot-wrap{position:absolute;left:0;top:0;width:560px;z-index:20}
#mascot-wrap svg{width:100%;height:auto;display:block}
#particles{position:absolute;inset:0;z-index:5;pointer-events:none}
.num{font-variant-numeric:tabular-nums}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1920" data-height="1080">
<div class="blob" style="right:-200px;top:-240px;width:680px;height:680px;background:var(--mustard)"></div>
<div class="blob" style="left:-260px;bottom:-320px;width:600px;height:600px;background:var(--mint)"></div>
<div id="particles"></div>

<!-- S1 hook -->
<section class="scene" id="s1">
 <div class="big" id="s1-title" style="left:110px;top:330px;font-size:158px;width:1020px">STOP<br/><span style="color:var(--coral)">BLINKING.</span></div>
 <div class="pill" id="s1-pill" style="left:120px;top:800px">Feel that burn already?</div>
</section>
<!-- S2 rate -->
<section class="scene" id="s2">
 <div class="big num" id="s2-num" style="left:130px;top:300px;font-size:300px;color:var(--coral)">15–20</div>
 <div class="big" style="left:140px;top:640px;font-size:84px">blinks every minute</div>
 <svg style="position:absolute;right:330px;top:230px" width="460" height="460" viewBox="0 0 460 460">
  <circle cx="230" cy="230" r="190" fill="none" stroke="#E8D9BE" stroke-width="34"/>
  <circle id="s2-ring" cx="230" cy="230" r="190" fill="none" stroke="#FF6B5E" stroke-width="34" stroke-linecap="round" transform="rotate(-90 230 230)"/>
  <text x="230" y="255" text-anchor="middle" font-size="72" font-weight="800" fill="#2E2240">60s</text></svg>
</section>
<!-- S3 wipers / 20000 -->
<section class="scene" id="s3">
 <svg style="position:absolute;left:180px;top:190px" width="900" height="560" viewBox="0 0 900 560">
  <path d="M60 280 Q450 20 840 280 Q450 540 60 280Z" fill="#FFF6E9" stroke="#2E2240" stroke-width="12"/>
  <circle cx="450" cy="280" r="150" fill="#8FD8FF" stroke="#2E2240" stroke-width="10"/>
  <circle cx="450" cy="280" r="68" fill="#2E2240"/><circle cx="425" cy="252" r="20" fill="#fff"/>
  <g id="wiper"><rect x="438" y="90" width="24" height="300" rx="12" fill="#FF6B5E" stroke="#2E2240" stroke-width="7"/></g>
 </svg>
 <div class="big num" id="s3-count" style="left:1120px;top:300px;font-size:132px;color:var(--coral)">0</div>
 <div class="big" style="left:1130px;top:480px;font-size:56px;width:500px">tiny windshield wipes a day</div>
</section>
<!-- S4 screen trap -->
<section class="scene" id="s4">
 <div class="card" id="s4-screen" style="left:190px;top:210px;width:760px;height:520px;background:var(--sky)">
  <div class="big" style="left:70px;top:170px;font-size:110px">📺 SCREEN</div></div>
 <div class="big num" style="left:1080px;top:280px;font-size:150px"><span id="s4-old">15–20</span> <span style="color:var(--coral)">→ 5–7</span></div>
 <div class="big" style="left:1090px;top:490px;font-size:66px;width:700px">blinks a minute at screens</div>
 <svg style="position:absolute;left:1060px;top:250px" width="430" height="220"><path id="s4-strike" d="M10 180 L420 30" stroke="#FF6B5E" stroke-width="22" stroke-linecap="round" fill="none"/></svg>
</section>
<!-- S5 tear film -->
<section class="scene" id="s5">
 <div class="big" style="left:130px;top:150px;font-size:104px;width:1100px">A film thinner<br/>than a <span style="color:var(--coral)">hair</span></div>
 <svg style="position:absolute;left:220px;top:520px" width="1150" height="380" viewBox="0 0 1150 380">
  <path d="M80 330 Q575 30 1070 330Z" fill="#FFF6E9" stroke="#2E2240" stroke-width="12"/>
  <path id="s5-film" d="M110 318 Q575 52 1040 318" fill="none" stroke="#8FD8FF" stroke-width="20" stroke-linecap="round"/>
  <path d="M150 90 q500 -70 900 10" fill="none" stroke="#2E2240" stroke-width="26" stroke-linecap="round"/>
  <text x="880" y="70" font-size="46" font-weight="800" fill="#2E2240">hair</text>
  <text x="820" y="300" font-size="46" font-weight="800" fill="#2E2240">tear film</text></svg>
</section>
<!-- S6 layers -->
<section class="scene" id="s6">
 <div class="big" style="left:130px;top:130px;font-size:100px">Three layers, one blink</div>
 <div id="s6-layers" style="position:absolute;left:230px;top:340px;width:980px">
  <div class="card layer" style="position:relative;height:130px;margin-bottom:26px;background:var(--mustard)"><div class="big" style="left:50px;top:28px;font-size:66px">OIL — slows evaporation</div></div>
  <div class="card layer" style="position:relative;height:130px;margin-bottom:26px;background:var(--sky)"><div class="big" style="left:50px;top:28px;font-size:66px">WATER — nourishes</div></div>
  <div class="card layer" style="position:relative;height:130px;background:var(--mint)"><div class="big" style="left:50px;top:28px;font-size:66px">MUCIN — makes it stick</div></div>
 </div>
</section>
<!-- S7 film breaks -->
<section class="scene" id="s7">
 <div class="big" style="left:130px;top:170px;font-size:118px;width:1200px">Within <span style="color:var(--coral)">seconds</span>,<br/>it breaks apart</div>
 <svg style="position:absolute;left:240px;top:540px" width="1100" height="340" viewBox="0 0 1100 340">
  <path d="M60 300 Q550 40 1040 300Z" fill="#FFF6E9" stroke="#2E2240" stroke-width="12"/>
  <g stroke="#FF6B5E" stroke-width="9" fill="none" stroke-linecap="round">
   <path class="crack" d="M300 210 l60 40 l-40 50"/><path class="crack" d="M520 160 l30 70 l70 30"/>
   <path class="crack" d="M740 200 l-50 60 l60 40"/></g></svg>
 <div class="pill num" id="s7-timer" style="right:200px;top:220px;font-size:64px">0:00</div>
</section>
<!-- S8 blur -->
<section class="scene" id="s8">
 <div class="big" id="s8-blur" style="left:200px;top:330px;font-size:240px">BLUR</div>
 <div class="big" id="s8-blur2" style="left:216px;top:346px;font-size:240px;opacity:.35;color:var(--coral)">BLUR</div>
 <div class="big" style="left:210px;top:640px;font-size:72px">dry patches scatter light · dust stays put</div>
</section>
<!-- S9 flood -->
<section class="scene" id="s9">
 <div id="s9-wave" style="position:absolute;left:0;bottom:-40px;width:1920px;height:0;background:var(--sky);border-top:14px solid var(--plum)"></div>
 <div class="big" style="left:130px;top:200px;font-size:120px;width:1250px">Flood tears…<br/>but no wipers</div>
 <div class="pill" id="s9-pill" style="left:140px;top:560px">flood tears ≠ fixed</div>
</section>
<!-- S10 cornea O2 -->
<section class="scene" id="s10">
 <div class="big" style="left:130px;top:170px;font-size:108px;width:1250px">Your cornea has<br/><span style="color:var(--coral)">no blood vessels</span></div>
 <div id="s10-bubbles" style="position:absolute;left:300px;top:560px;width:900px;height:380px"></div>
 <div class="pill" style="left:140px;top:850px">it breathes oxygen through tears · O₂</div>
</section>
<!-- S11 hours -->
<section class="scene" id="s11">
 <div class="big num" id="s11-clock" style="left:160px;top:280px;font-size:230px;color:var(--coral)">1h</div>
 <div class="big" style="left:170px;top:580px;font-size:78px;width:1150px">cells dry out, crack,<br/>invite infection</div>
</section>
<!-- S12 day -->
<section class="scene" id="s12">
 <div class="card" id="s12-stamp" style="left:300px;top:300px;padding:60px 90px;transform:rotate(-6deg)">
  <div class="big num" style="position:relative;font-size:190px;color:var(--coral)">24 HOURS</div></div>
 <div class="big" style="left:320px;top:720px;font-size:72px">could mean sores, scarring, threatened sight</div>
</section>
<!-- S13 brain twist -->
<section class="scene" id="s13">
 <div class="big" style="left:130px;top:180px;font-size:130px">BRAIN SAYS:</div>
 <div class="card" id="s13-btn" style="left:240px;top:400px;width:780px;height:300px;background:var(--coral);border-radius:999px">
  <div class="big" style="left:0;top:78px;width:100%;text-align:center;font-size:150px;color:var(--cream)">BLINK!</div></div>
</section>
<!-- S14 pain meter -->
<section class="scene" id="s14">
 <div class="big" style="left:130px;top:220px;font-size:104px;width:1200px">Pain forces a blink</div>
 <div class="card" style="left:180px;top:470px;width:1100px;height:130px;overflow:hidden">
  <div id="s14-meter" style="height:100%;width:100%;background:linear-gradient(90deg,#7FD1B9,#FFC24B,#FF6B5E);transform-origin:0 50%"></div></div>
 <div class="pill" id="s14-pill" style="left:190px;top:680px">long before serious damage</div>
</section>
<!-- S15 staring -->
<section class="scene" id="s15">
 <div class="big num" id="s15-count" style="left:220px;top:300px;font-size:280px">1…</div>
 <div class="big" style="left:230px;top:660px;font-size:78px">every second feels longer</div>
</section>
<!-- S16 champions -->
<section class="scene" id="s16">
 <div class="big" style="left:130px;top:200px;font-size:104px;width:1300px">Even champion starers gave up</div>
 <div class="big num" id="s16-time" style="left:160px;top:430px;font-size:240px;color:var(--coral)">41:00</div>
 <div class="pill" style="left:170px;top:780px">tear-streaming minutes</div>
</section>
<!-- S17 animals -->
<section class="scene" id="s17">
 <div class="card" id="s17-snake" style="left:170px;top:260px;width:700px;height:480px;background:var(--mint)">
  <div class="big" style="left:60px;top:70px;font-size:120px">🐍</div>
  <div class="big" style="left:60px;top:250px;font-size:70px;width:600px">Snakes: built-in goggles</div></div>
 <div class="card" id="s17-fish" style="left:970px;top:260px;width:700px;height:480px;background:var(--sky)">
  <div class="big" style="left:60px;top:70px;font-size:120px">🐟</div>
  <div class="big" style="left:60px;top:250px;font-size:70px;width:600px">Fish: eye-drop ocean</div></div>
</section>
<!-- S18 rescue -->
<section class="scene" id="s18">
 <div class="big" style="left:130px;top:300px;font-size:124px;width:1250px">You have eyelids<br/>doing <span style="color:var(--coral)">quiet rescue work</span></div>
</section>
<!-- S19 you blinked -->
<section class="scene" id="s19">
 <div class="big" id="s19-title" style="left:160px;top:340px;font-size:150px;width:1300px">You just blinked.</div>
</section>
<!-- S20 loop end -->
<section class="scene" id="s20">
 <div class="big" style="left:110px;top:260px;font-size:118px;width:1200px">Your eyes saving<br/>themselves</div>
 <div class="big num" id="s20-count" style="left:120px;top:580px;font-size:130px;color:var(--coral)">0</div>
 <div class="pill" style="left:130px;top:790px">times a day · see you next blink 👋</div>
</section>

<div id="mascot-wrap" class="clip" data-start="0" data-duration="__DUR__" data-track-index="9">
__MASCOT__
</div>
</div>
<script>
gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin);
const B = __BEATS__, DUR = __DUR__, CUES = __CUES__;
const tl = gsap.timeline({ paused: true });
const scene = (id, i) => { // show scene i (1-based beat) until next beat
  const start = i === 1 ? 0 : B[i-1] - 0.12;
  tl.set(id, { opacity: 1 }, start);
  if (i < 20) tl.set(id, { opacity: 0 }, B[i] - 0.12);
};
for (let i = 1; i <= 20; i++) scene("#s" + i, i);
Motion.ambientParticles(tl, document.getElementById("particles"), 0,
  { count: 55, seed: 11, color: "rgba(46,34,64,0.18)", duration: DUR });
// Toki placement: big right on hook/end, corner elsewhere
tl.set("#mascot-wrap", { x: 1180, y: 190, scale: 1.25 }, 0);
tl.to("#mascot-wrap", { x: 1330, y: 430, scale: 0.72, duration: 0.6, ease: Motion.EASE.move }, B[1]-0.1);
tl.to("#mascot-wrap", { x: 1180, y: 190, scale: 1.25, duration: 0.6, ease: Motion.EASE.move }, B[18]-0.1);
Mascot.bob(tl, 0, DUR);
Mascot.lipSync(tl, CUES, 0);
Mascot.blink(tl, [2.2, 6.5, 10.8, 15.5, 21, 26.5, 32, 38, 44, 55, 62, 70, 78]);
// expressions per beat
[["surprised",0],["happy",1],["happy",2],["worried",3],["thinking",4],["happy",5],
 ["surprised",6],["worried",7],["worried",8],["thinking",9],["worried",10],
 ["worried",11],["surprised",12],["happy",13],["worried",14],["surprised",15],
 ["thinking",16],["happy",17],["happy",18],["happy",19]
].forEach(([e,i]) => Mascot.expression(tl, e, i === 0 ? 0 : B[i]));
Mascot.wave(tl, B[19] + 0.4); Mascot.point(tl, B[18] + 0.3, "left");
Mascot.think(tl, B[4] + 0.2);

// S1 hook
Motion.kineticWords(tl, "#s1-title", 0.05, { distance: 90 });
Motion.popIn(tl, "#s1-pill", B[0] + 1.15);
Motion.shake(tl, "#s1-title", B[0] + 1.3, { distance: 7, times: 4 });
// S2
Motion.countUp(tl, document.querySelector("#s2-num"), B[1], { from: 0, to: 20, duration: 1.4, suffix: "" });
tl.set("#s2-num", { textContent: "15–20" }, B[1] + 1.45);
Motion.drawOn(tl, "#s2-ring", B[1] + 0.2, { duration: 2.6 });
// S3 wipers + counter
tl.fromTo("#wiper", { rotation: -52, transformOrigin: "450px 390px" },
  { rotation: 52, duration: 0.55, ease: Motion.EASE.move, yoyo: true, repeat: 5 }, B[2]);
Motion.countUp(tl, document.querySelector("#s3-count"), B[2] + 0.2,
  { to: 20000, duration: 2.2, prefix: "≈" });
// S4
Motion.popIn(tl, "#s4-screen", B[3]);
Motion.drawOn(tl, "#s4-strike", B[3] + 1.2, { duration: 0.4 });
Motion.glowPulse(tl, "#s4-screen", B[3], { duration: 3.4 });
// S5 diagram
Motion.drawOn(tl, "#s5-film", B[4] + 0.5, { duration: 1.6 });
Motion.cameraPush(tl, "#s5", B[4], { to: 1.06, duration: 4 });
// S6 layers
Motion.staggerIn(tl, "#s6-layers .layer", B[5] + 0.3, { stagger: 0.85, y: -40 });
// S7 cracks + timer
Motion.drawOn(tl, "#s7 .crack", B[6] + 1.0, { duration: 1.2 });
Motion.countUp(tl, document.querySelector("#s7-timer"), B[6] + 0.4,
  { to: 10, duration: 2.6, prefix: "0:0", commas: false });
tl.set("#s7-timer", { textContent: "0:10" }, B[6] + 3.05);
// S8 blur drift
tl.to("#s8-blur2", { x: 26, opacity: 0.55, duration: 2.4, ease: Motion.EASE.ambient }, B[7]);
Motion.shake(tl, "#s8-blur", B[7] + 0.6, { distance: 5, times: 6 });
// S9 flood
tl.to("#s9-wave", { height: 430, duration: 2.8, ease: "power1.inOut" }, B[8] + 0.4);
Motion.popIn(tl, "#s9-pill", B[8] + 2.2);
// S10 bubbles
(function(){ const c = document.getElementById("s10-bubbles");
  for (let i = 0; i < 14; i++) { const d = document.createElement("div");
    const s = 26 + (i * 37) % 54;
    d.style.cssText = "position:absolute;border-radius:50%;border:5px solid #2E2240;background:rgba(143,216,255,.55);width:"+s+"px;height:"+s+"px;left:"+((i*173)%820)+"px;bottom:0";
    c.appendChild(d);
    tl.fromTo(d, { y: 40, opacity: 0 }, { y: -320 - (i*29)%90, opacity: 1,
      duration: 2.6, ease: Motion.EASE.ambient }, B[9] + 0.3 + i * 0.14); } })();
// S11 clock steps
["1h","3h","6h"].forEach((t,i)=> tl.set("#s11-clock",{textContent:t}, B[10]+0.4+i*1.1));
Motion.pulse(tl, "#s11-clock", B[10] + 2.6, { amount: 1.1 });
// S12 stamp
Motion.dropIn(tl, "#s12-stamp", B[11] + 0.5);
Motion.shake(tl, "#s12-stamp", B[11] + 1.05, { distance: 8, times: 4 });
// S13 brain button (silence beat before twist handled by pause in narration)
Motion.silenceBeat(tl, "#s13", B[12] - 0.55, { hold: 0.4 });
Motion.popIn(tl, "#s13-btn", B[12] + 0.9, { from: 0.4 });
tl.to("#s13-btn", { scale: 0.92, duration: 0.12, ease: Motion.EASE.exit }, B[12] + 1.9);
tl.to("#s13-btn", { scale: 1, duration: 0.3, ease: Motion.EASE.pop }, B[12] + 2.02);
Motion.ringPulse(tl, "#s13-btn", B[12] + 1.9, { to: 1.25, opacity: 0.35 });
// S14 meter
tl.fromTo("#s14-meter", { scaleX: 0.08 }, { scaleX: 1, duration: 2.4, ease: "power2.in" }, B[13] + 0.3);
Motion.popIn(tl, "#s14-pill", B[13] + 2.4);
// S15 seconds
["1…","2…","3……"].forEach((t,i)=> tl.set("#s15-count",{textContent:t}, B[14]+0.5+i*1.15));
Motion.wiggle(tl, "#s15-count", B[14] + 2.8);
// S16 stopwatch
Motion.popIn(tl, "#s16-time", B[15] + 1.6, { from: 0.5 });
Motion.pulse(tl, "#s16-time", B[15] + 2.3, { amount: 1.09 });
// S17 animals
Motion.slideIn(tl, "#s17-snake", B[16] + 0.2, { dir: -1 });
Motion.slideIn(tl, "#s17-fish", B[16] + 1.5, { dir: 1 });
// S18
Motion.kineticWords(tl, "#s18 .big", B[17] + 0.2);
// S19
Motion.kineticWords(tl, "#s19-title", B[18] + 0.2, { distance: 80 });
Motion.pulse(tl, "#s19-title", B[18] + 1.8, { amount: 1.05 });
// S20 loop-back + confetti payoff
Motion.countUp(tl, document.querySelector("#s20-count"), B[19] + 1.2,
  { to: 20000, duration: 2.0, prefix: "≈" });
Motion.confettiBurst(tl, document.getElementById("particles"), B[19] + 3.0,
  { cx: 700, cy: 480, count: 42 });
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);
</script></body></html>
"""
html = (html.replace("__DUR__", str(duration))
            .replace("__BEATS__", json.dumps(beats))
            .replace("__CUES__", json.dumps(cues))
            .replace("__MASCOT__", mascot).replace("__JS__", js))
out = STUDIO / "compositions" / "blinking.html"
out.write_text(html)
print("wrote", out, len(html))
