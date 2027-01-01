# Zamáns (zamans.js): hornea zamans_jardin.json, zamans_suelo.png, zamans_monte.png y zamans_detalle.json.
# uso: python3 zamans_hornear.py DIR RAIZ
#  DIR: sur_tris.json, vincios_tris.json y este_tris.json (bouzas_glbtris.mjs con todas las mallas), osm.json ([{id,t:{tags},p:[[lon,lat],...]}]
#       de OpenStreetMap, © colaboradores, ODbL) y orto.jpg (PNOA del IGN, lon -8.722..-8.668, lat 42.132..42.172; solo para clasificar el
#       suelo, las copas y los tejados: no va dentro del juego)
# Encaje: zamans_ajuste.json (TPS). El mapa del juego está aquí aplastado (1 u son 125-200 m reales) y muy inclinado: se ajustó con las calles del
# mismo nombre (vigo_calles.json), la orilla del embalse y, al final, todas las calles de OSM contra el eje de la calzada. Caen a ~0,008 u.
import sys,os,json,math,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/zamans_ajuste.json'));SR,DS=np.array(A['src']),np.array(A['dst'])
f=RBFInterpolator(SR,DS,kernel='thin_plate_spline',smoothing=A['suave'],degree=1,neighbors=80)
def pl(ll):
    q=np.asarray(ll,float).reshape(-1,2);return np.c_[(q[:,0]-A['lon0'])*111320*math.cos(math.radians(A['lat0'])),-(q[:,1]-A['lat0'])*111195]*.0139
Wj=lambda ll:f(pl(ll))
X0,Z0,X1,Z1,R=102.9,69.5,118.0,84.6,50;W,H=int((X1-X0)*R),int((Z1-Z0)*R)
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
M={}
for z in('sur','vincios'):
    for n,v in json.load(open(f'{DT}/{z}_tris.json')).items():
        q=np.array(v).reshape(-1,9)
        if not len(q):continue
        x,y=q[:,[0,3,6]],q[:,[2,5,8]];M.setdefault(n,[]).append(q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)])
M={k:np.vstack(v) for k,v in M.items()}
# ---- los bloques del catastro del pueblo (sesgados por el encaje) se cambian por casas: aquí fuera, y en el juego los esconde zamans.js
QUI=lambda x,z:(x>107.6)&(z>69.95)&(z<84.6)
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
ij=lambda x,z:(min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R))))
at=lambda x,z:float(G[ij(x,z)]);en=lambda m,x,z:bool(m[ij(x,z)])
# ---- ortofoto al mapa del juego (TPS al revés)
L0,B0,L1,B1=-8.722,42.132,-8.668,42.172;OR=cv2.imread(DT+'/orto.jpg');oh,ow=OR.shape[:2]
fi=RBFInterpolator(DS,SR,kernel='thin_plate_spline',smoothing=.05,degree=1,neighbors=80);P=8
gx,gz=np.meshgrid(np.arange(0,W*2+P,P),np.arange(0,H*2+P,P));q=fi(np.c_[X0+gx.ravel()/(2*R),Z0+gz.ravel()/(2*R)])/.0139
lon=A['lon0']+q[:,0]/(111320*math.cos(math.radians(A['lat0'])));lat=A['lat0']-q[:,1]/111195
mx=((lon-L0)/(L1-L0)*ow).reshape(gx.shape).astype(np.float32);my=((B1-lat)/(B1-B0)*oh).reshape(gx.shape).astype(np.float32)
XI,YI=np.meshgrid((np.arange(W*2)/P).astype(np.float32),(np.arange(H*2)/P).astype(np.float32))
mx,my=[cv2.remap(m,XI,YI,cv2.INTER_LINEAR) for m in(mx,my)];J=cv2.remap(cv2.GaussianBlur(OR,(3,3),0),mx,my,cv2.INTER_AREA if False else cv2.INTER_LINEAR);cv2.imwrite(DT+'/zmn_orto.jpg',J)
J=cv2.resize(J,(W,H),interpolation=cv2.INTER_AREA)
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
# ---- solares de lo que pone zamans.js: sin casas, parcelas ni árboles
def rec(x,z,an,u0,u1,v0,v1):
    c,s=math.cos(an),math.sin(an);return [t for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1)) for t in(x+u*c-v*s,z+u*s+v*c)]
HUE=[[114.58,74.18,114.79,73.955,115.04,73.80,115.16,73.69,115.27,73.58,115.40,73.58,115.40,73.74,115.25,73.93,114.97,74.03,114.80,74.10], # igrexa e adro
     rec(114.38,73.26,-.70,-.19,.19,-.10,.10),                                                                  # cemiterio
     [116.60,70.98,116.66,70.84,116.94,70.82,116.98,70.90,116.96,71.02,116.60,71.04],                         # centro cultural
     [117.18,70.47,117.38,70.59,117.14,70.79,116.96,70.66],                                                    # pista
     rec(114.95,74.52,-.55,-.17,.15,-.11,.10),                                                                 # cafetería da praza
     rec(114.66,74.42,-.55,-.11,.11,-.07,.07),                                                                 # praza da Aldea: xardineira e cruceiro
     rec(108.86,78.62,-1.2,-.13,.13,-.07,.07),                                                                 # parque infantil
     [104.50,77.60,104.95,77.70,104.90,78.9,104.5,78.9]]                                                       # presa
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
    if not 45<a<700:continue
    x,y,w,h,_=st[i];mk=(lb[y:y+h,x:x+w]==i);c,wh,an=cv2.minAreaRect(np.argwhere(mk)[:,::-1].astype(np.float32));
    if st[i][4]/max(1,wh[0]*wh[1])<.45 or min(wh)*mpp<5:continue
    col=OR[y:y+h,x:x+w][mk].mean(0);lo=L0+ce[i][0]/ow*(L1-L0);la=B1-ce[i][1]/oh*(B1-B0);CAS.append((lo,la,max(wh)*mpp,min(wh)*mpp,a,col))
Q=Wj([(c[0],c[1]) for c in CAS]);ok=(Q[:,0]>107.8)&(Q[:,0]<117.9)&(Q[:,1]>70.0)&(Q[:,1]<84.3);print('tejados',len(CAS),'dentro',ok.sum())
CAN=[(x,z,.145,.11,1,(60,90,170)) for x,z,a in VIE]+[(Q[i][0],Q[i][1],np.clip(CAS[i][2],8,17)*.0122,np.clip(CAS[i][3],7,12)*.0122,0,CAS[i][5]) for i in np.nonzero(ok)[0]]
malo=CA|AC|AG|VE|(HU>0)|~TI;dR=ndi.distance_transform_edt(~CA)/R;OCU=malo.copy();gy_,gx_=np.gradient(ndi.gaussian_filter(dR,2));rng=np.random.default_rng(1936);CS=[]
def huella(x,z,an,w,d,m):
    c,s=math.cos(an),math.sin(an);p=[(x+u*c-v*s,z+u*s+v*c) for u in np.linspace(-w/2-m,w/2+m,6) for v in np.linspace(-d/2-m,d/2+m,5)];return p
def pon(x,z,w,d,fz,col):
    best=None
    for rr in np.arange(0,.46 if fz else .36,.02):
        for t in np.arange(0,6.28,.02/max(rr,.02)*1.1) if rr else (0,):
            a,c=x+rr*math.cos(t),z+rr*math.sin(t)
            if not(X0+.3<a<117.86 and 70<c<84.3):continue
            j,i=ij(a,c)
            if OCU[j,i] or dR[j,i]>.9:continue
            # la fachada (+v) mira a la calle
            an=math.atan2(-gx_[j,i],-gy_[j,i]);an=-an
            p=huella(a,c,an,w,d,.014)
            if any(en(OCU,*k) for k in p):continue
            hs=[at(*k) for k in p]
            if max(hs)-min(hs)>.085:continue
            best=(a,c,an,max(hs),min(hs));break
        if best:break
    if not best:return
    a,c,an,y1,y0=best;cv2.fillPoly(tmp:=np.zeros((H,W),np.uint8),[np.int32((np.array([(a+u*math.cos(an)-v*math.sin(an),c+u*math.sin(an)+v*math.cos(an)) for u,v in((-w/2-.03,-d/2-.03),(w/2+.03,-d/2-.03),(w/2+.03,d/2+.03),(-w/2-.03,d/2+.03))])-[X0,Z0])*R)],1)
    OCU[tmp>0]=True;t=rng.random();ti=0 if t<.30 else 1 if t<.56 else 2 if t<.70 else 3 if t<.80 else 4 if t<.90 else 5;pi=1 if rng.random()<.22 else 2
    CS.append([r3(a),r3(c),r4(y1),r4(y0),r3(an),r3(w),r3(d),pi,ti,int(rng.integers(0,1000)),int(np.clip((col[2]-120)/22,0,4))])
for c in CAN:pon(*c)
print('casas',len(CS))
# sus huellas cuentan como edificios para las parcelas y los muros
E=[]
for c in CS:
    x,z,y1,y0,an,w,d=c[:7];p=[(x+u*math.cos(an)-v*math.sin(an),c[2],z+u*math.sin(an)+v*math.cos(an)) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))];E+=[[*p[0],*p[1],*p[2]],[*p[0],*p[2],*p[3]]]
M['edificios']=np.vstack([M['edificios'],np.array(E)])
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/zmn_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/zmn_tris.json','pre':DT+'/zmn_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/zmn_cls.npy')[:H,:W];dE=ndi.distance_transform_edt(C!=8)/R
# ---- clases del suelo
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
copa=(exg>2)&(br<84)|(br<58);ces=(exg>11)&~copa&(dE<.45);pav=~copa&(dE<.16)&(((sat<30)&(br>92))|(dE<.024));ces=lim(ces,3);pav=lim(pav,3)&~ces;pra=~ces&~pav
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(np.minimum(ZZ-Z0,Z1-ZZ),XX-X0)<nz*.8
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/zmn_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255)
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({'zona':'zamans','tris':DT+'/zmn_tris.json','pre':DT+'/zmn_','rect':[X0,X1,Z0,Z1],'out':RAIZ,'clases':DT+'/zmn_clases.png','nave':.3,'pav':1,
 'fuera':'(ZZ>84.2)|(ZZ<69.9)|(XX<103.3)','prob':.05,'pmonte':0,'postes':.55,'madera':.55,'parras':.16,'huerta':.40,'tiposMuro':[0,0,0,0,1,3,2,3]})],check=True)
# ---- suelo del monte (la malla «verde»): claros y canteira, prado, toxo; lo demás, pinocha y fento
roc=~copa&(br>128)&(exg<14);her=~copa&~roc&(exg>16);tox=~copa&~roc&~her;roc,her=lim(roc,2),lim(her,2)
baja=lambda m:ndi.gaussian_filter(m.astype(np.float32),.9)[:H//2*2,:W//2*2].reshape(H//2,2,W//2,2).mean((1,3))
cv2.imwrite(os.path.join(RAIZ,'zamans_monte.png'),np.clip(np.dstack([baja(roc),baja(her),baja(tox)])*255+.5,0,255).astype(np.uint8),[int(cv2.IMWRITE_PNG_COMPRESSION),9])
D={'v':1,'mascara':[X0,Z0,(W//2*2)/R,(H//2*2)/R],'cas':CS};print('monte roca %.2f prado %.2f toxo %.2f'%(roc[VE].mean(),her[VE].mean(),tox[VE].mean()))
# ---- el jardín, sin lo que pisa los solares ni las casas
JP=os.path.join(RAIZ,'zamans_jardin.json');Q=json.load(open(JP))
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
# ---- sendeiros (PR-G 1 y pistas del monte)
O=json.load(open(DT+'/osm.json'));D['pis']=[];PI=np.zeros((H,W),np.uint8)
for w in sorted(O,key=lambda w:0 if 'PR-G' in w['t'].get('name','') else 1):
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
        if len(cur)>=5 and L>(.35 if 'PR-G' in w['t'].get('name','') or cur[0][1]<80.4 else 2.4):D['pis'].append([1 if h_=='track' else 0,[v for p in cur for v in(r3(p[0]),r3(p[1]))]]);cv2.polylines(nue,[np.int32([[(p[0]-X0)*R,(p[1]-Z0)*R] for p in cur])],False,1,13)
    for p in q:
        if X0+.3<p[0]<X1-.1 and Z0+.9<p[1]<Z1-.4 and not en(CA,*p) and not en(AC,*p) and not en(AG,*p) and C[ij(*p)]!=8 and not en(PI,*p) and not hu(*p):cur.append(p)
        else:cierra();cur=[]
    cierra();PI=nue
print('sendeiros',len(D['pis']))
PI=np.zeros((H,W),np.uint8)
for _,L in D['pis']:cv2.polylines(PI,[np.int32((np.array(L).reshape(-1,2)-[X0,Z0])*R)],False,1,2)
dP=ndi.distance_transform_edt(PI==0)/R;dC=ndi.distance_transform_edt(~(CA|AC))/R;dA=ndi.distance_transform_edt(~AG)/R
# ---- árboles donde hay copas
YA=[]
for z in('sur','vincios'):YA+=[q[:2] for q in json.load(open(os.path.join(RAIZ,z+'_inst.json')))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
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
co=(dA>.02)&(dA<.10)&~CA&~AC&(HU==0)&~fu&(dP>.02)&(XX<117.9);D['rib']=[[r3(x),r3(z),r4(at(x,z)),r3(rng.uniform(.030,.046)),r3(rng.uniform(.10,.17))] for x,z in reparte(co,.16,.9,420) if KY.query((x,z))[0]>.06]
ori=(dA>.0)&(dA<.045)&~CA&~AC;D['pen']=[[r3(x),r3(z),r4(at(x,z)),r3(.006+.013*rng.random()**2)] for x,z in reparte(ori,.055,.9,900)]
# ---- farolas, contenedores y paradas
RO=200;CR=ras(np.vstack([M['calzada'],M['puentes']]),RO)>0;ER=ras(M['edificios'],RO)>0
def enR(m,x,z):
    i,j=int((x-X0)*RO),int((z-Z0)*RO);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and bool(m[j,i])
def borde(p,n,mx=.45):
    o=0
    while o<mx and enR(CR,*(p+n*o)):o+=.004
    return o
CAL={'Estrada de Zamáns':.62,'Estrada da Igrexa':.55,'Estrada de Vilaverde':.6,'Subida aos Padróns':.6,'Estrada de Cidáns':.6,'Estrada de Marcosende':.6,'Estrada da Chan da Rabicha':.7,'Camiño da Arrouba':.75}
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
        if not(X0+.3<p[0]<117.9 and 70<p[1]<84) or not enR(CR,*p):continue
        for lado in(1,-1):
            n=np.array([t[1],-t[0]])*lado;o=borde(p,n);q=p+n*(o+.012)
            if o>=.44 or enR(CR,*q) or enR(ER,*q) or hu(*q) or not sinvol(q,t):continue
            if pue and min(math.hypot(q[0]-a,q[1]-c) for a,c in pue)<sep:continue
            pue.append(tuple(q));an=math.atan2(-n[1],n[0]);(D['co'] if len(pue)%8==5 else D['fa']).append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an if len(pue)%8==5 else an+math.pi)]);break
D['car']=[]      # carteis de entrada
for w in O:
    if w['t'].get('name')!='Estrada de Zamáns' or len(w['p'])<2 or w['t'].get('highway')=='bus_stop':continue
    P=Wj(w['p'])
    for a,e in zip(P,P[1:]):
        L=np.hypot(*(e-a))
        for k in range(int(L/.05)):
            p=a+(e-a)*k*.05/L;t=(e-a)/L
            for xo in(107.3,117.35):
                if abs(p[0]-xo)<.05 and not any(abs(c[4]-xo)<.1 for c in D['car']):
                    sg=1 if xo<110 else -1;t2=t*(1 if t[0]*sg>0 else -1);n=np.array([-t2[1],t2[0]]);o=borde(p,n);q=p+n*(o+.02)   # a la dereita, segundo se entra
                    if o<.44 and not enR(CR,*q):D['car'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(-t2[1],-t2[0])),xo])
D['car']=[c[:4] for c in D['car']];print('carteis',D['car'])
VIA=[Wj(w['p']) for w in O if w['t'].get('name') in CAL and w['t'].get('highway') not in('bus_stop',None) and len(w['p'])>1]
for w in O:
    if w['t'].get('highway')!='bus_stop' or len(w['p'])!=1:continue
    c=Wj(w['p'])[0]
    if not(X0+.3<c[0]<117.8 and 70<c[1]<84):continue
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
    if len(D['hor'])>=34:break
print('hórreos',len(D['hor']))
# ---- muíños do río de Zamáns, aguas abajo y arriba del embalse, pegados al agua
D['mui']=[]
for mx_,mz_ in((113.05,72.62),(114.05,71.95),(116.1,71.45),(104.62,78.72)):
    cdx=np.argwhere((dA>.05)&(dA<.085)&~CA&~AC&(np.hypot(XX-mx_,ZZ-mz_)<.5)&(dE>.1))
    if not len(cdx):continue
    j,i=min(cdx,key=lambda c:math.hypot(X0+c[1]/R-mx_,Z0+c[0]/R-mz_));gy2,gx2=np.gradient(ndi.gaussian_filter(dA,2));D['mui'].append([r3(X0+(i+.5)/R),r3(Z0+(j+.5)/R),r4(float(G[j,i])),r3(math.atan2(gy2[j,i],gx2[j,i]))])
LM=lambda a:all(math.hypot(a[0]-m[0],a[1]-m[1])>.09 for m in D['mui'])
for k in('arb','mat','rib'):D[k]=[a for a in D[k] if LM(a)]
# ---- el hueco del este (118-125, 62-78), que era vacío: monte que empalma con las alturas de los tres bordes
def alt(z,caja):
    T=[]
    J_=json.load(open(f'{DT}/{z}_tris.json'))
    for nn in('tierra','verde','aceras','calzada'):
        q=np.array(J_.get(nn,[])).reshape(-1,3);T.append(q[(q[:,0]>=caja[0])&(q[:,0]<=caja[2])&(q[:,2]>=caja[1])&(q[:,2]<=caja[3])])
    return np.vstack(T)
PA=.25;nx,nzz=int(7/PA)+1,int(16/PA)+1;F=np.full((nzz,nx),np.nan)
bo=[(alt('sur',(117.9,61.8,118.01,78.2)),'x0'),(alt('este',(117.9,61.7,125.3,62.01)),'z0'),(alt('vincios',(117.9,77.99,125.1,78.4)),'z1')]
def perfil(q,eje,vs):
    o=[]
    for v in vs:
        d=np.abs(q[:,eje]-v);k=d<max(.16,np.sort(d)[min(6,len(d)-1)]);o.append(np.median(q[k,1]))
    return ndi.gaussian_filter1d(np.array(o),.6)
zs=62+np.arange(nzz)*PA;xs=118+np.arange(nx)*PA;F[:,0]=perfil(bo[0][0],2,zs);F[0,1:]=perfil(bo[1][0],0,xs)[1:];F[-1,1:]=perfil(bo[2][0],0,xs)[1:]
fijo=~np.isnan(F);U=np.where(fijo,F,np.nanmean(F))
for _ in range(6000):
    V=np.pad(U,1,mode='edge');N=(V[1:-1,:-2]+V[1:-1,2:]+V[:-2,1:-1]+V[2:,1:-1])/4;U=np.where(fijo,F,N)
dd=ndi.distance_transform_edt(~fijo)*PA;lo=ndi.gaussian_filter(np.random.default_rng(9).random((nzz,nx)),3);lo=(lo-lo.mean())/lo.std();U=U+np.clip(dd/2.5,0,1)*(lo*.10+.14)
D['hueco']={'x':118,'z':62,'p':PA,'nx':nx,'nz':nzz,'y':[r3(v) for v in U.ravel()]};print('hueco',nx,nzz,U.min().round(2),U.max().round(2))
def hy(x,z):
    a,c=(x-118)/PA,(z-62)/PA;i,j=min(nx-2,int(a)),min(nzz-2,int(c));a-=i;c-=j;return U[j,i]*(1-a)*(1-c)+U[j,i+1]*a*(1-c)+U[j+1,i]*(1-a)*c+U[j+1,i+1]*a*c
cel={};ha=[]
for _ in range(60000):
    x,z=118.06+rng.random()*6.9,62.05+rng.random()*15.9;sep=.15+.05*min(4,x-118);a,c=int(x/.36),int(z/.36)
    if any(math.hypot(x-u,z-v)<sep for p in(a-1,a,a+1) for q in(c-1,c,c+1) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,c),[]).append((x,z));t=rng.random();e=0 if t<.5 else 1 if t<.85 else 2;ha.append([r3(x),r3(z),r4(hy(x,z)),e,r3(rng.uniform(.04,.064)),r3([.35,.28,.18][e]*rng.uniform(.8,1.2))])
D['harb']=ha;print('árboles del hueco',len(ha))
# ---- jardín y detalle
open(JP,'w').write(json.dumps(Q,separators=(',',':')));s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'zamans_detalle.json'),'w').write(s)
print('detalle',len(s)//1024,'KB jardín',os.path.getsize(JP)//1024,'KB',{k:len(v) for k,v in Q.items() if isinstance(v,list)},{k:len(v) for k,v in D.items() if isinstance(v,list)})
# vista previa
pv=np.array([(120,60,20),(150,200,220),(80,150,90),(120,120,120),(200,220,240),(150,150,150),(165,165,165),(60,60,65),(60,60,220)],np.uint8)[C];S1=C==1;pv[ces&S1]=(90,190,110);pv[pav&S1]=(190,190,185);pv[pra&S1]=(110,160,150);pv[PI>0]=(90,130,190)
pv=cv2.resize(pv,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)
for a in arb:cv2.circle(pv,(int((a[0]-X0)*100),int((a[1]-Z0)*100)),2,(20,80,20),-1)
for P_ in HUE:cv2.polylines(pv,[np.int32((np.array(P_).reshape(-1,2)-[X0,Z0])*100)],True,(0,255,255),2)
for L in Q['muros']:cv2.polylines(pv,[np.int32((np.array(L[1:]).reshape(-1,3)[:,:2]-[X0,Z0])*100)],False,(255,0,255),1)
for b_ in D['bus']:cv2.circle(pv,(int((b_[0]-X0)*100),int((b_[1]-Z0)*100)),6,(0,255,0),2)
for b_ in D['mui']:cv2.circle(pv,(int((b_[0]-X0)*100),int((b_[1]-Z0)*100)),8,(255,255,0),2)
cv2.imwrite(DT+'/zmn_prev.png',pv)
