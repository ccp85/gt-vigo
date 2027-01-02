import sys,os
# ================= Senda do Lagares fluida (lagaresfluido.js) =================
# El minijuego de la bici a más fps y sin parones. En las cuatro páginas del mundo abierto (index, indexm, webgl y gpu), al final de todo: después de
# edit_mundofluido.py, edit_lagares.py, edit_xunqueira.py y edit_taabicis.py. Se puede repetir; ?lagfluido=0 compara.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'lagaresfluido.js'),encoding='utf8').read().strip('\n')+'\n'
A='// ---------- Senda do Lagares fluida · lagaresfluido.js';Z='// ---------- fin de lagaresfluido.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        a='R.setAnimationLoop(()=>{';assert s.count(a)==1,(f,s.count(a));s=s.replace(a,JS+a);q='ok'
        # por debajo de 45 fps la conducción se calcula dos veces por imagen; la senda ya lleva sus propios pasos
        b='const ns=d0>1/45?2:1';assert s.count(b)==1,(f,s.count(b));s=s.replace(b,'const ns=d0>1/45&&!LGR.on?2:1')
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'lagares fluida',f)
