# Senda do Lagares: final en la arena de Samil con el salto grande. Va después de lagares_hornear.py (se puede repetir).
# Uso, desde la raíz del repo:  python3 fuente/herramientas/lagares_samil.py
# Alarga lagares.json desde s=155,7 con lagares_samil.json: [x, z, suelo, suelo a -0,14, suelo a +0,14] cada 0,05 u, medido con rayos en el juego.
# La senda baja del césped a la playa (tipo de suelo k = 3, arena), coge la rampa (ra: [s, alto, ancho, nombre, largo, grande]) y cae en la arena, entre
# la orilla y el paseo. Ojo: se mide con Samil ya cargado del todo; antes sale otra orilla.
import json
D=json.load(open('lagares.json'));R=json.load(open('fuente/herramientas/lagares_samil.json'));p=D['p'];I=round(155.7/p)+1
S,H,W,L,FIN=157.22,.16,.1,.42,158.8
ARENA=156.5
for k in('x','z','y','yl','yr','k'):D[k]=D[k][:I]
y=[r[2]+.002 for r in R];y=[sum(y[max(0,i-2):i+3])/len(y[max(0,i-2):i+3]) for i in range(len(y))];y0=D['y'][-1]
y=[y0+(v-y0)*min(1,(i+1)/5) for i,v in enumerate(y)]
for i,r in enumerate(R):
    D['x'].append(r[0]);D['z'].append(r[1]);D['y'].append(round(y[i],4));D['yl'].append(round(r[3],4));D['yr'].append(round(r[4],4));D['k']+='3' if 155.7+(i+1)*p>ARENA else '0'
D['fin']=FIN;D['tr'][-1][4]=FIN;D['ra']=[r for r in D['ra'] if len(r)<5]+[[S,H,W,'Salto de Samil',L,1]]
D['mo']=[q for q in D['mo'] if q[0]<155.25]+[[round(155.9+i*.16,2),0,.018] for i in range(6)]
json.dump(D,open('lagares.json','w'),ensure_ascii=False,separators=(',',':'));print('senda hasta',round((len(D['x'])-1)*p,2),'meta',FIN)
