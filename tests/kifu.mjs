// 棋譜（KIF形式）の読み取りの確認: node tests/kifu.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
globalThis.self=globalThis;for(const f of['games','kifu'])new Function(readFileSync(new URL(`../docs/${f}.js`,import.meta.url),'utf8'))();
const R=KIFU.read,H='開始日時：2026/3/5 10:00:00\n手合割：平手　　\n先手：たろう\n後手：<b>はなこ\n手数----指手---------消費時間--\n';
let k=R(H+'   1 ７六歩(77)   ( 0:01/00:00:01)\n*コメント 9 ９九歩\n   2 ３四歩(33)   ( 0:01/00:00:01)\n   3 ２二角成(88) ( 0:01/00:00:02)+\n   4 同　銀(31)\n   5 ４五角打\n   6 投了\nまで5手で先手の勝ち\n\n変化：4手\n   4 同　飛(82)\n');
assert.deepEqual([k.hc,k.a,k.d,k.e,k.win,k.mv.length],['平手',['たろう','bはなこ'],'2026-03-05','投了',0,5]);
assert.deepEqual(k.mv,[{to:47,pc:1,from:56,pro:0},{to:33,pc:1,from:24,pro:0},{to:16,pc:6,from:64,pro:1},{to:-1,pc:4,from:6,pro:0},{to:41,pc:6,from:-1,pro:0}]);
// 書き方のちがい：改行・BOM・印つき・数字の種類・成った駒・不成・動かした駒を書かない
k=R('\uFEFF手合割：二枚落ち\r\n下手：a\r\n上手：b\r\n1 △6二銀(71)\r\n2 ▲７六歩\r\n3 同 成銀(45)\r\n4 １１竜（12）\r\n5 ３三桂不成(45)\r\n6 切れ負け\r\n');assert(!k.err&&k.hc==='二枚落ち'&&k.a.join()==='a,b'&&k.e==='切れ負け'&&k.win===null);assert(k.mv[1].from===null&&k.mv[2].pc===12&&k.mv[2].pro===0&&k.mv[3].pc===15&&k.mv[3].from===17&&k.mv[4].pro===0);
for(const[t,e]of[['詰み','詰み'],['千日手','千日手'],['持将棋','持将棋'],['中断','中断'],['入玉勝ち','入玉勝ち'],['反則負け','反則負け'],['反則勝ち','反則勝ち']])assert(R(`1 ７六歩(77)\n2 ${t}`).e===e,t);
assert(R('1 ７六歩(77)\nまで1手で時間切れにより後手の勝ち').win===1&&R('1 ７六歩(77)\nまで1手で時間切れにより後手の勝ち').e==='切れ負け'&&R('1 ７六歩(77)').e==='');
assert(R('1 ７六歩(77)\n2 投了\n1 ２六歩(27)').mv.length===1);
// 読めないもの
for(const[t,w]of[['','入っていません'],['こんにちは','指し手が見つかりません'],['+7776FU\n-3334FU','CSA'],['▲７六歩△３四歩','指し手が見つかりません'],['手合割：六枚落ち\n1 ７六歩(77)','六枚落ち'],['後手の持駒：なし\n+---------------------------+\n1 ７六歩(77)','途中の局面'],['1 ７六歩(77)\n3 ２六歩(27)','2手目が抜けて'],['1 ７六歩(77)\n2 あいう','2手目の「あいう」'],['1 同　歩(77)','1手目']])assert(R(t).err?.includes(w),t+' → '+R(t).err);
assert(!R('1 <img src=x>').err.includes('<'));
// 文字の種類（Shift_JIS と UTF-8）
assert(KIFU.decode(new TextEncoder().encode('７六歩'))==='７六歩'&&KIFU.decode(Uint8Array.from([0x82,0x56,0x98,0x5a,0x95,0xe0]))==='７六歩');
// 保存：終わり方の一覧が games.js とそろっている。名前の記号と長さ、壊れた印
const g=(im)=>GAMES.fix([{id:1,d:'',w:0,over:'x',lv:2,hc:'平手',me:0,mv:[1],im}])[0];
for(const e of KIFU.END)assert(g({a:['a','b'],e}).im.e===e);assert.deepEqual(g({a:['<i>'+'x'.repeat(30),''],e:'投了',v:1}).im,{a:['i'+'x'.repeat(19),''],e:'投了',v:1});for(const x of[null,1,{a:['a'],e:'投了'},{a:['a','b'],e:'z'}])assert(!g(x).im);
console.log('OK');
