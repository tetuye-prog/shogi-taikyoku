# 「読み上げと秒読み」の画面の確認。ui_test.py から呼ばれる。これだけを動かすなら python3 tests/ui_voice.py
# 確認用の環境には声が入っていないので、読ませた文を記録する偽の声に置きかえる（実際の音は確かめられない）
import ui_menu
import asyncio,json
URL='http://127.0.0.1:8123/'
FAKE="""(()=>{const V=%s;self.SAID=[];self.CUT=0;self.BEEP=0;
class U{constructor(t){this.text=t;this.volume=1}}
const s={speaking:false,pending:false,getVoices:()=>V,addEventListener(){},speak(u){if(u.text.trim())SAID.push(u.text);s.speaking=true;u.x=setTimeout(()=>{s.speaking=false;u.onend&&u.onend()},300)},cancel(){CUT++;s.speaking=false}};
Object.defineProperty(self,'speechSynthesis',{value:s});self.SpeechSynthesisUtterance=U;
const C=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){BEEP++;return C.call(this)}})()"""
JA='[{name:"net",lang:"ja-JP",localService:false},{name:"en",lang:"en-US",localService:true},{name:"Kyoko",lang:"ja_JP",localService:true}]'
FIX="(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth})()"
DFIT="(()=>{const d=document.getElementById('vop'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&[...d.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth)})()"
async def page(b,voices,er):
 c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)));await g.add_init_script(FAKE%voices);await g.goto(URL);await g.wait_for_timeout(700);return c,g
async def run(b):
 er=[];c,g=await page(b,JA,er);said=lambda:g.evaluate('SAID.splice(0)');S=lambda:g.evaluate('JSON.parse(localStorage.getItem("shogi-v1"))')
 async def start(tm='0',sd='0',hc='平手'):
  await g.tap('#new');await g.select_option('#md','0');await g.select_option('#hc',hc);await g.select_option('#sd',sd);await g.select_option('#lv','0');await g.select_option('#tm',tm);await g.tap('#ok');await g.wait_for_timeout(150)
 async def mv(a,z):await g.tap(f'[data-i="{a}"]');await g.tap(f'[data-i="{z}"]')
 async def setv(*ks):
  await g.tap('#rk');await g.tap('#vob')
  for k,v in ks:await g.tap(f'#vop [data-k="{k}"][data-v="{v}"]');assert await g.get_attribute(f'#vop [data-k="{k}"][data-v="{v}"]','aria-pressed')=='true'
 # 書きかえた対局を開き直す
 async def load(js):
  s=await S();s=await g.evaluate('([s,js])=>{const S=s;eval(js);return S}',[s,js]);await g.goto(URL+'manifest.webmanifest');await g.evaluate('s=>localStorage.setItem("shogi-v1",JSON.stringify(s))',s);await g.goto(URL);await g.wait_for_timeout(500)
 # はじめは切で、何も読まない
 await start();await mv(56,47);await g.wait_for_timeout(1500);assert not await said()
 await g.tap('#rk');assert '読み上げと秒読み：切' in await g.inner_text('#vob');await g.tap('#vob')
 for w,h in((412,800),(360,640),(360,700)):
  await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate(DFIT),(w,h)
 await g.screenshot(path='/tmp/v_set.png');assert '見つかりません' not in await g.inner_text('#vop')
 await g.tap('#vt');await g.wait_for_timeout(100);assert await said()==['先手、ナナロク、フ'];await g.tap('#vx')
 # 相手の手だけ
 await setv(('rd',1));await g.tap('#vx');await start();await said();await mv(56,47);await g.wait_for_timeout(1500);t=await said();print(t);assert len(t)==1 and t[0].startswith('後手、')
 # 両方。設定は開き直しても残る
 await setv(('rd',2));await g.tap('#vx');await g.reload();await g.wait_for_timeout(600);await start();await said();await mv(56,47);await g.wait_for_timeout(1500);t=await said();print(t);assert len(t)==2 and t[0]=='先手、'+'ナナロク、フ' and t[1].startswith('後手、')
 # 棋譜の「進む」で読み、「戻る」では読まない
 await g.tap('#open');await g.tap('#b0');await g.wait_for_timeout(400);assert not await said();await g.tap('#b2');await g.wait_for_timeout(100);assert await said()==['先手、ナナロク、フ'];await g.tap('#b2');await g.wait_for_timeout(100);assert await said()==[t[1]];await g.tap('#b1');await g.wait_for_timeout(100);assert not await said();await g.tap('#close')
 assert await g.evaluate(FIX)
 # 投了すると結果を読む。駒落ちは「下手・上手」を仮名で渡す
 await g.tap('#res');await g.tap('#rsy');await g.wait_for_timeout(150);t=await said();assert len(t)==1 and '投了。あなたの負けです' in t[0],t;await g.tap('#win');await g.wait_for_selector('#fin[open]');await g.tap('#f1')
 await start(sd='1',hc='香落ち');await g.wait_for_timeout(300);await said();await mv(24,33);await g.wait_for_timeout(1500);t=await said();print(t);assert len(t)==2 and all(x[:4] in('シタテ、','ウワテ、') for x in t)
 # 秒読み（1手10秒）：最後の5秒を数え、時間切れを読む
 await setv(('rd',0),('cd',1));await g.tap('#vx');await start(tm='3');await said();await g.wait_for_timeout(4000);assert not await said();await g.wait_for_timeout(5700);t=await said();print(t);assert t==['ゴオ','ヨン','サン','ニイ','イチ'],t
 await g.wait_for_timeout(1500);assert '時間切れ' in (await S())['over'] and not await said()
 # 切れ負け：区切りだけを知らせ、手番が変わっても同じことを繰り返さない。一時停止で止まる
 await start(tm='2');await load('S.mv=[];S.tu=[];S.el=119500');await said();await g.tap('#go');await g.wait_for_timeout(1500);t=await said();assert t==['残り1分'],t
 await mv(56,47);await g.wait_for_timeout(2500);assert not await said()
 await load('S.mv=[];S.tu=[];S.el=174500');await g.tap('#go');await g.wait_for_timeout(1400);t=await said();assert t[0]=='ゴオ',t;await g.tap('#h1 .clk');n=len(await said());await g.wait_for_timeout(1500);assert not await said()
 # 使い切ったら1手30秒：入れ替わりを知らせ、秒読みの10秒と最後の5秒を数える
 await start(tm='5');await load('S.mv=[];S.tu=[];S.el=594500');await said();await g.tap('#go');await g.wait_for_timeout(7000);t=await said();assert t==['これから1手30秒'],t
 await load('S.el=618500');await said();await g.tap('#go');await g.wait_for_timeout(2500);t=await said();assert t==['残り10秒'],t
 await load('S.el=624500');await said();await g.tap('#go');await g.wait_for_timeout(2200);t=await said();assert t and t[0]=='ゴオ',t
 # 3分切れ負けに戻す
 await start(tm='2');await load('S.mv=[];S.tu=[];S.el=174500')
 # 読み上げありの時間切れ
 await setv(('rd',1));await g.tap('#vx');await said();await g.tap('#go');await g.wait_for_timeout(6500);t=await said();print(t);assert t[-1]=='時間切れ。あなたの負けです。'
 await c.close()
 # 日本語の声がない（外部へ送る声しかない）端末：読まずに電子音で秒読みする
 c,g=await page(b,'[{name:"net",lang:"ja-JP",localService:false,default:true}]',er)
 await setv(('rd',2),('cd',1));assert '見つかりません' in await g.inner_text('#vop') and await g.evaluate(DFIT);await g.screenshot(path='/tmp/v_none.png');await g.tap('#vx');await g.tap('#snd');await start(tm='3');b0=await g.evaluate('BEEP');await g.wait_for_timeout(9700);assert await g.evaluate('BEEP')-b0==5 and not await said();await c.close()
 # 読み上げの仕組みそのものがないブラウザでも動く
 c=await b.new_context();g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)));await g.add_init_script("delete self.speechSynthesis;delete self.SpeechSynthesisUtterance;Object.defineProperty(self,'speechSynthesis',{value:undefined})");await g.goto(URL);await g.wait_for_timeout(600)
 await g.evaluate("localStorage.setItem('shogi-set',JSON.stringify({rd:2,cd:1}))");await g.reload();await g.wait_for_timeout(600);await g.click('[data-i="56"]');await g.click('[data-i="47"]');await g.wait_for_timeout(1800);assert len(json.loads(await g.evaluate('localStorage.getItem("shogi-v1")'))['mv'])==2;await c.close()
 assert not er,er;print('読み上げと秒読み OK')
if __name__=='__main__':
 import http.server,threading,functools,os
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));http.server.SimpleHTTPRequestHandler.log_message=lambda*a:0
 threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h).serve_forever,daemon=True).start()
 async def main():
  async with P() as p:
   b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
