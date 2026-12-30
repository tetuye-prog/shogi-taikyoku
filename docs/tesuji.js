// 手筋の判定と、図鑑にのせる例（画面なし）。shapes.js のあとに読み込み、SHAPES.L に種類2として加わる。記録は同じ shogi-zukan
// 名前がつくのは、盤の上で確かめられる手だけ。ねらった駒が取り返される両取りなどは数えない
// [名前, 例の始まり「先手の駒 / 後手の駒 / 先手の持ち駒 / 後手の持ち駒」, 手順（交互。+ は成り、B55 は打つ手）, 手筋の手は何手目か, 説明]。+R43 は龍
// tests/tesuji.mjs が、手順が合法で、その手でちょうど判定されることを確かめる。並びは、同時にできたときに知らせる順
{
const T=' PLNSGBRK',sq=s=>(s[1]-1)*9+9-s[0],V=[0,1,3,4,5,6,8,10,99,6,6,6,6,0,10,12];
const W=[
['頭金','K88 G78 S77 P23 / K21 L11 P13 P34 / G /','G22',1,'玉の頭（すぐ前）に金を打って詰ます形。金は前と横に強いので、最後の1枚に残しておくと詰ましやすい。'],
['両王手','K88 G78 S53 R58 B75 / K51 G61 L91 L11 / /','5342+ 5162',1,'2枚の駒で同時に王手をかける手。片方を取っても合駒をしても防げず、玉は逃げるしかない。'],
['王手飛車','K88 G78 S77 P76 P87 / K22 R82 G32 L11 L91 / B /','B55 2231 5582+',1,'王手をかけながら飛車もねらう手。相手は王手を先に防ぐので、次に飛車を取れる。角を打つ形が多い。'],
['十字飛車','K88 G78 S77 R28 / K22 S54 P24 L11 / / P','2824 P23 2454',1,'飛車のたてと横の利きで、2つを同時にねらう手。歩を取りながら王手をかけ、横の駒も取る形が代表的。'],
['一間龍','K88 G78 S77 +R45 P23 / K21 L12 P13 / S / G','4541 G31 S22',1,'玉との間を1マスあけて、龍が横かたてからにらむ形。間に駒を打たれても、その駒は動けず、寄せやすい。'],
['ふんどしの桂','K88 G78 S77 / K31 G42 S62 L11 / N /','N54 6253 5442+ 3142',1,'桂の2つの利きで、銀・金・飛車などを2枚同時にねらう手。桂は飛びこえて利くので、受けにくい。'],
['割り打ちの銀','K88 G78 S77 / K22 G32 G52 L11 P33 / S /','S41 5242 4132 2232',1,'金や飛車の斜め後ろに銀を打ち、2枚を同時にねらう手。金は斜め後ろに動けないので、銀を取れない。'],
['田楽刺し','K88 G78 S77 P76 P87 / K31 S54 R52 G32 P33 L11 / L /','L57 5282 5754',1,'たて1列に並んだ駒を、香で下からねらう手。前の駒が逃げると、後ろの駒を取れる。'],
['角の両取り','K88 G78 S77 P76 P87 / K51 S33 R82 G62 P63 L11 L91 / B /','B55 8284 5533+',1,'角や馬の斜めの利きで、守られていない駒や飛車を2つ同時にねらう手。離れた所から打てる。'],
['腹銀','K88 G78 S77 P23 N15 / K12 L11 P74 / S G /','S22 7475 G13',1,'玉のすぐ横（腹）に銀を打って寄せる手。玉の逃げ道をせばめ、次に金で詰ますのをねらう。'],
['空き王手','K88 G78 B66 S44 P76 / K22 R62 P63 L11 P13 / /','4453+ 2232 5362',1,'間の駒を動かして、後ろの駒で王手をかける手。動かした駒でも何かをねらうと、続けて得をしやすい。'],
['と金作り','K88 G78 S77 P24 / K51 S42 N21 L11 / /','2423+ 5162 2322',1,'歩が成って「と金」になる手。金と同じ動きなのに、取られても相手には歩1枚しか渡らない。'],
['桂頭の銀','K88 G78 S45 P46 / K22 G32 N33 P34 P43 L11 / P /','4534',1,'桂のすぐ前に銀を置く手。桂は前の駒を取れないので、銀は安全な所から桂をおびやかせる。'],
['垂れ歩','K88 G78 S77 P97 P17 / K62 S42 L11 P74 P13 P93 / P /','P24 7475 2423+',1,'次に「と金」になれる場所の、1つ手前に歩を打つ手。王手でも駒取りでもないが、放っておけない。'],
['焦点の歩','K88 G78 S77 N45 S44 P76 B55 / K31 G32 N21 L11 P13 P23 S42 P43 B22 / P /','P33',1,'相手の駒の利きが3つ以上重なる所に歩を打つ手。どの駒で取っても、守りの形がくずれやすい。'],
['たたきの歩','K88 G78 S77 R28 P17 / K51 G31 S34 P33 L11 P13 / P /','P32 3132 2821+ 5142 2111',1,'金・銀・角・飛のすぐ前に歩を打つ手。取らせて形をくずしたり、動かして守りを弱めたりする。'],
['合わせの歩','K69 G78 R28 S77 S48 G49 N29 L19 L99 P17 P37 P47 P57 P67 P76 P87 P97 / K52 G32 S42 S62 N21 L11 R82 N81 L91 P13 P23 P34 P43 P53 P63 P74 P83 P93 / P /','P24 2324 2824 P23 2434',1,'相手の歩の前に歩を打ってぶつける手。歩を交換して、後ろの飛車や銀が前に出る道を作る。'],
['金底の歩','K28 S38 G48 L19 N29 P17 P27 P37 / K22 +R79 G32 L11 P13 P23 / P / G S','P49',1,'自分の金のすぐ下、いちばん下の段に歩を打つ手。飛車や龍の横からの攻めに、とても固い受けになる。'],
];
// i の駒が利くマス。b は81マス
const G=[[0,-1],[-1,-1],[1,-1],[-1,0],[1,0],[0,1]],D4=[[-1,-1],[1,-1],[-1,1],[1,1]],R4=[[0,-1],[0,1],[-1,0],[1,0]];
const STEP={1:[[0,-1]],3:[[-1,-2],[1,-2]],4:[[0,-1],...D4],5:G,8:[...R4,...D4],9:G,10:G,11:G,12:G,14:R4,15:D4},SLIDE={2:[[0,-1]],6:D4,7:R4,14:D4,15:R4};
function reach(b,i){const p=b[i],t=p&15,s=p&16?-1:1,r=[],x=i%9,y=i/9|0,go=(d,n)=>{for(let k=1;k<=n;k++){const u=x+d[0]*s*k,v=y+d[1]*s*k;if(u<0||u>8||v<0||v>8)return;r.push(v*9+u);if(b[v*9+u])return}};
 for(const d of STEP[t]||[])go(d,1);for(const d of SLIDE[t]||[])go(d,8);return r}
// c 側の駒で i に利いているものの場所
const guard=(b,c,i)=>b.flatMap((p,j)=>p&&p>>4===c&&reach(b,j).includes(i)?[j]:[]);
// c 側が指した手 m={from（打つ手は -1）,to,pro} の手筋。p0 指す前、p1 指したあと、check 王手か、re 相手の合法手 [{from,to}]。[{n 名前, k 目立たせるマス}] を返す
function find(p0,p1,m,check,re){
 const b=p1.b,p=b[m.to],c=p>>4,t=p&15,drop=m.from<0,s=c?-1:1,x=m.to%9,y=m.to/9|0,row=c?8-y:y,K=b.indexOf(8|(1-c)<<4);
 const at=(u,v)=>{const X=x+u*s,Y=y+v*s;return X<0||X>8||Y<0||Y>8?-1:Y*9+X},foe=i=>i>=0&&b[i]&&b[i]>>4!==c?b[i]&15:0,R=reach(b,m.to),eat=re.filter(r=>r.to===m.to&&r.from>=0),free=!eat.length;
 const hit=R.filter(foe),over=!re.length,good=i=>foe(i)===8||V[foe(i)]>V[t]||!guard(b,1-c,i).length,of=(...a)=>hit.filter(i=>a.includes(foe(i))),ck=check?guard(b,c,K):[],up=at(0,-1),r=[];
 const add=(n,k)=>{if(k)r.push({n,k})},two=a=>a.length>1&&a;
 if(t===5&&drop&&check&&over&&up===K)add('頭金',[K]);
 if(ck.length>1)add('両王手',[K,...ck]);
 if(free&&!over){
  if(ck.includes(m.to)&&t!==7&&t!==15)add('王手飛車',of(7,15).length&&[K,...of(7,15)]);
  if(t===7){const a=hit.filter(i=>foe(i)>2&&good(i));add('十字飛車',a.some(i=>i%9===x)&&a.some(i=>i%9!==x)&&a)}
  if(t===15&&(Math.abs(K%9-x)===2&&(K/9|0)===y||K%9===x&&Math.abs((K/9|0)-y)===2)){const q=(K+m.to)/2;add('一間龍',(!b[q]||foe(q))&&[K])}
  if(t===3)add('ふんどしの桂',two(of(4,5,6,7,8,12,14,15)));
  if(t===4&&drop)add('割り打ちの銀',two([at(-1,1),at(1,1)].filter(i=>[5,6,7,14,15].includes(foe(i)))));
  if(t===2){const a=hit[0],q=a>=0&&[1,2,3,4,5,6,7,8].map(k=>a-9*s*k).find(i=>i<0||i>80||b[i]),big=i=>i>=0&&i<81&&[4,5,6,7,12,14,15].includes(foe(i));add('田楽刺し',a>=0&&big(a)&&big(q)&&[a,q])}
  if(t===6||t===14)add('角の両取り',!of(8).length||!of(7,15).length?two(hit.filter(i=>foe(i)>2&&good(i))):0);
  if(t===4&&drop&&(K/9|0)===y&&Math.abs(K%9-x)===1)add('腹銀',[K]);
 }
 if(ck.length===1&&ck[0]!==m.to&&!over)add('空き王手',[K,...ck]);
 if(t===9&&m.pro&&free)add('と金作り',[m.to]);
 if(t===4&&foe(up)===3&&free)add('桂頭の銀',[up]);
 if(t===1&&drop){
  if(row>0&&row<4&&!b[up]&&free&&!guard(b,1-c,up).length)add('垂れ歩',[up]);
  const e=[...new Set(eat.map(r=>r.from))];if(e.length>2)add('焦点の歩',e);
  if([4,5,6,7,14,15].includes(foe(up)))add('たたきの歩',[up]);
  if(row>1&&row<5&&foe(up)===1&&guard(b,c,m.to).length)add('合わせの歩',[up]);
  if(row===8&&(b[up]===(5|c<<4))){const a=[-1,1].map(d=>{for(let i=x+d;i>=0&&i<9;i+=d)if(b[y*9+i])return y*9+i;return-1}).filter(i=>foe(i)===7||foe(i)===15);add('金底の歩',a.length&&a)}
 }
 return W.flatMap(w=>r.filter(v=>v.n===w[0]))}
// 例の始まりの局面
function start(d){const b=Array(81).fill(0),h=[Array(8).fill(0),Array(8).fill(0)];d.split('/').forEach((a,k)=>a.trim().split(' ').filter(Boolean).forEach(v=>{if(k>1)h[k-2][T.indexOf(v)]++;else{const u=v[0]==='+',w=u?v.slice(1):v;b[sq(w.slice(1))]=T.indexOf(w[0])+(u?8:0)|k<<4}}));return{b,h}}
SHAPES.L.push(...W.map(([n,p,d,k,t])=>({n,k:2,c:[],d:d.split(' '),alt:true,at:k,t,both:false,st:start(p)})));
self.TESUJI={find,reach,guard};
}
