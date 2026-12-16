#!/usr/bin/env python3
"""Build fall-through-earth 2D HTML (1920x1080 HyperFrames) + insert windows
+ sfx_cues.json. ENGAGEMENT fixes vs infinite-iq: Toki MOVES (acting.js
travel/paceExplain/hopTo, position changes every scene, close-up beats),
Engage.zoomPunch/patternInterrupt/openLoopTease/stakesMeter/whipCut,
per-scene sets/palettes, hero >=50%. 3D inserts (lines 1-4, 12-19, 20-26)
overlay full-frame in composite; Toki lives INSIDE inserts as DOM layer,
so no corner-crop architecture. Captions = karaoke ASS after composite.
  python3 build_episode.py [--dummy]"""
import argparse, difflib, json, math, pathlib, random, re, subprocess, sys
EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]
LINES = [
 "Jump into a hole through Earth, and thirty-eight minutes later, you pop out the other side.",
 "Not America. From India, you would splash into the empty South Pacific Ocean.",
 "But the strangest moment is not the exit. It waits at the centre.",
 "So let us fall.",
 "First, reality bites: the deepest hole humans ever dug is only twelve kilometres deep.",
 "That is zero point one nine percent of the way down, and already one hundred eighty degrees.",
 "Deeper rock would melt you long before gravity finishes the job.",
 "So pretend we have a perfect tunnel: no air, no friction, and completely heat-proof.",
 "One more trap. Jump from India, and Earth's spin slams you into the tunnel wall.",
 "The clean ride runs pole to pole, so our tunnel starts at the North Pole.",
 "Ready? Step off.",
 "At first you fall like anywhere else, faster and faster, nothing slowing you.",
 "You blast past the crust in minutes, then dive through nearly three thousand kilometres of mantle.",
 "Mantle rock is mostly solid, squeezed so hard it creeps like slow honey.",
 "Deeper still, gravity does something rude: it pulls even harder than on the surface.",
 "Dense iron packed beneath you is dragging you toward the core.",
 "Then the tunnel enters the outer core, an ocean of liquid iron hotter than lava.",
 "Past twenty thousand kilometres per hour, the walls become streaks of light.",
 "Ahead sits the inner core, solid iron, nearly as hot as the surface of the Sun.",
 "And then, at the exact centre, gravity switches off.",
 "You do not stop. At roughly thirty-six thousand kilometres per hour, this is your fastest moment.",
 "That was the strangest moment: weightless, upside down, and moving fastest of all.",
 "Now gravity flips sides and becomes your brake.",
 "You rocket upward, slower and slower, through iron, mantle, and crust.",
 "After thirty-eight minutes and eleven seconds, you arrive at the South Pole with exactly zero speed.",
 "Grab the edge, or you become a human yo-yo, falling through Earth forever.",
 "With real air, drag would leave you floating at the centre.",
 "The fastest trip through Earth needs no engine. Just gravity, and one brave step.",
 "Next, we dive where pressure can crush a submarine like a soda can.",
 "Would you jump?",
]
ANCHORS = {
 "thirtyeight1":(1,"thirty-eight",1),"minutes1":(1,"minutes",1),"other1":(1,"other",1),
 "america2":(2,"america",1),"india2":(2,"india",1),"splash2":(2,"splash",1),"pacific2":(2,"pacific",1),
 "strangest3":(3,"strangest",1),"centre3":(3,"centre",1),"fall4":(4,"fall",1),
 "deepest5":(5,"deepest",1),"twelve5":(5,"twelve",1),
 "nineteen6":(6,"nine",1),"eighty6":(6,"eighty",1),
 "melt7":(7,"melt",1),"gravity7":(7,"gravity",1),
 "perfect8":(8,"perfect",1),"air8":(8,"air",1),"friction8":(8,"friction",1),"heatproof8":(8,"heat-proof",1),
 "trap9":(9,"trap",1),"spin9":(9,"spin",1),"slams9":(9,"slams",1),"wall9":(9,"wall",1),
 "pole10":(10,"pole",2),"north10":(10,"north",1),
 "ready11":(11,"ready",1),"step11":(11,"step",1),
 "faster12":(12,"faster",1),"crust13":(13,"crust",1),"mantle13":(13,"mantle",1),
 "solid14":(14,"solid",1),"honey14":(14,"honey",1),
 "harder15":(15,"harder",1),"iron16":(16,"iron",1),
 "outer17":(17,"outer",1),"liquid17":(17,"liquid",1),"lava17":(17,"lava",1),
 "twenty18":(18,"twenty",1),"streaks18":(18,"streaks",1),
 "inner19":(19,"inner",1),"sun19":(19,"sun",1),
 "centre20":(20,"centre",1),"off20":(20,"off",1),
 "stop21":(21,"stop",1),"thirtysix21":(21,"thirty-six",1),"fastest21":(21,"fastest",1),
 "weightless22":(22,"weightless",1),"upside22":(22,"upside",1),
 "flips23":(23,"flips",1),"brake23":(23,"brake",1),
 "upward24":(24,"upward",1),"slower24":(24,"slower",1),
 "eleven25":(25,"eleven",1),"zero25":(25,"zero",1),
 "grab26":(26,"grab",1),"yoyo26":(26,"yo-yo",1),"forever26":(26,"forever",1),
 "air27":(27,"air",1),"floating27":(27,"floating",1),
 "engine28":(28,"engine",1),"gravity28":(28,"gravity",1),"step28":(28,"step",1),
 "next29":(29,"next",1),"crush29":(29,"crush",1),"can29":(29,"can",1),
 "jump30":(30,"jump",1),
}
LEAD = 0.25
INSERTS = [
 {"id":1,"name":"hook","lines":(1,4),"plan":16,
  "segments":[("jump",("winStart",None),("line",2)),("india",("line",2),("line",3)),
              ("loop",("line",3),("line",4)),("fall",("line",4),("winEnd",None))]},
 {"id":2,"name":"dive","lines":(12,19),"plan":42,
  "segments":[(f"l{n}",("line" if n>12 else "winStart",n if n>12 else None),
               ("line" if n<19 else "winEnd",n+1 if n<19 else None)) for n in range(12,20)]},
 {"id":3,"name":"centre","lines":(20,26),"plan":38,
  "segments":[(f"l{n}",("line" if n>20 else "winStart",n if n>20 else None),
               ("line" if n<26 else "winEnd",n+1 if n<26 else None)) for n in range(20,27)]},
]
STAGE = list(range(1,5))+list(range(12,27))

def norm(t): return re.sub(r"[^a-z0-9-]","",t.lower()).strip("-")
def line_tokens():
    per=[[norm(t) for t in ln.split()] for ln in LINES]
    return per,[(i,t) for i,ts in enumerate(per) for t in ts]
def align(words):
    _,flat=line_tokens(); script=[t for _,t in flat]
    heard=[norm(w["word"]) for w in words]
    starts=[w["start"] for w,h in zip(words,heard) if h]; heard=[h for h in heard if h]
    sm=difflib.SequenceMatcher(a=script,b=heard,autojunk=False)
    times=[None]*len(script)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=="equal":
            for k in range(i2-i1): times[i1+k]=starts[j1+k]
        elif tag=="replace" and i2>i1 and j2>j1:
            for k in range(i2-i1): times[i1+k]=starts[j1]+(starts[j2-1]-starts[j1])*(k/max(1,i2-i1))
    known=[i for i,t in enumerate(times) if t is not None]
    if not known: sys.exit("alignment failed")
    for i in range(len(times)):
        if times[i] is None:
            p=max([k for k in known if k<i],default=None); n=min([k for k in known if k>i],default=None)
            times[i]=times[n] if p is None else times[p]+0.3 if n is None else times[p]+(times[n]-times[p])*(i-p)/(n-p)
    print(f"alignment {len(known)}/{len(script)} ({len(known)/len(script):.0%}) heard {len(heard)}")
    return times
def build_timing(words,dur):
    per,flat=line_tokens(); times=align(words)
    ls,le,lt,idx=[],[],[],0
    for toks in per:
        ts=times[idx:idx+len(toks)]; lt.append(ts)
        ls.append(round(ts[0],3)); le.append(round(ts[-1]+0.35,3)); idx+=len(toks)
    anchors={}
    for name,(ln,word,occ) in ANCHORS.items():
        hits=[i for i,t in enumerate(per[ln-1]) if t==word]
        if len(hits)<occ: sys.exit(f"anchor {name} '{word}' not in line {ln}")
        anchors[name]=round(lt[ln-1][hits[occ-1]],3)
    return {"dur":round(dur,3),"l":ls,"lEnd":le,"a":anchors}
def insert_windows(tm):
    out=[]
    for ins in INSERTS:
        first,last=ins["lines"]
        start=round(max(0,tm["l"][first-1]-LEAD),3)
        end=round(tm["l"][last]-LEAD,3) if last<len(LINES) else round(tm["lEnd"][last-1]+0.5,3)
        def ref(r):
            k,v=r
            return start if k=="winStart" else end if k=="winEnd" else tm["l"][v-1] if k=="line" else tm["a"][v]
        segs={n:max(0.8,round(ref(r1)-ref(r0),3)) for n,r0,r1 in ins["segments"]}
        # renormalise segment sum to window (max() may distort)
        tot=sum(segs.values()); segs={k:round(v*(end-start)/tot,3) for k,v in segs.items()}
        out.append({"id":ins["id"],"name":ins["name"],"lines":list(ins["lines"]),
          "start":start,"end":end,"duration":round(end-start,3),"planDuration":ins["plan"],
          "segments":segs,"config":f"configs/insert{ins['id']}.json","video":f"insert{ins['id']}.mp4"})
    return out
def sfx_cues(tm,windows):
    A=tm["a"]; L=lambda n:tm["l"][n-1]
    raw=[(0.15,"riser",0.5),(A["thirtyeight1"],"ding",0.8),(A["other1"],"whoosh",0.7),
     (A["america2"],"pop",0.7),(A["splash2"],"splash",0.9),(A["strangest3"],"tick",0.6),
     (A["centre3"],"ding",0.6),(A["fall4"]-0.1,"whoosh",0.9),
     (L(5),"whoosh",0.6),(A["twelve5"],"stamp",0.8),(A["nineteen6"],"ding",0.8),
     (A["eighty6"],"tick",0.7),(A["melt7"],"riser",0.55),(A["perfect8"],"pop",0.7),
     (A["air8"],"pop",0.7),(A["friction8"],"pop",0.7),(A["heatproof8"],"ding",0.8),
     (A["trap9"],"tick",0.7),(A["spin9"],"whoosh",0.7),(A["slams9"],"thud",1.0),
     (A["north10"],"ding",0.7),(A["ready11"],"tick",0.6),(A["step11"],"whoosh",0.9),
     (L(12),"whoosh",0.9),(A["crust13"],"pop",0.7),(A["mantle13"],"tick",0.6),
     (A["honey14"],"pop",0.6),(A["harder15"],"riser",0.6),(A["iron16"],"thud",0.7),
     (A["liquid17"],"splash",0.7),(A["lava17"],"stamp",0.7),(A["twenty18"],"ding",0.8),
     (A["streaks18"],"whoosh",0.8),(A["inner19"],"tick",0.7),(A["sun19"],"ding",0.7),
     (A["centre20"],"riser",0.6),(A["off20"],"flip",0.9),(A["stop21"],"pop",0.8),
     (A["thirtysix21"],"ding",1.0),(A["weightless22"],"sparkle",0.7),(A["upside22"],"flip",0.8),
     (A["flips23"],"flip",0.8),(A["brake23"],"whoosh",0.7),(A["upward24"],"whoosh",0.8),
     (A["eleven25"],"tick",0.7),(A["zero25"],"ding",1.0),(A["grab26"],"pop",0.8),
     (A["yoyo26"],"flip",0.8),(A["forever26"],"sparkle",0.6),
     (L(27),"whoosh",0.6),(A["floating27"],"sparkle",0.6),(A["engine28"],"pop",0.7),
     (A["gravity28"],"ding",0.8),(A["step28"],"stamp",0.8),
     (A["next29"],"whoosh",0.7),(A["crush29"],"thud",0.9),(A["can29"],"pop",0.7),
     (A["jump30"],"ding",0.9)]
    # tick density during dive counters (every ~4s in insert2)
    t=windows[1]["start"]+2
    while t<windows[1]["end"]-1: raw.append((t,"tick",0.35)); t+=4
    return [{"t":round(max(0,t),3),"kind":k,"gain":g} for t,k,g in sorted(raw)]
def dummy_words(dur_voice=154.6):
    _,flat=line_tokens(); w=[0.16+0.045*len(t) for _,t in flat]; tot=sum(w)
    words,t=[],0.25
    for (_,tok),wg in zip(flat,w):
        step=wg/tot*(dur_voice-1); words.append({"word":tok,"start":round(t,3),"end":round(t+step*0.85,3)}); t+=step
    cues,ct,i=[],0.25,0
    while ct<dur_voice-0.5:
        cues.append({"start":round(ct,3),"end":round(ct+0.16,3),"value":"BCDAEF"[i%6]}); ct+=0.16; i+=1
        if i%14==0: ct+=0.5
    return words,cues
def ffprobe_duration(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],text=True))

# ---------------- SVG art (hero >=50%, per-scene palette/set) ----------------
INK="#241A38"; CREAM="#FFF6E9"
def stars(seed,n=70,ymax=950):
    r=random.Random(seed); return "".join(
      f'<circle cx="{r.uniform(0,1920):.0f}" cy="{r.uniform(0,ymax):.0f}" r="{r.uniform(1.2,3.4):.1f}" fill="#B9C8FF" opacity="{r.uniform(.25,.8):.2f}"/>' for _ in range(n))
def txt(x,y,s,cls="t-med",gid=None,op=1,anchor="middle",fill=None):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" class="{cls}"'
      + (f' id="{gid}"' if gid else "") + f' opacity="{op}"'
      + (f' fill="{fill}"' if fill else "") + f'>{s}</text>')
def scene(n,inner,bg):
    return f'<div class="scene" id="s{n:02d}"><svg viewBox="0 0 1920 1080">{bg}{inner}</svg></div>'
def bgrect(c1,c2,seed=1):
    return (f'<defs><linearGradient id="bg{seed}" x1="0" y1="0" x2="0" y2="1">'
      f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'
      f'<rect width="1920" height="1080" fill="url(#bg{seed})"/>{stars(seed)}')
def earth2d(cx,cy,r,tunnel=True):
    s=(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#2E7FB8"/>'
       f'<circle cx="{cx}" cy="{cy}" r="{r*0.86}" fill="#B85C2E"/>'
       f'<circle cx="{cx}" cy="{cy}" r="{r*0.55}" fill="#E07B2A"/>'
       f'<circle cx="{cx}" cy="{cy}" r="{r*0.30}" fill="#FFC24B"/>'
       f'<circle cx="{cx}" cy="{cy}" r="{r*0.17}" fill="#FFF3D6"/>')
    if tunnel: s+=f'<rect x="{cx-16}" y="{cy-r-30}" width="32" height="{2*r+60}" rx="16" fill="#14102A"/>'
    return s
def stage(n):
    return (f'<div class="scene stage" id="s{n:02d}"><svg viewBox="0 0 1920 1080">'
            f'{txt(960,520,"3D INSERT","t-big",op=0.25)}</svg></div>')

def scenes_2d():
    out={}
    # S05 drill site (dusk set) — hero: rig + depth ruler
    inner=(f'<rect x="0" y="760" width="1920" height="320" fill="#3A2A4A"/>'
      f'<rect x="0" y="760" width="1920" height="26" fill="#5C8A4A"/>'
      f'<g id="s05-rig"><path d="M680 780 L900 210 L1120 780" fill="none" stroke="#FFC24B" stroke-width="26"/>'
      f'<path d="M800 620 H1000 M835 500 H965 M865 390 H935" stroke="#FFC24B" stroke-width="16"/>'
      f'<rect x="882" y="300" width="36" height="460" fill="#D9D9E6"/>'
      f'<path d="M882 760 h36 l-18 70 z" fill="#8A8AA6"/></g>'
      f'<g id="s05-ruler"><rect x="1280" y="140" width="100" height="680" rx="20" fill="#FFF6E9"/>'
      + "".join(f'<rect x="1250" y="{180+i*64}" width="{44 if i%2 else 70}" height="8" fill="{INK}"/>' for i in range(11))
      + f'<rect id="s05-fill" x="1250" y="180" width="90" height="14" fill="#FF5A5A"/></g>'
      + txt(900,190,"DEEPEST HOLE EVER DUG","t-title","s05-title",0)
      + txt(900,880,"12 km","t-huge","s05-12",0)
      + txt(1395,240,"surface","t-small",None,1,"start")
      + txt(1395,800,"centre: 6,371 km","t-small",None,1,"start"))
    out[5]=scene(5,inner,bgrect("#2A2158","#6B3A5C",5))
    # S06 gauge: Toki walks along depth bar, tiny sliver magnified
    inner=(f'<rect x="180" y="430" width="1560" height="120" rx="60" fill="#FFF6E9"/>'
      f'<rect id="s06-sliver" x="180" y="430" width="10" height="120" fill="#FF5A5A"/>'
      f'<circle id="s06-mag" cx="350" cy="285" r="128" fill="#1C1B3C" stroke="#FFC24B" stroke-width="14" opacity="0"/>'
      f'<rect id="s06-magbar" x="272" y="258" width="156" height="54" fill="#FF5A5A" opacity="0"/>'
      + txt(960,210,"HOW FAR DID WE GET?","t-title","s06-title",0)
      + txt(960,775,"0.19%","t-mega2","s06-pct",0)
      + txt(1500,660,"180°C at the bottom","t-med","s06-temp",0)
      + txt(190,640,"0 km","t-small",None,1,"start")+txt(1730,640,"6,371 km","t-small",None,1,"end"))
    out[6]=scene(6,inner,bgrect("#141233","#2E2C5C",6))
    # S07 heat: giant thermometer + rock strata, stakes meter
    strata="".join(f'<rect x="0" y="{640+i*62}" width="1920" height="62" fill="{c}"/>'
      for i,c in enumerate(["#7A4A2E","#9C4A24","#C4501E","#E07B2A","#FF9A3C","#FFC24B","#FFE29A"]))
    inner=(strata
      + f'<g id="s07-thermo"><rect x="860" y="120" width="90" height="560" rx="45" fill="#FFF6E9"/>'
        f'<rect id="s07-merc" x="878" y="560" width="54" height="120" rx="27" fill="#FF3B30"/>'
        f'<circle cx="905" cy="720" r="95" fill="#FF3B30"/></g>'
      + txt(905,90,"HOTTER. AND HOTTER.","t-title","s07-title",0)
      + txt(1380,420,"ROCK THAT","t-big","s07-melt",0)+txt(1380,520,"MELTS YOU","t-big","s07-melt2",0))
    out[7]=scene(7,inner,bgrect("#2A0E1E","#5C1A24",7))
    # S08 perfect tunnel: 3 rule cards, Toki paces between them
    cards=""
    for i,(lab,sub) in enumerate([("NO AIR","vacuum"),("NO FRICTION","nothing slows you"),("HEAT-PROOF","magic tunnel")]):
        x=300+i*500
        cards+=(f'<g class="s08-card" opacity="0"><rect x="{x}" y="250" width="430" height="420" rx="36" fill="#FFF6E9"/>'
          f'<circle cx="{x+215}" cy="400" r="85" fill="#2E7FB8"/>'
          f'<path d="M{x+170} 400 l32 34 l62 -70" fill="none" stroke="#FFF6E9" stroke-width="24" stroke-linecap="round"/>'
          + txt(x+215,580,lab,"t-med2")+txt(x+215,632,sub,"t-small2")+"</g>")
    out[8]=scene(8,txt(960,180,"THE PERFECT TUNNEL","t-title","s08-title",0)+cards
                 ,bgrect("#10283C","#1D4A5C",8))
    # S09 spin slam: top-down rotating disc, tunnel slot, wall crack (pattern interrupt)
    inner=(f'<g id="s09-disc"><circle cx="960" cy="520" r="400" fill="#2E7FB8"/>'
      f'<circle cx="960" cy="520" r="400" fill="none" stroke="#7FD0FF" stroke-width="10"/>'
      + "".join(f'<circle cx="{960+330*math.cos(a):.0f}" cy="{520+330*math.sin(a):.0f}" r="34" fill="#5C8A4A"/>'
                for a in [i*1.05 for i in range(6)])
      + f'<rect x="930" y="180" width="60" height="680" rx="30" fill="#14102A"/></g>'
      f'<g id="s09-crack" opacity="0"><path d="M1010 430 l70 60 l-50 40 l80 70" fill="none" stroke="#FF5A5A" stroke-width="14"/></g>'
      + txt(960,120,"EARTH IS SPINNING!","t-title","s09-title",0)
      + txt(1500,520,"WALL!","t-huge","s09-wall",0))
    out[9]=scene(9,inner,bgrect("#141233","#24306B",9))
    # S10 north pole ice set, tunnel mouth hero
    inner=(f'<rect x="0" y="720" width="1920" height="360" fill="#DFF3FF"/>'
      f'<path d="M0 760 Q480 660 960 740 T1920 720 V1080 H0 Z" fill="#BFE6FF"/>'
      f'<ellipse id="s10-hole" cx="1300" cy="760" rx="230" ry="72" fill="#14102A"/>'
      f'<ellipse cx="1300" cy="748" rx="230" ry="72" fill="none" stroke="#FFC24B" stroke-width="12"/>'
      f'<rect x="560" y="330" width="16" height="400" fill="#8A8AA6"/>'
      f'<path id="s10-flag" d="M576 330 h190 l-44 52 l44 52 H576 Z" fill="#FF5A5A"/>'
      + txt(960,190,"POLE TO POLE","t-title","s10-title",0)
      + txt(1300,920,"NORTH POLE TUNNEL","t-med","s10-sub",0))
    out[10]=scene(10,inner,bgrect("#0E2A4A","#2E7FB8",10))
    # S11 step off: cliff edge + hole, Toki close-up (pattern interrupt scale)
    inner=(f'<path d="M0 1080 V620 H1080 L1240 1080 Z" fill="#3A2A4A"/>'
      f'<rect x="0" y="600" width="1080" height="34" fill="#DFF3FF"/>'
      f'<ellipse cx="1420" cy="880" rx="330" ry="150" fill="#0A0820"/>'
      f'<ellipse cx="1420" cy="880" rx="330" ry="150" fill="none" stroke="#FFC24B" stroke-width="14"/>'
      + "".join(f'<path class="s11-arrow" d="M{1330+i*90} 560 v120 m-26 -34 l26 40 l26 -40" fill="none" stroke="#FFC24B" stroke-width="18" opacity="0"/>' for i in range(3))
      + txt(540,300,"READY?","t-huge","s11-ready",0)+txt(540,450,"STEP OFF.","t-huge","s11-step",0))
    out[11]=scene(11,inner,bgrect("#10283C","#3A2A5C",11))
    # S27 air float at centre
    inner=(earth2d(960,520,420)
      + "".join(f'<circle class="s27-air" cx="{700+i*70}" cy="{300+(i%3)*180}" r="{16+(i%4)*7}" fill="#BFE6FF" opacity="0.75"/>' for i in range(9))
      + txt(960,130,"WITH REAL AIR…","t-title","s27-title",0)
      + txt(960,990,"you float at the centre","t-med","s27-sub",0))
    out[27]=scene(27,inner,bgrect("#1C1B3C","#2E4A6B",27))
    # S28 no engine, gravity arrow hero
    inner=(f'<g id="s28-rocket" transform="translate(-213,-141) scale(1.3)"><path d="M620 240 q90 -140 180 0 v300 h-180 Z" fill="#D9D9E6"/>'
      f'<circle cx="710" cy="360" r="46" fill="#2E7FB8"/>'
      f'<path d="M620 540 l-90 150 h90 Z M800 540 l90 150 h-90 Z" fill="#FF5A5A"/></g>'
      f'<path id="s28-cross" d="M520 220 L900 720 M900 220 L520 720" stroke="#FF3B30" stroke-width="34" stroke-linecap="round" opacity="0"/>'
      f'<g id="s28-grav" opacity="0"><path d="M1330 240 v380 m-70 -90 l70 110 l70 -110" fill="none" stroke="#FFC24B" stroke-width="44" stroke-linecap="round"/></g>'
      + txt(710,830,"NO ENGINE","t-big","s28-no",0)+txt(1330,830,"JUST GRAVITY","t-big","s28-just",0))
    out[28]=scene(28,inner,bgrect("#141233","#2A2158",28))
    # S29 deep ocean tease: submarine + crushed can
    inner=(f'<rect width="1920" height="1080" fill="#06283D"/>'
      + "".join(f'<circle cx="{140+i*180}" cy="{180+(i%4)*190}" r="{8+(i%3)*6}" fill="#7FD0FF" opacity="0.5"/>' for i in range(11))
      + f'<g id="s29-sub"><ellipse cx="820" cy="500" rx="430" ry="150" fill="#FFC24B"/>'
        f'<rect x="700" y="300" width="240" height="110" rx="40" fill="#F07F2E"/>'
        + "".join(f'<circle cx="{560+i*130}" cy="500" r="42" fill="#BFE6FF" stroke="{INK}" stroke-width="10"/>' for i in range(5))
        + f'<path d="M1250 500 l170 -110 v220 Z" fill="#F07F2E"/></g>'
      f'<g id="s29-can"><rect x="1590" y="620" width="150" height="240" rx="24" fill="#D9D9E6"/>'
      f'<rect x="1590" y="700" width="150" height="70" fill="#FF5A5A"/></g>'
      + txt(960,170,"NEXT DIVE:","t-title","s29-title",0)
      + txt(960,950,"pressure that crushes submarines","t-med","s29-sub2",0))
    out[29]=scene(29,inner,bgrect("#06283D","#0A3D5C",29))
    # S30 loop ending: earth + timer callback + question
    inner=(earth2d(960,500,380)
      + txt(960,150,"38:11","t-huge","s30-timer",0)
      + txt(960,970,"WOULD YOU JUMP?","t-huge","s30-q",0))
    out[30]=scene(30,inner,bgrect("#141233","#2E2C5C",30))
    return out

HTML = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
 *{margin:0;padding:0;box-sizing:border-box}
 html,body{width:1920px;height:1080px;overflow:hidden;background:#100f24;font-family:"DejaVu Sans",sans-serif}
 #root{position:relative;width:100%;height:100%}
 .scene{position:absolute;inset:0;z-index:10;opacity:0;visibility:hidden}
 #s01{opacity:1;visibility:visible}
 .scene.stage{background:radial-gradient(1250px 820px at 50% 42%,#2e2c5c 0%,#1c1b3c 55%,#100f24 100%)}
 .scene svg{width:100%;height:100%;display:block;overflow:visible}
 .scene text{font-family:"DejaVu Sans",sans-serif;font-weight:900;fill:#FFF6E9;
   stroke:#14102A;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}
 .t-title{font-size:64px}.t-huge{font-size:118px}.t-big{font-size:84px}
 .t-med{font-size:50px}.t-small{font-size:36px}.t-mega2{font-size:210px}
 .t-med2{font-size:52px;fill:#2E2240;stroke:none}
 .t-small2{font-size:34px;fill:#5C5470;stroke:none}
 /* Toki MOVES: wrapper x/scale animated per scene (acting.js), no corner lock */
 #mascot-wrap{position:absolute;left:40px;bottom:96px;width:360px;z-index:30;transform-origin:50% 100%}
 #mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
   filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
 #vig{position:absolute;inset:0;z-index:40;pointer-events:none;
   background:radial-gradient(ellipse at center,transparent 52%,rgba(5,4,18,.58) 100%)}
 #loop-chip{position:absolute;right:56px;top:48px;z-index:50;opacity:0;
   background:linear-gradient(160deg,#FFC24B,#F07F2E);color:#241A38;
   font-size:38px;font-weight:900;padding:18px 30px;border-radius:22px;
   box-shadow:0 14px 38px rgba(0,0,0,.45)}
 #stakes{position:absolute;right:56px;top:150px;width:420px;z-index:50;opacity:0;
   background:rgba(13,12,32,.88);border:1.5px solid rgba(255,255,255,.2);
   border-radius:18px;padding:16px 22px;color:#fff}
 #stakes .lab{font-size:26px;font-weight:800;letter-spacing:1.5px;color:#c9c6ee}
 #stakes .track{height:28px;border-radius:14px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:8px}
 #stakes-fill{height:100%;width:0%;border-radius:14px;background:linear-gradient(90deg,#FFC24B,#FF3B30)}
 #ring{position:absolute;left:50%;top:46%;width:700px;height:700px;margin:-350px;
   border:16px solid #FFC24B;border-radius:50%;opacity:0;z-index:45;pointer-events:none}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
__SCENES__
<div id="mascot-wrap">__MASCOT__</div>
<div id="loop-chip">the centre is the strangest part…</div>
<div id="stakes"><div class="lab">DANGER</div><div class="track"><div id="stakes-fill"></div></div></div>
<div id="ring"></div><div id="vig"></div>
</div>
<script>__GSAP__</script>
<script>__MASCOTJS__</script>
<script>__ACTING__</script>
<script>__ENGAGE__</script>
<script>
const TM=__TM__, CUES=__CUES__;
const A=TM.a, DUR=TM.dur, L=n=>TM.l[n-1];
const tl=gsap.timeline({paused:true});
const pad=n=>(n<10?"0":"")+n;
const STAGE=[1,2,3,4,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26];
tl.set("#s01",{autoAlpha:1,scale:1},0);
for(let n=2;n<=30;n++) tl.set("#s"+pad(n),{autoAlpha:0,scale:1},0);
function go(n,at,whip){
  const prev="#s"+pad(n-1),curr="#s"+pad(n);
  if(STAGE.indexOf(n)>=0||STAGE.indexOf(n-1)>=0){
    if(n>1) tl.set(prev,{autoAlpha:1},at-.001);
    tl.set(curr,{autoAlpha:0,scale:1,x:0},at-.001);
    if(n>1) tl.set(prev,{autoAlpha:0},at);
    tl.set(curr,{autoAlpha:1,scale:1,x:0},at); return;
  }
  if(whip){ Engage.whipCut(tl,prev,curr,at);
    tl.set(curr,{autoAlpha:1},at); tl.set(prev,{autoAlpha:0},at+.34); return; }
  if(n>1) tl.fromTo(prev,{autoAlpha:1},{autoAlpha:0,duration:.4,ease:"power1.inOut",immediateRender:false},at);
  tl.fromTo(curr,{autoAlpha:0,scale:1.04},{autoAlpha:1,scale:1,duration:.45,ease:"power2.out",immediateRender:false},at);
}
function pop(sel,at,from){
  tl.fromTo(sel,{opacity:0,scale:from||.55},{opacity:1,scale:1,duration:.45,
    ease:"back.out(1.8)",transformOrigin:"50% 50%",immediateRender:false},at);
}
const W="#mascot-wrap";
function tokiTo(x,at,scale){ tl.to(W,{x:x,scale:scale||1,duration:.01},at); }

/* insert stages 1-4 (hook 3D covers; Toki inside insert) */
[2,3,4].forEach(n=>go(n,L(n)-.25));
Engage.openLoopTease(tl,"#loop-chip",A.strangest3,2.6);

/* S05 drill — Toki walks in from right, points at rig (travel) */
go(5,L(5)-.25); tokiTo(1420,L(5)-.25,1);
Mascot.travel(tl,W,L(5),{x:1080,dur:1.5,poseAtEnd:"presentL",hold:2});
pop("#s05-title",A.deepest5,.8);
tl.fromTo("#s05-fill",{scaleY:0,transformOrigin:"50% 0%"},{scaleY:1,duration:1.2,ease:"power2.out"},A.deepest5);
pop("#s05-12",A.twelve5,.6); Engage.zoomPunch(tl,"#s05",A.twelve5,1.06);
Mascot.gestureAt(tl,A.twelve5,"wow",-10);

/* S06 gauge — Toki walks ALONG the depth bar (paceExplain) */
go(6,L(6)-.2,true); tokiTo(120,L(6)-.2,.92);
Mascot.paceExplain(tl,W,L(6)+.1,[520,900],[L(6)+1.3,L(6)+3.2]);
pop("#s06-title",L(6)+.15,.8); pop("#s06-mag",A.nineteen6,.6);
tl.to("#s06-magbar",{opacity:1,duration:.3},A.nineteen6+.25);
pop("#s06-pct",A.nineteen6+.15,.6); Engage.zoomPunch(tl,"#s06",A.nineteen6+.15,1.07);
pop("#s06-temp",A.eighty6,.7); Mascot.pose(tl,"worried",A.eighty6,1.8);

/* S07 heat — stakes meter escalation, Toki right side sweating */
go(7,L(7)-.2); tokiTo(1400,L(7)-.2,1);
tl.to("#stakes",{opacity:1,duration:.4},L(7));
Engage.stakesMeter(tl,"#stakes-fill",L(7)+.2,2.6,82);
pop("#s07-title",L(7)+.15,.8);
tl.to("#s07-merc",{attr:{y:210,height:470},duration:2.4,ease:"power1.inOut"},L(7)+.3);
pop("#s07-melt",A.melt7,.7); pop("#s07-melt2",A.melt7+.35,.7);
Engage.patternInterrupt(tl,"#s07","#ring",A.melt7+.35);
Mascot.pose(tl,"worried",A.melt7,2.2); Mascot.hopTo(tl,W,A.gravity7,1240);

/* S08 perfect tunnel — Toki paces card to card */
go(8,L(8)-.2,true); tokiTo(180,L(8)-.2,.95);
tl.to("#stakes",{opacity:0,duration:.4},L(8));
pop("#s08-title",A.perfect8,.8);
[A.air8,A.friction8,A.heatproof8].forEach((at,i)=>{
  pop(document.querySelectorAll(".s08-card")[i],at,.6);});
Mascot.paceExplain(tl,W,L(8)+.2,[640,1140],[A.friction8,A.heatproof8]);
Mascot.pose(tl,"thumbsUp",A.heatproof8+.4,1.6);

/* S09 spin slam — pattern interrupt, Toki slides into wall */
go(9,L(9)-.2); tokiTo(760,L(9)-.2,.95);
pop("#s09-title",A.trap9,.8);
tl.to("#s09-disc",{rotation:300,svgOrigin:"960 520",duration:Math.max(2,A.slams9-L(9)+1.2),ease:"power1.in"},L(9));
Mascot.pose(tl,"surprised",A.spin9,1.6);
tl.to(W,{x:1180,rotation:14,duration:.32,ease:"power3.in"},A.slams9-.32);
tl.to(W,{rotation:0,duration:.5,ease:"elastic.out(1,.4)"},A.slams9);
tl.to("#s09-crack",{opacity:1,duration:.15},A.slams9);
pop("#s09-wall",A.slams9,.6);
Engage.patternInterrupt(tl,"#s09","#ring",A.slams9);
Mascot.pose(tl,"dizzy",A.wall9,1.8);

/* S10 pole — Toki walks to tunnel mouth, flag wave */
go(10,L(10)-.2,true); tokiTo(300,L(10)-.2,1);
pop("#s10-title",L(10)+.15,.8);
Mascot.travel(tl,W,L(10)+.3,{x:700,dur:1.6,poseAtEnd:"present",hold:2});
tl.to("#s10-flag",{rotation:6,svgOrigin:"576 382",duration:.5,yoyo:true,repeat:5,ease:"sine.inOut"},L(10)+.4);
pop("#s10-sub",A.north10,.7); Engage.zoomPunch(tl,"#s10",A.north10,1.05);

/* S11 step off — Toki CLOSE-UP centre (scale jump interrupt) */
go(11,L(11)-.2); tokiTo(330,L(11)-.2,1.65);
pop("#s11-ready",A.ready11,.7);
Mascot.pose(tl,"determined",A.ready11,1.4);
pop("#s11-step",A.step11,.7);
document.querySelectorAll(".s11-arrow").forEach((el,i)=>{
  tl.fromTo(el,{opacity:0,y:-40},{opacity:1,y:30,duration:.5,ease:"power2.in",immediateRender:false},A.step11+i*.14);});
Mascot.hopTo(tl,W,A.step11+.15,560);
Engage.zoomPunch(tl,"#s11",A.step11,1.08);

/* insert stages 12-26 (dive + centre 3D; Toki inside inserts) */
for(let n=12;n<=26;n++) go(n,L(n)-.25);
Engage.openLoopTease(tl,"#loop-chip",A.liquid17,2.4);

/* S27 air float — Toki floats centre, slow bob */
go(27,L(27)-.25); tokiTo(760,L(27)-.25,1.05); tl.set(W,{y:-225},L(27)-.25);
pop("#s27-title",A.air27,.8); pop("#s27-sub",A.floating27,.8);
tl.to(W,{y:-272,duration:1.6,yoyo:true,repeat:3,ease:"sine.inOut"},L(27)+.3);
tl.to(W,{rotation:360,duration:4.6,ease:"sine.inOut"},L(27)+.4);
Mascot.pose(tl,"relieved",A.floating27,2);

/* S28 no engine — Toki travels left->right across claim */
go(28,L(28)-.2,true); tokiTo(240,L(28)-.2,1); tl.set(W,{rotation:0,y:0},L(28)-.2);
pop("#s28-no",A.engine28,.7);
tl.to("#s28-cross",{opacity:1,duration:.3},A.engine28+.3);
Mascot.travel(tl,W,A.engine28+.2,{x:1080,dur:1.5,poseAtEnd:"pointUp",hold:2});
tl.to("#s28-grav",{opacity:1,duration:.4},A.gravity28);
pop("#s28-just",A.gravity28,.7); Engage.zoomPunch(tl,"#s28",A.gravity28,1.06);
Mascot.pose(tl,"celebrate",A.step28,1.6);

/* S29 ocean tease — Toki right, can crushes */
go(29,L(29)-.2); tokiTo(1150,L(29)-.2,.95);
pop("#s29-title",A.next29,.8);
tl.to("#s29-sub",{x:60,duration:3.2,ease:"sine.inOut"},L(29)+.3);
pop("#s29-sub2",A.crush29,.8);
tl.to("#s29-can",{scaleY:.38,transformOrigin:"50% 100%",duration:.35,ease:"power3.in"},A.crush29);
Engage.patternInterrupt(tl,"#s29","#ring",A.crush29);
Mascot.pose(tl,"surprised",A.crush29,1.8);

/* S30 loop ending — Toki centre close, wave, timer callback */
go(30,L(30)-.2,true); tokiTo(760,L(30)-.2,1.25);
pop("#s30-timer",L(30)+.1,.7); pop("#s30-q",A.jump30,.7);
Engage.zoomPunch(tl,"#s30",A.jump30,1.07);
Mascot.wave(tl,Math.min(A.jump30+.2,DUR-1.6));
Mascot.pose(tl,"celebrate",Math.min(DUR-1.5,A.jump30+.9),1.4);

/* ring leak guard: patternInterrupt fromTo immediateRender */
[A.melt7+.35,A.slams9,A.crush29].forEach(at=>{tl.set("#ring",{opacity:0},at-.01);tl.set("#ring",{opacity:0},at+.62);});
tl.set("#ring",{opacity:0},0);
/* idle life + lip-sync */
for(let t=5;t<DUR-14;t+=15) Mascot.bob(tl,t,13);
const blinkTimes=[]; for(let t=3.4;t<DUR-1;t+=6.3) blinkTimes.push(t);
Mascot.idleLife(tl,[{t:8,dx:10},{t:24,dx:-10},{t:44,dx:12},{t:70,dx:-8},
  {t:96,dx:10},{t:122,dx:-10},{t:142,dx:8}],blinkTimes);
Mascot.lipSync(tl,CUES,0);
window.__timelines=window.__timelines||{};
window.__timelines["main"]=tl;
</script></body></html>
"""

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("--dummy",action="store_true")
    ap.add_argument("--out",default=None); a=ap.parse_args()
    want=" ".join((EP/"narration.txt").read_text().split())
    if want!=" ".join(" ".join(LINES).split()): sys.exit("LINES != narration.txt")
    dur=ffprobe_duration(EP/"voice.mp3")+1.0
    if a.dummy:
        words,cues=dummy_words(dur-1); print("DUMMY timing — do not render")
    else:
        for p in ["words.json","cues.json"]:
            if not (EP/p).exists(): sys.exit(f"missing {p} — run prep_audio.py")
        words=json.loads((EP/"words.json").read_text())
        cues=json.loads((EP/"cues.json").read_text())["mouthCues"]
    words=[w for w in words if w["start"]<dur]; cues=[c for c in cues if c["start"]<dur]
    tm=build_timing(words,dur); windows=insert_windows(tm)
    print(f"duration {dur:.2f}s words {len(words)} cues {len(cues)}")
    print("line starts:"," ".join(f"{t:.1f}" for t in tm["l"]))
    for w in windows: print(f"insert {w['id']} {w['name']}: {w['start']:.2f}-{w['end']:.2f} ({w['duration']:.2f}s) {w['segments']}")
    sfx=sfx_cues(tm,windows)
    print(f"sfx cues {len(sfx)}")
    if not a.dummy:
        (EP/"inserts.json").write_text(json.dumps({"dummy":False,"duration":round(dur,3),"inserts":windows},indent=1))
        (EP/"sfx_cues.json").write_text(json.dumps(sfx,indent=1))
        for w in windows:
            (EP/w["config"]).write_text(json.dumps({"insert":w["name"],"fps":30,"start":w["start"],"segments":w["segments"]},indent=1))
    two=scenes_2d()
    scenes=[stage(n) if n in STAGE else two[n] for n in range(1,31)]
    mascot=(ROOT/"mascot-v3/mascot-v3.svg").read_text(); mascot=mascot[mascot.index("<svg"):]
    html=(HTML.replace("__DUR__",f"{dur:.3f}").replace("__SCENES__","\n".join(scenes))
      .replace("__MASCOT__",mascot)
      .replace("__GSAP__",(ROOT/"assets/gsap.min.js").read_text())
      .replace("__MASCOTJS__",(ROOT/"mascot-v3/mascot-v3.js").read_text())
      .replace("__ACTING__",(ROOT/"mascot-v3/acting.js").read_text())
      .replace("__ENGAGE__",(ROOT/"motion/engagement.js").read_text())
      .replace("__TM__",json.dumps(tm)).replace("__CUES__",json.dumps(cues)))
    left=re.findall(r"__[A-Z]+__",html)
    if left: sys.exit(f"unreplaced {sorted(set(left))}")
    out=pathlib.Path(a.out or EP/("fall-through-earth-dummy.html" if a.dummy else "fall-through-earth.html"))
    out.write_text(html); print("wrote",out,len(html)//1024,"KB")
if __name__=="__main__": main()
