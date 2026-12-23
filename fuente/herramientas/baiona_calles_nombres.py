# Nombres de las calles de Baiona para el rótulo #calle (zonanombre.js): baiona_osm_calles.json (© colaboradores de OpenStreetMap, ODbL)
# pasado al juego con baiona_geo.py. Sale baiona_calles.json, con el formato de vigo_calles.json: [nombre, categoría, [[x,z,x,z...],...]].
# Sabarís y A Ramallosa (x > -24) ya están en vigo_calles.json. uso, desde la raíz: python3 fuente/herramientas/baiona_calles_nombres.py
import json,os,sys
import numpy as np, cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from baiona_geo import construye,en
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
W,_=construye(R);O=json.load(open(os.path.join(R,'fuente/herramientas/baiona_osm_calles.json')))
M=json.load(open(os.path.join(R,'vigo_mapa.json')));I=np.round(cv2.imread(os.path.join(R,'vigo_mapa.png'))[...,2]/40)
CAT={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':3};D={};ok=n=0
for w in O:
    t=w['t'];h=t.get('highway')
    if not h or not t.get('name') or h in('steps','path') or len(w['p'])<2: continue
    p=np.array(w['p']);q=W(en(p[:,0],p[:,1]))
    if (q[:,0]>-24).any() or (q[:,0]<-82).any() or (q[:,1]>202).any(): continue
    for x,z in q:
        i,j=int((x-M['ox'])*M['res']),int((z-M['oy'])*M['res']);n+=1;ok+=(I[j-2:j+3,i-2:i+3]==2).any()
    d=D.setdefault(t['name'],[CAT.get(h,5),[]]);d[0]=min(d[0],CAT.get(h,5));d[1].append([round(float(v),3) for v in q.ravel()])
L=[[k,v[0],v[1]] for k,v in sorted(D.items())]
json.dump(L,open(os.path.join(R,'baiona_calles.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(L),'calles; puntos sobre calzada del juego:',ok,'/',n)
