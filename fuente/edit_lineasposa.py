#!/usr/bin/env python3
"""Mete lineasposa.js (marcas viales justo encima del asfalto), en las siete páginas. Repetible."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/lineasposa.js',encoding='utf8').read()
INI,FIN='// ---------- Marcas viales posadas en el asfalto (lineasposa.js)','// ---------- fin de lineasposa.js\n'
A="mk('ap9liso');ZROOTS.push(";B="mk('ap9liso');try{await lineasPosa(root)}catch(e){console.warn('lineasPosa',e)}mk('lineasPosa');ZROOTS.push("
for f in sys.argv[1:] or ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    a='// ---------- marcas viales rectas (edit_lineasrectas.py';assert s.count(a)==1,(f,s.count(a));s=s.replace(a,JS+a)
    if B not in s:assert s.count(A)==1,(f,s.count(A));s=s.replace(A,B)
    open(f,'w',encoding='utf8').write(s);print('lineasposa',f)
