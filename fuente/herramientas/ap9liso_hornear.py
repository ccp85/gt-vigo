# Hornea vigo_ap9liso.png y vigo_ap9liso.json (los lee fuente/ap9liso.js, metido con edit_ap9liso.py).
# Uso, desde la raíz del repositorio: python3 fuente/herramientas/ap9liso_hornear.py
# 1) saca de los <zona>_glb_*.png las mallas de calzada y puentes (node ap9liso_glb.mjs, con meshoptimizer)
# 2) altura de la calzada a lo largo de la AP-9 ("Autoestrada do Atlántico" de vigo_calles.json), cada 0,04 u
# 3) perfil suavizado (gaussiana de 0,8 u); en los extremos que empalman con otras calles vuelve al original
# 4) atlas de teselas de 2 u (64 px): R = cuánto sube o baja el suelo (128 = nada, 0,0025 u por nivel), plataforma plana
#    hasta 0,22 u del eje de cada calzada y transición hasta 0,50 u (nada junto a los edificios); G = altura original de
#    la calzada (para no tocar las de otros niveles); B = zona de la autopista (hierba seca hasta 0,42 u, nada a 0,68 u)
import os,sys,subprocess,glob,json,struct
import numpy as np
from PIL import Image
RAIZ=os.getcwd();TMP='/tmp/ap9liso';os.makedirs(TMP,exist_ok=True)
HERR=os.path.dirname(os.path.abspath(__file__))
for f in glob.glob(RAIZ+'/*_partes.json'):
  id=os.path.basename(f)[:-12];pj=json.load(open(f))
  if pj.get('formato')!='png':continue
  b=b''.join(np.asarray(Image.open(f'{RAIZ}/{id}_glb_{i+1}.png')).tobytes() for i in range(pj['partes']))
  n=struct.unpack('<I',b[:4])[0];open(f'{TMP}/{id}.glb','wb').write(b[4:4+n])
  r=subprocess.run(['node','--max-old-space-size=6000',HERR+'/ap9liso_glb.mjs',f'{TMP}/{id}.glb','^(puente|calzada|carril)',f'{TMP}/t_{id}.json'],capture_output=True)
  if r.returncode:print('sin',id,r.stderr.decode()[-200:])
os.chdir(TMP)

# ---- triángulos cerca de la AP-9
import json,gzip,numpy as np,math,glob
from scipy.spatial import cKDTree
G=RAIZ+'/'
M=json.load(open(G+'vigo_mapa.json'))
A=np.frombuffer(gzip.open(G+'vigo_mapa.rgba.gz').read(),np.uint8).reshape(M['h'],M['w'],4)
C=json.load(open(G+'vigo_calles.json'))
LS=[l for e in C if e[0]=='Autoestrada do Atlántico' for l in e[2]]
S=[];LID=[]
for li,l in enumerate(LS):
  P=[(l[i],l[i+1]) for i in range(0,len(l),2)]
  for a,b in zip(P,P[1:]):
    d=math.dist(a,b);n=max(1,round(d/.04))
    for k in range(n):S.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));LID.append(li)
  S.append(P[-1]);LID.append(li)
S=np.array(S);LID=np.array(LID);TS=cKDTree(S)
tris=[];tp=[]
for f in glob.glob('t_*.json'):
  for m in json.load(open(f)):
    P=np.array(m['P']).reshape(-1,3);I=np.array(m['I']).reshape(-1,3)
    if not len(I):continue
    c=P[I].mean(1)[:,[0,2]];d,_=TS.query(c,distance_upper_bound=.7);k=np.isfinite(d)
    if k.any():tris.append(P[I[k]]);tp.append(np.full(k.sum(),m['name'].startswith('puente')))
T=np.concatenate(tris);TP=np.concatenate(tp);print('tris',len(T),'puente',TP.sum())
np.save('T.npy',T);np.save('TP.npy',TP);np.save('S.npy',S);np.save('LID.npy',LID)

# ---- rejilla de alturas candidatas
import numpy as np,json,gzip,math,pickle
from scipy.spatial import cKDTree
T=np.load('T.npy');TP=np.load('TP.npy');S=np.load('S.npy')
R=.025;X0=math.floor(S[:,0].min()-.6);Y0=math.floor(S[:,1].min()-.6);X1=math.ceil(S[:,0].max()+.6);Y1=math.ceil(S[:,1].max()+.6)
NX=int((X1-X0)/R)+1;NY=int((Y1-Y0)/R)+1;print(X0,Y0,NX,NY)
cand={}
for t,(tri,ip) in enumerate(zip(T,TP)):
  x=tri[:,0];y=tri[:,2];h=tri[:,1]
  i0=max(0,math.ceil((x.min()-X0)/R));i1=min(NX-1,math.floor((x.max()-X0)/R))
  j0=max(0,math.ceil((y.min()-Y0)/R));j1=min(NY-1,math.floor((y.max()-Y0)/R))
  if i1<i0 or j1<j0:continue
  ii,jj=np.meshgrid(np.arange(i0,i1+1),np.arange(j0,j1+1));px=X0+ii*R;py=Y0+jj*R
  d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
  if abs(d)<1e-12:continue
  a=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/d;b=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/d;c=1-a-b
  m=(a>=-1e-6)&(b>=-1e-6)&(c>=-1e-6)
  if not m.any():continue
  hz=a*h[0]+b*h[1]+c*h[2]
  for i,j,z in zip(ii[m],jj[m],hz[m]):cand.setdefault(j*NX+i,[]).append((float(z),bool(ip)))
print('cells',len(cand))
pickle.dump((X0,Y0,R,NX,NY,cand),open('cand.pkl','wb'))

# ---- perfil
import numpy as np,json,gzip,math,pickle,sys
from scipy.spatial import cKDTree
G=RAIZ+'/'
M=json.load(open(G+'vigo_mapa.json'))
A=np.frombuffer(gzip.open(G+'vigo_mapa.rgba.gz').read(),np.uint8).reshape(M['h'],M['w'],4)
def czv(x,y):
  fx=(x-M['ox'])*M['res'];fy=(y-M['oy'])*M['res'];i=np.floor(fx).astype(int);j=np.floor(fy).astype(int);u=fx-i;v=fy-j
  Z=lambda a,b:A[b,a,1]/255*M['zmax']
  return (Z(i,j)*(1-u)+Z(i+1,j)*u)*(1-v)+(Z(i,j+1)*(1-u)+Z(i+1,j+1)*u)*v
S=np.load('S.npy');LID=np.load('LID.npy');X0,Y0,R,NX,NY,cand=pickle.load(open('cand.pkl','rb'))
N=len(S);TS=cKDTree(S)
SIG=.8
cell=lambda x,y:int(round((y-Y0)/R))*NX+int(round((x-X0)/R))
def pick(ref,tol=.2):
  raw=np.full(N,np.nan);br=np.zeros(N,bool)
  for i,(x,y) in enumerate(S):
    c=cand.get(cell(x,y),[])
    cz=[z for z,p in c if not p and abs(z-ref[i])<tol];pz=[z for z,p in c if p and abs(z-ref[i])<tol]
    if cz:raw[i]=min(cz,key=lambda z:abs(z-ref[i]))
    elif pz:raw[i]=min(pz,key=lambda z:abs(z-ref[i]));br[i]=True
  return raw,br
def fill(raw):
  ok=~np.isnan(raw);t=cKDTree(S[ok]);d,j=t.query(S[~ok]);r=raw.copy();r[~ok]=raw[ok][j];return r
NB=[np.array(TS.query_ball_point(S[i],3*SIG)) for i in range(N)]
def smooth(v,s=SIG):
  out=np.empty(N)
  for i in range(N):
    idx=NB[i];w=np.exp(-((S[idx]-S[i])**2).sum(1)/(2*s*s));out[i]=(w*v[idx]).sum()/w.sum()
  return out
ref=smooth(czv(S[:,0],S[:,1])+.055)
for it in range(3):
  raw,br=pick(ref,.25 if it==0 else .15);rf=fill(raw);sm=smooth(rf);ref=sm
  print('it',it,'nan',np.isnan(raw).sum(),'bridge',br.sum())
anc=list(np.where(br)[0])
for li in np.unique(LID):
  ix=np.where(LID==li)[0]
  for e in(ix[0],ix[-1]):
    o=TS.query_ball_point(S[e],.08)
    if not any(LID[k]!=li for k in o):anc.append(e)
anc=np.array(anc);print('anclas',len(anc))
da,_=cKDTree(S[anc]).query(S)
al=np.clip((da-.08)/(1.2-.08),0,1);al=al*al*(3-2*al)
# perfil final: suavizado, que en las anclas vuelve al original
SF=rf+al*(sm-rf)
dev=SF-rf;print('dev abs p50 %.4f p95 %.4f max %.4f'%(np.median(abs(dev)),np.percentile(abs(dev),95),abs(dev).max()))
def grades(v):
  return [abs(v[i+1]-v[i])/np.hypot(*(S[i+1]-S[i])) for i in range(N-1) if LID[i]==LID[i+1] and np.hypot(*(S[i+1]-S[i]))>.01]
g0=grades(rf);g1=grades(SF)
print('pend raw p50 %.3f p95 %.3f max %.3f | liso p50 %.3f p95 %.3f p99 %.3f max %.3f'%(np.median(g0),np.percentile(g0,95),max(g0),np.median(g1),np.percentile(g1,95),np.percentile(g1,99),max(g1)))
np.save('SF.npy',SF);np.save('RF.npy',rf);np.save('BR.npy',br);np.save('AL.npy',al)

# ---- atlas
import numpy as np,json,gzip,math,pickle
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
G=RAIZ+'/'
M=json.load(open(G+'vigo_mapa.json'))
A=np.frombuffer(gzip.open(G+'vigo_mapa.rgba.gz').read(),np.uint8).reshape(M['h'],M['w'],4)
S=np.load('S.npy');SF=np.load('SF.npy');X0,Y0,R,NX,NY,cand=pickle.load(open('cand.pkl','rb'))
TS=cKDTree(S)
TR=.03125;TT=64   # tile: 2 units, 64 px
RMAX=.72
# tiles touching the corridor
tiles=set()
for x,y in S:
  for dx in(-RMAX,0,RMAX):
    for dy in(-RMAX,0,RMAX):tiles.add((math.floor((x+dx)/2),math.floor((y+dy)/2)))
tiles=sorted(tiles);print('tiles',len(tiles))
cellc=lambda x,y:int(round((y-Y0)/R))*NX+int(round((x-X0)/R))
def tipo(x,y):
  i=np.round((x-M['ox'])*M['res']).astype(int);j=np.round((y-M['oy'])*M['res']).astype(int);return np.round(A[j,i,0]/40)
COLS=16;ROWS=math.ceil(len(tiles)/COLS)
atlas=np.zeros((ROWS*TT,COLS*TT,3),np.uint8);atlas[...,0]=128
idx={}
st=dict(dmax=0,n=0)
for k,(tx,ty) in enumerate(tiles):
  idx[f'{tx},{ty}']=k
  xs=tx*2+(np.arange(TT)+.5)*TR;ys=ty*2+(np.arange(TT)+.5)*TR
  PX,PY=np.meshgrid(xs,ys);P=np.stack([PX.ravel(),PY.ravel()],1)
  d,_=TS.query(P,distance_upper_bound=RMAX)
  St=np.full(len(P),np.nan);Hc=np.full(len(P),np.nan)
  near=np.isfinite(d)
  for q in np.where(near&(d<.55))[0]:
    ii=TS.query_ball_point(P[q],.25)
    if not ii:continue
    dd=np.hypot(*(S[ii]-P[q]).T);w=np.exp(-(dd-dd.min())**2/(2*.07**2))
    St[q]=(w*SF[ii]).sum()/w.sum()
    c=cand.get(cellc(*P[q]),[]);cz=[z for z,p in c if not p and abs(z-St[q])<.32]
    if cz:Hc[q]=min(cz,key=lambda z:abs(z-St[q]))
  St=St.reshape(TT,TT);Hc=Hc.reshape(TT,TT);dg=d.reshape(TT,TT)
  # Hfill: altura original de la calzada más cercana (para los bordes y el talud)
  inv=np.isnan(Hc)
  if (~inv).any():
    _,(ji,ii)=ndimage.distance_transform_edt(inv,return_indices=True);Hf=Hc[ji,ii]
  else: Hf=np.full((TT,TT),np.nan)
  # St fuera de .45: el más cercano
  if np.isnan(St).all():continue
  inv2=np.isnan(St);_,(ji,ii)=ndimage.distance_transform_edt(inv2,return_indices=True);St=St[ji,ii]
  w=np.clip((.50-dg)/(.50-.22),0,1);w=w*w*(3-2*w);w[~np.isfinite(dg)]=0
  # edificios: el suelo junto a una casa no se toca
  t=tipo(PX,PY);b=ndimage.binary_dilation(t==4,iterations=2)
  wb=ndimage.gaussian_filter((~b).astype(float),1.2);w=w*np.where(dg<.2,1,wb)
  D=np.where(np.isnan(Hf),0,w*(St-Hf))
  D=np.clip(D,-.315,.315)
  st['dmax']=max(st['dmax'],abs(D).max())
  mask=np.clip((.68-np.where(np.isfinite(dg),dg,9))/(.68-.42),0,1)
  Rch=np.clip(np.round(128+D/.0025),1,255);Gch=np.where(np.isnan(Hf),0,np.clip(np.round(Hf/5.2*255),0,255));Bch=np.round(mask*255)
  r0=(k//COLS)*TT;c0=(k%COLS)*TT
  atlas[r0:r0+TT,c0:c0+TT]=np.stack([Rch,Gch,Bch],-1).astype(np.uint8)
Image.fromarray(atlas).save(G+'vigo_ap9liso.png',optimize=True)
json.dump({'tile':2,'px':TT,'cols':COLS,'idx':idx},open('ap9liso_meta.json','w'),separators=(',',':'))
print(st,atlas.shape)

json.dump({'tile':2,'px':TT,'cols':COLS,'idx':idx},open(G+'vigo_ap9liso.json','w'),separators=(',',':'))
