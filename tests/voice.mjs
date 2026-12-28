// 読み上げの文と、秒読みの区切りの確認: node tests/voice.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
globalThis.self=globalThis;new Function(readFileSync(new URL('../docs/voice.js',import.meta.url),'utf8'))();
const V=VOICE,sq=(f,r)=>(r-1)*9+9-f,y=o=>V.yomi({who:'先手',s:0,same:false,pro:0,alt:false,o:[],...o});
assert.equal(y({pc:1,from:sq(7,7),to:sq(7,6)}),'先手、ナナロク、フ');
assert.equal(y({who:'後手',s:1,pc:6,from:sq(2,2),to:sq(8,8),same:true,pro:1}),'後手、ドウ、カク、ナリ');
assert.equal(y({pc:4,from:sq(3,4),to:sq(3,3),alt:true}),'先手、サンサン、ギン、ナラズ');
assert.equal(y({pc:5,from:-1,to:sq(5,2)}),'先手、ゴオニイ、キン');
assert.equal(y({pc:5,from:-1,to:sq(5,2),o:[sq(6,2)]}),'先手、ゴオニイ、キン、ウツ');
// 決まった言い方：左右の金、直、上・寄・引、竜と馬は左右
const w=(pc,f,t,o,s=0)=>V.which(pc,sq(...f),sq(...t),o.map(a=>sq(...a)),s);
assert.equal(w(5,[6,9],[5,8],[[4,9]]),'ヒダリ');assert.equal(w(5,[4,9],[5,8],[[6,9]]),'ミギ');
assert.equal(w(5,[5,9],[5,8],[[4,9]]),'チョク');assert.equal(w(5,[4,9],[5,8],[[4,8]]),'アガル');assert.equal(w(5,[4,8],[5,8],[[4,9]]),'ヨル');assert.equal(w(4,[4,7],[5,8],[[4,9]]),'ヒク');
assert.equal(w(5,[4,1],[5,2],[[6,1]],1),'ヒダリ');assert.equal(w(5,[5,1],[5,2],[[6,1]],1),'チョク'); // 後手は向きが逆
assert.equal(w(15,[9,1],[8,2],[[8,1]]),'ヒダリ');assert.equal(w(14,[8,5],[5,2],[[9,6]].slice(0,0)),'');
// どの組み合わせでも、同じ言い方が2つの駒にあてはまることはない
const step={4:[[1,-1],[1,0],[1,1],[-1,-1],[-1,1]],5:[[1,-1],[1,0],[1,1],[0,-1],[0,1],[-1,0]],3:[[2,-1],[2,1]]};let n=0;
for(const[pc,st]of Object.entries(step))for(const s of[0,1])for(let b=1;b<1<<st.length;b++){const t=sq(5,5),a=st.filter((_,i)=>b>>i&1).map(([r,c])=>t+(s?-1:1)*(r*9+c)),k=a.map(i=>V.which(+pc,i,t,a.filter(x=>x!==i),s));
 if(a.length>4)continue;n++;assert.equal(new Set(k).size,k.length,JSON.stringify([pc,s,a,k]));assert(k.length<2||k.every(Boolean))}
for(const pc of[6,7,14,15])for(let i=0;i<81;i++)for(let j=0;j<81;j++)for(const s of[0,1]){if(i===j||i===40||j===40)continue;const D=x=>[(x/9|0)-4,x%9-4],ok=x=>{const[r,c]=D(x),L=!r||!c,X=Math.abs(r)===Math.abs(c),near=Math.max(Math.abs(r),Math.abs(c))===1;return pc===6?X:pc===7?L:pc===14?X||near:L||near};if(!ok(i)||!ok(j))continue;
 const[a,b]=[D(i),D(j)];if(Math.sign(a[0])===Math.sign(b[0])&&Math.sign(a[1])===Math.sign(b[1])&&(!a[0]||!a[1]||Math.abs(a[0])===Math.abs(a[1])&&Math.abs(b[0])===Math.abs(b[1])))continue; // 一直線で手前の駒にさえぎられる
 n++;assert.notEqual(V.which(pc,i,40,[j],s),V.which(pc,j,40,[i],s),JSON.stringify([pc,i,j,s]))}
// 秒読み
const run=(from,to,soft)=>{let a=null,o=[];for(let b=from;b>=to;b--){const t=V.count(a,b,soft);a=b;if(t)o.push(b+t)}return o.join(' ')};
assert.equal(run(10,0),'5ゴオ 4ヨン 3サン 2ニイ 1イチ');assert.equal(run(600,0,0),'300残り5分 60残り1分 30残り30秒 10残り10秒 5ゴオ 4ヨン 3サン 2ニイ 1イチ');assert.equal(run(180,100,0),'');assert.equal(run(45,29,0),'30残り30秒');
assert.equal(V.count(31,29,0),'残り30秒');assert.equal(V.count(5,5),'');assert.equal(run(30,0),'10残り10秒 5ゴオ 4ヨン 3サン 2ニイ 1イチ');assert.equal(run(60,11),'30残り30秒');assert.equal(run(600,0,1),'300残り5分 60残り1分 30残り30秒 10残り10秒');assert.equal(V.count(null,5,0),'ゴオ');assert.equal(V.count(3,50,0),'');
// 声のない環境でも止まらない
assert.equal(V.voice(),null);assert.equal(V.say('テスト'),false);V.stop();V.unlock();
console.log('読み上げ OK（言い分け',n,'通り）');
