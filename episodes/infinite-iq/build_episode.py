#!/usr/bin/env python3
"""Build infinite-iq episode HTML (1920x1080, HyperFrames single file).

"What if you had infinite IQ?" — 30 narration lines, hero = explained
object (>=50% frame), Toki v3 presenter bottom-left (330px). Timing from
words.json (faster-whisper) aligned token-by-token to the locked lines;
named ANCHORS resolve to word start times -> TM.a.<name> in the JS.

3D INSERTS (PLAN.md): sentences 8-13 and 17-21 are placeholder stages.
The stage background is pixel-matched to web/index.html (same CSS radial
gradient + vignette, NO film grain) so composite.py can overlay the
full-frame Three.js insert video and then re-overlay Toki's corner crop
from this 2D render with no visible seam. Captions therefore default to
ASS (burned AFTER composite, captions.ass from prep_audio.py) so they
run continuously across 2D and 3D; --captions html is preview-only.
Placeholder art (dashed hero outline + chip) is only seen in previews /
if composite is skipped.

This build also locks insert timing from words.json and emits:
  inserts.json          composite windows [{id,name,start,end,...}]
  configs/insertN.json  per-insert segment durations for render.mjs
(--dummy emits inserts.dummy.json + configs-dummy/ instead, fake timing.)

Pattern: episodes/moon-week/build_episode.py + blinking-final-v4 composite.
Seek-safe: no Math.random (seeded PRNG only), no rAF, no repeat:-1.

Prereq: prep_audio.py has produced words.json + cues.json + captions.ass.
  python3 build_episode.py                  # -> infinite-iq.html
  python3 build_episode.py --dummy          # structure test, fake timing
  python3 build_episode.py --captions html  # preview captions (no ASS)
Duration = ffprobe(voice.mp3) + 1s unless --duration given.
"""
import argparse, difflib, json, pathlib, re, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]                      # animation-studio/

# Locked narration, one entry per script.md sentence (must match narration.txt)
LINES = [
    "Imagine waking up and every problem in the world suddenly looks easy.",
    "Not just homework, but chess, languages, machines, and mysteries nobody has solved.",
    "That is the fantasy of infinite IQ, but first, what does IQ actually measure?",
    "An IQ score is not a tank of brainpower inside your head.",
    "It is a ranking, comparing your reasoning, memory, and speed with people your age.",
    "One hundred is average by design, and most people score between eighty-five and one fifteen.",
    "So infinite IQ is already impossible, because a ranking cannot go to infinity.",
    "Your brain also runs on about twenty watts, less than a bright light bulb.",
    "It is only two percent of your body, yet it uses about twenty percent of your resting energy.",
    "Inside, roughly eighty-six billion neurons pass signals, and every signal costs energy.",
    "If they all fired nonstop, your brain would overheat long before it became all-knowing.",
    "Your working memory is tiny too, holding about four new chunks at once.",
    "That is why a long phone number vanishes unless you group it into pieces.",
    "But pretend physics gave you a free pass for one day.",
    "School would break first, because every textbook would feel like a picture book.",
    "You would spot patterns in exams before the teacher finished writing the question.",
    "Chess would become a glowing tree of moves, branching faster than anyone could follow.",
    "Yet even chess hides more possible games than atoms in the observable universe.",
    "Then you would start inventing, seeing how parts fit before touching a single tool.",
    "A broken city grid would look like a puzzle, with every wasted watt glowing red.",
    "You could redesign traffic, batteries, and hospitals while everyone else was still reading the instructions.",
    "Soon people would not just admire you, they would try to control you.",
    "Governments, companies, and strangers would all want your brain working only for them.",
    "So you might hide your genius, answering slowly just to feel normal again.",
    "And the strangest part is, infinite intelligence might feel painfully boring.",
    "Every joke would arrive early, every surprise would die before it happened.",
    "You would overthink simple conversations, hearing ten meanings in every ordinary sentence.",
    "Being understood would become rare, and loneliness can grow even in a crowded room.",
    "Real genius is not knowing everything instantly, it is asking better questions.",
    "So you need curiosity, practice, and problems worth solving.",
]

# Named sync anchors: name -> (line_no 1-based, word, occurrence_in_line).
# Build fails loudly if an anchor word is not in its line.
ANCHORS = {
    "imagine1": (1, "imagine", 1), "problem1": (1, "problem", 1),
    "suddenly1": (1, "suddenly", 1), "easy1": (1, "easy", 1),
    "homework2": (2, "homework", 1), "chess2": (2, "chess", 1),
    "languages2": (2, "languages", 1), "machines2": (2, "machines", 1),
    "mysteries2": (2, "mysteries", 1), "solved2": (2, "solved", 1),
    "fantasy3": (3, "fantasy", 1), "infinite3": (3, "infinite", 1),
    "measure3": (3, "measure", 1),
    "tank4": (4, "tank", 1), "brainpower4": (4, "brainpower", 1),
    "ranking5": (5, "ranking", 1), "reasoning5": (5, "reasoning", 1),
    "memory5": (5, "memory", 1), "speed5": (5, "speed", 1),
    "hundred6": (6, "hundred", 1), "average6": (6, "average", 1),
    "eightyFive6": (6, "eighty-five", 1), "fifteen6": (6, "fifteen", 1),
    "impossible7": (7, "impossible", 1), "ranking7": (7, "ranking", 1),
    "infinity7": (7, "infinity", 1),
    "brain8": (8, "brain", 1), "twenty8": (8, "twenty", 1),
    "watts8": (8, "watts", 1), "bulb8": (8, "bulb", 1),
    "two9": (9, "two", 1), "body9": (9, "body", 1),
    "twenty9": (9, "twenty", 1), "energy9": (9, "energy", 1),
    "eightySix10": (10, "eighty-six", 1), "neurons10": (10, "neurons", 1),
    "signals10": (10, "signals", 1), "costs10": (10, "costs", 1),
    "fired11": (11, "fired", 1), "overheat11": (11, "overheat", 1),
    "allKnowing11": (11, "all-knowing", 1),
    "memory12": (12, "memory", 1), "four12": (12, "four", 1),
    "chunks12": (12, "chunks", 1),
    "phone13": (13, "phone", 1), "vanishes13": (13, "vanishes", 1),
    "group13": (13, "group", 1), "pieces13": (13, "pieces", 1),
    "pretend14": (14, "pretend", 1), "free14": (14, "free", 1),
    "pass14": (14, "pass", 1),
    "school15": (15, "school", 1), "textbook15": (15, "textbook", 1),
    "picture15": (15, "picture", 1),
    "patterns16": (16, "patterns", 1), "teacher16": (16, "teacher", 1),
    "question16": (16, "question", 1),
    "chess17": (17, "chess", 1), "tree17": (17, "tree", 1),
    "branching17": (17, "branching", 1),
    "games18": (18, "games", 1), "atoms18": (18, "atoms", 1),
    "universe18": (18, "universe", 1),
    "inventing19": (19, "inventing", 1), "seeing19": (19, "seeing", 1),
    "parts19": (19, "parts", 1), "touching19": (19, "touching", 1),
    "tool19": (19, "tool", 1),
    "broken20": (20, "broken", 1), "grid20": (20, "grid", 1),
    "wasted20": (20, "wasted", 1), "red20": (20, "red", 1),
    "redesign21": (21, "redesign", 1), "traffic21": (21, "traffic", 1),
    "batteries21": (21, "batteries", 1), "hospitals21": (21, "hospitals", 1),
    "instructions21": (21, "instructions", 1),
    "admire22": (22, "admire", 1), "control22": (22, "control", 1),
    "governments23": (23, "governments", 1), "companies23": (23, "companies", 1),
    "strangers23": (23, "strangers", 1), "brain23": (23, "brain", 1),
    "hide24": (24, "hide", 1), "slowly24": (24, "slowly", 1),
    "normal24": (24, "normal", 1),
    "strangest25": (25, "strangest", 1), "boring25": (25, "boring", 1),
    "joke26": (26, "joke", 1), "early26": (26, "early", 1),
    "surprise26": (26, "surprise", 1), "die26": (26, "die", 1),
    "overthink27": (27, "overthink", 1), "ten27": (27, "ten", 1),
    "meanings27": (27, "meanings", 1),
    "understood28": (28, "understood", 1), "loneliness28": (28, "loneliness", 1),
    "crowded28": (28, "crowded", 1),
    "genius29": (29, "genius", 1), "instantly29": (29, "instantly", 1),
    "questions29": (29, "questions", 1),
    "curiosity30": (30, "curiosity", 1), "practice30": (30, "practice", 1),
    "problems30": (30, "problems", 1), "solving30": (30, "solving", 1),
}

# 3D inserts: window = [L(first)-LEAD, L(next)-LEAD]; segments are
# word-locked spans. Segment boundary refs: ("line", n) = line start,
# ("anchor", name), ("winStart"/"winEnd", None). PLAN durations are the
# fallback proportions used only for sanity-printing (web/main.js defaults).
LEAD = 0.25
INSERTS = [
    {"id": 1, "name": "brain", "lines": (8, 11), "plan": 18.0,
     "segments": [("watt", ("winStart", None), ("line", 9)),
                  ("body", ("line", 9), ("line", 10)),
                  ("neurons", ("line", 10), ("line", 11)),
                  ("overheat", ("line", 11), ("winEnd", None))]},
    {"id": 2, "name": "memory", "lines": (12, 13), "plan": 8.0,
     "segments": [("chunks", ("winStart", None), ("line", 13)),
                  ("digits", ("line", 13), ("winEnd", None))]},
    {"id": 3, "name": "chess", "lines": (17, 18), "plan": 12.0,
     "segments": [("tree", ("winStart", None), ("line", 18)),
                  ("atoms", ("line", 18), ("winEnd", None))]},
    {"id": 4, "name": "invention", "lines": (19, 19), "plan": 7.0,
     "segments": [("scatter", ("winStart", None), ("anchor", "seeing19")),
                  ("assemble", ("anchor", "seeing19"), ("anchor", "touching19")),
                  ("glow", ("anchor", "touching19"), ("winEnd", None))]},
    {"id": 5, "name": "city", "lines": (20, 21), "plan": 10.0,
     "segments": [("broken", ("winStart", None), ("line", 21)),
                  ("redesign", ("line", 21), ("winEnd", None))]},
]


def norm(tok):
    return re.sub(r"[^a-z0-9-]", "", tok.lower()).strip("-")


def line_tokens():
    per_line = [[norm(t) for t in ln.replace("...", " ").split()] for ln in LINES]
    flat = [(i, t) for i, toks in enumerate(per_line) for t in toks]
    return per_line, flat


def align(words):
    """Script token -> start time via SequenceMatcher vs whisper tokens.
    Unmatched interpolate. Handles 'eighty-six' <-> '86' / 'eighty six'."""
    _, flat = line_tokens()
    script = [t for _, t in flat]
    heard = [norm(w["word"]) for w in words]
    starts = [w["start"] for w, h in zip(words, heard) if h]
    heard = [h for h in heard if h]
    sm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
    times = [None] * len(script)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                times[i1 + k] = starts[j1 + k]
        elif tag == "replace" and i2 > i1 and j2 > j1:
            t0, t1 = starts[j1], starts[j2 - 1]
            for k in range(i2 - i1):
                times[i1 + k] = t0 + (t1 - t0) * (k / max(1, i2 - i1))
    known = [i for i, t in enumerate(times) if t is not None]
    if not known:
        sys.exit("alignment failed: words.json does not match script at all")
    for i in range(len(times)):
        if times[i] is None:
            prev = max([k for k in known if k < i], default=None)
            nxt = min([k for k in known if k > i], default=None)
            if prev is None:
                times[i] = times[nxt]
            elif nxt is None:
                times[i] = times[prev] + 0.3
            else:
                times[i] = times[prev] + (times[nxt] - times[prev]) * \
                    (i - prev) / (nxt - prev)
    matched = len(known) / len(script)
    print(f"alignment: {len(known)}/{len(script)} script tokens matched "
          f"({matched:.0%}), heard {len(heard)} words")
    if matched < 0.8:
        print("WARNING: low alignment — check words.json vs narration.txt",
              file=sys.stderr)
    return flat, times


def build_timing(words, dur):
    per_line, flat = line_tokens()
    _, times = align(words)
    line_start, line_end, idx = [], [], 0
    line_token_time = []
    for toks in per_line:
        ts = times[idx:idx + len(toks)]
        line_token_time.append(ts)
        line_start.append(round(ts[0], 3))
        line_end.append(round(ts[-1] + 0.35, 3))
        idx += len(toks)
    anchors = {}
    for name, (ln, word, occ) in ANCHORS.items():
        toks = per_line[ln - 1]
        hits = [i for i, t in enumerate(toks) if t == word]
        if len(hits) < occ:
            sys.exit(f"anchor {name}: '{word}' x{occ} not in line {ln}: {LINES[ln-1]}")
        anchors[name] = round(line_token_time[ln - 1][hits[occ - 1]], 3)
    return {"dur": round(dur, 3), "l": line_start, "lEnd": line_end,
            "a": anchors}


def insert_windows(tm):
    """Resolve INSERTS to composite windows + segment durations."""
    out = []
    for ins in INSERTS:
        first, last = ins["lines"]
        start = round(tm["l"][first - 1] - LEAD, 3)
        end = round(tm["l"][last] - LEAD, 3) if last < len(LINES) \
            else round(tm["lEnd"][last - 1] + 0.5, 3)

        def ref(r):
            kind, val = r
            if kind == "winStart":
                return start
            if kind == "winEnd":
                return end
            if kind == "line":
                return tm["l"][val - 1]
            return tm["a"][val]

        segs = {}
        for name, r0, r1 in ins["segments"]:
            d = round(ref(r1) - ref(r0), 3)
            if d < 0.8:
                print(f"WARNING: insert {ins['id']} segment {name} only "
                      f"{d:.2f}s — check words.json", file=sys.stderr)
            segs[name] = max(0.8, d)
        out.append({"id": ins["id"], "name": ins["name"],
                    "lines": list(ins["lines"]), "start": start, "end": end,
                    "duration": round(end - start, 3),
                    "planDuration": ins["plan"], "segments": segs,
                    "config": f"configs/insert{ins['id']}.json",
                    "video": f"insert{ins['id']}.mp4"})
    return out


def dummy_words(dur_voice=164.3):
    """Fake timing for structure validation only (no whisper needed)."""
    _, flat = line_tokens()
    weights = [0.16 + 0.045 * len(t) for _, t in flat]
    total = sum(weights)
    words, t = [], 0.25
    for (_, tok), wgt in zip(flat, weights):
        step = wgt / total * (dur_voice - 1.0)
        words.append({"word": tok, "start": round(t, 3),
                      "end": round(t + step * 0.85, 3)})
        t += step
    cues, ct, shapes = [], 0.25, "BCDAEF"
    i = 0
    while ct < dur_voice - 0.5:
        cues.append({"start": round(ct, 3), "end": round(ct + 0.16, 3),
                     "value": shapes[i % len(shapes)]})
        ct += 0.16
        i += 1
        if i % 14 == 0:
            ct += 0.5
    return words, cues


CAP_FIX = {"eighty-six": "86", "eighty-five": "85", "twenty": "20",
           "hundred": "100", "four": "4", "ten": "10", "two": "2"}


def build_captions(words, dur):
    """~6-word chunks (preview HTML captions only; ASS is the real path)."""
    caps, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 6 or w["word"].rstrip().endswith((".", "?", "!")):
            caps.append(cur)
            cur = []
    if cur:
        caps.append(cur)
    return [{"t": round(g[0]["start"], 3),
             "end": round(min(dur, g[-1]["end"] + 0.25), 3),
             "text": " ".join(CAP_FIX.get(norm(x["word"]), x["word"].strip())
                              for x in g)} for g in caps]


def ffprobe_duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True)
    return float(out.strip())


# ---------------------------------------------------------------- SVG art
# Flat-vector, gradients + glow discs (no blur filters: capture cost).
# Hero zone x>=500; Toki occupies left <=400px, bottom. Caption zone
# y>=950 kept clear. All ids unique. Placeholder stages (insert lines)
# use INSERT_BG gradient = web/index.html body background, exactly.
import math, random

INK = "#2E2240"
CREAM = "#FFF6E9"


def dots(seed, n, ymax=900, color="#B9C8FF"):
    rng = random.Random(seed)
    return "".join(
        f'<circle cx="{rng.uniform(0,1920):.0f}" cy="{rng.uniform(0,ymax):.0f}" '
        f'r="{rng.uniform(1.2,3.4):.1f}" fill="{color}" '
        f'opacity="{rng.uniform(.25,.8):.2f}"/>' for _ in range(n))


def lbl(x, y, text, cls="t-med", anchor="middle", gid=None, op=0, fill=None):
    idattr = f' id="{gid}"' if gid else ""
    fillattr = f' fill="{fill}"' if fill else ""
    return (f'<text{idattr} class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}" '
            f'opacity="{op}"{fillattr}>{text}</text>')


def leader(x1, y1, x2, y2, gid=None, op=0, color=CREAM):
    idattr = f' id="{gid}"' if gid else ""
    return (f'<g{idattr} opacity="{op}"><path d="M{x1},{y1} L{x2},{y2}" '
            f'stroke="{color}" stroke-width="5" stroke-dasharray="2 12" '
            f'stroke-linecap="round"/><circle cx="{x1}" cy="{y1}" r="9" '
            f'fill="{color}"/></g>')


def card(x, y, w, h, fill="#FFF6E9", gid=None, op=1, rx=28):
    idattr = f' id="{gid}"' if gid else ""
    return (f'<g{idattr} opacity="{op}"><rect x="{x}" y="{y}" width="{w}" '
            f'height="{h}" rx="{rx}" fill="{fill}" stroke="{INK}" '
            f'stroke-width="7"/></g>')


def person(cx, cy, s=1.0, fill="#7A5FD0", gid=None, op=1):
    """Simple silhouette: head + shoulders. cy = head centre."""
    idattr = f' id="{gid}"' if gid else ""
    return (f'<g{idattr} opacity="{op}"><circle cx="{cx}" cy="{cy}" '
            f'r="{34*s:.0f}" fill="{fill}" stroke="{INK}" stroke-width="{6*s:.0f}"/>'
            f'<path d="M{cx-52*s:.0f},{cy+118*s:.0f} Q{cx},{cy+38*s:.0f} '
            f'{cx+52*s:.0f},{cy+118*s:.0f} Z" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{6*s:.0f}"/></g>')


def pawn(cx, cy, s=1.0, fill="#3A2E5E"):
    return (f'<g><circle cx="{cx}" cy="{cy-86*s:.0f}" r="{30*s:.0f}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{6*s:.0f}"/>'
            f'<path d="M{cx-26*s:.0f},{cy-52*s:.0f} L{cx+26*s:.0f},{cy-52*s:.0f} '
            f'L{cx+40*s:.0f},{cy+34*s:.0f} L{cx-40*s:.0f},{cy+34*s:.0f}Z" '
            f'fill="{fill}" stroke="{INK}" stroke-width="{6*s:.0f}"/>'
            f'<rect x="{cx-52*s:.0f}" y="{cy+34*s:.0f}" width="{104*s:.0f}" '
            f'height="{24*s:.0f}" rx="{10*s:.0f}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{6*s:.0f}"/></g>')


def gear(cx, cy, r, fill="#FFC24B", gid=None, teeth=8):
    pts = []
    for i in range(teeth * 2):
        a = i / (teeth * 2) * 2 * math.pi
        rr = r if i % 2 == 0 else r * 0.78
        pts.append(f"{cx+math.cos(a)*rr:.0f},{cy+math.sin(a)*rr:.0f}")
    idattr = f' id="{gid}"' if gid else ""
    return (f'<g{idattr}><polygon points="{" ".join(pts)}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r*0.36:.0f}" fill="{CREAM}" '
            f'stroke="{INK}" stroke-width="6"/></g>')


def brain_icon(cx, cy, s=1.0, fill="#FF8FAB", gid=None, op=1):
    idattr = f' id="{gid}"' if gid else ""
    bumps = "".join(
        f'<circle cx="{cx+dx*s:.0f}" cy="{cy+dy*s:.0f}" r="{r*s:.0f}" '
        f'fill="{fill}"/>' for dx, dy, r in
        [(-70, 10, 62), (-38, -48, 66), (30, -58, 70), (78, -6, 60),
         (44, 44, 58), (-30, 48, 60)])
    return (f'<g{idattr} opacity="{op}">{bumps}'
            f'<path d="M{cx},{cy-108*s:.0f} Q{cx-16*s:.0f},{cy} {cx},{cy+96*s:.0f}" '
            f'fill="none" stroke="{INK}" stroke-width="{7*s:.0f}" opacity=".45"/>'
            f'<path d="M{cx-96*s:.0f},{cy-30*s:.0f} q{40*s:.0f},{-26*s:.0f} '
            f'{66*s:.0f},{6*s:.0f} M{cx+30*s:.0f},{cy+18*s:.0f} '
            f'q{44*s:.0f},{-20*s:.0f} {72*s:.0f},{10*s:.0f}" fill="none" '
            f'stroke="{INK}" stroke-width="{6*s:.0f}" opacity=".35" '
            f'stroke-linecap="round"/></g>')


def scene(n, inner):
    return (f'<div class="scene" id="s{n:02d}">'
            f'<svg viewBox="0 0 1920 1080">{inner}</svg></div>')


def bg_html():
    return f'''<div id="bg"><svg viewBox="0 0 1920 1080">
<rect width="1920" height="1080" fill="url(#skyG)"/>
<ellipse cx="1500" cy="220" rx="620" ry="300" fill="url(#nebG)"/>
<ellipse cx="620" cy="860" rx="560" ry="280" fill="url(#neb2G)"/>
<g id="dots-far">{dots(11, 130)}</g>
<g id="dots-near">{dots(23, 55, color="#FFF3D6")}</g>
</svg></div>'''


# Placeholder stage for 3D-insert lines. Background = EXACT web/index.html
# gradient (radial 1250x820 @50% 42%, #2e2c5c -> #1c1b3c 55% -> #100f24)
# via CSS on .stage div (see HTML template), so the Toki corner crop
# composites seamlessly. Dashed outline + chip are preview-only.
STAGE = {
    8: (1, "BRAIN · 20 W"), 9: (1, "BRAIN · 2% vs 20%"),
    10: (1, "NEURON NETWORK"), 11: (1, "OVERHEAT"),
    12: (2, "MEMORY · 4 CHUNKS"), 13: (2, "PHONE DIGITS"),
    17: (3, "CHESS MOVE TREE"), 18: (3, "10^120 vs 10^80"),
    19: (4, "INVENTION ASSEMBLY"),
    20: (5, "CITY GRID · RED"), 21: (5, "CITY GRID · GREEN"),
}


def stage_scene(n):
    ins, tag = STAGE[n]
    inner = (
        f'<rect x="560" y="120" width="1240" height="700" rx="36" fill="none" '
        f'stroke="{CREAM}" stroke-width="6" stroke-dasharray="26 22" opacity=".5"/>'
        + brain_icon(1180, 470, 2.1, fill="#FF8FAB", op=.28) if ins == 1 else
        f'<rect x="560" y="120" width="1240" height="700" rx="36" fill="none" '
        f'stroke="{CREAM}" stroke-width="6" stroke-dasharray="26 22" opacity=".5"/>')
    if ins == 2:
        inner += "".join(
            f'<rect x="{760+i*230}" y="380" width="180" height="180" rx="24" '
            f'fill="#4FB3E8" opacity=".3" stroke="{CREAM}" stroke-width="5"/>'
            for i in range(4))
    elif ins == 3:
        inner += pawn(1180, 560, 2.6, fill="#7A5FD0")
    elif ins == 4:
        inner += gear(1180, 470, 190, fill="#FFC24B")
        inner = inner.replace('opacity="1"', 'opacity=".35"', 1)
    elif ins == 5:
        inner += "".join(
            f'<rect x="{700+i*170}" y="{620-h}" width="120" height="{h}" '
            f'fill="#3A2E5E" opacity=".65" stroke="{CREAM}" stroke-width="4"/>'
            for i, h in enumerate([260, 380, 300, 440, 280, 360]))
    inner += (
        f'<g><rect x="830" y="856" width="700" height="76" rx="38" '
        f'fill="#14102A" opacity=".88"/>'
        f'<text class="t-small" x="1180" y="906" text-anchor="middle">'
        f'3D-{ins} · {tag}</text></g>')
    return (f'<div class="scene stage" id="s{n:02d}">'
            f'<svg viewBox="0 0 1920 1080">{inner}</svg></div>')


def bell_curve(cx=1180, base=800, w=1180, h=560, gid="bell", op=1):
    pts = []
    for i in range(41):
        x = cx - w / 2 + w * i / 40
        z = (i / 40 - 0.5) * 6
        y = base - h * math.exp(-z * z / 2)
        pts.append(f"{x:.0f},{y:.0f}")
    return (f'<polyline id="{gid}" points="{" ".join(pts)}" fill="none" '
            f'stroke="#4FB3E8" stroke-width="11" stroke-linecap="round" '
            f'pathLength="100" stroke-dasharray="100" '
            f'stroke-dashoffset="100" opacity="{op}"/>')


def scenes_01_07():
    s = []
    # S01 problem cards open one by one: lock, equation, maze
    cards = ""
    icons = [
        ('<g id="s01-lock"><path d="M-42,6 V-34 a42,42 0 0 1 84,0 V6" fill="none" '
         f'stroke="{INK}" stroke-width="15"/><rect x="-58" y="0" width="116" '
         f'height="96" rx="18" fill="#FFC24B" stroke="{INK}" stroke-width="7"/>'
         f'<circle cx="0" cy="42" r="15" fill="{INK}"/></g>'),
        (f'<text class="t-chip" x="0" y="30" text-anchor="middle">x²=?</text>'),
        ('<path d="M-62,-62 H62 V62 H-62Z M-62,-20 H20 M-20,62 V20 H62" '
         f'fill="none" stroke="{INK}" stroke-width="13"/>'),
    ]
    for i, (x, icon) in enumerate(zip([620, 1010, 1400], icons)):
        cards += (f'<g class="s01-card" opacity="0">'
                  f'<rect x="{x}" y="300" width="340" height="380" rx="32" '
                  f'fill="{CREAM}" stroke="{INK}" stroke-width="7"/>'
                  f'<g transform="translate({x+170},470)">{icon}</g>'
                  f'<g class="s01-check" opacity="0"><circle cx="{x+292}" '
                  f'cy="348" r="40" fill="#3EC6B8" stroke="{INK}" stroke-width="6"/>'
                  f'<path d="M{x+272},348 l14,15 l28,-32" fill="none" '
                  f'stroke="{CREAM}" stroke-width="11" stroke-linecap="round"/></g></g>')
    s.append(scene(1, cards + lbl(1180, 210, "every problem… easy?",
                                   "t-title", gid="s01-title")))
    # S02 four domain cards build up
    domains = [("CHESS", pawn(0, 30, 1.05, fill="#3A2E5E")),
               ("LANGUAGES", f'<text class="t-chip" x="0" y="34" '
                             f'text-anchor="middle">あA文</text>'),
               ("MACHINES", gear(0, 0, 78)),
               ("MYSTERIES", f'<text class="t-huge" x="0" y="52" '
                             f'text-anchor="middle" fill="#F04E3E">?</text>')]
    inner = lbl(1180, 200, "not just homework", "t-title", gid="s02-title")
    for i, (name, icon) in enumerate(domains):
        x = 560 + i * 330
        inner += (f'<g class="s02-card" opacity="0">'
                  f'<rect x="{x}" y="320" width="300" height="360" rx="30" '
                  f'fill="{CREAM}" stroke="{INK}" stroke-width="7"/>'
                  f'<g transform="translate({x+150},460)">{icon}</g>'
                  f'<text class="t-small2" x="{x+150}" y="640" '
                  f'text-anchor="middle">{name}</text></g>')
    s.append(scene(2, inner))
    # S03 IQ counter spins to infinity, freezes with ?
    s.append(scene(3,
        card(700, 250, 960, 460, fill="#1E1845", gid="s03-panel", op=0)
        + lbl(1180, 400, "IQ", "t-title", gid="s03-iq", fill="#FFC24B")
        + f'<text id="s03-count" class="t-huge" x="1180" y="590" '
          f'text-anchor="middle" opacity="0">100</text>'
        + lbl(1520, 420, "?", "t-huge", gid="s03-q", fill="#F04E3E")
        + lbl(1180, 830, "what does it actually measure?", "t-med",
              gid="s03-sub")))
    # S04 fuel tank metaphor crossed out
    s.append(scene(4,
        f'<g id="s04-tank" opacity="0"><rect x="880" y="300" width="600" height="420" '
        f'rx="48" fill="#241C52" stroke="{CREAM}" stroke-width="8"/>'
        f'<rect id="s04-fuel" x="904" y="470" width="552" height="226" rx="34" '
        f'fill="url(#amberG)"/>'
        f'<rect x="1080" y="238" width="200" height="62" rx="18" '
        f'fill="#241C52" stroke="{CREAM}" stroke-width="8"/></g>'
        + lbl(1180, 640, "BRAINPOWER", "t-med", gid="s04-lbl")
        + f'<g id="s04-cross" opacity="0"><path d="M840,260 L1520,760 '
          f'M1520,260 L840,760" stroke="#F04E3E" stroke-width="34" '
          f'stroke-linecap="round"/></g>'
        + lbl(1180, 860, "not a tank in your head", "t-med", gid="s04-sub")))
    # S05 ranking line of people, marker over Toki's slot
    people = ""
    for i in range(7):
        x = 640 + i * 185
        fill = ["#7A5FD0", "#4FB3E8", "#3EC6B8", "#FFC24B", "#FF8FAB",
                "#F07F2E", "#B9C8FF"][i]
        people += person(x, 520, 1.25, fill=fill)
    chips = ""
    for i, (x, t) in enumerate(zip([760, 1180, 1600],
                                   ["REASONING", "MEMORY", "SPEED"])):
        chips += (f'<g class="s05-chip" opacity="0"><rect x="{x-170}" y="760" '
                  f'width="340" height="84" rx="42" fill="#14102A" opacity=".9"/>'
                  f'<text class="t-small" x="{x}" y="816" text-anchor="middle">'
                  f'{t}</text></g>')
    s.append(scene(5,
        lbl(1180, 230, "a ranking vs people your age", "t-title",
            gid="s05-title")
        + f'<path d="M560,700 H1800" stroke="{CREAM}" stroke-width="8" '
          f'stroke-linecap="round" opacity=".7"/>'
        + f'<g id="s05-people" opacity="0">{people}</g>'
        + f'<g id="s05-marker" opacity="0"><path d="M1180,300 l44,64 h-88Z" '
          f'fill="#F04E3E" stroke="{INK}" stroke-width="6"/>'
          f'<text class="t-small" x="1180" y="288" text-anchor="middle">YOU'
          f'</text></g>' + chips))
    # S06 bell curve, 85-115 band, 100 counter
    band = ""
    pts = []
    for i in range(41):
        x = 1180 - 590 + 1180 * i / 40
        z = (i / 40 - 0.5) * 6
        pts.append((x, 800 - 560 * math.exp(-z * z / 2)))
    band_pts = [p for p in pts if 985 <= p[0] <= 1375]
    band = (f'<polygon id="s06-band" points="'
            + " ".join(f"{x:.0f},{y:.0f}" for x, y in band_pts)
            + f' 1375,800 985,800" fill="#FFC24B" opacity="0"/>')
    s.append(scene(6,
        f'<path d="M540,800 H1820" stroke="{CREAM}" stroke-width="8" '
        f'stroke-linecap="round" opacity=".7"/>'
        + band + bell_curve(gid="s06-curve")
        + f'<path id="s06-mid" d="M1180,800 V240" stroke="{CREAM}" '
          f'stroke-width="6" stroke-dasharray="4 14" opacity="0"/>'
        + f'<text id="s06-count" class="t-huge" x="1180" y="200" '
          f'text-anchor="middle" opacity="0">100</text>'
        + lbl(1180, 880, "average = 100, by design", "t-med", gid="s06-sub")
        + lbl(900, 880, "85", "t-med", gid="s06-85")
        + lbl(1460, 880, "115", "t-med", gid="s06-115")
        + lbl(1180, 700, "most people", "t-small", gid="s06-most")))
    # S07 infinity marker slides off the ranking, falls
    s.append(scene(7,
        f'<path d="M540,800 H1820" stroke="{CREAM}" stroke-width="8" '
        f'stroke-linecap="round" opacity=".7"/>'
        + bell_curve(gid="s07-curve", op=.55)
        + f'<g id="s07-inf" opacity="0"><circle cx="0" cy="0" r="86" '
          f'fill="#F04E3E" stroke="{INK}" stroke-width="7"/>'
          f'<text class="t-big" x="0" y="34" text-anchor="middle">∞</text></g>'
        + lbl(1180, 230, "a ranking can't reach infinity", "t-title",
              gid="s07-title")
        + lbl(1620, 880, "rank →", "t-small", gid="s07-rank", op=.8)))
    return s


def scenes_14_16():
    s = []
    # S14 FREE PASS ticket stamp (bridge)
    s.append(scene(14,
        f'<g id="s14-ticket" opacity="0"><rect x="700" y="330" width="960" height="400" '
        f'rx="36" fill="{CREAM}" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M700,470 H1660" stroke="{INK}" stroke-width="5" '
        f'stroke-dasharray="18 16" opacity=".5"/>'
        f'<circle cx="700" cy="530" r="34" fill="#1D1B45"/>'
        f'<circle cx="1660" cy="530" r="34" fill="#1D1B45"/></g>'
        + lbl(1180, 440, "PHYSICS", "t-med", gid="s14-phys", fill=INK)
        + f'<g id="s14-stamp" opacity="0"><rect x="820" y="510" width="720" '
          f'height="150" rx="24" fill="none" stroke="#F04E3E" stroke-width="12"/>'
          f'<text class="t-big" x="1180" y="618" text-anchor="middle" '
          f'fill="#F04E3E">FREE PASS</text></g>'
        + lbl(1180, 860, "pretend… for one day", "t-med", gid="s14-sub")))
    # S15 textbook pages flip into picture book
    pages = "".join(
        f'<g class="s15-page" opacity="0"><rect x="880" y="280" width="600" '
        f'height="480" rx="26" fill="{CREAM}" stroke="{INK}" stroke-width="7"/>'
        + "".join(f'<rect x="940" y="{350+j*62}" width="480" height="26" '
                  f'rx="13" fill="#B9C8FF"/>' for j in range(6)) + "</g>"
        for _ in range(3))
    s.append(scene(15,
        f'<g id="s15-book"><rect x="850" y="260" width="660" height="520" '
        f'rx="30" fill="#7A5FD0" stroke="{INK}" stroke-width="8"/></g>'
        + pages
        + f'<g id="s15-picture" opacity="0"><rect x="880" y="280" width="600" '
          f'height="480" rx="26" fill="#FFF3D6" stroke="{INK}" stroke-width="7"/>'
          f'<circle cx="1050" cy="420" r="70" fill="#FFC24B" stroke="{INK}" '
          f'stroke-width="6"/>'
          f'<path d="M920,700 L1120,520 L1260,640 L1360,540 L1450,700Z" '
          f'fill="#3EC6B8" stroke="{INK}" stroke-width="6"/></g>'
        + lbl(1180, 190, "every textbook = a picture book", "t-title",
              gid="s15-title")))
    # S16 board: half-written question, pattern completes answer first
    s.append(scene(16,
        f'<rect x="620" y="200" width="1240" height="600" rx="30" '
        f'fill="#173F35" stroke="#8A5A33" stroke-width="18"/>'
        + lbl(760, 360, "If 2, 6, 12, 20, …", "t-big", anchor="start",
              gid="s16-q", op=1)
        + f'<path id="s16-underline" d="M760,410 H1420" stroke="#FFC24B" '
          f'stroke-width="9" stroke-linecap="round" pathLength="100" '
          f'stroke-dasharray="100" stroke-dashoffset="100"/>'
        + f'<g id="s16-diffs" opacity="0">'
          + "".join(lbl(880 + i * 200, 520, f"+{d}", "t-med", op=1,
                        fill="#FFC24B")
                    for i, d in enumerate([4, 6, 8, 10])) + "</g>"
        + lbl(760, 700, "next = 30", "t-big", anchor="start",
              gid="s16-answer", fill="#3EC6B8")
        + lbl(1620, 700, "teacher still writing…", "t-small",
              gid="s16-note")))
    return s


def scenes_22_30():
    s = []
    # S22 crowd hands + camera flashes reach toward Toki (from right/top)
    hands = ""
    for i, (x, y, rot) in enumerate([(760, 180, 30), (1120, 120, 10),
                                     (1480, 170, -18), (1780, 330, -45),
                                     (1720, 640, -70)]):
        hands += (f'<g class="s22-hand" opacity="0" '
                  f'transform="translate({x},{y}) rotate({rot})">'
                  f'<rect x="-34" y="0" width="68" height="190" rx="30" '
                  f'fill="#F2C49B" stroke="{INK}" stroke-width="6"/>'
                  + "".join(f'<rect x="{-52+j*27}" y="-86" width="22" '
                            f'height="92" rx="11" fill="#F2C49B" '
                            f'stroke="{INK}" stroke-width="5"/>'
                            for j in range(4))
                  + f'<ellipse cx="0" cy="6" rx="58" ry="52" fill="#F2C49B" '
                    f'stroke="{INK}" stroke-width="6"/></g>')
    flashes = "".join(
        f'<g class="s22-flash" opacity="0"><circle cx="{x}" cy="{y}" r="86" '
        f'fill="url(#glowG)"/><rect x="{x-58}" y="{y+70}" width="116" '
        f'height="80" rx="16" fill="#241C52" stroke="{CREAM}" '
        f'stroke-width="6"/><circle cx="{x}" cy="{y+110}" r="26" '
        f'fill="#4FB3E8" stroke="{INK}" stroke-width="5"/></g>'
        for x, y in [(900, 760), (1560, 800)])
    s.append(scene(22,
        brain_icon(1180, 470, 1.5, gid="s22-brain", op=0)
        + hands + flashes
        + lbl(1180, 250, "everyone wants control", "t-title",
              gid="s22-title")))
    # S23 three doors, arrows to one brain
    doors = ""
    for i, (x, name, col) in enumerate([(600, "GOVERNMENTS", "#4FB3E8"),
                                        (1020, "COMPANIES", "#FFC24B"),
                                        (1440, "STRANGERS", "#FF8FAB")]):
        doors += (f'<g class="s23-door" opacity="0">'
                  f'<rect x="{x}" y="180" width="330" height="430" rx="26" '
                  f'fill="{col}" stroke="{INK}" stroke-width="7"/>'
                  f'<rect x="{x+36}" y="220" width="258" height="300" rx="18" '
                  f'fill="#1E1845" opacity=".35"/>'
                  f'<circle cx="{x+282}" cy="400" r="17" fill="{CREAM}" '
                  f'stroke="{INK}" stroke-width="5"/>'
                  f'<text class="t-small2" x="{x+165}" y="578" '
                  f'text-anchor="middle">{name}</text></g>'
                  f'<path class="s23-arrow" d="M{x+165},640 L1180,800" '
                  f'stroke="{CREAM}" stroke-width="8" stroke-linecap="round" '
                  f'pathLength="100" stroke-dasharray="100" '
                  f'stroke-dashoffset="100" opacity=".85"/>')
    s.append(scene(23, doors
                   + brain_icon(1180, 830, 0.62, gid="s23-brain", op=0)
                   + lbl(1180, 130, "all want your brain", "t-title",
                         gid="s23-title")))
    # S24 hide genius: instant answer in thought bubble, slow spoken answer
    s.append(scene(24,
        f'<g id="s24-thought" opacity="0">'
        + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CREAM}" '
                  f'stroke="{INK}" stroke-width="6"/>'
                  for x, y, r in [(760, 640, 26), (840, 560, 40),
                                  (1010, 430, 150), (1180, 380, 170),
                                  (1330, 470, 130)])
        + f'<text class="t-big" x="1160" y="455" text-anchor="middle" '
          f'fill="{INK}">42!</text></g>'
        + f'<g id="s24-speech" opacity="0"><rect x="820" y="700" width="720" '
          f'height="130" rx="65" fill="#241C52" stroke="{CREAM}" '
          f'stroke-width="6"/>'
          f'<text id="s24-slow" class="t-med" x="1180" y="785" '
          f'text-anchor="middle">umm… let me think…</text></g>'
        + lbl(1180, 210, "hide it, to feel normal", "t-title",
              gid="s24-title")))
    # S25 grey slow-motion world (bridge)
    confetti = "".join(
        f'<rect class="s25-conf" x="{640+i*130}" y="{180+(i%3)*90}" '
        f'width="34" height="16" rx="6" fill="#9A97AD" opacity=".8" '
        f'transform="rotate({i*37} {657+i*130} {188+(i%3)*90})"/>'
        for i in range(10))
    s.append(scene(25,
        f'<rect id="s25-grey" x="500" y="90" width="1380" height="800" '
        f'rx="40" fill="#8E8CA3" opacity="0"/>'
        + confetti
        + f'<g id="s25-clock" opacity="0"><circle cx="1180" cy="500" r="210" '
          f'fill="{CREAM}" stroke="{INK}" stroke-width="9"/>'
          f'<path id="s25-hand" d="M1180,500 V350" stroke="{INK}" '
          f'stroke-width="16" stroke-linecap="round"/>'
          f'<circle cx="1180" cy="500" r="22" fill="#F04E3E"/></g>'
        + lbl(1180, 860, "…painfully boring", "t-title", gid="s25-title")))
    # S26 joke lands early: punchline bubble before surprise box opens
    s.append(scene(26,
        f'<g id="s26-box"><rect x="930" y="520" width="500" height="340" '
        f'rx="28" fill="#7A5FD0" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M1180,520 V860" stroke="#FFC24B" stroke-width="34"/></g>'
        f'<g id="s26-lid"><rect x="900" y="440" width="560" height="96" '
        f'rx="26" fill="#5B44B8" stroke="{INK}" stroke-width="8"/></g>'
        + f'<g id="s26-balloon" opacity="0"><ellipse cx="1180" cy="330" '
          f'rx="86" ry="106" fill="#F04E3E" stroke="{INK}" stroke-width="6"/>'
          f'<path d="M1180,436 q-16,44 6,84" fill="none" stroke="{CREAM}" '
          f'stroke-width="5"/></g>'
        + f'<g id="s26-punch" opacity="0"><rect x="620" y="170" width="760" '
          f'height="120" rx="60" fill="{CREAM}" stroke="{INK}" '
          f'stroke-width="6"/><text class="t-med" x="1000" y="248" '
          f'text-anchor="middle" fill="{INK}">…the chicken crossed!</text></g>'
        + lbl(1560, 300, "surprise?", "t-med", gid="s26-note")))
    # S27 one sentence, ten meanings branch out
    branches = ""
    words10 = ["joke?", "insult?", "hint?", "test?", "flirt?", "warning?",
               "code?", "trap?", "praise?", "lie?"]
    for i, w in enumerate(words10):
        x = 700 + (i % 5) * 260
        y = 640 if i < 5 else 800
        branches += (f'<path class="s27-line" d="M1180,400 Q{(1180+x)//2},'
                     f'{(400+y)//2} {x},{y-40}" fill="none" stroke="#4FB3E8" '
                     f'stroke-width="6" pathLength="100" stroke-dasharray="100" '
                     f'stroke-dashoffset="100" opacity=".8"/>'
                     f'<g class="s27-chip" opacity="0"><rect x="{x-105}" '
                     f'y="{y-42}" width="210" height="76" rx="38" '
                     f'fill="#14102A" opacity=".92"/>'
                     f'<text class="t-small" x="{x}" y="{y+10}" '
                     f'text-anchor="middle">{w}</text></g>')
    s.append(scene(27,
        f'<g id="s27-bubble" opacity="0"><rect x="830" y="230" width="700" height="150" '
        f'rx="75" fill="{CREAM}" stroke="{INK}" stroke-width="7"/>'
        f'<text class="t-med" x="1180" y="325" text-anchor="middle" '
        f'fill="{INK}">"nice weather today"</text></g>' + branches))
    # S28 crowded room, empty circle
    crowd = ""
    rng = random.Random(5)
    for i in range(16):
        x = 620 + (i % 8) * 165 + rng.randint(-18, 18)
        y = 360 if i < 8 else 660
        if abs(x - 1180) < 190 and y == 660:
            continue
        crowd += person(x, y, 1.05, fill=["#7A5FD0", "#4FB3E8", "#3EC6B8",
                                          "#FF8FAB", "#B9C8FF"][i % 5])
    s.append(scene(28,
        f'<g id="s28-crowd" opacity="0">{crowd}</g>'
        + f'<circle id="s28-empty" cx="1180" cy="640" r="165" fill="none" '
          f'stroke="{CREAM}" stroke-width="7" stroke-dasharray="22 20" '
          f'opacity="0"/>'
        + person(1180, 600, 1.0, fill="#FFC24B", gid="s28-lone", op=0)
        + lbl(1180, 210, "lonely in a crowded room", "t-title",
              gid="s28-title")))
    # S29 infinity morphs into question mark
    s.append(scene(29,
        f'<text id="s29-inf" class="t-mega" x="1180" y="620" '
        f'text-anchor="middle" opacity="0">∞</text>'
        + f'<text id="s29-q" class="t-mega" x="1180" y="620" '
          f'text-anchor="middle" fill="#FFC24B" opacity="0">?</text>'
        + lbl(1180, 240, "not knowing everything instantly", "t-title",
              gid="s29-title")
        + lbl(1180, 860, "asking better questions", "t-title",
              gid="s29-sub", fill="#3EC6B8")))
    # S30 three icons + end card
    finals = [("CURIOSITY", f'<text class="t-huge" x="0" y="52" '
                            f'text-anchor="middle" fill="#F04E3E">?</text>'),
              ("PRACTICE", f'<path d="M-70,50 A86,86 0 1 1 70,50" fill="none" '
                           f'stroke="#3EC6B8" stroke-width="20" '
                           f'stroke-linecap="round"/>'
                           f'<path d="M86,6 L70,58 L20,34Z" fill="#3EC6B8"/>'),
              ("PROBLEMS", gear(0, 0, 80, fill="#FFC24B"))]
    inner = lbl(1180, 200, "curiosity · practice · problems", "t-title",
                gid="s30-title")
    for i, (name, icon) in enumerate(finals):
        x = 620 + i * 390
        inner += (f'<g class="s30-card" opacity="0">'
                  f'<rect x="{x}" y="300" width="340" height="360" rx="32" '
                  f'fill="{CREAM}" stroke="{INK}" stroke-width="7"/>'
                  f'<g transform="translate({x+170},460)">{icon}</g>'
                  f'<text class="t-small2" x="{x+170}" y="620" '
                  f'text-anchor="middle">{name}</text></g>')
    inner += lbl(1180, 830, "worth solving.", "t-title", gid="s30-sub",
                 fill="#FFC24B")
    s.append(scene(30, inner))
    return s


DEFS = """<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#141233"/><stop offset=".55" stop-color="#1D1B45"/>
<stop offset="1" stop-color="#2A2158"/></linearGradient>
<radialGradient id="nebG"><stop offset="0" stop-color="#7A5FD0" stop-opacity=".32"/>
<stop offset="1" stop-color="#7A5FD0" stop-opacity="0"/></radialGradient>
<radialGradient id="neb2G"><stop offset="0" stop-color="#2E7FB8" stop-opacity=".26"/>
<stop offset="1" stop-color="#2E7FB8" stop-opacity="0"/></radialGradient>
<radialGradient id="glowG"><stop offset="0" stop-color="#FFF3D6" stop-opacity=".85"/>
<stop offset="1" stop-color="#FFF3D6" stop-opacity="0"/></radialGradient>
<linearGradient id="amberG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#FFD76B"/><stop offset="1" stop-color="#F07F2E"/></linearGradient>
</defs></svg>"""

HTML = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#100f24;
    font-family:"DejaVu Sans",sans-serif}
  #root{position:relative;width:100%;height:100%}
  #bg{position:absolute;inset:0;z-index:0}
  #bg svg{width:100%;height:100%;display:block}
  .scene{position:absolute;inset:0;z-index:10;opacity:0;visibility:hidden}
  #s01{opacity:1;visibility:visible}
  /* Placeholder stage bg MUST match web/index.html body exactly
     (composite seam: Toki corner crop re-overlay). Do not edit alone. */
  .scene.stage{background:radial-gradient(1250px 820px at 50% 42%,
    #2e2c5c 0%, #1c1b3c 55%, #100f24 100%)}
  .scene svg{width:100%;height:100%;display:block;overflow:visible}
  .scene text{font-family:"DejaVu Sans",sans-serif;font-weight:900;fill:#FFF6E9;
    stroke:#14102A;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}
  .t-title{font-size:62px}.t-mega{font-size:420px}.t-huge{font-size:130px}
  .t-big{font-size:88px}.t-med{font-size:48px}.t-small{font-size:36px}
  .t-small2{font-size:34px;fill:#2E2240;stroke:none}
  .t-chip{font-size:76px;fill:#2E2240;stroke:none}
  /* Toki corner: composite.py crops x0 y500 w480 h580 from this render
     and re-overlays it during 3D windows. Keep wrap inside that box. */
  #mascot-wrap{position:absolute;left:36px;bottom:118px;width:330px;z-index:30}
  #mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
    filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
  /* Vignette identical to web/index.html #vig (seam match). No grain:
     grain would break the corner-crop seam during inserts. */
  #vig{position:absolute;inset:0;z-index:40;pointer-events:none;
    background:radial-gradient(ellipse at center, transparent 52%,
    rgba(5,4,18,.58) 100%)}
  #caption{position:absolute;left:57%;bottom:34px;transform:translateX(-50%);
    z-index:60;background:rgba(10,8,32,.88);color:#FFF6E9;font-size:44px;
    font-weight:700;padding:14px 38px;border-radius:24px;white-space:nowrap;
    max-width:1420px;display:__CAPDISPLAY__}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
__DEFS__
__BG__
__SCENES__
<div id="mascot-wrap">__MASCOT__</div>
<div id="vig"></div>
<div id="caption"></div>
</div>
<script>__GSAP__</script>
<script>__MOTION__</script>
<script>__WORLD__</script>
<script>__MASCOTJS__</script>
<script>
const TM = __TM__, CUES = __CUES__, CAPS = __CAPS__;
const A = TM.a, DUR = TM.dur;
const L = n => TM.l[n-1], LE = n => TM.lEnd[n-1];
const tl = gsap.timeline({ paused: true });
function pad(n){ return (n<10?"0":"")+n; }
const STAGE = [8,9,10,11,12,13,17,18,19,20,21];
/* Deterministic initial scene state (matches the CSS): only s01 visible.
   Every scene transition below is a fromTo/set pair with explicit states
   on BOTH sides, so the visible scene depends only on the playhead time,
   not on seek direction or on which frame was rendered first. A plain
   tl.to(prev, {opacity:0}) records its start value from whatever the DOM
   happened to hold at first render, which resurrects/kills scenes when
   seeking backwards after a jump. autoAlpha also toggles visibility, so
   a finished scene is fully hidden, not just transparent. */
tl.set("#s01", {autoAlpha:1, scale:1}, 0);
for (let n = 2; n <= 30; n++) tl.set("#s"+pad(n), {autoAlpha:0, scale:1}, 0);
function go(n, at){
  const prev = "#s"+pad(n-1), curr = "#s"+pad(n);
  if (STAGE.indexOf(n) >= 0) {
    // Instant cut: the 3D insert overlay starts this exact frame in
    // composite, and the Toki corner crop must already show the stage
    // background (a fade would smear the previous scene into the crop).
    // Explicit pre-state sets 1ms before the cut pin the values the cut
    // sets reverse to when seeking backwards across it.
    if (n > 1) tl.set(prev, {autoAlpha:1}, at - .001);
    tl.set(curr, {autoAlpha:0, scale:1}, at - .001);
    if (n > 1) tl.set(prev, {autoAlpha:0}, at);
    tl.set(curr, {autoAlpha:1, scale:1}, at);
    return;
  }
  if (n > 1) tl.fromTo(prev, {autoAlpha:1},
    {autoAlpha:0, duration:.45, ease:"power1.inOut", immediateRender:false}, at);
  tl.fromTo(curr, {autoAlpha:0, scale:.985},
    {autoAlpha:1, scale:1, duration:.5, ease:"power2.out", immediateRender:false}, at);
}
function pop(sel, at, from){
  tl.fromTo(sel, {opacity:0, scale:from||.55},
    {opacity:1, scale:1, duration:.45, ease:"back.out(1.8)",
     transformOrigin:"50% 50%", immediateRender:false}, at);
}
function fade(sel, at, to, dur){
  tl.to(sel, {opacity:to, duration:dur||.5, ease:"sine.inOut"}, at);
}
function draw(sel, at, dur){
  tl.to(sel, {strokeDashoffset:0, duration:dur||1, ease:"power2.inOut"}, at);
}
function count(sel, at, from, to, dur, fmt){
  const steps = Math.max(2, Math.round(dur/0.06));
  for (let i=0;i<=steps;i++){
    const v = from + (to-from)*(i/steps);
    tl.set(sel, {textContent: fmt(v)}, at + dur*(i/steps));
  }
}
tl.to("#dots-far", {x:-30, duration:DUR, ease:"none"}, 0);
tl.to("#dots-near", {x:-80, duration:DUR, ease:"none"}, 0);

/* S01 problem cards open */
pop("#s01-title", A.problem1, .8);
document.querySelectorAll(".s01-card").forEach(function(el, i){
  pop(el, L(1) + .35 + i*.55, .6);
});
document.querySelectorAll(".s01-check").forEach(function(el, i){
  pop(el, A.suddenly1 + i*.3, .4);
});
tl.to("#s01-lock", {rotation:-24, svgOrigin:"790 470", duration:.4,
  ease:"back.out(2)"}, A.easy1);
Mascot.pose(tl, "surprised", A.suddenly1, 1.8);

/* S02 four domains */
go(2, L(2) - .2);
pop("#s02-title", A.homework2, .8);
[A.chess2, A.languages2, A.machines2, A.mysteries2].forEach(function(at, i){
  pop(document.querySelectorAll(".s02-card")[i], at, .6);
});
Mascot.pose(tl, "present", L(2) + .2, 2.8);
Mascot.explainBeats(tl, [A.chess2, A.machines2, A.solved2]);

/* S03 IQ counter spins, freezes on ? */
go(3, L(3) - .2);
pop("#s03-panel", L(3) + .1, .85);
pop("#s03-iq", L(3) + .25, .8);
tl.set("#s03-count", {opacity:1}, A.fantasy3);
count("#s03-count", A.fantasy3, 100, 9999, Math.max(.8, A.infinite3 - A.fantasy3),
  v => Math.round(v));
tl.set("#s03-count", {textContent:"∞"}, A.infinite3 + .15);
pop("#s03-q", A.measure3 - .3, .4);
pop("#s03-sub", A.measure3, .8);
Mascot.pose(tl, "think", A.measure3 - .2, 2.0);

/* S04 tank crossed out */
go(4, L(4) - .2);
tl.fromTo("#s04-tank", {y:70, opacity:0},
  {y:0, opacity:1, duration:.6, ease:"power2.out", immediateRender:false}, L(4) + .15);
pop("#s04-lbl", L(4) + .45, .8);
pop("#s04-cross", A.tank4 + .35, 1.5);
pop("#s04-sub", A.brainpower4, .8);
Mascot.pose(tl, "shrug", L(4) + .3, 1.8);

/* S05 ranking line */
go(5, L(5) - .2);
pop("#s05-title", A.ranking5, .8);
fade("#s05-people", A.ranking5 + .2, 1, .5);
pop("#s05-marker", A.ranking5 + .7, .5);
[A.reasoning5, A.memory5, A.speed5].forEach(function(at, i){
  pop(document.querySelectorAll(".s05-chip")[i], at, .6);
});
Mascot.pose(tl, "explain", L(5) + .3, 3.0);

/* S06 bell curve + band + 100 */
go(6, L(6) - .2);
draw("#s06-curve", L(6) + .2, Math.max(1, A.average6 - L(6)));
tl.set("#s06-count", {opacity:1}, A.hundred6);
count("#s06-count", A.hundred6, 0, 100, .8, v => Math.round(v));
fade("#s06-mid", A.average6, .8, .4);
pop("#s06-sub", A.average6 + .2, .8);
fade("#s06-band", A.eightyFive6, .38, .7);
pop("#s06-85", A.eightyFive6, .7); pop("#s06-115", A.fifteen6, .7);
pop("#s06-most", A.eightyFive6 + .4, .8);
Mascot.pose(tl, "present", L(6) + .2, 2.8);
Mascot.lookAt(tl, 12, -8, A.hundred6);

/* S07 infinity slides off and falls */
go(7, L(7) - .2);
tl.set("#s07-curve", {strokeDashoffset:0}, L(7));
pop("#s07-title", A.impossible7, .8);
tl.fromTo("#s07-inf", {opacity:0, x:1180, y:300, scale:.6},
  {opacity:1, x:1180, y:300, scale:1, duration:.45, ease:"back.out(1.8)",
   immediateRender:false}, A.ranking7);
tl.to("#s07-inf", {x:1980, duration:Math.max(.7, A.infinity7 - A.ranking7),
  ease:"power2.in"}, A.ranking7 + .45);
tl.to("#s07-inf", {y:980, rotation:160, duration:.65, ease:"power2.in"},
  A.infinity7 + .1);
Mascot.pose(tl, "worried", A.impossible7, 2.0);

/* S08-S13 placeholder stages (3D-1 brain, 3D-2 memory cover in composite).
   Toki acting continues: visible via corner-crop overlay. */
[8,9,10,11,12,13].forEach(function(n){ go(n, L(n) - .2); });
Mascot.pose(tl, "present", L(8) + .2, 2.6);
Mascot.explainBeats(tl, [A.twenty8, A.watts8, A.bulb8]);
Mascot.pose(tl, "explain", L(9) + .3, 3.0);
Mascot.pose(tl, "pointUp", A.neurons10, 2.2);
Mascot.pose(tl, "worried", A.overheat11, 2.2);
Mascot.pose(tl, "think", A.memory12, 2.0);
Mascot.explainBeats(tl, [A.four12, A.chunks12]);
Mascot.pose(tl, "present", L(13) + .2, 2.6);
Mascot.explainBeats(tl, [A.vanishes13, A.group13, A.pieces13]);

/* S14 free pass stamp */
go(14, L(14) - .2);
tl.fromTo("#s14-ticket", {y:80, opacity:0},
  {y:0, opacity:1, duration:.55, ease:"power2.out", immediateRender:false},
  A.pretend14);
pop("#s14-phys", A.pretend14 + .35, .8);
pop("#s14-stamp", A.free14, 1.9);
pop("#s14-sub", A.pass14, .8);
Mascot.pose(tl, "celebrate", A.free14 + .1, 1.8);

/* S15 textbook -> picture book */
go(15, L(15) - .2);
pop("#s15-title", A.school15, .8);
document.querySelectorAll(".s15-page").forEach(function(el, i){
  tl.fromTo(el, {opacity:0, rotationY:0, transformOrigin:"0% 50%"},
    {opacity:1, rotationY:-72, duration:.5, ease:"power2.inOut",
     immediateRender:false}, A.textbook15 + i*.42);
  fade(el, A.textbook15 + i*.42 + .5, 0, .15);
});
pop("#s15-picture", A.picture15, .85);
Mascot.pose(tl, "surprised", A.picture15, 1.8);

/* S16 pattern completes before teacher */
go(16, L(16) - .2);
draw("#s16-underline", A.patterns16, .8);
fade("#s16-diffs", A.patterns16 + .5, 1, .4);
pop("#s16-answer", A.teacher16 - .4, .7);
pop("#s16-note", A.question16 - .3, .8);
Mascot.pose(tl, "pointUp", A.patterns16, 2.0);

/* S17-S21 placeholder stages (3D-3 chess, 3D-4 invention, 3D-5 city) */
[17,18,19,20,21].forEach(function(n){ go(n, L(n) - .2); });
Mascot.pose(tl, "present", L(17) + .2, 2.8);
Mascot.explainBeats(tl, [A.tree17, A.branching17]);
Mascot.pose(tl, "surprised", A.atoms18, 2.0);
Mascot.pose(tl, "explain", A.inventing19, 2.6);
Mascot.explainBeats(tl, [A.parts19, A.tool19]);
Mascot.pose(tl, "worried", A.broken20, 2.0);
Mascot.pose(tl, "determined", A.redesign21, 2.4);
Mascot.explainBeats(tl, [A.traffic21, A.batteries21, A.hospitals21]);

/* S22 hands + flashes */
go(22, L(22) - .2);
pop("#s22-brain", L(22) + .2, .6);
pop("#s22-title", A.admire22, .8);
document.querySelectorAll(".s22-hand").forEach(function(el, i){
  tl.fromTo(el, {opacity:0, scale:.7},
    {opacity:1, scale:1, duration:.45, ease:"back.out(1.6)",
     transformOrigin:"50% 50%", immediateRender:false},
    A.control22 - .5 + i*.22);
});
document.querySelectorAll(".s22-flash").forEach(function(el, i){
  tl.fromTo(el, {opacity:0}, {opacity:1, duration:.12, yoyo:true, repeat:3,
    immediateRender:false}, A.control22 + .3 + i*.5);
});
Mascot.pose(tl, "worried", A.control22, 2.2);

/* S23 three doors -> one brain */
go(23, L(23) - .2);
pop("#s23-title", L(23) + .2, .8);
[A.governments23, A.companies23, A.strangers23].forEach(function(at, i){
  pop(document.querySelectorAll(".s23-door")[i], at, .65);
  draw(document.querySelectorAll(".s23-arrow")[i], at + .35, .7);
});
pop("#s23-brain", A.brain23, .5);
Mascot.pose(tl, "explain", L(23) + .3, 2.8);

/* S24 hide genius */
go(24, L(24) - .2);
pop("#s24-title", A.hide24, .8);
pop("#s24-thought", A.hide24 + .4, .6);
pop("#s24-speech", A.slowly24, .8);
tl.set("#s24-slow", {textContent:"…42, maybe?"}, A.normal24);
fade("#s24-thought", A.normal24, .35, .6);
Mascot.pose(tl, "think", A.slowly24, 2.2);

/* S25 grey slow world */
go(25, L(25) - .2);
fade("#s25-grey", A.strangest25, .55, 1.2);
pop("#s25-clock", A.strangest25 + .4, .7);
tl.to("#s25-hand", {rotation:36, svgOrigin:"1180 500",
  duration:Math.max(2, LE(25) - A.strangest25), ease:"none"}, A.strangest25 + .5);
document.querySelectorAll(".s25-conf").forEach(function(el, i){
  tl.to(el, {y:120, duration:Math.max(2.4, LE(25) - L(25)), ease:"none"},
    L(25) + i*.08);
});
pop("#s25-title", A.boring25, .85);
Mascot.pose(tl, "sad", A.boring25, 2.0);

/* S26 punchline before surprise */
go(26, L(26) - .2);
pop("#s26-punch", A.early26, .7);
tl.to("#s26-lid", {y:-46, rotation:-7, transformOrigin:"50% 50%",
  duration:.5, ease:"power2.out"}, A.surprise26);
pop("#s26-balloon", A.surprise26 + .3, .5);
tl.to("#s26-balloon", {scaleY:.45, scaleX:1.25, y:120, opacity:.55,
  transformOrigin:"50% 100%", duration:.8, ease:"power2.in"}, A.die26);
pop("#s26-note", A.die26, .8);
Mascot.pose(tl, "shrug", A.early26, 1.8);

/* S27 ten meanings */
go(27, L(27) - .2);
pop("#s27-bubble", L(27) + .2, .8);
document.querySelectorAll(".s27-line").forEach(function(el, i){
  draw(el, A.ten27 + i*.16, .55);
});
document.querySelectorAll(".s27-chip").forEach(function(el, i){
  pop(el, A.meanings27 + i*.16, .55);
});
Mascot.pose(tl, "dizzy", A.overthink27, 2.4);

/* S28 crowded room, empty circle */
go(28, L(28) - .2);
pop("#s28-title", A.understood28, .8);
fade("#s28-crowd", A.understood28 + .3, 1, .6);
pop("#s28-lone", A.loneliness28, .6);
fade("#s28-empty", A.loneliness28 + .3, .9, .5);
tl.to("#s28-empty", {scale:1.06, transformOrigin:"50% 50%", duration:.6,
  yoyo:true, repeat:1, ease:"sine.inOut"}, A.crowded28);
Mascot.pose(tl, "sad", A.loneliness28, 2.2);

/* S29 infinity -> question */
go(29, L(29) - .2);
pop("#s29-title", A.genius29, .8);
pop("#s29-inf", L(29) + .3, .6);
tl.to("#s29-inf", {opacity:0, scale:.55, rotation:-14,
  transformOrigin:"50% 50%", duration:.7, ease:"power2.inOut"}, A.instantly29);
tl.fromTo("#s29-q", {opacity:0, scale:.55, rotation:14},
  {opacity:1, scale:1, rotation:0, duration:.7, ease:"back.out(1.5)",
   transformOrigin:"50% 50%", immediateRender:false}, A.instantly29 + .25);
pop("#s29-sub", A.questions29 - .3, .85);
Mascot.pose(tl, "pointUp", A.questions29 - .2, 2.0);

/* S30 curiosity / practice / problems */
go(30, L(30) - .2);
pop("#s30-title", L(30) + .2, .8);
[A.curiosity30, A.practice30, A.problems30].forEach(function(at, i){
  pop(document.querySelectorAll(".s30-card")[i], at, .6);
});
pop("#s30-sub", A.solving30 - .2, .85);
Mascot.pose(tl, "thumbsUp", Math.min(A.solving30, DUR - 1.8), 1.6);
Motion.sparkleBurst(tl, "#root", Math.min(A.solving30 + .15, DUR - 1.3),
  {x:1180, y:470, count:22, seed:17});

/* Toki idle life + lip-sync + preview captions (ASS path: CAPS empty) */
for (let t = 5; t < DUR - 14; t += 15) Mascot.bob(tl, t, 13);
const blinkTimes = [];
for (let t = 3.4; t < DUR - 1; t += 6.3) blinkTimes.push(t);
Mascot.blink(tl, blinkTimes);
Mascot.lipSync(tl, CUES, 0);
const capEl = document.getElementById("caption");
CAPS.forEach(function(c){
  tl.set(capEl, {textContent: c.text, opacity: 1}, c.t);
  tl.set(capEl, {opacity: 0}, Math.min(c.end, DUR - .05));
});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script></body></html>
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--words", default=str(EP / "words.json"))
    ap.add_argument("--cues", default=str(EP / "cues.json"))
    ap.add_argument("--voice", default=str(EP / "voice.mp3"))
    ap.add_argument("--duration", type=float, default=None,
                    help="composition seconds (default ffprobe(voice)+1)")
    ap.add_argument("--out", default=None)
    ap.add_argument("--captions", choices=["ass", "html", "none"],
                    default="ass",
                    help="ass (default)=no HTML captions, burn captions.ass "
                         "after 3D composite; html=preview only")
    ap.add_argument("--dummy", action="store_true",
                    help="fake timing for structure validation only")
    a = ap.parse_args()

    narr = EP / "narration.txt"
    if narr.exists():
        want = " ".join(narr.read_text().split())
        have = " ".join(" ".join(LINES).split())
        if want != have:
            print("WARNING: LINES != narration.txt — script drift!",
                  file=sys.stderr)

    if a.duration:
        dur = a.duration
    elif pathlib.Path(a.voice).exists():
        dur = ffprobe_duration(a.voice) + 1.0
    else:
        dur = 165.3
        print(f"WARNING: no voice file, assuming dur={dur}", file=sys.stderr)

    if a.dummy:
        words, cues = dummy_words(dur - 1.0)
        out = pathlib.Path(a.out or EP / "infinite-iq-dummy.html")
        print("DUMMY timing — structure validation only, do not render")
    else:
        for p, hint in [(a.words, "words.json"), (a.cues, "cues.json")]:
            if not pathlib.Path(p).exists():
                sys.exit(f"missing {p} ({hint}) — run prep_audio.py first "
                         f"(see README-PRODUCTION.md), or --dummy to test")
        words = json.loads(pathlib.Path(a.words).read_text())
        if isinstance(words, dict):
            words = words["words"]
        cues = json.loads(pathlib.Path(a.cues).read_text())["mouthCues"]
        out = pathlib.Path(a.out or EP / "infinite-iq.html")

    words = [w for w in words if w["start"] < dur]
    cues = [c for c in cues if c["start"] < dur]
    tm = build_timing(words, dur)
    caps = build_captions(words, dur) if a.captions == "html" else []
    windows = insert_windows(tm)

    print(f"duration {dur:.3f}s  words {len(words)}  cues {len(cues)}  "
          f"captions {len(caps)} ({a.captions})")
    print("line starts:", " ".join(f"{t:.1f}" for t in tm["l"]))
    sync = ["infinite3", "ranking5", "hundred6", "infinity7", "watts8",
            "neurons10", "overheat11", "chunks12", "free14", "tree17",
            "atoms18", "tool19", "red20", "control22", "boring25",
            "questions29", "solving30"]
    print("sync points:", "  ".join(f"{k}={tm['a'][k]:.2f}" for k in sync))
    for w in windows:
        print(f"insert {w['id']} {w['name']}: {w['start']:.2f}-{w['end']:.2f} "
              f"({w['duration']:.2f}s, plan {w['planDuration']:.0f}s) "
              f"segments {w['segments']}")

    # Emit insert windows + per-insert render configs (dummy = separate
    # paths so fake timing can never be rendered by accident).
    if a.dummy:
        win_path = EP / "inserts.dummy.json"
        cfg_dir = EP / "configs-dummy"
    else:
        win_path = EP / "inserts.json"
        cfg_dir = EP / "configs"
    cfg_dir.mkdir(exist_ok=True)
    win_path.write_text(json.dumps(
        {"dummy": a.dummy, "duration": round(dur, 3), "inserts": windows},
        indent=1))
    for w in windows:
        (cfg_dir / f"insert{w['id']}.json").write_text(json.dumps(
            {"insert": w["name"], "fps": 30, "segments": w["segments"]},
            indent=1))
    print("wrote", win_path, "and", cfg_dir / "insert{1..5}.json")

    mascot = (ROOT / "mascot-v3/mascot-v3.svg").read_text()
    mascot = mascot[mascot.index("<svg"):]
    scenes = (scenes_01_07()
              + [stage_scene(n) for n in range(8, 14)]
              + scenes_14_16()
              + [stage_scene(n) for n in range(17, 22)]
              + scenes_22_30())
    assert len(scenes) == 30, len(scenes)

    html = (HTML
            .replace("__DUR__", f"{dur:.3f}")
            .replace("__CAPDISPLAY__", "block" if caps else "none")
            .replace("__DEFS__", DEFS)
            .replace("__BG__", bg_html())
            .replace("__SCENES__", "\n".join(scenes))
            .replace("__MASCOT__", mascot)
            .replace("__GSAP__", (ROOT / "assets/gsap.min.js").read_text())
            .replace("__MOTION__", (ROOT / "motion/motion.js").read_text())
            .replace("__WORLD__", (ROOT / "world/world.js").read_text())
            .replace("__MASCOTJS__", (ROOT / "mascot-v3/mascot-v3.js").read_text())
            .replace("__TM__", json.dumps(tm))
            .replace("__CUES__", json.dumps(cues))
            .replace("__CAPS__", json.dumps(caps)))
    leftovers = re.findall(r"__[A-Z]+__", html)
    if leftovers:
        sys.exit(f"unreplaced tokens: {sorted(set(leftovers))}")
    out.write_text(html)
    print("wrote", out, len(html) // 1024, "KB")


if __name__ == "__main__":
    main()
