// ---------- GPS con mapa (gpsmapa.js) ----------
// El menú «🧭 GPS» (y la tecla Tab) es un mapa de la ría con los nombres de los sitios, los minijuegos en su lugar real, tu posición
// y la ruta marcada. Rueda, pellizco o + − acercan; arrastrando se mueve. Al tocar un sitio o un minijuego se elige entre ir por
// carretera (línea azul de siempre) o ir directo. Tocar cualquier otro punto pone allí el destino. A la derecha, la lista de siempre.
// Los minijuegos salen de MISIONES: uno nuevo aparece solo en la lista, y en el mapa si tiene sitio en GPM_S. Fotos: img/menu/<id>.jpg.
const GPM={k:0,x:60,y:60,sel:null,on:false,c:null,T:[],dpr:1};window.__GPM=GPM;
const GPM_S={surf:()=>MJD.surf.p(),basket:()=>MJD.basket.p(),golf:()=>MJD.golf.p(),motos:()=>MJD.motos.p(),salvamento:()=>SV_BASE,lagares:()=>LGR_SAL,galeones:()=>[142.1,-36.1],navidad:()=>[90.9,17],taxi:()=>[93.72,30.15],
 autoescuela:()=>{const s=aeSede();return s?[s.x,s.y]:null}};
const GPM_DIR={surf:1,basket:1,golf:1,motos:1,salvamento:1,lagares:1};   // se puede ir directo (zona + ficha); los demás empiezan donde estés
const gpmLim={x0:-92,x1:198,y0:-76,y1:214},gpmEl=id=>document.getElementById(id);
const gpmTxt=t=>t.replace(/^[^\p{L}]+/u,'');
{const st=document.createElement('style');st.textContent=`
#gpsMenu{--panel:#131a26;--ink:#fff;--rule:rgba(255,255,255,.2);padding:0;background:#0b1018;align-items:stretch}
#gpsMenu .c{display:grid;grid-template-columns:minmax(0,1fr) 380px;grid-template-rows:minmax(0,1fr);max-width:none;max-height:none;width:100%;height:100%;padding:0;border-radius:0;background:#0b1018;overflow:hidden}
#gpmM{position:relative;overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}#gpmM.arr{cursor:grabbing}
#gpmM canvas{position:absolute;inset:0;width:100%;height:100%}
#gpmL{display:flex;flex-direction:column;min-height:0;background:#131a26;padding:18px 18px 0}
#gpmL .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#gpsMenu #gpmL h3{margin:0;font:400 26px "Russo One",var(--display)}
#gpsMenu #gpmX{width:42px;height:42px;margin:0;padding:0;text-align:center;border-radius:50%;background:none;font-size:17px;flex:none}
#gpsLista{flex:1;min-height:0;overflow:auto;padding-bottom:18px}
#gpsMenu #gpsLista button.fl{display:flex;align-items:center;gap:12px;border:0;background:none;border-radius:8px;padding:9px 10px;margin:0;font:500 15px var(--body)}
#gpsMenu #gpsLista button.fl .i{width:30px;font-size:21px;text-align:center;flex:none}#gpsMenu #gpsLista button.fl .n{flex:1;min-width:0}#gpsMenu #gpsLista button.fl .d{color:rgba(255,255,255,.65);font-size:13.5px;flex:none}
#gpsMenu #gpsLista button.fl:hover,#gpsMenu #gpsLista button.fl.on{background:rgba(255,255,255,.13);color:#fff}
#gpsMenu .gpsSec{letter-spacing:0;text-transform:none;font:600 14px var(--body);opacity:.75;margin:14px 10px 4px}
#gpmD{flex:none;margin-bottom:8px;border-radius:12px;overflow:hidden;background:#1d2636}#gpmD[hidden]{display:none}
#gpmD img{display:block;width:100%;height:150px;object-fit:cover}#gpmD .t{padding:14px 16px 16px}#gpmD b{display:block;font:400 21px/1.2 "Russo One",var(--display)}
#gpmD p{margin:5px 0 12px;font:400 14.5px/1.45 var(--body);color:rgba(255,255,255,.85)}#gpmD .a{display:flex;gap:8px}
#gpsMenu #gpmD button{flex:1;margin:0;text-align:center;border-radius:8px;padding:12px 8px;font:600 14.5px var(--body);background:none;border:1px solid rgba(255,255,255,.4)}
#gpsMenu #gpmD button.pri{background:#ff5a36;border-color:#ff5a36;color:#160a06}#gpsMenu #gpmD button:hover{background:rgba(255,255,255,.18);color:#fff}#gpsMenu #gpmD button.pri:hover{background:#ff7a55;color:#160a06}
#gpsMenu #gpmM button{position:absolute;left:0;top:0;width:auto;margin:0;padding:0;border:0;background:none;color:#fff;border-radius:0}
#gpsMenu #gpmM .s span{display:block;font:600 13px/22px var(--body);padding:0 7px;border-radius:5px;background:rgba(8,11,18,.84);white-space:nowrap;margin:-11px 0 0 11px}
#gpsMenu #gpmM .s::before{content:"";position:absolute;left:-5px;top:-5px;width:7px;height:7px;border-radius:50%;background:#fff;border:2px solid #0b1018}
#gpsMenu #gpmM .s.sin span{display:none}#gpsMenu #gpmM .s.sin{width:1px;height:1px}
#gpsMenu #gpmM .s:hover span,#gpsMenu #gpmM .s:focus-visible span,#gpsMenu #gpmM .s.on span{display:block;background:#fff;color:#0b1018}#gpsMenu #gpmM .s:hover,#gpsMenu #gpmM .on{z-index:4}
#gpsMenu #gpmM .m{z-index:3}#gpsMenu #gpmM .m i{display:grid;place-items:center;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;background:#ffc93c;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);font:400 20px/1 system-ui;box-sizing:border-box}
#gpsMenu #gpmM .m span{display:none;position:absolute;left:50%;top:23px;transform:translateX(-50%);font:600 13px/22px var(--body);padding:0 7px;border-radius:5px;background:#fff;color:#0b1018;white-space:nowrap;margin-left:-10px}
#gpsMenu #gpmM .m:hover span,#gpsMenu #gpmM .m:focus-visible span,#gpsMenu #gpmM .m.on span{display:block}#gpsMenu #gpmM .m:hover,#gpsMenu #gpmM .m:focus-visible{z-index:5}#gpsMenu #gpmM .m.on i{background:#ff5a36}
#gpmY{position:absolute;left:-18px;top:-18px;z-index:5;pointer-events:none;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
#gpmM .z{position:absolute;left:16px;bottom:16px;z-index:6;display:flex;gap:8px}#gpsMenu #gpmM .z button{position:static;min-width:42px;height:42px;padding:0 12px;border-radius:8px;background:rgba(8,11,18,.84);border:1px solid rgba(255,255,255,.3);font:600 18px var(--body);text-align:center}#gpsMenu #gpmM .z button:hover{background:#fff;color:#0b1018}
#gpsMenu #gpmM .z .yo{font-size:14.5px}
body:has(#gpsMenu:not([hidden])) .bar,body:has(#gpsMenu:not([hidden])) #pad{visibility:hidden}
@media (max-width:820px) and (orientation:portrait){#gpsMenu .c{grid-template-columns:minmax(0,1fr);grid-template-rows:52% 48%}#gpmL{padding:12px 12px 0}#gpmD img{height:84px}#gpmL .h{margin-bottom:4px}#gpsMenu #gpmL h3{font-size:20px}}
@media (max-height:520px){#gpsMenu .c{grid-template-columns:minmax(0,1fr) 300px}#gpmL{padding:10px 10px 0;overflow:auto}#gpsLista{overflow:visible;flex:none}#gpmD img{height:80px}}`;document.head.appendChild(st);
 const c=document.querySelector('#gpsMenu .c');c.innerHTML='<div id="gpmM"><canvas></canvas><svg id="gpmY" viewBox="-18 -18 36 36" width="36" height="36" aria-hidden="true"><path d="M14 0L-10 10L-5 0L-10-10Z" fill="#1f7bff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><div class="z"><button data-z="1.6" aria-label="Acercar">+</button><button data-z=".625" aria-label="Alejar">−</button><button class="yo">Dónde estoy</button></div></div><div id="gpmL"><div class="h"><h3>¿A dónde vamos?</h3><button id="gpmX" aria-label="Cerrar">✕</button></div><div id="gpmD" hidden></div><div id="gpsLista"></div></div>';
 GPM.c=c.querySelector('canvas')}
// el plano del minimapa con colores más tranquilos (y lo que no está hecho, oscuro)
function gpmFondo(){if(!MINI)buildMini();if(!MINI)return null;const W=MINI.width,H=MINI.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(MINI,0,0);const im=g.getImageData(0,0,W,H),d=im.data;
 const N={90:[62,112,160],221:[232,227,214],95:[138,140,152],232:[222,196,174],214:[226,219,203],58:[19,26,38]};for(let i=0;i<d.length;i+=4){const q=N[d[i]];if(q){d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2]}}g.putImageData(im,0,0);return c}
const gpmCaja=()=>{const m=gpmEl('gpmM');return[m.clientWidth,m.clientHeight]};
function gpmAjusta(){const[W,H]=gpmCaja(),L=gpmLim;GPM.kmin=Math.min(W/(L.x1-L.x0),H/(L.y1-L.y0));GPM.k=Math.max(GPM.kmin,Math.min(40,GPM.k||GPM.kmin));
 const mx=W/GPM.k/2,my=H/GPM.k/2,cl=(v,a,b,m)=>b-a<=2*m?(a+b)/2:Math.max(a+m,Math.min(b-m,v));GPM.x=cl(GPM.x,L.x0,L.x1,mx);GPM.y=cl(GPM.y,L.y0,L.y1,my)}
const gpmAP=(x,y)=>{const[W,H]=gpmCaja();return[(x-GPM.x)*GPM.k+W/2,(y-GPM.y)*GPM.k+H/2]},gpmDe=(px,py)=>{const[W,H]=gpmCaja();return[(px-W/2)/GPM.k+GPM.x,(py-H/2)/GPM.k+GPM.y]};
function gpmZoom(f,px,py){const[W,H]=gpmCaja();if(px==null){px=W/2;py=H/2}const a=gpmDe(px,py);GPM.k*=f;gpmAjusta();const b=gpmDe(px,py);GPM.x+=a[0]-b[0];GPM.y+=a[1]-b[1];gpmPinta()}
function gpmIr(x,y,k){if(k)GPM.k=Math.max(GPM.k,k);GPM.x=x;GPM.y=y;gpmPinta()}
// ---- sitios y minijuegos, una vez por apertura (los destinos los van añadiendo las zonas)
function gpmPuntos(){for(const t of GPM.T)t.b.remove();GPM.T=[];const M=gpmEl('gpmM'),pon=(t,cl,h)=>{const b=document.createElement('button');b.className=cl;b.innerHTML=h;b.setAttribute('aria-label',t.n);b.onclick=e=>{e.stopPropagation();if(!GPM.mov)gpmElige(t)};M.appendChild(b);t.b=b;GPM.T.push(t)};
 for(const m of MISIONES){let p=null;try{p=GPM_S[m.id]&&GPM_S[m.id]()}catch(e){}pon({m,n:m.n.replace(/ · .*/,''),x:p?p[0]:null,y:p?p[1]:null},'m',`<i>${m.ico}</i><span>${m.n.replace(/ · .*/,'')}</span>`)}
 const ya=[];for(const p of window.GTV_PINES||[]){if(/golf/.test(p[0]))continue;ya.push(p);pon({n:p[0],x:p[1],y:p[2]},'s',`<span>${p[0]}</span>`)}
 for(const d of DESTINOS){const n=gpmTxt(d[0]).replace(/\s*\(.*\)/,'');if(ya.some(p=>p[0]===n||Math.hypot(p[1]-d[1],p[2]-d[2])<.6))continue;pon({n,d,x:d[1],y:d[2]},'s',`<span>${n}</span>`)}}
function gpmPinta(){if(!GPM.on)return;gpmAjusta();const[W,H]=gpmCaja(),dp=Math.min(2,devicePixelRatio||1),c=GPM.c;if(c.width!==Math.round(W*dp)||c.height!==Math.round(H*dp)){c.width=Math.round(W*dp);c.height=Math.round(H*dp)}
 const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.fillStyle='#0b1018';g.fillRect(0,0,W,H);const k=GPM.k,MN=GPM.mn||(GPM.mn=gpmFondo());
 if(MN){const[a,b]=gpmAP(MAPA.ox,MAPA.oy);g.imageSmoothingEnabled=k<24;g.imageSmoothingQuality='high';g.drawImage(MN,a,b,MAPA.w/MAPA.res*k,MAPA.h/MAPA.res*k)}
 // ruta marcada
 if(GPS.on&&GPS.pts){g.lineJoin=g.lineCap='round';for(const[w,s]of[[8,'#fff'],[5,'#1f7bff']]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();GPS.pts.forEach((p,i)=>{if(i<GPS.idx)return;const q=gpmAP(p[0],p[1]);i===GPS.idx?g.moveTo(...q):g.lineTo(...q)});g.stroke()}}
 // minijuegos: si se pisan, se separan y una línea señala su sitio
 const Q=GPM.T.filter(t=>t.m&&t.x!=null),YO={x:P.x,y:P.y,yo:true};Q.push(YO);for(const t of Q){[t.px,t.py]=gpmAP(t.x,t.y);t.qx=t.px;t.qy=t.py}
 for(let n=0;n<40;n++){let mv=false;for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const a=Q[i],b=Q[j];let dx=b.qx-a.qx,dy=b.qy-a.qy,d=Math.hypot(dx,dy);if(d>=43)continue;if(d<.5){dx=Math.cos(i*2+j);dy=Math.sin(i*2+j);d=1}const e=(43-d)/2+.2;const ka=a.yo?0:b.yo?2:1,kb=b.yo?0:a.yo?2:1;a.qx-=dx/d*e*ka;a.qy-=dy/d*e*ka;b.qx+=dx/d*e*kb;b.qy+=dy/d*e*kb;mv=true}if(!mv)break}
 g.lineWidth=2;for(const t of Q)if(Math.hypot(t.qx-t.px,t.qy-t.py)>12){g.strokeStyle='#0b1018';g.beginPath();g.moveTo(t.qx,t.qy);g.lineTo(t.px,t.py);g.stroke();g.fillStyle='#ffc93c';g.beginPath();g.arc(t.px,t.py,4,0,7);g.fill();g.stroke()}
 // nombres: primero los principales; los que no caben salen al acercar
 const R=Q.map(t=>[t.qx-21,t.qy-21,t.qx+21,t.qy+21]);R.push([0,H-66,232,H]);
 for(const t of GPM.T){let x=t.qx,y=t.qy,ver=t.x!=null;if(!t.m){[x,y]=gpmAP(t.x,t.y);const w=t.w||(t.w=(t.b.firstChild.offsetWidth||t.n.length*7.4+14)),sel=GPM.sel===t;let cab=null,r;
   for(const[a,b]of[[11,-11],[-11-w,-11],[-w/2,10],[-w/2,-32],[30,-11],[-30-w,-11],[-w/2,30],[-w/2,-52]].slice(0,t.d?4:8)){r=[x+a-3,y+b-2,x+a+w+3,y+b+24];if(r[0]>0&&r[2]<W&&r[1]>0&&r[3]<H&&!R.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])){cab=[a,b];break}}
   {const q=cab||[11,-11];t.b.firstChild.style.margin=q[1]+'px 0 0 '+q[0]+'px'}
   ver=sel||!!cab||!t.d;t.b.classList.toggle('sin',!cab&&!sel);if(cab)R.push(r)}
  ver=ver&&x>-60&&y>-30&&x<W+30&&y<H+30;t.b.style.display=ver?'':'none';if(ver)t.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;t.b.classList.toggle('on',GPM.sel===t)}
 // punto elegido a mano y tú
 if(GPM.sel&&GPM.sel.libre){const[x,y]=gpmAP(GPM.sel.x,GPM.sel.y);g.fillStyle='#ff5a36';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,9,0,7);g.fill();g.stroke()}
 gpmEl('gpmY').style.transform=`translate(${YO.qx.toFixed(1)}px,${YO.qy.toFixed(1)}px) rotate(${(-P.a*57.2958).toFixed(1)}deg)`}
// ---- ficha de lo elegido
const gpmCierra=()=>{gpmEl('gpsMenu').hidden=true};
function gpmElige(t){GPM.sel=t;const D=gpmEl('gpmD');D.hidden=!t;if(!t){gpmPinta();return}
 const m=t.m,act=m&&m.on(),dist=t.x!=null?Math.hypot(t.x-P.x,t.y-P.y):0;D.innerHTML=(m?`<img src="img/menu/${m.id}.jpg" alt="" onerror="this.remove()">`:'')+'<div class="t"><b></b><p></p><div class="a"></div></div>';
 D.querySelector('b').textContent=t.n;D.querySelector('p').textContent=m?(act?'En marcha. '+(m.id==='taxi'?'Llevas '+TAXI.mon+' monedas.':''):m.d+'.'):'A '+fmtD(dist)+' en línea recta.';
 const A=D.querySelector('.a'),bt=(x,f,pri)=>{const b=document.createElement('button');b.textContent=x;if(pri)b.className='pri';b.onclick=f;A.appendChild(b);return b};
 const otro=()=>{if(TAXI.on)taxiFin('otro');if(AE.on)aeFin('otro')};let b0;
 if(act)b0=bt('Terminar',()=>{gpmCierra();m.fin()},1);
 else if(m){if(GPM_DIR[m.id]||m.id==='navidad'){b0=bt(m.id==='navidad'?'Empezar ya':'Ir directo',()=>{if(m.id==='navidad'){otro();gpmCierra();navmisAbrir()}else gpmViaja(()=>mjEntra(m.id))},1);bt(m.id==='salvamento'&&MODO==='heli'?'Ir volando':'Ir por carretera',()=>{gpmCierra();m.ir()})}
  else b0=bt('Empezar',()=>{gpmCierra();gpmEl('gpmD').hidden=true;m.ir()},1)}
 else{b0=bt(MODO==='heli'?'Ir volando':'Ir por carretera',()=>{gpmCierra();otro();gpsIniciar(t.d||[t.n,t.x,t.y])},1);bt('Ir directo',()=>gpmViaja(()=>mjArranca(t.x,t.y,null,'coche')))}
 if(t.x!=null){const[x,y]=gpmAP(t.x,t.y),[W,H]=gpmCaja();if(x<30||y<30||x>W-90||y>H-30){GPM.x=t.x;GPM.y=t.y}}
 gpmLista();gpmPinta();if(document.body.classList.contains('pad'))b0&&b0.focus({preventScroll:true})}
function gpmViaja(f){if((window.__AVI&&__AVI.on)||CASM.on||MODO==='skate'||P.tun||P.ferry){mostrar('Termina primero lo que estás haciendo');gpmCierra();return}gpmCierra();if(GPS.on)gpsParar();setDrive(false);f()}
// ---- lista
function gpmLista(){const L=gpmEl('gpsLista'),y0=L.scrollTop;L.innerHTML='';const sec=t=>{const h=document.createElement('div');h.className='gpsSec';h.textContent=t;L.appendChild(h)};
 const fila=(i,n,d,f,on)=>{const b=document.createElement('button');b.className='fl'+(on?' on':'');b.innerHTML=(i?`<span class="i">${i}</span>`:'')+'<span class="n"></span><span class="d"></span>';b.querySelector('.n').textContent=n;b.querySelector('.d').textContent=d;b.onclick=f;L.appendChild(b)};
 if(GPS.on&&!TAXI.on&&!AE.on)fila('✕','Quitar ruta a '+gpmTxt(GPS.dest[0]),'',()=>{for(const m of MISIONES)if(m.on()&&GPM_S[m.id])try{m.fin()}catch(e){}if(GPS.on)gpsParar();gpmLista();gpmPinta()});
 sec('Minijuegos');for(const t of GPM.T)if(t.m)fila(t.m.ico,t.n,t.m.on()?'En marcha':t.x!=null&&(GPM_DIR[t.m.id])?fmtD(Math.hypot(t.x-P.x,t.y-P.y)):'',()=>{gpmElige(t);gpmEl('gpsLista').scrollTop=0},GPM.sel===t);
 sec('Sitios, de más cerca a más lejos');for(const[t,d]of GPM.T.filter(t=>!t.m).map(t=>[t,Math.hypot(t.x-P.x,t.y-P.y)]).sort((a,b)=>a[1]-b[1]))fila('',t.n,fmtD(d),()=>{gpmElige(t);gpmEl('gpsLista').scrollTop=0},GPM.sel===t);
 L.scrollTop=y0}
function gpmAbre(){for(const q of['up','down','left','right','alt_up','alt_dn'])keys[q]=false;gpmEl('gpsMenu').hidden=false;GPM.on=true;GPM.sel=null;gpmEl('gpmD').hidden=true;GPM.k=0;gpmPuntos();gpmLista();gpmEl('gpsLista').scrollTop=0;gpmPinta();try{gtvEv('gps/mapa','GPS · mapa')}catch(e){}}
document.getElementById('bGPS').onclick=()=>{document.getElementById('bGPS').blur();gpmAbre()};
gpmEl('gpmX').onclick=gpmCierra;
new MutationObserver(()=>{GPM.on=!gpmEl('gpsMenu').hidden;if(GPM.on)gpmPinta()}).observe(gpmEl('gpsMenu'),{attributes:true,attributeFilter:['hidden']});
addEventListener('resize',()=>gpmPinta());setInterval(()=>{if(GPM.on&&!GPM.pt.size)gpmPinta()},700);
// ---- mover y acercar
GPM.pt=new Map();{const M=gpmEl('gpmM'),pos=e=>{const r=M.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let d0=0;
 M.addEventListener('wheel',e=>{e.preventDefault();gpmZoom(Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.0022),...pos(e))},{passive:false});
 M.addEventListener('pointerdown',e=>{if(e.target.closest('.z'))return;GPM.pt.set(e.pointerId,pos(e));if(GPM.pt.size===1){GPM.mov=false;GPM.ini=pos(e)}else{const[a,b]=[...GPM.pt.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);GPM.mov=true}});
 addEventListener('pointermove',e=>{const a=GPM.pt.get(e.pointerId);if(!a)return;const p=pos(e);if(GPM.pt.size===1){if(!GPM.mov&&Math.hypot(p[0]-GPM.ini[0],p[1]-GPM.ini[1])<6)return;GPM.mov=true;M.classList.add('arr');GPM.x-=(p[0]-a[0])/GPM.k;GPM.y-=(p[1]-a[1])/GPM.k;GPM.pt.set(e.pointerId,p);gpmPinta()}
  else{GPM.pt.set(e.pointerId,p);const[u,v]=[...GPM.pt.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(d0>5)gpmZoom(d/d0,(u[0]+v[0])/2,(u[1]+v[1])/2);d0=d}});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(GPM.pt.delete(e.pointerId))M.classList.remove('arr')});
 M.addEventListener('click',e=>{if(GPM.mov||e.target.closest('button'))return;const[x,y]=gpmDe(...pos(e)),c=calleEn(x,y);gpmElige({libre:true,n:c||'Punto en el mapa',x,y,b:null})});
 M.querySelectorAll('[data-z]').forEach(b=>b.onclick=e=>{e.stopPropagation();gpmZoom(+b.dataset.z)});M.querySelector('.yo').onclick=e=>{e.stopPropagation();gpmIr(P.x,P.y,12)}}
// ---- teclado: Tab abre y cierra el mapa, Esc lo cierra; con el mapa abierto las teclas no llegan al coche
addEventListener('keydown',e=>{const ab=!gpmEl('gpsMenu').hidden;
 if(ab){if(e.code==='Escape'||e.code==='Tab')gpmCierra();else if(e.key==='+')gpmZoom(1.4);else if(e.key==='-')gpmZoom(1/1.4);else if(e.code==='Enter'||e.code==='Space'){e.stopImmediatePropagation();return}else if(/^Arrow/.test(e.code)){const s=60/GPM.k;GPM.x+=e.code==='ArrowRight'?s:e.code==='ArrowLeft'?-s:0;GPM.y+=e.code==='ArrowDown'?s:e.code==='ArrowUp'?-s:0;gpmPinta()}e.preventDefault();e.stopImmediatePropagation();return}
 if(e.code!=='Tab'||e.repeat||!driving||RACE.on||REP.on||PCA.on||window.__TUT||!gpmEl('selz').hidden)return;const b=gpmEl('bGPS');if(!b||!b.getClientRects().length||(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))return;
 for(const f of['galFicha','sgFicha','bkFicha','gjFicha','mrFicha','svFicha','radioPanel']){const q=gpmEl(f);if(q&&!q.hidden&&q.getClientRects().length)return}e.preventDefault();e.stopImmediatePropagation();b.onclick()},true);
// ---------- fin de gpsmapa.js
