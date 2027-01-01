# Playa viva (las siete páginas; después de edit_arenafina.py, al final de todo; se puede repetir). Mete playaviva.js y sus enganches: el tic,
# el sonido del mar y de la gente, el reloj que va más despacio al atardecer en la playa y la hora «tarde» más dorada.
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f) for f in ('index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html')]
MOD=open(os.path.join(AQUI,'playaviva.js'),encoding='utf-8').read().strip('\n')+'\n'
INI='// ---------- playa viva: olitas, marea, dunas';FIN='// ---------- fin de playaviva.js\n'
TR="try{restosTick()}catch(e){if(!window.__rpE){window.__rpE=1;console.warn('restos',e)}}";TP="try{pvTick(dt)}catch(e){if(PVI.err++<3)console.warn('playaviva',e)}"
H=[(TR,TR+TP),
 # nadie tumbado donde llega la marea
 ("let ok=!orilla(p.x,p.z,.05)&&!calle(p.x,p.z,.035);","const hO=ORI.Z.length?ORI.h(p.x,p.z):null;let ok=!orilla(p.x,p.z,.05)&&!calle(p.x,p.z,.035)&&!(hO!==null&&hO-ORI.WY<.030);"),
 ("srAmb('olas',Math.min(1,mar*1.5)*1.15","srAmb('olas',PVI.mar(Math.min(1,mar*1.5))*1.15"),
 ("srAmb('murmullo',SR.gen*","srAmb('murmullo',Math.max(SR.gen,PVI.gente())*"),
 ("CIELO.h=(CIELO.h+dt*24/CIELO.dur*(noche?2.2:1))%24","CIELO.h=(CIELO.h+dt*24/CIELO.dur*(noche?2.2:1)*(window.__PVI&&__PVI.lento?__PVI.lento():1))%24"),
 ("H={dia:12.5,tarde:19.2,noche:23.5}","H={dia:12.5,tarde:20.4,noche:23.5}")]
for f in PAGS:
 s=o=open(f,encoding='utf-8').read();q=os.path.basename(f)
 if INI in s:i=s.index(INI);j=s.index(FIN,i);s=s[:i]+MOD+s[j+len(FIN):]
 else:
  # después de lo último que usa al definirse: las gaviotas, el sonido y la gente de la playa
  k='// ---------- tiempo de Vigo: despejado, nubes';assert s.count(k)==1,(q,s.count(k));s=s.replace(k,MOD+k)
 for a,b in H:
  if b in s:continue
  if s.count(a)!=1:print(q,s.count(a),'falta',a[:60]);continue
  s=s.replace(a,b)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
