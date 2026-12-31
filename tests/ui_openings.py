# 途中の局面から始める対局の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_openings.py
import ui_menu
import asyncio
FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth&&document.getElementById('msg').scrollHeight<=document.getElementById('msg').clientHeight+1})()"
SIZES=((360,640),(412,800),(360,700))
async def run(b):
 c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
 await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700)
 S=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-v1"))');msg=lambda:g.inner_text('#msg');J=lambda k:g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k)
 async def fixed(t):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate(FIX),(t,w,h,await msg())
 async def start(op,sd='0',tm='0',lv='0'):
  await g.tap('#new');await g.select_option('#md','4');await g.select_option('#op',op);await g.select_option('#sd',sd);await g.select_option('#tm',tm);await g.select_option('#lv',lv)
  assert not await g.is_visible('#hc') and await g.is_visible('#op') and '段級位には入りません' in await g.inner_text('#m0n')
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});assert await g.evaluate("(()=>{const d=document.getElementById('dlg');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth})()")
  await g.screenshot(path='/tmp/o_dlg.png');await g.tap('#ok');await g.wait_for_timeout(150)
 # 自分の番まで待つ
 async def mine():
  for _ in range(100):
   if 'あなたの番' in await msg() or 'まで' in await msg():return
   await asyncio.sleep(.1)
  assert 0,await msg()
 # 先頭の合法手を盤の上で指す
 async def move():
  n=len((await S())['mv'])
  for i in await g.evaluate("[...document.querySelectorAll('#bd .c')].map(e=>+e.dataset.i).reverse()"):
   await g.evaluate("i=>document.querySelector(`#bd [data-i='${i}']`).dispatchEvent(new MouseEvent('click',{bubbles:true}))",i)
   t=await g.evaluate("(()=>{const c=[...document.querySelectorAll('#bd circle[opacity]')];if(!c.length)return -1;const x=+c[0].getAttribute('cx'),y=+c[0].getAttribute('cy');return +document.querySelector(`#bd .c[x='${x-50}'][y='${y-54}']`).dataset.i})()")
   if t>=0:
    await g.evaluate("i=>document.querySelector(`#bd [data-i='${i}']`).dispatchEvent(new MouseEvent('click',{bubbles:true}))",t)
    if await g.is_visible('#pro'):await g.tap('#pro button')
    break
  assert len((await S())['mv'])>n;await mine()
 ALL=await g.evaluate('OPENINGS.L');cnt=[sum(x[0]==k for x in ALL) for k in(0,1)]
 # 一巡するまで同じ局面は出ない。種類の指定も効く
 for op,n in(('1',cnt[0]),('2',cnt[1])):
  seen=[]
  for i in range(n):
   await start(op) if i==0 else await g.evaluate("(()=>{document.getElementById('new').click();document.getElementById('ok').click()})()");s=await S();assert s['op']['k']==int(op)-1 and s['ox']==int(op) and s['ast']==1 and s['op']['n']==len(s['mv'])-(0 if len(s['mv'])%2==0 or s['op']['n']==len(s['mv']) else 1),s;seen.append(str(s['mv'][:s['op']['n']]))
   if 'あなたの番' in await msg():assert s['op']['a'][0] in await msg()
   assert await g.evaluate(FIX),await msg();assert not await g.is_visible('#shp')
   if i<14:await g.screenshot(path=f'/tmp/o_{op}_{i}.png')
  assert len(set(seen))==n,(op,len(set(seen)),n)
 # 後手番・相手から指す局面・序盤のねらい
 await start('1','1');s=await S();n=s['op']['n'];assert s['me']==1 and s['sty'] and s['op']['a'];await mine();s=await S();assert len(s['mv'])==n+1-n%2,(n,len(s['mv']));t=await msg();print(t);assert s['op']['a'][1] in t;await fixed('後手');await g.screenshot(path='/tmp/o_go.png')
 # 待ったは、用意された局面より前へは戻らない
 assert await g.is_disabled('#undo');await move();s=await S();assert len(s['mv'])==n+1-n%2+2,(n,len(s['mv']));await g.tap('#undo');await mine();s2=await S();assert len(s2['mv'])==len(s['mv'])-2 and s2['op']['n']==n and await g.is_disabled('#undo')
 # 開き直しても続きから指せる。図鑑には、用意された形を数えない
 await g.reload();await g.wait_for_timeout(700);assert (await S())['op']['n']==n and s['op']['a'][1] in await msg();assert not any(v[0] for v in ((await J('shogi-zukan')) or {}).values()) or len(s['sh'])>0
 # すぐ投了したものは一覧に残らない。終わると、同じ局面と次の局面を選べる
 g0=len(await J('shogi-games') or []);await g.tap('#res');await g.tap('#rsy');await g.tap('#win');await g.wait_for_selector('#fin[open]');await g.tap('#f1');assert len(await J('shogi-games') or [])==g0
 assert await g.inner_text('#hint')=='もう一度' and await g.inner_text('#res')=='次の局面';p=(await S())['mv'][:n];await g.tap('#hint');await mine();s=await S();assert s['mv'][:n]==p and s['me']==1 and not s['over'] and s['op']['n']==n
 await g.tap('#res');await g.tap('#rsy');await g.tap('#win');await g.wait_for_selector('#fin[open]');await g.tap('#f1');await g.tap('#res');await g.wait_for_timeout(200);s=await S();assert s['mv'][:n]!=p and s['op'] and s['me']==1
 # 持ち時間つき。用意された手には時間を使っていない
 await start('2','0','2');await g.wait_for_timeout(500);s=await S();assert await g.locator('.clk').count()==2 and not any(s['tu'][:s['op']['n']]);await mine();await fixed('時計');await g.screenshot(path='/tmp/o_clk.png')
 # 6手進めて10手以上にし、相手の時間切れで終える。まとめ・一覧・見直し・復習
 await start('1','0','0');await mine()
 for _ in range(5):await move()
 n=(await S())['op']['n'];L0=await J('shogi-log')
 if not (await S())['over']:await g.tap('#res');await g.tap('#rsy')
 await g.wait_for_selector('#fin[open]',timeout=9000);t=await g.inner_text('#fin');print(t);assert '途中の局面から始めた対局は' in t and '計算に入れません' in t
 L1=await J('shogi-log');assert sum(L1['as'])==sum((L0 or {'as':[0]})['as'])+1 and L1['n']==0,L1
 assert await g.evaluate("(()=>{const d=document.getElementById('fin');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth})()");await g.screenshot(path='/tmp/o_fin.png');assert not await g.is_visible('#f4');await g.tap('#f1')
 G=await J('shogi-games');assert len(G)==g0+1 and G[0]['op']['n']==n and len(G[0]['mv'])>=n+10
 await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(200);k=await g.evaluate("document.getElementById('kiftxt').value");assert not k or f'の{n}手目の局面から開始' in k;await g.tap('#close')
 await g.tap('#rk');await g.tap('#gmb');assert '（途中から）' in await g.inner_text('#gms');await g.screenshot(path='/tmp/o_list.png');await g.tap('.gm');assert f'の{n}手目から' in await g.inner_text('#vw');await g.screenshot(path='/tmp/o_view.png')
 # 用意された局面より前から指し直すと、ふつうの指し直しになる
 assert await g.is_enabled('#b0') and await g.evaluate("[...document.querySelectorAll('#list .on')].map(b=>+b.dataset.n)[0]")==n;await g.tap('#b0')
 for _ in range(2):await g.tap('#b2')
 await g.tap('#from');await g.wait_for_timeout(200);await mine();s=await S();assert not s.get('op') and len(s['mv'])<=3 and s['me']==0,s
 # 解析では、用意された手を疑問手にしない（10手の対局をその場で解析）
 await g.tap('#rk');await g.tap('#gmb');await g.tap('.gm >> nth=-1');await g.tap('#ana');await g.wait_for_function("/棋譜解析|解析し直す/.test(document.getElementById('ana').textContent)",timeout=60000);G=await J('shogi-games');a=[x for x in G if x.get('an')];assert a and all(b['n']>=a[0]['op']['n'] for b in a[0]['an']['bad']),a and a[0]['an']['bad']
 await g.evaluate("document.getElementById('close').click()");await g.tap('#gx')
 # 復習の問題作りも、用意された手は調べない
 n=22;await g.evaluate("n=>{localStorage.removeItem('shogi-games');const x=OPENINGS.L.find(x=>x[0]&&x[1]==='相掛かり'&&x[5].split(' ').length>50);GAMES.add({d:'2026-01-01',w:1,over:'投了。あなたの負けです。',lv:0,hc:'平手',me:0,sty:'',tm:0,mv:OPENINGS.moves(x),tu:[],sh:[],ast:1,op:{k:0,a:['相掛かり','相掛かり'],n}})}",n)
 await g.tap('#rk');await g.tap('#fkb');await g.tap('#u6');await g.wait_for_selector('#u5',state='detached',timeout=120000);F=await J('shogi-fuku') or [];print('復習の問題',[len(p['mv']) for p in F]);assert (await J('shogi-games'))[0]['q']==1 and all(len(p['mv'])>=n for p in F);await g.tap('#u0')
 # ヒントモードと、ふつうの対局への影響がないこと
 await start('0','0');await g.tap('#hmb');await mine();await g.wait_for_timeout(1500);await fixed('ヒントモード');await g.screenshot(path='/tmp/o_hm.png');await g.tap('#hmb')
 await g.tap('#new');assert await g.input_value('#md')=='4';await g.select_option('#md','0');assert await g.is_visible('#hc') and not await g.is_visible('#op');await g.tap('#ok');s=await S();assert s['mv']==[] and not s.get('op') and not s['ast']
 assert not er,er;await c.close();print('途中の局面 OK')
if __name__=='__main__':
 import http.server,threading,functools,os
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0
 threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h).serve_forever,daemon=True).start()
 async def m():
  async with P() as p:
   b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(m())
