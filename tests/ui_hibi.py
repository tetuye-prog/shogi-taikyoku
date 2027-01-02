# 今日の3つ・連続の日数・こよみの画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_hibi.py
import ui_menu,ui_waza
import asyncio
SIZES=((360,640),(412,800),(360,700))
FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth})()"
async def run(b):
 # 日付を決めて開く（日替わりの課題は7日で一巡する）
 async def page(day,store={}):
  c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True,timezone_id='Asia/Tokyo');g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
  await g.clock.install(time=f'{day}T03:00:00Z')
  await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate('o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}',store);await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700)
  if await g.is_visible('#nws'):await g.tap('#nx')
  return g
 er=[];J=lambda g,k:g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k);txt=lambda g:g.inner_text('#hib')
 async def fit(g):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("(()=>{const d=document.getElementById('hib'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&[...d.querySelectorAll('.tk button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.offsetHeight>=44)})()"),(w,h)
 async def open_(g):await g.tap('#rk');await g.tap('#hbb');assert await g.is_visible('#hib') and not await g.is_visible('#sta')
 # 前から使っている人は、記録のある日がこよみに入る。初めての人は空から
 g=await page('2026-12-28');assert (await J(g,'shogi-hibi'))=={'v':1,'d':{}};await open_(g);t=await txt(g);assert '0日\n連続' in t and '1局指す' not in t[:20],t;await g.screenshot(path='/tmp/h_empty.png');await g.tap('#hx')
 G=lambda d:{'d':d,'w':0,'lv':0,'hc':'平手','me':0,'sty':'','tm':0,'ply':50,'ast':0}
 log={'v':1,'r':400,'k':0,'best':0,'n':3,'run':1,'top':1,'lv':{},'sty':{},'end':{},'as':[0,0,0],'g':[G('2026-11-30'),G('2026-12-26'),G('2026-12-27')]}
 g=await page('2026-12-28',{'shogi-log':log});await open_(g);t=await txt(g);assert '2日\n連続' in t and '3日\n通算' in t and '3日連続になります' in t,t;await fit(g);assert await g.locator('.cal .a').count()==2 and await g.locator('.cal .t').inner_text()=='28'
 await g.locator('[id="h-"]').tap();assert '2026年11月' in await txt(g) and await g.locator('.cal .a').count()==1;await g.locator('[id="h+"]').tap();assert '2026年12月' in await txt(g) and await g.is_disabled('[id="h+"]')
 # 今日の詰将棋：答えを見ると済みにならない。自分で解くと済み、終わると一覧へ戻る
 S0=await J(g,'shogi-v1');await g.tap('[data-h="2"]');assert await g.is_visible('#tsp') and await g.inner_text('#tn')=='1／1'
 n=int((await g.inner_text('#tq'))[0]);assert n==3
 while not await g.locator('#tr [data-a="ans"]').is_disabled():await g.tap('#tr [data-a="ans"]');await g.wait_for_timeout(500)
 assert not (await J(g,'shogi-hibi'))['d'].get('2026-12-28',[0])[0];await g.tap('#tr [data-a="zero"]')
 line=await g.evaluate("TSUME.parse(TSUME.L[HIBI.puzzle('2026-12-28',TSUME.L).id]).line")
 async def solve(line):
  cell=lambda s:(s//11-2)*9+s%11-1
  for m in line[::2]:
   f=m>>8&255
   await g.tap(f'#th [data-t="{f-200}"]' if f>=200 else f'#tb [data-i="{cell(f)}"]');await g.tap(f'#tb [data-i="{cell(m&255)}"]')
   if await g.is_visible('#tpro'):await g.tap('#tpro button:%s-child'%('first' if m>>16&1 else 'last'))
   await g.wait_for_timeout(500)
 await solve(line);assert '今日の詰将棋ができました' in await g.inner_text('#tm2');await g.screenshot(path='/tmp/h_tsume.png');await g.tap('#tr [data-a="next"]');await g.wait_for_timeout(100);t=await txt(g);assert await g.is_visible('#hib') and not await g.is_visible('#tsm') and '3日\n連続' in t and await g.locator('.tk.y').count()==1,t
 # 途中でやめても一覧へ戻る
 await g.tap('[data-h="2"]');await g.tap('#te');await g.wait_for_timeout(100);assert await g.is_visible('#hib') and not await g.is_visible('#tsm') and await J(g,'shogi-v1')==S0
 # 1局：投了でも、10手以上指していれば済み。まとめにも出る
 k=await g.evaluate("HIBI.task('2026-12-28').k");await g.tap('[data-h="1"]');assert await g.is_visible('#dlg') and await g.input_value('#md')=='0';await g.select_option('#lv','0');await g.tap('#ok');await g.wait_for_timeout(300)
 q=lambda c:(c//9+2)*11+c%9+1;mv=[q(a)<<8|q(b) for a,b in((56,47),(24,33))+((70,69),(10,11),(69,70),(11,10))*2]
 async def load(js):
  s=await J(g,'shogi-v1');await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate('([s,f])=>{new Function("S",f)(s);localStorage.setItem("shogi-v1",JSON.stringify(s))}',[s,js]);await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(600)
 await load(f'S.mv={mv}');await open_(g);assert '続きを指す' in await txt(g);await g.tap('[data-h="1"]');assert not await g.is_visible('#hib') and not await g.is_visible('#dlg')
 await g.tap('#res');await g.tap('#rsy');await g.wait_for_selector('#fin[open]');t=await g.inner_text('#fin');assert '今日の3つ：2つ済み・3日連続' in t,t
 for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("(()=>{const d=document.getElementById('fin');return d.scrollHeight<=d.clientHeight})()")
 await g.screenshot(path='/tmp/h_fin.png');await g.tap('#f1');assert (await J(g,'shogi-hibi'))['d']['2026-12-28']==[3,1]
 # 3つそろうと赤い印になる。古い日も残る。壊れた記録でも開ける
 await g.evaluate("(()=>{const H=HIBI.load();H.d['2026-12-28'][0]=7;H.d['2026-12-10']=[7,0];H.d['2026-12-11']=[7,2];localStorage.setItem('shogi-hibi',JSON.stringify(H))})()");await open_(g);t=await txt(g);assert 'ぜんぶ済みました' in t and await g.locator('.cal .f').count()==3;await fit(g);await g.screenshot(path='/tmp/h_full.png');await g.evaluate("document.getElementById('hib').scrollTop=9999");await g.screenshot(path='/tmp/h_cal.png');await g.tap('#hx')
 await g.evaluate("localStorage.setItem('shogi-hibi','{oops')");await open_(g);await g.tap('#hx')
 for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate(FIX)
 # 9日ぶんの日替わりの課題：ボタンで、その課題に合った画面が開く
 want={'e':('#dlg','1','0'),'o':('#dlg','4','0'),'w':('#dlg','0','1'),'t':('#dlg','0','0'),'k':('#zuk',),'s':('#zuk',),'z':('#tsm',),'p':('#tsm',),'h':('#dlg','0','0')};seen=set()
 for i in range(9):
  d=f'2027-01-{i+1:02}';g=await page(d);k=await g.evaluate("d=>HIBI.task(d).k",d);seen.add(k)
  # 「新しい対局」のモードからも開ける
  await g.tap('#new');await g.select_option('#md','5');assert '3つのうち0つ' in await g.inner_text('#m2t') and not await g.is_visible('#lv');await g.tap('#ok');await fit(g);await g.tap('[data-h="4"]');w=want[k];assert await g.is_visible(w[0]),k
  if len(w)>1:assert [await g.input_value('#md'),await g.input_value('#sd')]==[w[1],w[2]] and (await g.input_value('#tm')!='0')==(k=='t')
  if k=='s': # 対局中に戦法が組み上がった時点で済む
   await g.tap('#zx');await g.tap('[data-i="70"]');await g.tap('[data-i="66"]');await g.wait_for_timeout(500);assert (await J(g,'shogi-hibi'))['d'][d][0]==4
  if k=='h':
   await g.evaluate("document.getElementById('dlg').close()");await g.evaluate("([d])=>{HIBI.hit(d,{s:0});HIBI.hit(d,{s:2})}",[d]);await open_(g);assert 'y' in (await g.locator('.tk').nth(2).get_attribute('class')).split()
  if k=='p': # 手筋の練習で5問正解した時点で済む。答えを見た分は数えない
   assert '手筋の練習' in await g.inner_text('#tsi');await g.tap('#tsi [data-w=""]');ids=[]
   async def ans():
    m=await g.evaluate(ui_waza.CUR);m=m["line"][0];cell=lambda s:(s//11-2)*9+s%11-1;f=m>>8&255
    await g.tap(f'#th [data-t="{f-200}"]' if f>=200 else f'#tb [data-i="{cell(f)}"]');await g.tap(f'#tb [data-i="{cell(m&255)}"]')
    if await g.is_visible('#tpro'):await g.tap('#tpro button:%s-child'%('first' if m>>16&1 else 'last'))
   for j in range(10):
    if j==0:await g.tap('[data-a=ans]')
    else:await ans();assert (await g.inner_text('#tm2')).startswith('正解')
    v=(await J(g,'shogi-hibi'))['d'].get(d,[0,0]);assert v[0]==(4 if j>4 else 0) and (v+[0])[2]==j,(j,v);await g.tap('[data-a=next]')
   assert '日替わりの課題ができました' in await g.inner_text('#tsi');await g.screenshot(path='/tmp/h_waza.png');await g.tap('#t9');await open_(g);assert 'いま5問' in await txt(g);await fit(g);await g.screenshot(path='/tmp/h_p.png')
  await g.context.close()
 assert seen==set(want)
 assert not er,er
 print('今日の3つ OK')
if __name__=='__main__':
 import http.server,threading,functools,os
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0
 s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
