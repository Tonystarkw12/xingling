#!/usr/bin/env bash
# sync-dist.sh — 将 xingling-game 的 Vite 构建产物同步到鸿蒙工程的 rawfile
#
# 用法: 在 xingling-game 根目录运行  bash harmony/sync-dist.sh
# 前提: 先执行 `npm run build` 生成 dist/
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist"
RAW="$ROOT/harmony/entry/src/main/resources/rawfile"

if [ ! -d "$DIST" ]; then
  echo "[sync-dist] 未找到 $DIST，请先执行 npm run build" >&2
  exit 1
fi

if [ ! -f "$DIST/index.html" ]; then
  echo "[sync-dist] $DIST/index.html 不存在，构建可能失败" >&2
  exit 1
fi

echo "[sync-dist] 同步 dist/ -> harmony rawfile"
rm -rf "$RAW"
mkdir -p "$RAW"
cp -r "$DIST/." "$RAW/"

count=$(find "$RAW" -type f | wc -l | tr -d ' ')
size=$(du -sh "$RAW" | cut -f1)
echo "[sync-dist] 完成: $count 个文件, $size"
echo "[sync-dist] 下一步: cd harmony && ohpm install && hvigorw assembleHap"
