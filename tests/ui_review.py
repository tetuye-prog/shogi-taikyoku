# 「間違えた手の復習」の画面の確認。ui_test.py から呼ばれる。これだけを動かすなら python3 tests/ui_review.py
import asyncio,json
# コンピューター同士で作った対局。87手目（あなたの番）に7手の詰みがあるのに、別の手を指している
MV=[23376,6693,25947,9498,29030,11576,29543,12090,23367,8994,22862,12604,18267,13375,24661,7463,21834,16202,27466,10033,84532,8740,13386,14917,20549,51536,23377,13632,17722,12605,51519,7733,19014,7208,17968,13642,12348,6694,15430,6951,17994,9274,81716,10292,18996,86107,20827,10549,52520,10033,52050,51527,21053,14909,52307,52048,26472,15679,23375,12581,13375,13631,53051,53040,15167,86117,52821,9777,85809,12337,16187,52784,80688,9520,52808,53052,87345,12337,53019,52774,18492,6436,72486,12582,53031,9777,51497,12604,75558,52785,52808]
URL='http://127.0.0.1:8123/'
async def run(g):
 S=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-v1"))');F=lambda:g.evaluate('FUKU.load()');msg=lambda:g.inner_text('#msg');fuk=lambda:g.inner_text('#fuk')
 bad=lambda t:'undefined' in t or 'NaN' in t or 'null' in t
 async def away(js,*a):
  await g.goto(URL+'manifest.webmanifest');await g.evaluate(js,*a);await g.goto(URL);await g.wait_for_timeout(600)
 async def dfit(tag):
  for w,h in((412,800),(360,640),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80)
   assert await g.evaluate("(()=>{const d=document.getElementById('fuk'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&[...d.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth)})()"),(tag,w,h)
  await g.screenshot(path=f'/tmp/f_{tag}.png')
 # 解いている画面が1画面に収まり、文字が切れない
 async def qfit(tag):
  for w,h in((412,800),(360,640),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80)
   q=await g.evaluate("(()=>{scrollTo(0,500);const m=document.getElementById('msg'),r=document.getElementById('qr').getBoundingClientRect(),q=document.getElementById('qh');return[scrollY===0,document.documentElement.scrollHeight<=innerHeight,document.documentElement.scrollWidth<=innerWidth,r.bottom<=innerHeight&&r.height>0,m.scrollHeight<=m.clientHeight+1,q.scrollWidth<=q.clientWidth,[...document.querySelectorAll('#qr button')].every(b=>b.scrollWidth<=b.clientWidth)]})()")
   print('次の一手',tag,w,h,q);assert all(q),(tag,await msg())
   if h==640:await g.screenshot(path=f'/tmp/f_{tag}.png')
 async def mv(m,me=0):
  f=m>>8&255;c=lambda s:(s//11-2)*9+s%11-1
  await g.tap(f'#h0 [data-t="{f-200}"]' if f>=200 else f'#bd [data-i="{c(f)}"]');await g.tap(f'#bd [data-i="{c(m&255)}"]')
  if await g.is_visible('#pro'):await g.tap('#pro button:%s-child'%('first' if m>>16&1 else 'last'))
 done=lambda:g.wait_for_selector('#qr [data-q="next"].go',timeout=60000)
 async def why():
  await g.tap('#qr [data-q="why"]');await g.wait_for_function("!/調べています/.test(document.getElementById('tipt').textContent)",timeout=60000);t=await g.inner_text('#tip');assert len(t)>30 and not bad(t),t;print('理由',t.replace('\n',' '));await g.tap('#tipx')
 # ---- まだ対局がないとき
 await away("['shogi-games','shogi-fuku','shogi-v1'].forEach(k=>localStorage.removeItem(k))")
 await g.tap('#rk');assert '間違えた手の復習'==await g.inner_text('#fkb');await g.tap('#fkb');t=await fuk();assert 'まだ対局がありません' in t and not bad(t);await dfit('none');await g.tap('#u0')
 # ---- 終わった対局から：「この対局を復習」で問題ができる。中止しても困らない
 s=await S();s.update(mv=MV[:90],lv=3,me=0,sd=0,hc='平手',tm=0,over=None,done=0,ast=0,sh=[],tu=[]);await away("v=>localStorage.setItem('shogi-v1',v)",json.dumps(s))
 await g.tap('#res');await g.tap('#res');await g.wait_for_selector('#fin[open]',timeout=8000);assert await g.is_visible('#f4') and await g.evaluate("(()=>{const d=document.getElementById('fin');return d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth&&document.getElementById('f4').scrollWidth<=document.getElementById('f4').clientWidth})()");await g.screenshot(path='/tmp/f_fin.png')
 await g.tap('#f4');await g.wait_for_timeout(1500);assert '問題を作っています' in await fuk();await dfit('make');await g.tap('#u5');assert await F()==[] and '1局あります' in await fuk() and not (await g.evaluate('GAMES.load()[0].q'))
 await g.tap('#u6');await g.wait_for_selector('#u1',timeout=120000);t=await fuk();print(t);assert not bad(t) and 'できました' in t and 'すべて調べ終えて' in t;await dfit('made')
 a=await F();assert 1<=len(a)<=4 and all(p['mv']==MV[:len(p['mv'])] and p['x']==MV[len(p['mv'])]!=p['m'] and len(p['mv'])%2==0 for p in a) and await g.evaluate('GAMES.load()[0].q')==1
 k=[p for p in a if p['k']];assert len(k)==1 and len(k[0]['mv'])==86,a;k=k[0]
 # ---- 指しかけの対局（持ち時間つき）をよけて解く。戻ると元のまま
 await g.tap('#u0');await g.tap('#new');await g.select_option('#md','0');await g.select_option('#sd','0');await g.select_option('#hc','平手');await g.select_option('#lv','0');await g.select_option('#tm','1');await g.tap('#ok');await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(1500);live=await S();assert len(live['mv'])==2
 if await g.evaluate("document.getElementById('hmb').getAttribute('aria-pressed')")=='false':await g.tap('#hmb') # ヒントモードが入でも、問題の答えは出ない
 await g.evaluate("k=>localStorage.setItem('shogi-fuku',JSON.stringify([k]))",k)
 await g.tap('#new');await g.select_option('#md','3');assert '今日の分は1問' in await g.inner_text('#m2') and not await g.is_visible('#lv');await g.tap('#ok');await g.tap('#u1');await g.wait_for_timeout(300)
 assert '詰みを逃しました' in await msg() and not await g.is_visible('#hp') and not await g.is_visible('.row') and not await g.is_visible('header') and not await g.is_visible('#paus');await qfit('mate')
 await g.wait_for_timeout(1500);assert not await g.is_visible('#hp') and await g.locator('#bd g[pointer-events=none]').count()==0
 await mv(k['x']);await g.wait_for_function("/もう一度|早く|損です/.test(document.getElementById('msg').textContent)",timeout=40000);print(await msg());assert '実戦と同じ手' in await msg();await qfit('wrong');p=(await F())[0];assert p['t']==1 and p['o']==0 and p['l']==0
 await mv(k['m']);await done();assert '正解です' in await msg(),await msg();assert (await F())[0]['t']==1;await qfit('ok');await why();q=await S();assert q['mv']==live['mv'] and q['tm']==1 and not q['over']
 await g.tap('#qr [data-q="next"]');t=await fuk();assert '1問のうち0問' in t and '間違えた1問をもう一度' in t and '次は' in t and not bad(t);await dfit('res')
 # 間違えた分をもう一度。1回で正解しても、同じ日には進まない
 nx=(await F())[0]['nx'];await g.tap('#u3');await g.wait_for_timeout(200);await mv(k['m']);await done();p=(await F())[0];assert p['l']==0 and p['nx']==nx and p['o']==1;await g.tap('#qr [data-q="end"]');assert '1問のうち1問' in await fuk();await g.tap('#u0')
 assert (await S())['mv']==live['mv'] and await g.is_visible('#paus') and await g.is_visible('header') and await g.is_visible('.row');await g.tap('#go');await g.wait_for_timeout(1500);assert await g.is_visible('#hp') and await g.locator('#list button').count()==2;await g.tap('#hmb')
 # ---- 形勢を損ねた局面：最善手でなくても、同じくらい良い手なら正解。後手・駒落ちでも同じ。あとで解く・答えを見る・消す
 today=await g.evaluate("(()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,0)).join('-')})()")
 I=lambda v:(int(v[1])-1)*9+9-int(v[0]);Q=lambda c:(c//9+2)*11+c%9+1;M=lambda a,b:Q(I(a))<<8|Q(I(b))
 # ▲７六歩△３四歩▲２二角成に、△同銀と取り返す。取らないと角損
 b0={'d':today,'lv':0,'hc':'平手','s':0,'v':-900,'k':0,'l':0,'nx':today,'t':0,'o':0};L=[{**b0,'id':'5-3','me':1,'mv':[M('77','76'),M('33','34'),M('88','22')|65536],'x':M('93','94'),'m':M('31','22'),'pv':[M('31','22')]}]
 # 初手。▲７六歩を最善としておき、▲２六歩を指す
 L.append({**b0,'id':'4-0','me':0,'mv':[],'x':M('99','98'),'m':M('77','76'),'pv':[M('77','76')]})
 # 二枚落ちの下手（上手が先に指す）
 L.append({**b0,'id':'3-1','hc':'二枚落ち','me':0,'mv':[M('71','62')],'x':M('99','98'),'m':M('77','76'),'pv':[M('77','76')]})
 # こわれた問題（指せない手）は飛ばして消える
 L.append({**b0,'id':'2-0','me':0,'mv':[],'x':M('99','98'),'m':M('11','12'),'pv':[M('11','12')]})
 await g.evaluate("k=>localStorage.setItem('shogi-fuku',JSON.stringify(k))",L);await g.tap('#rk');assert '（今日 4問）' in await g.inner_text('#fkb');await g.tap('#fkb');await g.tap('#u1');await g.wait_for_timeout(300)
 assert '△の番です' in await msg() and '1／4' in await g.inner_text('#qh');await qfit('gote')
 await mv(M('93','94'));await g.wait_for_function("/もう一度|早く|損です/.test(document.getElementById('msg').textContent)",timeout=20000);print(await msg());await qfit('gote_x')
 await mv(M('31','22'));await done();await why();await g.tap('#qr [data-q="next"]')
 await mv(M('27','26'));await done();t=await msg();print(t);assert '２六歩も良い手です' in t and '７六歩' in t and '次は' in t;p=[x for x in await F() if x['id']=='4-0'][0];assert p['l']==1 and p['nx']>today;await qfit('alt');await g.tap('#qr [data-q="next"]')
 await g.tap('#qr [data-q="ans"]');await done();assert '答えは▲７六歩' in await msg();await why();await g.tap('#qr [data-q="del"]');assert len(await F())==4;await g.tap('#qr [data-q="del"]');t=await fuk();print(t);assert '3問のうち1問' in t and '間違えた1問' in t and sorted(x['id'] for x in await F())==['4-0','5-3']
 await g.tap('#u2');await g.tap('#qr [data-q="next"]');await g.tap('#qr [data-q="next"]');t=await fuk();assert '1回で正解しました' not in t and all(x['t']==1 for x in await F());await g.tap('#u0')
 # 解いている途中で開き直しても、指しかけの対局に戻る。広い画面でも崩れない
 await g.tap('#rk');await g.tap('#fkb');await g.tap('#u2');await g.set_viewport_size({'width':1100,'height':800});await g.wait_for_timeout(200);assert not await g.is_visible('#rec') and await g.is_visible('#qr');await g.screenshot(path='/tmp/f_wide.png');await g.set_viewport_size({'width':360,'height':700});await g.reload();await g.wait_for_timeout(700);assert (await S())['mv']==live['mv'] and not await g.is_visible('#qr')
 await g.evaluate("localStorage.setItem('shogi-fuku','{oops')");await g.tap('#rk');await g.tap('#fkb');assert not bad(await fuk());await g.tap('#u0');print('間違えた手の復習 OK')
if __name__=='__main__':
 import http.server,threading,functools,os
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));http.server.SimpleHTTPRequestHandler.log_message=lambda*a:0
 threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h).serve_forever,daemon=True).start()
 async def main():
  async with P() as p:
   b=await p.chromium.launch();c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.set_default_timeout(8000);await g.goto(URL);await g.wait_for_timeout(900);await run(g);print('エラー',er);assert not er;await b.close()
 asyncio.run(main())
