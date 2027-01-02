// 記録の書き出し・読み込みと、段級位の推移の確認: node tests/backup.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
let M={},cap=1e9;const size=()=>Object.values(M).reduce((a,v)=>a+v.length,0);
globalThis.self=globalThis;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>M[k]??null,removeItem:k=>{delete M[k]},setItem:(k,v)=>{v=String(v);if(size()-(M[k]||'').length+v.length>cap)throw Error('full');M[k]=v}}});
for(const f of['record','games','review','shapes','tesuji','waza','hibi','tsume','backup'])new Function(readFileSync(new URL(`../docs/${f}.js`,import.meta.url),'utf8'))();
const K=KIROKU,ok=()=>true,J=k=>JSON.parse(M[k]),c=o=>JSON.parse(JSON.stringify(o));
const g=(o={})=>({w:0,lv:2,hc:'平手',me:0,sty:'棒銀',tm:0,ply:80,md:0,ast:0,d:'2026-01-01',...o});
// ---- 推移：1局ごとに残り、前の版の記録（h なし）からも同じ線を計算し直せる
let L=RECORD.fix();for(let i=0;i<60;i++)RECORD.add(L,g({w:i%3?0:1,lv:i%5,ast:i%7===6?1:0,d:`2026-01-${String(1+i%28).padStart(2,0)}`,hc:i%4?'平手':'角落ち'}));
assert(L.h.length===L.n&&L.h.at(-1)[1]===L.r&&L.h.at(-1)[2]===L.k);let old=c(L);delete old.h;assert.deepEqual(RECORD.fix(old).h,L.h);assert.deepEqual(RECORD.fix(c(L)),L);
old.r+=50;assert(RECORD.fix(old).h.length===1);old=c(L);delete old.h;old.g.shift();assert(RECORD.fix(old).h.length===1&&RECORD.fix(old).h[0][1]===L.r);
assert(RECORD.fix({h:[null,[1,2],['x',500,2],['2026-01-01','a',1],['2026-01-01',500,99]]}).h.join()===',500,2'&&RECORD.fix({}).h.length===0);
for(let i=0;i<1100;i++)RECORD.add(L,g({w:i%2}));assert(L.h.length===1000&&L.g.length===100);
// ---- 書き出して、空の端末で読み込むと、全部が元どおりになる
const mk=(n,o={})=>{M={};const L=RECORD.fix();for(let i=0;i<n;i++)RECORD.add(L,g());RECORD.store(L);return L};
mk(5);const G=[1,2,3].map(i=>({id:i,d:'2026-01-0'+i,w:0,over:'まで3手で詰み。',lv:2,hc:'平手',me:0,sty:'棒銀',tm:0,mv:[i,i+1],tu:[],sh:[],ast:0,f:0,q:0}));
M['shogi-games']=JSON.stringify(G);const q=(id,t=0)=>({id,g:+id.split('-')[0],d:'2026-01-01',lv:2,hc:'平手',me:0,mv:[1],x:3,m:4,s:100,v:-300,pv:[4],k:0,l:t?1:0,nx:'2026-01-05',t,o:t});M['shogi-fuku']=JSON.stringify([q('1-5',2),q('2-7')]);
M['shogi-zukan']=JSON.stringify({[SHAPES.L[0].n]:[3,1,'2026-01-02'],[SHAPES.L[1].n]:[0,2,'']});M['shogi-hibi']=JSON.stringify({v:1,d:{'2026-01-01':[1,0],'2026-01-02':[3,4]}});M['shogi-tsume']=JSON.stringify({n:4,best:9,d:'2026-01-02',last:[3,9]});M['shogi-waza']=JSON.stringify({w1a:'2026-01-02'});
M['shogi-set']=JSON.stringify({snd:0,fx:1,shp:1,hm:1,rd:2,cd:1,vs:0});M['shogi-bag']=JSON.stringify({sty:['棒銀'],op0:[3]});M['shogi-v1']=JSON.stringify({lv:2,sd:0,hc:'平手',me:0,sty:'棒銀',mv:[1,2],over:null,tu:[],el:0,sh:[],tm:0});
const file=K.pack('2026-01-05'),src=c(M);let r=K.read('\uFEFF'+file,ok);assert(!r.err&&r.d==='2026-01-05');M={};assert(K.write(K.over(K.now(),r.data),'2026-01-06'));for(const k of K.KEYS){const a=JSON.parse(src[k]),b=J(k);if(k==='shogi-games'||k==='shogi-fuku')a.sort((x,y)=>String(y.id).localeCompare(String(x.id))),b.sort((x,y)=>String(y.id).localeCompare(String(x.id)));assert.deepEqual(b,a,k)}
assert.deepEqual(K.sum(K.now()),{k:J('shogi-log').k,n:5,games:3,fuku:2,zukan:1,tsume:9,waza:1,days:2});
// ---- 使えないファイルは断る。中身の一部がおかしいときは、そこだけ捨てる
for(const t of['','{oops',file.slice(0,-20),'[]','null','{"app":"x","data":{}}','{"app":"shogi-taikyoku","v":1,"data":{}}','{"app":"shogi-taikyoku","v":2,"data":{}}'])assert(K.read(t,ok).err,t);
const bad=JSON.parse(file);bad.data['shogi-games'].push({id:9},null);bad.data['shogi-games'][0].sty='<img src=x onerror=1>';bad.data['shogi-set']={snd:5,rd:1,zz:1};bad.data['shogi-tsume']={n:'a',best:-1,last:['<b>']};bad.data['shogi-v1'].lv=99;bad.data['shogi-hibi'].d['9']=[1,1];bad.data['shogi-bag']={__proto__x:1,sty:'x',end5:[1,null,{}]};
r=K.read(JSON.stringify(bad),ok);assert(!r.err&&r.data['shogi-games'].length===3&&!JSON.stringify(r.data).includes('<')&&!('shogi-v1'in r.data));assert.deepEqual(r.data['shogi-set'],{rd:1});assert.deepEqual(r.data['shogi-tsume'],{n:0,best:0,d:'',last:[]});assert.deepEqual(r.data['shogi-bag'],{end5:[1]});
r=K.read(file,p=>!p.mv.includes(3));assert(r.data['shogi-games'].map(x=>x.id).join()==='1'&&r.data['shogi-fuku'].length===0);
// ---- 合わせる：同じものは1つ、勝敗は多い方、設定と指しかけはこの端末のまま。2回合わせても増えない
r=K.read(file,ok);mk(2);M['shogi-games']=JSON.stringify([{...G[2],f:1},{...G[0],id:8}]);M['shogi-fuku']=JSON.stringify([q('1-5',5),q('8-1')]);M['shogi-hibi']=JSON.stringify({v:1,d:{'2026-01-02':[4,1,2],'2026-01-04':[1,0]}});M['shogi-tsume']=JSON.stringify({n:9,best:5,d:'2026-01-04',last:[5]});M['shogi-waza']=JSON.stringify({w1a:'2026-01-05',w2b:'2026-01-04'});M['shogi-set']='{"snd":1}';M['shogi-v1']=JSON.stringify({lv:4,sd:0,hc:'平手',me:0,mv:[]});
const before=c(M);let m=K.merge(K.now(),r.data);assert(m['shogi-log'].n===5&&m['shogi-games'].map(x=>x.id).join()==='8,3,2,1'&&m['shogi-games'][1].f===1&&m['shogi-fuku'].length===3&&m['shogi-fuku'].find(p=>p.id==='1-5').t===5);
assert.deepEqual(m['shogi-waza'],{w1a:'2026-01-02',w2b:'2026-01-04'});assert.deepEqual(m['shogi-hibi'].d,{'2026-01-01':[1,0],'2026-01-02':[7,4,2],'2026-01-04':[1,0]});assert.deepEqual(m['shogi-tsume'],{n:9,best:9,d:'2026-01-02',last:[5]});assert(m['shogi-set'].snd===1&&m['shogi-v1'].lv===4&&m['shogi-zukan'][SHAPES.L[0].n][0]===3);
assert.deepEqual(c(K.merge(c(m),r.data)),c(m));mk(9);assert(K.merge(K.now(),r.data)['shogi-log'].n===9);
// ---- 読み込む前に戻せる。30日を過ぎると消える
M=c(before);assert(K.write(m,'2026-01-06')&&J('shogi-log').n===5&&K.mae('2026-02-05'));assert(K.undo('2026-01-07'));assert.deepEqual(M,before);
K.write(m,'2026-01-06');assert(K.mae('2026-02-06')===null&&!M['shogi-mae']&&!K.undo('2026-02-06'));
// 途中で入りきらなければ、1つも変えない。控えだけ入らないときは、読み込みはできる
M=c(before);cap=size()+200;assert(!K.write(m,'2026-01-06'));assert.deepEqual(M,before);cap=JSON.stringify(m).length+100;assert(K.write(m,'2026-01-06')&&!M['shogi-mae']&&J('shogi-games').length===4);cap=1e9;
K.mark('2026-01-06');assert(K.last()==='2026-01-06');M['shogi-kaki']='{x';assert(K.last()==='');console.log('OK');
