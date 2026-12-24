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
                ('if(performance.now()-t0>8)break}\n setTimeout(pasoBVH,16)','if(performance.now()-t0>(window.__PCA?.on?40:8))break}\n setTimeout(pasoBVH,16)'),
                ('window.__PCA?.on?40:','window.__PCA?.on?110:'),
                ('setTimeout(pasoBVH,16)}','setTimeout(pasoBVH,window.__PCA?.on?0:16)}'),
                ('setTimeout(subePaso,30)}\n','setTimeout(subePaso,window.__PCA?.on?0:30)}\n'),
                # materiales de cada zona, preparados antes de enseñarla también si ya se está dentro pero tapado
                ('if(R.compileAsync&&!driving)await','if(R.compileAsync&&(!driving||window.__PCA?.on))await'),
                # tapado casi no se dibuja: el tiempo es para cargar
                ('R.setAnimationLoop(()=>{if(FPSLIM.on)','R.setAnimationLoop(()=>{if(PCA.on){if(PCA.mudo){const n_=performance.now();if(n_-(PCA.td||0)<450)return;PCA.td=n_}PCA.f++}if(FPSLIM.on)'),
                ('if(n_-(PCA.td||0)<450)return;PCA.td=n_}PCA.f++}','if(n_-(PCA.td||0)<450)return;PCA.td=n_;setTimeout(()=>{PCA.td=performance.now()},0)}PCA.f++}'),
                # la vuelta de cámara va por tramos de distancia (r): solo mientras se dibuja, que el juego cambia pcam.far en cada imagen
                ("c.fov=O.f||55;c.updateProjectionMatrix();c.updateMatrixWorld()}return r0(sc,c)}","c.fov=O.f||55;const fr=c.far;if(O.r)c.far=Math.min(fr,O.r);c.updateProjectionMatrix();c.updateMatrixWorld();if(O.r)try{return r0(sc,c)}finally{c.far=fr;c.updateProjectionMatrix()}}return r0(sc,c)}"),
                # y la imagen no se pinta: solo se ponen al día las posiciones
                ("if(!driving){URF.uRfOn.value=0;ctl.update();","if(PCA.on&&PCA.mudo){scene.updateMatrixWorld();return}if(!driving){URF.uRfOn.value=0;ctl.update();"),
                # las zonas de alrededor del chalet se van bajando mientras se está en el menú (solo la descarga)
                ("precargar('centro').catch(()=>{});","precargar('centro').catch(()=>{});if(!window.LITE&&!window.SOLO_CARRERA)(async()=>{while(!ZMETA)await new Promise(r=>setTimeout(r,200));for(const z of ZMETA.zonas.map(z=>[z.id,zonaDist(z,86,33)]).filter(q=>q[1]<9).sort((a,b)=>a[1]-b[1]))if(!ZEST[z[0]])try{await precargar(z[0])}catch(e){delete PRE[z[0]]}})();")]:
        if b in s and (a not in s or a in b):print('=',end=' ');continue
        print(s.count(a),end=' ');s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok pantallacarga')
