import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for nom,o in [('bureau',dict(viewport=dict(width=1280,height=800))),('tel',dict(viewport=dict(width=390,height=760),has_touch=True,is_mobile=True,device_scale_factor=2)),('paysage',dict(viewport=dict(width=760,height=360),has_touch=True,is_mobile=True))]:
      c=await b.new_context(**o);pg=await c.new_page();err=[]
      pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
      await pg.goto('file://'+__import__('os').path.abspath(__file__+'/../../web/index.html'));await pg.wait_for_timeout(700)
      await pg.screenshot(path=f'/tmp/w_{nom}0.png')
      await pg.click('#debut');await pg.wait_for_timeout(300)
      if nom=='bureau':
        await pg.keyboard.press('Space');await pg.wait_for_timeout(500);await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(3000);await pg.keyboard.up('ArrowUp')
        print('etat',await pg.evaluate('__W.nuit()'))
        ms=await pg.evaluate('(()=>{const t=performance.now();for(let i=0;i<200;i++){__W.step(8);__W.pixels()}return (performance.now()-t)/200})()');print('ms par image',ms)
        await pg.screenshot(path='/tmp/w_jeu.png')
        await pg.keyboard.down('KeyC');await pg.wait_for_timeout(800);await pg.screenshot(path='/tmp/w_carte.png');await pg.keyboard.up('KeyC')
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);await pg.keyboard.press('ArrowDown');await pg.wait_for_timeout(200);await pg.keyboard.press('Space');await pg.wait_for_timeout(200)
        print('titre',await pg.evaluate('__W.nuit()'))
        await pg.wait_for_timeout(5000)
        await pg.evaluate("localStorage.setItem('ville2',JSON.stringify((()=>{const a=[...new Uint8Array(__W.memory.buffer,__W.save(),__W.saveSize())];a[4]=11;a[a.length-1]=0;return a})()))")
        await pg.reload();await pg.wait_for_timeout(500);await pg.click('#debut');await pg.wait_for_timeout(300)
        await pg.keyboard.press('Space');await pg.wait_for_timeout(900);await pg.keyboard.press('Space');await pg.wait_for_timeout(1500);print('nuit 12',await pg.evaluate('__W.nuit()'),'musique',await pg.evaluate('__W.mode()'));await pg.screenshot(path='/tmp/w_envers.png')
      else:
        await pg.tap('#ba');await pg.wait_for_timeout(500);print(nom,'etat',await pg.evaluate('__W.nuit()'))
        await pg.screenshot(path=f'/tmp/w_{nom}1.png')
      print(nom,'erreurs',err,'debordement',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'));await c.close()
    await b.close()
asyncio.run(main())
