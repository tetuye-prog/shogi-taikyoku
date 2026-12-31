// 過去の対局の保存（画面なし）。保存は shogi-games。対局中の保存 shogi-v1、成績 shogi-log とは別
// 1局={id, d 日付, w:0勝 1負 2分 3途中, over 結果の文, lv, hc, me, sty, tm, mv, tu, sh, ast, f:1なら残す, q:1なら復習の問題を作り終えた, an:{ev,bad} 解析の結果, op:{k,a:[先手の形,後手の形],n} 途中の局面から始めた対局（n 手目から）, im:{a:[先手の名前,後手の名前],e 終わり方,v:1なら自分の対局ではない} 読み込んだ棋譜}
{
const KEY='shogi-games',MAX=200;
const HC=['平手','香落ち','角落ち','飛車落ち','二枚落ち','四枚落ち'],int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const END=['投了','詰み','切れ負け','千日手','持将棋','入玉勝ち','反則勝ち','反則負け','中断'];
const an=(a,n)=>a&&Array.isArray(a.ev)&&a.ev.length===n+1&&a.ev.every(Number.isFinite)&&Array.isArray(a.bad)&&a.bad.every(b=>b&&int(b.n,0,n-1)&&typeof b.t==='string'&&typeof b.pv==='string')?{ev:a.ev,bad:a.bad}:null;
const ok=g=>g&&typeof g==='object'&&int(g.id,1,9e15)&&int(g.w,0,3)&&int(g.lv,0,10)&&HC.includes(g.hc)&&int(g.me,0,1)&&typeof g.over==='string'&&!!g.over&&Array.isArray(g.mv)&&g.mv.length>0&&g.mv.every(m=>int(m,1,131071));
// どんな中身でも、読める対局だけを拾う。新しい順
function fix(a){const s=new Set();return(Array.isArray(a)?a:[]).filter(g=>ok(g)&&!s.has(g.id)&&s.add(g.id)).map(g=>{const r={id:g.id,d:/^\d{4}-\d\d-\d\d$/.test(g.d)?g.d:'',w:g.w,over:g.over,lv:g.lv,hc:g.hc,me:g.me,sty:typeof g.sty==='string'?g.sty:'',tm:int(g.tm,0,7)?g.tm:0,mv:g.mv,tu:Array.isArray(g.tu)?g.tu.map(v=>Number.isFinite(v)?v:0):[],sh:Array.isArray(g.sh)?g.sh:[],ast:g.ast?1:0,f:g.f?1:0,q:g.q?1:0},x=an(g.an,g.mv.length);if(x)r.an=x;const o=g.op;if(o&&Array.isArray(o.a)&&o.a.length===2&&o.a.every(v=>typeof v==='string')&&int(o.n,1,g.mv.length))r.op={k:o.k?1:0,a:o.a,n:o.n};const i=g.im;if(i&&Array.isArray(i.a)&&i.a.length===2&&i.a.every(v=>typeof v==='string')&&END.includes(i.e))r.im={a:i.a.map(v=>v.replace(/[<>&"]/g,'').slice(0,20)),e:i.e,v:i.v?1:0};return r}).sort((x,y)=>y.id-x.id)}
function load(){let a;try{a=JSON.parse(localStorage.getItem(KEY))}catch{}return fix(a)}
// 多すぎる分は古いものから消す。「残す」を付けた対局と、いま足した対局は消さない
function trim(a,max,now){let n=a.length-max;if(n<=0)return a;const x=new Set();for(let i=a.length-1;i>=0&&n>0;i--)if(!a[i].f&&a[i].id!==now){x.add(a[i].id);n--}return a.filter(g=>!x.has(g.id))}
// 端末の空きが足りないときは、古いものを減らしながら入れ直す
function store(a,now){for(let k=0;k<12;k++){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch{const b=trim(a,Math.floor(a.length*.8),now);if(b.length===a.length)return false;a=b}}return false}
// 1局を加えて番号を返す。直前の1局とまったく同じ手順なら、増やさずに置きかえる
function add(g){let a=load();const p=a[0],same=p&&p.hc===g.hc&&p.me===g.me&&p.lv===g.lv&&!p.im===!g.im&&p.mv.join()===g.mv.join();
 const id=same?p.id:Math.max(Date.now(),(p?p.id:0)+1),x=fix([{...g,id,f:same?p.f:0,q:same?p.q:0}])[0];if(!x)return 0;if(same){if(p.an)x.an=p.an;a.shift()}return store(trim([x,...a],MAX,id),id)?id:0}
function put(id,v){const a=load(),g=a.find(x=>x.id===id);if(!g)return false;Object.assign(g,v);return store(a,id)}
const del=id=>store(load().filter(g=>g.id!==id));
self.GAMES={MAX,fix,load,add,put,del,trim};
}
