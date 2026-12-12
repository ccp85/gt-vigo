# ⛅ Tiempo y clima dentro del juego: botón «⛅ Clima» en la barra mientras juegas (junto a ⏱ fps y 🎨 calidad).
# Variable = como siempre (la hora pasa y el tiempo cambia solo). Fijo = eliges la hora (atajos amanecer, mañana, mediodía,
# tarde, atardecer, anochecer, noche, madrugada o deslizador cada 15 min) y el clima (despejado, nublado, brétema, chubasco,
# dorado o néboa) y se queda siempre así, también al recargar (localStorage gtvigo_clima). Lee climafijo.js.
# Mundo abierto: index, webgl, indexm y gpu. Va al final de todo.
import sys,os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(D)
FILES=sys.argv[1:] or [os.path.join(R,f) for f in ['index.html','webgl.html','indexm.html','gpu.html'] if os.path.exists(os.path.join(R,f))]
JS=open(os.path.join(D,'climafijo.js'),encoding='utf8').read()
MARCA='edit_climafijo.py'
BOTON='<button id="bClima" title="Tiempo y clima" aria-label="Tiempo y clima">⛅ Clima</button>'
CSS=("#bClima{display:inline-block!important;font-size:13px}body.solo .bar>#bClima,body.rep .bar>#bClima{display:none!important}"
 "#climaMenu{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;"
 "background:rgba(20,20,40,.96);color:#fff;border-radius:16px;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:14px system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}"
 "#climaMenu>b{font-size:16px;display:flex;align-items:center;justify-content:space-between}"
 "#climaMenu button{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:8px 10px;cursor:pointer;font:inherit}"
 "#climaMenu button.on{background:#ff6a3d;border-color:#ff6a3d}#climaMenu button.x{padding:4px 9px;font-size:13px}"
 "#climaMenu .modo{display:grid;grid-template-columns:1fr 1fr;gap:6px}"
 "#climaMenu .modo button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left}#climaMenu .modo span{font-weight:700}#climaMenu small{opacity:.75;font-size:11px}"
 "#climaMenu .t{font-weight:700;margin-top:4px}#climaMenu output{font-variant-numeric:tabular-nums;color:#ffd24a}"
 "#climaMenu input[type=range]{width:100%;accent-color:#ff6a3d}"
 "#climaMenu .rej{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}"
 "#climaMenu .rej button{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:12px;padding:6px 4px}#climaMenu .rej i{font-style:normal;font-size:20px}"
 "#climaMenu .nota{opacity:.7;font-size:12px;font-style:normal}")
TUT="{sel:['#bClima'],t:'⛅ Tiempo y clima',x:'<b>Variable</b>: la hora pasa y el tiempo cambia solo. <b>Fijo</b>: eliges la hora (amanecer, mediodía, noche…) y el clima (sol, nubes, lluvia, niebla…) y se queda siempre así, aunque recargues.'},\n"
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s:print('ya estaba',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    cal='<button id="bCal" title="Calidad gráfica" aria-label="Calidad gráfica">🎨 Auto</button>'
    fps='aria-label="Imágenes por segundo">⏱ 30 fps</button>'
    if s.count(cal)==1:r(cal,cal+BOTON)
    else:r(fps,fps+BOTON)
    r("body.drive .bar #bFull{display:inline-block!important}","body.drive .bar #bFull{display:inline-block!important}"+CSS)
    r("CIELO.modo==='tarde'?'🌅 ':'🌙 '","CIELO.modo==='tarde'?'🌅 ':CIELO.modo==='fijo'?'📌 ':'🌙 '")
    a="e.currentTarget.setAttribute('aria-pressed',TIEMPO.modo==='auto')};\nfunction nubesTick"
    r(a,a.replace("\nfunction nubesTick","\n// "+MARCA+"\n"+JS+"\nfunction nubesTick"))
    i=s.find("{sel:['#bCal']")
    if i>=0:
        j=s.find("},",i)+2
        while s[j] in ' \n':j+=1
        s=s[:j]+TUT+s[j:]
    open(f,'w',encoding='utf8').write(s);print('ok climafijo',os.path.basename(f))
