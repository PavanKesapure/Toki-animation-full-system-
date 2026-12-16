#!/usr/bin/env python3
"""Generate web/index.html for Three.js inserts: embeds Toki SVG + GSAP +
mascot/acting/engagement JS + lip-sync cues, so Toki lives INSIDE the 3D
insert (falls/tumbles/flips) — no corner-crop composite. Run after prep."""
import json, pathlib
EP=pathlib.Path(__file__).resolve().parent; ROOT=EP.parents[1]
mascot=(ROOT/"mascot-v3/mascot-v3.svg").read_text(); mascot=mascot[mascot.index("<svg"):]
cues=json.loads((EP/"cues.json").read_text())["mouthCues"] if (EP/"cues.json").exists() else []
html="""<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1920px;height:1080px;overflow:hidden;font-family:"DejaVu Sans",sans-serif;
 background:radial-gradient(1250px 820px at 50% 42%,#2e2c5c 0%,#1c1b3c 55%,#100f24 100%)}
#c{position:absolute;inset:0}
#vig{position:absolute;inset:0;pointer-events:none;z-index:5;
 background:radial-gradient(ellipse at center,transparent 52%,rgba(5,4,18,.58) 100%)}
#mascot-wrap{position:absolute;left:0;top:0;width:300px;z-index:20;transform-origin:50% 50%}
#mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
 filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
.label{position:absolute;z-index:15;transform:translate(-50%,-50%);white-space:nowrap;
 background:linear-gradient(160deg,rgba(24,22,52,.92),rgba(13,12,32,.90));
 border:1.5px solid rgba(255,255,255,.18);border-left:8px solid #FFC24B;border-radius:18px;
 padding:14px 24px;color:#fff;opacity:0;box-shadow:0 14px 38px rgba(0,0,0,.45)}
.label .t{font-size:40px;font-weight:900}.label .s{font-size:27px;font-weight:700;color:#c9c6ee}
#mega{position:absolute;left:70px;top:56px;z-index:16;color:#FFF6E9;opacity:0;
 font-size:150px;font-weight:900;line-height:.95;text-shadow:0 6px 0 #14102A,0 14px 44px rgba(0,0,0,.6)}
#mega .sub{font-size:52px;color:#FFC24B}
#hud{position:absolute;right:56px;top:52px;width:540px;z-index:16;color:#fff;opacity:0;
 background:linear-gradient(160deg,rgba(24,22,52,.92),rgba(13,12,32,.90));
 border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:20px 26px;
 box-shadow:0 14px 38px rgba(0,0,0,.45)}
#hud .lab{font-size:25px;font-weight:800;letter-spacing:1.6px;color:#c9c6ee}
#hud .big{font-size:76px;font-weight:900;line-height:1.05}
#hud .row{display:flex;justify-content:space-between;font-size:27px;font-weight:800;margin-top:8px;white-space:nowrap}
#hud .track{height:26px;border-radius:13px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:14px}
#hud-fill{height:100%;width:0%;background:linear-gradient(90deg,#FFC24B,#FF3B30);border-radius:13px}
#chip{position:absolute;right:56px;bottom:150px;z-index:16;opacity:0;
 background:linear-gradient(160deg,#FFC24B,#F07F2E);color:#241A38;font-size:38px;
 font-weight:900;padding:16px 28px;border-radius:20px;box-shadow:0 14px 38px rgba(0,0,0,.45)}
#stamp{position:absolute;left:120px;bottom:170px;z-index:16;opacity:0;transform:rotate(-9deg);
 border:10px solid #FF3B30;color:#FF3B30;font-size:84px;font-weight:900;
 padding:8px 34px;border-radius:24px;background:rgba(20,16,42,.55)}
#ring{position:absolute;left:960px;top:540px;width:640px;height:640px;margin:-320px;z-index:14;
 border:14px solid #FFC24B;border-radius:50%;opacity:0;pointer-events:none}
</style></head><body>
<canvas id="c" width="1920" height="1080"></canvas>
<div id="vig"></div><div id="labels"></div>
<div id="mega"></div><div id="hud"></div><div id="chip"></div><div id="stamp"></div><div id="ring"></div>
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
