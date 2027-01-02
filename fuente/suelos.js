// ---------- Suelos realistas (suelos.js)
// Calzada: aglomerado con su piedra, roderas y goteo de aceite por carril, juntas, grietas, sellados de betún, parches, zanjas y tapas de registro.
// Calles peatonales y aceras: losas de granito a hiladas perpendiculares a la calle, cada una con su tono, junta, manchas y desgaste; bordillo de granito.
// Todo se orienta con el eje de la calle más cercana: alrededor del jugador se guarda, en dos texturas de números, a qué tramo pertenece cada punto.
// Va con el modo realista (WebGPU, ordenador). ?suelos=0 deja los de antes. Texturas: herramientas/suelos_hornear.py. Estado en window.__SL.
const SL={on:RL.on&&!/[?&]suelos=0/.test(location.search),N:320,D:.036,NM:232,DM:.05,cx:1e9,cy:1e9,n:0,ms:null,err:0};window.__SL=SL;
SL.dt=(n,flo)=>{const t=new THREE.DataTexture(flo?new Float32Array(n*n*4):new Uint8Array(n*n*4),n,n,THREE.RGBAFormat,flo?THREE.FloatType:THREE.UnsignedByteType);t.minFilter=t.magFilter=flo?THREE.NearestFilter:THREE.LinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t};
SL.ini=()=>{if(SL.A)return;SL.A=[SL.dt(SL.N,1),SL.dt(SL.N,1)];SL.B=[SL.dt(SL.N,1),SL.dt(SL.N,1)];SL.M=SL.dt(SL.NM,0)};
// tramos de calle: los del tráfico (calzada) y los del callejero (incluye las peatonales)
SL.tramos=()=>{const T=[],G=new Map();let id=0;const mete=(ps,cal,u)=>{const n=id++;let s=(n*37.7)%997/9;for(let i=1;i<ps.length;i++){const a=ps[i-1],b=ps[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1e-4)continue;
   const t={x:a[0],y:a[1],c:dx/L,s:dy/L,L,n,s0:s,cal,u,w:0,o:0};s+=L;T.push(t);const r=.6;
   for(let gx=Math.floor((Math.min(a[0],b[0])-r)/4);gx<=Math.floor((Math.max(a[0],b[0])+r)/4);gx++)for(let gy=Math.floor((Math.min(a[1],b[1])-r)/4);gy<=Math.floor((Math.max(a[1],b[1])+r)/4);gy++){const k=gx+','+gy;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(t)}}};
 for(const r of RUTAS)mete(r.p,1,!!r.u);for(const[,,ps]of CALLES)for(const p of ps){const q=[];for(let i=0;i+1<p.length;i+=2)q.push([p[i],p[i+1]]);mete(q,0,0)}SL.G=G;SL.nT=T.length};
// ancho real de la calzada a cada lado del eje, medido en el mapa de celdas (mediana de cinco sitios)
SL.ancho=t=>{if(t.w)return;const I=[],D=[],k=.0125,es=(x,y)=>cell(x,y).t===2;for(const f of[.1,.3,.5,.7,.9]){const x=t.x+t.c*t.L*f,y=t.y+t.s*t.L*f;if(!es(x,y))continue;let i=0,d=0;while(i<.28&&es(x+t.s*(i+k),y-t.c*(i+k)))i+=k;while(d<.28&&es(x-t.s*(d+k),y+t.c*(d+k)))d+=k;I.push(i);D.push(d)}
 if(!I.length){t.w=.045;return}const md=a=>a.sort((p,q)=>p-q)[a.length>>1],i=md(I),d=md(D);t.w=Math.max(.02,(i+d)/2);t.o=(d-i)/2};
// a qué tramo pertenece cada punto de la ventana, en dos vueltas: 1) el más cercano; 2) de los que van casi encima y en el mismo sentido
// (callejero y tráfico repiten calles), siempre el primero de la lista, para que las losas no salten; conf baja a 0 donde se cruza otra calle
SL.barre=function*(ox,oy,todo,R,f){const N=SL.N,D=SL.D,vis=new Set(),W=N*D;let nq=0;
 for(let gx=Math.floor(ox/4);gx<=Math.floor((ox+W)/4);gx++)for(let gy=Math.floor(oy/4);gy<=Math.floor((oy+W)/4);gy++)for(const t of SL.G.get(gx+','+gy)||[]){if(vis.has(t)||(!todo&&!t.cal))continue;vis.add(t);if(++nq%4===0)yield;
  const x2=t.x+t.c*t.L,y2=t.y+t.s*t.L,i0=Math.max(0,Math.floor((Math.min(t.x,x2)-R-ox)/D)),i1=Math.min(N-1,Math.ceil((Math.max(t.x,x2)+R-ox)/D)),j0=Math.max(0,Math.floor((Math.min(t.y,y2)-R-oy)/D)),j1=Math.min(N-1,Math.ceil((Math.max(t.y,y2)+R-oy)/D));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=ox+(i+.5)*D-t.x,py=oy+(j+.5)*D-t.y,s=px*t.c+py*t.s,e=s<0?-s:s>t.L?s-t.L:0,l=py*t.c-px*t.s,d=e*e+l*l;if(d<R*R)f(j*N+i,Math.sqrt(d),t)}}};
SL.pinta1=function*(ox,oy,todo,R){const n=SL.N*SL.N,D1=new Float32Array(n).fill(9),Q1=new Array(n);yield*SL.barre(ox,oy,todo,R,(k,d,t)=>{if(d<D1[k]-1e-6||(d<D1[k]+1e-6&&Q1[k]&&t.n<Q1[k].n)){D1[k]=d;Q1[k]=t}});SL.v1={D1,Q1}};
SL.pinta2=function*(ox,oy,todo,dst,R){const N=SL.N,{D1,Q1}=SL.v1,D2=new Float32Array(N*N).fill(9),DQ=new Float32Array(N*N).fill(9),Q=new Array(N*N);SL.v1=null;
 yield*SL.barre(ox,oy,todo,R,(k,d,t)=>{const q=Q1[k];if(Math.abs(q.c*t.c+q.s*t.s)<.9){if(d<D2[k])D2[k]=d}else if(d<=D1[k]+.03&&(!Q[k]||t.n<Q[k].n||(t.n===Q[k].n&&d<DQ[k]))){Q[k]=t;DQ[k]=d}});
 for(const t of new Set(Q))if(t&&t.cal&&!t.w){SL.ancho(t);yield}
 const a=dst[0].image.data,b=dst[1].image.data,io=Math.round(ox/SL.D),jo=Math.round(oy/SL.D);for(let k=0;k<N*N;k++){if(k%16384===0)yield;const t=Q[k],o=(((jo+(k/N|0))%N+N)%N*N+((io+k%N)%N+N)%N)*4;if(!t){b[o+3]=0;b[o+2]=1;b[o+1]=.05;a[o]=a[o+1]=0;a[o+2]=1;a[o+3]=0;b[o]=0;continue}
  a[o]=t.x-t.s*t.o;a[o+1]=t.y+t.c*t.o;a[o+2]=t.c;a[o+3]=t.s;b[o]=t.s0;b[o+1]=t.w||.05;b[o+2]=Math.max(1,Math.min(8,Math.round(2*t.w/.0445)))+16*Math.ceil(t.L*20);b[o+3]=.001+Math.max(0,Math.min(1,(D2[k]-.05)/.06))}
 dst[0].needsUpdate=dst[1].needsUpdate=true};
// cercanía de la calzada (R) y de los edificios (G), suavizada: polvo junto al bordillo y humedad al pie de las casas
SL.masc=function*(ox,oy){const n=SL.NM,io=Math.round(ox/SL.DM),jo=Math.round(oy/SL.DM),a=new Float32Array(n*n),b=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!i&&j%12===0)yield;const t=cell(ox+(i+.5)*SL.DM,oy+(j+.5)*SL.DM).t;a[j*n+i]=t===2?1:0;b[j*n+i]=t===3||t===6?1:0}
 const p=SL.M.image.data;for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!i&&j%12===0)yield;let u=0,v=0;for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const k=Math.max(0,Math.min(n-1,j+q))*n+Math.max(0,Math.min(n-1,i+r)),w=(q?1:2)*(r?1:2)/16;u+=a[k]*w;v+=b[k]*w}const o=(((jo+j)%n+n)%n*n+((io+i)%n+n)%n)*4;p[o]=u*255;p[o+1]=v*255;p[o+3]=255}SL.M.needsUpdate=true};
// la ventana se vuelve a centrar cada ~150 m; se pinta por partes, en imágenes distintas, y se estrena entera
SL.tick=()=>{if(!SL.on||SL.err||!SL.A||SL.paso||typeof RUTAS==='undefined'||!RUTAS||!CALLES||!MAPA||!MI)return;const x=P.x,y=P.y;if(!isFinite(x)||Math.max(Math.abs(x-SL.cx),Math.abs(y-SL.cy))<2.2)return;
 const S=SL.N*SL.D/2,ox=Math.round((x-S)/SL.D)*SL.D,oy=Math.round((y-S)/SL.D)*SL.D,mx=Math.round((x-SL.NM*SL.DM/2)*20)/20,my=Math.round((y-SL.NM*SL.DM/2)*20)/20;
 const L=[()=>{if(!SL.G)SL.tramos()},()=>SL.pinta1(ox,oy,false,.35),()=>SL.pinta2(ox,oy,false,SL.A,.35),()=>SL.pinta1(ox,oy,true,.6),()=>SL.pinta2(ox,oy,true,SL.B,.6),()=>(function*(){yield*SL.masc(mx,my);SL.cx=x;SL.cy=y;SL.n++;SL.paso=0})()];SL.paso=1;
 const sig=()=>{const t=performance.now();try{const r=SL.it||L[0]();if(r&&r.next){SL.it=r;for(;;){if(r.next().done){SL.it=null;L.shift();break}if(driving&&performance.now()-t>2.5)break}}else L.shift()}catch(e){SL.it=null;SL.err=String(e.stack||e);SL.paso=0;console.warn('suelos',e);return}(SL.ms=SL.ms||[]).push(Math.round(performance.now()-t));if(SL.ms.length>8)SL.ms.shift();if(L.length)setTimeout(sig,SL.it?12:30)};sig()};
if(SL.on)setInterval(()=>SL.tick(),250);
// ---- en el sombreador: s = metros a lo largo de la calle, d = metros desde el centro de la calzada
// Las texturas dan la vuelta sobre sí mismas (celda = posición módulo N), así no dependen de ningún origen que pueda llegar una imagen tarde;
// cada punto comprueba que el tramo que lee es de verdad suyo.
SL.lee=T=>{const{positionWorld:W,textureLoad,ivec2,floor,vec2,dot,mod,abs}=TSL,ij=ivec2(mod(floor(W.xz.div(SL.D)),SL.N)),a=textureLoad(T[0],ij).toVar(),b=textureLoad(T[1],ij).toVar(),v=W.xz.sub(a.xy),l=dot(v,a.zw).toVar(),t=v.y.mul(a.z).sub(v.x.mul(a.w)).toVar();
 return{a,b,l,t,hay:b.w.greaterThan(0).and(abs(t).lessThan(.8)).and(l.greaterThan(-.8)).and(l.lessThan(floor(b.z.div(16)).mul(.05).add(.8)))}};
SL.eje=(T,m)=>{const{select,float,length,mod,smoothstep,positionWorld:W,cameraPosition:C}=TSL,{b,l,t,hay}=SL.lee(T);
 return{s:select(hay,l.add(b.x).div(RL.MH),m.x).toVar(),d:select(hay,t.div(RL.MH),m.y).toVar(),w:b.y.div(RL.MH),nc:mod(b.z,16),k:select(hay,b.w,float(0)).mul(smoothstep(3.4,2.9,length(W.xz.sub(C.xz)))).clamp(0,1).toVar()}};
SL.cerca=()=>TSL.texture(SL.M,TSL.positionWorld.xz.div(SL.NM*SL.DM)).rg.toVar();
SL.tx=(n,p)=>TSL.texture(RL.tex(n),p);
SL.normal=(m,nx,nz)=>{const{vec3,normalize,transformNormalToView,positionWorld:W,cross,dFdx,dFdy,select}=TSL,N0=normalize(cross(dFdx(W),dFdy(W))),N=select(N0.y.lessThan(0),N0.negate(),N0);m.normalNode=transformNormalToView(normalize(N.add(vec3(nx,0,nz))))};
SL.clave=(m,k)=>{const pk=m.customProgramCacheKey;m.customProgramCacheKey=()=>pk.call(m)+'|sl'+k};
// ---- calzada
function slAsfalto(m){SL.ini();const{vec2,vec3,float,floor,fract,mix,smoothstep,step,abs,max,min,clamp,length,exp,fwidth,select,sin,positionWorld:W}=TSL,vn=GT.vn,h=(c,k)=>GT.h21(vec2(c.add(k*17.31),k*3.7));
 const p=W.xz.div(RL.MH).toVar(),fw=max(length(fwidth(p)),1e-4).toVar(),E=SL.eje(SL.A,p),{s,d,k}=E;
 // piedra: dos muestras giradas que se alternan para que no se note la repetición
 const a1=SL.tx('arido',p.div(1.6)),a2=SL.tx('arido',vec2(p.y.negate(),p.x).div(2.05).add(.37)),mz=smoothstep(.4,.6,vn(p.mul(.6))),ton=mix(a1.g,a2.g,mz).mul(2);
 const nor=mix(a1.rb,vec2(a2.b,a2.r.oneMinus()),mz).mul(2).sub(1);
 // carriles: roderas pulidas, goteo de aceite en el centro y polvo entre carriles
 const lw=E.w.mul(2).div(E.nc),lx=fract(d.add(E.w).div(lw)).sub(.5).mul(lw).add(vn(vec2(s.mul(.03),3)).sub(.5).mul(.3)).toVar();
 const des=vn(vec2(s.mul(.06),d.mul(.5))).toVar(),ro=exp(abs(lx).sub(.8).div(.30).pow2().negate()).mul(des.mul(.6).add(.5)).mul(k).toVar(),ac=exp(lx.div(.34).pow2().negate()).mul(vn(vec2(s.mul(.35),d.mul(2))).mul(.8).add(.25)).mul(k).toVar();
 const cun=smoothstep(1.1,.15,E.w.sub(abs(d))).mul(k),tra=h(floor(s.div(83)),1).sub(.5).mul(.16).mul(k);
 // parches rectangulares y zanjas de obra, a escuadra con la calle
 const caja=(paso,sem,prob,l0,l1,a0,a1)=>{const c=floor(s.div(paso)),L=mix(l0,l1,h(c,sem+1)),A=mix(a0,a1,h(c,sem+2)),cs=c.add(.5).mul(paso).add(h(c,sem+3).sub(.5).mul(float(paso).sub(L.mul(2)).max(0))),cd=h(c,sem+4).sub(.5).mul(2).mul(max(E.w.sub(A).sub(.3),0));
   const q=max(abs(s.sub(cs)).sub(L),abs(d.sub(cd)).sub(A)).add(vn(p.mul(7)).sub(.5).mul(.03));return{q:select(h(c,sem).lessThan(prob).and(k.greaterThan(.35)),q,float(9)),h:h(c,sem+5)}};
 const P1=caja(23,10,.42,.8,4.5,.45,1.5),P2=caja(97,30,.45,12,38,.28,.42),den=q=>smoothstep(max(fw,.02),0,q),bor=q=>smoothstep(max(fw.mul(.7),.028),0,abs(q)).mul(smoothstep(.25,.06,fw));
 const pm=max(den(P1.q),den(P2.q)).toVar(),pt=select(P1.q.lessThan(P2.q),mix(.70,.98,P1.h),mix(.74,.94,P2.h)),bo=max(bor(P1.q),bor(P2.q));
 // grietas, piel de cocodrilo en las roderas gastadas, sellado y juntas de extendido
 const gr=SL.tx('grietas',p.div(12)),li=pm.oneMinus(),gf=gr.r.mul(smoothstep(.42,.62,vn(p.mul(.052)))).mul(li).mul(1.6).clamp(0,1),co=gr.b.mul(smoothstep(.62,.80,vn(p.mul(.10).add(7)).add(ro.mul(.12)))).mul(li),se=smoothstep(.25,.7,gr.g).mul(smoothstep(.56,.66,vn(p.mul(.027).add(20)))).mul(li).toVar();
 const ej=lw.mul(.5).sub(abs(lx)).add(vn(vec2(s.mul(2.2),1)).sub(.5).mul(.05)),ju=smoothstep(max(fw,.022),0,abs(ej)).mul(smoothstep(.45,.6,vn(vec2(s.mul(.09),9)))).mul(smoothstep(.12,.03,fw)).mul(k).mul(li);
 // tapas de registro de fundición, con su marco y el asfalto rehecho alrededor
 const cR=floor(s.div(31)),rs=s.sub(cR.add(.5).mul(31).add(h(cR,50).sub(.5).mul(24))),rd=d.sub(h(cR,51).sub(.5).mul(1.3).mul(E.w)),rr=length(vec2(rs,rd)),rh=h(cR,52).lessThan(.62).and(k.greaterThan(.5)),af=max(fw.mul(.7),.006);
 const ta=select(rh,smoothstep(af,af.negate(),rr.sub(.33)),float(0)).toVar(),col=select(rh,smoothstep(.62,.56,rr.add(vn(p.mul(9)).mul(.05))),float(0)).mul(ta.oneMinus());
 const ran=select(rh,smoothstep(af.add(.006),0,abs(rr.sub(.285))),float(0)),cu=abs(fract(vec2(rs,rd).mul(18)).sub(.5)),dib=mix(float(.8),mix(.62,1.15,smoothstep(.18,.30,max(cu.x,cu.y))),smoothstep(.05,.015,fw)).mul(step(rr,.27)).add(step(.27,rr).mul(.9));
 const osc=clamp(max(max(gf.mul(.62),co.mul(.55)),max(ju.mul(.5),bo.mul(.5))),0,.75);
 const gra=vn(p.mul(.16)).mul(.55).add(vn(p.mul(.9)).mul(.45)).sub(.5);
 GT.cadena(m,b=>{let c=b.mul(vec3(1.03,1.02,1.0)).mul(mix(float(1),ton,.72)).mul(gra.mul(.20).add(1).add(tra));
  c=c.mul(ro.mul(.17).oneMinus()).mul(ac.mul(.24).oneMinus()).mul(mix(vec3(1),vec3(.86,.82,.74),cun.mul(vn(p.mul(1.7)).mul(.7).add(.3))));
  c=c.mul(mix(float(1),pt,pm)).mul(osc.oneMinus()).mul(col.mul(.25).oneMinus());c=mix(c,vec3(.022,.022,.024),se.mul(.85));
  return mix(c,vec3(.062,.058,.054).mul(dib).mul(ran.mul(.75).oneMinus()),ta)});
 const li2=se.max(ta).oneMinus().mul(.95);SL.normal(m,nor.x.mul(li2),nor.y.negate().mul(li2));SL.clave(m,'a');
 const r=mix(float(.93),.80,ro).sub(ac.mul(.12)).sub(se.mul(.12)).sub(ta.mul(.38)).clamp(.4,.96);
 if(m.roughnessNode)m.roughnessNode=m.roughnessNode.mul(r.div(.86)).clamp(.04,1);return r}
// ---- marcas viales: la pintura se pierde antes en lo alto de la piedra y donde pisan las ruedas
function slMarca(m){SL.ini();const{vec2,vec3,float,mix,smoothstep,abs,exp,fract,length,fwidth,max,positionWorld:W}=TSL,vn=GT.vn,p=W.xz.div(RL.MH),fw=max(length(fwidth(p)),1e-4),E=SL.eje(SL.A,p),a=SL.tx('arido',p.div(1.6)),lw=E.w.mul(2).div(E.nc),lx=fract(E.d.add(E.w).div(lw)).sub(.5).mul(lw),ro=exp(abs(lx).sub(.8).div(.34).pow2().negate()).mul(E.k);
 const g=SL.tx('grietas',p.div(12)).r.mul(smoothstep(.42,.62,vn(p.mul(.052)))),f=smoothstep(.62,.34,a.g.add(vn(p.mul(2.3)).sub(.5).mul(.5)).sub(ro.mul(.10)).sub(.02)).oneMinus();
 GT.cadena(m,b=>mix(b.mul(a.g.mul(.5).add(.72)),vec3(.075,.075,.076),max(f.oneMinus().mul(ro.mul(.4).add(.30)),g.mul(.8)).clamp(0,.9)));SL.clave(m,'m')}
// ---- granito: hiladas perpendiculares a la calle. ped: calle peatonal (losa grande, piezas de largo distinto); si no, acera
function slLosas(m,ped,f=1){SL.ini();const{vec2,vec3,float,floor,fract,mix,smoothstep,step,abs,max,min,clamp,length,fwidth,select,luminance,positionWorld:W}=TSL,vn=GT.vn,h21=GT.h21;f=float(f);
 const p=W.xz.div(RL.MH).toVar(),fw=max(length(fwidth(p)),1e-4).toVar(),E=SL.eje(SL.B,p),{s,d}=E,ce=SL.cerca(),H=ped?.5:.4;
 const fi=floor(s.div(H)).toVar(),hr=h21(vec2(fi,2.3)),L=ped?mix(.62,1.05,hr):float(.6),v=d.div(L).add(ped?h21(vec2(fi,8.1)).mul(7):fract(fi.mul(.5))).toVar(),ci=floor(v).toVar();
 const ds=fract(s.div(H)).sub(.5).mul(H),dd=fract(v).sub(.5).mul(L),bs=float(H/2).sub(abs(ds)),bd=L.mul(.5).sub(abs(dd)),bo=min(bs,bd).toVar();
 const h1=h21(vec2(ci,fi)),h2=h21(vec2(ci.add(31.7),fi)),h3=h21(vec2(ci,fi.add(57.3)));
 const anc=ped?.0055:.004,junta=smoothstep(float(anc).add(max(fw,.003)),float(anc).sub(.001),bo).mul(min(float(1),float(anc*2.2).div(fw).add(.12))).toVar();
 const g=SL.tx('granito',p.div(1.2)),gt=g.g.mul(2),gn=g.rb.mul(2).sub(1);
 // tonos por pieza (grises, alguna más tostada o más oscura), y manchas que cruzan las losas
 const tono=h1.sub(.5).mul(ped?.36:.26).add(1).mul(select(h2.greaterThan(.955),float(.80),float(1))),cal=mix(vec3(.97,.99,1.02),vec3(1.03,1,.94),h3);
 const ma=vn(p.mul(.22)).mul(.5).add(vn(p.mul(.75).add(5)).mul(.3)).add(vn(p.mul(3.1)).mul(.2)).toVar(),mu=smoothstep(.12,.75,ce.y).toVar(),hum=mu.mul(vn(p.mul(1.3)).mul(.6).add(.4));
 const cs=floor(p.div(.31)),q=fract(p.div(.31)).sub(.5).add(vec2(h21(cs.add(3)),h21(cs.add(7))).sub(.5).mul(.7)),chi=step(.84,h21(cs.add(11))).mul(smoothstep(.066,.050,length(q).add(h21(cs.add(19)).mul(.022)))).mul(smoothstep(.05,.012,fw));
 const got=smoothstep(.74,.86,vn(p.mul(1.15).add(40))).mul(vn(p.mul(5)).mul(.5).add(.5));
 const base=ped?vec3(.240,.238,.229):null,suc=ma.sub(.5).mul(.72).add(1).mul(hum.mul(.36).oneMinus()).mul(got.mul(.16).oneMinus()).mul(chi.mul(.42).oneMinus());
 GT.cadena(m,b=>{let c=(base||vec3(luminance(b)).mul(vec3(.50,.495,.475))).mul(tono).mul(cal).mul(mix(float(1),gt,.85)).mul(suc);
  const jc=mix(vec3(.085,.078,.066),vec3(.070,.085,.040),smoothstep(.55,.8,vn(p.mul(.5).add(60))).mul(mu.mul(.7).add(.3)));c=mix(c,jc,junta.mul(.86));return mix(b,c,f)});
 // relieve: grano, canto rebajado en la junta y cada losa apenas inclinada, que es lo que rompe el brillo con el sol bajo
 const bis=smoothstep(.022,.004,bs).mul(TSL.sign(ds)),bid=smoothstep(.022,.004,bd).mul(TSL.sign(dd)),cb=smoothstep(.03,.006,fw).mul(.42),inc=vec2(h2,h3).sub(.5).mul(.045),ns=inc.x.add(bis.mul(cb)),nd=inc.y.add(bid.mul(cb));
 // del marco de la calle al mundo
 const e=SL.giro(SL.B);
 SL.normal(m,gn.x.mul(.55).add(ns.mul(e.x)).sub(nd.mul(e.y)).mul(f),gn.y.negate().mul(.55).add(ns.mul(e.y)).add(nd.mul(e.x)).mul(f));SL.clave(m,ped?'p':'c');
 return mix(float(.9),float(.80).sub(mu.oneMinus().mul(ped?.13:.07)).add(h1.sub(.5).mul(.14)).add(junta.mul(.16)).add(gt.sub(1).mul(.10)).sub(got.mul(.10)),f).clamp(.42,.97)}
// sentido de la calle (coseno y seno); lejos de toda calle, los ejes del mundo
SL.giro=T=>{const{a,hay}=SL.lee(T);return TSL.select(hay,a.zw,TSL.vec2(1,0)).toVar()};
// ---- bordillo: piezas de granito de 1 m; el canto del asfalto y los taludes (más oscuros) se quedan como estaban
function slBordillo(m){try{GT.ini();SL.ini();const{vec2,vec3,float,floor,fract,mix,smoothstep,step,abs,max,length,fwidth,luminance,select,normalWorld:N,positionWorld:W,vertexColor}=TSL,p=W.xz.div(RL.MH),top=N.y.greaterThan(.5),e=SL.giro(SL.B),lat=vec2(N.z,N.x.negate());
 const t=select(top,p.x.mul(e.x).add(p.y.mul(e.y)),p.x.mul(lat.x).add(p.y.mul(lat.y))).toVar(),y=W.y.div(RL.MV),fw=max(length(fwidth(p)),1e-4),g=SL.tx('granito',select(top,p.div(1.2),vec2(t,y).div(1.2))),es=step(.2,luminance(vertexColor().rgb)),c=floor(t);
 const ju=smoothstep(max(fw,.012),0,abs(fract(t).sub(.5)).sub(.5).abs().sub(.003)).mul(smoothstep(.12,.03,fw)),to=GT.h21(vec2(c,4.7)).sub(.5).mul(.22).add(1),su=GT.vn(vec2(t.mul(1.7),y.mul(6))).mul(.35).add(.78);
 GT.cadena(m,b=>b.mul(mix(vec3(1),vec3(.80,.79,.76).mul(g.g.mul(1.3).add(.35)).mul(to).mul(select(top,float(1),su)).mul(ju.mul(.6).oneMinus()),es)));m.roughnessNode=float(.82);SL.clave(m,'b')}catch(e){console.warn('bordillo',e)}}
// ---------- fin de suelos.js
