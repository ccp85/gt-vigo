# Coches aparcados de Samil con los modelos del tráfico (aparcados.js) en las siete páginas; después de edit_cochesmejor.py. Repetible.
# Y los coches nuevos de las campas del puerto (apcCampa) y su hueco para la autoescuela (APC.quita).
# También cambia fuente/edit_samil2.py, que es de donde salen los coches de cajas (quedan para el móvil).
import os
D=os.path.dirname(os.path.abspath(__file__))
JS=open(os.path.join(D,'aparcados.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- coches aparcados de verdad (aparcados.js)';FIN='// ---------- fin de aparcados.js\n'
VIEJO="add(new THREE.BoxGeometry(.075,.016,.03),cm,cx,zz+.014,sp-.0,ry);"
NUEVO="if(apcPon(cx,zz+.0045,sp,ry,c))continue;"+VIEJO
for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html',os.path.join(D,'edit_samil2.py'),os.path.join(D,'edit_puerto.py'),os.path.join(D,'autoescuela.js')]:
    if not os.path.exists(f): continue
    s=open(f,encoding='utf8').read();pag=f.endswith('.html')
    if NUEVO not in s and VIEJO in s: s=s.replace(VIEJO,NUEVO)
    if pag: assert NUEVO in s,f
    V2="if(!CAR.length)return;const body=new THREE.BoxGeometry(.06,";N2="PTO.coches=CAR.length;if(CAR.length&&apcCampa(CAR))return;"+V2
    if N2 not in s and V2 in s: s=s.replace(V2,N2);print('  campa',f)
    V3="function aeCampa(quitar){";N3=V3+"APC.quita=quitar?[AEZ.x0-.06,AEZ.x1+.06,AEZ.y0-.06,AEZ.y1+.06]:null;"
    if N3 not in s and V3 in s: s=s.replace(V3,N3);print('  autoescuela',f)
    if pag:
        if INI in s: a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
        else:
            q="// ---------- árboles realistas (arbolreal.js)";assert s.count(q)==1,f;s=s.replace(q,JS+q)
            t="queueMicrotask(arrCerca);";assert s.count(t)==1,f;s=s.replace(t,t+"queueMicrotask(apcTick);")
    open(f,'w',encoding='utf8').write(s);print('ok aparcados',f)
