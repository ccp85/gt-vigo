// ---------- árboles realistas (arbolreal.js)
// Frondosas, pinos, eucaliptos y abetos con ramas, corteza y ramitas de hojas recortadas (arbol_color.jpg + arbol_alfa.png, dibujadas con
// herramientas/arboles_atlas.py), en lugar de las copas de bolas y conos. Sustituye a TREE_R, TREE_GEO y al eucalipto en los
// árboles de *_inst.json y vigo_mobiliario.json y en los bosques del Castro, Castrelos, Coia y los plátanos del centro.
//  · Tres niveles: los ~180 más cercanos de cada especie con todo el detalle (copas_cerca), los trozos cercanos con copa ligera
//    y los lejanos con una silueta fotografiada del propio modelo (arboles_impostor.py), más barata que la copa de antes.
//  · Las hojas dejan pasar la luz al mirarlas a contraluz y la copa se sombrea como un volumen, no como láminas.
//  · Mientras no carga la textura (o si falla) se ven los de siempre. No actúa en el móvil (LITE). Se quita con ?arboles=0.
// Unidad: radio de copa 1 y la misma altura que los modelos de antes (la instancia escala r,h,r).
const ARR={on:!window.LITE&&!/[?&]arboles=0/.test(location.search),ok:false,mat:null,esp:{},cola:[],cerca:{},t:0,RC:.95,NC:180,n:0,K:{},setoM:new Set(),setoT:[],nS:0,su:[],suK:new Set(),suN:0};window.__ARR=ARR;
function arrGeo(tipo,niv){let s_={fr:4243,pi:9091,eu:15013,ab:6151,pa:7919,ma:3571,se:6607,wa:5231,ce:8111}[tipo];const R=()=>{s_=(s_*16807)%2147483647;return s_/2147483647},V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const H={fr:3.1,pi:3.1,eu:8.4,ab:4,pa:2.5,ma:2.2,se:1,wa:2.5,ce:3}[tipo],TOP=tipo==='fr'?1.38:1,pos=[],nor=[],uv=[],col=[],hoj=[];
 const v=(p,n,u,w,c,h)=>{pos.push(p.x,p.y/H*TOP,p.z);const k=Math.hypot(n.x,n.y*H/TOP,n.z)||1;nor.push(n.x/k,n.y*H/TOP/k,n.z/k);uv.push(u,1-w);col.push(c,c,c);hoj.push(h)};
 // tubo con corteza (tira vertical del atlas)
 const cort={fr:0,pi:1,eu:2,ab:0,pa:1,ma:0,wa:1,ce:0}[tipo]*.125,tubo=(pts,rs,ld)=>{let L=0;const A=pts.map((p,i)=>{const d=(i<pts.length-1?pts[i+1].clone().sub(p):p.clone().sub(pts[i-1])).normalize(),a=Math.abs(d.y)>.95?V(1,0,0):V(0,1,0),x=a.clone().cross(d).normalize(),y=d.clone().cross(x);if(i)L+=p.distanceTo(pts[i-1]);
   return{l:L,k:[...Array(ld+1)].map((_,j)=>{const t=j/ld*Math.PI*2,n=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));return[p.clone().addScaledVector(n,rs[i]),n,cort+.004+j/ld*.117]})}});
  const vv=l=>.504+.49*Math.min(1,l/Math.max(L,2.2));
  for(let i=0;i<A.length-1;i++)for(let j=0;j<ld;j++){const a=A[i].k[j],b=A[i].k[j+1],c=A[i+1].k[j],d=A[i+1].k[j+1],va=vv(A[i].l),vb=vv(A[i+1].l);
   for(const[q,w]of[[a,va],[b,va],[c,vb],[b,va],[d,vb],[c,vb]])v(q[0],q[1],q[2],w,tipo==='eu'?.95:.8,0)}};
 // ramita: lámina doblada por el nervio que nace en p y crece hacia d; la normal es la de la copa (volumen)
 const lam=(p,d,t,w,tile,c,n0)=>{d=d.clone().normalize();const x=d.clone().cross(V(Math.cos(t),Math.sin(t*1.7)*.6,Math.sin(t))).normalize(),f=x.clone().cross(d),u0=(tile%4)*.25,v0=(tile>>2)*.25,b=p.clone().addScaledVector(d,-w*.12),tp=b.clone().addScaledVector(d,w);
  const P=(a,k)=>(k?tp:b).clone().addScaledVector(x,a*w*.5).addScaledVector(f,-Math.abs(a)*w*.17),N=a=>n0.clone().addScaledVector(x,a*.35).normalize(),Q=(a,k)=>v(P(a,k),N(a),u0+.003+(a*.5+.5)*.244,v0+(k?.003:.247),c*(k?1:.72),1);
  for(const[a,e]of(niv===0?[[-1,0],[0,1]]:[[-1,1]])){Q(a,0);Q(e,0);Q(a,1);Q(e,0);Q(e,1);Q(a,1)}};
 const curva=(a,b,k)=>{const m=a.clone().lerp(b,.5);m.y-=k;return[a,m,b]};
 if(niv===2){const T={fr:[.375,.5,.25,.25,.375,.75,.1875],pi:[.625,.5,.25,.25,.5625,.75,.1875],eu:[.875,.5,.125,.25,.75,.75,.1875]}[tipo],e=.004,W=1.08,hh=H*1.02;
  for(let k=0;k<3;k++){const t=k*Math.PI/3+.3,c=Math.cos(t),s=Math.sin(t),q=(a,b)=>v(V(c*a*W,b*hh,s*a*W),V(c*a*.8,b*.9-.1,s*a*.8).normalize(),T[0]+e+(a*.5+.5)*(T[2]-2*e),T[1]+e+(1-b)*(T[3]-2*e),1,1);
   q(-1,0);q(1,0);q(-1,1);q(1,0);q(1,1);q(-1,1)}
  const yy=H*{fr:.66,pi:.7,eu:.74}[tipo],q=(a,b)=>v(V(a*W,yy,b*W),V(a*.4,1,b*.4).normalize(),T[4]+e+(a*.5+.5)*(T[6]-2*e),T[5]+e+(b*.5+.5)*(T[6]-2*e),1,1);
  q(-1,-1);q(-1,1);q(1,-1);q(-1,1);q(1,1);q(1,-1)}
 else if(tipo==='fr'){const Y0=1.02,C=V(0,2.05,0);tubo([V(0,-.05,0),V(.02,.18,.01),V(.05,.62,-.02),V(.02,Y0,.03)],[.17,.115,.09,.08],niv?5:9);
  const lob=[[0,2.25,0,.7,.66],[.5,1.85,.2,.5,.5],[-.45,1.95,-.3,.52,.5],[-.16,1.75,.52,.48,.46],[.2,1.8,-.52,.46,.45],[.1,2.72,-.06,.44,.42],[.34,2.4,.3,.4,.4],[-.38,2.42,.16,.4,.4]];
  lob.forEach(([x,y,z,r,h],i)=>{const c=V(x,y,z),o=V(.02,Y0-.12*(i%3),.03);if(i!==5&&(!niv||i<5))tubo(curva(o,c.clone().lerp(o,.12),-.1),[.05,.034,.014],niv?3:5);
   const n=niv?Math.round(5+7*r):Math.round(20+46*r*r*1.7),ph=R()*6.28;
   for(let k=0;k<n;k++){const a=ph+k*2.39996,yy=1-(k+.5)/n*1.82,q=Math.sqrt(Math.max(0,1-yy*yy)),d=V(Math.cos(a)*q,yy,Math.sin(a)*q),f=niv?.3:.38+.3*R(),p=V(c.x+d.x*r*f,c.y+d.y*h*f,c.z+d.z*r*f),e=V(c.x+d.x*r,c.y+d.y*h,c.z+d.z*r),
     nn=e.clone().sub(C).setY((e.y-C.y)*1.1+.22).normalize().multiplyScalar(.8).addScaledVector(d,.45).normalize(),ao=Math.min(1,.42+.34*Math.max(0,(e.y-1.25)/1.8)+.36*Math.min(1,Math.hypot(e.x,(e.y-C.y)*.8,e.z)/.98)-(d.y<-.3?.12:0));
    d.x+=(R()-.5)*.7;d.z+=(R()-.5)*.7;d.y+=(R()-.5)*.6+.1;lam(p,d,R()*6.28,(niv?.98:.5+.16*R())*(.72+.5*r),(k+i)%3,ao*(.9+.16*R()),nn)}})}
 else if(tipo==='pi'){const tr=[V(0,-.05,0),V(.03,.5,.02),V(.09,1.2,-.03),V(.06,1.95,-.07),V(.1,2.6,-.02),V(.08,2.86,0)],en=y=>{for(let i=1;i<tr.length;i++)if(y<=tr[i].y)return tr[i-1].clone().lerp(tr[i],(y-tr[i-1].y)/(tr[i].y-tr[i-1].y));return tr[5].clone()};
  tubo(tr,[.115,.075,.062,.05,.028,.012],niv?4:8);const pis=niv?[[1.5,4,.8],[2.05,4,.74],[2.55,3,.5]]:[[1.32,4,.72],[1.6,5,.84],[1.9,5,.82],[2.18,5,.7],[2.44,5,.54],[2.68,4,.34]];let g=R()*6;
  // un par de ramas secas bajo la copa
  if(!niv)for(const y of[.86,1.08]){const o=en(y),a=R()*6.28;tubo([o,o.clone().add(V(Math.cos(a)*.26,.03,Math.sin(a)*.26))],[.013,.004],3)}
  pis.forEach(([y,n,L],i)=>{for(let k=0;k<n;k++){g+=6.283/n+(R()-.5)*.5;const o=en(y+(R()-.5)*.12),l=L*(.78+.3*R()),d=V(Math.cos(g),.16+.3*R()+i*.05,Math.sin(g)),e=o.clone().addScaledVector(d,l*.72);tubo(niv?[o,e]:curva(o,e,.04),niv?[.02,.008]:[.028,.018,.007],niv?3:4);
    const m=niv?2:4;for(let q=0;q<m;q++){const f=m===1?1:.42+.6*q/(m-1),p=o.clone().lerp(e,f*.9),dd=V(d.x+(R()-.5)*1.3,.35+.5*R(),d.z+(R()-.5)*1.3),nn=V(p.x*.9,(p.y-1.75)*.55+.5,p.z*.9).normalize(),ao=Math.min(1,.5+.4*Math.min(1,Math.hypot(p.x,p.z)/.7)+.2*(p.y-1.3)/1.5);
     lam(p,dd,R()*6.28,(niv?.92:.5+.14*R())*(.8+.3*L),3+(k+q+i)%3,ao*(.9+.2*R()),nn)}}});
  for(let k=0;k<(niv?2:6);k++)lam(tr[5].clone().add(V(0,-.12,0)),V((R()-.5)*1.4,.9,(R()-.5)*1.4),R()*6.28,niv?.7:.42,3+k%3,1,V(R()-.5,1,R()-.5).normalize())}
 else if(tipo==='pa'){const T=V(.05,1.86,.02);tubo([V(0,-.05,0),V(.01,.08,0),V(.03,.9,.01),V(.05,1.72,.02),V(.05,1.84,.02),V(.05,1.98,.02)],[.13,.092,.078,.082,.12,.03],niv?5:10);   // palmera canaria: estípite, bola de vainas y palmas arqueadas
  const n=niv?13:34,sg=niv?3:6,U0=768/2048,U1=1792/2048,W0=1926/2048,W1=2042/2048;for(let k=0;k<n;k++){const f=(k+.5)/n,a=k*2.39996+(R()-.5)*.2,el=1.42-2.0*Math.pow(f,.9)+(R()-.5)*.15,L=(1.12-.12*Math.abs(f-.5))*(.9+.18*R()),cae=1.25+.5*R(),w=(niv?.3:.23)*(.9+.2*R()),ti=(R()-.5)*.5,
    o=T.clone().add(V(Math.cos(a)*.05,(1-f)*.08,Math.sin(a)*.05)),lt=V(-Math.sin(a),0,Math.cos(a)),K=[],c0=f>.86?.55:.66+.34*(1-f);let p=o,e=el;
   for(let i=0;i<=sg;i++){const t=i/sg,d=V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),up=lt.clone().cross(d).normalize();if(up.y<0)up.negate();K.push([p.clone(),up,t]);p=p.clone().addScaledVector(d,L/sg);e-=cae/sg*(.5+t)}
   for(let i=0;i<sg;i++)for(const s of[-1,1]){const Q=(j,b)=>{const[q,up,t]=K[j],x=lt.clone().addScaledVector(up,-.5+ti*s*.3).normalize();v(q.clone().addScaledVector(x,b*s*w*.5),up.clone().multiplyScalar(.75).addScaledVector(lt,s*b*.35).add(V(Math.cos(a)*.25,.25,Math.sin(a)*.25)).normalize(),U0+(U1-U0)*t,(W0+W1)/2+s*b*(W1-W0)/2,c0*(.7+.3*Math.min(1,t*2.5)),1)};
     Q(i,0);Q(i,1);Q(i+1,0);Q(i,1);Q(i+1,1);Q(i+1,0)}}}
 else if(tipo==='wa'){const T=V(.04,1.86,.02);   // washingtonia (Rúa Colón): estípite fino, falda de hojas secas y corona redonda de abanicos
  tubo([V(0,-.05,0),V(.01,.07,0),V(.03,.9,.01),V(.04,1.3,.02)],[.15,.105,.08,.082],niv?5:9);tubo([V(.04,1.26,.02),V(.04,1.36,.02),V(.04,1.6,.02),V(.04,1.8,.02),V(.04,1.92,.02),V(.04,2,.02)],[.085,.17,.21,.19,.11,.02],niv?5:9);
  const n=niv?14:36,sg=niv?1:2,fj=niv?2:4,U0=768/2048,U1=1792/2048,W=(1926+2042)/4096,dW=.34*(2042-1926)/2048;for(let k=0;k<n;k++){const f=(k+.5)/n,a=k*2.39996+(R()-.5)*.25,el=1.35-2.15*Math.pow(f,.85)+(R()-.5)*.2,L=.3+.14*R(),d=V(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),lt=V(-Math.sin(a),0,Math.cos(a)),up=lt.clone().cross(d);if(up.y<0)up.negate();const o=T.clone().add(V(Math.cos(a)*.05,.1*(1-f),Math.sin(a)*.05)),E=o.clone().addScaledVector(d,L),c0=(f>.85?.5:.62+.38*(1-f))*(.9+.2*R()),pl=.3+.25*R(),l=(niv?.62:.56)*(.9+.2*R()),w=niv?.2:.1;
   const seg=(p,q,u,uq,wa,wb,x,m)=>{const Q=(e,b)=>v((e?q:p).clone().addScaledVector(x,b*(e?wb:wa)*.5),m,U0+(U1-U0)*(e?uq:u),W+b*dW,c0*(e?1:.8),1);Q(0,-1);Q(0,1);Q(1,-1);Q(0,1);Q(1,1);Q(1,-1)};
   seg(o,E,.02,.12,.03,.03,lt,up);for(let j=-fj;j<=fj;j++){const g=j*(niv?.6:.34),dj=d.clone().multiplyScalar(Math.cos(g)).addScaledVector(lt,Math.sin(g)).addScaledVector(up,-pl*Math.abs(Math.sin(g))*.5).normalize(),x=dj.clone().cross(up).normalize(),m=up.clone().multiplyScalar(.7).addScaledVector(dj,.3).add(V(Math.cos(a)*.2,.3,Math.sin(a)*.2)).normalize(),lj=l*(1-.07*Math.abs(j));let p=E.clone();
    for(let i=0;i<sg;i++){const q=p.clone().addScaledVector(dj,lj/sg);if(i===sg-1)q.y-=.13*(1+R());seg(p,q,.1+.88*i/sg,.1+.88*(i+1)/sg,i?w:w*.45,i===sg-1?w*.55:w,x,m);p=q}}}}
 else if(tipo==='se'){const n=niv?2:4;for(let k=0;k<n;k++){const a=k/n*6.283+R()*.8;lam(V(0,0,0),V(Math.cos(a),.35+.4*R(),Math.sin(a)),R()*6.28,niv?1.25:.95,k%2,.72+.28*R(),V(Math.cos(a)*.35,1,Math.sin(a)*.35).normalize())}   // roseta de hojas para la piel de los setos (diminuta: así el viento casi no la mueve)
  for(let i=0;i<pos.length;i++)pos[i]*=.05}
 else if(tipo==='ma'){const C=V(0,1.08,0),n=niv?30:170;   // copa sola, hasta el suelo: camelias y matas redondas (el tronco lo pone cada zona)
  for(let k=0;k<n;k++){const yy=1-(k+.5)/n*1.9,q=Math.sqrt(Math.max(0,1-yy*yy)),a=k*2.39996,d=V(Math.cos(a)*q,yy,Math.sin(a)*q),l=1+.13*Math.sin(a*3+yy*4),f=(niv?.42:.5+.22*R())*l,p=C.clone().add(V(d.x*f,d.y*f*1.05,d.z*f)),ao=.5+.28*(yy+1)/2+.24*R();
   lam(p,d.clone().add(V((R()-.5)*.9,(R()-.5)*.7+.15,(R()-.5)*.9)),R()*6.28,niv?.8:.5,k%2,ao,d.clone().setY(d.y+.2).normalize())}}
 else if(tipo==='ce'){const tr=[V(0,-.05,0),V(.02,.7,.01),V(-.02,1.7,.02),V(.02,2.5,0),V(.05,2.93,.02)];tubo(tr,[.13,.09,.065,.035,.01],niv?4:8);const N=niv?7:11;let g=R()*6;   // cedro: ramas gruesas casi horizontales y verde en bandejas planas, con aire entre piso y piso
  const plano=(p,d,w,tile,c,cai)=>{const x=V(-d.z,0,d.x).normalize(),b=p.clone().addScaledVector(d,-w*.3),tp=b.clone().addScaledVector(d,w).add(V(0,-cai,0)),u0=(tile%4)*.25,v0=(tile>>2)*.25,nn=V(d.x*.35,1,d.z*.35).normalize(),Q=(a,k)=>v((k?tp:b).clone().addScaledVector(x,a*w*.5).add(V(0,-Math.abs(a)*w*.08,0)),nn,u0+.003+(a*.5+.5)*.244,v0+(k?.003:.247),c*(k?1:.75),1);for(const[a,e]of(niv?[[-1,1]]:[[-1,0],[0,1]])){Q(a,0);Q(e,0);Q(a,1);Q(e,0);Q(e,1);Q(a,1)}};
  for(let i=0;i<N;i++){const t=i/(N-1),y=.5+2.32*Math.pow(t,.95),l=(t<.25?.82+t*.7:1.02*Math.pow(1-(t-.25)/.75,.75)+.14),n=niv?5:(i<N-2?6:5);g+=1.1;for(let k=0;k<n;k++){const a=g+k/n*6.283+(R()-.5)*.6,L=l*(.72+.4*R()),d=V(Math.cos(a),0,Math.sin(a)),o=V(.01,y+(R()-.5)*.09,.01),e=o.clone().addScaledVector(d,L*.86).add(V(0,.05+.08*R(),0));tubo(niv?[o,e]:curva(o,e,.05),niv?[.026,.008]:[.042,.026,.008],niv?3:4);
    const m=niv?2:6;for(let q=0;q<m;q++){const f=.26+.76*(q+.5)/m,p=o.clone().lerp(e,f),lado=(q&1?1:-1)*(.35+.5*R())*(1-f*.35),dd=V(d.x-d.z*lado,0,d.z+d.x*lado).normalize(),w=(niv?.98:.66)*(.75+.4*R())*(.6+.5*l),ao=Math.min(1,.5+.34*f+.2*t)*(.88+.22*R());plano(p.clone().add(V(0,.015,0)),dd,w,3+(i+k+q)%3,ao,.04+.05*R());if(!niv)plano(p.clone().add(V(0,-.03,0)),V(dd.x+dd.z*.8,0,dd.z-dd.x*.8).normalize(),w*.85,3+(i+k+q+1)%3,ao*.78,.05)}}}
  for(let k=0;k<(niv?2:5);k++)lam(V(.04,2.72,.02),V((R()-.5)*1.1,.9,(R()-.5)*1.1),R()*6.28,niv?.5:.36,3+k%3,1,V(R()-.5,1,R()-.5).normalize())}
 else if(tipo==='ab'){tubo([V(0,-.05,0),V(.02,1.6,.01),V(0,3.85,0)],[.09,.06,.012],niv?4:7);const N=niv?6:13;let g=R()*6;   // abeto y ciprés: pisos de ramas que caen, cada vez más cortas
  for(let i=0;i<N;i++){const t=i/(N-1),y=.42+3.2*Math.pow(t,.92),l=.95*Math.pow(1-t,.85)+.1,n=niv?(i<4?5:3):Math.round(11-6*t);g+=.7;for(let k=0;k<n;k++){const a=g+k/n*6.283+(R()-.5)*.35,L=l*(.82+.3*R()),d=V(Math.cos(a),-.22+.35*t,Math.sin(a)),o=V(0,y+(R()-.5)*.1,0),nn=V(Math.cos(a),.45,Math.sin(a)).normalize(),ao=.6+.3*t+.12*R();
    lam(o.clone().addScaledVector(d,L*(niv?.2:.42)),d,R()*6.28,L*(niv?.95:.72),3+(i+k)%3,ao,nn);if(!niv&&L>.3)lam(o.clone().addScaledVector(d,L*.1),V(d.x,.1,d.z),R()*6.28,L*.7,3+(i+k+1)%3,ao*.62,nn)}}
  lam(V(0,3.5,0),V(.05,1,.03),0,.5,3,1,V(0,1,0));lam(V(0,3.5,0),V(.05,1,.03),1.6,.5,4,1,V(0,1,0))}
 else{const tr=[V(0,-.05,0),V(.03,1.2,.02),V(.1,3,-.04),V(.06,5,-.1),V(.12,6.8,-.02),V(.1,7.75,.02)],en=y=>{for(let i=1;i<tr.length;i++)if(y<=tr[i].y)return tr[i-1].clone().lerp(tr[i],(y-tr[i-1].y)/(tr[i].y-tr[i-1].y));return tr[5].clone()};
  tubo(tr,[.15,.1,.085,.065,.035,.014],niv?4:8);let g=R()*6;const N=niv?8:14;
  for(let i=0;i<N;i++){const t=i/(N-1),o=en(3.3+t*4.1);g+=2.4+(R()-.5)*.6;const l=(1.05-.45*t)*(.75+.4*R()),d=V(Math.cos(g)*.62,.75+.3*R(),Math.sin(g)*.62),e=o.clone().addScaledVector(d,l);tubo(niv?[o,e]:curva(o,e,.06),niv?[.035,.012]:[.045,.028,.01],niv?3:4);
   const m=niv?3:9;for(let q=0;q<m;q++){const p=o.clone().lerp(e,.55+.5*R()).add(V((R()-.5)*.45,(R()-.35)*.5,(R()-.5)*.45)),dd=V((R()-.5)*1.8+d.x*.6,-.35+.9*R(),(R()-.5)*1.8+d.z*.6),nn=V(p.x*.9,.35+(p.y-e.y)*.4,p.z*.9).normalize(),ao=Math.min(1,.55+.4*Math.min(1,Math.hypot(p.x,p.z)/.8)+.12*t);
    lam(p,dd,R()*6.28,niv?1.05:.56+.18*R(),6+(q+i)%2,ao*(.92+.16*R()),nn)}}
  for(let k=0;k<(niv?2:7);k++)lam(tr[5],V((R()-.5)*1.6,.7,(R()-.5)*1.6),R()*6.28,niv?.95:.6,6+k%2,1,V(R()-.5,1,R()-.5).normalize())}
 // misma medida que los de antes: la copa cabe en radio .98 y acaba en TOP (los tres niveles con la escala del completo)
 if(niv===0){let r=0,t=0;for(let i=0;i<pos.length;i+=3){r=Math.max(r,Math.hypot(pos[i],pos[i+2]));t=Math.max(t,pos[i+1])}ARR.K[tipo]=[1/r,TOP/t]}
 if(niv<2&&tipo!=='se'){const[a,b]=ARR.K[tipo];for(let i=0;i<pos.length;i+=3){pos[i]*=a;pos[i+2]*=a;pos[i+1]*=b}}
 const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',pos,3);A('normal',nor,3);A('uv',uv,2);A('color',col,3);A('hoja',hoj,1);return g}
// material común: color y recorte del atlas, sin voltear la normal por detrás y con luz a través de las hojas
ARR.U={dir:{value:new THREE.Vector3(0,1,0)},col:{value:new THREE.Color(0,0,0)}};
function arrMat(tc,ta){const m=new THREE.MeshStandardMaterial({map:tc,alphaMap:ta,alphaTest:.42,roughness:.92,metalness:0,vertexColors:true,side:THREE.DoubleSide});m.alphaToCoverage=true;m.envMapIntensity=.5;m.userData.arr=1;m.name='arbolreal';recorteVista(m);
 if(typeof gpuArbol==='function'){gpuArbol(m);const{attribute,uniform,uv,texture,vec3,float,fwidth,length,log2,max,dot,normalize,positionWorld,cameraPosition,vertexColor,pow,clamp,normalViewGeometry}=TSL;
  const U=ARR.U,uD=U.dir.nodo=uniform(U.dir.value),uC=U.col.nodo=uniform(U.col.value),h=attribute('hoja','float');
  const mip=max(log2(max(length(fwidth(uv())).mul(2048),float(1))),float(0));
  m.opacityNode=texture(ta,uv()).g.mul(mip.mul(.11).add(1));{const nv=normalViewGeometry,vv=TSL.positionViewDirection;m.normalNode=normalize(nv.add(vv.mul(max(float(.3).sub(dot(nv,vv)),0))))}   // nunca de canto ni de espaldas: sin brillos blancos
  const vd=normalize(positionWorld.sub(cameraPosition)),k=pow(clamp(dot(vd,uD),0,1),float(3)).mul(.75).add(.1),ao=vertexColor().r;
  m.emissiveNode=texture(tc,uv()).rgb.mul(vec3(1.15,1.2,.5)).mul(uC).mul(k).mul(ao.mul(ao)).mul(h)}
 else{const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.aDir=ARR.U.dir;sh.uniforms.aCol=ARR.U.col;
   sh.vertexShader='attribute float hoja;varying float vHoja;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHoja=hoja;');
   sh.fragmentShader='uniform vec3 aDir;uniform vec3 aCol;varying float vHoja;\n'+sh.fragmentShader
    .replace('#include <alphamap_fragment>','diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv).g*(1.+.11*max(0.,log2(max(1.,length(fwidth(vAlphaMapUv))*2048.))));')
    .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);{vec3 vv=normalize(vViewPosition);normal=normalize(normal+vv*max(0.,.3-dot(normal,vv)));}vec3 nonPerturbedNormal=normal;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n {float k=.1+.75*pow(clamp(dot(normalize(vWc-cameraPosition),aDir),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.15,1.2,.5)*aCol*k*vColor.r*vHoja;}')};
  const pk=m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>pk()+'|arr'}
 return m}
function arrIni(){if(!ARR.on||ARR.ini)return;ARR.ini=1;const L=new THREE.TextureLoader();
 Promise.all([L.loadAsync('arbol_color.jpg'),L.loadAsync('arbol_alfa.png')]).then(([c,a])=>{for(const t of[c,a]){t.anisotropy=4;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping}c.colorSpace=THREE.SRGBColorSpace;
  for(const e of['fr','pi','eu'])ARR.esp[e]=[0,1,2].map(n=>arrGeo(e,n));{const a0=arrGeo('ab',0),a1=arrGeo('ab',1);ARR.esp.ab=[a0,a1,a1]}for(const e of['pa','ma','se','wa','ce']){const a0=arrGeo(e,0),a1=arrGeo(e,1);ARR.esp[e]=[a0,a1,a1]}ARR.mat=arrMat(c,a);ARR.ok=true;const q=ARR.cola;ARR.cola=[];for(const f of q)try{f()}catch(e){console.warn('árbol',e)}}).catch(e=>{ARR.on=false;ARR.cola=[];console.warn('árboles realistas: se quedan los de siempre',e)})}
// el tinte de cada árbol pasa a ser un matiz suave sobre el color real de las hojas
const _arC=new THREE.Color();
function arrTinte(im,n){if(!im.instanceColor)return;const a=im.instanceColor.array;for(let i=0;i<n*3;i+=3){const l=(a[i]*.3+a[i+1]*.55+a[i+2]*.15)||1,b=Math.min(1.22,Math.max(.78,.72+l*1.9));for(let k=0;k<3;k++){const m=a[i+k]/l;a[i+k]=b*[1.05,.92,.98][k]*(1+(Math.min(1.5,Math.max(.5,m))-1)*.22)}}im.instanceColor.needsUpdate=true}
function arrEsp(g){return g===TREE_R?'fr':g===TREE_GEO?'pi':_EUCA.includes(g)?'eu':null}
function arrConv(m){if(m.userData.arr!==undefined)return m.userData.arr;if(!m.isInstancedMesh)return m.userData.arr=null;let e=m.userData.arrE||arrEsp(m.userData.hi||m.geometry);if(!e)return m.userData.arr=null;
 // un trozo de monte con frondosas altísimas y estrechas es un eucaliptal
 if(e==='fr'&&!m.userData.arrE){const A=m.instanceMatrix.array,n=m.instanceMatrix.count;let k=0;for(let i=0;i<n;i++){const o=i*16;if(A[o+5]>.16&&A[o+5]>4*Math.hypot(A[o],A[o+2]))k++}if(k>n*.6){e='eu';for(let i=0;i<n;i++){const o=i*16;for(const j of[4,5,6])A[o+j]*=1.38}m.instanceMatrix.needsUpdate=true}}
 m.geometry=ARR.esp[e][2];m.material=ARR.mat;m.receiveShadow=true;arrTinte(m,m.instanceMatrix.count);
 // frondosas muy altas para su copa: se ensancha hasta 1,6 veces para que ni la copa ni las hojas salgan estiradas
 if(e==='fr'){const A=m.instanceMatrix.array;for(let i=0;i<m.instanceMatrix.count;i++){const o=i*16,r=Math.hypot(A[o],A[o+2]),f=r>0?Math.min(1.6,A[o+5]/r/2.7):0;if(f>1)for(const j of[0,1,2,8,9,10])A[o+j]*=f}m.instanceMatrix.needsUpdate=true}
 m.computeBoundingSphere();ARR.n+=m.count;m.userData.arr=e;return e}
// nivel de detalle de cada trozo (lo llama lodArb)
function arrLod(t){const m=t.m,e=arrConv(m);if(!e)return false;const d=driving?Math.hypot(t.x-P.x,t.y-P.y):1e9;if(e==='se'){m.visible=m.visible&&d<3.4;const g=ARR.esp.se[d<1.5?0:1];if(m.geometry!==g)m.geometry=g;return true}const bos=m.name==='bosque';
 const g=ARR.esp[e][d<(bos?2.6:e==='pi'?3:3.8)?1:2];if(m.geometry!==g)m.geometry=g;
 const n0=m.userData.n0??(m.userData.n0=m.count);m.count=driving&&bos?Math.max(1,Math.round(n0*(d<2.5?1:d<5?.6:.35))):n0;if(RACE.on)m.castShadow=!bos&&d<3;
 if(d<ARR.RC+2.2&&m.visible)ARR.trz.push(t);return true}
// los más cercanos, uno a uno, con el modelo completo: se esconden en su trozo y se dibujan en copas_cerca
ARR.trz=[];const _arM=new THREE.Matrix4(),_arK=1e-5;
function arrCerca(){if(ARR.setoT.length&&ARR.ok&&performance.now()>ARR.setoT[0]){ARR.setoT.shift();arrSetos()}if(ARR.su.length&&(ARR.ok||!ARR.on))arrSuelta();if(!ARR.ok)return;const Tz=ARR.trz;ARR.trz=[];const S=ARR.U,dia=1-(typeof CIELO!=='undefined'&&CIELO.nf||0);S.dir.value.copy(sun.position).sub(sun.target.position).normalize();S.col.value.copy(sun.color).multiplyScalar(Math.min(3,sun.intensity)*.3*dia*dia*(1-.75*((window.TIEMPO&&TIEMPO.W&&TIEMPO.W.cov)||0)));
 const L={fr:[],pi:[],eu:[],ab:[],pa:[],ma:[],wa:[],ce:[]},RC=ARR.RC;if(driving&&!window.__ARBOLES_CERCA_OFF)for(const t of Tz){const m=t.m,e=m.userData.arr,w=m.matrixWorld.elements,a=m.instanceMatrix.array,n=m.count;for(let i=0;i<n;i++){const o=i*16,x=a[o+12]*w[0]+a[o+14]*w[8]+w[12],z=a[o+12]*w[2]+a[o+14]*w[10]+w[14],dx=x-P.x,dz=z-P.y;if(dx<RC&&dx>-RC&&dz<RC&&dz>-RC){const d=dx*dx+dz*dz;if(d<RC*RC&&a[o+5]!==0)L[e].push([d,m,i])}}}
 for(const e in L){let C=ARR.cerca[e];const l=L[e];if(!C){if(!l.length)continue;const im=new THREE.InstancedMesh(ARR.esp[e][0],ARR.mat,ARR.NC);im.name='copas_cerca';im.userData.cha=1;im.userData.noLote=true;im.userData.arrB=1;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.setColorAt(0,_arC.setRGB(1,1,1));im.count=0;scene.add(im);C=ARR.cerca[e]={im,S:new Map()}}
  const NC=Math.round(ARR.NC*Math.max(.35,window.QF?window.QF():1));if(l.length>NC){l.sort((a,b)=>a[0]-b[0]);l.length=NC}
  const N=new Map();for(const[,m,i]of l){const k=m.id+':'+i;N.set(k,C.S.get(k)||{m,i,M:null})}
  let cam=false;const T=new Set();
  for(const[k,q]of C.S)if(!N.has(k)){cam=true;const a=q.m.instanceMatrix.array,o=q.i*16;if(Math.abs(a[o+5])<=_arK*1.01&&a[o+5]>0){a.set(q.M,o);T.add(q.m)}}
  for(const q of N.values())if(!q.M){const a=q.m.instanceMatrix.array,o=q.i*16;q.M=a.slice(o,o+16);cam=true;
   if(q.M[5]>0)for(const j of[0,1,2,4,5,6,8,9,10])a[o+j]=j===0||j===5||j===10?_arK:0;T.add(q.m)}
  if(!cam)continue;for(const m of T)m.instanceMatrix.needsUpdate=true;C.S=N;let n=0;const im=C.im,cd=im.instanceColor.array;
  for(const q of N.values()){if(!(q.M[5]>0))continue;_arM.fromArray(q.M).premultiply(q.m.matrixWorld);im.setMatrixAt(n,_arM);const ic=q.m.instanceColor;for(let j=0;j<3;j++)cd[n*3+j]=ic?ic.array[q.i*3+j]:1;n++}
  im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}
// bosques hechos con tronco + copa (Castro, Castrelos, Coia, plátanos del centro): cada pareja pasa a ser un árbol entero, en trozos de 3 u
function arrPar(G,it,ic){if(!ARR.on)return;const f=()=>{const ico=ic.geometry.type==='IcosahedronGeometry';ic.geometry.computeBoundingBox();const bb=ic.geometry.boundingBox.max;const A=new THREE.Matrix4(),B=new THREE.Matrix4(),c=new THREE.Color(),K=new Map(),V=new THREE.Vector3(),q=new THREE.Quaternion(),S=new THREE.Vector3();let el=null;
  for(let i=0;i<ic.count;i++){it.getMatrixAt(i,A);ic.getMatrixAt(i,B);const a=A.elements,b=B.elements,r=Math.hypot(b[0],b[2]),ry=b[5];if(!(r>0)||!(a[5]>0))continue;const h=b[13]+ry*bb.y-a[13];if(el===null)el=!ico?'ab':ry<r*.6?'pi':'fr';
   const k=Math.floor(a[12]/3)+','+Math.floor(a[14]/3);if(!K.has(k))K.set(k,[]);K.get(k).push([a[12],a[13],a[14],r*(ico?1.12:bb.x),h,i])}
  const g=el==='pi'?TREE_GEO:TREE_R,top=el==='fr'?1.38:1;
  for(const L of K.values()){const im=new THREE.InstancedMesh(g,ARR.mat,L.length);im.name='arboles';Object.assign(im.userData,it.userData);im.userData.arrE=el;let sx=0,sz=0;L.forEach(([x,y,z,r,h,i],n)=>{q.setFromAxisAngle(V.set(0,1,0),(x*37.1+z*11.3)%6.283);A.compose(V.set(x,y,z),q,S.set(r,h/top,r));im.setMatrixAt(n,A);if(ic.instanceColor)ic.getColorAt(i,c);else c.copy(ic.material.color);im.setColorAt(n,c);sx+=x;sz+=z});
   im.castShadow=ic.castShadow;im.receiveShadow=true;G.add(im);TROZOS.push({m:im,x:sx/L.length,y:sz/L.length});arrConv(im)}
  G.remove(it,ic)};ARR.ok?f():ARR.cola.push(f)}
// árbol suelto para los módulos de cada barrio: arbPon(x, altura del suelo, z, radio de copa, alto total, especie, color) → true si lo planta
// (en el móvil o con ?arboles=0 devuelve false y el módulo hace el suyo de siempre). Especies: fr pi eu ab, pa = palmera, ma = mata o camelia sin tronco, ce = cedro
function arbPon(x,y,z,r,h,e='fr',col=null){if(!ARR.on||!(r>0)||!(h>0)||y==null)return false;const k=x.toFixed(3)+','+z.toFixed(3);if(ARR.suK.has(k))return true;ARR.suK.add(k);ARR.su.push([x,y,z,r,h,e,col]);return true}
const ARB_COL={fr:[0x4f7d3a,0x5c8a3f,0x47703a],pi:[0x356b30],eu:[0x5f7f5a],ab:[0x2f5a30],pa:[0x5d7f3a],wa:[0x5a7a3c,0x66853f],ma:[0x2f5a2c,0x335f2f],ce:[0x3f6350,0x4a6d58]};
function arrSuelta(){if(ARR.su.length!==ARR.suN){ARR.suN=ARR.su.length;return}   // espera a que el módulo acabe de plantar
 const K=new Map();for(const a of ARR.su){const k=a[5]+Math.floor(a[0]/3)+','+Math.floor(a[2]/3);if(!K.has(k))K.set(k,[]);K.get(k).push(a)}ARR.su=[];ARR.suN=0;
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),mt=ARR.ok?ARR.mat:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.9});
 for(const L of K.values()){const e=L[0][5],im=new THREE.InstancedMesh(TREE_R,mt,L.length);im.name='copas_barrio';im.userData.arrE=e;im.userData.noLote=true;im.userData.cha=1;im.userData.arrB=1;let sx=0,sz=0;   // arrB: los módulos que limpian los árboles genéricos de su zona no tocan estos
 
  L.forEach(([x,y,z,r,h,,c],i)=>{const u=Math.abs(Math.sin(x*53.1+z*17.7)*1e4)%1;q.setFromAxisAngle(V.set(0,1,0),u*6.283);M.compose(V.set(x,y,z),q,S.set(r,h/(e==='fr'||!ARR.ok?1.38:1),r));im.setMatrixAt(i,M);const P_=ARB_COL[e];_arC.set(c==null?P_[(u*P_.length)|0]:c);im.setColorAt(i,_arC);sx+=x;sz+=z});
  im.castShadow=im.receiveShadow=true;scene.add(im);TROZOS.push({m:im,x:sx/L.length,y:sz/L.length});if(ARR.ok)arrConv(im)}}
// setos: arbSeto(material) apunta el material de seto de un módulo; a las mallas que lo usen se les pone una piel de hojas
// (rosetas repartidas por sus caras, en trozos de 1,5 u que solo se ven de cerca) y el verde liso de debajo se oscurece, como sombra
function arbSeto(m){if(ARR.on){ARR.setoM.add(m);const t=performance.now();ARR.setoT.push(t+2500,t+7000,t+16000,t+35000);ARR.setoT.sort((a,b)=>a-b)}return m}
function arrSetos(){const L=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.setoH&&ARR.setoM.has(o.material)&&o.geometry.attributes.position)L.push(o)});let s_=4241;const R=()=>{s_=(s_*16807)%2147483647;return s_/2147483647};
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),M=new THREE.Matrix4(),S=new THREE.Vector3(),C=[0x47703a,0x3f6634,0x557d3e];
 for(const o of L){o.userData.setoH=1;o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position,ix=o.geometry.index,N=ix?ix.count:p.count,K=new Map();let nt=0;
  for(let i=0;i+2<N&&nt<60000;i+=3){[a,b,c].forEach((v,k)=>v.fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(o.matrixWorld));u.subVectors(b,a);w.subVectors(c,a);n.crossVectors(u,w);const A=n.length()/2;if(!(A>1e-8))continue;n.normalize();if(n.y<-.5)continue;
   const e=Math.min(u.length(),w.length(),b.distanceTo(c)),sz=Math.min(.011,Math.max(.0055,e*.8)),f=A/(sz*sz*.8),k=Math.floor(f)+(R()<f%1?1:0);
   for(let j=0;j<k;j++){let r1=R(),r2=R();if(r1+r2>1){r1=1-r1;r2=1-r2}const x=a.x+u.x*r1+w.x*r2-n.x*sz*.12,y=a.y+u.y*r1+w.y*r2-n.y*sz*.12,z=a.z+u.z*r1+w.z*r2-n.z*sz*.12,g=Math.floor(x/1.5)+','+Math.floor(z/1.5);
    S.set(n.x+(R()-.5)*.5,n.y+(R()-.5)*.4+.15,n.z+(R()-.5)*.5).normalize();q.setFromUnitVectors(Y,S).multiply(q2.setFromAxisAngle(Y,R()*6.283));const t=sz*20*(.75+.4*R());M.compose(u.clone().set(x,y,z),q,S.set(t,t,t));if(!K.has(g))K.set(g,[]);K.get(g).push(M.clone());nt++}}
  if(!nt)continue;ARR.nS+=nt;if(!o.material.userData.setoO){o.material.userData.setoO=1;o.material.color.multiplyScalar(.55)}
  for(const T of K.values()){const im=new THREE.InstancedMesh(ARR.esp.se[1],ARR.mat,T.length);im.name='setos_hoja';Object.assign(im.userData,{arrE:'se',noLote:true,cha:1,arrB:1});let sx=0,sz=0;T.forEach((m,i)=>{im.setMatrixAt(i,m);im.setColorAt(i,_arC.setHex(C[(R()*3)|0]));sx+=m.elements[12];sz+=m.elements[14]});
   im.castShadow=false;im.receiveShadow=true;im.visible=false;scene.add(im);TROZOS.push({m:im,x:sx/T.length,y:sz/T.length})}}}
// ---------- fin de arbolreal.js
