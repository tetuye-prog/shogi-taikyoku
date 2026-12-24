# make_tsume の出力（check_tsume.mjs で確かめたもの）から、似た問題と左右を入れ替えただけの問題を除いて docs/tsume.js を作る: python3 tests/pack_tsume.py 検算済みファイル
import sys,os,random
random.seed(7);MAX={1:120,3:300,5:200,7:100};out={k:[] for k in MAX};keys={k:[] for k in MAX}
L=sorted(set(open(sys.argv[1]).read().split('\n'))-{''});random.shuffle(L);L.sort(key=lambda t:len(t.split()[1])>40)
def sets(t):
 b,h=t.split()[1].split('/');P=[(b[i],int(b[i+1:i+3],36)) for i in range(0,len(b),3)];H=[('h',t,k) for t,n in enumerate(h) for k in range(int(n))]
 return [set((c,s//9*9+(8-s%9 if m else s%9)) for c,s in P)|set(H) for m in(0,1)]
def last(t):
 m=int(t.split()[2].split(',')[-1]);f=m>>8&255;return f-200 if f>=200 else 0
use={}
for t in L:
 n=int(t[0]);a,b=sets(t)
 if len(out[n])>=MAX[n]:continue
 near=1 if n==1 else 2
 if any(min(len(a^k),len(b^k))<=near for k in keys[n]):continue
 # 「最後に金を打つ」だけの1手詰に偏らないようにする
 if n==1 and last(t):
  if use.get(last(t),0)>=(30 if last(t)==5 else 18):continue
  use[last(t)]=use.get(last(t),0)+1
 out[n].append(t);keys[n].append(a)
r='\n'.join(t for n in out for t in sorted(out[n]))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs/tsume.js'),'w').write('''// 詰将棋の早解きの問題と記録。問題は tests/make_tsume.c で作り、tests/check_tsume.mjs で確かめ、tests/pack_tsume.py でまとめる（直接編集しない）
// 1問＝「手数 局面 手順」。局面は「駒32進1文字＋マス36進2文字」の並び、「/」のあとに攻め方の持駒（歩〜飛）。受け方の持駒は残り全部
self.TSUME={L:`'''+r+'''`.split('\\n'),
parse(t){const[n,p,m]=t.split(' '),[b,h]=p.split('/'),a=Array(98).fill(0),T=[0,18,4,4,4,4,2,2,2];for(let i=0;i<b.length;i+=3){const v=parseInt(b[i],32);a[parseInt(b.slice(i+1,i+3),36)]=v;T[(v&15)===8?8:v&7]--}
 for(let i=1;i<8;i++){a[81+i]=+h[i-1];a[89+i]=T[i]-h[i-1]}return{n:+n,b:a,line:m.split(',').map(Number)}},
// 早解きの記録（shogi-tsume）。n 回数、best 自己最高、d その日、last 最近の結果
load(){let r=null;try{r=JSON.parse(localStorage.getItem('shogi-tsume'))}catch{}r=r&&typeof r==='object'?r:{};return{n:+r.n||0,best:+r.best||0,d:typeof r.d==='string'?r.d:'',last:Array.isArray(r.last)?r.last.filter(Number.isFinite):[]}},
add(k,d){const r=this.load(),up=k>r.best;r.n++;if(up){r.best=k;r.d=d}r.last=[...r.last,k].slice(-10);try{localStorage.setItem('shogi-tsume',JSON.stringify(r))}catch{}return{...r,up}},
// 何問目に何手詰を出すか。だんだん長くなる
step(i){return i<4?1:i<14?3:i<24?5:7}};
''')
print({k:len(v) for k,v in out.items()},use)
