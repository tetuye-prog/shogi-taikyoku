// 入玉宣言の判定（画面なし）。27点の数え方：先に指す側は28点、後の側は27点で勝ち。24点の数え方のような引き分けの幅はない
// 条件は4つ：玉が敵陣（3段目以内）、敵陣に玉のほかの駒が10枚以上、点数（持ち駒と敵陣の駒。飛角5点、ほか1点、玉は0点）、王手がかかっていない
// 駒落ちは、落とした駒の点を上手（後手側の番号1、先に指す）に足す。合わせて54点になる
{
const NEED=[28,27],PCS=10,LIMIT=500,BONUS={'香落ち':1,'角落ち':5,'飛車落ち':5,'二枚落ち':10,'四枚落ち':12};
const camp=(i,c)=>c?i>=54:i<27,val=t=>t===8?0:(t&7)>5?5:1;
// p={b,h}（盤81マス。種類|後手なら16）の c 側。chk は c に王手がかかっているか
function count(p,c,hc='平手',chk=false){let n=0,pts=c?BONUS[hc]||0:0,king=false;
 p.b.forEach((q,i)=>{if(!q||q>>4!==c||!camp(i,c))return;if((q&15)===8)king=true;else{n++;pts+=val(q&15)}});
 p.h[c].forEach((k,t)=>{if(t)pts+=k*val(t)});
 const need=NEED[BONUS[hc]?1-c:c];return{king,n,pts,need,chk:!!chk,ok:king&&n>=PCS&&pts>=need&&!chk}}
self.NYU={NEED,PCS,LIMIT,count};
}
