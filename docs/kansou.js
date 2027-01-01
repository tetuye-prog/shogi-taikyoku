// ヒントモードで指した手への感想の文（画面なし）。index.html の kansou() が、指す前と指したあとを読んだ結果を渡す
// 読みの点・駒の損得・ヒントと同じ理由の文で確かめられたことだけを書く
{
const cl=v=>Math.max(-3000,Math.min(3000,v)),WIN=29000,side=v=>Math.abs(v)<200?'形勢はほぼ互角です。':Math.abs(v)<600?`形勢は少し${v>0?'有利':'不利'}です。`:Math.abs(v)<1500?`形勢は${v>0?'優勢':'苦しめ'}です。`:v>0?'形勢は勝ちが近い局面です。':'形勢はかなり苦しい局面です。';
// x: {m 指した手, best いちばん良い手, bs その点, s 指した手の点, only 指せる手が1つ, bn 最善の手の名前, rn 相手の応手の名前, lose 応手で取られる駒の名前, why ヒントの理由の文, br おすすめの手の理由の文, ext あとに足す文（その手で変わったこと）}
// → {k 0最善 1良い手 2惜しい手 3疑問手 4悪い手, p 100点満点の点数, l 見出し, t 文, good 理由を付けてよいか}
// 局面のようす（事実だけ）。p 盤, me 自分の側, V 駒の損得の値
const N1=['','歩','香','桂','銀','金','角','飛車'],own=(p,c)=>{const n=Array(8).fill(0);p.b.forEach(v=>{if(v&&v>>4===c&&(v&15)!==8)n[v&7]++});p.h[c].forEach((k,t)=>{if(t)n[t]+=k});return n};
// 平手で始まった対局の、駒の損得
self.KOMA=(p,me)=>{const a=own(p,me),b=own(p,1-me),up=[],dn=[];for(let t=7;t;t--){const d=(a[t]-b[t])/2;if(d>=1)up.push(`${N1[t]}${d|0}枚`);if(d<=-1)dn.push(`${N1[t]}${-d|0}枚`)}
 return up.length||dn.length?`駒の損得は、${up.length?up.join('と')+'の得':''}${up.length&&dn.length?'、':''}${dn.length?dn.join('と')+'の損':''}です。`:'駒の損得はありません。'};
// 玉から2マス以内にいる金・銀（と金などを含む）の数
const near=(p,c)=>{const k=p.b.indexOf(8|c<<4);return k<0?0:p.b.filter((v,i)=>v&&v>>4===c&&[4,5,9,10,11,12].includes(v&15)&&Math.max(Math.abs(i%9-k%9),Math.abs((i/9|0)-(k/9|0)))<=2).length};
self.MAMORI=(p,me)=>{const f=c=>near(p,c);return`玉のそばの金銀は、自分が${f(me)}枚、相手が${f(1-me)}枚です。`};
// 手 p0→p1 で何が変わったか。mob0・mob1 は飛・角の動ける所の数 {6:数,7:数}（数えないときは null）
self.KAWARI=(p0,p1,me,cap,mob0,mob1)=>{const o=[],a=near(p0,me),b=near(p1,me);if(cap)o.push(`相手の${N1[cap&7]||'駒'}を1枚取りました。`);if(a!==b)o.push(`玉のそばの金銀が、${a}枚から${b}枚に${b>a?'増えました':'減りました'}。`);
 if(mob0&&mob1)for(const t of[7,6])if(mob0[t]!=null&&mob1[t]!=null&&Math.abs(mob1[t]-mob0[t])>1)o.push(`${N1[t]}の動ける所が、${mob0[t]}か所から${mob1[t]}か所に${mob1[t]>mob0[t]?'増えました':'減りました'}。`);return o};
// 損をした分 d（歩1枚が約90）を点数にする。見出しの境目とそろえる：95〜99 最善と同じくらい、80〜 良い手、60〜 惜しい手、30〜 疑問手、それより下は損の大きい手。100点は最善の手だけ
const PT=[[0,99],[50,95],[50,94],[150,80],[150,79],[350,60],[350,59],[800,30],[800,29],[3000,5]];
self.TENSU=d=>{for(let i=0;i<PT.length;i+=2){const[a,p]=PT[i],[b,q]=PT[i+1];if(d<b)return Math.round(p-(p-q)*(d-a)/(b-a))}return 5};
self.KANSOU=x=>{const top=x.m===x.best,far=Math.min(x.bs,x.s)>1500||Math.max(x.bs,x.s)<-1500,d=top?0:Math.max(0,cl(x.bs)-cl(x.s))/(far?2:1),end=(side(x.bs)!==side(x.s)&&Math.abs(x.bs)<WIN&&!top?side(x.bs).replace('形勢は','指す前の形勢は').replace('です。','でした。'):'')+side(x.s)+(x.ext||[]).join(''),r=(k,p,l,...t)=>({k,p,l,t:t.filter(Boolean).join(''),good:k<2});
 const why=(x.why||[]).filter(t=>!/^形勢|^①|^苦しい局面|はっきりした狙い|この一手です|ほぼ同じくらい良い手|大事な一手/.test(t)).slice(0,4).join('');
 const hit=x.lose?`${x.rn}と、${x.lose}を取られて損をします。`:`${x.rn}と応じられると、思わしくありません。`,tidy=a=>(a||[]).filter(t=>!/^形勢|^①|^苦しい局面|はっきりした狙い|この一手です|ほぼ同じくらい良い手|大事な一手/.test(t)).slice(0,2).join(''),br=tidy(x.br),rec=`${x.bn}がおすすめでした。${br?`その理由は、次のとおりです。${br}`:''}`;
 if(x.only)return r(0,100,'これしかない手','指せる手は、この1つだけでした。',end);
 if(x.s>WIN)return r(0,100,'勝ちを決める手',(x.why||[]).slice(0,2).join('')||'このまま正しく追えば、相手の玉は詰みます。');
 if(x.bs>WIN)return r(x.s>1000?2:4,x.s>1000?65:x.s<-WIN?0:20,'詰みを逃した手',`${x.bn}から相手の玉が詰んでいました。`,x.s>1000?'それでも、まだ有利です。':x.s<-WIN?`逆に、${x.rn}から自分の玉が詰まされます。`:end);
 if(x.s<-WIN)return x.bs<-WIN?r(1,top?100:90,'苦しい中の一手','どう指しても自分の玉が詰まされる局面でした。'):r(4,0,'危ない手',`${x.rn}から自分の玉が詰まされます。`,rec);
 if(d<50)return r(0,top?100:TENSU(d),top?'最善の手':'最善と同じくらい良い手',why,end);
 if(d<150)return r(1,TENSU(d),'良い手',why,`${x.bn}なら、もう少し良くなりました。`,end);
 if(d<350)return r(2,TENSU(d),'惜しい手',`悪くはありませんが、${rec}`,x.lose&&hit,end);
 return r(d<800?3:4,TENSU(d),d<800?'疑問手':'損の大きい手',hit,rec,end)};
}
