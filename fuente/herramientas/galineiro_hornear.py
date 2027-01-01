# Serra do Galiñeiro (galineiro.js): hornea galineiro_malla.bin, galineiro_suelo.png y galineiro_detalle.json, y quita de vincios_inst.json los
# árboles sueltos del catastro que caen donde en la ortofoto no hay copas.
# uso (partiendo del vincios_inst.json de git): python3 galineiro_hornear.py DIR RAIZ
#  DIR: vincios_tris.json (bouzas_glbtris.mjs), osm_g.json ([{id,t:{tags},p:[[lon,lat],...]}] de OpenStreetMap, © colaboradores, ODbL), dem.npy
#       (MDT05 del IGN, lon -8.76..-8.64, lat 42.18..42.08, 4,5045e-5 grados por celda) y orto_g.jpg (PNOA del IGN, lon -8.726..-8.650,
#       lat 42.098..42.162; solo para clasificar: no va dentro del juego)
# Encaje: galineiro_ajuste.json (TPS), sacado casando el relieve real con las alturas del juego (correlación 0,998).
import sys,os,json,math,struct,zlib
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/galineiro_ajuste.json'));SR,DS=np.array(A['src']),np.array(A['dst']);kx=111320*math.cos(math.radians(A['lat0']))
def pl(ll):
    q=np.asarray(ll,float).reshape(-1,2);return np.c_[(q[:,0]-A['lon0'])*kx,-(q[:,1]-A['lat0'])*111195]*.0139
fd=RBFInterpolator(SR,DS,kernel='thin_plate_spline',smoothing=.02,degree=1,neighbors=60);fi=RBFInterpolator(DS,SR,kernel='thin_plate_spline',smoothing=.02,degree=1,neighbors=60)
Wj=lambda ll:fd(pl(ll))
X0,Z0,X1,Z1,R=82.0,84.0,113.5,112.5,20;W,H=int((X1-X0)*R),int((Z1-Z0)*R);r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
T={n:np.array(v).reshape(-1,3,3) for n,v in json.load(open(DT+'/vincios_tris.json')).items() if len(v)}
T={n:t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)] for n,t in T.items()}
def mask(ns):
    m=np.zeros((H,W),np.uint8)
    for n in ns:
        for q in T.get(n,[]):cv2.fillPoly(m,[np.int32(np.c_[(q[:,0]-X0)*R,(q[:,2]-Z0)*R]*16)],1,8,4)
    return m>0
CA,AC,ED,AG=mask(['calzada','puentes']),mask(['aceras']),mask(['edificios','piezas']),mask(['agua'])
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','roca'):
    for q in T.get(n,[]):
        px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
# ---- lon/lat de cada punto, relieve real y ortofoto
P=10;gx,gz=np.meshgrid(np.arange(0,W+P,P),np.arange(0,H+P,P));q=fi(np.c_[X0+gx.ravel()/R,Z0+gz.ravel()/R])/.0139;lo,la=(A['lon0']+q[:,0]/kx).reshape(gx.shape),(A['lat0']-q[:,1]/111195).reshape(gx.shape)
def denso(n):
    k=n*1.;I,K=np.meshgrid(((np.arange(int(W*k))+.5)/k/P).astype(np.float32),((np.arange(int(H*k))+.5)/k/P).astype(np.float32));return[cv2.remap(m.astype(np.float32),I,K,cv2.INTER_CUBIC) for m in((lo+8.70)*1000,(la-42.13)*1000)]
lod,lad=denso(1);lod=lod/1000-8.70;lad=lad/1000+42.13
DEM=np.load(DT+'/dem.npy');dm=lambda D:ndi.map_coordinates(D,[(42.18-lad)/4.5045045e-5,(lod+8.76)/4.5045045e-5],order=1,mode='nearest')
hr=dm(DEM);hs=dm(ndi.gaussian_filter(DEM,9));gy_,gx_=np.gradient(ndi.gaussian_filter(DEM,.8),5.0,3.72);pend=dm(np.hypot(gx_,gy_))
l2,a2=denso(3);l2=l2/1000-8.70;a2=a2/1000+42.13;O=cv2.imread(DT+'/orto_g.jpg');oh,ow=O.shape[:2]
J=cv2.remap(cv2.GaussianBlur(O,(5,5),0),((l2+8.726)/.076*ow).astype(np.float32),((42.162-a2)/.064*oh).astype(np.float32),cv2.INTER_LINEAR);J=cv2.resize(J,(W,H),interpolation=cv2.INTER_AREA);cv2.imwrite(DT+'/gal_orto.jpg',J)
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
# ---- el macizo se levanta: el mapa del juego aplana el relieve unas seis veces y desde el merendeiro el Galiñeiro no se veía. De 500 m para
# arriba se le devuelve parte de su altura, y a las crestas (lo que sobresale de su entorno en 45 m) todo lo suyo
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
dC=ndi.distance_transform_edt(~(CA|AC|ED))/R;bor=np.minimum(np.minimum(XX-X0,X1-XX),np.minimum(ZZ-Z0,Z1-ZZ))
val=(ZZ-(95.8-.83*(XX-84)))                                                   # lejos del valle de la autovía
f=ss((dC-.15)/.9)*ss((bor-.15)/1.6)*ss((val-1.2)/2)
L=(1.30*(np.clip(hr-496,0,None)/212)**1.25+np.clip(hr-hs,-14,40)*.0125*ss((hr-500)/60))*f
rng=np.random.default_rng(709);ru=sum(ndi.zoom(rng.random((H//s+2,W//s+2)),s,order=1)[:H,:W]*a for s,a in((6,.55),(3,.45)))-.5
br0=cv2.GaussianBlur(J,(3,3),0).astype(float);b,g,r=[br0[:,:,k] for k in range(3)];br=(r+g+b)/3;exg=2*g-r-b;rojo=r-g
roc=((br>104)&(exg<16))|((pend>.62)&(br>62)&(hr>520));roc=ndi.gaussian_filter(roc.astype(float),.7)>.45
L=np.clip(L+ru*.05*ss((L-.10)/.3)*ndi.gaussian_filter(roc.astype(float),1),0,None);L=L*ss(L/.07);Y=G+L     # empieza de cero, sin escalón con el terreno de siempre
print('altura máxima',Y.max().round(2),'subida',L.max().round(2),'área',(L>.03).sum()/R/R)
# ---- malla (Int16, 1/4000 u): alturas del macizo; -32768 donde el terreno es el de siempre
Q16=np.where(ndi.binary_dilation(L>.004,iterations=3),np.round((Y-np.where(L>.004,0,.03))*4000),-32768).astype('<i2');open(os.path.join(RAIZ,'galineiro_malla.bin'),'wb').write(Q16.tobytes())
# ---- suelo: R lousas, G prado y helecho, B toxo y breixo; sin nada, pinar
bos=ndi.gaussian_filter((br<60).astype(float),1.3)>.55;bos&=~(hr>600);roc&=~bos;her=~bos&~roc&(exg>15)&(br>60);tox=~bos&~roc&~her
_k=np.hypot(XX-90.1,ZZ-96.25)<.85;roc&=~_k;her|=_k&~bos;tox&=~_k     # o merendeiro é herba, aínda que na ortofoto estea seca
def baja(m):return ndi.gaussian_filter(m.astype(np.float32),.6)
fu=(val<.6)
cv2.imwrite(os.path.join(RAIZ,'galineiro_suelo.png'),np.clip(np.dstack([baja(tox),baja(her),baja(roc)])[:,:,::-1]*255+.5,0,255).astype(np.uint8),[int(cv2.IMWRITE_PNG_COMPRESSION),9])
print('bosque %.2f toxo %.2f roca %.2f prado %.2f'%tuple(m.mean() for m in(bos,tox,roc,her)))
ij=lambda x,z:(min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R))))
def at(x,z,M=Y):
    u=min(W-1.001,max(0,(x-X0)*R-.5));v=min(H-1.001,max(0,(z-Z0)*R-.5));i,j=int(u),int(v);u-=i;v-=j;return float(M[j,i]*(1-u)*(1-v)+M[j,i+1]*u*(1-v)+M[j+1,i]*(1-u)*v+M[j+1,i+1]*u*v)
D={'v':1,'mascara':[X0,Z0,W/R,H/R],'malla':[X0,Z0,W,H,R]}
# ---- pistas (1) y sendeiros (0)
OS=json.load(open(DT+'/osm_g.json'));D['pis']=[];PI=np.zeros((H,W),np.uint8)
for w in OS:
    h=w['t'].get('highway')
    if h not in('track','path','footway','steps') or len(w['p'])<2:continue
    p=Wj(w['p'])
    if p[:,0].max()<X0+.5 or p[:,0].min()>X1-.5 or p[:,1].max()<Z0+.5 or p[:,1].min()>Z1-.5:continue
    q=[p[0]]
    for a,e in zip(p,p[1:]):
        n=max(1,int(np.hypot(*(e-a))/.06));q+=[a+(e-a)*k/n for k in range(1,n+1)]
    cur=[]
    def cierra():
        if len(cur)>=5:D['pis'].append([1 if h=='track' else 0,[v for p_ in cur for v in(r3(p_[0]),r3(p_[1]))]]);cv2.polylines(PI,[np.int32([[(p_[0]-X0)*R,(p_[1]-Z0)*R] for p_ in cur])],False,1,1)
    for p_ in q:
        if X0+.4<p_[0]<X1-.4 and Z0+.7<p_[1]<Z1-.4 and p_[1]-(95.8-.83*(p_[0]-84))>.9 and not(CA|ED|AG)[ij(*p_)]:cur.append(p_)
        else:cierra();cur=[]
    cierra()
print('pistas',len(D['pis']),sum(len(p[1])//2 for p in D['pis']))
# ---- sitios
ST={'merend':(89.95,96.38,.62),'refuxio':(91.69,95.78,.13),'cume':(96.31,98.54,.10),'torre':(93.79,107.61,.13),'laxe':(83.35,108.49,.22),'antena':(99.40,96.70,.16),'forestal':(107.49,88.87,.30),'guerreiro':(89.40,96.44,.06)}
libre=lambda x,z,m=0:all(math.hypot(x-a,z-c)>d+m for a,c,d in ST.values());D['sitios']={k:[a,c,r4(at(a,c))] for k,(a,c,d) in ST.items()};print(D['sitios'])
dE=ndi.distance_transform_edt(~ED)/R;dP=ndi.distance_transform_edt(PI==0)/R;dV=ndi.distance_transform_edt(~(CA|AC))/R;base=(bor>.35)&(val>.9)&(dV>.06)&(dE>.07)&(dP>.05)&~AG
def reparte(M,sep,mx,pr=1):
    cd=np.argwhere(M);rng.shuffle(cd);cel={};o=[]
    for j,i in cd:
        if pr<1 and rng.random()>pr:continue
        x,z=X0+(i+rng.random())/R,Z0+(j+rng.random())/R;a,c=int(x/sep),int(z/sep)
        if any(math.hypot(x-u,z-v)<sep for p_ in(a-1,a,a+1) for q_ in(c-1,c,c+1) for u,v in cel.get((p_,q_),())):continue
        cel.setdefault((a,c),[]).append((x,z));o.append((x,z))
        if len(o)>=mx:break
    return o
cre=ndi.gaussian_filter(np.clip(hr-hs,0,None),1)
D['roc']=[]
for x,z in reparte(roc&base,.15,3600):
    if not libre(x,z,-.03):continue
    j,i=ij(x,z);c=min(1,cre[j,i]/9);D['roc'].append([r3(x),r3(z),r4(at(x,z)),r3(.016+.045*rng.random()**2*(1+1.2*c)),int(rng.integers(0,1000))])
D['mat']=[[r3(x),r3(z),r4(at(x,z)),r3(.013+.018*rng.random()),int(rng.choice([0,0,1,1,1,2,3]))] for x,z in reparte((tox|her)&base,.155,8200) if libre(x,z)]
# ---- árboles del catastro: fuera donde no hay bosque; los que quedan en el macizo suben con él
IP=os.path.join(RAIZ,'vincios_inst.json');IN=json.load(open(IP));n0=len(IN['arboles']);dB=ndi.distance_transform_edt(~bos)/R;o=[];nq=0
for a in IN['arboles']:
    x,z=a[0],a[1]
    if X0+.3<x<X1-.3 and Z0+.9<z<Z1-.3 and z-(95.8-.83*(x-84))>.9:
        if dB[ij(x,z)]>.08 or not libre(x,z) or dP[ij(x,z)]<.03:continue
        l=at(x,z,L)
        if l>.004:a=a[:2]+[r4(a[2]+l)]+a[3:];nq+=1
    o.append(a)
IN['arboles']=o;print('árboles del catastro quitados',n0-len(o),'subidos',nq)
def emp(b,F):
    d=len(b).to_bytes(4,'little')+b;w=2048;h=math.ceil(math.ceil(len(d)/3)/w);d=d.ljust(w*h*3,b'\0');ch=lambda t,q:struct.pack('>I',len(q))+t+q+struct.pack('>I',zlib.crc32(t+q))
    open(F,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+d[k*w*3:(k+1)*w*3] for k in range(h)),9))+ch(b'IEND',b''))
s=json.dumps(IN,separators=(',',':'));open(IP,'w').write(s);emp(s.encode(),os.path.join(RAIZ,'vincios_inst_json.png'))
KY=cKDTree(np.array([a[:2] for a in IN['arboles']]));D['arb']=[]
for x,z in reparte(bos&base,.17,5200):
    if KY.query((x,z))[0]<.12 or not libre(x,z,.02):continue
    t=rng.random();e=1 if t<.72 else 0 if t<.93 else 2;D['arb'].append([r3(x),r3(z),r4(at(x,z)),e,r3(rng.uniform(.034,.056)),r3([.33,.25,.17][e]*rng.uniform(.75,1.2))])
for x,z in reparte((tox|her)&base&(hr<600),.55,420,.7):
    if libre(x,z,.05):D['arb'].append([r3(x),r3(z),r4(at(x,z)),1,r3(rng.uniform(.020,.034)),r3(rng.uniform(.07,.15))])     # piñeiros novos
# ---- grupos de cabalos do monte nos prados altos
D['cab']=[]
for cx,cz,n in((98.3,94.6,6),(92.0,101.6,5),(101.5,92.2,5),(97.3,104.3,4),(88.4,98.6,3)):
    k=0
    for _ in range(300):
        x,z=cx+rng.normal()*.16,cz+rng.normal()*.16
        if k>=n:break
        if not base[ij(x,z)] or roc[ij(x,z)] or any(math.hypot(x-a[0],z-a[1])<.06 for a in D['cab']):continue
        D['cab'].append([r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(0,6.28)),int(rng.integers(0,1000)),r3(rng.uniform(.82,1.05) if k else .6)]);k+=1
# ---- rego e fervenza da Freixa
D['rio']=[]
for w in OS:
    if w['t'].get('name')=='Río da Freixa' and len(w['p'])>3:
        p=Wj(w['p']);q=[p[0]]
        for a,e in zip(p,p[1:]):
            n=max(1,int(np.hypot(*(e-a))/.05));q+=[a+(e-a)*k/n for k in range(1,n+1)]
        D['rio'].append([v for p_ in q if Z0+.1<p_[1]<Z1 for v in(r3(p_[0]),r3(p_[1]))])
print({k:len(v) for k,v in D.items() if isinstance(v,list)});s=json.dumps(D,separators=(',',':'));open(os.path.join(RAIZ,'galineiro_detalle.json'),'w').write(s);print(len(s)//1024,'KB malla',os.path.getsize(os.path.join(RAIZ,'galineiro_malla.bin'))//1024,'KB')
# vista previa: sombreado
dy,dx=np.gradient(ndi.gaussian_filter(Y,.5),1/R,1/R);sh=np.clip(.55-.45*dx*.7-.45*dy*.7,0.05,1.1);col=np.zeros((H,W,3));col[:]=(60,100,70);col[tox]=(50,95,85);col[her]=(70,150,110);col[roc]=(165,172,178);col[bos]=(35,60,35)
pv=np.clip(col*sh[:,:,None]*1.7,0,255).astype(np.uint8);pv[CA]=(40,40,40);pv=cv2.resize(pv,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)
for t,l in D['pis']:cv2.polylines(pv,[np.int32((np.array(l).reshape(-1,2)-[X0,Z0])*2*R)],False,(140,200,235) if t else (90,140,190),1,16)
for k,(a,c,d) in ST.items():cv2.circle(pv,(int((a-X0)*2*R),int((c-Z0)*2*R)),max(3,int(d*2*R)),(0,0,255),1);cv2.putText(pv,k,(int((a-X0)*2*R)+4,int((c-Z0)*2*R)),0,.4,(0,255,255),1)
for a in D['cab']:cv2.circle(pv,(int((a[0]-X0)*2*R),int((a[1]-Z0)*2*R)),2,(255,0,255),-1)
for a in D['arb']:pv[int((a[1]-Z0)*2*R),int((a[0]-X0)*2*R)]=(0,90,0)
cv2.imwrite(DT+'/gal_prev.png',pv)
