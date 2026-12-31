// 確認用の代役。docs/doki/code.txt（Google側のコード）を、スプレッドシートのまねの上で動かす。node mock.mjs 記録ファイル かぎ ポート
// 本物と同じく、返事は別の住所（/r/番号）へ回し、前もっての問い合わせ（OPTIONS）は断る
import http from 'node:http';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import{fileURLToPath}from'node:url';
const[,,F,KEY,PORT]=process.argv,H=path.dirname(fileURLToPath(import.meta.url));
let G=null,R=1000,C=26;try{({G,R,C}=JSON.parse(fs.readFileSync(F,'utf8')))}catch{}
const S={getLastRow:()=>{let n=G.length;while(n&&G[n-1].every(x=>x===''))n--;return n},getLastColumn:()=>Math.max(0,...G.map(r=>r.findLastIndex(x=>x!=='')+1)),getMaxRows:()=>R,getMaxColumns:()=>C,insertRowsAfter:(a,n)=>{R+=n},insertColumnsAfter:(a,n)=>{C+=n},deleteRows:(a,n)=>{G.splice(a-1,n);R-=n},
 getRange(r,c,h,w){if(r<1||h<1||w<1||r+h-1>R||c+w-1>C)throw Error('範囲の外 '+[r,c,h,w]);return{getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>G[r-1+i]?.[c-1+j]??'')),
  setValues(v){if(v.length!==h||v.some(x=>x.length!==w))throw Error('大きさがちがう');v.forEach((x,i)=>{while(G.length<r+i)G.push([]);x.forEach((y,j)=>{if(typeof y==='string'){if(y.length>50000)throw Error('50000字をこえた');if(/^[=+]/.test(y))throw Error('式になる');if(y!==''&&!isNaN(y))y=+y;if(/[\uD800-\uDBFF]$/.test(y))throw Error('字が割れた')}const q=G[r-1+i];while(q.length<c+j)q.push('');q[c-1+j]=y})})}}}};
const X=vm.createContext({JSON,Date,Math,Object,Array,String,Number,SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:()=>G&&S,insertSheet:()=>{G=[];return S}}),flush(){}},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}});
vm.runInContext(fs.readFileSync(H+'/../docs/doki/code.txt','utf8').replace('__KEY__',KEY)+';this.P=doPost;this.D=doGet',X);
const out={};let n=0;
http.createServer((q,a)=>{const m=/^\/r\/(\d+)$/.exec(q.url);if(m){a.writeHead(200,{'Access-Control-Allow-Origin':'*','Content-Type':'application/json; charset=utf-8'});return a.end(out[m[1]])}
 if(q.method==='OPTIONS'){a.writeHead(405);return a.end()}const c=[];q.on('data',x=>c.push(x)).on('end',()=>{const r=q.method==='POST'?X.P({postData:{contents:Buffer.concat(c).toString()}}):X.D();fs.writeFileSync(F,JSON.stringify({G,R,C}));out[++n]=r.t;a.writeHead(302,{Location:'/r/'+n,'Access-Control-Allow-Origin':'*'});a.end()})}).listen(+PORT,'127.0.0.1');
