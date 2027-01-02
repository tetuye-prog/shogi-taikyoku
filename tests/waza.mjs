// 手筋の練習問題の確認: node tests/waza.mjs （1問ごとに3秒×2回読み直すので、200問で20分ほど）／ node tests/waza.mjs quick … 読み直しを除く
// 手順が合法か、正解の手がその名前の手筋と判定されるか、ほかの手よりはっきり良いか、記録の形を確かめる
import assert from 'node:assert';import fs from 'node:fs';
const{put,names,check,NAMES}=await import('./make_waza.mjs');
const st={};globalThis.localStorage={getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=String(v)}};
(0,eval)(fs.readFileSync(new URL('../docs/waza.js',import.meta.url),'utf8'));
const L=WAZA.L;assert(L.length>=60&&NAMES.every(n=>L.some(x=>x.n===n))&&new Set(L.map(x=>x.id)).size===L.length&&new Set(L.map(x=>x.sp)).size===L.length);
const bad=[];for(const[i,x]of L.entries()){const t=`${i} ${x.n}`;assert(NAMES.includes(x.n)&&/^[0-9a-v]{95}0$/.test(x.sp)&&x.line.length%2,t);
 // 駒の数が40枚で、歩が2枚並ばない
 const v=[...x.sp].map(c=>parseInt(c,32)),n=Array(9).fill(0);v.slice(0,81).forEach(p=>p&&n[(p&15)===8?8:p&7]++);for(let t=1;t<8;t++)n[t]+=v[80+t]+v[87+t];assert.deepEqual(n.slice(1),[18,4,4,4,4,2,2,2],t);
 put(x.sp);x.line.forEach((m,j)=>{const f=names(m,1);assert(f,`${t} 指せない手 ${j+1}`);if(!j)assert.equal(f[0]?.n,x.n,t)});
 if(process.argv[2]!=='quick'){const r=check(x.sp,3000,1);if(typeof r==='string'||r.n!==x.n||r.line[0]!==x.line[0])bad.push(t+' '+(r.n||r))}}
// 記録
const a=L[0].id;assert(WAZA.add(a,'2027-01-02')&&!WAZA.add(a,'2027-01-03')&&WAZA.load()[a]==='2027-01-02'&&WAZA.count()[0]===1);
assert.deepEqual(WAZA.fix({[a]:'2027-01-02','<b>':'2027-01-02',wx:5,wy:'<i>'}),{[a]:'2027-01-02'});assert.deepEqual(WAZA.fix(null),{});
assert.deepEqual(WAZA.merge({w1:'2027-01-05',w2:'2027-01-01'},{w1:'2027-01-03',w3:'2027-01-04'}),{w1:'2027-01-03',w2:'2027-01-01',w3:'2027-01-04'});
st['shogi-waza']='{oops';assert.deepEqual(WAZA.load(),{});
for(let i=0;i<50;i++){const p=WAZA.pick('');assert(p.length===10&&new Set(p).size===10&&new Set(p.map(k=>WAZA.get(k).n)).size>=Math.min(8,new Set(L.map(x=>x.n)).size),'かたより')}
const one=L[0].n,ids=WAZA.list(one).map(x=>x.id);WAZA.add(ids[0],'2027-01-02');assert(WAZA.pick(one).at(-1)===ids[0]&&WAZA.pick(one).length===ids.length);
console.log(NAMES.map(n=>n+WAZA.count(n)[1]).join(' '));assert(!bad.length,'合わない問題：\n'+bad.join('\n'));console.log(`OK 手筋の練習 ${L.length}問`);
