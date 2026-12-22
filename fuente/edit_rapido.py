# Búsqueda de suelo y tejados más rápida (las siete páginas; va al final de todo; se puede repetir).
#  - groundY, sueloVeh y las costuras solo lanzan el rayo contra las piezas de suelo que tapan ese punto (antes, contra todas);
#  - las costuras entre zonas no se vuelven a repasar cada 3 s si no hay suelo nuevo;
#  - repMallas mira primero la caja y después si la pieza está en la escena; pesOculta lee la posición de cada copia sin montar matrices;
#  - con la pantalla de carga puesta, las obras del centro y del puerto trabajan más por paso.
import os,sys
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
PES=("for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;W.multiplyMatrices(o.matrixWorld,M);if(pgbDentro(W.elements[12],W.elements[14],Q)){o.setMatrixAt(i,Z);ch++}}",
 "const A=o.instanceMatrix.array,w=o.matrixWorld.elements;for(let i=0,k=0;i<o.count;i++,k+=16){if(A[k]===0&&A[k+5]===0)continue;const a=A[k+12],b=A[k+13],c=A[k+14],x=w[0]*a+w[4]*b+w[8]*c+w[12];if(x<x0||x>x1)continue;const z=w[2]*a+w[6]*b+w[10]*c+w[14];if(z<z0||z>z1)continue;if(pgbDentro(x,z,Q)){o.setMatrixAt(i,Z);ch++}}")
PEN=("  for(let t=0;t+2<N;t+=3){const a=I?I.getX(t):t;if(I&&I.getX(t+1)===a&&I.getX(t+2)===a)continue;let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}\n   if(",
 "  let ce=o.userData.pesC;if(!ce||ce.p!==p||ce.I!==I||ce.a.length!==(N/3|0)*2||(!I&&ce.v!==p.version)){const a=new Float32Array((N/3|0)*2);for(let t=0,q=0;t+2<N;t+=3,q+=2){let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}a[q]=x;a[q+1]=z}ce=o.userData.pesC={p,I,v:p.version,a}}\n  for(let t=0,q=0;t+2<N;t+=3,q+=2){const x=ce.a[q],z=ce.a[q+1];if(x<x0||x>x1||z<z0||z>z1)continue;const a=I?I.getX(t):t;if(I&&I.getX(t+1)===a&&I.getX(t+2)===a)continue;\n   if(")
# tejados del centro: se sortea antes si ahí va algo; si no, no hace falta medir el tejado (casi 3 de cada 4 puntos)
TCP=("ct=cell(px,py).t;if(ct===0||ct===2||ct===4)continue;const g=gy(px,py);if(g==null)continue;\n   const h=top(px,py);if(h<g+.1)continue;\n   // pendiente","ct=cell(px,py).t;if(ct===0||ct===2||ct===4)continue;const r=rn();if(r>=.27)continue;const g=gy(px,py);if(g==null)continue;\n   const h=top(px,py);if(h<g+.1)continue;\n   // pendiente")
TCR=("pend=Math.hypot(sx,sy),ry=rn()*.2+Math.round(rn()*2)*Math.PI/2,r=rn();\n   if(pend<.08){// azotea plana\n    if(r<.07){const w=.016+rn()*.012,d=.014+rn()*.01,hh=.012+rn()*.008;add(B,GRA,px,h+hh/2,py,ry,w,hh,d);add(B,GRO,px,h+hh+.0012,py,ry,w*1.06,.0024,d*1.06);if(rn()<.5)add(PO,MET,px+.004,h+hh+.012,py,0,.0008,.022,.0008)}\n    else if(r<.15)","pend=Math.hypot(sx,sy),ry=rn()*.2+Math.round(rn()*2)*Math.PI/2;\n   if(pend<.08){// azotea plana\n    if(r<.07){const w=.016+rn()*.012,d=.014+rn()*.01,hh=.012+rn()*.008;add(B,GRA,px,h+hh/2,py,ry,w,hh,d);add(B,GRO,px,h+hh+.0012,py,ry,w*1.06,.0024,d*1.06);if(rn()<.5)add(PO,MET,px+.004,h+hh+.012,py,0,.0008,.022,.0008)}\n    else if(r<.15)")
C=[("const groundY=(x,y)=>{if(GROUND.length){_o.set(x,9,y);RCGd.set(_o,_dn);RCGd.far=12;const h=RCGd.intersectObjects(GROUND,false);",
 """// piezas cuya caja (en el mundo) tapa el punto: el rayo solo se lanza contra esas (edit_rapido.py)
const _enP=[];function enPunto(L,x,z){_enP.length=0;for(const o of L){let b=o.userData.bbw;if(!b){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b=o.userData.bbw=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)}
 if(x>=b.min.x-1e-4&&x<=b.max.x+1e-4&&z>=b.min.z-1e-4&&z<=b.max.z+1e-4)_enP.push(o)}return _enP}
const groundY=(x,y)=>{if(GROUND.length){_o.set(x,9,y);RCGd.set(_o,_dn);RCGd.far=12;const h=RCGd.intersectObjects(enPunto(GROUND,x,y),false);"""),
 ("const h=RCall.intersectObjects(GROUND,false);if(!h.length)return groundMap(x,y);","const h=RCall.intersectObjects(enPunto(GROUND,x,y),false);if(!h.length)return groundMap(x,y);"),
 ("const h=RCc.intersectObjects(GR,false);","const h=RCc.intersectObjects(enPunto(GR,x,y),false);"),
 ("function costuras(){if(!COS.pts||!GROUND.length)return;","function costuras(){if(!COS.pts||!GROUND.length)return;if(COS.nG===GROUND.length){if(++COS.q>2)return}else{COS.nG=GROUND.length;COS.q=0}"),
 ("if(o.userData.suelo)continue;let rr=o;while(rr.parent)rr=rr.parent;if(rr!==scene||!caja(o))continue;","if(o.userData.suelo||(o.userData.bbw&&!caja(o)))continue;let rr=o;while(rr.parent)rr=rr.parent;if(rr!==scene||!caja(o))continue;"),
 TCP,TCR,(" for(const o of window.OBST||[])if(!o.userData.suelo&&caja(o))out.push(o);\n",
  """ // las candidatas de cada casilla de medio metro de mapa se guardan mientras no cambie la lista (se renueva a los 2 s)
 {const O=window.OBST||[],R_=repMallas,ah=performance.now();if(R_.O!==O||R_.n!==O.length||ah-R_.t>2000){R_.O=O;R_.n=O.length;R_.t=ah;R_.m=new Map()}
  const cx=Math.floor(x*2),cy=Math.floor(y*2),kk=cx*100003+cy;let l=R_.m.get(kk);
  if(!l){l=[];const X0=cx/2-1e-4,X1=X0+.5002,Y0=cy/2-1e-4,Y1=Y0+.5002;for(const o of O){if(o.userData.suelo)continue;caja(o);const b=o.userData.bbw;if(X1>=b.min.x&&X0<=b.max.x&&Y1>=b.min.z&&Y0<=b.max.z)l.push(o)}R_.m.set(kk,l)}
  for(const o of l)if(caja(o))out.push(o)}
"""),
 ("RCH.far=10;const h=RCH.intersectObjects(ms,false)[0];return h?h.point.y:-1}","RCH.far=10;const fh=RCH.firstHitOnly;RCH.firstHitOnly=true;const h=RCH.intersectObjects(ms,false)[0];RCH.firstHitOnly=fh;return h?h.point.y:-1}"),
 # pesOculta: el centro de cada triángulo (en el mundo) se calcula una vez por malla y se reutiliza en cada contorno
 PEN,
 PES,("while(tareas.length&&performance.now()-t0<12)","while(tareas.length&&performance.now()-t0<(window.__PCA?.on?110:12))")]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read();n=[]
    for a,b in C:
        if b in s:n.append('=');continue
        n.append(s.count(a));s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok rapido',f,*n)
if os.path.exists('fuente/plazaespana.js'):
    p='fuente/plazaespana.js';s=open(p,encoding='utf8').read()
    if PES[0] in s:open(p,'w',encoding='utf8').write(s.replace(*PES).replace(*PEN))
