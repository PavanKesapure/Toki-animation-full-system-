#!/usr/bin/env python3
"""Generate web/index.html for lightning-strikes-up Three.js inserts:
Toki SVG + GSAP + mascot/acting/engagement + lip-sync cues + HUD/mega/chip/
stamp + SVG leader-line layer. Warm amber dusk anti-default look.
Importmap: three + three.quarks (VFX.md). Run after prep_audio.py."""
import json, pathlib
EP=pathlib.Path(__file__).resolve().parent; ROOT=EP.parents[1]
mascot=(ROOT/"mascot-v3/mascot-v3.svg").read_text(); mascot=mascot[mascot.index("<svg"):]
cues=json.loads((EP/"cues.json").read_text())["mouthCues"] if (EP/"cues.json").exists() else []
html="""<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1920px;height:1080px;overflow:hidden;font-family:"DejaVu Sans",sans-serif;
 background:linear-gradient(180deg,#33505a 0%,#7a5a44 42%,#c97a38 68%,#3a2a22 100%)}
#c{position:absolute;inset:0}
#vig{position:absolute;inset:0;pointer-events:none;z-index:5;
 background:radial-gradient(ellipse at center,transparent 55%,rgba(26,14,6,.55) 100%)}
#flash{position:absolute;inset:0;pointer-events:none;z-index:6;background:#FFF6E9;opacity:0}
#leaders{position:absolute;inset:0;z-index:14;pointer-events:none}
#mascot-wrap{position:absolute;left:0;top:0;width:300px;z-index:20;transform-origin:50% 50%}
#mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
 filter:drop-shadow(0 14px 18px rgba(30,16,4,.55))}
.label{position:absolute;z-index:15;transform:translate(-50%,-50%);white-space:nowrap;
 background:linear-gradient(160deg,rgba(43,32,24,.94),rgba(26,20,16,.92));
 border:1.5px solid rgba(255,240,214,.25);border-left:8px solid #FFB84D;border-radius:18px;
 padding:13px 23px;color:#FFF6E9;opacity:0;box-shadow:0 14px 38px rgba(20,10,2,.5)}
.label .t{font-size:39px;font-weight:900}.label .s{font-size:26px;font-weight:700;color:#E8D9BC}
#mega{position:absolute;left:70px;top:52px;z-index:16;color:#FFF6E9;opacity:0;
 font-size:96px;font-weight:900;line-height:.95;text-shadow:0 6px 0 #2B1A0C,0 14px 44px rgba(20,10,2,.65)}
#mega .sub{font-size:44px;color:#FFB84D}
#hud{position:absolute;right:52px;top:48px;width:540px;z-index:16;color:#FFF6E9;opacity:0;
 background:linear-gradient(160deg,rgba(43,32,24,.94),rgba(26,20,16,.92));
 border:1.5px solid rgba(255,240,214,.25);border-radius:20px;padding:19px 25px;
 box-shadow:0 14px 38px rgba(20,10,2,.5)}
#hud .lab{font-size:25px;font-weight:800;letter-spacing:1.6px;color:#E8D9BC}
#hud .big{font-size:72px;font-weight:900;line-height:1.05}
#hud .row{display:flex;justify-content:space-between;font-size:27px;font-weight:800;margin-top:8px;white-space:nowrap}
#hud .track{height:26px;border-radius:13px;background:rgba(255,240,214,.16);overflow:hidden;margin-top:14px}
#hud-fill{height:100%;width:0%;background:linear-gradient(90deg,#2FBFA8,#FFB84D,#FF5A3C);border-radius:13px}
#chip{position:absolute;left:620px;bottom:165px;z-index:16;opacity:0;
 background:linear-gradient(160deg,#FFB84D,#E87A2E);color:#2B1A0C;font-size:37px;
 font-weight:900;padding:15px 27px;border-radius:20px;box-shadow:0 14px 38px rgba(20,10,2,.5)}
#stamp{position:absolute;left:110px;bottom:190px;z-index:16;opacity:0;transform:rotate(-9deg);
 border:10px solid #FF5A3C;color:#FF5A3C;font-size:76px;font-weight:900;
 padding:8px 34px;border-radius:24px;background:rgba(43,26,12,.6)}
</style></head><body>
<canvas id="c" width="1920" height="1080"></canvas>
<div id="vig"></div><div id="flash"></div>
<svg id="leaders" width="1920" height="1080" viewBox="0 0 1920 1080"></svg>
<div id="labels"></div>
<div id="mega"></div><div id="hud"></div><div id="chip"></div><div id="stamp"></div>
<div id="mascot-wrap">__MASCOT__</div>
<script>__GSAP__</script><script>__MASCOTJS__</script><script>__ACTING__</script><script>__ENGAGE__</script>
<script>window.CUES=__CUES__;</script>
<script type="importmap">{"imports":{"three":"./lib/three.module.js","three.quarks":"./lib/three.quarks.esm.js"}}</script>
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
