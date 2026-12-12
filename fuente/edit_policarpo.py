# Policarpo Sanz y García Barbón con detalle (policarpo.js), en las siete páginas; va al final de la cadena.
# Con Street View, la ortofoto del IGN, OpenStreetMap y las fichas del Concello: color de cada fachada y tipo de tejado
# de las dos calles, Teatro García Barbón e Igrexa de Santiago rehechos, cúpula de El Moderno y farolas de fundición.
# Repetible: si ya está, solo cambia el bloque de policarpo.js.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'policarpo.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Policarpo Sanz y García Barbón con detalle (policarpo.js)'
FIN = '// ---------- fin de policarpo.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado policarpo', f); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    # cada cierto tiempo, junto a las demás zonas con detalle
    r("try{ssChk()}catch(e){console.warn('sansebastian',e)}",
      "try{ssChk()}catch(e){console.warn('sansebastian',e)}try{pgbChk()}catch(e){console.warn('policarpo',e)}")
    # color de las fachadas que dan a las dos calles (antes que el resto de colores del centro)
    r("{const vz=vzColor(gx,gz);if(vz){zc.set(c,vz);continue}}",
      "{const vz=vzColor(gx,gz);if(vz){zc.set(c,vz);continue}}"
      "{const pg=pgbColor(gx,gz,e.v.map(i=>{_gc.fromBufferAttribute(pos,i).applyMatrix4(mw);return[_gc.x,_gc.z]}));if(pg){zc.set(c,pg);continue}}")
    # tejados: pizarra donde la hay de verdad (El Moderno, Casas de Oya...), teja o azotea en el resto de las dos calles
    r("if(!enZonaC(V.x,V.z))continue;const hh=Math.abs(Math.sin(V.x*71.3+V.z*193.1)*24634.6345)%1;",
      "if(!enZonaC(V.x,V.z))continue;{const pt=pgbTejado(V.x,V.z);if(pt!=null){if(pt)tip.set(c,1);continue}}const hh=Math.abs(Math.sin(V.x*71.3+V.z*193.1)*24634.6345)%1;")
    r('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok policarpo', f)
