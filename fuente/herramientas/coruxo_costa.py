# Costa de Coruxo (O Vao, A Foz, O Fechiño): la parte de coruxo_hornear.py que hace D['costa'] (se ejecuta dentro de él).
# rocas (lámina ondulada + bolos), barrón de las dunas, pinos en lugar de los de cubos, pasarelas, servicios de playa,
# campo de fútbol do Vao y aparcamiento. Posiciones de OSM y de la ortofoto.
CO={};rc=np.random.default_rng(21)
nz=lambda e,s:(lambda q:(q-q.min())/np.ptp(q))(ndi.gaussian_filter(np.random.default_rng(s).random((H//2,WW//2)).astype(np.float32),e/2,mode='wrap'))
N1=cv2.resize(nz(9,5),(WW,H));N2=cv2.resize(nz(3.2,6),(WW,H))
# estratos alargados hacia el norte-noroeste, como en la ortofoto
ker=np.zeros((61,61),np.float32);cv2.line(ker,(23,0),(37,60),1,3);ker/=ker.sum();N3=cv2.filter2D(np.random.default_rng(8).random((H,WW)).astype(np.float32),-1,ker);N3=(N3-N3.min())/np.ptp(N3)
PUN=[[(9.15,82.55),(9.1,81.6),(9.6,81.3),(10.25,81.15),(10.4,80.3),(10.55,79.7),(11.0,79.6),(11.2,80.2),(11.45,80.9),(11.45,81.35),(11.0,81.6),(10.6,81.95),(10.0,82.25),(9.5,82.55)],
 [(13.9,79.95),(13.9,78.9),(14.1,78.2),(14.45,78.25),(14.5,78.75),(14.7,78.45),(15.2,78.5),(15.35,78.95),(16.1,78.5),(16.1,79.0),(15.3,79.4),(14.9,79.6),(14.5,79.98)],
 [(.9,85.1),(1.6,84.7),(2.0,85.0),(1.95,86.2),(1.35,86.25),(.85,85.7)]]
tier=S0>-8;dt=ndi.distance_transform_edt(~tier)/R
rm=ras(unary_union([Polygon(p).buffer(.10,join_style=1).buffer(-.02) for p in PUN]))>0
ej=ndi.gaussian_filter(ndi.distance_transform_edt(rm)/R,2);ram=np.clip(ej/.16,0,1);sueltas=ej>.015+.21*N1*(1+.5*(N3-.5))
HRo=-.085+.075*ram+.075*(N3-.35)*ram+.03*(N2-.5)*ram;HRo=np.where(tier,SU-.012+.05*np.clip(N3-.40,0,1)*ram+.02*(N2-.55)*ram,HRo);HRo=ndi.gaussian_filter(HRo,1.6)
rk=rm&sueltas&(CA==0)&(ED==0);rk=ndi.binary_opening(rk,iterations=2);U_=trz(rk);CO['roc']=trocea(U_,lambda x,z:at(HRo,x,z),.055);print('roca',round(U_.area,2),'u2',len(CO['roc']['i'])//3,'tri')
bol=[];cel_={}
orl=rm&((ndi.uniform_filter(rk.astype(np.float32),13)>.05));pj,pi_=np.nonzero(orl)
for k in rc.permutation(len(pj))[:26000]:
    x,z=X0+(pi_[k]+.5)/R,Z0+(pj[k]+.5)/R;s=float(rc.choice([.012,.018,.027,.042],p=[.4,.34,.19,.07]));a,b2=int(x//.1),int(z//.1)
    if any(math.hypot(x-u,z-v)<(s+q)*1.25 for p_ in(-1,0,1) for q_ in(-1,0,1) for u,v,q in cel_.get((a+p_,b2+q_),())):continue
    y=at(HRo,x,z) if rk[pj[k],pi_[k]] else(at(SU,x,z) if tier[pj[k],pi_[k]] else -.06)
    if not tier[pj[k],pi_[k]] and not rk[pj[k],pi_[k]] and s<.026:continue
    if AC[pj[k],pi_[k]] or CA[pj[k],pi_[k]] or ED[pj[k],pi_[k]]:continue
    cel_.setdefault((a,b2),[]).append((x,z,s));bol.append([round(x,3),round(z,3),r4(y),round(s,3),round(float(rc.uniform(.45,.95)),2),round(float(rc.uniform(0,6.28)),2)])
    if len(bol)>=1500:break
CO['bol']=bol;print('bolos',len(bol))
# playas que el mapa daba por mar (A Foz y Canido): celdas de tierra en vigo_mapa.png y la arena que faltaba, en suave pendiente
PLY=[Polygon(p).buffer(.06).buffer(-.06) for p in([(11.35,81.15),(11.7,81.02),(12.3,80.98),(12.8,80.85),(13.2,80.7),(13.6,80.5),(14.0,80.1),(14.3,79.95),(14.6,80.2),(14.2,80.65),(13.7,81.0),(13.3,81.25),(12.95,81.4),(12.6,81.6),(12.5,81.75),(12.1,81.75),(11.8,82.0),(11.6,82.0),(11.35,81.7)],
 [(1.85,86.4),(2.2,86.5),(2.3,87.2),(2.2,87.9),(2.05,88.4),(1.85,88.9),(1.45,89.25),(.9,89.62),(.3,89.72),(-.05,89.35),(.05,89.0),(.6,88.8),(1.0,88.4),(1.35,87.95),(1.6,87.4),(1.75,86.9)])]
from PIL import Image
Image.MAX_IMAGE_PIXELS=None;MJ=json.load(open(RAIZ+'/vigo_mapa.json'));MF=RAIZ+'/vigo_mapa.png';MP=np.array(Image.open(MF));ty=np.round(MP[:,:,0]/40).astype(int)
mg=np.zeros(ty.shape,np.uint8)
for p in PLY:cv2.fillPoly(mg,[np.int32(np.round((np.array(p.exterior.coords)-[MJ['ox'],MJ['oy']])*MJ['res']))],1)
F3=AQ+'/coruxo_playas.png'                                                        # celdas cambiadas (para que repetirlo dé siempre lo mismo)
j0_,j1_,i0_,i1_=[int(v) for v in((79-MJ['oy'])*20,(91-MJ['oy'])*20,(-2-MJ['ox'])*20,(16-MJ['ox'])*20)]
if os.path.exists(F3):cam_=np.zeros(ty.shape,bool);cam_[j0_:j1_,i0_:i1_]=np.array(Image.open(F3))>0
else:cam_=(mg>0)&(ty==0);Image.fromarray((cam_[j0_:j1_,i0_:i1_]*255).astype(np.uint8)).save(F3)
if (ty[cam_]==0).any():MP[cam_,0]=40;MP[cam_,1]=1;Image.fromarray(MP).save(MF,compress_level=9);import subprocess;subprocess.run([sys.executable,AQ+'/mapa_rgba.py',RAIZ],check=True)
print('celdas de mar que son playa',int(cam_.sum()))
dag0=ndi.distance_transform_edt(ndi.binary_closing((ras(unary_union(PLY))>0)|(tier&(mask(['agua'])==0)),iterations=6))/R
HP=-.034+.15*np.minimum(dag0,.36);uP=unary_union(PLY).buffer(.05);CO['pla']=trocea(uP,lambda x,z:at(HP,x,z),.06);CO['plp']=[[round(float(v),3) for q_ in list(p.buffer(.03).simplify(.01).exterior.coords)[:-1] for v in q_] for p in PLY];print('playa nueva',round(uP.area,2))
# dunas: las matas de barrón ocupan el sitio de los setos redondos (se quitan de samil_inst.json) y se añaden más
F_=os.path.join(RAIZ,'samil_inst.json');SI=json.load(open(F_));F2=AQ+'/coruxo_dunas.json'
enD=lambda q:1<q[0]<9.5 and 83.3<q[1]<85.3 and q[4]<.04
if any(enD(q) for q in SI['arboles']):
    json.dump([[q[0],q[1],q[2]] for q in SI['arboles'] if enD(q)],open(F2,'w'),separators=(',',':'));SI['arboles']=[q for q in SI['arboles'] if not enD(q)]
DU=json.load(open(F2))
DUN=Polygon([(3.45,84.3),(4.0,84.4),(5.0,84.42),(6.0,84.18),(6.7,83.98),(6.95,84.15),(7.2,84.6),(6.9,84.72),(5.2,84.86),(4.05,84.8),(3.7,84.6)])
PAS=[[(4.15,84.95),(4.02,84.25)],[(5.06,84.95),(4.98,84.18)],[(5.93,84.9),(5.82,84.05)],[(6.98,84.85),(6.8,83.9)],[(8.75,83.8),(8.35,83.35)],[(9.3,83.35),(8.95,82.95)]]
upa=unary_union([LineString(p).buffer(.035) for p in PAS]);tuf=[]
for x,z,y in DU:
    if not upa.contains(Point(x,z)):tuf.append([x,z,r4(max(y,at(SU,x,z))),round(float(rc.uniform(.8,1.5)),2)])
bx=DUN.bounds
while len(tuf)<3600:
    x,z=rc.uniform(bx[0],bx[2]),rc.uniform(bx[1],bx[3])
    if N1[int((z-Z0)*R),int((x-X0)*R)]>rc.uniform(.25,.7) and DUN.contains(Point(x,z)) and not upa.contains(Point(x,z)):tuf.append([round(x,3),round(z,3),r4(at(SU,x,z)),round(float(rc.uniform(.7,1.4)),2)])
CO['pas']=[[v for q in(lambda l:[l.interpolate(k/12,normalized=True) for k in range(13)])(LineString(p)) for v in(round(q.x,3),round(q.y,3),r4(at(SU,q.x,q.y)))] for p in PAS]
# pinos de cubos de la maqueta (piezas): cajas para esconderlos y pinos de verdad en su sitio
q=np.array(T['piezas']).reshape(-1,3,3);k=(q[:,:,0].min(1)>-3)&(q[:,:,0].max(1)<9.5)&(q[:,:,2].min(1)>81)&(q[:,:,2].max(1)<90);q=q[k];n_=len(q)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
u_,inv=np.unique(np.round(q.reshape(-1,3)*1000).astype(np.int64),axis=0,return_inverse=True);a_=inv.ravel().reshape(-1,3);L_=connected_components(coo_matrix((np.ones(2*n_),(np.r_[a_[:,0],a_[:,1]],np.r_[a_[:,1],a_[:,2]])),shape=(len(u_),len(u_))),False)[1][a_[:,0]]
o_=np.argsort(L_);cor=np.r_[0,np.nonzero(np.diff(L_[o_]))[0]+1,n_];C_=np.array([(*q[o_[a:b]].min((0,1)),*q[o_[a:b]].max((0,1)),b-a) for a,b in zip(cor[:-1],cor[1:])]);S_=C_[:,3:6]-C_[:,:3];nt=C_[:,6].astype(int)
tr_=(np.maximum(S_[:,0],S_[:,2])<.035)&(S_[:,1]>.045)&np.isin(nt,(76,122,268,124,248));t_=C_[tr_];cx,cz=(t_[:,0]+t_[:,3])/2,(t_[:,2]+t_[:,5])/2;caj=[c for c in t_];top=t_[:,4].copy()
sin=[]
for i,c in enumerate(C_):
    if tr_[i]:continue
    d=np.hypot(cx-(c[0]+c[3])/2,cz-(c[2]+c[5])/2);j=d.argmin()
    if nt[i]%140==0 and nt[i]>0 and c[1]>.09 and c[0]<4.7:                       # copa de cubos (cada bloque, 140 triángulos)
        caj.append(c)
        if d[j]<.17:top[j]=max(top[j],c[4])
        else:sin.append(c)
    elif d[j]<.17 and c[1]>t_[j,1]+.05 and max(S_[i,0],S_[i,2])<.4:caj.append(c);top[j]=max(top[j],c[4])
CO['caj']=[[round(float(v),3) for v in(c[0]-.002,c[2]-.002,c[3]+.002,c[5]+.002,c[1]-.002)] for c in caj]
pine=[[round(float(x),3),round(float(z),3),r4(max(t[1],at(SU,x,z)) if at(S0,x,z)>-8 else t[1]),round(float(max(.17,(tt-t[1])*1.05)*rc.uniform(.9,1.15)),3)] for x,z,t,tt in zip(cx,cz,t_,top)]
for c in sorted(sin,key=lambda c:-c[4]):
    x,z=(c[0]+c[3])/2,(c[2]+c[5])/2;y=at(SU,x,z)
    if all(math.hypot(x-p[0],z-p[1])>.11 for p in pine) and at(CA,x,z)==0:pine.append([round(float(x),3),round(float(z),3),r4(y),round(float(max(.17,c[4]-y)),3)])
CO['pin']=[p for i,p in enumerate(pine) if all(math.hypot(p[0]-q_[0],p[1]-q_[1])>.05 for q_ in pine[:i])];print('pinos',len(CO['pin']),'cajas',len(CO['caj']))
# campo do Vao y pistas de arena
rect=lambda i:Polygon(Wj(OW[i]['p'])).minimum_rotated_rectangle
def marco(g):
    c=np.array(g.exterior.coords)[:4];e1,e2=c[1]-c[0],c[2]-c[1];
    if np.hypot(*e1)<np.hypot(*e2):e1,e2=e2,-e1
    ctr=c.mean(0);u=e1/np.hypot(*e1);return[round(float(v),4) for v in(ctr[0],ctr[1],u[0],u[1],np.hypot(*e1),np.hypot(*e2))]
cam=rect('38109666');mc=ras(cam.buffer(.05))>0;yc=float(np.percentile(SU[mc],96))
CO['cam']=marco(cam)+[r4(yc+.006)];print('campo',CO['cam'],'suelo',SU[mc].min(),SU[mc].max(),'calzada dentro',(CA[ras(cam)>0]).mean())
CO['fut']=marco(rect('160988028'))+[r4(float(SU[ras(rect('160988028'))>0].max())+.005)]
CO['are']=trocea(unary_union([Polygon(Wj(OW[i]['p'])).buffer(-.03) for i in('246362383','300029453')]).difference(cam.buffer(.08)).difference(unary_union([VIE,rect('160988028').buffer(.03)])),lambda x,z:at(HS,x,z),.1)
n1=len(SI['arboles']);zq=unary_union([cam.buffer(.09),rect('160988028').buffer(.02),Polygon(Wj(OW['167066534']['p'])).buffer(.06),Polygon(Wj(OW['167087005']['p'])).buffer(.02)]);SI['arboles']=[a for a in SI['arboles'] if not(4<a[0]<10 and 83<a[1]<88 and zq.contains(Point(a[0],a[1])))]
open(F_,'w').write(json.dumps(SI,separators=(',',':')));print('árboles quitados del campo',n1-len(SI['arboles']))
D['arb']=[a for a in D['arb'] if not zq.contains(Point(a[0],a[1]))]
CO['cap']=marco(rect('167066534'))+[r4(at(SU,*rect('167066534').centroid.coords[0]))];CO['cruz']=marco(rect('354356520'))+[r4(at(SU,*rect('354356520').centroid.coords[0]))];CO['par']=marco(rect('167087005'))+[r4(float(SU[ras(rect('167087005'))>0].max())+.004)]
dag=ndi.distance_transform_edt(tier&(CA==0)&(AC==0)&(ED==0)&(OC==0)&(PZ==0))/R
def seco(x,z,m=.17):
    b_=None
    for a_ in np.arange(-.9,.91,.05):
        for c_ in np.arange(-.9,.91,.05):
            if at(dag,x+a_,z+c_)>m and (b_ is None or math.hypot(a_,c_)<b_[0]):b_=(math.hypot(a_,c_),x+a_,z+c_)
    print('en seco',x,z,b_);return b_[1:] if b_ else None
PT=lambda L:[[x,z,r4(at(SU,x,z))] for x,z in L]
CO['duc']=PT([(4.41,84.98),(4.5,84.98),(5.99,84.96),(6.1,84.95),(6.96,84.88),(7.04,84.87),(8.77,83.73),(8.85,83.68)]);CO['soc']=PT([(4.6,83.95),(6.4,83.7),(8.2,83.15),(12.4,81.75)])
CO['wc']=PT([(5.62,84.97),(2.24,87.99)]);CO['chi']=PT([(4.75,84.97),tuple(round(float(v),3) for v in seco(12.2,81.95,.11))]);CO['kay']=PT([[round(float(v),3) for v in q_] for q_ in(seco(*p) for p in((11.9,81.95),)) if q_])
CO['bar']=[[15.6,76.7,.4],[16.2,77.2,.9],[15.4,77.45,.2],[16.75,77.35,.6],[17.2,76.9,.5],[16.5,76.85,1.1],[16.0,77.75,.7],[17.45,77.35,.3]]
# aparcamientos: coches en batería donde el suelo es firme y no pisa calzada, acera ni casa
apk=[];occ=(CA>0)|(ED>0)|(OC>0);ap=[Polygon(Wj(OW['38108174']['p'])).buffer(-.05),Polygon(Wj(OW['300026179']['p'])).buffer(-.02),Polygon([(9.05,84.0),(9.95,83.0),(10.35,82.95),(9.35,84.15)]),Polygon([(4.3,84.95),(7.4,84.88),(7.4,85.06),(4.3,85.12)])]
occ|=ras(zq)>0;APo=[]
for g,(dx,dz) in zip(ap,((.74,-.67),(.9,-.42),(.74,-.67),(1.,-.02))):
    if g.is_empty:continue
    l=math.hypot(dx,dz);u=np.array([dx,dz])/l;v=np.array([-u[1],u[0]]);c=np.array(g.centroid.coords[0]);lib=ras(g)
    for a in np.arange(-1.8,1.8,.044):
        for fi,b in enumerate(np.arange(-1.0,1.0,.175)):
            p=c+u*a+v*b;ok=True
            for e in(-.04,0,.04):
                w_=p+v*e;j,i=int((w_[1]-Z0)*R),int((w_[0]-X0)*R)
                if not lib[j,i] or occ[j,i] or not tier[j,i] or AC[j,i]:ok=False;break
            if ok and rc.random()<.72:apk.append([round(float(p[0]),3),round(float(p[1]),3),r4(at(SU,*p)),round(float(math.atan2(-v[1],v[0])+(math.pi if rc.random()<.4 else 0)),2)])
    APo.append(g)
CO['apk']=apk;tz=unary_union(APo).difference(zq);tzm=(ras(tz)>0)&~occ&tier&(AC==0);CO['asf']=trocea(trz(ndi.binary_opening(tzm,iterations=2)),lambda x,z:at(HS,x,z)+.0005,.08);print('aparcados',len(apk))
D['arb']=[a for a in D['arb'] if not tzm[int((a[1]-Z0)*R),int((a[0]-X0)*R)]]
pas_=tzm|(CA>0)|(AC>0)|(ED>0);cs_=mask(['verde','verde_paseo'])>0
CO['tuf']=[q for q in tuf if not pas_[int((q[1]-Z0)*R),int((q[0]-X0)*R)] and (not cs_[int((q[1]-Z0)*R),int((q[0]-X0)*R)] or (q[0]*991)%1<.12)];print('barrón',len(CO['tuf']))
D['costa']=CO
