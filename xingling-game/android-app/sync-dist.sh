#!/usr/bin/env bash
# Sync xingling-game/dist into the Android WebView assets.
# Usage: bash android-app/sync-dist.sh (from xingling-game root or anywhere)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist"
WWW="$ROOT/android-app/app/src/main/assets/www"

if [ ! -d "$DIST" ]; then
  echo "[sync-dist] dist not found at $DIST; run npm run build in $ROOT first" >&2
  exit 1
fi

if [ ! -f "$DIST/index.html" ]; then
  echo "[sync-dist] $DIST/index.html missing; web build is incomplete" >&2
  exit 1
fi

echo "[sync-dist] Syncing $DIST/ -> $WWW/"
rm -rf "$WWW"
mkdir -p "$WWW"
cp -r "$DIST/." "$WWW/"

count=$(find "$WWW" -type f | wc -l | tr -d ' ')
size=$(du -sh "$WWW" | cut -f1)
echo "[sync-dist] Done: $count files, $size"
