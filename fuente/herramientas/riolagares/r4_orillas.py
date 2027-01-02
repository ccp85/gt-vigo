import numpy as np,json,base64
from scipy import ndimage as nd
from scipy.spatial import cKDTree
X0,Z0,q=30.,14.,.0125
G=np.load('/home/claude/rb/G.npy');H,W=G.shape[1:]
F=lambda k:np.where(np.abs(G[k].astype(np.int32))>32766,np.nan,G[k]/8000.).astype(np.float32)
A,S,Ht,Hm,B=[F(k) for k in range(5)];del G
Q=np.load('/home/claude/rb/h1.npz');wat,path,yp,cov,casa,pue,E,T=[Q[k] for k in('wat','path','yp','cov','casa','pue','E','T')]
pw=path&wat
# --- coordenadas del rio (s a lo largo, d a traves)
SKI=.56   # cuanto sale la hierba por fuera
zona=nd.binary_dilation(wat,structure=nd.iterate_structure(nd.generate_binary_structure(2,1),9),iterations=5)
J,I=np.where(zona);XY=np.c_[X0+I*q,Z0+J*q];tr=cKDTree(E);di,k=tr.query(XY);dv=XY-E[k];along=(dv*T[k]).sum(1);s_=np.zeros(wat.shape,np.float32);d_=np.zeros(wat.shape,np.float32)
s_[J,I]=k*.04+np.clip(along,-.03,.03);d_[J,I]=dv[:,0]*-T[k][:,1]+dv[:,1]*T[k][:,0]
NS=len(E);ks=np.zeros(wat.shape,np.int32);ks[J,I]=k
L=json.load(open('/home/claude/gt-vigo/lagares.json'));ps=cKDTree(np.c_[L['x'],L['z']]);dp=np.full(wat.shape,9,np.float32);dp[J,I]=ps.query(XY)[0];del XY,dv,along,di,k,J,I
# --- calles que tapan: puente solo si en esa seccion no queda agua a la vista
vis=wat&~cov&~casa&~pw;cen=np.abs(d_)<.14
tot=np.bincount(ks[wat&cen],minlength=NS).astype(float);v=np.bincount(ks[vis&cen],minlength=NS).astype(float)
fr=nd.gaussian_filter1d(v,1.5)/np.maximum(1,nd.gaussian_filter1d(tot,1.5));esp=nd.maximum_filter1d(fr<.36,11)
pue=(cov&wat)&esp[ks];pue=nd.binary_opening(pue,iterations=1)
land=~wat|pw|(casa&~pue)|(cov&~pue)
W_=~land;W_=nd.binary_opening(W_,iterations=1);lb,n=nd.label(W_);sz=np.bincount(lb.ravel());W_&=sz[lb]*q*q>.01;land=~W_
sec=np.bincount(ks[W_&cen],minlength=NS)*q*q/.04;gap=np.where(sec<.05)[0]
gg=np.split(gap,np.where(np.diff(gap)>1)[0]+1) if len(gap) else []
print('estrechos',[(round(E[a[0]][0],2),round(E[a[0]][1],2),round(len(a)*.04,2),round(float(sec[a].mean()),3),'senda',round(float((np.bincount(ks[pw&cen],minlength=NS)*q*q/.04)[a].mean()),2),'casa',round(float((np.bincount(ks[casa&cen],minlength=NS)*q*q/.04)[a].mean()),2),'via',round(float((np.bincount(ks[cov&cen&~pue],minlength=NS)*q*q/.04)[a].mean()),2)) for a in gg])
print('agua nueva',W_.sum()*q*q,'puente',pue.sum()*q*q)
# lo que baja el rio, por secciones
yA=np.array([np.nan]*NS);o=np.argsort(ks[wat]);kk=ks[wat][o];aa=A[wat][o];cut=np.searchsorted(kk,np.arange(NS+1))
for i in range(NS):
    if cut[i+1]>cut[i]:yA[i]=np.nanpercentile(aa[cut[i]:cut[i+1]],35)
i=np.arange(NS);g=np.isfinite(yA);yA=np.interp(i,i[g],yA[g]);yA=nd.gaussian_filter1d(yA,6)
mono=np.minimum.accumulate(yA);yA=np.minimum(yA,mono+.004)
ex=E[:,0];LOW=.031*np.clip((ex-34.2)/3.,0,1)*np.clip((139.75-ex)/.9,0,1);LOW=np.minimum(LOW,np.maximum(0,(yA+.022)*.8));LOW=nd.gaussian_filter1d(LOW,8)
wl=yA-LOW;wl=nd.gaussian_filter1d(wl,4);print('nivel',[(round(ex[j],1),round(yA[j],3),round(LOW[j],3)) for j in range(0,NS,260)])
pend=-np.gradient(wl,.04);rap=np.clip((nd.gaussian_filter1d(pend,5)-.012)/.05,0,1);print('rapidos',(rap>.3).mean())

def ruido(sg,seed):
    r=np.random.default_rng(seed).standard_normal((H//2+8,W//2+8)).astype(np.float32);r=nd.gaussian_filter(r,sg/q/2);r/=r.std();return np.repeat(np.repeat(r,2,0),2,1)[:H,:W].astype(np.float16)
RU=[ruido(.16,1),ruido(.05,2),ruido(.022,3)]
TODO={k:v for k,v in dict(A=A,S=S,Ht=Ht,Hm=Hm,B=B,wat=wat,yp=yp,pw=pw,cov=cov,casa=casa,pue=pue,land=land,W_=W_,zona=zona,ks=ks,s_=s_,d_=d_,dp=dp).items()}
def tesela(x0,x1,z0,z1):
    A,S,Ht,Hm,B,wat,yp,pw,cov,casa,pue,land,W_,zona,ks,s_,d_,dp=[v[z0:z1,x0:x1] for v in TODO.values()]
    # --- altura de la orilla
    base=np.where(np.isfinite(S),S,np.where(np.isfinite(Hm),Hm-.036,np.nan))
    base=np.where(wat,np.nan,base)          # bajo el agua vieja no hay tierra
    base=np.where(pw,np.minimum(yp,np.where(np.isfinite(base),base,9)),base)
    dsv,(ja,ia)=nd.distance_transform_edt(~np.isfinite(base),return_indices=True);yl=base[ja,ia]
    WL=wl[ks].astype(np.float32);WL=nd.gaussian_filter(np.where(zona,WL,0),2)/np.maximum(1e-3,nd.gaussian_filter(zona.astype(np.float32),2))
    # --- perfil
    D=(nd.distance_transform_edt(W_)*q).astype(np.float32)
    n1,n2,n3=[RU[k][z0:z1,x0:x1] for k in range(3)]
    half=nd.maximum_filter(D,size=int(.26/q));half=nd.gaussian_filter(half,4);half=np.maximum(half,.03)
    hh=np.maximum(.004,yl-WL);wb=np.clip(half*(.43+.13*np.clip(n1,-1.6,1.6)+.05*np.clip(n2,-2,2)+np.clip((hh-.045)*1.2,0,.06)),.018,.088)
    t=np.clip(D/wb,0,1.6);hh=np.maximum(.004,yl-WL)
    perf=np.where(t<1,1-(t**1.25)*(1.55-.55*t),0)          # redondeada arriba, tendida abajo
    perf=np.clip(perf,0,1);y=WL-.004+(hh+.004)*perf
    hondo=np.clip((t-1)/.6,0,1);y-= (.010+.016*np.clip(half/.12,0,1))*hondo**.8
    y+=n3*.0016*np.clip(D/.02,0,1)+n2*.0016*np.clip(D/.03,0,1)*(t<1.1)
    yl2=yl-.003
    w=np.clip(D/.014,0,1);y=np.where(land,yl2,y*w+yl2*(1-w))
    # --- hierba: dentro (se va acabando hacia el agua) y fuera (se funde con el prado)
    duro=np.isfinite(Ht)|nd.binary_opening(np.isfinite(B)&(np.nan_to_num(B,nan=-9)>np.nan_to_num(S,nan=9)+.004),iterations=1)

    fuera=(nd.distance_transform_edt(~W_)*q).astype(np.float32);dd=(nd.distance_transform_edt(~(duro&~wat))*q).astype(np.float32)
    aG=np.where(W_,np.clip(((y-WL)-.0035+n3*.0022)/.007,0,1),np.clip(1.25-fuera/(.30+.10*np.clip(n1,-1.5,1.5))+.18*n2+.05*n3,0,1))
    aG=np.where(~W_,np.minimum(aG,np.clip((dp-.085)/.05,0,1)),aG)
    aG=np.where(~W_&~wat,np.minimum(aG,np.clip(dd/.03,0,1)),aG)
    yG=np.where(wat,y+.0012,np.where(np.isfinite(S),S,yl)+.0016)
    hue=~wat&~np.isfinite(S)&~np.isfinite(Ht)&(nd.distance_transform_edt(~wat)*q<.16);yG=np.where(hue,y+.0045,yG);val=np.where(wat|hue,True,np.isfinite(S)&~duro)&zona&(X0+np.arange(x0,x1)*q>33.3)[None]&(X0+np.arange(x0,x1)*q<139.85)[None]

    wb=wb*np.ones_like(D)
    return dict(hue=hue,y=y,yG=yG,aG=aG,WL=WL,s=s_,d=d_,W_=W_,wat=wat,pue=pue,val=val,rap=rap[ks],half=half,D=D,fuera=fuera,dd=dd,dp=dp,duro=duro,Ht=Ht,S=S,hh=hh,yl=yl,ks=ks)
m=int(1.2/q);cols=np.where(wat.any(0))[0];P=int(16/q);sal=[]
for n_,x in enumerate(range(0,W,P)):
    c=wat[:,x:x+P];zz=np.where(c.any(1))[0]
    if not len(zz):continue
    x0,x1,z0,z1=max(0,x-m),min(W,x+P+m),max(0,zz[0]-m),min(H,zz[-1]+m);o=tesela(x0,x1,z0,z1);np.savez(f'/home/claude/rb/t{n_}.npz',x0=x0,z0=z0,a=x,b=min(W,x+P),**{k:(v.astype(np.float32) if v.dtype.kind=='f' else v) for k,v in o.items()});print('tesela',n_,x0,x1,z0,z1,flush=True)
np.savez('/home/claude/rb/eje.npz',E=E,T=T,wl=wl,rap=rap,LOW=LOW,esp=esp)
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fg,ax=plt.subplots(3,2,figsize=(18,18))
for a,(x,z) in zip(ax.T,((126.7,24.5),(106,44.5))):
    n_=int((x-X0)/q)//P;o=np.load(f'/home/claude/rb/t{n_}.npz');z1=z;x_=int((x-X0)/q)-int(o['x0']);z_=int((z-Z0)/q)-int(o['z0']);r=90
    sl=(slice(max(0,z_-r),z_+r),slice(max(0,x_-r),x_+r));
    a[0].imshow(np.where(o['wat'],o['y']-o['WL'],np.nan)[sl],vmin=-.03,vmax=.04,cmap='terrain');a[1].imshow(np.where(o['val'],o['aG'],np.nan)[sl]);a[2].imshow((o['wat']*1+o['W_']*1+o['pue']*2+o['duro']*.5)[sl])
plt.tight_layout();plt.savefig('p2.png',dpi=55)
