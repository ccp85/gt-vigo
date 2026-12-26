#!/usr/bin/env python3
"""Calles ensanchadas a su medida (Colón bajo y Areal): mete ensanche.js en las siete páginas, antes de cargaZona. Repetible.
Va después de edit_carriles.py; con datos nuevos hay que repetir edit_carriles.py y edit_urzaizcolon.py."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/ensanche.js',encoding='utf8').read()
INI,FIN='// ---------- Calles ensanchadas a su medida (ensanche.js)','// ---------- fin de ensanche.js\n'
A='root.name=id;await lineasRectas(root,id);';B="root.name=id;try{await ensZona(root,id)}catch(e){console.warn('ensanche',e);ENS.err=String(e)}await lineasRectas(root,id);"
for f in sys.argv[1:] or ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    a='function cargaZona(id,NP,k,N){';assert s.count(a)==1,f;s=s.replace(a,JS+a)
    if B not in s:assert s.count(A)==1,(f,s.count(A));s=s.replace(A,B)
    open(f,'w',encoding='utf8').write(s);print('ensanche',f)
