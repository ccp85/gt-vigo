#!/usr/bin/env python3
"""Las bicis ya no se transparentan: el TAA (imagenfinal.js) sigue el movimiento de cada bici. Cambia solo la parte del TAA del bloque
de imagenfinal.js por la de la fuente (el resto del bloque lo retocan otros scripts). Solo páginas WebGPU. Repetible.
uso: python3 fuente/edit_taabicis.py [index.html gpu.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));A,B='// ---- 1) TAA\n','// imagen acumulada con un toque de nitidez'
S=open(D+'/imagenfinal.js',encoding='utf8').read();N=S[S.index(A):S.index(B)]
for f in sys.argv[1:] or ['index.html','gpu.html']:
    s=open(f,encoding='utf8',newline='').read();assert s.count(A)==1 and s.count(B)==1,f
    s=s[:s.index(A)]+N+s[s.index(B):];open(f,'w',encoding='utf8',newline='').write(s);print('actualizado',f)
