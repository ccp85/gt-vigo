#!/usr/bin/env python3
"""Piso liso del enlace con Bouzas del circuito «Avenidas»: por cada punto, la altura del borde izquierdo y del derecho.
Entrada: alturas.json, [[índice, [21 alturas de lat -0,5 a 0,5 cada 0,05]]...], medidas en el juego con sueloOk2 y las zonas cargadas.
uso (desde la raíz): python3 fuente/herramientas/circuito_piso.py fuente/herramientas/circuito_alturas.json ; luego png_empaqueta.py"""
import json,sys
import numpy as np
F='vigo_circuito_facil.json';j=json.load(open(F));A=json.load(open(sys.argv[1]));lat=np.arange(-.5,.501,.05)
I=[a[0] for a in A];H=np.array([[np.nan if h is None else h for h in a[1]] for a in A],float);R=[]
for i,h in zip(I,H):
    l,r=j['wl'][i],j['wr'][i];m=(lat>-r-.03)&(lat<l+.03)&~np.isnan(h)
    if m.sum()<3:R.append([np.nan]*2);continue
    x,y=lat[m],h[m];y=np.minimum(y,np.median(y)+.12)          # nada de tejados ni muretes
    c=np.polyfit(x,y,1);f=np.polyval(c,x);w=y>=f-.004;c=np.polyfit(x[w],y[w],1) if w.sum()>2 else c   # plano por las calzadas, no por la mediana
    sube=np.percentile(y-np.polyval(c,x),92);c[1]+=max(0,sube);R.append([np.polyval(c,l),np.polyval(c,-r)])
R=np.array(R)
for c in(0,1):
    v=R[:,c];ok=~np.isnan(v);v=np.interp(np.arange(len(v)),np.where(ok)[0],v[ok]);g=np.exp(-.5*(np.arange(-15,16)/5)**2);g/=g.sum()
    R[:,c]=np.convolve(np.pad(v,15,'edge'),g,'valid')
# las aceras y bordillos que aún asoman dentro de la pista levantan el piso (con una rampa suave)
sube=np.zeros(len(R))
for k,(i,h) in enumerate(zip(I,H)):
    l,r=j['wl'][i],j['wr'][i];m=(lat>-r-.02)&(lat<l+.02)&~np.isnan(h);y=h[m]-(R[k,1]+(R[k,0]-R[k,1])*np.clip((lat[m]+r)/(l+r),0,1));y=y[y<.09];sube[k]=max(0,y.max()+.004) if len(y) else 0
sube=np.array([sube[max(0,k-4):k+5].max() for k in range(len(sube))]);g=np.exp(-.5*(np.arange(-6,7)/2.5)**2);g/=g.sum();R+=np.convolve(np.pad(sube,6,'edge'),g,'valid')[:,None]
n=len(R)                                                        # en las dos puntas empalma con la calzada de verdad, sin escalón
for k in range(14):
    w=k/14
    for q in(k,n-1-k):R[q]=R[q]*w+np.nanmedian(H[q][7:14])*(1-w)
p=np.array(j['p'])[I];j['pz']={'a':I[0],'b':[round(float(v),2) for v in(p[:,0].min()-.45,p[:,0].max()+.45,p[:,1].min()-.45,p[:,1].max()+.45)],'H':[[round(float(a),4),round(float(b),4)] for a,b in R]}
json.dump(j,open(F,'w'),separators=(',',':'));d=np.diff(R.mean(1));print('piso',len(R),'cuesta máx',np.abs(d).max().round(4),'por punto; peralte máx',np.abs(R[:,0]-R[:,1]).max().round(3),'sin medir',int(np.isnan(H).all(1).sum()))
