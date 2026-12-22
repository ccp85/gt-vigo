# geometría + texturas -> gente/<k>.bin y gente/<k>.webp (atlas: cuerpo arriba izda, cabeza arriba dcha, pelo con transparencia abajo)
import json,glob,os,sys,struct,numpy as np,cv2
L=json.load(open('lista.json'));OUT=sys.argv[1];only=sys.argv[2:];os.makedirs(OUT,exist_ok=True);IND={}
def tex(m,t,flag=cv2.IMREAD_UNCHANGED):
    from PIL import Image
    f=[x for x in glob.glob(f'src/{m}/*_{t}.tga')]
    if not f:return None
    return np.array(Image.open(f[0]))
def rell(im,mask):
    inv=(~mask).astype(np.uint8)
    if not mask.any() or mask.all():return im
    d,lab=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(mask);lut=np.zeros(lab.max()+1,np.int64);lut[lab[ys,xs]]=np.arange(len(ys))
    k=lut[lab];r=im.copy();r[...,:3]=im[ys[k],xs[k]][...,:3];return r
def ras(uv,tris,W):
    m=np.zeros((W,W),np.uint8);p=np.stack([uv[:,0]*W,(1-uv[:,1])*W],1)
    for t in tris:cv2.fillConvexPoly(m,np.round(p[t]).astype(np.int32),255)
    return m>0
for k,o in L.items():
    if only and k not in only:continue
    v=np.fromfile(f'geo/{k}.v',np.float32).reshape(-1,17);ix=np.fromfile(f'geo/{k}.i',np.uint32).reshape(-1,3)
    used=np.unique(ix);re=np.zeros(len(v),np.int64);re[used]=np.arange(len(used));v=v[used];ix=re[ix]
    hd=o.get('hd',0);W=1024 if hd else 512;uv=v[:,6:8].copy();uv-=np.floor(np.minimum(uv,.99999));mat=v[:,16].astype(int);tm=mat[ix[:,0]]
    cuer=o['m'];cab=o.get('cab',cuer)
    parts=[(cuer,'body',0),(cab,'head',1),(cab,'opacity',2)];col={}
    cls=np.zeros(len(ix),int)
    for m,t,i in parts:
        im=tex(m,t+'_color')
        if im is None:continue
        T=2048;im=cv2.resize(im,(T,T),interpolation=cv2.INTER_AREA)
        if i==2 and im.shape[2]==3:im=np.dstack([im,np.full((T,T),255,np.uint8)])
        if i==2:im=rell(im,im[...,3]>100)
        else:im=rell(im,ras(uv,ix[tm==i],T))
        col[i]=im
    P=v[:,:3]
    if k.startswith('neo'):   # neopreno: el cuerpo menos manos y pies
        c=P[ix].mean(1);dom=v[np.arange(len(v)),8+v[:,12:16].argmax(1)].astype(int)[ix[:,0]]
        mano=np.isin(dom,(10,12))&(c[:,1]<.86);pie=np.isin(dom,(5,8))&(c[:,1]<.085)
        s0=(tm==0)&~mano&~pie;s=s0|(tm==3);cls[s]=1;im=col[0];mk=cv2.dilate(ras(uv,ix[s0],2048).astype(np.uint8),np.ones((9,9),np.uint8))>0;mk&=~ras(uv,ix[(tm==0)&~s0],2048);g=im[...,:3].mean(2);g=g-cv2.GaussianBlur(g,(0,0),30);im=im.copy()
        rng=np.random.default_rng(1);n=cv2.GaussianBlur(rng.normal(0,1,(2048,2048)).astype(np.float32),(0,0),1.2)*14
        z=np.clip(205+g*.25+n,120,255);im[mk]=np.repeat(z[...,None],3,2)[mk].astype(np.uint8);col[0]=im
        nrm=v[:,3:6];sel=np.unique(ix[s]);P[sel]+=nrm[sel]*.004;q0=uv[ix[s0]].mean(1)[np.argmin(np.abs(c[s0]-[.1,1.3,0]).sum(1))];uv[mat==3]=q0;mat[mat==3]=0;v[:,16]=mat;tm=mat[ix[:,0]]
    if o.get('blanca'):   # camiseta blanca lisa, con sus pliegues, y brazos del tono de la cara
        im=col[0].astype(np.float32);cu=uv[ix].mean(1);sp=cv2.GaussianBlur(im[...,:3],(0,0),6);px=sp[np.clip(((1-cu[:,1])*2048).astype(int),0,2047),np.clip((cu[:,0]*2048).astype(int),0,2047)]
        c=P[ix].mean(1);tee=(tm==0)&(c[:,1]>1.05)&(px[:,2]>px[:,0]*1.12);baj=(tm==0)&(c[:,1]>.86)&(c[:,1]<=1.12)&(np.abs(c[:,2])<.18)&(np.abs(c[:,2])<.19);piel=(tm==0)&(px[:,0]>px[:,2]*1.25)&(np.abs(c[:,2])>.13)&(c[:,1]>.5)
        mt_=ras(uv,ix[tee],2048);mt_=cv2.dilate(mt_.astype(np.uint8),np.ones((13,13),np.uint8))>0;mp=ras(uv,ix[piel],2048);mt_&=~mp
        s3=cv2.GaussianBlur(im[...,:3],(0,0),5);az=(s3[...,2]>s3[...,0]*1.6)|((s3[...,2]>s3[...,0]*1.4)&(s3.mean(2)<62));az=cv2.morphologyEx(az.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))>0;mt_|=cv2.dilate(ras(uv,ix[baj],2048).astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)&az
        g=im[...,:3].mean(2);g=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));g=cv2.GaussianBlur(g,(0,0),5);md=np.median(g[mt_]);z=np.clip(222+(g-md)*.7,150,240)
        n=cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,g.shape).astype(np.float32),(0,0),.8)*5;im[mt_]=(np.stack([z+n,z*.99+n,z*.965+n],2))[mt_]
        h=col[1].astype(np.float32);cen=uv[ix[(tm==1)&(c[:,1]<1.56)&(c[:,1]>1.47)&(c[:,0]>.02)]].reshape(-1,2);hp=np.median(h[np.clip(((1-cen[:,1])*2048).astype(int),0,2047),np.clip((cen[:,0]*2048).astype(int),0,2047)][:,:3],0)
        bp=np.median(im[mp][:,:3],0);print('piel',hp,bp,tee.sum(),piel.sum());im[mp,:3]*=(hp/bp)
        col[0]=im.clip(0,255).astype(np.uint8)
    if k=='bas':
        im=col[0].astype(np.float32);c=P[ix].mean(1);cu=uv[ix].mean(1);px=im[np.clip(((1-cu[:,1])*2048).astype(int),0,2047),np.clip((cu[:,0]*2048).astype(int),0,2047)]
        azul=(px[:,2]>px[:,0]*1.5)&(tm==0);bl=(px.min(1)>140)&(px.max(1)-px.min(1)<30)&(c[:,1]>.5)&(c[:,1]<1.1)&(tm==0)
        cam=(tm==0)&(azul|((c[:,1]>1.0)&(np.abs(c[:,2])<.17)&(px[:,0]<px[:,2]*1.2)));cls[cam]=1;sh=(tm==0)&~cam&(c[:,1]>.52)&(c[:,1]<1.08)&(np.abs(c[:,2])<.17)&(px[:,0]<px[:,2]*1.25);cls[sh]=2
        out=im.copy()
        for q in(1,2):
            mk=ras(uv,ix[cls==q],2048);g=im.mean(2);p=np.percentile(g[mk],85);z=np.clip(g/p*225,60,255)if q==2 else np.clip(130+g/p*95,60,245);out[mk]=z[mk][:,None]
        col[0]=out.clip(0,255).astype(np.uint8);print('bas',(cls==1).sum(),(cls==2).sum())
    op=2 in col and (tm==2).any();H=W+W//2 if op else W
    at=np.zeros((H,2*W,4),np.uint8);at[...,3]=255
    for i in(0,1):at[:W,i*W:(i+1)*W,:3]=cv2.resize(col[i][...,:3],(W,W),interpolation=cv2.INTER_AREA)
    h=W//2
    if op:
        q=cv2.resize(col[2],(h,h),interpolation=cv2.INTER_AREA);q[...,3]=np.clip(q[...,3].astype(int)*1.35,0,255);at[W:,:]=(0,0,0,255);at[W:,:h]=q
        at[W:,h:,:3]=q[...,:3].reshape(-1,3).mean(0)
    from PIL import Image
    im=Image.fromarray(at if op else at[...,:3]);im.save(f'{OUT}/{k}.webp',quality=84 if hd else 80,method=6)
    # uv al atlas (origen abajo, flipY de three)
    U=np.zeros_like(uv);y=1-uv[:,1]
    for i,(ox,oy,s) in enumerate([(0,0,W),(W,0,W),(0,W,h)]):
        q=mat==i;U[q,0]=(ox+uv[q,0]*s)/(2*W);U[q,1]=1-(oy+y[q]*s)/H
    if hd:
        nm=np.zeros((H//2,W,3),np.uint8);nm[:]=(128,128,255);w2=W//2
        for m,t,i in parts[:2]:
            n=tex(m,t+'_normal')[...,:3];n=rell(cv2.resize(n,(1024,1024),interpolation=cv2.INTER_AREA),ras(uv,ix[tm==i],1024));nm[:w2,i*w2:(i+1)*w2]=cv2.resize(n,(w2,w2),interpolation=cv2.INTER_AREA)
        Image.fromarray(nm).save(f'{OUT}/{k}_n.webp',quality=82,method=6)
    # pelo por las dos caras
    ex=ix[tm==2][:,::-1];n0=len(v)
    if len(ex):
        u,inv=np.unique(ex,return_inverse=True);d=v[u].copy();d[:,3:6]*=-1;v=np.vstack([v,d]);U=np.vstack([U,U[u]]);ix=np.vstack([ix,inv.reshape(-1,3)+n0]);cls=np.append(cls,np.zeros(len(ex),int))
    od=np.argsort(cls,kind='stable');ix=ix[od];cls=cls[od];gr=[];s=0
    for c in range(cls.max()+1):n=int((cls==c).sum());gr.append([s*3,n*3,c]);s+=n
    # colores medios (para la versión lejana): camiseta, pantalón, piel, pelo
    tri=v[ix][:,:,:3];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)
    def med(sel):
        i=np.nonzero(sel)[0]
        if not len(i):return [128]*3
        rg=np.random.default_rng(3);j=rg.choice(i,3000,p=ar[i]/ar[i].sum());b=rg.dirichlet([1,1,1],3000)
        p=(U[ix[j]]*b[...,None]).sum(1);x=np.clip((p[:,0]*2*W).astype(int),0,2*W-1);y=np.clip(((1-p[:,1])*H).astype(int),0,H-1)
        return [int(q) for q in np.median(at[y,x,:3],0)]
    c=v[ix][:,:,:3].mean(1);mt=v[:,16].astype(int)[ix[:,0]];A=np.abs(c[:,2])<.17
    hx={'ropa':med((mt==0)&A&(c[:,1]>1.05)&(c[:,1]<1.38)),'pant':med((mt==0)&(np.abs(c[:,2])<.12)&(c[:,1]>.2)&(c[:,1]<.85)),'piel':med((mt==1)&(c[:,0]>.07)&(c[:,1]>1.58)&(c[:,1]<1.68)),'pelo':med((mt==1)&(c[:,1]>1.74))}
    n=len(v);w=v[:,12:16];wq=np.round(w/w.sum(1,keepdims=True)*255).astype(int);wq[:,0]+=255-wq.sum(1)
    assert n<65536
    # layout correcto: 0-2 pos,3-5 nor,6-7 uv,8-11 idx,12-15 pesos,16 mat
    sk=v[:,8:12].astype(np.uint8);head=dict(n=n,t=len(ix),g=gr,op=int(op),nm=int(bool(hd)),F=o['F'],c=hx)
    b=b''.join([np.clip(np.round(v[:,:3]*16000),-32767,32767).astype('<i2').tobytes(),np.round(v[:,3:6]*127).astype('i1').tobytes(),np.round(U.clip(0,1)*65535).astype('<u2').tobytes(),sk.tobytes(),wq.astype('u1').tobytes(),ix.astype('<u2').tobytes()])
    open(f'{OUT}/{k}.bin','wb').write(b);IND[k]=head;print(k,n,len(ix),len(b)//1024,'KB',os.path.getsize(f'{OUT}/{k}.webp')//1024,'KB',hx,gr)
if not only:json.dump(IND,open(f'{OUT}/indice.json','w'),separators=(',',':'))
