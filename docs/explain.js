// ヒントの理由を文章にする。EXPLAIN(材料) → 文の配列
// 盤は81マス、駒は 種類|後手なら16。判断はすべてエンジンの合法手・駒の損得・読みの結果にもとづく
{
const NM=['','歩','香','桂','銀','金','角','飛車','玉','「と金」','成香','成桂','成銀','','馬','龍'],V=[0,90,315,405,495,540,855,990,15000,540,540,540,540,0,945,1395];
const cheb=(a,b)=>Math.max(Math.abs(a%9-b%9),Math.abs((a/9|0)-(b/9|0)));
// x: {p0,p1 局面, m 手, to,from,drop,pro 手の分解, moves(局面,手番)→[{m,to,from,drop,pro,gain}], name(手,局面), check0,check1, score, second:{m,score}, threat:{m,score}, brink 詰めろ, ply, endgame}
self.EXPLAIN=x=>{const{p0,p1,m}=x,me=p0.s,op=1-me,A=[],to=x.to(m),d=x.drop(m),fr=d?-1:x.from(m),t0=d||p0.b[fr]&15,t1=p1.b[to]&15,cap=p0.b[to]&15,P=NM[t0];
 const mate=x.score>29000,lost=x.score<-29000,g=x.gain,row=i=>me?8-(i/9|0):i/9|0,mk=p1.b.indexOf(8|me<<4),ok=p1.b.indexOf(8|op<<4);
 const reply=x.moves(p1,op),retake=reply.some(r=>r.to===to),mine=x.moves(p1,me),before=x.check0?[]:x.moves(p0,op);
 // 1 詰み・王手への対応
 if(mate)A.push(x.check1?'この王手から相手の玉が詰みます。正しく追えば、相手はどう受けても逃げられません。':'この手で勝ちが決まります。相手がどう受けても詰みます。');
 if(mate&&x.line&&x.line.length>2){if(!cap&&g<-150)A.push(`${NM[t1]}は取られますが、取らせて相手の玉を動かすのが狙いです。`);A.push(`たとえば${x.line[1]}には、${x.line[2]}と続けます。`)}
 if(x.check0){A.push(t0===8?(cap?`王手をかけている${NM[cap]}を玉で取って、王手を消します。`:'王手から玉を逃がす手です。'):cap?`王手をかけている${NM[cap]}を取って、王手を消します。`:`${P}を間に入れて、王手を防ぎます。`);if(x.only)A.push('王手を防ぐ手はこれしかありません。')}
 // 2 駒の損得
 if(cap&&!x.check0){if(!retake)A.push(`相手の${NM[cap]}をただで取れます。取り返される心配がありません。`);
  else if(g>=150)A.push(`相手の${NM[cap]}を取る手です。取り返されても、差し引きで駒得になります。`);
  else if(g>-100)A.push(`相手の${NM[cap]}を取る手です。取り返されても損にならず、${V[cap]>300?'持ち駒が増えて攻めに使えます':'相手の形を崩せます'}。`)}
 if(!mate&&!lost&&g<-150)A.push(`${NM[t1]}を取られる手ですが、駒の損より${cheb(to,ok)<=2?'相手の玉を追い込む効果':'その後の展開で得るもの'}のほうが大きいと読んでいます。`);
 // 3 放っておくとどうなるか
 // 狙われていた駒を動かしたとき。行き先で取り返されるなら「逃がす」とは言わない。相手の駒を取っていれば交換、ただ取られるなら何も足さない（2で述べている）
 let safe=false;const lose=reply.some(r=>r.to===to&&r.gain>=150),flee=()=>{if(cap&&retake)A.push(`取られそうな${P}を、相手の${NM[cap]}と交換する手です。`);else if(!lose)A.push(`${P}が取られそうなので、逃がしています。`)};
 if(x.threat&&!mate&&!x.check0){const t=x.threat,tt=x.to(t.m),tc=p0.b[tt]&15,was=before.find(r=>r.m===t.m),now=reply.find(r=>r.m===t.m);
  if(t.score>29000){if(!lost){A.push(`このまま放っておくと、${x.name(t.m,p0)}から自分の玉が詰まされます。それを防ぐ手です。`);safe=true}}
  else if(was&&was.gain>=200&&(!now||now.gain<was.gain-150)){safe=true;
   if(tt===fr)flee();
   else if(tc)A.push(`放っておくと、${x.name(t.m,p0)}と${NM[tc]}を取られて損をします。それを防いでいます。`);
   else A.push(`放っておくと、${x.name(t.m,p0)}と成り込まれます。それを防いでいます。`)}
  else if(!d&&V[t0]>300&&t0!==8){const a=before.find(r=>r.to===fr&&r.gain>=200),b=reply.find(r=>r.to===to&&r.gain>=200);if(a&&!b){flee();safe=true}}}
 // 4 この手の狙い
 const atk=mine.filter(r=>!r.drop&&r.from===to&&p1.b[r.to]&&(V[p1.b[r.to]&15]>=300)&&((p1.b[r.to]&15)===8||r.gain>=200)),T=[...new Map(atk.map(r=>[r.to,p1.b[r.to]&15])).values()].sort((a,b)=>V[b]-V[a]);
 const held=!reply.some(r=>r.to===to&&r.gain>=150);
 if(!mate){
  if(T.length>1&&held)A.push(T[0]===8?`王手をかけながら、${NM[T[1]]}も同時に狙っています。`:`${NM[T[0]]}と${NM[T[1]]}を同時に狙う「両取り」です。両方は逃げられません。`);
  else if(x.check1&&!x.check0)A.push('王手で相手に受けを強制し、攻めの主導権を握ります。');
  if(x.brink)A.push('次に相手の玉を詰ます「詰めろ」になっています。相手は守るしかありません。');
  else if(T.length===1&&T[0]!==8&&held)A.push(`次に相手の${NM[T[0]]}を取る狙いがあります。`)}
 if(x.pro(m)&&!mate)A.push(`${P}が成って${NM[t1]}になり、${t0===7||t0===6?'働きが大きく強まります':'金と同じ動きで攻めに使えます'}。`);
 // 5 形を整える手
 if(!mate&&!x.check0&&A.length<3){const mob=(l,b,t)=>l.filter(r=>!r.drop&&(b[r.from]&15)===t).length,own0=x.moves(p0,me),rk=p0.b.indexOf(7|me<<4),ork=p0.b.findIndex(v=>(v&23)===(7|op<<4)&&(v&15)!==8);
  const open=[6,7].find(t=>t!==t0&&mob(mine,p1.b,t)-mob(own0,p0.b,t)>=2),dk=i=>cheb(i,mk);
  if(t0===8){const far=ork>=0&&Math.abs(to%9-ork%9)>Math.abs(fr%9-ork%9);A.push(far?'玉を相手の飛車から遠ざけて、戦いが始まる前に安全にしておく手です。':'玉の位置を整えて、攻められにくくする手です。')}
  else if(d){if(cheb(to,ok)<=2)A.push(`相手の玉の近くに${P}を打ち、寄せの足がかりにします。`);else if(dk(to)<=2)A.push(`自分の玉の近くに${P}を打ち、守りを補強します。`);else if(t0===1)A.push('歩を打って相手の駒の利きを止めたり、攻めの拠点を作ったりする手です。')}
  else{if(open)A.push(`${NM[open]}の通り道が広がり、働きがよくなります。`);
   if(t0===1&&rk>=0&&rk%9===to%9&&row(rk)>row(to))A.push('飛車の前の歩を伸ばし、攻めの足がかりを作ります。');
   else if((t0===4||t0===5)&&dk(to)<=2&&dk(to)<dk(fr)&&row(to)>=6)A.push(`${P}を玉に近づけて、守りを固めます。`);
   else if((t0===4||t0===3)&&row(to)<row(fr)&&row(to)<=6)A.push(`${P}を前に進めて、攻めに参加させます。`);
   else if(t0===7&&to%9!==fr%9)A.push(`飛車を${9-to%9}筋に回し、そこから攻める準備をします。`);
   else if((t0===4||t0===5)&&row(fr)===8)A.push(`${P}を一段上げて、使いやすい位置に整えます。`)}
  if(!cap&&mine.some(r=>!r.drop&&r.from===to&&r.pro&&r.gain>=150)&&t1<8&&held)A.push(`次に${P}が成り込む狙いもあります。`)}
 if(!A.length)A.push('はっきりした狙いが一つある手ではありませんが、読み比べた中で、いちばん形勢を保てる手です。');
 const R=A.slice(0,x.max||3);
 // 6 形勢とほかの手との比較
 if(!mate){const s=x.score,a=Math.abs(s);
  if(x.second&&!x.only){const q=s-x.second.score;if(x.second.score<-29000&&!lost)R.push('ほかの手では自分の玉が詰まされてしまうので、この一手です。');else if(q>=500)R.push('ほかの手だと形勢を大きく損ねるので、ここは大事な一手です。');else if(q<60)R.push(`${x.name(x.second.m,p0)}もほぼ同じくらい良い手です。`)}
  R.push(lost?'苦しい局面ですが、いちばん長く粘れる手です。':a<200?'形勢はほぼ互角です。':a<600?`形勢は少し${s>0?'有利':'不利'}です。`:a<1500?`形勢は${s>0?'優勢':'苦しめ'}です。`:s>0?'形勢は勝ちが近い局面です。':'形勢はかなり苦しい局面です。')}
 return R};
}
