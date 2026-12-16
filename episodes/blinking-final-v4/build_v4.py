#!/usr/bin/env python3
"""Blinking v3 demo (56s): v2 art quality + visual-explanation grammar.
Every narration claim gets its visual on the exact word (words.json).
Hero = the explained thing (real eye / cross-section / layers);
Toki = small presenter at side. See ../../VISUAL-EXPLANATION-RULES.md"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).parent / "blinking-final-v4.html"
DUR = 85.0

mascot = (ROOT / "mascot-v3/mascot-v3.svg").read_text()
mascot = mascot[mascot.index("<svg"):]
world_js = (ROOT / "world/world.js").read_text()
mascot_js = (ROOT / "mascot-v3/mascot-v3.js").read_text()
motion_js = (ROOT / "motion/motion.js").read_text()
gsap = (ROOT / "assets/gsap.min.js").read_text()

words = [w for w in json.loads((ROOT / "episodes/blinking/words.json").read_text())
         if w["start"] < DUR]
cues = [c for c in json.loads((ROOT / "episodes/blinking/cues.json").read_text())["mouthCues"]
        if c["start"] < DUR]
caps, cur = [], []
for w in words:
    cur.append(w)
    if len(cur) == 4 or w["word"].endswith((".", "?")):
        caps.append({"t": cur[0]["start"], "text": " ".join(x["word"] for x in cur)})
        cur = []
if cur:
    caps.append({"t": cur[0]["start"], "text": " ".join(x["word"] for x in cur)})

html = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#1d1430;
    font-family:"DejaVu Sans",sans-serif}
  #root{position:relative;width:100%;height:100%}
  .world{position:absolute;inset:-40px;opacity:.38;filter:blur(3px) brightness(.7)}
  .world svg{width:100%;height:100%;display:block}
  #mascot-wrap{position:absolute;left:60px;bottom:110px;width:380px;z-index:30}
  #mascot-wrap svg{width:100%;height:auto;display:block;
    filter:drop-shadow(0 14px 18px rgba(10,6,24,.45))}
  .stage{position:absolute;left:430px;top:40px;width:1430px;height:900px;z-index:10}
  .stage svg{width:100%;height:100%;display:block;overflow:visible}
  .title{position:absolute;z-index:25;color:#FFF6E9;font-weight:900;
    text-shadow:0 6px 0 rgba(30,20,50,.55),0 14px 34px rgba(10,6,24,.5)}
  #t-stop{left:470px;top:56px;font-size:104px;line-height:1}
  #t-stop .accent{color:#FFC24B}
  .chip{position:absolute;z-index:25;background:rgba(255,246,233,.97);
    border:6px solid #2E2240;border-radius:28px;padding:20px 34px;color:#2E2240;
    box-shadow:0 16px 0 rgba(30,20,50,.35);opacity:0}
  .chip .big{font-size:92px;font-weight:900;line-height:1;color:#F04E3E}
  .chip .sub{font-size:38px;font-weight:700;margin-top:6px}
  #chip-min{right:90px;top:70px}
  #chip-day{right:90px;top:70px}
  #chip-screen{right:90px;top:70px}
  #chip-screen .big{color:#7A4FD0}
  #screen-frame{position:absolute;right:120px;bottom:170px;width:430px;height:290px;
    z-index:12;background:linear-gradient(160deg,#BFE9FF,#6FC3F2);border:10px solid #2E2240;
    border-radius:26px;opacity:0;box-shadow:0 0 90px 18px rgba(140,210,255,.55)}
  #screen-frame .bar{height:34px;background:rgba(46,34,64,.35);border-radius:12px;margin:34px 36px}
  #screen-frame .bar.s{width:55%}
  .lbl{position:absolute;z-index:26;color:#FFF6E9;font-weight:900;font-size:46px;
    background:rgba(36,23,54,.88);border:4px solid #FFF6E9;border-radius:20px;
    padding:10px 26px;opacity:0;white-space:nowrap}
  #lbl-film{right:150px;top:120px}
  #lbl-hair{right:150px;top:230px;font-size:40px}
  #lbl-break{right:130px;top:110px;color:#FFB3A7}
  #lbl-blur{right:170px;top:120px}
  #lbl-flood{right:130px;top:100px}
  #lbl-o2{right:130px;top:110px}
  #lbl-cells{right:110px;top:100px;color:#FFB3A7}
  #lbl-day{right:120px;top:96px;color:#FFB3A7}
  #brain-chip{right:120px;top:90px}
  #brain-chip .big{font-size:64px;color:#7A4FD0}
  #caption{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);z-index:50;
    background:rgba(29,20,48,.9);color:#FFF6E9;font-size:46px;font-weight:700;
    padding:16px 40px;border-radius:24px;white-space:nowrap}
  #v3tag{position:absolute;right:56px;bottom:44px;z-index:50;color:#FFF6E9;
    background:#2E9E6B;border:5px solid #2E2240;border-radius:18px;
    font-size:34px;font-weight:900;padding:8px 22px}
  .tick{position:absolute;z-index:24;width:16px;height:44px;border-radius:8px;
    background:#FFC24B;border:3px solid #2E2240;opacity:0}
  #chip-timer{right:120px;top:80px} #chip-timer .big{color:#7A4FD0}
  #chip-final{right:120px;top:80px}
  #animal-stage{position:absolute;left:430px;top:40px;width:1430px;height:900px;z-index:11;opacity:0}
  #animal-stage svg{width:100%;height:100%;display:block;overflow:visible}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
  <div class="world" id="w1"></div>

  <!-- HERO 1: realistic eye -->
  <div class="stage" id="eye-stage">
    <svg id="eye-svg" viewBox="0 0 1400 900">
      <defs>
        <radialGradient id="irisG" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="#F7C873"/><stop offset="45%" stop-color="#C47A2B"/>
          <stop offset="78%" stop-color="#7A4416"/><stop offset="100%" stop-color="#4A2808"/>
        </radialGradient>
        <radialGradient id="scleraG" cx="50%" cy="46%" r="72%">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="70%" stop-color="#FDF3E7"/>
          <stop offset="100%" stop-color="#F3D9C4"/>
        </radialGradient>
        <clipPath id="almond"><path d="M90,450 Q700,60 1310,450 Q700,840 90,450 Z"/></clipPath>
        <linearGradient id="lidG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F2B98A"/><stop offset="100%" stop-color="#E09A66"/>
        </linearGradient>
        <linearGradient id="tearG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#AEE9FA" stop-opacity=".85"/>
          <stop offset="100%" stop-color="#4FB3E8" stop-opacity=".95"/>
        </linearGradient>
      </defs>
      <g id="eye-inner" clip-path="url(#almond)">
        <path d="M90,450 Q700,60 1310,450 Q700,840 90,450 Z" fill="url(#scleraG)"/>
        <g id="veins" opacity="0" stroke="#D94F3D" stroke-width="5" fill="none" stroke-linecap="round">
          <path d="M120,430 Q300,400 430,430 Q360,455 300,470"/>
          <path d="M150,520 Q320,540 440,500"/>
          <path d="M1280,420 Q1100,390 970,430 Q1050,460 1110,475"/>
          <path d="M1250,530 Q1080,550 960,505"/>
          <path d="M700,120 Q690,230 660,300"/>
        </g>
        <circle cx="700" cy="450" r="238" fill="url(#irisG)"/>
        <g id="spokes"></g>
        <circle cx="700" cy="450" r="238" fill="none" stroke="#3A2006" stroke-width="14"/>
        <circle id="pupil" cx="700" cy="450" r="96" fill="#140B04"/>
        <circle cx="628" cy="368" r="42" fill="#FFFFFF" opacity=".95"/>
        <circle cx="772" cy="528" r="20" fill="#FFFFFF" opacity=".8"/>
        <ellipse id="gloss" cx="700" cy="450" rx="300" ry="270" fill="#BFE9FF" opacity=".14"/>
        <g id="dust" opacity="0" fill="#8A6B45">
          <circle cx="330" cy="330" r="13"/><circle cx="1020" cy="300" r="10"/>
          <circle cx="900" cy="620" r="14"/><circle cx="420" cy="600" r="9"/>
          <circle cx="700" cy="210" r="8"/>
        </g>
        <rect id="flood" x="60" y="900" width="1280" height="760" fill="url(#tearG)"/>
        <g id="sores" opacity="0">
          <circle cx="560" cy="560" r="34" fill="#F04E3E" opacity=".75"/>
          <circle cx="860" cy="350" r="26" fill="#F04E3E" opacity=".7"/>
          <ellipse cx="700" cy="450" rx="150" ry="120" fill="#FFFFFF" opacity=".45"/>
        </g>
        <rect id="darken" x="60" y="60" width="1280" height="780" fill="#140B24" opacity="0"/>
      </g>
      <path d="M90,450 Q700,60 1310,450 Q700,840 90,450 Z" fill="none"
            stroke="#2E2240" stroke-width="12"/>
      <g id="lid-top">
        <path d="M90,450 Q700,60 1310,450 L1310,190 Q700,-200 90,190 Z" fill="url(#lidG)"
              stroke="#2E2240" stroke-width="10"/>
        <g id="lashes" stroke="#2E2240" stroke-width="11" stroke-linecap="round"></g>
      </g>
      <path id="lid-bot" d="M90,450 Q700,840 1310,450 L1310,710 Q700,1100 90,710 Z"
            fill="url(#lidG)" stroke="#2E2240" stroke-width="10" opacity=".96"/>
      <g id="heat" opacity="0" stroke="#FF8A5C" stroke-width="9" fill="none" stroke-linecap="round">
        <path d="M420,120 q26,-44 0,-88 q-26,-44 0,-80"/>
        <path d="M700,90 q26,-44 0,-88 q-26,-44 0,-80"/>
        <path d="M980,120 q26,-44 0,-88 q-26,-44 0,-80"/>
      </g>
      <g id="rays" opacity="0" stroke="#FFE9A8" stroke-width="10" stroke-linecap="round">
        <path d="M180,180 L470,380"/><path d="M180,720 L470,520"/>
        <path d="M1220,180 L930,380"/><path d="M1220,720 L930,520"/>
      </g>
      <path id="signal" d="M1240,120 Q980,60 760,150" fill="none" stroke="#FFC24B"
            stroke-width="12" stroke-linecap="round" stroke-dasharray="26 22" opacity="0"/>
    </svg>
  </div>

  <!-- HERO 2: cross-section / tear-film mechanism -->
  <div class="stage" id="x-stage" style="opacity:0">
    <svg id="x-svg" viewBox="0 0 1400 900">
      <defs>
        <linearGradient id="corneaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DFF4FF"/><stop offset="100%" stop-color="#8FCBF0"/>
        </linearGradient>
      </defs>
      <!-- eyeball body + cornea dome -->
      <circle cx="620" cy="620" r="430" fill="#FDF3E7" stroke="#2E2240" stroke-width="12"/>
      <circle cx="620" cy="620" r="250" fill="url(#irisG)"/>
      <circle cx="620" cy="620" r="104" fill="#140B04"/>
      <path id="cornea" d="M250,470 Q620,120 990,470 Q620,330 250,470 Z"
            fill="url(#corneaG)" stroke="#2E2240" stroke-width="9" opacity=".92"/>
      <!-- tear film layers stacked on cornea -->
      <path id="layer-mucin" d="M262,452 Q620,128 978,452 Q620,318 262,452 Z"
            fill="#FF8FA3" opacity="0"/>
      <path id="layer-water" d="M262,428 Q620,104 978,428 Q620,296 262,428 Z"
            fill="#4FB3E8" opacity="0"/>
      <path id="layer-oil" d="M262,404 Q620,82 978,404 Q620,276 262,404 Z"
            fill="#F5A623" opacity="0"/>
      <g id="film-cracks" opacity="0" stroke="#7A4A21" stroke-width="7" fill="none" stroke-linecap="round">
        <path d="M380,330 l60,26 l-30,40 l70,18"/>
        <path d="M640,250 l-14,58 l58,22 l-26,48"/>
        <path d="M860,330 l-64,20 l34,42 l-66,14"/>
      </g>
      <!-- lid wiper sweeping the film -->
      <g id="wiper" opacity="0">
        <path d="M180,300 Q620,-40 1060,300 L1060,150 Q620,-160 180,150 Z"
              fill="url(#lidG)" stroke="#2E2240" stroke-width="10"/>
        <path d="M220,292 Q620,6 1020,292" fill="none" stroke="#2E2240" stroke-width="13"/>
      </g>
      <!-- hair scale comparison -->
      <g id="hair" opacity="0">
        <path d="M1180,180 Q1150,420 1185,660" fill="none" stroke="#3A2410" stroke-width="40" stroke-linecap="round"/>
        <path d="M1180,180 Q1150,420 1185,660" fill="none" stroke="#D9A45C" stroke-width="20" stroke-linecap="round"/>
      </g>
      <!-- evaporation arrows (blocked by oil) -->
      <g id="evap" opacity="0" stroke="#7A4FD0" stroke-width="10" fill="none" stroke-linecap="round">
        <path d="M420,300 q-8,-60 6,-110"/><path d="M620,240 q-8,-60 6,-110"/>
        <path d="M820,300 q-8,-60 6,-110"/>
      </g>
      <g id="evap-x" opacity="0" stroke="#F04E3E" stroke-width="13" stroke-linecap="round">
        <path d="M396,238 l60,60 M456,238 l-60,60"/>
        <path d="M596,178 l60,60 M656,178 l-60,60"/>
        <path d="M796,238 l60,60 M856,238 l-60,60"/>
      </g>
      <!-- oxygen bubbles travelling through tears into cornea -->
      <g id="o2" opacity="0">
        <circle class="o2b" cx="430" cy="150" r="30" fill="#BFE9FF" stroke="#2E7FB8" stroke-width="6"/>
        <circle class="o2b" cx="620" cy="110" r="36" fill="#BFE9FF" stroke="#2E7FB8" stroke-width="6"/>
        <circle class="o2b" cx="810" cy="150" r="30" fill="#BFE9FF" stroke="#2E7FB8" stroke-width="6"/>
        <text x="430" y="162" font-size="34" font-weight="900" text-anchor="middle" fill="#2E5F8A">O₂</text>
        <text x="620" y="123" font-size="40" font-weight="900" text-anchor="middle" fill="#2E5F8A">O₂</text>
        <text x="810" y="162" font-size="34" font-weight="900" text-anchor="middle" fill="#2E5F8A">O₂</text>
      </g>
      <g id="vessels" opacity="0">
        <path d="M180,760 Q360,700 470,760" fill="none" stroke="#D94F3D" stroke-width="16" stroke-linecap="round"/>
        <path d="M1060,760 Q880,700 770,760" fill="none" stroke="#D94F3D" stroke-width="16" stroke-linecap="round"/>
        <g stroke="#F04E3E" stroke-width="16" stroke-linecap="round">
          <path d="M240,700 l90,90 M330,700 l-90,90"/>
          <path d="M920,700 l90,90 M1010,700 l-90,90"/>
        </g>
      </g>
      <!-- surface cells drying/cracking + germs -->
      <g id="cells" opacity="0"></g>
      <g id="germs" opacity="0"></g>
      <!-- layer labels with leader lines -->
      <g id="x-labels" font-weight="900">
        <g id="xl-oil" opacity="0">
          <path d="M760,190 L1080,150" stroke="#FFF6E9" stroke-width="6"/>
          <rect x="1080" y="104" width="300" height="92" rx="22" fill="#F5A623" stroke="#2E2240" stroke-width="6"/>
          <text x="1230" y="166" font-size="52" text-anchor="middle" fill="#2E2240">OIL</text>
        </g>
        <g id="xl-water" opacity="0">
          <path d="M800,270 L1080,300" stroke="#FFF6E9" stroke-width="6"/>
          <rect x="1080" y="254" width="300" height="92" rx="22" fill="#4FB3E8" stroke="#2E2240" stroke-width="6"/>
          <text x="1230" y="316" font-size="52" text-anchor="middle" fill="#2E2240">WATER</text>
        </g>
        <g id="xl-mucin" opacity="0">
          <path d="M780,350 L1080,450" stroke="#FFF6E9" stroke-width="6"/>
          <rect x="1080" y="404" width="300" height="92" rx="22" fill="#FF8FA3" stroke="#2E2240" stroke-width="6"/>
          <text x="1230" y="466" font-size="52" text-anchor="middle" fill="#2E2240">MUCIN</text>
        </g>
      </g>
    </svg>
  </div>

  <h1 class="title" id="t-stop">STOP<br/><span class="accent">BLINKING.</span></h1>
  <div class="chip" id="chip-min"><div class="big" id="num-min">0</div>
    <div class="sub">blinks every minute</div></div>
  <div class="chip" id="chip-day"><div class="big" id="num-day">≈0</div>
    <div class="sub">tiny windshield wipes a day</div></div>
  <div class="chip" id="chip-screen"><div class="big">15–20 → 5–7</div>
    <div class="sub">blinks a minute at screens</div></div>
  <div id="screen-frame"><div class="bar"></div><div class="bar s"></div><div class="bar"></div></div>
  <div class="lbl" id="lbl-film">tear film — spread by every blink</div>
  <div class="lbl" id="lbl-hair">thinner than this hair →</div>
  <div class="lbl" id="lbl-break">seconds later: film breaks apart</div>
  <div class="lbl" id="lbl-blur">dry patches scatter light → blur</div>
  <div class="lbl" id="lbl-flood">flood tears… but no wipers</div>
  <div class="lbl" id="lbl-o2">no blood vessels — oxygen through tears</div>
  <div class="lbl" id="lbl-cells">surface cells dry out · crack · infection</div>
  <div class="lbl" id="lbl-day">a full day: sores · scarring · sight at risk</div>
  <div class="chip" id="brain-chip"><div class="big">🧠 BRAIN: BLINK!</div>
    <div class="sub">pain forces the rescue blink</div></div>

  <div class="tick" style="left:1500px;top:330px"></div>
  <div class="tick" style="left:1560px;top:330px"></div>
  <div class="tick" style="left:1620px;top:330px"></div>
  <div class="tick" style="left:1680px;top:330px"></div>
  <div class="tick" style="left:1740px;top:330px"></div>

  
  <div id="animal-stage"><svg viewBox="0 0 1400 900">
    <g id="snake">
      <path d="M180,700 Q420,520 620,620 Q860,740 1080,560 Q1240,430 1180,300 Q1130,190 950,180 Q760,170 700,300" fill="none" stroke="#3E9E5C" stroke-width="150" stroke-linecap="round"/>
      <path d="M180,700 Q420,520 620,620 Q860,740 1080,560 Q1240,430 1180,300 Q1130,190 950,180 Q760,170 700,300" fill="none" stroke="#57C878" stroke-width="104" stroke-linecap="round"/>
      <g fill="#2E7D46" opacity=".55"><ellipse cx="420" cy="590" rx="46" ry="26"/><ellipse cx="760" cy="660" rx="50" ry="28"/><ellipse cx="1050" cy="540" rx="44" ry="24"/></g>
      <ellipse cx="700" cy="300" rx="190" ry="150" fill="#57C878" stroke="#2E2240" stroke-width="10"/>
      <path d="M880,330 Q980,360 1040,330" fill="none" stroke="#D94F3D" stroke-width="14" stroke-linecap="round"/>
      <path d="M1040,330 l70,-26 M1040,330 l74,18" stroke="#D94F3D" stroke-width="12" stroke-linecap="round"/>
      <circle cx="660" cy="270" r="86" fill="#F7C873" stroke="#2E2240" stroke-width="9"/>
      <ellipse cx="660" cy="270" rx="18" ry="62" fill="#140B04"/>
      <circle cx="630" cy="232" r="20" fill="#fff" opacity=".9"/>
      <path id="goggle" d="M545,270 Q660,120 775,270 Q660,420 545,270Z" fill="#BFE9FF" opacity=".38" stroke="#EAF7FF" stroke-width="10"/>
      <path d="M585,205 Q640,160 710,180" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".85"/>
    </g>
    <g id="fish" opacity="0">
      <path d="M300,180 L1100,180 L1010,760 Q700,850 390,760Z" fill="#BFE9FF" opacity=".35" stroke="#EAF7FF" stroke-width="10"/>
      <path d="M330,330 Q700,270 1070,330 L1010,760 Q700,850 390,760Z" fill="#4FB3E8" opacity=".55"/>
      <g id="drops" fill="#DFF6FF" opacity=".9"><circle cx="460" cy="430" r="17"/><circle cx="900" cy="500" r="21"/><circle cx="760" cy="640" r="14"/><circle cx="560" cy="660" r="12"/><circle cx="980" cy="380" r="13"/></g>
      <path d="M430,540 Q640,380 900,540 Q640,700 430,540Z" fill="#FF9F43" stroke="#2E2240" stroke-width="10"/>
      <path d="M880,540 L1080,420 L1040,540 L1080,660Z" fill="#F07F2E" stroke="#2E2240" stroke-width="10"/>
      <path d="M640,455 Q700,540 640,625" fill="none" stroke="#D96C1E" stroke-width="16"/>
      <circle cx="540" cy="515" r="42" fill="#fff" stroke="#2E2240" stroke-width="8"/>
      <circle cx="540" cy="515" r="19" fill="#140B04"/><circle cx="526" cy="500" r="8" fill="#fff"/>
      <path d="M455,575 Q500,600 545,575" fill="none" stroke="#2E2240" stroke-width="9" stroke-linecap="round"/>
    </g>
  </svg></div>
  <div class="chip" id="chip-timer"><div class="big" id="num-timer">0:00</div><div class="sub">champion starers gave up here</div></div>
  <div class="chip" id="chip-final"><div class="big">20,000×</div><div class="sub">rescues every single day</div></div>
  <div class="lbl" id="lbl-snake" style="right:130px;top:100px">snake: clear built-in goggles</div>
  <div class="lbl" id="lbl-fish" style="right:130px;top:100px">fish: lives in eye drops</div>
  <div class="lbl" id="lbl-try" style="left:470px;top:80px">every second feels longer…</div>
  <div id="mascot-wrap">__MASCOT__</div>
  <div id="caption"></div>
  
</div>
<script>__GSAP__</script>
<script>__MOTION__</script>
<script>__WORLD__</script>
<script>__MASCOTJS__</script>
<script>
document.getElementById("w1").innerHTML = World.svg("eyeworld");
// iris spokes + lashes + cells + germs (seeded, deterministic)
(function(){
  var s="",i,a,x1,y1,x2,y2;
  for(i=0;i<72;i++){a=i/72*Math.PI*2;
    x1=700+Math.cos(a)*104;y1=450+Math.sin(a)*104;
    x2=700+Math.cos(a)*(200+((i*37)%34));y2=450+Math.sin(a)*(200+((i*37)%34));
    s+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(i%3?"#8A5518":"#F2C063")+'" stroke-width="5" opacity=".55"/>';}
  document.getElementById("spokes").innerHTML=s;
  s="";
  for(i=0;i<=14;i++){var t=i/14, x=150+t*1100,
    y=(1-t)*(1-t)*450+2*t*(1-t)*60+t*t*450;
    s+='<line x1="'+x+'" y1="'+y+'" x2="'+(x+(t-.5)*80)+'" y2="'+(y-62)+'" />';}
  document.getElementById("lashes").innerHTML=s;
  s="";
  for(i=0;i<11;i++){var cx=330+i*58, cy=452-Math.sin(i/10*Math.PI)*150;
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="30" fill="#FFD9C4" stroke="#C46A4A" stroke-width="5"/>';}
  document.getElementById("cells").innerHTML=s;
  s="";
  [[420,300],[620,240],[820,300],[520,340],[720,330]].forEach(function(p){
    s+='<g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="26" fill="#7AC74F" stroke="#2E2240" stroke-width="5"/>';
    for(var k=0;k<8;k++){var aa=k/8*Math.PI*2;
      s+='<line x1="'+(p[0]+Math.cos(aa)*26)+'" y1="'+(p[1]+Math.sin(aa)*26)+
         '" x2="'+(p[0]+Math.cos(aa)*44)+'" y2="'+(p[1]+Math.sin(aa)*44)+
         '" stroke="#7AC74F" stroke-width="8" stroke-linecap="round"/>';}
    s+='</g>';});
  document.getElementById("germs").innerHTML=s;
})();

const tl = gsap.timeline({ paused: true });
const CUES = __CUES__, CAPS = __CAPS__;
function show(id,at){tl.set(id,{opacity:1},at);}
function hide(id,at){tl.set(id,{opacity:0},at);}
function lidBlink(at,dur){ // real eye blink: top lid sweeps down/up
  tl.to("#lid-top",{y:175,duration:dur*.42,ease:"power2.in"},at);
  tl.to("#lid-top",{y:-235,duration:dur*.58,ease:"power2.out"},at+dur*.42);
}
tl.set("#lid-top",{y:-235},0);           // lid raised: eye wide open
tl.set("#lid-bot",{y:235},0);

// 0.0 "Stop blinking." — REAL EYE hero, frozen open, veins+heat = burn
Motion.popIn(tl,"#t-stop",0.15,{from:.6});
tl.fromTo("#eye-stage",{scale:1.16},{scale:1,duration:2.6,ease:"power2.out"},0);
Mascot.pose(tl,"surprised",0.4,2.2);
tl.to("#veins",{opacity:.85,duration:1.6,ease:"sine.out"},1.3);   // "Feel that burn"
tl.to("#heat",{opacity:1,duration:.8},1.5);
tl.to("#pupil",{attr:{r:76},duration:1.2},1.3);

// 3.2 "You normally blink 15 to 20 times every minute" — eye blinks, ticks+counter
hide("#t-stop",3.1); hide("#heat",3.1);
tl.to("#veins",{opacity:.15,duration:.6},3.1);
[3.6,4.3,5.0,5.7,6.4].forEach(function(t){lidBlink(t,.42);});
document.querySelectorAll(".tick").forEach(function(el,i){
  tl.fromTo(el,{opacity:0,scaleY:.3},{opacity:1,scaleY:1,duration:.25},3.6+i*.7);});
Motion.popIn(tl,"#chip-min",3.9);
Motion.countUp(tl,document.getElementById("num-min"),4.0,{from:0,to:20,duration:2.4});
Mascot.pose(tl,"present",3.4,3.2); Mascot.lookAt(tl,12,-4,3.6);

// 7.4 "roughly 20,000 tiny windshield wipes every day" — lid = wiper, day counter
hide("#chip-min",7.3); tl.set(".tick",{opacity:0},7.3);
Motion.popIn(tl,"#chip-day",7.6);
Motion.countUp(tl,document.getElementById("num-day"),7.7,{from:0,to:20000,prefix:"≈",duration:2.6});
[8.0,8.9,9.8,10.7].forEach(function(t){lidBlink(t,.5);});
Mascot.pose(tl,"explain",7.6,3.4);

// 11.8 "Screens slash that to 5 to 7" — screen glow, blinks slow, veins return
hide("#chip-day",11.6);
Motion.popIn(tl,"#chip-screen",12.0);
tl.to("#screen-frame",{opacity:1,duration:.5},11.9);
lidBlink(12.6,.5); lidBlink(14.2,.6);
tl.to("#veins",{opacity:.6,duration:2.4},12.2);
Mascot.pose(tl,"worried",12.0,2.8);

// 15.0 "Each blink spreads a tear film thinner than a hair" — ZOOM to cross-section
hide("#chip-screen",14.9); hide("#screen-frame",14.9);
tl.to("#eye-stage",{scale:1.5,opacity:0,duration:.7,ease:"power2.in"},14.9);
tl.fromTo("#x-stage",{opacity:0,scale:.82},{opacity:1,scale:1,duration:.7,ease:"power2.out"},15.3);
tl.set("#wiper",{opacity:1,y:-260},15.2);
tl.to("#wiper",{y:120,duration:.9,ease:"power2.inOut"},15.5);      // lid sweeps film
tl.to("#layer-water",{opacity:.75,duration:.7},15.9);
tl.to("#wiper",{y:-320,opacity:0,duration:.7,ease:"power2.in"},16.6);
Motion.popIn(tl,"#lbl-film",15.9);
tl.to("#hair",{opacity:1,duration:.5},16.7);                        // "than a hair"
Motion.popIn(tl,"#lbl-hair",16.8);
Mascot.pose(tl,"present",15.4,2.6); Mascot.lookAt(tl,12,-6,15.6);

// 18.5 "Oil slows evaporation, water nourishes, mucin makes it stick"
// layers build ON the cornea, label+function visual per word
hide("#lbl-film",18.3); hide("#lbl-hair",18.3); hide("#hair",18.3);
tl.to("#layer-oil",{opacity:.9,duration:.5},18.46);                 // "Oil"
Motion.popIn(tl,"#xl-oil",18.55);
tl.to("#evap",{opacity:1,duration:.4},18.8);                        // evaporation rises…
tl.to("#evap-x",{opacity:1,duration:.3},19.15);                     // …oil blocks it
tl.to("#layer-water",{opacity:.95,duration:.5},19.94);              // "water nourishes"
Motion.popIn(tl,"#xl-water",20.05);
tl.to("#layer-mucin",{opacity:.9,duration:.5},21.34);               // "mucin"
Motion.popIn(tl,"#xl-mucin",21.45);
Mascot.explainBeats(tl,[18.6,20.0,21.4]);
Motion.sparkleBurst(tl,"#root",22.5,{x:62,y:34,count:14,seed:7});

// 23.4 "But stop, within seconds film breaks apart" — same diagram cracks
hide("#xl-oil",23.3); hide("#xl-water",23.3); hide("#xl-mucin",23.3);
hide("#evap",23.3); hide("#evap-x",23.3);
Motion.popIn(tl,"#lbl-break",24.4);
tl.to("#film-cracks",{opacity:1,duration:1.4,ease:"sine.out"},25.2);
tl.to("#layer-oil",{opacity:.35,duration:1.4},25.2);
tl.to("#layer-water",{opacity:.3,duration:1.4},25.2);
tl.to("#layer-mucin",{opacity:.35,duration:1.4},25.2);
Mascot.pose(tl,"surprised",23.6,2.6);

// 27.4 "Dry patches scatter light, vision blurs, dust stays" — back to eye, rays+blur+dust
hide("#lbl-break",27.3);
tl.to("#x-stage",{opacity:0,scale:.9,duration:.5},27.3);
tl.fromTo("#eye-stage",{opacity:0,scale:.92},{opacity:1,scale:1,duration:.5,immediateRender:false},27.6);
tl.to("#rays",{opacity:1,duration:.5},28.0);                        // scatter light
tl.to("#eye-inner",{filter:"blur(7px)",duration:.8},29.1);         // vision blurs
Motion.popIn(tl,"#lbl-blur",28.2);
tl.to("#dust",{opacity:1,duration:.6},30.1);                        // dust stays put
Mascot.pose(tl,"worried",27.8,3.0);

// 32.1 "flood tears, but without wipers they spill" — tears flood, lid locked open
hide("#lbl-blur",32.0); hide("#rays",32.0);
tl.to("#eye-inner",{filter:"blur(2px)",duration:.5},32.0);
Motion.popIn(tl,"#lbl-flood",32.6);
tl.to("#flood",{attr:{y:330},duration:2.2,ease:"power1.inOut"},33.4);
tl.to("#flood",{attr:{y:520},duration:1.4,ease:"power1.inOut"},36.0); // spills over
Mascot.pose(tl,"surprised",33.0,2.8);

// 37.8 "cornea has no blood vessels; oxygen through tears" — cross-section again
hide("#lbl-flood",37.6);
tl.to("#eye-stage",{opacity:0,duration:.5},37.6);
tl.fromTo("#x-stage",{opacity:0,scale:.92},{opacity:1,scale:1,duration:.5,immediateRender:false},37.9);
tl.set("#film-cracks",{opacity:0},37.9);
tl.to("#layer-oil",{opacity:.9,duration:.4},37.9);
tl.to("#layer-water",{opacity:.95,duration:.4},37.9);
tl.to("#layer-mucin",{opacity:.9,duration:.4},37.9);
tl.to("#vessels",{opacity:1,duration:.5},38.8);                     // vessels crossed out
Motion.popIn(tl,"#lbl-o2",38.6);
tl.to("#o2",{opacity:1,duration:.4},40.0);                          // "oxygen"
document.querySelectorAll(".o2b").forEach(function(b,i){
  tl.to(b,{attr:{cy:300},duration:1.5,ease:"power1.inOut"},40.1+i*.18);});
Mascot.pose(tl,"present",38.2,3.2); Mascot.lookAt(tl,12,-5,38.4);

// 42.0 "Hours exposed, cells dry out, crack, invite infection"
hide("#lbl-o2",41.9); hide("#vessels",41.9); hide("#o2",41.9);
Motion.popIn(tl,"#lbl-cells",42.4);
tl.to("#cells",{opacity:1,duration:.6},43.4);
tl.to("#layer-oil",{opacity:.25,duration:1.6},44.0);                // dry out
tl.to("#layer-water",{opacity:.2,duration:1.6},44.0);
tl.to("#film-cracks",{opacity:1,duration:.8},44.9);                 // crack
tl.to("#germs",{opacity:1,duration:.6},45.5);                       // infection
Mascot.pose(tl,"worried",42.6,3.4);

// 47.1 "A full day: sores, scarring, threatened sight" — eye progression
hide("#lbl-cells",46.9);
tl.to("#x-stage",{opacity:0,duration:.5},46.9);
tl.fromTo("#eye-stage",{opacity:0,scale:.94},{opacity:1,scale:1,duration:.5,immediateRender:false},47.2);
tl.set("#flood",{attr:{y:900}},47.2); hide("#dust",47.2);
tl.to("#eye-inner",{filter:"blur(0px)",duration:.3},47.2);
Motion.popIn(tl,"#lbl-day",47.6);
tl.to("#veins",{opacity:1,duration:1.2},48.2);
tl.to("#sores",{opacity:1,duration:1.2},48.6);                      // sores/scarring
tl.to("#darken",{opacity:.55,duration:1.6},50.2);                   // threatened sight
Mascot.pose(tl,"worried",47.6,3.6);

// 52.0 "But here's the twist: brain won't let you finish" — signal → rescue blink
hide("#lbl-day",51.9);
Motion.popIn(tl,"#brain-chip",52.2);
tl.to("#signal",{opacity:1,duration:.4},53.5);                      // pain signal travels
tl.to("#signal",{strokeDashoffset:-220,duration:1.4,ease:"none"},53.5);
lidBlink(54.9,.55);                                                 // forced blink!
tl.to("#darken",{opacity:0,duration:.8},55.2);
tl.to("#sores",{opacity:0,duration:.8},55.2);
tl.to("#veins",{opacity:.1,duration:.8},55.2);
Mascot.pose(tl,"celebrate",54.9,1.1);
Motion.sparkleBurst(tl,"#root",55.3,{x:62,y:40,count:18,seed:11});
Motion.lightRays(tl,"#root",55.2,{duration:.8,opacity:.55});


// 55.7-59.6 pain forces blink, before serious damage: eye clears fully
lidBlink(56.4,.5); lidBlink(58.6,.5);
tl.to("#veins",{opacity:.05,duration:1},56.6); hide("#brain-chip",57.2); hide("#signal",57.2);
Mascot.pose(tl,"relieved",56.8,2.6);

// 60.4 try it, every second longer: stopwatch crawls, strain returns
Motion.popIn(tl,"#lbl-try",60.8);
Motion.popIn(tl,"#chip-timer",61.0);
for(var ti=0;ti<=9;ti++){tl.set("#num-timer",{textContent:"0:0"+ti},60.8+ti*0.29);}
tl.to("#veins",{opacity:.75,duration:2.4},61.2);
Mascot.pose(tl,"determined",61.0,2.8);

// 64.0 champion starers 41 tear-streaming minutes
hide("#lbl-try",64.0);
[[64.2,"0:09"],[64.9,"3:47"],[65.6,"11:20"],[66.3,"24:05"],[67.0,"36:40"],[67.6,"41:00"]].forEach(function(x){tl.set("#num-timer",{textContent:x[1]},x[0]);});
tl.to("#flood",{attr:{y:560},duration:2.6},65.2);
Mascot.pose(tl,"dizzy",65.4,2.4);

// 68.9 snakes goggles / fish eye drops (mechanism zoom, not icons)
hide("#chip-timer",68.7);
tl.to("#eye-stage",{opacity:0,scale:.94,duration:.5},68.7);
tl.set("#flood",{attr:{y:900}},68.7);
tl.fromTo("#animal-stage",{opacity:0,scale:.94},{opacity:1,scale:1,duration:.5,immediateRender:false},69.0);
Motion.popIn(tl,"#lbl-snake",69.4);
tl.fromTo("#goggle",{opacity:.1},{opacity:.55,duration:.8,yoyo:true,repeat:1},69.8);
Mascot.pose(tl,"present",69.2,2.2); Mascot.lookAt(tl,12,-4,69.4);
hide("#lbl-snake",70.9);
tl.to("#snake",{opacity:0,x:-60,duration:.45},70.9);
tl.fromTo("#fish",{opacity:0,x:60},{opacity:1,x:0,duration:.45,immediateRender:false},71.1);
Motion.popIn(tl,"#lbl-fish",71.3);
tl.to("#drops",{y:-26,duration:1.1,ease:"sine.inOut",yoyo:true,repeat:1},71.4);
Mascot.pose(tl,"explain",71.2,2.0);

// 73.3 you don't have either (3D insert covers 73.26-79.74 in composite)
hide("#lbl-fish",73.2);
tl.to("#animal-stage",{opacity:0,duration:.4},73.2);
tl.fromTo("#eye-stage",{opacity:0,scale:.94},{opacity:1,scale:1,duration:.5,immediateRender:false},79.8);
tl.to("#veins",{opacity:.08,duration:.6},79.9);
lidBlink(80.6,.55);

// 80.4 eyes saving themselves 20,000x a day: loop payoff
Motion.popIn(tl,"#chip-final",82.2);
Mascot.pose(tl,"celebrate",80.8,3.4);
Motion.sparkleBurst(tl,"#root",81.0,{x:62,y:38,count:22,seed:23});
Motion.lightRays(tl,"#root",80.9,{duration:1.0,opacity:.5});
lidBlink(83.6,.5);

Mascot.blink(tl,[6.9,13.8,26.9,41.5,51.4,75.0]);
Mascot.bob(tl,2.8,10); Mascot.bob(tl,16,11); Mascot.bob(tl,30,10); Mascot.bob(tl,44,8); Mascot.bob(tl,58,12); Mascot.bob(tl,72,10);
Mascot.lipSync(tl,CUES,0);
const capEl=document.getElementById("caption");
capEl.style.display="none";

Motion.filmFinish("#root",{vignette:.3,grain:.045});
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
