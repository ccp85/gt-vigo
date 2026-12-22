# Pantalla de carga con frases (pantallacarga.js), en las siete páginas; va al final de todo. Se puede repetir.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'pantallacarga.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Pantalla de carga (pantallacarga.js)'
FIN='// ---------- fin de pantallacarga.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1,f
        s=s.replace('function subePaso(){',JS+'function subePaso(){')
    # con la pantalla puesta nadie ve los parones: las colas de preparación trabajan más por paso
    for a,b in [('bud=driving&&!window.LITE?5:12;','bud=window.__PCA?.on?40:driving&&!window.LITE?5:12;'),
                ('bud=driving&&!window.LITE?6:Math.min(80,','bud=window.__PCA?.on?40:driving&&!window.LITE?6:Math.min(80,'),
                ('if(performance.now()-t0>8)break}\n setTimeout(pasoBVH,16)','if(performance.now()-t0>(window.__PCA?.on?40:8))break}\n setTimeout(pasoBVH,16)')]:
        print(f,s.count(a),end=' ');s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok pantallacarga')
