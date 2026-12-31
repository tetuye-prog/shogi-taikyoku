// 間違えた手の復習（次の一手）の保存と出題日の計算（画面なし）。保存は shogi-fuku
// 1問={id '対局-手数', g 対局の番号, d 対局日, lv, hc, me, mv その局面までの手順, x 実戦の手, m 最善手, s 最善手の点, v 実戦の手の点, pv 読み筋, k:1なら詰みを逃した局面,
//      l 続けて正解した回数（DONE で「覚えた」）, nx 次に出す日, t 解いた回数, o 1回で正解した回数, im:1なら読み込んだ棋譜から}
{
const KEY='shogi-fuku',MAX=300,GAP=[1,3,7,21],DONE=4; // 正解が続くほど間をあける。間違えると翌日に戻る
const HC=['平手','香落ち','角落ち','飛車落ち','二枚落ち','四枚落ち'],int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,mv=m=>int(m,1,131071),D=/^\d{4}-\d\d-\d\d$/;
const ok=p=>p&&typeof p==='object'&&typeof p.id==='string'&&/^\d+-\d+$/.test(p.id)&&int(p.lv,0,10)&&HC.includes(p.hc)&&int(p.me,0,1)&&Array.isArray(p.mv)&&p.mv.every(mv)&&mv(p.x)&&mv(p.m)&&Number.isFinite(p.s)&&Number.isFinite(p.v);
// どんな中身でも、読める問題だけを拾う。新しい対局の順
function fix(a){const s=new Set();return(Array.isArray(a)?a:[]).filter(p=>ok(p)&&!s.has(p.id)&&s.add(p.id)).map(p=>({id:p.id,g:+p.id.split('-')[0],d:D.test(p.d)?p.d:'',lv:p.lv,hc:p.hc,me:p.me,mv:p.mv,x:p.x,m:p.m,s:p.s,v:p.v,pv:Array.isArray(p.pv)&&p.pv[0]===p.m&&p.pv.every(mv)?p.pv:[p.m],k:p.k?1:0,l:int(p.l,0,DONE)?p.l:0,nx:D.test(p.nx)?p.nx:'',t:int(p.t,0,1e6)?p.t:0,o:int(p.o,0,1e6)?p.o:0,...(p.im?{im:1}:{})})).sort((x,y)=>y.g-x.g||x.mv.length-y.mv.length)}
function load(){let a;try{a=JSON.parse(localStorage.getItem(KEY))}catch{}return fix(a)}
// 多すぎる分は、覚えた問題の古いものから、次に古いものから消す
function trim(a,max){let n=a.length-max;if(n<=0)return a;const x=new Set();for(const f of[p=>p.l>=DONE,()=>1])for(let i=a.length-1;i>=0&&n>0;i--)if(f(a[i])&&!x.has(a[i])){x.add(a[i]);n--}return a.filter(p=>!x.has(p))}
function store(a){for(let k=0;k<12;k++){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch{if(a.length<2)return false;a=trim(a,Math.floor(a.length*.8))}}return false}
// 問題を加える。同じ局面はすでにある方を残す。加わった数を返す
function add(l){const a=load(),h=new Set(a.map(p=>p.id)),n=fix(l).filter(p=>!h.has(p.id));return n.length&&store(trim(fix([...n,...a]),MAX))?n.length:0}
const plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
// 最初の1回の結果を記録する。予定より早く解いた正解では先へ進めない（同じ日に何度解いても1回分）。次に出す日を返す（覚えたら ''）
function ans(id,good,day){const a=load(),p=a.find(q=>q.id===id);if(!p)return null;p.t++;if(good)p.o++;
 if(!good){p.l=0;p.nx=plus(day,1)}else if(p.l<DONE&&p.nx<=day){p.l++;p.nx=p.l<DONE?plus(day,GAP[p.l]):''}store(a);return p.nx}
const due=(a,day)=>a.filter(p=>p.l<DONE&&p.nx<=day),del=id=>store(load().filter(p=>p.id!==id));
self.FUKU={MAX,DONE,fix,load,add,ans,due,del,trim};
}
