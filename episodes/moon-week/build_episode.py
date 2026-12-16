#!/usr/bin/env python3
"""Build moon-week episode HTML (1920x1080, HyperFrames single file).

"What if the Moon disappeared for a week?" — 21 narration lines, hero =
Moon/Earth/tides (>=50% frame), Toki v3 presenter side (<=25% width,
absent lines 13-16). Every claim's visual lands on its spoken word:
timing comes from words.json (faster-whisper) aligned token-by-token to
the locked script lines below; named ANCHORS resolve to word start times
and are injected into the JS timeline as TM.a.<name>.

Pattern: episodes/blinking-final-v4/build_v4.py (inline gsap + motion.js
+ world.js + mascot-v3 svg/js, captions, lip-sync cues). Seek-safe:
no Math.random (seeded PRNG only), no rAF, no repeat:-1.

Prereq: prep_audio.py has produced words.json + cues.json.
  python3 build_episode.py                  # -> moon-week.html
  python3 build_episode.py --dummy          # structure test, fake timing
                                            # -> moon-week-dummy.html
  python3 build_episode.py --captions ass   # no HTML captions (burn ASS)
Duration = ffprobe(voice.mp3) + 1s unless --duration given.
"""
import argparse, difflib, json, pathlib, re, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]                      # animation-studio/

# Locked narration, one entry per script.md line (must match narration.txt)
LINES = [
    "Tonight, look up. The Moon is just... gone.",
    "No explosion. No crash. For seven nights, it's simply not there.",
    "And for about one second, you'd still see it, because its light was already on its way.",
    "Night one is the darkest night most of us have ever seen.",
    "A full Moon only gives us a whisper of light, about a tenth of a lux, but lose it, and the ground goes almost black.",
    "But look up, and the sky does the opposite. Faint stars you'd never normally see suddenly appear.",
    "Because the weirdest change isn't in the sky. It's in the ocean.",
    "The Moon's gravity stretches the oceans into two bulges, and Earth spins through them, giving most coasts two high tides a day.",
    "So no Moon, no tides, right? Wrong. The Sun pulls tides too.",
    "The Sun is far bigger, but so much farther away that its tide is only about forty-six percent of the Moon's.",
    "So the biggest tides shrink to roughly a third, and high tide starts following the Sun instead of the Moon.",
    "The shore still breathes, just quietly, and everything that times its life by the tide feels the missing rhythm.",
    "Corals on the Great Barrier Reef spawn together on moonlit nights, reading moonlight like a calendar.",
    "Dung beetles steer by moonlight, and baby sea turtles crawl toward the brightest horizon, the moonlit sea.",
    "One dark week wouldn't wipe them out, but cues they'd trusted for millions of years would simply not arrive.",
    "And our own calendar loses its oldest page. No phases, no crescent to sight, no eclipses that week.",
    "But here's what doesn't happen. Earth doesn't flip, and the seasons don't break.",
    "The Moon does steady our tilt, but over millions of years, not seven days. This week, summer still comes on time.",
    "Then, on night eight, it returns, and moonlight and the old tidal rhythm quietly switch back on.",
    "Seven nights was enough to notice its three quiet jobs: our night light, our ocean clock, and our sky calendar.",
    "So tonight, look up. It's still there, doing all three.",
]

# Named sync anchors: name -> (line_no 1-based, word, occurrence_in_line).
# Task-critical sync words: gone seven second darkest tenth stars ocean
# bulges wrong fortySix third corals beetles calendar16 flip millions18
# returns three. Build fails loudly if an anchor word is not in its line.
ANCHORS = {
    "tonight1": (1, "tonight", 1), "look1": (1, "look", 1), "gone": (1, "gone", 1),
    "explosion": (2, "explosion", 1), "crash": (2, "crash", 1),
    "seven": (2, "seven", 1), "nights2": (2, "nights", 1), "simply": (2, "simply", 1),
    "second": (3, "second", 1), "light3": (3, "light", 1), "way": (3, "way", 1),
    "darkest": (4, "darkest", 1), "seen": (4, "seen", 1),
    "whisper": (5, "whisper", 1), "tenth": (5, "tenth", 1), "lux": (5, "lux", 1),
    "lose": (5, "lose", 1), "black": (5, "black", 1),
    "opposite": (6, "opposite", 1), "stars": (6, "stars", 1),
    "suddenly": (6, "suddenly", 1), "appear": (6, "appear", 1),
    "weirdest": (7, "weirdest", 1), "sky7": (7, "sky", 1), "ocean": (7, "ocean", 1),
    "gravity": (8, "gravity", 1), "stretches": (8, "stretches", 1),
    "bulges": (8, "bulges", 1), "spins": (8, "spins", 1),
    "coasts": (8, "coasts", 1), "high8": (8, "high", 1), "day8": (8, "day", 1),
    "wrong": (9, "wrong", 1), "sun9": (9, "sun", 1), "pulls": (9, "pulls", 1),
    "bigger": (10, "bigger", 1), "farther": (10, "farther", 1),
    "fortySix": (10, "forty-six", 1), "percent": (10, "percent", 1),
    "biggest": (11, "biggest", 1), "third": (11, "third", 1),
    "following": (11, "following", 1), "sun11": (11, "sun", 1),
    "breathes": (12, "breathes", 1), "quietly12": (12, "quietly", 1),
    "rhythm12": (12, "rhythm", 1),
    "corals": (13, "corals", 1), "spawn": (13, "spawn", 1),
    "together": (13, "together", 1), "calendar13": (13, "calendar", 1),
    "beetles": (14, "beetles", 1), "steer": (14, "steer", 1),
    "turtles": (14, "turtles", 1), "brightest": (14, "brightest", 1),
    "sea14": (14, "sea", 1),
    "wipe": (15, "wipe", 1), "millions15": (15, "millions", 1),
    "arrive": (15, "arrive", 1),
    "calendar16": (16, "calendar", 1), "phases": (16, "phases", 1),
    "crescent": (16, "crescent", 1), "eclipses": (16, "eclipses", 1),
    "flip": (17, "flip", 1), "seasons": (17, "seasons", 1),
    "break17": (17, "break", 1),
    "steady": (18, "steady", 1), "tilt": (18, "tilt", 1),
    "millions18": (18, "millions", 1), "summer": (18, "summer", 1),
    "eight": (19, "eight", 1), "returns": (19, "returns", 1),
    "moonlight19": (19, "moonlight", 1), "tidal19": (19, "tidal", 1),
    "switch19": (19, "switch", 1),
    "seven20": (20, "seven", 1), "three": (20, "three", 1),
    "jobs": (20, "jobs", 1), "night20": (20, "night", 1),
    "ocean20": (20, "ocean", 1), "calendar20": (20, "calendar", 1),
    "tonight21": (21, "tonight", 1), "still21": (21, "still", 1),
    "three21": (21, "three", 1),
}


def norm(tok):
    return re.sub(r"[^a-z0-9-]", "", tok.lower()).strip("-")


def line_tokens():
    """[(line_idx0, token)] for whole script + per-line token lists."""
    per_line = [[norm(t) for t in ln.replace("...", " ").split()] for ln in LINES]
    flat = [(i, t) for i, toks in enumerate(per_line) for t in toks]
    return per_line, flat


def align(words):
    """Map each script token -> start time via SequenceMatcher alignment
    against whisper tokens. Unmatched tokens interpolate between neighbours.
    Handles whisper splitting 'forty-six' -> 'forty','six' or '46'."""
    _, flat = line_tokens()
    script = [t for _, t in flat]
    # expand script compound numbers so either whisper form can match
    heard = [norm(w["word"]) for w in words]
    heard = [h for h in heard if h]
    starts = [w["start"] for w, h in zip(words, [norm(w["word"]) for w in words]) if h]
    sm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
    times = [None] * len(script)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                times[i1 + k] = starts[j1 + k]
        elif tag == "replace" and i2 > i1 and j2 > j1:
            # e.g. forty-six <-> 46 / forty six: spread over the heard span
            t0, t1 = starts[j1], starts[j2 - 1]
            for k in range(i2 - i1):
                times[i1 + k] = t0 + (t1 - t0) * (k / max(1, i2 - i1))
    # interpolate gaps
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
    # per-line start/end + anchor resolution (validated against LINES)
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


def dummy_words(dur_voice=133.5):
    """Fake timing for structure validation only (no whisper needed).
    Words spread proportional to length + sentence pauses."""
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


CAP_FIX = {"forty-six": "46", "twenty-three": "23", "seven": "7",
           "eight": "8", "three": "3"}


def build_captions(words, dur):
    """~6-word chunks, break on sentence end; digits for spoken numbers."""
    caps, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 6 or w["word"].rstrip().endswith((".", "?", "!")):
            caps.append(cur)
            cur = []
    if cur:
        caps.append(cur)
    out = []
    for grp in caps:
        text = " ".join(CAP_FIX.get(norm(x["word"]), x["word"].strip())
                        for x in grp)
        out.append({"t": round(grp[0]["start"], 3),
                    "end": round(min(dur, grp[-1]["end"] + 0.25), 3),
                    "text": text})
    return out


def ffprobe_duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True)
    return float(out.strip())

# ---------------------------------------------------------------- SVG art
# Flat-vector, gradients + glow discs (no blur filters: capture cost).
# Hero zone x>=480; Toki occupies left <=400px. All ids unique.
import math, random


def stars(seed, n, ymax=880, rmax=3.2, color="#FFF3D6"):
    rng = random.Random(seed)
    out = []
    for _ in range(n):
        x, y = rng.uniform(0, 1920), rng.uniform(0, ymax)
        r = rng.uniform(0.8, rmax)
        op = rng.uniform(0.35, 1.0)
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" '
                   f'fill="{color}" opacity="{op:.2f}"/>')
    return "".join(out)


def moon(cx, cy, r, gid="moonG", craters=True):
    cr = ""
    if craters:
        for dx, dy, rr in [(-.38, -.28, .16), (.30, -.42, .11), (.42, .18, .14),
                           (-.15, .38, .12), (.05, -.05, .09), (-.55, .15, .08)]:
            cr += (f'<circle cx="{cx+dx*r:.0f}" cy="{cy+dy*r:.0f}" r="{rr*r:.0f}" '
                   f'fill="#D8C9A3" opacity=".55"/>'
                   f'<circle cx="{cx+dx*r-rr*r*.25:.0f}" cy="{cy+dy*r-rr*r*.25:.0f}" '
                   f'r="{rr*r:.0f}" fill="#EFE3C2" opacity=".5"/>')
    return (f'<circle cx="{cx}" cy="{cy}" r="{r*1.55:.0f}" fill="url(#glowG)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})" '
            f'stroke="#2E2240" stroke-width="{max(4, r*0.035):.0f}"/>'
            f'{cr}'
            f'<path d="M{cx-r*0.72:.0f},{cy-r*0.7:.0f} A{r},{r} 0 0 1 '
            f'{cx+r*0.55:.0f},{cy-r*0.84:.0f}" fill="none" stroke="#FFFDF4" '
            f'stroke-width="{max(4, r*0.05):.0f}" stroke-linecap="round" opacity=".8"/>')


def earth(cx, cy, r, cont_id=None):
    cont = (f'<path d="M{cx-r*.62:.0f},{cy-r*.45:.0f} q{r*.35:.0f},{-r*.3:.0f} '
            f'{r*.62:.0f},{-r*.12:.0f} q{r*.1:.0f},{r*.34:.0f} {-r*.18:.0f},{r*.5:.0f} '
            f'q{-r*.42:.0f},{r*.18:.0f} {-r*.55:.0f},{-r*.22:.0f} '
            f'q{-r*.12:.0f},{-r*.4:.0f} {r*.11:.0f},{-r*.66:.0f}Z" fill="#57C878"/>'
            f'<path d="M{cx+r*.18:.0f},{cy+r*.28:.0f} q{r*.4:.0f},{-r*.12:.0f} '
            f'{r*.48:.0f},{r*.2:.0f} q{-r*.05:.0f},{r*.38:.0f} {-r*.42:.0f},{r*.34:.0f} '
            f'q{-r*.3:.0f},{-r*.2:.0f} {-r*.06:.0f},{-r*.54:.0f}Z" fill="#3E9E5C"/>'
            f'<path d="M{cx-r*.3:.0f},{cy+r*.55:.0f} q{r*.3:.0f},{-r*.18:.0f} '
            f'{r*.44:.0f},{r*.06:.0f} q{-r*.14:.0f},{r*.3:.0f} {-r*.44:.0f},{r*.2:.0f} '
            f'q{-r*.22:.0f},{-r*.12:.0f} 0,{-r*.26:.0f}Z" fill="#57C878"/>')
    if cont_id:
        cont = f'<g id="{cont_id}">{cont}</g>'
    return (f'<circle cx="{cx}" cy="{cy}" r="{r*1.28:.0f}" fill="url(#earthGlowG)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#earthG)" '
            f'stroke="#2E2240" stroke-width="8"/>'
            f'<clipPath id="clip-{cont_id or cx}"><circle cx="{cx}" cy="{cy}" r="{r-4}"/></clipPath>'
            f'<g clip-path="url(#clip-{cont_id or cx})">{cont}'
            f'<ellipse cx="{cx-r*.35:.0f}" cy="{cy-r*.55:.0f}" rx="{r*.55:.0f}" '
            f'ry="{r*.3:.0f}" fill="#FFFFFF" opacity=".18"/></g>')


def sun(cx, cy, r, rays=12):
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r*1.7:.0f}" fill="url(#sunGlowG)"/>']
    for i in range(rays):
        a = i / rays * 2 * math.pi
        x1, y1 = cx + math.cos(a) * r * 1.18, cy + math.sin(a) * r * 1.18
        x2, y2 = cx + math.cos(a) * r * 1.5, cy + math.sin(a) * r * 1.5
        out.append(f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" '
                   f'stroke="#FFC24B" stroke-width="{max(6, r*0.09):.0f}" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#sunG)" '
               f'stroke="#2E2240" stroke-width="7"/>')
    return "".join(out)


def lbl(x, y, text, cls="t-med", anchor="middle", gid=None, op=0, fill=None):
    idattr = f' id="{gid}"' if gid else ""
    fillattr = f' fill="{fill}"' if fill else ""
    return (f'<text{idattr} class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}" '
            f'opacity="{op}"{fillattr}>{text}</text>')


def leader(x1, y1, x2, y2, gid=None, op=0, color="#FFF6E9"):
    idattr = f' id="{gid}"' if gid else ""
    return (f'<g{idattr} opacity="{op}"><path d="M{x1},{y1} L{x2},{y2}" '
            f'stroke="{color}" stroke-width="5" stroke-dasharray="2 12" '
            f'stroke-linecap="round"/><circle cx="{x1}" cy="{y1}" r="9" fill="{color}"/></g>')


def hills(color="#1B1233", y=900):
    return (f'<path d="M0,{y+60} Q420,{y-70} 900,{y+10} T1920,{y-30} '
            f'V1080 H0Z" fill="{color}"/>'
            f'<path d="M0,{y+130} Q560,{y+40} 1150,{y+100} T1920,{y+70} '
            f'V1080 H0Z" fill="#120B26"/>')


def scene(n, inner):
    return (f'<div class="scene" id="s{n:02d}">'
            f'<svg viewBox="0 0 1920 1080">{inner}</svg></div>')


def bg_html():
    # Global night sky + parallax star layers + Milky Way (revealed S06).
    mw = "".join(
        f'<ellipse cx="{300+i*150}" cy="{820-i*72}" rx="230" ry="86" '
        f'fill="url(#nebG)" transform="rotate(-26 {300+i*150} {820-i*72})"/>'
        for i in range(11))
    return f'''<div id="bg"><svg viewBox="0 0 1920 1080">
<rect width="1920" height="1080" fill="url(#skyG)"/>
<ellipse cx="420" cy="240" rx="560" ry="280" fill="url(#nebG)"/>
<ellipse cx="1560" cy="620" rx="520" ry="300" fill="url(#neb2G)"/>
<g id="stars-far">{stars(11, 150, rmax=2.0)}</g>
<g id="stars-mid">{stars(23, 110, rmax=2.8)}</g>
<g id="milkyway" opacity="0">{mw}{stars(37, 260, ymax=760, rmax=1.8, color="#EAF2FF")}</g>
<g id="stars-extra" opacity="0">{stars(53, 340, ymax=900, rmax=3.4)}</g>
<g id="stars-near">{stars(71, 55, rmax=4.2)}</g>
</svg></div><div id="bg-dim"></div>'''


def street(x0, lit):
    """Same street, two states (S04 split). lit=moonlit / dark."""
    sky = "#2A3A6E" if lit else "#0A0E24"
    house = "#3D4E8A" if lit else "#141A38"
    roof = "#2E2240" if lit else "#0C1028"
    win = "#FFE9A8" if lit else "#3A4468"
    ground = "#4A5DA8" if lit else "#0E1330"
    out = [f'<rect x="{x0}" y="150" width="640" height="780" fill="{sky}"/>']
    if lit:
        out.append(moon(x0 + 500, 300, 78))
    for i, (hx, hw, hh) in enumerate([(30, 170, 300), (230, 200, 380), (460, 160, 270)]):
        hy = 800 - hh
        out.append(f'<rect x="{x0+hx}" y="{hy}" width="{hw}" height="{hh}" fill="{house}"/>'
                   f'<path d="M{x0+hx-16},{hy} L{x0+hx+hw//2},{hy-86} L{x0+hx+hw+16},{hy}Z" fill="{roof}"/>')
        for wy in range(hy + 56, 760, 96):
            for wx in (hx + 34, hx + hw - 74):
                out.append(f'<rect x="{x0+wx}" y="{wy}" width="42" height="56" rx="6" fill="{win}"/>')
    # street lamp (stays on in both: ground still goes black without Moon)
    lx = x0 + 320
    out.append(f'<rect x="{lx-6}" y="560" width="12" height="300" fill="#1B1233"/>'
               f'<circle cx="{lx}" cy="540" r="86" fill="url(#lampG)"/>'
               f'<circle cx="{lx}" cy="540" r="24" fill="#FFE9A8" stroke="#2E2240" stroke-width="5"/>')
    out.append(f'<rect x="{x0}" y="800" width="640" height="130" fill="{ground}"/>'
               f'<path d="M{x0+40},880 H{x0+600}" stroke="#FFF6E9" stroke-width="7" '
               f'stroke-dasharray="46 38" opacity="{0.55 if lit else 0.14}"/>')
    return "".join(out)


def scenes_01_06():
    s = []
    # S01 hook: Moon hero frame-right, blink-out on "gone"
    s.append(scene(1,
        f'<g id="s01-beam" opacity="0"><polygon points="392,668 1010,250 1130,560" '
        f'fill="url(#beamG)"/></g>'
        f'<g id="s01-moon">{moon(1280, 430, 295)}</g>'
        f'<circle id="s01-dashed" cx="1280" cy="430" r="295" fill="none" '
        f'stroke="#FFF6E9" stroke-width="7" stroke-dasharray="26 24" opacity="0"/>'
        + hills()))
    # S02 seven-night calendar strip, cells darken one by one
    cells = ""
    for i in range(7):
        x = 520 + i * 188
        cells += (f'<g class="cal-cell"><rect x="{x}" y="470" width="168" height="300" '
                  f'rx="24" fill="#FFF6E9" stroke="#2E2240" stroke-width="7"/>'
                  f'<rect x="{x}" y="470" width="168" height="64" rx="24" fill="#F04E3E"/>'
                  f'<text class="t-small" x="{x+84}" y="516" text-anchor="middle">NIGHT {i+1}</text>'
                  f'<circle cx="{x+84}" cy="640" r="52" fill="url(#moonG)" stroke="#2E2240" stroke-width="5"/>'
                  f'<circle cx="{x+66}" cy="622" r="11" fill="#D8C9A3" opacity=".6"/>'
                  f'<rect class="cal-dark" x="{x}" y="470" width="168" height="300" rx="24" '
                  f'fill="#0B0F2A" opacity="0"/>'
                  f'<text class="cal-x t-big" x="{x+84}" y="672" text-anchor="middle" opacity="0">✕</text></g>')
    s.append(scene(2,
        f'<circle id="s02-dashed" cx="1280" cy="300" r="150" fill="none" '
        f'stroke="#FFF6E9" stroke-width="6" stroke-dasharray="22 20" opacity="0"/>'
        + lbl(1280, 150, "SEVEN NIGHTS. NO MOON.", "t-title", gid="s02-title")
        + cells + hills(y=930)))
    # S03 light travel: Moon -> Earth, 1.3 s counter
    photons = "".join(
        f'<circle class="photon" cx="{700+i*36}" cy="{330+i*13}" r="13" fill="#FFE9A8"/>'
        for i in range(5))
    s.append(scene(3,
        f'<g id="s03-moon">{moon(660, 320, 120)}</g>'
        f'<g id="s03-earth">{earth(1520, 640, 175, "s03-cont")}</g>'
        f'<path id="s03-beam" d="M790,370 L1380,580" stroke="#FFE9A8" stroke-width="16" '
        f'stroke-linecap="round" stroke-dasharray="4 34" opacity="0"/>'
        f'<g id="s03-photons" opacity="0">{photons}</g>'
        + leader(1050, 470, 1050, 300, "s03-leader")
        + lbl(1050, 262, "384,400 km", "t-med", gid="s03-dist")
        + lbl(1050, 800, "light already on its way…", "t-med", gid="s03-note")
        + f'<g id="s03-chip" opacity="0"><rect x="920" y="120" width="300" height="130" rx="30" '
          f'fill="#FFF6E9" stroke="#2E2240" stroke-width="7"/>'
          f'<text id="s03-count" class="t-chip" x="1070" y="208" text-anchor="middle">0.0 s</text></g>'
        + f'<rect id="s03-dark" width="1920" height="1080" fill="#05071A" opacity="0"/>'))
    # S04 split street
    s.append(scene(4,
        f'<g id="s04-left">{street(480, True)}</g>'
        f'<g id="s04-right">{street(1160, False)}</g>'
        f'<rect x="1120" y="150" width="10" height="780" fill="#FFF6E9"/>'
        f'<rect id="s04-darken" x="1160" y="150" width="640" height="780" fill="#02030F" opacity="0"/>'
        + lbl(800, 116, "MOONLIT", "t-med", gid="s04-lbl-l")
        + lbl(1480, 116, "MOONLESS", "t-med", gid="s04-lbl-r")
        + lbl(1160, 1006, "the darkest night most of us have seen", "t-med", gid="s04-note")))
    # S05 lux bars (relative sunlight bar, NO unsourced sunlight number)
    s.append(scene(5,
        f'<rect x="560" y="840" width="1240" height="16" fill="#FFF6E9" opacity=".7"/>'
        f'<rect id="s05-sunbar" class="bar" x="700" y="220" width="300" height="620" rx="22" '
        f'fill="url(#amberG)" stroke="#2E2240" stroke-width="7"/>'
        f'<g id="s05-sunicon">{sun(850, 150, 58)}</g>'
        + lbl(850, 920, "SUNLIGHT", "t-med", gid="s05-lbl-sun")
        + f'<rect id="s05-moonbar" class="bar" x="1250" y="812" width="300" height="28" rx="12" '
          f'fill="url(#moonBarG)" stroke="#2E2240" stroke-width="6"/>'
        + f'<g id="s05-moonicon" opacity="0">{moon(1400, 700, 62)}</g>'
        + leader(1400, 812, 1400, 640, "s05-leader")
        + lbl(1400, 600, "FULL MOON ≈ 0.1 lux", "t-med", gid="s05-lbl-moon")
        + lbl(1400, 920, "a whisper of light", "t-small", gid="s05-lbl-whisper")
        + f'<rect id="s05-ground" x="480" y="856" width="1360" height="150" fill="#05071A" opacity="0"/>'
        + lbl(1160, 140, "…and then: almost black", "t-med", gid="s05-note")))
    # S06 star field reveal (bg layers do the work; foreground hill/pines)
    pines = ""
    for px, ph in [(560, 210), (700, 300), (1620, 260), (1760, 190), (1480, 160)]:
        pines += (f'<path d="M{px},{1010-ph} L{px-64},1010 L{px+64},1010Z" fill="#0E0A1E"/>'
                  f'<path d="M{px},{950-ph} L{px-48},{1010-ph//3} L{px+48},{1010-ph//3}Z" fill="#14102E"/>')
    s.append(scene(6,
        hills(y=880) + pines
        + lbl(1180, 150, "the sky does the opposite", "t-title", gid="s06-title")
        + lbl(1180, 230, "faint stars suddenly appear", "t-med", gid="s06-sub")))
    return s


def scenes_07_12():
    s = []
    # S07 sky -> ocean -> Earth, bulges form on "ocean"
    waves = "".join(
        f'<path d="M{430+i*40},{880+(i%3)*44} q90,-46 180,0 t180,0 t180,0 t180,0 '
        f't180,0 t180,0" fill="none" stroke="#2E9E8F" stroke-width="13" '
        f'stroke-linecap="round" opacity="{0.85-i*0.16:.2f}"/>' for i in range(4))
    s.append(scene(7,
        f'<g id="s07-waves">{waves}</g>'
        f'<ellipse id="s07-bulge" cx="1180" cy="470" rx="470" ry="300" fill="url(#oceanG)" opacity="0"/>'
        f'<g id="s07-earth">{earth(1180, 470, 275, "s07-cont")}</g>'
        + lbl(1180, 140, "not the sky… the OCEAN", "t-title", gid="s07-title")))
    # S08 mechanism: two bulges, Earth spins through them, coast marker
    arrows = ""
    for dy in (-150, 0, 150):
        arrows += (f'<path d="M1580,{430+dy} L1420,{470+dy//2}" stroke="#FFE9A8" '
                   f'stroke-width="11" stroke-linecap="round" stroke-dasharray="3 26"/>'
                   f'<path d="M1420,{470+dy//2} l44,-16 l-8,34Z" fill="#FFE9A8"/>')
    s.append(scene(8,
        f'<ellipse id="s08-bulge" cx="1120" cy="500" rx="500" ry="315" fill="url(#oceanG)"/>'
        f'<ellipse cx="1120" cy="500" rx="500" ry="315" fill="none" stroke="#7FD8C7" '
        f'stroke-width="6" stroke-dasharray="16 18" opacity=".8"/>'
        f'<g id="s08-earth">{earth(1120, 500, 275, "s08-cont")}</g>'
        f'<g id="s08-spin"><circle id="s08-marker" cx="1395" cy="500" r="26" '
        f'fill="#F04E3E" stroke="#FFF6E9" stroke-width="7"/></g>'
        f'<g id="s08-moon">{moon(1700, 430, 105)}</g>'
        f'<g id="s08-arrows" opacity="0">{arrows}</g>'
        + leader(640, 430, 640, 250, "s08-leader-l")
        + lbl(640, 212, "tidal bulge", "t-med", gid="s08-lbl-l")
        + leader(1600, 560, 1600, 760, "s08-leader-r")
        + lbl(1600, 816, "tidal bulge", "t-med", gid="s08-lbl-r")
        + lbl(1120, 130, "Earth spins through the bulges", "t-med", gid="s08-title")
        + f'<g id="s08-high" opacity="0"><rect x="880" y="856" width="480" height="104" rx="28" '
          f'fill="#F04E3E" stroke="#2E2240" stroke-width="7"/>'
          f'<text class="t-chip2" x="1120" y="926" text-anchor="middle">HIGH TIDE ×2 / DAY</text></g>'))
    # S09 misconception flip: no Moon -> Sun still pulls, smaller bulges
    sun_arrows = ""
    for dy in (-170, 0, 170):
        sun_arrows += (f'<path d="M760,{500+dy} L920,{500+dy//2}" stroke="#FFC24B" '
                       f'stroke-width="12" stroke-linecap="round" stroke-dasharray="3 26"/>'
                       f'<path d="M920,{500+dy//2} l-44,-16 l8,34Z" fill="#FFC24B"/>')
    s.append(scene(9,
        f'<g id="s09-sun" opacity="0">{sun(640, 500, 130)}</g>'
        f'<g id="s09-arrows" opacity="0">{sun_arrows}</g>'
        f'<ellipse id="s09-bulge" cx="1280" cy="500" rx="470" ry="300" fill="url(#oceanG)"/>'
        f'<g id="s09-earth">{earth(1280, 500, 260, "s09-cont")}</g>'
        f'<g id="s09-moonx">{moon(1700, 250, 84)}'
        f'<g id="s09-x" opacity="0" stroke="#F04E3E" stroke-width="20" stroke-linecap="round">'
        f'<path d="M1628,178 L1772,322 M1772,178 L1628,322"/></g></g>'
        + lbl(1280, 130, "no Moon, no tides… right?", "t-title", gid="s09-title")
        + f'<text id="s09-wrong" class="t-stamp" x="1280" y="900" text-anchor="middle" '
          f'opacity="0" transform="rotate(-7 1280 860)">WRONG!</text>'
        + lbl(1280, 990, "the Sun pulls tides too", "t-med", gid="s09-note")))
    # S10 bars 100 vs 46 (label: of the Moon's tide) + distance labels
    s.append(scene(10,
        f'<rect x="560" y="820" width="1240" height="16" fill="#FFF6E9" opacity=".7"/>'
        f'<rect id="s10-moonbar" class="bar" x="720" y="240" width="320" height="580" rx="24" '
        f'fill="url(#moonBarG)" stroke="#2E2240" stroke-width="7"/>'
        f'<rect id="s10-sunbar" class="bar" x="1280" y="820" width="320" height="0" rx="24" '
        f'fill="url(#amberG)" stroke="#2E2240" stroke-width="7"/>'
        f'<g id="s10-moonicon">{moon(880, 150, 66)}</g>'
        f'<g id="s10-sunicon">{sun(1440, 150, 76)}</g>'
        + f'<text id="s10-moonval" class="t-big" x="880" y="360" text-anchor="middle" opacity="0">100</text>'
        + f'<text id="s10-sunval" class="t-big" x="1440" y="700" text-anchor="middle" opacity="0">0%</text>'
        + lbl(880, 896, "MOON'S TIDE", "t-med", gid="s10-lbl-moon", op=1)
        + lbl(880, 952, "384,400 km away", "t-small", gid="s10-dist-moon")
        + lbl(1440, 896, "SUN'S TIDE", "t-med", gid="s10-lbl-sun", op=1)
        + lbl(1440, 952, "far bigger… ≈390× farther", "t-small", gid="s10-dist-sun")
        + lbl(1160, 120, "46% of the Moon's tide", "t-title", gid="s10-title")))
    # S11 tide gauge 146 -> 46 (≈1/3 of biggest) + Sun clock
    marks = ""
    for v in (146, 120, 100, 80, 60, 46, 20):
        y = 840 - v * 4.1
        marks += (f'<path d="M700,{y:.0f} H790" stroke="#FFF6E9" stroke-width="6"/>'
                  f'<text class="t-small" x="672" y="{y+12:.0f}" text-anchor="end">{v}</text>')
    clock_ticks = ""
    for i in range(12):
        a = i / 12 * 2 * math.pi
        clock_ticks += (f'<line x1="{1480+math.sin(a)*196:.0f}" y1="{500-math.cos(a)*196:.0f}" '
                        f'x2="{1480+math.sin(a)*222:.0f}" y2="{500-math.cos(a)*222:.0f}" '
                        f'stroke="#2E2240" stroke-width="9" stroke-linecap="round"/>')
    s.append(scene(11,
        f'<rect x="700" y="180" width="240" height="680" rx="26" fill="#241736" '
        f'stroke="#FFF6E9" stroke-width="7"/>'
        f'<rect id="s11-water" x="712" y="242" width="216" height="606" rx="18" fill="url(#oceanG)"/>'
        + marks
        + f'<path id="s11-spring" d="M660,242 H980" stroke="#F04E3E" stroke-width="8" stroke-dasharray="18 14"/>'
        + lbl(1000, 256, "biggest tide = 146", "t-small", anchor="start", gid="s11-lbl-spring")
        + f'<path id="s11-new" d="M660,651 H980" stroke="#FFC24B" stroke-width="8" '
          f'stroke-dasharray="18 14" opacity="0"/>'
        + lbl(1000, 666, "now = 46", "t-small", anchor="start", gid="s11-lbl-new")
        + lbl(820, 140, "TIDE GAUGE", "t-med", gid="s11-title", op=1)
        + f'<g id="s11-clock" opacity="0"><circle cx="1480" cy="500" r="248" fill="#FFF6E9" '
          f'stroke="#2E2240" stroke-width="10"/>{clock_ticks}'
          f'<g id="s11-hand"><path d="M1480,500 L1480,320" stroke="#F04E3E" stroke-width="20" '
          f'stroke-linecap="round"/></g>'
          f'<circle cx="1480" cy="500" r="26" fill="#2E2240"/>'
          f'<text class="t-small" x="1480" y="300" text-anchor="middle">NOON</text>'
          f'<text class="t-small" x="1480" y="730" text-anchor="middle">MIDNIGHT</text></g>'
        + f'<g id="s11-sunicon" opacity="0">{sun(1480, 150, 62)}</g>'
        + lbl(1160, 972, "≈ 1/3 of the biggest tide — now following the Sun",
              "t-med", gid="s11-note")))
    # S12 intertidal shore: small breathing band, crab + pools
    s.append(scene(12,
        f'<rect x="480" y="640" width="1360" height="440" fill="url(#seaFloorG)"/>'
        f'<rect id="s12-water" x="480" y="560" width="1360" height="180" fill="url(#oceanG)" opacity=".88"/>'
        f'<path d="M480,560 Q700,516 920,560 T1360,560 T1840,560" fill="none" '
        f'stroke="#BFF3E6" stroke-width="12" stroke-linecap="round" id="s12-surface"/>'
        f'<path d="M560,1080 L700,760 L980,820 L1080,1080Z" fill="#3A2A52"/>'
        f'<path d="M1180,1080 L1330,800 L1620,860 L1740,1080Z" fill="#2E2240"/>'
        f'<ellipse cx="880" cy="930" rx="170" ry="52" fill="#2E9E8F" opacity=".85"/>'
        f'<ellipse cx="1460" cy="960" rx="200" ry="58" fill="#2E9E8F" opacity=".8"/>'
        # crab
        f'<g id="s12-crab"><ellipse cx="880" cy="880" rx="86" ry="52" fill="#F04E3E" '
        f'stroke="#2E2240" stroke-width="6"/>'
        f'<circle cx="848" cy="828" r="15" fill="#FFF6E9"/><circle cx="912" cy="828" r="15" fill="#FFF6E9"/>'
        f'<circle cx="848" cy="830" r="7" fill="#14102A"/><circle cx="912" cy="830" r="7" fill="#14102A"/>'
        f'<circle cx="772" cy="850" r="34" fill="#F04E3E" stroke="#2E2240" stroke-width="6"/>'
        f'<circle cx="988" cy="850" r="34" fill="#F04E3E" stroke="#2E2240" stroke-width="6"/>'
        f'<path d="M810,916 l-64,34 M950,916 l64,34" stroke="#F04E3E" stroke-width="15" stroke-linecap="round"/></g>'
        # starfish
        f'<path id="s12-star" d="M1460,880 l26,58 62,6 -46,42 14,62 -56,-32 -56,32 14,-62 -46,-42 62,-6Z" '
        f'fill="#FF9F43" stroke="#2E2240" stroke-width="6"/>'
        f'<g id="s12-bracket" opacity="0"><path d="M1760,520 V640 M1728,520 H1792 M1728,640 H1792" '
        f'stroke="#FFC24B" stroke-width="9" fill="none" stroke-linecap="round"/></g>'
        + lbl(1620, 470, "small rhythm", "t-small", gid="s12-lbl-band")
        + lbl(1160, 150, "the shore still breathes… quietly", "t-title", gid="s12-title")))
    return s


def coral(x, y, h, color, w=26):
    return (f'<path d="M{x},{y} V{y-h} M{x},{y-h*0.55:.0f} q{-w*1.6:.0f},{-h*0.2:.0f} '
            f'{-w*1.7:.0f},{-h*0.45:.0f} M{x},{y-h*0.7:.0f} q{w*1.6:.0f},{-h*0.18:.0f} '
            f'{w*1.8:.0f},{-h*0.42:.0f}" fill="none" stroke="{color}" '
            f'stroke-width="{w}" stroke-linecap="round"/>')


def beetle(cx, cy, scale=1.0):
    return (f'<g transform="translate({cx} {cy}) scale({scale})">'
            f'<ellipse cx="0" cy="0" rx="86" ry="62" fill="#2E2240"/>'
            f'<ellipse cx="-18" cy="-16" rx="52" ry="34" fill="#4A3560"/>'
            f'<path d="M-80,0 H70" stroke="#17102B" stroke-width="8"/>'
            f'<circle cx="92" cy="0" r="34" fill="#241736"/>'
            f'<path d="M112,-22 q44,-34 74,-30 M112,22 q44,34 74,30" fill="none" '
            f'stroke="#241736" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M-50,52 l-34,44 M0,60 l-8,50 M52,50 l30,42 '
            f'M-50,-52 l-34,-44 M0,-60 l-8,-50 M52,-50 l30,-42" '
            f'stroke="#241736" stroke-width="13" stroke-linecap="round"/></g>')


def turtle(cx, cy, scale=1.0, flip=1):
    return (f'<g transform="translate({cx} {cy}) scale({flip*scale} {scale})">'
            f'<ellipse cx="0" cy="0" rx="96" ry="70" fill="#3E7D5C" stroke="#2E2240" stroke-width="7"/>'
            f'<path d="M-60,-34 q60,-40 120,0 M-70,22 q70,36 140,0 M0,-66 V62" fill="none" '
            f'stroke="#2E5C42" stroke-width="9"/>'
            f'<circle cx="118" cy="-8" r="36" fill="#57A878" stroke="#2E2240" stroke-width="6"/>'
            f'<circle cx="130" cy="-18" r="8" fill="#14102A"/>'
            f'<ellipse cx="-62" cy="66" rx="42" ry="20" fill="#57A878" transform="rotate(28 -62 66)"/>'
            f'<ellipse cx="58" cy="66" rx="42" ry="20" fill="#57A878" transform="rotate(-28 58 66)"/></g>')


def scenes_13_21():
    s = []
    # S13 coral spawn (Toki absent S13-S16)
    eggs = ""
    rng = random.Random(99)
    for i in range(46):
        ex, ey = rng.uniform(560, 1780), rng.uniform(700, 960)
        eggs += (f'<circle class="egg" cx="{ex:.0f}" cy="{ey:.0f}" '
                 f'r="{rng.uniform(9, 17):.0f}" fill="#FFD9EC" opacity=".92"/>')
    corals = (coral(700, 1010, 330, "#FF7A9E", 30) + coral(940, 1030, 430, "#FF9F43", 34)
              + coral(1200, 1010, 360, "#C77DFF", 30) + coral(1460, 1030, 460, "#FF7A9E", 34)
              + coral(1680, 1010, 300, "#4FB3E8", 28))
    s.append(scene(13,
        f'<rect x="430" y="330" width="1450" height="750" fill="url(#reefG)" opacity=".55"/>'
        f'<g id="s13-moon">{moon(1660, 215, 82)}</g>'
        f'<path id="s13-cue" d="M1600,300 Q1400,470 1280,640" fill="none" stroke="#FFE9A8" '
        f'stroke-width="10" stroke-dasharray="3 28" stroke-linecap="round" opacity="0"/>'
        + corals
        + f'<g id="s13-eggs" opacity="0">{eggs}</g>'
        + lbl(1050, 150, "Great Barrier Reef corals", "t-title", gid="s13-title")
        + lbl(1050, 232, "130+ species spawn together", "t-med", gid="s13-sub")
        + lbl(1050, 1016, "moonlight = their calendar", "t-med", gid="s13-note")))
    # S14 beetle panel -> turtle panel (sequential, PLAN decision)
    s.append(scene(14,
        f'<g id="s14-beetle"><rect x="560" y="190" width="1180" height="700" rx="44" '
        f'fill="url(#panelG)" stroke="#FFF6E9" stroke-width="7"/>'
        f'<path d="M620,760 H1680" stroke="#8A6B45" stroke-width="16" stroke-linecap="round"/>'
        f'<path id="s14-straight" d="M700,700 H1620" fill="none" stroke="#7FD8C7" '
        f'stroke-width="11" stroke-dasharray="26 20" stroke-linecap="round" opacity="0"/>'
        f'<path id="s14-wobbly" d="M700,700 q160,-130 320,-30 t320,60 t280,-90" fill="none" '
        f'stroke="#F04E3E" stroke-width="9" stroke-dasharray="14 18" opacity="0"/>'
        + beetle(880, 640, 1.15)
        + f'<circle cx="700" cy="660" r="64" fill="#8A6B45" stroke="#2E2240" stroke-width="7"/>'
          f'<circle cx="676" cy="636" r="16" fill="#A9835A"/>'
        + f'<g id="s14-moon">{moon(1580, 330, 74)}</g>'
        + lbl(1150, 300, "dung beetles steer by moonlight", "t-med", gid="s14-lbl-beetle")
        + '</g>'
        f'<g id="s14-turtle" opacity="0"><rect x="560" y="190" width="1180" height="700" rx="44" '
        f'fill="url(#panelG)" stroke="#FFF6E9" stroke-width="7"/>'
        f'<rect x="600" y="560" width="1100" height="290" fill="url(#sandG)"/>'
        f'<rect x="600" y="300" width="1100" height="260" fill="url(#oceanG)"/>'
        f'<path d="M600,560 Q850,516 1150,560 T1700,560" fill="none" stroke="#BFF3E6" stroke-width="13"/>'
        f'<polygon id="s14-reflect" points="1420,320 1500,320 1560,560 1360,560" fill="#FFE9A8" opacity=".5"/>'
        + f'<g id="s14-moon2">{moon(1460, 250, 66)}</g>'
        + turtle(820, 720, 0.85) + turtle(1080, 790, 0.7) + turtle(640, 800, 0.62)
        + f'<path id="s14-arrow" d="M900,660 Q1150,600 1400,580" fill="none" stroke="#FFC24B" '
          f'stroke-width="13" stroke-linecap="round" stroke-dasharray="3 30" opacity="0"/>'
        + lbl(1150, 262, "baby turtles crawl to the brightest horizon", "t-med",
              gid="s14-lbl-turtle")
        + '</g>'))
    # S15 cue missing trio + stopped clock
    panels = ""
    icons = [coral(0, 60, 170, "#FF7A9E", 22), beetle(0, 0, 0.95), turtle(0, 0, 0.85)]
    names = ["CORALS", "BEETLES", "TURTLES"]
    for i in range(3):
        x = 600 + i * 430
        panels += (f'<g class="cue-panel"><rect x="{x-185}" y="360" width="370" height="430" '
                   f'rx="36" fill="url(#panelG)" stroke="#FFF6E9" stroke-width="6"/>'
                   f'<g transform="translate({x} 540)">{icons[i]}</g>'
                   f'<text class="t-med" x="{x}" y="724" text-anchor="middle">{names[i]}</text>'
                   f'<g class="cue-tag" opacity="0"><rect x="{x-150}" y="748" width="300" height="76" '
                   f'rx="22" fill="#F04E3E" stroke="#2E2240" stroke-width="6"/>'
                   f'<text class="t-small" x="{x}" y="798" text-anchor="middle">CUE MISSING</text></g></g>')
    s.append(scene(15,
        f'<circle cx="1150" cy="215" r="105" fill="none" stroke="#FFF6E9" stroke-width="6" '
        f'stroke-dasharray="20 18" opacity=".75"/>'
        f'<g id="s15-clock"><circle cx="1150" cy="215" r="72" fill="#FFF6E9" stroke="#2E2240" stroke-width="8"/>'
        f'<path d="M1150,215 L1150,162 M1150,215 L1192,238" stroke="#2E2240" stroke-width="11" '
        f'stroke-linecap="round"/></g>'
        + panels
        + lbl(1150, 930, "trusted for millions of years… simply not arriving",
              "t-med", gid="s15-note")
        + lbl(1150, 120, "one dark week wouldn't wipe them out", "t-med", gid="s15-title")))
    # S16 phase wheel: 29.5-day ring, 7 blank nights
    ring = ""
    for i in range(30):
        a = i / 30 * 2 * math.pi - math.pi / 2
        x, y = 1120 + math.cos(a) * 345, 520 + math.sin(a) * 345
        blank = 4 <= i < 11                      # the missing week
        if blank:
            ring += (f'<circle class="phase-blank" cx="{x:.0f}" cy="{y:.0f}" r="42" '
                     f'fill="#0B0F2A" stroke="#F04E3E" stroke-width="6" stroke-dasharray="10 9"/>')
        else:
            # shadow offset sweeps across the disc through the cycle
            sh = math.cos(i / 30 * 2 * math.pi) * 34
            ring += (f'<g class="phase-moon"><circle cx="{x:.0f}" cy="{y:.0f}" r="42" '
                     f'fill="url(#moonG)" stroke="#2E2240" stroke-width="4"/>'
                     f'<circle cx="{x+sh:.0f}" cy="{y:.0f}" r="40" fill="#171233" opacity=".88"/></g>')
    s.append(scene(16,
        f'<circle cx="1120" cy="520" r="345" fill="none" stroke="#FFF6E9" stroke-width="5" '
        f'stroke-dasharray="4 16" opacity=".6"/>'
        f'<g id="s16-ring">{ring}</g>'
        + lbl(1120, 500, "29.5", "t-huge", gid="s16-num", op=1)
        + lbl(1120, 572, "day cycle", "t-med", gid="s16-cycle", op=1)
        + leader(1420, 300, 1620, 240, "s16-leader")
        + lbl(1630, 212, "7 nights: BLANK", "t-med", anchor="start", gid="s16-blank-lbl")
        + lbl(1120, 116, "our calendar loses its oldest page", "t-title", gid="s16-title")
        + lbl(700, 972, "no phases", "t-med", gid="s16-phases")
        + lbl(1120, 972, "no crescent", "t-med", gid="s16-crescent")
        + lbl(1540, 972, "no eclipses", "t-med", gid="s16-eclipses")))
    # S17 tilt 23.4 + season wheel + flip ghost crossed
    quad = ""
    seasons = [("SPRING", "#57C878"), ("SUMMER", "#FFC24B"),
               ("AUTUMN", "#FF9F43"), ("WINTER", "#7FD8F7")]
    for i, (name, col) in enumerate(seasons):
        a0 = i * math.pi / 2 - math.pi / 2
        a1 = a0 + math.pi / 2
        x0, y0 = 1520 + math.cos(a0) * 215, 500 + math.sin(a0) * 215
        x1, y1 = 1520 + math.cos(a1) * 215, 500 + math.sin(a1) * 215
        mx, my = 1520 + math.cos(a0 + .78) * 140, 500 + math.sin(a0 + .78) * 140
        quad += (f'<path d="M1520,500 L{x0:.0f},{y0:.0f} A215,215 0 0 1 {x1:.0f},{y1:.0f}Z" '
                 f'fill="{col}" stroke="#2E2240" stroke-width="6"/>'
                 f'<text class="t-season" x="{mx:.0f}" y="{my+12:.0f}" text-anchor="middle">{name}</text>')
    s.append(scene(17,
        f'<g id="s17-ghost" opacity="0"><g transform="translate(760 500) rotate(180) '
        f'translate(-760 -500)">{earth(760, 500, 235, "s17-ghost-cont")}</g>'
        f'<g stroke="#F04E3E" stroke-width="22" stroke-linecap="round">'
        f'<path d="M580,320 L940,680 M940,320 L580,680"/></g></g>'
        f'<g id="s17-earth">{earth(760, 500, 235, "s17-cont")}</g>'
        f'<g id="s17-axis" opacity="0"><path d="M655,180 L865,820" stroke="#FFE9A8" '
        f'stroke-width="9" stroke-dasharray="20 16" stroke-linecap="round"/>'
        f'<path d="M760,500 L760,180" stroke="#FFF6E9" stroke-width="5" stroke-dasharray="6 12"/>'
        f'<path d="M760,300 A200,200 0 0 1 700,306" fill="none" stroke="#FFE9A8" stroke-width="7"/></g>'
        + lbl(560, 230, "23.4°", "t-big", gid="s17-tilt-lbl")
        + leader(640, 280, 690, 340, "s17-leader")
        + f'<g id="s17-wheel" opacity="0">{quad}'
          f'<circle cx="1520" cy="500" r="46" fill="#FFF6E9" stroke="#2E2240" stroke-width="7"/></g>'
        + lbl(1520, 800, "seasons: normal", "t-med", gid="s17-seasons-lbl")
        + lbl(1160, 130, "Earth doesn't flip. Seasons don't break.", "t-title", gid="s17-title")))
    # S18 timescale bar
    s.append(scene(18,
        f'<rect id="s18-bar" class="bar-x" x="540" y="470" width="1260" height="110" rx="26" '
        f'fill="url(#timeG)" stroke="#2E2240" stroke-width="7"/>'
        + lbl(1280, 542, "MILLIONS OF YEARS", "t-big", gid="s18-lbl-myr")
        + f'<rect id="s18-tick" x="540" y="452" width="10" height="146" fill="#F04E3E"/>'
        + f'<g id="s18-callout" opacity="0"><circle cx="700" cy="300" r="118" fill="#FFF6E9" '
          f'stroke="#2E2240" stroke-width="7"/>'
          f'<text class="t-chip" x="700" y="292" text-anchor="middle">7</text>'
          f'<text class="t-small2" x="700" y="348" text-anchor="middle">DAYS</text>'
          f'<path d="M640,400 L556,470" stroke="#FFF6E9" stroke-width="7" stroke-dasharray="3 14" '
          f'stroke-linecap="round"/></g>'
        + f'<g id="s18-sun" opacity="0">{sun(1580, 300, 84)}</g>'
        + lbl(1580, 470, "summer: on time", "t-med", gid="s18-summer-lbl")
        + lbl(1160, 140, "the Moon steadies our tilt — slowly", "t-title", gid="s18-title")
        + lbl(1160, 720, "this week? nothing flips", "t-med", gid="s18-note")))
    # S19 Moon returns, beam + gauge cycles back up
    s.append(scene(19,
        f'<g id="s19-moon" opacity="0">{moon(1080, 430, 265)}</g>'
        f'<circle id="s19-dashed" cx="1080" cy="430" r="265" fill="none" stroke="#FFF6E9" '
        f'stroke-width="6" stroke-dasharray="24 22" opacity=".55"/>'
        f'<rect x="1520" y="300" width="190" height="520" rx="24" fill="#241736" '
        f'stroke="#FFF6E9" stroke-width="7"/>'
        f'<rect id="s19-water" x="1532" y="700" width="166" height="108" rx="16" fill="url(#oceanG)"/>'
        f'<path d="M1490,430 H1740" stroke="#FFC24B" stroke-width="7" stroke-dasharray="16 13"/>'
        + lbl(1615, 262, "TIDE", "t-med", gid="s19-tide-lbl", op=1)
        + f'<g id="s19-chip" opacity="0"><rect x="620" y="800" width="340" height="110" rx="28" '
          f'fill="#FFF6E9" stroke="#2E2240" stroke-width="7"/>'
          f'<text class="t-chip2" x="790" y="872" text-anchor="middle">NIGHT 8</text></g>'
        + lbl(1080, 140, "it returns", "t-title", gid="s19-title")
        + hills(y=930)))
    # S20 three quiet jobs
    def job_card(gid, x, y, icon, text):
        return (f'<g id="{gid}" opacity="0"><rect x="{x-190}" y="{y-120}" width="380" height="300" '
                f'rx="40" fill="#FFF6E9" stroke="#2E2240" stroke-width="8"/>'
                f'<g transform="translate({x} {y})">{icon}</g>'
                f'<text class="t-job" x="{x}" y="{y+140}" text-anchor="middle">{text}</text></g>')
    lamp_icon = (f'<circle cx="0" cy="-30" r="86" fill="url(#lampG)"/>'
                 f'<rect x="-10" y="-6" width="20" height="86" fill="#2E2240"/>'
                 f'<circle cx="0" cy="-34" r="42" fill="#FFE9A8" stroke="#2E2240" stroke-width="7"/>')
    clock_icon = (f'<circle cx="0" cy="0" r="82" fill="url(#oceanG)" stroke="#2E2240" stroke-width="8"/>'
                  f'<path d="M-58,26 q30,-30 58,0 t58,0" fill="none" stroke="#BFF3E6" stroke-width="11"/>'
                  f'<path d="M0,0 L0,-54 M0,0 L38,20" stroke="#FFF6E9" stroke-width="13" '
                  f'stroke-linecap="round"/>')
    cal_icon = (f'<rect x="-82" y="-70" width="164" height="150" rx="18" fill="#FFF6E9" '
                f'stroke="#2E2240" stroke-width="8"/><rect x="-82" y="-70" width="164" height="46" '
                f'rx="18" fill="#F04E3E"/><circle cx="0" cy="34" r="34" fill="url(#moonG)" '
                f'stroke="#2E2240" stroke-width="5"/>')
    s.append(scene(20,
        f'<g id="s20-moon">{moon(1160, 470, 215)}</g>'
        + job_card("s20-job-light", 640, 330, lamp_icon, "NIGHT LIGHT")
        + job_card("s20-job-clock", 1680, 330, clock_icon, "OCEAN CLOCK")
        + job_card("s20-job-cal", 1160, 830, cal_icon, "SKY CALENDAR")
        + lbl(1160, 128, "three quiet jobs", "t-title", gid="s20-title")))
    # S21 loop-back: hook frame, Moon present, torch off
    s.append(scene(21,
        f'<g id="s21-beam"><polygon points="392,668 1010,250 1130,560" fill="url(#beamG)"/></g>'
        f'<g id="s21-moon">{moon(1280, 430, 295)}</g>'
        + hills()
        + lbl(1280, 952, "still there — doing all three", "t-med", gid="s21-note")))
    return s


DEFS = """<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0B1030"/><stop offset=".55" stop-color="#1D1B45"/>
<stop offset="1" stop-color="#33255C"/></linearGradient>
<radialGradient id="nebG"><stop offset="0" stop-color="#7A5FD0" stop-opacity=".34"/>
<stop offset="1" stop-color="#7A5FD0" stop-opacity="0"/></radialGradient>
<radialGradient id="neb2G"><stop offset="0" stop-color="#2E7FB8" stop-opacity=".28"/>
<stop offset="1" stop-color="#2E7FB8" stop-opacity="0"/></radialGradient>
<radialGradient id="glowG"><stop offset="0" stop-color="#FFF3D6" stop-opacity=".5"/>
<stop offset=".55" stop-color="#FFF3D6" stop-opacity=".16"/>
<stop offset="1" stop-color="#FFF3D6" stop-opacity="0"/></radialGradient>
<radialGradient id="moonG" cx=".38" cy=".34" r=".85">
<stop offset="0" stop-color="#FFFDF0"/><stop offset=".6" stop-color="#F5E9C8"/>
<stop offset="1" stop-color="#DCC79C"/></radialGradient>
<radialGradient id="earthGlowG"><stop offset="0" stop-color="#4FB3E8" stop-opacity=".4"/>
<stop offset="1" stop-color="#4FB3E8" stop-opacity="0"/></radialGradient>
<radialGradient id="earthG" cx=".36" cy=".32" r=".9">
<stop offset="0" stop-color="#7FD8F7"/><stop offset=".55" stop-color="#2E8FD0"/>
<stop offset="1" stop-color="#1B4E8A"/></radialGradient>
<radialGradient id="sunGlowG"><stop offset="0" stop-color="#FFC24B" stop-opacity=".55"/>
<stop offset="1" stop-color="#FFC24B" stop-opacity="0"/></radialGradient>
<radialGradient id="sunG" cx=".4" cy=".36" r=".85">
<stop offset="0" stop-color="#FFE9A8"/><stop offset=".6" stop-color="#FFC24B"/>
<stop offset="1" stop-color="#F07F2E"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/>
<stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<linearGradient id="beamG" x1="0" y1="1" x2="1" y2="0">
<stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/>
<stop offset="1" stop-color="#FFE9A8" stop-opacity=".05"/></linearGradient>
<linearGradient id="amberG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#FFD76B"/><stop offset="1" stop-color="#F07F2E"/></linearGradient>
<linearGradient id="moonBarG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#FFF6E9"/><stop offset="1" stop-color="#B9C8E8"/></linearGradient>
<linearGradient id="oceanG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#3EC6B8" stop-opacity=".92"/>
<stop offset="1" stop-color="#1B6E8A" stop-opacity=".92"/></linearGradient>
<linearGradient id="seaFloorG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#1B4E6E"/><stop offset="1" stop-color="#0E2A44"/></linearGradient>
<linearGradient id="reefG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#1B6E8A"/><stop offset="1" stop-color="#0B3550"/></linearGradient>
<linearGradient id="panelG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#2A2150"/><stop offset="1" stop-color="#171233"/></linearGradient>
<linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F2D492"/><stop offset="1" stop-color="#D9A45C"/></linearGradient>
<linearGradient id="timeG" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#F04E3E"/><stop offset=".25" stop-color="#FFC24B"/>
<stop offset="1" stop-color="#7A4FD0"/></linearGradient>
</defs></svg>"""

HTML = r"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=1920, height=1080"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#0B1030;
    font-family:"DejaVu Sans",sans-serif}
  #root{position:relative;width:100%;height:100%}
  #bg{position:absolute;inset:0;z-index:0}
  #bg svg{width:100%;height:100%;display:block}
  #bg-dim{position:absolute;inset:0;z-index:1;background:#070A20;opacity:.08;pointer-events:none}
  .scene{position:absolute;inset:0;z-index:10;opacity:0}
  #s01{opacity:1}
  .scene svg{width:100%;height:100%;display:block;overflow:visible}
  .scene text{font-family:"DejaVu Sans",sans-serif;font-weight:900;fill:#FFF6E9;
    stroke:#14102A;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}
  .t-title{font-size:66px}.t-huge{font-size:120px}.t-big{font-size:88px}
  .t-med{font-size:46px}.t-small{font-size:36px}.t-small2{font-size:34px;fill:#2E2240;stroke:none}
  .t-chip{font-size:72px;fill:#2E2240;stroke:none}
  .t-chip2{font-size:52px}.t-job{font-size:44px;fill:#2E2240;stroke:none}
  .t-season{font-size:34px;fill:#2E2240;stroke:none}
  .t-stamp{font-size:130px;fill:#F04E3E;stroke:#FFF6E9;stroke-width:10px}
  .bar{transform-box:fill-box;transform-origin:50% 100%}
  .bar-x{transform-box:fill-box;transform-origin:0% 50%}
  .pop{transform-box:fill-box;transform-origin:50% 50%}
  #mascot-wrap{position:absolute;left:36px;bottom:118px;width:330px;z-index:30}
  #mascot-wrap svg{width:100%;height:auto;display:block;
    filter:drop-shadow(0 14px 18px rgba(5,4,20,.55))}
  #torch{position:absolute;left:318px;bottom:316px;width:118px;z-index:31;
    transform:rotate(-42deg);transform-origin:20% 80%}
  #caption{position:absolute;left:56%;bottom:34px;transform:translateX(-50%);z-index:60;
    background:rgba(10,8,32,.88);color:#FFF6E9;font-size:44px;font-weight:700;
    padding:14px 38px;border-radius:24px;white-space:nowrap;max-width:1420px;
    display:__CAPDISPLAY__}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__"
     data-width="1920" data-height="1080">
__DEFS__
__BG__
__SCENES__
<div id="mascot-wrap">__MASCOT__</div>
<svg id="torch" viewBox="0 0 120 200">
  <circle id="torch-glow" cx="60" cy="34" r="52" fill="url(#lampG)" opacity="0"/>
  <path d="M28,86 L42,30 H78 L92,86Z" fill="#FFC24B" stroke="#2E2240" stroke-width="7"/>
  <circle cx="60" cy="42" r="17" fill="#FFF3D6"/>
  <rect x="40" y="86" width="40" height="96" rx="14" fill="#F04E3E" stroke="#2E2240" stroke-width="7"/>
  <rect x="40" y="116" width="40" height="16" fill="#2E2240" opacity=".35"/>
</svg>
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
const DIM = {1:.06,2:.14,3:.3,4:.1,5:.4,6:0,7:.22,8:.34,9:.34,10:.44,11:.44,
  12:.18,13:.3,14:.4,15:.42,16:.4,17:.36,18:.42,19:.1,20:.22,21:.06};
function pad(n){ return (n<10?"0":"")+n; }
function go(n, at){
  if (n > 1) tl.to("#s"+pad(n-1), {opacity:0, duration:.45, ease:"power1.inOut"}, at);
  tl.fromTo("#s"+pad(n), {opacity:0, scale:.985},
    {opacity:1, scale:1, duration:.5, ease:"power2.out", immediateRender:false}, at);
  tl.to("#bg-dim", {opacity:DIM[n], duration:.6, ease:"sine.inOut"}, at);
}
function pop(sel, at, from){
  tl.fromTo(sel, {opacity:0, scale:from||.55},
    {opacity:1, scale:1, duration:.45, ease:"back.out(1.8)",
     transformOrigin:"50% 50%", immediateRender:false}, at);
}
function fade(sel, at, to, dur){
  tl.to(sel, {opacity:to, duration:dur||.5, ease:"sine.inOut"}, at);
}
function count(sel, at, from, to, dur, fmt){
  const steps = Math.max(2, Math.round(dur/0.06));
  for (let i=0;i<=steps;i++){
    const v = from + (to-from)*(i/steps);
    tl.set(sel, {textContent: fmt(v)}, at + dur*(i/steps));
  }
}
/* parallax star layers across whole episode (seek-safe, linear) */
tl.to("#stars-far", {x:-26, duration:DUR, ease:"none"}, 0);
tl.to("#stars-mid", {x:-58, duration:DUR, ease:"none"}, 0);
tl.to("#stars-near", {x:-112, duration:DUR, ease:"none"}, 0);

/* S01 hook — blink-out ON "gone", dashed <=1s, torch on */
tl.fromTo("#s01-moon", {scale:1.13, transformOrigin:"66% 40%"},
  {scale:1, duration:Math.max(.6, A.gone), ease:"power2.out"}, 0);
Mascot.pose(tl, "pointUp", Math.max(0, A.look1), 1.6);
Mascot.lookAt(tl, 13, -8, Math.max(0, A.look1));
tl.to("#s01-moon", {opacity:0, duration:.12, ease:"power1.in"}, A.gone);
tl.set("#s01-dashed", {opacity:.85}, A.gone + .1);
fade("#s01-beam", A.gone + .12, 1, .3);
tl.set("#torch-glow", {opacity:1}, A.gone + .12);
fade("#s01-dashed", A.gone + 1.0, 0, .35);
Mascot.pose(tl, "surprised", A.gone + .15, 1.8);

/* S02 seven-night calendar */
go(2, L(2) - .2);
pop("#s02-title", A.explosion, .7);
document.querySelectorAll(".cal-dark").forEach(function(el, i){
  tl.to(el, {opacity:.9, duration:.35}, A.seven + i*.34);
});
document.querySelectorAll(".cal-x").forEach(function(el, i){
  tl.fromTo(el, {opacity:0, scale:1.7}, {opacity:1, scale:1, duration:.3,
    ease:"power2.in", transformOrigin:"50% 50%", immediateRender:false},
    A.seven + i*.34);
});
tl.set("#s02-dashed", {opacity:.6}, A.simply);
fade("#s02-dashed", A.simply + .95, 0, .3);
Mascot.pose(tl, "worried", L(2) + .2, 2.6);

/* S03 light beam 1.3s */
go(3, L(3) - .2);
fade("#s03-beam", L(3) + .15, 1, .3);
tl.to("#s03-beam", {strokeDashoffset:-380, duration:1.6, ease:"none"}, L(3) + .15);
fade("#s03-photons", L(3) + .15, 1, .2);
tl.to("#s03-photons", {x:600, y:208, duration:1.3, ease:"none"}, L(3) + .15);
pop("#s03-chip", L(3) + .1, .7);
count("#s03-count", L(3) + .15, 0, 1.3, 1.3, v => v.toFixed(1) + " s");
pop("#s03-leader", A.light3); pop("#s03-dist", A.light3 + .1, .7);
pop("#s03-note", A.light3 + .35, .8);
fade("#s03-moon", A.way - .2, 0, .5);
fade("#s03-beam", A.way, 0, .4); fade("#s03-photons", A.way, 0, .4);
tl.to("#s03-dark", {opacity:.5, duration:.9, ease:"sine.inOut"}, A.way);
Mascot.pose(tl, "present", L(3) + .2, 3.0); Mascot.lookAt(tl, 12, -5, L(3) + .3);

/* S04 split street, darkest dims right side */
go(4, L(4) - .2);
fade("#torch", L(4) - .2, 0, .4); tl.set("#torch-glow", {opacity:0}, L(4));
pop("#s04-lbl-l", L(4) + .3, .7); pop("#s04-lbl-r", L(4) + .55, .7);
tl.to("#s04-darken", {opacity:.5, duration:1.3, ease:"sine.inOut"}, A.darkest);
pop("#s04-note", Math.max(L(4)+1, A.seen - .7), .8);
Mascot.pose(tl, "worried", L(4) + .3, 2.8);

/* S05 lux bars */
go(5, L(5) - .2);
tl.fromTo("#s05-sunbar", {scaleY:0}, {scaleY:1, duration:.85, ease:"power3.out"}, L(5) + .25);
pop("#s05-sunicon", L(5) + .3); pop("#s05-lbl-sun", L(5) + .7, .8);
pop("#s05-lbl-whisper", A.whisper, .8);
tl.fromTo("#s05-moonbar", {scaleY:0},
  {scaleY:1, duration:.6, ease:"back.out(2)", immediateRender:false}, A.tenth);
pop("#s05-moonicon", A.tenth); pop("#s05-leader", A.tenth + .15);
pop("#s05-lbl-moon", A.lux, .75);
tl.to("#s05-moonbar", {scaleY:0, duration:.55, ease:"power2.in"}, A.lose);
fade("#s05-moonicon", A.lose, .12, .55);
tl.to("#s05-ground", {opacity:.85, duration:.8, ease:"sine.inOut"}, A.black - .3);
pop("#s05-note", A.black, .8);
Mascot.pose(tl, "explain", L(5) + .3, 3.2);

/* S06 star field + Milky Way */
go(6, L(6) - .2);
pop("#s06-title", L(6) + .25, .8);
tl.to("#milkyway", {opacity:1, duration:2.4, ease:"sine.inOut"}, A.opposite);
tl.to("#stars-extra", {opacity:1, duration:1.8, ease:"sine.inOut"}, A.stars);
pop("#s06-sub", A.suddenly, .8);
World.ambient(tl, "#s06", A.stars, Math.max(2, LE(6) - A.stars), {count:22, seed:9});
Mascot.pose(tl, "pointUp", A.stars, 2.2); Mascot.lookAt(tl, 10, -9, A.stars);

/* S07 ocean zoom, bulges form on "ocean" */
go(7, L(7) - .2);
fade("#milkyway", L(7), .35, .8); fade("#stars-extra", L(7), .4, .8);
pop("#s07-title", A.weirdest, .8);
tl.fromTo("#s07-earth", {y:300, opacity:0},
  {y:0, opacity:1, duration:1.1, ease:"power2.out", immediateRender:false}, A.sky7);
tl.fromTo("#s07-bulge", {opacity:0, scaleX:.7, transformOrigin:"50% 50%"},
  {opacity:.95, scaleX:1, duration:.9, ease:"back.out(1.4)", immediateRender:false}, A.ocean);
fade("#s07-waves", A.ocean, .25, .8);
Mascot.pose(tl, "present", L(7) + .2, 2.6);

/* S08 bulge mechanism + spin */
go(8, L(8) - .2);
pop("#s08-title", A.gravity, .8);
fade("#s08-arrows", A.gravity, 1, .4);
tl.to("#s08-arrows path", {strokeDashoffset:-220, duration:2.2, ease:"none"}, A.gravity);
pop("#s08-leader-l", A.bulges); pop("#s08-lbl-l", A.bulges + .12, .75);
pop("#s08-leader-r", A.bulges + .3); pop("#s08-lbl-r", A.bulges + .42, .75);
const spinDur = Math.max(2.2, LE(8) - A.spins);
tl.to("#s08-cont", {rotation:360, svgOrigin:"1120 500", duration:spinDur, ease:"none"}, A.spins);
tl.to("#s08-spin", {rotation:360, svgOrigin:"1120 500", duration:spinDur, ease:"none"}, A.spins);
pop("#s08-high", A.high8, .7);
tl.to("#s08-high", {scale:1.07, duration:.22, yoyo:true, repeat:1,
  transformOrigin:"50% 50%"}, A.day8);
Mascot.pose(tl, "present", L(8) + .2, 2.8);
Mascot.explainBeats(tl, [A.gravity, A.bulges, A.spins]);

/* S09 Wrong flip, Sun enters (amber) */
go(9, L(9) - .2);
pop("#s09-title", L(9) + .25, .8);
Mascot.pose(tl, "shrug", L(9) + .3, 1.6);
pop("#s09-x", Math.max(L(9) + .6, A.wrong - .55), 1.6);
pop("#s09-wrong", A.wrong, 2.1);
Mascot.pose(tl, "determined", A.wrong, 1.8);
fade("#s09-sun", A.sun9, 1, .6); fade("#s09-arrows", A.sun9 + .2, 1, .5);
tl.to("#s09-arrows path", {strokeDashoffset:-220, duration:1.8, ease:"none"}, A.sun9 + .2);
tl.to("#s09-bulge", {scaleX:.8, transformOrigin:"50% 50%", duration:.9,
  ease:"power2.inOut"}, A.pulls);
pop("#s09-note", A.pulls, .8);

/* S10 100 vs 46 bars */
go(10, L(10) - .2);
tl.fromTo("#s10-moonbar", {scaleY:0}, {scaleY:1, duration:.8, ease:"power3.out"}, L(10) + .25);
tl.set("#s10-moonval", {opacity:1}, L(10) + .5);
count("#s10-moonval", L(10) + .5, 0, 100, .9, v => Math.round(v));
pop("#s10-dist-moon", A.bigger - .4, .8);
pop("#s10-dist-sun", A.farther, .8);
const barStart = Math.max(L(10) + 1, A.fortySix - 1.15);
tl.to("#s10-sunbar", {attr:{height:267, y:553}, duration:Math.max(.7, A.percent - barStart),
  ease:"power2.inOut"}, barStart);
tl.set("#s10-sunval", {opacity:1}, barStart);
count("#s10-sunval", barStart, 0, 46, Math.max(.7, A.percent - barStart),
  v => Math.round(v) + "%");
pop("#s10-title", A.fortySix, .8);
Mascot.pose(tl, "explain", L(10) + .3, 3.4);
Mascot.explainBeats(tl, [A.bigger, A.farther, A.fortySix]);

/* S11 gauge 146->46 + Sun clock */
go(11, L(11) - .2);
pop("#s11-lbl-spring", A.biggest, .8);
tl.to("#s11-water", {attr:{y:651, height:197}, duration:1.15, ease:"power2.inOut"}, A.third);
pop("#s11-note", A.third + .45, .85);
fade("#s11-new", A.third + .9, 1, .4); pop("#s11-lbl-new", A.third + .95, .8);
pop("#s11-clock", A.following, .7);
tl.fromTo("#s11-hand", {rotation:-150, svgOrigin:"1480 500"},
  {rotation:0, svgOrigin:"1480 500", duration:1.5, ease:"back.out(1.3)",
   immediateRender:false}, A.following + .2);
pop("#s11-sunicon", A.sun11);
Mascot.pose(tl, "present", L(11) + .3, 3.0);

/* S12 intertidal quiet breathing */
go(12, L(12) - .2);
pop("#s12-title", A.breathes, .8);
tl.to("#s12-water", {y:-24, duration:.95, ease:"sine.inOut", yoyo:true, repeat:5}, L(12) + .3);
tl.to("#s12-surface", {y:-24, duration:.95, ease:"sine.inOut", yoyo:true, repeat:5}, L(12) + .3);
pop("#s12-bracket", A.quietly12); pop("#s12-lbl-band", A.quietly12 + .15, .8);
tl.to("#s12-crab", {x:36, duration:.8, ease:"sine.inOut", yoyo:true, repeat:3}, A.rhythm12 - 1);
Mascot.pose(tl, "relieved", L(12) + .3, 2.8);

/* S13 coral spawn — Toki out (S13-S16) */
go(13, L(13) - .2);
tl.to("#mascot-wrap", {opacity:0, x:-46, duration:.5, ease:"power1.inOut"}, L(13) - .35);
pop("#s13-title", A.corals, .8);
fade("#s13-cue", Math.max(L(13) + .5, A.spawn - .9), 1, .5);
tl.to("#s13-cue", {strokeDashoffset:-260, duration:2.4, ease:"none"}, A.spawn - .9);
pop("#s13-sub", A.together, .8);
tl.set("#s13-eggs", {opacity:1}, A.spawn);
tl.to(".egg", {y:-300, opacity:.25, duration:2.8, ease:"sine.out",
  stagger:{each:.035, from:"start"}}, A.spawn);
pop("#s13-note", A.calendar13, .8);

/* S14 beetle -> turtle sequential panels */
go(14, L(14) - .2);
pop("#s14-lbl-beetle", A.beetles, .8);
fade("#s14-straight", A.steer, 1, .4);
tl.to("#s14-straight", {strokeDashoffset:-460, duration:2.0, ease:"none"}, A.steer);
fade("#s14-wobbly", A.steer + 1.2, .45, .6);
tl.to("#s14-beetle", {opacity:0, x:-150, duration:.5, ease:"power1.in"}, A.turtles - .55);
tl.fromTo("#s14-turtle", {opacity:0, x:150},
  {opacity:1, x:0, duration:.55, ease:"power2.out", immediateRender:false}, A.turtles - .3);
pop("#s14-lbl-turtle", A.turtles, .8);
fade("#s14-arrow", A.brightest, 1, .4);
tl.to("#s14-arrow", {strokeDashoffset:-300, duration:1.6, ease:"none"}, A.brightest);
tl.to("#s14-reflect", {opacity:.85, duration:.7, yoyo:true, repeat:1,
  ease:"sine.inOut"}, A.sea14);

/* S15 cue missing */
go(15, L(15) - .2);
pop("#s15-title", L(15) + .25, .8);
document.querySelectorAll(".cue-panel").forEach(function(el, i){
  tl.fromTo(el, {opacity:0, y:60}, {opacity:1, y:0, duration:.5,
    ease:"power2.out", immediateRender:false}, L(15) + .5 + i*.4);
});
pop("#s15-note", A.millions15, .85);
document.querySelectorAll(".cue-tag").forEach(function(el, i){
  pop(el, Math.max(L(15) + 1.6, A.arrive - 1.5) + i*.38, 1.5);
});
tl.to("#s15-clock", {rotation:4, svgOrigin:"1150 215", duration:.09,
  yoyo:true, repeat:3, ease:"sine.inOut"}, A.arrive);

/* S16 phase wheel blank week */
go(16, L(16) - .2);
pop("#s16-title", A.calendar16, .8);
tl.to("#s16-ring", {rotation:26, svgOrigin:"1120 520",
  duration:Math.max(3, LE(16) - L(16)), ease:"none"}, L(16));
pop("#s16-leader", A.calendar16 + .9); pop("#s16-blank-lbl", A.calendar16 + 1.05, .8);
tl.to(".phase-blank", {opacity:.45, duration:.55, yoyo:true, repeat:3,
  ease:"sine.inOut", stagger:.12}, A.phases);
pop("#s16-phases", A.phases, .8);
pop("#s16-crescent", A.crescent, .8);
pop("#s16-eclipses", A.eclipses, .8);

/* S17 tilt + seasons, flip ghost crossed — Toki back */
go(17, L(17) - .2);
tl.to("#mascot-wrap", {opacity:1, x:0, duration:.5, ease:"power1.inOut"}, L(17) - .35);
pop("#s17-title", L(17) + .25, .8);
fade("#s17-ghost", Math.max(L(17) + .5, A.flip - .75), .55, .4);
fade("#s17-ghost", A.flip + .85, 0, .45);
Mascot.pose(tl, "determined", A.flip, 1.9);
fade("#s17-axis", A.flip + 1.1, 1, .5);
pop("#s17-leader", A.flip + 1.3); pop("#s17-tilt-lbl", A.flip + 1.45, .8);
pop("#s17-wheel", A.seasons, .7);
tl.to("#s17-wheel", {rotation:90, svgOrigin:"1520 500",
  duration:Math.max(1.6, LE(17) - A.seasons), ease:"none"}, A.seasons);
pop("#s17-seasons-lbl", A.break17, .8);

/* S18 timescale */
go(18, L(18) - .2);
pop("#s18-title", A.steady, .8);
tl.fromTo("#s18-bar", {scaleX:0},
  {scaleX:1, duration:Math.max(.9, A.millions18 - A.steady), ease:"power2.inOut"},
  A.steady);
pop("#s18-lbl-myr", A.millions18, .85);
pop("#s18-callout", A.millions18 + .75, .6);
pop("#s18-note", A.millions18 + 1.1, .8);
pop("#s18-sun", A.summer); pop("#s18-summer-lbl", A.summer + .2, .8);
Mascot.pose(tl, "explain", L(18) + .3, 3.2);

/* S19 Moon returns, tide cycles back */
go(19, L(19) - .2);
fade("#milkyway", L(19), .18, .8); fade("#stars-extra", L(19), .2, .8);
pop("#s19-chip", A.eight, .7);
tl.fromTo("#s19-moon", {opacity:0, scale:.8, transformOrigin:"56% 40%"},
  {opacity:1, scale:1, duration:.95, ease:"back.out(1.35)", immediateRender:false},
  A.returns);
fade("#s19-dashed", A.returns, 0, .5);
pop("#s19-title", A.returns + .15, .8);
Mascot.pose(tl, "celebrate", A.returns + .3, 2.0);
tl.to("#s19-water", {attr:{y:560, height:248}, duration:.85, ease:"sine.inOut"}, A.tidal19);
tl.to("#s19-water", {attr:{y:640, height:168}, duration:.8, ease:"sine.inOut"}, A.tidal19 + .9);
tl.to("#s19-water", {attr:{y:432, height:376}, duration:.95, ease:"sine.inOut"}, A.switch19);

/* S20 three quiet jobs */
go(20, L(20) - .2);
pop("#s20-title", A.three, .8);
pop("#s20-job-light", A.night20, .6);
pop("#s20-job-clock", A.ocean20, .6);
pop("#s20-job-cal", A.calendar20, .6);
Mascot.pose(tl, "present", L(20) + .3, 3.2);
Mascot.explainBeats(tl, [A.night20, A.ocean20, A.calendar20]);

/* S21 loop-back, torch off, smile */
go(21, L(21) - .2);
fade("#torch", L(21) - .2, 1, .4);
tl.set("#torch-glow", {opacity:1}, L(21));
Mascot.pose(tl, "pointUp", A.tonight21, 1.5);
fade("#s21-beam", A.still21, 0, .55);
tl.set("#torch-glow", {opacity:0}, A.still21 + .2);
Mascot.pose(tl, "relieved", A.still21, 1.6);
pop("#s21-note", Math.max(L(21) + 1, A.three21 - .8), .85);
Mascot.pose(tl, "celebrate", Math.min(A.three21, DUR - 1.6), 1.4);
Motion.sparkleBurst(tl, "#root", Math.min(A.three21 + .1, DUR - 1.25),
  {x:1280, y:430, count:22, seed:31});

/* Toki idle life + lip-sync + captions */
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
Motion.filmFinish("#root", {vignette:.3, grain:.04});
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
    ap.add_argument("--captions", choices=["html", "ass", "none"],
                    default="html",
                    help="html=burned-in div; ass/none=no HTML captions "
                         "(use captions.ass from prep_audio.py)")
    ap.add_argument("--dummy", action="store_true",
                    help="fake timing for structure validation only")
    a = ap.parse_args()

    # script vs narration.txt drift check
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
        dur = 134.5
        print(f"WARNING: no voice file, assuming dur={dur}", file=sys.stderr)

    if a.dummy:
        words, cues = dummy_words(dur - 1.0)
        out = pathlib.Path(a.out or EP / "moon-week-dummy.html")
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
        out = pathlib.Path(a.out or EP / "moon-week.html")

    words = [w for w in words if w["start"] < dur]
    cues = [c for c in cues if c["start"] < dur]
    tm = build_timing(words, dur)
    caps = build_captions(words, dur) if a.captions == "html" else []

    print(f"duration {dur:.3f}s  words {len(words)}  cues {len(cues)}  "
          f"captions {len(caps)}")
    print("line starts:", " ".join(f"{t:.1f}" for t in tm["l"]))
    sync = ["gone", "seven", "second", "darkest", "tenth", "stars",
            "ocean", "bulges", "wrong", "fortySix", "third", "corals",
            "beetles", "calendar16", "flip", "millions18", "returns",
            "three"]
    print("sync points:", "  ".join(f"{k}={tm['a'][k]:.2f}" for k in sync))

    mascot = (ROOT / "mascot-v3/mascot-v3.svg").read_text()
    mascot = mascot[mascot.index("<svg"):]
    scenes = scenes_01_06() + scenes_07_12() + scenes_13_21()
    assert len(scenes) == 21, len(scenes)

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
