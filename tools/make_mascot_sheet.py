#!/usr/bin/env python3
"""Build mascot/expressions-sheet.svg: every expression + every mouth, for QA.
Also acts as a smoke test that mascot.svg is well-formed and complete."""
import re, sys
src = open("mascot/mascot.svg").read()
inner = re.search(r"<svg[^>]*>(.*)</svg>", src, re.S).group(1)

def variant(expr, mouth):
    s = inner
    for e in ["neutral", "happy", "surprised", "thinking", "worried"]:
        s = s.replace(f'<g class="expr-eyes" data-expr="{e}"' + ('>' if e == "neutral" else ' style="display:none">'),
                      f'<g class="expr-eyes" data-expr="{e}"' + ('>' if e == expr else ' style="display:none">'))
    for m in "ABCDEFGHX":
        s = s.replace(f'<g class="mouth" id="mouth-{m}"' + ('>' if m == "X" else ' style="display:none">'),
                      f'<g class="mouth" id="mouth-{m}"' + ('>' if m == mouth else ' style="display:none">'))
    assert f'data-expr="{expr}">' in s and f'id="mouth-{mouth}">' in s, (expr, mouth)
    return s

cells = [(e, "X", e) for e in ["neutral", "happy", "surprised", "thinking", "worried"]]
cells += [("neutral", m, f"mouth {m}") for m in "ABCDEFGHX"]
cols, cw, ch = 5, 300, 385
rows = (len(cells) + cols - 1) // cols
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cols*cw} {rows*ch}">',
       '<rect width="100%" height="100%" fill="#FFF4E0"/>']
for i, (expr, mouth, label) in enumerate(cells):
    x, y = (i % cols) * cw, (i // cols) * ch
    out.append(f'<g transform="translate({x+15},{y+5}) scale(0.45)">{variant(expr, mouth)}</g>')
    out.append(f'<text x="{x+cw//2}" y="{y+ch-18}" font-family="sans-serif" font-size="26" '
               f'font-weight="bold" fill="#2E2240" text-anchor="middle">{label}</text>')
out.append("</svg>")
open("mascot/expressions-sheet.svg", "w").write("\n".join(out))
print(f"mascot/expressions-sheet.svg: {len(cells)} cells ({cols}x{rows})")
