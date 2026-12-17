# Arranque más suave (va al final de todo, en las siete páginas). Volver a ejecutarlo no cambia nada.
# subeZonas (cada 3 s y al acabar los árboles de choque) llama una tras otra a ~45 comprobaciones de zonas con detalle
# (Elíptica, Porta do Sol, Policarpo, Bolívar, Castro...). Cuando varias están listas a la vez, cada una monta su detalle
# en el momento (100-200 ms cada una) y se encadenaban en un solo bloqueo largo al empezar a conducir.
# Ahora cada pasada de subeZonas gasta como mucho ~20 ms en esas comprobaciones: las que no caben se dejan para una pasada
# extra 120 ms después (ninguna se salta más de 3 veces seguidas). Las comprobaciones solo miran si su zona está lista,
# así que saltarse una no cambia nada.
import sys, os, re
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
A = "const BVHQ=[];let bvhOn=false;"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_subezonas.py' in s:
        print('ya estaba', f); continue
    i = s.find('function subeZonas(){'); body = s[i:s.find('\n', i)]
    names = sorted(set(re.findall(r'(\w+Chk)\(\)', body)))
    names = [n for n in names if s.count('function %s(' % n) == 1]
    js = ("/*edit_subezonas.py: comprobaciones de subeZonas por tandas de ~20 ms*/const SZ={on:0,t0:0,pend:0,tm:0};window.__SZ=SZ;"
          + ''.join('{const f0=%s;let k=0;%s=function(...a){if(SZ.on&&performance.now()-SZ.t0>20&&k<3){k++;SZ.pend=1;return}k=0;return f0.apply(this,a)}}' % (n, n) for n in names)
          + "{const s0=subeZonas;subeZonas=function(){SZ.on=1;SZ.t0=performance.now();SZ.pend=0;try{return s0()}finally{SZ.on=0;if(SZ.pend){clearTimeout(SZ.tm);SZ.tm=setTimeout(()=>subeZonas(),120)}}}}\n")
    assert s.count(A) == 1, f
    s = s.replace(A, js + A)
    open(f, 'w', encoding='utf8').write(s); print('subezonas', f, len(names))
