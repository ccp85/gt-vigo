# Coches aparcados de Samil con los modelos del tráfico (aparcados.js) en las siete páginas; después de edit_cochesmejor.py. Repetible.
# También cambia fuente/edit_samil2.py, que es de donde salen los coches de cajas (quedan para el móvil).
import os
D=os.path.dirname(os.path.abspath(__file__))
JS=open(os.path.join(D,'aparcados.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- coches aparcados de verdad (aparcados.js)';FIN='// ---------- fin de aparcados.js\n'
VIEJO="add(new THREE.BoxGeometry(.075,.016,.03),cm,cx,zz+.014,sp-.0,ry);"
NUEVO="if(apcPon(cx,zz+.0045,sp,ry,c))continue;"+VIEJO
for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html',os.path.join(D,'edit_samil2.py')]:
    if not os.path.exists(f): continue
    s=open(f,encoding='utf8').read();pag=f.endswith('.html')
    if NUEVO not in s:
        assert s.count(VIEJO)==1,(f,s.count(VIEJO));s=s.replace(VIEJO,NUEVO)
    if pag:
        if INI in s: a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
        else:
            q="// ---------- árboles realistas (arbolreal.js)";assert s.count(q)==1,f;s=s.replace(q,JS+q)
            t="queueMicrotask(arrCerca);";assert s.count(t)==1,f;s=s.replace(t,t+"queueMicrotask(apcTick);")
    open(f,'w',encoding='utf8').write(s);print('ok aparcados',f)
