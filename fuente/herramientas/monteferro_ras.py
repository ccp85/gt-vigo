import json,numpy as np,cv2
T=json.load(open('h/tris.json'))
O=['agua','tierra','verde','verde_paseo','roca','playa','muro_costa','muelles','zocalo','aceras','labio','calzada','edificios','piezas']
X0,X1,Z0,Z1,RES=-50.,-17.,122.,142.,40
W,H=int((X1-X0)*RES),int((Z1-Z0)*RES)
def ras(nms):
    Y=np.full((H,W),-9.,np.float32);C=np.zeros((H,W),np.uint8)
    for nm in nms:
        t=np.array(T.get(nm,[]),float).reshape(-1,3,3)
        if not len(t):continue
        xs,zs=t[:,:,0],t[:,:,2];t=t[(xs.max(1)>X0)&(xs.min(1)<X1)&(zs.max(1)>Z0)&(zs.min(1)<Z1)]
        for q in t:
            a=(q[:,0]-X0)*RES;b=(q[:,2]-Z0)*RES
            i0,i1=max(0,int(a.min())),min(W-1,int(np.ceil(a.max())));j0,j1=max(0,int(b.min())),min(H-1,int(np.ceil(b.max())))
            if i1<i0 or j1<j0:continue
            ii,jj=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);d=(b[1]-b[2])*(a[0]-a[2])+(a[2]-a[1])*(b[0]-b[2])
            if abs(d)<1e-9:continue
            u=((b[1]-b[2])*(ii-a[2])+(a[2]-a[1])*(jj-b[2]))/d;v=((b[2]-b[0])*(ii-a[2])+(a[0]-a[2])*(jj-b[2]))/d;w=1-u-v
            k=(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6);y=u*q[0,1]+v*q[1,1]+w*q[2,1];s=Y[j0:j1+1,i0:i1+1];c=C[j0:j1+1,i0:i1+1];k&=y>=s-.002;s[k]=y[k];c[k]=O.index(nm)+1
    return Y,C
if __name__=='__main__':
    print({k:len(v) for k,v in T.items()})
    Y,C=ras(O);Yt,_=ras(['tierra','verde','verde_paseo','roca','playa']);np.savez_compressed('h/ras.npz',Y=Y,C=C,Yt=Yt)
    P=np.array([[255,120,40],[210,120,40],[90,130,160],[70,150,70],[120,220,120],[150,150,150],[170,220,240],[90,90,200],[60,60,120],[200,200,0],[190,190,190],[255,0,255],[60,60,60],[60,90,220],[0,0,255]],np.uint8)
    im=P[C];sh=np.clip(1+np.gradient(Yt,axis=1)*18,.6,1.4)[...,None];im=np.clip(im*sh,0,255).astype(np.uint8)
    for x in range(-50,-17,2):cv2.putText(im,str(x),(int((x-X0)*RES),12),0,.4,(0,0,0),1);im[:,int((x-X0)*RES)]//=2
    for z in range(122,142,2):cv2.putText(im,str(z),(0,int((z-Z0)*RES)+12),0,.4,(0,0,0),1);im[int((z-Z0)*RES)]//=2
    cv2.imwrite('h/mapa.png',im)
