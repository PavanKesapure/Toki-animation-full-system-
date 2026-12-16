#!/usr/bin/env python3
"""Build lightning-strikes-up timing: inserts.json + configs + sfx_cues.json.
100% Three.js: insert1 L1-10 (hook+cloud+wall), insert2 L11-20
(leader+streamers+connection), insert3 L21-37 (return stroke+thunder+payoff).
No 2D block (PLAN: ek hi 3D set, HUD overlay sirf)."""
import difflib, json, pathlib, re, subprocess, sys
EP = pathlib.Path(__file__).resolve().parent
LINES = [
 "The flash you see in lightning is travelling up, not down.",
 "The real bolt starts almost invisible, so watch what connects first.",
 "Inside a storm cloud, tiny ice crystals rise while soft hail falls.",
 "They collide again and again, quietly separating electric charge.",
 "Positive charge gathers near the top. Negative charge pools below.",
 "Scientists still debate every detail of that sorting, but the separated charge is real and measurable.",
 "The ground underneath answers with a positive shadow that follows the cloud.",
 "Air should block that gap like an invisible wall.",
 "But the voltage can reach one hundred million volts.",
 "The electric field grows until the wall of air starts to crack.",
 "A faint stepped leader feels downward in jumps of about fifty metres.",
 "It pauses between jumps, branches sideways, and searches blindly.",
 "It cannot see the tower, the tree, or you.",
 "That crooked shape is not decoration. It is a record of failed guesses.",
 "The whole descent takes only about thirty milliseconds.",
 "Near the ground, trees and towers reach back with upward streamers.",
 "Most streamers die in the air. One touches the leader.",
 "That touch happens tens of metres above the ground.",
 "In that instant, cloud and ground become one electric circuit.",
 "Now the part you actually see begins.",
 "A return stroke races upward at roughly one-third the speed of light.",
 "About thirty thousand amps surge through a channel only centimetres wide.",
 "The air flashes to thirty thousand degrees, five times hotter than the surface of the Sun.",
 "That superheated air explodes outward faster than sound.",
 "That explosion, rolling and rumbling toward you, is thunder.",
 "Light reaches you almost instantly. Sound takes its time.",
 "But the channel may still hold charge, so another leader can rush down it.",
 "Another return stroke follows, and the bolt flickers instead of blinking once.",
 "The forks you see were branches that never completed the circuit.",
 "That is also why lightning can strike the same tall tower again and again: it reaches up first.",
 "So the downward leader only builds the road.",
 "The brilliant flash drives up that road, from ground to cloud.",
 "Next storm, count the seconds between flash and thunder.",
 "Every three seconds means the strike was roughly one kilometre away.",
 "Then look at that crooked light again.",
 "The brightest part of lightning was never falling at all.",
 "It was the ground answering the sky.",
]
ANCHORS = {
 "up1":(1,"up",1),"down1":(1,"down",1),"invisible2":(2,"invisible",1),"connects2":(2,"connects",1),
 "cloud3":(3,"cloud",1),"ice3":(3,"ice",1),"hail3":(3,"hail",1),
 "collide4":(4,"collide",1),"separating4":(4,"separating",1),
 "positive5":(5,"positive",1),"negative5":(5,"negative",1),
 "debate6":(6,"debate",1),"measurable6":(6,"measurable",1),
 "shadow7":(7,"shadow",1),"follows7":(7,"follows",1),
 "wall8":(8,"wall",1),"voltage9":(9,"voltage",1),"million9":(9,"million",1),
 "crack10":(10,"crack",1),
 "leader11":(11,"leader",1),"jumps11":(11,"jumps",1),"fifty11":(11,"fifty",1),
 "pauses12":(12,"pauses",1),"branches12":(12,"branches",1),"blindly12":(12,"blindly",1),
 "tower13":(13,"tower",1),"tree13":(13,"tree",1),"you13":(13,"you",1),
 "crooked14":(14,"crooked",1),"guesses14":(14,"guesses",1),
 "thirty15":(15,"thirty",1),"milliseconds15":(15,"milliseconds",1),
 "streamers16":(16,"streamers",1),"reach16":(16,"reach",1),
 "die17":(17,"die",1),"touches17":(17,"touches",1),
 "tens18":(18,"tens",1),"above18":(18,"above",1),
 "instant19":(19,"instant",1),"circuit19":(19,"circuit",1),
 "see20":(20,"see",1),"begins20":(20,"begins",1),
 "return21":(21,"return",1),"upward21":(21,"upward",1),"light21":(21,"light",1),
 "amps22":(22,"amps",1),"centimetres22":(22,"centimetres",1),
 "degrees23":(23,"degrees",1),"sun23":(23,"sun",1),
 "explodes24":(24,"explodes",1),"sound24":(24,"sound",1),
 "thunder25":(25,"thunder",1),
 "instantly26":(26,"instantly",1),"time26":(26,"time",1),
 "rush27":(27,"rush",1),"flickers28":(28,"flickers",1),
 "forks29":(29,"forks",1),"never29":(29,"never",1),
 "again30":(30,"again",1),"first30":(30,"first",1),
 "road31":(31,"road",1),"drives32":(32,"drives",1),"cloud32":(32,"cloud",1),
 "count33":(33,"count",1),"thunder33":(33,"thunder",1),
 "three34":(34,"three",1),"kilometre34":(34,"kilometre",1),
 "crooked35":(35,"crooked",1),"falling36":(36,"falling",1),
 "answering37":(37,"answering",1),"sky37":(37,"sky",1),
}
LEAD = 0.25
INSERTS = [
 {"id":1,"name":"cloud","lines":(1,10),"plan":38},
 {"id":2,"name":"leader","lines":(11,20),"plan":38},
 {"id":3,"name":"return","lines":(21,37),"plan":64},
]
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
    for i in range(len(times)):
        if times[i] is None:
            p=max([k for k in known if k<i],default=None); n=min([k for k in known if k>i],default=None)
            times[i]=times[n] if p is None else times[p]+0.3 if n is None else times[p]+(times[n]-times[p])*(i-p)/(n-p)
    print(f"alignment {len(known)}/{len(script)} ({len(known)/len(script):.0%}) heard {len(heard)}")
    return times
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],text=True))
def main():
    words=json.loads((EP/"words.json").read_text()); vd=dur(EP/"voice.mp3"); total=round(vd+1,3)
    per,flat=line_tokens(); times=align(words)
    ls,le,lt,idx=[],[],[],0
    for toks in per:
        ts=times[idx:idx+len(toks)]; lt.append(ts)
        ls.append(round(ts[0],3)); le.append(round(ts[-1]+0.35,3)); idx+=len(toks)
    A={}
    for name,(ln,word,occ) in ANCHORS.items():
        hits=[i for i,t in enumerate(per[ln-1]) if t==word]
        if len(hits)<occ: sys.exit(f"anchor {name} '{word}' not in line {ln}")
        A[name]=round(lt[ln-1][hits[occ-1]],3)
    windows=[]
    for ins in INSERTS:
        first,last=ins["lines"]
        start=0.0 if first==1 else round(ls[first-1]-LEAD,3)
        end=total if last==len(LINES) else round(ls[last]-LEAD,3)
        bounds=[start]+[ls[n-1] for n in range(first+1,last+1)]+[end]
        segs={f"l{n}":round(bounds[i+1]-bounds[i],3) for i,n in enumerate(range(first,last+1))}
        # fix rounding drift on last segment
        segs[f"l{last}"]=round(segs[f"l{last}"]+(end-start-sum(segs.values())),3)
        windows.append({"id":ins["id"],"name":ins["name"],"lines":list(ins["lines"]),
          "start":start,"end":end,"duration":round(end-start,3),"planDuration":ins["plan"],
          "segments":segs,"config":f"configs/insert{ins['id']}.json","video":f"insert{ins['id']}.mp4"})
        (EP/"configs").mkdir(exist_ok=True)
        json.dump({"insert":ins["name"],"fps":30,"start":start,"segments":segs},
                  open(EP/f"configs/insert{ins['id']}.json","w"),indent=1)
    json.dump({"dummy":False,"duration":total,"voice":round(vd,3),"lines_start":ls,
               "anchors":A,"inserts":windows},open(EP/"inserts.json","w"),indent=1)
    L=lambda n:ls[n-1]
    raw=[(0.1,"riser",0.6),(0.35,"zap",0.9),(A["up1"],"whoosh",0.9),(A["down1"],"stamp",0.8),
     (A["invisible2"],"tick",0.6),(A["connects2"],"ping",0.8),
     (A["cloud3"],"whoosh",0.7),(A["ice3"],"sparkle",0.7),(A["hail3"],"pop",0.7),
     (A["collide4"],"pop",0.8),(A["collide4"]+0.9,"pop",0.6),(A["separating4"],"flip",0.7),
     (A["positive5"],"ding",0.7),(A["negative5"],"blip",0.7),
     (A["debate6"],"tick",0.6),(A["measurable6"],"ding",0.7),
     (A["shadow7"],"whoosh",0.8),(A["follows7"],"scrape",0.6),
     (A["wall8"],"ping",0.8),(A["voltage9"],"riser",0.7),(A["million9"],"ding",1.0),
     (L(10),"zap",0.7),(A["crack10"],"click",0.9),(A["crack10"]+0.3,"zap",0.6),
     (A["leader11"],"tick",0.7),(A["jumps11"],"tick",0.8),(A["fifty11"],"ding",0.7),
     (A["pauses12"],"tick",0.6),(A["branches12"],"flip",0.7),(A["blindly12"],"whoosh",0.6),
     (A["tower13"],"tick",0.6),(A["tree13"],"tick",0.6),(A["you13"],"pop",0.8),
     (A["crooked14"],"stamp",0.7),(A["guesses14"],"pop",0.6),
     (A["thirty15"],"tick",0.8),(A["milliseconds15"],"ding",0.9),
     (A["reach16"],"riser",0.7),(A["streamers16"],"fizz",0.9),
     (A["die17"],"whoosh",0.6),(A["touches17"],"crack",1.0),
     (A["tens18"],"tick",0.7),(A["above18"],"ding",0.7),
     (A["instant19"],"stamp",0.9),(A["circuit19"],"zap",0.9),
     (A["see20"],"tick",0.6),(A["begins20"],"riser",0.8),
     (A["return21"],"zap",1.0),(A["upward21"],"whoosh",1.0),(A["light21"],"ding",0.8),
     (A["amps22"],"beep",0.8),(A["centimetres22"],"tick",0.7),
     (A["degrees23"],"ding",0.9),(A["sun23"],"sparkle",0.8),
     (A["explodes24"],"crack",1.0),(A["sound24"],"whoosh",0.8),
     (L(25),"thunder",1.0),(A["thunder25"],"thunder",0.7),
     (A["instantly26"],"ding",0.8),(A["time26"],"tick",0.6),
     (A["rush27"],"zap",0.8),(A["flickers28"],"zap",0.9),(A["flickers28"]+0.5,"zap",0.7),
     (A["forks29"],"pop",0.6),(A["never29"],"stamp",0.7),
     (A["again30"],"zap",0.8),(A["first30"],"ding",0.9),
     (A["road31"],"click",0.7),(A["drives32"],"whoosh",1.0),(A["cloud32"],"ding",0.8),
     (A["count33"],"tick",0.8),(A["count33"]+0.8,"tick",0.7),(A["thunder33"],"thunder",0.55),
     (A["three34"],"tick",0.8),(A["kilometre34"],"ding",0.9),
     (A["crooked35"],"ping",0.7),(A["falling36"],"stamp",0.9),
     (A["answering37"],"zap",0.8),(A["sky37"],"ding",1.0)]
    # crackle density: quiet zap/tick every ~3.5s inside inserts
    for w in windows:
        t=w["start"]+2.0
        while t<w["end"]-1: raw.append((t,"tick",0.22)); t+=3.5
    cues=[{"t":round(max(0,t),3),"kind":k,"gain":g} for t,k,g in sorted(raw)]
    json.dump(cues,open(EP/"sfx_cues.json","w"),indent=1)
    print(f"voice {vd:.2f} total {total:.2f} sfx {len(cues)}")
    for w in windows: print(w["name"],w["lines"],w["start"],w["end"],w["duration"],w["segments"])
if __name__=="__main__": main()
