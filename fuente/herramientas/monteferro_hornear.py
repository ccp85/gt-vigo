# Monteferro: malla del terreno con el cantil, lámina de color, sendas, matas, bolos, islotes y espuma; quita árboles de las sendas y los cubos de escollera
# Se trabaja en una carpeta aparte (la actual) con h/: tris.json y ras.npz (bouzas_glbtris.mjs y monteferro_ras.py sobre baiona.glb, ver nigran_hornear.py),
# las capturas de la ortofoto PNOA del IGN que lee monteferro_geo.py (solo como referencia de manchas y sitios) y los ficheros de antes de esta pasada
# (git show 1b61ad2:<fichero>): inst0.json=baiona_inst, extras0.json=vigo_extras, nigran0.json=nigran_detalle, canido0.json=canido_nucleo, jardin0.json=baiona_jardin.
# gg.npy: alturas del suelo de Patos medidas en el juego con __dbg.s cada 0,025 desde (-32.5, 128.5), 521 x 261.
# Orden: monteferro_hornear.py y después patos_hornear.py (completa monteferro_detalle.json). Rutas de trabajo: cambiar RAIZ.
import json,math,sys,os,numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
import monteferro_geo as geo,monteferro_ras as ras
RAIZ='/home/claude/gt-vigo/';rng=np.random.default_rng(7)
S=.04;X0,Z0=-47.8,126.4;GW,GH=421,366;X1,Z1=X0+(GW-1)*S,Z0+(GH-1)*S    # malla
# ---- rásteres finos de la maqueta (4 muestras por celda)
R=100;ras.X0,ras.X1,ras.Z0,ras.Z1,ras.RES=X0-.005,X1+.005,Z0-.005,Z1+.005,R;ras.W=int(round((ras.X1-ras.X0)*R));ras.H=int(round((ras.Z1-ras.Z0)*R))
Yt,_=ras.ras(['tierra','verde','verde_paseo','roca','playa']);Y,C=ras.ras(ras.O);cl=lambda *n:np.isin(C,[ras.O.index(q)+1 for q in n])
H,W=C.shape;xs=ras.X0+(np.arange(W)+.5)/R;zs=ras.Z0+(np.arange(H)+.5)/R;XX,ZZ=np.meshgrid(xs,zs)
edt=lambda m:nd.distance_transform_edt(~m)/R
MAR=(C<=1);dsea=edt(MAR);dland=edt(~MAR)
N=json.load(open('h/nigran0.json'));sl=N['suelo'];k=(np.frombuffer(sl['k'].encode(),np.uint8)-48).reshape(sl['h'],sl['w'])
i=np.clip(np.round((XX-sl['x0'])/sl['s']).astype(int),0,sl['w']-1);j=np.clip(np.round((ZZ-sl['z0'])/sl['s']).astype(int),0,sl['h']-1);NIG=(k[j,i]>0)&(XX>=sl['x0'])&(ZZ>=sl['z0'])&(ZZ<140.2)&(XX<-33.4)
dur=edt(cl('edificios','aceras'));dcal=edt(cl('calzada'))
costaE=(XX>-36.5)&(XX<-31.28)&(ZZ<134.05)&(dsea<.42)&~MAR
costaS=(XX<-37.6)&(ZZ>137.2)&(dsea<.3)&~MAR
M=(NIG|costaE|costaS|((XX<-35.4)&cl('roca','tierra','verde','muro_costa','zocalo')&(ZZ<130))|((XX<-37.6)&cl('muro_costa','zocalo','roca','muelles','piezas')))&~MAR&(dur>.045)&(dcal>.0)
M=nd.binary_closing(M,iterations=4)&~MAR&(dur>.045)&~cl('calzada');M|=cl('calzada')&(XX<-36.9)&(ZZ<136.2)&(ZZ>131);M=nd.binary_closing(M,iterations=3)&~MAR;hh=nd.binary_fill_holes(M|MAR)&~M&~MAR;lh,nh=nd.label(hh);zh=nd.sum(hh,lh,range(1,nh+1));M|=np.isin(lh,1+np.where(zh<2500)[0]);lb,n=nd.label(M);sz=nd.sum(M,lb,range(1,n+1));M=np.isin(lb,1+np.where(sz>3000)[0])
# falda bajo el agua: hasta 0,34 u mar adentro delante de la tierra de Monteferro
idx=nd.distance_transform_edt(MAR,return_distances=False,return_indices=True);SK=MAR&(dland<.34)&(edt(M)<.4)
# ---- ruido
def fb(sx,sz,oc=4,g=.5,seed=1):
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);a=1;t=0
    for q in range(oc):
        w,h=max(4,int((X1-X0)/sx*2**q)+3),max(4,int((Z1-Z0)/sz*2**q)+3);o+=a*cv2.resize(r.random((h,w)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);t+=a;a*=g
    return o/t
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# ---- clases de la ortofoto (solo como referencia de manchas)
O=geo.orto(ras.X0,ras.X0+W/R+.02,ras.Z0,ras.Z0+H/R+.02,R)[:H,:W].astype(np.float32);ok=O.sum(2)>40;O=cv2.GaussianBlur(O,(0,0),3);B_,G_,R_=[O[...,q] for q in range(3)];L=O.mean(2)
clara=ss(88,125,L)*ss(-6,8,R_-B_)*ok
n1=fb(.9,.9,5,.55,3);n2=fb(.16,.16,4,.6,4);n3=fb(.35,.35,4,.55,9)
bz=ss(.16,.55,.62-dsea+(n1-.5)*.5)                                      # franja de costa
oeste=ss(-44.7,-45.5,XX+(n1-.5)*.9)                                    # el cantil ancho del oeste
norte=ss(129.9,129.2,ZZ+(n1-.5)*1.2)*(XX<-37.5)
roca=np.clip(np.maximum.reduce([ss(.3,.0,dsea-.06+(n2-.5)*.25),bz*np.maximum(clara,.55*norte),oeste*(.62+.38*clara)]),0,1);roca[~(M|SK)]=0;roca[SK]=1
# estratos: costillas casi norte-sur, como en las lajas de Patos y Monteferro
an=math.radians(14);U=XX*math.cos(an)+ZZ*math.sin(an)+(n3-.5)*.5;V=ZZ*math.cos(an)-XX*math.sin(an)
def lad(p,seed):
    f=U/p+(fb(.8,.8,3,.5,seed)-.5)*2.4;t=f-np.floor(f);return np.where(t<.72,t/.72,(1-t)/.28)*(.35+.65*np.random.default_rng(seed).random(4096)[(np.floor(f).astype(int))%4096])
rel=.5*lad(.34,21)+.32*lad(.15,22)+.3*fb(.12,.3,3,.6,23)+.35*(1-np.abs(2*fb(.55,.9,4,.55,24)-1))
rel=(rel-.45)
camino=np.zeros((H,W),np.uint8);TR=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'monteferro_sendas.json')));AN=np.zeros((H,W),np.float32)
def linea(P,w,img,v=255):
    P=np.array(P,float);u=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.arange(0,u[-1],.05)
    from scipy.interpolate import PchipInterpolator as PC;Q=np.c_[PC(u,P[:,0])(q),PC(u,P[:,1])(q)];Q+=np.c_[np.interp(q,np.arange(0,u[-1]+.3,.3),np.random.default_rng(int(abs(P[0,0]*997))).normal(0,.018,len(np.arange(0,u[-1]+.3,.3)))),np.zeros(len(q))]
    cv2.polylines(img,[np.round(np.c_[(Q[:,0]-ras.X0)*R,(Q[:,1]-ras.Z0)*R]*16).astype(np.int32)],False,v,max(1,int(round(w*R))),cv2.LINE_AA,4);return Q
SEND=[]
for t in TR:SEND.append((t['w'],linea(t['p'],t['w'],camino)))
cam=cv2.GaussianBlur(camino.astype(np.float32)/255,(0,0),1.0);dcam=edt(camino>90)
mx,mz=N['monumento'][:2];dmo=np.hypot(XX-mx,ZZ-mz)
lib=ss(.02,.12,dcam)*ss(.05,.18,dcal)*ss(.02,.15,edt(~M&~SK&~MAR))*ss(.3,.5,dmo)
for q in N['bateria']['canones']+N['bateria']['bunkers']:lib*=ss(.07,.15,np.hypot(XX-q[0],ZZ-q[1]))
fx,fz=-45.46,129.12                                                    # baliza de Punta Lameda
lib2=ss(.05,.13,np.hypot(XX-fx,ZZ-fz))
# ---- altura
A=np.where(Yt>-5,Yt,np.nan);fil=nd.distance_transform_edt(np.isnan(A),return_distances=False,return_indices=True);YF=np.nan_to_num(A[fil[0],fil[1]]);
Hi=YF.copy();e=ss(-.01,.13,dland+(n2-.5)*.09);prof=-.028-.5*np.maximum(0,dland-.03)
Hi=np.where(MAR,np.maximum(YF,0.02)*(1-e)+prof*e,Hi)
amp=roca*lib*np.where(MAR,.17*(1-ss(.18,.34,dland)),.03+.13*ss(.7,.0,dsea))
Hi=Hi+np.where(MAR,rel*amp,np.maximum(-.1,rel+.12)*amp)
# el morro de Punta Lameda
dm=np.hypot((XX-fx)/.95,(ZZ-fz-.02));Hi=np.where(M,np.maximum(Hi,0),Hi)
plano=float(np.nanmedian(Hi[(np.hypot(XX-fx,ZZ-fz)<.06)]))
Hi=Hi*lib2+(plano+.004)*(1-lib2)
Hi=np.where(M|SK,Hi,YF)
g=lambda a:a[np.minimum(np.round((np.arange(GH)*S+Z0-ras.Z0)*R).astype(int),H-1)][:,np.minimum(np.round((np.arange(GW)*S+X0-ras.X0)*R).astype(int),W-1)]
Hs=cv2.GaussianBlur(Hi.astype(np.float32),(0,0),1.2);HG=g(Hs).astype(np.float32);MG=nd.binary_dilation(g(M|SK),iterations=1)
# que la maqueta de debajo no asome entre puntos
gi=((XX-X0)/S).astype(np.float32);gj=((ZZ-Z0)/S).astype(np.float32);bajo=np.where(M,YF+.003,-9)
for it in range(8):
    d=bajo-cv2.remap(HG,gi,gj,cv2.INTER_LINEAR);d=np.where(M,d,0);
    if d.max()<.001:break
    q=np.zeros((GH,GW),np.float32);np.maximum.at(q,(np.clip(np.round(gj[d>.0005]).astype(int),0,GH-1),np.clip(np.round(gi[d>.0005]).astype(int),0,GW-1)),d[d>.0005]);HG+=q*.9
print('asoma',it,round(float(d.max()),4))
# junto a la carretera no se pasa de su altura
yc=np.where(cl('calzada'),Y,np.nan);fc=nd.distance_transform_edt(np.isnan(yc),return_distances=False,return_indices=True);yc=yc[fc[0],fc[1]]
HG=np.where(g(dcal)<.055,np.minimum(HG,g(nd.minimum_filter(yc,9))-.004),HG)
# celdas dibujadas
cM=g(M|SK);dibu=(cM[:-1,:-1]&cM[1:,:-1]&cM[:-1,1:]&cM[1:,1:]);print('celdas',dibu.sum())
np.concatenate([np.array([GW,GH],np.int16).tobytes() and np.array([GW,GH],np.int16),np.clip(np.round(HG*8000),-32000,32000).astype(np.int16).ravel()]).tofile('h/a.bin')
open(RAIZ+'monteferro_malla.bin','wb').write(open('h/a.bin','rb').read()+np.packbits(dibu.ravel()).tobytes())
# ---- lámina de color
K=lambda h:np.array([int(h[q:q+2],16) for q in(1,3,5)],np.float32)
mix=lambda a,b,t:a+(b-a)*t[...,None]
ver=mix(np.broadcast_to(K('#4b4f2a'),(H,W,3)),K('#655039'),ss(.44,.62,n1));ver=mix(ver,K('#3f4a28'),ss(.52,.68,n3)*.8);ver=mix(ver,K('#5f6f34'),ss(.6,.75,fb(.22,.22,3,.6,31))*.75)
mat=mix(np.broadcast_to(K('#69703a'),(H,W,3)),K('#85834a'),ss(.4,.65,n3));mat=mix(mat,K('#6d5a42'),ss(.55,.7,n1)*.7);mat=mix(mat,K('#4f5c2e'),ss(.55,.7,n2)*.6)
sec=mix(np.broadcast_to(K('#8f8a55'),(H,W,3)),K('#a59768'),ss(.4,.6,n3))
arb=np.zeros((H,W),np.float32)
INS=json.load(open('h/inst0.json'));
for a in INS['arboles']:
    if X0<a[0]<X1 and Z0<a[1]<Z1:cv2.circle(arb,(int((a[0]-ras.X0)*R),int((a[1]-ras.Z0)*R)),14,1,-1)
arb=cv2.GaussianBlur(arb,(0,0),9);C_=mix(mat,ver,ss(.25,.75,arb));C_=mix(C_,sec,ss(105,135,L)*(1-ss(.2,.7,arb))*ok*(dsea>.25)*.8)
tr=(U*3.1);roc=mix(np.broadcast_to(K('#a4957f'),(H,W,3)),K('#bdae97'),ss(.35,.65,n2));roc=mix(roc,K('#8a7a66'),ss(.5,.75,fb(.07,.5,4,.6,41))*.8);roc=mix(roc,K('#b98a5c'),ss(.6,.75,fb(.3,.5,4,.55,42))*.55);roc=mix(roc,K('#7d8058'),ss(.62,.72,fb(.1,.1,3,.6,43))*.5*ss(.05,.3,dsea))
roc=roc*(1-.28*np.clip(-(nd.gaussian_laplace(Hi.astype(np.float32),3)*-1)*60,0,1))[...,None]
hs=Hi;roc=mix(roc,K('#6f6455'),ss(.05,-.005,hs));roc=mix(roc,K('#3f3f2e'),ss(-.012,-.04,hs))
rr=ss(.38,.62,roca+(n2-.5)*.5);roc=roc*.88;C_=mix(C_,roc,rr)
exp=ss(.34,.2,dmo+(n2-.5)*.12);C_=mix(C_,mix(np.broadcast_to(K('#8c8752'),(H,W,3)),K('#a89a6c'),ss(.4,.62,n2)),exp)
apa=np.zeros((H,W),np.float32);cv2.fillPoly(apa,[np.round(np.c_[(np.array([-41.86,-41.62,-41.6,-41.66,-41.86])-ras.X0)*R,(np.array([132.38,132.4,132.75,133.12,133.1])-ras.Z0)*R]).astype(np.int32)],1);apa=ss(.3,.7,cv2.GaussianBlur(apa,(0,0),3)+(n2-.5)*.4)
sab=mix(np.broadcast_to(K('#bfa27a'),(H,W,3)),K('#d0b892'),ss(.35,.65,n2));C_=mix(C_,sab,np.maximum(apa,cam)*.93)
lin=np.zeros((H,W),np.uint8)
for w,Q in SEND:
    if w>.035:cv2.polylines(lin,[np.round(np.c_[(Q[:,0]-ras.X0)*R,(Q[:,1]-ras.Z0)*R]*16).astype(np.int32)],False,255,1,cv2.LINE_AA,4)
C_=mix(C_,K('#8a8a52'),cv2.GaussianBlur(lin.astype(np.float32)/255,(0,0),.8)*.7)
C_*=(1+(rng.random((H,W))-.5)*.16)[...,None]
im=np.clip(C_,0,255).astype(np.uint8)[...,::-1];im=cv2.resize(im,(2048,int(2048*H/W)),interpolation=cv2.INTER_CUBIC);cv2.imwrite(RAIZ+'monteferro_suelo.jpg',im,[1,88]);cv2.imwrite('h/suelo_v.jpg',cv2.resize(im,(1400,int(1400*H/W))))
# ---- alturas para lo demás
hy=lambda x,z:float(cv2.remap(HG,np.float32([[(x-X0)/S]]),np.float32([[(z-Z0)/S]]),cv2.INTER_LINEAR)[0,0])
at=lambda a,x,z:a[min(H-1,max(0,int((z-ras.Z0)*R))),min(W-1,max(0,int((x-ras.X0)*R)))]
r4=lambda v:round(float(v),4)
OUT={'suelo':[r4(ras.X0),r4(ras.Z0),r4(W/R),r4(H/R)],'malla':[X0,Z0,S],'faro':[fx,fz,r4(hy(fx,fz))]}
mt=[];hel=[];bol=[];isl=[]
T_=ss(.2,.75,arb)
for _ in range(60000):
    x,z=X0+rng.random()*(X1-X0),Z0+rng.random()*(Z1-Z0)
    if not at(M,x,z) or at(dcam,x,z)<.035 or at(dcal,x,z)<.07 or at(dmo,x,z)<.4 or at(apa,x,z)>.2 or math.hypot(x-fx,z-fz)<.16:continue
    r_,t=at(rr,x,z),at(T_,x,z);q=rng.random()
    if len(mt)<4300 and r_<.5 and q<(1-t)*.9*(.35+at(n3,x,z))+.10:mt.append([r4(x),r4(z),r4(hy(x,z)),round(.013+.018*rng.random()**1.5,4),int(rng.integers(100))])
    elif len(mt)<4300 and .5<=r_<.95 and q<.07:mt.append([r4(x),r4(z),r4(hy(x,z)),round(.008+.009*rng.random(),4),int(rng.integers(100))])
    elif len(hel)<2600 and t>.5 and q<.5:hel.append([r4(x),r4(z),r4(hy(x,z)),round(.007+.008*rng.random(),4),int(rng.integers(100))])
for _ in range(90000):
    if len(bol)>=3600:break
    x,z=X0+rng.random()*(X1-X0),Z0+rng.random()*(Z1-Z0);
    if not(at(M,x,z) or at(SK,x,z)) or at(rr,x,z)<.6 or at(lib,x,z)<.5 or at(lib2,x,z)<.8:continue
    d=at(dsea,x,z)-at(dland,x,z)
    if rng.random()>math.exp(-max(0,d)/.16)+.05:continue
    if d<-.2 and rng.random()<.7:continue
    e=.010+.038*rng.random()**2.6*(1.2 if d<.12 else .7);bol.append([r4(x),r4(z),r4(hy(x,z)),r4(e),round(rng.random(),3)])
# islotes y bajos delante de los cantiles, con su espuma
for _ in range(9000):
    if len(isl)>=150:break
    x,z=X0+rng.random()*(-34-X0),Z0+rng.random()*(Z1-Z0);
    if not at(MAR,x,z) or not .2<at(dland,x,z)<.62 or (z>137.5 and x>-41.5) or (x>-36 and z>129):continue
    if any((x-a[0])**2+(z-a[1])**2<.12 for a in isl[-400:]):continue
    e=.05+.075*rng.random()**2;isl.append([r4(x),r4(z),r4(e),round(rng.random(),3)])
    for _k in range(int(rng.integers(1,5))):
        a=rng.random()*6.28;q=e*(1.1+rng.random());isl.append([r4(x+math.cos(a)*q),r4(z+math.sin(a)*q),r4(e*(.25+.35*rng.random())),round(rng.random(),3)])
OUT.update(matas=mt,helechos=hel,bolos=bol,islotes=isl)
# espuma: contorno de la rompiente
cn,_=cv2.findContours(((dland<.02)|(~MAR)).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);esp=[]
for c in cn:
    c=c[:,0,:]
    if len(c)<900:continue
    P=np.c_[ras.X0+(c[:,0]+.5)/R,ras.Z0+(c[:,1]+.5)/R];P=nd.gaussian_filter1d(P,6,axis=0,mode='nearest')[::7];run=[]
    for x,z in P:
        b=x<ras.X0+.05 or z<ras.Z0+.05 or z>ras.Z0+H/R-.05 or x>-33.2 or at(SK,x,z)==0
        if b:
            if len(run)>20:esp.append(run)
            run=[]
        else:run+=[r4(x),r4(z)]
    if len(run)>20:esp.append(run)
OUT['espuma']=esp
OUT['postes']=[[r4(p[0]),r4(p[1]),r4(hy(*p))] for p in[(-37.62,135.28),(-35.86,131.15),(-37.05,129.18),(-44.42,129.98),(-45.05,135.65),(-41.62,133.22),(-40.45,137.68)]]
OUT['bancos']=[[r4(p[0]),r4(p[1]),r4(hy(p[0],p[1])),p[2]] for p in[(-45.32,133.5,3.14),(-45.2,135.0,3.14),(-36.55,128.55,-1.57),(-44.75,130.9,3.3),(-41.2,132.85,1.57),(-41.62,132.3,-1.57)]]
json.dump(OUT,open(RAIZ+'monteferro_detalle.json','w'),separators=(',',':'));print({k:len(v) for k,v in OUT.items()},[len(e) for e in esp])
# ---- fuera los árboles de encima de sendas, explanada, aparcamiento y roca viva
Q=[];n0=0
for a in INS['arboles']:
    if X0<a[0]<X1 and Z0<a[1]<Z1 and at(M,a[0],a[1]) and (at(dcam,a[0],a[1])<.028 or at(dmo,a[0],a[1])<.43 or at(apa,a[0],a[1])>.3 or at(rr,a[0],a[1])>.72):n0+=1;continue
    Q.append(a)
INS['arboles']=Q;b=json.dumps(INS,separators=(',',':')).encode();open(RAIZ+'baiona_inst.json','wb').write(b);print('fuera',n0)
ex=json.load(open('h/extras0.json'));n=len(ex['cajas']);ex['cajas']=[q for q in ex['cajas'] if not(q[8]==12 and -48<q[0]<-31.2 and 126<q[1]<141)];print('cubos',n-len(ex['cajas']));e=json.dumps(ex,separators=(',',':')).encode();open(RAIZ+'vigo_extras.json','wb').write(e)
def emp(b,f,W=2048):
    d=len(b).to_bytes(4,'little')+b;px=math.ceil(len(d)/3);h=math.ceil(px/W);a=np.zeros(W*h*3,np.uint8);a[:len(d)]=np.frombuffer(d,np.uint8);Image.fromarray(a.reshape(h,W,3),'RGB').save(f,compress_level=9)
emp(b,RAIZ+'baiona_inst_json.png');emp(e,RAIZ+'vigo_extras_json.png')
