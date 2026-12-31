// 棋譜の読み上げと秒読み（画面なし）。声は端末に入っている日本語の音声だけを使う。
// localService でない声は、読む文を外部のサーバーへ送ることがあるので使わない
self.VOICE=(()=>{
const N=['','イチ','ニイ','サン','ヨン','ゴオ','ロク','ナナ','ハチ','キュウ'],K=['','フ','キョウ','ケイ','ギン','キン','カク','ヒシャ','ギョク','ト','ナリキョウ','ナリケイ','ナリギン','','ウマ','リュウ'];
// マスの番号 → 指す側から見た [段, 列]
const at=(i,s)=>{const j=s?80-i:i;return[j/9|0,j%9]};
// 同じ駒が2枚以上そこへ行けるときの言い分け（右・左・直・上・寄・引）。from は動かす駒、o はほかの駒のマス
function which(pc,from,to,o,s){if(!o.length)return'';
 const[tr,tc]=at(to,s),dir=i=>Math.sign(at(i,s)[0]-tr),D=['ヒク','ヨル','アガル'],d=dir(from),mv=D[d+1],c=at(from,s)[1],same=o.filter(i=>dir(i)===d);
 if(!same.length)return mv;
 if(pc===6||pc===7||pc>13)return c>at(same[0],s)[1]?'ミギ':'ヒダリ';
 const side=x=>Math.sign(x-tc),k=side(c);
 if(!k&&d>0)return pc===3?'':'チョク';
 const w=k>0?'ミギ':'ヒダリ';return o.some(i=>side(at(i,s)[1])===k)?w+'、'+mv:w}
// x={who 手番の呼び名, s 手番, pc 駒, from 元のマス（打つときは-1）, to, same 同じマスか, pro 成ったか, alt 成・不成を選べたか, o ほかに行けた同じ駒のマス}
function yomi(x){const sq=x.same?'ドウ':N[9-x.to%9]+N[(x.to/9|0)+1],w=x.from<0?(x.o.length?'ウツ':''):which(x.pc,x.from,x.to,x.o,x.s);
 return[x.who,sq+'、'+K[x.pc],w,x.pro?'ナリ':x.alt?'ナラズ':''].filter(Boolean).join('、')}
// 秒読みで言うこと。a は前に見た残り秒（手番の初めは null）、b はいまの残り秒、soft はなくなっても秒読みが残る持ち時間か（最後の5秒は数えない）
function count(a,b,soft){if(a===b||b<1)return'';if(b<=5&&!soft)return N[b];if(a==null)return'';
 const k=[10,30,60,300].find(v=>b<=v&&a>v);return k?'残り'+(k<60?k+'秒':k/60+'分'):''}
const S=()=>self.speechSynthesis,RATE=[.85,1.1,1.4];let keep=[],wait=0,ready=false,cutAt=0;
function voice(){try{const a=S().getVoices().filter(v=>/^ja\b|^ja_/i.test(v.lang)&&v.localService);return a.find(v=>v.default)||a.find(v=>/Kyoko|O-?ren|Haruka|Nanami/i.test(v.name))||a[0]||null}catch{return null}}
function flush(){wait=0;const v=voice(),a=keep.filter(q=>!q.u);if(!v)return;for(const q of a){const u=q.u=new SpeechSynthesisUtterance(q.t);u.voice=v;u.lang='ja-JP';u.rate=q.r;u.onend=u.onerror=()=>{keep=keep.filter(x=>x!==q)};S().speak(u)}}
function stop(){clearTimeout(wait);wait=0;const on=keep.length;keep=[];try{if(on||S().speaking||S().pending){S().cancel();cutAt=Date.now()}}catch{}}
// 止めた直後に読ませると声が出ない端末があるので、少し待つ。cut：いま読んでいるものを止めて読む。順番待ちが2つ以上になるときも、遅れないように止める
function say(t,sp=1,cut=false){if(!t||!voice())return false;try{if(cut||keep.length>1)stop();keep.push({t,r:RATE[sp]||RATE[1]});
 if(!wait){if(Date.now()-cutAt<40)wait=setTimeout(flush,40);else flush()}return true}catch{return false}}
// スマホでは、最初の1回は画面を押したときに声を出さないと、その後も出ない。音なしで1回だけ鳴らしておく
function unlock(){if(ready||!voice())return;ready=true;try{if(keep.length)return;const u=new SpeechSynthesisUtterance(' ');u.volume=0;S().speak(u)}catch{}}
try{S()?.getVoices()}catch{}
return{yomi,which,count,voice,say,stop,unlock,busy:()=>keep.length>0}})();
