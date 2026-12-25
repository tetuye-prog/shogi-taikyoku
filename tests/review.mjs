// 間違えた手の復習の保存と出題日の確認: node tests/review.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
let M={},cap=1e9;globalThis.self=globalThis;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>M[k]??null,setItem:(k,v)=>{if(v.length>cap)throw Error('full');M[k]=v}}});
new Function(readFileSync(new URL('../docs/review.js',import.meta.url),'utf8'))();
const F=FUKU,D='2026-12-30',p=(g,n,o={})=>({id:`${g}-${n}`,d:D,lv:2,hc:'平手',me:0,mv:Array(n).fill(7),x:5,m:6,s:100,v:-400,pv:[6,7],k:0,l:0,nx:D,t:0,o:0,...o});
for(const b of[null,1,'x',{},[null,3],[p(1,2,{id:'a'})],[p(1,2,{mv:['a']})],[p(1,2,{m:0})],[p(1,2,{lv:99})],[p(1,2,{hc:'x'})],[p(1,2,{s:null})]])assert(F.fix(b).length===0,JSON.stringify(b));
assert(F.fix([p(1,2),p(1,2),p(1,2,{id:'1-2'})]).length===1&&F.fix([p(1,2,{pv:[9]})])[0].pv.join()==='6');
assert(F.add([p(1,8),p(1,4),p(2,6)])===3&&F.add([p(1,8),p(3,2)])===1&&F.load().map(q=>q.id).join()==='3-2,2-6,1-4,1-8');
// 正解が続くと 3日・7日・21日後、4回目で覚える。年をまたいでも数えられる
assert(F.ans('1-4',true,D)==='2027-01-02'&&F.ans('1-4',true,D)==='2027-01-02');assert(!F.due(F.load(),D).some(q=>q.id==='1-4')&&F.due(F.load(),'2027-01-02').length===4);
assert(F.ans('1-4',true,'2027-01-05')==='2027-01-12'&&F.ans('1-4',true,'2027-01-12')==='2027-02-02'&&F.ans('1-4',true,'2027-02-02')==='');let q=F.load().find(q=>q.id==='1-4');assert(q.l===4&&q.t===5&&q.o===5&&!F.due(F.load(),'2030-01-01').includes(q));
// 覚えた問題も、間違えれば翌日にまた出る。その日のうちに解き直しても進まない
assert(F.ans('1-4',false,'2027-03-31')==='2027-04-01'&&F.ans('1-4',true,'2027-03-31')==='2027-04-01'&&F.load().find(q=>q.id==='1-4').l===0);assert(F.ans('9-9',true,D)===null);
F.del('3-2');assert(F.load().length===3);
// 上限：覚えた問題の古いものから消える
let a=F.fix(Array.from({length:310},(_,i)=>p(i+10,3,{l:i>=300?4:0})));M['shogi-fuku']=JSON.stringify(a);assert(F.add([p(999,3)])===1);let L=F.load();assert(L.length===300&&L[0].g===999&&!L.some(q=>q.l===4)&&L.at(-1).g===11);
// 空きが足りないときは減らして残す。入らないときは前の保存を壊さない
cap=JSON.stringify(L).length/2;assert(F.add([p(1000,3)])===1&&F.load()[0].g===1000);const s=M['shogi-fuku'];cap=5;assert(F.add([p(1001,3)])===0&&M['shogi-fuku']===s);console.log('OK');
