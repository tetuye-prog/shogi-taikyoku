# ゲーム棚のアプリ版の確認：保存してから通信を切り、全部のゲームが開くか。python3 tana/test.py（playwright が要る）。画面の写しは /tmp/tana/
import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/tana',exist_ok=True);D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs');http.server.SimpleHTTPRequestHandler.log_message=lambda*a:0
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=D));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_port}/tana/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True);er=[]
    def new():
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);return g
    g=new();g.wait_for_function("of.textContent.includes('✓')",timeout=180000);print(g.inner_text('#of'));g.screenshot(path='/tmp/tana/0.png')
    print('大きさMB',g.evaluate("(async()=>{const o={};for(const n of await caches.keys()){let s=0,k=0;const c=await caches.open(n);for(const q of await c.keys()){s+=(await(await c.match(q)).arrayBuffer()).byteLength;k++}o[n]=[k,+(s/1e6).toFixed(1)]}return o})()"))
    c.set_offline(True);S.shutdown();S.server_close();g.close();g=new();g.wait_for_function("of.textContent.includes('✓')",timeout=10000)
    miss=[];g.on('requestfailed',lambda r:miss.append(r.url));G=[x for x in g.evaluate('GAMES') if not x.get('url')]
    for x in G:
        i=x['id'];g.evaluate(f"location.hash='{i}'");g.wait_for_timeout(300)
        if g.locator('#f .nw button').count():g.tap('#f .nw button')
        g.wait_for_timeout(2500);f=[f for f in g.frames if f'/g/{i}/' in f.url];assert f,i
        ok=f[0].evaluate("document.body.innerText.trim().length>0||!!document.querySelector('canvas')");assert ok,i;g.screenshot(path=f'/tmp/tana/{i}.png');g.evaluate("location.hash=''");g.wait_for_timeout(200)
    print('圏外で開いたゲーム',len(G),'　エラー',er,'　足りないファイル',sorted(set(miss)));assert not er and not [m for m in miss if 'fonts' not in m]
