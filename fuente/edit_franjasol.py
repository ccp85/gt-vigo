#!/usr/bin/env python3
"""Quita la lámina que flotaba en la Porta do Sol (franjasol.js), en las siete páginas. Repetible."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/franjasol.js',encoding='utf8').read()
INI,FIN='// ---------- Franja de la Porta do Sol (franjasol.js)','// ---------- fin de franjasol.js\n'
for f in sys.argv[1:] or ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+JS+s[j:]
    else:
        for a,b in(("function psolCrea(){",JS+"function psolCrea(){try{franjaSol()}catch(e){console.warn('franjaSol',e)}"),):
            assert s.count(a)==1,(f,s.count(a));s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('franja',f)
