// 今日の3つ・連続で指した日・こよみ（画面なし）。保存は shogi-hibi
// {v:1, d:{'2026-01-01':[済んだもの 1対局 2今日の詰将棋 4日替わり の和, 解いた詰将棋の数, 手筋の練習で正解した数（あれば）]}}
{
const KEY='shogi-hibi',MAX=1200,D=/^\d{4}-\d\d-\d\d$/,num=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5),str=n=>new Date(n*864e5).toISOString().slice(0,10),real=d=>D.test(d)&&Number.isFinite(num(d))&&str(num(d))===d;
// 日替わりの課題。[印, 文]。日付だけで決まる
const T=[['k','囲いを1つ組み上げる'],['e','終盤の寄せ合いを1局'],['o','途中の局面から1局'],['z','詰将棋を5問解く'],['w','後手で1局指す'],['s','戦法を1つ組み上げる'],['t','持ち時間をつけて1局'],['p','手筋の練習で5問正解'],['h','対局で手筋を1つ指す']],Z5=5;
const task=d=>{const[k,t]=T[num(d)%T.length];return{k,t}};
function fix(o){const r={v:1,d:{}},s=o&&typeof o==='object'&&o.d&&typeof o.d==='object'?o.d:{};for(const k of Object.keys(s).filter(real).sort().slice(-MAX)){const v=s[k];if(Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<8){r.d[k]=[v[0],Number.isInteger(v[1])&&v[1]>0?v[1]:0];if(Number.isInteger(v[2])&&v[2]>0)r.d[k][2]=v[2]}}return r}
function raw(){try{return localStorage.getItem(KEY)}catch{return''}}
function load(){let o;try{o=JSON.parse(raw())}catch{}return fix(o)}
function store(H){try{localStorage.setItem(KEY,JSON.stringify(H))}catch{}}
// 初めて使うとき、それまでの対局の日付を「対局した日」として入れる
function seed(days){if(raw()!==null)return;const H={v:1,d:{}};for(const d of days)if(real(d))H.d[d]=[1,0];store(fix(H))}
// できごとを1つ加える。x={g:1 1局終えた, sp, op, me, tm}／{z:1 詰将棋を解いた, q:1 今日の問題}／{s:0 囲い 1 戦法 2 手筋}／{p:1 手筋の練習で正解した}。新しく済んだものの和を返す
function hit(d,x){const H=load(),v=H.d[d]||=[0,0],a=v[0],k=task(d).k;if(x.z)v[1]++;if(x.p)v[2]=(v[2]||0)+1;
 if(x.g)v[0]|=1;if(x.q)v[0]|=2;
 if(k==='k'&&x.s===0||k==='s'&&x.s===1||k==='h'&&x.s===2||k==='z'&&v[1]>=Z5||k==='p'&&v[2]>=Z5||x.g&&(k==='e'&&x.sp||k==='o'&&x.op||k==='w'&&!x.sp&&x.me===1||k==='t'&&x.tm))v[0]|=4;
 store(H);return v[0]&~a}
const count=m=>(m&1)+(m>>1&1)+(m>>2&1),got=(H,d)=>H.d[d]?.[0]||0;
// 連続した日数（今日がまだなら、昨日まで）・最長・通算。1つでも済んだ日を数える
function runs(H,d){const a=Object.keys(H.d).filter(k=>H.d[k][0]).map(num).sort((x,y)=>x-y),s=new Set(a),t=num(d);let now=0,top=0,r=0;for(let i=s.has(t)?t:t-1;s.has(i);i--)now++;a.forEach((n,i)=>{r=i&&a[i-1]===n-1?r+1:1;top=Math.max(top,r)});return{now,top,all:a.length}}
// 今日の詰将棋：月〜木は3手、金・土は5手、日は7手。L は TSUME.L
function puzzle(d,L){const n=num(d),w=new Date(n*864e5).getUTCDay(),k=w?w>4?5:3:7,a=L.flatMap((t,i)=>+t[0]===k?[i]:[]);return{n:k,id:a[n*37%a.length]}}
// こよみの1か月。週の始まりは日曜。前後の空きは null
function month(ym){const f=num(ym+'-01'),[y,m]=ym.split('-').map(Number),n=new Date(Date.UTC(y,m,0)).getUTCDate();return[...Array(new Date(f*864e5).getUTCDay()).fill(null),...Array.from({length:n},(_,i)=>str(f+i))]}
const shift=(ym,k)=>{const[y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m-1+k,1)).toISOString().slice(0,7)};
self.HIBI={KEY,Z5,T,task,fix,load,seed,hit,count,got,runs,puzzle,month,shift};
}
