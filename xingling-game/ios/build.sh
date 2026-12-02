#!/usr/bin/env bash
# build.sh — 构建 xingling-game iOS 端 IPA（xtool）
#
# 前置: 已安装 xtool，且 xingling-game 已 npm run build
#   xtool 路径通过 XTOOL_BIN 环境变量指定，默认 ~/.local/bin/xtool
#   需已执行 `xtool sdk install <Xcode.xip>` 装好 Darwin Swift SDK
#
# 重要: xtool 的 SwiftNIO 事件循环在 stdin=/dev/null 时会触发 epoll_ctl EPERM
#   崩溃。本脚本用 `script -qec` 伪终端包裹所有 xtool 调用，规避此问题。
#
# 用法: bash ios/build.sh
# 产物: ios/build/xingling.ipa（--sign 时）或 xingling.app
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
XTOOL="${XTOOL_BIN:-$HOME/.local/bin/xtool}"

if [ ! -x "$XTOOL" ]; then
  echo "[ios-build] 未找到 xtool 于 $XTOOL" >&2
  echo "[ios-build] 请设置 XTOOL_BIN 指向 xtool 可执行文件" >&2
  exit 1
fi

cd "$ROOT/ios"

# 用伪终端包裹，避免 stdin=/dev/null 触发 epoll_ctl EPERM
xt() {
  script -qec "$XTOOL $*" /dev/null 2>&1
}

# SDK 未装时直接报清晰错误，避免无谓构建
if ! xt "sdk status" | grep -qi "installed"; then
  echo "[ios-build] Darwin Swift SDK 未安装。" >&2
  echo "[ios-build] 请先执行: xtool sdk install /path/to/Xcode.xip --slim" >&2
  exit 1
fi

# --sign 需 Apple 开发者认证；未认证时退化为不签名的 app/ipa
if xt "auth status" | grep -q "Logged in"; then
  xt "dev build -c release --sign --ipa"
else
  echo "[ios-build] 未认证，构建未签名 IPA"
  xt "dev build -c release --ipa"
fi

# xtool 的 IPA 产物路径在 ios/xtool/ 或 ios/build/，统一定位
IPA=$(find "$ROOT/ios" -name "*.ipa" -newer "$ROOT/ios/Package.swift" 2>/dev/null | head -1)
[ -z "$IPA" ] && IPA=$(find "$ROOT/ios" -name "xingling.ipa" 2>/dev/null | head -1)
echo "[ios-build] IPA: $IPA"
