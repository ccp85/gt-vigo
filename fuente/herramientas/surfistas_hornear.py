# Hornea los cuerpos del minijuego de surf (surfistas.bin): un surfista y una surfera con anatomía real, esqueleto y ropa.
# Base: malla, formas y pesos de MakeHuman / MPFB (activos CC0: https://github.com/makehumancommunity/makehuman y /mpfb2).
#   git clone --depth 1 https://github.com/makehumancommunity/makehuman MH ; git clone --depth 1 https://github.com/makehumancommunity/mpfb2 MPFB
#   python3 fuente/herramientas/surfistas_hornear.py MH MPFB surfistas.bin
# Cada cuerpo lleva su piel y una malla de ropa por conjunto (neopreno, bañador, bikini). Debajo de la ropa no hay cuerpo: esa parte se quita.
# Formato: uint32 (largo del JSON) + JSON + datos (posiciones int16 en 1/10000 m, normales int8, color uint8, huesos uint8x4, pesos uint8x4, índices uint16/32).
import sys,json,struct,os
import numpy as np
from collections import defaultdict
import cv2
MH,MPFB,OUT=sys.argv[1:4];D=MH+'/makehuman/data/'
V=[];VT=[];F=[];g=None;GV=defaultdict(set)
for l in open(D+'3dobjs/base.obj'):
    q=l.split()
    if not q:continue
    if q[0]=='v':V.append([float(a) for a in q[1:4]])
    elif q[0]=='vt':VT.append([float(a) for a in q[1:3]])
    elif q[0]=='g':g=q[1]
    elif q[0]=='f':
        a=[tuple(int(k)-1 if k else -1 for k in p.split('/')[:2]) for p in q[1:]];F.append((g,a))
        for p in a:GV[g].add(p[0])
V=np.array(V);VT=np.array(VT)
UV=np.zeros((len(V),2))
for g,a in F:
    for i,t in a:UV[i]=VT[t]
def blanco(n):
    im=cv2.imread(MPFB+'/src/mpfb/data/textures/'+n,0).astype(float)/255;h,w=im.shape
    return im[np.clip(((1-UV[:,1])*h).astype(int),0,h-1),np.clip((UV[:,0]*w).astype(int),0,w-1)]
T_LAB,T_UNA,T_UPIE,T_ORE,T_CARA=[blanco('mpfb_%s.jpg'%k) for k in('lips','fingernails','toenails','ears','face')]
def tg(P,n,w):
    for l in open(D+'targets/'+n+'.target'):
        if l[0]=='#':continue
        q=l.split()
        if len(q)==4:P[int(q[0])]+=w*np.array([float(a) for a in q[1:]])
RIG=json.load(open(MPFB+'/src/mpfb/data/rigs/standard/rig.game_engine.json'));WT=json.load(open(MPFB+'/src/mpfb/data/rigs/standard/weights.game_engine.json'))['weights']
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ruido suave 3D determinista
_r=np.random.RandomState(5).rand(32,32,32)
def rui(p,f):
    q=np.asarray(p)*f;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+_r[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
    return o
def normales(P,T):
    n=np.zeros_like(P);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def vecinos(n,T):
    from scipy.sparse import coo_matrix
    a=np.concatenate([T[:,0],T[:,1],T[:,2]]);b=np.concatenate([T[:,1],T[:,2],T[:,0]])
    M=coo_matrix((np.ones(len(a)*2),(np.r_[a,b],np.r_[b,a])),shape=(n,n)).tocsr();M.data[:]=1
    return M.multiply(1/np.maximum(M.sum(1),1)).tocsr()
class Malla:   # posiciones + atributos por vértice, con cortes limpios por un campo
    def __init__(s,A,T):s.A={k:np.asarray(v,float) for k,v in A.items()};s.T=np.asarray(T,int)
    @property
    def P(s):return s.A['P']
    def sub(s,m):
        T=s.T[m];u,i=np.unique(T,return_inverse=True);return Malla({k:v[u] for k,v in s.A.items()},i.reshape(-1,3))
    def corta(s,f):   # divide los triángulos por f=0; devuelve la malla y el lado (f>=0) de cada triángulo
        f=np.where(np.abs(f)<1e-5,1e-5,f);A={k:list(v) for k,v in s.A.items()};G=list(f);C={};T=[];L=[]
        def med(a,b):
            k=(min(a,b),max(a,b))
            if k not in C:
                t=G[a]/(G[a]-G[b]);C[k]=len(G);G.append(0.)
                for q in A:A[q].append(A[q][a]*(1-t)+A[q][b]*t)
            return C[k]
        for t in s.T:
            q=[f[t[0]]>0,f[t[1]]>0,f[t[2]]>0]
            if all(q) or not any(q):T.append(t);L.append(q[0]);continue
            k=[i for i in range(3) if q[i]!=q[(i+1)%3] and q[i]!=q[(i+2)%3]][0];a,b,c=t[k],t[(k+1)%3],t[(k+2)%3];ab,ac=med(a,b),med(a,c)
            T+= [(a,ab,ac),(ab,b,c),(ab,c,ac)];L+=[q[k],not q[k],not q[k]]
        return Malla(A,T),np.array(L)
    def parte(s):   # cada triángulo en cuatro
        A={k:list(v) for k,v in s.A.items()};C={};T=[]
        def med(a,b):
            k=(min(a,b),max(a,b))
            if k not in C:
                C[k]=len(A['P'])
                for q in A:A[q].append((A[q][a]+A[q][b])/2)
            return C[k]
        for a,b,c in s.T:
            x,y,z=med(a,b),med(b,c),med(c,a);T+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        return Malla(A,T)
    def borde(s):
        E=set();
        for t in s.T:
            for k in range(3):E.add((t[k],t[(k+1)%3]))
        return [e for e in E if (e[1],e[0]) not in E]
def cuerpo(fem):
    P=V.copy();G='female' if fem else 'male'
    tg(P,'macrodetails/caucasian-%s-young'%G,1)
    for mu,a in(('average',.55 if fem else .35),('max',.45 if fem else .65)):
        for we,b in(('average',.55 if fem else .8),('min',.45 if fem else .2)):
            tg(P,f'macrodetails/universal-{G}-young-{mu}muscle-{we}weight',a*b);tg(P,f'macrodetails/proportions/{G}-young-{mu}muscle-{we}weight-idealproportions',a*b*(.55 if fem else .6))
    for s_ in 'lr':
        for k_ in(1,2,3):tg(P,f'eyes/{s_}-eye-height{k_}-decr',.55)   # párpados relajados
    tg(P,'mouth/mouth-angles-up',.55)
    body=np.array(sorted(GV['body']));y0=P[body,1].min();h=P[body,1].max()-y0;S=(1.70 if fem else 1.80)/h
    P=(P-[0,y0,0])*S;J={}
    for k,q in RIG.items():
        c=q['head'].get('cube_name');J[k]=P[sorted(GV[c])].mean(0) if c else P[q['head'].get('vertex_indices',[0])].mean(0)
    B=[b for b in RIG if b!='Root'];ix={b:i for i,b in enumerate(B)};W=np.zeros((len(V),len(B)))
    for b in B:
        for i,w in WT.get(b,[]):W[i,ix[b]]=w
    # manos relajadas: los dedos se curvan un poco (y luego van con la mano)
    for s in 'lr':
        pal=np.cross(J['index_01_'+s]-J['hand_'+s],J['pinky_01_'+s]-J['hand_'+s]);pal/=np.linalg.norm(pal)
        for d in('index','middle','ring','pinky','thumb'):
            M=np.eye(4);ang={'index':.22,'middle':.28,'ring':.34,'pinky':.38,'thumb':.12}[d];Mb={}
            for k in(1,2,3):
                b=f'{d}_0{k}_{s}';nx=f'{d}_0{k+1}_{s}';dr=(J[nx]-J[b]) if nx in J else (J[b]-J[f'{d}_0{k-1}_{s}']);dr/=np.linalg.norm(dr)
                ej=np.cross(dr,pal)*(1 if s=='l' else -1);ej/=np.linalg.norm(ej)
                R=cv2.Rodrigues(ej*ang)[0];A=np.eye(4);A[:3,:3]=R;A[:3,3]=J[b]-R@J[b];M=M@A;Mb[b]=M.copy()
            Pn=np.c_[P,np.ones(len(P))];dP=np.zeros_like(P)
            for b,m in Mb.items():w=W[:,ix[b]][:,None];dP+=w*((Pn@m.T)[:,:3]-P)
            P=P+dP
            for b in Mb:W[:,ix['hand_'+s]]+=W[:,ix[b]];W[:,ix[b]]=0
    K=[b for b in B if not any(b.startswith(q) for q in('thumb','index','middle','ring','pinky'))];W=W[:,[ix[b] for b in K]];W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    par=[K.index(RIG[b]['parent']) if RIG[b]['parent'] in K else -1 for b in K]
    ph=[b for b in range(len(K))]
    if fem:   # tres huesos para la coleta
        oj=(P[sorted(GV['joint-l-eye'])].mean(0)+P[sorted(GV['joint-r-eye'])].mean(0))/2;bk=P[body][(P[body][:,1]>oj[1]+.0)&(np.abs(P[body][:,0])<.02)][:,2].min();c0=np.array([0,oj[1]+.045,bk+.004])
        for k in range(3):K.append('pelo%d'%(k+1));par.append(K.index('head') if k==0 else len(K)-2);J[K[-1]]=c0+np.array([0,-.075*k*(.55 if k<2 else .8)-.0,-.050 if k==1 else -.062 if k==2 else -.012])
        W=np.c_[W,np.zeros((len(W),3))]
    return P,J,K,par,W
def tri(gs):
    T=[]
    for g,a in F:
        if g in gs:
            i=[p[0] for p in a]
            for k in range(1,len(i)-1):T.append((i[0],i[k],i[k+1]))
    return np.array(T)
def hornea(fem):
    P,J,K,par,W=cuerpo(fem);ki={b:i for i,b in enumerate(K)};X=lambda n:P[sorted(GV[n])].mean(0)
    oj=(X('joint-l-eye')+X('joint-r-eye'))/2;ex=abs(X('joint-l-eye')[0])
    n0=normales(P,tri(['body']));lapl=vecinos(len(P),tri(['body']))
    if fem:   # pecho liso: con ropa de baño y neopreno no se marca nada
        T0=J['clavicle_l'][1];z=np.where((n0[:,2]>.0)&(np.abs(P[:,0])>.03)&(np.abs(P[:,0])<.16)&(P[:,1]<T0-.07)&(P[:,1]>T0-.24),P[:,2],-9);Pq=P.copy()
        for s_ in(-1,1):
            c=P[np.argmax(np.where(np.sign(P[:,0])==s_,z,-9)*np.isin(np.arange(len(P)),sorted(GV['body'])))];m=np.exp(-(np.linalg.norm(P-c,axis=1)/.046)**4)[:,None]
            for _ in range(420):Pq=Pq*(1-m)+(lapl@Pq)*m
        P=Pq;n0=normales(P,tri(['body']))
    Ps=P.copy()
    for _ in range(3):Ps=lapl@Ps
    cur=((Ps-P)*n0).sum(1);cur=.5*cur+.5*(lapl@cur);cur=.4*cur+.6*(lapl@cur)   # >0 en los huecos: ahí la piel va algo más oscura
    base=Malla(dict(P=P,W=W,cur=cur,lab=T_LAB,una=np.maximum(T_UNA,T_UPIE),ore=T_ORE,cara=T_CARA,N=n0),tri(['body']))
    u,i=np.unique(base.T,return_inverse=True);base=Malla({k:v[u] for k,v in base.A.items()},i.reshape(-1,3))
    brz=[k for k in range(len(K)) if any(q in K[k] for q in('upperarm','lowerarm','hand'))];pie=[k for k in range(len(K)) if any(q in K[k] for q in('calf','foot','ball'))]
    cab=[ki['head'],ki['neck_01']];crot=J['thigh_l'][1]-.075;hip=J['pelvis'][1]
    ch=base.P[(np.abs(base.P[:,0])<.16)&(base.P[:,1]>J['spine_02'][1])&(base.P[:,1]<J['clavicle_l'][1]-.05)];yb=ch[ch[:,2].argmax()][1] # altura del pecho
    ent=base.P[(np.abs(base.P[:,0])<.012)&(base.P[:,1]>.5*hip)&(base.P[:,1]<hip)];ycr=ent[:,1].min()   # entrepierna
    print('fem' if fem else 'masc','entrepierna',ycr,'cadera',hip,'pecho',yb,'clav',J['clavicle_l'],'cuello',J['neck_01'],'hombro',J['upperarm_l'],'ojos',oj)
    def fNeo(M):
        p=M.P;a=M.A['W'][:,brz].sum(1);f=np.minimum(p[:,1]-(J['foot_l'][1]+.045),J['neck_01'][1]+.030-p[:,1]+.35*(p[:,2]-J['neck_01'][2])*-1)
        for s in 'lr':
            A,B=J['lowerarm_'+s],J['hand_'+s];d=B-A;l=np.linalg.norm(d);t=(p-A)@(d/l);m=(np.sign(p[:,0])==np.sign(A[0]))&(a>.5);f=np.where(m,np.minimum(l-.022-t,9),f)
        return f
    noB=lambda M,f:np.minimum(f,(.45-M.A['W'][:,brz].sum(1))*.1)
    def fShort(M):
        p=M.P;yw=hip+.035+.10*np.maximum(0,-p[:,2]-.02)*.3;d=J['calf_l']-J['thigh_l'];return noB(M,np.minimum(yw-p[:,1],p[:,1]-(J['calf_l'][1]+.135)))
    def pierna(p):
        ax=np.abs(p[:,0]);fr=sm(-.03,.05,p[:,2]);lf=ycr+.004+.108*np.clip((ax-.030)/.125,0,1)**.80;lb=ycr-.012+.125*np.clip((ax-.055)/.115,0,1)**1.6;return p[:,1]-(lb+(lf-lb)*fr)
    def fBraga(M):p=M.P;return noB(M,np.minimum(ycr+.136+.012*np.clip(np.abs(p[:,0])/.16,0,1)-p[:,1],pierna(p)))
    def fTop(M):
        p=M.P;ax=np.abs(p[:,0]);fr=sm(-.02,.04,p[:,2]);yu=yb-.075;yt=yb+.050+.055*sm(.02,.09,ax)-.10*sm(.115,.16,ax);yB=yb-.028;b=np.minimum(p[:,1]-yu,(yB+(yt-yB)*fr)-p[:,1])
        xs=.093-.026*(1-fr);t=np.minimum(np.minimum(.0105-np.abs(ax-xs),p[:,1]-(yb-.04)),(.12-M.A['W'][:,cab].sum(1))*.1);return noB(M,np.maximum(b,t))
    def fEnt(M):
        p=M.P;ax=np.abs(p[:,0]);fr=sm(-.02,.04,p[:,2]);yt=yb+.060+.05*sm(.02,.09,ax)-.105*sm(.115,.165,ax);yB=yb-.10+.11*sm(.03,.13,ax);b=np.minimum(pierna(p),(yB+(yt-yB)*fr)-p[:,1])
        xs=.093-.016*(1-fr);t=np.minimum(np.minimum(.0120-np.abs(ax-xs),p[:,1]-(yb-.06)),(.12-M.A['W'][:,cab].sum(1))*.1);return noB(M,np.maximum(b,t))
    def ropa(campos,gro,suav,panel=None,vuelo=None):
        piezas=[]
        for fc in campos:
            M0=base.sub((fc(base)[base.T]>-.06).any(1));M0=M0 if fc is fNeo else M0.parte();M,l=M0.corta(fc(M0));M=M.sub(l)
            if panel:
                acc=np.zeros(len(M.T))
                for pf in panel:
                    Q=M;f=pf(Q);Q.A['zz']=np.zeros(len(Q.P));M2,l2=Q.corta(f)
                    # marca por triángulo → vértices separados
                    A=M2.sub(l2);Bm=M2.sub(~l2)
                    if len(A.T)==0:continue
                    A.A['acc']=np.ones(len(A.P));Bm.A['acc']=Bm.A.get('acc',np.zeros(len(Bm.P)))
                    n=len(Bm.P);M=Malla({k:np.r_[Bm.A[k],A.A[k]] for k in Bm.A if k in A.A},np.r_[Bm.T,A.T+n])
            if 'acc' not in M.A:M.A['acc']=np.zeros(len(M.P))
            # soldar para suavizar (los paneles duplican vértices en su borde)
            q=np.round(M.P*1e5).astype(int);_,rep,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);Tw=inv[M.T];Pw=M.P[rep].copy();P0=Pw.copy();Nw=M.A['N'][rep].copy();Lw=vecinos(len(Pw),Tw)
            bo=set(sum(Malla(dict(P=Pw),Tw).borde(),()));fijo=np.zeros(len(Pw),bool);fijo[list(bo)]=True
            # el borde de la tela, alisado a lo largo (sin dientes)
            vb=defaultdict(set);[ (vb[a].add(b),vb[b].add(a)) for a,b in Malla(dict(P=Pw),Tw).borde()]
            for _ in range(14):
                Z={v:(Pw[v]+sum(Pw[k] for k in q)/len(q))/2 for v,q in vb.items() if len(q)==2}
                for v,z in Z.items():Pw[v]=z
            P0=np.where(fijo[:,None],Pw,P0)
            for _ in range(3):Nw=Lw@Nw
            Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
            for _ in range(suav):d_=((Lw@Pw-Pw)*Nw).sum(1,keepdims=True)*.7;d_[fijo]=0;Pw=Pw+Nw*d_   # solo hacia fuera o dentro: así los bordes no se arrugan
            Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
            falta=np.maximum(0,((P0-Pw)*Nw).sum(1));
            for _ in range(2):falta=np.maximum(falta,Lw@falta)
            g_=gro if vuelo is None else gro+vuelo(Pw,Nw)
            Pf=Pw+Nw*(falta+g_)[:,None];Nf=normales(Pf,Tw);M.A['P']=Pf[inv];M.A['N']=Nf[inv]
            # canto de la tela hasta la piel
            e=[(a,b) for a,b in Malla(dict(P=Pf),Tw).borde()];n=len(M.P);rp={};
            for k,v in enumerate(inv):rp.setdefault(v,k)
            vs=sorted(set(sum(e,())));m={v:n+k for k,v in enumerate(vs)};m2={v:n+len(vs)+k for k,v in enumerate(vs)};src=[rp[v] for v in vs]
            for k in list(M.A):M.A[k]=np.r_[M.A[k],M.A[k][src],M.A[k][src]]
            M.A['P'][n+len(vs):]=P0[vs]-Nw[vs]*.002
            M.T=np.r_[M.T,np.array([(m[b],m[a],m2[a]) for a,b in e]+[(m[b],m2[a],m2[b]) for a,b in e])]
            piezas.append(M)
        A=piezas[0]
        for Bm in piezas[1:]:n=len(A.P);A=Malla({k:np.r_[A.A[k],Bm.A[k]] for k in A.A if k in Bm.A},np.r_[A.T,Bm.T+n])
        a=A.A['acc'];return dict(P=A.P,N=A.A['N'],W=A.A['W'],C=np.c_[a,np.ones(len(a))*.5+.5*np.clip(.5-A.A['cur']*60,0,1),np.zeros(len(a))],T=A.T)
    # paneles del neopreno: costados, franja del pecho, rodilleras y antebrazos
    def pCost(M):p=M.P;return np.minimum(np.abs(p[:,0])-((.098 if fem else .125)+.35*(np.abs(p[:,1]-(yb-.20))/.2)**2*.12),np.minimum(yb+.0-p[:,1],p[:,1]-(ycr+.08)))
    def pRod(M):p=M.P;q=(np.c_[np.abs(p[:,0]),p[:,1:]]-J['calf_l'])*[1/.055,1/.095,1];return (1-np.hypot(q[:,0],q[:,1]))*.05-sm(.01,-.02,q[:,2])*.2 if False else np.minimum((1-np.hypot(q[:,0],q[:,1]))*.05,q[:,2]-.004)
    def pHom(M):
        p=M.P;a=J['upperarm_l'];d=J['lowerarm_l']-a;d/=np.linalg.norm(d);q=np.c_[np.abs(p[:,0]),p[:,1:]]-a;t=q@d;dd=np.linalg.norm(q-np.outer(t,d),axis=1);return np.minimum(np.minimum(t-.125,.158-t),.095-dd)
    conj={'neopreno':([fNeo],.0045,5,[pCost,pRod,pHom],None)}
    if fem:conj['bikini']=([fBraga,fTop],.0026,14,None,None);conj['banador']=([fEnt],.0026,14,None,None)
    else:
        yh=J['calf_l'][1]+.135
        def vu(p,n):t=np.clip((hip-p[:,1])/(hip-yh),0,1);return .002+.017*t**1.2+.0045*t*(np.sin(np.arctan2(p[:,2],np.abs(p[:,0])-.1)*5+p[:,1]*30))
        def pBan(M):p=M.P;a=np.arctan2(p[:,2]-J['thigh_l'][2],np.abs(p[:,0])-.0);return np.abs(p[:,0])-.165-.05*(hip-p[:,1])
        def pBajo(M):p=M.P;return .016-np.abs(p[:,1]-(yh+.045))
        conj['banador']=([fShort],.004,14,[pBan,pBajo],vu)
    # ---- piel: cejas cortadas, color por vértice
    q=base.P-oj;ax=np.abs(q[:,0]);t=(ax-.010)/.047;arco=.0215+.0075*np.sin(np.clip(t,0,1)*2.2)-.004*np.clip(t,0,1);an=(.0050 if not fem else (.0046))*(1.1-.55*np.clip(t,0,1));fce=np.where((q[:,2]>-.03)&(q[:,1]>0),np.minimum(an-np.abs(q[:,1]-arco),np.minimum(ax-.011,.057-ax)),-1)
    M,ce=base.corta(fce);Ce=M.sub(ce);M=M.sub(~ce)
    def tono(M,ceja=False):
        A=M.A;p=M.P;b=np.tile(np.array([.80,.545,.405]) if not fem else np.array([.83,.585,.445]),(len(p),1))
        r=np.zeros(len(p))
        for j,ra in(('calf_l',.06),('calf_r',.06),('lowerarm_l',.05),('lowerarm_r',.05),('foot_l',.09),('foot_r',.09),('hand_l',.09),('hand_r',.09)):r=np.maximum(r,.5*np.exp(-(np.linalg.norm(p-J[j],axis=1)/ra)**2))
        for s in(-1,1):r=np.maximum(r,.85*np.exp(-(np.linalg.norm(p-(oj+[s*.036,-.036,-.012]),axis=1)/.024)**2))
        pn=p[(np.abs(p[:,0])<.01)&(np.abs(p[:,1]-oj[1]+.035)<.03)];nz=pn[pn[:,2].argmax()] if len(pn) else oj;r=np.maximum(r,.7*np.exp(-(np.linalg.norm(p-nz,axis=1)/.016)**2));r=np.maximum(r,.5*A['ore'])
        b=b*(1-r[:,None]*[.02,.16,.17]);b*=1+(rui(p,38)-.5)[:,None]*.07+(rui(p,9)-.5)[:,None]*.06
        b*=np.clip(1-A['cur']*(28 if not fem else 26),.76,1.10)[:,None]
        lab=np.clip(A['lab']*1.2,0,1)[:,None];b=b*(1-lab)+lab*(np.array([.70,.33,.30]) if not fem else np.array([.78,.40,.37]))
        un=np.clip(A['una'],0,1)[:,None];b=b*(1-un*.6)+un*.6*np.array([.88,.68,.60])
        if not fem:   # barba de dos días
            ba=sm(oj[1]-.050,oj[1]-.075,p[:,1])*sm(oj[1]-.175,oj[1]-.135,p[:,1])*sm(-.075,-.03,p[:,2]-oj[2]+.0)*(1-lab[:,0]);b*=1-ba[:,None]*[.20,.17,.12]
        if ceja:b=np.tile(np.array([.23,.15,.10]) if not fem else np.array([.36,.24,.15]),(len(p),1))*(.8+.4*rui(p,300))[:,None]
        return b
    partes=[(M,tono(M)),(Ce,tono(Ce,True))]
    # ---- ojos
    for s in 'lr':
        Tq=tri([f'helper-{s}-eye']);u,i=np.unique(Tq,return_inverse=True);p=P[u];c=p.mean(0);Me=Malla(dict(P=p,W=np.tile(W[P.shape[0]-1]*0,(len(p),1)),N=normales(p,i.reshape(-1,3))),i.reshape(-1,3)).parte();rad=np.linalg.norm(p-c,axis=1).max()
        d=Me.P-c;Me.A['P']=c+d/np.linalg.norm(d,axis=1,keepdims=True)*rad;Me.A['N']=d/np.linalg.norm(d,axis=1,keepdims=True)
        cc=Malla(Me.A,Me.T)
        for lim,col in((.0062,None),(.0028,None)):
            rr=np.hypot(cc.P[:,0]-c[0],cc.P[:,1]-c[1]);f=np.where(cc.P[:,2]>c[2],lim-rr,-1.);cc,_=cc.corta(f)
        tc=cc.P[cc.T].mean(1);rr=np.hypot(tc[:,0]-c[0],tc[:,1]-c[1]);dl=tc[:,2]>c[2]
        for m,co in((~dl|(rr>=.0062),[.86,.84,.81]),(dl&(rr<.0062)&(rr>=.0028),[.20,.30,.26] if fem else [.24,.15,.08]),(dl&(rr<.0028),[.02,.02,.02])):
            Q=cc.sub(m);Q.A['W'][:]=0;Q.A['W'][:,ki['head']]=1;partes.append((Q,np.tile(co,(len(Q.P),1))))
    # ---- pelo: casquete con mechones y, en ella, coleta
    def fPelo(M):
        p=M.P-oj;ax=np.abs(p[:,0]);z=p[:,2];yh=np.where(z>-.045,.057-.040*np.clip((ax-.030)/.036,0,1)**1.4,0);yl=.058-.02;s=sm(-.055,-.090,z);lado=.012*(1-sm(-.050,-.072,z))+(-.012)*sm(-.050,-.072,z);nuca=lado-(.080 if not fem else .055)*sm(-.105,-.150,z)
        y=np.where(z>-.045,yh,nuca);return np.minimum((p[:,1]-y)*.8,(.35-M.A['ore'])*.05)
    H=base.sub((base.P[base.T].mean(1)[:,1]>oj[1]-.12));H=H.parte();H,l=H.corta(fPelo(H));H=H.sub(l);H=H.parte();
    f=fPelo(H);p=H.P-oj;n=H.A['N'];c0=J['pelo1'] if fem else None
    if fem:
        d=H.P-c0;ang=np.arctan2(d[:,0],d[:,1]);r=np.linalg.norm(d,axis=1);me=.35*np.abs(np.sin(ang*13+rui(H.P,12)*5))+.65*rui(np.c_[ang*9,r*6,ang*0],3.1);al=(.006+.010*sm(0,.05,f))*sm(0,.012,f)*(.80+.20*me)+.006*np.exp(-(r/.035)**2)
    else:
        t=np.arctan2(p[:,0],p[:,1]+.02);w=rui(H.P,22)*5;me=np.abs(np.sin(t*13+p[:,2]*30+w))*.55+np.abs(np.sin(t*29-p[:,2]*22+w*1.7))*.45;top=sm(.03,.10,p[:,1]);al=sm(0,.010,f)*(.006+.022*top*(.55+.9*rui(H.P,34))+.007*(1-top))*(.55+.55*me)
    H.A['P']=H.P+n*al[:,None]+(np.array([0,0,.010])*(top*sm(-.08,.0,p[:,2])*me)[:,None] if not fem else 0);H.A['N']=normales(H.P,H.T);cp=np.array([.20,.125,.075]) if not fem else np.array([.47,.30,.16])
    partes.append((H,cp*((.55+.85*me) if not fem else (.70+.55*me))[:,None]*(1+.5*(rui(H.P,60)-.5))[:,None]*(1.0 if not fem else 1)))
    if fem:
        L=[J['pelo1']+[0,.0,.012],J['pelo1']+[0,.004,-.022],J['pelo2'],J['pelo3'],J['pelo3']+[0,-.10,-.022],J['pelo3']+[0,-.19,-.018]];L=np.array(L);ns,nr=40,44;pp=[];ww=[];mm=[]
        for a in range(nr+1):
            u=a/nr*(len(L)-1.001);k=int(u);t=u-k;p0,p1,p2,p3=[L[np.clip(k+q,0,len(L)-1)] for q in(-1,0,1,2)];c=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3);tg_=.5*((-p0+p2)+2*(2*p0-5*p1+4*p2-p3)*t+3*(-p0+3*p1-3*p2+p3)*t*t);tg_/=np.linalg.norm(tg_);e1=np.array([1.,0,0]);e2=np.cross(tg_,e1);v=a/nr;R0=.012+.021*np.sin(np.pi*min(1,v*1.15+.06))**.8 if v<.93 else .011*(1-v)/.07+.002
            if a==nr:R0=.0005
            for q in range(ns):
                th=q/ns*2*np.pi;m=.5+.25*np.sin(th*5-v*5)+.25*np.sin(th*13+np.sin(v*7)*1.5+v*3);r=R0*(.86+.16*m+.10*np.sin(th*4+v*9));pp.append(c+e1*np.cos(th)*r*1.08+e2*np.sin(th)*r*.85);mm.append(m)
                w=np.zeros(len(K));b=np.clip(v*3.0-.15,0,2.999);i=int(b);tt=b-i;w[ki['pelo%d'%(i+1)]]=1-tt*.5 if i<2 else 1
                if i<2:w[ki['pelo%d'%(i+2)]]=tt*.5
                ww.append(w)
        T=[]
        for a in range(nr):
            for q in range(ns):i=a*ns+q;j=a*ns+(q+1)%ns;T+=[(i,j,i+ns),(j,j+ns,i+ns)]
        T=np.array(T);pp=np.array(pp);N=normales(pp,T)
        if ((pp-pp.reshape(nr+1,ns,3).mean(1).repeat(ns,0))*N).sum()<0:T=T[:,::-1];N=-N
        mm=np.array(mm);partes.append((Malla(dict(P=pp,W=np.array(ww),N=N),T),cp*(.55+.85*mm)[:,None]*(1+.6*np.linspace(0,1,nr+1).repeat(ns))[:,None]))
        go=np.exp(-((np.arange(nr+1)/nr-.05)/.018)**2).repeat(ns);partes[-1][1][go>.4]=[.08,.09,.11]
    # juntar la piel: [piel que se tapa según la ropa] + [cara, ojos y pelo]
    PP=np.concatenate([m.P for m,_ in partes]);NN=np.concatenate([m.A['N'] for m,_ in partes]);WW=np.concatenate([m.A['W'] for m,_ in partes]);CC=np.concatenate([c for _,c in partes]);TT=[];of=0;clase=[]
    for k,(m,_) in enumerate(partes):TT.append(m.T+of);of+=len(m.P);clase+= [0 if k<2 else 1 if k<8 else 2]*len(m.T)
    TT=np.concatenate(TT);clase=np.array(clase);res=dict(huesos=K,padres=par,J=[J[k].tolist() for k in K],ojos=oj.tolist(),piel=dict(P=PP,N=NN,W=WW,C=np.clip(CC,0,1)),conj={},piel_t={})
    for c,(fs,gro,su,pa,vu_) in conj.items():
        m=partes[0][0];f=np.max([q(m) for q in fs],0);mg=.010 if c!='banador' or fem else .016;tap=np.zeros(len(PP),bool);tap[:len(m.P)]=f>mg;res['piel_t'][c]=TT[(~tap[TT].all(1))|(clase>0)];res['conj'][c]=ropa(fs,gro,su,pa,vu_)
    res['tpelo']=TT[clase==2];res['nojos']=None
    return res
def emp(res):   # a binario
    bl=[];of=0;H=dict(huesos=res['huesos'],padres=res['padres'],J=np.round(res['J'],5).tolist(),ojos=res['ojos'])
    def put(a):
        nonlocal of
        b=a.tobytes();b+=b'\0'*(-len(b)%4);bl.append(b);o=of;of+=len(b);return [o,int(a.size)]
    def vt(m):
        W=m['W'];i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
        return dict(n=len(m['P']),p=put(np.round(m['P']*10000).astype('<i2')),nn=put(np.clip(np.round(m['N']*127),-127,127).astype('i1')),c=put(np.round(np.clip(m['C'],0,1)*255).astype('u1')),h=put(i.astype('u1')),w=put(w.astype('u1')))
    ti=lambda T:(lambda t:dict(t=put(t),b=t.itemsize))(T.astype('<u2' if T.max()<65536 else '<u4').reshape(-1))
    H['piel']=vt(res['piel']);H['conj']={c:dict(ropa={**vt(m),**ti(m['T'])},piel=ti(res['piel_t'][c])) for c,m in res['conj'].items()};print({c:(len(m['P']),len(m['T'])) for c,m in res['conj'].items()},H['piel']['n'],{c:len(t) for c,t in res['piel_t'].items()});return H,b''.join(bl)
Hs={};dat=b''
for n,f in(('el',0),('ella',1)):
    H,b=emp(hornea(f));H['o']=len(dat);dat+=b;Hs[n]=H
j=json.dumps(Hs,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(OUT,'wb').write(struct.pack('<I',len(j))+j+dat);print(OUT,os.path.getsize(OUT))
