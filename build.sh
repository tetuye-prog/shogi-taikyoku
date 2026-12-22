#!/bin/sh
# engine/engine.c をブラウザ用に変換して docs/engine.js を作り直す（要: pip install ziglang）
set -e
cd "$(dirname "$0")"
python3 -m ziglang cc --target=wasm32-freestanding -mcpu=generic+bulk_memory -O3 -fno-builtin -nostdlib -Wl,--no-entry -Wl,-z,stack-size=4194304 -o /tmp/engine.wasm engine/wasm.c
{ printf '// WebAssembly build of engine/engine.c (base64). Rebuild with ./build.sh\nself.ENGINE_B64="'; base64 < /tmp/engine.wasm | tr -d '\n'; printf '";\n'; } > docs/engine.js
echo "docs/engine.js を更新しました。docs/sw.js の CACHE の番号も上げてください。"
