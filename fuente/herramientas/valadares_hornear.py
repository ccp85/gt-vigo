# Valadares (valadares.js): hornea valadares_jardin.json, valadares_suelo.png y valadares_detalle.json.
# uso: python3 valadares_hornear.py DIR RAIZ
#  DIR: sur_tris.json y vincios_tris.json (bouzas_glbtris.mjs con todas las mallas), osm.json ([{id,t:{tags},p:[[lon,lat],...]}] de
#       OpenStreetMap, © colaboradores, ODbL; caja -8.760,42.158,-8.700,42.205) y orto_juego.jpg (PNOA del IGN llevada al mapa del juego,
#       100 px/u, origen X0,Z0; solo para clasificar el suelo y encontrar las copas de los árboles: no va dentro del juego)
#  RAIZ: carpeta del repositorio. Se puede repetir.
# Encaje: valadares_ajuste.json (TPS). El mapa del juego está aquí muy inclinado y aplastado, así que se ajustó calle a calle: cruces con
# nombre de vigo_calles.json, luego ICP de las calles de OSM contra el eje de la calzada (solo si van en la misma dirección) y los
# edificios grandes (colegio y Pedregal) por su centro. Los ejes de calle reales caen a ~0,013 u (1 m) de los del juego.
import sys,os,json,math,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/valadares_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
def Wj(ll):
    q=np.asarray(ll,float).reshape(-1,2);return f(np.c_[(q[:,0]-A['lon0'])*111320*math.cos(math.radians(A['lat0'])),-(q[:,1]-A['lat0'])*111195]*.0139)
X0,Z0,X1,Z1,R=78,70,94.5,87.5,50
M={}
for z in('sur','vincios'):
    for n,v in json.load(open(f'{DT}/{z}_tris.json')).items():
        q=np.array(v).reshape(-1,9)
        if not len(q):continue
        x,y=q[:,[0,3,6]],q[:,[2,5,8]];M.setdefault(n,[]).append(q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)])
M={k:np.vstack(v) for k,v in M.items()}
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/val_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/val_tris.json','pre':DT+'/val_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/val_cls.npy');H,W=C.shape
J=cv2.resize(cv2.imread(DT+'/orto_juego.jpg'),(W,H),interpolation=cv2.INTER_AREA)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
dE=ndi.distance_transform_edt(C!=8)/R
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
copa=(exg>4)&(br<88);ces=(exg>11)&~copa
pav=~ces&~copa&(((sat<26)&(br>88)&(dE<.30))|((dE<.028)&(exg<9))|((r>b+14)&(br>150)&(dE<.12)))
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces
# lejos de las casas manda el prado; el césped se queda en los jardines
ces&=(dE<.55);pra=~ces&~pav
# borde deshecho a manchas; el rectángulo de Matamá ya tiene su suelo (matama_hornear.py)
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(np.minimum(Z1-ZZ,X1-XX),np.where(XX>83.5,ZZ-Z0,9))<nz*1.0;MAT=(XX<83.5)&(ZZ<80.2);fu|=MAT
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/val_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'valadares','tris':DT+'/val_tris.json','pre':DT+'/val_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/val_clases.png','nave':.15,'pav':1,
 'fuera':'((XX<83.5)&(ZZ<80.2))|(ZZ>87.0)|(XX>94)','prob':.03,'pmonte':0,'postes':.62,'madera':.4,'parras':.12,'huerta':.38,'tiposMuro':[0,0,0,0,1,3,2,3]})],check=True)
D={'v':1}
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
at=lambda x,z:float(G[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))]);r4=lambda v:round(float(v),4);r3=lambda v:round(float(v),3)
# ---- huecos: solares de los edificios singulares (los pone valadares.js), sin parcelas ni árboles
HUE=[[83.43,81.33,83.42,81.15,83.60,80.99,84.05,80.74,84.75,80.62,84.36,80.90,83.85,81.20],[86.72,81.24,86.98,80.72,87.72,80.36,88.12,80.38,88.02,80.62,87.6,80.9,87.0,81.24],
     [83.08,83.40,83.55,82.90,84.18,82.80,83.75,83.20,83.36,83.42],[87.32,79.16,87.62,79.03,87.68,79.36,87.45,79.52]]
def den(P,x,z):
    c=False;n=len(P)//2;j=n-1
    for i in range(n):
        xi,zi,xj,zj=P[2*i],P[2*i+1],P[2*j],P[2*j+1]
        if(zi>z)!=(zj>z) and x<(xj-xi)*(z-zi)/(zj-zi)+xi:c=not c
        j=i
    return c
hu=lambda x,z:any(den(P,x,z) for P in HUE)
JP=os.path.join(RAIZ,'valadares_jardin.json');Q=json.load(open(JP))
for k in('arboles','arbustos','palmeras','parras'):Q[k]=[a for a in Q[k] if not hu(a[0],a[1])]
ok=[not hu(a[0],a[1]) for a in Q['postes']];ix={};k=0
for i,o in enumerate(ok):
    if o:ix[i]=k;k+=1
Q['postes']=[a for a,o in zip(Q['postes'],ok) if o];Q['cables']=[[ix[a],ix[c]] for a,c in Q['cables'] if a in ix and c in ix]
def corta(L):
    o,c=[],[]
    for i in range(1,len(L),3):
        p=L[i:i+3]
        if hu(p[0],p[1]):
            if len(c)>=6:o.append([L[0]]+c)
            c=[]
        else:c+=p
    if len(c)>=6:o.append([L[0]]+c)
    return o
Q['muros']=[q for L in Q['muros'] for q in corta(L)];Q['lindes']=[q for L in Q['lindes'] for q in corta(L)]
# ---- árboles donde hay copas en la ortofoto (fuera de lo que ya tiene árboles)
YA=[]
for z in('sur','vincios'):YA+=[q[:2] for q in json.load(open(os.path.join(RAIZ,z+'_inst.json')))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
KY=cKDTree(np.array(YA));print('ya había',len(YA))
cop=copa&np.isin(C,[1,2])&~fu;cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R
rng=np.random.default_rng(5);cd=np.argwhere(dc>.024);cd=cd[np.argsort(-dc[cd[:,0],cd[:,1]]+rng.random(len(cd))*.05)];cel={};arb=[]
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc[j,i]
    if KY.query((x,z))[0]<.085 or hu(x,z) or dE[j,i]<.03:continue
    sep=.115 if d>.12 else .075+.35*min(d,.09);a,b2=int(x/.12),int(z/.12)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));t=rng.random();e=(0 if t<.45 else 1 if t<.62 else 2) if d>.12 else(2 if t<.78 else 3 if t<.92 else 4)
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.026,min(.058,d+.02))),r3([.33,.27,.18,.11,.17][e]*rng.uniform(.8,1.2))])
D['arb']=arb;print('árboles nuevos',len(arb))
# ---- Estrada de Valadares: farolas de báculo, contenedores y paradas de Vitrasa
O=json.load(open(DT+'/osm.json'))
R2=200;CA=np.zeros((int((Z1-Z0)*R2),int((X1-X0)*R2)),np.uint8);AC=CA.copy();EE=CA.copy();TI=CA.copy()
for m,ns in((CA,['calzada']),(AC,['aceras']),(EE,['edificios']),(TI,['tierra','verde'])):
    for n in ns:
        for q in M[n]:cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
def en(m,x,z):
    i,j=int((x-X0)*R2),int((z-Z0)*R2);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and bool(m[j,i])
D['fa'],D['co'],D['bus']=[],[],[]
puesto=[]
def borde(p,n,mx=.45):
    o=0
    while o<mx and en(CA,*(p+n*o)):o+=.004
    return o
for w in O:
    if w['t'].get('name') not in('Estrada de Valadares','Camiño da Igrexa','Estrada do Portal') or not w['t'].get('highway'):continue
    P=Wj(w['p'])
    if len(P)<2:continue
    sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)]
    for s in np.arange(.1,ac[-1],.05):
        k=min(len(sg)-1,max(0,np.searchsorted(ac,s)-1))
        if sg[k]<1e-6:continue
        t=(P[k+1]-P[k])/sg[k];p=P[k]+t*(s-ac[k])
        if not(80<p[0]<94 and 71<p[1]<87) or not en(CA,*p):continue
        for lado in(1,-1):
            n=np.array([t[1],-t[0]])*lado;o=borde(p,n);q=p+n*(o+.012)
            if o>=.44 or en(CA,*q) or en(EE,*q) or hu(*q) or any(en(CA,*(q+t*d)) for d in(-.03,.03)):continue
            if puesto and min(math.hypot(q[0]-a,q[1]-c) for a,c in puesto)<(.42 if lado>0 else .5):continue
            puesto.append(tuple(q));an=math.atan2(-n[1],n[0])
            if len(puesto)%7==4:D['co'].append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an)])
            else:D['fa'].append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an+math.pi)])
            break
VIA=[Wj(w['p']) for w in O if w['t'].get('highway') in('secondary','tertiary') and w['t'].get('name') in('Estrada de Valadares','Rúa do Abade Juan de Bastos','Estrada do Monte Alba')]
for w in O:
    if w['t'].get('highway')!='bus_stop' or len(w['p'])!=1:continue
    c=Wj(w['p'])[0]
    if not(80<c[0]<92.5 and 72<c[1]<87):continue
    if c[0]<83.5 and c[1]<80.2:continue
    best=None
    for P in VIA:
        for a,e in zip(P,P[1:]):
            d=e-a;L=np.hypot(*d)
            if L<1e-6:continue
            u=np.clip(((c-a)@d)/L/L,0,1);m=a+d*u;h=np.hypot(*(m-c))
            if best is None or h<best[0]:best=(h,m,d/L)
    h,m,t=best
    if h>.5:continue
    n=np.array([t[1],-t[0]]);n=n if (c-m)@n>0 else -n;hecho=False
    for s in(1,-1):                                    # el lado real; si no cabe, el de enfrente; y a lo largo hasta encontrar sitio
        for dd in(0,.06,-.06,.12,-.12,.18,-.18,.25,-.25):
            p=m+t*dd;o=borde(p,n*s);q=p+n*s*(o+.022)
            if o<.44 and not any(en(CA,*(q+t*a+n*s*b)) or en(EE,*(q+t*a+n*s*b)) for a in(-.034,0,.034) for b in(-.012,.012)) and all(math.hypot(q[0]-a[0],q[1]-a[1])>.2 for a in D['bus']):
                D['bus'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(n[1]*s,n[0]*s)),w['t'].get('name','').replace('Estrada de Valadares','Estr. de Valadares')]);hecho=True;break
        if hecho:break
lej=lambda x,z:all(math.hypot(x-a[0],z-a[1])>.07 for a in D['bus'])
D['fa']=[a for a in D['fa'] if lej(a[0],a[1])];D['co']=[a for a in D['co'] if lej(a[0],a[1])]
# los postes de la luz no pisan paradas ni farolas
print('farolas',len(D['fa']),'contenedores',len(D['co']),'paradas',len(D['bus']))
# ---- hórreos en las huertas, junto a las casas
rng=np.random.default_rng(1904);dS=ndi.distance_transform_edt(~np.isin(C,[6,7]))/R;gy,gx=np.gradient(ndi.gaussian_filter(dE,1.5));D['hor']=[]
AA=np.array([[a[0],a[1]] for a in arb+Q['arboles']+Q['parras']]);KA=cKDTree(AA);cd=np.argwhere((C==1)&~fu&(dE>.035)&(dE<.10)&(dS>.045));rng.shuffle(cd)
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R
    if hu(x,z) or z>86.5 or KA.query((x,z))[0]<.03 or any(math.hypot(x-a[0],z-a[1])<.55 for a in D['hor']):continue
    if any(C[min(H-1,j+dj),min(W-1,i+di)]!=1 for di in(-1,0,1) for dj in(-1,0,1)):continue
    D['hor'].append([r3(x),r3(z),r4(at(x,z)),r3(math.atan2(gy[j,i],gx[j,i])+math.pi/2),int(rng.integers(0,3))])
    if len(D['hor'])>=46:break
# ---- lavadoiro y fonte da Valada, en su sitio
w=[w for w in O if w['t'].get('name')=='Lavadoiro da Valada'][0];c=Wj(w['p']).mean(0);best=None
for a in np.arange(0,.4,.01):
    for t in np.arange(0,6.28,.35):
        q=c+a*np.array([math.cos(t),math.sin(t)])
        if best is None and all(not en(CA,q[0]+u,q[1]+v) and not en(EE,q[0]+u,q[1]+v) for u in(-.06,0,.06) for v in(-.06,0,.06)):best=q
D['lav']=[r4(best[0]),r4(best[1]),r4(at(*best))];print('hórreos',len(D['hor']),'lavadoiro',D['lav'],c)
open(JP,'w').write(json.dumps(Q,separators=(',',':')))
s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'valadares_detalle.json'),'w').write(s);print('detalle',len(s)//1024,'KB','jardín',os.path.getsize(JP)//1024,'KB',{k:len(v) for k,v in Q.items() if isinstance(v,list)})
