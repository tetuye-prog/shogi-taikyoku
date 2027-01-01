// さいころ歩荷：きまり（画面なし）。番ごとに3つの目から1つを「足」、残り2つを「力」にする
self.BK=(()=>{
// 目。f は足（進む数）、p は力、c は鍛冶の値段（銭）。数の目は1〜9
const FC={};for(let i=1;i<10;i++)FC[i]={f:i,p:i,g:String(i),n:i+'の目',c:[0,2,2,2,3,4,5,7,9,11][i],d:`足${i}、力${i}`};
Object.assign(FC,{sio:{f:2,p:3,g:'塩',n:'塩の目',c:7,d:'出た番に、塩が1ふえる。足2、力3'},zen:{f:3,p:2,g:'銭',n:'銭の目',c:6,d:'出た番に、銭が3ふえる。足3、力2'},wa:{f:4,p:2,g:'鞋',n:'わらじの目',c:8,d:'出た番に、わらじが1ふえる。足4、力2'},bai:{f:1,p:0,g:'倍',n:'倍の目',c:12,d:'力に使うと、もう片方の力が2倍。足1'},kaze:{f:8,p:2,g:'風',n:'風の目',c:6,d:'足8、力2。大きく進む'},iwa:{f:1,p:9,g:'岩',n:'岩の目',c:8,d:'足1、力9。難所にめっぽう強い'},kage:{f:0,p:0,g:'影',n:'影の目',c:10,d:'ほかの2つのうち、大きいほうと同じになる'}});
// お守り
const CH={suzu:['双子の鈴',7,'2つ以上同じ目が出た番は、銭が2ふえる'],abura:['油紙',8,'川でぬれる塩が半分になる'],kan:['かんじき',9,'坂と崖の「要る力」が2へる'],cho:['提灯',9,'日暮れまでの番が、道ごとに2ふえる'],tue:['樫の杖',11,'いつでも力が1ふえる'],san:['三つ巴の根付',7,'3つとも同じ目が出ると、塩が5ふえる'],ken:['早足の脚絆',9,'足6以上で進む番は、力が3ふえる'],nuki:['抜き足の足袋',7,'足1か2で進む番は、力が3ふえる'],seo:['大きな背負子',10,'道を歩きはじめるたび、塩が2ふえる'],inu:['山犬のシロ',11,'道ごとに1回、難所のしくじりを助けてくれる'],cho2:['丁の札',8,'力が偶数の番は、力が2ふえる'],han:['半の札',8,'力が奇数の番は、力が2ふえる'],mane:['招き猫の銭入れ',10,'難所をこえてもらう銭が、1つにつき2ふえる'],kuma:['熊の爪',11,'関で、1番ごとに力が3ふえる'],cha:['茶わん',7,'茶屋で、わらじがもう1つと、塩が1もらえる'],soro:['小さなそろばん',9,'宿に着いたとき、持っている銭5つにつき1つふえる（4つまで）']};
// 歩荷（人）
const WHO=[{n:'おたね',d:'はじめての峠。1から6まで、くせのないさいころ',dice:[[1,2,3,4,5,6],[1,2,3,4,5,6],[1,2,3,4,5,6]],salt:30,wa:4,zeni:6},
{n:'権蔵',d:'力じまん。岩の目を持つが、足はおそい',dice:[[1,3,4,5,5,'iwa'],[1,2,3,4,5,6],[1,2,2,4,5,5]],salt:32,wa:2,zeni:4,un:'さいごの村へ、いちど着く'},
{n:'おりん',d:'早足。風とわらじの目。力はひかえめ',dice:[['wa',1,2,3,4,5],['kaze',2,3,4,5,6],[1,2,3,4,5,5]],salt:27,wa:5,zeni:6,un:'塩を15以上残して着く'},
{n:'仁平',d:'かけ引き上手。倍の目と影の目',dice:[['bai',1,2,4,5,6],['kage',1,2,3,4,5],[1,2,3,3,4,6]],salt:28,wa:4,zeni:3,un:'格2の荷を届ける'}];
const LV=[{n:'ふだんの荷',d:'まずはここから'},{n:'重い荷',d:'難所の「要る力」が1ふえる'},{n:'急ぎの荷',d:'さらに、日暮れが1番早い'},{n:'冬じたくの荷',d:'さらに、関の「要る力」が15％ふえる'},{n:'山もりの荷',d:'さらに、難所の力がもう1ふえ、夜の塩も1多くへる'}];
// 難所：しくじると何が起きるか。lack は足りない力
const T={mi:{n:'道'},ze:{n:'落とし物'},kawa:{n:'川',h:1,d:'足りない分だけ、塩がとける'},saka:{n:'坂',h:1,d:'足りないと塩が2こぼれ、日も1番かたむく'},gake:{n:'崖',h:1,d:'足りないと3マスもどり、塩が3こぼれる'},kazu:{n:'向かい風',h:1,d:'足りない分だけ、銭がとばされる。銭がなければ塩'},cha:{n:'茶屋',d:'わらじが1ふえる。力が10以上なら2つ'},hoko:{n:'祠',d:'力が偶数なら塩が2、奇数なら銭が5ふえる'},sika:{n:'鹿',d:'塩を1わけると、次の番の力が5ふえる'},kaji:{n:'野鍛冶',d:'目をひとつ、ただで打ちかえられる'},yado:{n:'宿場'},hito:{n:'出会い',d:'だれかに出会う。えらんだことが、この先に効く'}};
const ROAD={sato:{n:'里の道',d:'難所が少なく、茶屋がある。もらえる銭も少なめ',w:{mi:6,ze:2,kawa:2,saka:3,gake:0,kazu:1,cha:2,hoko:1,sika:1,kaji:0}},kawa:{n:'川ぞいの道',d:'川ばかり。わたれば銭になる。落とし物も流れつく',w:{mi:3,ze:3,kawa:7,saka:1,gake:0,kazu:1,cha:1,hoko:1,sika:1,kaji:0}},one:{n:'尾根の道',d:'坂と崖と風。手ごわいが、銭がたくさん。野鍛冶もいる',w:{mi:2,ze:1,kawa:0,saka:4,gake:3,kazu:3,cha:1,hoko:1,sika:1,kaji:2}},huru:{n:'けものみち',d:'祠と鹿と野鍛冶。何もない道も多い。日暮れが1番早い',t:-1,w:{mi:5,ze:1,kawa:1,saka:2,gake:1,kazu:1,cha:1,hoko:3,sika:2,kaji:2}}};
const LEG=[{v:'榧の里',b:'朝霧の大川',need:27,r:'k0',t:'流れはゆるいが、幅が広い',base:7,say:'「塩だ、塩が来た」。みそ玉をまるめる手が、いっせいに止まりました。'},
{v:'鳥越の宿',b:'一本杉の大風',need:34,r:'k1',t:'いちばん小さい目は、風にとばされて数えない',base:10,say:'子どもたちが、背負子の後ろを押して坂の上までついて来ました。'},
{v:'雲井の村',b:'まよい霧',need:42,r:'k2',t:'同じ目は、1つ分しか数えない',base:12,say:'大根を干した軒が、霧のなかに白くならんでいます。'},
{v:'空木の宿',b:'天狗の千段',need:60,r:'k3',t:'前の番より合計が小さいと、半分になる',base:15,say:'宿のおかみが、だまって足を洗う湯を出してくれました。'},
{v:'雪代の村',b:'雪の大門',need:70,r:'k4',t:'偶数の力は、すべって半分になる',base:17,say:'山のいちばん奥の村。去年の冬から、塩のつぼは空のままでした。'}];
// 出会い（1つの道に1か所）。c は [言うこと, 起きること, できるか, すること→結果の文]。番号は「出会い帖」の記録に残るので、足すときは最後に
const gain=(r,k,n,w)=>{if(k==='wa')r.wa=Math.min(12,r.wa+n);else r[k]+=n;r.ev.push([k,n,w])},low=r=>{let m=[99];r.dice.forEach((d,i)=>d.forEach((q,j)=>{const v=isNaN(q)?50:+q;if(v<m[0])m=[v,i,j]}));return m},three=r=>[0,0,0].reduce(a=>a+1+ri(r,6),0);
const ME=[
{n:'道にまよった子',t:'分かれ道で、小さな子が木の札をにぎっています。「うち、つぎの宿なの」',c:[['いっしょに歩く','日が1番かたむく。宿で、お礼の銭10',0,r=>{r.turn++;r.due=(r.due||0)+10;return'小さな手は、あたたかでした。歌を三つおぼえているうちに、日が少しかたむきました。'}],['わらじをやって、道を教える','わらじ−1、宿でお礼の銭5',r=>r.wa>0,r=>{r.wa--;r.due=(r.due||0)+5;return'新しいわらじで、子どもは走っていきました。'}]]},
{n:'木こりの与一',t:'大きな斧の男が、切り株で汗をふいています。「力仕事なら、次の関まで手を貸すぞ」',c:[['塩を2わけて、たのむ','関をこえるまで、いつでも力+2',r=>r.salt>2,r=>{lose(r,2,'与一へ');r.co=2;return'与一は塩をなめて「うまい」と言い、荷の後ろにまわりました。'}],['礼だけ言う','何も起きない',0,()=>'「気をつけてな」。うしろで、斧の音がまた始まりました。']]},
{n:'薬売り',t:'背の高い箱をしょった薬売り。「足に効く薬もあれば、塩をほしがる客もおりますよ」',c:[['足の薬を買う','銭−4、わらじ+3',r=>r.zeni>=4,r=>{gain(r,'zeni',-4,'薬売り');gain(r,'wa',3,'薬');return'ぬると、足のうらがすうすうして、どこまでも歩けそうです。'}],['塩をゆずる','塩−2、銭+7',r=>r.salt>2,r=>{lose(r,2,'薬売り');gain(r,'zeni',7,'薬売り');return'「山の上では、これがいちばんの薬で」。薬売りは、大事そうに塩をしまいました。'}],['先をいそぐ','何も起きない',0,()=>'薬売りは、鈴を鳴らして下っていきました。']]},
{n:'こわれた丸木橋',t:'沢の橋が、半分流されています。下のほうに、浅い所も見えます。',c:[['橋を直す','日が1番かたむく。通る人の礼で、銭+7',0,r=>{r.turn++;gain(r,'zeni',7,'橋の礼');return'石をつんで、丸太をわたしました。あとから来た馬方が、銭をにぎらせてくれました。'}],['浅い所を、いちかばちか','さいころ3つの合計が10以上で銭+10。だめなら塩−3',0,r=>{const n=three(r);if(n>9)gain(r,'zeni',10,'川床の銭');else lose(r,3,'沢');return n>9?`出た目の合計は${n}。水の底に、だれかの財布が光っていました。`:`出た目の合計は${n}。まん中で足がすべって、俵のすみがぬれました。`}]]},
{n:'目よみの婆さま',t:'岩かげに、白い髪のお婆さん。さいころをじっと見て、「ひとつ、ねむった目があるね」',c:[['起こしてもらう','銭−4。いちばん小さい目が、3ふえる',r=>r.zeni>=4&&low(r)[0]<7,r=>{gain(r,'zeni',-4,'目よみ');const[v,i,j]=low(r);r.dice[i][j]=String(v+3);return`お婆さんが息をふきかけると、${v}の目が${v+3}になっていました。`}],['そのままがいい','塩+1',0,r=>{gain(r,'salt',1,'婆さま');return'「よい心がけだ」。ひとつまみの塩を、荷に足してくれました。'}]]},
{n:'腕じまんの大男',t:'道のまん中に大男。「通りたければ、さいころで勝負だ。おれは11だ」',c:[['受けて立つ','3つの合計が11以上で銭+12。負けたら塩−3',0,r=>{const n=three(r);if(n>10)gain(r,'zeni',12,'勝負');else lose(r,3,'勝負');return n>10?`出た目は${n}。大男は頭をかいて、財布ごと置いていきました。`:`出た目は${n}。「塩で払え」。大男は、うれしそうに指をなめました。`}],['わき道を行く','日が1番かたむく',0,r=>{r.turn++;return'やぶをかき分けて、遠まわり。うしろで、大男がさびしそうにしていました。'}]]},
{n:'雨やどりの小屋',t:'夕立です。炭焼きの小屋に、先客がひとり。火のそばをあけてくれました。',c:[['火にあたって休む','日が1番かたむく。塩+2、わらじ+1',0,r=>{r.turn++;gain(r,'salt',2,'小屋');gain(r,'wa',1,'小屋');return'しめった俵をかわかすと、かちかちの塩がもどってきました。'}],['雨のなかを走る','次の番の力+6',0,r=>{r.plus=6;return'からだじゅうから湯気が立っています。いまなら、なんでも持ちあがりそうです。'}]]},
{n:'落ちていた巾着',t:'道ばたに、古い巾着。中で、からんと音がします。',c:[['宿で、持ち主をさがす','宿で、お礼のお守りをひとつ（5つ持っていれば銭12）',0,r=>{r.gift=1;return'巾着を、ふところの奥にしまいました。'}],['中をあけてみる','銭+6',0,r=>{gain(r,'zeni',6,'巾着');return'銭がすこし。そして「ひろった人へ。どうぞ」と書いた紙が入っていました。'}]]},
{n:'塩なめ鹿の群れ',t:'十頭ほどの鹿が、道をふさいでいます。みんな、俵のにおいをかいでいます。',c:[['塩を2まく','鹿の道を通って、4マス先へ',r=>r.salt>2&&r.pos<15,r=>{lose(r,2,'鹿');r.pos=Math.min(N-2,r.pos+4);return'鹿たちは先に立って、知らない近道を歩きだしました。'}],['手をたたいて、追う','次の番の力+3',0,r=>{r.plus=3;return'びくともしません。声をはりあげていたら、なんだか力がわいてきました。'}]]},
{n:'鍛冶屋の弟子',t:'小さな金づちを持った若者。「練習させてください。何になるかは、わかりません」',c:[['打たせてみる','いちばん小さい目が、何かの目にかわる',0,r=>{const[v,i,j]=low(r),q=faces(r,1)[0];r.dice[i][j]=q;return`かん、かん、ぐにゃ。${v<50?v+'の目':'目'}が「${FC[q].n}」になりました。`}],['はげますだけにする','わらじ+1',0,r=>{gain(r,'wa',1,'弟子');return'若者はまっ赤になって、自分のわらじを一足、くれました。'}]]},
{n:'関の見はりだった人',t:'杖をついたおじいさん。「この先の関なら、四十年見はっておったよ」',c:[['みそ汁をごちそうする','塩−1。次の関の「要る力」が8へる',r=>r.salt>1,r=>{lose(r,1,'みそ汁');r.gd=(r.gd||0)+8;return'「左の石から行きなさい。だれも知らんがね」。おじいさんは、椀の底までのみほしました。'}],['肩をもんでもらう','次の番の力+5',0,r=>{r.plus=5;return'さすが四十年。肩が、羽のようにかるくなりました。'}]]},
{n:'くたびれた歩荷',t:'同じ塩の俵をしょった人が、すわりこんでいます。「この荷を、つぎの村まで……」',c:[['代わりに持つ','塩+5。荷が重くて、日が2番かたむく',0,r=>{gain(r,'salt',5,'たのまれ荷');r.turn+=2;return'俵がひとつふえました。「半分は、あんたのもんだ」と、その人は手をふりました。'}],['わらじをわける','わらじ−1、銭+6',r=>r.wa>0,r=>{r.wa--;gain(r,'zeni',6,'お礼');return'その人は立ちあがって、二、三歩あるいて、笑いました。'}]]}];
const N=20,COL=5; // 1つの道は0〜19。19が宿（関がある）
const rnd=r=>{let t=r.rs=r.rs+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},ri=(r,n)=>rnd(r)*n|0,pick=(r,a)=>a[ri(r,a.length)],has=(r,c)=>r.ch.includes(c);
const pickW=(r,w)=>{const k=Object.keys(w);let s=k.reduce((a,b)=>a+w[b],0)*rnd(r);for(const i of k){s-=w[i];if(s<0)return i}return k[0]};
function newRun(o={}){const w=WHO[o.who||0],r={v:1,seed:o.seed??(Math.random()*2**31|0),who:o.who||0,lv:o.lv||0,day:o.day||0,dice:w.dice.map(d=>d.map(String)),salt:w.salt,zeni:w.zeni,wa:w.wa,ch:[],leg:0,ph:'road',log:[],st:{turn:0,ok:0,ng:0,forge:0,best:0,night:0,re:0},ev:[]};r.rs=r.seed*7919+13|0;roads(r);return r}
function gen(r,k){const l=LEG[r.leg],W=ROAD[k].w,t=[{k:'mi'}],hard=(r.lv>0)+(r.lv>3);let run=0;for(let i=1;i<N-1;i++){let q=pickW(r,W);if(T[q].h&&(run>2||i<2)){q='mi'}if((q==='kaji'||q==='cha')&&t.filter(a=>a.k===q).length>1)q='mi';run=T[q].h?run+1:0;const o={k:q};if(T[q].h){const e=ri(r,5);o.n=l.base+hard+e+(q==='gake'?2:0);o.z=1+(e>>1)+(r.leg>>1)+(q==='gake'?3:0)+(k==='one'?1:0)}if(q==='ze')o.z=3+ri(r,3);t.push(o)}t.push({k:'yado'});const x={rs:Math.imul(r.seed+r.leg*977+k.length*31,2654435761)|0};const A=[];for(let i=5;i<16;i++)if(t[i].k==='mi')A.push(i);const p=A.length?pick(x,A):6+ri(x,9);t[p]={k:'hito'};return t}
function roads(r){r.ph='road';const k=Object.keys(ROAD),a=[];while(a.length<2){const q=pick(r,k);if(!a.includes(q)&&q!==(r.leg?r.rd:'')||rnd(r)<.02&&!a.includes(q))a.push(q)}r.opt=a.map(q=>({k:q,t:gen(r,q)}))}
function setOut(r,i){const o=r.opt[i];r.rd=o.k;r.t=o.t;r.pos=0;r.sun=7+(ROAD[o.k].t||0)+(has(r,'cho')?2:0)-(r.lv>1);r.turn=0;r.plus=0;r.dog=has(r,'inu');r.opt=null;r.co=0;if(has(r,'seo'))r.salt+=2;r.ph='walk';roll(r)}
function roll(r){r.roll=r.dice.map(()=>ri(r,6));r.re=0}
function reroll(r,i){if(r.wa<1||(r.ph!=='walk'&&r.ph!=='gate'))return 0;r.wa--;const o=r.roll[i];do r.roll[i]=ri(r,6);while(r.roll[i]===o);r.re++;r.st.re++;return 1}
// いまの3つの目の、足と力（影は、ほかの2つの大きいほう）
function vals(r){const a=r.roll.map((q,i)=>r.dice[i][q]),v=a.map(q=>({id:q,f:FC[q].f,p:FC[q].p}));v.forEach((q,i)=>{if(q.id==='kage'){const o=v.filter((_,j)=>j!==i&&a[j]!=='kage');q.f=Math.max(1,...o.map(x=>x.f));q.p=Math.max(1,...o.map(x=>x.p))}});return v}
// i を足にしたときの見通し
function look(r,i){const v=vals(r),o=v.filter((_,j)=>j!==i),f=v[i].f;let p=o[0].p+o[1].p,b=o.filter(q=>q.id==='bai').length;if(b===1)p*=2;if(b===2)p=0;if(has(r,'tue'))p++;if(has(r,'ken')&&f>=6)p+=3;if(has(r,'nuki')&&f<=2)p+=3;p+=r.plus+(r.co||0);if(has(r,'cho2')&&p%2===0)p+=2;else if(has(r,'han')&&p%2)p+=2;
 const to=Math.min(N-1,r.pos+f),t=r.t[to],n=t.h||t.n?needOf(r,t):0;return{i,f,p,to,k:t.k,need:n,ok:!n||p>=n,z:t.z||0,lack:Math.max(0,n-p),h:!!T[t.k].h}}
function needOf(r,t){return t.n?Math.max(1,t.n-(has(r,'kan')&&(t.k==='saka'||t.k==='gake')?2:0)):0}
function shown(r){const id=r.roll.map((q,i)=>r.dice[i][q]);for(const q of id){if(q==='sio'){r.salt++;r.ev.push(['salt',1,'塩の目'])}if(q==='zen'){r.zeni+=3;r.ev.push(['zeni',3,'銭の目'])}if(q==='wa'){r.wa=Math.min(12,r.wa+1);r.ev.push(['wa',1,'わらじの目'])}}const u=new Set(id).size;if(u<3&&has(r,'suzu')){r.zeni+=2;r.ev.push(['zeni',2,'双子の鈴'])}if(u===1&&has(r,'san')){r.salt+=5;r.ev.push(['salt',5,'三つ巴'])}}
const lose=(r,n,w)=>{n=Math.min(r.salt,Math.max(0,n));r.salt-=n;if(n)r.ev.push(['salt',-n,w])};
function dead(r){if(r.salt>0)return 0;r.salt=0;r.ph='end';r.win=0;r.sc=score(r);return 1}
function go(r,i){if(r.ph!=='walk')return;const q=look(r,i);r.plus=0;r.st.turn++;r.turn++;r.st.best=Math.max(r.st.best,q.p);shown(r);r.pos=q.to;const t=r.t[q.to];
 if(T[q.k].h){if(q.ok){const z=q.z+(has(r,'mane')?2:0);r.zeni+=z;r.st.ok++;r.ev.push(['ok',z,T[q.k].n])}else if(r.dog){r.dog=false;r.ev.push(['dog',0,'山犬のシロが助けてくれた'])}else{r.st.ng++;r.ev.push(['ng',q.lack,T[q.k].n]);
  if(q.k==='kawa')lose(r,has(r,'abura')?Math.ceil(q.lack/2):q.lack,'川');if(q.k==='saka'){lose(r,2,'坂');r.turn++}if(q.k==='gake'){lose(r,3,'崖');r.pos=Math.max(0,r.pos-3)}if(q.k==='kazu'){const a=Math.min(r.zeni,q.lack);r.zeni-=a;if(a)r.ev.push(['zeni',-a,'向かい風']);lose(r,Math.ceil((q.lack-a)/2),'向かい風')}}}
 if(q.k==='ze'&&!t.got){t.got=1;r.zeni+=t.z;r.ev.push(['zeni',t.z,'落とし物'])}
 if(q.k==='cha'&&!t.got){t.got=1;const n=1+(q.p>=10)+(has(r,'cha')?1:0);r.wa=Math.min(12,r.wa+n);r.ev.push(['wa',n,'茶屋']);if(has(r,'cha')){r.salt++;r.ev.push(['salt',1,'茶わん'])}}
 if(q.k==='hoko'&&!t.got){t.got=1;if(q.p%2){r.zeni+=5;r.ev.push(['zeni',5,'祠'])}else{r.salt+=2;r.ev.push(['salt',2,'祠'])}}
 if(q.k==='sika'&&!t.got&&r.salt>1){t.got=1;lose(r,1,'鹿');r.plus=5;r.ev.push(['deer',5,'鹿のおかげ'])}
 if(r.turn>r.sun){lose(r,2+(r.lv>3),'夜道');r.st.night++}
 if(dead(r))return q;
 if(q.k==='yado'){gate(r);return q}
 if(q.k==='hito'&&!t.got){t.got=1;r.mt=r.mt||[];const a=ME.map((_,i)=>i).filter(i=>!r.mt.includes(i));r.me=pick(r,a.length?a:ME.map((_,i)=>i));r.mt.push(r.me);r.ph='meet';return q}
 if(q.k==='kaji'&&!t.got){t.got=1;r.ph='kaji';r.of=faces(r,3);return q}
 roll(r);return q}
const can=(r,j)=>{const c=ME[r.me].c[j];return!c[2]||c[2](r)};
function meet(r,j){if(r.ph!=='meet'||!can(r,j))return'';const s=ME[r.me].c[j][3](r);r.ph='walk';if(!dead(r))roll(r);return s}
// ---- 関
function gate(r){const l=LEG[r.leg];r.ph='gate';r.need=Math.max(10,Math.round(l.need*(r.lv>2?1.15:1))-(r.gd||0));r.gd=0;r.sum=0;r.gt=0;r.last=0;r.free=3;roll(r)}
function push(r){let v=vals(r).map(q=>({...q})),b=v.filter(q=>q.id==='bai').length;const mx=Math.max(...v.map(q=>q.p));let p=v.map(q=>q.p),note='';
 if(r.leg===1){const i=p.indexOf(Math.min(...p));note=`${FC[v[i].id].g}の目がとんだ`;p[i]=0}
 if(r.leg===2){const s=new Set();p=p.map(x=>s.has(x)?(note='重なった目は1つ分',0):(s.add(x),x))}
 if(r.leg===4)p=p.map(x=>x%2?x:x>>1);
 let s=p.reduce((a,c)=>a+c,0);if(b)s+=Math.max(...p)*b;if(has(r,'tue'))s++;if(has(r,'kuma'))s+=3;s+=r.plus+(r.co||0);if(has(r,'cho2')&&s%2===0)s+=2;else if(has(r,'han')&&s%2)s+=2;
 if(r.leg===3&&s<r.last){s=Math.ceil(s/2);note='前の番より小さいので半分'}return{s,note,cost:r.gt>=r.free?3:0}}
function heave(r){if(r.ph!=='gate')return;const q=push(r);shown(r);r.plus=0;if(q.cost)lose(r,q.cost,'関で足止め');r.gt++;r.last=q.s;r.sum+=q.s;r.st.best=Math.max(r.st.best,q.s);if(dead(r))return q;if(r.sum>=r.need){if(has(r,'soro')){const n=Math.min(4,r.zeni/5|0);r.zeni+=n;if(n)r.ev.push(['zeni',n,'そろばん'])}const z=5+r.leg+Math.max(0,r.free-r.gt)*3;r.zeni+=z;r.ev.push(['gate',z,LEG[r.leg].b]);r.co=0;if(r.due){gain(r,'zeni',r.due,'お礼');r.due=0}if(r.gift){r.gift=0;const k=Object.keys(CH).filter(c=>!has(r,c));if(r.ch.length<5&&k.length){const c=pick(r,k);r.ch.push(c);r.ev.push(['gift',1,CH[c][0]])}else gain(r,'zeni',12,'お礼')}
  if(r.leg===4){r.ph='end';r.win=1;r.sc=score(r)}else inn(r)}else roll(r);return q}
// ---- 宿
const POOL=l=>[['4',3],['5',4],['6',4+l],['7',l*2],['8',l>1?l*2:0],['9',l>2?l*2:0],['1',2],['3',1],['sio',3],['zen',2],['wa',3],['bai',2+l],['kaze',2],['iwa',2+l],['kage',2+l]];
function faces(r,n){const w=Object.fromEntries(POOL(r.leg)),a=[];while(a.length<n){const q=pickW(r,w);if(!a.includes(q))a.push(q)}return a}
function inn(r){r.ph='inn';r.of=faces(r,3);r.oc=[];const k=Object.keys(CH).filter(c=>!has(r,c));while(r.oc.length<2&&k.length)r.oc.push(k.splice(ri(r,k.length),1)[0]);r.ref=1}
const price=(r,q)=>r.ph==='kaji'?0:FC[q].c;
function forge(r,o,d,s){const q=r.of[o];if(q==null||r.zeni<price(r,q)||r.dice[d][s]===q)return 0;r.zeni-=price(r,q);r.dice[d][s]=q;r.of[o]=null;r.st.forge++;if(r.ph==='kaji'){r.ph='walk';roll(r)}return 1}
function skipForge(r){if(r.ph==='kaji'){r.ph='walk';roll(r)}}
function buyCh(r,i){const c=r.oc[i];if(!c||r.zeni<CH[c][1]||r.ch.length>=5)return 0;r.zeni-=CH[c][1];r.ch.push(c);r.oc[i]=null;return 1}
function sell(r){if(r.salt<4)return 0;r.salt-=3;r.zeni+=5;return 1}
function buyS(r){if(r.zeni<8)return 0;r.zeni-=8;r.salt+=3;return 1}
function buyW(r){if(r.zeni<3||r.wa>=12)return 0;r.zeni-=3;r.wa++;return 1}
function fresh(r){if(r.zeni<r.ref)return 0;r.zeni-=r.ref;r.ref++;r.of=faces(r,3);return 1}
function leave(r){r.leg++;roads(r)}
const score=r=>r.win?Math.round((500+r.salt*20+r.zeni*4+r.wa*5)*(1+r.lv*.25)):r.leg*80+(r.pos||0)*2;
const RANK=[[0,'荷がつきた'],[1,'なんとか届けた'],[10,'一人前の歩荷'],[18,'頼れる歩荷'],[27,'峠の名人'],[38,'塩の道の語りぐさ']],rank=r=>!r.win?0:RANK.reduce((a,q,i)=>i&&r.salt>=q[0]?i:a,1);
return{ME,can,meet,FC,CH,WHO,LV,T,ROAD,LEG,N,COL,RANK,rank,has,newRun,setOut,roll,reroll,vals,look,needOf,go,push,heave,forge,skipForge,price,buyCh,sell,buyS,buyW,fresh,leave,score}})();
