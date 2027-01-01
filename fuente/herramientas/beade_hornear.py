# Beade (beade.js): hornea beade_jardin.json, beade_suelo.png y beade_detalle.json.  Hermano de beade_hornear.py.
# uso: python3 beade_hornear.py DIR RAIZ
#  DIR: zona_tris.json (bouzas_glbtris.mjs con todas las mallas de los glb de las zonas 'centro' y 'sur' juntas, recortadas a la caja), osm.json
#       ([{id,t:{tags},p:[[lon,lat],...]}] de OpenStreetMap, (c) colaboradores, ODbL; caja -8.735,42.165,-8.665,42.215) y orto_juego.jpg (PNOA del IGN
#       llevada al mapa del juego, 100 px/u, origen X0,Z0; solo para clasificar el suelo, las copas y el color de las cubiertas: no va en el juego).
#  RAIZ: carpeta del repositorio. Se puede repetir. Orden la primera vez: este, beade_casas_hornear.py y otra vez este.
# Encaje: beade_ajuste.json (TPS): 44 cruces de calles con el mismo nombre en OSM y en vigo_calles.json, y un ICP calle a calle y contra el eje de la
# calzada, con los puntos de Sardoma, Valadares y Zamans en los bordes. Los ejes caen a ~0,002 u.
import sys,os,json,math,subprocess,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/beade_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
MX=111320*math.cos(math.radians(A['lat0']));MZ=111195
pl=lambda ll:(lambda q:np.c_[(q[:,0]-A['lon0'])*MX,-(q[:,1]-A['lat0'])*MZ]*.0139)(np.asarray(ll,float).reshape(-1,2))
Wj=lambda ll:f(pl(ll))
X0,Z0,X1,Z1,R=91.5,55.5,111.5,71.5,50
r4=lambda v:round(float(v),4);r3=lambda v:round(float(v),3);r6=lambda v:round(float(v),7)
M={}
for n,v in json.load(open(DT+'/zona_tris.json')).items():
    q=np.array(v).reshape(-1,9)
    if not len(q):continue
    x,y=q[:,[0,3,6]],q[:,[2,5,8]];q=q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)]
    if len(q):M[n]=q
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/bed_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/bed_tris.json','pre':DT+'/bed_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/bed_cls.npy');H,W=C.shape
# casas nuevas y bloques viejos que se quitan (beade_casas_hornear.py): para el horneado de parcelas cuentan como casa y como tierra
VIEJAS=NUEVAS=None
if os.path.exists(DT+'/bed_casas.npy'):
    red=lambda f_:cv2.resize(np.load(DT+f_).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)>.5
    VIEJAS,NUEVAS=red('/bed_viejas.npy'),red('/bed_casas.npy');C[VIEJAS&(C==8)]=1;C[NUEVAS&(C!=7)]=8;np.save(DT+'/bed_cls.npy',C)
O=json.load(open(DT+'/osm.json'));ID={o['id']:o for o in O}
# ---- marcos de los edificios singulares: metros de verdad (u hacia el ángulo th, v 90º a la derecha) llevados al juego con la TPS,
#      que aquí inclina y aplasta; así cada modelo cae justo encima de su planta
def marco(lon,lat,th):
    p=pl([lon,lat])[0];t=math.radians(th);U=np.array([math.cos(t),-math.sin(t)])*.0139;V=np.array([math.sin(t),math.cos(t)])*.0139;e=8
    a,b,c,d=f(np.array([p+U*e,p-U*e,p+V*e,p-V*e]));o=f(p[None])[0];u=(a-b)/2/e;v=(c-d)/2/e
    return [r4(o[0]),r4(o[1]),r6(u[0]),r6(u[1]),r6(v[0]),r6(v[1])]
# la iglesia, el cementerio, el CEIP y el Centro Cultural no caben aplastados: marco propio (centro, dirección de u y metros por unidad), v a la derecha de u
def libre(x,z,ux,uz,m):
    l=math.hypot(ux,uz);ux,uz=ux/l*m,uz/l*m;return [r4(x),r4(z),r6(ux),r6(uz),r6(-uz),r6(ux)]
S={'ig':libre(103.090,62.559,-.876,.482,.0098),'cem':libre(103.682,61.968,.876,-.482,.0125),'cep':libre(107.79,60.12,.863,-.506,.0115),'ces':libre(107.97,60.47,.863,-.506,.0115),
   'pis':libre(108.24,59.69,.80,-.60,.0095),'ccb':libre(109.83,57.36,.72,-.69,.0115),'ies':marco(-8.71578,42.20162,9.8),'loc':marco(-8.70655,42.1924,0)}
EN=lambda s,Q:[[s[0]+u*s[2]+v*s[4],s[1]+u*s[3]+v*s[5]] for u,v in Q]
LL=lambda i:Wj(ID[i]['p'])
def en_ll(lon,lat,Q):   # puntos (este, norte) en metros alrededor de un sitio
    return Wj([[lon+e/MX,lat+n/MZ] for e,n in Q])
IG=(-8.70655,42.1924);HO=(-8.7141,42.1888);den=lambda P,p=12:[[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] for a,b in zip(P,P[1:]+P[:1]) for t in np.arange(0,1,1/max(1,round(math.hypot(b[0]-a[0],b[1]-a[1])/p)))]
atrio=np.array([(102.82,62.60),(103.22,62.38),(103.39,62.49),(103.348,62.564),(102.996,62.756),(102.90,62.745)])
cem=np.array(EN(S['cem'],[(-28.3,-10.6),(28.5,-10.6),(28.5,10.6),(-28.3,10.6)]));xog=np.array([(102.68,62.66),(102.76,62.60),(102.82,62.63),(102.78,62.70),(102.70,62.72)])
praza=np.array([(102.56,62.70),(102.78,62.50),(102.96,62.46),(103.14,62.38),(103.16,62.41),(102.82,62.59),(102.66,62.74)])
ceip=LL('w240806128');iesp=LL('w35373169')
hosp=en_ll(*HO,den([(-172,-205),(-160,-170),(-152,-60),(-140,70),(-139,148),(-68,152),(-62,207),(-12,207),(-10,128),(0,104),(50,96),(50,-150),(-10,-160),(-28,-222),(-128,-222),(-132,-190)],15))
hosA=en_ll(*HO,den([(70,94),(108,94),(108,-52),(90,-54),(90,-160),(68,-160)],15))
ccbp=EN(S['ccb'],[(-8,-4),(8,-4),(8,4),(-8,4)]);cepp=EN(S['cep'],[(-31.5,-11),(31,-11),(31,10.5),(-31.5,10.5)]);cesp=EN(S['ces'],[(-17,-9),(22,-9),(22,9.5),(-17,9.5)]);pisp=EN(S['pis'],[(-13.5,-7),(13.5,-7),(13.5,10),(-13.5,10)])
# los bloques del catastro que se quitan
SOL=[Polygon(LL('w240806131')).buffer(.05),Polygon(cem).buffer(.05),Polygon(ceip).buffer(.02),Polygon(iesp).buffer(.03),Polygon(hosp).buffer(.06),Polygon(hosA).buffer(.05),Polygon(ccbp),Polygon(atrio),Polygon(cepp),Polygon(cesp),Polygon(pisp)]
SOL=[q.buffer(0) for q in SOL]
HUE=[Polygon(q).buffer(.01) for q in(atrio,cem,praza,iesp,hosp,hosA,ccbp,cepp,cesp,pisp)]+[SOL[0]]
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
MAL=(XX>106.2)&(ZZ>66.9+.0*XX)|(XX>109.6)&(ZZ>64.6);ces&=~MAL;pav&=~MAL;copa=np.where(MAL,(C==2)&(ndi.gaussian_filter(np.random.default_rng(8).random((H,W)),3)>.5),copa);pra=np.where(MAL,True,pra)
AJ=((XX>102.6)&(ZZ>69.4))|((XX<93.8)&(ZZ>69.9))
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(Z1-ZZ,np.minimum(X1-XX,XX-X0))<nz*.9;fu|=AJ
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/bed_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'beade','tris':DT+'/bed_tris.json','pre':DT+'/bed_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/bed_clases.png','nave':.05,'pav':1,
 'fuera':f'(ZZ>{Z1-.5})|(ZZ<{Z0+.04})|(XX>{X1-.5})|(XX<{X0+.5})|((XX>102.6)&(ZZ>69.4))|((XX<93.8)&(ZZ>69.9))','prob':.03,'pmonte':0,'postes':.55,'madera':.35,'parras':.12,'huerta':.34,'tiposMuro':[0,0,0,0,1,3,1,2]})],check=True)
D={'v':1,'s':S}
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
JP=os.path.join(RAIZ,'beade_jardin.json');Q=json.load(open(JP))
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
YA=[q[:2] for z_ in('centro','sur') for q in json.load(open(os.path.join(RAIZ,z_+'_inst.json')))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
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
PRI=('Rúa de Ramiro Pascual','Estrada A Coutada-Beade','Estrada da Venda','Rúa do Seixo','Rúa de Saa','Rúa Saa Monte','Estrada do Porto','Rúa do Falcoído','Rúa da Manguela','Camiño Real','Rúa das Chabarras','Camiño do Lago','Camiño Castiñeiras','Accesos Hospital Alvaro Cunqueiro','Estrada do Foxo','Costa da Gándara','Rúa do Cacheno','Rúa Lagoa')
print('calles en OSM',sorted({w['t']['name'] for w in O if w['t'].get('highway') and w['t'].get('name') and len(w['p'])>1 and (lambda c:X0<c[0]<X1 and Z0<c[1]<Z1)(Wj(w['p']).mean(0))}))
CAL=[w for w in O if w['t'].get('highway') in('secondary','tertiary','residential','unclassified') and len(w['p'])>1]
for w in CAL:
    if w['t'].get('name') not in PRI and w['t']['highway'] not in('tertiary','secondary'):continue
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
# ---- hórreos en las huertas, junto a las casas
rng=np.random.default_rng(1917);dS=ndi.distance_transform_edt(~np.isin(C,[6,7]))/R;gy,gx=np.gradient(ndi.gaussian_filter(dE,1.5));D['hor']=[]
AA=np.array([[a[0],a[1]] for a in arb+Q['arboles']+Q['parras']]);KA=cKDTree(AA);cd=np.argwhere((C==1)&~fu&(dE>.035)&(dE<.10)&(dS>.045)&~MAL);rng.shuffle(cd)
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R
    if hu(x,z) or KA.query((x,z))[0]<.03 or any(math.hypot(x-a[0],z-a[1])<.8 for a in D['hor']):continue
    if any(C[min(H-1,j+dj),min(W-1,i+di)]!=1 for di in(-1,0,1) for dj in(-1,0,1)):continue
    D['hor'].append([r3(x),r3(z),r4(at(x,z)),r3(math.atan2(gy[j,i],gx[j,i])+math.pi/2),int(rng.integers(0,3))])
    if len(D['hor'])>=34:break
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
    PL=json.load(open(DT+'/tops.json'));n0=len(TEJ);TEJ=[t for t in TEJ if PL.get(f'{t[2]},{t[3]}') is not None and abs(PL[f'{t[2]},{t[3]}']-t[1])<.006];print('cubiertas con tejado propio del juego',n0-len(TEJ))
else:json.dump([t[2:4] for t in TEJ],open(DT+'/tej_pts.json','w'))
D['tej']=TEJ;print('cubiertas',len(TEJ),collections.Counter(t[0] for t in TEJ))
pol=lambda p:[r4(v) for c_ in list(p.simplify(.002).exterior.coords)[:-1] for v in c_]
# ---- Hospital Álvaro Cunqueiro: cada volumen, su planta en metros (este, norte) sobre la ortofoto, punto a punto al mapa
G_=lambda P,p=14:[r4(v) for q in en_ll(*HO,den([list(q) for q in P],p)) for v in q]
T_=lambda P:[r4(v) for q in en_ll(*HO,P) for v in q]
def cuna(y):   # torre: cuña de hospitalización; y = norte de su cara sur
    a=[(-70,y),(-108,y)]+[(-112.5+4.5*math.sin(t),y+4+ -4*math.cos(t)) for t in()]+[(-111.5,y+.8),(-113,y+3),(-113.6,y+8),(-113,y+14),(-111.5,y+17.5),(-108,y+19.6)]+[(-70,y+31.5)];return a
ho={'pod':G_([(-165,-168),(-157,-60),(-150,10),(-145,70),(-141,146),(-67,146),(-67,112),(-50,112),(-50,-168)]),'tor':[T_(cuna(76-45.1*i)) for i in range(6)]}
ho['esp']=[G_([(-70,108),(-60,106),(-60,-150),(-70,-150)]),G_([(-60,112),(-49.5,112),(-49.5,-168),(-60,-168)])]
ho['uni']=[T_([(-60,y+31),(-49.5,y+31),(-49.5,y+14),(-60,y+14)]) for y in[65-45.1*i for i in range(6)]]
ho['bar']=G_([(-49,124),(-34,124),(-34,-161),(-49,-161)])
ho['gal']=[T_([(-34.5,y+4.5),(-27,y+4.5),(-27,y),(-34.5,y)]) for y in np.arange(82,-140,-10.2)]
ho['este']=[[k,G_([(-27,a),(49,a-c_),(49,b),(-27,b)])] for k,a,b,c_ in((0,92,30.5,3),(1,29,-87,3),(2,-92,-117,0),(1,-122,-149,0))]
ho['pat']=[T_([(-19,y+5),(33,y+5),(33,y),(-19,y)]) for y in(60,29.5,-1,-31,-61.5)]
ho['ent']=[G_([(-49,198),(-18,198),(-18,162),(-49,162)]),G_([(-49,162),(-18,162),(-18,128),(-49,128)]),G_([(-60,205),(-52,206),(-50,130),(-60,130)])]
ho['hel']=T_([(0,-103)]);ho['ur']=G_([(49,-88),(61,-88),(61,-125),(49,-125)]);ho['apa']=[G_([(71,92),(105,92),(105,-52),(71,-52)]),G_([(71,-52),(88,-52),(88,-158),(75,-158)])]
ho['ser']=[G_([(-107,-176),(-54,-176),(-54,-190),(-107,-190)]),G_([(-129,-191),(-103,-191),(-103,-220),(-129,-220)]),G_([(-103,-193),(-75,-193),(-75,-222),(-103,-222)]),G_([(-75,-195),(-37,-195),(-37,-222),(-75,-222)])]
ho['rot']=T_([(-160,-206),(58,-188)]);ho['cen']=T_([(0,0),(0,1),(1,0)]);ho['cua']=T_([(-76,186)])
ho['pis']=[[round(c[0]*1),T_(c[1])] for c in[(0,[(x0,y+5),(x1,y+5),(x1,y),(x0,y)]) for i in range(6) for y in(70.5-45.1*i,) for x0,x1 in((-112,-72),)]+[(1,[(x0,y+5),(x1,y+5),(x1,y),(x0,y)]) for y,x0,x1 in((133,-134,-120),(133,-111,-70),(110,-111,-70),(103,-137,-120),(67,-133,-120),(37,-145,-120),(7,-145,-120),(-23,-149,-120),(-54,-153,-120),(-84,-149,-120),(-114,-153,-120),(-144,-149,-120),(52,-141,-134),(22,-148,-142),(-37,-155,-149),(-67,-155,-149),(-97,-155,-149),(-128,-155,-143))]]
ho['ban']=[T_([(x0,y+a),(x1,y+a*.3),(x1,y+a*.3-5),(x0,y+a-5)]) for y,a,x0,x1 in((122,3,-139,-122),(94,-2,-139,-122),(60,3,-142,-122),(28,-3,-146,-122),(-2,2,-146,-122),(-33,3,-150,-122),(-63,-2,-152,-122),(-93,2,-152,-122),(-123,3,-154,-122))]
ho['ald']=[r4(v) for P in[(-132,193),(-112,190),(-100,188),(-88,180),(-76,170),(-128,172),(-118,160),(-95,164),(-84,157),(-110,178)] for v in en_ll(*HO,[P])[0]]
D['ho']=ho
D['sol']=[pol(p) for p in SOL];D['atrio']=[r4(v) for p in atrio for v in p];D['cem']=[r4(v) for p in cem for v in p];D['praza']=[r4(v) for p in praza for v in p];D['xog']=[r4(v) for p in xog for v in p]
print('hórreos',len(D['hor']));print('marcos',S)
ZN=56.02
for k in('arboles','arbustos','palmeras','parras','hor'):
    for W_ in(Q,D):
        if k in W_:W_[k]=[a for a in W_[k] if a[1]>ZN]
Q['muros']=[q for q in Q['muros'] if min(q[2::3])>ZN];Q['lindes']=[q for q in Q['lindes'] if min(q[2::3])>ZN]
ix={};n_=[]
for i,a in enumerate(Q['postes']):
    if a[1]>ZN:ix[i]=len(n_);n_.append(a)
Q['postes']=n_;Q['cables']=[[ix[a],ix[c]] for a,c in Q['cables'] if a in ix and c in ix]
for k in('fa','co','bus','arb'):D[k]=[a for a in D[k] if a[1]>ZN]
open(JP,'w').write(json.dumps(Q,separators=(',',':')))
s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'beade_detalle.json'),'w').write(s);print('detalle',len(s)//1024,'KB','jardín',os.path.getsize(JP)//1024,'KB',{k:len(v) for k,v in Q.items() if isinstance(v,list)})
