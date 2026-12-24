# Rúa de Urzáiz y Rúa Colón (urzaizcolon.js), en las siete páginas; va al final de la cadena, después de edit_policarpo.py (utilidades
# pgb*), edit_bolivar.py (vblEn), edit_granviafach.py (gvfMats, gvfMonta, gvfCal), edit_edificios.py y edit_subemalla.py.
# Los sitios (farolas, jardineras, paredes...) salen de herramientas/urzaizcolon_datos.json (urzaizcolon_hornear.js).
# Repetible: si ya está, solo cambia el bloque. ?urzaizcolon=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'urzaizcolon.js'), encoding='utf8').read().strip('\n') + '\n'
JS = JS.replace('/*DATOS*/{}/*FIN*/', open(os.path.join(D, 'herramientas', 'urzaizcolon_datos.json'), encoding='utf8').read().strip())
INI = '// ---------- Rúa de Urzáiz y Rúa Colón (urzaizcolon.js)'
FIN = '// ---------- fin de urzaizcolon.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        # color de cada casa: después de Policarpo Sanz (manda en sus esquinas) y antes de Gran Vía
        r('if(gvCorr(gx,gz)){const rv=gvColor(gx,gz)', '{const uz=uzcColor(gx,gz,e.v.map(i=>{_gc.fromBufferAttribute(pos,i).applyMatrix4(mw);return[_gc.x,_gc.z]}));if(uz){zc.set(c,uz);continue}}if(gvCorr(gx,gz)){const rv=gvColor(gx,gz)')
        # las casas de galería, a fachada normal antes de preparar la zona
        r('if(!rt.parent||rt.userData.sube)continue;rt.userData.sube=1;', "if(!rt.parent||rt.userData.sube)continue;rt.userData.sube=1;try{uzcPiezas(rt);uzcGaleria(rt)}catch(e){console.warn('urzaizcolon',e)}")
    open(f, 'w', encoding='utf8').write(s); print('ok urzaizcolon', f)
