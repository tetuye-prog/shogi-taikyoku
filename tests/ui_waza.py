# 手筋の練習の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_waza.py
import ui_menu
import asyncio
SIZES=((360,640),(360,700),(412,800),(412,915))
# 窓が1画面に収まり、説明の文が欄からはみ出さず、ボタンが下に隠れない
FIT="""(()=>{const d=document.getElementById('tsm'),t=document.getElementById('tm2'),r=document.getElementById('tr').getBoundingClientRect(),b=document.getElementById('tb').getBoundingClientRect();
 return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth&&t.scrollHeight<=t.clientHeight&&r.bottom<=innerHeight&&b.width>250&&[...document.querySelectorAll('#tr button,.th button,.th b')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth)&&document.getElementById('twh').scrollWidth<=document.getElementById('twh').clientWidth})()"""
# 盤に出ている問題を、局面から見つける（駒の並びで引く）。ui_hibi.py でも使う
CUR="""()=>{const t=[...document.querySelectorAll('#tb text')].slice(18).map(e=>e.textContent).join(''),C=['','歩','香','桂','銀','金','角','飛','玉','と','杏','圭','全','','馬','龍'];
  const k=s=>[...s].slice(0,81).map(c=>parseInt(c,32)).filter(Boolean).map(v=>v===24?'王':C[v&15]).join('');const a=WAZA.L.filter(x=>k(x.sp)===t);return a.length===1?a[0]:null}"""
async def run(b):
 er=[];c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
 await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700)
 R=lambda:g.evaluate("JSON.parse(localStorage.getItem('shogi-waza')||'{}')");T=lambda:g.inner_text('#tm2')
 before=await g.evaluate("localStorage.getItem('shogi-v1')")
 async def fit(t):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(40);assert await g.evaluate(FIT),(t,w,h,await T())
  await g.set_viewport_size({'width':360,'height':700})
 def cut(m):
  cell=lambda s:(s//11-2)*9+s%11-1
  f=m>>8&255;return (None,cell(m&255),f-200,0) if f>=200 else (cell(f),cell(m&255),0,m>>16&1)
 async def move(m):
  f,t,d,pro=cut(m);await g.tap(f'#th [data-t="{d}"]' if d else f'#tb [data-i="{f}"]');await g.tap(f'#tb [data-i="{t}"]')
  if await g.is_visible('#tpro'):await g.tap(f'#tpro button:nth-child({1 if pro else 2})')
 # 新しい対局のモードから開く
 await g.tap('#new');await g.select_option('#md','6');assert '手筋' in await g.inner_text('#m2t') and await g.inner_text('#ok')=='進む';await g.tap('#ok')
 assert await g.is_visible('#tsi') and '手筋の練習' in await g.inner_text('#tsi');await g.screenshot(path='/tmp/wz_1.png')
 n=await g.evaluate('WAZA.L.length');assert f'0／{n}' in await g.inner_text('#tsi')
 # いろいろな手筋：名前は伏せてあり、押すと出る
 await g.tap('#tsi [data-w=""]');assert '1／10' in await g.inner_text('#tn');x=await g.evaluate(CUR);assert x
 assert x['n'] not in await T() and x['n'] not in await g.inner_text('#tq');await fit('問題');await g.screenshot(path='/tmp/wz_2.png')
 await g.tap('[data-a=name]');assert x['n'] in await T() and x['n'] in await g.inner_text('#tq')
 # 正解：説明と、このあとの例。記録に残る
 await move(x['line'][0]);t=await T();assert t.startswith('正解です') and x['n'] in t,t;assert list(await R())==[x['id']];await fit('正解');await g.screenshot(path='/tmp/wz_3.png')
 # まちがえたとき：何度でも考えられ、2回目からヒントが出る。記録には残らない
 await g.tap('[data-a=next]');x=await g.evaluate(CUR);a=x['line'][0]
 for k in(1,2):
  ok=await g.evaluate("""a=>{const s=document.getElementById('tb');for(let n=0;n<81;n++){s.querySelector(`[data-i="${n}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));const to=[...document.querySelectorAll('#tb circle')].length-4;if(to>0){const q=[...document.querySelectorAll('#tb circle')].slice(4).map(e=>Math.round((e.getAttribute('cx')-80)/100)+9*Math.round((e.getAttribute('cy')-84)/108));const cell=v=>((v/11|0)-2)*9+v%11-1,t=q.find(i=>i!==cell(a&255));if(t!=null){document.querySelector(`#tb [data-i="${t}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1}}}return 0}""",a)
  assert ok
  if await g.is_visible('#tpro'):await g.tap('#tpro button')
  t=await T();assert 'もっと良い手' in t and ('ヒント' in t)==(k==2),t
 await fit('まちがい');await g.screenshot(path='/tmp/wz_4.png');await move(a);assert (await T()).startswith('正解') and len(await R())==1
 # 答えを見る → このあとの例が最後まで動く
 for _ in range(9):
  await g.tap('[data-a=next]')
  if not await g.is_visible('#tsp'):break
  x=await g.evaluate(CUR);await g.tap('[data-a=ans]');assert (await T()).startswith('答えは')
  if len(x['line'])>1 and not er:
   await g.tap('[data-a=flow]');await g.wait_for_function("document.getElementById('tm2').textContent.startsWith('一例：')",timeout=15000);await fit('例');await g.screenshot(path='/tmp/wz_5.png')
 assert '10問中1問' in (await g.inner_text('#tsi')).replace('\n',''),await g.inner_text('#tsi');await g.screenshot(path='/tmp/wz_6.png')
 await g.tap('#w2');assert '／9' in await g.inner_text('#tn');await g.tap('#te');assert '1／' in await g.inner_text('#tsi');await g.tap('#t9');assert not await g.is_visible('#tsm')
 # どの問題でも、文が欄に収まる（名前を選んだときと、正解のあとの両方）
 await g.set_viewport_size({'width':360,'height':640});await g.tap('#rk');await g.tap('#zkb');assert f'1／{n}' in await g.inner_text('#zw')
 for nm in await g.evaluate('WAZA.N.filter(n=>WAZA.count(n)[1])'):
  await g.locator('.zg button:visible',has_text=nm).first.tap();await g.tap('#zq');k=await g.evaluate('n=>WAZA.count(n)[1]',nm);assert await g.inner_text('#tq')==nm
  for i in range(k):
   x=await g.evaluate(CUR);assert x['n']==nm and nm in await T();assert await g.evaluate(FIT),(nm,i);await move(x['line'][0]);t=await T();assert t.startswith('正解'),(nm,i,t);assert await g.evaluate(FIT),(nm,i,t);await g.tap('[data-a=next]')
  assert f'{k}問中{k}問' in (await g.inner_text('#tsi')).replace('\n','');await g.tap('#t9');await g.wait_for_timeout(80);assert f'{k}／{k}' in await g.inner_text('#zq');await g.tap('#zb')
 assert len(await R())==n and f'{n}／{n}' in await g.inner_text('#zw');await g.evaluate("document.getElementById('zw').scrollIntoView()");await g.screenshot(path='/tmp/wz_7.png');await g.tap('#zx')
 # 詰将棋に戻っても、見た目がもとのまま。指しかけの対局には触らない
 await g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");await g.tap('#new');await g.select_option('#md','2');await g.tap('#ok');await g.tap('#tsi [data-n="1"]');assert not await g.is_visible('#twh') and '手詰' in await g.inner_text('#tq') and not await g.evaluate("document.getElementById('tsm').classList.contains('wz')");await g.tap('#te');await g.tap('#t9')
 assert json(await g.evaluate("localStorage.getItem('shogi-v1')"))==json(before)
 assert not er,er;await c.close();print(f'手筋の練習 OK（{n}問）')
def json(s):
 import json as j;d=j.loads(s);return d['mv'],d['lv'],d['over']
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0;s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
