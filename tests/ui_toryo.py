# 投了の流れ（確認→知らせ→結果→もう一局）の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_toryo.py
import ui_menu
import asyncio
SIZES=((360,640),(412,800),(360,700))
async def run(b):
 er=[];c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
 await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700);S=lambda:g.evaluate("JSON.parse(localStorage.getItem('shogi-v1'))");N=lambda:g.evaluate("(JSON.parse(localStorage.getItem('shogi-log'))||{n:0}).n")
 async def fit(i):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("i=>{const d=document.getElementById(i),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&[...d.querySelectorAll('button')].every(e=>e.scrollWidth<=e.clientWidth)}",i),(i,w,h)
 async def go(a,z):await g.tap(f'[data-i="{a}"]');await g.tap(f'[data-i="{z}"]')
 # 押しただけでは終わらず、「続ける」で元に戻って指せる
 await go(56,47);await g.wait_for_timeout(1500);await g.tap('#res');assert await g.is_visible('#rsg') and '10手未満' in await g.inner_text('#rsg');await fit('rsg');await g.screenshot(path='/tmp/t_1.png')
 await g.tap('#rsn');assert not await g.is_visible('#rsg') and not (await S())['over'];await go(61,52);await g.wait_for_timeout(1500);assert len((await S())['mv'])==4
 # 投了すると、すぐ画面いっぱいに出て、結果へ進む。成績に入らない短い対局でも結果が出る
 n=await N();await g.tap('#res');await g.tap('#rsy');assert await g.is_visible('#win') and '投了しました' in await g.inner_text('#win') and '投了' in (await S())['over'];await g.wait_for_timeout(1500);await g.screenshot(path='/tmp/t_2.png')
 await g.wait_for_selector('#fin[open]',timeout=3000);t=await g.inner_text('#fin');assert 'あなたの負け' in t and '残していません' in t and 'undefined' not in t and 'NaN' not in t and await N()==n,t;await fit('fin');await g.screenshot(path='/tmp/t_3.png')
 # 盤に戻ると、ボタンが「もう一局」になっていて、すぐ次が始まる
 await g.tap('#f1');assert await g.inner_text('#res')=='もう一局' and await g.is_enabled('#res')
 for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate("(()=>{scrollTo(0,500);const e=document.getElementById('res'),r=e.parentNode.getBoundingClientRect();return scrollY===0&&r.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth&&e.offsetHeight<=52&&document.documentElement.scrollHeight<=innerHeight})()"),(w,h)
 await g.screenshot(path='/tmp/t_4.png');await g.tap('#res');await g.wait_for_timeout(300);s=await S();assert s['mv']==[] and not s['over'] and await g.inner_text('#res')=='投了'
 # 相手が考えている間でも投了でき、そのあと相手は指さない
 await go(56,47);await g.tap('#res');await g.tap('#rsy');k=len((await S())['mv']);await g.wait_for_timeout(1800);assert len((await S())['mv'])==k;await g.wait_for_selector('#fin[open]',timeout=3000);await g.tap('#f2');await g.wait_for_timeout(300);assert (await S())['mv']==[]
 # 確認を出している間に時間が切れたら、確認は閉じる
 await g.tap('#new');await g.select_option('#tm','3');await g.tap('#ok');await g.wait_for_timeout(300);await g.tap('#res');await g.wait_for_timeout(10500);assert not await g.is_visible('#rsg') and '時間切れ' in (await S())['over']
 # 終盤の寄せ合いでは、まとめの「もう一局」で次の寄せ合いが始まる
 await g.wait_for_timeout(1500);await g.tap('#new');await g.select_option('#tm','0');await g.select_option('#md','1');await g.tap('#ok');await g.wait_for_timeout(300);await g.tap('#res');await g.tap('#rsy');await g.tap('#win');await g.wait_for_selector('#fin[open]');await g.tap('#f2');await g.wait_for_timeout(300);s=await S();assert s['sp'] and not s['over'] and s['mv']==[]
 # 演出を切にしていても、確認は出て終局する
 await g.tap('#rk');await g.tap('#fx');await g.tap('#stx');await g.tap('#res');await g.tap('#rsy');await g.wait_for_timeout(400);assert not await g.is_visible('#win') and '投了' in await g.inner_text('#msg')
 assert not er,er;await c.close();print('投了 OK')
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
