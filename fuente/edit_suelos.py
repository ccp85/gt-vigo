#!/usr/bin/env python3
"""Mete suelos.js y sus enganches en las páginas WebGPU (va después de edit_realistapbr.py, que lleva en realista.js las llamadas). Repetible.
uso (desde la raíz): python3 fuente/edit_suelos.py [index.html gpu.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/suelos.js',encoding='utf8').read()
INI,FIN='// ---------- Suelos realistas (suelos.js)','// ---------- fin de suelos.js\n'
P=[(" if(RL.on&&tipo==='mo')rlMo(m,k);"," if(SL.on&&tipo==='mv')slMarca(m);\n if(RL.on&&tipo==='mo')rlMo(m,k);"),
 # el grano de antes en la calzada (manchas de 17 y 48 cm) sobra con la piedra de verdad
 ("  if(k>.95){const man=vn(q.mul(7))","  if(k>.95&&!(SL.on&&m.name==='calzada')){const man=vn(q.mul(7))"),
 # tapa del bordillo: 16 cm de granito por dentro del borde de la acera
 ("   o.x+=mx;o.z+=mz;o.k++};","   if(tira){const w=-.0023,ox=nx*w,oz=nz*w,h=.0007,U=[[ax,ay+h,az],[bx,by+h,bz],[bx+ox,by+h,bz+oz],[ax+ox,ay+h,az+oz]],s=(bx-ax)*oz-(bz-az)*ox;for(const i of (s<0?[0,1,2,0,2,3]:[0,2,1,0,3,2])){const v=U[i];P.push(v[0],v[1],v[2]);N.push(0,1,0);C.push(base[0]*1.06,base[1]*1.06,base[2]*1.06)}}\n   o.x+=mx;o.z+=mz;o.k++};"),
 ("const lado=(p,a,b,d,base)=>{","const lado=(p,a,b,d,base,tira)=>{"),
 ("lado(p,pt[s0],pt[e],dm,base);","lado(p,pt[s0],pt[e],dm,base,e.data===undefined&&BORD&&m.t===TIPO.acera);"),
 ("const {id,mallas,col}=e.data;","const {id,mallas,col,BORD}=e.data;"),
 ("W.postMessage({id,mallas,col},tr)","W.postMessage({id,mallas,col,BORD:typeof SL!=='undefined'&&SL.on},tr)"),
 ("new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});\n   root.updateMatrixWorld(true);","new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});if(SL.on)slBordillo(mat);\n   root.updateMatrixWorld(true);")]
P=[(a,b.replace("e.data===undefined&&BORD","BORD")) for a,b in P]
for f in sys.argv[1:] or ['index.html','gpu.html']:
    s=open(f,encoding='utf8').read();n=0
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    for a,b in P:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b);n+=1
    a='// ---------- fin de realista.js\n';assert s.count(a)==1;s=s.replace(a,a+JS)
    open(f,'w',encoding='utf8').write(s);print('suelos',f,'enganches nuevos:',n)
