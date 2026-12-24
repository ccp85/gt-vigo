# Carretera de la costa junto a A Calzoa (del puente del Lagares al malecón de Canido): hornea calzoavia.json y ajusta mapa y tráfico.
# uso: python3 calzoavia_hornear.py tris.json RAIZ     (después de calzoario_hornear.py). Repetible.
# La calzada de la maqueta mide aquí 22 m (la real, unos 11), va volcada de lado hasta 4 m y con pliegues. Se rehace sobre su eje.
import sys,json,os,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import splprep,splev
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt,prepare
TR,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__));T=json.load(open(TR))
X0,Z0,X1,Z1,R=14.6,75.4,23.2,80.6,120;W,H=round((X1-X0)*R),round((Z1-Z0)*R)
def tri(n):
    t=np.array(T.get(n,[])).reshape(-1,3,3);return t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)]
def capa(ns):
    G=np.full((H,W),-9.,np.float32)
    for n in ns:
        for q in tri(n):
            px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
            d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
            if i1<i0 or j1<j0 or abs(d)<1e-9:continue
            I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
            m=(u>=-1e-3)&(v>=-1e-3)&(1-u-v>=-1e-3);y=(u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1]).astype(np.float32);b=G[j0:j1+1,i0:i1+1];m&=y>b;b[m]=y[m]
    return G
rel=lambda G:G[tuple(ndi.distance_transform_edt(G<-8,return_distances=False,return_indices=True))]
geos=lambda p:[g for g in(p.geoms if hasattr(p,'geoms') else[p]) if g.geom_type=='Polygon' and g.area>1e-6]
def at(G,x,z):
    u=min(W-1.001,max(0,(x-X0)*R-.5));v=min(H-1.001,max(0,(z-Z0)*R-.5));i,j=int(u),int(v);u-=i;v-=j
    return float((G[j,i]*(1-u)+G[j,i+1]*u)*(1-v)+(G[j+1,i]*(1-u)+G[j+1,i+1]*u)*v)
r4=lambda v:round(float(v),4)
ss=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
una=lambda n:unary_union([Polygon(q[:,[0,2]]).buffer(.0006) for q in tri(n) if abs((q[1,0]-q[0,0])*(q[2,2]-q[0,2])-(q[1,2]-q[0,2])*(q[2,0]-q[0,0]))>1e-7])
CAL=una('calzada');cr=rel(capa(['calzada']));AC=capa(['aceras']);TI=capa(['tierra','verde','verde_paseo','playa']);prepare(CAL)
# ---- eje: el medio de la calzada vieja, suavizado
L=[(22.405,77.02),(22.2,76.8),(22.02,76.5),(21.85,76.25),(21.6,76.1),(21.35,76.08),(21.1,76.14),(20.85,76.3),(20.6,76.52),(20.35,76.75),(20.1,76.98),(19.85,77.2),(19.6,77.42),(19.35,77.6),(19.1,77.74),(18.8,77.86),(18.5,77.96),(18.2,78.04),(17.9,78.16),(17.6,78.28),(17.3,78.42),(17.0,78.58),(16.7,78.78),(16.4,79.04),(16.1,79.32),(15.8,79.52),(15.5,79.68),(15.2,79.8)]
for it in range(4):
    N=[]
    for i,(x,z) in enumerate(L):
        a,b=L[max(0,i-1)],L[min(len(L)-1,i+1)];d=np.hypot(b[0]-a[0],b[1]-a[1]);nx,nz=-(b[1]-a[1])/d,(b[0]-a[0])/d
        e=[]
        for s in(1,-1):
            t=0
            while t<.2 and CAL.contains(Point(x+nx*s*t,z+nz*s*t)):t+=.006
            e.append(t)
        # nx apunta a: con el eje de este a oeste, (nx,nz)=lado del mar (+) / interior (-); si un lado se abre a otra calle, manda el otro
        o=(e[0]-e[1])/2 if max(e)<.195 else(e[0]-.155 if e[0]<e[1] else .155-e[1]);o=0 if i in(0,) else np.clip(o,-.06,.06);N.append((x+nx*o,z+nz*o))
    L=N
tck,_=splprep(np.array(L).T,s=.004,k=3);P=np.array(splev(np.linspace(0,1,2400),tck)).T;s_=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];LT=s_[-1]
n=int(LT/.04);S=np.linspace(0,LT,n+1);E=np.c_[np.interp(S,s_,P[:,0]),np.interp(S,s_,P[:,1])];D_=np.gradient(E,axis=0);D_/=np.hypot(*D_.T)[:,None];NN=np.c_[-D_[:,1],D_[:,0]]
sm=1 if at(AC,*(E[n//3]+NN[n//3]*.2))<at(AC,*(E[n//3]-NN[n//3]*.2)) else -1;NN*=sm        # NN: hacia el mar
eje=LineString(E)
def borde(i,s):
    t=.03
    while t<.24 and CAL.contains(Point(*(E[i]+NN[i]*s*t))):t+=.004
    return t
BM=np.array([borde(i,1) for i in range(n+1)]);BI=np.array([borde(i,-1) for i in range(n+1)])
HW0=.086;fin=ss(np.minimum(S/.45,(LT-S)/.6));HW=HW0*fin+(1-fin)*np.minimum(.146,np.minimum(BM,BI)-.006)                     # se abre hasta empalmar en las dos puntas
# ---- rasante: junto a la playa y el malecón, al nivel de la acera del mar; en la curva de los apartamentos, por el medio
ym=np.array([at(cr,*(E[i]+NN[i]*(min(BM[i],.16)-.02))) for i in range(n+1)]);yc=np.array([at(cr,*(E[i])) for i in range(n+1)])
wx=ss((E[:,0]-19.5)/1.0);Y=ndi.gaussian_filter1d((ym+.014)*(1-wx)+(yc+.006)*wx,7);Y=Y*fin+(1-fin)*ndi.gaussian_filter1d(yc,3)
print('largo',round(LT,2),'rasante',np.round(Y[::12],3),'pend.max',round(float(np.abs(np.gradient(Y,S)).max()),3));print('mar',np.round(BM[::12],2),'int',np.round(BI[::12],2))
def sd(x,z):
    s=eje.project(Point(x,z));a=np.interp(s,S,E[:,0]),np.interp(s,S,E[:,1]);nx,nz=np.interp(s,S,NN[:,0]),np.interp(s,S,NN[:,1]);o=(x-a[0])*nx+(z-a[1])*nz;return s,o
# ---- bocas de las calles que entran por el interior (y por el mar): ahí no hay acera ni muro
def bocas(B,lado):
    ab=(B>.192)&(S>.02)&(S<LT-.1);ab=ndi.binary_closing(ab,iterations=1);l,k=ndi.label(ab);O=[]
    for q in range(1,k+1):
        ii=np.nonzero(l==q)[0];a,b=ii[0],ii[-1]
        if b-a<1:continue
        O.append(Polygon([*(E[a:b+1]+NN[a:b+1]*lado*.06),*(E[a:b+1]+NN[a:b+1]*lado*.40)[::-1]]).buffer(0).buffer(.02))
    return O
BO=unary_union(bocas(BI,-1)+bocas(BM,1));print('bocas',[(np.round(g.centroid.coords[0],2),round(g.area,3)) for g in geos(BO)])
banda=lambda w0,w1:Polygon([*(E+NN*(w0 if np.ndim(w0)==0 else np.array(w0)[:,None])),*(E-NN*(w1 if np.ndim(w1)==0 else np.array(w1)[:,None]))[::-1]]).buffer(0)
CO=CAL.intersection(unary_union([banda(np.minimum(BM+.004,.2),np.minimum(BI+.004,.2)),BO]));CO=max(geos(CO.buffer(-.003).buffer(.003)),key=lambda g:g.area);CO=Polygon(CO.exterior).simplify(.003)
ASF=banda(HW,HW).union(BO).intersection(CO).buffer(-.002).buffer(.002);ASF=unary_union(geos(ASF));ACE=CO.difference(ASF).buffer(-.0015).buffer(.0015)
ACE=unary_union([g for g in geos(ACE) if g.area>.004]);ASF=CO.difference(ACE);pBO=BO;prepare(pBO)
CB=.0062
def h_asf(x,z):
    s,o=sd(x,z);y=np.interp(s,S,Y);hw=np.interp(s,S,HW);f=np.interp(s,S,fin);v=at(cr,x,z);y=y-.03*abs(o)*min(1,hw/max(abs(o),1e-6))
    if abs(o)>hw:y=y+(v-y)*ss((abs(o)-hw)/.27)
    y=v+(y-v)*ss(min(s/.22,(LT-s)/.3));return y+.0006
h_ace=lambda x,z:h_asf(x,z)+CB if not pBO.distance(Point(x,z))<.0 else h_asf(x,z)
def h_ac(x,z):
    s,o=sd(x,z);hw=np.interp(s,S,HW);y=np.interp(s,S,Y)-.03*hw;v=at(cr,x,z);return v+(y-v)*ss(min(s/.22,(LT-s)/.3))+CB*min(1,s/.1,(LT-s)/.1)
def trocea(pol,h,c):
    V=[];I=[];K={}
    def v(x,z):
        k=(round(x,3),round(z,3))
        if k not in K:K[k]=len(V)//3;V.extend([k[0],k[1],r4(h(x,z))])
        return K[k]
    for p in geos(pol):
        a,b,d,e=p.bounds
        for i in range(int(a//c),int(d//c)+1):
            for j in range(int(b//c),int(e//c)+1):
                for g in geos(p.intersection(box(i*c,j*c,i*c+c,j*c+c))):
                    for t in cdt(g).geoms:
                        ii=[v(*u) for u in np.array(t.exterior.coords)[:3]]
                        if len(set(ii))==3:I.extend(ii)
    return{'v':V,'i':I}
D={'asf':trocea(ASF,h_asf,.05),'ace':trocea(ACE,h_ac,.05),'co':[r4(v) for q in CO.exterior.coords[:-1] for v in q]}
D['cor']=[[r4(v) for q in list(t.exterior.coords)[:3] for v in q] for t in cdt(CO.buffer(.0035).simplify(.002)).geoms]
# ---- bordes: bordillo entre calzada y acera; muro donde lo de fuera queda más alto o más bajo
fu=rel(np.maximum(AC,np.where(AC<-8,TI,-9)));pA=ASF.buffer(.0008);prepare(pA);BD=[];MU=[]
def paso(l,c):
    k=max(1,int(np.ceil(l.length/c)));return[l.interpolate(i/k,normalized=True).coords[0] for i in range(k+1)]
for g in geos(ACE):
    for q0,q1 in zip(g.exterior.coords[:-1],g.exterior.coords[1:]):
        l=LineString([q0,q1])
        if l.length<1e-4 or not pA.covers(l.interpolate(.5,normalized=True)):continue
        p=paso(l,.05);BD+=[[r4(a[0]),r4(a[1]),r4(b[0]),r4(b[1]),r4(h_asf(*a)),r4(h_asf(*b)),r4(h_ac(*a)),r4(h_ac(*b))] for a,b in zip(p[:-1],p[1:])]
xy=np.array(CO.exterior.coords);sg=1 if CO.exterior.is_ccw else -1;pAC=ACE.buffer(.0012);prepare(pAC);cx=np.maximum(AC,-9)
for q0,q1 in zip(xy[:-1],xy[1:]):
    d=q1-q0;ln=np.hypot(*d)
    if ln<1e-4:continue
    fx,fz=d[1]/ln*sg,-d[0]/ln*sg;p=paso(LineString([q0,q1]),.05)                         # (fx,fz): hacia fuera
    for a,b in zip(p[:-1],p[1:]):
        m=((a[0]+b[0])/2,(a[1]+b[1])/2)
        if CAL.contains(Point(m[0]+fx*.02,m[1]+fz*.02)):continue
        en=pAC.covers(Point(m));h=h_ac if en else h_asf;o=1 if sd(*m)[1]>0 else -1
        MU.append([r4(a[0]),r4(a[1]),r4(b[0]),r4(b[1]),r4(h(*a)),r4(h(*b)),r4(at(fu,a[0]+fx*.014,a[1]+fz*.014)),r4(at(fu,b[0]+fx*.014,b[1]+fz*.014)),r4(fx),r4(fz),o,int(en)])
D['bor']=BD;D['mur']=MU;df=np.array([m[6]-m[4] for m in MU]);print('desnivel interior',np.round(np.percentile([d for d,m in zip(df,MU) if m[10]<0],[5,50,95]),3),'mar',np.round(np.percentile([d for d,m in zip(df,MU) if m[10]>0],[5,50,95]),3))
# ---- plaza de As Barcas: un llano a la altura de la acera, con muro hacia la arena
VAC=una('aceras')
PL=Polygon([(18.10,77.90),(18.12,77.72),(18.29,77.53),(18.42,77.49),(18.60,77.47),(18.79,77.50),(18.86,77.60),(18.90,77.78),(18.5,78.0)]).difference(CO.buffer(.001)).difference(unary_union([VAC,CAL]).buffer(.001))
PL=max(geos(PL),key=lambda g:g.area);PL=Polygon(PL.exterior).simplify(.003);acr=ndi.gaussian_filter(rel(np.where((AC>-8)&(AC<.24),AC,-9)),3)
D['plz']=trocea(PL,lambda x,z:at(acr,x,z)+.0005,.05);D['plm']=[];vx=unary_union([VAC,CO]).buffer(.006);xy=list(PL.exterior.coords)
for q0,q1 in zip(xy[:-1],xy[1:]):
    p=paso(LineString([q0,q1]),.05)
    for a,b in zip(p[:-1],p[1:]):
        if not vx.contains(Point((a[0]+b[0])/2,(a[1]+b[1])/2)):D['plm'].append([r4(a[0]),r4(a[1]),r4(b[0]),r4(b[1]),r4(at(acr,*a)+.0005),r4(at(acr,*b)+.0005)])
print('plaza',round(PL.area,3),len(D['plm']),[m[4] for m in D['plm']][::3])
D['eje']=[[r4(E[i,0]),r4(E[i,1]),r4(NN[i,0]),r4(NN[i,1]),r4(HW[i]),r4(h_asf(*E[i])),r4(S[i])] for i in range(n+1)]
json.dump(D,open(RAIZ+'/calzoavia.json','w'),separators=(',',':'))
# ---- mapa: la calzada, a su ancho; el resto, acera
MJ=json.load(open(RAIZ+'/vigo_mapa.json'));F=RAIZ+'/vigo_mapa.png';from PIL import Image;Image.MAX_IMAGE_PIXELS=None;MP=np.array(Image.open(F));an=MP.copy();pa=ASF.buffer(.012);prepare(pa);prepare(CO)
b=CO.bounds
for j in range(int((b[1]-MJ['oy'])*20)-1,int((b[3]-MJ['oy'])*20)+2):
    for i in range(int((b[0]-MJ['ox'])*20)-1,int((b[2]-MJ['ox'])*20)+2):
        q=Point(MJ['ox']+i/20,MJ['oy']+j/20)
        if not CO.contains(q) or MP[j,i,0]==160:continue
        t=80 if pa.contains(q) else 40
        if MP[j,i,0]!=t:MP[j,i,0]=t;MP[j,i,1]=max(1,MP[j,i,1])
print('celdas',int((an!=MP).any(2).sum()))
if(an!=MP).any():Image.fromarray(MP).save(F,compress_level=9);subprocess.run([sys.executable,AQ+'/mapa_rgba.py',RAIZ],check=True)
# ---- tráfico: cada ruta, a su carril
F=RAIZ+'/vigo_trafico.json';J=json.load(open(F));k=0;cb=[]
for i,q in enumerate(J):
    p=q.get('p') or[];m=[]
    for u,(x,z) in enumerate(p):
        if not(b[0]<x<b[2] and b[1]<z<b[3]):continue
        s,o=sd(x,z)
        if abs(o)<.17 and .02<s<LT-.02:m.append((u,s,o))
    if len(m)<2 or abs(m[-1][1]-m[0][1])<.12:continue
    av=1 if m[-1][1]>m[0][1] else -1           # las de un sentido (u), por su derecha; las de doble sentido van por el eje
    c=0
    for u,s,o in m:
        ii=int(np.clip(round(s/(LT/n)),0,n));dr=D_[ii]*av;l=1 if dr[0]*NN[ii,1]-dr[1]*NN[ii,0]>0 else -1    # derecha con z hacia abajo
        f=float(np.interp(s,S,fin));of=l*.043 if q.get('u') else 0.;no=o+(of-o)*f
        x=np.interp(s,S,E[:,0])+np.interp(s,S,NN[:,0])*no;z=np.interp(s,S,E[:,1])+np.interp(s,S,NN[:,1])*no;w=[round(float(x),3),round(float(z),3)]
        if abs(w[0]-p[u][0])+abs(w[1]-p[u][1])>.002:p[u][:2]=w;c+=1
    if c:k+=1;cb.append((i,q.get('u'),len(m),round(m[0][2],3)))
print('rutas ajustadas',k,cb[:30])
if k:json.dump(J,open(F,'w'),separators=(',',':'),ensure_ascii=False);subprocess.run([sys.executable,AQ+'/png_empaqueta.py',F,F.replace('.json','_json.png')],check=True)
if os.environ.get('VER'):
    v=np.full((H,W,3),40,np.uint8);f=lambda c:[np.int32((np.array(c)-[X0,Z0])*R)]
    for g in geos(CAL.intersection(box(X0,Z0,X1,Z1))):cv2.fillPoly(v,f(g.exterior.coords),(90,90,120))
    for g in geos(ACE):cv2.fillPoly(v,f(g.exterior.coords),(200,200,200))
    for g in geos(ASF):cv2.fillPoly(v,f(g.exterior.coords),(60,60,60))
    cv2.polylines(v,f(E),False,(0,220,255));
    for i,*_ in cb:cv2.polylines(v,f([w[:2] for w in J[i]['p']]),False,(255,0,255))
    cv2.imwrite(os.environ['VER'],cv2.resize(v,None,fx=1.5,fy=1.5))
