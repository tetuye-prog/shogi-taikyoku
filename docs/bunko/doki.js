// 端末どうしの同期（将棋・縁がわ文庫・ゲーム棚で共通）。つながる先は、自分のGoogleドライブに置いたスプレッドシートだけ（向こう側のコードは docs/doki/code.txt）
// 元のファイルは doki/doki.js。docs の中の doki.js は写しなので、直接編集しない
// 画面の先頭で読みこむ：<script src="doki.js" data-app="shogi|bunko|tana|all">。つなぎ先を決めるまでは何もしない
(()=>{
const A=document.currentScript?.dataset.app||'all',LS=localStorage,SET='doki-set',STA='doki-st',NEW='doki-new',ASK='doki-ask';
const get=(k,d=null)=>{try{return JSON.parse(LS.getItem(k))??d}catch{return d}},raw=k=>{try{return LS.getItem(k)}catch{return null}},put=(k,v)=>{try{v==null?LS.removeItem(k):LS.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch{return false}};
// ---- どの記録を同期するか。音の入切や字の大きさなど、端末ごとの好みは入れない
const T='seven-bells-1 biidoro-v1 bokka-v1 fude-v1 hoshiakari-v1 houkimaru-v1 kaeru-v1 kamihi-v1 kasha-v1 kawasemi-v1 kingyo-v1 kirihara-v1 koori-v1 kuina-v1 kuina-v1-fuyu nibune-v1 oke-v1 sanga-v1 sekai-v1 sekitei-v1 sekitei-log sekitei-niwa shionari-1 shiro-v1 tanada-v1 todai-v1 tomoshi-v1 tonbo-v1 tsukuroi-v1 yuki-v1 yukemuriHi yukemuriTop yukemuriSave yukemuriFuda yukemuriKi'.split(' ');
const K={shogi:['shogi-log','shogi-games','shogi-fuku','shogi-zukan','shogi-hibi','shogi-tsume','shogi-waza','shogi-bag','shogi-v1'],bunko:['hondana-v1'],tana:[...T,...(self.DOKI_KEYS||[])].filter((k,i,a)=>a.indexOf(k)===i)};
const ME=A==='all'?[...K.shogi,...K.bunko,...K.tana]:K[A]||[];
const NAME={'seven-bells-1':'七つの鐘','hoshiakari-v1':'星あかり郵便','kirihara-v1':'霧はらい戦記','shionari-1':'汐鳴シティ','kuina-v1':'くいな村（秋）','kuina-v1-fuyu':'くいな村（冬）','sanga-v1':'山河一周 風よけ列車'};
// 長い物語は混ぜると壊れるので、両方で進んでいたら人に選んでもらう。1局だけの途中は、新しいほうを使う
const WHOLE=new Set(Object.keys(NAME)),LAST=new Set(['shogi-v1','sekitei-v1','yukemuriSave','yukemuriKi','shogi-bag']);
const NEWER=new Set(['run','cur','day','snd','how','lv','set','sp1']),MAXF=new Set(['st','md','best','sp','bk','fin','fr','ace','all','al','th','plays','yr','rc','up1','done1']);
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)};
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),par=s=>{try{return JSON.parse(s)}catch{return s}},J=JSON.stringify,eq=(a,b)=>J(a)===J(b);
// 端末ごとの好み（縁がわ文庫の字の大きさなど）を外して送り、受けとるときに自分のを戻す
const out=(k,s)=>{if(k!=='hondana-v1'||s==null)return s;const o=par(s);if(!obj(o))return s;const{set,...r}=o;return J(r)},back=(k,s)=>{if(k!=='hondana-v1')return s;const o=par(s),m=par(raw(k)||'{}');return obj(o)?J({...o,...(obj(m)&&m.set?{set:m.set}:{})}):s};
const loc=k=>out(k,raw(k));
// ---- 合わせる。o 前にそろっていたとき、a この端末、b 相手。片方だけが変えた所はその変化を、両方が変えた所は f ごとの決まりで
function mix(o,a,b,bn,f,k){if(eq(a,b))return a;if(o!==undefined||a===undefined||b===undefined){if(eq(a,o))return b;if(eq(b,o))return a}
 if(a===undefined||b===undefined)return a===undefined?b:a;const nw=bn?b:a;if(NEWER.has(f))return nw;
 if(obj(a)&&obj(b)){const r={};for(const x of new Set([...Object.keys(a),...Object.keys(b)])){const v=mix(obj(o)?o[x]:undefined,a[x],b[x],bn,f&&MAXF.has(f)?f:x,k);if(v!==undefined)r[x]=v}return r}
 if(Array.isArray(a)&&Array.isArray(b)){const n=l=>l.every(v=>v==null||typeof v==='number'||typeof v==='boolean'||Array.isArray(v)&&n(v));
  if(n(a)&&n(b)){const r=[];for(let i=0;i<Math.max(a.length,b.length);i++){const v=mix(Array.isArray(o)?o[i]??null:null,a[i]??null,b[i]??null,bn,f,k);r.push(v===undefined?null:v)}return r}
  if([...a,...b].every(v=>typeof v==='string')){const p=Array.isArray(o)?o:[],r=nw.filter(v=>!p.includes(v)||a.includes(v)&&b.includes(v));for(const v of nw===a?b:a)if(!r.includes(v)&&!p.includes(v))r.push(v);return r}return nw}
 if(typeof a==='number'&&typeof b==='number'){if(k==='kamihi-v1'&&f==='wt'||k==='kawasemi-v1'&&f==='fe')return a|b;if(MAXF.has(f))return Math.max(a,b)}
 return nw}
function book(o,a,b,bn){const r=mix(o,a,b,bn,'','hondana-v1'),p={};for(const i of new Set([...Object.keys(a.pos||{}),...Object.keys(b.pos||{})])){const x=a.pos?.[i],y=b.pos?.[i];p[i]=!x?y:!y?x:(y.t||0)>(x.t||0)?y:x}r.pos=p;return r}
// 戻り値：合わせた文字。決められないときは null（人に選んでもらう）
function merge(k,os,as,bs,bn){if(as===bs)return as;if(LAST.has(k))return bn?bs:as;const a=par(as),b=par(bs),o=os==null?undefined:par(os);
 if(WHOLE.has(k))return null;
 if(K.shogi.includes(k)){if(!self.KIROKU)return undefined;const m=self.KIROKU.merge({[k]:a},{[k]:b})[k];return m==null?as:J(m)}
 if(k==='hondana-v1'&&obj(a)&&obj(b))return J(book(o||{},a,b,bn));
 if(typeof a==='number'&&typeof b==='number')return String(Math.max(a,b));if(!obj(a)||!obj(b))return bn?bs:as;return J(mix(o||undefined,a,b,bn,'',k))}
// ---- 前の画面で受けとった分を、ゲームや本が動きだす前に入れる。そのあと変わっていたら入れない（つぎの同期で合わせる）
let st=get(STA,{r:{},h:{},t:{}});for(const x of['r','h','t'])st[x]=obj(st[x])?st[x]:{};
const now=Date.now(),old={};
{const n=get(NEW,{});let left={},ch=0;for(const k in n){if(!ME.includes(k)){left[k]=n[k];continue}ch=1;const l=loc(k);if((l==null?'':hash(l))!==n[k].from)continue;if(put(k,back(k,n[k].b))){st.r[k]=n[k].r;st.h[k]=n[k].h;st.t[k]=n[k].t}}if(ch){put(NEW,Object.keys(left).length?left:null);put(STA,st)}}
let S=get(SET),busy=null,say='',wait={},off=get(STA,{}).ng?1:0;
const keep=()=>{const c=get(STA,{r:{},h:{},t:{}});for(const x of['r','h','t']){const m={...(obj(c[x])?c[x]:{})};for(const k of ME)if(k in st[x])m[k]=st[x][k];st[x]=m}put(STA,st)};
// 頭に付けるもの（ヘッダー）は足さない。足すと前もっての問い合わせが飛び、Google側が断る
async function call(op,j,w=20000){const c=new AbortController,t=setTimeout(()=>c.abort(),w);try{const r=await(await fetch(S.u,{method:'POST',signal:c.signal,cache:'no-store',credentials:'omit',body:J({key:S.k,d:S.d,op,...j})})).json();if(r.err)throw Error(r.err);return r}finally{clearTimeout(t)}}
const note=(s,x)=>{say=s;self.dispatchEvent(new CustomEvent('doki',{detail:{s,...x}}))};
// 記録が変わった時刻をおぼえる
function watch(){for(const k of ME){const l=loc(k);if(l==null)continue;const h=hash(l);if(h!==st.h[k]&&old[k]!==h){st.t[k]=old[k]===undefined?(st.t[k]||0):Date.now();old[k]=h}}}
// 1回の同期。live なら、受けとった分をその場で書いてよい（それを使っている画面が動いていないとき）
async function run(live){const as=get(ASK,{}),hv={};for(const k of ME)if(!as[k]||as[k].go)hv[k]=st.r[k]||0;const R=await call('v',{h:hv}),V=R.v,need=[],up=[],got={};watch();const ask=get(ASK,{});
 for(const k of ME){const l=loc(k),h=l==null?'':hash(l),v=V[k],mine=h!==(st.h[k]||'')&&l!=null,rs=v&&v.r!==st.r[k];if(ask[k]&&!ask[k].go)continue;
  if(rs)need.push({k,mine:mine&&(!v||true),h,l,v});else if(mine)up.push({k,base:v?.r||0,b:l,t:st.t[k]||Date.now()})}
 if(need.length){const q=need.flatMap(n=>[...(R.l.some(e=>e.k===n.k)?[]:[{k:n.k}]),...(n.mine&&st.r[n.k]?[{k:n.k,r:st.r[n.k]}]:[])]),l=[...R.l,...(q.length?(await call('get',{l:q},60000)).l:[])].filter(e=>e.b!=null);
  for(const n of need){const c=l.filter(e=>e.k===n.k).sort((a,b)=>b.r-a.r),b=c[0],o=n.mine&&st.r[n.k]?c.find(e=>e.r===st.r[n.k])?.b:null;if(!b)continue;let r=b.b;
   if(n.mine&&n.l!==b.b){const w=ask[n.k]?.go;r=w==='a'?n.l:w==='b'?b.b:merge(n.k,o,n.l,b.b,(b.t||0)>(st.t[n.k]||0));if(r===undefined)continue;if(r===null){ask[n.k]={r:b.r,d:b.d,t:b.t,m:st.t[n.k]||0};continue}delete ask[n.k]}
   if(r===b.b){if(n.l===r){st.r[n.k]=b.r;st.h[n.k]=n.h;st.t[n.k]=b.t}else got[n.k]={b:r,r:b.r,h:hash(r),t:b.t,from:n.h}}
   else{up.push({k:n.k,base:b.r,b:r,t:Date.now()});if(r!==n.l)got[n.k]={b:r,r:0,h:hash(r),t:Date.now(),from:n.h}}}}
 let again=0;if(up.length)for(const e of(await call('put',{l:up},60000)).l){const u=up.find(u=>u.k===e.k);if(e.err){again=1;delete got[e.k];continue}if(got[e.k])got[e.k].r=e.r;else{st.r[e.k]=e.r;st.h[e.k]=hash(u.b);st.t[e.k]=u.t}}
 put(ASK,Object.keys(ask).length?ask:null);keep();let n=0;
 if(typeof live==='function')live=live();
 for(const k in got){const g=got[k];if(live){const l=loc(k);if((l==null?'':hash(l))!==g.from||!put(k,back(k,g.b)))continue;st.r[k]=g.r;st.h[k]=g.h;st.t[k]=g.t;old[k]=g.h;n++}else{const w=get(NEW,{});w[k]=g;if(put(NEW,w))n++}}
 if(live){keep();const w=get(NEW,{});for(const k of ME)delete w[k];put(NEW,Object.keys(w).length?w:null)}st.at=Date.now();const c=get(STA,{});c.at=st.at;delete c.ng;put(STA,c);return{n,ask:Object.keys(ask).filter(k=>ME.includes(k)&&!ask[k].go),again}}
const sync=(live=A==='all')=>{if(!S?.u||!S.k)return Promise.resolve(null);if(busy)return busy;return busy=(async()=>{let r;try{const go=async()=>{r=await run(live);if(r.again)r=await run(live)};if(navigator.locks)await navigator.locks.request('doki',go);else await go();off=0;note('ok',r);return r}catch(e){off++;{const c=get(STA,{});c.ng=1;put(STA,c)}note(['key','sheet','json'].includes(e.message)?e.message:'off');return null}finally{busy=null}})()};
const live=()=>A==='tana'&&!document.querySelector('#f iframe');
const fresh=()=>st.at&&Date.now()-st.at<12e4;
// ---- 画面の下に出す、小さな知らせ
let el;function tell(t,b,f){el?.remove();el=document.createElement('div');el.id='doki';el.setAttribute('role','status');el.style.cssText='position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 12px);transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100% - 20px);background:#1f2937;color:#fff;border-radius:12px;padding:6px 8px 6px 14px;font:700 14px/1.4 sans-serif;box-shadow:0 3px 12px #0006';const s=document.createElement('span');s.textContent=t;el.append(s);for(const[x,g,c]of[[b,f,'#ffd24a'],['×',()=>el.remove(),'#4b5563']]){const q=document.createElement('button');q.textContent=x;if(x==='×')q.setAttribute('aria-label','閉じる');q.style.cssText=`min-height:44px;min-width:44px;border:0;border-radius:9px;padding:0 12px;font:inherit;white-space:nowrap;background:${c};color:${c==='#ffd24a'?'#1f2937':'#fff'}`;q.onclick=g;el.append(q)}document.body.append(el)}
const HOME=A==='shogi'?'doki/':'../doki/';
// 将棋と本：開いてすぐ、まだ触っていなければ読みなおす。もう触っていたら、押したときに読みなおす
let touched=0;for(const t of['pointerdown','keydown'])addEventListener(t,e=>{if(!e.target?.closest?.('#doki'))touched=Date.now()},true);
const pend=()=>Object.keys(get(NEW,{})).some(k=>ME.includes(k)),reload=()=>{self.DOKI.onreload?.();location.reload()};
async function open(){const t=Date.now(),r=await sync();if(!r)return;if(r.ask.length&&A!=='all')tell(`${NAME[r.ask[0]]||'記録'}が、ふたつの端末で進んでいます`,'えらぶ',()=>location.href=HOME);
 if(A!=='tana'&&A!=='all'&&pend()){let n=0;try{n=+sessionStorage.getItem('doki-n-'+A)||0}catch{}if(touched<t&&Date.now()-t<4000&&Date.now()-n>2e4){try{sessionStorage.setItem('doki-n-'+A,Date.now())}catch{}reload()}else tell('ほかの端末の続きがあります','読みこむ',reload)}}
self.DOKI={K,NAME,SET,sync,merge,mix,hash,tell,pend,get on(){return!!(S?.u&&S.k)},get set(){return S},get st(){return{...st,say}},ask:()=>get(ASK,{}),name:k=>NAME[k]||k,
 save(v){S=v;put(SET,v);if(!v){for(const k of[STA,NEW,ASK])put(k,null);st={r:{},h:{},t:{}}}},pick(k,w){const a=get(ASK,{});if(a[k]){a[k].go=w;put(ASK,a)}},
 // ゲーム棚：ゲームを開く前に、新しい続きを受けとる。前の同期がつながらなかったとき（圏外や、Googleに届かない国）は待たない
 before(){if(!this.on||off||fresh())return Promise.resolve();return Promise.race([sync(live),new Promise(r=>setTimeout(r,4000))])},after(){if(this.on)setTimeout(()=>sync(live),300)},home:HOME};
if(!S?.u)return;
if(A==='all')return;
watch();const go=()=>A==='tana'?sync(live).then(r=>{if(r?.ask.length&&live())tell(`${NAME[r.ask[0]]||'記録'}が、ふたつの端末で進んでいます`,'えらぶ',()=>location.href=HOME)}):open();
if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(go,50));else setTimeout(go,50);
document.addEventListener('visibilitychange',()=>{if(document.hidden){watch();sync(live)}else setTimeout(go,300)});addEventListener('online',()=>{off=0;go()});
setInterval(()=>{if(document.hidden)return;watch();if(ME.some(k=>{const l=loc(k);return l!=null&&hash(l)!==(st.h[k]||'')})||off&&Math.random()<.2)sync(live)},12e4);
})();
