// ヒントモードで指した手への感想の文（画面なし）。index.html の kansou() が、指す前と指したあとを読んだ結果を渡す
// 読みの点・駒の損得・ヒントと同じ理由の文で確かめられたことだけを書く
{
const cl=v=>Math.max(-3000,Math.min(3000,v)),WIN=29000,side=v=>Math.abs(v)<200?'形勢はほぼ互角です。':Math.abs(v)<600?`形勢は少し${v>0?'有利':'不利'}です。`:Math.abs(v)<1500?`形勢は${v>0?'優勢':'苦しめ'}です。`:v>0?'形勢は勝ちが近い局面です。':'形勢はかなり苦しい局面です。';
// x: {m 指した手, best いちばん良い手, bs その点, s 指した手の点, only 指せる手が1つ, bn 最善の手の名前, rn 相手の応手の名前, lose 応手で取られる駒の名前, why ヒントの理由の文}
// → {k 0最善 1良い手 2惜しい手 3疑問手 4悪い手, l 見出し, t 文, good 理由を付けてよいか}
self.KANSOU=x=>{const top=x.m===x.best,far=Math.min(x.bs,x.s)>1500||Math.max(x.bs,x.s)<-1500,d=top?0:Math.max(0,cl(x.bs)-cl(x.s))/(far?2:1),end=side(x.s),r=(k,l,...t)=>({k,l,t:t.filter(Boolean).join(''),good:k<2});
 const why=(x.why||[]).filter(t=>!/^形勢|^①|^苦しい局面|はっきりした狙い|この一手です|ほぼ同じくらい良い手|大事な一手/.test(t)).slice(0,2).join('');
 const hit=x.lose?`${x.rn}と、${x.lose}を取られて損をします。`:`${x.rn}と応じられると、思わしくありません。`,rec=`${x.bn}がおすすめでした。`;
 if(x.only)return r(0,'これしかない手','指せる手は、この1つだけでした。',end);
 if(x.s>WIN)return r(0,'勝ちを決める手',(x.why||[]).slice(0,2).join('')||'このまま正しく追えば、相手の玉は詰みます。');
 if(x.bs>WIN)return r(x.s>1000?2:4,'詰みを逃した手',`${x.bn}から相手の玉が詰んでいました。`,x.s>1000?'それでも、まだ有利です。':x.s<-WIN?`逆に、${x.rn}から自分の玉が詰まされます。`:end);
 if(x.s<-WIN)return x.bs<-WIN?r(1,'苦しい中の一手','どう指しても自分の玉が詰まされる局面でした。'):r(4,'危ない手',`${x.rn}から自分の玉が詰まされます。`,rec);
 if(d<50)return r(0,top?'最善の手':'最善と同じくらい良い手',why,end);
 if(d<150)return r(1,'良い手',why,`${x.bn}なら、もう少し良くなりました。`,end);
 if(d<350)return r(2,'惜しい手',`悪くはありませんが、${rec}`,x.lose&&hit,end);
 return r(d<800?3:4,d<800?'疑問手':'損の大きい手',hit,rec,end)};
}
