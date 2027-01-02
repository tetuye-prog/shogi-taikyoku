// 記録の書き出し・読み込み（画面なし）。全部の記録を1つのファイルの文字にし、読み込むときは中身を1つずつ確かめる
// ファイル={app:'shogi-taikyoku', v:1, d 書き出した日, data:{保存の名前: 中身}}。前回の書き出しは shogi-kaki、読み込む前の状態は shogi-mae（30日）に残す
{
const KEYS=['shogi-log','shogi-games','shogi-fuku','shogi-zukan','shogi-hibi','shogi-tsume','shogi-set','shogi-bag','shogi-v1','shogi-waza'],[LOG,GMS,FUK,ZUK,HIB,TSU,SETK,BAG,NOW,WAZ]=KEYS,APP='shogi-taikyoku',MAE='shogi-mae',KAKI='shogi-kaki',KEEP=30;
const D=/^\d{4}-\d\d-\d\d$/,obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,date=d=>typeof d==='string'&&D.test(d)?d:'';
const raw=k=>{try{return localStorage.getItem(k)}catch{return null}},get=k=>{try{return JSON.parse(raw(k))}catch{return null}};
const SETS={snd:1,fx:1,shp:1,hm:1,rd:2,cd:1,vs:2,ap:2},len=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
const tsu=o=>{o=obj(o)?o:{};const n=v=>int(v,0,1e6)?v:0;return{n:n(o.n),best:n(o.best),d:date(o.d),last:Array.isArray(o.last)?o.last.filter(v=>int(v,0,1e6)).slice(-10):[]}};
// 指しかけの対局。1つでもおかしければ使わない（null）
function game(s,legal){
 if(!obj(s)||!int(s.lv,0,10)||!int(s.me,0,1)||!['平手','香落ち','角落ち','飛車落ち','二枚落ち','四枚落ち'].includes(s.hc)||!Array.isArray(s.mv))return null;
 if(s.tm!=null&&!int(s.tm,0,7)||s.over!=null&&typeof s.over!=='string')return null;
 if(s.sp!=null&&(typeof s.sp!=='string'||!Array.isArray(s.sn)||s.sn.length!==2||!s.sn.every(v=>int(v,1,99))))return null;
 if(s.op!=null&&!(obj(s.op)&&Array.isArray(s.op.a)&&s.op.a.length===2&&s.op.a.every(v=>typeof v==='string')&&int(s.op.n,1,s.mv.length)))return null;
 if(!legal(s))return null;
 return{...s,sty:typeof s.sty==='string'?s.sty:'',tu:(Array.isArray(s.tu)?s.tu:[]).map(v=>Number.isFinite(v)?v:0),el:Number.isFinite(s.el)?s.el:0,sh:Array.isArray(s.sh)?s.sh.filter(h=>Array.isArray(h)&&typeof h[0]==='string'):[]}}
// 中身を正しい形にそろえる。legal(g) は、手順がすべて指せる手かを調べる関数
function clean(d,legal){d=obj(d)?d:{};const r={};
 if(obj(d[LOG]))r[LOG]=RECORD.fix(d[LOG]);if(Array.isArray(d[GMS]))r[GMS]=GAMES.fix(d[GMS]).filter(legal);
 if(Array.isArray(d[FUK]))r[FUK]=FUKU.fix(d[FUK]).filter(p=>legal({...p,mv:[...p.mv,p.x]})&&legal({...p,mv:[...p.mv,...p.pv]}));
 if(obj(d[ZUK]))r[ZUK]=SHAPES.fix(d[ZUK]);if(obj(d[HIB]))r[HIB]=HIBI.fix(d[HIB]);if(obj(d[TSU]))r[TSU]=tsu(d[TSU]);if(obj(d[WAZ]))r[WAZ]=WAZA.fix(d[WAZ]);
 if(obj(d[SETK])){r[SETK]={};for(const k in SETS)if(int(d[SETK][k],0,SETS[k]))r[SETK][k]=d[SETK][k]}
 if(obj(d[BAG])){r[BAG]={};for(const k in d[BAG])if(/^[a-z]+\d*$/.test(k)&&Array.isArray(d[BAG][k]))r[BAG][k]=d[BAG][k].filter(v=>typeof v==='string'||Number.isFinite(v))}
 const s=game(d[NOW],legal);if(s)r[NOW]=s;return r}
const now=()=>{const r={};for(const k of KEYS){const v=get(k);if(v!=null)r[k]=v}return r};
const pack=d=>JSON.stringify({app:APP,v:1,d,data:now()});
// ファイルの文字を読む。使えないときは {err:理由}。画面に出すと困る記号は落とす
function read(t,legal){let o;try{o=JSON.parse(String(t).replace(/^\uFEFF/,''),(k,v)=>typeof v==='string'?v.replace(/[<>&"]/g,''):v)}catch{return{err:'このファイルは読めませんでした。このアプリで書き出したファイルを選んでください。'}}
 if(!obj(o)||o.app!==APP||!obj(o.data))return{err:'このアプリの記録のファイルではありません。'};
 if(o.v!==1)return{err:'新しい版で書き出したファイルです。アプリを開き直して、新しくしてから読み込んでください。'};
 const data=clean(o.data,legal);return Object.keys(data).length?{d:date(o.d),data}:{err:'ファイルの中に記録がありませんでした。'}}
const plays=L=>L.n+[L.as,...Object.values(L.end)].flat().reduce((a,b)=>a+b,0);
// 記録の量（見比べるための数）
function sum(d){const L=RECORD.fix(d[LOG]),Z=SHAPES.fix(d[ZUK]),H=HIBI.fix(d[HIB]);
 return{k:L.k,n:plays(L),games:GAMES.fix(d[GMS]).length,fuku:FUKU.fix(d[FUK]).length,zukan:Object.values(Z).filter(z=>z[0]).length,tsume:tsu(d[TSU]).best,waza:Object.keys(WAZA.fix(d[WAZ])).length,days:Object.values(H.d).filter(v=>v[0]).length}}
// 2つの記録を合わせる。a がこの端末。同じ対局・同じ問題は1つにする。勝敗の数と段級位は、同じ対局を二重に数えないよう多い方を使う。設定と指しかけの対局は a のまま
function merge(a,b){const r={...b,...a},x=RECORD.fix(a[LOG]),y=RECORD.fix(b[LOG]),L=plays(y)>plays(x)?y:x;L.best=Math.max(x.best,y.best);r[LOG]=L;
 const ids=new Map();for(const g of[...GAMES.fix(b[GMS]),...GAMES.fix(a[GMS])]){const p=ids.get(g.id);ids.set(g.id,p?{...p,...g,f:p.f||g.f,q:p.q||g.q}:g)}r[GMS]=GAMES.trim(GAMES.fix([...ids.values()]),GAMES.MAX);
 const qs=new Map();for(const p of[...FUKU.fix(b[FUK]),...FUKU.fix(a[FUK])]){const q=qs.get(p.id);if(!q||p.t>=q.t)qs.set(p.id,p)}r[FUK]=FUKU.trim(FUKU.fix([...qs.values()]),FUKU.MAX);
 const za=SHAPES.fix(a[ZUK]),zb=SHAPES.fix(b[ZUK]);for(const k in zb){const p=za[k],q=zb[k];za[k]=p?[Math.max(p[0],q[0]),Math.max(p[1],q[1]),[p[2],q[2]].filter(Boolean).sort()[0]||'']:q}r[ZUK]=za;
 const ha=HIBI.fix(a[HIB]),hb=HIBI.fix(b[HIB]);for(const k in hb.d){const p=ha.d[k]||[0,0],q=hb.d[k];ha.d[k]=[p[0]|q[0],Math.max(p[1],q[1]),Math.max(p[2]||0,q[2]||0)]}r[HIB]=HIBI.fix(ha);
 const ta=tsu(a[TSU]),tb=tsu(b[TSU]),m=tb.best>ta.best?tb:ta,n=tb.n>ta.n?tb:ta;r[TSU]={n:n.n,best:m.best,d:m.d,last:n.last};r[WAZ]=WAZA.merge(a[WAZ],b[WAZ]);return r}
// b で置きかえる。ファイルにない設定と指しかけの対局は、いまのものを残す
const over=(a,b)=>{const r={...b};for(const k of[SETK,BAG,NOW])if(!(k in r)&&k in a)r[k]=a[k];return r};
// 保存に書く。1つでも入りきらなければ、全部を元に戻して false。day を渡すと、書く前の状態を shogi-mae に残す
const put=(k,v)=>v==null?localStorage.removeItem(k):localStorage.setItem(k,v);
function write(d,day){const old=[MAE,...KEYS].map(k=>[k,raw(k)]);
 try{put(MAE);for(const k of KEYS)put(k,k in d?JSON.stringify(d[k]):null)}
 catch{for(const f of[k=>put(k),(k,v)=>put(k,v)])for(const[k,v]of old)try{f(k,v)}catch{}return false}
 if(day)try{put(MAE,JSON.stringify({d:day,data:Object.fromEntries(old.slice(1).filter(x=>x[1]!=null))}))}catch{}return true}
function mae(day){const m=get(MAE);if(!obj(m)||!obj(m.data)||!date(m.d))return null;if(len(day)-len(m.d)>KEEP){try{put(MAE)}catch{}return null}return m}
function undo(day){const m=mae(day);if(!m)return false;const d={};for(const k of KEYS)if(typeof m.data[k]==='string')try{d[k]=JSON.parse(m.data[k])}catch{}return write(d)}
const last=()=>date(get(KAKI)),mark=d=>{try{put(KAKI,JSON.stringify(d))}catch{}};
self.KIROKU={KEYS,now,pack,read,clean,sum,merge,over,write,mae,undo,last,mark};
}
