# Hornea las posiciones del mobiliario del puerto (detalle.js) en puerto_detalle.json.
# Abre webgl.html?detalle=calcular en un Chrome sin ventana, espera a que detalle.js busque con rayos dónde va cada
# farola, árbol, banco, papelera, noray y salvavidas, y guarda la lista (__DET.lista) junto a los .html.
# Volver a ejecutarlo cuando cambien las calles, las aceras o los muelles del puerto.
#
# Uso (desde la raíz del repositorio, con la carpeta servida):
#   python3 -m http.server 8765 &
#   python3 fuente/herramientas/detalle_hornear.py [http://localhost:8765] [carpeta_cdn]
# carpeta_cdn (opcional): copias locales de los paquetes de cdn.jsdelivr.net (three@0.160.0/package/..., etc.)
# por si el ordenador no tiene salida a internet. Necesita: pip install playwright && playwright install chromium
# (o un Chrome instalado: variable CHROME=/ruta/a/chrome).
import sys, os, re, json, asyncio
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765'
CDN = sys.argv[2] if len(sys.argv) > 2 else None
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

async def ruta(r):
    u = r.request.url
    m = re.match(r'https://cdn\.jsdelivr\.net/npm/([^/]+)/(.*)', u)
    if m and CDN:
        f = os.path.join(CDN, m.group(1), 'package', m.group(2).split('?')[0])
        if os.path.isfile(f):
            return await r.fulfill(path=f, headers={'content-type': 'application/javascript', 'access-control-allow-origin': '*'})
    if u.startswith(BASE) or (m and not CDN):
        return await r.continue_()
    return await r.abort()  # analíticas, etc.

async def main():
    async with async_playwright() as p:
        op = {'args': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}
        if os.environ.get('CHROME'): op['executable_path'] = os.environ['CHROME']
        b = await p.chromium.launch(**op)
        pg = await b.new_page(viewport={'width': 900, 'height': 560})
        await pg.route('**/*', ruta)
        await pg.goto(BASE + '/webgl.html?detalle=calcular', timeout=180000)
        await pg.wait_for_timeout(20000)
        await pg.evaluate("window.__empezarEn('puerto')")
        # sin dibujar (solo hace falta la escena): mucho más rápido en un Chrome sin tarjeta gráfica
        await pg.wait_for_timeout(4000)
        await pg.evaluate("(()=>{const R=window.__R;if(R)R.render=()=>{}})()")
        for _ in range(240):
            d = await pg.evaluate("(()=>{const D=window.__DET;return D&&D.G?{n:D.n,lista:D.lista,C:D.C,R:D.R,err:D.err}:D&&D.err?{err:D.err}:null})()")
            if d: break
            await pg.wait_for_timeout(5000)
        await b.close()
    if not d or not d.get('lista'):
        sys.exit('no se pudo hornear: ' + str(d and d.get('err')))
    out = {'zona': {'C': d['C'], 'R': d['R']}, 'n': d['n'], 'piezas': d['lista']}
    f = os.path.join(RAIZ, 'puerto_detalle.json')
    with open(f, 'w', encoding='utf8') as fh:
        json.dump(out, fh, separators=(',', ':'))
    print('ok', f, d['n'])

asyncio.run(main())
