# Subir los edificios al terreno más deprisa (va al final de todo, en las siete páginas). Volver a ejecutarlo no cambia nada.
# subeMalla mira, para cada vértice de la base de cada edificio (hasta 24) y en 8 direcciones, la altura de la acera o la
# calzada de delante con un rayo contra el suelo: cientos de rayos por edificio. Con el perfilador, al cargar el centro y
# conducir, eran ~7 de cada 10 s de bloqueo de los rayos de toda la carga.
#  - Las alturas del suelo se guardan por cuadritos de ~6 cm (el suelo junto a una fachada es casi plano): los vértices
#    repetidos de una base y los edificios pegados ya no vuelven a lanzar el mismo rayo. La memoria se vacía cada 5 s.
#  - De cada base se usan como mucho 12 vértices repartidos (antes 24): el resultado es el 10 % más bajo, igual de claro.
# Y en centroFachadas, la prueba de si delante de una pared hay suelo libre (lib: un rayo al suelo y otro a los edificios)
# también se guarda por cuadritos de ~13 cm: las paredes vecinas preguntaban casi por los mismos puntos (~6 de cada 10 s
# de las fachadas del centro).
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
R = [
    ("for(const[c,e] of C){const fsL=[];for(const i of e.v){V.fromBufferAttribute(pos,i).applyMatrix4(mw);let gy=null;",
     "/*edit_subemalla.py*/const ah_=performance.now();if(ah_-SMC.t>5000){SMC.m.clear();SMC.t=ah_}\n for(const[c,e] of C){const fsL=[],ev=e.v.length>12?e.v.filter((_,q)=>q%Math.ceil(e.v.length/12)===0):e.v;for(const i of ev){V.fromBufferAttribute(pos,i).applyMatrix4(mw);let gy=null;"),
    ("for(const[dx,dz] of DIRS){const t=cell(V.x+dx,V.z+dz).t;if(t!==1&&t!==2&&t!==5)continue;const g_=sueloRap(V.x+dx,V.z+dz);",
     "for(const[dx,dz] of DIRS){const t=cell(V.x+dx,V.z+dz).t;if(t!==1&&t!==2&&t!==5)continue;const kq=Math.round((V.x+dx)*1000)*1e7+Math.round((V.z+dz)*1000);let g_=SMC.m.get(kq);if(g_===undefined){g_=sueloRap(V.x+dx,V.z+dz);SMC.m.set(kq,g_)}"),
    ("function subeMalla(o){", "const SMC={m:new Map(),t:0,l:new Map(),tl:0};\nfunction subeMalla(o){"),
    ("{const lib=(x,y)=>{const g=sueloRap(x,y);return g!=null&&repAltura(x,y,repMallas(x,y))<g+.012},",
     "{const lib=(x,y)=>{const ah_=performance.now();if(ah_-SMC.tl>5000){SMC.l.clear();SMC.tl=ah_}const kq=Math.round(x*500)*1e7+Math.round(y*500);let r_=SMC.l.get(kq);if(r_===undefined){const g=sueloRap(x,y);r_=g!=null&&repAltura(x,y,repMallas(x,y))<g+.012;SMC.l.set(kq,r_)}return r_},"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_subemalla.py' in s and 'SMC.l.get' in s:
        print('ya estaba', f); continue
    if 'edit_subemalla.py' in s:   # versión anterior: solo falta lo de las fachadas
        a, b = R[3]; assert s.count(a) == 1, (f, a[:40]); s = s.replace(a, b)
        s = s.replace("const SMC={m:new Map(),t:0};", "const SMC={m:new Map(),t:0,l:new Map(),tl:0};")
        open(f, 'w', encoding='utf8').write(s); print('subemalla actualizado', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:40]); s = s.replace(a, b)
    open(f, 'w', encoding='utf8').write(s); print('subemalla', f)
