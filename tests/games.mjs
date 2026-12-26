// 過去の対局の保存の確認: node tests/games.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
let M={},cap=1e9;globalThis.self=globalThis;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>M[k]??null,setItem:(k,v)=>{if(v.length>cap)throw Error('full');M[k]=v}}});
new Function(readFileSync(new URL('../docs/games.js',import.meta.url),'utf8'))();
const G=GAMES,g=(o={})=>({d:'2026-01-01',w:0,over:'まで3手で詰み。',lv:2,hc:'平手',me:0,sty:'棒銀',tm:0,mv:[1,2,3],tu:[],sh:[],ast:0,...o});
// 壊れた中身は、その対局だけを捨てる
for(const b of[null,1,'x',{},[null,3,{id:1}],[{...g(),id:1,mv:[]}],[{...g(),id:1,mv:[1,'a']}],[{...g(),id:1,lv:99}],[{...g(),id:1,hc:'x'}]])assert(G.fix(b).length===0,JSON.stringify(b));
assert(G.fix([{...g(),id:1},{...g(),id:1},{...g(),id:2},null]).map(x=>x.id).join()==='2,1');assert(!G.fix([{...g(),id:1,an:{ev:[1],bad:[]}}])[0].an);
// 途中の局面から始めた対局の印。壊れていたら印だけを捨てる
const op={k:1,a:['矢倉','雁木'],n:2};assert.deepEqual(G.fix([{...g({op}),id:1}])[0].op,op);for(const x of[null,3,{a:[1,2],n:1},{...op,n:4},{...op,n:0},{...op,a:['x']}]){const r=G.fix([{...g({op:x}),id:1}]);assert(r.length===1&&!r[0].op)}
const a=G.add(g());assert(a&&G.add(g())===a&&G.load().length===1);const b=G.add(g({mv:[1,2]}));assert(b>a&&G.load()[0].id===b);
assert(G.put(a,{an:{ev:[0,1,2,3],bad:[{n:1,d:300,t:'x',pv:'y'}]},f:1})&&G.load()[1].an.ev.length===4&&!G.put(5,{f:1}));G.del(b);assert(G.load().length===1);
// 201局目からは古いものが消える。「残す」は消えない
for(let i=0;i<300;i++)G.add(g({mv:[4,i+1]}));let L=G.load();assert(L.length===200&&L.at(-1).id===a&&L[0].mv[1]===300&&L[198].mv[1]===102);
// 全部が「残す」でも、新しい1局は入る
assert(G.trim(L.map(x=>({...x,f:1})),100).length===200);M['shogi-games']=JSON.stringify(L.map(x=>({...x,f:1})));assert(G.add(g({mv:[9,9]}))&&G.load().length===201);
// 空きが足りないときは古いものを減らして新しい1局を残す。まったく入らないときは、前の保存を壊さない
M['shogi-games']=JSON.stringify(L);cap=JSON.stringify(L).length/2;assert(G.add(g({mv:[8,8]}))&&G.load()[0].mv[0]===8&&G.load().at(-1).id===a&&G.load().length>60);
const s=M['shogi-games'];cap=10;assert(G.add(g({mv:[7]}))===0&&M['shogi-games']===s);console.log('OK');
