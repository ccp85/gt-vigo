// ---------- agua: olas según la zona (olaszona.js)
// El mar de fondo del Atlántico entra por el oeste: fuerte fuera de las Cíes, en la costa de Nigrán (Patos, Prado, Monteferro)
// y en la boca de la ría; las Cíes, el Morrazo y la costa hacen sombra, y dentro de la ría (puerto, Bouzas, Teis, Rande)
// casi solo quedan rizos de viento. Mapa horneado en vigo_olas.png (fuente/herramientas/olas_exposicion_hornear.py):
// 0 = abrigado, 1 = mar abierto. Cambia las olas largas (mar de fondo) mucho y la marejadilla de viento poco, y los borreguillos.
// ?olaszona=0 o window.__OLZ_OFF=true: olas iguales en todo el mar, como antes. UOL.uOlK.value = fuerza (1 = normal).
window.UOL=window.UOL||{uOlas:{value:null},uOlR:{value:new THREE.Vector4(0,0,1,1)},uOlOn:{value:0},uOlK:{value:1}};
window.__OLZ={listo:false,off:!!window.__OLZ_OFF||/[?&]olaszona=0/.test(location.search)};
(()=>{if(UOL.uOlas.value)return;const t=new THREE.TextureLoader().load('vigo_olas.png',tx=>{__OLZ.img=tx.image;olasZonaRect()},undefined,e=>{__OLZ.off=true;console.warn('olaszona',e)});
 t.flipY=false;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;UOL.uOlas.value=t})();
function olasZonaU(){return{uOlas:UOL.uOlas,uOlR:UOL.uOlR,uOlOn:UOL.uOlOn,uOlK:UOL.uOlK}}
function olasZonaRect(){const Z=window.__OLZ;if(Z.listo||Z.off||!Z.img)return;if(typeof MAPA==='undefined'||!MAPA){setTimeout(olasZonaRect,500);return}
 UOL.uOlR.value.set(MAPA.ox,MAPA.oy,Z.img.width*8/MAPA.res,Z.img.height*8/MAPA.res);UOL.uOlOn.value=1;Z.listo=true}
// exposición en un punto (0…1), para pruebas desde la consola: __OLZ.en(x,z)
window.__OLZ.en=(x,z)=>{const I=__OLZ.img,R=UOL.uOlR.value;if(!I)return -1;const c=__OLZ.cv||(__OLZ.cv=(()=>{const c=document.createElement('canvas');c.width=I.width;c.height=I.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(I,0,0);return g})());
 const u=(x-R.x)/R.z,v=(z-R.y)/R.w;if(u<0||v<0||u>1||v>1)return 1;return c.getImageData(Math.floor(u*I.width),Math.floor(v*I.height),1,1).data[0]/255};
// ---------- fin de olaszona.js
