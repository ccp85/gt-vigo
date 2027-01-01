# Sárdoma (sardoma.js): hornea sardoma_jardin.json, sardoma_suelo.png y sardoma_detalle.json.
# uso: python3 sardoma_hornear.py DIR RAIZ
#  DIR: centro_tris.json (bouzas_glbtris.mjs con todas las mallas del glb de la zona 'centro'), osm.json ([{id,t:{tags},p:[[lon,lat],...]}] de
#       OpenStreetMap, © colaboradores, ODbL; caja -8.745,42.198,-8.685,42.236) y orto_juego.jpg (PNOA del IGN llevada al mapa del juego,
#       100 px/u, origen X0,Z0; solo para clasificar el suelo, encontrar las copas de los árboles y el color de las cubiertas de las naves:
#       no va dentro del juego). Si además está tops.json ({"x,z":altura}, medido en el juego con __dbg.top), las cubiertas que ya llevan
#       encima un tejado del juego no se repiten.
#  RAIZ: carpeta del repositorio. Se puede repetir. Antes, sardoma_casas_hornear.py (casas que faltaban; deja srd_casas.npy y srd_viejas.npy en DIR;
#  la primera vez necesita sardoma_detalle.json y srd_tris.json, que salen de aquí: se pasa este, aquel y otra vez este).
# Encaje: sardoma_ajuste.json (TPS). Sale de los cruces de las calles con el mismo nombre en OSM y en vigo_calles.json, un ICP calle a calle
# (cada calle real contra la del juego que se llama igual) y otro de las calles sin nombre contra el eje de la calzada; quedan fuera los
# puntos que no siguen a sus vecinos. Los ejes caen a ~0,006 u y los edificios del catastro, encima de los de OSM.
import sys,os,json,math,subprocess,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/sardoma_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
MX=111320*math.cos(math.radians(A['lat0']));MZ=111195
pl=lambda ll:(lambda q:np.c_[(q[:,0]-A['lon0'])*MX,-(q[:,1]-A['lat0'])*MZ]*.0139)(np.asarray(ll,float).reshape(-1,2))
Wj=lambda ll:f(pl(ll))
X0,Z0,X1,Z1,R=90,35,113.5,56.5,50
r4=lambda v:round(float(v),4);r3=lambda v:round(float(v),3);r6=lambda v:round(float(v),7)
M={}
for n,v in json.load(open(DT+'/centro_tris.json')).items():
    q=np.array(v).reshape(-1,9)
    if not len(q):continue
    x,y=q[:,[0,3,6]],q[:,[2,5,8]];q=q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)]
    if len(q):M[n]=q
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/srd_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/srd_tris.json','pre':DT+'/srd_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/srd_cls.npy');H,W=C.shape
# casas nuevas y bloques viejos que se quitan (sardoma_casas_hornear.py): para el horneado de parcelas cuentan como casa y como tierra
VIEJAS=NUEVAS=None
if os.path.exists(DT+'/srd_casas.npy'):
    red=lambda f_:cv2.resize(np.load(DT+f_).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)>.5
    VIEJAS,NUEVAS=red('/srd_viejas.npy'),red('/srd_casas.npy');C[VIEJAS&(C==8)]=1;C[NUEVAS&(C!=7)]=8;np.save(DT+'/srd_cls.npy',C)
O=json.load(open(DT+'/osm.json'));ID={o['id']:o for o in O}
# ---- marcos de los edificios singulares: metros de verdad (u hacia el ángulo th, v 90º a la derecha) llevados al juego con la TPS,
#      que aquí inclina y aplasta; así cada modelo cae justo encima de su planta
def marco(lon,lat,th,e=8):
    p=pl([lon,lat])[0];t=math.radians(th);U=np.array([math.cos(t),-math.sin(t)])*.0139;V=np.array([math.sin(t),math.cos(t)])*.0139
    a,b,c,d=f(np.array([p+U*e,p-U*e,p+V*e,p-V*e]));o=f(p[None])[0];u=(a-b)/2/e;v=(c-d)/2/e
    return [r4(o[0]),r4(o[1]),r6(u[0]),r6(u[1]),r6(v[0]),r6(v[1])]
S={'ig':marco(-8.71176,42.21727,15),'cep':marco(-8.70787,42.20741,0),'cam':marco(-8.709039,42.207111,18.1),'sau':marco(-8.716217,42.216771,-75.4),'pav':marco(-8.710527,42.219936,42.7),
   'paz':marco(-8.701663,42.214329,-46),'cru':marco(-8.71442,42.21708,0)}
# hipermercado, gasolinera, concesionarios y supermercados de la Avenida de Madrid, y la iglesia de Santa Lucía: [lon, lat, rumbo, brazo, rectángulos
# u0,u1,v0,v1 en metros]; +v mira a la avenida. El origen se corre lo justo para no pisar la calzada del juego, que es más ancha que la de verdad
AV={'hip':(-8.70134,42.215228,131,45,[(-68,68,-53,53)]),'gas':(-8.70073,42.214068,-3.2,10,[(-14,14,-11.5,11.5)]),'fro':(-8.704206,42.218299,131,14,[(-14,19,-10,14)]),'lid':(-8.702103,42.216434,126,20,[(-20,20,-36,18),(-2,20,18,27)]),
    'kia':(-8.706717,42.221721,-49,20,[(-2.5,14.5,-34.5,30.5),(-12,-2.5,4,30.5)]),'sko':(-8.706341,42.221388,-49,18,[(-18,15.5,-11,27.5)]),'ren':(-8.705339,42.220526,-49,25,[(-32,-3.7,-37,24),(-3.7,4,-37,14),(4,30.5,-37,-13)]),
    'fle':(-8.704529,42.219719,-49,20,[(-47,-25,13,31)]),'spo':(-8.704529,42.219719,-49,20,[(-20,18,-19,20)]),'peu':(-8.703455,42.218995,-49,25,[(-33,27,-4,35),(-33,-4,-23,-4),(-58,-33,10,34)]),
    'aud':(-8.702809,42.218322,-49,18,[(-15.5,15.5,-24.4,24.4)]),'vws':(-8.702474,42.218056,-49,20,[(-13,8.2,-24.4,24.4)]),'sea':(-8.702263,42.21788,-49,20,[(-13,13,-24.4,24.4)]),'luc':(-8.71945,42.222904,-5,15,[(-12,16.5,-8.5,11.5),(16.5,36,-7,12)])}
RECT={k:v[4] for k,v in AV.items()}
_c=np.zeros((int((Z1-Z0)*200),int((X1-X0)*200)),np.uint8)
for q in M['calzada']:cv2.fillPoly(_c,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*200*16)],1,8,4)
def pisa(s,R_):
    a=t=0
    for u0,u1,v0,v1 in R_:
        uu,vv=np.meshgrid(np.arange(u0+.2,u1,.5),np.arange(v0+.2,v1,.5));i=((s[0]+uu*s[2]+vv*s[4]-X0)*200).astype(int);j=((s[1]+uu*s[3]+vv*s[5]-Z0)*200).astype(int);a+=_c[j,i].sum();t+=uu.size
    return a/t
for k,(lo,la,th,e,R_) in AV.items():
    s=marco(lo,la,th,e);p0=pisa(s,R_);best=(p0*100,0,0)
    if p0>.004:
        for du in np.arange(-9,9.1,1):
            for dv in np.arange(-14,6.1,1):
                c=pisa([s[0]+du*s[2]+dv*s[4],s[1]+du*s[3]+dv*s[5]]+s[2:],R_)*100+.14*math.hypot(du*1.6,dv)
                if c<best[0]-1e-6:best=(c,du,dv)
    du,dv=best[1:];s[0],s[1]=r4(s[0]+du*s[2]+dv*s[4]),r4(s[1]+du*s[3]+dv*s[5]);S[k]=s;print('avenida',k,'pisa %.3f -> %.3f'%(p0,pisa(s,R_)),'corrido',du,dv)
EN=lambda s,Q:[[s[0]+u*s[2]+v*s[4],s[1]+u*s[3]+v*s[5]] for u,v in Q]
LL=lambda i:Wj(ID[i]['p'])
def en_ll(lon,lat,Q):   # puntos (este, norte) en metros alrededor de un sitio
    return Wj([[lon+e/MX,lat+n/MZ] for e,n in Q])
IG=(-8.71176,42.21727);CE=(-8.70787,42.20741);PZ=(-8.701663,42.214329);PV=(-8.710527,42.219936)
atrio=en_ll(*IG,[(-4,13),(0,18),(10,40),(26,36),(21,22),(17,10),(12.5,7),(9,7),(-3,6)])
cem=LL('w116039354');ceip=LL('w293526578')
inf=en_ll(*CE,[(-56,42),(9,42),(9,61),(-56,61)]);cam=LL('w293526586')
# cada solar: [polígono, quita catastro]
SOL=[Polygon(LL('w116039353')).buffer(.03),Polygon(ceip).buffer(.0),Polygon(inf),Polygon(LL('w961409182')).buffer(.035),Polygon(LL('w1282657129')).buffer(.03),Polygon(en_ll(*IG,[(12,-12),(19,-12),(19,-6),(12,-6)]))]
HUE=[Polygon(q).buffer(.01) for q in(atrio,cem,ceip,inf,cam,LL('w961409182'),LL('w1208724104'),LL('w1282657129'))]+[SOL[0],SOL[3],Polygon(en_ll(*PZ,[(-42,18),(-20,18),(-20,38),(-42,38)])),Polygon(en_ll(*PV,[(-62,-28),(-38,-12),(-8,-44),(-30,-60)]))]
RE={k:[Polygon(EN(S[k],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])) for u0,u1,v0,v1 in L] for k,L in RECT.items()};SOL+=[q.buffer(.012) for k,L in RE.items() if k not in('gas',) for q in L];HUE+=[q.buffer(.03) for L in RE.values() for q in L]
HUE=[q.buffer(0) for q in HUE]
hm=np.zeros((H,W),np.uint8)
for q in HUE:
    for g in getattr(q,'geoms',[q]):cv2.fillPoly(hm,[np.int32((np.array(g.exterior.coords)-[X0,Z0])*R)],1)
if NUEVAS is not None:hc=cv2.dilate(NUEVAS.astype(np.uint8),np.ones((3,3),np.uint8))
else:hc=np.zeros_like(hm)
def huc(x,z):
    i,j=int((x-X0)*R),int((z-Z0)*R);return 0<=i<W and 0<=j<H and bool(hm[j,i] or hc[j,i])
def hu(x,z):
    i,j=int((x-X0)*R),int((z-Z0)*R);return 0<=i<W and 0<=j<H and bool(hm[j,i])
# ---- clases del suelo por el color de la ortofoto
J1=cv2.imread(DT+'/orto_juego.jpg');J=cv2.resize(J1,(W,H),interpolation=cv2.INTER_AREA)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
dE=ndi.distance_transform_edt(C!=8)/R
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
copa=(exg>4)&(br<88);ces=(exg>11)&~copa
pav=~ces&~copa&(((sat<26)&(br>88)&(dE<.45))|((dE<.028)&(exg<9))|((r>b+14)&(br>150)&(dE<.12)))
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces
ces&=(dE<.55);pra=~ces&~pav
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(np.minimum(Z1-ZZ,ZZ-Z0),np.minimum(X1-XX,XX-X0))<nz*.9
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/srd_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'sardoma','tris':DT+'/srd_tris.json','pre':DT+'/srd_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/srd_clases.png','nave':.05,'pav':1,
 'fuera':f'(ZZ>{Z1-.5})|(ZZ<{Z0+.5})|(XX>{X1-.5})|(XX<{X0+.5})','prob':.03,'pmonte':0,'postes':.55,'madera':.35,'parras':.12,'huerta':.34,'tiposMuro':[0,0,0,0,1,3,1,2]})],check=True)
D={'v':1,'s':S,'rec':RECT,'pis':[],'pcol':[],'pil':[]}
# pistas y piscinas de OSM, con su suelo; las que ya tienen modelo, no
for o in O:
    k=o['t'].get('leisure')
    if k not in('pitch','swimming_pool') or len(o['p'])<4:continue
    q=Wj(o['p']);g=Polygon(q).buffer(0);c=g.centroid
    if not(X0+.6<c.x<X1-.6 and Z0+.6<c.y<Z1-.6) or any(h.intersects(g) for h in HUE) or g.area<(.002 if k=='pitch' else .0006):continue
    D['pis' if k=='pitch' else 'pil'].append([r4(v) for p in q[:-1] for v in p])
    if k=='pitch':D['pcol'].append({'tennis':0,'basketball':1,'handball':1,'soccer':2,'paddle':0}.get(o['t'].get('sport'),1))
print('pistas',len(D['pis']),'piscinas',len(D['pil']))
# ---- alturas del suelo
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','aceras'):
    for q in M.get(n,np.zeros((0,9))):
        q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
at=lambda x,z:float(G[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))])
# ---- jardín: fuera de los solares de los singulares
JP=os.path.join(RAIZ,'sardoma_jardin.json');Q=json.load(open(JP))
for k in('arboles','arbustos','palmeras','parras'):Q[k]=[a for a in Q[k] if not huc(a[0],a[1])]
ok=[not huc(a[0],a[1]) for a in Q['postes']];ix={};k=0
for i,o in enumerate(ok):
    if o:ix[i]=k;k+=1
Q['postes']=[a for a,o in zip(Q['postes'],ok) if o];Q['cables']=[[ix[a],ix[c]] for a,c in Q['cables'] if a in ix and c in ix]
def corta(L):
    o,c=[],[]
    for i in range(1,len(L),3):
        p=L[i:i+3]
        if huc(p[0],p[1]):
            if len(c)>=6:o.append([L[0]]+c)
            c=[]
        else:c+=p
    if len(c)>=6:o.append([L[0]]+c)
    return o
Q['muros']=[q for L in Q['muros'] for q in corta(L)];Q['lindes']=[q for L in Q['lindes'] for q in corta(L)]
# ---- árboles donde hay copas en la ortofoto
YA=[q[:2] for q in json.load(open(os.path.join(RAIZ,'centro_inst.json')))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
KY=cKDTree(np.array(YA));print('ya había',len(YA))
# los árboles sueltos del juego donde no hay copa (en medio de patios, huertas o edificios) se quitan en sardoma.js
cop=copa&np.isin(C,[1,2])&~fu;cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R
cerca=ndi.distance_transform_edt(~(copa))/R
SOB=[a for a in YA if not(X0+.9<a[0]<X1-.9 and Z0+.9<a[1]<Z1-.9) and False or (X0+.9<a[0]<X1-.9 and Z0+.9<a[1]<Z1-.9 and (cerca[int((a[1]-Z0)*R),int((a[0]-X0)*R)]>.05 or huc(a[0],a[1])))]
D['sob']=[v for a in SOB for v in(r3(a[0]),r3(a[1]))];print('árboles que sobran',len(SOB))
so=set(map(tuple,SOB));KY=cKDTree(np.array([a for a in YA if tuple(a) not in so]))
rng=np.random.default_rng(5);cd=np.argwhere(dc>.024);cd=cd[np.argsort(-dc[cd[:,0],cd[:,1]]+rng.random(len(cd))*.05)];cel={};arb=[]
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc[j,i]
    if KY.query((x,z))[0]<.085 or hu(x,z) or dE[j,i]<.03:continue
    sep=.118 if d>.12 else .078+.35*min(d,.09);a,b2=int(x/.12),int(z/.12)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));t=rng.random();e=(0 if t<.30 else 1 if t<.42 else 2) if d>.12 else(2 if t<.78 else 3 if t<.92 else 4)
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.026,min(.058,d+.02))),r3([.33,.27,.19,.11,.17][e]*rng.uniform(.8,1.2))])
D['arb']=arb;print('árboles nuevos',len(arb))
# ---- calle
R2=200;CA=np.zeros((int((Z1-Z0)*R2),int((X1-X0)*R2)),np.uint8);EE=CA.copy();AG=CA.copy()
for m,ns in((CA,['calzada']),(EE,['edificios'])):
    for n in ns:
        for q in M[n]:cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
def en(m,x,z):
    i,j=int((x-X0)*R2),int((z-Z0)*R2);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and bool(m[j,i])
D['fa'],D['co'],D['bus']=[],[],[];puesto=[]
def borde(p,n,mx=.45):
    o=0
    while o<mx and en(CA,*(p+n*o)):o+=.004
    return o
PRI=('Estrada de Miraflores','Estrada Moledo','Estrada do Marco','Estrada do Freixo','Camiño de Quirós','Estrada Fragosiño','Estrada do Lameiro','Baixada á Laxe','Camiño da Raposeira','Camiño do Pontillón','Rúa dos Continos','Rúa de Dona Cristina','Estrada Miraflores-Sárdoma','Travesía de Campelos','Avenida de Madrid','Rúa da Finca dos Aires','Camiño da Finca dos Aires','Baixada á Laxe','Barrio da Salgueira','Barrio da Salgueira Grupo Sindical','Rúa da Entrada a Salgueira','Rúa Santa Lucía','Rúa das Coutadas','Rúa de Gandarón','Camiño do Raviso','Rúa Emilia Pardo Bazán','Rúa da Fonte Santa','Rúa da Costa','Camiño de Viloura','Camiño da Ramona')
print('calles en OSM',sorted({w['t']['name'] for w in O if w['t'].get('highway') and w['t'].get('name') and len(w['p'])>1 and (lambda c:X0<c[0]<X1 and Z0<c[1]<Z1)(Wj(w['p']).mean(0))}))
CAL=[w for w in O if w['t'].get('highway') in('trunk','secondary','tertiary','residential','unclassified') and len(w['p'])>1]
for w in CAL:
    if w['t'].get('name') not in PRI and w['t']['highway'] not in('tertiary','secondary') or (w['t']['highway']=='trunk' and w['t'].get('name')!='Avenida de Madrid'):continue
    P=Wj(w['p']);sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)]
    for s in np.arange(.1,ac[-1],.05):
        k=min(len(sg)-1,max(0,np.searchsorted(ac,s)-1))
        if sg[k]<1e-6:continue
        t=(P[k+1]-P[k])/sg[k];p=P[k]+t*(s-ac[k])
        if not(X0+.4<p[0]<X1-.4 and Z0+.4<p[1]<Z1-.4) or not en(CA,*p):continue
        for lado in(1,-1):
            n=np.array([t[1],-t[0]])*lado;o=borde(p,n);q=p+n*(o+.012)
            if o>=.44 or en(CA,*q) or en(EE,*q) or huc(*q) or any(en(CA,*(q+t*d)) for d in(-.03,.03)):continue
            if puesto and min(math.hypot(q[0]-a,q[1]-c) for a,c in puesto)<(.42 if lado>0 else .5):continue
            puesto.append(tuple(q));an=math.atan2(-n[1],n[0])
            if len(puesto)%7==4:D['co'].append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an)])
            else:D['fa'].append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an+math.pi)])
            break
VIA=[(w['t'].get('name',''),Wj(w['p'])) for w in CAL];VIA=[(n,P) for n,P in VIA if P[:,0].max()>X0 and P[:,0].min()<X1 and P[:,1].max()>Z0 and P[:,1].min()<Z1]
for w in O:
    if w['t'].get('highway')!='bus_stop' or len(w['p'])!=1:continue
    c=Wj(w['p'])[0]
    if not(X0+.5<c[0]<X1-.5 and Z0+.5<c[1]<Z1-.5):continue
    best=None
    for nm,P in VIA:
        for a,e in zip(P,P[1:]):
            d=e-a;L=np.hypot(*d)
            if L<1e-6:continue
            u=np.clip(((c-a)@d)/L/L,0,1);m=a+d*u;h=np.hypot(*(m-c))
            if best is None or h<best[0]:best=(h,m,d/L)
    h,m,t=best
    if h>.3:continue
    n=np.array([t[1],-t[0]]);n=n if (c-m)@n>0 else -n;hecho=False
    for s in(1,-1):
        for dd in(0,.06,-.06,.12,-.12,.18,-.18,.25,-.25):
            p=m+t*dd;o=borde(p,n*s);q=p+n*s*(o+.022)
            if o<.44 and not huc(*q) and not any(en(CA,*(q+t*a+n*s*b)) or en(EE,*(q+t*a+n*s*b)) for a in(-.034,0,.034) for b in(-.012,.012)) and all(math.hypot(q[0]-a[0],q[1]-a[1])>.2 for a in D['bus']):
                D['bus'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(n[1]*s,n[0]*s))]);hecho=True;break
        if hecho:break
lej=lambda x,z:all(math.hypot(x-a[0],z-a[1])>.07 for a in D['bus'])
D['fa']=[a for a in D['fa'] if lej(a[0],a[1])];D['co']=[a for a in D['co'] if lej(a[0],a[1])]
print('farolas',len(D['fa']),'contenedores',len(D['co']),'paradas',len(D['bus']))
# ---- cruceiro de San Pedro: el hueco libre más cercano a su sitio
c=np.array(S['cru'][:2]);best=None
for a in np.arange(0,.5,.008):
    for t in np.arange(0,6.28,.3):
        q=c+a*np.array([math.cos(t),math.sin(t)])
        if best is None and all(not en(CA,q[0]+u,q[1]+v) and not en(EE,q[0]+u,q[1]+v) for u in(-.02,0,.02) for v in(-.02,0,.02)):best=q
S['cru'][:2]=[r4(best[0]),r4(best[1])];print('cruceiro a',np.hypot(*(best-c)).round(3))
# ---- hórreos en las huertas, junto a las casas
rng=np.random.default_rng(1917);dS=ndi.distance_transform_edt(~np.isin(C,[6,7]))/R;gy,gx=np.gradient(ndi.gaussian_filter(dE,1.5));D['hor']=[]
AA=np.array([[a[0],a[1]] for a in arb+Q['arboles']+Q['parras']]);KA=cKDTree(AA);cd=np.argwhere((C==1)&~fu&(dE>.035)&(dE<.10)&(dS>.045)&(ZZ>44));rng.shuffle(cd)
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R
    if hu(x,z) or KA.query((x,z))[0]<.03 or any(math.hypot(x-a[0],z-a[1])<.8 for a in D['hor']):continue
    if any(C[min(H-1,j+dj),min(W-1,i+di)]!=1 for di in(-1,0,1) for dj in(-1,0,1)):continue
    D['hor'].append([r3(x),r3(z),r4(at(x,z)),r3(math.atan2(gy[j,i],gx[j,i])+math.pi/2),int(rng.integers(0,3))])
    if len(D['hor'])>=26:break
# ---- cubiertas de las naves y de los edificios de azotea: planta de los triángulos de arriba y color de la ortofoto
T=M['edificios'].reshape(-1,3,3);N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ar=np.linalg.norm(N,axis=1);pla=(ar>1e-9)&(np.abs(N[:,1])>.999*ar);grp=collections.defaultdict(list)
for t in T[pla]:
    p=Polygon(t[:,[0,2]])
    if p.is_valid and p.area>1e-7:grp[round(float(t[:,1].mean()),3)].append(p.buffer(.0006,join_style=2))
TEJ=[]
for y,L in grp.items():
    u=unary_union(L)
    for p in getattr(u,'geoms',[u]):
        if p.area<.012:continue
        q=p.representative_point()
        if y-at(q.x,q.y)<.05 or huc(q.x,q.y) or (VIEJAS is not None and VIEJAS[min(H-1,int((q.y-Z0)*R)),min(W-1,int((q.x-X0)*R))]) or any(s.contains(q) for s in SOL) or not(X0+.3<q.x<X1-.3 and Z0+.3<q.y<Z1-.3):continue
        pe=p.buffer(-.02);pe=p if pe.is_empty else max(getattr(pe,'geoms',[pe]),key=lambda a:a.area);m=np.zeros(J1.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32((np.array(pe.exterior.coords)-[X0,Z0])*100)],1)
        s=J1[m>0]
        if len(s)<6:continue
        bb,gg,rr=[float(v) for v in np.percentile(s,60,axis=0)];a=np.array(max(p.minimum_rotated_rectangle.exterior.coords[i:i+2] for i in range(4)) if 0 else p.minimum_rotated_rectangle.exterior.coords)
        e=np.diff(a[:5],axis=0);k=int(np.argmax(np.hypot(*e.T)));an=math.atan2(e[k][1],e[k][0])
        k=1 if(rr>bb*1.12 and p.area<.06) else 2
        TEJ.append([k,r4(y),r3(q.x),r3(q.y),round(rr),round(gg),round(bb),r3(an),[r4(v) for c_ in list(p.simplify(.003).exterior.coords)[:-1] for v in c_]])
if os.path.exists(DT+'/tops.json'):
    PL=json.load(open(DT+'/tops.json'));n0=len(TEJ);json.dump([t[2:4] for t in TEJ if f'{t[2]},{t[3]}' not in PL],open(DT+'/tej_pts.json','w'));print('sin medir',sum(f'{t[2]},{t[3]}' not in PL for t in TEJ));TEJ=[t for t in TEJ if abs((PL.get(f'{t[2]},{t[3]}') or t[1])-t[1])<.006];print('cubiertas con tejado propio del juego',n0-len(TEJ))
else:json.dump([t[2:4] for t in TEJ],open(DT+'/tej_pts.json','w'))
D['tej']=TEJ;print('cubiertas',len(TEJ),collections.Counter(t[0] for t in TEJ))
pol=lambda p:[r4(v) for c_ in list(p.simplify(.002).exterior.coords)[:-1] for v in c_]
D['sol']=[pol(p) for p in SOL];D['atrio']=[r4(v) for p in atrio for v in p];D['cem']=[r4(v) for p in cem[:-1] for v in p];D['cam']=[r4(v) for p in cam[:-1] for v in p]
print('hórreos',len(D['hor']));print('marcos',S)
open(JP,'w').write(json.dumps(Q,separators=(',',':')))
s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'sardoma_detalle.json'),'w').write(s);print('detalle',len(s)//1024,'KB','jardín',os.path.getsize(JP)//1024,'KB',{k:len(v) for k,v in Q.items() if isinstance(v,list)})
