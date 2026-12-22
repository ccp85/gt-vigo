# Teis (teis.js): hornea teis2_jardin.json, teis2_suelo.png y teis2_detalle.json.
# uso: python3 teis_hornear.py DIR_TRIS osm.json ortofoto_en_juego.png RAIZ
#  DIR_TRIS: <zona>.tri.json de puerto, este, teis y hueco3 (bouzas_glbtris.mjs)
#  osm.json: [{id,t:{tags},p:[[lat,lon],...]}] de OpenStreetMap (© colaboradores, ODbL)
#  ortofoto: PNOA del IGN llevada al mapa del juego con teis_ajuste.json, 100 px/u, origen (107,-16); solo para clasificar
#  el suelo y encontrar las copas de los árboles (no va dentro del juego)
import sys,os,json,math,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
DT,OS_,OR,RAIZ=sys.argv[1:5];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/teis_ajuste.json'));S=np.array(A['S']);KX=111320*math.cos(math.radians(A['lat0']));KZ=111070.
f=RBFInterpolator(np.array(A['src']),np.array(A['dis']),kernel='thin_plate_spline',smoothing=.1,degree=1)
def Wj(ll):
    q=np.asarray(ll,float).reshape(-1,2);p=np.c_[(q[:,1]-A['lon0'])*KX,(q[:,0]-A['lat0'])*KZ]/100;return np.c_[p,np.ones(len(p))]@S+f(p)
X0,Z0,X1,Z1,R=108,-15,138,6,50
T={z:json.load(open(f'{DT}/{z}.tri.json')) for z in('puerto','este','teis','hueco3')}
AL={'calzada_0006':'calzada','verde_0005':'verde','agua_0001':'agua'};M={}
for z,t in T.items():
    for n,v in t.items():
        n=AL.get(n,n);q=np.array(v).reshape(-1,9);x,y=q[:,[0,3,6]],q[:,[2,5,8]]
        q=q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)]
        if z=='teis' and n=='tierra':n='roca'            # la tierra de la zona teis ya tiene su propio suelo (teis_jardin.json)
        M.setdefault(n,[]).append(q)
M={k:np.vstack(v) for k,v in M.items()}
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/teis2_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/teis2_tris.json','pre':DT+'/t2_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/t2_cls.npy');H,W=C.shape
J=cv2.imread(OR);J=cv2.resize(J[int((Z0+16)*100):int((Z1+16)*100),int((X0-107)*100):int((X1-107)*100)],(W,H),interpolation=cv2.INTER_AREA)
b,g,r=[cv2.GaussianBlur(J,(7,7),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
dE=ndi.distance_transform_edt(C!=8)/R
xx=X0+(np.arange(W)+.5)/R;zz=Z0+(np.arange(H)+.5)/R;XX,ZZ=np.meshgrid(xx,zz)
ces=exg>13;pav=~ces&(((sat<24)&(br>84))|((dE<.03)&(exg<7))|((r>b+12)&(br>150)))
pav|=(XX<112.3)&(ZZ>-3.2)&(exg<13)                                   # terminal de Guixar: todo hormigón
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces;pra=~ces&~pav
# el borde sur y este se deshace a manchas para que no se vea cortado
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz);bo=np.minimum((Z1-ZZ),np.minimum(X1-XX,9));fu=bo<nz*1.1
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/t2_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'teis2','tris':DT+'/teis2_tris.json','pre':DT+'/t2_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/t2_clases.png','nave':.12,'pav':1,
 'prob':0,'pmonte':0,'postes':.6,'madera':.35,'parras':.06,'huerta':.22,'tiposMuro':[0,0,0,3,3,1,2,1]})],check=True)
D={'v':1}
# ---- alturas del suelo
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','roca','aceras','playa'):
    for q in M.get(n,np.zeros((0,9))):
        q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
at=lambda x,z:float(G[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))]);r4=lambda v:round(float(v),4);r3=lambda v:round(float(v),3)
# ---- árboles donde hay copas en la ortofoto (fuera de lo que ya tiene árboles)
YA=[]
for z in('puerto','este','teis','hueco3'):
    p=os.path.join(RAIZ,z+'_inst.json')
    if os.path.exists(p):YA+=[q[:2] for q in json.load(open(p))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
YA+=[q[:2] for q in json.load(open(os.path.join(RAIZ,'teis_jardin.json')))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
from scipy.spatial import cKDTree
KY=cKDTree(np.array(YA));print('ya había',len(YA))
cop=(exg>4)&(br<92)&np.isin(C,[1,2])&~fu;cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R
rng=np.random.default_rng(5);cd=np.argwhere(dc>.024);cd=cd[np.argsort(-dc[cd[:,0],cd[:,1]]+rng.random(len(cd))*.05)];cel={};arb=[]
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc[j,i]
    if KY.query((x,z))[0]<.085:continue
    sep=.11 if d>.12 else .07+.35*min(d,.09);a,b2=int(x/.12),int((z+20)/.12)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));t=rng.random();e=(0 if t<.4 else 1 if t<.65 else 2) if d>.12 else(2 if t<.72 else 3 if t<.88 else 4)
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.026,min(.058,d+.02))),r3([.33,.27,.19,.12,.19][e]*rng.uniform(.8,1.2))])
D['arb']=arb;print('árboles nuevos',len(arb))
# ---- pantalanes de Punta Lagoa y grúas, de OSM
O=json.load(open(OS_));D['pan']=[]
for w in O:
    if w['t'].get('man_made')=='pier' and len(w['p'])>1:
        p=Wj(w['p']);c=p.mean(0)
        if 110.5<c[0]<115 and -13.5<c[1]<-7:D['pan'].append([r3(v) for v in p.ravel()])
print('pantalanes',len(D['pan']))
# ---- fichas de los edificios singulares: contorno
D['sing']={}
for k,n in(('guia','Capela de Nosa Señora da Guía'),('igrexa','Igrexa de San Salvador de Teis'),('neves','Igrexa da Nosa Señora das Neves de Teis')):
    for w in O:
        if w['t'].get('name')==n:p=Wj(w['p'][:-1]);D['sing'][k]=[r3(v) for v in p.ravel()];print(k,D['sing'][k])
# ---- árboles de bola, farolas y contenedores de las aceras de Sanjurjo Badía, Avenida de Galicia, Bos Aires, Enrique Lorenzo y Pedro Alvarado
import re
EJ=[([[112.658,5.878],[113.454,5.228],[114.975,4.028],[115.581,3.504],[115.867,3.277],[117.176,2.255],[117.913,1.664],[118.475,1.184],[120.048,-0.063]],1),([[120.512,-0.46],[122.786,-2.295]],1),
 ([[122.786,-2.295],[122.901,-2.378],[123.399,-2.836],[123.997,-3.59],[124.228,-3.789],[124.712,-4.042],[125.271,-4.274],[125.893,-4.401],[126.63,-4.214],[127.398,-3.604],[127.847,-3.743],[129.035,-5.098],[130.567,-6.928],[132.494,-9.283]],0),
 ([[122.786,-2.295],[123.335,-1.398],[124.061,-0.277],[124.711,0.805]],1),([[120.169,-0.276],[117.909,-2.014],[116.893,-2.77]],0),([[120.326,-0.404],[120.402,-2.295],[120.365,-2.925],[120.247,-3.434],[120.134,-5.315]],0)]
R2=200;x0,z0=112,-10;CA=np.zeros((17*R2,21*R2),np.uint8);AC=CA.copy();EE=CA.copy()
for m,n in((CA,'calzada'),(AC,'aceras'),(EE,'edificios')):
    for q in M[n]:cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[x0,z0])*R2*16)],1,8,4)
def en(m,x,z):
    i,j=int((x-x0)*R2),int((z-z0)*R2);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and m[j,i]
D['ac']=[];D['fa']=[];D['co']=[]
for P,arb_ in EJ:
    P=np.array(P);sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)]
    for lado in(1,-1):
        k0=0
        for s in np.arange(.08,ac[-1]-.05,.0675):
            k=min(len(sg)-1,np.searchsorted(ac,s)-1);t=(P[k+1]-P[k])/sg[k];n=np.array([t[1],-t[0]])*lado;p=P[k]+t*(s-ac[k]);o=.03
            while o<.35 and en(CA,*(p+n*o)):o+=.004
            q=p+n*(o+.011);k0+=1
            if o>=.3 or o<.045 or not en(AC,*q) or any(en(CA,*(q+t*d)) for d in(-.03,.03)):continue
            y=at(*q);an=math.atan2(-n[1],n[0])
            if k0%4==(1 if lado>0 else 3):D['fa'].append([r3(q[0]),r3(q[1]),r4(y),r3(an+math.pi)])
            elif arb_ and k0%2==0:D['ac'].append([r3(q[0]),r3(q[1]),r4(y)])
            elif arb_ and k0%17==5:D['co'].append([r3(q[0]),r3(q[1]),r4(y),r3(an)])
print('aceras: árboles',len(D['ac']),'farolas',len(D['fa']),'contenedores',len(D['co']))
D['rot']=[[x,z,r4(at(x+.25,z)),r] for x,z,r in((120.3,-.275,.062),(120.998,-6.738,.066))]
D['singY']={k:[r4(min(at(v[i],v[i+1]) for i in range(0,len(v),2))),r4(max(at(v[i],v[i+1]) for i in range(0,len(v),2)))] for k,v in D['sing'].items()};print(D['singY'])
s=json.dumps(D,separators=(',',':'));open(os.path.join(RAIZ,'teis2_detalle.json'),'w').write(s);print('teis2_detalle.json',len(s)//1024,'KB')
