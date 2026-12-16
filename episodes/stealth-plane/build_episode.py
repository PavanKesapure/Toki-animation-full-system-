#!/usr/bin/env python3
"""Build stealth-plane 2D HTML (1920x1080 HyperFrames) + insert windows +
sfx_cues.json. 3D inserts lines 1-15, 22-28, 29-37 (Toki inside inserts);
2D only history block 16-21 (maths/paper/ECHO-1/diamond), Toki moves
(travel/paceExplain/hopTo). Captions = karaoke ASS after composite.
  python3 build_episode.py [--dummy]"""
import argparse, difflib, json, math, pathlib, random, re, subprocess, sys
EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]
LINES = [
 "A twenty-four-tonne jet can look smaller than a bird on radar.",
 "It is twenty metres long, so where does the radar wave go?",
 "Twenty metres of metal, engines, fuel and pilot, all pretending to be a sparrow.",
 "Radar works like shouting into the dark, then listening for an echo.",
 "A normal, rounded plane throws plenty of that echo straight back.",
 "The screen lights up: something big is coming.",
 "Big echo, big blip. Small echo, and you practically vanish.",
 "But the stealth jet is built from flat, tilted mirrors.",
 "Face one mirror head-on, and the bounce returns right to you.",
 "Tilt that same mirror, and the bounce flies off somewhere else.",
 "Now lock those tilted mirrors together into one aircraft.",
 "Every panel throws the wave away at a different angle.",
 "Almost nothing travels back to the radar that sent it.",
 "So the screen stays nearly empty, even with a jet overhead.",
 "Even the edges line up, so the few strong spikes point in only a handful of directions.",
 "That strange shape was not chosen for beauty. Maths forced it.",
 "In nineteen sixty-two, a Soviet physicist published the key equations openly.",
 "Years later, a Lockheed computer could only calculate flat surfaces.",
 "So engineers assembled flat pieces, like a badly cut diamond.",
 "People even nicknamed the shape the Hopeless Diamond.",
 "It looked less like a jet and more like a flying wedge of black glass.",
 "The F-one-seventeen, the first operational stealth aircraft, first flew in secret in nineteen eighty-one.",
 "The public did not learn it existed until nineteen eighty-eight.",
 "Only fifty-nine were ever built.",
 "And it was so unstable, computers corrected it constantly just to keep it flying.",
 "A radar-absorbing coating soaked up some energy that still remained.",
 "But coating alone was nowhere near enough. Shape did the heavy lifting.",
 "Think of a torch in a hall of tilted mirrors: light goes everywhere except back to your eyes.",
 "Here is the part people get wrong: stealth is not invisibility.",
 "It only shrinks the distance at which radar can notice you.",
 "Shrink that range from fifty miles to fifteen, and the echo must collapse over a hundredfold.",
 "Come close enough, and the tiny blip finally grows.",
 "In nineteen ninety-nine, one of these jets was actually shot down.",
 "Modern stealth jets are smoother, but they use the same geometry trick.",
 "Every angle is still chosen so the echo goes somewhere else.",
 "The secret was never magic paint. It was mirrors, mathematics, and misdirection.",
 "So is it invisible... or just arriving too late to be noticed?",
]
ANCHORS = {
 "bird1":(1,"bird",1),"radar1":(1,"radar",1),
 "twenty2":(2,"twenty",1),"where2":(2,"where",1),"wave2":(2,"wave",1),
 "pilot3":(3,"pilot",1),"sparrow3":(3,"sparrow",1),
 "shouting4":(4,"shouting",1),"echo4":(4,"echo",1),
 "rounded5":(5,"rounded",1),"back5":(5,"back",1),
 "lights6":(6,"lights",1),"big6":(6,"big",1),
 "blip7":(7,"blip",1),"vanish7":(7,"vanish",1),
 "tilted8":(8,"tilted",1),"mirrors8":(8,"mirrors",1),
 "headon9":(9,"head-on",1),"returns9":(9,"returns",1),
 "tilt10":(10,"tilt",1),"somewhere10":(10,"somewhere",1),
 "lock11":(11,"lock",1),"aircraft11":(11,"aircraft",1),
 "panel12":(12,"panel",1),"angle12":(12,"angle",1),
 "nothing13":(13,"nothing",1),"sent13":(13,"sent",1),
 "empty14":(14,"empty",1),"overhead14":(14,"overhead",1),
 "edges15":(15,"edges",1),"spikes15":(15,"spikes",1),
 "beauty16":(16,"beauty",1),"maths16":(16,"maths",1),"forced16":(16,"forced",1),
 "sixtytwo17":(17,"sixty-two",1),"soviet17":(17,"soviet",1),"openly17":(17,"openly",1),
 "lockheed18":(18,"lockheed",1),"calculate18":(18,"calculate",1),"flat18":(18,"flat",1),
 "assembled19":(19,"assembled",1),"diamond19":(19,"diamond",1),
 "nicknamed20":(20,"nicknamed",1),"hopeless20":(20,"hopeless",1),
 "wedge21":(21,"wedge",1),"glass21":(21,"glass",1),
 "flew22":(22,"flew",1),"secret22":(22,"secret",1),"eightyone22":(22,"eighty-one",1),
 "existed23":(23,"existed",1),"eightyeight23":(23,"eighty-eight",1),
 "fiftynine24":(24,"fifty-nine",1),
 "unstable25":(25,"unstable",1),"corrected25":(25,"corrected",1),"flying25":(25,"flying",1),
 "coating26":(26,"coating",1),"soaked26":(26,"soaked",1),
 "alone27":(27,"alone",1),"shape27":(27,"shape",1),"lifting27":(27,"lifting",1),
 "torch28":(28,"torch",1),"mirrors28":(28,"mirrors",1),"eyes28":(28,"eyes",1),
 "wrong29":(29,"wrong",1),"invisibility29":(29,"invisibility",1),
 "shrinks30":(30,"shrinks",1),"notice30":(30,"notice",1),
 "fifty31":(31,"fifty",1),"fifteen31":(31,"fifteen",1),"hundredfold31":(31,"hundredfold",1),
 "close32":(32,"close",1),"grows32":(32,"grows",1),
 "ninetynine33":(33,"ninety-nine",1),"shot33":(33,"shot",1),
 "smoother34":(34,"smoother",1),"geometry34":(34,"geometry",1),
 "angle35":(35,"angle",1),"somewhere35":(35,"somewhere",1),
 "paint36":(36,"paint",1),"mirrors36":(36,"mirrors",1),"misdirection36":(36,"misdirection",1),
 "invisible37":(37,"invisible",1),"late37":(37,"late",1),"noticed37":(37,"noticed",1),
}
LEAD = 0.25
def _segs(first,last):
    return [(f"l{n}",("winStart" if n==first else "line",None if n==first else n),
             ("winEnd" if n==last else "line",None if n==last else n+1))
            for n in range(first,last+1)]
INSERTS = [
 {"id":1,"name":"mechanism","lines":(1,15),"plan":62,"segments":_segs(1,15)},
 {"id":2,"name":"secret","lines":(22,28),"plan":30,"segments":_segs(22,28)},
 {"id":3,"name":"payoff","lines":(29,37),"plan":36,"segments":_segs(29,37)},
]
STAGE = list(range(1,16))+list(range(22,38))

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
        tot=sum(segs.values()); segs={k:round(v*(end-start)/tot,3) for k,v in segs.items()}
        out.append({"id":ins["id"],"name":ins["name"],"lines":list(ins["lines"]),
          "start":start,"end":end,"duration":round(end-start,3),"planDuration":ins["plan"],
          "segments":segs,"config":f"configs/insert{ins['id']}.json","video":f"insert{ins['id']}.mp4"})
    return out
def sfx_cues(tm,windows):
    A=tm["a"]; L=lambda n:tm["l"][n-1]
    raw=[(0.15,"riser",0.5),(A["bird1"],"ding",0.9),(A["radar1"],"ping",0.8),
     (A["twenty2"],"tick",0.6),(A["where2"],"whoosh",0.7),
     (A["pilot3"],"pop",0.6),(A["sparrow3"],"pop",0.8),
     (A["shouting4"],"ping",0.9),(A["echo4"],"blip",0.8),
     (A["rounded5"],"whoosh",0.6),(A["back5"],"blip",0.9),
     (A["lights6"],"ding",0.8),(A["big6"],"stamp",0.7),
     (A["blip7"],"blip",0.8),(A["vanish7"],"whoosh",0.8),
     (A["tilted8"],"click",0.7),(A["mirrors8"],"sparkle",0.7),
     (A["headon9"],"ping",0.9),(A["returns9"],"blip",0.9),
     (A["tilt10"],"scrape",0.9),(A["somewhere10"],"whoosh",0.8),
     (A["lock11"],"click",0.8),(A["aircraft11"],"ding",0.7),
     (A["panel12"],"click",0.6),(A["angle12"],"whoosh",0.7),
     (A["nothing13"],"tick",0.5),(A["sent13"],"ping",0.5),
     (A["empty14"],"pop",0.6),(A["overhead14"],"whoosh",0.8),
     (A["edges15"],"click",0.7),(A["spikes15"],"zap",0.7),
     (L(16),"whoosh",0.6),(A["maths16"],"tick",0.7),(A["forced16"],"stamp",0.8),
     (A["sixtytwo17"],"ding",0.8),(A["soviet17"],"pop",0.7),(A["openly17"],"stamp",1.0),
     (A["lockheed18"],"beep",0.7),(A["calculate18"],"beep",0.6),(A["flat18"],"ding",0.8),
     (A["assembled19"],"click",0.8),(A["diamond19"],"sparkle",0.8),
     (A["nicknamed20"],"tick",0.6),(A["hopeless20"],"stamp",0.9),
     (A["wedge21"],"whoosh",0.7),(A["glass21"],"sparkle",0.7),
     (L(22),"whoosh",0.9),(A["secret22"],"riser",0.6),(A["eightyone22"],"ding",0.9),
     (A["existed23"],"tick",0.6),(A["eightyeight23"],"ding",0.8),
     (A["fiftynine24"],"ding",1.0),
     (A["unstable25"],"zap",0.7),(A["corrected25"],"beep",0.7),(A["flying25"],"whoosh",0.6),
     (A["coating26"],"pop",0.7),(A["soaked26"],"splash",0.6),
     (A["alone27"],"tick",0.6),(A["shape27"],"stamp",0.8),(A["lifting27"],"ding",0.7),
     (A["torch28"],"zap",0.8),(A["mirrors28"],"sparkle",0.7),(A["eyes28"],"pop",0.6),
     (A["wrong29"],"stamp",0.9),(A["invisibility29"],"ding",0.8),
     (A["shrinks30"],"whoosh",0.8),(A["notice30"],"ping",0.7),
     (A["fifty31"],"tick",0.7),(A["fifteen31"],"tick",0.7),(A["hundredfold31"],"ding",1.0),
     (A["close32"],"blip",0.7),(A["grows32"],"blip",0.9),
     (A["ninetynine33"],"lock",0.9),(A["shot33"],"thud",0.9),
     (A["smoother34"],"whoosh",0.7),(A["geometry34"],"sparkle",0.7),
     (A["angle35"],"click",0.6),(A["somewhere35"],"whoosh",0.7),
     (A["paint36"],"pop",0.7),(A["mirrors36"],"sparkle",0.8),(A["misdirection36"],"ding",0.8),
     (A["invisible37"],"ping",0.8),(A["late37"],"tick",0.6),(A["noticed37"],"ding",0.9)]
    # radar ping density inside inserts (~every 4s, quiet)
    for w in windows:
        t=w["start"]+2.2
        while t<w["end"]-1: raw.append((t,"ping",0.28)); t+=4.0
    return [{"t":round(max(0,t),3),"kind":k,"gain":g} for t,k,g in sorted(raw)]
def dummy_words(dur_voice=146.3):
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

# ---------------- SVG art (2D history block, hero >=50%) ----------------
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
def stage(n):
    return (f'<div class="scene stage" id="s{n:02d}"><svg viewBox="0 0 1920 1080">'
            f'{txt(960,520,"3D INSERT","t-big",op=0.25)}</svg></div>')
def jet2d(cx,cy,s,fill="#26264E",stroke="#7FD0FF"):
    pts=[(0,-1.5),(.28,-.55),(1.35,.75),(.45,.62),(.38,1.05),(.16,.78),(-.16,.78),(-.38,1.05),(-.45,.62),(-1.35,.75),(-.28,-.55)]
    p=" ".join(f"{cx+x*s:.0f},{cy+y*s:.0f}" for x,y in pts)
    return (f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="7" stroke-linejoin="round"/>'
      f'<polygon points="{cx},{cy-1.5*s:.0f} {cx+.28*s:.0f},{cy-.55*s:.0f} {cx},{cy-.1*s:.0f} {cx-.28*s:.0f},{cy-.55*s:.0f}" fill="#23234A" stroke="{stroke}" stroke-width="4"/>'
      f'<line x1="{cx}" y1="{cy-1.5*s:.0f}" x2="{cx}" y2="{cy+.78*s:.0f}" stroke="{stroke}" stroke-width="4" opacity=".7"/>')

def scenes_2d():
    out={}
    # S16 maths board — hero chalkboard + diamond outline
    inner=(f'<rect x="330" y="120" width="1260" height="700" rx="28" fill="#17352E" stroke="#8A5A33" stroke-width="22"/>'
      + txt(960,250,"MATHS FORCED IT","t-title","s16-title",0)
      + txt(620,420,"echo = f(angle)","t-med","s16-eq1",0)
      + txt(620,540,"flat panel: solvable","t-med","s16-eq2",0)
      + txt(620,660,"curve: ???","t-med","s16-eq3",0)
      + f'<g id="s16-dia" opacity="0"><polygon points="1250,330 1420,540 1250,750 1080,540" fill="none" stroke="#FFC24B" stroke-width="12"/>'
        f'<path d="M1080 540 H1420 M1250 330 L1170 540 L1250 750 M1250 330 L1330 540 L1250 750" stroke="#FFC24B" stroke-width="6" fill="none"/></g>'
      + txt(960,940,"not beauty. equations.","t-med","s16-sub",0))
    out[16]=scene(16,inner,bgrect("#10283C","#1D3A4A",16))
    # S17 1962 paper — hero document + stamp
    lines="".join(f'<rect x="620" y="{330+i*62}" width="{680-(i%3)*120}" height="26" rx="13" fill="#B9B2A0"/>' for i in range(7))
    inner=(f'<g id="s17-paper"><rect x="520" y="110" width="880" height="820" rx="18" fill="#FFF6E9"/>'
      + txt(960,235,"EDGE WAVES","t-med2")+txt(960,295,"diffraction equations, 1962","t-small2")
      + lines + txt(960,830,"P. Ufimtsev","t-small2")+'</g>'
      + f'<g id="s17-stamp" opacity="0" transform="rotate(-10 1180 620)"><rect x="800" y="545" width="760" height="150" rx="24" fill="none" stroke="#FF3B30" stroke-width="14"/>'
        + txt(1180,645,"OPENLY PUBLISHED","t-big2",fill="#FF3B30")+'</g>'
      + txt(285,330,"1962","t-huge","s17-year",0))
    out[17]=scene(17,inner,bgrect("#2A2158","#4A2A4A",17))
    # S18 ECHO-1 computer — hero retro machine, triangles only
    tris=""
    for r in range(4):
        for c in range(6):
            x=640+c*105; y=300+r*85
            tris+=f'<polygon points="{x},{y+60} {x+45},{y} {x+90},{y+60}" fill="{"#2EE6A8" if (r+c)%2 else "#7FD0FF"}" opacity=".9"/>'
    inner=(f'<g id="s18-comp"><rect x="560" y="170" width="800" height="560" rx="36" fill="#3A3A5C" stroke="#8A8AA6" stroke-width="10"/>'
      f'<rect x="610" y="220" width="700" height="430" rx="20" fill="#0A1F1A"/>{tris}'
      + txt(960,712,"ECHO-1","t-med")+'</g>'
      + f'<g id="s18-curves" opacity="0"><rect x="180" y="300" width="330" height="170" rx="28" fill="#FFF6E9"/>'
        + txt(345,375,"CURVES","t-med2")+txt(345,445,"X  too hard","t-small2",fill="#FF3B30")+'</g>'
      + f'<g id="s18-flat" opacity="0"><rect x="1410" y="300" width="330" height="170" rx="28" fill="#FFF6E9"/>'
        + txt(1575,375,"FLAT","t-med2")+txt(1575,445,"OK  solvable","t-small2",fill="#1D8A5C")+'</g>'
      + txt(960,110,"ONLY FLAT SURFACES","t-title","s18-title",0))
    out[18]=scene(18,inner,bgrect("#141233","#24306B",18))
    # S19 assemble flat pieces into jet silhouette
    pieces=""
    cols=["#23234A","#2E2E5C","#1B1B3A","#35356B","#26264E","#2A2A58"]
    for i in range(12):
        a=i/12*6.283; x=960+math.cos(a)*330; y=520+math.sin(a)*240
        pieces+=(f'<polygon class="s19-piece" points="{x:.0f},{y-70:.0f} {x+85:.0f},{y+55:.0f} {x-85:.0f},{y+55:.0f}" '
                 f'fill="{cols[i%6]}" stroke="#7FD0FF" stroke-width="6" opacity="0"/>')
    inner=(f'<g id="s19-jet" opacity="0">{jet2d(960,520,300)}</g>'
      + pieces
      + txt(960,140,"FLAT PIECES, ONE JET","t-title","s19-title",0)
      + txt(960,970,"like a badly cut diamond","t-med","s19-sub",0))
    out[19]=scene(19,inner,bgrect("#1C1B3C","#2E2C5C",19))
    # S20 hopeless diamond — hero diamond + stamp
    inner=(f'<g id="s20-dia"><polygon points="960,150 1330,470 960,900 590,470" fill="#23234A" stroke="#7FD0FF" stroke-width="12"/>'
      f'<path d="M590 470 H1330 M960 150 L790 470 L960 900 M960 150 L1130 470 L960 900" stroke="#7FD0FF" stroke-width="7" fill="none"/>'
      + jet2d(960,500,150)+'</g>'
      + txt(960,118,"THE HOPELESS DIAMOND","t-big","s20-title",0))
    out[20]=scene(20,inner,bgrect("#100F24","#2A2158",20))
    # S21 black glass wedge — jet hero + shine sweep
    inner=(f'<g id="s21-jet">{jet2d(960,500,340)}</g>'
      f'<rect id="s21-shine" x="300" y="60" width="120" height="900" fill="#BFE6FF" opacity="0" transform="rotate(18 360 510)"/>'
      + txt(960,130,"A FLYING WEDGE","t-title","s21-title",0)
      + txt(960,960,"of black glass","t-med","s21-sub",0))
    out[21]=scene(21,inner,bgrect("#0A0A1E","#1D2A4A",21))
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
 .scene.stage{background:radial-gradient(1250px 820px at 50% 42%,#23234a 0%,#14142e 55%,#0a0a1e 100%)}
 .scene svg{width:100%;height:100%;display:block;overflow:visible}
 .scene text{font-family:"DejaVu Sans",sans-serif;font-weight:900;fill:#FFF6E9;
   stroke:#14102A;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}
 .t-title{font-size:64px}.t-huge{font-size:118px}.t-big{font-size:84px}
 .t-med{font-size:50px}.t-small{font-size:36px}.t-mega2{font-size:210px}
 .t-med2{font-size:52px;fill:#2E2240;stroke:none}
 .t-small2{font-size:34px;fill:#5C5470;stroke:none}
 .t-big2{font-size:72px;stroke:none}
 #mascot-wrap{position:absolute;left:40px;bottom:96px;width:360px;z-index:30;transform-origin:50% 100%}
 #mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
   filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
 #vig{position:absolute;inset:0;z-index:40;pointer-events:none;
   background:radial-gradient(ellipse at center,transparent 52%,rgba(5,4,18,.58) 100%)}
 #loop-chip{position:absolute;right:56px;top:48px;z-index:50;opacity:0;
   background:linear-gradient(160deg,#FFC24B,#F07F2E);color:#241A38;
   font-size:38px;font-weight:900;padding:18px 30px;border-radius:22px;
   box-shadow:0 14px 38px rgba(0,0,0,.45)}
 #ring{position:absolute;left:50%;top:46%;width:700px;height:700px;margin:-350px;
   border:16px solid #FFC24B;border-radius:50%;opacity:0;z-index:45;pointer-events:none}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
__SCENES__
<div id="mascot-wrap">__MASCOT__</div>
<div id="loop-chip">where does the wave go?</div>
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
const STAGE=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37];
tl.set("#s01",{autoAlpha:1,scale:1},0);
for(let n=2;n<=37;n++) tl.set("#s"+pad(n),{autoAlpha:0,scale:1},0);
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

/* insert stage 1-15 (mechanism 3D covers; Toki inside insert) */
for(let n=2;n<=15;n++) go(n,L(n)-.25);
Engage.openLoopTease(tl,"#loop-chip",A.where2,2.8);

/* S16 maths board — Toki paces in front of board */
go(16,L(16)-.25); tokiTo(180,L(16)-.25,.95);
pop("#s16-title",L(16)+.2,.8); pop("#s16-eq1",A.beauty16,.8);
pop("#s16-eq2",A.maths16,.8); pop("#s16-eq3",A.forced16-.3,.8);
pop("#s16-dia",A.forced16+.3,.7); pop("#s16-sub",A.forced16+.6,.8);
Mascot.paceExplain(tl,W,L(16)+.2,[620,1040],[A.maths16,A.forced16]);
Mascot.pose(tl,"think",A.beauty16,1.6);

/* S17 paper — Toki reads, shocked hop at stamp */
go(17,L(17)-.2,true); tokiTo(120,L(17)-.2,1);
pop("#s17-year",A.sixtytwo17,.6); Engage.zoomPunch(tl,"#s17",A.sixtytwo17,1.06);
Mascot.travel(tl,W,L(17)+.2,{x:520,dur:1.4,poseAtEnd:"present",hold:1.6});
pop("#s17-stamp",A.openly17,.7); Engage.patternInterrupt(tl,"#s17","#ring",A.openly17);
Mascot.pose(tl,"surprised",A.openly17,1.8); Mascot.hopTo(tl,W,A.openly17+.5,860);

/* S18 ECHO-1 — Toki paces card to card */
go(18,L(18)-.2,true); tokiTo(140,L(18)-.2,.95);
pop("#s18-title",A.calculate18,.8);
pop("#s18-curves",A.calculate18+.3,.6); pop("#s18-flat",A.flat18,.6);
Mascot.paceExplain(tl,W,L(18)+.2,[560,980],[A.calculate18,A.flat18]);
Mascot.pose(tl,"thumbsUp",A.flat18+.4,1.6);

/* S19 assemble — pieces fly in, cover lifts, Toki travels */
go(19,L(19)-.2); tokiTo(150,L(19)-.2,.95);
pop("#s19-title",L(19)+.15,.8);
document.querySelectorAll(".s19-piece").forEach((el,i)=>{
  tl.fromTo(el,{opacity:0,scale:.4,transformOrigin:"50% 50%"},
    {opacity:1,scale:1,duration:.5,ease:"back.out(1.6)",immediateRender:false},A.assembled19+i*.12);});
tl.to("#s19-jet",{opacity:1,duration:.8,ease:"power1.inOut"},A.diamond19-.3);
pop("#s19-sub",A.diamond19,.8); Engage.zoomPunch(tl,"#s19",A.diamond19,1.05);
Mascot.travel(tl,W,L(19)+.3,{x:1180,dur:1.8,poseAtEnd:"presentL",hold:2});

/* S20 hopeless diamond — stamp punch, Toki shrug->celebrate */
go(20,L(20)-.2,true); tokiTo(260,L(20)-.2,1.05);
pop("#s20-title",A.hopeless20,.6); Engage.patternInterrupt(tl,"#s20","#ring",A.hopeless20);
Mascot.pose(tl,"shrug",A.nicknamed20,1.6);
Mascot.pose(tl,"celebrate",A.hopeless20+.3,1.8);
Mascot.hopTo(tl,W,A.hopeless20+.9,760);

/* S21 black glass wedge — shine sweep, Toki close present */
go(21,L(21)-.2); tokiTo(1150,L(21)-.2,1.1);
pop("#s21-title",A.wedge21,.8); pop("#s21-sub",A.glass21,.8);
tl.fromTo("#s21-shine",{opacity:0,x:0},{opacity:.55,x:900,duration:1.1,ease:"power2.inOut",immediateRender:false},A.glass21-.2);
tl.to("#s21-shine",{opacity:0,duration:.3},A.glass21+1);
Mascot.pose(tl,"presentL",A.wedge21,2.2);

/* insert stages 22-37 (secret + payoff 3D) */
for(let n=22;n<=37;n++) go(n,L(n)-.25);
Engage.openLoopTease(tl,"#loop-chip",A.wrong29,2.6);

[A.openly17,A.hopeless20].forEach(at=>{tl.set("#ring",{opacity:0},at-.01);tl.set("#ring",{opacity:0},at+.62);});
tl.set("#ring",{opacity:0},0);
const blinkTimes=[]; for(let t=3.4;t<DUR-1;t+=6.3) blinkTimes.push(t);
Mascot.idleLife(tl,[{t:8,dx:10},{t:24,dx:-10},{t:44,dx:12},{t:70,dx:-8},
  {t:96,dx:10},{t:122,dx:-10}],blinkTimes);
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
    three=sum(w["duration"] for w in windows)
    print(f"3D {three:.1f}s / {dur:.1f}s = {three/dur:.0%}")
    sfx=sfx_cues(tm,windows)
    print(f"sfx cues {len(sfx)}")
    if not a.dummy:
        (EP/"inserts.json").write_text(json.dumps({"dummy":False,"duration":round(dur,3),"inserts":windows},indent=1))
        (EP/"sfx_cues.json").write_text(json.dumps(sfx,indent=1))
        for w in windows:
            (EP/w["config"]).write_text(json.dumps({"insert":w["name"],"fps":30,"start":w["start"],"segments":w["segments"]},indent=1))
    two=scenes_2d()
    scenes=[stage(n) if n in STAGE else two[n] for n in range(1,38)]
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
    out=pathlib.Path(a.out or EP/("stealth-plane-dummy.html" if a.dummy else "stealth-plane.html"))
    out.write_text(html); print("wrote",out,len(html)//1024,"KB")
if __name__=="__main__": main()
