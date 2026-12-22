#!/usr/bin/env python3
"""Horquilla de Gran Vía del circuito «Avenidas» (vigo_circuito_facil.json).
El trazado volvía sobre sí mismo con un giro de 180° de radio cero 1,2 u antes de la meta: allí se paraban los rivales, las vallas
cruzaban la calzada y salía «Sentido contrario» en la parrilla. Se cambia por una horquilla en gota (radio 0,25 u, unos 16 m) en el
ensanche de la avenida (medido en vigo_mapa.png: 0,85 u de ancho). El resto del trazado no se toca. Si ya está hecha no hace nada.
uso (desde la raíz): python3 fuente/herramientas/circuito_horquilla.py && python3 fuente/herramientas/png_empaqueta.py vigo_circuito_facil.json vigo_circuito_facil_json.png
(el juego lee la copia en PNG: sin el segundo paso no cambia nada)"""
import json,sys
import numpy as np
F='vigo_circuito_facil.json'
j=json.load(open(F));p=np.array(j['p'],float);wl=np.array(j['wl'],float);wr=np.array(j['wr'],float);k0=np.array(j['k'],float);n=len(p)
if np.abs(k0).max()<10:sys.exit('la horquilla ya está hecha')
IA,IB=1612,28                                    # último punto que se conserva de la vuelta y primero de la ida
A,B=p[1628],p[12]
u=p[1628]-p[1603];u/=np.hypot(*u);v=p[12]-p[37];v/=np.hypot(*v);u=u+v;u/=np.hypot(*u)      # hacia la horquilla
b=np.array([-u[1],u[0]]);b*=np.sign((B-A)@b)                                               # de la vuelta hacia la ida
M=(A+B)/2;h=abs((B-A)@b)/2
loc=lambda q:np.array([(q-M)@u,(q-M)@b])
R,R1,X=.24,.75,.95                             # radio de la gota, radio de entrada y salida, centro (a lo largo de la avenida)
w=np.sqrt((R+R1)**2-(h+R1)**2);x0=X-w;th=np.arctan2(w,h+R1)
L=[loc(p[i]) for i in range(IA-12,IA+1)]
for t in np.linspace(L[-1][0]+.3,x0,200):L.append(np.array([t,-h]))
for a in np.linspace(0,th,120):L.append(np.array([x0+R1*np.sin(a),-(h+R1)+R1*np.cos(a)]))
a0=np.arctan2(-(h+R1)+R1*np.cos(th),-w+R1*np.sin(th))
for a in np.linspace(a0,-a0,400):L.append(np.array([X+R*np.cos(a),R*np.sin(a)]))
for a in np.linspace(th,0,120):L.append(np.array([x0+R1*np.sin(a),(h+R1)-R1*np.cos(a)]))
xb=loc(p[IB])[0]
for t in np.linspace(x0,xb+.3,200):L.append(np.array([t,h]))
L+=[loc(p[i]) for i in range(IB,IB+13)]
L=np.array(L);
def remuestrea(L,paso):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];m=max(2,int(round(s[-1]/paso)));t=np.linspace(0,s[-1],m+1)
    return np.c_[np.interp(t,s,L[:,0]),np.interp(t,s,L[:,1])]
F_=remuestrea(L,.01);g=np.exp(-.5*(np.arange(-24,25)/8)**2);g/=g.sum()      # suaviza las uniones (sigma 0,08 u)
S=np.c_[[np.convolve(np.pad(F_[:,c],24,'edge'),g,'valid') for c in(0,1)]].T
S[:100]=F_[:100];S[-100:]=F_[-100:]
N=M+S[:,:1]*u+S[:,1:]*b
# vuelta completa: del punto IB+12 al IA-12 como estaba y la horquilla nueva; la meta sigue donde estaba (a la salida)
nuevo=remuestrea(N,.1)
meta=len(nuevo)//2+int(np.argmin(np.hypot(*(nuevo[len(nuevo)//2:]-(M-.8*u+h*b)).T)))   # la parrilla (1 u) queda en recta
P_=np.r_[nuevo[meta:],p[IB+13:IA-12],nuevo[:meta]]
# anchos: los de siempre fuera; en la horquilla, 0,15 por fuera y 0,12 por dentro
c=M+X*u;dc=np.hypot(*(P_-c).T);orig=lambda W,q:W[np.argmin(np.hypot(*(p-q).T))]
def tramo(i):return i<len(nuevo)-meta or i>=len(P_)-meta
d=np.roll(P_,-1,0)-np.roll(P_,1,0);t=d/np.hypot(*d.T)[:,None];izq=np.c_[-t[:,1],t[:,0]]
giro=np.sign(u[0]*b[1]-u[1]*b[0])                      # lado de dentro de la gota
WL=[];WR=[]
for i,q in enumerate(P_):
    if not tramo(i):
        q0=np.argmin(np.hypot(*(p-q).T));WL.append(wl[q0]);WR.append(wr[q0]);continue
    y=loc(q)[1];dentro=.12 if dc[i]<.32 else float(np.clip(abs(y)-.004,.08,.12))
    fuera=.15;ref=(wl[IB+14],wr[IB+14]) if i<len(P_)/2 or y>0 else (wl[IA-14],wr[IA-14])
    f=np.clip((dc[i]-.7)/.9,0,1);f=f*f*(3-2*f)
    L_=dentro if giro>0 else fuera;R_=fuera if giro>0 else dentro
    WL.append(L_*(1-f)+ref[0]*f);WR.append(R_*(1-f)+ref[1]*f)
G=np.exp(-.5*(np.arange(-6,7)/2.2)**2);G/=G.sum();idx=lambda W:np.convolve(np.r_[W[-6:],W,W[:6]],G,'valid')
sw=[idx(np.array(W)) for W in(WL,WR)];cerca=dc<3.2;WL=np.where(cerca,sw[0],WL);WR=np.where(cerca,sw[1],WR)   # anchos sin escalones
h_=np.arctan2(d[:,1],d[:,0]);kr=((np.roll(h_,-1)-np.roll(h_,1)+np.pi)%(2*np.pi)-np.pi)/.2
K=np.array([k0[np.argmin(np.hypot(*(p-q).T))] if not tramo(i) else kr[i] for i,q in enumerate(P_)])
print('separación',2*h,'puntos',n,'->',len(P_),'curvatura máx',np.abs(K).max(),'tramo',np.hypot(*(np.roll(P_,-1,0)-P_).T).min(),np.hypot(*(np.roll(P_,-1,0)-P_).T).max())
r=lambda a,q=3:[round(float(x),q) for x in a]
j.update(p=[r(q) for q in P_],wl=r(WL),wr=r(WR),k=r(K));j['L']=round(float(np.hypot(*(np.roll(P_,-1,0)-P_).T).sum()),3)
json.dump(j,open(F,'w'),separators=(',',':'))
