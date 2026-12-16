#!/usr/bin/env python3
"""Build blinking v2 demo composition (42s, 3 scenes) — single-file HTML.
Reuses original narration timing (words.json/cues.json, first 42s) so the
before/after comparison is honest: same script/voice, new visuals."""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).parent / "blinking-v2-demo.html"
DUR = 42.0

mascot = (ROOT / "mascot-v2/mascot-v2.svg").read_text()
mascot = mascot[mascot.index("<svg"):]
world_js = (ROOT / "world/world.js").read_text()
mascot_js = (ROOT / "mascot-v2/mascot-v2.js").read_text()
motion_js = (ROOT / "motion/motion.js").read_text()
gsap = (ROOT / "assets/gsap.min.js").read_text()

words = [w for w in json.loads((ROOT / "episodes/blinking/words.json").read_text())
         if w["start"] < DUR]
cues = [c for c in json.loads((ROOT / "episodes/blinking/cues.json").read_text())["mouthCues"]
        if c["start"] < DUR]

# caption groups of ~4 words
caps, cur = [], []
for w in words:
    cur.append(w)
    if len(cur) == 4 or w["word"].endswith((".", "?")):
        caps.append({"t": cur[0]["start"], "text": " ".join(x["word"] for x in cur)})
        cur = []
if cur:
    caps.append({"t": cur[0]["start"], "text": " ".join(x["word"] for x in cur)})

html = """<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#241736;
    font-family:"DejaVu Sans",sans-serif}
  #root{position:relative;width:100%;height:100%}
  .scene{position:absolute;inset:0;opacity:0;overflow:hidden}
  .world{position:absolute;inset:-40px}
  .world svg{width:100%;height:100%;display:block}
  #mascot-wrap{position:absolute;left:170px;bottom:36px;width:560px;z-index:20}
  #mascot-wrap svg{width:100%;height:auto;display:block;
    filter:drop-shadow(0 18px 22px rgba(20,12,36,.35))}
  .title{position:absolute;z-index:15;color:#FFF6E9;font-weight:900;
    text-shadow:0 6px 0 rgba(46,34,64,.55),0 14px 34px rgba(20,12,36,.5)}
  #t1{left:760px;top:150px;font-size:138px;line-height:1.02;letter-spacing:-.02em}
  #t1 .accent{color:#FFC24B}
  .card{position:absolute;z-index:15;background:rgba(255,246,233,.96);
    border:7px solid #2E2240;border-radius:34px;padding:34px 44px;color:#2E2240;
    box-shadow:0 22px 0 rgba(46,34,64,.35);opacity:0}
  #stat-card{left:820px;top:520px;width:760px}
  #stat-card .big{font-size:118px;font-weight:900;color:#F04E3E;line-height:1}
  #stat-card .sub{font-size:44px;font-weight:700;margin-top:8px}
  #layers{position:absolute;right:130px;top:190px;width:860px;z-index:15}
  .slab{border:7px solid #2E2240;border-radius:30px;padding:30px 42px;margin-bottom:30px;
    color:#2E2240;box-shadow:0 18px 0 rgba(46,34,64,.35);opacity:0}
  .slab h3{font-size:62px;font-weight:900}
  .slab p{font-size:40px;font-weight:600}
  #slab-oil{background:linear-gradient(135deg,#FFD06B,#F5A623)}
  #slab-water{background:linear-gradient(135deg,#AEE9FA,#4FB3E8)}
  #slab-mucin{background:linear-gradient(135deg,#FFC9D6,#FF8FA3)}
  #t2{left:150px;top:84px;font-size:78px}
  #t3{left:50%;top:150px;transform:translateX(-50%);font-size:104px;text-align:center;width:1500px}
  #blink-btn{position:absolute;left:50%;top:430px;transform:translateX(-50%);z-index:16;
    background:linear-gradient(135deg,#FF8A7A,#F04E3E);color:#FFF6E9;border:8px solid #2E2240;
    border-radius:60px;padding:38px 110px;font-size:96px;font-weight:900;opacity:0;
    box-shadow:0 20px 0 rgba(46,34,64,.45)}
  #caption{position:absolute;left:50%;bottom:44px;transform:translateX(-50%);z-index:50;
    background:rgba(36,23,54,.88);color:#FFF6E9;font-size:46px;font-weight:700;
    padding:16px 40px;border-radius:24px;white-space:nowrap}
  #v2tag{position:absolute;right:56px;bottom:44px;z-index:50;color:#FFF6E9;
    background:#F04E3E;border:5px solid #2E2240;border-radius:18px;
    font-size:34px;font-weight:900;padding:8px 22px}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
  <section class="scene" id="s1"><div class="world" id="w1"></div>
    <h1 class="title" id="t1">STOP<br/><span class="accent">BLINKING.</span></h1>
    <div class="card" id="stat-card"><div class="big" id="stat-num">≈20,000</div>
      <div class="sub">tiny windshield wipes a day</div></div>
  </section>
  <section class="scene" id="s2"><div class="world" id="w2"></div>
    <h1 class="title" id="t2">One blink,<br/>three layers</h1>
    <div id="layers">
      <div class="slab" id="slab-oil"><h3>OIL</h3><p>slows evaporation</p></div>
      <div class="slab" id="slab-water"><h3>WATER</h3><p>nourishes the eye</p></div>
      <div class="slab" id="slab-mucin"><h3>MUCIN</h3><p>makes it stick</p></div>
    </div>
  </section>
  <section class="scene" id="s3"><div class="world" id="w3"></div>
    <h1 class="title" id="t3">Your cornea breathes<br/>through tears</h1>
    <div id="blink-btn">BLINK!</div>
  </section>
  <div id="mascot-wrap">__MASCOT__</div>
  <div id="caption"></div>
  <div id="v2tag">V2 DEMO</div>
</div>
<script>__GSAP__</script>
<script>__MOTION__</script>
<script>__WORLD__</script>
<script>__MASCOTJS__</script>
<script>
document.getElementById("w1").innerHTML = World.svg("eyeworld");
document.getElementById("w2").innerHTML = World.svg("lab");
document.getElementById("w3").innerHTML = World.svg("night");
Motion.depthBlur(".layer-fg", 7);
const tl = gsap.timeline({ paused: true });
const CUES = __CUES__, CAPS = __CAPS__;

// scene visibility + crossfades
[["#s1",0,14],["#s2",14,28],["#s3",28,42]].forEach(([id,a,b])=>{
  tl.set(id,{opacity:1},a); tl.set(id,{opacity:0},b);
  if(a>0) tl.fromTo(id,{opacity:0},{opacity:1,duration:.45,ease:"power2.out"},a);
});
// parallax camera per scene (world moves, Toki lives in it)
World.camera(tl,"#s1",0,14,{x:-90});
World.camera(tl,"#s2",14,14,{x:70});
World.camera(tl,"#s3",28,14,{x:-60});
World.ambient(tl,"#s1",0,14,{color:"#FFD9A8",count:30,seed:3});
World.ambient(tl,"#s2",14,14,{color:"#FFE9B8",count:22,seed:8});
World.ambient(tl,"#s3",28,14,{color:"#BFE9FF",count:34,seed:13});

// Toki acting: walk in -> surprised hook -> present stat -> explain layers
tl.fromTo("#mascot-wrap",{x:-620},{x:0,duration:1.7,ease:"power2.out"},0);
Mascot.walk(tl,0,1.7);
Mascot.pose(tl,"surprised",1.85,1.6);
Mascot.lookAt(tl,10,-4,2.2); Mascot.lookAt(tl,0,0,3.4);
Motion.popIn(tl,"#t1",0.25,{from:.6});
tl.to("#t1",{y:-26,duration:6,ease:"sine.inOut",yoyo:true,repeat:1},1);
Mascot.pose(tl,"present",6.9,3.4);
Motion.popIn(tl,"#stat-card",7.3);
Motion.countUp(tl,document.getElementById("stat-num"),7.5,{to:20000,prefix:"≈",duration:1.6});
Mascot.explainBeats(tl,[10.8,11.7,12.6]);
Mascot.blink(tl,[3.1,5.4,8.9,12.2]);

// scene 2: lab, layers build while Toki presents each
Motion.popIn(tl,"#t2",14.3);
tl.to("#mascot-wrap",{x:60,duration:.8,ease:"power2.inOut"},14);
Mascot.pose(tl,"present",15.2,2.2);
Motion.popIn(tl,"#slab-oil",16.2);    Mascot.lookAt(tl,12,-7,16.2);
Mascot.pose(tl,"explain",18.4,1.8);
Motion.popIn(tl,"#slab-water",19.0);  Mascot.lookAt(tl,12,-1,19.0);
Mascot.explainBeats(tl,[20.6,21.5,22.4]);
Motion.popIn(tl,"#slab-mucin",23.2);  Mascot.lookAt(tl,12,6,23.2);
Mascot.pose(tl,"think",25.2,1.9);
Mascot.blink(tl,[16.8,20.1,23.9,26.8]);
Motion.sparkleBurst(tl,"#s2",24.6,{x:72,y:40,count:14,seed:21});

// scene 3: night, worried -> BLINK button -> celebrate jump + rays
tl.to("#mascot-wrap",{x:0,duration:.8,ease:"power2.inOut"},28);
Motion.popIn(tl,"#t3",28.3);
Mascot.pose(tl,"worried",29.2,2.6);
Mascot.lookAt(tl,0,7,29.4); Mascot.lookAt(tl,0,0,32.2);
Motion.popIn(tl,"#blink-btn",33.0);
Motion.pulse(tl,"#blink-btn",34.2,{scale:1.12});
Mascot.pose(tl,"celebrate",35.4,3.2);
Mascot.jump(tl,35.6,86);
Motion.sparkleBurst(tl,"#s3",35.9,{x:30,y:42,count:22,seed:31});
Motion.lightRays(tl,"#s3",35.6,{duration:6,opacity:.7});
Mascot.wave(tl,38.6);
Mascot.blink(tl,[30.4,33.6,37.8,40.6]);
Mascot.bob(tl,3.6,10); Mascot.bob(tl,17,11); Mascot.bob(tl,31.8,3.4);

// lip-sync + captions (same narration as v1)
Mascot.lipSync(tl,CUES,0);
const capEl=document.getElementById("caption");
CAPS.forEach(c=>tl.set(capEl,{textContent:c.text},c.t));
tl.set("#caption",{opacity:0},41.2);
Motion.filmFinish("#root",{vignette:.32,grain:.05});
window.__timelines=window.__timelines||{};
window.__timelines["main"]=tl;
</script></body></html>
"""

html = (html.replace("__DUR__", str(DUR)).replace("__MASCOT__", mascot)
        .replace("__GSAP__", gsap).replace("__MOTION__", motion_js)
        .replace("__WORLD__", world_js).replace("__MASCOTJS__", mascot_js)
        .replace("__CUES__", json.dumps(cues)).replace("__CAPS__", json.dumps(caps)))
OUT.write_text(html)
print("wrote", OUT, len(html) // 1024, "KB,", len(cues), "cues,", len(caps), "captions")
