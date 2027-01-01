# Arena fina (las siete páginas, al final de todo; se puede repetir). Vuelve a meter orilla.js (arena con textura y relieve, tono de cada
# playa, ondas del viento de unos 10 cm, zonas pisoteadas, granos que brillan y lomas suaves), el mismo sombreado en TSL (bloque «arena»
# de gpu_tsl.js) donde está el motor nuevo, y restosplaya.js (algas, conchas, palos y piedras en la pleamar y arena contra el muro).
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f) for f in ('index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html')]
lee=lambda f:open(os.path.join(AQUI,f),encoding='utf-8').read()
ORI=lee('orilla.js').strip('\n')+'\n';RES=lee('restosplaya.js').strip('\n')+'\n'
def tramo(s,a,b):
 assert s.count(a)==1,a
 i=s.index(a);return i,s.index(b,i)
TA,TB="else if(tipo==='arena'){","else if(tipo==='oriT'){"
t=lee('gpu_tsl.js');i,j=tramo(t,TA,TB);TSL=t[i:j]
GPU=[
 ("m.needsUpdate=true;return m}\n// lo viejo","m.needsUpdate=true;gpuFx('arena',m);return m}\n// lo viejo"),# la clave lleva la máscara: con la misma clave, el motor nuevo usaba en todas las zonas la máscara de la primera y la lámina vieja tapaba la orilla
 ("'|oriT';m.needsUpdate=true}","'|oriT'+U.uOriM.value.uuid;m.needsUpdate=true;gpuFx('oriT',m,U)}")]
HU='// ---------- fin de huellas.js\n';INI='// ---------- restos de la marea y arena contra el muro (restosplaya.js';FIN='// ---------- fin de restosplaya.js\n'
TK="try{huellasTick(dt)}catch(e){if(!window.__huE){window.__huE=1;console.warn('huellas',e)}}";TR="try{restosTick()}catch(e){if(!window.__rpE){window.__rpE=1;console.warn('restos',e)}}"
for f in PAGS:
 s=o=open(f,encoding='utf-8').read();q=os.path.basename(f);O=ORI
 if 'function gpuFx(' in s:
  for a,b in GPU:
   assert O.count(a)==1,(q,a);O=O.replace(a,b)
  i,j=tramo(s,TA,TB);s=s[:i]+TSL+s[j:]
 i,j=tramo(s,'// ---------- orillas de las playas y arena realista (orilla.js','// ---------- fin de orilla.js\n');s=s[:i]+O+s[j:]
 if INI in s:i,j=tramo(s,INI,FIN);s=s[:i]+RES+s[j+len(FIN):]
 else:
  assert s.count(HU)==1,q;s=s.replace(HU,HU+RES)
 if TR not in s:
  assert s.count(TK)==1,q;s=s.replace(TK,TK+TR)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
