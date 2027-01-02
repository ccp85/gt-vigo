import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../sendafotos_planta'))
from base import *
import numpy as np
SS=[float(a) for a in sys.argv[1].split(',')]
JS="""(()=>{const N=768,q=.0125,x0=Math.round((P.x-4.8)/q)*q,z0=Math.round((P.y-4.8)/q)*q,mk=()=>new Float32Array(N*N).fill(-9),A=mk(),S=mk(),Ht=mk(),Hm=new Float32Array(N*N).fill(99),B=mk(),T={},Sp=new THREE.Sphere(),v=new THREE.Vector3(),yp=lgrAt(window.__arg,{}).y;
 const cls=o=>{const n=o.name||'';if(/^mar_|^haz|^lineas|plano_base|carroceria|^nube|linea|^faldon|^muro_costa|^labio|^zocalo|^baranda/.test(n))return 0;if(/^agua/.test(n))return 1;if(/^(tierra|verde|playa|playita|orilla|labio)/.test(n)||/suelo/.test(n))return 2;if(/^(calzada|acera|carril|puente|paseo|plaza|muelle|asfalto)/.test(n)||/_(aceras|calzada|via|viales|asfalto)/.test(n))return 3;if(!n&&!(o.parent&&o.parent.name))return 0;return 4};
 scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.position)return;let p=o;while(p){if(!p.visible||p.name==='senda_lagares')return;p=p.parent}const k=cls(o);if(!k)return;const M=Array.isArray(o.material)?o.material[0]:o.material;if(!M||M.visible===false||(M.transparent&&(M.opacity<.2||M.depthWrite===false)))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();Sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(!(Math.hypot(Sp.center.x-P.x,Sp.center.z-P.y)<Sp.radius+7))return;
  const g=o.geometry,At=g.attributes.position,I=g.index,m=At.count,X=new Float32Array(m),Y=new Float32Array(m),Z=new Float32Array(m);for(let i=0;i<m;i++){v.fromBufferAttribute(At,i).applyMatrix4(o.matrixWorld);X[i]=(v.x-x0)/q;Y[i]=v.y;Z[i]=(v.z-z0)/q}
  let c=0;const n=I?I.count:m;for(let i=0;i<n;i+=3){const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,d=I?I.getX(i+2):i+2,mx=Math.min(X[a],X[b],X[d]),Mx=Math.max(X[a],X[b],X[d]),mz=Math.min(Z[a],Z[b],Z[d]),Mz=Math.max(Z[a],Z[b],Z[d]);if(Mx<0||Mz<0||mx>=N||mz>=N)continue;const D=(Z[b]-Z[d])*(X[a]-X[d])+(X[d]-X[b])*(Z[a]-Z[d]);if(Math.abs(D)<1e-6)continue;
   for(let z=Math.max(0,Math.ceil(mz));z<=Math.min(N-1,Mz);z++)for(let x=Math.max(0,Math.ceil(mx));x<=Math.min(N-1,Mx);x++){const l=((Z[b]-Z[d])*(x-X[d])+(X[d]-X[b])*(z-Z[d]))/D,w=((Z[d]-Z[a])*(x-X[d])+(X[a]-X[d])*(z-Z[d]))/D,u=1-l-w;if(l<-1e-4||w<-1e-4||u<-1e-4)continue;const y=l*Y[a]+w*Y[b]+u*Y[d],e=z*N+x;c++;if(k===1){if(y>A[e])A[e]=y}else if(k===2){if(y>S[e])S[e]=y}else if(k===3){if(y>Ht[e])Ht[e]=y;if(y<Hm[e])Hm[e]=y}else if(y>B[e])B[e]=y}}
  if(c){const n=(o.name||'').replace(/[_0-9]+$/,'')+'<'+(o.parent&&o.parent.name);const t=T[k+' '+n]||(T[k+' '+n]=0);T[k+' '+n]=t+c}});
 const o=[];for(const a of[A,S,Ht,Hm,B]){const s=new Int16Array(N*N);for(let i=0;i<a.length;i++)s[i]=a[i]<-5||a[i]>50?-32768:Math.max(-32767,Math.min(32767,Math.round(a[i]*8000)));const u=new Uint8Array(s.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o.push(btoa(t))}return[o,x0,z0,T]})()"""
async def main():
    async with async_playwright() as pw:
        b,p=await abre(pw,'webgl.html?riolagares=0',640,360);await espera(p,"!!window.GTV_JUEGO&&!document.getElementById('selzJugar').disabled",500)
        await ev(p,"window.__rr=R.render;R.render=()=>{};1")
        L=json.load(open('/home/claude/gt-vigo/lagares.json'));at=lambda s:(L['x'][int(s/.05)],L['z'][int(s/.05)])
        x,z=at(SS[0]);await p.evaluate("([x,y])=>{window.__SIN_TUT=true;document.getElementById('selz').hidden=true;window.__volverEmpezar(x,y)}",[x,z]);await asyncio.sleep(15);await ev(p,f"setDrive(true,'coche');P.x={x};P.y={z};lgrCarga();1");await asyncio.sleep(8)
        for s in SS:
            x,z=at(s);await ev(p,f"P.x={x};P.y={z};1");await asyncio.sleep(9);await espera(p,"__ev('!SUBE.cola.length&&!BVHQ.length&&!TRZ.L.length')",25)
            o,x0,z0,T=await ev(p,JS,s);a=[np.frombuffer(base64.b64decode(q),np.int16).reshape(768,768) for q in o];np.savez_compressed(f'/home/claude/rb/d{s:g}.npz',a=np.array(a),o=np.array([x0,z0]));print('OK',s,json.dumps({k:v for k,v in sorted(T.items(),key=lambda q:-q[1])[:26]}),flush=True)
        await b.close()
asyncio.run(main())
