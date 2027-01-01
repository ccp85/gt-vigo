# Ribeiras do Lagares (ribeira.js): lo que se ve desde la senda del Lagares en los dos tramos que aún eran explanada clara.
#   L: Lavadores y Cabral (de A Lameira a la Avenida de Madrid)   N: Balaídos, Navia, Comesaña y Os Muíños
# uso, desde la raíz del repo:  python3 fuente/herramientas/ribeira_hornear.py DIR L|N
#  DIR: <zona>.json de este, centro, sur, oeste, samil y hueco1 (bouzas_glbtris.mjs con todas las mallas), ov.json ([{src,num_floors,height,g:[[[lon,lat],...]]}]
#       de Overture: huellas del Instituto Geográfico Nacional, CC BY 4.0, y OpenStreetMap, © colaboradores, ODbL) y orto_<a>.jpg con bb_<a>.json (PNOA del IGN y
#       su caja lon/lat) y oj_<a>.jpg (la misma, llevada al juego a 100 px/u). La ortofoto solo sirve para clasificar el suelo, encontrar las copas y el color de
#       cada cubierta: no va dentro del juego.
# Encaje: ribeira_ajuste.json (TPS: cruces de calles con el mismo nombre en OSM y en vigo_calles.json y un ICP calle a calle; en L el 97 % de los ejes de OSM cae
#       dentro de la calzada del juego). Solo se hace con detalle lo que está cerca de la senda o se ve desde ella (cuenca visual desde lagares.json).
# Salida: ribeira_<a>_suelo.png, ribeira_<a>_jardin.json y ribeira_<a>.json
import sys,os,json,math,subprocess,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,LineString
DT,a=sys.argv[1:3];RAIZ='.';AQ=os.path.dirname(os.path.abspath(__file__));A=json.load(open(AQ+'/ribeira_ajuste.json'))[a]
LAT0,LON0=42.2172,-8.7118;KX,KZ=111320*math.cos(math.radians(LAT0)),111195
F=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1,neighbors=60)
Wj=lambda ll:F((lambda q:np.c_[(q[:,0]-LON0)*KX,-(q[:,1]-LAT0)*KZ]*.0139)(np.asarray(ll,float).reshape(-1,2)))
X0,Z0,X1,Z1={'L':(112.4,9.5,139.9,38.6),'N':(28.0,53.5,81.0,82.0)}[a];ZON={'L':('este','centro'),'N':('sur','oeste','centro','samil','hueco1')}[a];R=50
# rectángulos que ya tienen su suelo y sus casas (sardoma, teis2, coruxo, samil, sur, freixeiro, coiabarrio)
YAS={'L':[(90,35,113.48,56.5)],'N':[(-10,73,42,100),(25.2,68.4,35.76,73.4),(61.5,65.5,83.5,80.2),(80.6,43.6,91,52.2),(53,45,73.5,60)]}[a]
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
M={}
for z in ZON:
    for n,v in json.load(open(f'{DT}/{z}.json')).items():
        n=n.replace('agua_0001','agua');q=np.array(v,np.float32).reshape(-1,9)
        if len(q):
            x,y=q[:,[0,3,6]],q[:,[2,5,8]];q=q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)]
            if len(q):M.setdefault(n,[]).append(q)
M={k:np.concatenate(v) for k,v in M.items()};PRE=f'{DT}/rb{a}_'
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(PRE+'tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':PRE+'tris.json','pre':PRE,'rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(PRE+'cls.npy');H,W=C.shape;XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
# ---- altura del suelo y de los edificios
def alto(ns):
    G=np.full((H,W),np.nan,np.float32)
    for n in ns:
        for q in M.get(n,np.zeros((0,9))):
            q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
            if i1<i0 or j1<j0 or abs(d)<1e-9:continue
            I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d;m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
    return G
G=alto(['tierra','verde','verde_paseo','aceras','calzada']);G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))];TE=alto(['edificios']);TE=np.where(np.isnan(TE)|(TE<G),G,TE)
ij=lambda x,z:(min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R))));at=lambda x,z:float(G[ij(x,z)])
# ---- cuenca visual desde la bici: cuántas veces se ve cada sitio a lo largo de la senda
S=json.load(open('lagares.json'));SP=np.c_[S['x'],S['z']];SY=np.array(S['y']);LE=cKDTree(SP);LSE=LineString(SP);p_=5;g=ndi.maximum_filter(TE,p_)[::p_,::p_];gs=ndi.maximum_filter(G,p_)[::p_,::p_];hh,ww=g.shape;jj,ii=np.mgrid[0:hh,0:ww];VE=np.zeros((hh,ww),np.int32);rr=R/p_
for k in range(0,len(SP),14):
    cx,cz=(SP[k,0]-X0)*rr,(SP[k,1]-Z0)*rr
    if not(-20<cx<ww+20 and -20<cz<hh+20):continue
    d=np.hypot(ii-cx,jj-cz);cy=SY[k]+.1;lib=d<14*rr;t=(gs+.07-cy)/np.maximum(d,1);mx=np.full((hh,ww),-9.)
    for f in np.r_[np.linspace(.04,.3,7),np.linspace(.36,.96,18)]:
        u=np.clip((cx+(ii-cx)*f).astype(int),0,ww-1);v=np.clip((cz+(jj-cz)*f).astype(int),0,hh-1);mx=np.maximum(mx,(g[v,u]-cy)/np.maximum(d*f,1))
    VE+=(lib&(mx<t+.002))
VEg=ndi.maximum_filter(VE,3);ve=lambda x,z:int(VEg[min(hh-1,max(0,int((z-Z0)*rr))),min(ww-1,max(0,int((x-X0)*rr)))])
DS=LE.query(np.c_[XX[::5,::5].ravel(),ZZ[::5,::5].ravel()])[0].reshape(XX[::5,::5].shape);DS=cv2.resize(DS.astype(np.float32),(W,H));VG=cv2.resize(VEg.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST);print('se ve',round(float((VG>2).mean()),3))
ya=np.zeros((H,W),bool)
for q in YAS:ya|=(XX>q[0])&(XX<q[2])&(ZZ>q[1])&(ZZ<q[3])
# ---- clases del suelo por el color de la ortofoto
J0=cv2.imread(f'{DT}/oj_{a}.jpg');J=cv2.resize(J0,(W,H),interpolation=cv2.INTER_AREA);hay=J.sum(2)>20;hay=ndi.binary_erosion(hay,iterations=6)
b,gr,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*gr-r-b;br=(r+gr+b)/3;sat=np.max([r,gr,b],0)-np.min([r,gr,b],0);dE=ndi.distance_transform_edt(C!=8)/R
copa=(exg>3)&(br<88)&hay;ces=(exg>11)&~copa;pav=~ces&~copa&(((sat<26)&(br>88)&(dE<.6))|((dE<.028)&(exg<9))|((r>b+14)&(br>150)&(dE<.12)));lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces;ces&=(dE<.55);pra=~ces&~pav;no=~hay&~ya;pra|=no;ces&=~no;pav&=~no
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz);fu=ya.copy()
if a=='L':fu|=(ZZ<Z0+nz*.8)|(XX<X0+nz*.5)
else:fu|=(ZZ<Z0+nz*.8)
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(PRE+'clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255);np.save(PRE+'fu.npy',fu);zn='ribeira_'+a.lower()
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':zn,'tris':PRE+'tris.json','pre':PRE,'rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':PRE+'clases.png','fuera':f"np.load('{PRE}fu.npy')",'nave':.05,'pav':1,'prob':.05,'pmonte':0,'postes':.6,'madera':.5,'parras':.07,'huerta':.34,'tiposMuro':[0,0,0,0,1,3,1,2]})],check=True)
# de muros, sebes, postes, parras y arbustos, solo lo de cerca de la senda
JP=f'{zn}_jardin.json';JD=json.load(open(JP));ds=lambda x,z:float(LE.query((x,z))[0]);LC=1.7
JD['muros']=[m for m in JD['muros'] if ds(m[1],m[2])<LC];JD['lindes']=[m for m in JD['lindes'] if ds(m[1],m[2])<LC*.8];JD['arboles']=[]
for k,l in(('palmeras',5),('arbustos',1.1),('parras',1.5)):JD[k]=[q for q in JD[k] if .17<ds(q[0],q[1])<l]
ok=[.15<ds(q[0],q[1])<2.2 for q in JD['postes']];ix={};k=0
for i,o in enumerate(ok):
    if o:ix[i]=k;k+=1
JD['postes']=[q for q,o in zip(JD['postes'],ok) if o];JD['cables']=[[ix[p],ix[q]] for p,q in JD['cables'] if p in ix and q in ix]
# ---- casas que faltaban: cerca de la senda, todas; más allá, las que se ven
R2=200;WW,HH=int((X1-X0)*R2),int((Z1-Z0)*R2)
def masc(ns):
    m=np.zeros((HH,WW),np.uint8)
    for n in ns:
        for t in M.get(n,[]):cv2.fillPoly(m,[np.int32((t.reshape(3,3)[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
    return m
CAL=masc(['calzada','puentes']);SUE=masc(['tierra','verde','verde_paseo','aceras','calzada']);AGU=(masc(['agua'])>0)&(SUE==0);VIE=masc(['edificios']);SEN=np.zeros((HH,WW),np.uint8);cv2.polylines(SEN,[np.int32((SP-[X0,Z0])*R2)],False,1,int(.30*R2));CAL|=SEN
OR=cv2.imread(f'{DT}/orto_{a}.jpg');bb=json.load(open(f'{DT}/bb_{a}.json'));OH,OW=OR.shape[:2]
def color(ll):
    q=np.array(ll,float);c=np.c_[(q[:,0]-bb[0])/(bb[2]-bb[0])*OW,(bb[3]-q[:,1])/(bb[3]-bb[1])*OH];g=Polygon(c).buffer(0);e=g.buffer(-2);g=g if e.is_empty else e;g=max(getattr(g,'geoms',[g]),key=lambda p:p.area);c=np.array(g.exterior.coords);i0,j0=np.floor(c.min(0)).astype(int);i1,j1=np.ceil(c.max(0)).astype(int)+1
    if i0<0 or j0<0 or i1>OW or j1>OH:return None
    m=np.zeros((j1-j0,i1-i0),np.uint8);cv2.fillPoly(m,[np.int32(c-[i0,j0])],1);q=OR[j0:j1,i0:i1][m>0].astype(float)
    if len(q)<6:return None
    q=q[q.sum(1)>=np.percentile(q.sum(1),40)];return np.median(q,0)[::-1]
ED=json.load(open(DT+'/ov.json'));OCU=np.zeros((HH,WW),np.uint8);OUT=[];qu=collections.Counter();rng=np.random.default_rng(1917);pr={'Insti':0,'OpenS':1,'Micro':2}
c0=np.array([p[0][0] for p in (e['g'][0] for e in ED)]);c1=np.array([p[0][1] for p in (e['g'][0] for e in ED)]);dn=(c0>bb[0])&(c0<bb[2])&(c1>bb[1])&(c1<bb[3]);ED=[e for e,o in zip(ED,dn) if o]
def area(r_):q=np.array(r_);return Polygon(np.c_[q[:,0]*KX,q[:,1]*KZ]).buffer(0).area
L=sorted(((e,r_,area(r_)) for e in ED for r_ in e['g']),key=lambda t:(pr.get(t[0]['src'][:5],2),-t[2]));print('huellas en la caja',len(L));CQ=Wj([np.mean(r_,0) for _,r_,_ in L]);NAV=[]
for (e,r_,am),c in zip(L,CQ):
    if not(X0+.3<c[0]<X1-.3 and Z0+.3<c[1]<Z1-.3):continue
    if any(q[0]-.05<c[0]<q[2]+.05 and q[1]-.05<c[1]<q[3]+.05 for q in YAS):continue
    d_=ds(*c);v_=ve(*c)
    if not 16<am<30000 or am<48 and d_>1.6:qu['tamaño']+=1;continue
    if d_>1.5 and (d_>11 or v_<(2 if d_<4 else 4 if d_<7 else 7)):qu['no se ve']+=1;continue
    P=Wj(r_);g=Polygon(P).buffer(0)
    if g.geom_type!='Polygon':g=max(g.geoms,key=lambda q:q.area)
    g=g.simplify(.0035 if d_<2 else .008);P=np.array(g.exterior.coords)[:-1]
    if g.is_empty or len(P)<3:continue
    def mide(P):
        o=np.floor((P.min(0)-[X0,Z0])*R2).astype(int)-1;q=np.ceil((P.max(0)-[X0,Z0])*R2).astype(int)+2
        if (o<0).any() or q[0]>WW or q[1]>HH:return 1,1,1,1,None
        m=np.zeros((q[1]-o[1],q[0]-o[0]),np.uint8);cv2.fillPoly(m,[np.int32(((P-[X0,Z0])*R2-o)*16)],1,8,4);m=m>0;n=max(1,m.sum());s=(slice(o[1],q[1]),slice(o[0],q[0]));return (CAL[s]>0)[m].mean(),(OCU[s]>0)[m].mean(),(VIE[s]>0)[m].mean(),AGU[s][m].mean(),(s,m)
    ca,oc,vi,ag,sm=mide(P)
    if oc>.25:qu['repetida']+=1;continue
    if vi>.28:qu['ya está']+=1;continue
    if ag>.35:qu['río']+=1;continue
    if ca>0 or vi>.03 or ag>.02:
        best=(ca*3+oc+vi+ag,0,0)
        for rd in(.01,.02,.03,.045,.06,.075):
            for q in np.arange(0,6.28,.52):
                w=[rd*math.cos(q),rd*math.sin(q)];t=mide(P+w);s_=t[0]*3+t[1]+t[2]+t[3]+rd*1.5
                if s_<best[0]-1e-6:best=(s_,*w)
        P=P+best[1:];ca,oc,vi,ag,sm=mide(P)
    if ca>.06 or oc+vi>.28 or ag>.05 or sm is None:qu['no cabe']+=1;continue
    if d_<1.5 and LSE.distance(Polygon(P))<.15:qu['pisa la senda']+=1;continue
    col=color(r_);nf=e.get('num_floors') or (max(1,round(e['height']/3)) if e.get('height') else 0)
    if not nf:nf=1 if am<48 or am>600 else 2
    if nf==1 and 70<am<380 and e['src'][:5]=='Insti' and rng.random()<.45:nf=2
    nf=min(int(nf),14);R_,G_,B_=col if col is not None else (170,120,100);te=(R_-B_>11 and R_-G_>4) or (45<am<420 and R_-B_>3 and (R_+G_+B_)/3<188);pz=not te and B_>=R_-2 and (R_+G_+B_)/3<128 and am>45;tj=(3 if am>700 else 1) if te else 2 if pz else 0 if (am<500 or nf>3) else 3
    # en los polígonos de Navia y Comesaña, junto al río, lo grande es nave de chapa aunque tenga la cubierta rojiza
    pol=a=='N' and 41<c[0]<57 and 67<c[1]<77 and d_<1.6 and am>110
    if pol:nf,tj=2,3
    if Polygon(P).exterior.is_ccw:P=P[::-1]
    ys=[at(*q) for q in P];s,m=sm;OCU[s][m]=1;tej=[];w_=0
    if tj in(1,2) and len(P)!=4:
        q=Polygon(P).minimum_rotated_rectangle.exterior.coords;mx=min(.055,.45*min(np.hypot(*(np.array(q[1])-q[0])),np.hypot(*(np.array(q[2])-q[1]))))
        for k_ in(1,.75,.5,.32):
            w_=mx*k_
            if w_<.006:break
            ins=Polygon(P).buffer(-w_,join_style=2,mitre_limit=3.)
            if ins.is_empty or ins.geom_type!='Polygon' or len(ins.exterior.coords)-1!=len(P):continue
            Q=np.array(ins.exterior.coords)[:-1]
            if Polygon(Q).exterior.is_ccw:Q=Q[::-1]
            Q=np.roll(Q,-int(np.argmin(np.hypot(*(Q-P[0]).T))),axis=0)
            if np.hypot(*(Q-P).T).max()<3*w_:tej=[r4(v) for v in Q.ravel()];break
    OUT.append([int(nf),tj,r4(min(ys)),r4(max(ys)),int(R_),int(G_),int(B_),round(am),[r4(v) for v in P.ravel()],tej,r4(w_),3 if pol else 1 if d_<2 else 0])
print('casas nuevas',len(OUT),dict(qu),'plantas',collections.Counter(o[0] for o in OUT).most_common(6),'tejados',collections.Counter(o[1] for o in OUT))
# ---- bloques que ya estaban: qué son (0 casa, 1 nave, 2 bloque alto) por celdas de 0,1 u, y cubierta con su color en las naves y azoteas grandes que se ven
VB=VIE.copy();nc,lab,st,ce=cv2.connectedComponentsWithStats(VB);ny,nx=int(round((Z1-Z0)*10)),int(round((X1-X0)*10));TIP=np.zeros((ny,nx),np.uint8);CUB=[];T=M['edificios'].reshape(-1,3,3);TOP=np.full((HH,WW),-9.,np.float32)
n_=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);hz=np.abs(n_[:,1])>.97*np.maximum(1e-12,np.linalg.norm(n_,axis=1))
for q in T[hz][np.argsort(T[hz][:,:,1].max(1))]:cv2.fillPoly(TOP,[np.int32((q[:,[0,2]]-[X0,Z0])*R2*16)],float(q[:,1].max()),8,4)
for k in range(1,nc):
    x,y,w,h_,ar=st[k];s=(slice(y,y+h_),slice(x,x+w));m=lab[s]==k;A_=ar/R2/R2
    if ar<30:continue
    cx,cz=X0+ce[k][0]/R2,Z0+ce[k][1]/R2;tt=TOP[s][m];al=float(np.median(tt[tt>-8])) if (tt>-8).any() else None;gg=cv2.resize(G[int(y/4):int((y+h_)/4)+1,int(x/4):int((x+w)/4)+1],(w,h_));hb=(al-float(np.median(gg[m]))) if al is not None else .15
    t_=2 if hb>.34 else 1 if A_>.06 else 0
    for j in range(y//20,(y+h_)//20+1):
        for i in range(x//20,(x+w)//20+1):
            if j<ny and i<nx and lab[min(HH-1,j*20+10),min(WW-1,i*20+10)] in(k,0) and m[max(0,min(h_-1,j*20+10-y)),max(0,min(w-1,i*20+10-x))]:TIP[j,i]=max(TIP[j,i],t_+1)
    if A_<.02 or al is None or any(q[0]<cx<q[2] and q[1]<cz<q[3] for q in YAS) or ds(cx,cz)>9 or ve(cx,cz)<2:continue
    # cada altura plana, su color
    vis=np.unique(np.round(tt[tt>-8],2))
    for lv in vis:
        mm=(m&(np.abs(TOP[s]-lv)<.006)).astype(np.uint8);mm=cv2.morphologyEx(mm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        if mm.sum()<.012*R2*R2:continue
        q=cv2.resize(J0[int(y/2):int((y+h_)/2)+1,int(x/2):int((x+w)/2)+1],(w,h_))[cv2.erode(mm,np.ones((5,5),np.uint8))>0]
        if len(q)<20 or q.sum()<20*len(q):continue
        q=q[q.sum(1)>=np.percentile(q.sum(1),45)];B_,G_,R_=np.median(q,0);cs,_=cv2.findContours(mm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        for c in cs:
            if cv2.contourArea(c)<.012*R2*R2:continue
            c=cv2.approxPolyDP(c,1.6,True).reshape(-1,2)
            if len(c)>2:CUB.append([r4(lv),int(R_),int(G_),int(B_),1 if t_==1 else 0,[r3(v) for p in c for v in(X0+(x+p[0]+.5)/R2,Z0+(y+p[1]+.5)/R2)]])
print('cubiertas',len(CUB),'bloques',nc)
fl=TIP.ravel().astype(int);c=np.flatnonzero(np.diff(np.r_[-1,fl,-1]));tip=[v for p,q in zip(c[:-1],c[1:]) for v in(int(fl[p]),int(q-p))]
# ---- árboles donde hay copas: al lado de la senda, uno a uno; lejos, los que se ven y más abiertos
YA=[q[:2] for z_ in ZON for q in json.load(open(z_+'_inst.json')).get('arboles',[]) if X0<q[0]<X1 and Z0<q[1]<Z1]+[q[:2] for q in S['ar']]
casa=cv2.resize(OCU,(W,H),interpolation=cv2.INTER_AREA)>0;cop=copa&np.isin(C,[1,2])&~casa&~ya&(DS>.19);cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R;KY=cKDTree(np.array(YA)) if YA else None
cd=np.argwhere((dc>.02)&((DS<2.2)|((VG>2)&(DS<9.5))));cd=cd[np.argsort(-dc[cd[:,0],cd[:,1]]+rng.random(len(cd))*.06)];cel={};arb=[];MAX=5200
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc[j,i];D_=DS[j,i]
    if KY is not None and KY.query((x,z))[0]<.055:continue
    sep=(.085 if d>.08 else .062)*(1 if D_<1.2 else 1.25 if D_<2.5 else 1.75 if D_<5 else 2.4);cc=.32;p,q=int(x/cc),int(z/cc)
    if any(math.hypot(x-u,z-v)<sep for s in range(p-1,p+2) for t in range(q-1,q+2) for u,v in cel.get((s,t),())):continue
    cel.setdefault((p,q),[]).append((x,z));t=rng.random();gran=d>.09;rib=D_<.9;e=(2 if t<.82 else 1 if t<.9 else 3) if rib else ((0 if t<.42 else 1 if t<.62 else 2) if gran else(2 if t<.7 else 3 if t<.9 else 4));k=1 if D_<1.2 else 1.15 if D_<2.5 else 1.4 if D_<5 else 1.75
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.03,min(.07,d+.03))*k),r3([.36,.33,.27 if gran else .19,.10,.24][e]*rng.uniform(.8,1.2)*min(1.15,k)),D_])
arb.sort(key=lambda q:q[6]);arb=[q[:6] for q in arb[:MAX]];print('árboles nuevos',len(arb),'de',len(cel),collections.Counter(q[3] for q in arb))
json.dump(JD,open(JP,'w'),separators=(',',':'));s=json.dumps({'v':1,'rect':[X0,Z0,X1,Z1],'ed':OUT,'vie':[],'arb':arb,'cub':CUB,'tip':tip,'tn':[nx,ny]},separators=(',',':'));open(zn+'.json','w').write(s)
print('datos',len(s)//1024,'KB; jardín',os.path.getsize(JP)//1024,'KB; suelo',os.path.getsize(zn+'_suelo.png')//1024,'KB',{k:len(v) for k,v in JD.items() if isinstance(v,list)})
V=J0.copy();fx=lambda x,z:(int((x-X0)*100),int((z-Z0)*100))
for q in CUB:cv2.polylines(V,[np.int32([fx(q[5][i],q[5][i+1]) for i in range(0,len(q[5]),2)])],True,(255,255,0),1)
for q in OUT:cv2.polylines(V,[np.int32([fx(q[8][i],q[8][i+1]) for i in range(0,len(q[8]),2)])],True,[(255,255,255),(0,80,255),(255,120,0),(0,255,255)][q[1]],2)
for q in arb:cv2.circle(V,fx(q[0],q[1]),3,(200,255,0),-1)
for q in JD['muros']:cv2.polylines(V,[np.int32([fx(q[i],q[i+1]) for i in range(1,len(q),3)])],False,(0,255,255),1)
cv2.polylines(V,[np.int32((SP-[X0,Z0])*100)],False,(255,0,255),3);cv2.imwrite(PRE+'prev.jpg',cv2.resize(V,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),[1,85])
