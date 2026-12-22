# Foto de 6 caras sin errores de la tarjeta (va al final de todo; index, webgl, gpu e indexm). Volver a ejecutarlo no cambia nada.
# Los charcos y el suelo mojado leen la foto de 6 caras (RCUBO.rt) para reflejar la ciudad, y la foto se hacía dibujando la
# ciudad... con ese mismo suelo dentro, leyendo la textura en la que se estaba dibujando. WebGPU lo rechaza: cada cara daba
# un error ("writable usage and another usage in the same synchronization scope"), la pasada entera se tiraba (la foto
# no se actualizaba) y la consola se llenaba de errores (unos 14 por segundo, que también cuestan). Ahora hay dos fotos:
# se dibuja en una mientras el suelo lee la otra, y al terminar se cambian (en WebGL quita el aviso "Feedback loop").
# Los nudos del suelo mojado que leen la foto se apuntan al crearlos (rcuboReg); buscarlos recorriendo los sombreados
# daba parones de 200-400 ms.
# Además (lotes_pc.js) los tejados del motor nuevo también se juntan en lotes (cada uno con su color por vértice).
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html'] if os.path.exists(f)]
F = ("\n// dos fotos (edit_cubo.py): se dibuja en RCUBO.rt mientras el suelo mojado lee RCUBO.rt2; al terminar se cambian.\n"
     "// El suelo mojado apunta aquí (rcuboReg) los nudos con los que lee la foto: así no hay que buscarlos por los sombreados.\n"
     "function rcuboReg(n){(RCUBO.nodos||(RCUBO.nodos=[])).push(n);if(RCUBO.lee)n.value=RCUBO.lee;return n}\n"
     "function rcuboLee(){if(!RCUBO.rt)return;if(!RCUBO.rt2)RCUBO.rt2=new (THREE.CubeRenderTarget||THREE.WebGLCubeRenderTarget)(RCUBO.rt.width,{type:THREE.HalfFloatType,generateMipmaps:false});"
     "const t=RCUBO.rt2.texture;RCUBO.lee=t;for(const n of RCUBO.nodos||[])if(n.value!==t)n.value=t}\n"
     "function rcuboCambia(){if(!RCUBO.rt2)return;const a=RCUBO.rt;RCUBO.rt=RCUBO.rt2;RCUBO.rt2=a;RCUBO.lee=a.texture;for(const n of RCUBO.nodos||[])n.value=a.texture}")
R = [
    ("const env=TSL.cubeTexture(RCUBO.rt.texture,normalize(rd.add(rp))).rgb;",
     "const env=rcuboReg(TSL.cubeTexture(RCUBO.rt.texture,normalize(rd.add(rp)))).rgb;"),
    ("const RCUBO={cc:null,rt:null,pm:null,out:null,face:0,t:-99,mal:false,far:6};window.__RCUBO=RCUBO;",
     "const RCUBO={cc:null,rt:null,pm:null,out:null,face:0,t:-99,mal:false,far:6};window.__RCUBO=RCUBO;" + F),
    ("sh.autoUpdate=false;UCUT.uCut.value=0;UENV.uEnvOn.value=0;UENV.uEnvC.value=null;",
     "rcuboLee();sh.autoUpdate=false;UCUT.uCut.value=0;UENV.uEnvOn.value=0;UENV.uEnvC.value=null;"),
    ("if(RCUBO.face>0||RCUBO.listo){UENV.uEnvC.value=RCUBO.rt.texture;",
     "if(RCUBO.face>0||RCUBO.listo){UENV.uEnvC.value=RCUBO.lee||RCUBO.rt.texture;"),
    ("RCUBO.out=RCUBO.pm.fromCubemap(RCUBO.rt.texture,RCUBO.out);",
     "RCUBO.out=RCUBO.pm.fromCubemap(RCUBO.rt.texture,RCUBO.out);rcuboCambia();"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_cubo.py' in s:
        # versión anterior (buscaba los nudos recorriendo los sombreados: parones de 200-400 ms): se sustituye
        if 'function rcuboReg(' not in s:
            i = s.index("\n// dos fotos (edit_cubo.py)"); j = s.index("function rcuboCambia(){", i); k = s.index("\n", j)
            s = s[:i] + F + s[k:]
            a, b = R[0]; assert s.count(a) <= 1, (f, a); s = s.replace(a, b)   # webgl.html no tiene suelo TSL
            open(f, 'w', encoding='utf8').write(s); print('cubo actualizado', f)
        else: print('ya estaba', f)
        continue
    for a, b in R:
        if a.startswith('const env=') and s.count(a) == 0: continue   # webgl.html no tiene suelo TSL
        assert s.count(a) == 1, (f, a); s = s.replace(a, b)
    open(f, 'w', encoding='utf8').write(s); print('cubo', f)
