#!/usr/bin/env bash
# Rhubarb Lip Sync 1.14.0 setup — official GitHub release se sahi OS build
# download karke tools/ mein extract karta hai aur tools/rhubarb symlink
# banata hai. Binary repo mein nahi hai (87 MB), isliye ye script hai.
#
# Usage:
#   bash tools/setup_rhubarb.sh           # download + extract + verify
#   bash tools/setup_rhubarb.sh --check   # sirf URL HEAD check (download nahi)
#   bash tools/setup_rhubarb.sh --force   # pehle se ho to bhi dobara
#
# Verify: file size official release asset se match (neeche table, GitHub API
# se 2026-12-16 verify) + zip integrity + `rhubarb --version`. Upstream
# checksum publish nahi karta; apna SHA256 ho to RHUBARB_SHA256=... set karo,
# wo bhi check hoga.
#
# Uske baad cues aise bante hain (episode folder se):
#   ../../tools/rhubarb --extendedShapes GHX -f json -o cues.json \
#     -d narration.txt voice.wav
# Phir cues.json ke mouthCues three-kit/toki.js ko do (TOKI-3D.md dekho).
set -euo pipefail

VERSION="1.14.0"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOLS="$ROOT/tools"

case "$(uname -s)" in
  Linux*)               OS="Linux";   EXE="rhubarb";     SIZE=87225003 ;;
  Darwin*)              OS="macOS";   EXE="rhubarb";     SIZE=86870942 ;;
  MINGW*|MSYS*|CYGWIN*) OS="Windows"; EXE="rhubarb.exe"; SIZE=87374842 ;;
  *) echo "ERROR: OS pehchana nahi gaya ($(uname -s)). Manual: https://github.com/DanielSWolf/rhubarb-lip-sync/releases/tag/v$VERSION" >&2; exit 1 ;;
esac

NAME="Rhubarb-Lip-Sync-$VERSION-$OS"
ZIP="$NAME.zip"
URL="https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v$VERSION/$ZIP"
DEST="$TOOLS/$NAME"

if [ "${1:-}" = "--check" ]; then
  echo "HEAD $URL"
  # -I = HEAD, -L = GitHub ka release-assets redirect follow karo
  code="$(curl -sIL -o /dev/null -w '%{http_code}' --max-time 30 "$URL")"
  echo "HTTP $code (expected size $SIZE bytes)"
  [ "$code" = "200" ] || { echo "ERROR: URL sahi nahi lag raha" >&2; exit 1; }
  echo "OK — URL zinda hai. Download ke liye: bash tools/setup_rhubarb.sh"
  exit 0
fi

if [ -x "$DEST/$EXE" ] && [ "${1:-}" != "--force" ]; then
  echo "Rhubarb pehle se hai: $DEST/$EXE"
  "$DEST/$EXE" --version || true
  [ -e "$TOOLS/rhubarb" ] || ln -s "$NAME/$EXE" "$TOOLS/rhubarb"
  echo "tools/rhubarb ready hai. Dobara download ke liye --force."
  exit 0
fi

echo "Download: $URL"
echo "Size: $SIZE bytes (~87 MB) — thoda time lagega"
TMPZIP="$TOOLS/$ZIP.part"
if command -v curl >/dev/null 2>&1; then
  curl -fL --retry 3 -o "$TMPZIP" "$URL"
elif command -v wget >/dev/null 2>&1; then
  wget -O "$TMPZIP" "$URL"
else
  echo "ERROR: curl ya wget chahiye" >&2; exit 1
fi

ACTUAL="$(stat -c%s "$TMPZIP" 2>/dev/null || stat -f%z "$TMPZIP")"
if [ "$ACTUAL" != "$SIZE" ]; then
  echo "ERROR: size match nahi — expected $SIZE, mila $ACTUAL. File rakhi hai: $TMPZIP" >&2
  exit 1
fi
echo "Size OK ($ACTUAL bytes)"

if [ -n "${RHUBARB_SHA256:-}" ]; then
  echo "$RHUBARB_SHA256  $TMPZIP" | sha256sum -c - || { echo "ERROR: SHA256 match nahi" >&2; exit 1; }
  echo "SHA256 OK"
fi

mv "$TMPZIP" "$TOOLS/$ZIP"
echo "Extract: tools/$ZIP -> tools/"
if command -v unzip >/dev/null 2>&1; then
  unzip -q -o "$TOOLS/$ZIP" -d "$TOOLS"
else
  python3 -m zipfile -e "$TOOLS/$ZIP" "$TOOLS"
fi
rm -f "$TOOLS/$ZIP"

[ -f "$DEST/$EXE" ] || { echo "ERROR: extract ke baad $DEST/$EXE nahi mila" >&2; exit 1; }
chmod +x "$DEST/$EXE"
ln -sfn "$NAME/$EXE" "$TOOLS/rhubarb"
echo "Verify:"
"$TOOLS/rhubarb" --version
echo "Done — tools/rhubarb ready hai (lip-sync cues ke liye upar wala command dekho)."
