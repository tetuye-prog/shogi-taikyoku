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
 async def go(m):await g.tap(f'[data-i="{I(m[:2])}"]');await g.tap(f'[data-i="{I(m[2:4])}"]')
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
 assert not er,er;await c.close();print('感想 OK')
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
