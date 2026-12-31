# 端末の同期の確認。python3 doki/test.py（node と playwright が要る）。Google側のコード（docs/doki/code.txt）を代役（mock.mjs）の上で動かし、2台の端末に見立てた2つのブラウザで試す
import http.server,threading,functools,os,json,subprocess,tempfile,time,shutil,urllib.request,urllib.error
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'../docs')
for a in('doki.js','bunko/doki.js','tana/doki.js','doki/doki.js'):assert open(f'{D}/{a}').read()==open(f'{H}/doki.js').read(),a+' が古い。doki/doki.js を写す'
http.server.SimpleHTTPRequestHandler.log_message=lambda*a:0;S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=D));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_port}/'
T=tempfile.mkdtemp();PORT=18787;KEY='testkey_0123456789abcdef';W=f'http://127.0.0.1:{PORT}/exec'
def up():
    p=subprocess.Popen(['node',H+'/mock.mjs',T+'/g.json',KEY,str(PORT)])
    for _ in range(50):
        try:urllib.request.urlopen(W);return p
        except OSError:time.sleep(.1)
    raise Exception('代役が動かない')
def api(op,key=KEY,**j):return json.loads(urllib.request.urlopen(urllib.request.Request(W,data=json.dumps({'key':key,'op':op,'d':'t',**j}).encode(),headers={'Content-Type':'text/plain'})).read())
srv=up()
# 1) Google側：かぎ、おかしな名前、先をこされた書きこみ、長い中身、数や式に見える中身、古い版の片づけ
assert api('v',key='x')=={'err':'key'} and api('v')['v']=={}
r=api('put',l=[{'k':'../x','b':'1'},{'k':'__proto__','b':'1'},{'k':'constructor','b':'z','base':0},{'k':'t-1','b':'A','base':0}])['l'];assert [e.get('err') for e in r]==['bad','bad',None,None],r
assert api('put',l=[{'k':'t-1','b':'B','base':0}])['l'][0]['err']=='old'
G=['=1+1','500','','あ'*39999+'𠮷'*40000+'終','{"a":"\\n~\'"}'];api('put',l=[{'k':f'g-{i}','b':b,'base':0} for i,b in enumerate(G)]);assert [e['b'] for e in api('get',l=[{'k':f'g-{i}'} for i in range(5)])['l']]==G
for i in range(950):assert api('put',l=[{'k':'t-1','b':str(i),'base':i+1}])['l'][0]['r']==i+2
N=[r for r in json.load(open(T+'/g.json'))['G'] if r and r[0]=='t-1'];assert len(N)<80,len(N);assert [e.get('b') for e in api('get',l=[{'k':'t-1','r':1},{'k':'t-1','r':940},{'k':'t-1'}])['l']]==[None,'938','949']
v=api('v',h={'t-1':950,'g-1':1});assert v['v']['t-1']['r']==951 and [e['k'] for e in v['l']]==['t-1']
assert [e['b'] for e in api('get',l=[{'k':f'g-{i}'} for i in range(5)])['l']]==G
LINK=lambda:U+f'doki/#u=http%3A%2F%2F127.0.0.1%3A{PORT}%2Fexec&k={KEY}'
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    class Dev:
        def __init__(s,n,st):
            s.n=n;s.c=b.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True,service_workers='block');s.g=s.new();s.g.goto(U+'doki/');s.g.evaluate("o=>{for(const k in o)localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]))}",st)
        def new(s):
            g=s.c.new_page();g.on('pageerror',lambda e:er.append(s.n+str(e)));return g
        def join(s):
            s.g.goto('about:blank');s.g.goto(LINK());s.g.fill('#nm',s.n);s.g.tap('#go');s.g.wait_for_function("st.className==='ok'",timeout=15000)
        def sync(s):
            s.g.goto(U+'doki/');s.g.wait_for_function("st.className==='ok'",timeout=15000);return s
        def get(s,k):return s.g.evaluate("k=>{const v=localStorage.getItem(k);try{return JSON.parse(v)}catch{return v}}",k)
        def put(s,k,v):s.g.evaluate("([k,v])=>localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))",[k,v])
    def play(d):
        d.g.evaluate("location.hash='kaeru'");d.g.wait_for_timeout(200)
        if d.g.locator('#f .nw button').count():d.g.tap('#f .nw button')
    pos=lambda t,x:{'s':0,'p':x,'r':0,'pc':.1,'t':t}
    A=Dev('スマホ',{'kaeru-v1':{'v':1,'snd':0,'st':{'0':3,'1':2}},'hondana-v1':{'pos':{'1':pos(100,5)},'fav':['1'],'done':[],'bm':{},'set':{'fs':30}},'yukemuriHi':'500','kirihara-v1':{'lv':5},'my-secret':'よその記録','tana-v1':{'last':[],'seen':99999999}})
    B=Dev('パソコン',{'kaeru-v1':{'v':1,'snd':1,'st':{'0':1,'2':3}},'hondana-v1':{'pos':{'1':pos(200,9),'2':pos(50,1)},'fav':['2'],'done':['3'],'bm':{},'set':{'fs':16}},'yukemuriHi':'900','kirihara-v1':{'lv':9}})
    A.g.screenshot(path='/tmp/doki0.png');A.join();B.join();assert B.g.locator('#as section').count()==1;B.g.screenshot(path='/tmp/doki1.png',full_page=True)
    # 2) はじめてつないだとき：記録は合わさり、好みは端末ごと、長い物語は選んでもらう
    k=B.get('kaeru-v1');assert k['st']=={'0':3,'1':2,'2':3},k;h=B.get('hondana-v1');assert h['pos']['1']['p']==9 and h['pos']['2'] and sorted(h['fav'])==['1','2'] and h['done']==['3'] and h['set']['fs']==16,h;assert B.get('yukemuriHi')==900
    assert B.get('kirihara-v1')=={'lv':9};B.g.locator('#as button').first.tap();B.g.wait_for_function("document.querySelectorAll('#as section').length===0&&st.className==='ok'")
    A.sync();assert A.get('kirihara-v1')=={'lv':9} and A.get('kaeru-v1')['st']=={'0':3,'1':2,'2':3} and A.get('hondana-v1')['set']['fs']==30 and A.get('yukemuriHi')==900
    assert not {'my-secret','tana-v1','shogi-set'}&set(api('v')['v']),'よその記録は送らない'
    # 3) 片方だけの変化は、消した分もふくめて届く。両方の変化は合わさる
    h=A.get('hondana-v1');h['fav']=['2'];A.put('hondana-v1',h);A.sync();B.sync();assert B.get('hondana-v1')['fav']==['2']
    k=A.get('kaeru-v1');k['st']['4']=1;A.put('kaeru-v1',k);k=B.get('kaeru-v1');k['st']['5']=2;B.put('kaeru-v1',k);A.sync();B.sync();A.sync();assert A.get('kaeru-v1')['st']==B.get('kaeru-v1')['st']=={'0':3,'1':2,'2':3,'4':1,'5':2}
    # 4) Google側が止まっていても遊べて、もどれば追いつく
    srv.kill();srv.wait();k=A.get('kaeru-v1');k['st']['6']=3;A.put('kaeru-v1',k);A.g.goto(U+'tana/');A.g.wait_for_timeout(600);play(A);A.g.wait_for_timeout(4500);assert [f for f in A.g.frames if '/g/kaeru/' in f.url],'止まっていてもゲームは始まる';A.g.evaluate("location.hash=''");srv=up();A.g.wait_for_timeout(300)
    A.sync();B.sync();assert B.get('kaeru-v1')['st']['6']==3
    # 5) 本物の棚：ゲームを開く前に続きが届き、棚にもどると送られる
    A.g.goto(U+'tana/');A.g.wait_for_timeout(900);play(A);A.g.wait_for_timeout(1500);f=[f for f in A.g.frames if '/g/kaeru/' in f.url][0];f.evaluate("KU.sv.st[7]=2;localStorage.setItem('kaeru-v1',JSON.stringify(KU.sv))");A.g.tap('#x');A.g.wait_for_timeout(1200)
    B.g.goto(U+'tana/');B.g.wait_for_timeout(4500);B.g.screenshot(path='/tmp/doki2.png');play(B);B.g.wait_for_timeout(1500);f=[f for f in B.g.frames if '/g/kaeru/' in f.url][0];assert f.evaluate("KU.sv.st[7]")==2
    # 6) 本：開いてすぐ、もう一方で読んだ所になる
    B.g.goto(U+'bunko/');B.g.wait_for_timeout(1500);h=A.get('hondana-v1');h['pos']['7']=pos(9e12,3);A.put('hondana-v1',h);A.sync();B.g.goto(U+'bunko/');B.g.wait_for_timeout(2500);assert B.get('hondana-v1')['pos'].get('7',{}).get('p')==3,B.get('doki-new')
    # 7) 将棋：もう一方の端末の指しかけを続けられる。両方で指した記録は合わさる
    A.g.goto(U);A.g.wait_for_timeout(1500);S0=A.get('shogi-v1');A.g.evaluate("()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()}")
    B.g.goto(U);B.g.wait_for_timeout(1500);J=lambda i:{'n':i}
    z={'yagura':[3,1,'2026-12-30']};A.g.goto(U+'doki/');A.put('shogi-zukan',A.g.evaluate("1") and z);s=A.get('shogi-v1');print('将棋の保存',None if s is None else sorted(s)[:6]);A.sync()
    B.g.evaluate('sessionStorage.clear()');B.g.goto(U);B.g.wait_for_timeout(3000);Z=B.get('shogi-zukan');assert Z and Z.get('yagura',[0])[0]==3,(Z,B.get('doki-new'));B.g.screenshot(path='/tmp/doki3.png')
    B.sync();B.put('shogi-tsume',{'n':9,'best':7,'d':'2026-12-31','last':[7]});A.put('shogi-tsume',{'n':20,'best':4,'d':'2026-12-30','last':[4]});A.sync();B.g.evaluate('sessionStorage.clear()');B.g.goto(U);B.g.wait_for_timeout(4500);t=B.get('shogi-tsume');assert t['best']==7 and t['n']==20,(t,B.get('doki-new'))
    # 8) QRコードと、やめるとき
    B.sync();B.g.tap('#more');B.g.wait_for_timeout(200);B.g.screenshot(path='/tmp/doki4.png',full_page=True);assert B.g.evaluate("qr.width>150");B.g.tap('#end');B.g.tap('#end');assert B.get('doki-set') is None and B.get('kaeru-v1');
    B.g.goto('about:blank');B.g.goto(U+f'doki/#u=http%3A%2F%2F127.0.0.1%3A{PORT}%2Fexec&k=machigatta_kagi_000000');B.g.tap('#go');B.g.wait_for_function("st.className==='ng'",timeout=20000);assert 'ちがう' in B.g.inner_text('#st') and B.get('doki-set') is None
    # 9) はじめてのとき：コードにかぎが入り、ウェブアプリのURLだけでつながる
    N=Dev('はじめて',{});N.g.wait_for_timeout(500);N.g.evaluate("navigator.clipboard.writeText=async t=>{window.T=t}");N.g.tap('#cc');N.g.wait_for_timeout(200);k=N.get('doki-kagi');c=N.g.evaluate('T');assert k and f"KEY = '{k}'" in c and '__KEY__' not in c;N.g.screenshot(path='/tmp/doki5.png',full_page=True)
    for u,o in(('https://evil.example/macros/s/x/exec',0),('https://script.google.com/macros/s/AK_x-1/exec',1),('https://script.google.com/a/macros/x.jp/s/AK/exec',1),('https://script.google.com/macros/s/AK/dev',0)):assert N.g.evaluate("u=>{const m=[...document.scripts].at(-1).textContent;return !!eval('('+/const good=(.*);\\n/.exec(m)[1]+')')(u)}",u)==bool(o),u
    N.g.evaluate("k=>localStorage.setItem('doki-kagi',k)",KEY);N.g.fill('#code',W);N.g.tap('#go');N.g.wait_for_function("st.className==='ok'",timeout=15000);assert N.get('doki-kagi') is None and N.get('kaeru-v1')['st']['0']==3
    print('エラー',er);assert not er;b.close()
srv.kill();shutil.rmtree(T);print('同期の確認　すべて通りました')
