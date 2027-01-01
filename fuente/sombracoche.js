// ---------- sombra de los coches (sombracoche.js) ----------
// La mancha de contacto bajo cada vehículo era un óvalo violeta muy difuso que asomaba por los lados sin oscurecer los bajos. Ahora
// tiene la planta del coche (rectángulo redondeado), casi negra debajo y fundida en un borde corto, como la luz que no llega a los bajos.
// La del sol (motor nuevo: index y gpu) empezaba a unos 30 cm del coche, por los márgenes del mapa de sombras, y en las carreras aún
// más lejos: csmFina pone en cada cascada un margen acorde a su finura, y la de cerca pasa a 3072 px en menos terreno (~el doble de nítida). ?sombracoche=0 deja todo como antes para comparar.
const SCO={on:!/[?&]sombracoche=0/.test(location.search),k:1.16};window.__SCO=SCO;
function scoTextura(){const W=256,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),I=x.createImageData(W,H),s=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.abs((i+.5)/W*2-1)*2,v=Math.abs((j+.5)/H*2-1);   // v: 0 en el eje, 1 en el borde; u: lo mismo a lo largo (0..2)
  const r=.34,bx=1.62-r,by=.66-r,qx=u-bx,qy=v-by,d=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;   // distancia al borde de la carrocería
  const a=.8*s((.1-d)/.3)+.2*s((.33-d)/.45);I.data[(j*W+i)*4]=I.data[(j*W+i)*4+1]=I.data[(j*W+i)*4+2]=255;I.data[(j*W+i)*4+3]=255*a}
 x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
if(SCO.on)try{SOMB_MAT.map.dispose();SOMB_MAT.map=scoTextura();SOMB_MAT.color.set(0x07070c);SOMB_MAT.opacity=.8;SOMB_MAT.polygonOffset=true;SOMB_MAT.polygonOffsetFactor=-2;SOMB_MAT.polygonOffsetUnits=-4;SOMB_MAT.needsUpdate=true}catch(e){SCO.on=false;console.warn('sombra del coche',e)}
if(SCO.on&&window.CSMG)CSMG.cerca=.9;
// márgenes en unidades del juego (1 m = .0139): [profundidad, normal] de cerca, media y lejos; con el sol velado (radio mayor), algo más
const SCO_V=[[.0005,.0005],[.0088,.004],[.0132,.004]];
function csmFina(C){if(!SCO.on)return;C.lights.forEach((l,i)=>{const s=l.shadow,c=s.camera,v=SCO_V[i],r=i?1:1+(Math.max(1,s.radius)-1)*.8;s.bias=-v[0]*r/(c.far-c.near);s.normalBias=v[1]*r})}
// ---------- fin de sombracoche.js
