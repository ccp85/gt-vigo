# Mundo abierto más fluido en el ordenador (dic 2026; mundofluido.js). Va al final de todo, en las siete páginas, después de
# edit_navidadfluida.py; se puede repetir. ?mundofluido=0 lo quita para comparar.
# 1) El reflejo del mar no se dibuja cuando los edificios o el terreno lo tapan (en coche, a pie o en skate).
# 2) Los barcos del Náutico no se dibujan de lejos si desde donde estás no se ve el mar.
# 3) Motor nuevo (index y gpu): la cascada lejana de sombras se rehace al girar o avanzar, y si no, cada 20 imágenes (antes
#    cada 3), y nunca en la misma imagen que la mediana. Las de cerca, igual que siempre.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'mundofluido.js'),encoding='utf8').read().strip('\n')
A,Z='// ---------- Mundo abierto fluido ·','// ---------- fin de mundofluido.js'
CS=("if(L[2]&&CSMG.f%3===0)L[2].shadow.needsUpdate=true",
 "if(L[2]&&CSMG.f%2===1){const d=pcam.getWorldDirection(CSMG.d2||(CSMG.d2=new THREE.Vector3())),u=CSMG.u2,k=CSMG.n2=(CSMG.n2||0)+1,p=pcam.position;"
 "if(!u||k>=10||MFL.off||u.d.dot(d)<.9976||u.p.distanceToSquared(p)>.16){CSMG.n2=0;if(u){u.d.copy(d);u.p.copy(p)}else CSMG.u2={d:d.clone(),p:p.clone()};L[2].shadow.needsUpdate=true}}")
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        def r(a,b,n=1):
            global s
            assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
        r("ARF.vis=ok;return ok}","if(ok&&!mflVeMar())ok=false;ARF.vis=ok;return ok}")
        r("sombrasTick();","try{mflTick()}catch(e){MFL.err=String(e)}sombrasTick();")
        if CS[0] in s: r(*CS)
        a='// ---------- Navidad fluida ·';r(a,JS+'\n'+a);q='ok'
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'mundo fluido',f)
