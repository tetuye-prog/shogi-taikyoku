# 段級位の推移と、記録の書き出し・読み込みの画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_backup.py
import ui_menu
import asyncio,json
SIZES=((360,640),(412,800),(360,700));U='http://127.0.0.1:8123/'
async def run(b):
 er=[]
 async def page(store={},init=''):
  c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True,timezone_id='Asia/Tokyo',accept_downloads=True);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
  if init:await g.add_init_script(init)
  await g.goto(U+'manifest.webmanifest');await g.evaluate('o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}',store);await g.goto(U);await g.wait_for_timeout(700)
  if await g.is_visible('#nws'):await g.tap('#nx')
  return g
 J=lambda g,k:g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k);txt=lambda g,i='bku':g.inner_text('#'+i)
 async def fit(g,i='bku'):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("i=>{const d=document.getElementById(i),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&[...d.querySelectorAll('button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.offsetHeight>=44)}",i),(w,h,i)
 async def open_(g):await g.tap('#rk');await g.tap('#bkb');assert await g.is_visible('#bku') and not await g.is_visible('#sta')
 async def pick(g,t,name='k.txt'):await g.set_input_files('#bfi',{'name':name,'mimeType':'text/plain','buffer':t.encode()});await g.wait_for_timeout(500)
 async def reloaded(g,t):await g.wait_for_selector('#bku .say');assert t in await txt(g),await txt(g)
 # ---- 推移：記録がなければ出ない。1局では案内だけ。前の版の記録からも線が出る
 g=await page();await g.tap('#rk');assert '段級位の推移' not in await txt(g,'sta');await g.tap('#stx')
 async def log(n,strip=False):
  await g.evaluate("""([n,strip])=>{const L=RECORD.fix();for(let i=0;i<n;i++)RECORD.add(L,{w:[0,0,1,0,2,0,1][i%7],lv:[0,6,1,7,2][Math.min(4,i/9|0)],hc:'平手',me:0,sty:'棒銀',tm:0,ply:80,ast:0,d:new Date(Date.UTC(2026,10,1+i)).toISOString().slice(0,10)});if(strip)delete L.h;RECORD.store(L)}""",[n,strip])
 await log(1);await g.tap('#rk');assert '2局たまると' in await txt(g,'sta') and not await g.locator('#rg').count();await g.tap('#stx')
 await log(12,True);await g.tap('#rk');assert await g.locator('#rg').count()==1 and not await g.locator('[data-tr]').count();await fit(g,'sta');await g.locator('#rg').scroll_into_view_if_needed();await g.screenshot(path='/tmp/b_few.png');await g.tap('#stx')
 await log(60);await g.tap('#rk');await fit(g,'sta');await g.locator('#rgt').scroll_into_view_if_needed();last=await g.inner_text('#rgt');assert '2026年12月30日' in last and '点' in last,last;await g.screenshot(path='/tmp/b_graph.png')
 r=await g.locator('#rg').bounding_box();await g.touchscreen.tap(r['x']+r['width']*.14,r['y']+60);a=await g.inner_text('#rgt');assert '2026年12月1日' in a,a
 y=await g.evaluate("document.getElementById('sta').scrollTop");await g.tap('[data-tr="0"]');assert abs(await g.evaluate("document.getElementById('sta').scrollTop")-y)<3 and await g.get_attribute('[data-tr="0"]','aria-pressed')=='true';await g.touchscreen.tap(r['x']+r['width']*.14,r['y']+60);assert '2026年11月1日' in await g.inner_text('#rgt');await fit(g,'sta');await g.screenshot(path='/tmp/b_all.png');await g.tap('[data-tr="30"]');await g.tap('#stx')
 # ---- 書き出し：本物の対局・復習の問題・指しかけの対局を入れて、ファイルに出す
 await g.evaluate("""()=>{const x=OPENINGS.L[0],m=OPENINGS.moves(x);for(const n of[12,14])GAMES.add({d:'2026-12-20',w:0,over:'投了。あなたの勝ちです。',lv:2,hc:'平手',me:0,sty:'棒銀',tm:0,mv:m.slice(0,n),tu:[],sh:[],ast:0});
  FUKU.add([{id:'5-4',d:'2026-12-20',lv:2,hc:'平手',me:0,mv:m.slice(0,4),x:m[4],m:m[4],s:100,v:-300,pv:m.slice(4,6),k:0}]);HIBI.hit('2026-12-20',{g:1});SHAPES.add(0,0,'2026-12-20');TSUME.add(6,'2026-12-20')}""")
 await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(2500);v1=await J(g,'shogi-v1');assert len(v1['mv'])==2
 await open_(g);assert 'まだ書き出していません' in await txt(g) and '60局' in await txt(g) and '取り消し' not in await txt(g);await fit(g);await g.screenshot(path='/tmp/b_out.png')
 async with g.expect_download() as d:await g.tap('[data-b="d"]')
 d=await d.value;f=open(await d.path(),encoding='utf8').read();assert d.suggested_filename.startswith('shogi-kiroku-20') and d.suggested_filename.endswith('.txt');o=json.loads(f);assert o['app']=='shogi-taikyoku' and len(o['data']['shogi-games'])==2 and o['data']['shogi-v1']['mv']==v1['mv']
 assert '前回の書き出し' in await txt(g) and '書き出しました' in await txt(g);await fit(g)
 # ---- 使えないファイルは断り、何も変えない
 for t,w in(('{oops','読めませんでした'),('{"a":1}','このアプリの記録のファイルではありません'),(f[:-30],'読めませんでした')):await pick(g,t);assert w in await txt(g)
 await g.tap('[data-b="x"]');assert (await J(g,'shogi-v1'))['mv']==v1['mv'] and await g.evaluate('RECORD.load().n')==60
 # ---- 新しい端末で置きかえると、全部もどる。指しかけの対局も続きから指せる
 h=await page();await open_(h);await pick(h,f);t=await txt(h);assert '読み込む前の確認' in t and '60局' in t and '0局' in t,t;await fit(h);await h.screenshot(path='/tmp/b_cmp.png')
 await h.tap('[data-b="b"]');assert '記録の書き出し' in await txt(h);await pick(h,f);await h.tap('[data-b="o"]');assert '本当に置きかえる' in await txt(h) and await h.evaluate('RECORD.load().n')==0;await h.tap('[data-b="o"]');await reloaded(h,'置きかえました');await fit(h);await h.evaluate("document.getElementById('bku').scrollTop=9999");await h.screenshot(path='/tmp/b_done.png')
 for k in('shogi-log','shogi-games','shogi-fuku','shogi-zukan','shogi-hibi','shogi-tsume','shogi-waza'):assert await J(h,k)==await J(g,k),k
 await h.tap('[data-b="x"]');assert (await J(h,'shogi-v1'))['mv']==v1['mv'];await h.tap('[data-i="60"]');await h.tap('[data-i="51"]');await h.wait_for_timeout(2500);assert len((await J(h,'shogi-v1'))['mv'])==4
 # 読み込む前に戻す
 await open_(h);await h.tap('[data-b="u"]');await h.tap('[data-b="u"]');await reloaded(h,'読み込む前の状態');assert await h.evaluate('[RECORD.load().n,GAMES.load().length]')==[0,0] and '取り消し' not in await txt(h)
 # ---- 合わせる：この端末の設定と指しかけは残る。指せない手の入った対局や、怪しい文字は入らない
 o['data']['shogi-games'].append({**o['data']['shogi-games'][0],'id':777,'mv':[5,6,7]});o['data']['shogi-games'][0]['sty']='<img src=x onerror=alert(1)>';o['data']['shogi-v1']['mv']=[1,2,3];o['data']['shogi-set']={'snd':0}
 mine=await J(h,'shogi-v1');await pick(h,json.dumps(o));await h.tap('[data-b="m"]');await reloaded(h,'合わせました');assert await h.evaluate('[RECORD.load().n,GAMES.load().length,FUKU.load().length]')==[60,2,1] and (await J(h,'shogi-v1'))['mv']==mine['mv'];await h.tap('[data-b="x"]')
 await h.tap('#rk');await h.tap('#gmb');assert not await h.locator('#gms img').count() and await h.locator('.gm').count()==2;await h.locator('.gm').first.tap();assert await h.is_visible('#rec');await h.tap('#close');await h.tap('#gx')
 assert await h.evaluate("(()=>{scrollTo(0,500);return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&['.row','#info'].every(q=>document.querySelector(q).getBoundingClientRect().bottom<=innerHeight)})()")
 # ---- ほかのアプリへ渡せる端末では、ボタンが出る。やめたときは書き出したことにしない
 g=await page(init="navigator.canShare=()=>true;navigator.share=async o=>{if(!window.OK)throw new DOMException('x','AbortError');window.F=await o.files[0].text()}");await open_(g);await g.tap('[data-b="s"]');await g.wait_for_timeout(100);assert 'まだ書き出していません' in await txt(g);await g.evaluate('window.OK=1');await g.tap('[data-b="s"]');await g.wait_for_timeout(200);assert '渡しました' in await txt(g) and json.loads(await g.evaluate('F'))['app']=='shogi-taikyoku';await fit(g)
 assert not er,er
 print('書き出し・読み込み OK')
if __name__=='__main__':
 import http.server,threading,functools,os
 from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));h.log_message=lambda*a:0
 s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
