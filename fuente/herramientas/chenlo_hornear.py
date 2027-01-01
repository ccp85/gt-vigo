# Chenlo (chenlo.js): hornea chenlo_jardin.json, chenlo_suelo.png, chenlo_monte.png y chenlo_detalle.json, quita de vincios_inst.json los árboles
# de rejilla que caen donde no hay copas y de galineiro_detalle.json las piedras, matas y pistas que pisan las aldeas.
# uso (DESPUÉS de galineiro_hornear.py): python3 chenlo_hornear.py DIR RAIZ
#  DIR: vincios_tris.json (bouzas_glbtris.mjs), osm_g.json (OpenStreetMap, © colaboradores, ODbL) y orto_chenlo.jpg (PNOA del IGN, lon
#       -8.694..-8.654, lat 42.099..42.137; solo para clasificar el suelo, las copas y los tejados: no va dentro del juego)
# Encaje: chenlo_ajuste.json (TPS): 46 cruces emparejados a mano y luego todos los caminos contra el eje de la calzada (mediana 0,010 u).
import sys,os,json,math,struct,zlib,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/chenlo_ajuste.json'));SR,DS=np.array(A['src']),np.array(A['dst'])
f=RBFInterpolator(SR,DS,kernel='thin_plate_spline',smoothing=A['suave'],degree=1,neighbors=80)
def pl(ll):
    q=np.asarray(ll,float).reshape(-1,2);return np.c_[(q[:,0]-A['lon0'])*111320*math.cos(math.radians(A['lat0'])),-(q[:,1]-A['lat0'])*111195]*.0139
Wj=lambda ll:f(pl(ll))
X0,Z0,X1,Z1,R=101.5,93.5,118.6,111.3,50;W,H=int((X1-X0)*R),int((Z1-Z0)*R)
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
M={}
for z in('vincios',):
    for n,v in json.load(open(f'{DT}/{z}_tris.json')).items():
        q=np.array(v).reshape(-1,9)
        if not len(q):continue
        x,y=q[:,[0,3,6]],q[:,[2,5,8]];M.setdefault(n,[]).append(q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)])
M={k:np.vstack(v) for k,v in M.items()}
# ---- los bloques del catastro del pueblo (sesgados por el encaje) se cambian por casas: aquí fuera, y en el juego los esconde zamans.js
QUI=lambda x,z:(x>101.6)&(x<118.5)&(z>93.6)&(z<111.2)
def centro(q):return q[:,[0,3,6]].mean(1),q[:,[2,5,8]].mean(1)
cx,cz=centro(M['edificios']);k=QUI(cx,cz)
def ras(ms,R=R):
    m=np.zeros((int((Z1-Z0)*R),int((X1-X0)*R)),np.uint8)
    for q in ms:cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*R*16)],1,8,4)
    return m
n,lb,st,ce=cv2.connectedComponentsWithStats(ras(M['edificios'][k],100),connectivity=8)
VIE=[(X0+ce[i][0]/100,Z0+ce[i][1]/100,st[i][4]/1e4) for i in range(1,n) if st[i][4]>25];print('bloques viejos',len(VIE))
M['edificios']=M['edificios'][~k];cx,cz=centro(M['piezas']);M['piezas']=M['piezas'][~QUI(cx,cz)]
CA=ras(np.vstack([M['calzada'],M['puentes']]))>0;AC=ras(M['aceras'])>0;AG=ras(M['agua'])>0;VE=ras(M['verde'])>0;TI=ras(M['tierra'])>0
# ---- alturas del suelo
G=np.full((H,W),np.nan,np.float32)
for nn in('tierra','verde','verde_paseo','aceras','calzada'):
    for q in M.get(nn,np.zeros((0,9))):
        q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
# el relieve nuevo del Galiñeiro, donde lo hay
gm=json.load(open(os.path.join(RAIZ,'galineiro_detalle.json')))['malla'];GQ=np.frombuffer(open(os.path.join(RAIZ,'galineiro_malla.bin'),'rb').read(),'<i2').reshape(gm[3],gm[2])
for j in range(H):
    for i in range(W):
        a,c=int((X0+(i+.5)/R-gm[0])*gm[4]),int((Z0+(j+.5)/R-gm[1])*gm[4])
        if 0<=a<gm[2] and 0<=c<gm[3] and GQ[c,a]!=-32768:G[j,i]=max(G[j,i],GQ[c,a]/4000)
ij=lambda x,z:(min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R))))
at=lambda x,z:float(G[ij(x,z)]);en=lambda m,x,z:bool(m[ij(x,z)])
# ---- ortofoto al mapa del juego (TPS al revés)
L0,B0,L1,B1=-8.694,42.099,-8.654,42.137;OR=cv2.imread(DT+'/orto_chenlo.jpg');oh,ow=OR.shape[:2]
fi=RBFInterpolator(DS,SR,kernel='thin_plate_spline',smoothing=.05,degree=1,neighbors=80);P=8
gx,gz=np.meshgrid(np.arange(0,W*2+P,P),np.arange(0,H*2+P,P));q=fi(np.c_[X0+gx.ravel()/(2*R),Z0+gz.ravel()/(2*R)])/.0139
lon=A['lon0']+q[:,0]/(111320*math.cos(math.radians(A['lat0'])));lat=A['lat0']-q[:,1]/111195
mx=((lon-L0)/(L1-L0)*ow).reshape(gx.shape).astype(np.float32);my=((B1-lat)/(B1-B0)*oh).reshape(gx.shape).astype(np.float32)
XI,YI=np.meshgrid((np.arange(W*2)/P).astype(np.float32),(np.arange(H*2)/P).astype(np.float32))
mx,my=[cv2.remap(m,XI,YI,cv2.INTER_LINEAR) for m in(mx,my)];J=cv2.remap(cv2.GaussianBlur(OR,(3,3),0),mx,my,cv2.INTER_AREA if False else cv2.INTER_LINEAR);cv2.imwrite(DT+'/chn_orto.jpg',J)
J=cv2.resize(J,(W,H),interpolation=cv2.INTER_AREA)
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
# ---- solares de lo que pone zamans.js: sin casas, parcelas ni árboles
def rec(x,z,an,u0,u1,v0,v1):
    c,s=math.cos(an),math.sin(an);return [t for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1)) for t in(x+u*c-v*s,z+u*s+v*c)]
O=json.load(open(DT+'/osm_g.json'))
RO=200;CR=ras(np.vstack([M['calzada'],M['puentes']]),RO)>0;dCR=ndi.distance_transform_edt(~CR)/RO;TOM=CR.copy()
def enT(x,z):
    i,j=int((x-X0)*RO),int((z-Z0)*RO);return TOM[j,i] if 0<=i<TOM.shape[1] and 0<=j<TOM.shape[0] else True
def sitio(x,z,w,d,an=None,rmax=.5,cal=.03,mira=True):
    """el hueco libre de w x d más cercano a (x,z); an: orientación fija o, si no, con la fachada (+v) hacia la calle"""
    gy__,gx__=np.gradient(ndi.gaussian_filter(dCR,8))
    for rr in np.arange(0,rmax,.015):
        for t in np.arange(0,6.28,.015/max(rr,.015)) if rr else (0,):
            a,c=x+rr*math.cos(t),z+rr*math.sin(t);i,j=int((a-X0)*RO),int((c-Z0)*RO)
            if not(0<=i<TOM.shape[1] and 0<=j<TOM.shape[0]):continue
            for A_ in([an] if an is not None else [-math.atan2(-gx__[j,i],-gy__[j,i])]):
                cs,sn=math.cos(A_),math.sin(A_)
                if all(not enT(a+u*cs-v*sn,c+u*sn+v*cs) for u in np.linspace(-w/2-.012,w/2+.012,max(4,int(w/.03))) for v in np.linspace(-d/2-.012,d/2+.012,max(3,int(d/.03)))):
                    cv2.fillPoly(t_:=np.zeros(TOM.shape,np.uint8),[np.int32((np.array([(a+u*cs-v*sn,c+u*sn+v*cs) for u,v in((-w/2-.01,-d/2-.01),(w/2+.01,-d/2-.01),(w/2+.01,d/2+.01),(-w/2-.01,d/2+.01))])-[X0,Z0])*RO)],1);TOM[t_>0]=True
                    return [r3(a),r3(c),r3(A_)]
    print('SIN SITIO',x,z,w,d)
SI={};WN=lambda n:Wj(next(w['p'] for w in O if w['t'].get('name')==n and ('building' in w['t'] or w['t'].get('historic') or w['t'].get('amenity'))))
# cemiterio y, entre él y la carretera, la iglesia con la fachada hacia el Centro Cultural, como en la realidad
SI['cem']=sitio(115.10,101.63,.345,.172,-1.135,.25);SI['ig']=sitio(115.36,101.50,.31,.118,-.93,.3)
cv2.fillPoly(tm_:=np.zeros(TOM.shape,np.uint8),[np.int32((np.array(rec(*SI['ig'],-.17,.33,-.075,.075)).reshape(-1,2)-[X0,Z0])*RO)],1);TOM[tm_>0]=True      # la fachada, despejada
if not SI['ig']:SI['ig']=sitio(115.36,101.50,.27,.10,-.93,.4)
SI['cc']=sitio(115.62,100.98,.24,.10,None,.5);SI['civ']=sitio(114.80,101.66,.20,.10,None,.35)
SI['esc']=sitio(113.06,103.32,.30,.12,None,.6);SI['elm']=sitio(113.45,101.95,.14,.11,None,.5);SI['par']=sitio(115.42,101.08,.20,.10,None,.5)
SI['lav']=sitio(115.36,102.42,.09,.06,None,.4);SI['agra']=sitio(102.72,109.85,.62,.13,-.98,.5);SI['agr2']=sitio(102.95,109.95,.50,.12,-.98,.5)
SI['cv']=sitio(106.43,107.225,.035,.035,None,.3);SI['ce']=sitio(111.63,103.36,.03,.03,None,.3);SI['ca']=sitio(115.2,101.94,.03,.03,None,.4)
SI['fon']=[sitio(*Wj(w['p'][0])[0],.07,.03,None,.35) for w in O if w['t'].get('amenity')=='drinking_water' and len(w['p'])==1 and X0+.4<Wj(w['p'][0])[0][0]<X1-.4 and Z0+.4<Wj(w['p'][0])[0][1]<Z1-.4]
SI['yu']=[]
for _ in range(4000):
    a=np.random.default_rng(_).uniform(-.11,.11,2);x,z=SI['cv'][0]+a[0],SI['cv'][1]+a[1]
    if len(SI['yu'])<5 and .022<math.hypot(*a) and not CR[int((z-Z0)*RO),int((x-X0)*RO)] and dCR[int((z-Z0)*RO),int((x-X0)*RO)]>.008 and all(math.hypot(x-b_[0],z-b_[1])>.026 for b_ in SI['yu']):SI['yu'].append([r3(x),r3(z)])
print(SI)
# ---- adro: lo que queda libre en torno a la iglesia
a_,c_,n_=SI['ig'];ii,jj=np.meshgrid(X0+(np.arange(CR.shape[1])+.5)/RO,Z0+(np.arange(CR.shape[0])+.5)/RO);u_=(ii-a_)*math.cos(n_)+(jj-c_)*math.sin(n_);v_=-(ii-a_)*math.sin(n_)+(jj-c_)*math.cos(n_)
ad=(np.abs(u_)<.235)&(np.abs(v_)<.20)&(dCR>.032);a2_,c2_,n2_=SI['cem'];uc=(ii-a2_)*math.cos(n2_)+(jj-c2_)*math.sin(n2_);vc=-(ii-a2_)*math.sin(n2_)+(jj-c2_)*math.cos(n2_);ad&=~((np.abs(uc)<.178)&(np.abs(vc)<.092))
for k_ in('cc','ca'):
    a3,c3,n3=SI[k_];ad&=~((np.abs((ii-a3)*math.cos(n3)+(jj-c3)*math.sin(n3))<(.14 if k_=='cc' else .025))&(np.abs(-(ii-a3)*math.sin(n3)+(jj-c3)*math.cos(n3))<(.07 if k_=='cc' else .025)))
ad=cv2.morphologyEx(ad.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n,lb,st,ce=cv2.connectedComponentsWithStats(ad);ad=(lb==lb[int((c_-Z0)*RO),int((a_-X0)*RO)]).astype(np.uint8);ad=cv2.erode(ad,np.ones((3,3),np.uint8))
ct=max(cv2.findContours(ad,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len);ct=cv2.approxPolyDP(ct,1.6,True)[:,0];ADR=[[r3(X0+(p[0]+.5)/RO),r3(Z0+(p[1]+.5)/RO)] for p in ct];print('adro',len(ADR),ad.sum()/RO/RO)
HUE=[rec(*SI['cem'],-.18,.18,-.10,.10),rec(*SI['ig'],-.17,.17,-.075,.075),[v for p in ADR for v in p],rec(*SI['cc'],-.14,.14,-.07,.07),rec(*SI['civ'],-.12,.12,-.07,.07),rec(*SI['esc'],-.18,.18,-.09,.10),
     rec(*SI['elm'],-.10,.10,-.08,.08),rec(*SI['par'],-.12,.12,-.07,.07),rec(*SI['lav'],-.06,.06,-.05,.05),rec(*SI['agra'],-.33,.33,-.08,.08),rec(*SI['agr2'],-.27,.27,-.08,.08),
     [114.90,101.55,115.11,101.08,115.33,100.99,115.10,101.45]]+[rec(*SI[k_],-.03,.03,-.03,.03) for k_ in('cv','ce','ca')]+[rec(*q,-.045,.045,-.03,.03) for q in SI['fon'] if q]      # el último polígono: Campo do Cura
den=lambda P,x,z:cv2.pointPolygonTest(np.float32(P).reshape(-1,1,2),(float(x),float(z)),False)>=0
hu=lambda x,z:any(den(P,x,z) for P in HUE)
HU=np.zeros((H,W),np.uint8)
for P_ in HUE:cv2.fillPoly(HU,[np.int32((np.array(P_).reshape(-1,2)-[X0,Z0])*R)],1)
# ---- casas: los tejados de teja de la ortofoto, llevados al juego; junto a la calle, sin pisarla
hsv=cv2.cvtColor(cv2.GaussianBlur(OR,(3,3),0),cv2.COLOR_BGR2HSV);hh,ss,vv=[hsv[:,:,k] for k in range(3)]
T=(((hh<15)|(hh>172))&(ss>40)&(vv>100)).astype(np.uint8);T=cv2.morphologyEx(cv2.morphologyEx(T,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n,lb,st,ce=cv2.connectedComponentsWithStats(T,connectivity=4);mpp=(L1-L0)*111320*math.cos(math.radians(42.152))/ow;CAS=[]
for i in range(1,n):
    a=st[i][4]*mpp*mpp
    if not 45<a<1500:continue
    x,y,w,h,_=st[i];mk=(lb[y:y+h,x:x+w]==i);c,wh,an=cv2.minAreaRect(np.argwhere(mk)[:,::-1].astype(np.float32));
    if st[i][4]/max(1,wh[0]*wh[1])<.45 or min(wh)*mpp<5:continue
    col=OR[y:y+h,x:x+w][mk].mean(0);lo=L0+ce[i][0]/ow*(L1-L0);la=B1-ce[i][1]/oh*(B1-B0);CAS.append((lo,la,max(wh)*mpp,min(wh)*mpp,a,col))
Q=Wj([(c[0],c[1]) for c in CAS]);CAN=[];NAV=[];NOM={'Igrexa de San Xoán de Chenlo','Centro Cultural Chenlo','Antiga Escola de Chenlo','Entidade Local Menor de Chenlo','Muíño da Granxa'}
for w in O:
    b_=w['t'].get('building')
    if not b_ or len(w['p'])<4 or w['t'].get('name') in NOM or b_ in('church','chapel','civic','roof'):continue
    p=np.array(w['p']);c=p[:-1].mean(0);g=Wj(c)[0]
    if not(X0+.35<g[0]<X1-.25 and Z0+.35<g[1]<Z1-.25):continue
    wh=sorted(cv2.minAreaRect(((p-c)*[111320*math.cos(math.radians(A['lat0'])),111195]).astype(np.float32))[1]);pe=b_ in('shed','barn','ruins','greenhouse','garage','hut')
    x_,y_=int((c[0]-L0)/(L1-L0)*ow),int((B1-c[1])/(B1-B0)*oh);col=OR[max(0,y_-3):y_+4,max(0,x_-3):x_+4].reshape(-1,3).mean(0)
    (NAV if wh[1]>26 or b_ in('industrial','warehouse') else CAN).append((g[0],g[1],np.clip(wh[1],5,17)*.0122 if not wh[1]>26 else min(wh[1],60)*.0122,np.clip(wh[0],4,12.5)*.0122 if not wh[1]>26 else min(wh[0],22)*.0122,1,col,pe))
n0=len(CAN);KO=cKDTree(np.array([c[:2] for c in CAN+NAV]))
for i in np.nonzero((Q[:,0]>X0+.4)&(Q[:,0]<X1-.3)&(Q[:,1]>Z0+.4)&(Q[:,1]<Z1-.3))[0]:
    if KO.query(Q[i])[0]>.14:CAN.append((Q[i][0],Q[i][1],np.clip(CAS[i][2],7,17)*.0122,np.clip(CAS[i][3],6,12)*.0122,0,CAS[i][5],CAS[i][4]<75))
print('casas OSM',n0,'naves',len(NAV),'solo ortofoto',len(CAN)-n0)
malo=CA|AC|AG|VE|(HU>0)|~TI;dR=ndi.distance_transform_edt(~CA)/R;OCU=malo.copy();gy_,gx_=np.gradient(ndi.gaussian_filter(dR,2));rng=np.random.default_rng(1936);CS=[]
def huella(x,z,an,w,d,m):
    c,s=math.cos(an),math.sin(an);p=[(x+u*c-v*s,z+u*s+v*c) for u in np.linspace(-w/2-m,w/2+m,6) for v in np.linspace(-d/2-m,d/2+m,5)];return p
def pon(x,z,w,d,fz,col,pe):
    best=None
    for rr in np.arange(0,.46 if fz else .36,.02):
        for t in np.arange(0,6.28,.02/max(rr,.02)*1.1) if rr else (0,):
            a,c=x+rr*math.cos(t),z+rr*math.sin(t)
            if not(X0+.3<a<X1-.2 and Z0+.3<c<Z1-.2):continue
            j,i=ij(a,c)
            if OCU[j,i] or dR[j,i]>.9:continue
            # la fachada (+v) mira a la calle
            an=math.atan2(-gx_[j,i],-gy_[j,i]);an=-an
            p=huella(a,c,an,w,d,.014)
            if any(en(OCU,*k) for k in p):continue
            hs=[at(*k) for k in p]
            if max(hs)-min(hs)>.11:continue
            best=(a,c,an,max(hs),min(hs));break
        if best:break
    if not best:return
    a,c,an,y1,y0=best;cv2.fillPoly(tmp:=np.zeros((H,W),np.uint8),[np.int32((np.array([(a+u*math.cos(an)-v*math.sin(an),c+u*math.sin(an)+v*math.cos(an)) for u,v in((-w/2-.03,-d/2-.03),(w/2+.03,-d/2-.03),(w/2+.03,d/2+.03),(-w/2-.03,d/2+.03))])-[X0,Z0])*R)],1)
    OCU[tmp>0]=True;t=rng.random();ti=(3 if t<.5 else 0) if pe else 0 if t<.34 else 1 if t<.60 else 2 if t<.72 else 3 if t<.80 else 4 if t<.92 else 5;pi=1 if pe or rng.random()<.20 else 2
    CS.append([r3(a),r3(c),r4(y1),r4(y0),r3(an),r3(w),r3(d),pi,ti,int(rng.integers(0,1000)),int(np.clip((col[2]-120)/22,0,4))])
for c in CAN:pon(*c)
D_nav=[]
for x,z,w,d,fz,col,pe in NAV:
    n1=len(CS);pon(x,z,w,d,1,col,True)
    if len(CS)>n1:D_nav.append(CS.pop())
print('casas',len(CS),'de',len(CAN),'naves',len(D_nav))
# sus huellas cuentan como edificios para las parcelas y los muros
E=[]
for c in CS+D_nav+[[*SI[k_][:2],0,0,SI[k_][2],w_,d_] for k_,w_,d_ in(('ig',.31,.118),('cc',.24,.10),('civ',.2,.1),('esc',.3,.12),('elm',.14,.11),('agra',.62,.13),('agr2',.5,.12))]:
    x,z,y1,y0,an,w,d=c[:7];p=[(x+u*math.cos(an)-v*math.sin(an),c[2],z+u*math.sin(an)+v*math.cos(an)) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))];E+=[[*p[0],*p[1],*p[2]],[*p[0],*p[2],*p[3]]]
M['edificios']=np.vstack([M['edificios'],np.array(E)])
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/chn_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/chn_tris.json','pre':DT+'/chn_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/chn_cls.npy')[:H,:W];dE=ndi.distance_transform_edt(C!=8)/R
# ---- clases del suelo
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
copa=(exg>2)&(br<84)|(br<58);ces=(exg>11)&~copa&(dE<.45);pav=~copa&(dE<.16)&(((sat<30)&(br>92))|(dE<.024));ces=lim(ces,3);pav=lim(pav,3)&~ces;pra=~ces&~pav
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(np.minimum(ZZ-Z0,Z1-ZZ),np.minimum(XX-X0,X1-XX))<nz*.5
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/chn_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'chenlo','tris':DT+'/chn_tris.json','pre':DT+'/chn_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/chn_clases.png','nave':.3,'pav':1,
 'fuera':'(ZZ>110.9)|(ZZ<93.9)|(XX<101.9)|(XX>118.2)','prob':.06,'pmonte':0,'postes':.55,'madera':.55,'parras':.24,'huerta':.40,'tiposMuro':[0,0,0,0,1,3,2,3]})],check=True)
# ---- donde la tierra vieja asoma entre el monte o junto a una casa no hay clase: prado, para que no quede a la vista su color crema
SP=os.path.join(RAIZ,'chenlo_suelo.png');sp=cv2.imread(SP);fs=cv2.resize(fu.astype(np.uint8),(sp.shape[1],sp.shape[0]),interpolation=cv2.INTER_NEAREST)>0
hue_=(sp.max(2)<150)&~fs;sp[hue_]=(0,255,0);cv2.imwrite(SP,sp,[int(cv2.IMWRITE_PNG_COMPRESSION),9])
# ---- suelo del monte (la malla «verde»): claros y canteira, prado, toxo; lo demás, pinocha y fento
roc=~copa&(br>128)&(exg<14);her=~copa&~roc&(exg>16);tox=~copa&~roc&~her;roc,her=lim(roc,2),lim(her,2)
baja=lambda m:ndi.gaussian_filter(m.astype(np.float32),.9)[:H//2*2,:W//2*2].reshape(H//2,2,W//2,2).mean((1,3))
cv2.imwrite(os.path.join(RAIZ,'chenlo_monte.png'),np.clip(np.dstack([baja(roc),baja(her),baja(tox)])*255+.5,0,255).astype(np.uint8),[int(cv2.IMWRITE_PNG_COMPRESSION),9])
D={'v':1,'mascara':[X0,Z0,(W//2*2)/R,(H//2*2)/R],'cas':CS,'nav':D_nav,'sitios':SI,'adro':ADR};print('monte roca %.2f prado %.2f toxo %.2f'%(roc[VE].mean(),her[VE].mean(),tox[VE].mean()))
# ---- el jardín, sin lo que pisa los solares ni las casas
JP=os.path.join(RAIZ,'chenlo_jardin.json');Q=json.load(open(JP))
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
Q['muros']=[q for L in Q['muros'] for q in corta(L)];Q['lindes']=[q for q in Q['lindes'] if not hu(q[1],q[2]) and not hu(q[4],q[5])]
# ---- sendeiros y pistas del monte
D['pis']=[];PI=np.zeros((H,W),np.uint8)
for w in sorted(O,key=lambda w:0 if w['t'].get('highway')=='track' else 1):
    h_=w['t'].get('highway')
    if h_ not in('track','path','footway') or len(w['p'])<2:continue
    P=Wj(w['p'])
    if P[:,0].max()<X0+.5 or P[:,0].min()>X1-.2 or P[:,1].max()<Z0+1 or P[:,1].min()>Z1-.6:continue
    q=[P[0]]
    for a,e in zip(P,P[1:]):
        m=max(1,int(np.hypot(*(e-a))/.05));q+=[a+(e-a)*k/m for k in range(1,m+1)]
    cur=[];nue=PI.copy()
    def cierra():
        L=sum(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(cur,cur[1:]))
        if len(cur)>=5 and L>.6:D['pis'].append([1 if h_=='track' else 0,[v for p in cur for v in(r3(p[0]),r3(p[1]))]]);cv2.polylines(nue,[np.int32([[(p[0]-X0)*R,(p[1]-Z0)*R] for p in cur])],False,1,5)
    for p in q:
        if X0+.1<p[0]<X1-.1 and Z0+.1<p[1]<Z1-.1 and not en(CA,*p) and not en(AC,*p) and not en(AG,*p) and C[ij(*p)]!=8 and not en(PI,*p) and not hu(*p):cur.append(p)
        else:cierra();cur=[]
    cierra();PI=nue
print('sendeiros',len(D['pis']))
PI=np.zeros((H,W),np.uint8)
for _,L in D['pis']:cv2.polylines(PI,[np.int32((np.array(L).reshape(-1,2)-[X0,Z0])*R)],False,1,2)
dP=ndi.distance_transform_edt(PI==0)/R;dC=ndi.distance_transform_edt(~(CA|AC))/R;dA=ndi.distance_transform_edt(~AG)/R
# ---- árboles donde hay copas
IP=os.path.join(RAIZ,'vincios_inst.json');IN=json.load(open(IP));dK=ndi.distance_transform_edt(~copa)/R;o=[];n0=len(IN['arboles'])
for a in IN['arboles']:
    if X0+.1<a[0]<X1-.1 and Z0+.1<a[1]<Z1-.1:
        k_=ij(a[0],a[1])
        if (dK[k_]>.07 and not fu[k_]) or dE[k_]<.05 or dP[k_]<.03 or HU[k_]:continue
    o.append(a)
IN['arboles']=o;print('árboles del catastro quitados',n0-len(o))
# las farolas viejas, gordas y azules, dejan sitio a las del módulo
n0=len(IN['farolas']);IN['farolas']=[a for a in IN['farolas'] if not(X0+.3<a[0]<X1-.2 and Z0+.3<a[1]<Z1-.3)];print('farolas viejas quitadas',n0-len(IN['farolas']))
def emp(b,F):
    d=len(b).to_bytes(4,'little')+b;w=2048;h=math.ceil(math.ceil(len(d)/3)/w);d=d.ljust(w*h*3,b'\0');ch=lambda t,q:struct.pack('>I',len(q))+t+q+struct.pack('>I',zlib.crc32(t+q))
    open(F,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+d[k*w*3:(k+1)*w*3] for k in range(h)),9))+ch(b'IEND',b''))
t_=json.dumps(IN,separators=(',',':'));open(IP,'w').write(t_);emp(t_.encode(),os.path.join(RAIZ,'vincios_inst_json.png'))
# ---- del Galiñeiro, fuera lo que pisa las aldeas (sus pistas de aquí se rehacen con este encaje)
GP=os.path.join(RAIZ,'galineiro_detalle.json');GD=json.load(open(GP));dT=ndi.distance_transform_edt(~TI)/R
def pisa(a):
    if not(X0<a[0]<X1 and Z0<a[1]<Z1):return False
    k_=ij(a[0],a[1]);return bool(dT[k_]<.05 or dE[k_]<.07 or dP[k_]<.035 or HU[k_] or dC[k_]<.04)
for k_ in('roc','mat','arb','cab'):n0=len(GD[k_]);GD[k_]=[a for a in GD[k_] if not pisa(a)];print('galiñeiro',k_,n0,'->',len(GD[k_]))
q_=[]
for t_,l_ in GD['pis']:
    c_=[]
    for a_ in list(zip(l_[::2],l_[1::2]))+[None]:
        if a_ and not(X0+.1<a_[0] and Z0+.1<a_[1]<Z1-.1):c_+=a_
        else:
            if len(c_)>=10:q_.append([t_,c_])
            c_=[]
GD['pis']=q_;open(GP,'w').write(json.dumps(GD,separators=(',',':')))
YA=[a[:2] for a in IN['arboles']+GD['arb'] if X0<a[0]<X1 and Z0<a[1]<Z1]
KY=cKDTree(np.array(YA));print('ya había',len(YA));rng=np.random.default_rng(5)
def reparte(M,sep,pr,mx):
    cd=np.argwhere(M);rng.shuffle(cd);cel={};o=[]
    for j,i in cd:
        if rng.random()>pr:continue
        x,z=X0+(i+rng.random())/R,Z0+(j+rng.random())/R;a,c=int(x/sep),int(z/sep)
        if any(math.hypot(x-u,z-v)<sep for p in(a-1,a,a+1) for q in(c-1,c,c+1) for u,v in cel.get((p,q),())):continue
        cel.setdefault((a,c),[]).append((x,z));o.append((x,z))
        if len(o)>=mx:break
    return o
base=(dE>.045)&(dC>.03)&(dP>.03)&(dA>.03)&(HU==0)&~fu;cop=lim(copa,3)&base;arb=[]
for x,z in reparte(cop&(TI|VE),.125,1,4200):
    if KY.query((x,z))[0]<.085:continue
    mon=en(VE,x,z);t=rng.random();e=(0 if t<.52 else 1 if t<.80 else 2) if mon else(0 if t<.16 else 1 if t<.34 else 2 if t<.86 else 4)
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(rng.uniform(.034,.056)),r3([.35,.27,.18,.11,.17][e]*rng.uniform(.75,1.2))])
for x,z in reparte((dE>.05)&(dE<.4)&TI&base,.30,.5,260):arb.append([r3(x),r3(z),r4(at(x,z)),3,r3(rng.uniform(.022,.034)),r3(rng.uniform(.07,.11))])   # froiteiras
D['arb']=arb;print('árboles',len(arb))
# matas: toxo, fento e silvas en los bordes y en el monte
D['mat']=[[r3(x),r3(z),r4(at(x,z)),r3(.010+.013*rng.random()),int(rng.choice([0,0,1,1,2,3]))] for x,z in reparte(((VE&(tox|(rng.random((H,W))<.12)))|(TI&(dE>.25)&(rng.random((H,W))<.06)))&base,.085,.8,4200)]
# ---- ribeira del embalse: ameneiros y salgueiros pegados al agua, y rocas
co=(dA>.02)&(dA<.10)&~CA&~AC&(HU==0)&~fu&(dP>.02)&(dE>.05);D['rib']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(.030,.046)),r3(rng.uniform(.10,.17))] for x,z in reparte(co,.16,.9,420) if KY.query((x,z))[0]>.06]
ori=(dA>.0)&(dA<.045)&~CA&~AC;D['pen']=[[r3(x),r3(z),r4(at(x,z)),r3(.006+.013*rng.random()**2)] for x,z in reparte(ori,.055,.9,900)]
# ---- farolas, contenedores y paradas
ER=ras(M['edificios'],RO)>0
def enR(m,x,z):
    i,j=int((x-X0)*RO),int((z-Z0)*RO);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and bool(m[j,i])
def borde(p,n,mx=.45):
    o=0
    while o<mx and enR(CR,*(p+n*o)):o+=.004
    return o
CAL={'Estrada Mosende - Morgadáns':.55,'Acceso a Chenlo':.5,'Camiño ás Abas':.55,'Camiño á Quinta e Parada':.55,'Camiño da Escusa ao Toxal':.55,'Camiño da Ladeira a Vilar':.55,'Camiño á Ladeira':.55,'Camiño de Canadelo ás Filgueiras':.55,'Camiño das Abas a Canadelo':.55}
D['fa'],D['co'],D['bus']=[],[],[];pue=[]
def sinvol(p,t):return not any(enR(CR,*(p+t*d)) for d in(-.03,.03))
for w in O:
    sep=CAL.get(w['t'].get('name'))
    if not sep or not w['t'].get('highway') or len(w['p'])<2:continue
    P=Wj(w['p']);sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)]
    for s in np.arange(.1,ac[-1],.05):
        k=min(len(sg)-1,max(0,np.searchsorted(ac,s)-1))
        if sg[k]<1e-6:continue
        t=(P[k+1]-P[k])/sg[k];p=P[k]+t*(s-ac[k])
        if not(X0+.3<p[0]<X1-.2 and Z0+.3<p[1]<Z1-.3) or not enR(CR,*p):continue
        for lado in(1,-1):
            n=np.array([t[1],-t[0]])*lado;o=borde(p,n);q=p+n*(o+.012)
            if o>=.44 or enR(CR,*q) or enR(ER,*q) or hu(*q) or not sinvol(q,t):continue
            if pue and min(math.hypot(q[0]-a,q[1]-c) for a,c in pue)<sep:continue
            pue.append(tuple(q));an=math.atan2(-n[1],n[0]);(D['co'] if len(pue)%8==5 else D['fa']).append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an if len(pue)%8==5 else an+math.pi)]);break
D['car']=[]      # carteis de entrada
for w in O:
    if w['t'].get('name')!='Estrada Mosende - Morgadáns' or len(w['p'])<2 or w['t'].get('highway')=='bus_stop':continue
    P=Wj(w['p'])
    for a,e in zip(P,P[1:]):
        L=np.hypot(*(e-a))
        for k in range(int(L/.05)):
            p=a+(e-a)*k*.05/L;t=(e-a)/L
            for xo in(106.6,116.9):
                if abs(p[0]-xo)<.05 and not any(abs(c[4]-xo)<.1 for c in D['car']):
                    sg=1 if xo<110 else -1;t2=t*(1 if t[0]*sg>0 else -1);n=np.array([-t2[1],t2[0]]);o=borde(p,n);q=p+n*(o+.02)   # a la dereita, segundo se entra
                    if o<.44 and not enR(CR,*q):D['car'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(-t2[1],-t2[0])),xo])
D['car']=[c[:4] for c in D['car']];print('carteis',D['car'])
VIA=[Wj(w['p']) for w in O if w['t'].get('name') in CAL and w['t'].get('highway') not in('bus_stop',None) and len(w['p'])>1]
for w in O:
    if w['t'].get('highway')!='bus_stop' or len(w['p'])!=1:continue
    c=Wj(w['p'])[0]
    if not(X0+.3<c[0]<X1-.3 and Z0+.3<c[1]<Z1-.3):continue
    best=None
    for P in VIA:
        for a,e in zip(P,P[1:]):
            d=e-a;L=np.hypot(*d)
            if L<1e-6:continue
            u=np.clip(((c-a)@d)/L/L,0,1);m=a+d*u;h_=np.hypot(*(m-c))
            if best is None or h_<best[0]:best=(h_,m,d/L)
    h_,m,t=best
    if h_>.4:continue
    n=np.array([t[1],-t[0]]);n=n if (c-m)@n>0 else -n;hecho=False
    for s in(1,-1):
        for dd in(0,.06,-.06,.12,-.12,.18,-.18,.25,-.25):
            p=m+t*dd;o=borde(p,n*s);q=p+n*s*(o+.022)
            if o<.44 and not hu(*q) and not any(enR(CR,*(q+t*a+n*s*b_)) or enR(ER,*(q+t*a+n*s*b_)) for a in(-.034,0,.034) for b_ in(-.012,.012)) and all(math.hypot(q[0]-a[0],q[1]-a[1])>.45 for a in D['bus']):
                D['bus'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(n[1]*s,n[0]*s)),w['t'].get('name','')]);hecho=True;break
        if hecho:break
lej=lambda x,z:all(math.hypot(x-a[0],z-a[1])>.07 for a in D['bus'])
for k in('fa','co'):D[k]=[a for a in D[k] if lej(a[0],a[1])]
print('farolas',len(D['fa']),'contenedores',len(D['co']),'paradas',[b[4] for b in D['bus']])
# ---- hórreos
dS=ndi.distance_transform_edt(~np.isin(C,[6,7]))/R;gy,gx=np.gradient(ndi.gaussian_filter(dE,1.5));D['hor']=[];AA=cKDTree(np.array([a[:2] for a in arb+Q['arboles']+Q['parras']]))
cd=np.argwhere((C==1)&(dE>.04)&(dE<.13)&(dS>.05)&(HU==0)&~fu);rng.shuffle(cd)
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R
    if AA.query((x,z))[0]<.03 or any(math.hypot(x-a[0],z-a[1])<.7 for a in D['hor']) or any(C[min(H-1,j+dj),min(W-1,i+di)]!=1 for di in(-2,0,2) for dj in(-2,0,2)):continue
    D['hor'].append([r3(x),r3(z),r4(at(x,z)),r3(math.atan2(gy[j,i],gx[j,i])+math.pi/2),int(rng.integers(0,3))])
    if len(D['hor'])>=40:break
print('hórreos',len(D['hor']))
# ---- muíños do río de Zamáns, aguas abajo y arriba del embalse, pegados al agua
D['mui']=[]
for mx_,mz_ in((116.5,106.6),(113.3,107.6),(111.0,109.4)):
    cdx=np.argwhere((dA>.05)&(dA<.085)&~CA&~AC&(np.hypot(XX-mx_,ZZ-mz_)<.5)&(dE>.1))
    if not len(cdx):continue
    j,i=min(cdx,key=lambda c:math.hypot(X0+c[1]/R-mx_,Z0+c[0]/R-mz_));gy2,gx2=np.gradient(ndi.gaussian_filter(dA,2));D['mui'].append([r3(X0+(i+.5)/R),r3(Z0+(j+.5)/R),r4(float(G[j,i])),r3(math.atan2(gy2[j,i],gx2[j,i]))])
LM=lambda a:all(math.hypot(a[0]-m[0],a[1]-m[1])>.09 for m in D['mui'])
for k in('arb','mat','rib'):D[k]=[a for a in D[k] if LM(a)]
# ---- jardín y detalle
open(JP,'w').write(json.dumps(Q,separators=(',',':')));s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'chenlo_detalle.json'),'w').write(s)
print('detalle',len(s)//1024,'KB jardín',os.path.getsize(JP)//1024,'KB',{k:len(v) for k,v in Q.items() if isinstance(v,list)},{k:len(v) for k,v in D.items() if isinstance(v,list)})
# vista previa
pv=np.array([(120,60,20),(150,200,220),(80,150,90),(120,120,120),(200,220,240),(150,150,150),(165,165,165),(60,60,65),(60,60,220)],np.uint8)[C];S1=C==1;pv[ces&S1]=(90,190,110);pv[pav&S1]=(190,190,185);pv[pra&S1]=(110,160,150);pv[PI>0]=(90,130,190)
pv=cv2.resize(pv,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)
for a in arb:cv2.circle(pv,(int((a[0]-X0)*100),int((a[1]-Z0)*100)),2,(20,80,20),-1)
for P_ in HUE:cv2.polylines(pv,[np.int32((np.array(P_).reshape(-1,2)-[X0,Z0])*100)],True,(0,255,255),2)
for L in Q['muros']:cv2.polylines(pv,[np.int32((np.array(L[1:]).reshape(-1,3)[:,:2]-[X0,Z0])*100)],False,(255,0,255),1)
for b_ in D['bus']:cv2.circle(pv,(int((b_[0]-X0)*100),int((b_[1]-Z0)*100)),6,(0,255,0),2)
for k_,q in SI.items():
    for v_ in(q if k_ in('fon','yu') else [q]):
        if v_:cv2.putText(pv,k_,(int((v_[0]-X0)*100),int((v_[1]-Z0)*100)),0,.5,(0,0,255),2)
for b_ in D['mui']:cv2.circle(pv,(int((b_[0]-X0)*100),int((b_[1]-Z0)*100)),8,(255,255,0),2)
cv2.imwrite(DT+'/chn_prev.png',pv)
