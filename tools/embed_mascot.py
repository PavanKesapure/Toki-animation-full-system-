#!/usr/bin/env python3
"""Inline mascot/mascot.svg into a composition at the <!--MASCOT_SVG--> marker.
Keeps compositions deterministic (no async fetch) while mascot.svg stays the
single source of truth. Re-run after editing the rig.
Usage: python3 tools/embed_mascot.py compositions/hello-mascot/index.html"""
import re, sys
path = sys.argv[1]
svg = open("mascot/mascot.svg").read()
html = open(path).read()
if "<!--MASCOT_SVG-->" in html:
    html = html.replace("<!--MASCOT_SVG-->", svg)
else:  # refresh a previously embedded copy
    html = re.sub(r'<svg xmlns="http://www\.w3\.org/2000/svg" viewBox="0 0 600 700".*?</svg>',
                  lambda _: svg, html, count=1, flags=re.S)
open(path, "w").write(html)
print(f"{path}: mascot embedded ({len(svg)} bytes)")
