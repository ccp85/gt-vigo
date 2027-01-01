# Senda do Lagares (fuente/lagares.js): genera lagares.json, el trazado del paseo fluvial del río Lagares dentro del juego, de A Lameira a Samil.
#
# Uso, desde la raíz del repo:  python3 fuente/herramientas/lagares_hornear.py senda.json rio.json corredor.json [foto.png]
#   senda.json     [[x,z],...] la senda ya llevada al juego, un punto cada 0,05 u. Sale de OpenStreetMap (© colaboradores, ODbL): vías «Paseo do
#                  Lagares» y relación 12788091 «Corredor Verde do Lagares». Entre OSM y el juego el río se separa hasta 3 u en Sárdoma, así que no vale
#                  una transformación de coordenadas: se emparejan los dos ríos (DTW) y cada punto va a la misma orilla y a la misma distancia del agua.
#   rio.json       [[x,z],...] eje del río del juego (celdas t=0 de vigo_mapa.png)
#   corredor.json  {i:[[suelo, alto de lo que haya encima, nombre, celda, muro] x19]} medido en el juego en marcha: 19 puntos de -0,45 a +0,45 u de la senda
# Salida: x,z,y (firme), yl,yr (terreno a 0,14 u a cada lado), k (0 tierra, 1 puente o pasarela, 2 paso de calle) y, por distancia s: hi (carteles),
# tr (tramos), ra (rampas), to (troncos), ch (barro), mo (monedas), ge (paseantes), va (vallas), ar (árboles), fv (cascada de Cova da Serpe).
import sys,re,json,math,random
import numpy as np
from scipy import ndimage as ndi
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.spatial import cKDTree
from skimage.graph import route_through_array
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S0=np.array(json.load(open(sys.argv[1])));RIO=np.array(json.load(open(sys.argv[2])));COR=json.load(open(sys.argv[3]));random.seed(12)
ESTORBA=re.compile(r'edificios|lote|castrelos|baranda|\?|.*(casas|piezas|naves)|muros_')   # «muro» que corta el paso; taludes, aceras y agua, no
def suav(P,s,paso=.05):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=int(round(d[-1]/paso));u=np.linspace(0,d[-1],n+1);Q=np.c_[np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])];return ndi.gaussian_filter1d(Q,s/paso,axis=0,mode='nearest') if s else Q
def normales(P,k=3):
    a=np.r_[np.repeat(P[:1],k,0),P[:-k]];b=np.r_[P[k:],np.repeat(P[-1:],k,0)];t=b-a;t/=np.maximum(1e-9,np.hypot(*t.T))[:,None];return t,np.c_[-t[:,1],t[:,0]]
# ---- lo medido en el juego: suelo, agua y lo que estorba (casas, muros, naves) alrededor de la senda
T,N=normales(S0);xy=[];gy=[];al=[];ag=[];mal=[]
for i,r in COR.items():
    i=int(i)
    for q,(g,h,nom,t,mu) in zip(range(-9,10),r):
        p=S0[i]+N[i]*q*.05;xy.append(p);gy.append(g);a=('agua' in nom) or ('agua' in mu) or t==0;ag.append(a);al.append(g+(h if 'agua' in nom else .035));mal.append(bool(ESTORBA.match(mu)))
xy=np.array(xy);gy=np.array(gy);al=np.array(al);ag=np.array(ag);mal=np.array(mal)
# ---- rejilla: se aparta la senda de lo que estorba sin salirse del pasillo medido
R=40;x0,z0=xy.min(0)-.5;x1,z1=xy.max(0)+.5;H,W=int((z1-z0)*R),int((x1-x0)*R);KT=cKDTree(xy)
gz,gx=np.mgrid[0:H,0:W];PT=np.c_[gx.ravel()/R+x0,gz.ravel()/R+z0];d,i=KT.query(PT,distance_upper_bound=.07);ok=(d<.07).reshape(H,W);ii=np.where(d<.07,i,0);malo=(mal[ii].reshape(H,W)&ok);agu=(ag[ii].reshape(H,W)&ok)
M=np.array(Image.open('vigo_mapa.png').convert('RGB'));c=M[np.clip(np.round((PT[:,1]+74)*20).astype(int),0,M.shape[0]-1),np.clip(np.round((PT[:,0]+90.4)*20).astype(int),0,M.shape[1]-1)];tc=np.round(c[:,0]/40).astype(int).reshape(H,W)
malo|=(tc==3)&ok&~agu
ln=np.ones((H,W),bool);q=np.round((S0-[x0,z0])*R).astype(int);ln[np.clip(q[:,1],0,H-1),np.clip(q[:,0],0,W-1)]=False;ds=ndi.distance_transform_edt(ln)/R
dm=ndi.distance_transform_edt(~malo)/R
dw=ndi.distance_transform_edt(~agu)/R   # a un metro y pico del agua, no colgada de la orilla
C=1+5*ds+np.where(dm<.1,(0.1-dm)*160,0)+np.where(malo,45,0)+np.where(agu,7,np.maximum(0,.15-dw)*45)+np.where(tc==2,1.0,0);C[~ok]=400
ij=lambda p:(int(round((p[1]-z0)*R)),int(round((p[0]-x0)*R)))
V,_=route_through_array(C,ij(S0[0]),ij(S0[-1]),fully_connected=True,geometric=True);P=np.array([[b/R+x0,a/R+z0] for a,b in V])
P=suav(suav(P,.16),.05);n=len(P);T,N=normales(P)
def en(P):q=np.round((P-[x0,z0])*R).astype(int);return np.clip(q[:,1],0,H-1),np.clip(q[:,0],0,W-1)
print('senda',n,'puntos',round((n-1)*.05,1),'u · estorbos que quedan:',[round(v*.05,1) for v in np.where(malo[en(P)])[0]][:40])
# ---- alturas
fl=LinearNDInterpolator(xy,gy);fn=NearestNDInterpolator(xy,gy);nag=NearestNDInterpolator(xy,np.where(ag,al,-9))
def suelo(Q):v=fl(Q);m=np.isnan(v);v[m]=fn(Q[m]);return v
L_=np.array([suelo(P+N*q) for q in(-.14,-.07,-.035,0,.035,.07,.14)]);cen=L_[1:6];agua=np.array([agu[en(P+N*q)] for q in(-.03,0,.03)]);wa=np.array([nag(P+N*q) for q in(-.05,0,.05)]).max(0)
k=np.zeros(n,int);rio=agua.any(0);rio=ndi.binary_closing(np.pad(rio,6),iterations=3)[6:-6];rio=ndi.binary_dilation(rio,iterations=2)
base=np.where(rio,np.nan,cen.max(0));i=np.arange(n);m=~np.isnan(base);base=np.interp(i,i[m],base[m]);base=np.maximum(base,np.where(rio,wa+.022,-9));base=np.maximum(base,cen.max(0)*(~rio)+(-9)*rio)
y=ndi.gaussian_filter1d(base,3)            # pegada al terreno, sin baches y sin que asome
for _ in range(30):y=ndi.gaussian_filter1d(np.maximum(y,base+.002),1.6)
y=ndi.gaussian_filter1d(y,1.2);cal=tc[en(P)];calz=np.isin(cal,(2,4))&~rio
k[rio]=1
# donde la senda queda muy por encima del terreno (barrancos), pasarela
print('sobre el terreno',np.percentile((y-cen[2])[~rio],[1,10,50,90,99]).round(3),'asoma',int(((cen.max(0)-y)[~rio]>.002).sum()))
alto=(y-cen[1:4].min(0))>.06;alto=ndi.binary_opening(alto,iterations=3);k[alto&~calz]=1;k[ndi.binary_closing(np.pad(k==1,6),iterations=5)[6:-6]]=1
lab,nl=ndi.label(calz&(k==0))
for a in range(1,nl+1):
    w=np.where(lab==a)[0]
    if 3<=len(w)<=26:k[w]=2
yl,yr=L_[0].copy(),L_[6].copy();yl=np.minimum(yl,y-.001);yr=np.minimum(yr,y-.001);yl=np.maximum(yl,y-.06);yr=np.maximum(yr,y-.06)
print('y',y[0].round(3),y[-1].round(3),'pend',np.abs(np.gradient(y)/.05).max().round(2),'tipos',np.bincount(k),'puentes',ndi.label(k==1)[1])
tx,tz=T.T;an=np.unwrap(np.arctan2(tz,tx));cu=np.abs(ndi.gaussian_filter1d(np.gradient(an)/.05,2));pe=np.gradient(y)/.05;print('curva',np.percentile(cu,[50,90,99,100]).round(2))
Lt=(n-1)*.05;INI,FIN=.9,Lt-.9
def de_antes(s):   # distancia en la senda original -> en la definitiva
    return float(np.argmin(np.hypot(*(P-S0[min(len(S0)-1,int(round(s/.05)))]).T))*.05)
# ---- sitios reales por los que pasa (nombres de OpenStreetMap y del Concello de Vigo), por su distancia en la senda original
HI=[(3.4,'Ramón Nieto','A Ponte · Cabral'),(11.15,'O Folón','Rúa Manuel Álvarez'),(15.6,'Cova da Serpe','La gran cascada del Lagares'),(22.2,'Sabaxáns','Lavadores'),(33.3,'As Pontes','Rúa Naia'),(43.1,'Gandarón','Puente de Gandarón'),(46.0,'Avenida de Madrid','Empieza el tramo de Castrelos'),
 (51.6,'O Freixo','Sárdoma'),(62.7,'Ponte da Laxe','Muíño Albeiro'),(67.4,'Ponte de Sárdoma','El puente medieval'),(77.8,'A Ponte Nova','A Fonte Santa'),(85.2,'Freixeiro','San Tomé de Freixeiro'),(92.6,'Parque de Castrelos','El auditorio, a la izquierda'),
 (98.4,'Ponte de Balaídos','Avenida de Castrelos'),(107.3,'Estadio de Balaídos','Empieza el tramo de Samil'),(118.1,'As Ceñas','Junto al polígono de Balaídos'),(125.0,'Avenida da Florida','Camino de Comesaña'),(143.6,'Ricardo Mella','Junto a la circunvalación'),(150.6,'A Ponte Muíños','Entrada a la xunqueira'),(156.5,'Xunqueira do Lagares','Garzas, juncos y marisma')]
ti=lambda s:k[max(0,min(n-1,int(round(s/.05))))]
def libre(a,b,tp=(0,)):return all(k[q] in tp for q in range(max(0,int(a/.05)),min(n,int(b/.05)+2)))
hi=[]
for s,nom,sub in HI:
    s=de_antes(s);i=int(round(s/.05));d=RIO[np.argmin(np.hypot(*(RIO-P[i]).T))]-P[i];lado=-1 if d@N[i]>0 else 1
    for q in range(40):
        for c_ in(s+q*.05,s-q*.05):
            if libre(c_-.12,c_+.12):s=c_;break
        else:continue
        break
    hi.append([round(s,2),nom,sub,lado])
s1,s2=de_antes(46.0)-.6,de_antes(107.3)-.8
tr=[['serpe','1 · Cova da Serpe','4 km · de Lavadores a la Avenida de Madrid',INI,round(s1,2)],['castrelos','2 · Castrelos','5 km · de la Avenida de Madrid a Balaídos',round(s1,2),round(s2,2)],['samil','3 · Samil','3 km · de Balaídos a la playa',round(s2,2),round(FIN,2)]]
# ---- rampas, troncos, barro, monedas y paseantes: en tierra, en recto y lejos de cruces, puentes y salidas
ocu=[(h[0]-.25,h[0]+.25) for h in hi]+[(t[3]-.3,t[3]+2.2) for t in tr]+[(FIN-1.3,FIN+1)]
def recto(a,b,mx):return cu[max(0,int(a/.05)):int(b/.05)+1].max()<mx
def cabe(a,b,mx,tp=(0,)):return a>INI+1 and b<FIN and libre(a,b,tp) and recto(a,b,mx) and not any(a<q[1] and b>q[0] for q in ocu)
NR=['Salto do Folón','Salto da Serpe','Salto de Sabaxáns','Salto de Gandarón','Salto do Freixo','Salto da Laxe','Salto de Sárdoma','Salto da Fonte Santa','Salto de Freixeiro','Salto de Castrelos','Salto de Balaídos','Salto das Ceñas','Salto da Florida','Salto de Comesaña','Salto de Muíños','Salto da Xunqueira']
ra=[];s=INI+3.2
while s<FIN-4:
    hc=False
    for mx in(.8,1.3,1.8):
        if cabe(s-.25,s+1.0,mx):hc=True;break
    if hc:ra.append([round(s,2),round(random.choice([.062,.07,.08]),3),.07,'']);ocu.append((s-.5,s+1.6));s+=8.2+random.random()*2.5
    else:s+=.1
for j,r in enumerate(ra):   # nombre, por el sitio más cercano en orden
    r[3]=NR[min(len(NR)-1,int(j*len(NR)/len(ra)))] if len(ra)<=len(NR) else ''
to=[];s=INI+2.4;j=0
while s<FIN-2:
    if cabe(s-.2,s+.22,2.4):
        ent=(j%3==2);l=.15 if ent else .078;d=0 if ent else random.choice([-1,1])*.032;to.append([round(s,2),round(d,3),l]);ocu.append((s-.4,s+.45));j+=1;s+=2.2+random.random()*2.0
    else:s+=.07
ch=[];s=INI+5
while s<FIN-2:
    if cabe(s-.2,s+.5,2.2) and abs(pe[int(s/.05)])<.12:
        d=random.choice([-.03,0,.03]);ch.append([round(s,2),d,round(.16+random.random()*.14,2),round(.055+random.random()*.025,3)]);ocu.append((s-.25,s+.5));s+=4.2+random.random()*3.5
    else:s+=.09
ge=[];s=INI+4
while s<FIN-1.5:
    if libre(s-.5,s+.5,(0,1)) and not any(abs(s-r[0]-.3)<.9 for r in ra) and not any(abs(s-t[0])<.55 for t in to):
        ge.append([round(s,2),random.choice([-1,1]),random.choice([-1,1]),1 if random.random()<.3 else 0]);s+=1.7+random.random()*2.3
    else:s+=.1
ge=[g for g in ge if all(abs(g[0]-t[0])>.5 for t in to)]
mo=[]
def arco(r):   # monedas por el aire sobre cada rampa
    L=.2;v=.55;sl=r[1]*1.5/L;vy=v*sl*.95;s=r[0]+L;yb=y[min(n-1,int(s/.05))];yy=yb+r[1]+.003;u=-9;t=0
    while t<2:
        t+=.01;s+=v*.01;yy+=vy*.01;vy-=.42*.01;g=np.interp(s/.05,i_,y)
        if yy<g+.01:break
        if s-u>.1:mo.append([round(s,3),0,round(float(yy-g+.012),3)]);u=s
i_=np.arange(n)
for r in ra:arco(r)
s=INI+1.5
while s<FIN-1:
    if not any(r[0]-.3<s<r[0]+1.2 for r in ra):
        f=random.choice(['recta','ese','lado']);d0=random.choice([-.035,0,.035]);m=random.randint(5,8)
        for q in range(m):
            a=s+q*.13;d=d0 if f=='recta' else .04*math.sin(q*.9) if f=='ese' else .05*(1 if d0>=0 else -1)
            if any(abs(a-t[0])<.06 for t in to) or any(r[0]-.2<a<r[0]+1.2 for r in ra):continue
            if ti(a)==1:d=max(-.035,min(.035,d))
            mo.append([round(a,3),round(d,3),.018])
        s+=m*.13+1.1+random.random()*1.1
    else:s+=.1
for t in to:
    if t[2]>.1:
        for q in(-.07,0,.07):mo.append([round(t[0]+q,3),0,round(.034-abs(q)*.1,3)])
mo.sort();to.sort();ch.sort()
# ---- vallas del lado del río, a ratos, donde el agua está cerca
KR=cKDTree(RIO);va=[];dr,ir=KR.query(P);lad=np.where(((RIO[ir]-P)*N).sum(1)>0,1,-1);s=INI+.3
while s<FIN-1:
    i=int(s/.05)
    if dr[i]<.34 and k[i]==0:
        j=i
        while j<n-1 and dr[j]<.38 and k[j]==0 and lad[j]==lad[i] and j-i<52:j+=1
        if j-i>12:va.append([round(i*.05,2),round(j*.05,2),int(lad[i])])
        s=j*.05+.5+random.random()*1.6
    else:s+=.1
# ---- árboles de ribera (alisos, sauces y fresnos) y matas, a los dos lados, donde el suelo está libre
ar=[];TK=cKDTree(P);pt=[];ray=[(s,sd) for s in np.arange(.3,Lt-.3,.16) for sd in(-1,1)]
def celda(x,z):return tc[min(H-1,max(0,int(round((z-z0)*R)))),min(W-1,max(0,int(round((x-x0)*R))))],ok[min(H-1,max(0,int(round((z-z0)*R)))),min(W-1,max(0,int(round((x-x0)*R))))],malo[min(H-1,max(0,int(round((z-z0)*R)))),min(W-1,max(0,int(round((x-x0)*R))))],agu[min(H-1,max(0,int(round((z-z0)*R)))),min(W-1,max(0,int(round((x-x0)*R))))]
for s,sd in ray:
    i=int(s/.05);den=.34+.3*math.sin(s*.9)+.2*math.sin(s*.23+1)
    if s>Lt-9:den*=.25                                             # la xunqueira y Samil, abiertas
    if random.random()>den+.18:continue
    mata=random.random()<.34;off=(.15+random.random()*.05) if mata else (.19+random.random()**1.5*.24);p=P[i]+N[i]*sd*off+T[i]*(random.random()-.5)*.12
    t,o,m,a=celda(*p)
    if not o or t!=1 or m or a or TK.query(p)[0]<(.135 if mata else .175):continue
    if not mata and any(math.hypot(p[0]-q[0],p[1]-q[1])<.12 for q in pt):continue
    if any(h[3]==sd and abs(h[0]-s)<.35 for h in hi):continue
    nb=[celda(p[0]+a,p[1]+b) for a,b in((.06,0),(-.06,0),(0,.06),(0,-.06))]
    if any(q[2] or q[0]==3 for q in nb):continue
    g=float(suelo(np.array([p]))[0]);r,h=((.016+random.random()*.018),(.02+random.random()*.022)) if mata else ((.06+random.random()*.05),(.2+random.random()*.16));tro=min(int(s//6),int(math.ceil(Lt/6))-1)
    pt.append(p) if not mata else None;ar.append([round(float(p[0]),3),round(float(p[1]),3),round(g,3),round(r,3),round(h,3),tro*10+(1 if mata else 0)])
# ---- hierba de la ribera donde el juego solo tenía tierra clara (Lavadores y Navia-Comesaña): alturas en milésimas, -99 donde no va (calle, agua, casas)
VC=[.095,.14,.2,.25,.3,.35,.4,.45];VC=[-v for v in VC[::-1]]+VC;vd=[]
for a,b in((0,de_antes(46.3)),(de_antes(117.5),de_antes(150))):
    a=int(a/.1)*2;b=int(b/.1)*2;F=[]
    for i in range(a,min(b,n-1)+1,2):
        Q=P[i]+N[i]*np.array(VC)[:,None];h=suelo(Q);f=[]
        for v,q,z_ in zip(VC,Q,h):
            t,o,m,w=celda(*q);borde=.43+.03*math.sin(i*.11)+.05*math.sin(i*.37+(v>0)*2)
            if abs(v)<.1 and k[i]==0:f.append(int(round((y[i]-.004)*1000)))
            elif not o or t not in(1,3) or w or m or abs(v)>borde:f.append(-99)
            else:f.append(int(round((min(z_,yl[i] if v<0 else yr[i])+.006 if abs(v)<.15 and k[i]==0 else z_+.011)*1000)))
        F.append(f)
    vd.append([a,F])
# ---- Cova da Serpe: la cascada, al otro lado del cartel
h=next(h for h in hi if h[1]=='Cova da Serpe');sf=h[0]+.55;best=None
for q in np.arange(-.2,1.6,.05):
    for sd in(-1,1):
        a=h[0]+.2+q;i=int(a/.05);p=P[i]+N[i]*sd*.24;cc=[celda(*(p+N[i]*sd*u+T[i]*v)) for u in(-.03,.05,.14) for v in(-.12,0,.12)];c_=sum((c[2]*4+(c[0]==2)*2+(c[0]==3)*4+(not c[1])) for c in cc)+(k[i]!=0)*3+abs(q-.5)*.3+(TK.query(p)[0]<.2)*5
        if best is None or c_<best[0]:best=(c_,a,sd)
fv=[round(best[1],2),best[2],.25,.2];print('cascada',best);ar=[a for a in ar if math.hypot(a[0]-(P[int(fv[0]/.05)]+N[int(fv[0]/.05)]*fv[1]*.27)[0],a[1]-(P[int(fv[0]/.05)]+N[int(fv[0]/.05)]*fv[1]*.27)[1])>.26]
va=[v for v in va if not(v[2]==fv[1] and v[0]<fv[0]+.3 and v[1]>fv[0]-.3)]
r4=lambda a,q=4:[round(float(v),q) for v in a]
D={'v':1,'p':.05,'ini':INI,'fin':round(FIN,2),'x':r4(P[:,0]),'z':r4(P[:,1]),'y':r4(y),'yl':r4(yl),'yr':r4(yr),'k':''.join(map(str,k)),'hi':hi,'tr':tr,'ra':ra,'to':to,'ch':ch,'mo':mo,'ge':ge,'va':va,'ar':ar,'fv':fv,'vc':VC,'vd':vd}
json.dump(D,open('lagares.json','w'),ensure_ascii=False,separators=(',',':'));print({q:len(D[q]) for q in('hi','ra','to','ch','mo','ge','va','ar')},'tramos',[(t[3],t[4]) for t in tr])
if len(sys.argv)>4:
    import cv2
    z=1;I=np.full((H,W,3),(40,40,40),np.uint8);I[ok]=(190,215,200);I[(tc==2)&ok]=(150,150,150);I[agu]=(200,140,60);I[malo]=(90,60,170)
    for a in ar:cv2.circle(I,(int((a[0]-x0)*R),int((a[1]-z0)*R)),2 if a[5]%10==0 else 1,(40,120,40),-1)
    for i in range(n-1):cv2.line(I,tuple(int(v) for v in (P[i]-[x0,z0])*R),tuple(int(v) for v in (P[i+1]-[x0,z0])*R),[(0,0,255),(0,200,255),(255,0,255)][k[i]],2)
    cv2.imwrite(sys.argv[4],I)
