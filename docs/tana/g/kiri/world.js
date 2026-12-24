// 霧はらい戦記 地図づくり。国と場所の番号から、いつも同じ地図を作る
// タイル 0地面 1壁や森 2水 3道 4しかけ 5氷 6泥 7草むら 9錠の扉 10閉じた扉 11見えない壁（家など）
{
const T=32,rng=s=>{s=s%2147483646+1;const f=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)f();return f},c2=v=>v*T+16;
const shuf=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const blank=(id,c,w,h,v)=>({id,c,w,h,t:new Uint8Array(w*h).fill(v),o:[],mobs:[],rooms:null,doors:[],bi:CH[c].bi});
const disc=(m,cx,cy,r,v,only)=>{for(let y=Math.max(2,cy-r|0);y<=Math.min(m.h-3,cy+r+1);y++)for(let x=Math.max(2,cx-r|0);x<=Math.min(m.w-3,cx+r+1);x++)if((x-cx)**2+(y-cy)**2<=r*r&&(only==null||m.t[y*m.w+x]===only))m.t[y*m.w+x]=v};
const next=(C,k)=>C.chain[C.chain.indexOf(k)+1],prev=(C,k)=>C.chain[C.chain.indexOf(k)-1];

function town(c,id,G){const C=CH[c],w=32,h=30,m=blank(id,c,w,h,1),r=rng(c*31+5);m.town=1;m.safe=1;m.name=C.town;
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)m.t[y*w+x]=0;
 for(const [x,y] of[[2,2],[w-3,2],[2,h-3],[w-3,h-3]])disc(m,x,y,2.6,1);
 for(let y=9;y<h;y++)for(let x=15;x<18;x++)m.t[y*w+x]=3;for(let x=5;x<w-5;x++)for(let y=16;y<18;y++)m.t[y*w+x]=3;disc(m,16,16.5,3.6,3);
 if(C.bi==='sea'||C.bi==='marsh')for(let y=20;y<26;y++)for(let x=3;x<10;x++)if((x-6)**2/12+(y-23)**2/7<1)m.t[y*w+x]=2;
 const house=(x,y,w2,h2,sg,cl)=>{for(let j=0;j<h2;j++)for(let i=0;i<w2;i++)m.t[(y+j)*w+x+i]=11;m.o.push({k:'house',x:x*T,y:(y+h2)*T,w:w2,h:h2,sg,cl})};
 const npc=(x,y,o)=>m.o.push({k:'npc',x:c2(x),y:c2(y),...o});
 house(13,4,7,4,'',1);npc(16,9,{lord:1,nm:C.L.nm});
 house(4,11,5,3,'宿');npc(6,14,{role:'inn',nm:'宿の主人',l:{sk:'#f3c9a0',hr:'#3a2a2a',hs:3,c1:'#7a3a4a',c2:'#f0dcc0',ob:'#e0b050'}});
 house(23,11,5,3,'店');npc(25,14,{role:'shop',nm:'店の主人',l:{sk:'#e8b88c',hr:'#4a4038',hs:4,c1:'#3a5a7a',c2:'#f0e8d0',ob:'#c8502c'}});
 house(23,20,5,3,'鍛冶');npc(25,23,{role:'smith',nm:'鍛冶師',l:{sk:'#d8a274',hr:'#2a2020',hs:0,c1:'#5a4238',c2:'#e8d8b8',ob:'#2a2a2a',hb:'#e8e2d2'}});
 m.o.push({k:'shrine',x:c2(16),y:c2(15),key:id});m.t[15*w+16]=11;
 for(const [x,y] of[[12,12],[20,12],[12,21],[20,21]])m.o.push({k:'lamp',x:c2(x),y:c2(y)}),m.t[y*w+x]=11;
 for(let i=0;i<7;i++){const x=4+r()*24|0,y=9+r()*17|0;if(m.t[y*w+x]===0&&m.t[(y-1)*w+x]===0)m.o.push({k:'jar',x:c2(x),y:c2(y)})}
 const Q=[[9,19],[20,9],[11,24]];C.q.forEach((q,i)=>npc(...Q[i],{q:i,nm:q.w,l:face(c*9+i)}));
 const say=c===0?null:[['夜になると、霧がのびてくるんだ。','灯りを絶やさんようにしないとな。'],['道標にふれると、傷も薬も元どおりさ。','一度ふれた道標へは、「旅」でひとっ飛び。'],['敵の赤い印が満ちる瞬間によけると、「見切り」になる。','見切ったあとの一太刀は、重いぞ。']];
 if(say)[[19,19],[8,17],[22,17]].forEach((p,i)=>npc(...p,{nm:'町の人',l:face(c*17+i+40),say:say[i]}));
 else{ // 灯ノ里は、来てくれた人の数だけ家がふえる
  const vs=[];CH.forEach((k,kc)=>k.q.forEach((q,i)=>{if(G&&G.q[kc+'-'+i]===3)vs.push({nm:q.v,l:face(kc*9+i),t:q.z})}));
  const hs=[[4,5],[9,5],[22,5],[4,20],[9,25],[19,25]];hs.slice(0,1+(vs.length/4|0)).forEach(([x,y])=>house(x,y,3,2,''));
  const pl=[];for(let y=9;y<27;y++)for(let x=4;x<28;x++)if((x*7+y*5)%11===0&&m.t[y*w+x]===0&&m.t[(y-1)*w+x]!==11&&m.t[(y+1)*w+x]!==11)pl.push([x,y]);shuf(pl,rng(77));
  vs.forEach((v,i)=>pl[i]&&npc(...pl[i],{nm:v.nm,l:v.l,say:['灯ノ里に来てよかった。',v.t]}));
  if(G)G.party.forEach((p,i)=>npc(13+i*1.6,19.5,{nm:WHO[p].nm,l:WHO[p].l,pal:p}));
 }
 if(c>0){m.o.push({k:'board',x:c2(20),y:c2(14)});m.t[14*w+20]=11}
 const n=next(C,'t');m.o.push({k:'exit',x:c2(16),y:(h-1)*T,to:'c'+c+':'+n,dir:1});return m}
const face=i=>{const r=rng(i*13+7),p=a=>a[r()*a.length|0];return{sk:p(['#f3c9a0','#e8b88c','#d8a274','#f8dcc4']),hr:p(['#2a2230','#4a3426','#6b5648','#8a8078','#1f2a38']),hs:p([0,1,2,3,3]),c1:p(['#b5533c','#3f6f8f','#6f8f4a','#8f5a7f','#c08a3a','#5a5f8f']),c2:p(['#f2ead6','#e8d0a0','#d8e4ea']),ob:p(['#3a2f3a','#d8a040','#8a3040'])}};

function field(c,i,id){const C=CH[c],key='f'+i,gx=3,gy=c===0?3:4,w=46,h=gy*15+2,m=blank(id,c,w,h,1),r=rng(c*131+i*17+3);m.name=C.f[i-1];
 const N=[];for(let y=0;y<gy;y++)for(let x=0;x<gx;x++)N.push({x:8+x*15+(r()*6-3),y:9+y*15+(r()*5-2.5),e:[],i:N.length});
 const st=r()*3|0,en=(gy-1)*3+((st+1+r()*2|0)%3);
 const link=(a,b)=>{N[a].e.push(b);N[b].e.push(a);const A=N[a],B=N[b],n=Math.hypot(A.x-B.x,A.y-B.y)*1.6|0,ph=r()*6,am=1.5+r()*2;for(let k=0;k<=n;k++){const t=k/n,s=Math.sin(t*Math.PI)*Math.sin(t*5+ph)*am,vx=Math.abs(A.x-B.x)>Math.abs(A.y-B.y);disc(m,A.x+(B.x-A.x)*t+(vx?0:s),A.y+(B.y-A.y)*t+(vx?s:0),2.1+r()*.8,0)}};
 const nb=a=>{const x=a%3,y=a/3|0,o=[];if(x)o.push(a-1);if(x<2)o.push(a+1);if(y)o.push(a-3);if(y<gy-1)o.push(a+3);return o};
 const seen=new Set([st]),stk=[st];while(stk.length){const a=stk[stk.length-1],b=shuf(nb(a).filter(x=>!seen.has(x)),r)[0];if(b==null)stk.pop();else{seen.add(b);link(a,b);stk.push(b)}}
 for(let k=0;k<3;k++){const a=r()*N.length|0,b=shuf(nb(a),r)[0];if(!N[a].e.includes(b))link(a,b)}
 N.forEach(n=>{disc(m,n.x,n.y,3.6+r()*1.6,0);disc(m,n.x+r()*4-2,n.y+r()*4-2,3,0)});
 // 道すじ：入口から出口まで
 const pv={[st]:-1},qu=[st];while(qu.length){const a=qu.shift();for(const b of N[a].e)if(!(b in pv)){pv[b]=a;qu.push(b)}}m.path=[];for(let a=en;a!==-1;a=pv[a])m.path.unshift(a);
 // 出入口
 const S=N[st],E=N[en],sx=Math.round(S.x),ex=Math.round(E.x);for(let y=0;y<S.y;y++)for(let x=sx-1;x<=sx+1;x++)m.t[y*w+x]=0;for(let y=E.y|0;y<h;y++)for(let x=ex-1;x<=ex+1;x++)m.t[y*w+x]=0;
 m.o.push({k:'exit',x:c2(sx),y:T*.6,to:'c'+c+':'+prev(C,key),dir:-1},{k:'exit',x:c2(ex),y:(h-.6)*T,to:'c'+c+':'+next(C,key),dir:1});
 // 水辺、草むら、しかけ
 const wet={sea:9,marsh:10,snow:5,forest:4,home:3,autumn:5,cliff:0,fire:7,night:4,dark:5}[C.bi];for(let k=0;k<wet;k++)disc(m,5+r()*(w-10),6+r()*(h-12),2+r()*3.4,2,1);
 for(let k=0;k<12;k++)disc(m,4+r()*(w-8),4+r()*(h-8),1.4+r()*1.8,7,0);
 const sp={marsh:6,snow:5,fire:4,dark:4}[C.bi];if(sp)for(let k=0;k<9;k++){const n=N[r()*N.length|0];disc(m,n.x+r()*12-6,n.y+r()*12-6,1.2+r()*1.4,sp,0)}
 if(C.gim==='wind')m.wind=1;if(C.bi==='night')m.dark=.55;
 // 置くもの
 const free=(n,rad)=>{for(let k=0;k<60;k++){const x=Math.round(n.x+(r()*2-1)*rad),y=Math.round(n.y+(r()*2-1)*rad),v=m.t[y*w+x];if((v===0||v===7)&&!m.o.some(o=>Math.hypot(o.x-c2(x),o.y-c2(y))<T*1.6))return[c2(x),c2(y)]}return[c2(Math.round(n.x)),c2(Math.round(n.y))]};
 const put=(k,n,o,rad=3.4)=>{const[x,y]=free(n,rad);m.o.push({k,x,y,...o})},mids=shuf(N.filter(n=>n.i!==st&&n.i!==en),r),at=k=>mids[k%mids.length];
 put('shrine',S,{key:id},2.5);if(i===3||c===9&&i===2)put('shrine',N[m.path[m.path.length-2]],{key:id+'b'},3);
 const ob=C['o'+i];if(ob&&C.st.includes(String(i))){const tg='s'+i;if(ob.t==='defend'){const n=N[m.path[Math.min(2,m.path.length-2)]];put('ward',n,{tag:tg,n:ob.n,nm:ob.nm},1)}
  else for(let k=0;k<ob.n;k++)put({pillar:'pillar',gather:'pick',find:'lost',hunt:'elite',beacon:'beacon'}[ob.t],at(k),{tag:tg,key:id+':'+tg+':'+k,nm:ob.nm,mk:ob.k,say:ob.say&&ob.say[k],l:face(c*50+k)})}
 C.q.forEach((q,qi)=>{if(q.f===i){const tg='q'+qi,n=q.t==='gather'?q.n:1;for(let k=0;k<n;k++)put({gather:'pick',find:'lost',elite:'elite'}[q.t],at(k*2+qi+1),{tag:tg,key:id+':'+tg+':'+k,nm:q.nm,mk:q.k,say:q.say,l:face(c*50+k+20),quest:1},4)}});
 if(BTY[c])BTY[c].forEach((b,j)=>{if(b.f===i)put('bty',at(j+2),{tag:'b'+j,key:id+':b'+j,j},2)});if(i===2)put('stair',mids[mids.length-1],{to:'c'+c+':h',cave:1},2);
 if(C.st.includes('M')&&C.mm===key){put('mid',E,{},1);m.midAt=1}
 const ch=c===0?2:4;for(let k=0;k<ch;k++)put('chest',at(k+3),{key:id+':c'+k,v:k===0?2:k===1?1:0},4);
 for(let k=0;k<6;k++)put('jar',at(k),{},5);
 // 敵の群れ
 N.forEach(n=>{if(n.i===st||n.i===en&&m.midAt)return;const k=c===0?2:3+(r()*2.4|0);for(let j=0;j<k;j++){const[x,y]=free(n,4);m.mobs.push({m:C.mobs[(r()*Math.min(C.mobs.length,2+i))|0],x,y})}});
 for(const a of N)for(const b of a.e)if(b>a.i&&r()<.55){const B=N[b],n={x:(a.x+B.x)/2,y:(a.y+B.y)/2};for(let j=0;j<2;j++){const[x,y]=free(n,2);if(m.t[(y/T|0)*w+(x/T|0)]!==1)m.mobs.push({m:C.mobs[r()*C.mobs.length|0],x,y})}}
 m.mobs=m.mobs.filter(e=>Math.hypot(e.x-c2(sx),e.y-S.y*T)>T*7&&(m.t[(e.y/T|0)*w+(e.x/T|0)]===0||m.t[(e.y/T|0)*w+(e.x/T|0)]===7));
 return m}

const POEM=[['月','雪','花'],['山','川','海'],['春','夏','秋'],['朝','昼','夜'],['風','林','火']];
function dun(c,fl,id){const C=CH[c],nf=C.chain.filter(k=>k[0]==='d').length,key='d'+fl,gx=c===0?3:4,gy=3,RW=13,RH=11,w=gx*RW+1,h=gy*RH+1,m=blank(id,c,w,h,1),r=rng(c*977+fl*53+11);
 m.name=C.d+(nf>1?'　'+'一二三四'[fl-1]+'の間':'');m.dun=1;const gim=C.gim==='all'?['spike','ice','fire','dark'][fl-1]:C.gim;m.gim=gim;if(gim==='dark'||c===4&&fl===3)m.dark=.8;if(gim==='wind')m.wind=1;
 const R=[];for(let y=0;y<gy;y++)for(let x=0;x<gx;x++){const o={i:R.length,gx:x,gy:y,x0:x*RW+1,y0:y*RH+1,x1:x*RW+RW-1,y1:y*RH+RH-1,e:[],mobs:[]};R.push(o);for(let j=o.y0;j<=o.y1;j++)for(let i=o.x0;i<=o.x1;i++)m.t[j*w+i]=0}
 const nb=a=>{const o=[];if(a.gx)o.push(R[a.i-1]);if(a.gx<gx-1)o.push(R[a.i+1]);if(a.gy)o.push(R[a.i-gx]);if(a.gy<gy-1)o.push(R[a.i+gx]);return o};
 const st=R[r()*gx|0],par={[st.i]:null},stk=[st];while(stk.length){const a=stk[stk.length-1],b=shuf(nb(a).filter(x=>!(x.i in par)),r)[0];if(!b||a.e.length>2){stk.pop();continue}par[b.i]=a;a.e.push(b);stk.push(b);}
 for(const a of R)if(!(a.i in par)){const b=nb(a).find(x=>x.i in par);if(b){par[a.i]=b;b.e.push(a)}}for(const a of R)if(!(a.i in par)){const b=nb(a).find(x=>x.i in par);if(b){par[a.i]=b;b.e.push(a)}}
 const dep=a=>par[a.i]?1+dep(par[a.i]):0,end=R.filter(a=>a.i in par&&!a.e.length).sort((a,b)=>dep(b)-dep(a)||a.i-b.i)[0];
 const path=[];for(let a=end;a;a=par[a.i])path.unshift(a);path.forEach((a,i)=>a.pi=i);
 const rootOf=a=>{while(a.pi==null)a=par[a.i];return a.pi};
 // 扉
 for(const b of R){const a=par[b.i];if(!a)continue;const d={a:a.i,b:b.i,kind:'open',tl:[],key:id+':d'+b.i};if(a.gy===b.gy){const x=Math.max(a.gx,b.gx)*RW,y=a.gy*RH+5;d.tl=[[x,y],[x,y+1]]}else{const x=a.gx*RW+6,y=Math.max(a.gy,b.gy)*RH;d.tl=[[x,y],[x+1,y]]}for(const[x,y]of d.tl)m.t[y*w+x]=0;m.doors.push(d)}
 const dr=(a,b)=>m.doors.find(d=>d.a===a.i&&d.b===b.i);
 // 錠と鍵。鍵は、錠より手前の脇道に
 const sides=R.filter(a=>a.pi==null&&a.i in par);let li=path.length-2;if(c>0||path.length>3){li=Math.max(1,Math.min(path.length-2,1+(r()*(path.length-2)|0)));let ks=sides.filter(a=>!a.e.length&&rootOf(a)<=li);while(!ks.length&&li<path.length-2){li++;ks=sides.filter(a=>!a.e.length&&rootOf(a)<=li)}const kr=ks.length?ks[r()*ks.length|0]:path[li];kr.keyRoom=1;dr(path[li],path[li+1]).kind='lock';m.lockKey=id+':key'}
 const kinds=shuf(['plates','lantern','seal','plates','lantern'],r);path.forEach((a,i)=>{if(!i)a.type='start';else if(a===end)a.type='seal';else if(i===li)a.type='seal';else{a.type=kinds[i%5];if(a.type!=='seal')dr(a,path[i+1]).kind='gate',dr(a,path[i+1]).by=a.i}});
 sides.forEach(a=>{a.type=a.keyRoom?'seal':a.e.length?'plain':r()<.6?'seal':'plain'});
 // 部屋のかたち。まん中の十字はいつも通れる
 for(const a of R){if(!(a.i in par))continue;a.q=[0,0,0,0];const quad=(k,f)=>{const x0=k%2?a.x0+7:a.x0,x1=k%2?a.x1:a.x0+4,y0=k>1?a.y0+6:a.y0,y1=k>1?a.y1:a.y0+3;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)f(x,y,x-x0,y-y0,k)};
  const sp=a.type==='start'||a.type==='plates'||a.type==='lantern';
  if(gim==='ice'&&!sp&&r()<.7)for(let y=a.y0;y<=a.y1;y++)for(let x=a.x0;x<=a.x1;x++)m.t[y*w+x]=5;
  for(let k=0;k<4;k++){const v=r();if(sp||k===a.i%4)continue;a.q[k]=1;
   if(v<.2)quad(k,(x,y,i,j)=>{const ci=k%2?4-i:i,cj=k>1?3-j:j;if(ci<3&&cj<2)m.t[y*w+x]=1});
   else if(v<.38)quad(k,(x,y,i,j)=>{if(i>0&&i<4&&(j===1||j===2))m.t[y*w+x]=2});
   else if(v<.56)quad(k,(x,y,i,j)=>{if((i===1||i===3)&&j===1||i===2&&j===3&&k<2)m.t[y*w+x]=1});
   else if(v<.85&&gim)quad(k,(x,y,i,j)=>{const g={spike:4,tide:4,fire:4,mud:6,ice:5}[gim];if(g&&(g!==4||(i+j)%2===0||gim==='tide'))m.t[y*w+x]=g})
   else a.q[k]=0}
  if(['spike','fire','tide'].includes(gim)&&!sp&&r()<.6){const hz=r()<.5;for(let k=0;k<(hz?10:12);k++){const x=hz?a.x0+5+k%2:a.x0+k,y=hz?a.y0+(k/2|0)*2:a.y0+4+k%2;if(k%3!==2&&m.t[y*w+x]===0&&y<=a.y1)m.t[y*w+x]=4}}}
 const spot=(a,k)=>{const x=k%2?a.x1-1:a.x0+1,y=k>1?a.y1-1:a.y0+1;return[c2(x),c2(y)]},put=(k,a,q,o)=>{const[x,y]=spot(a,q);m.t[(y/T|0)*w+(x/T|0)]=0;m.o.push({k,x,y,rm:a.i,...o})};
 // 中身
 for(const a of R){if(!(a.i in par))continue;const fq=a.i%4;
  if(a.keyRoom)put('chest',a,fq,{key:id+':kc',isKey:1,seal:1});else if(a.pi==null&&!a.e.length)put('chest',a,fq,{key:id+':c'+a.i,v:1+(r()*2|0),seal:a.type==='seal'});else if(a.type!=='start'&&r()<.35)put('jar',a,fq,{});
  if(a.type==='plates')[0,1,2,3].slice(0,c<2?3:4).forEach(k=>put('plate',a,k,{room:a.i}));
  if(a.type==='lantern'){const p=POEM[(c+fl+a.i)%5],od=shuf([0,1,2],r);[0,1,3].forEach((q,k)=>put('stone',a,q,{ch:p[od[k]],od:od[k],room:a.i,solid:1}));put('sign',a,2,{say:[`石灯籠を、ふさわしい順にたたけ。はじめは「${p[0]}」、おわりは「${p[2]}」。`]})}
  const n=a.type==='start'?0:a.type==='plates'||a.type==='lantern'?2:3+(r()*2.2|0)+(c>4?1:0);for(let j=0;j<n;j++){let x,y,g=0;do{x=a.x0+1+(r()*10|0);y=a.y0+1+(r()*8|0)}while(g++<50&&(m.t[y*w+x]===1||m.t[y*w+x]===2||a.pi!=null&&Math.abs(x-a.x0-5.5)>4));m.mobs.push({m:C.mobs[r()*C.mobs.length|0],x:c2(x),y:c2(y),rm:a.i,el:a===end&&j===0})}
 }
 const sc=a=>[c2(a.x0+5.5),c2(a.y0+4.5)];let[x,y]=sc(st);m.o.push({k:'stair',x:x,y:y-T*2.6,to:'c'+c+':'+prev(C,key),up:1,rm:st.i});m.o.push({k:'shrine',x:x-T*3,y,key:id,rm:st.i});[x,y]=sc(end);m.o.push({k:'stair',x,y:y-T*2.6,to:'c'+c+':'+next(C,key),rm:end.i,seal:1});
 if(next(C,key)==='b')m.o.push({k:'shrine',x:x+T*3,y:y-T*2,key:id+'e',rm:end.i});
 for(const o of m.o)if(o.k==='stone'||o.k==='shrine')m.t[(o.y/T|0)*w+(o.x/T|0)]=11;for(const o of m.o)if(o.k==='stair')m.t[(o.y/T|0)*w+(o.x/T|0)]=0;
 m.rooms=R;m.stR=st.i;return m}

function boss(c,id){const w=21,h=20,m=blank(id,c,w,h,1);m.dun=1;m.arena=1;m.name=CH[c].d+'　奥';for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(!((x<3||x>w-4)&&(y<3||y>h-4)))m.t[y*w+x]=0;m.o.push({k:'stair',x:c2(10),y:c2(17.4),to:'c'+c+':'+prev(CH[c],'b'),up:1});return m}
function trial(c,id){const m=boss(c,id);m.arena=0;m.trial=1;m.name='修練の洞';m.o=[{k:'stair',x:c2(10),y:c2(17.4),to:'c'+c+':f2',up:1},{k:'idol',x:c2(10),y:c2(9)}];return m}
function war(c,id){const w=74,h=26,m=blank(id,c,w,h,1),r=rng(c*7+1);m.name=CH[c].n+'の合戦';m.war=1;for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)m.t[y*w+x]=0;for(let k=0;k<16;k++)disc(m,6+r()*62,r()<.5?2:h-3,1+r()*2,1);for(let k=0;k<18;k++)disc(m,6+r()*62,4+r()*18,1+r()*1.6,7,0);
 const n=c===9?6:c>4?5:4;for(let k=0;k<n;k++)m.o.push({k:'camp',x:c2(18+k*(50/n)),y:c2(k%2?18:8),i:k});m.o.push({k:'flag',x:c2(5),y:c2(13)});return m}

self.WORLD={T,rng,face,make(id,G){const[a,k]=id.slice(1).split(':'),c=+a,i=+k.slice(1);return k==='t'?town(c,id,G):k[0]==='f'?field(c,i,id):k[0]==='d'?dun(c,i,id):k==='w'?war(c,id):k==='h'?trial(c,id):boss(c,id)}};
}
