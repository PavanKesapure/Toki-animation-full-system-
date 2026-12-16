#!/usr/bin/env python3
"""Generate web/index.html for stealth-plane Three.js inserts: Toki SVG +
GSAP + mascot/acting/engagement + lip-sync cues + radar scope HUD + SVG
leader-line layer (LabelProjector) + echo meter. Toki lives INSIDE inserts,
projected from 3D anchors. Run after prep_audio.py."""
import json, pathlib
EP=pathlib.Path(__file__).resolve().parent; ROOT=EP.parents[1]
mascot=(ROOT/"mascot-v3/mascot-v3.svg").read_text(); mascot=mascot[mascot.index("<svg"):]
cues=json.loads((EP/"cues.json").read_text())["mouthCues"] if (EP/"cues.json").exists() else []
html="""<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1920px;height:1080px;overflow:hidden;font-family:"DejaVu Sans",sans-serif;
 background:radial-gradient(1250px 820px at 50% 40%,#23234a 0%,#14142e 55%,#0a0a1e 100%)}
#c{position:absolute;inset:0}
#vig{position:absolute;inset:0;pointer-events:none;z-index:5;
 background:radial-gradient(ellipse at center,transparent 52%,rgba(4,4,16,.6) 100%)}
#leaders{position:absolute;inset:0;z-index:14;pointer-events:none}
#mascot-wrap{position:absolute;left:0;top:0;width:300px;z-index:20;transform-origin:50% 50%}
#mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
 filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
.label{position:absolute;z-index:15;transform:translate(-50%,-50%);white-space:nowrap;
 background:linear-gradient(160deg,rgba(20,20,46,.93),rgba(10,10,28,.91));
 border:1.5px solid rgba(255,255,255,.18);border-left:8px solid #FFC24B;border-radius:18px;
 padding:13px 23px;color:#fff;opacity:0;box-shadow:0 14px 38px rgba(0,0,0,.45)}
.label .t{font-size:39px;font-weight:900}.label .s{font-size:26px;font-weight:700;color:#c9c6ee}
#mega{position:absolute;left:70px;top:52px;z-index:16;color:#FFF6E9;opacity:0;
 font-size:88px;font-weight:900;line-height:.95;text-shadow:0 6px 0 #14102A,0 14px 44px rgba(0,0,0,.6)}
#mega .sub{font-size:40px;color:#FFC24B}
#hud{position:absolute;right:52px;top:48px;width:520px;z-index:16;color:#fff;opacity:0;
 background:linear-gradient(160deg,rgba(20,20,46,.93),rgba(10,10,28,.91));
 border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:19px 25px;
 box-shadow:0 14px 38px rgba(0,0,0,.45)}
#hud .lab{font-size:25px;font-weight:800;letter-spacing:1.6px;color:#c9c6ee}
#hud .big{font-size:74px;font-weight:900;line-height:1.05}
#hud .row{display:flex;justify-content:space-between;font-size:27px;font-weight:800;margin-top:8px;white-space:nowrap}
#hud .track{height:26px;border-radius:13px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:14px}
#hud-fill{height:100%;width:0%;background:linear-gradient(90deg,#2EE6A8,#FFC24B,#FF3B30);border-radius:13px}
#chip{position:absolute;right:52px;bottom:150px;z-index:16;opacity:0;
 background:linear-gradient(160deg,#FFC24B,#F07F2E);color:#241A38;font-size:37px;
 font-weight:900;padding:15px 27px;border-radius:20px;box-shadow:0 14px 38px rgba(0,0,0,.45)}
#stamp{position:absolute;left:110px;bottom:175px;z-index:16;opacity:0;transform:rotate(-9deg);
 border:10px solid #FF3B30;color:#FF3B30;font-size:80px;font-weight:900;
 padding:8px 34px;border-radius:24px;background:rgba(16,16,38,.55)}
#ring{position:absolute;left:960px;top:540px;width:640px;height:640px;margin:-320px;z-index:14;
 border:14px solid #FFC24B;border-radius:50%;opacity:0;pointer-events:none}
/* radar scope HUD */
#scope{position:absolute;right:52px;bottom:150px;width:430px;height:430px;z-index:16;opacity:0;
 border-radius:50%;background:radial-gradient(circle,#06281c 0%,#04170f 72%,#020d08 100%);
 border:6px solid rgba(46,230,168,.55);box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 60px rgba(46,230,168,.18);
 overflow:hidden}
#scope .ringline{position:absolute;border:2px solid rgba(46,230,168,.4);border-radius:50%}
#scope .cross{position:absolute;background:rgba(46,230,168,.3)}
#sweep{position:absolute;left:50%;top:50%;width:50%;height:5px;transform-origin:0 50%;
 background:linear-gradient(90deg,rgba(46,230,168,.95),rgba(46,230,168,0))}
#sweepglow{position:absolute;inset:0;border-radius:50%;
 background:conic-gradient(from 0deg,rgba(46,230,168,.34),rgba(46,230,168,0) 70deg,transparent 360deg)}
.blip{position:absolute;border-radius:50%;transform:translate(-50%,-50%);
 background:#7CFFC4;box-shadow:0 0 26px 8px rgba(46,230,168,.75)}
#scope-lab{position:absolute;right:52px;bottom:592px;z-index:16;opacity:0;color:#7CFFC4;
 font-size:27px;font-weight:900;letter-spacing:2.5px;text-shadow:0 3px 10px rgba(0,0,0,.7)}
</style></head><body>
<canvas id="c" width="1920" height="1080"></canvas>
<div id="vig"></div>
<svg id="leaders" width="1920" height="1080" viewBox="0 0 1920 1080"></svg>
<div id="labels"></div>
<div id="mega"></div><div id="hud"></div><div id="chip"></div><div id="stamp"></div><div id="ring"></div>
<div id="scope-lab">RADAR SCOPE</div>
<div id="scope">
 <div class="ringline" style="inset:16%"></div><div class="ringline" style="inset:33%"></div>
 <div class="cross" style="left:50%;top:0;width:2px;height:100%"></div>
 <div class="cross" style="top:50%;left:0;height:2px;width:100%"></div>
 <div id="sweepglow"></div><div id="sweep"></div>
 <div class="blip" id="blip-bird" style="left:68%;top:30%;width:44px;height:44px;opacity:0"></div>
 <div class="blip" id="blip-jet" style="left:38%;top:58%;width:18px;height:18px;opacity:0"></div>
 <div class="blip" id="blip-big" style="left:50%;top:42%;width:96px;height:96px;opacity:0;background:#FFE29A;box-shadow:0 0 40px 14px rgba(255,194,75,.8)"></div>
</div>
<div id="mascot-wrap">__MASCOT__</div>
<script>__GSAP__</script><script>__MASCOTJS__</script><script>__ACTING__</script><script>__ENGAGE__</script>
<script>window.CUES=__CUES__;</script>
<script type="importmap">{"imports":{"three":"./lib/three.module.js"}}</script>
<script type="module" src="./main.js"></script>
</body></html>"""
html=(html.replace("__MASCOT__",mascot)
 .replace("__GSAP__",(ROOT/"assets/gsap.min.js").read_text())
 .replace("__MASCOTJS__",(ROOT/"mascot-v3/mascot-v3.js").read_text())
 .replace("__ACTING__",(ROOT/"mascot-v3/acting.js").read_text())
 .replace("__ENGAGE__",(ROOT/"motion/engagement.js").read_text())
 .replace("__CUES__",json.dumps(cues)))
(EP/"web/index.html").write_text(html)
print("web/index.html",len(html)//1024,"KB cues",len(cues))
