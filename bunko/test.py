# 縁がわ文庫のアプリ版の確認：全部を保存し、つながりを切っても開いて読めるか。python3 bunko/test.py（playwright が要る）
import http.server,threading,functools,os,json
from playwright.sync_api import sync_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs/bunko');http.server.SimpleHTTPRequestHandler.log_message=lambda*a:0
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=D));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_port}/'
first=lambda f,k:json.loads(open(f'{D}/{f}',encoding='utf8').read().split(k)[1].rstrip().rstrip(';'))[0][0]
with sync_playwright() as p:
    c=p.chromium.launch().new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True);er=[]
    def new():
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_selector('#of:not([hidden])');return g
    g=new();g.wait_for_function("of.textContent.includes('圏外でも読めるように')",timeout=20000);g.screenshot(path='/tmp/bunko1.png');g.tap('#of');g.wait_for_function("of.textContent.includes('✓')",timeout=120000)
    c.set_offline(True);S.shutdown();S.server_close();g.close();g=new();g.wait_for_timeout(1200)
    t={'題':0}
    for i in[first('new.js','self.NW='),first('man.js','self.MN=')]+[b for b in g.evaluate("HON.B.filter(b=>typeof b.f=='number').filter((b,i)=>i%25==0).map(b=>b.id)")]:
        g.evaluate(f"location.hash='b{i}'");g.wait_for_function("ld.hidden",timeout=8000);assert g.evaluate('HON.st.n')>1,i;t['題']+=1
    print('圏外で開けた本',t['題'],'　',g.inner_text('#of') or '','エラー',er);assert not er
