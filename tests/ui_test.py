# 画面の通し確認（要: playwright と chromium）: python3 tests/ui_test.py
# 旧保存の読み込み、戦型の抽選、終盤モード、KIF、画面の固定を確かめる
import ui_menu
import asyncio,http.server,threading,functools
from playwright.async_api import async_playwright as P
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0
s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()

import asyncio

FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth})()"
async def main():
 async with P() as p:
  b=await p.chromium.launch();er=[]
  c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.on('dialog',lambda d:0)
  await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(900);msg=lambda:g.inner_text('#msg')
  S=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-v1"))')
  # ---- 更新のお知らせ：初めての人には出ず、前から使っている人には更新後の最初の1回だけ出る
  ver=int(__import__('re').search(r"shogi-(\d+)",open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../docs/sw.js')).read())[1])
  N=await g.evaluate('NEWS');assert N[0]['v']==ver,'news.js の先頭の v を sw.js の CACHE の番号とそろえ、今回の変更点を書く';assert all(a['v']>b['v'] for a,b in zip(N,N[1:])) and all(n['d'] and 1<=len(n['t'])<=4 for n in N)
  seen_v=lambda:g.evaluate('localStorage.getItem("shogi-news")')
  assert not await g.is_visible('#nws') and await seen_v()==str(ver)
  for v,want in((None,[n for n in N if n['v']>5]),(ver-1,N[:1])):
   await g.evaluate('v=>v==null?localStorage.removeItem("shogi-news"):localStorage.setItem("shogi-news",v)',v);await g.reload();await g.wait_for_timeout(900)
   assert await g.is_visible('#nws') and await g.locator('#nws h3').count()==len(want) and want[0]['t'][0] in await g.inner_text('#nws')
   for w,h in((412,800),(360,640),(360,700)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate("(()=>{const d=document.getElementById('nws'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()")
   await g.screenshot(path=f'/tmp/n_{v}.png');await g.tap('#nx');assert not await g.is_visible('#nws');await g.wait_for_timeout(100);assert await seen_v()==str(ver)
   await g.reload();await g.wait_for_timeout(900);assert not await g.is_visible('#nws')
  await g.tap('#rk');await g.tap('#nwb');assert await g.locator('#nws h3').count()==len(N) and not await g.is_visible('#sta');await g.tap('#nx');print('お知らせ OK')
  # old-format save still loads
  await g.evaluate('localStorage.setItem("shogi-v1",JSON.stringify({lv:2,sd:0,st:2,hc:"平手",me:0,sty:2,mv:[],over:null}))');await g.reload();await g.wait_for_timeout(700)
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(2000);print('old save',len((await S())['mv']))
  seen=[]
  for i in range(27):
   await g.tap('#new');await g.tap('#ok');seen.append((await S())['sty'])
  print('distinct in first 25:',len(set(seen[:25])),seen[:4])
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);await g.tap('#res');await g.tap('#rsy');await g.tap('#win');await g.wait_for_selector('#fin[open]');await g.tap('#f1');print(await msg())
  await g.tap('#new');await g.select_option('#hc','角落ち');await g.tap('#ok');await g.wait_for_timeout(1500);print('角落ち',(await S())['sty'],await msg())
  await g.tap('#new');await g.select_option('#md','1');await g.screenshot(path='/tmp/y1.png');await g.tap('#ok');await g.wait_for_timeout(500);print(await msg());await g.screenshot(path='/tmp/y2.png')
  # 勝利の画面が出て、どの大きさでもはみ出さず、押すと閉じる
  async def cheer(tag):
   await g.wait_for_selector('#win[open]',timeout=3000);await g.wait_for_timeout(900)
   for w,h in((412,800),(360,640),(360,700)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("['wk','wt','ws','wn'].every(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})"),tag
   await g.screenshot(path=f'/tmp/w_{tag}.png');await g.tap('#win');assert not await g.is_visible('#win')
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
   if '勝ち' in await msg(): await cheer('end')
   return await msg()
  for i in range(4):
   print((await S())['sn'],await solve(),await g.inner_text('#hint'),await g.inner_text('#res'))
   if i==0:
    await g.screenshot(path='/tmp/y3.png');await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(300);print(await g.input_value('#kiftxt'));await g.tap('#close')
    await g.tap('#hint');await g.wait_for_timeout(300);print('retry',len((await S())['mv']),await solve())
   await g.tap('#res');await g.wait_for_timeout(400)
  # ---- 持ち時間
  clk=lambda i:g.inner_text('#h%d .clk span'%i)
  sec=lambda s:int(s[:-1]) if '秒' in s else int(s.split(':')[0])*60+int(s.split(':')[1])
  async def fixed(tag):
   for w,h in((360,640),(360,700),(412,800)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(100)
    ok=await g.evaluate(FIX);print('固定',tag,w,h,ok);assert ok
   await g.set_viewport_size({'width':360,'height':700})
  async def start(tm,lv='1'):
   await g.tap('#new');await g.select_option('#md','0');await g.select_option('#hc','平手');await g.select_option('#sd','0');await g.select_option('#lv',lv);await g.select_option('#tm',tm);await g.screenshot(path=f'/tmp/c_dlg{tm}.png');await g.set_viewport_size({'width':360,'height':640});assert await g.evaluate("(()=>{const d=document.getElementById('dlg');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth})()"),'対局設定がはみ出す';await g.screenshot(path=f'/tmp/c_dlgs{tm}.png');await g.set_viewport_size({'width':360,'height':700});await g.tap('#ok')
  # 保存を書き換えて開き直す（閉じるときの自動保存に上書きされないよう、別ページを経由する）
  async def load(js):
   s=await S();await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate('([s,f])=>{const v=JSON.parse(s);new Function("S",f)(v);localStorage.setItem("shogi-v1",JSON.stringify(v))}',[__import__('json').dumps(s),js]);await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(500)
  await start('2');await g.wait_for_timeout(2300);a=sec(await clk(0));assert 176<=a<=178,a;assert await clk(1)=='3:00'
  await g.screenshot(path='/tmp/c_play.png');await fixed('時計')
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);s=await S();assert len(s['mv'])==2 and len(s['tu'])==2 and s['tu'][0]>2000,s;print('消費時間',s['tu'])
  # 時計を押すと止まり、再開すると続きから減る
  await g.tap('#h0 .clk');assert await g.is_visible('#paus');a=await clk(0);await g.wait_for_timeout(1800);assert await clk(0)==a;await g.screenshot(path='/tmp/c_pause.png');await fixed('一時停止')
  assert await g.is_disabled('#undo') and await g.is_disabled('#hint')
  await g.tap('#go');await g.wait_for_timeout(1500);assert sec(await clk(0))<sec(a)
  # 開き直しても残り時間が変わらず、止まった状態で始まる
  await g.reload();await g.wait_for_timeout(1500);b1=await clk(0);assert await g.is_visible('#paus') and sec(a)-4<=sec(b1)<sec(a),(a,b1);await g.wait_for_timeout(1200);assert await clk(0)==b1
  # 画面を閉じる（非表示になる）と止まる
  await g.tap('#go');assert not await g.is_visible('#paus');await g.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));delete document.hidden");assert await g.is_visible('#paus');await g.tap('#go')
  # 端末の眠りなどで時計が飛んでも、その分は数えない
  a=await clk(0);await g.evaluate("(()=>{const n=performance.now.bind(performance);performance.now=()=>n()+6e5})()");await g.wait_for_timeout(500);assert await g.is_visible('#paus') and sec(a)-sec(await clk(0))<=1;await g.tap('#go')
  # 相手が考えている途中の一時停止と再開
  await g.tap('[data-i="60"]');await g.tap('[data-i="51"]');await g.tap('#h1 .clk');await g.wait_for_timeout(1500);assert len((await S())['mv'])==3;await g.tap('#go');await g.wait_for_timeout(1500);assert len((await S())['mv'])==4
  await g.tap('#hint');await g.wait_for_timeout(1300);assert 'ヒント' in await g.inner_text('#tiph');await g.screenshot(path='/tmp/c_hint.png');await g.tap('#tipx')
  # 待ったで時計もその時点へ戻る
  await g.tap('#undo');s=await S();assert len(s['mv'])==len(s['tu'])==2,s
  await g.wait_for_timeout(300)
  # 時間切れ
  await load('S.tu[0]=178500;S.el=0');assert await clk(0)=='0:02',await clk(0);await g.tap('#go');await g.wait_for_timeout(300);await g.screenshot(path='/tmp/c_low.png');await g.wait_for_timeout(1700);print(await msg());assert '時間切れ。あなたの負け' in await msg()
  await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(200);k=await g.input_value('#kiftxt');print(k);assert '切れ負け\n' in k.split('手数')[1] and '( 2:58/00:02:58)' in k;await g.tap('#from');await g.wait_for_timeout(300);assert not (await S())['over'];await g.tap('#undo') if await g.is_enabled('#undo') else None
  # 残りが少ない相手（最強）も時間内に指す
  await start('2','5');await load('S.mv=[];S.tu=[];S.el=0');await g.tap('#go');await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(7500);assert len((await S())['mv'])==2
  await load('S.tu[1]=177000');await g.tap('#go');n=2
  for x,y in((60,51),(61,52),(62,53),(54,45),(55,46)):
   await g.tap(f'[data-i="{x}"]');await g.tap(f'[data-i="{y}"]');await g.wait_for_timeout(600);s=await S();print('秒に追われた相手',s['tu'][-1],s['over'])
   if s['over'] or len(s['mv'])!=n+2: break
   n+=2
  assert n>=6 and not s['over']
  # 相手の時間切れ
  await load('const k=S.tu.length-1;S.mv.pop();S.tu.pop();S.tu[1]+=1e6');await g.tap('#go');await g.wait_for_timeout(500);print(await msg());assert '相手の時間切れ。あなたの勝ち' in await msg();await cheer('clock')
  await g.wait_for_selector('#fin[open]');await g.tap('#f1')
  # 1手10秒：最強でも10秒以内に指し、自分の番ごとに10秒へ戻る
  await start('3','5');await g.wait_for_timeout(1200);assert await clk(0) in('8秒','9秒');await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(8000);s=await S();assert len(s['mv'])==2 and s['tu'][1]<9000,s
  await g.wait_for_timeout(10500);print(await msg());assert 'あなたの負け' in await msg()
  # 1手30秒：30秒から始まる
  await start('4');await g.wait_for_timeout(1200);assert await clk(0) in('28秒','29秒') and await clk(1)=='30秒'
  # 10分＋30秒：使い切っても負けにならず、1手30秒に変わる。指すと次の手はまた30秒から。相手もその中で指す
  await start('5','5');assert await clk(1)=='10:00';await load('S.mv=[];S.tu=[];S.el=598500');assert await clk(0)=='0:02';await g.tap('#go');await g.wait_for_timeout(3200);a=await clk(0);print('秒読みに入る',a);assert a in('28秒','29秒') and not (await S())['over'];await g.screenshot(path='/tmp/c_byo.png');await fixed('秒読み')
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(7500);s=await S();assert len(s['mv'])==2 and s['tu'][0]>598500 and (await clk(0)).endswith('秒') and 22<=int((await clk(0))[:-1])<=30,(s,await clk(0))
  await load('S.tu[1]=700000');assert await clk(1)=='30秒';await g.tap('#go');await g.tap('[data-i="60"]');await g.tap('[data-i="51"]');await g.wait_for_timeout(7500);s=await S();print('秒読みの相手',s['tu']);assert len(s['mv'])==4 and s['tu'][3]<9000
  await g.reload();await g.wait_for_timeout(900);assert '秒' in await clk(0) and await g.is_visible('#paus')
  await load('S.el=28800');assert await clk(0)=='2秒' and 'low' in await g.get_attribute('#h0 .clk span','class');await g.screenshot(path='/tmp/c_byolow.png');await g.tap('#go');await g.wait_for_timeout(1700);assert '時間切れ。あなたの負け' in await msg() and await clk(0)=='0秒'
  await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(200);assert '持ち時間：10分（切れたら1手30秒）\n' in await g.input_value('#kiftxt');await g.tap('#from');await g.wait_for_timeout(300)
  # 5分＋5秒加算：指すたびに5秒増える。待ったで戻る。途中の局面の用意された手には加算しない
  await start('7');await g.wait_for_timeout(1000);await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);a=await clk(0),await clk(1);print('加算',a);assert 301<=sec(a[0])<=304 and 302<=sec(a[1])<=305;await fixed('加算');await g.tap('#undo');assert 298<=sec(await clk(0))<=300 and await clk(1)=='5:00'
  await g.tap('#new');await g.select_option('#md','4');await g.select_option('#sd','0');await g.select_option('#tm','7');await g.tap('#ok');await g.wait_for_timeout(300);assert 299<=sec(await clk(0))<=300 and await clk(1) in('5:00','4:59')
  # 持ち時間の説明：どの種類でも、文が変わって設定が1画面に収まる
  await g.tap('#new');await g.select_option('#md','0');sn=set()
  for v in'1234567':
   await g.select_option('#tm',v);sn.add(await g.inner_text('#tmn'))
   for w,hh in((412,800),(360,640)):
    await g.set_viewport_size({'width':w,'height':hh});await g.wait_for_timeout(60);assert await g.evaluate("(()=>{const d=document.getElementById('dlg');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth})()"),(v,w)
   await g.screenshot(path=f'/tmp/c_tm{v}.png')
  assert len(sn)==6,sn;await g.set_viewport_size({'width':360,'height':700});await g.tap('#no');print('持ち時間 OK')
  await start('0');assert await g.locator('.clk').count()==0
  # ---- 成績と段級位
  LOG=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-log"))')
  async def setlog(js):
   await g.evaluate('v=>localStorage.setItem("shogi-log",JSON.stringify(v))',js)
  async def shot(n):
   await g.wait_for_timeout(1300);await g.screenshot(path=f'/tmp/r_{n}.png')
  async def dfit(i):
   for w,h in((360,640),(412,800),(360,700)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80)
    assert await g.evaluate("i=>{const d=document.getElementById(i),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&(i!=='fin'||d.scrollHeight<=d.clientHeight)}",i),(i,w,h)
  L0=await LOG();print('ここまでの記録',L0);assert L0['n']==1 and L0['lv']['5']==[1,0,0] and not L0['end'],L0 # 10手未満の投了と時間切れ負けは残らない
  await g.evaluate('localStorage.removeItem("shogi-log")');await g.reload();await g.wait_for_timeout(500)
  await g.tap('#rk');assert 'まだ記録がありません' in await g.inner_text('#sta');await dfit('sta');await g.screenshot(path='/tmp/r_empty.png');await g.tap('#stx')
  # 相手の番のまま、相手の時間をなくして勝つ
  async def win_clock(ex='',new=True):
   if new:await start('2')
   await load("S.mv=[];S.tu=[];S.el=0");await g.tap('#go');await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);await load("S.mv.pop();S.tu.pop();S.el=1e6;"+ex);await g.tap('#go');await g.wait_for_timeout(300);assert '相手の時間切れ' in await msg(),await msg()
  await win_clock();r=await LOG();assert r['n']==1 and r['r']>340 and r['lv']=={'1':[1,0,0]} and len(r['sty'])==1,r
  await cheer('win');await shot('win');assert await g.is_visible('#fin');t=await g.inner_text('#fin');print(t);assert 'あなたの勝ち' in t and '点' in t and '昇級' not in t;await dfit('fin')
  await g.tap('#f1');assert not await g.is_visible('#fin');await fixed('終局後')
  # 終わった対局の途中から指し直してをもう一度終えても、二重には数えない
  n0=(await LOG())['n'];await g.tap('#open');await g.tap('#b0');await g.tap('#from');await g.wait_for_timeout(300);s=await S();assert s['done']==1 and not s['over'] and s['mv']==[]
  await win_clock(new=False);assert (await LOG())['n']==n0;await cheer('again');await shot('again');assert not await g.is_visible('#fin')
  # 昇級
  await setlog({**r,'r':445,'k':0,'best':0});await win_clock();r=await LOG();assert r['k']>=1 and r['run']==2,r;await g.wait_for_selector('#win[open]');await g.wait_for_selector('#fin[open]',timeout=7000);await shot('up');t=await g.inner_text('#fin');assert '昇級しました' in t and '9級' in t,t;assert await g.inner_text('#rkn')=='9級';await dfit('fin')
  await g.tap('#f3');assert await g.is_visible('#sta') and not await g.is_visible('#fin');await g.tap('#sta summary');await dfit('sta');await g.screenshot(path='/tmp/r_sta.png');await g.evaluate("document.getElementById('sta').scrollTop=1e4");await g.wait_for_timeout(100);await g.screenshot(path='/tmp/r_sta2.png');assert await g.evaluate("(()=>{const r=document.getElementById('stx').getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight})()")
  # 演出を切ると出ない。設定は開き直しても残る
  await g.tap('#fx');await g.tap('#stx');await g.tap('#snd');await g.reload();await g.wait_for_timeout(600);assert '切' in await g.inner_text('#snd');await g.tap('#snd')
  await win_clock();await shot('nofx');assert not await g.is_visible('#win') and not await g.is_visible('#fin') and (await LOG())['n']==r['n']+1
  await g.tap('#rk');await g.tap('#fx');await g.tap('#stx')
  # ヒントを使った対局は別に数え、点は動かない
  r=await LOG();await start('0');await g.tap('#hint');await g.wait_for_timeout(300);assert (await S())['ast']==1;await g.wait_for_timeout(5000);await g.tap('#tipx')
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500)
  # 10手以上進んだ局面を作り、投了する
  seq=await g.evaluate("(async()=>{const s=JSON.parse(localStorage.getItem('shogi-v1'));return s.mv})()");assert len(seq)==2
  async def rook(): # 決まった手順（▲７六歩△３四歩のあと、互いに飛車を往復）で10手の局面を作る
   q=lambda c:(c//9+2)*11+c%9+1;mv=[q(a)<<8|q(b) for a,b in((56,47),(24,33))+((70,69),(10,11),(69,70),(11,10))*2]
   print('進める前の手数',len((await S())['mv']));await load(f"S.mv={mv};S.tu=[];S.over=null");assert len(await g.query_selector_all('#list button'))==10
  await rook();print('手数',len((await S())['mv']));await g.tap('#res');await g.tap('#rsy');q=await LOG();assert q['as'][1]==r['as'][1]+1 and q['r']==r['r'] and q['n']==r['n'],q
  await g.tap('#win');await shot('ast');assert '計算に入れません' in await g.inner_text('#fin');await dfit('fin')
  # もう一局は同じ条件で始まり、記録もまっさらから
  await g.tap('#f2');await g.wait_for_timeout(300);s=await S();assert s['mv']==[] and s['lv']==1 and not s['ast'] and not s['done'];await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);await rook()
  await g.tap('#res');await g.tap('#rsy');q2=await LOG();assert q2['n']==q['n']+1 and q2['r']<q['r'] and q2['run']==0 and q2['lv']['1'][1]==1,q2;await g.tap('#win');await shot('lose');assert not await g.is_visible('#win');print(await g.inner_text('#fin'));await g.tap('#f1')
  # いちばん多い表示：長い戦型名と昇段でも、まとめが1画面に収まる
  await setlog({**q2,'r':1435,'k':9,'best':9,'n':50});await win_clock("S.lv=5;S.sty='四間飛車・美濃囲い'");await cheer('dan');await shot('dan');t=await g.inner_text('#fin');assert '昇段しました' in t and '初段' in t,t;await dfit('fin');await g.tap('#f1')
  # ---- おまかせと、間の強さ
  assert await g.evaluate("[...document.querySelector('#lv').options].map(o=>o.value).join()")=='a,0,6,1,7,2,8,3,9,4,10,5'
  opt=lambda:g.evaluate("document.querySelector('#lv').options[0].text")
  await setlog({'r':340,'k':0,'n':20});await g.tap('#new');assert '1 入門' in await opt();await g.tap('#no')
  await setlog({'r':900,'k':5,'n':20});await start('0','a');s=await S();assert s['lv']==7 and s['au']==1 and '初級＋' in await g.inner_text('#h1'),s
  await g.tap('#new');assert await g.input_value('#lv')=='a' and '初級＋' in await opt();await g.screenshot(path='/tmp/a_dlg.png')
  await g.select_option('#hc','二枚落ち');t=await opt();assert '4 上級' in t,t;await g.select_option('#sd','2');assert '段級位に合わせる' in await opt();await g.tap('#no')
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1800);assert len((await S())['mv'])==2
  # 勝って点が上がると、まとめで知らせ、「もう一局」で次の強さになる
  await start('2','a');await setlog({'r':1000,'k':6,'n':20});await win_clock('S.lv=7;S.au=1',new=False);await cheer('au');await g.wait_for_selector('#fin[open]');await shot('au');t=await g.inner_text('#fin');print(t);assert '次の相手は「3 中級」に上がります' in t;await dfit('fin')
  await g.tap('#f2');await g.wait_for_timeout(300);s=await S();assert s['lv']==2 and s['au']==1 and s['mv']==[],s;await g.screenshot(path='/tmp/a_clk.png');await fixed('おまかせ')
  await start('2','7');await g.wait_for_timeout(300);await g.screenshot(path='/tmp/a_plus.png');assert await g.evaluate("[...document.querySelectorAll('.clk')].every(e=>e.scrollWidth<=e.clientWidth)")
  await g.tap('#rk');t=await g.inner_text('#sta');assert '初級＋' in t and '入門＋' not in t;await dfit('sta');await g.screenshot(path='/tmp/a_sta.png');await g.tap('#stx')
  # 自分で強さを選ぶと、おまかせは外れる。終盤の寄せ合いでもおまかせが使える
  await start('0','6');s=await S();assert s['lv']==6 and not s['au']
  await setlog({'r':1500,'k':10,'n':20});await g.tap('#new');await g.select_option('#md','1');await g.select_option('#lv','a');await g.tap('#ok');await g.wait_for_timeout(300);s=await S();assert s['md']==1 and s['lv']==9,s
  # 壊れた記録でも開ける
  await g.evaluate("localStorage.setItem('shogi-log','{oops')");await g.reload();await g.wait_for_timeout(500);await g.tap('#rk');assert '10級' in await g.inner_text('#sta');await g.tap('#stx')
  # ---- 囲い・戦法の知らせと図鑑。古い保存（sh なし）に続けて指しても働く
  ZU=lambda:g.evaluate("JSON.parse(localStorage.getItem('shogi-zukan')||'{}')")
  I=lambda v:(int(v[1])-1)*9+9-int(v[0]);Q=lambda c:(c//9+2)*11+c%9+1
  def seq2(own): # 自分の手のあいだに、相手の金の往復をはさむ
   o=[]
   for j,m in enumerate(own.split()):o+=[Q(I(m[:2]))<<8|Q(I(m[2:]))]+[Q(80-I(x[:2]))<<8|Q(80-I(x[2:])) for x in('4849' if j%2 else '4948',)]
   return o
  await g.evaluate("localStorage.removeItem('shogi-zukan')");await start('0','0')
  await g.tap('[data-i="70"]');await g.tap('[data-i="66"]');await g.wait_for_timeout(350);assert await g.is_visible('#shp') and '四間飛車' in await g.inner_text('#shp') and '初めて' in await g.inner_text('#shp')
  await g.screenshot(path='/tmp/s_sen.png')
  for w,h in((360,640),(412,800),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate(FIX) and await g.evaluate("(()=>{const e=document.getElementById('shp');return e.scrollWidth<=e.clientWidth})()")
  await g.wait_for_timeout(3500);assert not await g.is_visible('#shp') and (await ZU())['四間飛車'][:2]==[1,0]
  # 待ったをして同じ形を組み直しても、1局に1回しか数えない
  await g.tap('#undo');await g.wait_for_timeout(200);await g.tap('[data-i="70"]');await g.tap('[data-i="66"]');await g.wait_for_timeout(300);assert not await g.is_visible('#shp');await g.wait_for_timeout(1500);assert (await ZU())['四間飛車'][0]==1
  await load(f"S.mv={seq2('2868 5948 4838 3828')};delete S.sh;S.ast=0")
  await g.tap(f'[data-i="{I("39")}"]');await g.tap(f'[data-i="{I("38")}"]');await g.wait_for_timeout(300);t=await g.inner_text('#shp');assert '片美濃囲い' in t or '四間飛車' in t,t
  await g.wait_for_timeout(1700);await g.screenshot(path='/tmp/s_kak.png');await g.wait_for_timeout(2500);z=await ZU();assert z['片美濃囲い'][0]==1,z
  # 相手の形も知らせて数える。いちばん長い名前でもはみ出さない
  await load(f"S.mv={seq2('2868 7776 6766 5948 4838 3828 3938 6958 4746 7978 7867 6756')};S.sh=[]")
  await g.tap(f'[data-i="{I("56")}"]');await g.tap(f'[data-i="{I("47")}"]')
  for _ in range(40):
   if 'ダイヤモンド美濃' in await g.inner_text('#shp'):break
   await g.wait_for_timeout(100)
  assert await g.evaluate("(()=>{const e=document.querySelector('#shp b'),r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&e.textContent==='ダイヤモンド美濃'})()");await g.wait_for_timeout(400);await g.screenshot(path='/tmp/s_dia.png');await g.wait_for_timeout(2500)
  # 終局のまとめ
  await win_clock("S.sh=[['ダイヤモンド美濃',0,20],['ゴキゲン中飛車',0,9],['割り打ちの銀',0,30],['ふんどしの桂',0,31],['角の両取り',0,32],['垂れ歩',0,33],['たたきの歩',1,34]]");await cheer('shape');await shot('shape');assert 'あなたの形：ゴキゲン中飛車・ダイヤモンド美濃' in await g.inner_text('#fin');assert '指した手筋：ふんどしの桂・割り打ちの銀・角の両取り\n' in await g.inner_text('#fin');await dfit('fin');await g.tap('#f1')
  # 図鑑：一覧、組み方の手順、知らせの入・切
  await g.tap('#rk');await g.screenshot(path='/tmp/s_sta.png');await g.tap('#zkb');assert not await g.is_visible('#sta') and await g.locator('.zg button').count()==await g.evaluate('SHAPES.L.length');await dfit('zuk');await g.screenshot(path='/tmp/s_zuk.png')
  for i in range(await g.evaluate('SHAPES.L.length')):
   await g.evaluate("i=>document.querySelector(`[data-z='${i}']`).click()",i);te=await g.evaluate('i=>SHAPES.L[i].k===2',i);t=await g.inner_text('#zuk');assert ('手筋の手' if te else '完成した形') in t and ('−' not in t)
   assert not te or await g.locator('#zd svg rect[fill="#fff3c4"]').count()>0
   if i in(4,28,35,37,40,43,47,51,55,58):await g.screenshot(path=f'/tmp/s_z{i}.png');await dfit('zuk')
   await g.tap('#z0');assert '始まりの形' in await g.inner_text('#zuk')
   for k in range(await g.evaluate('i=>SHAPES.L[i].d.length',i)):
    await g.tap('#z2');t=await g.inner_text('#zuk');assert 'undefined' not in t and 'NaN' not in t,t
    if i==37 and k==9:print(t);await g.screenshot(path='/tmp/s_step.png')
   assert (te or '完成した形' in await g.inner_text('#zuk')) and await g.is_disabled('#z2');await g.tap('#z1');await g.tap('#zb')
  await g.tap('#shs');await g.tap('#zx');await g.reload();await g.wait_for_timeout(500);n=(await ZU())['四間飛車'][0];await start('0','0');await g.tap('[data-i="70"]');await g.tap('[data-i="66"]');await g.wait_for_timeout(300);assert not await g.is_visible('#shp') and (await ZU())['四間飛車'][0]==n+1
  await g.tap('#rk');await g.tap('#zkb');await g.tap('#shs');assert '入' in await g.inner_text('#shs');await g.tap('#zx')
  await g.evaluate("localStorage.setItem('shogi-zukan','{oops')");await g.tap('#rk');await g.tap('#zkb');assert '0／' in await g.inner_text('#zuk');await g.tap('#zx');print('図鑑 OK')
  # ---- ヒントモード：自分の番のたびに、候補・理由・進行がいつも出る
  async def coached(tag,wait=9000):
   await g.wait_for_function("document.querySelector('#hw')&&!/調べて/.test(document.querySelector('#hw').textContent)",timeout=wait)
   t=await g.inner_text('#hp');assert '①' in t and 'このあと：' not in t and '玉のそばの金銀は' in t and 'undefined' not in t and 'NaN' not in t,t;await g.screenshot(path=f'/tmp/h_{tag}.png');return t
  async def hfit(tag):
   for w,h in((360,640),(360,740),(412,800),(360,700)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(100)
    if h==640:await g.screenshot(path=f'/tmp/h_{tag}640.png')
    q=await g.evaluate("(()=>{const a=document.getElementById('info').getBoundingClientRect(),l=document.getElementById('hw').getBoundingClientRect();return[l.bottom<=a.bottom+.5,document.getElementById('bd').getBoundingClientRect().width,[...document.querySelectorAll('#hp button,.row button,.dai .clk')].every(e=>e.scrollWidth<=e.clientWidth)]})()")
    print('ヒントモード',tag,w,h,await g.evaluate(FIX),q);assert await g.evaluate(FIX) and q[0] and q[2]
  await start('0','0');await g.tap('#hmb');assert '段級位には入りません' in await msg();print(await coached('a'));assert '②' in await g.inner_text('#hp') and (await S())['ast']==1;await hfit('a')
  await g.tap('#hp [data-c="1"]');await g.wait_for_timeout(5000);print(await coached('b'));await g.tap('#hint');t=await g.inner_text('#tip');print(t);assert '②' in t and '①' in t;await g.screenshot(path='/tmp/h_tip.png');await g.tap('#tipx')
  # 調べている途中でも指せる。相手の番にも、つぎを探している間も消えない（指した手との照らし合わせが出る）。待ったでも出し直す
  await g.tap('[data-i="56"]');await g.evaluate("self.LOG=[];self.IV=setInterval(()=>LOG.push([0,!document.getElementById('hp').hidden&&!!document.querySelector('#hp .cs')]),15)")
  await g.tap('[data-i="47"]');await g.wait_for_timeout(1200);assert len((await S())['mv'])==0 and await g.is_visible('#hp [data-t="y"]');await hfit('try');await g.tap('#hp [data-t="y"]');await g.wait_for_timeout(150);t=await g.inner_text('#hp');assert await g.is_visible('#hp') and ('おすすめどおり' in t or 'おすすめの①は' in t),t;await hfit('past');await g.screenshot(path='/tmp/h_past.png');await g.wait_for_timeout(2600);assert len((await S())['mv'])==2 and await g.is_visible('#hp')
  L=await g.evaluate("(clearInterval(IV),LOG)");print('途切れ',[x for x in L if not x[1]][:3],len(L));assert all(x[1] for x in L) and len(L)>50
  await g.tap('[data-i="61"]');await g.tap('[data-i="52"]');await g.tap('#hp [data-t="y"]');await g.wait_for_timeout(1700);assert len((await S())['mv'])==4;await coached('c')
  await g.tap('#undo');await g.wait_for_timeout(100);assert len((await S())['mv'])==2;await coached('d')
  # 過去の局面では出さず、戻ると出る。開き直しても入のまま
  await g.tap('#open');await g.tap('#b1');assert not await g.is_visible('#hp');await g.tap('#close');await g.wait_for_timeout(300);assert await g.is_visible('#hp')
  await g.reload();await g.wait_for_timeout(500);await coached('e');assert '入' in await g.inner_text('#hmb')
  # 持ち時間つき：一時停止しても出たまま
  await start('3','0');await coached('clk');await hfit('clk');await g.tap('#h0 .clk');assert await g.is_visible('#hp') and '①' in await g.inner_text('#hp');await g.screenshot(path='/tmp/h_pause.png');await g.tap('#go');await coached('clk2')
  # 終盤の寄せ合い：詰みの手順が出る
  await g.tap('#new');await g.select_option('#md','1');await g.select_option('#ln','5');await g.tap('#ok');t=await coached('end',20000);print(t);assert '勝ち' in t and '詰みます' in t;await hfit('end')
  # 後手番
  await g.tap('#new');await g.select_option('#md','0');await g.select_option('#sd','1');await g.tap('#ok');await g.wait_for_timeout(1500);await coached('gote')
  await g.tap('#hmb');assert not await g.is_visible('#hp') and await g.inner_text('#hint')=='ヒント';await g.wait_for_timeout(300);assert await g.evaluate(FIX);print('ヒントモード OK')
  # ---- 過去の対局：自動で残り、見直し・解析・残す・指し直し・削除ができる。指しかけの対局は変わらない
  GM=lambda:g.evaluate("GAMES.load()");cnt=lambda:g.locator('#gms .gm').count();rows=lambda:g.locator('#list button').count()
  async def opn():
   await g.tap('#rk');await g.tap('#gmb');assert await g.is_visible('#gms') and not await g.is_visible('#sta')
  assert all(len(x['mv'])>=1 and x['over'] for x in await GM());assert not any(x['w']==1 and len(x['mv'])<10 and '詰み' not in x['over'] for x in await GM())
  await setlog({'r':340,'k':0,'n':0});await start('0','0');await g.evaluate("localStorage.removeItem('shogi-games')");await opn();assert 'まだ対局がありません' in await g.inner_text('#gms');await dfit('gms');await g.tap('#gx')
  # 投了・時間切れ勝ち・10手以上でやめた対局が残り、すぐやめた対局は残らない
  await rook();await g.tap('#res');await g.tap('#rsy');await g.wait_for_selector('#fin[open]');await g.tap('#f1');a=await GM();assert len(a)==1 and a[0]['w']==1 and len(a[0]['mv'])==10 and a[0]['d'] and a[0]['id']==(await S())['gid'],a
  # 終わった対局を解析すると、結果も一緒に残る
  await g.tap('#open');await g.tap('#ana');await g.wait_for_function("GAMES.load()[0].an",timeout=20000);await g.tap('#close')
  await win_clock();await cheer('gm');await g.wait_for_selector('#fin[open]');await g.tap('#f1');assert [x['w'] for x in await GM()]==[0,1]
  await start('0','1');await rook();await start('2','2');assert [x['w'] for x in await GM()]==[3,0,1];await start('2','2');assert len(await GM())==3
  # 持ち時間つきの対局の途中で、過去の対局を見る
  await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1800);live=await S();assert len(live['mv'])==2
  await opn();assert await cnt()==3;await dfit('gms');await g.screenshot(path='/tmp/g_list.png')
  await g.tap('#gmf [data-f="1"]');assert await cnt()==1;await g.tap('#gmf [data-f="3"]');assert await cnt()==0 and 'あてはまる' in await g.inner_text('#gms');await g.tap('#gmf [data-f="0"]')
  await g.locator('.gm').nth(2).tap();assert not await g.is_visible('#gms') and await rows()==10 and await g.is_visible('#vw') and not await g.is_visible('#paus') and await g.is_visible('#ares');await g.screenshot(path='/tmp/g_view.png')
  for w,h in((360,640),(412,800),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate("scrollY===0&&document.documentElement.scrollWidth<=innerWidth&&document.getElementById('rec').getBoundingClientRect().bottom<=innerHeight&&document.getElementById('rec').scrollWidth<=document.getElementById('rec').clientWidth"),(w,h)
   if h==640:await g.screenshot(path='/tmp/g_view640.png')
  for k in range(10):await g.tap('#b2')
  assert await g.is_disabled('#b2') and await g.is_enabled('#b1')
  await g.tap('#vf');assert (await GM())[2]['f']==1;await g.evaluate("document.getElementById('rec').scrollTop=170");await g.screenshot(path='/tmp/g_view2.png');await g.tap('#kif');await g.wait_for_timeout(200);k=await g.input_value('#kiftxt');assert '投了' in k and '10 ' in k,k
  await g.evaluate("document.getElementById('rec').scrollTop=0")
  q=await S();assert q['mv']==live['mv'] and q['tu']==live['tu'] and not q['over'],q
  await g.tap('#close');assert await g.is_visible('#gms') and '★' in await g.inner_text('#gms');await g.tap('#gx');assert await g.is_visible('#paus');await g.tap('#go');await g.wait_for_timeout(300);assert (await S())['mv']==live['mv'] and await rows()==2;await fixed('見直したあと')
  # 解析し直す。途中で閉じても、前の結果は残る
  await opn();await g.locator('.gm').nth(2).tap();assert '解析し直す' in await g.inner_text('#ana');await g.tap('#ana');await g.wait_for_timeout(700);await g.tap('#close');assert (await GM())[2]['an'];await g.locator('.gm').nth(0).tap();assert not await g.is_visible('#ares') and '途中' in await g.inner_text('#vw')
  await g.tap('#ana');await g.wait_for_function("GAMES.load()[0].an",timeout=20000);await g.wait_for_timeout(200);await g.tap('#close')
  # 見ている途中で開き直しても、指しかけの対局に戻る
  await g.locator('.gm').nth(1).tap();await g.reload();await g.wait_for_timeout(700);assert (await S())['mv']==live['mv'] and await rows()==2 and not await g.is_visible('#vw')
  # 途中の局面から指す：指しかけがあるので2回押し。元の対局は変わらず、段級位にも入らない
  await opn();await g.locator('.gm').nth(2).tap()
  for k in range(4):await g.tap('#b2')
  await g.tap('#from');assert (await S())['mv']==live['mv'] and '今の対局をやめる'==await g.inner_text('#from') and await g.evaluate("document.getElementById('from').offsetHeight")<=46;await g.screenshot(path='/tmp/g_from.png');await g.tap('#from');await g.wait_for_timeout(300);s=await S();assert s['ast']==1 and s['done']==1 and s['mv']==a[0]['mv'][:4] and not s['over'],s;assert not await g.is_visible('#vw') and await g.inner_text('#from')=='ここから指す' and len(await GM())==3
  await g.tap('[data-i="60"]');await g.tap('[data-i="51"]');await g.wait_for_timeout(1500);assert len((await S())['mv'])==6 and len((await GM())[2]['mv'])==10;await fixed('指し直し')
  # 見ている途中に「成績」「新しい対局」を押しても、指しかけに戻ってから開く（広い画面）
  await opn();await g.locator('.gm').nth(1).tap();await g.set_viewport_size({'width':1100,'height':800});await g.wait_for_timeout(100);assert await g.is_visible('#close') and await g.is_disabled('#undo') and await g.is_disabled('#res') and await g.is_disabled('#hint');await g.screenshot(path='/tmp/g_wide.png');await g.tap('#new');assert not await g.is_visible('#vw') and await rows()==6;await g.tap('#no');assert not await g.is_visible('#close');await g.set_viewport_size({'width':360,'height':700})
  # 消す：2回押しで、その1局だけ
  await opn();await g.locator('.gm').nth(1).tap();await g.tap('#vd');assert len(await GM())==3 and '本当に' in await g.inner_text('#vd');await g.tap('#vd');assert await g.is_visible('#gms') and await cnt()==2 and [x['w'] for x in await GM()]==[3,1];await g.tap('#gx');assert len((await S())['mv'])==6
  # ヒントモード中に見ても、候補は出ず、戻ると出る
  await g.tap('#hmb');await g.wait_for_timeout(200);await opn();await g.locator('.gm').nth(1).tap();assert not await g.is_visible('#hp');await g.wait_for_timeout(1500);assert not await g.is_visible('#hp');await g.tap('#close');await g.tap('#gx');await g.wait_for_timeout(1500);assert await g.is_visible('#hp');await g.tap('#hmb')
  # 更新前に終わっていた1局も、成績の日付で一覧に入る。二度は入らない
  await setlog({'r':340,'k':0,'n':1,'g':[{'d':'2026-01-02','w':1,'lv':0,'ply':10,'sty':'棒銀'}]});await load(f"S.mv={a[0]['mv']};S.tu=[];S.sty='棒銀';S.lv=0;S.over='まで10手で投了。あなたの負けです。';S.done=1;delete S.gid");await g.wait_for_timeout(300);z=await GM();assert len(z)==3 and z[0]['d']=='2026-01-02' and z[0]['w']==1,z[0];await g.reload();await g.wait_for_timeout(500);assert len(await GM())==3
  # 終盤の寄せ合いは残らない。200局入っていても開ける。壊れた保存でも開ける
  await g.tap('#new');await g.select_option('#md','1');await g.tap('#ok');await g.wait_for_timeout(200);assert len(await GM())==3
  await g.evaluate("(()=>{const x=GAMES.load()[0];localStorage.setItem('shogi-games',JSON.stringify(Array.from({length:200},(_,i)=>({...x,id:i+1,sty:'四間飛車・美濃囲い',hc:'二枚落ち',f:i%2}))))})()");await opn();assert await cnt()==200;await dfit('gms');await g.evaluate("document.getElementById('gms').scrollTop=3000");await g.wait_for_timeout(100);await g.screenshot(path='/tmp/g_200.png');await g.locator('.gm').nth(50).tap();await g.screenshot(path='/tmp/g_long.png');await g.tap('#close');assert await g.evaluate("document.getElementById('gms').scrollTop")>2000;await g.tap('#gx')
  await g.evaluate("localStorage.setItem('shogi-games','{oops')");await opn();assert await cnt()==0;await g.tap('#gx');print('過去の対局 OK')
  # ---- 詰将棋の早解き：全問を練習の画面で解ける。早解きは時間・3回のまちがい・途中でやめるで終わり、記録が残る。指しかけの対局は変わらない
  await start('0','0');await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);live=await S()
  TS=lambda:g.evaluate("JSON.parse(localStorage.getItem('shogi-tsume')||'null')")
  async def topen():
   await g.tap('#new');await g.select_option('#md','2');assert not await g.is_visible('#lv') and await g.inner_text('#ok')=='進む';await g.screenshot(path='/tmp/t_dlg.png');await g.tap('#ok');assert await g.is_visible('#tsi') and not await g.is_visible('#dlg')
  async def tfit(tag):
   for w,h in((360,640),(412,800),(360,700)):
    await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80)
    q=await g.evaluate("(()=>{const d=document.getElementById('tsm'),r=d.getBoundingClientRect(),t=document.getElementById('tr').getBoundingClientRect(),m=document.getElementById('tm2'),p=!document.getElementById('tsp').hidden;return[d.scrollWidth<=d.clientWidth,r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,!p||d.scrollHeight<=d.clientHeight&&t.bottom<=innerHeight&&m.scrollHeight<=m.clientHeight,[...d.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth),document.getElementById('tb').getBoundingClientRect().width|0]})()")
    if h==640:await g.screenshot(path=f'/tmp/t_{tag}640.png')
    print('詰将棋',tag,w,h,q);assert all(q[:4])
  # いま出ている問題を、盤と持ち駒から探す（画面の内側の変数には触らない）
  FIND='''()=>{const n=+document.getElementById('tq').textContent[0],b=JSON.parse(localStorage.getItem('shogi-bag'))['tsu'+n],i=b.at(-1);return[i,TSUME.parse(TSUME.L[i])]}'''
  async def tmove(m,skip=False):
   f=m>>8&255;c=lambda s:(s//11-2)*9+s%11-1
   await g.tap(f'#th [data-t="{f-200}"]' if f>=200 else f'#tb [data-i="{c(f)}"]');await g.tap(f'#tb [data-i="{c(m&255)}"]')
   if await g.is_visible('#tpro'):await g.tap('#tpro button:%s-child'%('first' if m>>16&1 else 'last'))
  async def tsolve(z):
   for k in range(0,z['n'],2):
    await g.wait_for_function("document.querySelector('#tr [data-a=skip]')?.disabled===false||document.querySelector('#tr [data-a=ans]')?.disabled===false");await tmove(z['line'][k])
  await topen();assert '自己最高' not in await g.inner_text('#tsi');await tfit('top');await g.screenshot(path='/tmp/t_top.png')
  for n in(1,3,5,7):
   await g.tap(f'#tsi [data-n="{n}"]');await tfit(f'n{n}')
   for k in range(6):
    i,z=await g.evaluate(FIND);assert z['n']==n
    if k==1: # 王手でない手は戻され、正解以外の王手では進まない。答えも最後まで見られる
     for _ in range(n):
      if await g.is_disabled('#tr [data-a="ans"]'):break
      await g.tap('#tr [data-a="ans"]');await g.wait_for_timeout(450);t=await g.inner_text('#tm2');assert '答えは▲' in t and 'undefined' not in t,t
     assert 'これで詰み' in await g.inner_text('#tm2');await tfit(f'ans{n}');await g.tap('#tr [data-a="zero"]')
    await tsolve(z);assert '詰みました' in await g.inner_text('#tm2'),(i,await g.inner_text('#tm2'))
    if k==0:await g.screenshot(path=f'/tmp/t_end{n}.png')
    await g.tap('#tr [data-a="next"]')
   await g.tap('#te')
  # 早解き：正解とまちがい
  await g.tap('#t1');assert await g.inner_text('#tt') in('3:00','2:59');miss=[]
  for k in range(7):
   i,z=await g.evaluate(FIND);assert z['n']==(1 if k<4 else 3);await tsolve(z)
   if k==5:await g.wait_for_timeout(60);await g.screenshot(path='/tmp/t_ok.png')
   await g.wait_for_timeout(700);assert await g.inner_text('#tn')==f'{k+1}問'
  await tfit('rush');await g.screenshot(path='/tmp/t_rush.png')
  # 画面を隠すと止まり、盤も隠れる
  await g.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));delete document.hidden");assert await g.is_visible('#tz');a=await g.inner_text('#tt');await g.wait_for_timeout(1500);assert await g.inner_text('#tt')==a;await g.tap('#tg');assert not await g.is_visible('#tz')
  for k in range(3):
   i,z=await g.evaluate(FIND);miss.append(i);await g.tap('#tr [data-a="skip"]');await g.wait_for_timeout(120);assert '正解は' in await g.inner_text('#tf')
   if k==1:await g.screenshot(path='/tmp/t_no.png');await tfit('no')
   await g.wait_for_timeout(1500)
  t=await g.inner_text('#tsi');print(t);assert '3回まちがえました' in t and '7問' in t and '自己最高を更新' in t and '3問を見直す' in t;await tfit('res');await g.screenshot(path='/tmp/t_res.png');r=await TS();assert r['n']==1 and r['best']==7 and r['last']==[7] and r['d'],r
  await g.tap('#t2')
  for k,i in enumerate(miss):
   z=await g.evaluate('i=>TSUME.parse(TSUME.L[i])',i);assert await g.inner_text('#tn')==f'{k+1}／3'
   if k==0: # わざと違う手
    m=await g.evaluate('''async i=>{const z=TSUME.parse(TSUME.L[i]),w=(await WebAssembly.instantiate(Uint8Array.from(atob(ENGINE_B64),c=>c.charCodeAt(0)),{env:{now:()=>performance.now()}})).instance.exports,b=new Int32Array(w.memory.buffer,w.buf(),128),o=new Int32Array(w.memory.buffer,w.out(),608);b.set(z.b);w.setpos();const l=[...o.slice(0,w.moves())],r=[0,0];for(const m of l){if((m&65535)===(z.line[0]&65535))continue;b.set(z.b);w.setpos();w.play(m);r[w.check()?1:0]=m}return r}''',i)
    if m[0]:await tmove(m[0]);assert '王手になっていません' in await g.inner_text('#tm2')
    if m[1]:await tmove(m[1]);assert '正解の手ではありません' in await g.inner_text('#tm2')
   await tsolve(z);await g.wait_for_timeout(100);await g.tap('#tr [data-a="next"]')
  assert await g.is_visible('#tsi') and '自己最高 7問' in await g.inner_text('#tsi')
  # 時間切れと、途中でやめる
  await g.tap('#t1');await g.evaluate("(()=>{let n=performance.now.bind(performance),x=0;performance.now=()=>n()+x;self.IV=setInterval(()=>x+=2500,100)})()");await g.wait_for_function("/時間になりました/.test(document.getElementById('tsi').textContent)",timeout=15000);await g.evaluate('clearInterval(IV)');r=await TS();assert r['n']==2 and r['best']==7 and r['last']==[7,0],r
  await g.tap('#t1');i,z=await g.evaluate(FIND);await tsolve(z);await g.wait_for_timeout(700);await g.keyboard.press('Escape');assert 'ここまでの結果' in await g.inner_text('#tsi') and (await TS())['last']==[7,0,1]
  await g.tap('#t9');assert not await g.is_visible('#tsm') and (await S())['mv']==live['mv'];await fixed('詰将棋のあと')
  await g.tap('#rk');assert '詰将棋の早解き（最高 7問）' in await g.inner_text('#sta');await g.tap('#tsb');assert await g.is_visible('#tsi');await g.tap('#t9')
  await g.evaluate("localStorage.setItem('shogi-tsume','{oops')");await topen();await g.tap('#t9');print('詰将棋の早解き OK')
  # ---- 投了
  await __import__('ui_toryo').run(b)
  # ---- ヒントモードで指した手への感想
  await __import__('ui_kansou').run(b)
  # ---- 手筋の知らせと図鑑
  await __import__('ui_tesuji').run(b)
  await __import__('ui_waza').run(b)
  # ---- 間違えた手の復習
  await __import__('ui_review').run(g)
  # ---- 読み上げと秒読み
  await __import__('ui_voice').run(b)
  # ---- 途中の局面から始める対局
  await __import__('ui_openings').run(b)
  # ---- 入玉宣言
  await __import__('ui_nyugyoku').run(b)
  # ---- 今日の3つ
  await __import__('ui_hibi').run(b)
  # ---- 棋譜の読み込みと自動再生
  await __import__('ui_kifu').run(b)
  # ---- 段級位の推移と、記録の書き出し・読み込み
  await __import__('ui_backup').run(b)
  await start('0')
  await fixed('時計なし')
  print('エラー',er);assert not er;await b.close()
asyncio.run(main())
