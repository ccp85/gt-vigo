# La calidad que eliges no baja sola (las siete páginas; va al final de todo, después de edit_calidadviva.py, edit_imagenfinal.py
# y edit_luzrebote.py; se puede repetir). Con 🎨 Alta o Máxima, o con los efectos puestos a mano con G, ya no se apagan solos los
# efectos de imagen, la luz rebotada ni los reflejos, tampoco en las carreras. La resolución y la distancia sí se siguen ajustando.
# La bajada automática queda solo para quien elige «Auto» en 🎨. window.__CALFIJA() dice si está fijada.
import os,sys
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
C='window.__CALFIJA&&__CALFIJA()'
DEF=("window.__CALFIJA=()=>{let g=null;try{g=localStorage.getItem('gtvigo_calidad')}catch(e){}"
     "return g!=='auto'&&/^(alta|maxima)$/.test(window.CALIDAD||'')};   // calidad fijada por el jugador (edit_calfija.py)\n ")
CAMBIOS=[ # (antes, después, obligatorio)
 ("window.GAMA_BAJA=b})();",DEF+"window.GAMA_BAJA=b})();",True),
 ("POST.on=!POST.on;try{","POST.on=!POST.on;POST.fijo=POST.on;try{",True),
 ("if(POST.on&&RACE.fase==='carrera'&&!window.__TRAILER){","if(POST.on&&!POST.fijo&&!("+C+")&&RACE.fase==='carrera'&&!window.__TRAILER){",True),
 ("window.__TRAILER||POST.fijo)return;IMF.t=","window.__TRAILER||POST.fijo||"+C+")return;IMF.t=",False),
 ("if(L.mal>=3&&!L.nivel){","if(L.mal>=3&&!L.nivel&&!POST.fijo&&!("+C+")){",False),
 # elegir otra vez la misma calidad la vuelve a aplicar y la deja guardada
 ("if(v===window.CALIDAD){cierra();return}","if(v===window.CALIDAD&&!window.__calidad){cierra();return}",False),
 ("if(v===(window.CALIDAD||'auto'))return;if(window.__calidad&&","if(v===(window.CALIDAD||'auto')&&!window.__calidad)return;if(window.__calidad&&",False)]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read();n=0
    for a,b,ob in CAMBIOS:
        if b in s:continue
        k=s.count(a);assert k==1 or (k==0 and not ob),(f,k,a)
        if k:s=s.replace(a,b);n+=1
    open(f,'w',encoding='utf8',newline='').write(s);print('ok calfija',f,n)
