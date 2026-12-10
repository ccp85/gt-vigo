# Look cartoon de prueba (toon.js), en las cuatro páginas del mundo abierto (index, webgl, indexm y gpu); va al final de todo.
# Solo actúa con ?toon=1 (zona de prueba del puerto) o ?toon=todo en la dirección. Ver el comentario de toon.js.
# En las páginas con WebGPU (index y gpu) mete además la tinta (contornos) en el posprocesado de gpu_post.
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'toon.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Look cartoon de prueba (toon.js)'
FIN = '// ---------- fin de toon.js\n'
HOOK = "try{pdrChk()}catch(e){console.warn('padredonrua',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado toon', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{toonChk()}catch(e){console.warn('toon',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok toon', f)
POST_A = "const gr=grade(T.renderOutput(T.vec4(base.add(b.rgb).add(sol),col.a)));"
POST_B = "const _tt=typeof toonTintaNodo==='function'?toonTintaNodo(T,dep,vz):null;const gr=grade(T.renderOutput(T.vec4(_tt?base.add(b.rgb).add(sol).mul(_tt):base.add(b.rgb).add(sol),col.a)));"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if POST_B in s or POST_A not in s: continue
    assert s.count(POST_A) == 1, f
    s = s.replace(POST_A, POST_B); open(f, 'w', encoding='utf8').write(s); print('tinta en el posprocesado', f)
