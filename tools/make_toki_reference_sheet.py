#!/usr/bin/env python3
"""Build the Toki thumbnail reference pack from mascot-v3 QA shots.

Prerequisite: mascot-v3/qa/shots/*.png must exist. Regenerate them first:
    cd mascot-v3 && node qa/make_contact_sheet.mjs
(needs puppeteer-core from `npm install` and a Chromium; set CHROME_PATH
if the script cannot find one.)

Then from the repo root:
    python3 tools/make_toki_reference_sheet.py

Outputs (binary PNGs, intentionally not committed to the repo):
    agents/thumbnail/toki-reference/toki-reference-sheet.png      (3 poses)
    agents/thumbnail/toki-reference/toki-canonical-present.png
    agents/thumbnail/toki-reference/toki-canonical-surprised.png

Identity lock + protocol: agents/thumbnail/TOKI-REFERENCE.md
"""
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, "mascot-v3", "qa", "shots")
OUT = os.path.join(ROOT, "agents", "thumbnail", "toki-reference")

POSES = ["pose-present.png", "expr-surprised.png", "pose-pointUp.png"]


def main():
    missing = [p for p in POSES if not os.path.exists(os.path.join(SHOTS, p))]
    if missing:
        print("Missing QA shots:", ", ".join(missing))
        print("Regenerate first:  cd mascot-v3 && node qa/make_contact_sheet.mjs")
        return 1
    try:
        from PIL import Image
    except ImportError:
        print("Pillow chahiye:  pip install pillow")
        return 1

    os.makedirs(OUT, exist_ok=True)
    imgs = [Image.open(os.path.join(SHOTS, p)).convert("RGB") for p in POSES]
    h = max(i.height for i in imgs)
    imgs = [i.resize((round(i.width * h / i.height), h)) for i in imgs]
    sheet = Image.new("RGB", (sum(i.width for i in imgs), h), (255, 243, 223))
    x = 0
    for i in imgs:
        sheet.paste(i, (x, 0))
        x += i.width
    sheet.save(os.path.join(OUT, "toki-reference-sheet.png"))
    shutil.copy(os.path.join(SHOTS, "pose-present.png"),
                os.path.join(OUT, "toki-canonical-present.png"))
    shutil.copy(os.path.join(SHOTS, "expr-surprised.png"),
                os.path.join(OUT, "toki-canonical-surprised.png"))
    print("Reference pack ready:", OUT)
    for f in sorted(os.listdir(OUT)):
        print(" -", f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
