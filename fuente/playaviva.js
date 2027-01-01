// ---------- playa viva: olitas, marea, dunas, rocas con vida, gaviotas, juegos y sonido (playaviva.js, lo mete edit_playaviva.py) ----------
// Solo en el ordenador (en el móvil, LITE, queda la playa de antes). Todo sale de la línea de la orilla que calcula orilla.js:
//  · Olitas con volumen que crecen, rompen y suben por la arena, y marea que sube y baja (un ciclo cada 7 min): dos láminas (agua y
//    espuma) pegadas a la orilla que se calculan solo alrededor de la cámara. El mapa no cambia: se nada y se navega igual.
//  · Dunas: donde los barrios ya tenían barrón, la arena se levanta en montículos por los que se anda, el barrón sube con ellos y se
//    mueve con el viento, y hay empalizadas de listones por tramos.
//  · Rocas de granito en las puntas de las playas, con algas verdes abajo, mejillones y lapas en la franja de la marea y liquen arriba.
//  · Gaviotas que andan, picotean y salen volando; niños con castillo de arena; gente pasándose una pelota; un perro que corre.
//  · Sonido: rompiente cercana acompasada con las olas y pasos distintos en arena seca, mojada y agua.
//  · Atardecer: estando en la playa, el reloj va más despacio mientras el sol baja.
// ?playaviva=0 lo quita; estado en window.__PVI.
const PVI={off:/[?&]playaviva=0/.test(location.search)||!!window.__PVI_OFF||!!window.LITE,ch:[],hechas:new Set(),t:0,niv:.002,moj:.012,d:1e9,sw:0,m:null,cerca:null,err:0};window.__PVI=PVI;
const PV_S=(()=>{const a=[];for(let s=-.17;s<-.052;s+=.008)a.push(s);for(let s=-.05;s<.0801;s+=.0058)a.push(s);return a})(),PV_N=PV_S.length,PV_E=40,PV_M=11;
const pvH=n=>{const k=Math.sin(n*127.1+3.7)*43758.5453;return k-Math.floor(k)};
// fuerza del oleaje de cada playa: Patos y Baiona abiertas al océano; las Cíes, al abrigo
const pvFza=(x,z)=>x<-15&&z>112?1.5:x<-60?.65:z>100?1.15:.95;
// ---- estaciones a lo largo de la orilla: un perfil de la playa cada 1,2 m
function pvCosta(e){for(const c of e.C){if(!c.L||!c.S)continue;const {nx,nz,g,x0,z0,S,H}=c,bil=(A,x,z)=>{const fx=(x-x0)/g,fz=(z-z0)/g,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=nx-1||j>=nz-1)return NaN;const k=j*nx+i,u=fx-i,v=fz-j;return(A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+nx]*(1-u)+A[k+nx+1]*u)*v};
  const gra=(x,z)=>{const d=g*1.5,a=bil(S,x+d,z)-bil(S,x-d,z),b=bil(S,x,z+d)-bil(S,x,z-d),l=Math.hypot(a,b);return l>1e-6&&a===a&&b===b?[a/l,b/l]:null};
  for(let L of c.L){for(let it=0;it<3;it++)L=L.map((p,i)=>i&&i<L.length-1?[(L[i-1][0]+2*p[0]+L[i+1][0])/4,(L[i-1][1]+2*p[1]+L[i+1][1])/4]:p);
   const Q=[L[0]];let r=0;for(let i=1;i<L.length;i++){let[a,b]=[L[i-1],L[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=0;while(r+l-o>=.0125){o+=.0125-r;r=0;Q.push([a[0]+(b[0]-a[0])*o/l,a[1]+(b[1]-a[1])*o/l])}r+=l-o}
   if(Q.length<24)continue;const n=Q.length,X=new Float32Array(n*PV_N),Z=new Float32Array(n*PV_N),Y=new Float32Array(n*PV_N);
   for(let i=0;i<n;i++){const[a,b]=Q[i];for(const sg of[1,-1]){let x=a,z=b,s=0,d=gra(x,z)||[0,0];const idx=[];for(let k=0;k<PV_N;k++)if(sg>0?PV_S[k]>=0:PV_S[k]<0)idx.push(k);if(sg<0)idx.reverse();
      for(const k of idx){const ob=PV_S[k];while(Math.abs(ob-s)>1e-5){const h=Math.min(.012,Math.abs(ob-s));const d2=gra(x,z);if(d2&&d2[0]*d[0]+d2[1]*d[1]>.5)d=d2;x+=d[0]*h*sg;z+=d[1]*h*sg;s+=h*sg}
       const q=i*PV_N+k,y=bil(H,x,z);X[q]=x;Z[q]=z;Y[q]=y===y?y-ORI.WY:Math.max(.25*ob,-.05)}}}
   const lin={e,n,X,Z,Y,Q,id:(Math.abs(Q[0][0]*731+Q[0][1]*377)|0)%997};e.pv=e.pv||[];e.pv.push(lin);
   for(let i=0;i<n-1;i+=PV_E){const m=Math.min(n-1,i+PV_E/2)|0;PVI.ch.push({l:lin,i0:i,x:Q[m][0],z:Q[m][1],fz:pvFza(Q[m][0],Q[m][1])})}}
  delete c.S;delete c.L}}
// playas hechas con malla propia (Cíes): la orilla sale de cortar la malla a la altura del mar
function pvCostaMalla(o){o.updateWorldMatrix(true,false);const g0=o.geometry,p=g0.attributes.position,ix=g0.index,V=new THREE.Vector3(),n=p.count,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n);let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;
 for(let i=0;i<n;i++){V.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);X[i]=V.x;Y[i]=V.y;Z[i]=V.z}
 // un trozo por playa (triángulos que se tocan)
 const par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;const f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},m=ix?ix.count:n,I=i=>ix?ix.getX(i):i;for(let i=0;i<m;i+=3){const a=f(I(i));par[f(I(i+1))]=a;par[f(I(i+2))]=a}
 const Gs=new Map();for(let i=0;i<m;i+=3){const k=f(I(i));(Gs.get(k)||Gs.set(k,[]).get(k)).push(i)}let root=o;while(root.parent&&root.parent!==scene)root=root.parent;const out=[];
 for(const T of Gs.values()){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const i of T)for(let q=0;q<3;q++){const k=I(i+q);x0=Math.min(x0,X[k]);x1=Math.max(x1,X[k]);z0=Math.min(z0,Z[k]);z1=Math.max(z1,Z[k])}
  const g=.02;x0-=.06;z0-=.06;const nx=Math.ceil((x1+.06-x0)/g)+1,nz=Math.ceil((z1+.06-z0)/g)+1;if(nx*nz>4e6||nx*nz<60)continue;const H=new Float32Array(nx*nz).fill(NaN);
  for(const i of T){const a=I(i),b=I(i+1),c=I(i+2),de=(Z[b]-Z[c])*(X[a]-X[c])+(X[c]-X[b])*(Z[a]-Z[c]);if(Math.abs(de)<1e-12)continue;const i0=Math.max(0,Math.ceil((Math.min(X[a],X[b],X[c])-x0)/g)),i1=Math.floor((Math.max(X[a],X[b],X[c])-x0)/g),j0=Math.max(0,Math.ceil((Math.min(Z[a],Z[b],Z[c])-z0)/g)),j1=Math.floor((Math.max(Z[a],Z[b],Z[c])-z0)/g);
   for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=x0+q*g,z=z0+j*g,u=((Z[b]-Z[c])*(x-X[c])+(X[c]-X[b])*(z-Z[c]))/de,v=((Z[c]-Z[a])*(x-X[c])+(X[a]-X[c])*(z-Z[c]))/de;if(u<-.002||v<-.002||u+v>1.002)continue;const y=u*Y[a]+v*Y[b]+(1-u-v)*Y[c],k=j*nx+q;if(!(H[k]>=y))H[k]=y}}
  const S=H.slice(),M=new Uint8Array(nx*nz);for(let k=0;k<S.length;k++){if(H[k]===H[k])M[k]=1}
  const L=oriContorno(H,nx,nz,g,x0,z0,ORI.WY,k=>H[k]===H[k]&&H[k+1]===H[k+1]&&H[k+nx]===H[k+nx]&&H[k+nx+1]===H[k+nx+1]);
  const e={t:performance.now(),root,x0,z0,x1:x0+nx*g,z1:z0+nz*g,mr:g,mw:nx,mh:nz,M,C:[{x0,z0,nx,nz,g,H,S,L}],pvh:1,malla:1};out.push(e)}
 for(const e of out){pvCosta(e);pvRocas(e)}ORI.Z.unshift(...out);return out.length}
// ---- altura del agua en una estación (a lo largo i) y distancia a la orilla actual x (+ tierra): [alto, espuma, subida]
const PV_LA=.078,PV_TT=4.6;
function pvOla(lin,i,x,t,fz,o){const al=i*.0125,j=.35*Math.sin(al*3.1+lin.id)+.22*Math.sin(al*7.3+lin.id*2.1)+.10*Math.sin(al*17+t*.13),u=x/PV_LA-t/PV_TT+j,f0=u-Math.floor(u),q=f0<.5?f0:f0-1,n=Math.floor(u+.5),
  k=(.62+.6*pvH(n+lin.id))*(.80+.34*Math.sin(al*5.7+n*2.4))*fz,a=-x;
 const A=(a>.055?.0112-.0080*oriSS(.055,.15,a):.0036+.0076*oriSS(.018,.055,a))*oriSS(.0,.012,a)*k,p=q>0?Math.exp(-q*q/.0042):Math.exp(-q*q/.034);
 const u0=-t/PV_TT+j,v=Math.ceil(u0)-u0===0?0:1-(Math.ceil(u0)-u0),vv=1-v,n0=Math.ceil(u0)-1,k0=(.55+.75*pvH(n0+1+lin.id))*fz,sw=vv<.3?oriSS(0,.3,vv):1-oriSS(.3,1,vv);
 const br=oriSS(.074,.05,a)*oriSS(-.002,.008,a);
 o[0]=A*p;o[1]=br*(Math.exp(-(q-.025)*(q-.025)/.0035)*1.3+(q<0?Math.exp(q/.2)*.75:0))*Math.min(1,k*1.4);o[2]=.0085*Math.min(1.3,k0)*sw;o[3]=u;o[4]=vv}
function pvMonta(){const M={};
 const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,256,256);c.globalCompositeOperation='destination-out';const r=rplRng(4411);
 for(let k=0;k<620;k++){const x=r()*256,y=r()*256,s=2.5+r()*r()*r()*20;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){if(Math.abs(x+dx-128)>160||Math.abs(y+dy-128)>160)continue;const g=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,s);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.72,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(x+dx,y+dy,s,s*(.6+.4*r()),r()*3,0,7);c.fill()}}
 // el color de lo transparente, blanco (si no, sale un borde gris)
 const im=c.getImageData(0,0,256,256);for(let i=0;i<im.data.length;i+=4)im.data[i]=im.data[i+1]=im.data[i+2]=255;const tx=new THREE.DataTexture(new Uint8Array(im.data.buffer),256,256,THREE.RGBAFormat);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.magFilter=THREE.LinearFilter;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;tx.colorSpace=THREE.SRGBColorSpace;tx.needsUpdate=true;
 M.mA=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,transparent:true,roughness:.09,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 M.mE=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:tx,transparent:true,roughness:.85,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
 const nv=(PV_E+1)*PV_N,I=[];for(let i=0;i<PV_E;i++)for(let k=0;k<PV_N-1;k++){const a=i*PV_N+k,b=a+PV_N;I.push(a,a+1,b,b,a+1,b+1)}
 M.I=new THREE.BufferAttribute(new Uint16Array(I),1);const J=[];for(let i=0;i<I.length;i+=3)J.push(I[i],I[i+2],I[i+1]);M.J=new THREE.BufferAttribute(new Uint16Array(J),1);
 M.p=[];for(let q=0;q<PV_M;q++){const P_=new THREE.BufferAttribute(new Float32Array(nv*3),3),N_=new THREE.BufferAttribute(new Float32Array(nv*3),3),mk=(mat,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',P_);g.setAttribute('normal',N_);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nv*2),2));g.setIndex(M.I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.6);const m=new THREE.Mesh(g,mat);m.name='olitas';m.userData.noLote=1;m.visible=false;m.frustumCulled=true;m.castShadow=false;m.receiveShadow=true;scene.add(m);return m};
  const w=mk(M.mA),f=mk(M.mE,1);w.renderOrder=2;f.renderOrder=3;M.p.push({w,f,c:null,t:-1})}
 PVI.m=M}
const _pvo=[0,0,0,0,0];
function pvTrozo(s,c,t){const lin=c.l,{X,Z,Y,n}=lin,P_=s.w.geometry.attributes.position,N_=s.w.geometry.attributes.normal,C=s.w.geometry.attributes.color,E=s.f.geometry.attributes.color,U=s.f.geometry.attributes.uv,p=P_.array,N=N_.array,ca=C.array,ea=E.array,uv=U.array,L=PVI.niv,WY=ORI.WY,cx=PVI.cx,cz=PVI.cz;
 for(let i=0;i<=PV_E;i++){const ii=Math.min(n-1,c.i0+i),b=ii*PV_N;let k0=PV_N-1;for(let k=1;k<PV_N;k++)if(Y[b+k]>L){k0=k;break}
  const ya=Y[b+k0-1],yb=Y[b+k0],sh=PV_S[k0-1]+(PV_S[k0]-PV_S[k0-1])*Math.max(0,Math.min(1,(L-ya)/((yb-ya)||1))),fin=Math.min(1,Math.min(ii,n-1-ii)/9);
  const dd=Math.hypot(X[b]-cx,Z[b]-cz),lej=(1-oriSS(1.25,1.75,dd))*fin;
  for(let k=0;k<PV_N;k++){const q=b+k,o=(i*PV_N+k),x=PV_S[k]-sh;pvOla(lin,ii,x,t,c.fz,_pvo);const R_=_pvo[2]*oriSS(-.05,-.002,x),h=L+_pvo[0]+R_,d=h-Y[q];
   p[o*3]=X[q];p[o*3+1]=WY+h;p[o*3+2]=Z[q];const mar=oriSS(-.17,-.125,PV_S[k]),hay=d>-.0012?1:0;
   const so=Math.min(1,Math.max(0,d)/.016),cr=Math.min(1,_pvo[0]/.005);
   ca[o*4]=.34-.22*so+.10*cr;ca[o*4+1]=.47-.10*so+.16*cr;ca[o*4+2]=.44-.03*so+.10*cr;ca[o*4+3]=hay*lej*mar*Math.min(1,Math.max(0,d)/.0012)*(.20+.42*so+.22*cr);
   const v=_pvo[4],borde=Math.exp(-Math.pow((d-.0006)/.00075,2))*(v<.45?1:1-.6*oriSS(.45,1,v)),enc=x>-.03&&d>0?oriSS(.12,.3,v)*(1-oriSS(.45,.95,v))*.55:0;
   ea[o*4]=ea[o*4+1]=ea[o*4+2]=.97;ea[o*4+3]=hay*lej*mar*Math.min(1,_pvo[1]*1.25+borde*.95+enc);
   uv[o*2]=ii*.0125/.075;uv[o*2+1]=x/.075-t/PV_TT*(PV_LA/.075)}}
 // normales por diferencias
 for(let i=0;i<=PV_E;i++)for(let k=0;k<PV_N;k++){const o=i*PV_N+k,a=(i*PV_N+Math.max(0,k-1))*3,b=(i*PV_N+Math.min(PV_N-1,k+1))*3,c2=(Math.max(0,i-1)*PV_N+k)*3,d=(Math.min(PV_E,i+1)*PV_N+k)*3;
  const ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2],bx=p[d]-p[c2],by=p[d+1]-p[c2+1],bz=p[d+2]-p[c2+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)||1;if(ny<0)l=-l;N[o*3]=nx/l;N[o*3+1]=ny/l;N[o*3+2]=nz/l}
 // los triángulos miran hacia arriba según hacia dónde corre la línea
 {const m=(PV_E>>1)*PV_N*3+45,n_=m+PV_N*3,e=(p[m+5]-p[m+2])*(p[n_]-p[m])-(p[m+3]-p[m])*(p[n_+2]-p[m+2]),I=e>0?PVI.m.I:PVI.m.J;if(s.w.geometry.index!==I&&Math.abs(e)>1e-12){s.w.geometry.setIndex(I);s.f.geometry.setIndex(I)}}
 P_.needsUpdate=N_.needsUpdate=C.needsUpdate=E.needsUpdate=U.needsUpdate=true;const bs=s.w.geometry.boundingSphere;bs.center.set(c.x,WY,c.z);bs.radius=.55;s.f.geometry.boundingSphere.center.copy(bs.center);s.f.geometry.boundingSphere.radius=.55}
function pvMarea(dt){PVI.t+=dt;const f=.5-.5*Math.cos(PVI.t/420*6.2832+2.2);PVI.niv=PVI.fijo!=null?PVI.fijo:.0012+.0118*f*f*(3-2*f);PVI.moj=Math.max(.0115,PVI.niv+.0075,PVI.moj-dt*.000045);ORI.uMa.value.set(PVI.moj,PVI.niv)}
function pvOlas(){const M=PVI.m,C=[];for(const c of PVI.ch){const d=Math.hypot(c.x-PVI.cx,c.z-PVI.cz);if(d<1.9)C.push([d,c])}C.sort((a,b)=>a[0]-b[0]);C.length=Math.min(C.length,PV_M);const S=new Set(C.map(q=>q[1]));
 for(const s of M.p)if(s.c&&!S.has(s.c)){s.c=null;s.w.visible=s.f.visible=false}else if(s.c)S.delete(s.c);
 for(const c of S){const s=M.p.find(q=>!q.c);if(!s)break;s.c=c;s.w.visible=s.f.visible=true;s.nu=1}
 PVI.par^=1;M.p.forEach((s,i)=>{if(s.c&&(s.nu||PVI.todo||(i&1)===PVI.par)){s.nu=0;pvTrozo(s,s.c,PVI.t)}})}
// punto de la orilla más cercano a (x,z)
function pvCerca(x,z){let b=null,bd=1e9;for(const c of PVI.ch){if(Math.abs(c.x-x)>1||Math.abs(c.z-z)>1)continue;const Q=c.l.Q;for(let i=c.i0;i<Math.min(Q.length,c.i0+PV_E);i+=3){const d=Math.hypot(Q[i][0]-x,Q[i][1]-z);if(d<bd){bd=d;b=[c,i]}}}return b?{d:bd,c:b[0],i:b[1],x:b[0].l.Q[b[1]][0],z:b[0].l.Q[b[1]][1]}:null}
const pvPto=(lin,i,s)=>{let k=0;while(k<PV_N-1&&PV_S[k]<s)k++;const q=Math.max(0,Math.min(lin.n-1,i))*PV_N+k,X=lin.X,Z=lin.Z,u=Math.max(0,s-PV_S[PV_N-1])/(PV_S[PV_N-1]-PV_S[PV_N-5]);return[X[q]+(X[q]-X[q-4])*u,Z[q]+(Z[q]-Z[q-4])*u]};
// ---- rocas con vida en las puntas de la playa
function pvRocas(e){const L=[];for(const l of e.pv||[]){if(l.n<45)continue;const a=l.Q[0],b=l.Q[l.n-1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)continue;
   for(const[fi,sg]of[[0,1],[l.n-1,-1]]){const r=rplRng(l.id*31+fi+7),N=11+(r()*9|0);for(let q=0;q<5;q++)r();for(let k=0;k<N;k++){const i=fi+sg*Math.floor(r()*r()*34+1),s=-.07+r()*.15,[x,z]=pvPto(l,i,s),R_=.014+.050*r()*r();L.push([x,z,R_,r()*6.28,.34+.3*r(),.6+.4*r(),r()])}}}
 if(!L.length)return;const pos=[],col=[],mej=[],lap=[],V=new THREE.Vector3(),lm=[];
 for(const[x,z,R_,an,al,an2,sm]of L){const h=ORI.h0(x,z),y0=h===null?ORI.WY-.02:h;if(h!==null&&h-ORI.WY>.07)continue;const g=new THREE.IcosahedronGeometry(1,R_>.022?4:3),p=g.attributes.position,c=Math.cos(an),s=Math.sin(an),S=sm*40;
  for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),d=p.getZ(i);let n=1+.17*Math.sin(a*2.7+S+d*1.9)+.11*Math.sin(d*4.6+a*3.3+S*2)+.05*Math.sin(a*11+b*9+S)+.035*Math.sin(d*17-a*13);b=Math.min(b,.72+.1*Math.sin(a*3+S));a*=n;b*=n;d*=n;const X=x+(a*c-d*an2*s)*R_,Z=z+(a*s+d*an2*c)*R_,Y=y0+b*al*R_*1.25+R_*.06;p.setXYZ(i,X,Y,Z)}
  g.computeVertexNormals();const nn=g.attributes.normal;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),hw=Y-ORI.WY,r1=oriRuido(X*190,Z*190),r2=oriRuido(X*620+Y*400,Z*620),ny=nn.getY(i);let k=.15+.13*r2+.10*r1,cr=k,cg=k*.95,cb=k*.87;
   const liq=oriSS(.034,.046,hw)*oriSS(.5,.7,r1);cr+=liq*.07;cg+=liq*.05;cb-=liq*.05;
   const os=1-oriSS(.014,.026,hw+.006*(r1-.5));cr*=1-.58*os;cg*=1-.55*os;cb*=1-.52*os;          // franja que moja la marea
   const ver=(1-oriSS(.006,.017,hw+.008*(r1-.5)))*oriSS(.1,.5,ny)*oriSS(.3,.55,r2*.5+r1*.5);cr=cr*(1-ver)+ver*(.035+.03*r2);cg=cg*(1-ver)+ver*(.065+.06*r2);cb=cb*(1-ver)+ver*.018;
   pos.push(X,Y,Z);col.push(cr,cg,cb);const rr=pvH(X*913+Z*577+Y*331);
   if(hw>.007&&hw<.021&&r1>.52&&rr>.5&&ny>-.2)for(let u=0;u<7;u++){const A=nn.getX(i),C_=nn.getZ(i),a1=pvH(X*77+u*3.1+Z*41)*6.28,d1=.0009+.0021*pvH(Z*91+u*5.7+X*13);let tx=Math.cos(a1),tz=Math.sin(a1),ty=0;const dt_=tx*A+tz*C_;tx-=dt_*A;ty-=dt_*ny;tz-=dt_*C_;mej.push([X+tx*d1,Y+ty*d1,Z+tz*d1,A,ny,C_,pvH(rr*9+u)])}else if(hw>.012&&hw<.030&&rr>.95)lap.push([X,Y,Z,nn.getX(i),ny,nn.getZ(i),rr])}
  lm.push([x,z,R_*.95,y0,al*R_*1.2*.78])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 {const q=mergeVerticesPV(g);const G=new THREE.Group();G.name='rocas_marea';const m=new THREE.Mesh(q,new THREE.MeshStandardMaterial({color:new THREE.Color(3.34,3.34,3.34),vertexColors:true,roughness:.85,map:ORI.tx('roca_c'),normalMap:ORI.tx('roca_n'),normalScale:new THREE.Vector2(.9,.9)}));m.name='rocas_marea';m.castShadow=m.receiveShadow=true;m.userData.noLote=1;G.add(m);
  const ins=(ge,c,Q,es)=>{if(!Q.length)return;const im=new THREE.InstancedMesh(ge,new THREE.MeshStandardMaterial({color:c,roughness:.38}),Q.length),M4=new THREE.Matrix4(),q_=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),t=new THREE.Quaternion(),s=new THREE.Vector3();Q.forEach((o,i)=>{q_.setFromUnitVectors(up,V.set(o[3],o[4],o[5]).normalize());t.setFromAxisAngle(up,o[6]*40);q_.multiply(t);const k=es*(.7+.6*pvH(o[6]*99));im.setMatrixAt(i,M4.compose(V.set(o[0],o[1],o[2]),q_,s.set(k,k,k)))});im.name='vida_rocas';im.userData.noLote=1;im.receiveShadow=true;G.add(im);return im};
  const mg=new THREE.SphereGeometry(1,7,5);mg.scale(1.25,.55,.6);mg.translate(0,.35,0);ins(mg,0x12141f,mej,.00072);const lg=new THREE.ConeGeometry(1,.75,9);lg.translate(0,.3,0);ins(lg,0x8d8267,lap,.0008);
  e.root.add(G);e.roc=lm;PVI.nr=(PVI.nr||0)+lm.length}}
// junta los vértices iguales para que la roca salga suave
function mergeVerticesPV(g){const p=g.attributes.position,c=g.attributes.color,H=new Map(),I=[],P_=[],C_=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4);let j=H.get(k);if(j===undefined){j=P_.length/3;H.set(k,j);P_.push(p.getX(i),p.getY(i),p.getZ(i));C_.push(c.getX(i),c.getY(i),c.getZ(i))}I.push(j)}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));const U=new Float32Array(P_.length/3*2);for(let i=0;i<U.length/2;i++){U[i*2]=P_[i*3]*11+P_[i*3+1]*7;U[i*2+1]=P_[i*3+2]*11-P_[i*3+1]*7}q.setAttribute('uv',new THREE.BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();return q}
// por las rocas bajas se puede andar
ORI.h0=ORI.h;ORI.h=function(x,z){let h=ORI.h0(x,z);if(h===null)return h;for(const e of ORI.Z){if(!e.roc||x<e.x0||z<e.z0||x>=e.x1||z>=e.z1)continue;for(const r of e.roc){const a=x-r[0],b=z-r[1],d=(a*a+b*b)/(r[2]*r[2]);if(d<1)h=Math.max(h,r[3]+r[4]*Math.sqrt(1-d))}}return h};
// ---- dunas: la arena se levanta donde ya había barrón
async function pvDunas(){if(PVI.dun||BVHQ.some(o=>o.userData.suelo)&&(PVI.esp=(PVI.esp||0)+1)<60)return;PVI.esp=0;PVI.dun=1;   // espera a que el suelo tenga su índice (sin él, cada consulta es lenta)
 try{const Gs=new Map();scene.traverse(o=>{if(o.isInstancedMesh&&/^barron_/.test(o.name)&&!o.userData.pvd){const k=o.parent;(Gs.get(k)||Gs.set(k,[]).get(k)).push(o)}});
 const M4=new THREE.Matrix4(),W=new THREE.Matrix4(),V=new THREE.Vector3(),resp=()=>new Promise(r=>setTimeout(()=>{tr=performance.now();r()},0));let tr=performance.now();const harto=()=>performance.now()-tr>(PVI.ms||3);   // a ratitos de 3 ms
 for(const[par,L]of Gs){const T=[];for(const o of L){o.userData.pvd=1;if(o.name==='barron_patos'&&!o.material.userData.pv){o.material.userData.pv=1;o.material.color.set(0x8c9656)}o.updateWorldMatrix(true,false);o.userData.pvb=new Float32Array(o.instanceMatrix.array);for(let i=0;i<o.instanceMatrix.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);if(M4.elements[5]!==0)T.push([V.x,V.z,o,i,V.y])}}
  if(T.length<8)continue;
  // por trozos de 3, para que se esconda lo lejano
  const g=.022,R_=3,cel=new Map(),key=(i,j)=>i+','+j,Hs=new Map(),hk=(i,j)=>i*100003+j;
  for(const t of T){const ci=Math.round(t[0]/g),cj=Math.round(t[1]/g);for(let a=-R_*2;a<=R_*2;a++)for(let b=-R_*2;b<=R_*2;b++){const x=(ci+a)*g-t[0],z=(cj+b)*g-t[1],w=Math.exp(-(x*x+z*z)/.0032);if(w<.03)continue;const k=hk(ci+a,cj+b);Hs.set(k,(Hs.get(k)||0)+w)}}
  const alt=(x,z,w)=>{const u=Math.max(0,w-.12);return .030*(1-Math.exp(-u/1.5))*(.45+.9*oriRuido(x*3.7+1,z*3.7))*(.85+.3*oriRuido(x*12,z*12))};
  const Bs=new Map();let nh=0;for(const[k,w]of Hs){const i=Math.floor((k+50000)/100003),j=k-i*100003,x=i*g,z=j*g;if(harto())await resp();const b=sueloRap(x,z);if(b==null||cell(x,z).t===2||cell(x,z).t===0)continue;Bs.set(k,[b,alt(x,z,w)*oriSS(.024,.05,b-ORI.WY),i,j])}
  const P_=new Map();for(const[k,q]of Bs){const[b,h,i,j]=q,B=Bs.get(hk(i+1,j)),C=Bs.get(hk(i,j+1)),D=Bs.get(hk(i+1,j+1));if(!B||!C||!D||h+B[1]+C[1]+D[1]<.0030)continue;const mx=Math.max(b,B[0],C[0],D[0]),mn=Math.min(b,B[0],C[0],D[0]);if(mx-mn>.03)continue;const ck=key(Math.floor(i*g/3),Math.floor(j*g/3));let m=P_.get(ck);if(!m)P_.set(ck,m={p:[],i:[],v:new Map()});
   const v=(q2)=>{const kk=hk(q2[2],q2[3]);let n=m.v.get(kk);if(n===undefined){n=m.p.length/3;m.v.set(kk,n);m.p.push(q2[2]*g,q2[0]+q2[1]-(q2[1]<.0006?.0004:0),q2[3]*g)}return n},a=v(q),b2=v(B),c2=v(C),d=v(D);m.i.push(a,c2,b2,b2,c2,d)}
  const mat=arenaReal(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),1);let rz=par;while(rz.parent&&rz.parent!==scene)rz=rz.parent;
  for(const m of P_.values()){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));q.setIndex(m.i);q.computeVertexNormals();const o=new THREE.Mesh(q,mat);o.name='playa_duna';o.receiveShadow=true;o.castShadow=false;o.userData.noLote=1;scene.add(o);o.updateMatrixWorld(true);o.userData.dz=rz;try{q.computeBoundsTree&&q.computeBoundsTree()}catch(e){}GROUND.push(o);(PVI.dm=PVI.dm||[]).push(o);nh++}
  await resp();
  // el barrón sube con la duna y crece un poco
  const alB=(x,z)=>{const i=Math.floor(x/g),j=Math.floor(z/g),u=x/g-i,v=z/g-j,q=(a,b)=>{const t=Bs.get(hk(a,b));return t?t[1]:0};return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};
  for(const[x,z,o,i]of T){const k=i*16,b=o.userData.pvb,s=1.25+.35*pvH(x*31+z*17);b[k+13]+=alB(x,z);for(const q of[0,1,2,4,5,6,8,9,10])b[k+q]*=s;o.instanceMatrix.array.set(b.subarray(k,k+16),k)}
  for(const o of L){o.instanceMatrix.needsUpdate=true;try{o.computeBoundingSphere()}catch(e){}const bs=o.boundingSphere||o.geometry.boundingSphere;const cc=bs.center.clone().applyMatrix4(o.matrixWorld);(PVI.bar=PVI.bar||[]).push({o,x:cc.x,z:cc.z,r:bs.radius,rz})}
  // empalizadas: por el borde de la duna, a tramos
  let i0=1e9,j0=1e9,i1=-1e9,j1=-1e9;for(const[,q]of Bs){i0=Math.min(i0,q[2]);i1=Math.max(i1,q[2]);j0=Math.min(j0,q[3]);j1=Math.max(j1,q[3])}i0--;j0--;i1++;j1++;const nx=i1-i0+1,nz=j1-j0+1;if(nx*nz<4e6&&nx>2&&nz>2){const S=new Float32Array(nx*nz);for(const[,q]of Bs)S[(q[3]-j0)*nx+q[2]-i0]=q[1];
   const LI=[];for(const l of oriContorno(S,nx,nz,g,i0*g,j0*g,.0035,()=>true)){let ac=0,LT_=0;for(let i=1;i<l.length;i++)LT_+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(LT_<1.6)continue;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;for(let t=0;t<d;t+=.0042){const s=ac+t,x=a[0]+(b[0]-a[0])*t/d,z=a[1]+(b[1]-a[1])*t/d;if(oriRuido(s*.9+l.length,3.3)<.62)continue;if(pvH(s*771)<.07)continue;LI.push([x,z,Math.atan2(b[0]-a[0],b[1]-a[1]),s])}ac+=d}}
   if(LI.length){const gg=new THREE.BoxGeometry(.0005,.024,.0016);gg.translate(0,.009,0);const mm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),cc=new THREE.Color(),cz=new Map();for(const q of LI){const k=key(Math.floor(q[0]/3),Math.floor(q[1]/3));(cz.get(k)||cz.set(k,[]).get(k)).push(q)}const E=new THREE.Euler(),Q=new THREE.Quaternion(),S1=new THREE.Vector3();
    for(const l of cz.values()){const im=new THREE.InstancedMesh(gg,mm,l.length);let n=0;for(const[x,z,a,s]of l){const y=sueloRap(x,z);if(y==null||y-ORI.WY<.038)continue;if(harto())await resp();const r=pvH(s*313);E.set((r-.5)*.16,a,(pvH(s*97)-.5)*.16);im.setMatrixAt(n,M4.compose(V.set(x,y,z),Q.setFromEuler(E),S1.set(1,.72+.4*r,1)));const k=.34+.16*r;im.setColorAt(n++,cc.setRGB(k,k*.86,k*.68))}im.count=n;im.name='empalizada';im.castShadow=true;im.receiveShadow=true;im.userData.noLote=1;im.computeBoundingSphere();im.userData.dz=rz;scene.add(im);PVI.dm.push(im);PVI.nl=(PVI.nl||0)+n}}}
  PVI.nd=(PVI.nd||0)+nh}}catch(e){console.warn('dunas',e)}PVI.dun=0}
// viento en el barrón: se inclinan las matas cercanas
function pvViento(t){if(!PVI.bar)return;for(const q of PVI.bar){if(!q.rz.parent)continue;const d=Math.hypot(q.x-PVI.cx,q.z-PVI.cz);if(d>q.r+.9)continue;const o=q.o,b=o.userData.pvb,a=o.instanceMatrix.array,wv=1+.8*Math.sin(t*.31);for(let i=0;i<o.count;i++){const k=i*16,x=b[k+12],z=b[k+14];if(Math.abs(x+o.matrixWorld.elements[12]-PVI.cx)>.9||Math.abs(z+o.matrixWorld.elements[14]-PVI.cz)>.9)continue;const f=(.13+.13*Math.sin(t*2.1-x*9-z*6)+.06*Math.sin(t*5.3+x*41+z*23))*wv,h=b[k+5];a[k+4]=b[k+4]+f*h*.82;a[k+6]=b[k+6]+f*h*.57;a[k+5]=h*(1-.25*f*f)}o.instanceMatrix.needsUpdate=true}}
// ---- gaviotas en la arena
const PVG={N:14,L:[],c:null,a:null};
function pvGavIni(){const ni=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g},esf=(r,x,y,z,sx,sy,sz,c)=>{const g=new THREE.SphereGeometry(r,10,8);g.scale(sx,sy,sz);g.translate(x,y,z);return ni(g,c)},B=[.85,.85,.83],G_=[.42,.46,.50],N_=[.05,.05,.06],A_=[.80,.48,.06],R_=[.62,.42,.34];
 const pico=new THREE.ConeGeometry(.0006,.0032,6);pico.rotateZ(-Math.PI/2);pico.translate(.0112,.0137,0);const cola=new THREE.BoxGeometry(.005,.0006,.0026);cola.translate(-.0088,.0079,0);const cu=new THREE.CylinderGeometry(.0013,.0021,.005,8);cu.rotateZ(-.45);cu.translate(.0058,.0112,0);
 const pa=s=>{const g=new THREE.CylinderGeometry(.00028,.00028,.0058,5);g.translate(.0005,.0029,s*.0013);return ni(g,R_)};
 const cu_=[esf(.0032,0,.0083,0,2.1,1,1.05,B),esf(.0021,.0078,.0137,0,1.1,1,.95,B),ni(cu,B),ni(pico,A_),ni(cola,N_),esf(.0003,.0090,.0143,.0017,1,1,1,N_),esf(.0003,.0090,.0143,-.0017,1,1,1,N_)];
 const ple=[1,-1].map(s=>esf(.0028,-.0015,.0094,s*.0021,2.5,.75,.55,G_)),pt=[1,-1].map(s=>esf(.0012,-.0092,.0092,s*.0009,2.4,.5,.5,N_));
 const ala=s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([.003,0,0,-.0035,0,0,.004,.001,s*.010, -.0035,0,0,-.002,.001,s*.010,.004,.001,s*.010, .004,.001,s*.010,-.002,.001,s*.010,-.003,0,s*.0215],3));g.computeVertexNormals();const q=ni(g,G_);for(let i=6;i<9;i++)q.attributes.color.setXYZ(i,...(i===8?N_:G_));return q};
 const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,side:THREE.DoubleSide}),mk=(ge,n)=>{const m=new THREE.InstancedMesh(ge,mt,n);m.frustumCulled=false;m.castShadow=true;m.name='gaviota_arena';m.userData.noLote=1;m.count=0;scene.add(m);return m};
 PVG.im=[mk(mergeGeometries([...cu_,...ple,...pt,pa(1),pa(-1)]),PVG.N),mk(mergeGeometries(cu_),PVG.N),mk(ala(1),PVG.N),mk(ala(-1),PVG.N)]}
function pvGaviotas(dt,dia){if(!PVG.im)pvGavIni();const C=PVI.cs||[],r=Math.random;
 const pon=(g)=>{if(!C.length)return false;const c=C[r()*C.length|0],i=c.i0+(r()*PV_E|0),[x,z]=pvPto(c.l,i,.008+r()*.05);if(Math.hypot(x-P.x,z-P.y)<.22||Math.hypot(x-PVI.cx,z-PVI.cz)<.2)return false;g.x=x;g.z=z;g.a=r()*6.28;g.e='anda';g.t=r()*3;g.c=c;g.f=r()*9;return true};
 if(PVG.L.length<PVG.N){const g={};if(pon(g))PVG.L.push(g)}
 const M=_GM,Q=_GQ,V=_GV,S=_GS2,E=_GE;let n0=0,n1=0;
 for(const g of PVG.L){if(Math.hypot(g.x-PVI.cx,g.z-PVI.cz)>2.2){if(!pon(g))continue}
  g.f+=dt;const dp=Math.hypot(g.x-P.x,g.z-P.y),y=ORI.h(g.x,g.z);
  if(g.e!=='vuela'&&dp<.085+.09*Math.min(1,Math.abs(P.v))){g.e='vuela';g.t=0;g.y=y??-.03;g.a=Math.atan2(-(g.z-P.y),g.x-P.x)+(r()-.5)*.9;const c=C.length?C[r()*C.length|0]:g.c,i=c.i0+(r()*PV_E|0);g.d=pvPto(c.l,i,.01+r()*.05);if(typeof SR!=='undefined'&&soundOn&&SR.ok&&r()<.5)SR.uno('gaviota'+(1+(r()*7|0)),.6,1+r()*.15,[g.x,.05,g.z])}
  let yy=y??-.03,be=0,cab=0;
  if(g.e==='vuela'){g.t+=dt;const T=g.t,va=.16;if(T>2.5){const q=Math.atan2(-(g.d[1]-g.z),g.d[0]-g.x);let da=q-g.a;da=Math.atan2(Math.sin(da),Math.cos(da));g.a+=Math.max(-1.6*dt,Math.min(1.6*dt,da));cab=da*.5}g.x+=Math.cos(g.a)*va*dt;g.z-=Math.sin(g.a)*va*dt;const ll=Math.hypot(g.d[0]-g.x,g.d[1]-g.z),su=Math.max(yy,-.028),ob=T<2.5||ll>.5?su+.22:su+Math.max(0,ll-.02)*.42;g.y+=(ob-g.y)*Math.min(1,dt*(T<2.5?.9:1.8));be=ob>g.y?1:.25;
   if(T>2.5&&ll<.05&&g.y-su<.016||T>25){g.e='para';g.t=1+r()*2;g.x=T>25?g.x:g.x}yy=g.y}
  else{g.t-=dt;if(g.t<=0){const u=r();g.e=u<.5?'anda':u<.75?'pica':'para';g.t=g.e==='anda'?1+r()*3:g.e==='pica'?1.2+r():1+r()*4;if(g.e==='anda')g.a+=(r()-.5)*2.2}
   if(g.e==='anda'){const nx=g.x+Math.cos(g.a)*.016*dt*1.5,nz=g.z-Math.sin(g.a)*.016*dt*1.5,h=ORI.h(nx,nz);if(h===null||h-ORI.WY<PVI.niv+.001||h-ORI.WY>.06)g.a+=2.2;else{g.x=nx;g.z=nz}}}
  const vu=g.e==='vuela';E.set(0,g.a,g.e==='pica'?-.75*Math.abs(Math.sin(g.f*4.5)):vu?.12*be:g.e==='anda'?.03*Math.sin(g.f*14):0,'YXZ');if(vu)E.x=Math.max(-.5,Math.min(.5,-cab));Q.setFromEuler(E);S.setScalar(.68);M.compose(V.set(g.x,yy,g.z),Q,S);
  if(!vu)PVG.im[0].setMatrixAt(n0++,M);else{PVG.im[1].setMatrixAt(n1,M);const fl=Math.sin(g.f*15)*(.25+.55*be)+.15;for(const s of[1,-1]){_pvA.makeRotationX(-s*fl);_pvA.setPosition(0,.0095,s*.0022);_pvB.multiplyMatrices(M,_pvA);PVG.im[s>0?2:3].setMatrixAt(n1,_pvB)}n1++}}
 const v=dia>.3;PVG.im[0].count=v?n0:0;for(const k of[1,2,3])PVG.im[k].count=v?n1:0;for(const m of PVG.im){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}}
const _pvC=new THREE.Color(),_pvA=new THREE.Matrix4(),_pvB=new THREE.Matrix4(),_GS2=new THREE.Vector3(1,1,1);
// ---- juegos en la arena: niños con castillo, pelota y perro; cada trozo de orilla tiene siempre lo suyo
const PVJ={G:null,L:[],k:''};
function pvJuegosIni(){PVJ.G=crearGente(20,'vida_playa');PVJ.G.all.forEach(m=>{m.userData.noLote=1;if(!m.parent)scene.add(m)});
 const ni=g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');return g},P_=[],cil=(a,b,h,x,y,z,s=12)=>{const g=new THREE.CylinderGeometry(a,b,h,s);g.translate(x,y+h/2,z);P_.push(ni(g))},caj=(w,h,d,x,y,z,a=0)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateY(a);g.translate(x,y+h/2,z);P_.push(ni(g))};
 cil(.0105,.0135,.0025,0,0,0,18);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){cil(.0019,.0023,.0085,a*.0066,.002,b*.0066);cil(.0001,.0023,.0032,a*.0066,.0105,b*.0066);}for(const[w,d,x,z]of[[.0125,.0014,0,.0066],[.0125,.0014,0,-.0066],[.0014,.0125,.0066,0],[.0014,.0125,-.0066,0]]){caj(w,.0055,d,x,.002,z);for(let k=-2;k<=2;k++)caj(.0011,.0011,.0014,w>d?k*.0022:x,.0075,w>d?z:k*.0022)}cil(.0030,.0036,.0125,0,.002,0);cil(.0001,.0034,.0045,0,.0145,0);
 const mA=new THREE.MeshStandardMaterial({color:0xa98d62,roughness:1}),mk=(g,m,n,s=true)=>{const i=new THREE.InstancedMesh(g,m,n);i.frustumCulled=false;i.castShadow=s;i.receiveShadow=true;i.name='juegos_playa';i.userData.noLote=1;i.count=0;scene.add(i);return i};
 PVJ.cas=mk(mergeGeometries(P_),mA,6);const cu=new THREE.CylinderGeometry(.0027,.0020,.0048,12);cu.translate(0,.0024,0);PVJ.cub=mk(cu,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}),12);
 const bo=new THREE.SphereGeometry(.0042,18,12),co=new Float32Array(bo.attributes.position.count*3),K=[[.9,.9,.88],[.85,.12,.10],[.9,.9,.88],[.95,.72,.08],[.9,.9,.88],[.08,.30,.75]];for(let i=0;i<bo.attributes.position.count;i++){const a=Math.atan2(bo.attributes.position.getZ(i),bo.attributes.position.getX(i))+3.1416;co.set(K[Math.min(5,a/6.2832*6|0)],i*3)}bo.setAttribute('color',new THREE.BufferAttribute(co,3));PVJ.bal=mk(bo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}),4);
 // perro canela: cuerpo, cabeza, orejas y cola; las patas aparte para que corran
 const D=[],cap=(r,l,x,y,z,rz=0,ry=0)=>{const g=new THREE.CapsuleGeometry(r,l,4,10);g.rotateZ(Math.PI/2+rz);g.rotateY(ry);g.translate(x,y,z);D.push(ni(g))};cap(.0044,.012,0,.0155,0);cap(.0030,.005,.0095,.0192,0,.8);cap(.0032,.002,.0128,.0222,0);cap(.0018,.003,.0162,.0212,0,-.15);cap(.0010,.0030,.0112,.0222,.0032,1.3);cap(.0010,.0030,.0112,.0222,-.0032,1.3);cap(.0009,.0085,-.0135,.0195,0,-.7);
 const mP=new THREE.MeshStandardMaterial({color:0x9a6634,roughness:.9});PVJ.per=mk(mergeGeometries(D),mP,2);const pa=new THREE.CylinderGeometry(.0013,.0009,.0125,7);pa.translate(0,-.0058,0);PVJ.pat=mk(pa,mP,8)}
function pvJuegos(dt,dia){if(!PVJ.G)pvJuegosIni();const C=(PVI.cs||[]).slice(0,9),k=C.map(c=>c.l.id+':'+c.i0).join();
 if(k!==PVJ.k){PVJ.k=k;const A=new Map(PVJ.L.map(j=>[j.c,j]));PVJ.L=[];for(const c of C){if(A.has(c)){PVJ.L.push(A.get(c));continue}const h=pvH(c.l.id*3+c.i0*.37),t=h<.4?'cas':h<.68?'bal':h<.84?'per':null;if(!t)continue;const i=c.i0+20,[x,z]=pvPto(c.l,i,t==='cas'?.105:t==='per'?.05:.12),[x2,z2]=pvPto(c.l,i,0),y=ORI.h(x,z),SP=c.l.e.root.userData.sitiosPlaya;if(SP&&SP.some(p=>Math.abs(p.x-x)<(t==='bal'?.11:.06)&&Math.abs(p.z-z)<(t==='bal'?.11:.06)))continue;if(y===null||i>=c.l.n-1||y-ORI.WY<(t==='per'?.006:.012)||typeof smnNoArena==='function'&&smnNoArena(x,z))continue;PVJ.L.push({c,t,x,z,y,a:Math.atan2(-(z2-z),x2-x),h,T:h*50})}}
 const G=PVJ.G,N={g:0,cas:0,cub:0,bal:0,per:0,pat:0},M=_GM,Q=_GQ,V=_GV,S=_GS2,E=_GE,va=dia>.35,sy=(x,z)=>ORI.h(x,z)??-.03,pon=(im,n,x,y,z,a,s=1,rz=0)=>{E.set(0,a,rz,'YXZ');im.setMatrixAt(n,M.compose(V.set(x,y,z),Q.setFromEuler(E),S.set(s,s,s)))},hum=(x,z,a,sw,es,ti)=>{if(N.g<G.N)G.set(N.g++,x,sy(x,z),z,a,sw,es,ti)};
 if(va)for(const j of PVJ.L){j.T+=dt;const T=j.T;
  if(j.t==='cas'&&N.cas<6){const es=.6+.35*pvH(j.h*77);pon(PVJ.cas,N.cas++,j.x,j.y-.0004,j.z,j.h*9,es);for(let q=0;q<2+(j.h*100|0)%2;q++){const a=j.h*20+q*2.1+.12*Math.sin(T*.21+q),r=.026,x=j.x+Math.cos(a)*r,z=j.z-Math.sin(a)*r;hum(x,z,a+Math.PI,.55*Math.abs(Math.sin(T*(1.6+q*.3)+q)),.58+.07*q,-.20-.12*Math.max(0,Math.sin(T*(1.6+q*.3)+q)));if(N.cub<12){PVJ.cub.setColorAt(N.cub,_pvC.set([0xd8342c,0x2468c8,0xf0b81e,0x2f9e5a][(q+(j.h*50|0))%4]));pon(PVJ.cub,N.cub++,x+Math.cos(a+1.3)*.010,sy(x,z),z-Math.sin(a+1.3)*.010,0)}}}
  else if(j.t==='bal'&&N.bal<4){const tx=-Math.sin(j.a),tz=-Math.cos(j.a),D=.062,A=[j.x+tx*D,j.z+tz*D],B=[j.x-tx*D,j.z-tz*D],c=1.5,f=T/c%1,ida=Math.floor(T/c)%2,[p,q]=ida?[A,B]:[B,A],x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f,an=Math.atan2(-(B[1]-A[1]),B[0]-A[0]);pon(PVJ.bal,N.bal++,x,sy(p[0],p[1])*(1-f)+sy(q[0],q[1])*f+.012+.16*f*(1-f),z,T*3,1,T*5);
   const g1=Math.exp(-Math.pow((ida?Math.min(f,1-0):1-f)*6,2)),g2=Math.exp(-Math.pow((ida?1-f:f)*6,2));hum(A[0],A[1],an,.25*Math.sin(T*2)+.9*g1,1,0);hum(B[0],B[1],an+Math.PI,.25*Math.cos(T*2.2)+.9*g2,1,0)}
  else if(j.t==='per'&&N.per<2){const w=Math.sin(T*.55),x=j.x-Math.sin(j.a)*w*.20+Math.cos(j.a)*.01*Math.sin(T*1.1),z=j.z-Math.cos(j.a)*w*.20-Math.sin(j.a)*.01*Math.sin(T*1.1),vx=x-(j.px??x),vz=z-(j.pz??z),ve=Math.hypot(vx,vz)/Math.max(dt,1e-3);if(ve>.004)j.an=Math.atan2(-vz,vx);j.px=x;j.pz=z;j.ph=(j.ph||0)+dt*(5+ve*130);const am=Math.min(.85,ve*9),a=j.an||0,y=sy(x,z)+Math.abs(Math.sin(j.ph))*.004*Math.min(1,ve*9);pon(PVJ.per,N.per++,x,y,z,a,.64,.08*Math.sin(j.ph)*am);const ca=Math.cos(a),sa=Math.sin(a);[[.0075,.0026,0],[.0075,-.0026,.6],[-.0075,.0026,3.1],[-.0075,-.0026,3.7]].forEach(([u,v,f])=>pon(PVJ.pat,N.pat++,x+(u*ca+v*sa)*.64,y+.008,z+(-u*sa+v*ca)*.64,a,.64,am*Math.sin(j.ph+f)));hum(j.x+Math.cos(j.a+3.14)*.03,j.z-Math.sin(j.a+3.14)*.03,Math.atan2(-(z-j.z),x-j.x),.15*Math.sin(T),1,0)}}
 for(let i=N.g;i<G.N;i++)G.set(i,1e5,-9,1e5,0,0);for(const m of G.all){m.instanceMatrix.needsUpdate=true;m.visible=N.g>0}
 for(const k of['cas','cub','bal','per','pat']){const m=PVJ[k];m.count=N[k];m.visible=N[k]>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
// ---- toallas con arrugas (mismas franjas que antes)
if(!PVI.off)try{const g=new THREE.PlaneGeometry(.054,.025,27,12);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),b=Math.max(Math.abs(x)/.027,Math.abs(z)/.0125);p.setY(i,.0011+.00042*Math.sin(x*420+Math.sin(z*330)*1.3)*Math.sin(z*260+x*130)+.0007*Math.max(0,Math.sin(x*95+z*210+1))*(b>.72?1:.25)-(b>.97?.0008:0));const k=Math.abs(Math.abs(x)-.03*.62)<.0032?.62:1;c[i*3]=c[i*3+1]=c[i*3+2]=k}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const q=g.toNonIndexed();q.deleteAttribute('uv');GPL.toalla=q}catch(e){console.warn('toalla',e)}
// ---- sonido: la rompiente cercana y los pasos
PVI.mar=v=>PVI.off||PVI.d>1e8?v:Math.min(1,v*.75+.85/(1+PVI.d*PVI.d*40));
PVI.gente=()=>PVI.off||!PVI.lugar?0:Math.min(.6,(PLY.f||0)*.6);
function pvSonido(near){if(!SR.ok||!SR.bus||!soundOn)return;let R_=PVI.ro;if(!R_){R_=PVI.ro={};R_.p=SR.panea(SR.bus,.12);R_.g=SR.gan(0,R_.p);R_.f=SR.fil('lowpass',900,.3,R_.g);SR.ruido(R_.f);R_.g2=SR.gan(0,R_.p);SR.ruido(SR.fil('highpass',2400,.4,R_.g2))}
 if(!near||BUC.on||P.tun){SR.a(R_.g.gain,0,.3);SR.a(R_.g2.gain,0,.3);return}
 pvOla(near.c.l,near.i,0,PVI.t,near.c.fz,_pvo);const v=_pvo[4],ro=(v>.72?oriSS(.72,.97,v):v<.16?1-oriSS(0,.16,v):0),re=v<.95&&v>.05?oriSS(.05,.2,v)*(1-oriSS(.35,.95,v)):0,f=near.c.fz;SR.sitio(R_.p,near.x,ORI.WY,near.z);SR.a(R_.g.gain,(.10+1.25*ro)*.42*f,.12);SR.a(R_.f.frequency,420+1500*ro,.12);SR.a(R_.g2.gain,(.16*re+.10*ro)*f,.12)}
PVI.chap=(vol,fr,du,q=.8)=>{if(!SR.ok||!soundOn)return;const s=AC.createBufferSource();s.buffer=NB;const g=AC.createGain(),f=SR.fil('bandpass',fr,q,g);g.connect(SR.bus);s.connect(f);const t=AC.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);g.gain.exponentialRampToValueAtTime(.0008,t+du);f.frequency.setValueAtTime(fr*1.5,t);f.frequency.exponentialRampToValueAtTime(fr*.6,t+du);s.start(t,Math.random()*.5);s.stop(t+du+.03);s.onended=()=>g.disconnect()};
if(!PVI.off)try{const ant=SR.paso;SR.paso=()=>{const h=ORI.Z.length?ORI.h(P.x,P.y):null;if(h===null||P.tun)return ant();const hw=h-ORI.WY;if(hw<PVI.niv+.0035){PVI.chap(.5,900,.22,.6);PVI.chap(.22,2600,.16,.7);return true}if(hw<PVI.moj){PVI.chap(.16,520,.09,1.1);return SR.uno('paso_grava',.10,.72+Math.random()*.1)}PVI.chap(.10,3100,.13,.5);return SR.uno('paso_grava',.30*(.8+Math.random()*.4),.74+Math.random()*.14)}}catch(e){}
// ---- atardecer: en la playa, el sol tarda más en ponerse
PVI.lento=()=>!PVI.off&&PVI.lugar&&CIELO.h>19.4&&CIELO.h<21.35?.33:1;
// ---- cada fotograma
PVI.par=0;PVI.tb=0;PVI.tv=0;
function pvTick(dt){if(PVI.off||!dt||!ORI.Z.length)return;dt=Math.min(dt,.1);const c=pcam.position;PVI.cx=c.x;PVI.cz=c.z;pvMarea(dt);
 PVI.tb-=dt;if(PVI.tb<=0){PVI.tb=1.2;const e=ORI.Z.find(e=>!e.pvh&&e.root.parent);if(e){e.pvh=1;if(!/cies/.test(e.root.name)){const t0=performance.now();pvCosta(e);pvRocas(e);e.pvms=Math.round(performance.now()-t0)}}
  scene.traverse(o=>{if(o.name==='playa_cies'&&!o.userData.pvh){o.userData.pvh=1;try{PVI.cies=pvCostaMalla(o)}catch(e){console.warn('playaviva cies',e)}}});
  PVI.ch=PVI.ch.filter(q=>q.l.e.root.parent&&ORI.Z.includes(q.l.e));if(PVI.dm)PVI.dm=PVI.dm.filter(o=>{if(o.userData.dz.parent){o.visible=o.userData.dz.visible;return true}scene.remove(o);const i=GROUND.indexOf(o);if(i>=0)GROUND.splice(i,1);o.geometry.dispose();return false});
  if(PVI.bar)PVI.bar=PVI.bar.filter(q=>q.rz.parent);if(!PVI.dun)pvDunas();
  PVI.cs=PVI.ch.map(q=>[Math.hypot(q.x-c.x,q.z-c.z),q]).filter(q=>q[0]<1.7).sort((a,b)=>a[0]-b[0]).map(q=>q[1])}
 const ac=driving&&!RACE.on&&c.y<1.6&&!(BUC.on&&c.y<ORI.WY);PVI.act=ac;
 if(!PVI.m){if(!PVI.ch.length)return;pvMonta()}
 if(!ac){for(const s of PVI.m.p){s.c=null;s.w.visible=s.f.visible=false}}else pvOlas();
 pvViento(PVI.t);
 const dia=(PLY.f==null?1:PLY.f),hay=ac&&PVI.cs&&PVI.cs.length;
 if(hay||PVI.hab){PVI.hab=hay;if(!hay)PVI.cs=[];pvGaviotas(dt,hay?1-Math.max(CIELO.nf||0,(TIEMPO.W.rain||0)*.8):0);pvJuegos(dt,hay?dia:0)}
 PVI.tv-=dt;if(PVI.tv<=0){PVI.tv=.08;const n=pvCerca(P.x,P.y);PVI.d=n?n.d:1e9;PVI.lugar=!!n&&n.d<.6&&driving&&!RACE.on;try{pvSonido(PVI.d<1?n:null)}catch(e){}}}
// ---------- fin de playaviva.js
