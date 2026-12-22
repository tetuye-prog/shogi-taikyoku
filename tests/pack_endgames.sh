#!/bin/sh
# make_endgames の出力をまとめて docs/endgames.js にする: tests/pack_endgames.sh 出力ファイル...
cat "$@" | sort -u | python3 -c "
import sys
print('// 終盤モードの局面。「自分の詰み手数 相手の詰み手数 盤81マス+持駒(先手 歩〜飛, 後手 歩〜飛)」32進1文字ずつ')
print('self.ENDGAMES='+chr(96)+sys.stdin.read().strip()+chr(96)+'.split(/\\\\n/);')" > "$(dirname "$0")/../docs/endgames.js"
