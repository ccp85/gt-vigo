// ---------- agua: color según la profundidad (aguaprof.js)
// Absorción de Beer-Lambert: la luz del sol baja hasta el fondo y vuelve a subir, y cada color se apaga a su ritmo
// (el rojo en pocos metros, el verde y el azul mucho después). Así lo poco hondo deja ver la arena o la roca del fondo
// (arena clara y turquesa en las playas, roca oscura donde la hay) y lo hondo queda del color del propio agua de la ría.
// Mirando de lado la luz recorre más agua y el fondo se ve menos (como en la realidad).
// La profundidad y las rocas son las mismas del fondo marino (fondomar.js): lo que ves desde arriba es lo que encuentras buceando.
// Junto a la orilla la pendiente sale de la distancia a la costa (playa suave, unos 1:35).
// Textura (misma rejilla que la de la costa): R = raíz de la profundidad (0…50 m), G = roca del fondo.
// ?aguaprof=0 o window.__APF_OFF=true antes de cargar: color de antes. UPF.uPfK.value = turbidez (1 = normal; 2 = agua el doble de turbia).
window.UPF=window.UPF||{uPf:{value:null},uPfOn:{value:0},uPfK:{value:1},nodos:[]};
(()=>{if(!UPF.uPf.value){const t=new THREE.DataTexture(new Uint8Array([255,0,0,255]),1,1);t.needsUpdate=true;UPF.uPf.value=t}})();
window.__APF={listo:false,ms:0,off:!!window.__APF_OFF||/[?&]aguaprof=0/.test(location.search)};
function aguaProfU(){return{uPf:UPF.uPf,uPfOn:UPF.uPfOn,uPfK:UPF.uPfK}}
function aguaProfTex(){const A=window.__APF;if(A.listo||A.off)return UPF.uPf.value;
 try{if(typeof MAPA==='undefined'||!MAPA||typeof MI==='undefined'||!MI||typeof UCO==='undefined'||!UCO.uCos.value.image||UCO.uCos.value.image.width<2)return UPF.uPf.value;
  if(typeof fmProfundidad!=='function'||typeof BUC==='undefined')return UPF.uPf.value;
  const t0=performance.now(),F=fmProfundidad(BUC);if(!F||F.fn||!F.P)return UPF.uPf.value;
  const w=F.w,h=F.h,P=F.P,px=new Uint8Array(w*h*4),hay=typeof FMN!=='undefined'&&FMN.fbm;
  for(let j=0;j<h;j++){const y=F.oy+j*F.cs;for(let i=0;i<w;i++){const n=j*w+i,d=Math.max(0,P[n]);
   px[n*4]=Math.round(Math.sqrt(Math.min(1,d/.5))*255);
   px[n*4+1]=hay&&d>0?Math.round(255*FMN.ss(FMN.fbm((F.ox+i*F.cs)*2.6+11,y*2.6-4,3),.56,.74)):0;px[n*4+3]=255}}
  const t=new THREE.DataTexture(px,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
  UPF.uPf.value=t;for(const nd of UPF.nodos)try{nd.value=t}catch(e){}
  UPF.uPfOn.value=1;A.listo=true;A.ms=Math.round(performance.now()-t0);A.w=w;A.h=h}
 catch(e){A.off=true;UPF.uPfOn.value=0;console.warn('aguaprof',e)}
 return UPF.uPf.value}
// por si el agua se crea antes de que esté el mapa: se vuelve a intentar hasta que esté
(()=>{let n=0;const iv=setInterval(()=>{n++;if(window.__APF.listo||window.__APF.off||n>240){clearInterval(iv);return}aguaProfTex()},500)})();
// profundidad en un punto (en metros), para pruebas desde la consola: __APF.prof(x,z)
window.__APF.prof=(x,z)=>{const t=UPF.uPf.value,R=UCO.uCoR.value;if(!t||!t.image||t.image.width<2)return -1;const u=(x-R.x)/R.z,v=(z-R.y)/R.w;if(u<0||v<0||u>1||v>1)return 48;
 const W=t.image.width,H=t.image.height,r=t.image.data[(Math.min(H-1,Math.floor(v*H))*W+Math.min(W-1,Math.floor(u*W)))*4]/255;return Math.round(r*r*50*10)/10};
// ---------- fin de aguaprof.js
