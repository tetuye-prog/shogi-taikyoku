// 棋譜（KIF形式）の文字を読み取る（画面なし）。指せる手かどうかは、読み取ったあとに index.html の kmatch() がエンジンで確かめる
// read(文字) → {err:理由} か {hc 手合割, a:[先手の名前,後手の名前], d 対局日, mv:[{to 行き先（「同」は-1）, pc 駒, from 元のマス（打つときは-1、書いていなければ null）, pro}], e 終わり方, win 勝った側（先手0・後手1・書いていなければ null）}
{
const P={歩:1,香:2,桂:3,銀:4,金:5,角:6,飛:7,玉:8,王:8,と:9,成香:10,杏:10,成桂:11,圭:11,成銀:12,全:12,馬:14,龍:15,竜:15},HC=['平手','香落ち','角落ち','飛車落ち','二枚落ち','四枚落ち'],MAX=1000;
// 終わり方。games.js の im.e に残る
const END=['投了','詰み','切れ負け','千日手','持将棋','入玉勝ち','反則勝ち','反則負け','中断'];
const num=c=>{const i='123456789'.indexOf(c);return i<0?'１２３４５６７８９'.indexOf(c)+1||'一二三四五六七八九'.indexOf(c)+1:i+1},cell=(x,y)=>(y-1)*9+9-x;
const MOVE=/^[▲△▼▽☗☖]?(同|[1-9１-９][一二三四五六七八九1-9１-９])[\s　]*(成香|成桂|成銀|[歩香桂銀金角飛玉王と馬龍竜杏圭全])[右左直上寄引行]*(不成|成|打)?(?:[\s　]*[(（]([1-9１-９])([1-9１-９])[)）])?/;
const fin=t=>/^投了/.test(t)?'投了':/^詰/.test(t)?'詰み':/^(切れ負け|時間切れ)/.test(t)?'切れ負け':/^千日手/.test(t)?'千日手':/^持将棋/.test(t)?'持将棋':/^(入玉勝ち|入玉宣言)/.test(t)?'入玉勝ち':/^反則勝ち/.test(t)?'反則勝ち':/^反則/.test(t)?'反則負け':/^(中断|封じ手|不詰|不戦|変化)/.test(t)?'中断':'';
const clean=s=>s.replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,20);
function read(t){
 const L=String(t).replace(/^\uFEFF/,'').split(/\r\n|\r|\n/),r={hc:'平手',a:['',''],d:'',mv:[],e:'',win:null};let hc=false,board=false;
 for(const raw of L){const s=raw.trim();if(!s||/^[*#&]/.test(s))continue;
  if(/^変化[：:]/.test(s))break; // 本筋だけを読む
  const m=s.match(/^(\d+)[\s　]+(\S.*)$/);
  if(m&&!r.e){const n=r.mv.length+1,k=+m[1];if(k<n)break;if(k>n)return{err:`${n}手目が抜けています。棋譜のはじめから全部を選んでください。`};
   const v=m[2].match(MOVE);if(!v){r.e=fin(m[2].trim());if(r.e)continue;return{err:`${n}手目の「${clean(m[2]).slice(0,12)}」を読み取れませんでした。`}}
   if(n>MAX)return{err:`${MAX}手をこえる棋譜は読み込めません。`};
   if(v[1]==='同'&&n<2)return{err:'1手目が「同」になっていて、読み取れませんでした。'};
   r.mv.push({to:v[1]==='同'?-1:cell(num(v[1][0]),num(v[1][1])),pc:P[v[2]],from:v[3]==='打'?-1:v[4]?cell(num(v[4]),num(v[5])):null,pro:v[3]==='成'?1:0});continue}
  const z=s.match(/^まで[\s　]*\d*手?で?(.*)$/);
  if(z){const w=z[1].match(/(先手|下手|後手|上手)の(反則)?勝ち/);if(w)r.win=/後手|上手/.test(w[1])?1:0;if(!r.e)r.e=/千日手/.test(z[1])?'千日手':/持将棋/.test(z[1])?'持将棋':/時間切れ|切れ負け/.test(z[1])?'切れ負け':/詰/.test(z[1])?'詰み':/入玉/.test(z[1])?'入玉勝ち':/反則/.test(z[1])?'反則負け':/中断/.test(z[1])?'中断':w?'投了':'';continue}
  const h=s.match(/^([^：:\s　]{2,8})[\s　]*[：:](.*)$/);
  if(h&&!r.mv.length){const v=h[2].trim();
   if(h[1]==='手合割'){const x=v.replace(/2枚|２枚/,'二枚').replace(/4枚|４枚/,'四枚').replace(/^飛落ち/,'飛車落ち').replace(/[\s　].*$/,'');if(!HC.includes(x))return{err:`手合割の「${clean(v)}」は、このアプリでは読み込めません。平手・香落ち・角落ち・飛車落ち・二枚落ち・四枚落ちの棋譜を使ってください。`};r.hc=x;hc=true}
   else if(/^(先手|下手)$/.test(h[1]))r.a[0]=clean(v);else if(/^(後手|上手)$/.test(h[1]))r.a[1]=clean(v);
   else if(/^(開始日時|対局日|日付)$/.test(h[1])&&!r.d){const d=v.match(/(\d{4})[\/年.-](\d{1,2})[\/月.-](\d{1,2})/);if(d&&+d[2]>0&&+d[2]<13&&+d[3]>0&&+d[3]<32)r.d=[d[1],d[2].padStart(2,0),d[3].padStart(2,0)].join('-')}
   continue}
  if(/^\+-{9,}/.test(s)&&!r.mv.length)board=true}
 if(board&&!hc)return{err:'詰将棋など、途中の局面から始まる棋譜は読み込めません。はじめから指した棋譜を使ってください。'};
 if(!r.mv.length)return{err:/^[+-]\d{4}[A-Z]{2}/m.test(t)?'CSA形式の棋譜は読み込めません。KIF形式で出したものを使ってください。':String(t).trim()?'指し手が見つかりませんでした。「1 ７六歩(77)」のように、番号の付いたKIF形式の棋譜を使ってください。':'棋譜の文字が入っていません。'};
 return r}
// ファイルの中身を文字にする。UTF-8 でなければ、将棋ソフトで多い Shift_JIS とみなす
function decode(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{return new TextDecoder('shift_jis').decode(buf)}}
self.KIFU={END,MAX,read,decode};
}
