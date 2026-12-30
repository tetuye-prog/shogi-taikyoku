// がちゃん操車場：きまり（画面なし）。node でも動く
// 線路 T[i] は奥（上）から手前（下）へならぶ貨車の配列。機関車は手前から k 両を引き出し、ならびを変えずに、ほかの線の手前へ押しこむ
(()=>{
const KI={ki:{n:'材木',j:'木',c:'#a9652c'},gy:{n:'牛乳',j:'乳',c:'#f6f3ea'},us:{n:'牛',j:'牛',c:'#5f9148'},mi:{n:'みかん',j:'柑',c:'#f28c1f'},sa:{n:'魚',j:'魚',c:'#2f7fb8'},is:{n:'石',j:'石',c:'#8b919c'},na:{n:'から車',j:'空',c:'#f6cf3c'}},KS=['ki','gy','us','mi','sa','is'];
// 腕前。k 貨車の種類、len 注文の両数の出やすさ、per 列車のくる間、cn 列車の両数、sl しめきりの余裕、op いちどに受ける注文、cr 信用、hv 石は2両ぶんの重さ、g 銅・銀・金のめあて
const LV=[{n:'見習い',d:'貨車は4種類。しめきりは、ゆっくり',k:4,len:[2,2,3],per:4,cn:3,sl:12,op:3,cr:5,g:[600,900,1150]},
{n:'一人前',d:'貨車は5種類。長い列車の注文も来る',k:5,len:[2,3,3,4],per:4,cn:3,sl:10,op:3,cr:4,g:[700,1000,1300]},
{n:'操車長',d:'石の貨車が来る。石は、2両ぶんの重さ',k:6,len:[2,3,3,4],per:4,cn:3,sl:10,op:3,cr:4,hv:1,g:[700,1000,1250]},
{n:'名人',d:'5両の列車も来る。しめきりも短い',k:6,len:[2,3,4,4,5],per:4,cn:4,sl:10,op:3,cr:4,hv:1,g:[700,1050,1400]}];
const SHIFT=['早朝','午前','午後','夕方','夜ふけ'],TURN=16;
// 仕事道具。x は持てる数
const TO={pow:{n:'大きなボイラー',d:'いちどに動かせる貨車が、1両ふえる',x:2},ext:{n:'まくら木の山',d:'1〜3番線が、どれも1両ぶん長くなる',x:2},add:{n:'草むらの引きこみ線',d:'3両おける4番線がふえる',x:1},arr:{n:'長いホーム',d:'到着線が2両ぶん長くなる',x:1},tok:{n:'懐中時計',d:'これから来る注文のしめきりが、3手のびる',x:2},osi:{n:'みがいた連結器',d:'「ひと押し」のおまけが、5割から10割になる',x:1},nag:{n:'金の笛',d:'4両より長い列車の運賃が、4割ふえる',x:1},na:{n:'から車の車庫',d:'勤務のはじめに、何のかわりにもなる「から車」が2両とどく',x:1},mim:{n:'線路にあてた耳',d:'次の次に来る列車も、わかるようになる',x:1},shi:{n:'駅長のお茶',d:'信用が2もどる。いま1つも減っていなくても、ふえる',x:9},hay:{n:'早起きのにわとり',d:'しめきりより早く出した分の、おまけが2倍になる',x:1},te:{n:'手旗信号',d:'勤務ごとに3回、1両だけの入れかえが手数に入らない',x:1}};
const rng=r=>{r.sd=(r.sd*16807)%2147483647;return r.sd/2147483647},pick=(r,l)=>l[rng(r)*l.length|0],shuf=(r,l)=>{for(let i=l.length;i-->1;){const j=rng(r)*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const wt=(r,l)=>l.reduce((a,k)=>a+(r.hv&&k==='is'?2:1),0);
// 動かせるか。だめなら、わけの文
function why(r,a,k,b){const A=r.T[a],B=r.T[b];if(!k||k>A.length)return'貨車がありません';if(wt(r,A.slice(-k))>r.pow)return r.hv&&A.slice(-k).includes('is')?`重すぎます。いちどに${r.pow}両ぶんまで（石は2両ぶん）`:`いちどに動かせるのは${r.pow}両まで`;if(a===b)return'同じ線です';if(B.length+k>r.cap[b])return`${r.nm[b]}には、あと${r.cap[b]-B.length}両しか入りません`;return''}
const fit=(T,o)=>T.length===o.c.length&&T.every((k,i)=>k===o.c[i]||k==='na');
const match=r=>{const D=r.T[r.dep];return D.length?r.od.filter(o=>fit(D,o)).sort((a,b)=>a.due-b.due)[0]||null:null};
// ---- 勤務
function start({lv=0,seed=1,day=0}={}){const L=LV[lv],r={m:'k',lv,day,sd:seed%2147483646+1,sh:0,t:0,pow:3,hv:L.hv||0,T:[[],[],[],[],[]],cap:[7,5,4,4,6],nm:['到着線','1番線','2番線','3番線','発車線'],dep:4,od:[],q:[],ar:[],na:2,cr:L.cr,mo:0,to:{},px:0,out:0,osi:0,late:0,jam:0,oid:1,free:0,ev:[],over:0,brk:0,wait:0,best:0};
 for(let i=0;i<3;i++)order(r,i);r.ar=[train(r,0),train(r,L.per)];arrive(r);return r}
// 注文をひとつ。構内にあまっている貨車も使い、足りない分はこれから来る列車にのせる
function order(r,g=0){const L=LV[r.lv];let n=pick(r,L.len);if(r.sh===0&&n>3)n=3;if(r.sh>=3&&n<L.len.at(-1)&&rng(r)<.35)n++;
 const free=[...r.T.flat(),...r.ar.flatMap(a=>a.c),...r.q];for(const o of r.od)for(const k of o.c){const i=free.indexOf(k);if(i>=0)free.splice(i,1)}
 const c=[];for(let i=0;i<n;i++){const u=free.filter(k=>k!=='na');let k;if(u.length&&rng(r)<.55+u.length*.06){k=pick(r,u);free.splice(free.indexOf(k),1)}else{do k=KS[rng(r)*L.k|0];while(c.filter(q=>q===k).length>=2);const j=free.indexOf(k);if(j>=0)free.splice(j,1);else r.q.push(k)}c.push(k)}
 if(r.od.some(o=>o.c.join()===c.join()))c.reverse();const yd=r.T.flat(),lk=c.filter(k=>{const j=yd.indexOf(k);if(j>=0)yd.splice(j,1);return j<0});
 // 足りない貨車がそろうまでの手数
 let w=0;for(const k of lk){const i=r.ar.findIndex(a=>a.c.includes(k));w=Math.max(w,i>=0?r.ar[i].at-r.t:(r.ar.at(-1)?.at??r.t)-r.t+Math.ceil(r.q.length/L.cn)*L.per)}const o={id:r.oid++,c,due:r.t+L.sl+n+w+g*3+(r.to.tok||0)*3,at:r.t};shuf(r,r.q);r.od.push(o);return o}
function train(r,at){const L=LV[r.lv],c=r.q.splice(0,L.cn);while(c.length<2)c.push(KS[rng(r)*L.k|0]);return{at,c,j:0}}
function arrive(r){while(r.ar.length&&r.ar[0].at<=r.t){const a=r.ar[0];if(r.T[0].length+a.c.length>r.cap[0]){if(!a.j){a.j=1;r.jam++;r.cr--;r.ev.push(['jam'])}a.at=r.t+1;break}r.T[0].unshift(...a.c);r.ar.shift();r.ev.push(['arr',a.c.length]);const L=LV[r.lv];r.ar.push(train(r,Math.max(r.t,r.ar.at(-1)?.at??r.t)+L.per))}}
function tick(r){r.t++;for(const o of[...r.od])if(o.due<=r.t){r.od.splice(r.od.indexOf(o),1);r.late++;r.cr--;r.ev.push(['late',o])}
 arrive(r);while(r.od.length<LV[r.lv].op)order(r);if(r.cr<=0){r.over=1;r.ev.push(['over']);return}
 if(r.t%TURN===0){r.sh++;if(r.sh>=SHIFT.length){r.over=2;r.ev.push(['end'])}else{r.brk=1;r.of=offer(r);r.ev.push(['brk'])}}}
function offer(r){const l=shuf(r,Object.keys(TO).filter(k=>(r.to[k]||0)<TO[k].x&&(k!=='shi'||r.cr<LV[r.lv].cr)));return l.slice(0,3)}
function take(r,k){if(!r.brk||!r.of.includes(k))return;r.to[k]=(r.to[k]||0)+1;if(k==='pow')r.pow++;if(k==='ext')for(const i of[1,2,3])r.cap[i]++;if(k==='arr')r.cap[0]+=2;if(k==='shi')r.cr+=2;if(k==='add'){r.T.splice(4,0,[]);r.cap.splice(4,0,3);r.nm.splice(4,0,'4番線');r.dep=5}
 r.free=r.to.te?3:0;if(r.to.na){const s=[1,2,3,4,0].filter(i=>i!==r.dep&&r.T[i]);for(let n=0;n<2;n++){const i=s.filter(i=>r.T[i].length<r.cap[i]).sort((a,b)=>r.T[a].length-r.T[b].length)[0];if(i!=null)r.T[i].push('na')}}r.brk=0;r.of=null}
function move(r,a,k,b){if(r.over||r.brk||why(r,a,k,b))return false;const c=r.T[a].splice(-k);if(b===r.dep)r.px=r.T[b].length?r.px+1:1;if(a===r.dep)r.px=9;r.T[b].push(...c);if(!r.T[r.dep].length)r.px=0;r.ev.push(['mv',a,b,k]);if(r.m==='p'){r.n++;const o=match(r);if(o)go(r)}else if(k===1&&r.free>0){r.free--;r.ev.push(['free'])}else tick(r);return true}
function pass(r){if(r.over||r.brk||r.m==='p')return false;r.ev.push(['pass']);tick(r);return true}
function fare(r,o){const n=o.c.length,one=r.px===1;let f=5*n*n;if(n>=4&&r.to.nag)f*=1.4;const os=one?f*(r.to.osi?1:.5):0,ha=Math.max(0,o.due-r.t)*(r.to.hay?2:1);return{f:Math.round(f),os:Math.round(os),ha}}
function go(r){const o=match(r);if(!o||r.brk||r.over)return null;const x=r.m==='p'?{f:0,os:0,ha:0}:fare(r,o),s=x.f+x.os+x.ha;r.od.splice(r.od.indexOf(o),1);r.T[r.dep]=[];r.out++;if(r.m==='k'&&r.out%6===0&&r.cr<LV[r.lv].cr){r.cr++;r.ev.push(['cr'])}if(x.os)r.osi++;r.px=0;r.mo+=s;r.best=Math.max(r.best,o.c.length);r.ev.push(['go',o,x,s]);if(r.m==='p'){if(!r.od.length)r.over=2}else while(r.od.length<LV[r.lv].op)order(r);return x}
const medal=(lv,m)=>LV[lv].g.filter(g=>m>=g).length;
// ---- 入れかえ帖（問題）。q＝{T,cap,pow,hv,go:[[…]],par,s:手順}
function puz(q){const n=q.T.length;return{m:'p',T:q.T.map(l=>[...l]),cap:[...q.cap],pow:q.pow,hv:q.hv||0,nm:q.T.map((_,i)=>i===n-1?'発車線':`${i+1}番線`),dep:n-1,od:q.go.map((c,i)=>({id:i+1,c:[...c],due:99})),n:0,px:0,out:0,mo:0,osi:0,best:0,to:{},ev:[],over:0,brk:0,par:q.par,t:0}}
// 幅優先で最短手順をさがす。見つからなければ null
function solve(q,max=8,lim=4e5){const n=q.T.length,D=n-1,key=(T,g)=>T.map(l=>l.join('')).join('/')+'|'+g,G=q.go.map(l=>l.join('')),W=l=>l.reduce((a,k)=>a+(q.hv&&k==='is'?2:1),0);let cur=[[q.T,(1<<G.length)-1,null]],seen=new Set([key(q.T,(1<<G.length)-1)]);
 for(let d=1;d<=max;d++){const nx=[];for(const s of cur){const[T,g]=s;for(let a=0;a<n;a++)for(let k=1;k<=T[a].length;k++){const c=T[a].slice(-k);if(W(c)>q.pow)break;for(let b=0;b<n;b++){if(a===b||T[b].length+k>q.cap[b])continue;const U=T.slice();U[a]=T[a].slice(0,-k);U[b]=T[b].concat(c);let h=g;const w=U[D].join('');for(let i=0;i<G.length;i++)if(h>>i&1&&G[i]===w){h&=~(1<<i);U[D]=[];break}const st=[U,h,[s,a,k,b]];if(!h){const p=[];for(let x=st;x[2];x=x[2][0])p.unshift(x[2].slice(1));return p}const y=key(U,h);if(seen.has(y))continue;seen.add(y);if(seen.size>lim)return null;nx.push(st)}}}cur=nx}return null}
const API={KI,KS,LV,SHIFT,TURN,TO,why,wt,match,start,move,pass,go,fare,take,medal,puz,solve,clone:r=>JSON.parse(JSON.stringify(r))};
if(typeof module!=='undefined')module.exports=API;else self.KA=API;
})();
