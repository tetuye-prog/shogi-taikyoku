// つくろい堂の破れ本：きまり（画面なし）
{
const rng=s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},mix=(l,R)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
// 破れ目：左から右への高さ（-1〜1）
const edge=R=>{const n=9,e=[];let y=0;for(let i=0;i<=n;i++){y=Math.max(-1,Math.min(1,y*.3+(R()-.5)*2.1));e.push(+y.toFixed(2))}return e};
// texts：文のならび。まざった紙きれを作る。ch は頭からつながった組（はじめは1枚ずつ）
function tear(texts,seed){const R=rng(seed),s=[];texts.forEach((L,t)=>{let up=null;L.forEach((x,i)=>{const dn=i<L.length-1?edge(R):null;s.push({t,i,x,up,dn,last:i===L.length-1});up=dn})});let o;do o=mix(s.map((_,i)=>i),R);while(o.some((a,k)=>k&&s[a].t===s[o[k-1]].t&&s[a].i===s[o[k-1]].i+1));return{s,ch:o.map(i=>[i]),n:texts.length}}
const fit=(p,a,b)=>{const x=p.s[a],y=p.s[b];return x.t===y.t&&y.i===x.i+1};
// a の組の下に、b の組をつなぐ。つながれば 1
function join(p,a,b){if(a===b)return 0;const A=p.ch[a],B=p.ch[b];if(!fit(p,A[A.length-1],B[0]))return 0;p.ch[a]=[...A,...B];p.ch.splice(b,1);return 1}
const done=p=>p.ch.length===p.n;
const hint=p=>{for(let a=0;a<p.ch.length;a++)for(let b=0;b<p.ch.length;b++)if(a!==b&&fit(p,p.ch[a][p.ch[a].length-1],p.ch[b][0]))return[a,b];return null};
const plain=x=>x.replace(/[\[\]]/g,''),holes=L=>L.flatMap((x,i)=>[...x.matchAll(/\[(.+?)\]/g)].map(m=>({i,w:m[1]}))),tray=(P,seed)=>mix([...holes(P.L).map(h=>h.w),...P.d],rng(seed));
const star=n=>n<=1?3:n<=4?2:1;
self.TK={rng,mix,tear,join,done,hint,plain,holes,tray,star};
}
