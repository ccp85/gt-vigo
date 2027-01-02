import numpy as np,glob,json
from scipy import ndimage as nd
X0,Z0,q=30.,14.,.0125;W,H=int((143-30)/q),int((84-14)/q)
G=np.full((5,H,W),-32768,np.int16);G[3]=32767
for f in sorted(glob.glob('/home/claude/rb/d*.npz')):
    d=np.load(f);a=d['a'];x0,z0=d['o'];i=int(round((x0-X0)/q));j=int(round((z0-Z0)/q))
    i0,i1,j0,j1=max(0,i),min(W,i+768),max(0,j),min(H,j+768);s=a[:,j0-j:j1-j,i0-i:i1-i];t=G[:,j0:j1,i0:i1]
    hm=s[3].copy();hm[hm==-32768]=32767;hm[s[2]==-32768]=32767
    for k in(0,1,2,4):np.maximum(t[k],s[k],out=t[k])
    np.minimum(t[3],hm,out=t[3])
np.save('/home/claude/rb/G.npy',G)
wat=G[0]>-32768;print('agua',wat.sum()*q*q)
xs=X0+np.arange(W)*q
L=json.load(open('/home/claude/gt-vigo/lagares.json'))
sem=np.zeros_like(wat);
for x,z in zip(L['x'],L['z']):
    i,j=int((x-X0)/q),int((z-Z0)/q)
    if 0<=i<W and 0<=j<H:sem[max(0,j-60):j+60,max(0,i-60):i+60]=True
lb,n=nd.label(nd.binary_dilation(wat,iterations=3));sz={}
for k in np.unique(lb[sem&wat]):
    if k:
        m=lb==k;o=nd.find_objects(m)[0];print(k,(m&wat).sum()*q*q,'x',X0+o[1].start*q,X0+o[1].stop*q,'z',Z0+o[0].start*q,Z0+o[0].stop*q)
