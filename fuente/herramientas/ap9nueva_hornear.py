# Hornea la calzada nueva de la AP-9 (vigo_ap9nueva.json, vigo_ap9nueva.bin y vigo_ap9nueva.png; los lee fuente/ap9nueva.js)
# y recoloca los adornos de edit_ap9norte.py (herramientas/ap9nueva_datos.json, que edit_ap9nueva.py mete en las páginas).
# Uso, desde la raíz del repositorio: python3 fuente/herramientas/ap9nueva_hornear.py
# (con numpy, scipy, shapely ≥2.1, pillow y meshoptimizer en /tmp/mo: npm i meshoptimizer@0.21)
# 1) eje: "Autoestrada do Atlántico" de vigo_calles.json + el hueco de Teis (115,5–118,5) + túneles da Madroa y de Teis,
#    que en el mapa no tenían carretera (quedan como trinchera abierta).
# 2) altura: la de la calzada de las zonas, suavizada con una gaussiana de 0,8 u; todos los ramales salen del MISMO campo
#    de alturas, así que en incorporaciones y salidas no hay escalones. En el Ponte de Rande se respeta el tablero.
# 3) plataforma = unión de las bandas de cada sentido (3 carriles + arcén) y ramales (1 carril), troceada en malla.
# 4) mediana entre sentidos y biondas SOLO en el borde de la unión: nunca pueden quedar dentro de un carril.
# 5) atlas de 2 u (64 px): R·256+G = altura/6 u; B = distancia al borde de la plataforma (−0,1 … +0,7 u).
import os,sys,subprocess,glob,json,struct,math,gzip
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage
import shapely
from shapely.geometry import LineString,Polygon,Point,box,MultiPolygon
from shapely.ops import unary_union
G=os.getcwd()+'/';TMP='/tmp/ap9nueva';os.makedirs(TMP,exist_ok=True);HERR=os.path.dirname(os.path.abspath(__file__))
for f in glob.glob(G+'*_partes.json'):
  id=os.path.basename(f)[:-12];pj=json.load(open(f));out=f'{TMP}/t_{id}.json'
  if pj.get('formato')!='png' or id not in('teis','rande','este','puerto','centro','hueco3','peinador') or os.path.exists(out):continue
  b=b''.join(np.asarray(Image.open(f'{G}{id}_glb_{i+1}.png')).tobytes() for i in range(pj['partes']))
  n=struct.unpack('<I',b[:4])[0];open(f'{TMP}/{id}.glb','wb').write(b[4:4+n])
  r=subprocess.run(['node','--max-old-space-size=5000',HERR+'/ap9liso_glb.mjs',f'{TMP}/{id}.glb','^(puente|calzada|carril)',out],capture_output=True)
  if r.returncode:print('sin',id,r.stderr.decode()[-300:])
M=json.load(open(G+'vigo_mapa.json'));A=np.frombuffer(gzip.open(G+'vigo_mapa.rgba.gz').read(),np.uint8).reshape(M['h'],M['w'],4)
C=json.load(open(G+'vigo_calles.json'))
def czv(x,y):
  fx=(x-M['ox'])*M['res'];fy=(y-M['oy'])*M['res'];i=np.floor(fx).astype(int);j=np.floor(fy).astype(int);u=fx-i;v=fy-j
  Z=lambda a,b:A[b,a,1]/255*M['zmax'];return (Z(i,j)*(1-u)+Z(i+1,j)*u)*(1-v)+(Z(i,j+1)*(1-u)+Z(i+1,j+1)*u)*v
P2=lambda l:[tuple(l[i:i+2]) for i in range(0,len(l),2)]
LN=[P2(l) for e in C if e[0]=='Autoestrada do Atlántico' for l in e[2]];NAP=len(LN)
LN+=[[(116.832,6.019),(118.497,4.61)],[(118.899,4.101),(115.466,6.771)]]
TUNI=len(LN)
LN+=[P2(l) for e in C if e[0]=='Túnel da Madroa' for l in e[2]]
TUNF=len(LN)
LN+=[P2(l) for e in C if e[0]=='Túnel de Teis' for l in e[2]]
LN=[[p for k,p in enumerate(l) if k==0 or math.dist(p,l[k-1])>1e-4] for l in LN]
OTRAS=[LineString(P2(l)) for e in C if e[0] not in('Autoestrada do Atlántico','Túnel da Madroa','Túnel de Teis','Ponte de Rande','Túnel de Candeán') for l in e[2] if len(l)>=4 and max(l[::2])>95 and min(l[1::2])<50]
S=[];LID=[];TG=[]
for li,l in enumerate(LN):
  for a,b in zip(l,l[1:]):
    d=math.dist(a,b);n=max(1,round(d/.04))
    for k in range(n):S.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));LID.append(li);TG.append(((b[0]-a[0])/d,(b[1]-a[1])/d))
  S.append(l[-1]);LID.append(li);TG.append(TG[-1])
S=np.array(S);LID=np.array(LID);TG=np.array(TG);N=len(S);TS=cKDTree(S);NR=np.c_[-TG[:,1],TG[:,0]]   # derecha del sentido de la marcha
print('muestras',N,'líneas',len(LN))
# ---- alturas de la calzada en cada muestra
T=[];TP=[]
for f in glob.glob(TMP+'/t_*.json'):
  for m in json.load(open(f)):
    P=np.array(m['P']).reshape(-1,3);I=np.array(m['I']).reshape(-1,3)
    if not len(I):continue
    d,_=TS.query(P[I].mean(1)[:,[0,2]],distance_upper_bound=.7);k=np.isfinite(d)
    if k.any():T.append(P[I[k]]);TP.append(np.full(k.sum(),m['name'].startswith('puente_tablero')))
T=np.concatenate(T);TP=np.concatenate(TP);print('triángulos',len(T),'tablero',TP.sum())
cand=[[] for _ in range(N)]
for tri,ip in zip(T,TP):
  x=tri[:,0];y=tri[:,2];h=tri[:,1];cx=x.mean();cy=y.mean();r=np.hypot(x-cx,y-cy).max()
  d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
  if abs(d)<1e-12:continue
  for q in TS.query_ball_point((cx,cy),r+1e-6):
    px,py=S[q];a=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/d;b=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/d;c=1-a-b
    if a>=-1e-6 and b>=-1e-6 and c>=-1e-6:cand[q].append((a*h[0]+b*h[1]+c*h[2],bool(ip)))
NB=[np.array(TS.query_ball_point(S[i],2.4)) for i in range(N)]
def smooth(v,s=.8):
  o=np.empty(N)
  for i in range(N):
    ix=NB[i];w=np.exp(-((S[ix]-S[i])**2).sum(1)/(2*s*s));o[i]=(w*v[ix]).sum()/w.sum()
  return o
tun=(LID>=TUNI)&(LID<TUNF)
def pick(ref,tol):
  raw=np.full(N,np.nan);br=np.zeros(N,bool)
  for i in range(N):
    if tun[i]:continue
    pz=[z for z,p in cand[i] if p];cz=[z for z,p in cand[i] if not p and abs(z-ref[i])<tol]
    if pz:raw[i]=max(pz);br[i]=True
    elif cz:raw[i]=min(cz,key=lambda z:abs(z-ref[i]))
  ok=~np.isnan(raw);t=cKDTree(S[ok]);d,j=t.query(S[~ok]);r=raw.copy();r[~ok]=raw[ok][j]
  for li in range(TUNI,TUNF):   # túneles: rasante recta entre bocas
    ix=np.where(LID==li)[0];a,b=LN[li][0],LN[li][-1];ext=[]
    for e in(a,b):
      dd,jj=t.query(e);ext.append((raw[ok][jj],dd))
    r[ix]=np.nan;r[ix[0]]=ext[0][0] if ext[0][1]<.2 else np.nan;r[ix[-1]]=ext[1][0] if ext[1][1]<.2 else np.nan
  # Madroa: interpola entre los dos lados según el avance
  A0=np.array([134.93,-4.14]);A1=np.array([137.13,-7.98]);z0=np.median(raw[ok][t.query(A0,8)[1]]);z1=np.median(raw[ok][t.query(A1,8)[1]]);u=A1-A0
  k=np.clip(((S-A0)@u)/(u@u),0,1);r[tun]=(z0+(z1-z0)*k)[tun];return raw,r,br
ref=smooth(np.where(tun,2.1,czv(S[:,0],S[:,1])+.02))
for it in range(3):raw,rf,br=pick(ref,.25 if it==0 else .16);ref=smooth(rf)
sm=ref
da=cKDTree(S[br]).query(S)[0];al=np.clip((da-.05)/1.3,0,1);al=al*al*(3-2*al)
SF=rf+al*(sm-rf)
SF=np.where(br,rf,SF)
g=[abs(SF[i+1]-SF[i])/np.hypot(*(S[i+1]-S[i])) for i in range(N-1) if LID[i]==LID[i+1] and not br[i] and np.hypot(*(S[i+1]-S[i]))>.01]
print('sin dato',np.isnan(raw).sum()-tun.sum(),'puente',br.sum(),'pendiente p50 %.3f p95 %.3f p99 %.3f max %.3f'%tuple(np.percentile(g,[50,95,99,100])),'mueve p50/p95/max %.3f %.3f %.3f'%tuple(np.percentile(abs(SF-rf),[50,95,100])))
val=~br;SV=S[val];HV=SF[val];TV=cKDTree(SV)
def H(P,R=.16,TV=TV,SV=SV,HV=HV):
  P=np.atleast_2d(P);d,_=TV.query(P);o=np.empty(len(P))
  for q in range(len(P)):
    ii=TV.query_ball_point(P[q],d[q]+R);dd=np.hypot(*(SV[ii]-P[q]).T);w=np.exp(-(dd-d[q])**2/(2*.055**2));o[q]=(w*HV[ii]).sum()/w.sum()
  return o
# para el terreno cuenta también el tablero de Rande: el estribo sube hasta él y no asoma por encima
HT=lambda P:np.where(TV.query(P)[0]<=TS.query(P)[0]+1e-9,H(P),np.minimum(H(P),H(P,TV=TS,SV=S,HV=SF)))
# ---- sección: ¿sentido principal (tiene el contrario a la izquierda, pegado) o ramal?
main=np.zeros(N,bool);opd=np.full(N,9.);opi=np.full(N,-1)
for i in range(N):
  for j in TS.query_ball_point(S[i],.24):
    if LID[j]==LID[i] or TG[i]@TG[j]>-.7:continue
    v=S[j]-S[i]
    if v@NR[i]<-.03 and abs(v@TG[i])<.03:
      d=np.hypot(*v)
      if d<opd[i]:opd[i]=d;opi[i]=j
for li in range(len(LN)):
  ix=np.where(LID==li)[0];main[ix]=np.mean(opd[ix]<.22)>.45
print('principales',[l for l in range(len(LN)) if main[LID==l][0]])
IZ,DE,RA=.06,.15,.075
pol=[]
def banda(l,a,b,ext0=0,ext1=0):
  P=np.array(l);t=np.diff(P,axis=0);t/=np.hypot(*t.T)[:,None]
  n=np.vstack([t[:1],(t[:-1]+t[1:])/2,t[-1:]]);n/=np.hypot(*n.T)[:,None];r=np.c_[-n[:,1],n[:,0]]
  q=[Polygon([P[i]+r[i]*a,P[i+1]+r[i+1]*a,P[i+1]+r[i+1]*b,P[i]+r[i]*b]).buffer(1e-4) for i in range(len(P)-1)]
  return unary_union([x if x.is_valid else x.buffer(0) for x in q])
EXT={}
for li,l in enumerate(LN):
  ix=np.where(LID==li)[0];run=[]
  def flush():
    if len(run)>=2:
      P=[tuple(S[k]) for k in run]
      m=main[run[0]];pol.append(banda(P,-IZ if m else -RA,DE if m else RA))
      for e in(run[0],run[-1]):
        o=[k for k in TS.query_ball_point(S[e],.06) if LID[k]!=li and not br[k]]
        if o:pol.append(Point(S[e]).buffer(IZ if m else RA))
    run.clear()
  for k in ix:
    if br[k]:flush()
    elif not run or math.dist(S[run[-1]],S[k])>1e-4:run.append(k)
  flush()
U=unary_union(pol)
# área de servizo de San Simón: el borde llega hasta su explanada
sx,sy,stx,sty=137.198,-56.364,-.127,-.992;SA=lambda u,v:(sx+stx*u-sty*v,sy+sty*u+stx*v);AREA=Polygon([SA(-1.0,.08),SA(.9,.08),SA(.82,.235),SA(-.92,.235)]);U=U.union(AREA)
U=U.buffer(.045).buffer(-.045)
# edificios de verdad (no motas del mapa) lejos del eje
i0=int((95-M['ox'])*M['res']);j0=0;sub=np.round(A[:int((50-M['oy'])*M['res']),i0:,0]/40)==3
lab,n=ndimage.label(sub);sz=ndimage.sum(sub,lab,range(n+1));sub=sub&(sz[lab]>=10)
eje=unary_union([LineString(l) for l in LN]).buffer(.085)
B=[]
jj,ii=np.where(sub);px=M['ox']+(ii+i0)/M['res'];py=M['oy']+jj/M['res'];d=TS.query(np.c_[px,py],distance_upper_bound=.75)[0]
for x,y in zip(px[np.isfinite(d)],py[np.isfinite(d)]):B.append(box(x-.027,y-.027,x+.027,y+.027))
EDI=unary_union(B) if B else Polygon()
U=U.difference(EDI.difference(eje)).buffer(-.012).buffer(.012)
U=unary_union([Polygon(p.exterior,[h for h in p.interiors if Polygon(h).area>.012]) for p in getattr(U,'geoms',[U]) if p.area>.02]).simplify(.0025)
CR=unary_union([o for o in OTRAS if o.distance(U)<.4]).buffer(.13)
VERDE=U.buffer(.12).difference(U).difference(CR).difference(EDI)
if br.any():
  pt=unary_union([Point(p).buffer(.2) for p in S[br][::3]]);VERDE=VERDE.difference(pt)
print('plataforma %.1f u², verde %.1f u²'%(U.area,VERDE.area))
def malla(Pg,paso,dz):
  x0,y0,x1,y1=Pg.bounds;V={};F=[];pts=[];shapely.prepare(Pg)
  def vid(p):
    k=(round(p[0],4),round(p[1],4))
    if k not in V:V[k]=len(pts);pts.append(k)
    return V[k]
  # los bordes se cortan a la misma longitud para que no queden rendijas
  for i in range(math.floor(x0/paso),math.ceil(x1/paso)):
    for j in range(math.floor(y0/paso),math.ceil(y1/paso)):
      c=box(i*paso,j*paso,(i+1)*paso,(j+1)*paso)
      if not Pg.intersects(c):continue
      q=c if Pg.contains(c) else Pg.intersection(c)
      for g_ in getattr(q,'geoms',[q]):
        if g_.geom_type!='Polygon' or g_.area<1e-7:continue
        for t in shapely.constrained_delaunay_triangles(g_).geoms:
          r=list(t.exterior.coords)[:3];a=(r[1][0]-r[0][0])*(r[2][1]-r[0][1])-(r[1][1]-r[0][1])*(r[2][0]-r[0][0])
          if abs(a)<1e-8:continue
          if a>0:r=[r[0],r[2],r[1]]
          f=[vid(p) for p in r]
          if len(set(f))==3:F.append(f)
  P=np.array(pts);z=H(P);return np.c_[P[:,0],z+dz,P[:,1]],np.array(F)
Mv={'calzada':malla(U,.08,0),'verde':malla(VERDE,.08,-.003)}
print({k:(len(v),len(f)) for k,(v,f) in Mv.items()})
# ---- marcas viales
LV=[];LF=[]
def tira(q,w,dz=.0016):   # q: lista de puntos
  q=np.array(q)
  if len(q)<2:return
  t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-12;r=np.c_[-t[:,1],t[:,0]]*w/2;h=H(q)+dz;b=len(LV)
  for k in range(len(q)):LV.append((q[k,0]-r[k,0],h[k],q[k,1]-r[k,1]));LV.append((q[k,0]+r[k,0],h[k],q[k,1]+r[k,1]))
  for k in range(len(q)-1):a=b+2*k;LF.extend([(a,a+2,a+1),(a+1,a+2,a+3)])
def dentro(p,i,dash):   # ¿cae en los carriles de otro ramal del mismo sentido?
  for j in TS.query_ball_point(p,.13):
    if LID[j]==LID[i] or abs((p-S[j])@TG[j])>.025 or TG[i]@TG[j]<.3:continue
    o=(p-S[j])@NR[j];a,b=(-.042,.1) if main[j] else(-.04,.04)
    if a+.006<o<b-.006 and (not dash or LID[j]<LID[i]):return True
    if abs(o-a)<.006 and LID[j]<LID[i] or abs(o-b)<.006 and LID[j]<LID[i]:return True
  return False
Ui=U.buffer(-.004);shapely.prepare(Ui)
for li in range(len(LN)):
  ix=np.where(LID==li)[0]
  for off,dash in([(-.042,0),(.0055,1),(.053,1),(.1,0)] if main[ix[0]] else[(-.04,0),(.04,0)]):
    run=[];dist=0
    for n_,k in enumerate(ix):
      p=S[k]+NR[k]*off;ok=not br[k] and Ui.contains(Point(p)) and not dentro(p,k,dash)
      if n_:dist+=np.hypot(*(S[k]-S[ix[n_-1]]))
      if dash and (dist%.24)>.09:ok=False
      if ok and(not run or math.dist(run[-1],p)>.004):run.append(tuple(p))
      elif not ok:
        if len(run)>1:tira(run,.0042 if not dash else .0036)
        run=[]
    if len(run)>1:tira(run,.0042 if not dash else .0036)
Mv['lineas']=(np.array(LV),np.array(LF))
# ---- mediana y biondas (líneas): [tipo, x,y,z…]
BAR=[]
def suelta(tp,run):
  if len(run)>=4:
    q=np.array(run);h=H(q);BAR.append([tp]+[round(float(v),4) for k in range(len(q)) for v in(q[k,0],h[k],q[k,1])])
eti=TS;med=[]
for li in range(len(LN)):
  ix=np.where(LID==li)[0];run=[]
  if not main[ix[0]]:continue
  for k in ix:
    j=opi[k];ok=j>=0 and LID[j]>li and main[j] and opd[k]<.2 and not br[k]
    if ok:
      p=(S[k]+S[j])/2;o=np.hypot(*(S[TS.query_ball_point(p,.2)]-p).T).min();ok=o>.031
    if ok:run.append(tuple(p));med.append((k,p))
    else:suelta('M',run);run=[]
  suelta('M',run)
MP=cKDTree(np.array([p for _,p in med]));fin=[]
for li in range(len(LN)):
  ix=np.where(LID==li)[0]
  for e in(ix[0],ix[-1]):
    if not any(LID[k]!=li for k in TS.query_ball_point(S[e],.06)):fin.append(S[e])
fin+=list(S[br]);FT=cKDTree(np.array(fin));CRb=unary_union([o for o in OTRAS if o.distance(U)<.4]).buffer(.1);shapely.prepare(CRb);AB=AREA.buffer(.02)
for p in getattr(U,'geoms',[U]):
  for an in[p.exterior,*p.interiors]:
    L=an.length;n=max(8,round(L/.05));pts=[an.interpolate(L*k/n) for k in range(n+1)]
    pi=U.buffer(-.007);run=[]
    for q in pts:
      xy=(q.x,q.y);s=TS.query(xy)[1]
      ok=FT.query(xy)[0]>.19 and not CRb.contains(q) and not AB.contains(q) and MP.query(xy)[0]>.02
      ok=ok and np.hypot(*(S[s]-xy))>.045
      if ok:
        v=np.array(xy)-S[s];v/=np.hypot(*v)+1e-9;run.append((xy[0]-v[0]*.006,xy[1]-v[1]*.006))
      else:suelta('B',run);run=[]
    suelta('B',run)
print('barreras',len(BAR),sum(len(b)//3 for b in BAR))
# ---- farolas en la mediana (cada ~65 m) y pórticos
FAR=[];ult=None
for k,p in med:
  if all((p[0]-f[0])**2+(p[1]-f[2])**2>.85**2 for f in FAR):FAR.append([round(float(p[0]),3),round(float(H(p)[0]),4),round(float(p[1]),3),round(math.atan2(NR[k][1],NR[k][0]),3)])
# ---- datos de los adornos de edit_ap9norte.py, fuera de la plataforma
s=open(G+'webgl.html',encoding='utf8').read();i=s.find('const AP9N={D:')+14;OR=HERR+'/ap9norte_datos_orig.json'
if not os.path.exists(OR):D,_=json.JSONDecoder().raw_decode(s[i:]);json.dump(D,open(OR,'w'),ensure_ascii=False,separators=(',',':'))
D=json.load(open(OR));Ua=U.buffer(.012);shapely.prepare(Ua);Uv=U.buffer(.04);shapely.prepare(Uv)
D['rails']=[r for r in D['rails'] if r[0]=='F' and not any(Uv.contains(Point(r[1][k],r[1][k+1])) for k in range(0,len(r[1]),2))]
D['trees']=[v for k in range(0,len(D['trees']),4) if not Uv.contains(Point(*D['trees'][k:k+2])) for v in D['trees'][k:k+4]]
D['slopes']=[]          # los taludes los hace ahora el propio terreno
nb=U.boundary;pr=[]
def fuera(x,y):
  q=Point(x,y)
  if not Ua.contains(q):return x,y
  s_=TS.query((x,y))[1]
  for o in np.arange(.02,.5,.01):
    c=S[s_]+NR[s_]*o
    if not Ua.contains(Point(c)):return round(float(c[0]),3),round(float(c[1]),3)
  return None
def portico(k,pan):
  if br[k] or not main[k]:return None
  a=S[k]-NR[k]*(opd[k]/2 if opd[k]<.2 else IZ);b=None
  for o in np.arange(.06,.45,.005):
    c=S[k]+NR[k]*o
    if not U.contains(Point(c)):b=c;break
  if b is None or np.hypot(*(b-a))>.36:return None
  return['P',*[round(float(v),3) for v in(*a,*b)],round(math.atan2(*TG[k]),3),pan]
for p in D['props']:
  if p[0]=='L':continue
  if p[0]=='A':pr.append(p);continue
  if p[0]=='P':
    c=np.array([(p[1]+p[3])/2,(p[2]+p[4])/2]);t=np.array([math.sin(p[5]),math.cos(p[5])]);c2=[k for k in TS.query_ball_point(c,.6) if TG[k]@t>.8 and main[k]];c2.sort(key=lambda k:np.hypot(*(S[k]-c)))
    for k in c2:
      q=portico(k,p[6])
      if q:pr.append(q);break
    else:print('pórtico fuera',p[:5])
    continue
  q=fuera(p[1],p[2])
  if q:pr.append([p[0],*q,*p[3:]])
# pórticos nuevos de Teis a Vialia
dV=lambda t:[{"u":.3,"w":.36,"k":"d","b":[{"k":"AP-9V","c":"a"}],"t":t[0],"a":"uu"},{"u":.76,"w":.34,"k":"x","n":t[1],"t":t[2],"b":[],"a":"r"}]
ENT=[dV([["Vigo","Centro"],"",["Teis","A Guía"]]),dV([["Vialia","Pr. España"],"",["Porto","Areal"]]),dV([["Vialia","Urzaiz"],"",["Bouzas","Beiramar"]])]
SAL=[dV([["Pontevedra","Santiago"],"",["Teis","A Guía"]]),dV([["Rande","Pontevedra"],"",["Aeroporto","Peinador"]]),dV([["Pontevedra","Santiago"],"",["Chapela","Redondela"]])]
hechos=[]
for k in range(0,N,3):
  if not(105<S[k][0]<131 and -4<S[k][1]<18 and main[k]):continue
  ent=TG[k][0]<0
  if any(e==ent and np.hypot(*(S[k]-c))<4.2 for e,c in hechos):continue
  q=portico(k,(ENT if ent else SAL)[len(hechos)//2%3])
  if q:pr.append(q);hechos.append((ent,S[k]))
print('pórticos',sum(p[0]=='P' for p in pr),'farolas',len(FAR));D['props']=pr
json.dump(D,open(HERR+'/ap9nueva_datos.json','w'),ensure_ascii=False,separators=(',',':'))
# ---- atlas
TR=1/32;TT=64;RM=.62;tiles=set();ex=U.buffer(RM)
for g_ in getattr(ex,'geoms',[ex]):
  a,b,c,d=g_.bounds
  for tx in range(math.floor(a/2),math.ceil(c/2)):
    for ty in range(math.floor(b/2),math.ceil(d/2)):
      if ex.intersects(box(tx*2,ty*2,tx*2+2,ty*2+2)):tiles.add((tx,ty))
tiles=sorted(tiles);COLS=16;at=np.zeros((math.ceil(len(tiles)/COLS)*TT,COLS*TT,3),np.uint8);at[...,2]=255;idx={}
shapely.prepare(U)
for k,(tx,ty) in enumerate(tiles):
  idx[f'{tx},{ty}']=k;X,Y=np.meshgrid(tx*2+(np.arange(TT)+.5)*TR,ty*2+(np.arange(TT)+.5)*TR);P=np.c_[X.ravel(),Y.ravel()];pt=shapely.points(P)
  U1=U.intersection(box(tx*2-1,ty*2-1,tx*2+3,ty*2+3));inn=shapely.contains(U,pt);d=np.where(inn,-shapely.distance(U1.boundary if not U1.is_empty else U1,pt),shapely.distance(U1,pt))
  # los edificios cercanos no se mueven: el terreno vuelve a su altura antes de llegar
  c=np.round((X-M['ox'])*M['res']).astype(int);r=np.round((Y-M['oy'])*M['res']).astype(int);cc=c-i0;okc=(cc>=0)&(cc<sub.shape[1])&(r<sub.shape[0]);bb=np.zeros((TT,TT),bool);bb[okc]=sub[r[okc],cc[okc]]
  pb=ndimage.gaussian_filter(ndimage.binary_dilation(bb,iterations=2).astype(float),1.2).ravel();d=np.where(d>.02,d+pb*.5,d)
  h=np.round(np.clip(HT(P)/6,0,1)*65535).astype(int);b=np.clip(np.round((d+.1)/.8*255),0,255)
  q=np.stack([h>>8,h&255,b],-1).reshape(TT,TT,3).astype(np.uint8);r0=k//COLS*TT;c0=k%COLS*TT;at[r0:r0+TT,c0:c0+TT]=q
Image.fromarray(at).save(G+'vigo_ap9nueva.png',optimize=True)
# ---- binario por zonas
Zs=json.load(open(G+'vigo_zonas.json'));own={}
for q in Zs['zonas']:
  for k in range(0,len(q['celdas']),2):own.setdefault((q['celdas'][k],q['celdas'][k+1]),q['id'])
buf=b'';man=[]
from collections import defaultdict
kc=list(own);KT=cKDTree(np.array(kc)*2.+1);zo=lambda x,y:own.get((math.floor(x/2),math.floor(y/2))) or own[kc[KT.query((x,y))[1]]]
for nom,(v,f) in Mv.items():
  z=defaultdict(list);ce=v[f].mean(1)
  for t,c in zip(f,ce):z[zo(c[0],c[2])].append(t)
  for id,fs in z.items():
    fs=np.array(fs);u,inv=np.unique(fs,return_inverse=True);p=v[u].astype('<f4').tobytes();ix=inv.reshape(-1).astype('<u4').tobytes();man.append([id,nom,len(buf),len(u),len(inv.reshape(-1))]);buf+=p+ix
bz=defaultdict(lambda:{'b':[],'f':[]})
for b in BAR:
  # trozos de 24 puntos, con uno de solape
  q=b[1:]
  for k in range(0,len(q)-3,69):
    t=q[k:k+72]
    if len(t)>=6:bz[zo(t[0],t[2])]['b'].append([b[0]]+t)
for f in FAR:bz[zo(f[0],f[2])]['f'].append(f)
open(G+'vigo_ap9nueva.bin','wb').write(buf)
json.dump({'tile':2,'px':TT,'cols':COLS,'idx':idx,'mallas':man,'bar':bz},open(G+'vigo_ap9nueva.json','w'),separators=(',',':'))
import pickle;pickle.dump((U,VERDE,S,LID,SF,br,main),open(TMP+'/dbg.pkl','wb'))
print('teselas',len(tiles),'bin %.0f kB'%(len(buf)/1024),{f:os.path.getsize(G+f)//1024 for f in('vigo_ap9nueva.json','vigo_ap9nueva.png')})
