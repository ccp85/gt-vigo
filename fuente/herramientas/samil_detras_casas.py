import json,numpy as np,cv2,collections,pickle
from shapely.geometry import Polygon,MultiPoint
from shapely.ops import unary_union
d=json.load(open('gm.json'));W,H=d['W'],d['H'];K=np.array(list(d['s']),np.uint8).reshape(H,W);X0,Z0,s=27.6,54.2,.02
T=json.load(open('bake.json'))['T']
pa={}
def f(a):
    pa.setdefault(a,a)
    while pa[a]!=a:pa[a]=pa[pa[a]];a=pa[a]
    return a
def k(t,i):return (round(t[1+3*i]*500),round(t[3+3*i]*500))
for t in T:
    a=f(k(t,0))
    for i in(1,2):pa[f(k(t,i))]=a
C=collections.defaultdict(list)
for t in T:C[f(k(t,0))].append(t)
O=[]
for c in C.values():
    L=[]
    for t in c:
        P=Polygon([(t[1+3*j],t[3+3*j]) for j in range(3)])
        if P.area>1e-7:L.append(P.buffer(.001))
    y=[t[2+3*j] for t in c for j in range(3)]
    if not L:L=[MultiPoint([(t[1+3*j],t[3+3*j]) for t in c for j in range(3)]).convex_hull]
    u=unary_union(L)
    if u.area<.0008:continue
    O.append(dict(u=u,y0=min(y),y1=max(y),n=c[0][0]))
W2=[o for o in O if o['y1']-o['y0']>=.08];print(len(O),len(W2),collections.Counter(round((o['y1']-o['y0'])/.08) for o in W2))
print('areas',np.percentile([o['u'].area for o in W2],[5,25,50,75,95]).round(3))
pickle.dump(O,open('casas.pkl','wb'))
col=np.array([[0,0,0],[90,90,90],[190,200,210],[80,170,90],[150,215,235],[200,120,120]],np.uint8);im=cv2.resize(col[K],None,fx=2.4,fy=2.4,interpolation=0);S=2.4/s
for o in W2:
    for g in (o['u'].geoms if hasattr(o['u'],'geoms') else [o['u']]):
        cv2.polylines(im,[np.int32([((x-X0)*S,(z-Z0)*S) for x,z in g.exterior.coords])],True,(0,0,255) if o['y1']-o['y0']>.2 else (255,0,0),2)
for x in range(28,33):cv2.putText(im,str(x),(int((x-X0)*S),14),0,.5,(0,0,255),1)
for z in range(55,75):cv2.putText(im,str(z),(0,int((z-Z0)*S)+5),0,.5,(0,0,255),1)
h=im.shape[0]//2;cv2.imwrite('pl.png',np.hstack([im[:h],im[h:2*h]]));print(im.shape)
