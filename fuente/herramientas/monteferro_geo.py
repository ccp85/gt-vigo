import numpy as np,cv2,glob
D='/tmp/claude-tool-results/5d68a69a-5419-5351-90bb-8c17e105f351/mcp-remote-browser-blob-'
O2=cv2.imread(glob.glob(D+'1798005729287*')[0]);O3=cv2.imread(glob.glob(D+'1798005731705*')[0])
O4=cv2.imread(glob.glob(D+'1798006227702*')[0]);O5=cv2.imread(glob.glob(D+'1798006230277*')[0]);O6=cv2.imread(glob.glob(D+'1798006231962*')[0])
fino=[(O4,-8.8285,42.1525,.007,.003,8,4,1464,806),(O5,-8.8345,42.1515,.007,.003,8,4,1464,806),(O6,-8.8220,42.1555,.007,.007,370,4,740,806)]
ll3=lambda X,Y:(-8.851+(X-205.3)/1069*.017,42.1595-(Y-4)/806*.012)
ll2=lambda X,Y:(-8.8375+(X-24)/1432*.019,42.1575-Y/814*.008)
px3=lambda lo,la:(205.3+(lo+8.851)/.017*1069,4+(42.1595-la)/.012*806)
px2=lambda lo,la:(24+(lo+8.8375)/.019*1432,(42.1575-la)/.008*814)
P3=[((593,412),(-41.72,133.0)),((625,338),(-41.0,131.6)),((925,553),(-37.3,135.45)),((1070,552),(-35.45,135.7)),((1085,400),(-35.2,132.95)),((1237,588),(-33.3,136.4)),((1062,668),(-35.6,137.5))]
P2=[((828,490),(-26.45,134.4)),((1243,410),(-21.5,133.8)),((105,680),(-34.9,136.25))]
A=[ll3(*a) for a,_ in P3]+[ll2(*a) for a,_ in P2];B=[b for _,b in P3]+[b for _,b in P2]
A=np.array(A);B=np.array(B);c0=np.array([-8.835,42.154]);k=np.array([.7414,1.])*100
F=lambda q:np.c_[(np.asarray(q)-c0)*k,np.ones(len(q))]
K,_,_,_=np.linalg.lstsq(F(A),B,rcond=None)
def g(lo,la):return F(np.c_[np.ravel(lo),np.ravel(la)])@K
Ki=np.linalg.inv(K[:2]);
def inv(x,z):
    q=(np.c_[np.ravel(x),np.ravel(z)]-K[2])@Ki/k+c0;return q[:,0],q[:,1]
def orto(X0,X1,Z0,Z1,R):
    W,H=int((X1-X0)*R),int((Z1-Z0)*R);x,z=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R);lo,la=inv(x,z)
    a=np.array(px3(lo,la),np.float32).reshape(2,H,W);b=np.array(px2(lo,la),np.float32).reshape(2,H,W)
    i3=cv2.remap(O3,a[0],a[1],cv2.INTER_LINEAR);i2=cv2.remap(O2,b[0],b[1],cv2.INTER_LINEAR);u=(b[0]>30)[...,None];S=np.where(u,i2,i3)
    lo=lo.reshape(H,W);la=la.reshape(H,W)
    for I,l0,a0,dl,da,ox,oy,w,h in fino[::-1]:
        X=(ox+(lo-l0)/dl*w).astype(np.float32);Y=(oy+(a0+da-la)/da*h).astype(np.float32);m=(lo>l0+.00002)&(lo<l0+dl-.00002)&(la>a0+.00002)&(la<a0+da-.00002);S[m]=cv2.remap(I,X,Y,cv2.INTER_LINEAR)[m]
    return S
if __name__=='__main__':
    print(np.round(F(A)@K-B,2));print(K)
    r=np.load('h/ras.npz');C=r['C'];o=orto(-50,-17,122,142,40)
    from scipy import ndimage as nd
    m=np.isin(C,[12]);e=m&~nd.binary_erosion(m,iterations=1);o[e]=(0,0,255);m=C>1;e=m&~nd.binary_erosion(m,iterations=1);o[e]=(0,255,255)
    cv2.imwrite('h/enc.png',o)
