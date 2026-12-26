#!/usr/bin/env python3
"""Carriles reales en el centro: mete carriles.js y la versión nueva de lineasrectas.js en las siete páginas. Repetible."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));L=lambda f:open(D+'/'+f,encoding='utf8').read()
JS,LR=L('carriles.js'),L('lineasrectas.js').strip('\n')
INI,FIN='// ---------- Carriles de verdad en el centro (carriles.js)','// ---------- fin de carriles.js\n'
LI='// ---------- marcas viales rectas (edit_lineasrectas.py';ZF='\nfunction cargaZona(id,NP,k,N){'
for f in sys.argv[1:] or ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    # lineasrectas.js: del comentario de cabecera al final de su bloque
    assert s.count(LI)==1,f;i=s.index(LI);e='window.__lineasDecodifica=decodifica;\n})();';j=s.index(e,i)+len(e);assert j-i<60000,(f,j-i);s=s[:i]+LR+s[j:]
    a='function updateTraffic(dt){';assert s.count(a)==1,f;s=s.replace(a,JS+a)
    for a,b in (("const off=(c.r.c==='m'?.02:.04)+(c.lat||0);","const off=crrOff(c,dt)+(c.lat||0);"),("const off=(c.r.c==='m'?.02:.04)+l;for(const d of[0,.08,.16])","const off=crrFijo(c)+l;for(const d of[0,.08,.16])")):
        if b not in s:assert s.count(a)==1,(f,s.count(a),a);s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('carriles',f)
