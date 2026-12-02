#!/usr/bin/env bash
# build.sh — 构建 xingling-game 鸿蒙端 HAP
#
# 前置: 已安装 HarmonyOS commandline-tools，且 xingling-game 已 npm run build
#   命令行工具路径通过 DEVECO_SDK_HOME 或 COMMANDLINE_TOOLS 环境变量指定，
#   默认 /home/tony/commandline/command-line-tools
#
# 用法: bash harmony/build.sh
# 产物: harmony/entry/build/default/outputs/default/*.hap
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CLT="${COMMANDLINE_TOOLS:-${DEVECO_SDK_HOME:-/home/tony/commandline/command-line-tools}}"
PLUGIN="$CLT/hvigor/hvigor-ohos-plugin"
CONFIG="$ROOT/harmony/hvigor/hvigor-config.json5"

if [ ! -d "$PLUGIN" ]; then
  echo "[harmony-build] 未找到 hvigor-ohos-plugin 于 $PLUGIN" >&2
  echo "[harmony-build] 请设置 COMMANDLINE_TOOLS 指向 commandline-tools 目录" >&2
  exit 1
fi

# 将插件路径注入 hvigor-config（CI 路径与本机不同，动态写入）
python3 - "$CONFIG" "$PLUGIN" <<'PY'
import json, re, sys
cfg, plugin = sys.argv[1], sys.argv[2]
text = open(cfg, encoding="utf-8").read()
# 保留注释的简单替换：重写 dependencies 段
import json as j
data = j.loads(text)
data["dependencies"]["@ohos/hvigor-ohos-plugin"] = "file:" + plugin
open(cfg, "w", encoding="utf-8").write(j.dumps(data, indent=2, ensure_ascii=False))
print(f"[harmony-build] hvigor-config plugin -> {plugin}")
PY

export PATH="$CLT/bin:$PATH"
cd "$ROOT/harmony"

ohpm install
hvigorw assembleHap

HAP_DIR="$ROOT/harmony/entry/build/default/outputs/default"
echo "[harmony-build] HAP 产物: $HAP_DIR"
ls -la "$HAP_DIR"
