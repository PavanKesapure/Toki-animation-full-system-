#!/usr/bin/env python3
"""Sneeze episode build: single self-contained HTML (1920x1080), HyperFrames.

Pattern: episodes/blinking-final-v4/build_v4.py — mascot-v3 presenter,
world.js background, motion.js, GSAP inline, word-synced scene beats,
Rhubarb lip-sync, burned-in HTML captions (seek-safe tl.set text swaps).

Timing sources (in priority order):
  1. words.json + cues.json in this folder (from prep_audio.py) — real sync.
  2. Dummy timing derived from narration.txt spread over voice.mp3 duration
     (structure validation only; re-run after prep_audio.py for final sync).

Duration = voice duration + 1.0s tail. Hero mechanism >=50% of frame in
every scene; Toki is the small side presenter. All animation is on one
paused GSAP timeline (window.__timelines["main"]), deterministic, seek-safe:
no clocks, no rAF, no callbacks, no infinite repeats.

Usage:  python3 build_episode.py [--check]
Output: sneeze.html (+ prints beat table / anchor times)
"""
import json, math, pathlib, re, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]                      # animation-studio/
OUT = EP / "sneeze.html"
TAIL = 1.0

# ---------------------------------------------------------------- narration
# 15 beats, exact script.md narration. "start_phrase" = distinctive words used
# to locate the beat in whisper output; "start_back" = seconds before that
# phrase the beat actually begins (e.g. S9 opens with a lone "Usually.").
BEATS = [
 dict(id=1,  start_phrase="pinch your nose", start_back=0.0,
      text="Pinch your nose, clamp your mouth, and stop a sneeze... and you just turned your head into a pressure cooker."),
 dict(id=2,  start_phrase="but wait", start_back=0.0,
      text="But wait — is that actually dangerous, or just a scary story?"),
 dict(id=3,  start_phrase="first a sneeze", start_back=0.0,
      text="First, a sneeze: dust tickles your nose, a nerve alarms your brain, and your chest squeezes like bellows."),
 dict(id=4,  start_phrase="then boom", start_back=0.0,
      text="Then boom — one blast throws the dust out. People say a hundred miles an hour. It doesn't."),
 dict(id=5,  start_phrase="filmed sneezes", start_back=0.0,
      text="Filmed sneezes peaked near ten miles an hour. The speed is a myth. The pressure is not."),
 dict(id=6,  start_phrase="normally", start_back=0.0,
      text="Normally it's a pressure valve: squeeze, release, done. Seal both exits, and pressure has nowhere to go."),
 dict(id=7,  start_phrase="in a computer model", start_back=0.0,
      text="In a computer model, blocking a sneeze pushed airway pressure up to twenty-four times normal."),
 dict(id=8,  start_phrase="so it reroutes", start_back=0.0,
      text="So it reroutes into your ears, sinuses and throat. Usually, just a pop and a head-rush."),
 dict(id=9,  start_phrase="because twice", start_back=0.85,
      text="Usually. Because twice, doctors found something nobody expected."),
 dict(id=10, start_phrase="in 2018", start_back=0.0,
      text="In 2018, a man sealed both exits, felt a pop in his neck, and tore a tiny hole in his throat."),
 dict(id=11, start_phrase="his neck crackled", start_back=0.0,
      text="His neck crackled like bubble wrap. A week in hospital, fed through a tube, and he recovered."),
 dict(id=12, start_phrase="in 2023", start_back=0.0,
      text="In 2023, another tore a two-millimetre hole in a man's windpipe — the first case ever recorded."),
 dict(id=13, start_phrase="scary honest part", start_back=0.0,
      text="Scary? Honest part: seventy years of medical reports hold just fifty-two sneeze injuries. Total."),
 dict(id=14, start_phrase="eardrums", start_back=0.0,
      text="Eardrums, blood vessels, even ribs have been hurt, but it is genuinely rare, and nobody is known to have died from holding one in."),
 dict(id=15, start_phrase="seal the cooker", start_back=0.55,
      text="So don't seal the cooker. Let it whistle: into a tissue, or your elbow. Polite is not holding it in. Polite is aiming it."),
]

# Sync anchors: key -> (beat id, phrase spoken at that moment). If whisper
# hears the phrase differently (e.g. "2018" -> "two thousand eighteen") the
# anchor falls back to proportional interpolation inside the beat.
ANCHORS = {
 "pinch": (1, "pinch"), "clamp": (1, "clamp"), "stop": (1, "stop a sneeze"),
 "cooker": (1, "pressure cooker"),
 "dangerous": (2, "dangerous"), "story": (2, "scary story"),
 "dust": (3, "dust"), "nerve": (3, "nerve"), "brain": (3, "brain"),
 "chest": (3, "chest"), "bellows": (3, "bellows"),
 "boom": (4, "boom"), "hundred": (4, "hundred"), "doesnt": (4, "doesn't"),
 "ten": (5, "ten miles"), "myth": (5, "myth"), "pressure_real": (5, "pressure is not"),
 "valve": (6, "pressure valve"), "squeeze": (6, "squeeze"), "release": (6, "release"),
 "seal": (6, "seal both exits"), "nowhere": (6, "nowhere"),
 "model": (7, "computer model"), "twentyfour": (7, "twenty-four"), "normal": (7, "normal"),
 "ears": (8, "ears"), "sinuses": (8, "sinuses"), "throat8": (8, "throat"),
 "pop8": (8, "pop"), "headrush": (8, "head-rush"),
 "twice": (9, "twice"), "doctors": (9, "doctors"), "unexpected": (9, "expected"),
 "y2018": (10, "2018"), "sealed10": (10, "sealed"), "pop10": (10, "pop"),
 "neck10": (10, "neck"), "tore10": (10, "tore"), "throat10": (10, "throat"),
 "crackled": (11, "crackled"), "bubblewrap": (11, "bubble wrap"),
 "week": (11, "week"), "tube": (11, "tube"), "recovered": (11, "recovered"),
 "y2023": (12, "2023"), "twomm": (12, "two-millimetre"), "windpipe": (12, "windpipe"),
 "first": (12, "first case"),
 "seventy": (13, "seventy"), "fiftytwo": (13, "fifty-two"), "total": (13, "total"),
 "eardrums": (14, "eardrums"), "vessels": (14, "blood vessels"), "ribs": (14, "ribs"),
 "rare": (14, "rare"), "nobody": (14, "nobody"), "died": (14, "died"),
 "whistle": (15, "whistle"), "tissue": (15, "tissue"), "elbow": (15, "elbow"),
 "polite": (15, "polite is not"), "aiming": (15, "aiming"),
}

def voice_duration():
    try:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(EP / "voice.mp3")],
            capture_output=True, text=True, timeout=20)
        return float(out.stdout.strip())
    except Exception:
        return 107.7  # measured 2026-12-15; ffprobe normally available

def subtokens(word):
    """'twenty-four,' -> ['twenty','four']; \"doesn't\" -> ['doesnt']"""
    w = word.lower().replace("'", "").replace("’", "")
    return [t for t in re.split(r"[^a-z0-9]+", w) if t]

def dummy_words(voice_dur):
    """Spread narration.txt over the voice track (validation only)."""
    toks = (EP / "narration.txt").read_text().split()
    weights = [len(t) + 2 + (6 if t.endswith((".", "?", "...")) else
                             3 if t.endswith((",", ":", ";")) else 0) for t in toks]
    total = sum(weights); t = 0.15; words = []
    span = max(1.0, voice_dur - 0.45)
    for tok, w in zip(toks, weights):
        dur = span * w / total
        words.append({"word": tok, "start": round(t, 3), "end": round(t + dur * 0.85, 3)})
        t += dur
    return words

def load_timing(voice_dur):
    words_path, cues_path = EP / "words.json", EP / "cues.json"
    if words_path.exists():
        words = json.loads(words_path.read_text())
        if isinstance(words, dict):
            words = words.get("words", [])
        mode = "words.json"
    else:
        words, mode = dummy_words(voice_dur), "DUMMY (narration spread)"
    if cues_path.exists():
        cues = json.loads(cues_path.read_text())["mouthCues"]
        cue_mode = "cues.json"
    else:  # deterministic dummy lip-sync: open shapes on words, X in gaps
        cues, shapes = [], ["B", "D", "C", "E", "F", "B", "G", "D"]
        for i, w in enumerate(words):
            cues.append({"start": w["start"], "end": w["end"],
                         "value": shapes[i % len(shapes)]})
            cues.append({"start": w["end"], "end": w["end"] + 0.04, "value": "X"})
        cue_mode = "DUMMY (word-driven)"
    return words, cues, mode, cue_mode

def token_stream(words):
    """Flat [(subtoken, start_time)] for phrase search."""
    out = []
    for w in words:
        subs = subtokens(w["word"])
        for j, s in enumerate(subs):
            frac = j / max(1, len(subs))
            out.append((s, w["start"] + frac * (w["end"] - w["start"])))
    return out

def find_phrase(stream, phrase, lo, hi):
    """Index of phrase subtokens in stream[lo:hi], or None."""
    need = subtokens(phrase)
    if not need:
        return None
    for i in range(lo, max(lo, hi - len(need) + 1)):
        if [stream[i + k][0] for k in range(len(need))] == need:
            return i
    return None

def compute_timing(words, voice_dur):
    stream = token_stream(words)
    total_beat_words = sum(len(b["text"].split()) for b in BEATS)
    # --- beat starts: phrase search, proportional fallback, monotonic clamp
    starts, idx_cursor, cum_words = [], 0, 0
    for b in BEATS:
        frac = cum_words / total_beat_words
        fallback = 0.1 + frac * (voice_dur - 0.4)
        i = find_phrase(stream, b["start_phrase"], idx_cursor, len(stream))
        if i is not None:
            start = max(0.05, stream[i][1] - b["start_back"])
            idx_cursor = i + 1
        else:
            start = fallback
        if starts and start <= starts[-1] + 0.4:
            start = starts[-1] + 0.4
        starts.append(round(start, 3))
        cum_words += len(b["text"].split())
    ends = starts[1:] + [round(voice_dur + TAIL, 3)]
    # token index range per beat (for anchor search)
    beat_idx = []
    for s, e in zip(starts, ends):
        lo = next((i for i, (_, t) in enumerate(stream) if t >= s - 0.01), len(stream))
        hi = next((i for i, (_, t) in enumerate(stream) if t >= e), len(stream))
        beat_idx.append((lo, hi))
    anchors, missed = {}, []
    for key, (beat_id, phrase) in ANCHORS.items():
        b = BEATS[beat_id - 1]; s, e = starts[beat_id - 1], ends[beat_id - 1]
        lo, hi = beat_idx[beat_id - 1]
        i = find_phrase(stream, phrase, lo, hi)
        if i is not None:
            anchors[key] = round(stream[i][1], 3)
        else:  # proportional position of phrase inside beat text
            pos = b["text"].lower().find(phrase.lower().split()[0])
            frac = (pos / len(b["text"])) if pos >= 0 else 0.5
            anchors[key] = round(s + frac * max(0.1, (e - s) * 0.92), 3)
            missed.append(key)
    timing = {"dur": round(voice_dur + TAIL, 3), "voice": round(voice_dur, 3),
              "beats": {f"s{b['id']}": {"start": s, "end": e}
                        for b, s, e in zip(BEATS, starts, ends)},
              "a": anchors}
    return timing, missed

def make_captions(words, voice_dur):
    caps, cur = [], []
    for w in words:
        if w["start"] >= voice_dur:
            continue
        cur.append(w)
        if len(cur) == 4 or w["word"].endswith((".", "?")):
            caps.append({"t": round(cur[0]["start"], 3),
                         "text": " ".join(x["word"] for x in cur)})
            cur = []
    if cur:
        caps.append({"t": round(cur[0]["start"], 3),
                     "text": " ".join(x["word"] for x in cur)})
    return caps

# ---------------------------------------------------------------- SVG kit
INK, CREAM = "#2E2240", "#FFF6E9"
SKIN, SKIN_D = "#F2B98A", "#E09A66"
PINK, PINK_D = "#FFB3C2", "#F26D8D"
RED, AMBER, GREEN, BLUE, PURPLE = "#F04E3E", "#FFC24B", "#2E9E6B", "#4FB3E8", "#7A4FD0"

def arc_path(cx, cy, r, a0, a1):
    """Arc from a0 to a1 degrees, 0 = up, clockwise positive."""
    def pt(a):
        rad = math.radians(a)
        return f"{cx + r * math.sin(rad):.1f},{cy - r * math.cos(rad):.1f}"
    large = 1 if abs(a1 - a0) > 180 else 0
    return f"M{pt(a0)} A{r},{r} 0 {large} 1 {pt(a1)}"

def gauge(cls, cx, cy, r, needle_deg=-72):
    """Pressure gauge: green/amber/red zones, ticks, needle (class .needle).
    Needle drawn pointing up; GSAP rotates it with svgOrigin cx cy.
    -72deg = safe green, +72deg = red danger."""
    ticks = ""
    for a in range(-90, 91, 15):
        rad = math.radians(a)
        x1, y1 = cx + (r - 26) * math.sin(rad), cy - (r - 26) * math.cos(rad)
        x2, y2 = cx + (r - 8) * math.sin(rad), cy - (r - 8) * math.cos(rad)
        ticks += (f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" '
                  f'stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    return f'''<g class="{cls}">
      <circle cx="{cx}" cy="{cy}" r="{r + 34}" fill="{CREAM}" stroke="{INK}" stroke-width="11"/>
      <path d="{arc_path(cx, cy, r, -90, -30)}" fill="none" stroke="{GREEN}" stroke-width="34"/>
      <path d="{arc_path(cx, cy, r, -30, 32)}" fill="none" stroke="{AMBER}" stroke-width="34"/>
      <path d="{arc_path(cx, cy, r, 32, 90)}" fill="none" stroke="{RED}" stroke-width="34"/>
      {ticks}
      <g class="needle" transform="rotate({needle_deg} {cx} {cy})">
        <path d="M{cx - 13},{cy + 26} L{cx},{cy - r + 44} L{cx + 13},{cy + 26} Z"
              fill="{INK}"/>
      </g>
      <circle cx="{cx}" cy="{cy}" r="24" fill="{RED}" stroke="{INK}" stroke-width="7"/>
      <text x="{cx}" y="{cy + r * 0.62:.0f}" font-size="{max(26, r // 4)}" font-weight="900"
            text-anchor="middle" fill="{INK}">PRESSURE</text>
    </g>'''

def label(cls, x, y, text, fill=CREAM, fg=INK, size=44, anchor="middle"):
    w = int(len(text) * size * 0.62) + 44
    rx = x - w // 2 if anchor == "middle" else x
    return f'''<g class="{cls}" opacity="0">
      <rect x="{rx}" y="{y - size - 14}" width="{w}" height="{size + 34}" rx="22"
            fill="{fill}" stroke="{INK}" stroke-width="6"/>
      <text x="{rx + w // 2}" y="{y + 4}" font-size="{size}" font-weight="900"
            text-anchor="middle" fill="{fg}">{text}</text></g>'''

def leader(cls, x1, y1, x2, y2):
    return (f'<g class="{cls}" opacity="0"><path d="M{x1},{y1} L{x2},{y2}" '
            f'stroke="{CREAM}" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>'
            f'<circle cx="{x1}" cy="{y1}" r="11" fill="{AMBER}" stroke="{INK}" stroke-width="5"/></g>')

def burst(cls, cx, cy, r=90, color=AMBER, text=""):
    pts = []
    for i in range(16):
        a = i / 16 * math.pi * 2
        rr = r if i % 2 == 0 else r * 0.55
        pts.append(f"{cx + rr * math.cos(a):.0f},{cy + rr * math.sin(a):.0f}")
    t = (f'<text x="{cx}" y="{cy + 16}" font-size="46" font-weight="900" '
         f'text-anchor="middle" fill="{INK}">{text}</text>') if text else ""
    return (f'<g class="{cls}" opacity="0"><polygon points="{" ".join(pts)}" '
            f'fill="{color}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>{t}</g>')

def arrow(cls, d, color=GREEN, w=16):
    return (f'<path class="{cls}" d="{d}" fill="none" stroke="{color}" stroke-width="{w}" '
            f'stroke-linecap="round" stroke-dasharray="4 26" opacity="0"/>')

def head(cls, cx=620, cy=470, s=1.0, sealed=True, puff=True, eye="shut"):
    """Big side-profile head cross-section facing right, centred near cx,cy.
    Local coords authored around (620,470), scaled/translated by transform."""
    cheek = (f'<ellipse class="cheek" cx="820" cy="590" rx="128" ry="104" '
             f'fill="{SKIN_D}" opacity=".55"/>') if puff else ""
    eye_svg = (f'<path d="M812,432 Q862,458 912,432" fill="none" stroke="{INK}" '
               f'stroke-width="13" stroke-linecap="round"/>') if eye == "shut" else (
               f'<circle cx="862" cy="438" r="34" fill="#fff" stroke="{INK}" stroke-width="8"/>'
               f'<circle cx="874" cy="442" r="15" fill="{INK}"/>')
    pinch = f'''<g class="pinch">
        <path d="M1006,486 Q1078,452 1106,492 Q1084,528 1018,524" fill="{SKIN}"
              stroke="{INK}" stroke-width="9"/>
        <path d="M1012,540 Q1082,556 1096,596 Q1052,624 1002,592" fill="{SKIN}"
              stroke="{INK}" stroke-width="9"/></g>''' if sealed else ""
    clamp = f'''<g class="clamp">
        <rect x="936" y="618" width="96" height="34" rx="16" fill="{RED}" stroke="{INK}" stroke-width="8"/>
        <rect x="936" y="660" width="96" height="34" rx="16" fill="{RED}" stroke="{INK}" stroke-width="8"/>
      </g>''' if sealed else (
        f'<ellipse class="mouth-open" cx="968" cy="652" rx="34" ry="44" fill="#7A2E35" '
        f'stroke="{INK}" stroke-width="8"/>')
    return f'''<g class="{cls}" transform="translate({cx - 620 * s:.0f} {cy - 470 * s:.0f}) scale({s})">
      <path d="M430,880 L430,640 Q392,430 470,300 Q580,118 790,128 Q968,136 1002,330
               Q1012,392 986,438 L1062,512 Q1078,540 1032,552 L1004,560 Q1024,596 986,622
               Q1010,662 972,700 Q986,772 884,812 Q730,868 606,826 L606,880 Z"
            fill="{SKIN}" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <!-- brain -->
      <path class="brain" d="M540,330 Q520,216 640,196 Q690,150 772,182 Q862,168 884,252
               Q934,300 884,356 Q900,420 812,430 Q760,472 688,440 Q606,462 574,402
               Q516,392 540,330 Z" fill="{PINK}" stroke="{PINK_D}" stroke-width="9"/>
      <path d="M620,270 q44,-30 84,2 M700,350 q50,-26 88,6 M596,368 q36,26 76,8"
            fill="none" stroke="{PINK_D}" stroke-width="8" stroke-linecap="round"/>
      <!-- sinuses + nasal cavity + throat airway -->
      <ellipse class="sinus" cx="884" cy="486" rx="58" ry="44" fill="{BLUE}" opacity=".55"/>
      <ellipse class="sinus" cx="806" cy="520" rx="44" ry="34" fill="{BLUE}" opacity=".45"/>
      <path class="airway" d="M1018,540 Q920,540 884,580 Q846,624 852,700 L852,880
               L742,880 L742,706 Q742,612 816,566 Q900,514 1000,512 Z"
            fill="#BFE9FF" stroke="{INK}" stroke-width="8" opacity=".92"/>
      <!-- ear + eustachian tube -->
      <path class="eustachian" d="M612,520 Q724,556 806,580" fill="none" stroke="{AMBER}"
            stroke-width="13" stroke-dasharray="3 20" stroke-linecap="round"/>
      <ellipse class="ear" cx="566" cy="512" rx="52" ry="72" fill="{SKIN_D}" stroke="{INK}" stroke-width="9"/>
      <path d="M548,472 q44,34 8,78 q-22,26 12,44" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>
      {cheek}{eye_svg}
      <path d="M800,392 Q862,368 924,392" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>
      {pinch}{clamp}
    </g>'''

def cooker_lid(cls, cx=620, cy=150, s=1.0):
    """Pressure-cooker lid + valve that sits on the head (S1/S15 callback)."""
    return f'''<g class="{cls}" transform="translate({cx - 620 * s:.0f} {cy - 150 * s:.0f}) scale({s})">
      <path d="M392,196 Q620,28 848,196 L848,232 Q620,120 392,232 Z"
            fill="#9AA7B8" stroke="{INK}" stroke-width="11" stroke-linejoin="round"/>
      <rect x="372" y="196" width="496" height="42" rx="20" fill="#6E7B8F" stroke="{INK}" stroke-width="10"/>
      <rect class="valve-stem" x="596" y="52" width="48" height="66" rx="12" fill="{INK}"/>
      <g class="valve-cap"><rect x="566" y="18" width="108" height="44" rx="20"
            fill="{RED}" stroke="{INK}" stroke-width="9"/></g>
      <g class="steam" opacity="0" stroke="#EAF7FF" stroke-width="15" fill="none" stroke-linecap="round">
        <path d="M620,10 q-30,-52 4,-96 q30,-40 2,-84"/>
        <path d="M560,26 q-24,-44 2,-80"/><path d="M684,26 q24,-44 -2,-80"/>
      </g>
    </g>'''

def calendar(cls, x, y, w, h, top, big, color=RED):
    return f'''<g class="{cls}" opacity="0">
      <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="30" fill="{CREAM}" stroke="{INK}" stroke-width="11"/>
      <path d="M{x},{y + 30} q0,-30 30,-30 l{w - 60},0 q30,0 30,30 l0,{h * 0.22:.0f} l{-w},0 Z" fill="{color}"/>
      <circle cx="{x + w * 0.24:.0f}" cy="{y}" r="17" fill="{INK}"/>
      <circle cx="{x + w * 0.76:.0f}" cy="{y}" r="17" fill="{INK}"/>
      <text x="{x + w / 2:.0f}" y="{y + h * 0.20:.0f}" font-size="46" font-weight="900"
            text-anchor="middle" fill="#fff">{top}</text>
      <text x="{x + w / 2:.0f}" y="{y + h * 0.78:.0f}" font-size="{int(h * 0.42)}" font-weight="900"
            text-anchor="middle" fill="{INK}">{big}</text></g>'''

def stamp(cls, x, y, text, color=RED, size=58, rot=-8):
    w = int(len(text) * size * 0.66) + 56
    return f'''<g class="{cls}" opacity="0" transform="rotate({rot} {x} {y})">
      <rect x="{x - w // 2}" y="{y - size * 0.72:.0f}" width="{w}" height="{int(size * 1.45)}" rx="18"
            fill="none" stroke="{color}" stroke-width="10"/>
      <text x="{x}" y="{y + size * 0.36:.0f}" font-size="{size}" font-weight="900"
            text-anchor="middle" fill="{color}">{text}</text></g>'''

def seeded(seed):
    s = seed & 0xFFFFFFFF
    def rnd():
        nonlocal s
        s = (s * 1664525 + 1013904223) & 0xFFFFFFFF
        return s / 4294967296
    return rnd

# ---------------------------------------------------------------- scenes
# Stage viewBox 1400x900. Every scene: hero mechanism fills the stage,
# labels carry leader lines, numbers are physical objects (gauge/counter).
def scene1():
    return f'''<g class="scene" id="sc1">
      {head("hero-head", 600, 500, 0.94, sealed=True)}
      {cooker_lid("lid", 600, 168, 0.94)}
      {gauge("gauge", 1160, 300, 150, -20)}
      {leader("lead-gauge", 1030, 300, 950, 300)}
      {label("lbl-cooker", 700, 862, "HEAD = PRESSURE COOKER", AMBER, INK, 52)}
      {burst("burst-seal", 1010, 560, 74, AMBER, "SEALED!")}
    </g>'''

def scene2():
    return f'''<g class="scene" id="sc2" opacity="0">
      <rect x="60" y="90" width="590" height="700" rx="44" fill="#4A2333" stroke="{RED}" stroke-width="10"/>
      <rect x="750" y="90" width="590" height="700" rx="44" fill="#1E3350" stroke="{BLUE}" stroke-width="10"/>
      {gauge("gauge-danger", 355, 420, 165, 78)}
      <g class="book">
        <path d="M880,300 Q1045,240 1045,300 L1045,620 Q1045,560 880,620 Z" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <path d="M1210,300 Q1045,240 1045,300 L1045,620 Q1045,560 1210,620 Z" fill="#FFE9CF" stroke="{INK}" stroke-width="10"/>
        <path d="M920,360 q70,-24 100,0 M920,430 q70,-24 100,0 M1070,360 q70,-24 100,0 M1070,430 q70,-24 100,0"
              stroke="#B8A88F" stroke-width="12" fill="none" stroke-linecap="round"/>
      </g>
      <text class="qmark" x="700" y="560" font-size="330" font-weight="900" text-anchor="middle"
            fill="{AMBER}" stroke="{INK}" stroke-width="10" opacity="0">?</text>
      {stamp("stamp-danger", 355, 730, "DANGER?", RED, 76, -6)}
      {stamp("stamp-story", 1045, 730, "JUST A STORY?", BLUE, 64, 5)}
    </g>'''

def scene3():
    rnd = seeded(31)
    dust = "".join(
        f'<circle class="dust-p" cx="{180 + rnd() * 300:.0f}" cy="{300 + rnd() * 260:.0f}" '
        f'r="{9 + rnd() * 13:.0f}" fill="#C9A86A" stroke="{INK}" stroke-width="4"/>'
        for _ in range(16))
    return f'''<g class="scene" id="sc3" opacity="0">
      <!-- nose zoom (left) -->
      <g class="nose-zoom">
        <path d="M120,640 Q110,360 330,240 Q520,150 560,330 Q580,430 500,500
                 Q560,580 470,660 Q330,780 190,720 Q120,700 120,640 Z"
              fill="{SKIN}" stroke="{INK}" stroke-width="12"/>
        <ellipse cx="330" cy="560" rx="118" ry="82" fill="#7A2E35" stroke="{INK}" stroke-width="10"/>
        <path d="M250,520 q80,-46 160,0 M262,600 q68,40 136,0" stroke="{PINK_D}"
              stroke-width="10" fill="none" stroke-linecap="round"/>
        {dust}
      </g>
      <!-- nerve line to brain -->
      <path class="nerve-line" d="M500,430 Q700,300 830,330" fill="none" stroke="{AMBER}"
            stroke-width="16" stroke-dasharray="4 30" stroke-linecap="round" opacity="0"/>
      <g class="brain3">
        <path d="M790,420 Q752,300 862,262 Q910,196 1006,232 Q1108,214 1132,316
                 Q1194,372 1136,438 Q1154,514 1058,524 Q1002,574 920,540
                 Q832,564 806,492 Q752,478 790,420 Z"
              fill="{PINK}" stroke="{PINK_D}" stroke-width="10"/>
        <path d="M880,330 q52,-34 98,2 M960,430 q58,-30 102,8 M860,448 q42,30 88,10"
              fill="none" stroke="{PINK_D}" stroke-width="9" stroke-linecap="round"/>
        {burst("alarm", 1090, 240, 86, RED, "ALARM!")}
      </g>
      <!-- chest bellows (bottom right) -->
      <g class="bellows">
        <path class="lung-l" d="M880,640 Q800,700 820,800 Q840,862 920,850 L960,850 L960,660 Q920,620 880,640 Z"
              fill="{PINK}" stroke="{PINK_D}" stroke-width="9"/>
        <path class="lung-r" d="M1120,640 Q1200,700 1180,800 Q1160,862 1080,850 L1040,850 L1040,660 Q1080,620 1120,640 Z"
              fill="{PINK}" stroke="{PINK_D}" stroke-width="9"/>
        <path d="M1000,600 L1000,850" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>
        <path class="squeeze-l" d="M740,740 L806,740 M776,706 L812,740 L776,774" fill="none"
              stroke="{RED}" stroke-width="17" stroke-linecap="round" opacity="0"/>
        <path class="squeeze-r" d="M1260,740 L1194,740 M1224,706 L1188,740 L1224,774" fill="none"
              stroke="{RED}" stroke-width="17" stroke-linecap="round" opacity="0"/>
      </g>
      {leader("lead-dust", 330, 470, 330, 210)}
      {label("lbl-dust", 330, 168, "DUST", "#C9A86A", INK, 46)}
      {leader("lead-nerve", 660, 352, 600, 210)}
      {label("lbl-nerve", 600, 168, "NERVE", AMBER, INK, 46)}
      {leader("lead-brain", 980, 300, 980, 150)}
      {label("lbl-brain", 980, 108, "BRAIN", PINK, INK, 46)}
      {leader("lead-chest", 1000, 760, 700, 800)}
      {label("lbl-chest", 560, 838, "CHEST SQUEEZE", PINK, INK, 46)}
    </g>'''

def scene4():
    rnd = seeded(47)
    blast = "".join(
        f'<circle class="blast-p" cx="{880 + rnd() * 420:.0f}" cy="{330 + rnd() * 320:.0f}" '
        f'r="{8 + rnd() * 16:.0f}" fill="#C9A86A" stroke="{INK}" stroke-width="4" opacity="0"/>'
        for _ in range(22))
    return f'''<g class="scene" id="sc4" opacity="0">
      {head("hero-head", 470, 500, 0.82, sealed=False, puff=False, eye="open")}
      <g class="blast-cone" opacity="0">
        <path d="M830,470 L1360,300 L1360,680 L830,590 Z" fill="{BLUE}" opacity=".30"/>
        <path d="M850,500 L1330,420 M850,545 L1330,545 M850,585 L1330,650" stroke="#EAF7FF"
              stroke-width="15" stroke-linecap="round" opacity=".8"/>
      </g>
      {blast}
      <g class="speedo">
        <circle cx="1120" cy="240" r="168" fill="{CREAM}" stroke="{INK}" stroke-width="11"/>
        <path d="{arc_path(1120, 240, 128, -90, 90)}" fill="none" stroke="{BLUE}" stroke-width="30"/>
        <g class="needle" transform="rotate(-80 1120 240)">
          <path d="M1108,266 L1120,140 L1132,266 Z" fill="{INK}"/></g>
        <circle cx="1120" cy="240" r="22" fill="{RED}" stroke="{INK}" stroke-width="7"/>
        <text x="1120" y="356" font-size="40" font-weight="900" text-anchor="middle" fill="{INK}">mph</text>
      </g>
      <g class="chip100" opacity="0">
        <rect x="820" y="700" width="520" height="150" rx="36" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <text x="1080" y="812" font-size="104" font-weight="900" text-anchor="middle" fill="{RED}">100 mph</text>
        <g class="cross" stroke="{RED}" stroke-width="30" stroke-linecap="round" opacity="0">
          <path d="M850,716 L1310,834"/><path d="M1310,716 L850,834"/></g>
      </g>
      {burst("burst-boom", 860, 300, 104, AMBER, "BOOM!")}
    </g>'''

def scene5():
    rnd = seeded(59)
    plume = "".join(
        f'<circle class="plume-p" cx="{300 + rnd() * 620:.0f}" cy="{300 + rnd() * 300:.0f}" '
        f'r="{10 + rnd() * 22:.0f}" fill="#BFE9FF" stroke="{BLUE}" stroke-width="5" opacity="0"/>'
        for _ in range(26))
    corner = lambda x, y, dx, dy: (f'<path d="M{x + dx * 90},{y} L{x},{y} L{x},{y + dy * 90}" '
                                   f'fill="none" stroke="{CREAM}" stroke-width="14" stroke-linecap="round"/>')
    return f'''<g class="scene" id="sc5" opacity="0">
      <g class="cam-frame">
        {corner(70, 80, 1, 1)}{corner(1330, 80, -1, 1)}{corner(70, 820, 1, -1)}{corner(1330, 820, -1, -1)}
        <circle class="rec" cx="150" cy="150" r="24" fill="{RED}"/>
        <text x="196" y="168" font-size="46" font-weight="900" fill="{CREAM}">SLOW-MO</text>
      </g>
      {head("hero-head", 400, 520, 0.72, sealed=False, puff=False, eye="open")}
      {plume}
      <g class="chip10" opacity="0">
        <rect x="640" y="640" width="560" height="168" rx="38" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <text x="920" y="730" font-size="58" font-weight="900" text-anchor="middle" fill="{INK}">
          <tspan class="num-ms">0.0</tspan> m/s</text>
        <text x="920" y="792" font-size="52" font-weight="900" text-anchor="middle" fill="{BLUE}">≈ 10 mph</text>
      </g>
      {gauge("gauge", 1130, 330, 158, -60)}
      <g class="gauge-glow" opacity="0">
        <circle cx="1130" cy="330" r="228" fill="none" stroke="{AMBER}" stroke-width="16" opacity=".8"/></g>
      {label("lbl-myth", 700, 180, "SPEED = MYTH", BLUE, "#fff", 50)}
      {label("lbl-real", 1080, 620, "PRESSURE = REAL", RED, "#fff", 50)}
    </g>'''

def scene6():
    return f'''<g class="scene" id="sc6" opacity="0">
      <!-- one airway diagram, two states -->
      <g class="airway6">
        <path class="wall" d="M560,850 L560,430 Q560,300 700,270 L980,210 Q1060,196 1052,268
                 Q1046,322 968,330 L820,356 Q700,378 700,470 L700,850 Z"
              fill="#BFE9FF" stroke="{INK}" stroke-width="11"/>
        <path d="M630,850 L630,470 Q630,356 770,330 L1010,282" fill="none" stroke="{BLUE}"
              stroke-width="10" opacity=".5"/>
        <path class="lung-l" d="M300,660 Q210,740 250,830 Q280,884 380,872 L520,872 L520,680 Q420,620 300,660 Z"
              fill="{PINK}" stroke="{PINK_D}" stroke-width="9"/>
        <path class="lung-r" d="M960,660 Q1050,740 1010,830 Q980,884 880,872 L740,872 L740,680 Q840,620 960,660 Z"
              fill="{PINK}" stroke="{PINK_D}" stroke-width="9"/>
        <ellipse class="exit-nose" cx="1046" cy="262" rx="40" ry="52" fill="#7A2E35" stroke="{INK}" stroke-width="9"/>
        <ellipse class="exit-mouth" cx="1006" cy="398" rx="52" ry="36" fill="#7A2E35" stroke="{INK}" stroke-width="9"/>
      </g>
      {arrow("out-a", "M1080,250 Q1210,220 1290,140", GREEN, 20)}
      {arrow("out-b", "M1050,410 Q1190,430 1280,520", GREEN, 20)}
      {arrow("loop-a", "M960,300 Q820,420 900,560 Q960,660 830,720", RED, 20)}
      {arrow("loop-b", "M760,340 Q640,480 730,620 Q800,730 660,790", RED, 20)}
      <g class="cap-nose" opacity="0">
        <rect x="990" y="196" width="150" height="128" rx="30" fill="{RED}" stroke="{INK}" stroke-width="10"/>
        <text x="1065" y="272" font-size="40" font-weight="900" text-anchor="middle" fill="#fff">SEALED</text></g>
      <g class="cap-mouth" opacity="0">
        <rect x="936" y="348" width="150" height="110" rx="30" fill="{RED}" stroke="{INK}" stroke-width="10"/>
        <text x="1011" y="416" font-size="38" font-weight="900" text-anchor="middle" fill="#fff">SEALED</text></g>
      {label("lbl-valve", 420, 180, "PRESSURE VALVE", GREEN, "#fff", 54)}
      {label("lbl-open", 1150, 120, "RELEASE ✓", GREEN, "#fff", 48)}
      {label("lbl-nowhere", 700, 140, "NOWHERE TO GO!", RED, "#fff", 56)}
    </g>'''

def scene7():
    rings = "".join(
        f'<path d="M470,{300 + i * 78} Q630,{336 + i * 78} 790,{300 + i * 78}" fill="none" '
        f'stroke="{PINK_D}" stroke-width="17" stroke-linecap="round"/>' for i in range(7))
    return f'''<g class="scene" id="sc7" opacity="0">
      <g class="airway7">
        <path class="wall-l" d="M470,180 L470,860" stroke="{PINK_D}" stroke-width="46" stroke-linecap="round"/>
        <path class="wall-r" d="M790,180 L790,860" stroke="{PINK_D}" stroke-width="46" stroke-linecap="round"/>
        <rect x="493" y="180" width="274" height="680" fill="#BFE9FF" opacity=".85"/>
        {rings}
        <g class="stress" opacity="0" stroke="{RED}" stroke-width="11" stroke-linecap="round">
          <path d="M410,330 l-70,-34 M410,520 l-78,0 M410,700 l-70,36"/>
          <path d="M850,330 l70,-34 M850,520 l78,0 M850,700 l70,36"/></g>
      </g>
      {gauge("gauge", 1120, 360, 175, -72)}
      <g class="chip24" opacity="0">
        <rect x="900" y="620" width="440" height="190" rx="40" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <text x="1120" y="756" font-size="128" font-weight="900" text-anchor="middle" fill="{RED}">
          <tspan class="num24">1</tspan>×</text>
      </g>
      {label("lbl-model", 630, 118, "COMPUTER MODEL", PURPLE, "#fff", 50)}
      {label("lbl-normal", 1120, 862, "× NORMAL PRESSURE", INK, CREAM, 42)}
    </g>'''

def scene8():
    return f'''<g class="scene" id="sc8" opacity="0">
      {head("hero-head", 640, 500, 0.92, sealed=True)}
      <path class="route-ear" d="M820,580 Q700,556 612,520" fill="none" stroke="{RED}"
            stroke-width="19" stroke-dasharray="4 30" stroke-linecap="round" opacity="0"/>
      <path class="route-sinus" d="M852,640 Q880,560 884,500" fill="none" stroke="{RED}"
            stroke-width="19" stroke-dasharray="4 30" stroke-linecap="round" opacity="0"/>
      <path class="route-throat" d="M800,700 Q790,790 800,862" fill="none" stroke="{RED}"
            stroke-width="19" stroke-dasharray="4 30" stroke-linecap="round" opacity="0"/>
      {burst("burst-pop", 520, 470, 96, AMBER, "POP!")}
      <g class="dizzy-rings" opacity="0" stroke="{PURPLE}" stroke-width="11" fill="none">
        <circle cx="640" cy="210" r="70"/><circle cx="640" cy="210" r="118" opacity=".6"/>
        <circle cx="640" cy="210" r="166" opacity=".35"/></g>
      {leader("lead-ear", 566, 512, 300, 300)}
      {label("lbl-ear", 270, 258, "EARS", AMBER, INK, 50)}
      {leader("lead-sinus", 884, 486, 1120, 300)}
      {label("lbl-sinus", 1170, 258, "SINUSES", BLUE, "#fff", 50)}
      {leader("lead-throat", 800, 800, 1080, 820)}
      {label("lbl-throat", 1180, 862, "THROAT", PINK, INK, 50)}
    </g>'''

def scene9():
    return f'''<g class="scene" id="sc9" opacity="0">
      {calendar("cal2018", 170, 190, 440, 520, "CASE FILE", "2018")}
      {calendar("cal2023", 790, 190, 440, 520, "CASE FILE", "2023", BLUE)}
      <g class="hosp" opacity="0">
        <circle cx="700" cy="180" r="86" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <path d="M676,118 h48 v38 h38 v48 h-38 v38 h-48 v-38 h-38 v-48 h38 Z" fill="{RED}"/></g>
      {stamp("stamp2", 700, 800, "2 REAL CASES", RED, 72, -5)}
    </g>'''

def scene10():
    rnd = seeded(71)
    bubbles = "".join(
        f'<circle class="bubble" cx="{520 + rnd() * 300:.0f}" cy="{480 + rnd() * 330:.0f}" '
        f'r="{14 + rnd() * 30:.0f}" fill="#BFE9FF" stroke="{BLUE}" stroke-width="6" opacity="0"/>'
        for _ in range(20))
    return f'''<g class="scene" id="sc10" opacity="0">
      {head("hero-head", 680, 490, 0.9, sealed=True)}
      <g class="neck-bubbles">{bubbles}</g>
      <circle class="tear-point" cx="742" cy="640" r="20" fill="{RED}" stroke="#fff"
              stroke-width="7" opacity="0"/>
      <circle class="tear-ring" cx="742" cy="640" r="44" fill="none" stroke="{RED}"
              stroke-width="9" opacity="0"/>
      {burst("burst-pop", 560, 640, 92, AMBER, "POP!")}
      {leader("lead-tear", 742, 640, 330, 820)}
      {label("lbl-tear", 330, 866, "TINY HOLE IN THROAT", PINK, INK, 46)}
      {label("lbl-2018", 1180, 150, "2018", RED, "#fff", 64)}
    </g>'''

def scene11():
    cells = ""
    for row in range(6):
        for col in range(5):
            cx, cy = 520 + col * 92, 420 + row * 78
            cells += (f'<g class="wrap-cell"><circle cx="{cx}" cy="{cy}" r="40" fill="#BFE9FF" '
                      f'stroke="{BLUE}" stroke-width="6"/>'
                      f'<circle cx="{cx - 13}" cy="{cy - 14}" r="11" fill="#fff" opacity=".9"/></g>')
    days = "".join(
        f'<g class="day-tick" opacity="0"><rect x="{950 + i * 58}" y="640" width="48" height="64" rx="10" '
        f'fill="{CREAM}" stroke="{INK}" stroke-width="5"/>'
        f'<path d="M{960 + i * 58},672 l12,14 l20,-28" fill="none" stroke="{GREEN}" stroke-width="8" '
        f'stroke-linecap="round"/></g>' for i in range(7))
    return f'''<g class="scene" id="sc11" opacity="0">
      <g class="neck11">
        <path d="M430,880 L430,560 Q430,380 560,300 L860,300 Q960,380 950,560 L950,880 Z"
              fill="{SKIN}" stroke="{INK}" stroke-width="12"/>
        {cells}
        <g class="finger" opacity="0">
          <path d="M1080,300 Q960,380 906,470 Q884,512 922,532 Q966,548 1010,492
                   Q1080,410 1140,380 Z" fill="{SKIN}" stroke="{INK}" stroke-width="10"/></g>
      </g>
      <text class="crackle c1" x="1010" y="330" font-size="58" font-weight="900" fill="{AMBER}"
            stroke="{INK}" stroke-width="3" opacity="0" transform="rotate(-8 1010 330)">crackle!</text>
      <text class="crackle c2" x="1030" y="440" font-size="58" font-weight="900" fill="{AMBER}"
            stroke="{INK}" stroke-width="3" opacity="0" transform="rotate(6 1030 440)">crackle!</text>
      <g class="hosp11" opacity="0">
        <rect x="940" y="120" width="400" height="430" rx="36" fill="{CREAM}" stroke="{INK}" stroke-width="10"/>
        <path d="M1112,180 h56 v44 h44 v56 h-44 v44 h-56 v-44 h-44 v-56 h44 Z" fill="{RED}"/>
        <path class="tube" d="M1010,470 Q1140,400 1270,470" fill="none" stroke="{BLUE}"
              stroke-width="17" stroke-linecap="round"/>
        <text x="1140" y="530" font-size="42" font-weight="900" text-anchor="middle" fill="{INK}">1 WEEK · TUBE-FED</text>
      </g>
      {days}
      {label("lbl-wrap", 690, 220, "NECK LIKE BUBBLE WRAP", BLUE, "#fff", 50)}
      {label("lbl-recovered", 1140, 800, "RECOVERED ✓", GREEN, "#fff", 54)}
    </g>'''

def scene12():
    rings = "".join(
        f'<path d="M500,{170 + i * 86} Q680,{212 + i * 86} 860,{170 + i * 86}" fill="none" '
        f'stroke="{PINK_D}" stroke-width="24" stroke-linecap="round"/>' for i in range(8))
    weeks = "".join(
        f'<g class="week-tick" opacity="0"><rect x="{1010 + i * 66}" y="700" width="56" height="72" rx="11" '
        f'fill="{CREAM}" stroke="{INK}" stroke-width="5"/>'
        f'<text x="{1038 + i * 66}" y="750" font-size="38" font-weight="900" text-anchor="middle" '
        f'fill="{GREEN}">✓</text></g>' for i in range(5))
    return f'''<g class="scene" id="sc12" opacity="0">
      <g class="trachea">
        <rect x="500" y="120" width="360" height="720" rx="60" fill="#FFE3EA" stroke="{INK}" stroke-width="11"/>
        {rings}
        <g class="tear12" opacity="0">
          <ellipse cx="680" cy="470" rx="17" ry="30" fill="{RED}" stroke="#fff" stroke-width="6"/>
          <circle cx="680" cy="470" r="58" fill="none" stroke="{RED}" stroke-width="9"/></g>
      </g>
      <g class="zoom12" opacity="0">
        <circle cx="1130" cy="330" r="190" fill="{CREAM}" stroke="{INK}" stroke-width="11"/>
        <path d="M990,250 Q1130,300 1270,250 M990,410 Q1130,460 1270,410" fill="none"
              stroke="{PINK_D}" stroke-width="22" stroke-linecap="round"/>
        <ellipse class="tear-big" cx="1130" cy="330" rx="30" ry="54" fill="{RED}" stroke="{INK}" stroke-width="7"/>
        <path d="M1040,470 L1220,470 M1040,448 L1040,492 M1220,448 L1220,492" stroke="{INK}" stroke-width="8"/>
        <text x="1130" y="180" font-size="76" font-weight="900" text-anchor="middle" fill="{RED}">2 mm</text>
      </g>
      <g class="pencil" opacity="0">
        <path d="M950,620 L950,300 L1006,300 L1006,620 L978,700 Z" fill="{AMBER}" stroke="{INK}" stroke-width="9"/>
        <path d="M950,620 L1006,620 L978,700 Z" fill="{SKIN}" stroke="{INK}" stroke-width="8"/>
        <path d="M966,664 L990,664 L978,700 Z" fill="{INK}"/>
        <rect x="950" y="262" width="56" height="42" fill="{PINK}" stroke="{INK}" stroke-width="8"/>
      </g>
      {label("lbl-pencil", 978, 770, "PENCIL-TIP SCALE", AMBER, INK, 40)}
      {stamp("stamp-first", 680, 150, "FIRST EVER RECORDED", RED, 52, -6)}
      {label("lbl-2023", 300, 150, "2023", BLUE, "#fff", 64)}
      {label("lbl-windpipe", 680, 880, "WINDPIPE (TRACHEA)", PINK, INK, 48)}
      {weeks}
      {label("lbl-healed", 1170, 850, "HEALED · 5 WEEKS", GREEN, "#fff", 42)}
    </g>'''

def scene13():
    rnd = seeded(97)
    crowd = ""
    for _ in range(84):
        cx, cy = 560 + rnd() * 790, 90 + rnd() * 470
        r = 34 + rnd() * 30
        crowd += (f'<g class="achoo" opacity="0"><ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="{r:.0f}" '
                  f'ry="{r * 0.62:.0f}" fill="{CREAM}" opacity=".92"/>'
                  f'<text x="{cx:.0f}" y="{cy + 9:.0f}" font-size="{int(r * 0.52)}" font-weight="900" '
                  f'text-anchor="middle" fill="{PURPLE}">achoo</text></g>')
    dots = "".join(
        f'<circle class="red-dot" cx="{560 + (i % 13) * 62}" cy="{640 + (i // 13) * 58}" r="17" '
        f'fill="{RED}" stroke="{INK}" stroke-width="4" opacity="0"/>' for i in range(52))
    return f'''<g class="scene" id="sc13" opacity="0">
      {crowd}
      <g class="chip52" opacity="0">
        <rect x="60" y="240" width="440" height="380" rx="48" fill="{CREAM}" stroke="{INK}" stroke-width="12"/>
        <text x="280" y="500" font-size="250" font-weight="900" text-anchor="middle" fill="{RED}">
          <tspan class="num52">0</tspan></text>
        <text x="280" y="578" font-size="46" font-weight="900" text-anchor="middle" fill="{INK}">INJURIES</text>
      </g>
      {dots}
      {label("lbl-70", 280, 170, "70 YEARS OF REPORTS", PURPLE, "#fff", 48)}
      {label("lbl-total", 280, 720, "TOTAL.", INK, CREAM, 60)}
      {label("lbl-normal13", 1000, 600, "← NORMAL SNEEZES", CREAM, INK, 42)}
    </g>'''

def scene14():
    return f'''<g class="scene" id="sc14" opacity="0">
      <g class="bodymap">
        <circle cx="700" cy="230" r="118" fill="{SKIN}" stroke="{INK}" stroke-width="11"/>
        <path d="M560,880 L580,520 Q586,400 700,392 Q814,400 820,520 L840,880 Z"
              fill="{BLUE}" stroke="{INK}" stroke-width="11"/>
        <path d="M580,540 Q470,600 452,740 M820,540 Q930,600 948,740" fill="none"
              stroke="{SKIN}" stroke-width="56" stroke-linecap="round"/>
        <g class="icon-ear" opacity="0">
          <circle cx="592" cy="238" r="66" fill="{CREAM}" stroke="{INK}" stroke-width="8"/>
          <path d="M572,196 q52,36 12,84 q-26,30 14,50" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/></g>
        <g class="icon-eye" opacity="0">
          <circle cx="812" cy="212" r="66" fill="{CREAM}" stroke="{INK}" stroke-width="8"/>
          <path d="M762,212 Q812,162 862,212 Q812,262 762,212Z" fill="#fff" stroke="{INK}" stroke-width="7"/>
          <circle cx="812" cy="212" r="20" fill="{INK}"/>
          <path d="M772,196 q20,10 26,4 M848,192 q-18,14 -28,8" stroke="{RED}" stroke-width="7" fill="none"/></g>
        <g class="icon-rib" opacity="0">
          <circle cx="700" cy="600" r="92" fill="{CREAM}" stroke="{INK}" stroke-width="8"/>
          <path d="M628,540 Q700,586 772,540 M622,600 Q700,650 778,600 M634,662 Q700,706 766,662"
                fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/></g>
      </g>
      {label("rare-ear", 360, 200, "EARDRUM · RARE", AMBER, INK, 44)}
      {label("rare-eye", 1080, 170, "VESSEL · RARE", AMBER, INK, 44)}
      {label("rare-rib", 1080, 580, "RIB · RARE", AMBER, INK, 44)}
      <g class="green-ticks" opacity="0" stroke="{GREEN}" stroke-width="17" fill="none" stroke-linecap="round">
        <path d="M548,300 l34,36 l58,-70"/><path d="M768,276 l34,36 l58,-70"/>
        <path d="M648,706 l38,40 l64,-78"/></g>
      {label("lbl-nodeath", 700, 130, "NO KNOWN DEATHS ✓", GREEN, "#fff", 58)}
    </g>'''

def scene15():
    return f'''<g class="scene" id="sc15" opacity="0">
      {head("hero-head", 560, 520, 0.88, sealed=False, puff=False, eye="open")}
      {cooker_lid("lid", 560, 196, 0.88)}
      {gauge("gauge", 1150, 300, 152, 66)}
      <g class="tissue" opacity="0">
        <path d="M940,560 Q1040,470 1120,560 Q1210,470 1280,580 Q1200,680 1100,640
                 Q1000,690 940,560Z" fill="#fff" stroke="{INK}" stroke-width="10"/>
        <path d="M1010,570 q60,-40 120,0 M1030,620 q50,-28 100,0" stroke="#C9D6E4"
              stroke-width="10" fill="none" stroke-linecap="round"/></g>
      <g class="elbow" opacity="0">
        <path d="M1020,860 Q1020,700 1140,660 Q1280,620 1310,730 Q1330,830 1220,860 Z"
              fill="{BLUE}" stroke="{INK}" stroke-width="10"/>
        <path d="M1080,760 Q1170,710 1260,750" fill="none" stroke="{INK}" stroke-width="10"/></g>
      <g class="notes" opacity="0" fill="{PURPLE}" font-weight="900">
        <text x="760" y="180" font-size="84">♪</text>
        <text x="860" y="120" font-size="64">♪</text>
        <text x="680" y="110" font-size="56">♪</text></g>
      {label("lbl-tissue", 1110, 520, "TISSUE", CREAM, INK, 48)}
      {label("lbl-elbow", 1160, 900, "OR ELBOW", BLUE, "#fff", 48)}
      {label("lbl-aiming", 620, 872, "POLITE = AIMING IT ✓", GREEN, "#fff", 58)}
    </g>'''

SCENE_BUILDERS = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8,
                  scene9, scene10, scene11, scene12, scene13, scene14, scene15]

# ---------------------------------------------------------------- HTML + JS
HTML = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#1d1430;
    font-family:"DejaVu Sans",sans-serif}
  #root{position:relative;width:100%;height:100%}
  .world{position:absolute;inset:-40px;opacity:.42;filter:blur(3px) brightness(.72)}
  .world svg{width:100%;height:100%;display:block}
  #mascot-wrap{position:absolute;left:36px;bottom:96px;width:372px;z-index:30}
  #mascot-wrap svg{width:100%;height:auto;display:block;
    filter:drop-shadow(0 14px 18px rgba(10,6,24,.45))}
  .stage{position:absolute;left:420px;top:26px;width:1460px;height:940px;z-index:10}
  .stage svg{width:100%;height:100%;display:block;overflow:visible}
  #caption{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);z-index:50;
    background:rgba(29,20,48,.92);color:#FFF6E9;font-size:47px;font-weight:700;
    padding:15px 42px;border-radius:24px;white-space:nowrap;
    border:3px solid rgba(255,246,233,.35)}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
  <div class="world" id="w1"></div>
  <div class="stage"><svg id="stage-svg" viewBox="0 0 1400 900">__SCENES__</svg></div>
  <div id="mascot-wrap">__MASCOT__</div>
  <div id="caption"></div>
</div>
<script>__GSAP__</script>
<script>__MOTION__</script>
<script>__WORLD__</script>
<script>__MASCOTJS__</script>
<script>
document.getElementById("w1").innerHTML = World.svg("lab");
const tl = gsap.timeline({ paused: true });
const T = __TIMING__, CUES = __CUES__, CAPS = __CAPS__;
const A = T.a, B = T.beats;
function S(n){ return "#sc" + n; }
function show(n, at){ // crossfade hero scene in, previous out
  if (n > 1) tl.to(S(n - 1), {opacity: 0, scale: .965, transformOrigin: "50% 50%",
                               duration: .42, ease: "power2.in"}, at - .1);
  tl.fromTo(S(n), {opacity: 0, scale: 1.035, transformOrigin: "50% 50%"},
            {opacity: 1, scale: 1, duration: .5, ease: "power2.out",
             immediateRender: false}, at);
}
function pop(sel, at, from){ Motion.popIn(tl, sel, at, {from: from || .55, duration: .45}); }
function fade(sel, at, dur){ tl.to(sel, {opacity: 1, duration: dur || .4, ease: "sine.out"}, at); }
function needle(scene, origin, deg, at, dur){
  tl.to(S(scene) + " .gauge .needle, " + S(scene) + " .speedo .needle",
        {rotation: deg, svgOrigin: origin, duration: dur || .8, ease: "back.out(1.4)"}, at);
}
function flow(sel, at, dur){ fade(sel, at, .25); Motion.arrowFlow(tl, sel, at, {duration: dur || 1.6, distance: 180}); }
function label(sel, line, at){ if (line) fade(line, at, .3); pop(sel, at + .08, .5); }
function stagger(sel, at, step, from){
  document.querySelectorAll(sel).forEach(function(el, i){
    Motion.popIn(tl, el, at + i * step, {from: from || .3, duration: .38}); });
}
for (var n = 2; n <= 15; n++) show(n, B["s" + n].start);

/* S1 hook: sealed cooker head, gauge jumps to red on "pressure cooker" */
Mascot.pose(tl, "worried", B.s1.start + .2, 4.5); Mascot.lookAt(tl, 12, -6, B.s1.start + .4);
tl.fromTo("#sc1 .hero-head", {scale: .86, transformOrigin: "50% 60%"},
          {scale: .94, duration: 2.2, ease: "power2.out"}, B.s1.start);
pop("#sc1 .burst-seal", A.clamp, .4);
tl.to("#sc1 .cheek", {scale: 1.22, transformOrigin: "50% 50%", duration: .7, ease: "sine.out"}, A.stop);
needle(1, "1160 300", 74, A.cooker, .65);
label("#sc1 .lbl-cooker", "#sc1 .lead-gauge", A.cooker);
tl.to("#sc1 .lid .steam", {opacity: .85, duration: .5}, A.cooker + .25);
Motion.shake(tl, "#sc1 .gauge", A.cooker + .1, {distance: 8, times: 6});

/* S2 danger vs story split */
Mascot.pose(tl, "shrug", B.s2.start + .2, 3.4);
pop("#sc2 .stamp-danger", A.dangerous, .35);
pop("#sc2 .stamp-story", A.story, .35);
pop("#sc2 .qmark", A.dangerous + .35, .3);
Mascot.lookAt(tl, -10, -4, A.dangerous); Mascot.lookAt(tl, 12, -4, A.story);

/* S3 dust -> nerve -> brain -> chest bellows, label per word */
Mascot.pose(tl, "present", B.s3.start + .2, 5.5); Mascot.lookAt(tl, 12, -6, B.s3.start + .4);
stagger("#sc3 .dust-p", A.dust, .05, .2);
label("#sc3 .lbl-dust", "#sc3 .lead-dust", A.dust);
flow("#sc3 .nerve-line", A.nerve, 1.4);
label("#sc3 .lbl-nerve", "#sc3 .lead-nerve", A.nerve);
pop("#sc3 .alarm", A.brain, .35);
label("#sc3 .lbl-brain", "#sc3 .lead-brain", A.brain);
fade("#sc3 .squeeze-l, #sc3 .squeeze-r", A.chest, .3);
label("#sc3 .lbl-chest", "#sc3 .lead-chest", A.chest);
tl.to("#sc3 .lung-l", {x: 34, duration: .55, ease: "power2.inOut", yoyo: true, repeat: 3}, A.bellows);
tl.to("#sc3 .lung-r", {x: -34, duration: .55, ease: "power2.inOut", yoyo: true, repeat: 3}, A.bellows);
Mascot.explainBeats(tl, [A.dust, A.nerve, A.brain, A.chest]);

/* S4 blast + 100 mph claim crossed out */
Mascot.pose(tl, "surprised", A.boom, 2.6);
pop("#sc4 .burst-boom", A.boom, .3);
fade("#sc4 .blast-cone", A.boom + .1, .3);
stagger("#sc4 .blast-p", A.boom + .15, .035, .2);
needle(4, "1120 240", 82, A.hundred, .8);
pop("#sc4 .chip100", A.hundred, .5);
fade("#sc4 .cross", A.doesnt, .25);
needle(4, "1120 240", -62, A.doesnt + .15, .9);
Mascot.pose(tl, "think", A.doesnt, 1.8);

/* S5 slow-mo plume, ~10 mph counter, gauge becomes hero */
Mascot.pose(tl, "present", B.s5.start + .2, 5.0);
stagger("#sc5 .plume-p", B.s5.start + .4, .06, .25);
pop("#sc5 .chip10", A.ten - .4, .5);
Motion.countUp(tl, document.querySelector("#sc5 .num-ms"), A.ten - .3,
               {from: 0, to: 4.5, decimals: 1, duration: 1.1});
label("#sc5 .lbl-myth", null, A.myth);
fade("#sc5 .gauge-glow", A.pressure_real, .4);
label("#sc5 .lbl-real", null, A.pressure_real);
needle(5, "1130 330", 58, A.pressure_real, .8);
Mascot.pose(tl, "surprised", A.pressure_real, 1.6);

/* S6 valve open (green out) -> sealed caps, pressure loops inside */
Mascot.pose(tl, "present", B.s6.start + .2, 5.5);
label("#sc6 .lbl-valve", null, A.valve);
flow("#sc6 .out-a, #sc6 .out-b", A.release, 1.5);
label("#sc6 .lbl-open", null, A.release);
tl.to("#sc6 .lung-l", {x: 26, duration: .5, ease: "power2.inOut", yoyo: true, repeat: 1}, A.squeeze);
tl.to("#sc6 .lung-r", {x: -26, duration: .5, ease: "power2.inOut", yoyo: true, repeat: 1}, A.squeeze);
pop("#sc6 .cap-nose", A.seal, .35); pop("#sc6 .cap-mouth", A.seal + .3, .35);
tl.to("#sc6 .out-a, #sc6 .out-b, #sc6 .lbl-open", {opacity: 0, duration: .35}, A.seal + .2);
flow("#sc6 .loop-a, #sc6 .loop-b", A.nowhere - .5, 2.0);
label("#sc6 .lbl-nowhere", null, A.nowhere);
Mascot.pose(tl, "worried", A.seal, 2.4);

/* S7 computer model: gauge + counter climb 1x -> 24x, walls bulge */
Mascot.pose(tl, "determined", B.s7.start + .2, 5.0); Mascot.lookAt(tl, 12, -8, A.model);
label("#sc7 .lbl-model", null, A.model);
pop("#sc7 .chip24", A.twentyfour - 1.2, .5);
Motion.countUp(tl, document.querySelector("#sc7 .num24"), A.twentyfour - 1.1,
               {from: 1, to: 24, duration: 1.5});
needle(7, "1120 360", 80, A.twentyfour - 1.1, 1.5);
tl.to("#sc7 .wall-l", {x: -30, duration: 1.5, ease: "power2.out"}, A.twentyfour - 1.1);
tl.to("#sc7 .wall-r", {x: 30, duration: 1.5, ease: "power2.out"}, A.twentyfour - 1.1);
fade("#sc7 .stress", A.twentyfour, .4);
label("#sc7 .lbl-normal", null, A.normal);

/* S8 reroute: ears / sinuses / throat, pop + dizzy */
flow("#sc8 .route-ear", A.ears - .3, 1.2);
label("#sc8 .lbl-ear", "#sc8 .lead-ear", A.ears);
flow("#sc8 .route-sinus", A.sinuses - .3, 1.2);
label("#sc8 .lbl-sinus", "#sc8 .lead-sinus", A.sinuses);
tl.to("#sc8 .sinus", {opacity: .95, duration: .5, yoyo: true, repeat: 3}, A.sinuses);
flow("#sc8 .route-throat", A.throat8 - .3, 1.2);
label("#sc8 .lbl-throat", "#sc8 .lead-throat", A.throat8);
pop("#sc8 .burst-pop", A.pop8, .3);
fade("#sc8 .dizzy-rings", A.headrush, .4);
Mascot.pose(tl, "dizzy", A.pop8, 2.6);

/* S9 two calendar cases */
Mascot.pose(tl, "think", B.s9.start + .2, 3.6);
pop("#sc9 .hosp", B.s9.start + .3, .4);
pop("#sc9 .cal2018", A.twice, .45);
pop("#sc9 .cal2023", A.twice + .55, .45);
pop("#sc9 .stamp2", A.unexpected - .4, .35);

/* S10 2018: sealed, pop, cute bubbles leak from tiny throat hole */
Mascot.pose(tl, "worried", B.s10.start + .2, 5.5);
label("#sc10 .lbl-2018", null, A.y2018);
pop("#sc10 .burst-pop", A.pop10, .3);
fade("#sc10 .tear-point, #sc10 .tear-ring", A.tore10, .35);
tl.to("#sc10 .tear-ring", {scale: 1.5, transformOrigin: "50% 50%", duration: .7,
                           yoyo: true, repeat: 3, ease: "sine.inOut"}, A.tore10);
stagger("#sc10 .bubble", A.tore10 + .2, .12, .2);
label("#sc10 .lbl-tear", "#sc10 .lead-tear", A.throat10);

/* S11 bubble-wrap neck crackle, week in hospital, recovered */
Mascot.pose(tl, "present", B.s11.start + .2, 5.5);
label("#sc11 .lbl-wrap", null, A.bubblewrap - .6);
fade("#sc11 .finger", A.crackled, .35);
tl.to("#sc11 .finger", {x: -46, y: 26, duration: .4, ease: "power2.inOut",
                        yoyo: true, repeat: 3}, A.crackled + .2);
fade("#sc11 .crackle.c1", A.crackled + .35, .2);
fade("#sc11 .crackle.c2", A.crackled + 1.0, .2);
pop("#sc11 .hosp11", A.week - .3, .5);
stagger("#sc11 .day-tick", A.week, .16, .4);
label("#sc11 .lbl-recovered", null, A.recovered);
Mascot.pose(tl, "relieved", A.recovered, 1.8);

/* S12 2023 windpipe 2mm tear, pencil scale, first ever, heals */
Mascot.pose(tl, "present", B.s12.start + .2, 5.5);
label("#sc12 .lbl-2023", null, A.y2023);
label("#sc12 .lbl-windpipe", null, A.windpipe);
fade("#sc12 .tear12", A.twomm, .35);
pop("#sc12 .zoom12", A.twomm + .3, .45);
pop("#sc12 .pencil", A.twomm + .8, .45);
label("#sc12 .lbl-pencil", null, A.twomm + 1.0);
pop("#sc12 .stamp-first", A.first, .35);
stagger("#sc12 .week-tick", A.first + 1.1, .18, .4);
tl.to("#sc12 .tear-big", {scaleY: .12, transformOrigin: "50% 50%", duration: 1.0,
                          ease: "sine.inOut"}, A.first + 1.2);
label("#sc12 .lbl-healed", null, A.first + 1.6);

/* S13 scale shot: 52 counter vs achoo crowd */
Mascot.pose(tl, "pointUp", B.s13.start + .3, 5.0); Mascot.lookAt(tl, 12, -4, A.fiftytwo);
label("#sc13 .lbl-70", null, A.seventy);
stagger("#sc13 .achoo", A.seventy + .2, .028, .3);
pop("#sc13 .chip52", A.fiftytwo - .8, .5);
Motion.countUp(tl, document.querySelector("#sc13 .num52"), A.fiftytwo - .7,
               {from: 0, to: 52, duration: 1.4});
stagger("#sc13 .red-dot", A.fiftytwo - .5, .03, .2);
label("#sc13 .lbl-normal13", null, A.fiftytwo + .9);
label("#sc13 .lbl-total", null, A.total);

/* S14 body map rare icons, calm green ticks, no known deaths */
Mascot.pose(tl, "present", B.s14.start + .2, 6.0);
pop("#sc14 .icon-ear", A.eardrums, .4);   label("#sc14 .rare-ear", null, A.eardrums + .15);
pop("#sc14 .icon-eye", A.vessels, .4);    label("#sc14 .rare-eye", null, A.vessels + .15);
pop("#sc14 .icon-rib", A.ribs, .4);       label("#sc14 .rare-rib", null, A.ribs + .15);
Mascot.pose(tl, "relieved", A.rare, 3.2);
fade("#sc14 .green-ticks", A.nobody, .5);
label("#sc14 .lbl-nodeath", null, A.died - .3);

/* S15 payoff: valve whistles open, gauge falls to green, tissue/elbow */
Mascot.pose(tl, "present", B.s15.start + .2, 4.0);
tl.to("#sc15 .lid .valve-cap", {y: -34, rotation: -14, transformOrigin: "50% 50%",
                                duration: .45, ease: "back.out(2)"}, A.whistle);
tl.to("#sc15 .lid .steam", {opacity: .95, duration: .4}, A.whistle);
fade("#sc15 .notes", A.whistle + .2, .4);
needle(15, "1150 300", -68, A.whistle, 1.1);
pop("#sc15 .tissue", A.tissue, .45);  label("#sc15 .lbl-tissue", null, A.tissue + .15);
pop("#sc15 .elbow", A.elbow, .45);    label("#sc15 .lbl-elbow", null, A.elbow + .15);
Mascot.pose(tl, "thumbsUp", A.polite, 3.4);
label("#sc15 .lbl-aiming", null, A.aiming);
Motion.sparkleBurst(tl, "#root", A.aiming + .3, {x: 62, y: 36, count: 20, seed: 41});
Motion.lightRays(tl, "#root", A.aiming + .2, {duration: .9, opacity: .45});

/* presenter life + lip-sync + captions (all seek-safe sets/tweens) */
Mascot.blink(tl, [6.5, 18.0, 31.0, 44.0, 57.0, 70.0, 83.0, 96.0].filter(function(t){ return t < T.dur - 2; }));
for (var bt = 2.8; bt < T.dur - 6; bt += 13) Mascot.bob(tl, bt, 11);
Mascot.lipSync(tl, CUES, 0);
const capEl = document.getElementById("caption");
CAPS.forEach(function(c){ tl.set(capEl, {textContent: c.text}, c.t); });
tl.set(capEl, {textContent: ""}, Math.max(0, T.voice + .15));
Motion.filmFinish("#root", {vignette: .3, grain: .045});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script></body></html>
"""

def main():
    voice_dur = voice_duration()
    words, cues, mode, cue_mode = load_timing(voice_dur)
    timing, missed = compute_timing(words, voice_dur)
    caps = make_captions(words, voice_dur)

    mascot = (ROOT / "mascot-v3/mascot-v3.svg").read_text()
    mascot = mascot[mascot.index("<svg"):]
    scenes = "\n".join(b() for b in SCENE_BUILDERS)
    html = (HTML.replace("__DUR__", str(timing["dur"]))
            .replace("__SCENES__", scenes)
            .replace("__MASCOT__", mascot)
            .replace("__GSAP__", (ROOT / "assets/gsap.min.js").read_text())
            .replace("__MOTION__", (ROOT / "motion/motion.js").read_text())
            .replace("__WORLD__", (ROOT / "world/world.js").read_text())
            .replace("__MASCOTJS__", (ROOT / "mascot-v3/mascot-v3.js").read_text())
            .replace("__TIMING__", json.dumps(timing))
            .replace("__CUES__", json.dumps(cues))
            .replace("__CAPS__", json.dumps(caps)))
    OUT.write_text(html)

    print(f"wrote {OUT} ({len(html) // 1024} KB)  duration={timing['dur']}s "
          f"(voice {voice_dur:.2f}s + {TAIL}s tail)")
    print(f"timing: {mode} | lip-sync: {cue_mode} | captions: {len(caps)} chunks")
    if missed:
        print(f"anchors via proportional fallback ({len(missed)}): {', '.join(missed)}")
    for b in BEATS:
        bt = timing["beats"][f"s{b['id']}"]
        print(f"  S{b['id']:<3} {bt['start']:6.2f}–{bt['end']:6.2f}s  {b['text'][:64]}…")
    if "--check" in sys.argv:
        check(html, timing)

def check(html, timing):
    """Structure validation without a browser (no Chrome / no render)."""
    problems = []
    for token in ("__DUR__", "__SCENES__", "__MASCOT__", "__GSAP__", "__MOTION__",
                  "__WORLD__", "__MASCOTJS__", "__TIMING__", "__CUES__", "__CAPS__"):
        if token in html:
            problems.append(f"unreplaced placeholder {token}")
    for n in range(1, 16):
        if html.count(f'id="sc{n}"') != 1:
            problems.append(f"scene sc{n} count != 1")
    ids = re.findall(r'\bid="([^"]+)"', html)
    dupes = sorted({i for i in ids if ids.count(i) > 1})
    if dupes:
        problems.append(f"duplicate ids: {dupes}")
    starts = [timing["beats"][f"s{n}"]["start"] for n in range(1, 16)]
    if starts != sorted(starts):
        problems.append("beat starts not monotonic")
    for key, t in timing["a"].items():
        if not (0 <= t <= timing["dur"]):
            problems.append(f"anchor {key}={t} outside duration")
    if 'data-width="1920"' not in html or 'data-height="1080"' not in html:
        problems.append("composition size != 1920x1080")
    if problems:
        print("CHECK FAILED:"); [print("  -", p) for p in problems]; sys.exit(1)
    print(f"CHECK OK: 15 scenes, {len(ids)} unique ids, anchors in range, "
          f"1920x1080, duration {timing['dur']}s")

if __name__ == "__main__":
    main()
