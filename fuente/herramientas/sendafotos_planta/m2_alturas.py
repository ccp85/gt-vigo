# alturas del juego en una rejilla pegada a la senda: s cada .05, d de -1.4 a 1.4 cada .04
from base import *
import numpy as np
A,B=int(sys.argv[1]),int(sys.argv[2])
JS="""(k)=>{const ALTO={};const N=350,cx=P.x,cz=P.y,x0=cx-3.5,z0=cz-3.5,H=new Float32Array(N*N).fill(-9),S=new THREE.Sphere(),v=new THREE.Vector3(),V=[];let n=0,nt=0;const top=LGR.D.Y[k*120+60]+1.2,t0=performance.now();
 scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.position)return;let p=o;while(p){if(!p.visible||p.name==='senda_lagares')return;p=p.parent}const M=Array.isArray(o.material)?o.material[0]:o.material;if(!M||M.isShaderMaterial||M.visible===false||(M.transparent&&(M.opacity<.2||M.depthWrite===false)))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(Math.hypot(S.center.x-cx,S.center.z-cz)>S.radius+5)return;n++;
  const g=o.geometry,A=g.attributes.position,I=g.index,m=A.count;const NM=(o.name||'')+'<'+(o.parent&&o.parent.name)+'|'+M.type+(M.transparent?'T':'');const X=new Float32Array(m),Y=new Float32Array(m),Z=new Float32Array(m);for(let i=0;i<m;i++){v.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld);X[i]=(v.x-x0)*50;Y[i]=v.y;Z[i]=(v.z-z0)*50}
  const q=I?I.count:m;for(let i=0;i<q;i+=3){const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2,mx=Math.min(X[a],X[b],X[c]),Mx=Math.max(X[a],X[b],X[c]),mz=Math.min(Z[a],Z[b],Z[c]),Mz=Math.max(Z[a],Z[b],Z[c]);if(Mx<0||Mz<0||mx>=N||mz>=N||Math.min(Y[a],Y[b],Y[c])>top)continue;
   const D=(Z[b]-Z[c])*(X[a]-X[c])+(X[c]-X[b])*(Z[a]-Z[c]);if(Math.abs(D)<1e-9)continue;nt++;for(let z=Math.max(0,Math.ceil(mz));z<=Math.min(N-1,Mz);z++)for(let x=Math.max(0,Math.ceil(mx));x<=Math.min(N-1,Mx);x++){const l=((Z[b]-Z[c])*(x-X[c])+(X[c]-X[b])*(z-Z[c]))/D,w=((Z[c]-Z[a])*(x-X[c])+(X[a]-X[c])*(z-Z[c]))/D,u=1-l-w;if(l<-1e-4||w<-1e-4||u<-1e-4)continue;const y=l*Y[a]+w*Y[b]+u*Y[c];if(y<top&&y>H[z*N+x]){H[z*N+x]=y;if(y>top-.35)ALTO[NM]=(ALTO[NM]||0)+1}}}});
 return[Array.from(H,q=>+q.toFixed(3)),cx,cz,n,nt,performance.now()-t0,JSON.stringify(ALTO)]}"""
async def main():
    async with async_playwright() as pw:
        b,p=await abre(pw,'webgl.html',640,360);await espera(p,"!!window.GTV_JUEGO&&!document.getElementById('selzJugar').disabled",400)
        await ev(p,"window.__rr=R.render;R.render=()=>{};1")
        L=await p.evaluate("()=>fetch('lagares.json').then(r=>r.json()).then(j=>({x:j.x,y:j.y,z:j.z}))");at=lambda s:(L['x'][min(3121,int(s/.05))],L['y'][min(3121,int(s/.05))],L['z'][min(3121,int(s/.05))])
        x,y,z=at(A*6+3);await p.evaluate("([x,y])=>{window.__SIN_TUT=true;document.getElementById('selz').hidden=true;window.__volverEmpezar(x,y)}",[x,z]);await asyncio.sleep(25);await ev(p,f"setDrive(true,'coche');P.x={x};P.y={z};lgrCarga();1");await asyncio.sleep(8)
        for k in range(A,B):
            x,y,z=at(k*6+3);await ev(p,f"P.x={x};P.y={z};1");await asyncio.sleep(7);await espera(p,"__ev('!SUBE.cola.length&&!BVHQ.length&&!TRZ.L.length')",12)
            h,cx,cz,n,nt,t,al=await ev(p,"("+JS+")(window.__arg)",k);np.savez_compressed(f'/home/claude/rb/al{k:02d}.npz',h=np.array(h,np.float32).reshape(350,350),o=np.array([cx,cz]));print('OK',k,n,nt,round(t),al[:300],flush=True)
        await b.close()
asyncio.run(main())
