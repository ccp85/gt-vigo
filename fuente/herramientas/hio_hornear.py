# O Morrazo de poñente (hio.js): Cabo Home, Donón, Barra, Nerga, O Hío e Aldán con datos reales. Hornea hio_nucleo.json y aldan_nucleo.json (casas:
# las levanta baionanucleo.js), hio_detalle.json, hio_suelo.jpg, hio_malla.bin y hio_jardin.json, y quita de ria_inst.json las farolas viejas y los
# árboles de rejilla que caen donde no hay copas. Repetible partiendo del ria_inst.json y su PNG de git (commit 1ee5b2f).
# uso: python3 hio_hornear.py DIR RAIZ
#  DIR: ria_tris.json y cangas_tris.json (bouzas_glbtris.mjs), osm.json ([{id,t,p:[[lon,lat]..]}], © colaboradores de OpenStreetMap, ODbL), ov.json
#       (huellas del IGN, CC BY 4.0, y de OSM, vía Overture Maps, con sus plantas), dem.npy (MDT05 del IGN) y orto.jpg (PNOA del IGN, lon -8.885..-8.790,
#       lat 42.240..42.305; solo para clasificar suelo, copas y tejados: no va dentro del juego)
# Encaje: hio_ajuste.json (TPS) con la costa y todas las calles (mediana 0,022 u).
import sys,os,json,math,struct,zlib,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/hio_ajuste.json'));SR,DS=np.array(A['src']),np.array(A['dst']);KX=111320*math.cos(math.radians(A['lat0']))*.0139;KY=111195*.0139
def pl(q):q=np.asarray(q,float).reshape(-1,2);return np.c_[(q[:,0]-A['lon0'])*KX,-(q[:,1]-A['lat0'])*KY]
fd=RBFInterpolator(SR,DS,kernel='thin_plate_spline',smoothing=A['suave'],degree=1,neighbors=70);fi=RBFInterpolator(DS,SR,kernel='thin_plate_spline',smoothing=A['suave'],degree=1,neighbors=70)
Wj=lambda q:fd(pl(q))
X0,Z0,X1,Z1,R=-46.5,-45.,-3.,7.,80;W,H=int((X1-X0)*R),int((Z1-Z0)*R);XB=-9.5      # XB: borde entre las zonas «ria» y «cangas» del juego
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));rng=np.random.default_rng(1936)
T={}
for z in('ria','cangas'):
    for n,v in json.load(open(f'{DT}/{z}_tris.json')).items():
        q=np.array(v,np.float32).reshape(-1,3,3)
        if len(q):q=q[(q[:,:,0].max(1)>X0)&(q[:,:,0].min(1)<X1)&(q[:,:,2].max(1)>Z0)&(q[:,:,2].min(1)<Z1)];T.setdefault(n,[]).append(q)
T={k:np.vstack(v) for k,v in T.items()}
def mas(*ns):
    m=np.zeros((H,W),np.uint8)
    for n in ns:
        for q in T.get(n,[]):cv2.fillPoly(m,[np.int32(np.c_[(q[:,0]-X0)*R,(q[:,2]-Z0)*R]*16)],1,8,4)
    return m>0
CA,AC,PLA,VP,MUE=mas('calzada'),mas('aceras'),mas('playa'),mas('verde_paseo'),mas('muelles','muelle_0407');TIE=mas('tierra','verde','roca')|VP;TOD=TIE|CA|AC|PLA|MUE
DTf=lambda m:cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)/R
# ---- cotas del suelo a 40 px/u
R2=40;W2,H2=W//2,H//2;G=np.full((H2,W2),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','aceras','calzada','playa','roca'):
    for q in T.get(n,[]):
        px=(q[:,0]-X0)*R2;pz=(q[:,2]-Z0)*R2;i0,i1=max(0,int(px.min())),min(W2-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H2-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-7:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
def bil(M,x,z,r):
    u=min(M.shape[1]-1.001,max(0,(x-X0)*r-.5));v=min(M.shape[0]-1.001,max(0,(z-Z0)*r-.5));i,j=int(u),int(v);u-=i;v-=j;return float(M[j,i]*(1-u)*(1-v)+M[j,i+1]*u*(1-v)+M[j+1,i]*(1-u)*v+M[j+1,i+1]*u*v)
# ---- ortofoto y relieve real pasados al juego
P_=20;gx,gz=np.meshgrid(np.arange(0,W+P_,P_),np.arange(0,H+P_,P_));q=fi(np.c_[X0+gx.ravel()/R,Z0+gz.ravel()/R]);lo=((A['lon0']+q[:,0]/KX+8.85)*1e3).reshape(gx.shape).astype(np.float32);la=((A['lat0']-q[:,1]/KY-42.27)*1e3).reshape(gx.shape).astype(np.float32)
I,K=np.meshgrid(((np.arange(W)+.5)/P_).astype(np.float32),((np.arange(H)+.5)/P_).astype(np.float32));lo,la=[cv2.remap(m,I,K,cv2.INTER_LINEAR)/1000+c for m,c in((lo,-8.85),(la,42.27))]
OR=cv2.imread(DT+'/orto.jpg');oh,ow=OR.shape[:2];J=cv2.remap(OR,((lo+8.885)/.095*ow).astype(np.float32),((42.305-la)/.065*oh).astype(np.float32),cv2.INTER_LINEAR)
DEM=np.load(DT+'/dem.npy');hr=ndi.map_coordinates(DEM,[(42.308-la[::2,::2])/4.5045045e-5,(lo[::2,::2]+8.885)/4.5045045e-5],order=1,mode='nearest')
B,Gr,Rr=[cv2.GaussianBlur(J,(0,0),1.6)[:,:,k].astype(np.float32) for k in range(3)];br=(B+Gr+Rr)/3;exg=2*Gr-Rr-B;sat=np.maximum(np.maximum(B,Gr),Rr)-np.minimum(np.minimum(B,Gr),Rr);tex=np.abs(cv2.cvtColor(J,cv2.COLOR_BGR2GRAY).astype(np.float32)-cv2.GaussianBlur(br,(0,0),5))
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
def en(M,x,z,r=R):
    i,j=int((x-X0)*r),int((z-Z0)*r);return M[j,i] if 0<=i<M.shape[1] and 0<=j<M.shape[0] else 0
dMar=DTf(~cv2.erode(TOD.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)|(~TOD));dPla=DTf(PLA);dCA=DTf(CA);dCV=DTf(CA|AC)
O=json.load(open(DT+'/osm.json'));hw=lambda o:o['t'].get('highway')
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
# ---- sitios con modelo propio (lugar real; los de dentro de un pueblo, en el hueco libre más cercano)
LL={'home':(-8.87327,42.25324),'robaleira':(-8.87273,42.25055),'subrido':(-8.86413,42.24772),'garita':(-8.86119,42.27632),'donon':(-8.85747,42.27394),'hio':(-8.82909,42.27003),'cruceiro':(-8.82948,42.27017),'aldan':(-8.81594,42.27917),'campo':(-8.82613,42.26776),'cemhio':(-8.82767,42.27006),
    'cemald':(-8.81662,42.28022),'lavdonon':(-8.85754,42.27357),'lavhio':(-8.82796,42.27086),'barbar':(-8.84702,42.26080),'melbar':(-8.86550,42.25009),'caract':(-8.86161,42.27012),'torre':(-8.8154,42.27887),'stabart':(-8.81862,42.27572),'lonxa':(-8.82191,42.28288),'torreinc':(-8.8472,42.2789)}
TOM=(CA|AC|PLA|~TOD)
def rec(x,z,an,w,d):
    c,s=math.cos(an),math.sin(an);return np.array([(x+u*c-v*s,z+u*s+v*c) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))])
pts=lambda P:np.int32((np.asarray(P).reshape(-1,2)-[X0,Z0])*R*16)
def pisa(M,P):
    P=np.asarray(P).reshape(-1,2);i0,j0=np.int32((P.min(0)-[X0,Z0])*R)-1;i1,j1=np.int32((P.max(0)-[X0,Z0])*R)+2;i0,j0=max(0,i0),max(0,j0);s=M[j0:j1,i0:i1]
    if not s.size:return 1.
    m=np.zeros(s.shape,np.uint8);cv2.fillPoly(m,[np.int32((P-[X0,Z0])*R*16)-[i0*16,j0*16]],1,8,4);m=m>0;return float(s[m].mean()) if m.any() else 1.
def sitio(k,w,d,an,rmax=.6,mg=.02,giros=(0,)):
    """o oco libre e chan máis próximo ao lugar real"""
    x,z=Wj([LL[k]])[0];best=None
    for rr in np.arange(0,rmax,.03):
        if best and rr>best[0]:break
        for t in np.arange(0,6.28,.03/max(rr,.03)) if rr else(0,):
            a,c=x+rr*math.cos(t),z+rr*math.sin(t)
            for g in giros:
                P=rec(a,c,an+g,w+mg,d+mg);hs=[bil(G,a+(p[0]-a)*f,c+(p[1]-c)*f,R2) for p in P for f in(1,.5)]+[bil(G,a,c,R2)];co=rr+5*max(0,max(hs)-min(hs)-.02)
                if(best is None or co<best[0]-1e-6) and pisa(TOM,P)==0:best=(co,a,c,an+g,max(hs)-min(hs))
    if best is None:print('SIN SITIO',k,x,z);return None
    _,a,c,an,de=best;cv2.fillPoly(tm:=np.zeros(TOM.shape,np.uint8),[pts(rec(a,c,an,w+mg,d+mg))],1,8,4);TOM[tm>0]=True;print(k,'a %.2f do seu sitio, desnivel %.3f'%(math.hypot(a-x,c-z),de));return[r3(a),r3(c),r3(an),w,d]
def dirJ(k,dlon,dlat):                                                     # dirección real pasada al juego
    a=Wj([LL[k],(LL[k][0]+dlon,LL[k][1]+dlat)]);return math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0])
SI={k:sitio(k,w,d,an,1.1 if k=='campo' else .6,giros=(0,.52,1.05,1.57,2.09,2.62) if k=='campo' else(0,)) for k,w,d,an in(('home',.13,.13,0),('robaleira',.15,.15,0),('subrido',.24,.24,0),('garita',.16,.16,0),('hio',.40,.20,dirJ('hio',1e-3,0)),('cruceiro',.17,.17,0),('aldan',.42,.17,dirJ('aldan',1e-3,0)),('donon',.20,.13,dirJ('donon',-1e-4,1e-3)),
    ('campo',.50,.82,0),('cemhio',.30,.22,0),('cemald',.34,.26,0),('lavdonon',.09,.07,0),('lavhio',.09,.07,0),('barbar',.20,.12,0),('melbar',.16,.10,0),('caract',.24,.16,0),('torre',.16,.16,0),('stabart',.17,.10,0))}
print({k:v for k,v in SI.items()})
HU=TOM&~(CA|AC|PLA|~TOD)
# ---- caminos que no están en el plano: 2 asfalto, 1 pista, 0 sendeiro, 3 pasarela
CAR={'residential':2,'unclassified':2,'service':2,'living_street':2,'tertiary':2,'track':1,'path':0,'footway':0,'steps':0,'bridleway':0};PI=np.zeros((H,W),np.uint8);D={'v':1,'pis':[]};AN_={0:.011,1:.030,2:.038,3:.012}
for w in sorted((o for o in O if hw(o) in CAR and len(o['p'])>1 and not o['t'].get('area')),key=lambda o:-CAR[hw(o)]):
    t=CAR[hw(w)];p=Wj(w['p'])
    if p[:,0].max()<X0 or p[:,0].min()>X1-.1 or p[:,1].max()<Z0+.1 or p[:,1].min()>Z1:continue
    if t==2 and (w['t'].get('surface') in('unpaved','ground','dirt','gravel','compacted')):t=1
    if w['t'].get('surface')=='wood' or w['t'].get('bridge')=='boardwalk':t=3
    q=[p[0]]
    for a,e in zip(p,p[1:]):
        n=max(1,int(np.hypot(*(e-a))/.05));q+=[a+(e-a)*k/n for k in range(1,n+1)]
    q=np.array(q);q=np.c_[ndi.gaussian_filter1d(q[:,0],1.2,mode='nearest'),ndi.gaussian_filter1d(q[:,1],1.2,mode='nearest')] if len(q)>6 else q;cur=[];nue=[]
    def cierra():
        L=sum(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(cur,cur[1:]))
        if len(cur)>=4 and L>.25:D['pis'].append([t,[v for p_ in cur for v in(r3(p_[0]),r3(p_[1]))]]);nue.append(np.array(cur))
    for x,z in q:
        if X0+.05<x<X1-.05 and Z0+.08<z<Z1-.05 and en(TIE,x,z) and en(dCA,x,z)>(.07 if t==2 else .03) and not en(PI,x,z) and not en(HU,x,z) and not(x>XB and t<2):cur.append((x,z))
        else:
            # un trocito más para que la pista llegue hasta la calzada
            cierra();cur=[]
    cierra()
    for c in nue:cv2.polylines(PI,[np.int32((c-[X0,Z0])*R)],False,1,max(1,int(2*AN_[t]*R)))
PI=PI>0;dPI=DTf(PI);print('caminos',collections.Counter(p[0] for p in D['pis']),sum(len(p[1])//2 for p in D['pis']))
# ---- casas: la huella real (en metros, girada como gira el mapa allí), a escala 0,0115, y si no cabe, algo más pequeña
hsv=cv2.cvtColor(cv2.GaussianBlur(OR,(3,3),0),cv2.COLOR_BGR2HSV);V=json.load(open(DT+'/ov.json'));cen=np.array([np.mean(o['g'][:-1],0) for o in V]);Pj=Wj(cen);Pe=Wj(cen+[1e-4,0]);Pn=Wj(cen+[0,1e-4]);NB=['Cabo Home']
OCU=(TOM|(PI&(DTf(~PI)>.006)));GUA=np.zeros((H,W),bool)
def tono(g):
    p=np.array(g);x=((p[:,0]+8.885)/.095*ow).astype(int);y=((42.305-p[:,1])/.065*oh).astype(int);x0,x1,y0,y1=max(0,x.min()),x.max()+1,max(0,y.min()),y.max()+1
    if x1>=ow or y1>=oh or x1<=x0 or y1<=y0:return 1
    m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.c_[x-x0,y-y0]],1);c=hsv[y0:y1,x0:x1][m>0]
    if not len(c):return 1
    teja=(((c[:,0]<16)|(c[:,0]>170))&(c[:,1]>48)).mean();v=np.median(c[:,2]);return 0 if teja>.38 else 4 if v<95 else 2
OUT={'ria':[],'cangas':[]};q_=collections.Counter();DAT=[]
for i in sorted(range(len(V)),key=lambda i:-abs(cv2.contourArea((np.array(V[i]['g'])[:,:2]*[82390,111195]-np.array(V[i]['g'][0])*[82390,111195]).astype(np.float32)))):
    x,z=Pj[i]
    zo='ria' if x<XB-.03 else 'cangas'
    if not(X0+.3<x<X1-.15 and Z0+.25<z<Z1-.2) or(zo=='cangas' and(z<-37.8 or z>-1 or x<XB+.06)):continue
    o=V[i];g=(np.array(o['g'])[:-1]-cen[i])*[82390,-111195];am=abs(cv2.contourArea(g.astype(np.float32)))
    if am<24 or am>9000:q_['tamaño']+=1;continue
    M=np.c_[(Pe[i]-Pj[i])/8.239,-(Pn[i]-Pj[i])/11.1195];U_,S_,Vt=np.linalg.svd(M);Ro=U_@Vt
    if np.linalg.det(Ro)<0:Ro=np.eye(2)
    g=cv2.approxPolyDP(np.float32(g*100).reshape(-1,1,2),45,True).reshape(-1,2)/100
    if len(g)<3:continue
    if len(g)>12:g=cv2.boxPoints(cv2.minAreaRect(np.float32(g)))
    g=g@Ro.T;best=None
    for esc in((.0115,.0100,.0086) if am<700 else(.0100,.0080,.0062)):
        for rr in(0,.03,.06,.10,.14,.19):
            for t in np.arange(0,6.28,.785) if rr else(0,):
                P=g*esc+[x+rr*math.cos(t),z+rr*math.sin(t)]
                if (P[:,0].min()<XB+.02)!=(P[:,0].max()<XB-.02):continue
                f=pisa(OCU,P)
                if f==0:best=P;break
            if best is not None:break
        if best is not None:break
    if best is None:q_['no cabe']+=1;continue
    P=best;hs=[bil(G,*p,R2) for p in P]
    if max(hs)-min(hs)>.16:q_['cuesta']+=1;continue
    if cv2.contourArea(np.float32(P*1000),True)>0:P=P[::-1]
    tm=np.zeros((H,W),np.uint8);c0=np.int32((P.min(0)-[X0,Z0])*R)-4;c1=np.int32((P.max(0)-[X0,Z0])*R)+5;s=(slice(max(0,c0[1]),c1[1]),slice(max(0,c0[0]),c1[0]));m=np.zeros(OCU[s].shape,np.uint8);cv2.fillPoly(m,[np.int32((P-[X0,Z0])*R*16)-[s[1].start*16,s[0].start*16]],1,8,4);OCU[s]|=cv2.dilate(m,np.ones((3,3),np.uint8))>0;GUA[s]|=m>0
    nf=o['nf'] or(max(1,round(o['h']/3)) if o['h'] else 0);r=rng.random()
    if not nf:nf=1 if am<55 else 2 if am<900 else 1
    if nf==1 and 70<am<420 and r<.72:nf=2
    nf=min(int(nf),4);t=tono(o['g']);nave=am>600 and nf<=2;teja=t==0 or(am<330 and t in(1,2) and rng.random()<.72);piz=not teja and t==4 and rng.random()<.5
    w_=0;tej=[]
    if(teja or piz) and not nave:
        from shapely.geometry import Polygon
        pj=Polygon(P);rr_=np.array(pj.minimum_rotated_rectangle.exterior.coords);mx=min(.055,.44*min(np.hypot(*(rr_[1]-rr_[0])),np.hypot(*(rr_[2]-rr_[1]))))
        for f in(1,.75,.5,.32):
            w_=mx*f
            if w_<.005:break
            ins=pj.buffer(-w_,join_style=2,mitre_limit=3.)
            if ins.is_empty or ins.geom_type!='Polygon' or len(ins.exterior.coords)-1!=len(P):continue
            Q=np.array(ins.exterior.coords)[:-1]
            if Polygon(Q).exterior.is_ccw!=Polygon(P).exterior.is_ccw:Q=Q[::-1]
            Q=np.roll(Q,-int(np.argmin(np.hypot(*(Q-P[0]).T))),axis=0)
            if np.hypot(*(Q-P).T).max()<3*w_:tej=[r4(v) for v in Q.ravel()];break
    tj=1 if teja else 2 if piz else 0;r=rng.random();tipo=2 if nf==1 and am<45 else 0 if nf<=3 and not nave and r<.34 else 1;pal=int(rng.integers(0,2)) if tipo==0 and rng.random()<.8 else int(rng.integers(0,8));r=rng.random()
    fac=(2 if r<.55 else 1 if r<.66 else 0) if tipo==0 and nf>=2 and pal<2 else 4 if tipo==1 and nf>=3 and r<.5 else 0
    OUT[zo].append([tipo,pal,nf,r4(min(hs)-.006),r4(max(hs)),[r4(v) for v in P.ravel()],tej,r4(w_),fac,tj]);DAT.append([*P.mean(0),am])
print('casas',{k:len(v) for k,v in OUT.items()},dict(q_),'tejados',collections.Counter(e[9] for v in OUT.values() for e in v))
# lo viejo: todo lo del catastro de «ria» se esconde; en «cangas», solo lo que pisa lo nuevo

GS=np.full((H2,W2),np.nan,np.float32)                                      # cota do terreo sen beirarrúas: as que voaban nas costas baixan a el
def cota(ns,M):
    for n in ns:
        for q in T.get(n,[]):
            if abs(np.cross(q[1]-q[0],q[2]-q[0])[1])<.5*np.linalg.norm(np.cross(q[1]-q[0],q[2]-q[0]))+1e-12:continue
            px=(q[:,0]-X0)*R2;pz=(q[:,2]-Z0)*R2;i0,i1=max(0,int(px.min())),min(W2-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H2-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
            if i1<i0 or j1<j0 or abs(d)<1e-7:continue
            I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d;m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=M[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
    return M
cota(('tierra','verde','verde_paseo','roca'),GS);GC=cota(('calzada',),np.full((H2,W2),-9.,np.float32));GC=cv2.dilate(GC,np.ones((5,5),np.uint8));BAJ={'ria':{},'cangas':{}}
for v in T['aceras'].reshape(-1,3):
    if not(X0+.1<v[0]<X1-.1 and Z0+.1<v[2]<Z1-.1):continue
    j,i=int((v[2]-Z0)*R2),int((v[0]-X0)*R2);g_=GS[j,i]
    if not np.isnan(g_) and v[1]-max(g_,GC[j,i])>.008:BAJ['ria' if v[0]<XB else 'cangas'][(round(float(v[0]),3),round(float(v[2]),3))]=round(float(max(g_,GC[j,i]))+.004,3)
print('vértices de beirarrúa que baixan',{k:len(v) for k,v in BAJ.items()})
OCUP=GUA.copy();dE=DTf(GUA);EDJ=mas('edificios','piezas')
def rle(m):
    o=[]
    for f in m.astype(int):c=np.flatnonzero(np.diff(np.r_[-1,f,-1])!=0);o.append([int(v) for a,b in zip(c[:-1],c[1:]) for v in(f[a],b-a)])
    return o
for zo,fn,x0,z0,x1,z1 in(('ria','hio_nucleo.json',X0,Z0,XB,Z1),('cangas','aldan_nucleo.json',XB,-38.,X1,-1.)):
    s=(slice(int((z0-Z0)*R),int((z1-Z0)*R)),slice(int((x0-X0)*R),int((x1-X0)*R)));RA=np.where(TOD[s],3,0).astype(np.uint8) if zo=='ria' else np.zeros(TOD[s].shape,np.uint8)
    if zo=='ria':RA[cv2.dilate(EDJ[s].astype(np.uint8),np.ones((9,9),np.uint8))>0]=3;RA[CA[s]|(AC[s]&(dCA[s]<.09))]=1
    RA[GUA[s]]=2;st=2;RB=RA[::st,::st]
    d={'caja':[x0,z0,x1,z1],'fh':.066,'zona':'mascara','calles':'juego','paleta':'panxon','yt':.02,'ed':OUT[zo],'ca':[],'pz':[],'pisc':[],'pistas':[],'parq':[],'barron':[],'senda':[],'coches':[],'losaAl':[],'baja':[c for (x,z),y in BAJ[zo].items() for c in (x,z,y)],'ras':{'res':R//st,'nx':RB.shape[1],'nz':RB.shape[0],'rle':rle(RB)}}
    t=json.dumps(d,separators=(',',':'));open(os.path.join(RAIZ,fn),'w').write(t);print(fn,len(t)//1024,'KB')
# ---- clases del suelo
mar=~TOD;copa=lim((br<62)|((br<88)&(exg>3)),3);dcasa=dE
are=lim((br>150)&(sat<52)&(dPla<1.3)&((dMar>.07)|(dPla<.25)),3)&~copa;are|=TIE&(dPla<.16+.16*ndi.zoom(np.random.default_rng(6).random((H//40+2,W//40+2)),40,order=1)[:H,:W])&~copa&(dCV>.04)&(dcasa>.05)&(XX<XB)&(br>66);roc=lim(~copa&~are&(exg<14)&(((br>112)&(dcasa>.12)&(dCV>.05))|((dMar<.45)&(dPla>.25)&(br>72))),3)
pra=lim(~copa&~are&~roc&(exg>15)&(br>74)&((dcasa<.55)|(exg>27)),3);tie=lim(~copa&~are&~roc&~pra&(Rr-B>16)&(br>108),3);pav=~copa&((dE<.022)|((dE<.10)&(sat<17)&(br>122)&(exg<7)))&(dMar>.05);mat=~(copa|are|roc|pra|tie|pav)
CL=np.zeros((H,W),np.uint8);CL[mat]=1;CL[pra]=2;CL[tie]=3;CL[roc]=4;CL[are]=5;CL[copa]=6;CL[pav]=7;print('suelo',(np.bincount(CL[TIE].ravel(),minlength=8)/TIE.sum()).round(3))
# ---- lámina del suelo dibujada con colores propios (sRGB), manchas a varias escalas y parcelas
RS=56;WS,HS=int((XB-X0)*RS),int((Z1-Z0)*RS);esc=(WS,HS);corta=lambda m:m[:,:int((XB-X0)*R)]
def ruido(c,s):
    r=np.random.default_rng(s).random((HS//c+3,WS//c+3)).astype(np.float32);return cv2.resize(r,(WS+c*2,HS+c*2),interpolation=cv2.INTER_CUBIC)[c:c+HS,c:c+WS]
n1,n2,n3,n4=ruido(70,1),ruido(22,2),ruido(7,3),ruido(3,4);na=(n1*.35+n2*.3+n3*.2+n4*.15);mz=lambda a,b,t:np.array(a,np.float32)*(1-t[...,None])+np.array(b,np.float32)*t[...,None];g01=lambda a,s=3.2:np.clip((a-.5)*s+.5,0,1)
# parcelas de labradío: cada una con su tono
_,lb=cv2.distanceTransformWithLabels((np.random.default_rng(8).random((HS//2,WS//2))>.0035).astype(np.uint8)*1,cv2.DIST_L1,3,labelType=cv2.DIST_LABEL_PIXEL);pc=np.random.default_rng(9).random(lb.max()+1).astype(np.float32)[cv2.resize(lb.astype(np.float32),esc,interpolation=cv2.INTER_NEAREST).astype(int)]
COL={1:mz((70,82,38),(122,104,62),g01(n2*.5+n3*.5)),2:mz((76,92,44),(114,120,66),g01(na*.55+pc*.45)),3:mz((158,132,94),(190,166,124),g01(na)),4:mz((112,106,94),(168,160,144),g01(n3*.5+n4*.3+n2*.2)),5:mz((214,200,170),(232,221,194),g01(na)),6:mz((74,58,38),(66,76,36),g01(n2*.6+n3*.4)),7:mz((148,142,130),(172,166,152),g01(na))}
IM=np.zeros((HS,WS,3),np.float32);PE=np.zeros((HS,WS),np.float32)
for k,c in COL.items():
    w=cv2.GaussianBlur(cv2.resize(corta(CL==k).astype(np.float32),esc,interpolation=cv2.INTER_AREA),(0,0),1.1);w=np.clip(w*(.75+.5*n4),0,1);IM+=c*w[...,None];PE+=w
IM/=np.maximum(PE,1e-3)[...,None]
# toxo en flor y breixo entre el matorral; liquen en la roca; roca mojada en la orilla; pistas y cunetas
wm=cv2.resize(corta(mat).astype(np.float32),esc,interpolation=cv2.INTER_AREA);f=(wm*ss((n2-.62)/.12)*ss((n4-.45)/.2))[...,None];IM=IM*(1-f*.75)+np.array((196,160,40),np.float32)*f*.75;f=(wm*ss((n1-.58)/.14)*ss((n3-.5)/.2))[...,None];IM=IM*(1-f*.5)+np.array((126,76,92),np.float32)*f*.5
wr=cv2.resize(corta(roc).astype(np.float32),esc,interpolation=cv2.INTER_AREA);f=(wr*ss((n2*.5+n4*.5-.6)/.1))[...,None];IM=IM*(1-f*.4)+np.array((188,158,84),np.float32)*f*.4
dm=cv2.resize(corta(dMar),esc,interpolation=cv2.INTER_AREA);f=(ss((.07+.05*n3-dm)/.05)*(1-cv2.resize(corta(dPla<.12).astype(np.float32),esc)))[...,None];IM=IM*(1-f*.72)+np.array((48,45,38),np.float32)*f*.72
IM*=(.86+.28*n4*.5+.28*n3*.5)[...,None]
for t,l in D['pis']:
    if t<2:cv2.polylines(IM,[np.int32((np.array(l).reshape(-1,2)-[X0,Z0])*RS*16)],False,(176,154,118) if t else (150,130,98),max(1,int(AN_[t]*2.3*RS)),cv2.LINE_AA,4)
cv2.imwrite(os.path.join(RAIZ,'hio_suelo.jpg'),np.clip(IM,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,84]);print('hio_suelo.jpg',WS,HS,os.path.getsize(os.path.join(RAIZ,'hio_suelo.jpg'))//1024,'KB');D['suelo']=[X0,Z0,WS/RS,HS/RS]
# ---- malla del cantil: relieve de roca en la franja de costa (menos playas, puerto y calles) que entra en el agua
RM=16;WM,HM=int((XB-X0)*RM)+1,int((Z1-Z0)*RM)+1;xm,zm=np.meshgrid(X0+np.arange(WM)/RM,Z0+np.arange(HM)/RM);mu=lambda M,r=R:ndi.map_coordinates(M.astype(np.float32),[(zm-Z0)*r-.5,(xm-X0)*r-.5],order=1,mode='nearest')
den=cv2.morphologyEx(TOD.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0;din=mu(cv2.distanceTransform(den.astype(np.uint8),cv2.DIST_L2,5)/R);dou=mu(DTf(den));PU=mas('muelles','muelle_0407','barcos')
lej=ss((mu(dPla)-.10)/.28)*ss((mu(DTf(CA))-.09)/.2)*ss((mu(DTf(PU))-.25)/.3)*ss((mu(dE)-.06)/.12);ix=ndi.distance_transform_edt(~den[::2,::2],return_distances=False,return_indices=True);Gb=ndi.gaussian_filter(G,1.2)[tuple(ix)];y0=mu(Gb,R2)
def rui(c,s):
    r=np.random.default_rng(s).random((int(HM*c)+4,int(WM*c)+4));return ndi.map_coordinates(r,[zm*0+(np.arange(HM)[:,None]*c)+1,xm*0+np.arange(WM)[None]*c+1],order=3,mode='nearest')
cos=1-2*np.abs(rui(.24,11)-.5);cres=(cos**2)*.55+(1-2*np.abs(rui(.5,12)-.5))*.3+rui(1,13)*.25;ro=mu(ndi.gaussian_filter((roc|(dMar<.16)).astype(np.float32),5));oes=ss((-33-xm)/3)*.55+.55                     # a Costa da Vela, máis brava
L=(.016+(cres-.28)*.16*oes*ro)*ss((.95-din)/.55)*lej;L=np.where(din>0,np.maximum(L,.010*ss((.95-din)/.2)*(lej>.02)),0);L[lej<.02]=0
fue=(dou>0)&(dou<.42)&(lej>.25);Y=np.where(dou>0,(y0+.03*ro)*(1-ss(dou/.20))+.10*(cres-.42)*ss(1-dou/.34)*oes-.34*ss(dou/.40),y0+L)
val=((L>.006)&(dou<=0))|fue;va2=ndi.binary_dilation(val&(dou<=0),iterations=2)&(dou<=0);Q=np.where(val,Y,np.where(va2,y0-.03,np.nan));Q16=np.where(np.isnan(Q),-32768,np.round(np.nan_to_num(Q)*8000)).astype('<i2');open(os.path.join(RAIZ,'hio_malla.bin'),'wb').write(Q16.tobytes());D['malla']=[X0,Z0,WM,HM,RM]
print('malla',WM,HM,int((Q16!=-32768).sum()),'celdas',os.path.getsize(os.path.join(RAIZ,'hio_malla.bin'))//1024,'KB')
Lg=cv2.resize(np.where(val&(dou<=0),L,0).astype(np.float32),None,fx=1,fy=1)
def at(x,z):
    y=bil(G,x,z,R2)
    if x<XB:
        i,j=int(round((x-X0)*RM)),int(round((z-Z0)*RM))
        if 0<=i<WM and 0<=j<HM and Q16[j,i]!=-32768 and val[j,i]:y=max(y,Q16[j,i]/8000)
    return y
# ---- espuma: la línea de la rompiente en los cantiles
cs=cv2.findContours(den[:,:int((XB-X0)*R)].astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0];D['espuma']=[]
for c in cs:
    if len(c)<160:continue
    c=c[::8,0]/R+[X0,Z0];cur=[]
    for x,z in np.r_[c,c[:1]]:
        if z>Z0+.1 and x<XB-.1 and en(dPla,x,z)>.3:cur+=[r3(x),r3(z)]
        else:
            if len(cur)>12:D['espuma'].append(cur)
            cur=[]
    if len(cur)>12:D['espuma'].append(cur)
# ---- repartos
def reparte(M,sep,mx,pr=1):
    cd=np.argwhere(M);rng.shuffle(cd);cel={};o=[]
    for j,i in cd:
        if pr<1 and rng.random()>pr:continue
        x,z=X0+(i+rng.random())/R,Z0+(j+rng.random())/R;a,c=int(x/sep),int(z/sep)
        if any(math.hypot(x-u,z-v)<sep for p_ in(a-1,a,a+1) for q__ in(c-1,c,c+1) for u,v in cel.get((p_,q__),())):continue
        cel.setdefault((a,c),[]).append((x,z));o.append((x,z))
        if len(o)>=mx:break
    return o
sub=np.zeros((H,W),bool);sub[::3,::3]=True;ria=XX<XB-.05;base=TIE&ria&(dE>.045)&(dCV>.03)&(dPI>.02)&~HU&(dMar>.05)&(ZZ>Z0+.12);dHU=DTf(HU)
IP=os.path.join(RAIZ,'ria_inst.json');IN=json.load(open(IP));dK=DTf(copa);n0=len(IN['arboles'])
# no cabo e na beira da Costa da Vela non hai árbores: só toxo e breixo
PEL=((XX<-41.2)&(ZZ>-4.6))|((XX<-34)&(ZZ<-1)&(dMar<.95));base_arb=base&~PEL
def vale(a):
    x,z=a[0],a[1]
    if not(X0<x<XB and Z0<z<Z1):return True
    return not en(PEL,x,z) and en(dK,x,z)<.07 and en(dE,x,z)>.05 and en(dPI,x,z)>.03 and en(dHU,x,z)>.03 and en(dCV,x,z)>.03 and not en(PLA,x,z)
IN['arboles']=[a for a in IN['arboles'] if vale(a)];print('árboles del catastro',n0,'->',len(IN['arboles']));n0=len(IN['farolas'])
# las farolas viejas de «ria» se quedan solo a más de 0,7 unas de otras (estaban en fila cada pocos metros)
o=[]
for a in IN['farolas']:
    if all(math.hypot(a[0]-b[0],a[1]-b[1])>.7 for b in o):o.append(a)
IN['farolas']=[];D['fa']=[];gyf,gxf=np.gradient(ndi.gaussian_filter(dCA,4))       # fóra as vellas, gordas e azuis; no seu sitio, báculos finos cara á calzada
for x,z,y in(a[:3] for a in o):
    if en(HU,x,z) or en(GUA,x,z):continue
    j,i=int((z-Z0)*R),int((x-X0)*R);D['fa'].append([r3(x),r3(z),r4(bil(G,x,z,R2)),r3(math.atan2(gyf[j,i],gxf[j,i])+math.pi)])
print('farolas',n0,'->',len(D['fa']))
KAR=cKDTree(np.array([a[:2] for a in IN['arboles']]));D['arb']=[];cost=ss((1.6-dMar)/1.2)
for x,z in reparte(copa&base_arb&sub,.19,11500):
    if KAR.query((x,z))[0]<.12:continue
    co=en(cost,x,z);t=rng.random();pin=en(dPla,x,z)<2.2 or x<-36 or co>.3;e=(1 if t<.90 else 2) if pin else(0 if t<.50 else 1 if t<.84 else 2)   # 0 eucalipto, 1 pino, 2 carballo
    if en(dE,x,z)<.35 and t>.45:e=2
    k=1-.38*co;D['arb'].append([r3(x),r3(z),r4(at(x,z)),e,r3(rng.uniform(.036,.058)),r3([.33,.24,.17][e]*rng.uniform(.75,1.2)*k)])
for x,z in reparte((pra|mat)&base&sub&(dE<.5)&(dE>.06),.34,900,.5):D['arb'].append([r3(x),r3(z),r4(at(x,z)),3,r3(rng.uniform(.020,.034)),r3(rng.uniform(.06,.10))])   # froiteiras
bre=(mat|(pra&(dE>.5))|(copa&PEL))&base&sub&(dE>.2);D['mat']=[[r3(x),r3(z),r4(at(x,z)),r3(.011+.017*rng.random()),int(rng.choice([0,0,1,2,3,3]))] for x,z in reparte(bre&((XX<-35.5)|(ZZ>-3)),.105,7000)+reparte((bre&(XX>=-35.5)&(ZZ<=-3))|(copa&base&sub&(rng.random((H,W))<.12)),.19,5000)]
D['roc']=[[r3(x),r3(z),r4(at(x,z)),r3(.010+.034*rng.random()**2.2),int(rng.integers(0,1000))] for x,z in reparte((roc|(mat&(rng.random((H,W))<.05)))&TIE&ria&(dE>.08)&(dCV>.05)&(dPI>.03)&~HU&(dMar>.02),.115,6500)]
D['dun']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(.008,.016)),int(rng.integers(0,100))] for x,z in reparte((TIE&ria&(dPla<.75)&(dPla>.01)&~copa&(dCV>.03)&(dE>.05)&(dPI>.012)&(are|(dPla<.18))),.038,5200)]
# islotes e pedras ao pé do cantil
an=(~den)&(DTf(den)<.34)&(XX<XB-.1)&(ZZ>Z0+.1)&(dPla>.35)&(DTf(PU)>.5);D['isl']=[[r3(x),r3(z),r3(rng.uniform(.022,.075)*(1 if x<-36 or z>-3 else .62)),r3(rng.random())] for x,z in reparte(an,.17,1500,.35)]
print({k:len(D[k]) for k in('arb','mat','roc','dun','isl','espuma')})
# ---- xardín: muros de pedra, sebes, parras e postes
JA={'v':2,'mascara':[X0,Z0,XB-X0,Z1-Z0],'muros':[],'lindes':[],'arboles':[],'palmeras':[],'arbustos':[],'dique':[],'pav':0,'huerta':.4,'postes':[],'cables':[],'parras':[],'tiposMuro':[0,0,0,0,1,2,3,2]}
base_=np.zeros((H,W),np.int32);KC=[d for d in DAT if d[2]>55 and d[0]<XB-.1]
for k,d in enumerate(KC):base_[int((d[1]-Z0)*R),int((d[0]-X0)*R)]=k+1
_,lbl=cv2.distanceTransformWithLabels((base_==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);mx=np.zeros(lbl.max()+1,np.int32);mx[lbl[base_>0]]=base_[base_>0];due=mx[lbl];due[(dE>.17)|CA|AC|PI|PLA|~TIE|HU|(dCV<.012)]=0;hechos=np.zeros((H,W),np.uint8);pu=[]
for k,d in enumerate(KC):
    a,b=int((d[1]-Z0)*R),int((d[0]-X0)*R);r=int(.45*R);s0,s1=max(0,a-r),max(0,b-r);m=(due[s0:a+r,s1:b+r]==k+1).astype(np.uint8)
    if m.sum()/R/R<.05:continue
    cs=cv2.findContours(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]
    if not cs:continue
    c=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.8,True)[:,0]+[s1,s0];tm=int(rng.choice([0,0,0,0,1,2,3]));sebe=rng.random()<.5
    for p,q in zip(c,np.roll(c,-1,0)):
        Lg_=np.hypot(*(q-p))/R
        if Lg_<.05:continue
        li=np.round(np.linspace(p,q,max(2,int(Lg_*R)))).astype(int);li[:,0]=li[:,0].clip(0,W-1);li[:,1]=li[:,1].clip(0,H-1)
        if(hechos[li[:,1],li[:,0]]>0).mean()>.4 or GUA[li[:,1],li[:,0]].mean()>.05:continue
        (xa,za),(xb,zb)=[(X0+(v[0]+.5)/R,Z0+(v[1]+.5)/R) for v in(p,q)];calle=np.median(np.minimum(dCV,dPI)[li[:,1],li[:,0]])<.06
        if not calle and rng.random()<.4:continue
        cv2.line(hechos,tuple(int(v) for v in p),tuple(int(v) for v in q),1,5);n=max(1,int(Lg_/.11));X_,Z_=np.linspace(xa,xb,n+1),np.linspace(za,zb,n+1)
        if calle:JA['muros'].append([tm]+[v for x,z in zip(X_,Z_) for v in(r3(x),r3(z),r3(at(x,z)))]);pu.append((xa,za,math.atan2(zb-za,xb-xa)))
        else:
            for i in range(n):JA['lindes'].append([int(sebe),r3(X_[i]),r3(Z_[i]),r3(at(X_[i],Z_[i])),r3(X_[i+1]),r3(Z_[i+1]),r3(at(X_[i+1],Z_[i+1]))])
JA['arbustos']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(.009,.016)),int(rng.integers(0,6))] for x,z in reparte(TIE&ria&(dE>.02)&(dE<.14)&(dCV>.02)&(dPI>.02)&~HU,.085,2600,.3)]
JA['palmeras']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(.07,.115))] for x,z in reparte(TIE&ria&(dE>.05)&(dE<.14)&(dCV>.05)&(dPI>.05)&~HU,1.3,90,.4)]
JA['parras']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(0,3.1)),r3(rng.uniform(.045,.065)),r3(rng.uniform(.035,.05))] for x,z in reparte(pra&base&(dE>.09)&(dE<.35)&(dCV>.1)&(dPI>.08),.75,170,.5)]
for x,z,a in pu:
    if all(math.hypot(x-p[0],z-p[1])>.62 for p in JA['postes']) and en(dCA,x,z)>.02:JA['postes'].append([r3(x),r3(z),r4(at(x,z)),r3(a),int(rng.random()<.4)])
ps=JA['postes'];vis=set()
if len(ps)>1:
    KP=cKDTree(np.array([p[:2] for p in ps]))
    for i in range(len(ps)):
        for d,j in zip(*KP.query(ps[i][:2],k=3)):
            if j!=i and d<1.05 and (min(i,j),max(i,j)) not in vis:vis.add((min(i,j),max(i,j)));JA['cables'].append([i,int(j)]);break
print({k:len(v) for k,v in JA.items() if isinstance(v,list)})
# ---- aparcadoiros con coches, bateas e barcos
D['coches'],D['apa']=[],[]
for w in O:
    if w['t'].get('amenity')!='parking' or len(w['p'])<4:continue
    P=Wj(w['p']);c=P.mean(0)
    if not(X0+.2<c[0]<X1-.2 and Z0+.2<c[1]<-.2+Z1) or not en(TIE,*c):continue
    r_=cv2.boxPoints(cv2.minAreaRect(np.float32(P)));e1,e2=r_[1]-r_[0],r_[2]-r_[1];u,v=(e1,e2) if np.hypot(*e1)>np.hypot(*e2) else(e2,e1);l,a=np.hypot(*u),np.hypot(*v)
    if a<.07:continue
    u=u/l;v=v/a;c=r_.mean(0)
    if c[0]<XB:D['apa'].append([r3(t) for p in P for t in p])
    for fi_ in np.arange(-a/2+.04,a/2-.03,.10):
        for s in np.arange(-l/2+.03,l/2-.02,.036):
            x,z=c+u*s+v*fi_
            if rng.random()>.62 or cv2.pointPolygonTest(np.float32(P).reshape(-1,1,2),(float(x),float(z)),False)<0 or en(CA,x,z) or en(dE,x,z)<.04 or not en(TIE,x,z):continue
            D['coches'].append([r3(x),r3(z),r3(-math.atan2(v[1],v[0])),int(rng.integers(0,12))])
AGN=en;D['bat'],D['bar']=[],[]
for w in O:
    if w['t'].get('man_made')!='mussel_raft':continue
    lo_,la_=np.mean(w['p'],0)
    if la_<42.27:continue                                                       # polígonos da ría de Aldán
    x,z=Wj([(lo_,la_)])[0]
    if z<Z0+.6 or x<-30 or en(DTf(den),x,z)<.5 or any(math.hypot(x-b[0],z-b[1])<.50 for b in D['bat']):continue
    D['bat'].append([r3(x),r3(z),r3(.5+rng.normal()*.12)])
ag=~den;dA=DTf(den)
def boia(x0,z0,x1,z1,n,sep,tip):
    k=0
    for x,z in reparte(ag&(dA>.14)&(dA<1.4)&(XX>x0)&(XX<x1)&(ZZ>z0)&(ZZ<z1),sep,n,.02):
        if all(math.hypot(x-b[0],z-b[1])>.3 for b in D['bat']):D['bar'].append([int(rng.choice(tip)),r3(x),r3(z),r3(2.2+rng.normal()*.25),r3(rng.uniform(.85,1.15))])
boia(-13.6,-26.5,-8.4,-22.9,46,.20,[0,0,3,4,4,2]);boia(-13.2,-30,-10.8,-26.5,16,.24,[0,4,4,1]);boia(-36,-9.9,-27,-6.5,20,.55,[2,2,1,0]);boia(-26,-37,-23,-35,6,.4,[0,2]);boia(-19,-25.9,-14,-24.3,10,.3,[0,4,3])
# pantalán de Vilariño: lanchas amarradas ás dúas bandas
D['pan']=[]
for w in O:
    if w['t'].get('man_made')=='pier' and w['t'].get('floating')=='yes' or w['t'].get('name')=='Peirao de Río Esteiro':
        P=Wj(w['p'])
        if len(P)>1 and X0<P[:,0].min() and P[:,0].max()<X1:D['pan'].append([v for p in P for v in(r3(p[0]),r3(p[1]))])
print('coches',len(D['coches']),'bateas',len(D['bat']),'barcos',len(D['bar']),'pantaláns',len(D['pan']))
for k,s in SI.items():
    if s:P=rec(s[0],s[1],s[2],s[3],s[4]);hs=[at(*p) for p in np.r_[P,[[s[0],s[1]]]]];s+=[r4(max(hs)),r4(min(hs))]
D['sitios']=SI
# carteis á entrada dos lugares e destinos (punto de calzada máis próximo)
ci=np.argwhere(CA);KCA=cKDTree(np.c_[X0+(ci[:,1]+.5)/R,Z0+(ci[:,0]+.5)/R]);D['ir']={}
for n,ll in(('hio',LL['hio']),('aldan',LL['aldan']),('donon',LL['caract']),('barra',(-8.84848,42.26333)),('nerga',(-8.8335,42.25702)),('areabrava',(-8.84,42.2905)),('pintens',(-8.8345,42.2845))):
    p=KCA.data[KCA.query(Wj([ll])[0])[1]];D['ir'][n]=[r3(p[0]),r3(p[1])]
print(D['ir'])
def emp(b,F):
    d=len(b).to_bytes(4,'little')+b;w=2048;h=math.ceil(math.ceil(len(d)/3)/w);d=d.ljust(w*h*3,b'\0');ch=lambda t,q:struct.pack('>I',len(q))+t+q+struct.pack('>I',zlib.crc32(t+q))
    open(F,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+d[k*w*3:(k+1)*w*3] for k in range(h)),9))+ch(b'IEND',b''))
t=json.dumps(IN,separators=(',',':'));open(IP,'w').write(t);emp(t.encode(),os.path.join(RAIZ,'ria_inst_json.png'))
for n,d in(('hio_detalle.json',D),('hio_jardin.json',JA)):t=json.dumps(d,separators=(',',':'));open(os.path.join(RAIZ,n),'w').write(t);print(n,len(t)//1024,'KB')
v=(J*.55).astype(np.uint8);v[CA]=(50,50,50);v[PLA]=(170,230,240);v[PI]=(90,140,190);v[GUA]=(60,60,230);v[HU]=(255,0,255)
for a in D['arb']:cv2.circle(v,(int((a[0]-X0)*R),int((a[1]-Z0)*R)),3,(20,120,20),-1)
for m in JA['muros']:cv2.polylines(v,[np.int32((np.array(m[1:]).reshape(-1,3)[:,:2]-[X0,Z0])*R)],False,(255,255,255),1)
for b in D['bat']:cv2.circle(v,(int((b[0]-X0)*R),int((b[1]-Z0)*R)),8,(0,120,255),2)
for b in D['bar']:cv2.circle(v,(int((b[1]-X0)*R),int((b[2]-Z0)*R)),3,(255,255,0),-1)
cv2.imwrite(DT+'/plano.png',v)
