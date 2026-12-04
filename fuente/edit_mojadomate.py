# Móvil: la tierra salía negra en algunas zonas. nitido.js pasa a mate (Lambert) los materiales sin brillo propio y lo
# detectaba leyendo el texto de onBeforeCompile; cuando otro parche (orilla.js) envuelve el del suelo mojado, el texto ya no
# lo muestra, el material pasaba a Lambert con el código del charco dentro y no compilaba. Ahora mira userData.mo.
# Toca las siete páginas (nitido.js solo actúa con window.LITE). Repetible.
import os
for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html']:
    if not os.path.exists(f):continue
    s=open(f,encoding='utf8').read()
    A="if(m.lightMap||m.envMap||m.userData&&m.userData.noMate)return false;"
    B="if(m.lightMap||m.envMap||m.userData&&m.userData.noMate)return false;if(m.userData&&m.userData.mo){NO.add(m);return false}   // suelo mojado (aunque lo envuelva otro parche, p. ej. la orilla)"
    if B in s:print('ya',f);continue
    assert s.count(A)==1,(f,s.count(A));open(f,'w',encoding='utf8').write(s.replace(A,B));print('ok mojadomate',f)
