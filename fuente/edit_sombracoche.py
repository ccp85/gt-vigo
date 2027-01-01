# Sombra de los coches (sombracoche.js): mancha de contacto con la planta del coche y, con el motor nuevo (index y gpu), sombra del sol
# pegada a las ruedas y más nítida. Al final de todo, en las siete páginas; se puede repetir. ?sombracoche=0 compara.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'sombracoche.js'),encoding='utf8').read().strip('\n')
A,Z='// ---------- sombra de los coches (sombracoche.js)','// ---------- fin de sombracoche.js'
M="function manchaSombra(w,l){const m=new THREE.Mesh(new THREE.PlaneGeometry(l,w),SOMB_MAT)"
M2="function manchaSombra(w,l){if(SCO.on){w*=SCO.k;l*=SCO.k}const m=new THREE.Mesh(new THREE.PlaneGeometry(l,w),SOMB_MAT)"
CS=[("if(i===2)s.mapSize.set(1024,1024);","if(i===2)s.mapSize.set(1024,1024);else if(i===0&&SCO.on)s.mapSize.set(3072,3072);"),
    ("Math.min(CSMG.lejos,FOG.far+2));C.updateFrustums();","Math.min(CSMG.lejos,FOG.far+2));csmFina(C);C.updateFrustums();")]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        def r(a,b):
            global s
            assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
        r(M,JS+'\n'+M2);q='ok'
        if 'function csmNuevo' in s:
            for a,b in CS: r(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'sombra de los coches',f)
