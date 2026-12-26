// 灯ともし横丁：店と、きまり（画面なし）
// 店の並びは [看板の一字, 名前, 種類, 出はじめる夜, 説明, しくみ f(c)]。c.g は客（h おなか、m うきうき、b 荷物）、返すのは売上のもと。段は c.L 倍
// 保存は名前の英字（キー）で残すので、キーを変えない
{
const SHOP={
 korokke:['揚','コロッケ屋','食',1,'おなか1へらして 売上6',c=>c.eat(1)?6:0],
 teishoku:['飯','定食屋','食',1,'おなかをぜんぶへらし、1につき 売上5',c=>{const n=c.g.h;c.g.h=0;return n*5}],
 amami:['甘','甘味処','食',1,'おなか1へらして 売上4、うきうき+1',c=>c.eat(1)?(c.up(1),4):0],
 kemuri:['煙','けむり焼き','食',1,'いいにおいで おなか+2。売上4',c=>{c.g.h=Math.min(9,c.g.h+2);return 4}],
 men:['麺','夜なき麺','食',4,'おなか3以上なら、3へらして 売上26',c=>c.eat(3)?26:0],
 manju:['蒸','まんじゅう屋','食',1,'おみやげ用。売上7、荷物+1',c=>{c.bag(1);return 7}],
 tsuke:['漬','漬物屋','食',3,'味見で おなか+1。売上4',c=>{c.g.h=Math.min(9,c.g.h+1);return 4}],
 yaoya:['菜','八百屋','品',1,'売上6、荷物+1',c=>{c.bag(1);return 6}],
 sakana:['魚','魚屋','品',1,'荷物なしなら 売上13、あれば 売上4。荷物+1',c=>{const v=c.free(0)?13:4;c.bag(1);return v}],
 hon:['本','本屋','品',2,'荷物が1つ以下なら 売上9',c=>c.free(1)?9:0],
 hana:['花','花屋','品',2,'売上5、荷物+1、うきうき+1',c=>{c.bag(1);c.up(1);return 5}],
 furo:['包','ふろしき屋','品',3,'荷物をぜんぶ包んで届け、1につき 売上8',c=>{const n=c.g.b;c.g.b=0;return n*8}],
 zakka:['雑','雑貨屋','品',4,'横丁にある店の種類（食・品・遊・景）1つにつき 売上3',c=>c.kinds*3],
 kane:['金','金物屋','品',5,'むかいと上下の店の★を合わせて、1つにつき 売上4',c=>c.near.reduce((a,i)=>a+c.r.lot[i].lv,0)*4],
 furu:['古','古道具屋','品',3,'古いほど値が出る。売上は 夜の数の1.5倍',c=>c.r.n*1.5],
 yu:['湯','銭湯','遊',2,'売上5。荷物なしなら おなか+2、うきうき+2',c=>{if(c.free(0)){c.g.h=Math.min(9,c.g.h+2);c.up(2)}return 5}],
 wa:['輪','輪なげ屋','遊',4,'うきうき3以上なら、2へらして 売上26',c=>{if(c.g.m<3)return 0;c.g.m-=2;return 26}],
 utsu:['写','写真館','遊',3,'うきうき1につき 売上3',c=>c.g.m*3],
 kami:['芝','紙芝居','遊',1,'売上2、おなか+1、うきうき+1',c=>{c.up(1);c.g.h=Math.min(9,c.g.h+1);return 2}],
 oto:['音','三味線教室','遊',5,'音につられて、つぎに寄る店の売上が2倍',c=>{c.g.x2=1+c.L;return 0}],
 hi:['灯','ちょうちん','景',1,'うきうき+1',c=>{c.up(1);return 0}],
 en:['座','縁台','景',2,'ひと休み。荷物−2、おなか+1',c=>{c.g.b=Math.max(0,c.g.b-2);c.g.h=Math.min(9,c.g.h+1);return 0}],
 yana:['柳','柳の木','景',3,'むかいが食の店なら うきうき+2、ちがえば+1',c=>{const o=c.r.lot[c.i^1];c.up(o&&SHOP[o.k][2]==='食'?2:1);return 0}],
 neko:['猫','猫のたまり場','景',5,'猫にひかれて、むかいの店にもう一度寄る',c=>{c.again=c.i^1;return 0}],
 hoko:['祠','小さな祠','景',2,'建ててから2夜ごとに、うきうきの足しが1ふえる',c=>{c.up(1+Math.floor((c.r.n-(c.r.lot[c.i].at||1))/2));return 0}]};
const WHO={kin:['近所の人',2,0,0,'','#7a8f6a'],tsu:['勤め帰り',4,0,0,'食','#3d5a80'],kai:['買い出し',1,0,1,'品','#c06a3a'],ko:['子ども連れ',3,2,0,'遊','#e0a030'],tabi:['旅の人',2,1,0,'景','#7a5aa0']};
const SKY={hare:['晴れ',''],ame:['雨','傘で みんな荷物+1'],kaze:['木枯らし','寒くて みんなおなか+1'],tsuki:['月夜','みんな うきうき+1'],matsuri:['祭りの夜','お客が1.5倍']};
const RULE={ // 町の決めごと
 ohi:['大ちょうちん','みんな うきうき+1 で入ってくる'],hara:['坂の上の駅','みんな おなか+1 で入ってくる'],kago:['大きな手さげ','荷物が1つ少ないものとして、店に寄ってくれる'],hashi:['角の店じまん','入口の段と、いちばん奥の段の売上が1.4倍'],
 onaji:['むかいのよしみ','むかい同士が同じ種類なら、どちらも売上1.35倍'],chiga:['よりどり見どり','むかい同士がちがう種類なら、どちらも売上1.2倍'],noren:['のれん分け','★2以上の店の売上が1.35倍'],kairan:['回覧板','入れかえが、毎晩2回ふえる'],yobi:['呼びこみ','お客が毎晩3人ふえる'],
 mekiki:['目ききの会','候補が4軒になり、引き直しが1回ふえる'],kuida:['食いだおれの町','食の店の売上が1.3倍'],shina:['品ぞろえの町','品の店の売上が1.3倍'],asobi:['遊びの町','遊の店の売上が1.4倍'],uki:['うかれ囃子','うきうき1つの効きめが、15％から20％になる']};
const MAP=[
 {t:'まっすぐ横丁',s:'両がわに12軒。まずはここから',no:[],g:.9},
 {t:'川べり横丁',s:'3段目と4段目の右は川。通ると うきうき+1。建てられるのは10軒',no:[5,7],g:1.12},
 {t:'ふたまた横丁',s:'3段目から5段目は道が分かれ、お客は左と右へ交互に進む',no:[],g:.97},
 {t:'石段横丁',s:'2段のぼるごとに おなか+1。いちばん上の段は売上1.5倍',no:[],g:1.95}];
const NI=12,LV=[0,1,1.9,3],GO=[0,45,110,190,350,540,780,1250,1600,2300,3300,4300,8000];
const rng=r=>{r.sd=(r.sd*48271+11)%2147483647;return r.sd/2147483647},pick=(r,a)=>a[rng(r)*a.length|0],has=(r,k)=>r.ru.includes(k);
const goal=r=>Math.round((r.n<=NI?GO[r.n]:GO[11]*Math.pow(1.3,r.n-11))*MAP[r.mp].g/5)*5;
function newRun(mp,seed){const r={v:1,mp,sd:(seed*7919+101)%2147483000+1,n:1,lot:Array(12).fill(null),ru:[],tot:0,lamp:3,of:null,sw:2,re:1,ps:0,ch:null,end:0,log:[],nx:null,crowd:null,sky:'hare'};for(const[i,k]of[[4,'korokke'],[7===5?6:9,'hi']])r.lot[i]={k,lv:1,at:1};r.nx=plan(r,1);dawn(r);return r}
function plan(r,n){const N=4+n+(has(r,'yobi')?3:0),sky=n===NI?'matsuri':n%4===0?pick(r,['ame','kaze']):n%4===2&&n>2?pick(r,['tsuki','ame','kaze','hare']):'hare',c=Math.round(N*(sky==='matsuri'?1.5:1)),W=Object.keys(WHO),a=pick(r,W.slice(1)),b=pick(r,W.filter(k=>k!==a)),l=[];for(let i=0;i<c;i++){const x=rng(r);l.push(n<2?'kin':x<.55?a:x<.8?b:'kin')}const o=W.filter(k=>l.includes(k));l.sort((x,y)=>o.indexOf(x)-o.indexOf(y));return{sky,l}}
function dawn(r){r.crowd=r.nx.l;r.sky=r.nx.sky;r.nx=plan(r,r.n+1);r.sw=2+(has(r,'kairan')?2:0);r.re=1+(has(r,'mekiki')?1:0);r.done=0;deal(r)}
function deal(r){const n=has(r,'mekiki')?4:3,P=Object.keys(SHOP).filter(k=>SHOP[k][3]<=r.n),o=[];while(o.length<n){const own=r.lot.filter(x=>x&&x.lv<3).map(x=>x.k),k=own.length&&rng(r)<.3?pick(r,own):pick(r,P);if(!o.includes(k))o.push(k)}r.of=o}
const open=(r,i)=>!MAP[r.mp].no.includes(i);
function reroll(r){if(r.re<=0||r.done)return false;r.re--;deal(r);return true}
const can=(r,k,i)=>open(r,i)&&!(r.lot[i]?.k===k&&r.lot[i].lv>=3);
function put(r,k,i){if(r.done||!r.of.includes(k)||!can(r,k,i))return false;const o=r.lot[i];r.lot[i]=o?.k===k?{...o,lv:o.lv+1}:{k,lv:1,at:r.n};r.done=1;return true}
function swap(r,a,b){if(r.sw<=0||a===b||!open(r,a)||!open(r,b)||!r.lot[a]&&!r.lot[b])return false;[r.lot[a],r.lot[b]]=[r.lot[b],r.lot[a]];r.sw--;return true}
// 一人の客が横丁を通る。log に、寄った店ごとのようすを書く
function walk(r,w,idx,log){const W=WHO[w],g={h:W[1],m:W[2],b:W[3],x2:0,sum:0},mp=r.mp;if(r.sky==='ame')g.b++;if(r.sky==='kaze')g.h++;if(r.sky==='tsuki')g.m++;if(has(r,'ohi'))g.m++;if(has(r,'hara'))g.h++;const kinds=new Set(r.lot.filter(Boolean).map(l=>SHOP[l.k][2])).size,uk=has(r,'uki')?.2:.15;
 const visit=(i,re)=>{const l=r.lot[i];if(!l)return;const S=SHOP[l.k],T=S[2],o=r.lot[i^1],c={r,i,g,L:LV[l.lv],kinds,again:-1,near:[i^1,i-2,i+2].filter(j=>j>=0&&j<12&&r.lot[j]),eat:n=>g.h>=n&&(g.h-=n,true),up:n=>{g.m=Math.min(12,g.m+n*(T==='景'||n?l.lv:1))},bag:n=>{g.b=Math.min(9,g.b+n)},free:n=>g.b-(has(r,'kago')?1:0)<=n};
  const m0=g.m,b=S[5](c);let v=b*c.L*(1+uk*m0);if(W[4]===T)v*=1.5;if(v>0){if(g.x2){v*=g.x2;g.x2=0}if(has(r,'hashi')&&(i<2||i>9))v*=1.4;if(o){const e=SHOP[o.k][2]===T;if(e&&has(r,'onaji'))v*=1.35;if(!e&&has(r,'chiga'))v*=1.2}if(l.lv>1&&has(r,'noren'))v*=1.35;if(T==='食'&&has(r,'kuida')||T==='品'&&has(r,'shina'))v*=1.3;if(T==='遊'&&has(r,'asobi'))v*=1.4;if(mp===3&&i>9)v*=1.5}
  v=Math.round(v);g.sum+=v;log?.push({i,v,h:g.h,m:g.m,b:g.b,re});if(c.again>=0&&!re&&r.lot[c.again]&&r.lot[c.again].k!=='neko')for(let q=0;q<l.lv;q++)visit(c.again,1)};
 for(let y=0;y<6;y++){if(mp===3&&y&&y%2===0)g.h=Math.min(9,g.h+1);if(mp===1&&(y===2||y===3)){g.m=Math.min(12,g.m+1);log?.push({i:y*2+1,v:0,h:g.h,m:g.m,b:g.b,riv:1})}for(let s=0;s<2;s++){if(mp===2&&y>1&&y<5&&idx%2!==s)continue;visit(y*2+s)}}
 return g.sum}
const total=(r,l=r.crowd)=>l.reduce((a,w,i)=>a+walk(r,w,i),0);
const peek=(r,f)=>{const q={...r,lot:r.lot.slice()};f(q);return total(q)};
function night(r){const v=total(r),g=goal(r),ok=v>=g;r.tot+=v;r.log.push([v,g]);if(!ok)r.lamp--;r.last={v,g,ok};if(r.lamp<=0){r.end=1}else if(r.n===NI&&!r.ex){r.end=2}else if(r.n%3===0&&r.ru.length<Object.keys(RULE).length)r.ch=rules(r);return r.last}
function rules(r){const a=Object.keys(RULE).filter(k=>!has(r,k)),o=[];while(o.length<3&&a.length)o.push(a.splice(rng(r)*a.length|0,1)[0]);return o}
function take(r,k){if(k)r.ru.push(k);r.ch=null}
function next(r){if(r.end||r.ch)return;r.n++;dawn(r)}
self.YK={SHOP,WHO,SKY,RULE,MAP,NI,LV,newRun,goal,put,can,swap,open,reroll,walk,total,peek,night,take,next,has};
}
