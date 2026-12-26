#!/usr/bin/env python3
"""Coches aparcados en las plazas del centro (aparcadoscentro.js), en las siete páginas. Va después de edit_aparcados.py y edit_carriles.py. Repetible."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/aparcadoscentro.js',encoding='utf8').read()
INI,FIN='// ---------- Coches aparcados en las calles del centro (aparcadoscentro.js)','// ---------- fin de aparcadoscentro.js\n'
for f in sys.argv[1:] or ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    a='function updateTraffic(dt){';assert s.count(a)==1,f;s=s.replace(a,JS+a)
    s=s.replace('function choqueTrafico(){apnChoca();','function choqueTrafico(){')
    a='for(const c of (PIE?[...TRAF,...APARC]:APARC)){';b='if(!MOTO)try{apnChoca()}catch(e){}'+a
    if b not in s:assert s.count(a)==1,(f,s.count(a));s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('aparcados centro',f)
