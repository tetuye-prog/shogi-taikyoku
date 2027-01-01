# ヒントモードで指した手への感想の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_kansou.py
import ui_menu
import asyncio
SIZES=((360,640),(360,740),(412,800),(360,700))
FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth})()"
async def run(b):
 er=[];c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
 I=lambda v:(int(v[1])-1)*9+9-int(v[0]);Q=lambda c:(c//9+2)*11+c%9+1;mv=lambda t:[Q(I(m[:2]))<<8|Q(I(m[2:4])) for m in t.split()]
 async def put(moves,lv=0,**x): # 手順の続きから、ヒントモードを入にして開く
  await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate("o=>{localStorage.setItem('shogi-set',JSON.stringify({hm:1,snd:0}));localStorage.setItem('shogi-v1',JSON.stringify(o))}",{'lv':lv,'sd':0,'hc':'平手','me':0,'sty':'','mv':mv(moves),'over':None,'tu':[],'el':0,'ast':0,'done':0,'sh':[],**x})
  await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(500)
  if await g.is_visible('#nws'):await g.tap('#nx')
 async def try_(m):await g.tap(f'[data-i="{I(m[:2])}"]');await g.tap(f'[data-i="{I(m[2:4])}"]')
 async def go(m):
  await try_(m)
  if await g.is_visible('#hp [data-t="y"]'):await g.tap('#hp [data-t="y"]')
 done=lambda:g.wait_for_function("(e=>!e.hidden&&e.dataset.k!=='')(document.getElementById('hk'))",timeout=15000)
 async def fit(t):
  for w,h in SIZES:
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);await g.screenshot(path=f'/tmp/k_{t}{h}.png')
   q=await g.evaluate("(()=>{const r=i=>document.getElementById(i).getBoundingClientRect(),a=r('info'),k=r('hk'),l=r('hw');return[l.height>0&&l.bottom<=a.bottom+.5,k.height>=20&&(()=>{const f=(e,n)=>{const l=parseFloat(getComputedStyle(e).lineHeight);return e.clientHeight+1>=Math.min(n*l,e.scrollHeight)&&Math.abs(e.clientHeight/l-Math.round(e.clientHeight/l))<.06};return f(document.querySelector('#hk span'),3)&&f(document.getElementById('hw'),5)})()&&k.top>=a.top-.5&&k.bottom<=r('hp').top+.5]})()");assert await g.evaluate(FIX) and all(q),(t,w,h,q)
 # 指す前は出ない。指すとすぐ出て、相手が指し、次のヒントが出ても残る
 await put('');await g.wait_for_timeout(4500);assert not await g.is_visible('#hk');await go('7776');await g.wait_for_timeout(100);assert '７六歩' in await g.inner_text('#hk')
 await done();t=await g.inner_text('#hk');print(t);assert any(w in t for w in('最善','良い手','惜しい')) and '角の動ける所が、0か所から' in t and '相手は次に' not in t,t
 await g.wait_for_function("/理由|手|形/.test(document.querySelector('#hw')?.textContent||'')&&document.querySelectorAll('#hp .cs button').length===2",timeout=9000);await g.wait_for_timeout(5000);assert await g.is_visible('#hk') and '７六歩' in await g.inner_text('#hk') and '①' in await g.inner_text('#hp');await fit('a')
 # 押すと全文。ヒントの全文と行き来できる
 await g.tap('#hk');t=await g.inner_text('#tip');assert '７六歩' in t and '絶対ではありません' in t and 'undefined' not in t,t;await g.screenshot(path='/tmp/k_tip.png');await g.tap('#tipx');await g.tap('#hint');assert '①' in await g.inner_text('#tiph');await g.tap('#tipx')
 # 待った・過去の局面では出さない。戻ると出る
 await g.tap('#open');await g.tap('#b1');assert not await g.is_visible('#hk');await g.tap('#close');await g.wait_for_timeout(200);assert await g.is_visible('#hk')
 await g.tap('#undo');await g.wait_for_timeout(200);assert not await g.is_visible('#hk') and await g.is_visible('#msg')
 # 角をただで取られる手は、取られる駒とおすすめを言う（候補が出る前に指しても働く）
 await put('7776 3334 2726 8384');await go('8855');await done();t=await g.inner_text('#hk');print(t);assert '角を取られて損' in t and 'おすすめ' in t and await g.get_attribute('#hk','data-k') in('3','4'),t;await g.wait_for_function("/その理由は/.test(document.getElementById('hk').textContent)",timeout=15000);await fit('bad')
 # 飛車を振った早い手など、続けて指しても前の感想が混ざらない。切にすると消える
 await put('');await go('2726');await g.wait_for_timeout(1600);await go('2625');await g.wait_for_timeout(150);assert '２五歩' in await g.inner_text('#hk');await done();assert '２五歩' in await g.inner_text('#hk')
 await g.tap('#hmb');assert not await g.is_visible('#hk') and await g.is_visible('#msg');await go('6978');await g.wait_for_timeout(300);assert not await g.is_visible('#hk')
 # ---- 仮の手：指しても「決定」を押すまでは進まない。点数が100点満点で出る
 S=lambda:g.evaluate("JSON.parse(localStorage.getItem('shogi-v1'))")
 pt=lambda:g.evaluate("+document.querySelector('#hk i').textContent");yes='#hp [data-t="y"]';no='#hp [data-t="n"]'
 await put('7776 3334 2726 8384');await try_('8855');await done();assert await g.is_visible(yes) and len((await S())['mv'])==4;bad=await pt();t=await g.inner_text('#hk');assert 0<=bad<60 and '／100点' in t,t;await g.wait_for_function("/その理由は/.test(document.getElementById('hk').textContent)",timeout=15000);await fit('try');await g.screenshot(path='/tmp/k_try.png')
 await g.wait_for_timeout(2500);assert len((await S())['mv'])==4 and '相手が考えて' not in await g.inner_text('#msg')
 # 全文にも点数が出る。「戻す」で元の局面に戻り、ほかの手を試せる。良い手は点が高い
 await g.tap('#hk');assert f'{bad}点' in await g.inner_text('#tiph') and '100点満点' in await g.inner_text('#tipl');await g.tap('#tipx')
 await g.tap(no);assert not await g.is_visible('#hk') and not await g.is_visible(yes) and len((await S())['mv'])==4;await try_('2625');await done();good=await pt();assert good>bad and good>=60,(good,bad)
 # 「戻す」を押さず、そのまま別の駒を動かしても試し直せる。試した駒を押すと、その駒を選び直す。同じ手の点数は変わらない
 await try_('8855');await g.wait_for_timeout(200);assert '５五角' in await g.inner_text('#hk') and await pt()==bad;await g.tap(f'[data-i="{I("55")}"]');assert not await g.is_visible(yes);await g.tap(f'[data-i="{I("66")}"]');await g.wait_for_timeout(100);assert '６六角' in await g.inner_text('#hk')
 # 待ったは仮の手だけを戻す。過去の局面を見ても、戻れば続きから。切にすると消える。開き直すと仮の手はなくなる
 await g.tap('#undo');assert len((await S())['mv'])==4 and not await g.is_visible(yes);await try_('2625');await g.tap('#open');await g.tap('#b1');assert not await g.is_visible('#hk');await g.tap('#close');await g.wait_for_timeout(200);assert await g.is_visible(yes)
 await g.reload();await g.wait_for_timeout(600);assert not await g.is_visible(yes) and len((await S())['mv'])==4
 # 決定すると相手が指す。点数は残る
 await try_('2625');await done();a=await pt();await g.tap(yes);await g.wait_for_timeout(100);assert await pt()==a and len((await S())['mv'])>=5;await g.wait_for_timeout(1800);assert len((await S())['mv'])==6 and await pt()==a and not await g.is_visible(yes)
 # 打つ手・取る手・成る手。持ち駒から選び直せる
 await put('7776 3334');await try_('8822');await g.tap('#pro button');await g.wait_for_timeout(150);assert '２二角成' in await g.inner_text('#hk') and await g.locator('#h0 [data-t="6"]').count()==1;await g.tap(yes);await g.wait_for_timeout(2500);assert len((await S())['mv'])==4
 await g.tap('#h0 [data-t="6"]');await g.tap(f'[data-i="{I("55")}"]');await g.wait_for_timeout(100);assert '５五角打' in await g.inner_text('#hk') and await g.locator('#h0 [data-t="6"]').count()==0;await g.tap(f'[data-i="{I("55")}"]');assert await g.locator('#h0 .on[data-t="6"]').count()==1;await g.tap(f'[data-i="{I("45")}"]');await g.wait_for_timeout(100);assert '４五角打' in await g.inner_text('#hk');await g.tap('#hmb');assert not await g.is_visible(yes) and len((await S())['mv'])==4
 # 投了すると仮の手は指されない。ヒントモードが切なら、すぐ指す
 await g.tap('#hmb');await try_('5958');await g.tap('#res');await g.tap('#rsy');assert len((await S())['mv'])==4 and '投了' in (await S())['over']
 assert not er,er;await c.close();print('感想 OK')
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
