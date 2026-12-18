# Monte do Castro, Casco Vello y O Berbés se montan al acercarse (va al final de todo, en las siete páginas).
# Volver a ejecutarlo no cambia nada. Sus detalles (losas, escaleras, muros, plantas, fachadas) se montaban todos al
# cargar el centro, estuvieras donde estuvieras: 0,4-0,7 s de bloqueo cada uno en un PC con NVIDIA, al empezar a
# conducir. Ahora cada uno espera a que tú (o la cámara de la maqueta) estés a menos de ~3 u (~190 m) de su zona;
# una vez montado sigue como siempre. ?cerca=0 los monta al cargar, como antes.
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
# zona de cada uno [xmin, zmin, xmax, zmax], medida con lo que montan
Z = {
    'cstChk': ('CST', [84.44, 25.44, 88.24, 29.84]),   # Monte do Castro (base)
    'c1Chk': ('C1', [84.44, 25.44, 88.24, 29.84]),
    'c2Chk': ('C2', [84.88, 23.44, 87.18, 26.6]),
    'c3Chk': ('C3', [83.82, 25.72, 85.46, 30.6]),
    'c4Chk': ('C4', [85.63, 23.32, 89.93, 31.1]),
    'cvChk': ('CV', [83.0, 13.95, 88.0, 18.4]),        # Casco Vello
    'bbChk': ('BB', [81.92, 18.24, 83.04, 20.32]),     # O Berbés
}
A = "const BVHQ=[];let bvhOn=false;"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_cerca.py' in s:
        print('ya estaba', f); continue
    js = ("/*edit_cerca.py: Castro, Casco Vello y Berbés al acercarse*/{const CERCA=3,todo=/[?&]cerca=0/.test(location.search);"
          "const lejos=b=>{if(todo)return false;const x=driving?P.x:ctl.target.x,z=driving?P.y:ctl.target.z;"
          "const dx=Math.max(b[0]-x,0,x-b[2]),dz=Math.max(b[1]-z,0,z-b[3]);return Math.hypot(dx,dz)>CERCA};")
    for n, (st, b) in Z.items():
        if s.count('function %s(' % n) != 1: continue
        js += "{const f0=%s;%s=function(...a){if(typeof %s!=='undefined'&&!%s.hecha&&lejos(%s))return;return f0.apply(this,a)}}" % (n, n, st, st, b)
    js += "}\n"
    assert s.count(A) == 1, f
    s = s.replace(A, js + A)
    open(f, 'w', encoding='utf8').write(s); print('cerca', f)
