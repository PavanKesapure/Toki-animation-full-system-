#!/usr/bin/env python3
"""Restore binary assets packed in assets-pack/ (base64 text chunks).

Why: the GitHub snapshot route used to publish this repo accepts UTF-8
text only, so binary assets (Toki reference PNGs, mascot pose/expression
shots, thumbnails, narration MP3s, Rhubarb Lip Sync binary + resources)
travel as a zip split into base64 chunks. Run once after cloning:

    python3 tools/unpack_assets.py

Files land at their original repo paths and are sha256-verified against
assets-pack/manifest.json. Safe to re-run; existing identical files are
kept, differing files are overwritten with the packed version.
"""
import base64, hashlib, io, json, os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACK = os.path.join(ROOT, "assets-pack")

def main():
    meta = json.load(open(os.path.join(PACK, "manifest.json")))
    raw = b"".join(
        base64.b64decode(open(os.path.join(PACK, "chunks", n)).read())
        for n in meta["chunks"]
    )
    if hashlib.sha256(raw).hexdigest() != meta["zip_sha256"]:
        sys.exit("assets-pack zip checksum mismatch — chunks incomplete/corrupt")
    z = zipfile.ZipFile(io.BytesIO(raw))
    bad = 0
    for f in meta["files"]:
        dest = os.path.join(ROOT, f["path"])
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        data = z.read(f["path"])
        if hashlib.sha256(data).hexdigest() != f["sha256"]:
            print("CHECKSUM FAIL", f["path"]); bad += 1; continue
        with open(dest, "wb") as fh:
            fh.write(data)
        if f["path"] == "tools/rhubarb":
            os.chmod(dest, 0o755)
    print(f"restored {len(meta['files']) - bad}/{len(meta['files'])} asset files")
    if bad:
        sys.exit(1)

if __name__ == "__main__":
    main()
