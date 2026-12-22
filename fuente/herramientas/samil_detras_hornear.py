# Hornea samil_detras.json (casas, muros, césped y coches de las calles de detrás de Samil) a partir de gm.json (qué hay en el suelo, cada
# 0,02 u) y casas.pkl (plantas del catastro), sacados del juego en marcha.
import json,numpy as np,cv2,pickle,math,random
from shapely.geometry import Polygon,Point,LineString
random.seed(5)
d=json.load(open('gm.json'));W,H=d['W'],d['H'];K=np.array(list(d['s']),np.uint8).reshape(H,W);X0,Z0,s=27.6,54.2,.02
O=pickle.load(open('casas.pkl','rb'))
C=(K==1).astype(np.uint8);dc=cv2.distanceTransform(1-C,cv2.DIST_L2,5)*s
def at(A,x,z,df=9):
    i,j=int((x-X0)/s),int((z-Z0)/s);return A[j,i] if 0<=i<W and 0<=j<H else df
def rect(cx,cz,a,w,l):
    c,n=math.cos(a),math.sin(a);return [(cx+u*w/2*c-v*l/2*n,cz+u*w/2*n+v*l/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
casas=[];quita=[]
for o in O:
    h=o['y1']-o['y0'];u=o['u'];c=u.centroid
    if h<.08 or h>.42 or u.area>.075 or not o['n'].startswith('samil'):continue
    if c.x>32.75 or (c.x<28.3 and c.y<65.4):continue
    if c.y>68.7 and u.area<.004:continue
    r=u.minimum_rotated_rectangle;P=list(r.exterior.coords)[:4];e0=math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]);e1=math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]);a=math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);cx,cz=r.centroid.x,r.centroid.y
    quita.append([round(v,3) for v in(cx,cz,a,e0,e1)])
    k=math.sqrt(max(.6,min(1,u.area/r.area)));w,l=e0*k,e1*k
    if min(w,l)<.045 or u.area<.004:continue
    for _ in range(12):
        q=rect(cx,cz,a,w+.02,l+.02)
        if all(at(C,x,z,0)==0 for x,z in q+[((q[i][0]+q[(i+1)%4][0])/2,(q[i][1]+q[(i+1)%4][1])/2) for i in range(4)]):break
        w*=.94;l*=.94
    casas.append([cx,cz,a,w,l,o['y0'],h,u.area])
casas.sort(key=lambda q:-q[7]);S=[]
for q in casas:   # nada de casas metidas una dentro de otra
    p=Polygon(rect(*q[:5]))
    if any(p.intersection(t).area>.35*p.area for t,_ in S):continue
    cx,cz,a,w,l,y0,h,_=q;best=min(range(4),key=lambda i:at(dc,cx+[math.sin(a),math.cos(a),-math.sin(a),-math.cos(a)][i]*.5*[l,w,l,w][i]+[math.sin(a),math.cos(a),-math.sin(a),-math.cos(a)][i]*.06,cz+[-math.cos(a),math.sin(a),math.cos(a),-math.sin(a)][i]*(.5*[l,w,l,w][i]+.06),9))
    nf=max(1,min(4,round(h/.0817)));r=random.random();st=0 if r<.4 else 1 if r<.62 else 2 if r<.78 else 3 if r<.84 else 4 if r<.89 else 5
    if nf==1 or min(w,l)<.08:st=min(st,2)
    S.append((p,[round(v,3) for v in(cx,cz,a,w,l,y0)]+[nf,best,st]))
print('casas',len(S))
casasP=[p for p,_ in S]
# muros: borde interior de la acera
SZ=(dc<.078).astype(np.uint8);SZ=cv2.morphologyEx(SZ,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));ds=cv2.distanceTransform(1-SZ,cv2.DIST_L2,5)*s
B=[Polygon(o['u'].convex_hull.buffer(.012)) for o in O if o['y1']-o['y0']>=.08]
AV=[(28.515,57.95,29.3,59.62),(28.7,64.85,29.25,65.3),(28.9,60.9,29.9,62.0)]
up=cv2.GaussianBlur(cv2.resize(SZ*255,None,fx=4,fy=4,interpolation=cv2.INTER_LINEAR),(0,0),5);cs,_=cv2.findContours((up>127).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
def ok(x,z):
    if not(28.35<x<32.7 and 54.45<z<68.55):return False
    if x<29.95 and 59.55<z<62.15:return False
    if x<28.95 and z<65.0:return False
    if x<29.0 and 62<z<65:return False
    if any(a-.05<x<c+.05 and b-.05<z<e+.05 for a,b,c,e in AV):return False
    if any(p.distance(Point(x,z))<.012 for p in B if abs(p.centroid.x-x)<.5 and abs(p.centroid.y-z)<.5):return False
    gx,gz=at(ds,x+.04,z,0)-at(ds,x-.04,z,0),at(ds,x,z+.04,0)-at(ds,x,z-.04,0);n=math.hypot(gx,gz)
    if n<1e-6:return False
    k=at(K,x+gx/n*.07,z+gz/n*.07,0)
    return k in(2,4,5) and at(dc,x+gx/n*.12,z+gz/n*.12,0)>.15
muros=[];tot=0
for c in cs:
    P=c[:,0,:].astype(float)
    if len(P)<120:continue
    P=[(X0+(a+.5)/4*s,Z0+(b+.5)/4*s) for a,b in P];P=P[::8];run=[];runs=[]
    for p in P+P[:1]:
        if ok(*p):run.append(p)
        else:
            if len(run)>3:runs.append(run)
            run=[]
    if len(run)>3:runs.append(run)
    for r in runs:
        L=LineString(r).simplify(.006)
        if L.length<.12:continue
        t=.0
        while t<L.length-.05:
            n=min(L.length-t,random.uniform(.3,.52));
            if L.length-t-n<.12:n=L.length-t
            q=[t]+[L.project(Point(v)) for v in L.coords if t+.02<L.project(Point(v))<t+n-.02]+[t+n];q=sorted(set(q));pts=[L.interpolate(v) for v in q]
            gt=n>.24;muros.append([random.choice([0,0,1,1,2,3,4]),1 if gt else 0]+[round(v,3) for p in pts for v in(p.x,p.y)]);tot+=n;t+=n
print('muros',len(muros),'%.1f'%tot)
# césped: donde el suelo es tierra
T=(K==4).astype(np.uint8);hal=np.zeros_like(T)
T[:int((65.4-Z0)/s), :int((28.0-X0)/s)]=0;T[int((68.75-Z0)/s):]=0
for p in casasP:cv2.fillPoly(hal,[np.int32([((x-X0)/s,(z-Z0)/s) for x,z in p.buffer(.018,join_style=2).exterior.coords])],1)
# la acera suelta que rodeaba las casas viejas también pasa a jardín
A=((K==2)&(dc>.085)).astype(np.uint8);A[:, :int((28.45-X0)/s)]=0;A[int((68.75-Z0)/s):]=0
G=((T|A)&(1-hal)).astype(np.uint8)
for a,b,c,e in[(28.9,60.95,29.85,61.95)]:G[int((b-Z0)/s):int((e-Z0)/s),int((a-X0)/s):int((c-X0)/s)]=0
G=cv2.morphologyEx(G,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));G=(cv2.dilate(G,np.ones((7,7),np.uint8))&(1-hal)&((K==3)|(K==4)|((K==2)&(dc>.085))).astype(np.uint8)).astype(np.uint8)   # un poco por encima de los prados que ya había, sin borde de tierra
g=G[::2,::2]
rle=[]
for f in g:
    r=[];v=0;n=0
    for k in f:
        if k==v:n+=1
        else:r.append(n);n=1;v=k
    r.append(n);rle.append(r)
print('césped',g.sum())
# coches del aparcamiento de la Verbum: dos filas por isleta
co=[];V=(K==3)
for x in np.arange(28.66,29.62,.046):
    i=int((x-X0)/s);j0=int((59.7-Z0)/s);j1=int((61.05-Z0)/s);run=None
    for j in range(j0,j1+1):
        v=V[j,i] and V[j,max(0,i-1)] and V[j,i+1]
        if v and run is None:run=j
        if not v and run is not None:
            L=(j-run)*s
            if .1<L<.3:
                m=Z0+(j+run)/2*s
                for q in(-1,1):
                    if random.random()<.66:co.append([round(x,3),round(m+q*min(.036,L/2-.03),3),q])
            run=None
print('coches',len(co))
json.dump(dict(quita=quita,casas=[q for _,q in S],muros=muros,ces=dict(x=X0+s/2,z=Z0+s/2,d=s*2,w=g.shape[1],f=rle),coches=co),open('samil_detras.json','w'),separators=(',',':'))
im=np.full((H*4,W*4,3),235,np.uint8);col=np.array([[0,0,0],[90,90,90],[190,200,210],[80,170,90],[150,215,235],[200,120,120]],np.uint8);im=cv2.resize(col[K],None,fx=4,fy=4,interpolation=0);im[cv2.resize(G,None,fx=4,fy=4,interpolation=0)>0]=(110,190,130)
f=lambda x,z:(int((x-X0)/s*4),int((z-Z0)/s*4))
for p,q in S:cv2.fillPoly(im,[np.int32([f(*v) for v in p.exterior.coords])],[(120,170,210),(250,250,250),(170,220,240),(140,110,90),(80,120,220),(230,230,230)][q[8]]);cx,cz,a=q[:3];i=q[7];n=[(math.sin(a),-math.cos(a)),(math.cos(a),math.sin(a)),(-math.sin(a),math.cos(a)),(-math.cos(a),-math.sin(a))][i];cv2.line(im,f(cx,cz),f(cx+n[0]*.12,cz+n[1]*.12),(0,0,255),2)
for m in muros:cv2.polylines(im,[np.int32([f(m[i],m[i+1]) for i in range(2,len(m),2)])],False,[(0,0,200),(200,0,0),(200,0,200),(0,120,255),(0,0,0)][m[0]],2)
im=cv2.resize(im,None,fx=.62,fy=.62,interpolation=3);h=im.shape[0]//2;cv2.imwrite('pl.png',np.hstack([im[:h],im[h:2*h]]))
