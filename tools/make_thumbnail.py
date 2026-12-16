#!/usr/bin/env python3
"""Thumbnail pipeline: background + big text + Toki mascot -> 1280x720, 3 variants.

Usage:
  python3 tools/make_thumbnail.py "STOP BLINKING?" outdir/
  python3 tools/make_thumbnail.py "THE MOON VANISHES" outdir/ --accent "#FF6B5E"
Mascot is drawn with PIL shapes (simplified Toki, same palette as mascot/mascot.svg)
so no SVG renderer is needed. All art is original / synthesized — copyright-safe.
"""
import argparse, os, textwrap
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
PLUM, CREAM, MINT, MINT_D, CORAL, MUSTARD = "#2E2240", "#FFF6E9", "#7FD1B9", "#57B79B", "#FF6B5E", "#FFC24B"
FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
]

def font(size):
    for p in FONT_CANDIDATES:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def draw_toki(d, cx, cy, s, expr="surprised"):
    """Simplified Toki centred at (cx,cy), s = head width px."""
    hw, hh = s, int(s * 0.92)
    x0, y0, x1, y1 = cx - hw // 2, cy - hh // 2, cx + hw // 2, cy + hh // 2
    lw = max(6, s // 36)
    # antenna + bulb
    d.line([(cx, y0), (cx + s * 0.14, y0 - s * 0.22)], fill=PLUM, width=lw)
    r = int(s * 0.11)
    d.ellipse([cx + s * 0.14 - r, y0 - s * 0.22 - r, cx + s * 0.14 + r, y0 - s * 0.22 + r],
              fill=CORAL, outline=PLUM, width=lw)
    # ear pods, head, face screen
    for ex in (x0 - s * 0.07, x1 - s * 0.05):
        d.rounded_rectangle([ex, cy - s * 0.14, ex + s * 0.12, cy + s * 0.16], radius=s * 0.05,
                            fill=CORAL, outline=PLUM, width=lw)
    d.rounded_rectangle([x0, y0, x1, y1], radius=s * 0.26, fill=MINT, outline=PLUM, width=lw)
    fx0, fy0, fx1, fy1 = x0 + s * 0.11, y0 + s * 0.11, x1 - s * 0.11, y1 - s * 0.11
    d.rounded_rectangle([fx0, fy0, fx1, fy1], radius=s * 0.19, fill=CREAM, outline=PLUM, width=lw)
    # cheeks
    for chx in (fx0 + s * 0.13, fx1 - s * 0.13):
        d.ellipse([chx - s * 0.07, cy + s * 0.13, chx + s * 0.07, cy + s * 0.21], fill="#FFB3A7")
    # eyes + mouth by expression
    ey, exl, exr = cy - s * 0.08, cx - s * 0.17, cx + s * 0.17
    if expr == "happy":
        for ex in (exl, exr):
            d.arc([ex - s * 0.08, ey - s * 0.05, ex + s * 0.08, ey + s * 0.09], 180, 360, fill=PLUM, width=lw)
        d.arc([cx - s * 0.13, cy + s * 0.08, cx + s * 0.13, cy + s * 0.30], 15, 165, fill=PLUM, width=lw)
    elif expr == "worried":
        d.line([(exl - s * 0.09, ey - s * 0.14), (exl + s * 0.08, ey - s * 0.06)], fill=PLUM, width=lw)
        d.line([(exr + s * 0.09, ey - s * 0.14), (exr - s * 0.08, ey - s * 0.06)], fill=PLUM, width=lw)
        for ex in (exl, exr):
            d.ellipse([ex - s * 0.045, ey - s * 0.07, ex + s * 0.045, ey + s * 0.07], fill=PLUM)
        d.arc([cx - s * 0.11, cy + s * 0.16, cx + s * 0.11, cy + s * 0.34], 200, 340, fill=PLUM, width=lw)
    else:  # surprised (default: reads best at small size)
        for ex in (exl, exr):
            d.ellipse([ex - s * 0.085, ey - s * 0.085, ex + s * 0.085, ey + s * 0.085],
                      fill="white", outline=PLUM, width=lw)
            d.ellipse([ex - s * 0.032, ey - s * 0.032, ex + s * 0.032, ey + s * 0.032], fill=PLUM)
        d.ellipse([cx - s * 0.075, cy + s * 0.12, cx + s * 0.075, cy + s * 0.30],
                  fill="#5B2A3C", outline=PLUM, width=lw)
    # scarf hint
    d.rounded_rectangle([x0 + s * 0.14, y1 - s * 0.07, x1 - s * 0.14, y1 + s * 0.045],
                        radius=s * 0.05, fill=MUSTARD, outline=PLUM, width=lw)

def big_text(d, text, box, fill, stroke=PLUM):
    x0, y0, x1, y1 = box
    words = text.upper().split()
    for size in range(190, 40, -6):
        f = font(size)
        lines, cur = [], ""
        for w in words:
            trial = (cur + " " + w).strip()
            if d.textlength(trial, font=f) <= (x1 - x0) or not cur:
                cur = trial
            else:
                lines.append(cur); cur = w
        lines.append(cur)
        if len(lines) * size * 1.08 <= (y1 - y0) and max(d.textlength(l, font=f) for l in lines) <= (x1 - x0):
            break
    y = y0 + ((y1 - y0) - len(lines) * size * 1.08) / 2
    for line in lines:
        d.text((x0, y), line, font=f, fill=fill, stroke_width=max(4, size // 16), stroke_fill=stroke)
        y += size * 1.08

def variant(text, idx, accent):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    if idx == 1:      # cream ground, text left, mascot right
        d.rectangle([0, 0, W, H], fill=CREAM)
        d.ellipse([760, -260, 1420, 400], fill=MUSTARD)
        d.ellipse([-220, 470, 360, 1050], fill=MINT)
        big_text(d, text, (56, 90, 740, 630), PLUM, stroke="white")
        draw_toki(d, 1005, 385, 430, "surprised")
    elif idx == 2:    # plum ground, mascot left, accent text right
        d.rectangle([0, 0, W, H], fill=PLUM)
        for i in range(14):  # confetti dots, deterministic
            x, y = (i * 173) % W, (i * 271) % H
            d.ellipse([x, y, x + 16, y + 16], fill=[MINT, MUSTARD, CORAL][i % 3])
        draw_toki(d, 275, 385, 430, "worried")
        big_text(d, text, (540, 90, 1230, 630), accent, stroke=PLUM)
    else:             # split diagonal, happy mascot bottom-right, text top-left
        d.rectangle([0, 0, W, H], fill=MINT_D)
        d.polygon([(0, 0), (W, 0), (0, H)], fill=CREAM)
        big_text(d, text, (56, 40, 880, 430), CORAL, stroke="white")
        draw_toki(d, 1020, 470, 380, "happy")
    return img

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("text", help="thumbnail text, 1-5 words works best")
    ap.add_argument("outdir")
    ap.add_argument("--accent", default=MUSTARD)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    for i in (1, 2, 3):
        p = os.path.join(a.outdir, f"thumbnail-{i}.png")
        variant(a.text, i, a.accent).save(p)
        print(p, f"{W}x{H}")

if __name__ == "__main__":
    main()
