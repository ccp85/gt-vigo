# Proporción de la ciudad y cámara cercana (proporcion.js): en las cuatro páginas del mundo abierto; va al final de la cadena. Repetible: si ya
# está, solo cambia el bloque. Puesto para todos desde el 27-12-2026; ?proporcion=0 vuelve a lo de antes.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or ['index.html', 'webgl.html', 'indexm.html', 'gpu.html']
JS = open(os.path.join(D, 'proporcion.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Proporción de la ciudad (proporcion.js)'
FIN = '// ---------- fin de proporcion.js\n'
CAB = ("<script>/* edit_proporcion.py */(function(){var m=/[?&]proporcion=([\\d.]+)/.exec(location.search),v=m?+m[1]:1,si=v>0,k=v===1||!si?.72:Math.max(.5,Math.min(1,v||.72));"
       "window.__PRO={pide:si,on:si,boton:!!m,act:false,k:k,h:1,b:/[?&]bordillo=0/.test(location.search)?0:.0105}})();</script>\n")
CAM = [('car.scale.setScalar(.6*(RACE.on?1:VSC));', 'car.scale.setScalar(.6*(RACE.on?1:VSC));proJugador();'),
       ('(src.userData.vsc?src.scale.x/VSC:src.scale.x)', '(src.userData.vsc?src.scale.y/VSC:src.scale.y)'),
       ('CAB.g.scale.setScalar(S*CAB.K);', 'CAB.g.scale.setScalar(S*CAB.K);proCabina(CAB.g);'),
       ('MB.compose(V.set(x,z,y),q,S1.set(esc,esc,esc));', 'MB.compose(V.set(x,z,y),q,S1.set(esc*__PRO.h,esc,esc*__PRO.h));'),
       ('MB.compose(V.set(s.x,s.z,s.y),q,SC.set(e,e,e));', 'MB.compose(V.set(s.x,s.z,s.y),q,SC.set(e*__PRO.h,e,e*__PRO.h));')]
# reflejo del mar con la vista corregida, cámara cercana y cámara alta con la C
CAM += [('const N=ARF.n,cw=ARF.cw.setFromMatrixPosition(cam.matrixWorld),P0=ARF.o.set(cw.x,h,cw.z);',
         'const N=ARF.n,cw=ARF.cw.setFromMatrixPosition(cam.matrixWorld);if(__PRO.act)cw.y*=__PRO.k;const P0=ARF.o.set(cw.x,__PRO.act?h*__PRO.k:h,cw.z);'),
        ('ARF.rm.extractRotation(cam.matrixWorld);const lk=', 'if(__PRO.act)ARF.rm.makeRotationFromQuaternion(cam.quaternion);else ARF.rm.extractRotation(cam.matrixWorld);const lk='),
        ('const camC=CAMC===1&&!PIE&&!MOTO;', 'const camC=CAMC===1&&!PIE&&!MOTO&&!__PRO.act;'),
        ("pcam.fov=(cv.clientWidth<cv.clientHeight?72:60)+10*Math.min(1,Math.abs(P.v));pcam.updateProjectionMatrix();document.getElementById('vel')",
         "pcam.fov=(cv.clientWidth<cv.clientHeight?72:60)+10*Math.min(1,Math.abs(P.v));pcam.updateProjectionMatrix();if(__PRO.pide)proCam(dt,gy);document.getElementById('vel')"),
        ("CAMC?'🎥 Cámara pegada al coche':'🎥 Cámara de persecución'", "CAMC?(__PRO.act?'🎥 Cámara alta':'🎥 Cámara pegada al coche'):__PRO.act?'🎥 Cámara cercana':'🎥 Cámara de persecución'")]
# bordillos bajos: la calzada sube al cargar cada zona
CAM += [("console.warn('lineasPosa',e)}mk('lineasPosa');", "console.warn('lineasPosa',e)}mk('lineasPosa');proCalzada(root);")]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    if '<script>/* edit_proporcion.py */' in s:
        i = s.index('<script>/* edit_proporcion.py */'); s = s[:i] + s[s.index('</script>\n', i) + 10:]
    if True:
        i = s.index('<script'); s = s[:i] + CAB + s[i:]
    for x, y in CAM:
        if y in s: continue
        assert s.count(x) == 1, (f, s.count(x), x)
        s = s.replace(x, y)
    open(f, 'w', encoding='utf8').write(s); print('ok proporcion', f)
