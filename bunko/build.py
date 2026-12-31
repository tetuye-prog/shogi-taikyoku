# 縁がわ文庫のアプリ版（docs/bunko/）を、ゲーム棚の g/hondana から作り直す。使い方：python3 bunko/build.py <g/hondana のフォルダ>
# 入力に要るもの：index.html index.js new.js man.js w/ m/（b/ は変わらないので要らない）。終わったら python3 bunko/test.py で確かめる
import sys,os,shutil,json,hashlib
A=sys.argv[1].rstrip('/')+'/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs/bunko/')
s=open(A+'index.html',encoding='utf8').read()
def r(a,b):
    global s;assert s.count(a)==1,('差しこむ場所が見つからない。読書アプリの作りが変わったので、この道具を直す',a,s.count(a));s=s.replace(a,b)
r('<link rel="stylesheet" href="https://fonts','<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#20336b"><meta name="robots" content="noindex"><link rel="icon" href="icon-192.png">\n<link rel="stylesheet" href="https://fonts')
r('<h2 id="lt"></h2>','<button id="of" hidden></button><h2 id="lt"></h2>')
r('<button id="ct" hidden>','<button id="hm" hidden>ホーム画面に追加する</button><button id="ct" hidden>')
r('<script src="index.js"></script>','<script src="doki.js" data-app="bunko"></script>\n<script src="index.js"></script>')
r('<button id="of" hidden></button>','<button id="of" hidden></button><a id="dk" href="../doki/">端末の同期</a>')
r('#mo{display:block','#hm{width:100%;min-height:50px;border-radius:10px;padding:8px 14px;margin:12px 0 0;background:#ffc93c;color:var(--ink);font-weight:700}#of{width:100%;min-height:50px;border-radius:10px;padding:8px 14px;margin:0 0 6px;background:var(--kon2);color:#fff;font-weight:700;text-align:left;line-height:1.5}#dk{display:inline-grid;align-content:center;min-height:44px;padding:0 14px;border-radius:10px;background:var(--kon2);color:#fff;font-weight:700;text-decoration:none}#mo{display:block')
r("draw();const m0=","""// ホーム画面に追加：ブラウザが追加できると知らせてきたときだけボタンを出す（追加済みや、アプリの中の簡易表示では出ない）
{let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('hm').hidden=false});addEventListener('appinstalled',()=>$('hm').hidden=true);$('hm').onclick=async()=>{if(!ev)return;const e=ev;ev=null;$('hm').hidden=true;e.prompt();await e.userChoice}}
// 圏外で読む：全部の本を端末に保存する。毎晩ふえる分は、つながっている時に開くと自動で足す
if('serviceWorker'in navigator&&'caches'in self){const CN='bunko-1',F=[...new Set(BK.map(b=>typeof b[6]==='string'?b[6]+'.json':`b/${String(b[6]).padStart(3,'0')}.json`))],e=$('of');let run=0;
 const left=async()=>{const c=await caches.open(CN),h=new Set((await c.keys()).map(q=>q.url));return F.filter(f=>!h.has(new URL(f,location).href))};
 const tell=n=>{e.textContent=n?`圏外でも読めるように保存する（のこり${n}／${F.length}。全部で約60MB、Wi-Fiがおすすめ）`:'✓ 全部の本を保存しました。圏外でも読めます';e.disabled=!n};
 const get=async l=>{if(run)return;run=1;let ok=1;const c=await caches.open(CN);let n=l.length;try{for(const f of l){e.textContent=`保存しています… のこり${n}`;await c.add(new Request(f,{cache:'no-cache'}));n--}}catch(x){ok=0;say('途中で止まりました。つながる所で、もう一度押すと続きから保存します')}run=0;tell((await left()).length);return ok};
 e.onclick=async()=>{navigator.storage?.persist?.();get(await left())};
 // 今月の書き下ろし（w/）は同じファイルに書き足されるので、毎回とり直す
 // 科学の教科書（m/）を書き直すと下の印（中身から計算）が変わる。前に保存したときと違う本だけ、とり直す
 const MH=%MH%;
 let R={};try{R=JSON.parse(localStorage.getItem('bunko-mrev')||'{}')}catch(x){}
 navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{const l=await left();e.hidden=false;tell(l.length);const w=F.find(f=>f[0]==='w'),s=l.filter(f=>f[0]!=='b');if(w&&!s.includes(w))s.push(w);const m=self.MN.filter(a=>R[a[0]]!==MH[a[0]]);for(const a of m){const q=`m/${a[0]}.json`;if(!s.includes(q))s.push(q)}if(navigator.onLine&&await get(l.length&&l.some(f=>f[0]==='b')&&l.filter(f=>f[0]==='b').length<45?[...new Set([...l,...s])]:s)){for(const a of m)R[a[0]]=MH[a[0]];try{localStorage.setItem('bunko-mrev',JSON.stringify(R))}catch(x){}}}).catch(()=>{})}
draw();const m0=""")
r('%MH%',json.dumps({f[:-5]:hashlib.md5(open(A+'m/'+f,'rb').read()).hexdigest()[:8] for f in sorted(os.listdir(A+'m'))}))
open(O+'index.html','w',encoding='utf8').write(s)
for f in('index.js','new.js','man.js'):shutil.copy(A+f,O+f)
shutil.copy(os.path.join(O,'../../doki/doki.js'),O+'doki.js') # 端末の同期
for d in('w','m'):
    os.makedirs(O+d,exist_ok=True)
    for f in os.listdir(A+d):json.load(open(A+d+'/'+f,encoding='utf8'));shutil.copy(A+d+'/'+f,O+d+'/'+f)
# 一覧にある本の中身がそろっているか
N=json.loads(open(O+'new.js',encoding='utf8').read().split('self.NW=')[1].rstrip().rstrip(';'));M=json.loads(open(O+'man.js',encoding='utf8').read().split('self.MN=')[1].rstrip().rstrip(';'))
for b in N:assert b[0] in json.load(open(O+f'w/{b[0][:6]}.json',encoding='utf8')),b
for b in M:assert json.load(open(O+f'm/{b[0]}.json',encoding='utf8'))['x'],b
print('アプリ版を作り直しました　書き下ろし',len(N),'　科学の教科書',len(M))
