#!/usr/bin/env python3
"""Thumbnail generator v2 — principles in THUMBNAIL-GUIDE.md.
3 variants for Test & Compare: A hero+mascot, B hero close-up, C before/after.
1280x720, bottom-right kept empty, max 3 elements, text <=4 words one block.
Usage: python3 tools/make_thumbnail_v2.py outdir/
"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1280, 720
NAVY, PLUM, CREAM, MINT, CORAL, MUSTARD, RED = "#141033", "#2E2240", "#FFF6E9", "#7FD1B9", "#FF6B5E", "#FFC24B", "#E63946"
FONT = "/usr/share/fonts/truetype/noto/NotoSans-CondensedBlack.ttf"
FONTB = "/usr/share/fonts/truetype/noto/NotoSans-Black.ttf"

def font(size, bold=False):
    return ImageFont.truetype(FONTB if bold else FONT, size)

def bg_gradient(top="#1B1450", bottom="#0D0A2E"):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    t = tuple(int(top[i:i+2], 16) for i in (1, 3, 5)); b = tuple(int(bottom[i:i+2], 16) for i in (1, 3, 5))
    for y in range(H):
        c = tuple(int(t[i] + (b[i]-t[i]) * y / H) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    return img

def glow(img, cx, cy, r, color=(255, 180, 80), alpha=90):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=color + (alpha,))
    img.paste(Image.alpha_composite(img.convert("RGBA"), layer.filter(ImageFilter.GaussianBlur(r//2))).convert("RGB"), (0, 0))
    return img

def draw_eye(d, cx, cy, w, dry=0.0, iris="#B07A2E"):
    """Big almond eye. dry 0=healthy 1=very dry/red/cracked. w=width px."""
    h = w * 0.52
    # almond shape via polygon of two arcs
    pts = []
    for i in range(61):
        t = i / 60; x = cx - w/2 + w * t
        y = cy - h/2 * math.sin(math.pi * t) ** 0.8
        pts.append((x, y))
    for i in range(60, -1, -1):
        t = i / 60; x = cx - w/2 + w * t
        y = cy + h/2 * math.sin(math.pi * t) ** 0.8
        pts.append((x, y))
    sclera = (255, int(248 - 26*dry), int(238 - 42*dry))
    d.polygon(pts, fill=sclera, outline=PLUM, width=max(6, w//90))
    # veins (thick = readable small)
    vw = max(3, int(w * 0.008 * (1 + dry)))
    vein = (214, 69, 65) if dry > 0.3 else (240, 160, 150)
    for sx, sy, ex, ey in [(-0.42, -0.04, -0.31, -0.02), (-0.40, 0.08, -0.30, 0.04),
                           (0.42, -0.05, 0.31, -0.02), (0.41, 0.08, 0.30, 0.04),
                           (-0.36, -0.13, -0.29, -0.09), (0.36, -0.12, 0.29, -0.08)]:
        d.line([(cx+sx*w, cy+sy*h*2), (cx+ex*w, cy+ey*h*2)], fill=vein, width=vw)
        if dry > 0.5:
            d.line([(cx+ex*w, cy+ey*h*2), (cx+(ex+0.05*(1 if ex < 0 else -1))*w, cy+(ey+0.08)*h*2)], fill=vein, width=max(2, vw-2))
    # iris clipped-ish: draw circle then re-stroke almond top/bottom lids over it
    r = h * 0.46
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=iris, outline="#6B4416", width=max(4, w//140))
    for a in range(0, 360, 9):  # iris spokes
        rad = math.radians(a)
        d.line([(cx + r*0.35*math.cos(rad), cy + r*0.35*math.sin(rad)),
                (cx + r*0.92*math.cos(rad), cy + r*0.92*math.sin(rad))],
               fill="#8A5A1E" if a % 18 else "#D9A44A", width=max(2, w//220))
    pr = r * 0.42
    d.ellipse([cx-pr, cy-pr, cx+pr, cy+pr], fill="#17121F")
    hr = r * 0.20
    d.ellipse([cx-r*0.45-hr, cy-r*0.45-hr, cx-r*0.45+hr, cy-r*0.45+hr], fill="white")
    hr2 = r * 0.09
    d.ellipse([cx+r*0.35-hr2, cy+r*0.4-hr2, cx+r*0.35+hr2, cy+r*0.4+hr2], fill="white")
    # upper lid + lashes
    lid = [(cx - w/2 + w*(i/60), cy - h/2 * math.sin(math.pi*i/60) ** 0.8) for i in range(61)]
    d.line(lid, fill="#3A2A4A", width=max(8, w//70))
    for t in (0.18, 0.32, 0.5, 0.68, 0.82):
        x = cx - w/2 + w*t; y = cy - h/2 * math.sin(math.pi*t) ** 0.8
        d.line([(x, y), (x + (t-0.5)*w*0.06, y - h*0.11)], fill="#3A2A4A", width=max(5, w//110))
    if dry > 0.6:  # cracks on sclera
        for sx, sy in [(-0.36, 0.12), (0.34, 0.14), (-0.30, -0.14)]:
            x, y = cx+sx*w, cy+sy*h*2
            d.line([(x, y), (x+w*0.05, y+h*0.10), (x+w*0.03, y+h*0.2)], fill="#B03A3A", width=max(3, w//180))

def draw_toki_bust(d, cx, cy, s):
    """Big bust crop, shocked. s=head width. Face ~55% of frame height at s=520."""
    hw, hh = s, int(s*0.92); x0, y0, x1, y1 = cx-hw//2, cy-hh//2, cx+hw//2, cy+hh//2
    lw = max(8, s//34)
    d.line([(cx, y0), (cx+s*0.14, y0-s*0.20)], fill=PLUM, width=lw)
    r = int(s*0.11)
    d.ellipse([cx+s*0.14-r, y0-s*0.20-r, cx+s*0.14+r, y0-s*0.20+r], fill=CORAL, outline=PLUM, width=lw)
    for ex in (x0-s*0.07, x1-s*0.05):
        d.rounded_rectangle([ex, cy-s*0.14, ex+s*0.12, cy+s*0.16], radius=s*0.05, fill=CORAL, outline=PLUM, width=lw)
    d.rounded_rectangle([x0, y0, x1, y1], radius=s*0.26, fill=MINT, outline=PLUM, width=lw)
    fx0, fy0, fx1, fy1 = x0+s*0.10, y0+s*0.10, x1-s*0.10, y1-s*0.10
    d.rounded_rectangle([fx0, fy0, fx1, fy1], radius=s*0.18, fill=CREAM, outline=PLUM, width=lw)
    for chx in (fx0+s*0.13, fx1-s*0.13):
        d.ellipse([chx-s*0.07, cy+s*0.14, chx+s*0.07, cy+s*0.22], fill="#FFB3A7")
    ey, exl, exr = cy-s*0.09, cx-s*0.18, cx+s*0.18
    for ex in (exl, exr):  # detailed amber eyes, wide shocked
        er = s*0.105
        d.ellipse([ex-er, ey-er, ex+er, ey+er], fill="white", outline=PLUM, width=lw)
        ir = er*0.55
        d.ellipse([ex-ir, ey-ir, ex+ir, ey+ir], fill="#B07A2E", outline="#6B4416", width=max(3, lw//2))
        pr = ir*0.45
        d.ellipse([ex-pr, ey-pr, ex+pr, ey+pr], fill="#17121F")
        d.ellipse([ex-ir*0.5, ey-ir*0.7, ex-ir*0.1, ey-ir*0.3], fill="white")
        d.arc([ex-er, ey-er*1.25, ex+er, ey+er*0.4], 200, 340, fill=PLUM, width=lw)  # raised brow lid
    d.ellipse([cx-s*0.08, cy+s*0.13, cx+s*0.08, cy+s*0.32], fill="#5B2A3C", outline=PLUM, width=lw)
    d.rounded_rectangle([x0+s*0.12, y1-s*0.06, x1-s*0.12, y1+s*0.06], radius=s*0.05, fill=MUSTARD, outline=PLUM, width=lw)
    # hands on cheeks (shock gesture, reads small)
    for hx in (x0+s*0.02, x1-s*0.02):
        hr = s*0.09
        d.ellipse([hx-hr, cy+s*0.16-hr, hx+hr, cy+s*0.16+hr], fill=MINT, outline=PLUM, width=lw)

def text_block(d, lines, x, y, size, colors):
    f = font(size)
    for i, line in enumerate(lines):
        d.text((x, y + i*size*1.02), line, font=f, fill=colors[i % len(colors)],
               stroke_width=max(6, size//13), stroke_fill="#10082E")
    return y + len(lines)*size*1.02

def variant_a():
    img = glow(bg_gradient(), 430, 430, 380, (255, 170, 60), 70)
    d = ImageDraw.Draw(img)
    draw_eye(d, 405, 470, 730, dry=0.85)
    draw_toki_bust(d, 1020, 400, 460)
    text_block(d, ["DON'T", "BLINK!"], 48, 36, 150, [CREAM, MUSTARD])
    return img

def variant_b():
    img = glow(bg_gradient("#20083A", "#0D0A2E"), 640, 330, 460, (255, 90, 70), 60)
    d = ImageDraw.Draw(img)
    draw_eye(d, 640, 315, 1180, dry=1.0)
    # big tear drop falling left
    tx, ty = 215, 520
    d.polygon([(tx, ty-70), (tx-42, ty+30), (tx+42, ty+30)], fill="#7FD4FF", outline=PLUM)
    d.ellipse([tx-42, ty-12, tx+42, ty+72], fill="#7FD4FF", outline=PLUM, width=6)
    d.ellipse([tx-18, ty+8, tx+2, ty+38], fill="white")
    text_block(d, ["24 HOURS?"], 48, 548, 128, [MUSTARD])
    return img

def variant_c():
    img = bg_gradient()
    d = ImageDraw.Draw(img)
    d.rectangle([640, 0, W, H], fill="#2A0E2E")
    d.line([(640, 0), (640, H)], fill=CREAM, width=8)
    draw_eye(d, 320, 430, 560, dry=0.0)
    draw_eye(d, 960, 430, 560, dry=1.0)
    # clock arrow centre
    d.ellipse([575, 360, 705, 490], fill=MUSTARD, outline=PLUM, width=8)
    d.line([(640, 425), (640, 385)], fill=PLUM, width=10)
    d.line([(640, 425), (672, 445)], fill=PLUM, width=10)
    text_block(d, ["DON'T BLINK!"], 48, 40, 138, [CREAM])
    return img

def small_sheet(imgs, labels, path):
    """Mobile feed 320 + sidebar 168 + grayscale check."""
    rows = []
    for img, lab in zip(imgs, labels):
        feed = img.resize((320, 180)); side = img.resize((168, 94))
        gray = img.convert("L").convert("RGB").resize((320, 180))
        row = Image.new("RGB", (320+168+320+40, 210), "white")
        row.paste(feed, (0, 24)); row.paste(side, (336, 24)); row.paste(gray, (520, 24))
        dd = ImageDraw.Draw(row); dd.text((4, 2), f"{lab}   feed 320px        sidebar 168px     grayscale", fill="black", font=font(20, True))
        rows.append(row)
    sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)), "white")
    y = 0
    for r in rows:
        sheet.paste(r, (0, y)); y += r.height
    sheet.save(path); print(path, sheet.size)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "thumbnails-v2"
    os.makedirs(out, exist_ok=True)
    imgs = [variant_a(), variant_b(), variant_c()]
    names = ["thumbnail-A-hero-mascot.png", "thumbnail-B-eye-closeup.png", "thumbnail-C-before-after.png"]
    for img, n in zip(imgs, names):
        img.save(os.path.join(out, n)); print(os.path.join(out, n), img.size)
    small_sheet(imgs, ["A hero+mascot", "B eye close-up", "C before/after"], os.path.join(out, "small-size-test.png"))
