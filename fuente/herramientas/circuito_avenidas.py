#!/usr/bin/env python3
"""Circuito «Avenidas» solo por grandes avenidas: Gran Vía, Castelao, la doble calzada que baja a Bouzas (antes seguía por
Avenida de Europa, Samil y las calles estrechas de A Atlántida, y cruzaba una manzana de Bouzas), el puente, Beiramar y A Coruña.
Va después de circuito_horquilla.py. Si ya está hecho no hace nada. Luego: circuito_piso.py (alturas) y png_empaqueta.py.
uso (desde la raíz): python3 fuente/herramientas/circuito_avenidas.py"""
import json,sys
import numpy as np
F='vigo_circuito_facil.json';j=json.load(open(F))
if j.get('av'):sys.exit('ya está hecho')
p=np.array(j['p'],float);wl=np.array(j['wl'],float);wr=np.array(j['wr'],float);k0=np.array(j['k'],float)
IA=int(np.argmin(np.hypot(*(p-[52.3,53.63]).T)));IB=int(np.argmin(np.hypot(*(p-[48.18,42.4]).T)))
# eje (x, y, semiancho), medido en vigo_mapa.png: de fachada a fachada de las dos calzadas
E=np.array([[50.95,53.78,.3],[50.35,53.5,.33],[49.92,53.0,.33],[49.58,52.45,.32],[49.3,51.85,.32],[49.15,51.2,.31],[49.07,50.6,.31],[49.02,50.0,.31],[49.02,49.3,.31],[49.03,48.6,.31],
 [49.08,47.9,.31],[49.1,47.3,.31],[49.06,46.75,.3],[48.95,46.2,.27],[48.83,45.6,.24],[48.76,45.0,.21],[48.7,44.4,.2],[48.56,43.8,.21],[48.38,43.1,.25]])
Q=np.r_[p[IA-6:IA+1],E[:,:2],p[IB:IB+7]];W=np.r_[(wl+wr)[IA-6:IA+1]/2,E[:,2],(wl+wr)[IB:IB+7]/2]
def catmull(P,m=40):
    o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t in np.arange(m)/m:o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
C=catmull(np.c_[Q,W])
def rem(L,paso):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(L[:,:2],axis=0).T))];n=int(round(s[-1]/paso));t=np.linspace(0,s[-1],n+1);return np.c_[[np.interp(t,s,L[:,c]) for c in range(L.shape[1])]].T
f=rem(C,.02);g=np.exp(-.5*(np.arange(-60,61)/17)**2);g/=g.sum()
S=np.c_[[np.convolve(np.pad(f[:,c],60,'edge'),g,'valid') for c in range(3)]].T
a=np.minimum(1,np.minimum(np.arange(len(f)),np.arange(len(f))[::-1])/50)[:,None];S=f*(1-a)+S*a
N=rem(S,.1);m=len(N)
P_=np.r_[p[:IA-6],N[:,:2],p[IB+7:]]
a=np.clip(np.arange(m)/12,0,1);b=a[::-1]
def anc(w):return np.r_[w[:IA-6],(N[:,2]*np.minimum(a,b)+np.where(np.arange(m)<m/2,w[IA-6]*(1-a),w[IB+6]*(1-b))),w[IB+7:]]
WL,WR=anc(wl),anc(wr);n=len(P_)
d=np.roll(P_,-1,0)-np.roll(P_,1,0);h=np.arctan2(d[:,1],d[:,0]);kr=((np.roll(h,-2)-np.roll(h,2)+np.pi)%(2*np.pi)-np.pi)/.4
K=np.r_[k0[:IA-6],kr[IA-6:IA-6+m],k0[IB+7:]]
L=np.hypot(*(np.roll(P_,-1,0)-P_).T)
print('puntos',len(p),'->',n,'enlace',IA-6,IA-6+m,'curva máx enlace',np.abs(kr[IA-6:IA-6+m]).max().round(2),'paso',L.min().round(3),L.max().round(3))
r=lambda a,q=3:[round(float(x),q) for x in a]
j.update(p=[r(q) for q in P_],wl=r(WL),wr=r(WR),k=r(K),L=round(float(L.sum()),3),av=[IA-6,IA-6+m]);json.dump(j,open(F,'w'),separators=(',',':'))
