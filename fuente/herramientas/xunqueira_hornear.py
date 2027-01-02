# Xunqueira do Lagares (fuente/xunqueira.js): relieve, canales, orillas y vegetación de la marisma, junto a la senda del Lagares.
#
# Uso, desde la raíz del repo:  python3 fuente/herramientas/xunqueira_hornear.py orto.jpg suelo.json
#   orto.jpg    ortofoto PNOA del IGN (WMS OI.OrthoimageCoverage, EPSG:4326, caja -8.7810,42.1970,-8.7690,42.2040, 2000x1574). Solo es referencia: de ella salen
#               los contornos del agua y el tipo de planta; ninguna foto va dentro del juego.
#   suelo.json  [[ [suelo en milésimas, celda], ...x ], ...z ] medido en el juego SIN este módulo (?xunqueira=0): de x=23 a 34,4 y de z=76,6 a 84, cada 0,05
# El paso de la foto al mapa es el de coruxo_ajuste.json. Salida: xunqueira.json (alturas de la rejilla en diezmilésimas, contorno, aves) y
# xunqueira_suelo.png (R distancia al agua, G planta, B mancha).
import sys,json,math,base64
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator,LinearNDInterpolator
im=cv2.imread(sys.argv[1]);SU=json.load(open(sys.argv[2]));D=json.load(open('lagares.json'));A=json.load(open('fuente/herramientas/coruxo_ajuste.json'))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- foto -> juego
S=np.array(A['S']);KX=111320*math.cos(math.radians(A['lat0']));KZ=111070.;f=RBFInterpolator(np.array(A['src'])/100,np.array(A['dis']),kernel='thin_plate_spline',smoothing=.3,degree=1)
H0,W0=im.shape[:2];u,v=np.meshgrid(np.linspace(0,W0,61),np.linspace(0,H0,49));p=np.c_[(-8.7810+u.ravel()/W0*.012-A['lon0'])*KX,(42.2040-v.ravel()/H0*.007-A['lat0'])*KZ];P=np.c_[p,np.ones(len(p))]@S+f(p/100);inv=LinearNDInterpolator(P,np.c_[u.ravel(),v.ravel()])
X0,Z0,X1,Z1,R=23.2,77.4,33.2,82.2,160;W,H=round((X1-X0)*R),round((Z1-Z0)*R)
gx,gz=np.meshgrid(np.arange(0,W+8,8),np.arange(0,H+8,8));q=inv(X0+(gx+.5)/R,Z0+(gz+.5)/R).astype(np.float32);mu,mv=np.meshgrid((np.arange(W))/8,(np.arange(H))/8);uv=cv2.remap(q,mu.astype(np.float32),mv.astype(np.float32),cv2.INTER_LINEAR);O=cv2.remap(im,uv[:,:,0],uv[:,:,1],cv2.INTER_CUBIC)
px=lambda L:np.array([[round((x-X0)*R),round((z-Z0)*R)] for x,z in L]);rel=lambda L:(lambda m:(cv2.fillPoly(m,[px(L)],1),m)[1])(np.zeros((H,W),np.uint8))>0
dist=lambda m:ndi.distance_transform_edt(~m)/R            # distancia a la mancha
# ---- contornos
XU=[(23.25,78.95),(23.9,78.78),(24.6,78.62),(25.4,78.45),(26.1,78.36),(26.55,78.30),(32.3,78.30),(32.28,78.9),(32.1,79.42),(31.9,79.70),(31.2,80.00),(30.4,80.37),(29.5,80.83),(28.6,81.25),(27.6,81.68),(26.95,81.97),(26.3,82.0),(25.7,81.75),(25.5,81.3),(25.45,80.75),(25.2,80.3),(24.95,80.1),(24.3,80.05),(23.6,79.95),(23.3,79.6)]
xu=rel(XU)
g=np.array([[np.nan if c[0] is None else c[0]/1000 for c in r] for r in SU],float);t=np.array([[c[1] for c in r] for r in SU])
def sube(a,o=1):yy,xx=np.mgrid[0:H,0:W];return ndi.map_coordinates(a,[(Z0+(yy+.5)/R-76.6)/.05,(X0+(xx+.5)/R-23)/.05],order=o,mode='nearest')
rio=ndi.gaussian_filter(sube(((t==0)).astype(float)),13)>.47;l,n=ndi.label(rio);rio=l==1+np.argmax(ndi.sum(rio,l,range(1,n+1)))
xs=X0+(np.arange(W)+.5)/R;zs=Z0+(np.arange(H)+.5)/R;XX,ZZ=np.meshgrid(xs,zs)
tramo=(XX>24.75)&(XX<32.95);rio&=tramo
ruta=np.c_[D['x'],D['z'],D['y']];k=np.array([int(c) for c in D['k']]);ok=(ruta[:,0]>22)&(ruta[:,0]<34.5)&(ruta[:,1]>77);lin=np.zeros((H,W),np.uint8);yl=np.zeros((H,W));pu=np.zeros((H,W),np.uint8)
for i in np.nonzero(ok)[0][:-1]:
    if i+1>=len(ruta):break
    a,b=px([ruta[i,:2],ruta[i+1,:2]]);cv2.line(pu if k[i]==1 or k[i+1]==1 else lin,tuple(int(c) for c in a),tuple(int(c) for c in b),1,1)
def cercaY(vals):
    m=np.zeros((H,W),bool);Y=np.zeros((H,W))
    for i in np.nonzero(ok)[0]:
        if k[i]==1:continue
        c,r=px([ruta[i,:2]])[0]
        if 0<=c<W and 0<=r<H:m[r,c]=True;Y[r,c]=vals[i]
    d,ix=ndi.distance_transform_edt(~m,return_indices=True);return Y[ix[0],ix[1]]
dp=dist(lin>0);yp=cercaY(np.array(D['y']));yb=np.minimum(cercaY(np.array(D['yl'])),cercaY(np.array(D['yr'])))
calle=ndi.binary_dilation(sube((t==2).astype(float))>.5,iterations=5)
dom=xu|(dist(rio)<.045)|((dp<.17)&(XX<32.3)&(XX>26.5)&(ZZ>78.0));dom&=~calle;dom=ndi.binary_opening(ndi.binary_closing(dom,iterations=4),iterations=4);l,n=ndi.label(dom);dom=l==1+np.argmax(ndi.sum(dom,l,range(1,n+1)));dom=ndi.binary_fill_holes(dom);dom=(ndi.gaussian_filter(dom.astype(float),5)>.5)&~calle
cb=dist(~dom)                                             # distancia al borde, por dentro
# ---- suelo viejo, sin huecos
m=~np.isnan(g);ix=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True);g=g[ix[0],ix[1]];G=ndi.gaussian_filter(sube(g),4)
# ---- agua de la marisma: por color, más los surcos finos trazados a mano sobre la foto
B=cv2.GaussianBlur(O,(0,0),1.1).astype(int);b_,g_,r_=B[...,0],B[...,1],B[...,2];lum=(r_+g_+b_)/3
ag=(((b_-r_>=2)&(g_-r_>=6)&(lum<98))|((b_-r_>=8)&(lum<112)))&xu
c=lambda a,b:(23+a/160,78+b/160)                          # trazas en píxeles del recorte 23..32,6 / 78..82,2
ag&=~rel([c(1046,232),c(1480,60),c(1500,300),c(1010,470),c(1000,330)])&~rel([c(60,285),c(330,345),c(300,225),c(150,250)])&~rel([c(690,0),c(1500,0),c(1500,62),c(690,62)])
fin=np.zeros((H,W),np.uint8)
for w,L in((5,[(38,300),(40,262),(46,232),(60,208)]),(4,[(650,122),(672,112),(690,135),(712,160),(728,178)]),(4,[(600,300),(616,278),(640,250),(672,240)]),(5,[(868,265),(905,280),(932,296),(950,342),(972,368),(990,412),(1006,440),(1024,446)]),(5,[(1036,232),(1050,262),(1046,300),(1020,318)]),(4,[(1046,318),(1080,322),(1092,352),(1100,380)]),
  (6,[(1216,46),(1238,74),(1276,98),(1304,124),(1334,146),(1342,166)]),(4,[(1180,206),(1150,212),(1100,214),(1072,210)]),(4,[(420,290),(424,262),(450,246)]),(4,[(1425,122),(1465,120)])):cv2.polylines(fin,[px([c(*a) for a in L])],False,1,w)
for cc,ax in(((1326,186),(20,18)),((1392,163),(32,13)),((1303,88),(17,13)),((90,292),(34,13))):o=px([c(*cc)])[0];cv2.ellipse(fin,tuple(int(a) for a in o),ax,-8,0,360,1,-1)
ag=ndi.binary_opening(ag,iterations=1);ag=ndi.binary_closing(ag,iterations=3);l,n=ndi.label(ag);ag=np.isin(l,1+np.where(ndi.sum(ag,l,range(1,n+1))>260)[0])|((fin>0)&xu)
ag&=(dp>.20)|(XX<26.4);ag&=cb>.05;ag=ndi.gaussian_filter(ag.astype(float),1.6)>.5
sd=dist(ag)-dist(~ag)                                     # + tierra, - agua
rd=dist(rio)-dist(~rio)
# ---- alturas
T=.0290+.0022*ndi.gaussian_filter(np.random.default_rng(3).standard_normal((H,W)),14)*40
este=np.maximum(0,ndi.gaussian_filter(G,30)-.036);T=T+.55*este    # hacia A Ponte Muíños el terreno sube
WL=.0165+.55*este*.98                                      # nivel del agua: llano al oeste, charcas algo más altas al este
l,n=ndi.label(ag)
for i in range(1,n+1):
    mk=l==i;WL_=np.median(WL[mk]) if mk.sum()<9000 else .0165;WL[ndi.binary_dilation(mk,iterations=14)]=WL_
pro=np.where(sd>0,WL+(T-WL)*ss(0,.034,sd),WL-.0085*ss(0,.05,-sd))
pro=np.where(sd>.034,T,pro);lom=rel([c(648,60),c(672,60),c(965,480),c(935,490)])|rel([c(818,60),c(842,60),c(1040,446),c(1012,452)]);pro+=.006*ndi.gaussian_filter(lom.astype(float),5)   # los dos diques viejos
w=ss(.02,.24,cb)*(ZZ>78.0);tie=G*(1-w)+pro*w
wp=ss(.30,.15,dp);tie=tie*(1-wp)+(yb-.0015)*wp;tie=np.where(dp<.125,np.minimum(tie,yp-.006),tie)
RL=.008-.037*np.maximum(ss(26.3,24.9,XX),ss(32.3,32.9,XX))  # nivel del río
norte=ZZ<(ndi.gaussian_filter1d(np.array([np.mean(ZZ[:,i][rio[:,i]]) if rio[:,i].any() else np.nan for i in range(W)]),1) )[None,:]
an=np.where(norte,.085,.05);be=ss(0,1,(rd+an)/(an+.02));y=np.where(rd<.02,(RL-.016)*(1-be)+tie*be,tie);y=np.where(dp<.125,np.minimum(y,yp-.006),y)
y=ndi.gaussian_filter(y,1.2)
# ---- plantas: 1 junco (oliva), 2 pradera parda, 3 hierba viva, 4 dique, 5 orilla del río
bl=cv2.GaussianBlur(O,(0,0),5).astype(float);rr,gg,bb=bl[...,2],bl[...,1],bl[...,0];pl=np.ones((H,W),np.uint8);pl[(rr-gg>-4)&(lum<110)]=2;pl[(2*gg-rr-bb>34)]=3;pl[lom]=4;pl[(rd<.07)&(cb<.4)&(ZZ<78.45)&((dp>.13))]=5;pl[norte&(rd>-.1)]=5;pl=cv2.medianBlur(pl,9);pl[(dp<.15)&(rd>.03)]=0
ma=cv2.GaussianBlur(O,(0,0),2.2).astype(float).mean(2);ma=ma-cv2.GaussianBlur(O,(0,0),26).astype(float).mean(2);ma[ndi.binary_dilation(ag,iterations=6)|~dom]=0;ma=np.clip(128+ma*3,0,255)
K=2;png=np.dstack([ma[::K,::K],pl[::K,::K]*40.,np.clip(128+np.where(dom,np.where(rd<.12,np.minimum(sd,np.maximum(rd,-.2)),sd),.4)*600,0,255)[::K,::K]]).astype(np.uint8);png=np.dstack([png[...,2],png[...,1],png[...,0]])[...,::-1];cv2.imwrite('xunqueira_suelo.png',png,[9,9])
# ---- rejilla de la malla
Q=4;y=np.where(dom,y,G-.003);gyy=y[Q//2::Q,Q//2::Q];gd=ndi.binary_dilation(dom,iterations=10)[Q//2::Q,Q//2::Q]   # un poco más allá del borde, por debajo del suelo viejo: así no queda rendija
gw=np.where(ndi.binary_dilation(ag,iterations=5),WL,-1)[Q//2::Q,Q//2::Q];gr=np.where(ndi.binary_dilation(rio,iterations=3)&dom,RL,-1)[Q//2::Q,Q//2::Q]
e16=lambda a:base64.b64encode(np.clip(np.round((a+.05)*10000),0,65535).astype('<u2').tobytes()).decode()
cs,_=cv2.findContours(dom.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);C=max(cs,key=cv2.contourArea);C=cv2.approxPolyDP(C,2.2,True)[:,0,:];con=[round(float(v),3) for a in C for v in(X0+(a[0]+.5)/R,Z0+(a[1]+.5)/R)]
# ---- aves: garzas en la orilla de los canales, garcetas y ánades en el agua
rng=np.random.default_rng(11);gar=[]
cand=np.argwhere((sd<-.004)&(sd>-.03)&(cb>.25)&(WL<.02));cand=cand[rng.permutation(len(cand))]
for j,i in cand:
    x,z=xs[i],zs[j]
    if all(math.hypot(x-a[0],z-a[1])>.55 for a in gar) and len(gar)<20:gar.append([round(x,3),round(z,3),round(float(y[j,i]),4),round(float(rng.uniform(0,6.28)),2),int(rng.random()<.45)])
pat=[];cand=np.argwhere((sd<-.07)&(cb>.25)&(WL<.02));cand=cand[rng.permutation(len(cand))]
for j,i in cand:
    if all(math.hypot(xs[i]-a[0],zs[j]-a[1])>.35 for a in pat) and len(pat)<14:pat.append([round(xs[i],3),round(zs[j],3),round(float(WL[j,i]),4)])
json.dump({'x':X0,'z':Z0,'p':Q/R,'w':gyy.shape[1],'h':gyy.shape[0],'png':[png.shape[1],png.shape[0],R/K],'y':e16(np.where(gd,gyy,-.05)),'a':e16(np.where(gd,gw,-1)),'r':e16(gr),'c':con,'gar':gar,'pat':pat},open('xunqueira.json','w'),separators=(',',':'))
print('rejilla',gyy.shape,'dentro',int(gd.sum()),'agua',int((gw>0).sum()),'río',int((gr>-.04).sum()),'contorno',len(C),'garzas',len(gar),'patos',len(pat))
if len(sys.argv)>3:                                       # foto de comprobación
    V=O.copy();V[ag]=(255,120,0);V[rio]=(200,160,0);cv2.drawContours(V,[C],-1,(0,0,255),2);V[lin>0]=(0,255,255);cv2.imwrite(sys.argv[3]+'_a.jpg',V);cv2.imwrite(sys.argv[3]+'_y.png',np.clip((np.where(dom,y,0)+.03)*2600,0,255));cv2.imwrite(sys.argv[3]+'_p.png',png)
