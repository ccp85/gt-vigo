# Entrar enseguida: primero la casa, luego la ciudad (entradarapida.js, ene 2027). Solo index y gpu (WebGPU); el resto de páginas no cambia.
# Va al final de todo, después de edit_montatrozos.py, edit_pantallacarga.py, edit_compilagpu.py y edit_chalet.py. Se puede repetir.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'entradarapida.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Entrar enseguida: primero la casa, luego la ciudad (entradarapida.js';FIN='// ---------- fin de entradarapida.js\n'
ANT='// ---------- fin de compilagpu.js\n'
# las colas de montaje: lo que sobra de cada imagen
CAMBIOS=[('window.__PCA?.on?110:','window.__RAP?.act?__RAP.ms():window.__PCA?.on?110:',5),
 ('(window.__PCA&&__PCA.on?110:10)','(window.__RAP?.act?__RAP.ms():window.__PCA&&__PCA.on?110:10)',1),
 ('setTimeout(pasoBVH,window.__PCA?.on?0:16)','setTimeout(pasoBVH,window.__PCA?.on?0:window.__RAP?.on?2:16)',1),
 ('setTimeout(subePaso,window.__PCA?.on?0:30)','setTimeout(subePaso,window.__PCA?.on?0:window.__RAP?.on?2:30)',1),
 # las demás zonas, cuando ya se ha entrado
 ("ZEST[id]='cargando';const z=ZMETA.zonas.find(q=>q.id===id);","ZEST[id]='cargando';if(window.__RAP)await __RAP.deja(id);const z=ZMETA.zonas.find(q=>q.id===id);",1),
 # mientras se monta la ciudad no se juzga si el equipo va lento: ni baja la calidad sola ni sale el aviso de la versión clásica
 ('if(document.hidden||!document.hasFocus()||(m&&!m.hidden)){malo=0;','if(document.hidden||!document.hasFocus()||window.__PCA?.on||window.__RAP?.on||(m&&!m.hidden)){malo=0;',0),
 ('if(window.NOADAPT||ah_-RA.t<4000){}','if(window.NOADAPT||window.__RAP?.on||ah_-RA.t<4000){}',1),
 ('window.__TRAILER||POST.fijo||window.__CALFIJA&&__CALFIJA())return;IMF.t','window.__TRAILER||POST.fijo||window.__RAP?.on||window.__CALFIJA&&__CALFIJA())return;IMF.t',1),
 # los materiales del centro no se preparan todos antes de enseñarlo: van entrando
 ('if(R.compileAsync&&(!driving||window.__PCA?.on))await','if(R.compileAsync&&!(window.__RAP&&__RAP.casa())&&(!driving||window.__PCA?.on))await',1)]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:assert s.count(ANT)==1,f;s=s.replace(ANT,ANT+JS)
    for a,b,n in CAMBIOS:
        limpio=s.replace(b,'\0');k=limpio.count(a)
        assert k+limpio.count('\0')>=n,(f,a,k);s=limpio.replace(a,b).replace('\0',b);print(k,end=' ')
    open(f,'w',encoding='utf8',newline='').write(s);print('entradarapida',f)
