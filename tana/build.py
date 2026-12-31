# ゲーム棚のアプリ版（docs/tana/）を、ゲーム棚の最新のファイルから作り直す。使い方：python3 tana/build.py <棚のフォルダ>
# 入力に要るもの：index.html games.js g/（hondana は要らない） t/ 。終わったら python3 tana/test.py で確かめる
import sys,os,shutil,json,hashlib,re
A=sys.argv[1].rstrip('/')+'/';H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'../docs/tana/')
s=open(A+'index.html',encoding='utf8').read()
# 端末の同期（doki/）：ゲームが使う保存の名前を集める。音の入切だけの保存は入れない
def keys():
    r=[]
    for i in sorted(os.listdir(A+'g')):
        if i=='hondana':continue
        t=''.join(open(A+f'g/{i}/'+f,encoding='utf8').read() for f in sorted(os.listdir(A+'g/'+i)) if f.endswith(('.js','.html')) and f!='three.min.js');k=re.findall(r"\bKEY ?= ?'([A-Za-z][\w-]+)'",t)
        assert k or i=='yoban',('保存の名前が見つからない。KEY=\'…\' の形で書くか、doki/doki.js の T に足す',i);r+=k
    return sorted(set(r))
def r(a,b):
    global s;assert s.count(a)==1,('差しこむ場所が見つからない。棚の作りが変わったので、この道具を直す',a,s.count(a));s=s.replace(a,b)
r('<link rel="stylesheet" href="https://fonts','<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#ffd12e"><meta name="robots" content="noindex"><link rel="icon" href="icon-192.png">\n<link rel="stylesheet" href="https://fonts')
r('#w{position:fixed}','#hm{display:block;width:100%;min-height:50px;border-radius:12px;background:var(--ak);color:#fff;font:700 17px/1.3 inherit;font-weight:700;margin:0 0 10px}#hm[hidden]{display:none}#of{margin:0 0 8px;font-size:14px;font-weight:700;line-height:1.5}#w{position:fixed}')
r('<nav id="k"','<button id="hm" hidden>ホーム画面に追加する</button><p id="of" role="status"></p><nav id="k"')
r('</script></body></html>','''</script>
<script>
// アプリ版だけの部分：ホーム画面への追加と、圏外で遊ぶための保存
{const $=i=>document.getElementById(i);let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('hm').hidden=false});addEventListener('appinstalled',()=>$('hm').hidden=true);$('hm').onclick=async()=>{if(!ev)return;const e=ev;ev=null;$('hm').hidden=true;e.prompt();await e.userChoice};
const say=t=>$('of').textContent=t,LS={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16),url=f=>new URL(f,location).href.split('#')[0];
const pool=async(l,n,f)=>{let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<l.length)await f(l[i++])}))};
const done=(x='')=>say(`✓ 全部のゲームを保存しました。圏外・機内モードでも遊べます${x}`);
// 中身：files.json と見くらべ、変わったファイルだけを取り、全部そろってから入れ替える（途中で切れても前の版が残る）
async function save(){const c=await caches.open('tana-1'),had=new Set((await c.keys()).map(q=>q.url)),old=LS.get('tana-files')||{},ok=Object.keys(old).length&&Object.keys(old).every(f=>had.has(url(f)));let m;
 try{const r=await fetch('files.json',{cache:'no-store'});if(!r.ok)throw 0;m=await r.json()}catch{ok?done():say('まだ保存されていません。つながる所で開くと、圏外でも遊べるように保存します');return}
 const l=Object.keys(m.files).filter(f=>old[f]!==m.files[f]||!had.has(url(f))),got=[];
 try{let n=l.length;await pool(l,5,async f=>{const r=await fetch(f+'?v='+m.files[f],{cache:'no-cache'});if(!r.ok)throw 0;const b=await r.arrayBuffer();if(await hex(b)!==m.files[f])throw 0;got.push([f,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}})]);n--;say(`圏外でも遊べるように保存しています… のこり${n}`)});
  for(const[f,r]of got)await c.put(url(f),r);for(const u of had)if(!Object.keys(m.files).some(f=>url(f)===u))await c.delete(u);LS.set('tana-files',m.files)}
 catch{ok?done('（新しい分は、次につながったときに入れ替えます）'):say('保存が途中で止まりました。つながる所で開き直すと、続けて保存します');return}
 navigator.storage?.persist?.().catch(()=>{});await fonts(m).catch(()=>{});done(ok&&got.length?'。新しい内容は、開き直すと出ます':'')}
// 字の形：ゲームに出てくる字がふくまれる分だけを取る。取れなくても、端末の字で遊べる
async function fonts(m){const c=await caches.open('tanafont-1'),had=new Set((await c.keys()).map(q=>q.url)),w=[];if(LS.get('tana-fonts')===m.v)return;let bad=0;
 for(const[css,cs]of Object.entries(m.fonts)){let r=await c.match(css);if(!r){r=await fetch(css);if(!r.ok){bad++;continue}await c.put(css,r.clone())}const t=await r.text(),P=[...cs].map(x=>x.codePointAt(0));
  for(const x of t.matchAll(/@font-face\\s*{([^}]*)}/g)){const u=/url\\(([^)]+)\\)/.exec(x[1])?.[1],g=/unicode-range:([^;]+)/.exec(x[1])?.[1];if(!u||had.has(u))continue;const R=g?g.split(',').map(s=>{const[a,b]=s.trim().slice(2).split('-');return[parseInt(a.replace(/\\?/g,'0'),16),parseInt((b||a).replace(/\\?/g,'F'),16)]}):[[0,1e7]];if(P.some(p=>R.some(([a,b])=>p>=a&&p<=b))){had.add(u);w.push(u)}}}
 let n=w.length;await pool(w,6,async u=>{try{const r=await fetch(u);if(r.ok)await c.put(u,r);else bad++}catch{bad++}n--;if(n%10===0)say(`ゲームは保存できました。字の形を保存しています… のこり${n}`)});if(!bad)LS.set('tana-fonts',m.v)}
if('serviceWorker'in navigator&&'caches'in self)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(save).catch(()=>say('この画面では保存できません。Chromeで開いてください'));else say('この画面では保存できません。Chromeで開いてください')}
</script></body></html>''')
r('<script src="games.js"></script>','<script>self.DOKI_KEYS='+json.dumps(keys())+'</script>\n<script src="doki.js" data-app="tana"></script>\n<script src="games.js"></script>')
r('<button id="nb">お知らせ</button>','<span id="hb"><a id="dk" href="../doki/">同期</a><button id="nb">お知らせ</button></span>')
r('header button{','#hb{display:flex;gap:7px}#dk{display:grid;place-content:center;min-height:44px;padding:0 14px;border-radius:22px;background:#fff;color:var(--su);font-weight:700;font-size:15px;text-decoration:none;white-space:nowrap}header button{white-space:nowrap;')
# ゲームを開く前に続きを受けとり、棚にもどったら送る
r("function start(id){const g=find(id),","function start(id){const n=++nth;$('f').innerHTML='<p>準備しています…</p>';(self.DOKI?DOKI.before():Promise.resolve()).then(()=>{if(n===nth&&now===id)start2(id)})}let nth=0;\nfunction start2(id){const g=find(id),")
r("function close(){now=null;","function close(){nth++;if(now)self.DOKI?.after();now=null;")
if os.path.isdir(O):shutil.rmtree(O)
os.makedirs(O);open(O+'index.html','w',encoding='utf8').write(s)
g=open(A+'games.js',encoding='utf8').read()
# 縁がわ文庫は、圏外でも読める専用のアプリを開く
a="{id:'hondana',";assert g.count(a)==1;g=g.replace(a,"{id:'hondana',url:'../bunko/',");g=g.replace("url:'https://tetuye-prog.github.io/shogi-taikyoku/'","url:'../'")
open(O+'games.js','w',encoding='utf8').write(g)
ids=[i for i in re.findall(r"^\{id:'([a-z0-9]+)'",g,re.M)]
for i in ids:shutil.copy(A+f't/{i}.jpg',os.path.join(O,'t',i+'.jpg')) if os.path.isdir(O+'t') else (os.makedirs(O+'t'),shutil.copy(A+f't/{i}.jpg',O+f't/{i}.jpg'))
for i in ids:
    if i in('hondana','shogi'):continue
    shutil.copytree(A+'g/'+i,O+'g/'+i)
for f in('icon-192.png','icon-512.png','manifest.webmanifest'):shutil.copy(os.path.join(H,f),O+f)
shutil.copy(os.path.join(H,'sw.js'),O+'sw.js');shutil.copy(os.path.join(H,'../doki/doki.js'),O+'doki.js')
F={};X={};V=hashlib.sha256()
for d,_,fs in sorted(os.walk(O)):
    for f in sorted(fs):
        p=os.path.join(d,f);k=os.path.relpath(p,O).replace(os.sep,'/')
        if k=='sw.js':continue
        b=open(p,'rb').read();F[k]=hashlib.sha256(b).hexdigest()[:16];V.update((k+F[k]).encode())
# 字の形：それぞれの画面が使う書体と、そこに出てくる字
for i in['']+[f'g/{i}/' for i in ids if i not in('hondana','shogi')]:
    h=open(O+i+'index.html',encoding='utf8').read();t=''.join(open(O+i+f,encoding='utf8').read() for f in os.listdir(O+i) if f.endswith(('.js','.html')) and f!='three.min.js')
    assert not re.search(r'(src|href)="https?://(?!fonts\.googleapis)',h),('外から読みこむものがある。圏外で動かない',i)
    for c in re.findall(r'href="(https://fonts\.googleapis\.com/[^"]+)"',h):X[c]=X.get(c,set())|set(t)
json.dump({'v':V.hexdigest()[:12],'files':F,'fonts':{c:''.join(sorted(x for x in t if x>' ')) for c,t in X.items()}},open(O+'files.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('アプリ版を作り直しました　ゲーム',len(ids)-2,'本　ファイル',len(F),'　',round(sum(os.path.getsize(O+k) for k in F)/1e6,1),'MB')
