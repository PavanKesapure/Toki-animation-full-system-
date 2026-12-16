#!/usr/bin/env python3
"""Music bed (3 moods) + synthesized SFX + mix. All code-generated, no samples.
Bed segments from inserts.json: curious (mechanism) -> dark (secret) ->
upbeat (payoff), 2s crossfades. SFX cues from sfx_cues.json
(build_episode.py): pop/whoosh/ding/tick/thud/riser/splash/flip/stamp.
Mix: voice loudnorm -14 LUFS, bed+SFX sidechain-ducked under voice.
Usage: venv python make_audio.py   (needs numpy; run after build_episode.py)"""
import json, pathlib, subprocess, sys, wave
import numpy as np
EP = pathlib.Path(__file__).resolve().parent; ROOT = EP.parents[1]
SR = 48000
def run(cmd): print("+"," ".join(map(str,cmd)),flush=True); subprocess.run([str(c) for c in cmd],check=True)
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],text=True))
def write_wav(path, x):
    x = np.clip(x,-0.95,0.95)
    if x.ndim==1: x=np.stack([x,x*0.97],axis=1)
    with wave.open(str(path),"wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x*32767).astype(np.int16).tobytes())

# ---- synthesized SFX palette (deterministic, seeded) ----
def sfx(kind):
    rng=np.random.default_rng(42)
    def tone(f0,f1,d,amp=0.5,shape="sine"):
        t=np.arange(int(d*SR))/SR; f=np.linspace(f0,f1,len(t))
        ph=2*np.pi*np.cumsum(f)/SR; y=np.sin(ph)
        if shape=="tri": y=2*np.abs(2*(ph/(2*np.pi)%1)-1)-1
        return amp*y*np.exp(-t*6)*(1-np.exp(-t*300))
    def noise(d,amp=0.4,lp=0.08):
        y=rng.standard_normal(int(d*SR)); k=np.ones(40)/40
        y=np.convolve(y,k,mode="same"); t=np.arange(len(y))/SR
        return amp*y/np.max(np.abs(y))*np.sin(np.pi*t/d)**1.5
    def add(*ys):
        n=max(len(y) for y in ys); out=np.zeros(n)
        for y in ys: out[:len(y)]+=y
        return out
    if kind=="pop":    return tone(520,180,0.16,0.55)
    if kind=="ding":   return add(tone(1568,1568,0.7,0.32),tone(2093,2093,0.5,0.16))
    if kind=="tick":   return tone(1900,1900,0.05,0.30)
    if kind=="whoosh": return noise(0.55,0.5)
    if kind=="thud":   return add(tone(120,45,0.35,0.8),noise(0.12,0.25))
    if kind=="riser":  return tone(220,1320,1.1,0.28,"tri")
    if kind=="splash": return add(noise(0.8,0.55),tone(400,90,0.5,0.25))
    if kind=="flip":   return tone(300,900,0.28,0.4,"tri")
    if kind=="stamp":  return add(tone(90,40,0.25,0.9),noise(0.08,0.4))
    if kind=="sparkle":return add(*[tone(f,f,0.4,0.18) for f in (1318,1760,2217)])
    if kind=="ping":   return add(tone(1320,1320,0.55,0.30),tone(2640,2640,0.3,0.10))
    if kind=="blip":   return tone(880,1320,0.22,0.38)
    if kind=="scrape": return noise(0.45,0.42)
    if kind=="click":  return add(tone(2400,1800,0.07,0.4),noise(0.05,0.25))
    if kind=="lock":   return add(tone(1568,1568,0.18,0.35),tone(2093,2093,0.35,0.3))
    if kind=="zap":    return tone(1800,240,0.28,0.36,"tri")
    if kind=="beep":   return tone(1046,1046,0.16,0.32)
    if kind=="thunder":
        y=rng.standard_normal(int(2.6*SR)); k=np.ones(220)/220
        y=np.convolve(y,k,mode="same"); t=np.arange(len(y))/SR
        env=(1-np.exp(-t*18))*np.exp(-t*1.15)
        return add(1.15*y/np.max(np.abs(y))*env, tone(64,38,2.2,0.75))
    if kind=="crack":  return add(noise(0.22,0.85,0.02),tone(2400,300,0.3,0.4,"tri"))
    if kind=="fizz":   return noise(0.7,0.4,0.02)
    raise ValueError(kind)

def main():
    voice_dur=dur(EP/"voice.mp3"); total=voice_dur+1
    ins=json.loads((EP/"inserts.json").read_text())["inserts"]
    dive_start=ins[1]["start"]; payoff_start=ins[2]["start"]+ (ins[2]["duration"]*0.55)
    # 3 bed segments via tools/make_bed.py, crossfaded in numpy
    segs=[("curious",0,dive_start+2),("dark",dive_start,payoff_start+2),("upbeat",payoff_start,total+1)]
    bed=np.zeros(int((total+1)*SR))
    for mood,s,e in segs:
        out=EP/f"bed-{mood}.wav"
        run([sys.executable,ROOT/"tools/make_bed.py","--duration",f"{e-s:.2f}","--mood",mood,"--seed","7","--out",out])
        import soundfile as sf; data,_=sf.read(str(out)); mono=data[:,0]
        i0=int(s*SR); seg=mono[:len(bed)-i0]
        fade=int(2*SR); env=np.ones(len(seg))
        env[:fade]*=np.linspace(0,1,fade); env[-fade:]*=np.linspace(1,0,fade)
        if s==0: env[:fade]=1
        bed[i0:i0+len(seg)]+=seg*env
    write_wav(EP/"bed.wav",bed)
    print(f"bed moods curious->{dive_start:.1f} dark->{payoff_start:.1f} upbeat")
    # SFX track
    cues=json.loads((EP/"sfx_cues.json").read_text())
    track=np.zeros(int((total+1)*SR)); cache={}
    for c in cues:
        k=c["kind"]; cache.setdefault(k,sfx(k)); y=cache[k]*c.get("gain",0.7)
        i0=int(c["t"]*SR); n=min(len(y),len(track)-i0)
        if n>0: track[i0:i0+n]+=y[:n]
    write_wav(EP/"sfx.wav",track)
    print(f"sfx cues {len(cues)} kinds {sorted(set(c['kind'] for c in cues))}")
    fc=("[0:a]loudnorm=I=-14:TP=-1.5,asplit=2[vmix][vside];"
        "[1:a]volume=0.42[bed];[2:a]volume=0.85[sfx];"
        "[bed][sfx]amix=inputs=2:duration=longest:dropout_transition=0[bs];"
        "[bs][vside]sidechaincompress=threshold=0.03:ratio=8:attack=50:release=400[duck];"
        "[vmix][duck]amix=inputs=2:duration=first:dropout_transition=0,"
        f"loudnorm=I=-14:TP=-1.5,apad,atrim=0:{total:.3f},afade=t=out:st={voice_dur-0.5:.3f}:d=1.5[aout]")
    run(["ffmpeg","-y","-v","error","-i",EP/"voice.mp3","-i",EP/"bed.wav","-i",EP/"sfx.wav",
         "-filter_complex",fc,"-map","[aout]","-ar","48000",EP/"mix.wav"])
    print("mix.wav",dur(EP/"mix.wav"))
if __name__=="__main__": main()
