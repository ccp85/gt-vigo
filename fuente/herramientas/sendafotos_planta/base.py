import asyncio,base64,json,sys,os
from playwright.async_api import async_playwright
# navegador sin ventana; las capturas por CDP
async def abre(pw,pag='webgl.html',w=960,h=540):
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'],proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'localhost,127.0.0.1'})
    c=await b.new_context(viewport={'width':w,'height':h});p=await c.new_page()
    await p.add_init_script("localStorage.setItem('gtvigo_tutorial','1');localStorage.setItem('gtvigo_sonido','0')")
    p.on('console',lambda m:print('  [%s]'%m.type,m.text[:300],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
    p.on('pageerror',lambda e:print('  PAGEERROR',str(e)[:500],flush=True))
    await p.route('**/goatcounter**',lambda r:r.abort());await p.route('**/gc.zgo.at/**',lambda r:r.abort())
    async def parche(r):
        t=open('/home/claude/gt-vigo/'+pag.split('?')[0],encoding='utf8').read();A='// ---------- minimapa ----------\n';assert t.count(A)==1;t=t.replace(A,A+'window.__ev=c=>eval(c);\n')
        await r.fulfill(status=200,content_type='text/html; charset=utf-8',body=t)
    await p.route('**/'+pag.split('?')[0]+'*',parche)
    await p.goto('http://127.0.0.1:8765/'+pag,wait_until='commit',timeout=120000)
    return b,p
async def foto(p,f):
    s=await p.context.new_cdp_session(p);r=await asyncio.wait_for(s.send('Page.captureScreenshot',{'format':'png'}),300);open(f,'wb').write(base64.b64decode(r['data']));await s.detach();print('foto',f,flush=True)
async def espera(p,ex,t=300):
    import time;a=time.time()
    while time.time()-a<t:
        try:
            if await p.evaluate(ex):print('ok',ex[:60],round(time.time()-a),'s',flush=True);return True
        except Exception as e:pass
        await asyncio.sleep(1)
    print('AGOTADO',ex[:80],flush=True);return False

async def ev(p,js,arg=None):
    return await p.evaluate("([c,a])=>{window.__arg=a;return __ev(c)}",[js,arg])
