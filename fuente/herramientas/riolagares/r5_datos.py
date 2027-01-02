import numpy as np,json,base64,gzip
from scipy import ndimage as nd
from skimage.measure import find_contours
X0,Z0,q=30.,14.,.0125;N=192;b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
TT=[];nT=nG=nA=nP=nM=0;AR=[];rng=np.random.default_rng(11)
for n in range(7):
    o=dict(np.load(f'/home/claude/rb/t{n}.npz'));x0,z0,a,b=[int(o.pop(k)) for k in('x0','z0','a','b')]
    g=type('o',(),o);hh,ww=g.y.shape
    # --- a la rejilla de 0,025
    ox,oz=x0&1,z0&1
    f=lambda v:v[oz::2,ox::2]
    gx,gz=(x0+ox)//2,(z0+oz)//2     # celda global de 0,025
    g.y=np.where(g.W_,g.y,nd.minimum_filter(g.y,5));tm=nd.binary_dilation(g.wat|g.hue,structure=np.ones((3,3)),iterations=7)&(np.isfinite(g.S)|g.wat|True)&(X0+(np.arange(ww)+x0)*q<139.9)[None]&(X0+(np.arange(ww)+x0)*q>33.25)[None]
    ag=np.where(g.val,g.aG,0);gm=nd.binary_dilation(f(ag)>.04,structure=np.ones((3,3)))&f(g.val)
    am=f(nd.binary_dilation((g.W_|g.pue)&(g.y<g.WL+.004),iterations=3)&g.wat&tm)
    y,yG,AG,WL=f(g.y),f(g.yG),f(ag),f(g.WL);tm=f(tm)
    def nor(h):
        h=np.where(np.isfinite(h),h,0);nx=-np.gradient(h,.025,axis=1);nz=-np.gradient(h,.025,axis=0);l=np.sqrt(nx*nx+1+nz*nz);return nx/l,nz/l
    nT_,nG_=nor(nd.gaussian_filter(y,.6)),nor(nd.gaussian_filter(np.where(np.isfinite(yG),yG,0),.8))
    s,d,rap,hond=f(g.s),f(g.d),f(g.rap),np.clip(WL-y,-.02,.045)
    # --- plantas y piedras (en la rejilla fina)
    X=(np.arange(ww)+x0)*q+X0;Z=(np.arange(hh)+z0)*q+Z0;mio=np.zeros(g.y.shape,bool);mio[:,a-x0:b-x0]=1;mio&=g.val&~nd.binary_dilation(g.duro&~g.W_)&(X>33.8)[None]&(X<139.7)[None]
    rl=(g.y-g.WL);lim=(g.dp>.125)|(g.wat&(g.dp>.10));bb=nd.binary_dilation(g.pue,iterations=8)
    nz=lambda sg,sd:(lambda r:r/r.std())(nd.gaussian_filter(np.random.default_rng(sd).standard_normal(g.y.shape),sg/q))
    m1,m2=nz(.14,n+20),nz(.06,n+40);ins=g.wat&g.W_;PL=[]
    def pon(m,dens,t,e0,e1,y=None):
        p=mio&m&(rng.random(g.y.shape)<dens*q*q);jj,ii=np.where(p);k=len(jj);h=(g.yG if y is None else y)[jj,ii];PL.append(np.c_[X[ii]+rng.uniform(-.006,.006,k),Z[jj]+rng.uniform(-.006,.006,k),h,np.full(k,t),rng.uniform(e0,e1,k)])
    he=(g.aG>.55)&lim&~bb&(~np.isfinite(g.Ht)|g.W_)
    pon(he&ins,1500*1.,0,.75,1.3);pon(he&~ins&(g.fuera<.10),1100,0,.7,1.25);pon(he&~ins&(g.fuera>=.10)&(m2>-.3),420,0,.55,1.05)
    bo=ins&~bb&(rl>-.006)&(rl<.008)&lim;pon(bo&(m1>.7),3000,1,.7,1.3);pon(bo&(m1<=.55)&(m2>.5),900,1,.5,.9)
    pon(he&(g.fuera<.05)&(m1<.2),260,2,.7,1.3);pon(he&~ins&(g.fuera<.22)&(g.fuera>.03)&(m1>.9)&(g.dd>.06)&(g.dp>.17),170,4,.7,1.3);pon(he&(g.fuera<.14)&(m2>.9),330,5,.7,1.2)
    ca=ins&~bb;pon(ca&(rl>-.007)&(rl<.006)&(m1<-.2),2600,3,.35,1.,g.y);pon(ca&(rl>-.007)&(rl<.006)&(m1>=-.2),500,3,.3,.8,g.y);pon(ca&(rl<-.006)&(g.rap>.25),900,3,.9,1.9,g.y);pon(ca&(rl<-.008)&(g.rap<=.25)&(m1<0),90,3,1.1,2.1,g.y)
    PL=np.concatenate(PL)
    # arboles de ribera en la orilla de enfrente
    jj,ii=np.where(mio&~g.wat&(g.fuera>.035)&(g.fuera<.24)&(g.dd>.10)&(g.dp>.36)&~nd.binary_dilation(g.pue,iterations=20)&(g.aG>.15));od=rng.permutation(len(jj))
    for k in od:
        x,z=X[ii[k]],Z[jj[k]]
        if all((x-t[0])**2+(z-t[1])**2>.30**2 for t in AR):AR.append([round(float(x),3),round(float(z),3),round(float(g.S[jj[k],ii[k]]),4),round(float(rng.uniform(.07,.115)),3),round(float(rng.uniform(.2,.32)),3),round(float(g.WL[jj[k],ii[k]]),3)])
    # --- muros de la calle sobre el cauce
    hard=np.isfinite(g.Ht);hard=nd.binary_closing(hard,iterations=1);lh,_=nd.label(hard);sh=np.bincount(lh.ravel());hard&=sh[lh]*q*q>.03;dw=nd.distance_transform_edt(~(g.wat&~hard))*q;htn=nd.distance_transform_edt(~np.isfinite(g.Ht),return_distances=False,return_indices=True);HM=nd.maximum_filter(np.nan_to_num(g.Ht,nan=-9),5);yb=nd.minimum_filter(np.where(g.wat,g.y,9),5);dpu=nd.distance_transform_edt(~g.pue)*q if g.pue.any() else np.full(g.y.shape,9.);MU=[]
    for c in find_contours(nd.gaussian_filter(hard.astype(np.float32),.8),.40):
        c=np.c_[nd.gaussian_filter1d(c[:,0],1.5,mode='nearest'),nd.gaussian_filter1d(c[:,1],1.5,mode='nearest')] if len(c)>6 else c
        ij=np.clip(c.round().astype(int),0,[hh-1,ww-1]);J,I=ij.T;ok=(dw[J,I]<.02)&(I>=a-x0-1)&(I<=b-x0+1)&(X[I]>33.4)&(X[I]<139.8)
        for sg in np.split(np.arange(len(c)),np.where(np.diff(ok.astype(int)))[0]+1):
            if len(sg)<12 or not ok[sg[0]]:continue
            k=np.unique(np.r_[sg[::3],sg[-1]]);J,I=ij[k].T;t=nd.median_filter(HM[htn[0][J,I],htn[1][J,I]],5,mode='nearest');bt=yb[J,I];bt=np.where(bt>5,t-.05,bt);t=nd.gaussian_filter1d(t,1.2,mode='nearest')
            if np.median(t-bt)<.008 or np.median(t-bt)>.35:continue
            P_=c[k];tg=np.gradient(P_,axis=0);l_=np.hypot(*tg.T)+1e-6;jn=np.clip((P_[:,0]+tg[:,1]/l_*2.2).round().astype(int),0,hh-1);in_=np.clip((P_[:,1]-tg[:,0]/l_*2.2).round().astype(int),0,ww-1);rev=hard[jn,in_].mean()<.5   # la calle queda siempre al mismo lado: n=(-dz,dx)
            pu=(dpu[J,I]<.03)&(g.WL[J,I]>bt+.004);MU.append(np.c_[c[k,1]*q+X0+x0*q,c[k,0]*q+Z0+z0*q,t,bt-.006,pu,g.WL[J,I]][::-1 if rev else 1])
    # --- teselas de 4,8 u
    for tz in range((gz)//N,(gz+tm.shape[0])//N+1):
        for tx in range((a//2)//N,(b//2-1)//N+1):
            cx,cz=tx*N,tz*N;i0=max(cx,a//2);i1=min(cx+N,b//2)
            def sub(m,y_,extra=()):
                r=slice(max(0,cz-gz),max(0,cz+N+1-gz)),slice(i0-gx,i1+1-gx);mm=m[r]
                if not mm.any():return None
                j,i=np.where(mm);i2,j2=i+i0-cx,j+max(0,gz-cz);return [b64(i2.astype(np.uint8)),b64(j2.astype(np.uint8)),b64(np.round(y_[r][mm]*8000).astype('<i2'))]+[b64(e[r][mm]) for e in extra],int(mm.sum())
            n8=lambda v:np.round(v*127).astype(np.int8);u8=lambda v:np.round(np.clip(v,0,1)*255).astype(np.uint8)
            # el color del suelo depende de lo que sobresale del agua
            t=sub(tm,y,(n8(nT_[0]),n8(nT_[1]),n8(np.clip((y-WL)/.05,-1,1))))
            if not t:continue
            e={'x':round(X0+cx*.025,4),'z':round(Z0+cz*.025,4),'t':t[0]};nT+=t[1]
            t=sub(gm,yG,(n8(nG_[0]),n8(nG_[1]),u8(AG)));e['g']=t and t[0];nG+=t[1] if t else 0
            t=sub(am,WL,(np.round(s*200).astype('<i2'),n8(np.clip(d/.3,-1,1)),u8((hond+.005)/.04),u8(rap)));e['a']=t and t[0];nA+=t[1] if t else 0
            Q=PL[(PL[:,0]>=e['x'])&(PL[:,0]<e['x']+4.8)&(PL[:,1]>=e['z'])&(PL[:,1]<e['z']+4.8)];nP+=len(Q)
            if len(Q):e['p']=[b64(np.round((Q[:,0]-e['x'])*13000).astype('<u2')),b64(np.round((Q[:,1]-e['z'])*13000).astype('<u2')),b64(np.round(Q[:,2]*8000).astype('<i2')),b64(Q[:,3].astype(np.uint8)),b64(np.round(Q[:,4]*100).astype(np.uint8))]
            m=[u for u in MU if e['x']<=u[len(u)//2,0]<e['x']+4.8 and e['z']<=u[len(u)//2,1]<e['z']+4.8];nM+=len(m)
            if m:e['m']=[[round(float(v),4) for v in u.ravel()] for u in m]
            TT.append(e)
    print(n,len(TT),'mu',len(MU),'pl',len(PL),'ar',len(AR),{int(k):int((PL[:,3]==k).sum()) for k in np.unique(PL[:,3])},flush=True)
J=json.dumps({'v':1,'p':.025,'t':TT,'ar':AR},separators=(',',':'),allow_nan=False);open('/home/claude/gt-vigo/riolagares.json','w').write(J);print('teselas',len(TT),'suelo',nT,'hierba',nG,'agua',nA,'plantas',nP,'muros',nM,'KB',len(J)//1024,'gz',len(gzip.compress(J.encode()))//1024)
