# 画面の通し確認（要: playwright と chromium）: python3 tests/ui_test.py
# 旧保存の読み込み、戦型の抽選、終盤モード、KIF、画面の固定を確かめる
import asyncio,http.server,threading,functools
from playwright.async_api import async_playwright as P
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0
s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()

import asyncio

async def main():
 async with P() as p:
  b=await p.chromium.launch();er=[]
  c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.on('dialog',lambda d:0)
  await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(900);msg=lambda:g.inner_text('#msg')
  S=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-v1"))')
  # old-format save still loads
  await g.evaluate('localStorage.setItem("shogi-v1",JSON.stringify({lv:2,sd:0,st:2,hc:"平手",me:0,sty:2,mv:[],over:null}))');await g.reload();await g.wait_for_timeout(700)
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(2000);print('old save',len((await S())['mv']))
  seen=[]
  for i in range(27):
   await g.tap('#new');await g.tap('#ok');seen.append((await S())['sty'])
  print('distinct in first 25:',len(set(seen[:25])),seen[:4])
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);await g.tap('#res');await g.tap('#res');print(await msg())
  await g.tap('#new');await g.select_option('#hc','角落ち');await g.tap('#ok');await g.wait_for_timeout(1500);print('角落ち',(await S())['sty'],await msg())
  await g.tap('#new');await g.select_option('#md','1');await g.screenshot(path='/tmp/y1.png');await g.tap('#ok');await g.wait_for_timeout(500);print(await msg());await g.screenshot(path='/tmp/y2.png')
  async def solve():
   for k in range(12):
    if 'まで' in await msg():break
    if await g.is_visible('#tip'): await g.tap('#tipx')
    await g.tap('#hint')
    for _ in range(150):
     if await g.is_visible('#tip') and '調べて' not in await g.inner_text('#tipt'):break
     await asyncio.sleep(.1)
    t=await g.inner_text('#tiph');why=await g.inner_text('#tipt')
    if k==0: print('理由:',why,await g.inner_text('#tipl'))
    assert len(why)>15 and 'undefined' not in why and 'NaN' not in why,why
    # play hinted move by its squares: use notation
    m=t.split('：')[1];d='０１２３４５６７８９';k2='〇一二三四五六七八九'
    if '同' in m:
     L=(await g.evaluate("document.querySelector('#list button:last-child').textContent")).split(' ')[1]
     if '同' not in L: to=(d.index(L[1]),k2.index(L[2]))
    else: to=(d.index(m[1]),k2.index(m[2]))
    if '打' in m: await g.tap('#h0 [data-t="%d"]'%(' 歩香桂銀金角飛'.index(m[-2])))
    else: await g.tap(f'[data-i="{(int(m[-2])-1)*9+9-int(m[-3])}"]')
    await g.tap(f'[data-i="{(to[1]-1)*9+9-to[0]}"]')
    if await g.is_visible('#pro'): await g.tap('#pro button:%s-child'%('first' if '成(' in m else 'last'))
    await g.wait_for_timeout(1800)
   if await g.is_visible('#tip'): await g.tap('#tipx')
   return await msg()
  for i in range(4):
   print((await S())['sn'],await solve(),await g.inner_text('#hint'),await g.inner_text('#res'))
   if i==0:
    await g.screenshot(path='/tmp/y3.png');await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(300);print(await g.input_value('#kiftxt'));await g.tap('#close')
    await g.tap('#hint');await g.wait_for_timeout(300);print('retry',len((await S())['mv']),await solve())
   await g.tap('#res');await g.wait_for_timeout(400)
  for w,h in((360,640),(360,700),(412,800)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(100)
   print('固定',w,h,await g.evaluate("(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&document.querySelector('.row').getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth})()"))
  print('エラー',er);await b.close()
asyncio.run(main())
