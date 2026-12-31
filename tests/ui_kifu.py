# 棋譜の読み込み（KIF形式）と自動再生の画面の確認。ui_test.py から呼ばれる。単独でも動く: python3 tests/ui_kifu.py
import ui_menu
import asyncio
SIZES=((360,640),(412,800),(360,700));U='http://127.0.0.1:8123/'
K='開始日時：2026/03/05 21:10:00\n手合割：平手\n先手：たろう\n後手：とても長い名前のはなこさん12345678\n手数----指手---------消費時間--\n   1 ７六歩(77)   ( 0:01/00:00:01)\n   2 ３四歩(33)   ( 0:01/00:00:01)\n   3 ２二角成(88)   ( 0:01/00:00:02)\n   4 同　銀(31)   ( 0:01/00:00:02)\n   5 ４五角打   ( 0:01/00:00:03)\n   6 投了\nまで5手で先手の勝ち\n'
# でたらめに指した対局を作る（成る手・打つ手・成駒の手が全部まじる）
RND="""async([hc,seed,N])=>{const HC={'平手':[],'二枚落ち':[10,16],'香落ち':[8]},b=Array(98).fill(0),k=[2,3,4,5,8,5,4,3,2];k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;HC[hc].forEach(i=>b[i]=0);if(HC[hc].length)b[97]=1;
 const w=(await WebAssembly.instantiate(Uint8Array.from(atob(ENGINE_B64),c=>c.charCodeAt(0)),{env:{now:()=>performance.now()}})).instance.exports;new Int32Array(w.memory.buffer,w.buf(),128).set(b);w.setpos();const o=new Int32Array(w.memory.buffer,w.out(),608),mv=[];let r=seed;for(let i=0;i<N;i++){const n=w.moves();if(!n)break;r=(r*1103515245+12345)%2147483648;const l=[...o.slice(0,n)],q=l.filter(m=>m>>16&1),m=q.length&&r%3?q[r%q.length]:l[(r>>8)%n];mv.push(m);w.play(m)}
 return GAMES.add({d:'2026-12-20',w:1,over:`まで${mv.length}手で投了。あなたの負けです。`,lv:3,hc,me:0,sty:'',tm:0,mv,tu:[],sh:[],ast:0})}"""
async def run(b):
 er=[];c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,is_mobile=True,timezone_id='Asia/Tokyo');g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
 await g.add_init_script("self.CLIP='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{CLIP=t},readText:async()=>{if(CLIP===null)throw Error('no');return CLIP}}})")
 await g.goto(U);await g.wait_for_timeout(700);J=lambda k:g.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")',k);txt=lambda i='kyo':g.inner_text('#'+i);clip=lambda t:g.evaluate('t=>{CLIP=t}',t)
 async def fit(i='kyo'):
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(60);assert await g.evaluate("i=>{const d=document.getElementById(i),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&[...d.querySelectorAll('button')].every(e=>e.offsetHeight>=44&&(e.classList.contains('sel')||e.scrollWidth<=e.clientWidth+1))}",i),(i,w,h)
 async def rev(): # 棋譜を見ている画面も、盤とボタンが1画面におさまる
  for w,h in SIZES:await g.set_viewport_size({'width':w,'height':h});await g.wait_for_timeout(80);assert await g.evaluate("(()=>{scrollTo(0,500);const r=document.getElementById('rec').getBoundingClientRect(),n=document.querySelector('.nav');return scrollY===0&&document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth&&r.bottom<=innerHeight&&n.getBoundingClientRect().bottom<innerHeight&&[...document.querySelectorAll('.nav button,#aps button')].every(e=>e.scrollWidth<=e.clientWidth&&e.offsetHeight===44)&&new Set([...n.children].map(e=>e.offsetTop)).size===1&&[...document.querySelectorAll('.dai')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.offsetHeight<=52)})()"),(w,h)
 async def lst():await g.tap('#rk');await g.tap('#gmb');assert await g.is_visible('#gms')
 async def back():await g.tap('#close');assert await g.is_visible('#gms')
 # 指しかけの対局を作っておく
 await g.tap('[data-i="56"]');await g.tap('[data-i="47"]');await g.wait_for_timeout(2500);v1=(await J('shogi-v1'))['mv'];assert len(v1)==2;h0=await J('shogi-hibi');log=await J('shogi-log')
 await lst();await g.screenshot(path='/tmp/k_list.png');await fit('gms');await g.tap('#gk');assert not await g.is_visible('#gms');await fit();await g.screenshot(path='/tmp/k_in.png')
 # 読めないものは理由を出し、入れた文字は残す。何も保存しない
 for t,w in(('','入っていません'),('<b>あ','指し手が見つかりません'),(K.replace('３四歩(33)','３五歩(33)'),'2手目は、指せない手'),(K.replace('手合割：平手','手合割：六枚落ち'),'六枚落ち'),(K.replace('   2 ','   3 '),'2手目が抜けて')):
  await g.fill('#kyt',t);await g.tap('[data-k="r"]');assert w in await txt(),(w,await txt());assert await g.input_value('#kyt')==t
 await fit();await g.screenshot(path='/tmp/k_err.png');await clip(None);await g.tap('[data-k="p"]');assert '長押し' in await txt();assert not await J('shogi-games')
 # 貼り付けると確認が出る。側を選ぶまで開けない
 await clip(K);await g.tap('[data-k="p"]');t=await txt();assert '2026年3月5日' in t and '5手で投了' in t and '先手の勝ち' in t and 'たろう' in t,t;assert await g.is_disabled('[data-k="o"]');await fit();await g.screenshot(path='/tmp/k_ask.png')
 await g.tap('[data-k="1"]');assert await g.get_attribute('[data-k="1"]','aria-pressed')=='true';await g.tap('[data-k="o"]');t=await g.inner_text('#vw');assert '負け' in t and 'たろう' in t and '5手で投了' in t,t
 await rev();await g.screenshot(path='/tmp/k_rev.png');assert 'たろう' in await g.inner_text('#h1') and 'はなこ' in await g.inner_text('#h0');G=await J('shogi-games');assert len(G)==1 and G[0]['me']==1 and G[0]['w']==1 and G[0]['d']=='2026-03-05' and G[0]['im']['a'][0]=='たろう'
 # 成績・段級位・こよみには入らず、指しかけの対局も変わらない
 assert await J('shogi-log')==log and await J('shogi-hibi')==h0 and (await J('shogi-v1'))['mv']==v1
 # KIFにすると、名前と終わり方が残る
 await g.tap('#kif');await g.wait_for_timeout(100);o=await g.evaluate('CLIP');assert '先手：たろう' in o and '後手：とても長い' in o and '6 投了' in o and 'まで5手で先手の勝ち' in o and '４五角打' in o,o
 # 自動再生：進み、終わりで止まる。ほかのボタンで止まる。速さは残る
 for x in('2',):await g.tap(f'#aps [data-v="{x}"]')
 on=lambda:g.evaluate("+(document.querySelector('#list .on')?.dataset.n||0)")
 assert (await J('shogi-set'))['ap']==2;await g.tap('#ap');assert await g.inner_text('#ap')=='止める' and await on()==0;await g.wait_for_timeout(2500);assert await on()==2,await on();await g.screenshot(path='/tmp/k_auto.png');await rev()
 await g.tap('#b1');n=await on();assert await g.inner_text('#ap')=='自動';await g.wait_for_timeout(1400);assert await on()==n
 await g.tap('#ap');await g.wait_for_timeout(1300);await g.tap('#ap');n=await on();await g.wait_for_timeout(1300);assert await on()==n
 await g.tap('#ap');await g.wait_for_function("document.querySelector('#list .on')?.dataset.n==='5'&&document.getElementById('ap').textContent==='自動'",timeout=8000)
 await g.tap('#ap');assert await on()==0;await g.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));delete document.hidden");assert await g.inner_text('#ap')=='自動'
 # 自動の途中で閉じても、元の対局は動かない
 await g.tap('#ap');await back();t=await g.inner_text('.gm');assert 'たろう' in t and '読み込んだ棋譜' in t and '3 中級' not in t,t;await fit('gms');await g.screenshot(path='/tmp/k_list2.png');await g.wait_for_timeout(1300);await g.tap('#gx');assert (await J('shogi-v1'))['mv']==v1
 # 同じ棋譜は増えない。前に選んだ名前が、はじめから選ばれている。見るだけにもできる
 await lst();await g.tap('#gk');await g.tap('[data-k="p"]');assert await g.get_attribute('[data-k="1"]','aria-pressed')=='true';await g.tap('[data-k="2"]');await g.tap('[data-k="o"]');G=await J('shogi-games');assert len(G)==1 and G[0]['im']['v']==1 and G[0]['w']==3 and G[0]['q']==1 and G[0]['me']==0;assert '棋譜' in await g.inner_text('#vw') and '対' in await g.inner_text('#vw')
 # 解析すると結果が残る
 await g.tap('#ana');await g.wait_for_function("document.getElementById('ana').textContent==='解析し直す'",timeout=20000);G=await J('shogi-games');assert len(G[0]['an']['ev'])==6;await back()
 # ファイルから（Shift_JIS）
 await g.tap('#gk');await g.set_input_files('#kyf',{'name':'a.kif','mimeType':'application/octet-stream','buffer':K.replace('   5 ４五角打   ( 0:01/00:00:03)\n   6 投了\nまで5手で先手の勝ち','   5 反則負け').encode('cp932')});await g.wait_for_timeout(300);t=await txt();assert '4手で反則負け' in t and '後手の勝ち' in t,t;await g.tap('[data-k="0"]');await g.tap('[data-k="o"]');G=await J('shogi-games');assert len(G)==2 and G[0]['w']==1 and len(G[0]['mv'])==4
 # 途中から指せる（相手はコンピューター）
 await g.tap('#b2');await g.tap('#b2');await g.tap('#from');await g.wait_for_timeout(200)
 if await g.is_visible('#rec'):await g.tap('#from')
 await g.wait_for_timeout(300);s=await J('shogi-v1');assert len(s['mv'])==2 and s['ast']==1 and not s['over'] and 'im' not in s and 'あなた' in await g.inner_text('#h0');await g.tap('[data-i="61"]');await g.tap('[data-i="52"]');await g.wait_for_timeout(2500);assert len((await J('shogi-v1'))['mv'])==4
 # 相手の番に投了した対局でも、勝ち負けが入れかわらない
 # このアプリの棋譜を書き出して読み込むと、同じ手順にもどる（でたらめな対局で確かめる）
 for hc,seed in(('平手',7),('平手',99),('二枚落ち',5),('香落ち',12)):
  i=await g.evaluate(RND,[hc,seed,160]);await lst();await g.tap(f'[data-g="{i}"]');await g.tap('#kif');await g.wait_for_timeout(100);await back();await g.tap('#gk');await g.tap('[data-k="p"]');t=await txt()
  assert 'あなたはどちらですか' in t,(hc,seed,t);assert await g.get_attribute('[data-k="0"]','aria-pressed')=='true';await g.tap('[data-k="o"]');G=await J('shogi-games');x=next(q for q in G if q['id']==i);assert G[0]['im'] and G[0]['mv']==x['mv'] and G[0]['hc']==hc and G[0]['w']==1,(hc,seed);print('往復',hc,len(x['mv']),sum(m>>16&1 for m in x['mv']),sum((m>>8&255)>=200 for m in x['mv']));await back();await g.tap('#gx')
 assert not er,er;await c.close();print('棋譜の読み込み・自動再生 OK')
if __name__=='__main__':
 import http.server,threading,functools,os;from playwright.async_api import async_playwright as P
 h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs'));s=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
 async def main():
  async with P() as p:b=await p.chromium.launch();await run(b);await b.close()
 asyncio.run(main())
