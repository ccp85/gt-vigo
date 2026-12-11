# Hornea las posiciones de los camelios de la Avenida das Camelias (camelias.js) en camelias.json.
# Abre webgl.html?camelias=calcular en un Chrome sin ventana, empieza en el centro, espera a que camelias.js busque con
# rayos el bordillo y la acera libre en cada tramo de la calle y guarda la lista (__CML.lista) junto a los .html.
# Volver a ejecutarlo cuando cambien las calles o las aceras de Camelias.
#
# Uso (desde la raíz del repositorio, con la carpeta servida):
#   python3 -m http.server 8765 &
#   python3 fuente/herramientas/camelias_hornear.py [http://localhost:8765] [carpeta_cdn]
# carpeta_cdn (opcional): copias locales de los paquetes de cdn.jsdelivr.net (three@0.160.0/package/..., etc.).
# Necesita: pip install playwright && playwright install chromium (o CHROME=/ruta/a/chrome).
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
    return await r.abort()

async def main():
    async with async_playwright() as p:
        op = {'args': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}
        if os.environ.get('CHROME'): op['executable_path'] = os.environ['CHROME']
        b = await p.chromium.launch(**op)
        pg = await b.new_page(viewport={'width': 900, 'height': 560})
        await pg.route('**/*', ruta)
        await pg.goto(BASE + '/webgl.html?camelias=calcular', timeout=180000)
        await pg.wait_for_timeout(20000)
        await pg.evaluate("window.__empezarEn('centro')")
        await pg.wait_for_timeout(4000)
        await pg.evaluate("(()=>{const R=window.__R;if(R)R.render=()=>{}})()")
        # la calle pasa por varias zonas: cuando un tramo no avanza, se carga la zona siguiente
        d = None; zonas = ['puerto', 'sur', 'oeste']; quieto = 0; ant = -1
        for _ in range(300):
            d = await pg.evaluate("(()=>{const C=window.__CML;if(!C||!C.tramos)return null;return{hecha:C.hecha,n:C.n,lista:C.lista,err:C.err,t:C.tramos.length,ok:C.tramos.filter(t=>t.G).length,malo:C.tramos.filter(t=>t.malo).length}})()")
            if d and d['hecha']: break
            if d: print('tramos', d['ok'], '/', d['t'], 'camelios', d['n'], flush=True)
            if d and d['ok'] == ant:
                quieto += 1
                if quieto >= 4 and zonas:
                    z = zonas.pop(0); print('cargo la zona', z, flush=True)
                    await pg.evaluate("z=>window.__empezarEn(z)", z); quieto = 0
                elif quieto >= 8: break
            else: quieto = 0
            ant = d and d['ok']
            await pg.wait_for_timeout(5000)
        await b.close()
    print('tramos', d and (d['t'], d['ok'], d['malo']), 'err', d and d['err'])
    if not d or not d.get('lista'):
        sys.exit('no se pudo hornear')
    f = os.path.join(RAIZ, 'camelias.json')
    with open(f, 'w', encoding='utf8') as fh:
        json.dump({'n': len(d['lista']), 'piezas': d['lista']}, fh, separators=(',', ':'))
    print('ok', f, len(d['lista']))

asyncio.run(main())
