# Venezuela, Simón Bolívar y Padre Don Rúa con detalle (bolivar.js), en las siete páginas; va después de edit_policarpo.py
# (usa sus utilidades). Maristas El Pilar y Salesianas María Auxiliadora como son, pistas del Maristas, colores de
# Simón Bolívar y árboles en las aceras. Repetible: si ya está, solo cambia el bloque de bolivar.js.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'bolivar.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Venezuela, Simón Bolívar y Padre Don Rúa con detalle (bolivar.js)'
FIN = '// ---------- fin de bolivar.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado bolivar', f); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    r("try{pgbChk()}catch(e){console.warn('policarpo',e)}",
      "try{pgbChk()}catch(e){console.warn('policarpo',e)}try{vblChk()}catch(e){console.warn('bolivar',e)}")
    # colores de Simón Bolívar (antes que los de Venezuela)
    r("{const vz=vzColor(gx,gz);if(vz){zc.set(c,vz);continue}}",
      "{const vb=vblColor(gx,gz,e.v.map(i=>{_gc.fromBufferAttribute(pos,i).applyMatrix4(mw);return[_gc.x,_gc.z]}));if(vb){zc.set(c,vb);continue}}"
      "{const vz=vzColor(gx,gz);if(vz){zc.set(c,vz);continue}}")
    r('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok bolivar', f)
