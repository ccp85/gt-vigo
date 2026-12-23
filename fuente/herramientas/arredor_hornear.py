# Arredores do Monte do Castro (arredor.js): hornea arredor_suelo.png, arredor_jardin.json y arredor_datos.json.
# uso: python3 arredor_hornear.py DIR ortofoto.png osm_juego.json RAIZ
#  DIR: <zona>.tri.json de puerto, centro, oeste y sur (bouzas_glbtris.mjs con tierra,verde,verde_paseo,aceras,calzada,edificios)
#  ortofoto: PNOA del IGN llevada al mapa del juego con la transformación geo de castro_osm.json, 100 px/u, origen (79.5,20.5); solo sirve
#  para clasificar el suelo, el color de los tejados y las copas de los árboles (no va dentro del juego)
#  osm_juego.json: [{t:{etiquetas},p:[[x,z],...],w}] de OpenStreetMap (© colaboradores, ODbL), ya en coordenadas del juego
import sys,os,json,math,subprocess,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,box,LineString
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import affinity
DT,OR,OS_,RAIZ=sys.argv[1:5];AQ=os.path.dirname(os.path.abspath(__file__))
X0,Z0,X1,Z1,R=80,21,91.6,36,50;OX,OZ=79.5,20.5
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
M={}
for z in('puerto','centro','oeste','sur'):
    for n,v in json.load(open(f'{DT}/{z}.tri.json')).items():
        q=np.array(v,np.float32).reshape(-1,9);x,y=q[:,[0,3,6]],q[:,[2,5,8]];M.setdefault(n,[]).append(q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)])
M={k:np.vstack(v) for k,v in M.items()};print({k:len(v) for k,v in M.items()})
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/ac_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/ac_tris.json','pre':DT+'/ac_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/ac_cls.npy');H,W=C.shape
O=json.load(open(OS_));monte=next(Polygon(o['p']) for o in O if o['t'].get('name')=='Parque Monte do Castro' and o.get('w')).buffer(0)
# barrio de casas con jardín, entre Camelias, San Amaro y Nicaragua, sin el monte ni la parcela del chalet del protagonista
BARRIO=Polygon([(84.2,24.05),(84.95,24.0),(85.9,25.2),(87.9,25.6),(88.4,25.7),(89.35,26.25),(89.3,26.85),(90.4,27.2),(91.55,27.65),(91.55,31.4),(90.45,32.1),(89.9,32.75),(88.6,34.2),(87.75,35.35),(87.1,35.25),(86.3,34.5),(85.1,33.9),(84.9,34.35),(84.25,35.05),(83.4,34.95),(82.75,34.3),(82.3,33.7),(81.85,33.2),(81.8,30.62),(82.0,29.2),(82.95,25.9),(83.5,24.75)])
CHALET=box(86.12,31.57,87.08,32.38)
REG=BARRIO.difference(monte.buffer(.03)).difference(CHALET)
def ras(g,W=W,H=H,x0=X0,z0=Z0,R=R):
    m=np.zeros((H,W),np.uint8)
    for p in(g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon':continue
        cv2.fillPoly(m,[np.int32((np.array(p.exterior.coords)-[x0,z0])*R*16)],1,8,4)
        for h in p.interiors:cv2.fillPoly(m,[np.int32((np.array(h.coords)-[x0,z0])*R*16)],0,8,4)
    return m>0
rg=ras(REG);mo=ras(monte);ch=ras(CHALET)
J0=cv2.imread(OR);J=cv2.resize(J0[int((Z0-OZ)*100):int((Z1-OZ)*100),int((X0-OX)*100):int((X1-OX)*100)],(W,H),interpolation=cv2.INTER_AREA)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
dE=ndi.distance_transform_edt(C!=8)/R
xx=X0+(np.arange(W)+.5)/R;zz=Z0+(np.arange(H)+.5)/R;XX,ZZ=np.meshgrid(xx,zz)
ces=exg>9;pav=~ces&(((sat<26)&(br>74))|((dE<.03)&(exg<6))|((r>b+12)&(br>140)))
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces;pra=~ces&~pav
pav|=pra&(dE<.035);pra&=~pav;ces|=pra&rg&(exg>2);pra&=~ces      # en sombra junto a las casas, solado; lo dudoso de los jardines, césped
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),10);nz=(nz-nz.min())/np.ptp(nz)
bo=np.minimum(np.minimum(XX-X0,X1-XX),np.minimum(ZZ-Z0,Z1-ZZ));fu=(bo<nz*.7)|ch
for m in(ces,pra):     # fuera las manchas sueltas de verde de las aceras y las isletas
    lb_,n_=ndi.label(m&(C==1));ar_=np.bincount(lb_.ravel());m&=~((ar_[lb_]<70)&(lb_>0)&~rg)
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/ac_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255);np.save(DT+'/ac_reg.npy',rg)
# la acera suelta que rodeaba las casas (a más de .07 de la calzada) y lo que queda bajo las casas que se quitan pasan a jardín
C0=C.copy();dcal=ndi.distance_transform_edt(C!=7)/R;C=C.copy();C[rg&(C==6)&(dcal>.07)]=1;np.save(DT+'/ac_cls.npy',C)
base={'zona':'arredor','tris':DT+'/ac_tris.json','pre':DT+'/ac_','rect':[X0,X1,Z0,Z1],'clases':DT+'/ac_clases.png','nave':.5,'pav':1,'prob':.05,'pmonte':0,'postes':.62,'madera':.5,'parras':.05,'huerta':0,'tiposMuro':[0,0,0,2,2,0,1,3]}
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({**base,'out':RAIZ})],check=True)          # el suelo, en todo el rectángulo
SU=cv2.imread(RAIZ+'/arredor_suelo.png');q=(C0!=1)&((C0==7)|((C0==6)&~(rg&(dcal>.07))))&(ndi.distance_transform_edt(C0!=1)>1.5);q=q[:SU.shape[0]*2,:SU.shape[1]*2].reshape(SU.shape[0],2,SU.shape[1],2).mean((1,3))>.6;SU[q]=0;cv2.imwrite(RAIZ+'/arredor_suelo.png',SU)
os.makedirs(DT+'/sal',exist_ok=True)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({**base,'out':DT+'/sal','fuera':f"~np.load('{DT}/ac_reg.npy')"})],check=True)   # muros, sebes y postes, solo en el barrio
JD=json.load(open(DT+'/sal/arredor_jardin.json'))
D={'v':1}
# ---- alturas del suelo
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','aceras','calzada'):
    for q in M.get(n,np.zeros((0,9))):
        q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
at=lambda x,z:float(G[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))])
cl=lambda x,z:int(C[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))])
# ---- edificios del catastro, pieza a pieza (triángulos que comparten vértice)
T=M['edificios'].reshape(-1,3,3);key=np.round(T*2000).astype(np.int64).reshape(-1,3);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1,3)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
nv=inv.max()+1;_,lab=connected_components(coo_matrix((np.ones(len(inv)*2),(np.r_[inv[:,0],inv[:,1]],np.r_[inv[:,1],inv[:,2]])),shape=(nv,nv)),directed=False)
gr=collections.defaultdict(list)
for i,l in enumerate(lab[inv[:,0]]):gr[l].append(i)
ED=[]
for ix in gr.values():
    t=T[ix];y0,y1=t[:,:,1].min(),t[:,:,1].max();n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);up=np.abs(n[:,1])>.7*np.linalg.norm(n,axis=1)
    P=[Polygon(q[:,[0,2]]).buffer(.0006) for q in t[up] if Polygon(q[:,[0,2]]).area>5e-9]
    if not P:continue
    u=unary_union(P).buffer(-.0004)
    if u.is_empty or u.area<.0004:continue
    ED.append((u,float(y0),float(y1)))
print('piezas del catastro',len(ED))
# ---- singulares: se hacen aparte
SI={'soidade':Polygon(next(o['p'] for o in O if 'Soidade' in o['t'].get('name','') and o.get('w'))),'ies':box(85.75,33.2,86.62,34.32)}
for o in O:
    if o.get('w') and 'Soidade' in o['t'].get('name',''):D['soidade']=[[r3(a) for a in p] for p in o['p'][:-1]]
D['ies']=[[[r3(a) for a in p] for p in o['p']] for o in O if o.get('w') and o['t'].get('building') and len(o['p'])>3 and SI['ies'].contains(Polygon(o['p']).centroid)]
# ---- casas: rectángulos que cubren la planta de cada pieza baja del barrio
def rect(u):
    m=u.minimum_rotated_rectangle;P=list(m.exterior.coords)[:4];e0=math.dist(P[0],P[1]);e1=math.dist(P[1],P[2]);return m.centroid.x,m.centroid.y,math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),e0,e1,m.area
def parte(u,n=0):
    cx,cz,a,w,l,A=rect(u)
    if u.area/A>.8 or n>=2 or u.area<.006:return[(cx,cz,a,w,l,u.area)]
    L=affinity.rotate(u,-math.degrees(a),origin=(cx,cz));best=None
    pts=[p for q in(L.geoms if hasattr(L,'geoms') else [L]) for p in q.exterior.coords]
    for k in(0,1):
        for v in sorted({round(p[k],3) for p in pts}):
            c=(box(-1e3,-1e3,v,1e3),box(v,-1e3,1e3,1e3)) if k==0 else (box(-1e3,-1e3,1e3,v),box(-1e3,v,1e3,1e3));q=[L.intersection(s) for s in c]
            if min(s.area for s in q)<.12*u.area:continue
            f=sum(s.envelope.area for s in q)
            if best is None or f<best[0]:best=(f,q)
    if best is None or best[0]>.9*A:return[(cx,cz,a,w,l,u.area)]
    r=[]
    for q in best[1]:
        q=affinity.rotate(q,math.degrees(a),origin=(cx,cz))
        for s in(q.geoms if hasattr(q,'geoms') else [q]):
            if s.geom_type=='Polygon' and s.area>.0008:r+=parte(s,n+1)
    return r
rr=lambda cx,cz,a,w,l:[(cx+u*w/2*math.cos(a)-v*l/2*math.sin(a),cz+u*w/2*math.sin(a)+v*l/2*math.cos(a)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
PR=prep(REG);casas=[];quita=[];dC=ndi.distance_transform_edt(C!=7)/R;rng=np.random.default_rng(7)
# color del tejado en la ortofoto
def tej(u):
    p=u.buffer(-.008);p=p if not p.is_empty and p.area>.0005 else u;c=p.representative_point();m=np.zeros((90,90),np.uint8);x0,z0=c.x-.45,c.y-.45
    for q in(p.geoms if hasattr(p,'geoms') else [p]):cv2.fillPoly(m,[np.int32((np.array(q.exterior.coords)-[x0,z0])*100)],1)
    i,j=int((x0-OX)*100),int((z0-OZ)*100);s=J0[j:j+90,i:i+90][m>0]
    if len(s)<5:return(2,.6,.4,.3)
    s=s[np.argsort(s.sum(1))][len(s)//2:];B,Gg,Rr=np.median(s,0)   # la mitad al sol
    t=0 if Rr-B>22 else 1 if (Rr+Gg+B)/3<158 else 2;return(t,Rr/255,Gg/255,B/255)
EDb=[e for e in ED if PR.contains(e[0].representative_point())]
for u,y0,y1 in EDb:
    c=u.representative_point()
    if any(s.buffer(.02).contains(c) for s in SI.values()):quita.append(u);continue
    h=y1-y0
    if h>.345 or u.area>.115:continue
    quita.append(u);t=tej(u);nf=max(1,min(4,round(h/.078)))
    for cx,cz,a,w,l,A in parte(u):
        if min(w,l)<.026:continue
        k=math.sqrt(max(.72,min(1,A/(w*l))));w*=k;l*=k
        yb=min(at(x,z) for x,z in rr(cx,cz,a,w+.02,l+.02));yf=max(at(x,z) for x,z in rr(cx,cz,a,w+.02,l+.02))
        # el frente mira a la calle más cercana
        N=[(math.sin(a),-math.cos(a),l),(math.cos(a),math.sin(a),w),(-math.sin(a),math.cos(a),l),(-math.cos(a),-math.sin(a),w)]
        def dc(i):
            x,z=cx+N[i][0]*(N[i][2]/2+.08),cz+N[i][1]*(N[i][2]/2+.08);return dC[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))]
        fr=min(range(4),key=dc);an=1 if min(w,l)<.045 or A<.0045 else 0
        casas.append([r3(cx),r3(cz),r3(a),r3(w),r3(l),r4(yb),r4(min(yf,yb+.06)),nf,fr,an,t[0]]+[r3(v) for v in t[1:]])
# ninguna casa dentro de otra
casas.sort(key=lambda q:-q[3]*q[4]*q[7]);S=[];fin=[]
for q in casas:
    p=Polygon(rr(*q[:5]))
    if any(p.intersection(s).area>.45*p.area for s in S if s.distance(p)==0):continue
    S.append(p);fin.append(q)
D['casas']=fin;print('casas',len(fin),'anexos',sum(q[9] for q in fin),collections.Counter(q[10] for q in fin),collections.Counter(q[7] for q in fin))
D['quita']=[[r3(v) for p in s.simplify(.002).exterior.coords[:-1] for v in p] for u in quita for s in(u.geoms if hasattr(u,'geoms') else [u]) if s.geom_type=='Polygon']
print('contornos que se quitan',len(D['quita']))
# el color de los bloques altos que quedan, con el tejado de la ortofoto
# ---- piscinas y pistas (OSM)
D['pis']=[[r3(v) for p in o['p'][:-1] for v in p] for o in O if o.get('w') and o['t'].get('leisure')=='swimming_pool' and REG.contains(Polygon(o['p']).centroid)]
D['pistas']=[]
for o in O:
    if o.get('w') and o['t'].get('leisure')=='pitch' and len(o['p'])==5 and REG.contains(Polygon(o['p']).centroid):
        c=Polygon(o['p']).centroid;m=J0[int((c.y-.05-OZ)*100):int((c.y+.05-OZ)*100),int((c.x-.05-OX)*100):int((c.x+.05-OX)*100)].reshape(-1,3).mean(0)
        D['pistas'].append([o['t'].get('sport','')]+[r3(v) for p in o['p'][:4] for v in p]+['#%02x%02x%02x'%tuple(int(v) for v in m[::-1])])
print('piscinas',len(D['pis']),'pistas',D['pistas'])
# ---- árboles donde hay copas en la ortofoto
YA=[]
for z in('puerto','centro','oeste','sur'):
    p=os.path.join(RAIZ,z+'_inst.json')
    if os.path.exists(p):YA+=[q[:2] for q in json.load(open(p))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
mob=json.load(open(RAIZ+'/vigo_mobiliario.json'));print('mobiliario',{k:(len(v) if hasattr(v,'__len__') else v) for k,v in mob.items()} if isinstance(mob,dict) else type(mob))
for a in(mob.get('arboles') or mob.get('arb') or []) if isinstance(mob,dict) else []:
    if X0<a[0]<X1 and Z0<a[1]<Z1:YA.append(a[:2])
KY=cKDTree(np.array(YA));print('ya había',len(YA))
casa=ndi.binary_dilation(ras(unary_union(S)) if S else np.zeros_like(rg),iterations=1);libre=rg&np.isin(C,[1,2,6])&~casa&(C!=8)|(rg&(C==8)&~casa&ras(unary_union([q.buffer(0) for q in quita])))
for o in D['pis']+[p[1:9] for p in D['pistas']]:cv2.fillPoly((lb:=libre.astype(np.uint8)),[np.int32((np.array(o).reshape(-1,2)-[X0,Z0])*R)],0);libre=lb>0
for p in SI.values():libre&=~ras(p.buffer(.02))
cop=(exg>1)&(br<104)&libre;cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc_=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R
cd=np.argwhere(dc_>.018);cd=cd[np.argsort(-dc_[cd[:,0],cd[:,1]]+rng.random(len(cd))*.05)];cel={};arb=[]
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc_[j,i]
    if KY.query((x,z))[0]<.055 or cl(x,z)==7:continue
    sep=.088 if d>.08 else .06+.35*min(d,.08);a,b2=int(x/.13),int(z/.13)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));t=rng.random();e=(2 if t<.7 else 1) if d>.08 else(2 if t<.72 else 3)
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.03,min(.066,d+.027))),r3([.33,.3,.225,.13,.23][e]*rng.uniform(.8,1.2))])
D['arb']=arb;print('árboles nuevos',len(arb))
# ---- Avenida das Camelias: bordillos, parterres, farolas, bancos y carril bici
R2=200;w2,h2=int((X1-X0)*R2),int((Z1-Z0)*R2);CA=np.zeros((h2,w2),np.uint8);AC=CA.copy();EE=CA.copy()
for m,n in((CA,'calzada'),(AC,'aceras'),(EE,'edificios')):
    for q in M[n]:cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
def en(m,x,z):
    i,j=int((x-X0)*R2),int((z-Z0)*R2);return 0<=i<w2 and 0<=j<h2 and m[j,i]>0
CAM=json.load(open(RAIZ+'/camelias.json'));
KC=[[q[0],q[2]] for q in CAM['piezas']];KC=cKDTree(np.array(KC))
P=np.array([[85.2,22.901],[84.938,23.077],[84.619,23.323],[84.345,23.563],[84.095,23.817],[83.459,24.645],[83.173,25.142],[82.989,25.514],[82.848,25.895],[82.111,28.452],[81.958,29.035],[81.796,29.475],[80.869,32.601],[80.806,33.126],[80.828,33.55],[80.942,34.027],[81.04,34.252]])
D['camL']=P.tolist();sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)];D['par']=[];D['fer']=[];D['ban']=[];D['bici']=[]
fr={1:[],-1:[]}
for lado in(1,-1):
    run=[];alt=0
    for s in np.arange(.05,ac[-1]-.05,.02):
        k=min(len(sg)-1,np.searchsorted(ac,s)-1);t=(P[k+1]-P[k])/sg[k];n=np.array([t[1],-t[0]])*lado;p=P[k]+t*(s-ac[k]);o=.02
        while o<.45 and en(CA,*(p+n*o)):o+=.004
        f=o
        while f<.9 and not en(EE,*(p+n*f)):f+=.005
        ok=.03<o<.44 and en(AC,*(p+n*(o+.02))) and en(AC,*(p+n*(o+.055)))
        fr[lado].append([s,o,f,p,n,t,ok])
# frentes: bordillo suavizado y tramos corridos
for lado,F in fr.items():
    o=np.array([q[1] for q in F]);ok=np.array([q[6] for q in F]);om=ndi.median_filter(o,9);bien=ok&(np.abs(o-om)<.012)
    for q,m in zip(F,om):q[1]=m
    i=0;nf=0
    while i<len(F):
        if not bien[i]:i+=1;continue
        j=i
        while j+1<len(F) and bien[j+1]:j+=1
        L=(j-i+1)
        if L>=9:
            # a lo largo del tramo: parterre de .16, paso de .06, farola en el paso
            if lado==-1:   # carril bici junto al bordillo de la acera oeste
                D['bici'].append([[r4(v) for v in(*(F[k][3]+F[k][4]*(F[k][1]-.052)),*(F[k][3]+F[k][4]*(F[k][1]-.008)))] for k in range(i,j+1)])
            k=i+1
            while k+8<=j:
                a,b2=F[k],F[k+7];ancho=min(F[q][2]-F[q][1] for q in range(k,k+8))
                pa=a[3]+a[4]*(a[1]+.022);pb=b2[3]+b2[4]*(b2[1]+.022);med=(pa+pb)/2
                if ancho>.058 and math.dist(pa,pb)<.2:
                    D['par'].append([r3(v) for v in(*pa,*pb)]+[r4(at(*pa)),r4(at(*pb))])
                q=F[min(j,k+9)];pf=q[3]+q[4]*(q[1]+.016);nf+=1
                if nf%2==(lado>0) and ancho>.05 and KC.query(pf)[0]>.02:D['fer'].append([r3(pf[0]),r3(pf[1]),r4(at(*pf)),r3(math.atan2(-q[5][1],q[5][0]))])
                elif ancho>.1:
                    pn=q[3]+q[4]*(q[1]+.05);D['ban'].append([r3(pn[0]),r3(pn[1]),r4(at(*pn)),r3(math.atan2(-q[4][1],q[4][0])+math.pi/2)])
                k+=11
        i=j+1
print('parterres',len(D['par']),'farolas',len(D['fer']),'bancos',len(D['ban']),'carril',len(D['bici']),sum(len(b) for b in D['bici']))
# altura y tramo de cada edificio que da a Camelias, para las fichas de fachada
hh=np.zeros((h2,w2),np.float32)
for i,(u,y0,y1) in enumerate(ED):
    m=np.zeros((h2,w2),np.uint8) if 0 else None
    for p in(u.geoms if hasattr(u,'geoms') else [u]):
        q=np.int32((np.array(p.exterior.coords)-[X0,Z0])*R2)
        x0_,z0_=np.maximum(q.min(0)-1,0);x1_,z1_=q.max(0)+2
        if x1_<=x0_ or z1_<=z0_ or x0_>=w2 or z0_>=h2:continue
        s=hh[z0_:z1_,x0_:x1_];mm=np.zeros(s.shape,np.uint8);cv2.fillPoly(mm,[q-[x0_,z0_]],1);s[mm>0]=np.maximum(s[mm>0],y1-y0)
for lado,F in fr.items():
    out=[];pr=None
    for s,o,f,p,n,t,ok in F:
        x,z=p+n*(f+.03);i,j=int((x-X0)*R2),int((z-Z0)*R2);h=float(hh[j,i]) if f<.62 and 0<=i<w2 and 0<=j<h2 else 0;k=round(h/.075)
        if pr and pr[2]==k and abs(pr[3]-f)<.05:pr[1]=s;pr[3]=f
        else:
            pr=[s,s,k,f];out.append(pr)
    if 0:print('E' if lado>0 else 'O',[(round(a,2),round(b,2),k) for a,b,k,f in out if b-a>.05])
JD['muros']=[m for m in JD['muros']];JD['arboles']=[]
json.dump(JD,open(RAIZ+'/arredor_jardin.json','w'),separators=(',',':'))
s=json.dumps(D,separators=(',',':'));open(os.path.join(RAIZ,'arredor_datos.json'),'w').write(s);print('arredor_datos.json',len(s)//1024,'KB; jardín',os.path.getsize(RAIZ+'/arredor_jardin.json')//1024,'KB')
# vista previa
V=cv2.resize(J0[int((Z0-OZ)*100):int((Z1-OZ)*100),int((X0-OX)*100):int((X1-OX)*100)],None,fx=1.4,fy=1.4);k=140;f=lambda x,z:(int((x-X0)*k),int((z-Z0)*k))
for q in fin:cv2.polylines(V,[np.int32([f(*p) for p in rr(*q[:5])])],True,[(0,80,255),(255,120,0),(255,255,255)][q[10]],1)
for m in JD['muros']:cv2.polylines(V,[np.int32([f(m[i],m[i+1]) for i in range(1,len(m),3)])],False,(0,255,255),1)
for m in JD['lindes']:cv2.line(V,f(m[1],m[2]),f(m[4],m[5]),(0,200,0),1)
for a in arb:cv2.circle(V,f(a[0],a[1]),2,(200,255,0),-1)
for a in D['par']:cv2.line(V,f(*a[:2]),f(*a[2:4]),(255,0,255),2)
for a in D['fer']:cv2.circle(V,f(a[0],a[1]),2,(0,0,255),-1)
cv2.imwrite(DT+'/ac_prev.jpg',V[int(2*k):int(15*k),int(.8*k):],[1,85])
