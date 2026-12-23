#!/usr/bin/env python3
"""Hojas sin puntitos azules (calidad máxima). Solo páginas WebGPU; va al final de todo, después de edit_imagenfinal.py. Repetible.
Las hojas (alphaToCoverage) guardan en su borde una opacidad parcial; sin multimuestreo (TAA) esa opacidad llegaba al lienzo y
por ella asomaba el azul del fondo de la página. Ahora la imagen final sale siempre opaca (jugando, el cielo cubre todo).
uso: python3 fuente/edit_hojasopacas.py [index.html gpu.html]"""
import sys
C=[("const col=sp.getTextureNode('output'),dep=sp.getTextureNode('depth');",
    "const col=sp.getTextureNode('output'),dep=sp.getTextureNode('depth'),opa=T.float(1);   // opa: la imagen sale opaca del todo (edit_hojasopacas.py)"),
   ("T.convertToTexture(T.vec4(base,col.a))","T.convertToTexture(T.vec4(base,opa))"),
   ("base.add(b.rgb).add(sol),col.a)));pp.outputNode","base.add(b.rgb).add(sol),opa)));pp.outputNode")]
for f in sys.argv[1:] or ['index.html','gpu.html']:
    s=open(f,encoding='utf8',newline='').read()
    if C[0][1] in s: print('ya estaba',f);continue
    for a,b in C:
        assert s.count(a)==1,(f,s.count(a),a);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok hojas opacas',f)
