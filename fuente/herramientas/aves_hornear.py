#!/usr/bin/env python3
"""Hornea sonidos/aves.mp3: los cantos de verdad de la Senda do Lagares (sonsenda.js), recortados y seguidos en un solo archivo.
Uso: python3 fuente/herramientas/aves_hornear.py CARPETA   (con las grabaciones de sonidos/CREDITOS.md, nombradas como en F)
Escribe sonidos/aves.mp3 y dice la tabla SSD_TR (inicio y duración de cada canto) que va en sonsenda.js. Necesita ffmpeg, numpy y scipy."""
import sys,subprocess,json
import numpy as np
from scipy.signal import butter,sosfiltfilt
R=32000;D=sys.argv[1]
# especie: [(archivo, filtro de graves Hz, trozos a mano [(a,b)] o nº de cantos a escoger solo, duración mín, máx, silencio que separa)]
F={'carbonero':[('carbonero_265243.mp3',2000,4,1.5,5,.5)],
 'petirrojo':[('petirrojo_572511.mp3',1500,5,1.2,5,.45)],
 'mirlo':[('mirlo_0.ogg',1100,3,1.2,4.5,.6),('mirlo_346853.mp3',1100,2,1.2,4,.35)],
 'chochin':[('chochin_643455.mp3',2000,3,3,7,.5)],
 'pinzon':[('pinzon_69301.mp3',1700,4,1.6,4,.4)],
 'bastardo':[('bastardo_795868.mp3',1500,[(.25,3.75)]),('bastardo_628784.mp3',1500,[(.03,2.95)])],
 'buitron':[('buitron_56546.mp3',2500,[(7.6,14.6),(13.9,18.9)]),('buitron_56545.mp3',2500,[(8.5,11.8)])],
 'anade':[('anade_31835.mp3',300,[(.3,3.5),(10.2,14.7)])],
 'garza':[('garza_65264.mp3',250,[(1.0,2.1),(3.0,4.5)])],
 'carabo':[('carabo_63220.mp3',350,[(14.3,17.3),(39.3,42.6)])],
 'rana':[('rana_32852.mp3',350,[(.1,1.0),(1.1,2.9)])]}
def lee(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).astype(float)
def env(x,w=.02):
    n=int(R*w);m=len(x)//n;return np.sqrt((x[:m*n].reshape(m,n)**2).mean(1)),w
out=[np.zeros(int(R*.3))];T={};t=.3
for e,L in F.items():
    T[e]=[]
    for L_ in L:
        f,hp,q=L_[:3];x=sosfiltfilt(butter(4,hp,'high',fs=R,output='sos'),lee(f))
        if e=='buitron':x=sosfiltfilt(butter(4,9500,'low',fs=R,output='sos'),x)
        if isinstance(q,int):
            mi,ma,si=L_[3:];E,w=env(x);suelo=np.percentile(E,25);um=max(suelo*3,np.percentile(E,98)*.06);act=np.where(E>um)[0];S=[];a=b=None
            for i in act:
                if a is None:a=b=i
                elif (i-b)*w>si:S.append((a,b));a=b=i
                else:b=i
            if a is not None:S.append((a,b))
            S=[(a*w,(b+1)*w) for a,b in S if mi<=(b-a)*w<=ma and a*w>.15 and b*w<len(x)/R-.3]
            S.sort(key=lambda s:-np.sqrt((x[int(s[0]*R):int(s[1]*R)]**2).mean()));tr=S[:q]
        else:tr=q
        for a,b in tr:
            a=max(0,a-.06);b=min(len(x)/R,b+.22 if isinstance(q,int) else b);y=x[int(a*R):int(b*R)].copy();n=len(y);fi,fo=int(.03*R),int(.2*R)
            y[:fi]*=np.linspace(0,1,fi);y[-fo:]*=np.linspace(1,0,fo)**1.5
            E,_=env(y);r=np.sqrt((E[E>E.max()*.2]**2).mean());y*=.14/r;p=np.abs(y).max()
            if p>.95:y=np.tanh(y/p*1.6)/np.tanh(1.6)*.95*min(1,1.15)
            T[e].append([round(t,2),round(n/R,2)]);out+= [y,np.zeros(int(R*.25))];t+=n/R+.25
            E2,_=env(y);print(f'{e:10} {f:24} {a:7.2f}-{b:7.2f}  pico {np.abs(y).max():.2f} fondo {np.percentile(E2,5)/E2.max():.3f}',file=sys.stderr)
z=np.concatenate(out).astype(np.float32);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','80k','sonidos/aves.mp3'],input=z.tobytes(),check=True)
print('const SSD_TR='+json.dumps(T,separators=(',',':')).replace('"','')+';');print(f'{len(z)/R:.1f} s',file=sys.stderr)
