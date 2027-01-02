import numpy as np,json
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.graph import route_through_array
X0,Z0,q=30.,14.,.0125
G=np.load('/home/claude/rb/G.npy');H,W=G.shape[1:]
F=lambda k:np.where(np.abs(G[k].astype(np.int32))>32766,np.nan,G[k]/8000.).astype(np.float32)
A,S,Ht,Hm,B=[F(k) for k in range(5)];del G
wat=np.isfinite(A);wat|=nd.binary_closing(wat,iterations=4)
L=json.load(open('/home/claude/gt-vigo/lagares.json'));PX,PZ,PY=map(np.array,(L['x'],L['z'],L['y']));YL,YR=np.array(L['yl']),np.array(L['yr']);K=L['k']
ix=lambda v:((np.asarray(v)-X0)/q).round().astype(int);iz=lambda v:((np.asarray(v)-Z0)/q).round().astype(int)
# solo el Lagares: a menos de 4,5 u de la senda y del oeste de la xunqueira
lb,n=nd.label(nd.binary_dilation(wat,iterations=5));near=np.zeros(wat.shape,bool);a,b=iz(PZ),ix(PX);ok=(a>0)&(a<H)&(b>0)&(b<W);near[a[ok],b[ok]]=1;near=nd.binary_dilation(near,iterations=24)
ids=[k for k in np.unique(lb[near&wat]) if k];cnt=np.bincount(lb[wat],minlength=n+1);ids=[k for k in ids if cnt[k]*q*q>.25];print('trozos',[(int(k),round(cnt[k]*q*q,2)) for k in ids])
rio=np.isin(lb,ids);wat&=rio
for k in ids:
    o=np.where(lb==k);print(k,X0+o[1].min()*q,X0+o[1].max()*q,Z0+o[0].min()*q,Z0+o[0].max()*q)
# senda sobre tierra
path=np.zeros(wat.shape,bool);yp=np.full(wat.shape,np.nan,np.float32);TX,TZ=np.gradient(PX),np.gradient(PZ);l=np.hypot(TX,TZ);TX/=l;TZ/=l
for i in range(len(PX)-1):
    if K[i]!='0':continue
    for f in(0,.25,.5,.75):
        x,z,y,l_,r_=[v[i]*(1-f)+v[i+1]*f for v in(PX,PZ,PY,YL,YR)]
        for d in np.arange(-.15,.1501,.00625):
            a=iz(z+TX[i]*d);b=ix(x-TZ[i]*d)
            if 0<=a<H and 0<=b<W:
                e=max(0,(abs(d)-.078)/.062);e=min(1,e);h=y*(1-e)+(l_ if d<0 else r_)*e-.006;path[a,b]=1;yp[a,b]=h if not np.isfinite(yp[a,b]) else min(h,yp[a,b])
pw=path&wat
# calles y casas que tapan el agua
A0=np.where(wat&np.isfinite(A),A,0)
cov=wat&np.isfinite(Hm)&(np.nan_to_num(Hm,nan=99)-A0<.13)&(np.nan_to_num(Ht,nan=-9)-A0>-.02);casa=nd.binary_opening(wat&np.isfinite(B)&(np.nan_to_num(B,nan=-9)-A0>.012),iterations=2)
vis=wat&~cov&~casa;lv,_=nd.label(vis);szv=np.bincount(lv.ravel());lc,nc=nd.label(nd.binary_closing(cov,iterations=1)&wat);pue=np.zeros_like(wat);np_=0
for k,o in enumerate(nd.find_objects(lc),1):
    o=tuple(slice(max(0,s.start-4),s.stop+4) for s in o);m=lc[o]==k;t=lv[o][nd.binary_dilation(m,iterations=3)];t=[u for u in np.unique(t) if u and szv[u]*q*q>.012]
    if len(t)>1:pue[o]|=m;np_+=1
print('puentes',np_,'tapas de orilla',nc-np_)
land=~wat|pw|casa|(cov&~pue)
R=wat   # todo esto lleva suelo nuevo
W_=~land
# eje del rio
D=nd.distance_transform_edt(W_|pue)*q
c2=np.where(nd.binary_dilation(wat,iterations=5),1/(.02+D)**1.5,60000.)[::2,::2]
ys,xs=np.where(wat[::2,::2]);e=xs.argmax();i0=(ys[e],xs[e]);e=xs.argmin();i1=(ys[e],xs[e])
c2=np.where(c2>=60000,4000,c2);P,co=route_through_array(c2,i0,i1,fully_connected=True,geometric=True);P=np.array(P)*2*q+[Z0,X0]
t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,t[-1],.05);E=np.c_[np.interp(u,t,P[:,1]),np.interp(u,t,P[:,0])];E=nd.gaussian_filter1d(E,5,axis=0,mode='nearest')
t=np.r_[0,np.cumsum(np.hypot(*np.diff(E,axis=0).T))];u=np.arange(0,t[-1],.04);E=np.c_[np.interp(u,t,E[:,0]),np.interp(u,t,E[:,1])];print('largo',t[-1],'de',E[0],'a',E[-1])
T=np.gradient(E,axis=0);T/=np.hypot(*T.T)[:,None]
np.savez_compressed('/home/claude/rb/h1.npz',wat=wat,path=path,yp=yp,cov=cov,casa=casa,pue=pue,land=land,E=E,T=T)
w=D[W_];print('media anchura pct',np.percentile(D[iz(E[:,1]),ix(E[:,0])],[5,25,50,75,95]))
# imagen
from PIL import Image
C=np.full(wat.shape+(3,),(206,206,190),np.uint8);C[np.isfinite(S)]=(150,190,120);C[np.isfinite(Ht)]=(130,130,130);C[nd.binary_opening(np.isfinite(B),iterations=2)]=(200,140,110);C[wat]=(60,120,220);C[cov&wat]=(160,60,200);C[pue]=(250,220,40);C[casa]=(255,90,40);C[pw]=(160,110,60);C[path&~wat]=(230,200,150)
for x,z in E:C[iz(z),ix(x)]=(255,0,0)
np.save('/home/claude/rb/C.npy',C)
Image.fromarray(C[::3,::3]).save('p1.png')
def rec(x0,x1,z0,z1,f):Image.fromarray(C[int((z0-Z0)/q):int((z1-Z0)/q),int((x0-X0)/q):int((x1-X0)/q)]).save(f)
rec(112,140,16,37,'r1.png')
