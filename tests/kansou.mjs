// ヒントモードの感想の文の確認: node tests/kansou.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';globalThis.self=globalThis;new Function(readFileSync(new URL('../docs/kansou.js',import.meta.url),'utf8'))();
const K=o=>KANSOU({m:1,best:2,bs:100,s:100,only:false,bn:'７六歩',rn:'３四歩',lose:'',why:['「垂れ歩」という手筋です。','はっきりした狙いが一つある手ではありませんが、読み比べた中で、いちばん形勢を保てる手です。','形勢はほぼ互角です。','①とほぼ同じくらい良い手です。'],...o});
const eq=(o,k,l,...t)=>{const r=K(o);assert(r.k===k&&r.l.includes(l),JSON.stringify([o,r]));for(const v of t)assert(v[0]==='!'?!r.t.includes(v.slice(1)):r.t.includes(v),r.t+' / '+v)};
eq({best:1},0,'最善の手','垂れ歩','!はっきり','!①');assert(K({best:1}).t.match(/形勢/g).length===1);
eq({best:1,s:-900},0,'最善の手');eq({s:70},0,'同じくらい','!おすすめ');eq({s:0},1,'良い手','もう少し');eq({s:-150},2,'惜しい手','おすすめでした');
eq({s:-400,lose:'銀'},3,'疑問手','３四歩と、銀を取られて','７六歩がおすすめ');eq({s:-1200},4,'損の大きい手','３四歩と応じられると');
eq({only:true,s:-29990,bs:-29990},0,'これしかない手');eq({s:29995,bs:29997},0,'勝ちを決める手');eq({bs:29990,s:1500},2,'詰みを逃した手','まだ有利');eq({bs:29990,s:150},4,'詰みを逃した手','ほぼ互角');eq({bs:29990,s:-29990},4,'詰みを逃した手','３四歩から自分の玉');
eq({s:-29990},4,'危ない手','おすすめでした');eq({s:-29990,bs:-29980},1,'苦しい中の一手');
// 大差がついたあとは、少しの差を厳しく言わない
eq({bs:2600,s:2360},1,'良い手');eq({bs:2600,s:-200},4,'損の大きい手');
for(const bs of[-29990,-2500,-300,0,300,2500,29990])for(const s of[-29990,-2500,-300,0,300,2500,29990])for(const best of[1,2])for(const why of[undefined,[]]){const r=K({bs,s,best,why});assert(r.t&&r.l&&r.k>=0&&r.k<5&&!/undefined|NaN/.test(r.t+r.l))}
console.log('感想の文 OK');
