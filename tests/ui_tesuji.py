# 手筋の知らせ・終局のまとめ・ヒントの文の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_tesuji.py
import ui_menu
import asyncio
SIZES=((360,640),(412,800),(360,700))
FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth})()"
async def run(b):
 er=[];c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
 await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700)
 J=lambda k:g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k)
 # 図鑑の例と同じ局面を、終盤モードの保存として開く（sp は 81マスと持ち駒7種ずつ）
 async def put(name,md=1,**st):
  await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate("localStorage.removeItem('shogi-zukan')")
  await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(500)
  await g.evaluate("""([n,x])=>{const s=SHAPES.L.find(s=>s.n===n),p=SHAPES.board(s,s.at-1),sp=[...p.b,...p.h[0].slice(1),...p.h[1].slice(1)].map(v=>v.toString(32)).join('')+'0';
   self.save0=JSON.stringify({lv:0,sd:0,hc:'平手',me:0,sty:'',md:1,sn:[9,9],sp,mv:[],over:null,tu:[],el:0,ast:0,done:0,...x});addEventListener('pagehide',()=>localStorage.setItem('shogi-v1',self.save0))}""",[name,st])
  await g.reload();await g.wait_for_timeout(700)
  if await g.is_visible('#nws'):await g.tap('#nx')
 async def fix(t):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate(FIX),(t,w,h)
 I=lambda v:(int(v[1])-1)*9+9-int(v[0])
 # 持ち駒から角を打つと、王手飛車と知らせて図鑑に入る。終盤の寄せ合いでも働く（保存に sh がなくてもよい）
 await put('王手飛車');await g.tap('#h1 [data-t="6"]' if await g.locator('#h1 [data-t="6"]:not([disabled])').count() else '#h0 [data-t="6"]:not([disabled])')
 await g.tap(f'[data-i="{I("55")}"]');await g.wait_for_timeout(250);t=await g.inner_text('#shp');assert '王手飛車' in t and '手筋' in t and '初めて' in t,t;await g.screenshot(path='/tmp/te_1.png');await fix('手筋の知らせ')
 assert (await J('shogi-zukan'))['王手飛車'][:2]==[1,0]
 # 相手に指されたときは、自分の数には入らない
 await put('頭金',me=1,lv=4);await g.wait_for_timeout(4000);z=await J('shogi-zukan');assert z['頭金'][:2]==[0,1],z
 # 詰ませて終わると、最後の手の手筋も終局のまとめと図鑑に入る
 await put('頭金');sel='#h0 [data-t="5"]:not([disabled])';await g.tap(sel if await g.locator(sel).count() else '#h1 [data-t="5"]');await g.tap(f'[data-i="{I("22")}"]');await g.wait_for_timeout(2500)
 z=await J('shogi-zukan');assert z['頭金'][0]==1,z;assert '頭金' in str((await J('shogi-v1'))['sh']) and not await g.is_visible('#shp');await g.screenshot(path='/tmp/te_2.png')
 # ヒントの文に手筋の名前が入る
 await put('王手飛車');await g.tap('#hint');await g.wait_for_function("!document.getElementById('tip').hidden&&/手筋です/.test(document.getElementById('tipt').textContent)",timeout=20000);t=await g.inner_text('#tipt');assert t.startswith('「王手飛車」という手筋です。'),t;await g.screenshot(path='/tmp/te_3.png');await fix('ヒント')
 # 一覧に3つの種類が並び、例は手筋の手から開く
 await g.tap('#tipx');await g.tap('#rk');assert '手筋の図鑑' in await g.inner_text('#sta')
 for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("(()=>{const e=document.getElementById('zkb');return e.scrollWidth<=e.clientWidth&&e.offsetHeight<60})()")
 await g.tap('#zkb');assert [x.split('\n')[0][:2] for x in await g.locator('#zuk h3').all_inner_texts()]==['囲い','戦法','手筋']
 await g.evaluate("document.querySelectorAll('#zuk h3')[2].scrollIntoView()");await g.screenshot(path='/tmp/te_4.png')
 for n in('王手飛車','ふんどしの桂','合わせの歩'):
  await g.locator('.zg button',has_text=n).tap();await g.wait_for_timeout(100);assert '手筋の手' in await g.inner_text('#zuk');await g.screenshot(path=f'/tmp/te_{n}.png')
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("(()=>{const d=document.getElementById('zuk'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()"),(n,w,h)
  await g.tap('#zb')
 assert not er,er;await c.close();print('手筋 OK')
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
