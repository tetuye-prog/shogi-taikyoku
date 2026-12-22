# 将棋対局

ブラウザで遊べる将棋アプリです。思考エンジンは自作で、サーバーなしで動きます。

- `docs/` アプリ本体（このフォルダをそのまま公開する）
- `engine/engine.c` 思考エンジン（C言語）
- `build.sh` エンジンをブラウザ用に変換する
- `tests/` エンジンの検証（合法手の数、詰み判定、レベル同士の対局）

## 手元で動かす

    cd docs && python3 -m http.server 8000

ブラウザで http://localhost:8000 を開きます。

## 検証

    gcc -O3 -march=native -o /tmp/t tests/engine_test.c && /tmp/t perft
    /tmp/t vs 4 3 40 1     # レベル4と3を40局対局
    gcc -O3 -march=native -o /tmp/m tests/mate_test.c && /tmp/m
