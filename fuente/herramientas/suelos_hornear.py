#!/usr/bin/env python3
"""Hornea las texturas de suelo de suelos.js (realista/arido.webp, granito.webp y grietas.webp). Todo generado: no usa fotos.
arido: 1024 px = 1,6 m de aglomerado (piedra de 4 a 12 mm en betún). granito: 1024 px = 1,2 m de granito abujardado (cuarzo, feldespato y mica).
En las dos: R = normal x, G = tono (media 0,5), B = normal y. grietas: 1024 px = 12 m; R = grietas sueltas, G = sellado con betún, B = piel de cocodrilo.
uso: python3 fuente/herramientas/suelos_hornear.py   (escribe en ./realista)"""
import numpy as np,cv2
from scipy.spatial import cKDTree
rng=np.random.default_rng(11);N=1024
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N;Q=np.dstack([xx,yy]).reshape(-1,2)
def bl(a,s):return cv2.GaussianBlur(cv2.copyMakeBorder(a.astype(np.float32),64,64,64,64,cv2.BORDER_WRAP),(0,0),s)[64:-64,64:-64]
def ruido(s):a=bl(rng.standard_normal((N,N)),s);return a/a.std()
def voro(n,q=Q,jit=1):
    m=round(n**.5);g=(np.stack(np.meshgrid(np.arange(m),np.arange(m)),-1).reshape(-1,2)+.5+(rng.random((m*m,2))-.5)*jit)/m
    d,i=cKDTree(g%1,boxsize=1).query(q%1,k=2,workers=-1);return d[:,0].reshape(N,N).astype(np.float32)*m,d[:,1].reshape(N,N).astype(np.float32)*m,i[:,0].reshape(N,N),m*m
def normal(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k;l=1/np.sqrt(gx*gx+gy*gy+1);return -gx*l,-gy*l
def junta(n,t,nombre,q):
    nx,ny=normal(*n);t=t/t.mean()*.5
    im=np.dstack([ny*.5+.5,t,nx*.5+.5]);cv2.imwrite('realista/'+nombre+'.webp',np.clip(im*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
wob=np.dstack([ruido(3),ruido(3)]).reshape(-1,2)*.0012
# ---- aglomerado: dos tamaños de piedra; las grandes asoman por encima del betún
alt=np.zeros((N,N),np.float32);ton=np.full((N,N),.30,np.float32)+ruido(1.2)*.02
for n,sal,alto in((52000,.75,.5),(17000,.42,1.)):
    a,b,i,m=voro(n,Q+wob);ver=rng.random(m)<sal;tn=np.clip(rng.normal(.56,.12,m),.3,.95);tn[rng.random(m)<.05]=.95;tn[rng.random(m)<.06]=.26
    pied=np.clip((b-a)*3.2,0,1);pied=pied*pied*(3-2*pied);v=ver[i]&(pied>.25);h=pied*alto*(.7+.3*rng.random(m)[i])
    alt=np.where(v,np.maximum(alt,h),alt);ton=np.where(v,(tn[i]+ruido(.8)*.02)*(.62+.38*pied),ton)
alt=bl(alt,.8);junta((alt,2.2),bl(ton,.45)*(1+.04*ruido(40)),'arido',90)
# ---- granito gris: granos claros, cuarzo gris y mica negra, con el puntillado del abujardado
a,b,i,m=voro(42000,Q+wob);r=rng.random(m);g=np.where(r<.13,rng.normal(.20,.05,m),np.where(r<.48,rng.normal(.50,.05,m),rng.normal(.68,.06,m)))
a2,b2,i2,m2=voro(150000);t=g[i]*.8+rng.normal(.55,.12,m2)[i2]*.2;p=np.exp(-(voro(23000)[0]/.33)**2)
junta((bl(-p*.6+ruido(1.4)*.10+ruido(7)*.12,.7),2.0),bl(t,.6)*(1-.10*p)*(1+.03*ruido(30)),'granito',90)
# ---- grietas
def dib(L,g):
    M=np.zeros((N*2,N*2),np.uint8)
    for P,w in L:
        for ox in(-1,0,1):
            for oy in(-1,0,1):cv2.polylines(M,[np.round((P+[ox,oy])*N*2*16).astype(np.int32)],False,255,max(1,round(w*g)),cv2.LINE_AA,4)
    return cv2.resize(M,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def anda(L,paso=.004,g=.22):
    p=rng.random(2);an=rng.random()*6.283;P=[p]
    for _ in range(int(L/paso)):
        an+=rng.normal(0,g);p=p+paso*np.array([np.cos(an),np.sin(an)])+rng.normal(0,.0012,2);P.append(p)
    return np.array(P)
finas=[]
for _ in range(13):
    P=anda(rng.uniform(.25,.7));finas.append((P,1.6))
    for _ in range(rng.integers(1,4)):
        k=rng.integers(len(P));S=anda(rng.uniform(.05,.16));finas.append((S-S[0]+P[k],1))
R=dib(finas,1.5);G=dib([(anda(rng.uniform(.3,.8),.012,.13),1) for _ in range(7)],7)
w2=np.dstack([ruido(9),ruido(9)]).reshape(-1,2)*.004
a,b,i,m=voro(3600,Q+w2);B=np.clip(1-(b-a)/.10,0,1)
cv2.imwrite('realista/grietas.webp',np.clip(np.dstack([B,G,R])*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
