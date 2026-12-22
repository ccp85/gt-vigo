import fs from 'fs';globalThis.window=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},style:{}})};
const T=await import('three');const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');const BGU=await import('three/addons/utils/BufferGeometryUtils.js');const {MeshoptSimplifier:MS}=await import('meshoptimizer');await MS.ready;
const V=(x,y,z)=>new T.Vector3(x,y,z),HIP=.93;
const G=v=>V(v.z,v.y,-v.x).multiplyScalar(.01);
export function carga(n){const b=fs.readFileSync(`src/${n}/${n}.fbx`);const o=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');o.updateMatrixWorld(true);let m;o.traverse(q=>{if(q.isSkinnedMesh)m=q});return m}
// n modelo, F mujer, tris objetivo, filtro de materiales
export function hornea(n,F,{tris=0,mats=['body','head','opacity'],esc=1}={}){const m=carga(n),geo=m.geometry,sk=m.skeleton,B={};sk.bones.forEach(b=>{B[b.name.replace(/^Bip0\d/,'Bip01')]=G(b.getWorldPosition(V())).multiplyScalar(esc)});
 const Mb={};                       // transformada de cada hueso: del reposo del modelo al del juego
 const tr=(a,b,q=new T.Quaternion(),s=null,axis=null)=>{const M=new T.Matrix4().makeTranslation(b.x,b.y,b.z);M.multiply(new T.Matrix4().makeRotationFromQuaternion(q));if(s){const k=s-1,A=axis;const S=new T.Matrix4().set(1+k*A.x*A.x,k*A.x*A.y,k*A.x*A.z,0,k*A.x*A.y,1+k*A.y*A.y,k*A.y*A.z,0,k*A.x*A.z,k*A.y*A.z,1+k*A.z*A.z,0,0,0,0,1);M.multiply(S)}M.multiply(new T.Matrix4().makeTranslation(-a.x,-a.y,-a.z));return M};
 const seg=(a,b,A,Bb,q0=new T.Quaternion())=>{const d=b.clone().sub(a),l=d.length(),D=Bb.clone().sub(A),L=D.length();d.normalize();D.normalize();const q=new T.Quaternion().setFromUnitVectors(d.clone().applyQuaternion(q0),D).multiply(q0);return{M:tr(a,A,q,L/l,d),q}};
 const P=k=>B['Bip01_'+k];const hy=P('L_Thigh').y,sy=P('L_UpperArm').y,ky=.5/(sy-hy),x0=P('L_Thigh').x;
 const tron=new T.Matrix4().set(1,0,0,-x0,0,ky,0,HIP-hy*ky,0,0,1,0,0,0,0,1);
 const nk=P('Head').clone().applyMatrix4(tron),cab=tr(P('Head'),nk);
 const HJ=[],an={},J={};const ZA=F?.176:.2,ZL=F?.085:.094;
 for(const[s,L]of[[-1,'L_'],[1,'R_']]){
  const ha=V(0,HIP,s*ZL),kn=V(0,HIP-.44,s*ZL),ank=V(0,P(L+'Foot').y,s*ZL*1.05);
  const a=seg(P(L+'Thigh'),P(L+'Calf'),ha,kn),b=seg(P(L+'Calf'),P(L+'Foot'),kn,ank);
  Mb[L+'Thigh']=a.M;Mb[L+'Calf']=b.M;
  const f=P(L+'Toe0').clone().sub(P(L+'Foot'));const yaw=Math.atan2(f.z,f.x),q=new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw*.55);
  Mb[L+'Foot']=Mb[L+'Toe0']=tr(P(L+'Foot'),ank,q);
  const e=-s*0,sh=V(0,HIP+.5,s*ZA),rot=v=>v.applyAxisAngle(V(1,0,0),0);
  const dn=l=>V(0,-l,0),el=sh.clone().add(dn(.31)),wr=el.clone().add(dn(F?.245:.255));
  const u=seg(P(L+'UpperArm'),P(L+'Forearm'),sh,el),fo=seg(P(L+'Forearm'),P(L+'Hand'),el,wr,u.q);
  Mb[L+'UpperArm']=u.M;Mb[L+'Forearm']=fo.M;Mb[L+'Clavicle']=tron;
  const hd=P(L+'Finger2').clone().sub(P(L+'Hand')).normalize().applyQuaternion(fo.q),hq=new T.Quaternion().setFromUnitVectors(hd,V(.12,-1,-s*.04).normalize()).multiply(fo.q);
  Mb[L+'Hand']=tr(P(L+'Hand'),wr,hq);
  for(let k=0;k<5;k++){let M=Mb[L+'Hand'];['','1','2'].forEach((c,j)=>{const nm=L+'Finger'+k+c,p=P(nm);if(!p)return;const w=p.clone().applyMatrix4(M),ang=k?[.22,.38,.3][j]*(1+.12*(k-1)):[.05,.15,.2][j];
    const ax=k?V(1,0,0):V(.4,0,1).normalize();const R=new T.Matrix4().makeTranslation(w.x,w.y,w.z).multiply(new T.Matrix4().makeRotationAxis(ax,k?s*ang:-ang*.6)).multiply(new T.Matrix4().makeTranslation(-w.x,-w.y,-w.z));M=R.multiply(M);Mb[nm]=M})}}
 const de=nm=>{nm=nm.replace('Bip01_','');if(Mb[nm])return Mb[nm];if(/^(Bip01|Pelvis|Spine\d?|Neck)$/.test(nm))return tron;const m2=nm.match(/^([LR]_)(.*)/);if(m2){for(const k of['UpperArm','ForeArm','Thigh','Calf'])if(m2[2].startsWith(k))return Mb[m2[1]+k.replace('ForeA','Forea')]}return cab};
 // huesos del juego: 0 raíz 1 tronco 2 cabeza 3 musloI 4 espinillaI 5 pieI 6 musloD 7 8 9 brazoI 10 codoI 11 brazoD 12 codoD
 const jue=nm=>{nm=nm.replace('Bip01_','');const s=nm.startsWith('R_')?1:0,k=nm.replace(/^[LR]_/,'');if(/^(Bip01|Pelvis)$/.test(nm))return[[0,.5],[1,.5]];if(/^Spine/.test(nm)||k==='Clavicle')return[[1,1]];if(nm==='Neck')return[[1,.5],[2,.5]];
  if(/^[LR]_/.test(nm)){if(k==='Thigh')return[[3+3*s,1]];if(k==='Calf')return[[4+3*s,1]];if(/Foot|Toe/.test(k))return[[5+3*s,1]];if(k==='UpperArm')return[[9+2*s,1]];return[[10+2*s,1]]}return[[2,1]]};
 const MM=sk.bones.map(b=>de(b.name.replace(/^Bip0\d/,'Bip01'))),JJ=sk.bones.map(b=>jue(b.name.replace(/^Bip0\d/,'Bip01')));
 const A=geo.attributes,N=A.position.count,p=new Float32Array(N*3),nr=new Float32Array(N*3),si=new Float32Array(N*4),sw=new Float32Array(N*4),mt=new Float32Array(N).fill(-1),v=V(),w=V(),M=new T.Matrix4(),E=new Array(16);
 const nom=[].concat(m.material).map(x=>x.name.replace(/^.*_/,'').toLowerCase());
 for(const g of geo.groups)for(let i=g.start;i<g.start+g.count;i++)mt[i]=['body','head','opacity'].indexOf(nom[g.materialIndex]);
 const nmx=new T.Matrix3().getNormalMatrix(m.matrixWorld);
 for(let i=0;i<N;i++){v.fromBufferAttribute(A.position,i);m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld);const g=G(v).multiplyScalar(esc);E.fill(0);const W={};let t=0;
  for(let k=0;k<4;k++){const q=A.skinWeight.getComponent(i,k);if(!q)continue;const b=A.skinIndex.getComponent(i,k);t+=q;const e=MM[b].elements;for(let j=0;j<16;j++)E[j]+=e[j]*q;for(const[x,y]of JJ[b])W[x]=(W[x]||0)+y*q}
  for(let j=0;j<16;j++)E[j]/=t;M.fromArray(E);g.applyMatrix4(M);g.toArray(p,i*3);
  w.fromBufferAttribute(A.normal,i).applyMatrix3(nmx).normalize();w.set(w.z,w.y,-w.x).applyMatrix3(new T.Matrix3().getNormalMatrix(M)).normalize().toArray(nr,i*3);
  const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0);L.forEach(([x,y],k)=>{si[i*4+k]=+x;sw[i*4+k]=y/s})}
 // triángulos del material pedido
 let sel=[];for(let i=0;i<N;i+=3)if(mt[i]>=0&&mats.includes(['body','head','opacity'][mt[i]]))sel.push(i,i+1,i+2);
 const pick=(a,k)=>{const r=new Float32Array(sel.length*k);sel.forEach((i,j)=>{for(let c=0;c<k;c++)r[j*k+c]=a[i*k+c]});return r};
 const uv=new Float32Array(N*2);for(let i=0;i<N;i++){uv[i*2]=A.uv.getX(i);uv[i*2+1]=A.uv.getY(i)}
 let g=new T.BufferGeometry();for(const[k,a,c]of[['position',p,3],['normal',nr,3],['uv',uv,2],['skinIndex',si,4],['skinWeight',sw,4],['mat',mt,1]])g.setAttribute(k,new T.BufferAttribute(pick(a,c),c));
 g=BGU.mergeVertices(g,1e-5);let ix=new Uint32Array(g.index.array);
 if(tris&&ix.length/3>tris){const q=g.attributes,at=new Float32Array(q.position.count*5);for(let i=0;i<q.position.count;i++){at.set([q.normal.getX(i),q.normal.getY(i),q.normal.getZ(i),q.uv.getX(i),q.uv.getY(i)],i*5)}
  const r=MS.simplifyWithAttributes(ix,q.position.array,3,at,5,[.3,.3,.3,1,1],null,tris*3,.03,[]);ix=r[0]}
 return{g,ix,J:{hip:hy,nk:nk.y,ZA,ZL}}}
