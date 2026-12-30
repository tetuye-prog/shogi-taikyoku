# メニューの中のボタンを押すとき、先にメニューを開く（画面の確認で共通に使う）。読み込むだけで tap に働く
from playwright.async_api import Page
IN={'#new','#hmb','#open','#rk','#snd'};_tap=Page.tap
async def tap(self,sel,**k):
 o=await self.evaluate("!!document.getElementById('mnu')?.open")
 if sel in IN and not o:await _tap(self,'#menu')
 elif sel not in IN and o and sel!='#mnx':await _tap(self,'#mnx')
 return await _tap(self,sel,**k)
Page.tap=tap
