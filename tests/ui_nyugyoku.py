# 入玉宣言の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_nyugyoku.py
import ui_menu
import asyncio,json,os
D=os.path.dirname(os.path.abspath(__file__))
FIX="(()=>{scrollTo(0,500);const r=[...document.querySelectorAll('.row button')].filter(e=>e.offsetWidth);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&r.every(e=>{const q=e.getBoundingClientRect();return q.bottom<=innerHeight&&q.right<=innerWidth&&e.scrollWidth<=e.clientWidth&&q.height<50})&&document.documentElement.scrollWidth<=innerWidth&&document.getElementById('msg').scrollHeight<=document.getElementById('msg').clientHeight+1})()"
async def run(b):
 MV=json.load(open(D+'/nyugyoku.json'))
 c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
 await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(700)
 J=lambda k='shogi-v1':g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k);msg=lambda:g.inner_text('#msg')
 async def load(mv,**o):
  s=dict(lv=0,sd=0,hc='平手',me=0,sty='棒銀',tm=0,md=0,mv=mv,over=None,tu=[],el=0,ast=0,done=0,sh=[]);s.update(o)
  await g.goto('http://127.0.0.1:8123/manifest.webmanifest');await g.evaluate('s=>localStorage.setItem("shogi-v1",s)',json.dumps(s));await g.goto('http://127.0.0.1:8123/');await g.wait_for_timeout(500)
 async def fixed(t):
  for w,h in((360,640),(412,800),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate(FIX),(t,w,h,await msg())
 async def dfit():
  for w,h in((360,640),(412,800),(360,700)):
   await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate("(()=>{const d=document.getElementById('nyu'),r=d.getBoundingClientRect(),b=document.getElementById('nyg').getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&b.bottom<=r.bottom})()"),(w,h)
 # 玉が敵陣にいない間は、ボタンを出さない
 await load(MV[:10]);assert not await g.is_visible('#ny')
 # 玉が入っても、条件がそろうまでは宣言できない
 bd=lambda n:g.evaluate('''async mv=>{const w=(await WebAssembly.instantiate(Uint8Array.from(atob(ENGINE_B64),c=>c.charCodeAt(0)),{env:{now:()=>0}})).instance.exports,b=new Int32Array(w.memory.buffer,w.buf(),128),k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;w.setpos();mv.forEach(m=>w.play(m));const chk=!!w.check();w.getpos();return NYU.count({b:[...b.slice(0,81)],h:[[...b.slice(81,89)],[...b.slice(89,97)]]},0,'平手',chk)}''',MV[:n])
 part=[n for n in range(2,len(MV),2) if (lambda x:x['king'] and not x['ok'])(await bd(n))]
 assert part
 if part:
  await load(MV[:part[-1]]);assert await g.is_visible('#ny') and '宣言' not in await msg();await fixed('条件の途中');await g.tap('#ny');await dfit();assert await g.is_disabled('#nyg');await g.screenshot(path='/tmp/ny_part.png');await g.tap('#nyx')
 # 条件がそろうと、知らせが出て宣言で勝てる。段級位・過去の対局・KIFにも残る
 await load(MV);assert '「入玉」から宣言すれば勝ち' in await msg(),await msg();await fixed('宣言できる');await g.screenshot(path='/tmp/ny_play.png')
 await g.tap('#ny');await dfit();t=await g.inner_text('#nyu');assert '宣言して勝つ' in t and 'undefined' not in t and 'NaN' not in t,t;await g.screenshot(path='/tmp/ny_dlg.png')
 await g.tap('#nyg');assert not await g.is_visible('#nyu');s=await J();assert s['over']=='入玉宣言。あなたの勝ちです。' and s['done'] and not s['ast'],s
 await g.wait_for_selector('#win[open]');await g.wait_for_timeout(900);await g.screenshot(path='/tmp/ny_win.png');await g.tap('#win');await g.wait_for_selector('#fin[open]');assert '入玉宣言' in await g.inner_text('#fin');await g.tap('#f1');assert not await g.is_visible('#ny');await fixed('宣言のあと')
 L=await J('shogi-log');assert L['n']==1 and L['lv']=={'0':[1,0,0]},L;G=await J('shogi-games');assert G[0]['w']==0 and '入玉宣言' in G[0]['over']
 await g.reload();await g.wait_for_timeout(500);assert '入玉宣言。あなたの勝ちです。' in await msg() and (await J('shogi-log'))['n']==1
 await g.tap('#open');await g.tap('#kif');await g.wait_for_timeout(200);await g.evaluate("navigator.clipboard.writeText=()=>Promise.reject();0");await g.tap('#kif');await g.wait_for_timeout(200);k=await g.input_value('#kiftxt');assert f'\n{len(MV)+1} 入玉勝ち\n' in k,k[-80:];await g.tap('#close')
 await g.tap('#rk');await g.tap('#gmb');assert '入玉勝ち' in await g.inner_text('#gms');await g.tap('.gm');assert not await g.is_visible('#ny');await g.evaluate("document.getElementById('close').click()");await g.tap('#gx')
 # 待ったで戻すと、また指せる
 await g.tap('#undo');await g.wait_for_timeout(200);s=await J();assert not s['over'] and s['ast'] and len(s['mv'])==len(MV)-2
 # 相手の条件がそろうと、相手が宣言して負けになる
 await load(MV,me=1,sd=1);await g.wait_for_timeout(300);s=await J();assert s['over']=='相手が入玉を宣言しました。あなたの負けです。' and len(s['mv'])==len(MV),s;await fixed('相手の宣言');await g.screenshot(path='/tmp/ny_lose.png');L=await J('shogi-log');assert L['n']==2 and L['lv']['0']==[1,1,0],L
 # 相手の番に開いた窓は、自分の番になると中身が変わる。相手側の玉でもボタンは出る
 await load(MV[:-1],lv=0);assert await g.is_visible('#ny');await g.tap('#ny');assert '自分の番に宣言できます' in await g.inner_text('#nyu') or 'まだ' in await g.inner_text('#nyu') or '宣言して勝つ' in await g.inner_text('#nyu')
 for _ in range(40):
  if '自分の番に' not in await g.inner_text('#nyg'):break
  await asyncio.sleep(.1)
 assert '自分の番に' not in await g.inner_text('#nyg');await g.tap('#nyx')
 # ヒントモードでも1画面に収まる
 await load(MV);await g.tap('#hmb');await g.wait_for_timeout(1500);await fixed('ヒントモード');await g.screenshot(path='/tmp/ny_hm.png');await g.tap('#hmb')
 # 持ち時間：止めている間は押せない。窓を開いたまま時間が切れると、窓は閉じる
 await load(MV,tm=1);assert await g.is_disabled('#ny');await g.tap('#go');await g.tap('#ny');await g.tap('#nyx')
 await load(MV,tm=1,el=598500);await g.tap('#go');await g.tap('#ny');await g.wait_for_timeout(2200);assert not await g.is_visible('#nyu') and '時間切れ' in await msg()
 # 500手で引き分け（同じ形を3回までにおさえるため、最後の1手だけをここで指す）
 r=await g.evaluate('''async()=>{const w=(await WebAssembly.instantiate(Uint8Array.from(atob(ENGINE_B64),c=>c.charCodeAt(0)),{env:{now:()=>0}})).instance.exports,b=new Int32Array(w.memory.buffer,w.buf(),128),o=new Int32Array(w.memory.buffer,w.out(),608),k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;w.setpos();let s=5;const R=()=>(s=s*48271%2147483647)/2147483647,mv=[],cell=x=>((x/11|0)-2)*9+x%11-1;
  while(mv.length<499){w.getpos();const B=[...b.slice(0,81)],l=[...o.slice(0,w.moves())].filter(m=>!B[cell(m&255)]&&(m>>8&255)<200&&[4,5,7].includes(B[cell(m>>8&255)]&15)&&!(m>>16)&&(mv.length&1?cell(m&255)<18:cell(m&255)>=63));if(!l.length)throw Error('止まった '+mv.length);const m=l[R()*l.length|0];w.play(m);mv.push(m);if(w.repeat())throw Error('千日手')}return mv}''')
 await load(r[:498]);assert not (await J())['over'];m=r[498];cell=lambda x:(x//11-2)*9+x%11-1;await g.tap(f'#bd [data-i="{cell(m>>8&255)}"]');await g.tap(f'#bd [data-i="{cell(m&255)}"]')
 for _ in range(60):
  if (await J())['over']:break
  await asyncio.sleep(.1)
 s=await J();assert s['over']=='500手で決着がつかず、持将棋で引き分けです。' and len(s['mv'])==500,s['over'];assert (await J('shogi-games'))[0]['w']==2;await g.wait_for_selector('#fin[open]');assert '引き分け' in await g.inner_text('#fin');await g.screenshot(path='/tmp/ny_draw.png');await g.tap('#f1')
 # 終盤の寄せ合いと、ふつうの始まりでは出ない
 await g.tap('#new');await g.select_option('#md','1');await g.tap('#ok');await g.wait_for_timeout(300);assert not await g.is_visible('#ny')
 assert not er,er;await c.close();print('入玉宣言 OK')
if __name__=='__main__':
 import http.server,threading,functools
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=D+'/../docs');h.log_message=lambda*a:0
 threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h).serve_forever,daemon=True).start()
 async def m():
  async with P() as p:
   b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(m())
