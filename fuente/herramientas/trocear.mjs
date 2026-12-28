// Trocea los montajes pesados (dic 2026): convierte cada función «xxxCrea» que se lanza desde un setTimeout en una función async que suelta
// el hilo cada pocos ms (await tzCede(), de montatrozos.js), y su llamada en «await tzMonta(()=>xxxCrea())», para que se monten de uno en uno.
// No cambia nada de lo que construyen. Trabaja sobre las páginas y sobre los fuente/*.js que tienen la misma función. Se puede repetir:
// las que ya están troceadas se saltan. Uso, desde la raíz: npm i --prefix /tmp/ac acorn && ACORN=/tmp/ac/node_modules/acorn/dist/acorn.js \
//   node fuente/herramientas/trocear.mjs
import fs from'fs';import{createRequire}from'module';const ac=createRequire(import.meta.url)(process.env.ACORN);
const PAG=['index.html','gpu.html','webgl.html','indexm.html','gp.html','nav.html','navm.html'].filter(f=>fs.existsSync(f)),MIN=2500,SIEMPRE=['pgbCrea'],NO=(process.env.NO||'').split(',');
const OP={ecmaVersion:'latest',sourceType:'module',allowReturnOutsideFunction:true};
const LLAMA=/setTimeout\(\(\)=>\{((?:if\([^{}]*\)\{[^{}]*\})?)try\{(\w+)\(([^()]*)\)/g;
// puntos de una función donde se puede soltar el hilo: entre bloques y al empezar cada vuelta de un bucle (nunca dentro de otra función)
function puntos(fn,src){const P=[];const bucle=/^(For|ForOf|ForIn|While)Statement$/;
 const lista=(L,prof)=>{let peso=0;for(const n of L){if(n.type==='FunctionDeclaration')continue;const g=n.end-n.start,gordo=bucle.test(n.type)||n.type==='BlockStatement'||n.type==='TryStatement';
   if(peso>700||(gordo&&peso>0)||(prof===0&&peso>0&&n.type==='ExpressionStatement'))if(prof<3){P.push([n.start,'await tzCede();']);peso=0}
   uno(n,prof);peso+=gordo?800:g}};
 const uno=(n,prof)=>{if(!n)return;
  // X.traverse(f) suelto: await tzPara(X,f)
  const c=n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression;if(c&&c.callee.type==='MemberExpression'&&c.callee.property.name==='traverse'&&c.arguments.length===1&&/Function/.test(c.arguments[0].type)){
   P.push([n.start,'await tzPara('],[c.callee.object.end,',','.traverse('.length]);return}
  if(bucle.test(n.type)){const b=n.body;if(prof>=2||b.end-b.start<20)return;if(b.type==='BlockStatement'){P.push([b.start+1,'await tzCede();']);lista(b.body,prof+1)}else{P.push([b.start,'{await tzCede();']);uno(b,prof+1);P.push([b.end,'}'])}}
  else if(n.type==='BlockStatement')lista(n.body,prof);
  else if(n.type==='IfStatement'){for(const q of[n.consequent,n.alternate])if(q&&q.type==='BlockStatement')lista(q.body,prof);else if(q&&(bucle.test(q.type)||q.type==='IfStatement'))uno(q,prof)}
  else if(n.type==='TryStatement'){lista(n.block.body,prof);if(n.finalizer)lista(n.finalizer.body,prof)}};
 lista(fn.body.body,0);return P}
function mete(src,P){P=P.map((p,i)=>[p[0],p[1],p[2],i]).sort((a,b)=>a[0]-b[0]||a[3]-b[3]);let o='',u=0;for(const[p,t,q]of P){const quita=typeof q==='number'&&t===','?10:0;o+=src.slice(u,p)+t;u=p+quita;if(quita&&src.slice(p,p+10)!=='.traverse(')throw new Error('traverse: '+src.slice(p-40,p+20))}return o+src.slice(u)}
function trata(src,nombre,quien){let t;try{t=ac.parse(src,OP)}catch(e){console.log('  no se puede leer',nombre,e.message);return src}
 const F=new Map();for(const n of t.body)if(n.type==='FunctionDeclaration')F.set(n.id.name,n);const P=[],hechas=[];
 const LL=[...src.matchAll(LLAMA)];
 for(const f of new Set(LL.map(m=>m[2]))){const n=F.get(f);if(quien?!quien.has(f):NO.includes(f)||!n||n.async||(n.end-n.start<MIN&&!SIEMPRE.includes(f)))continue;
  // todas las llamadas tienen que venir de un temporizador: si no, alguien cuenta con que acabe en el acto
  const tot=(src.match(new RegExp('(?<![\\w$.]|function )'+f+'\\(','g'))||[]).length,mias=LL.filter(m=>m[2]===f).length;if(tot!==mias){console.log('  se deja',f,'en',nombre,'('+tot+' llamadas,',mias,'desde temporizador)');continue}
  if(n&&!n.async){P.push([n.start,'async ']);P.push(...puntos(n,src))}hechas.push(f)}
 for(const m of LL)if(hechas.includes(m[2])){const a=m.index+'setTimeout('.length,i=m.index+m[0].length-(m[2].length+m[3].length+2);P.push([a,'async '],[i,'await tzMonta(()=>'],[m.index+m[0].length,')'])}
 if(hechas.length)console.log(nombre,hechas.length,quien?hechas.join(' '):'');trata.h=new Set([...(trata.h||[]),...hechas]);return P.length?mete(src,P):src}
for(const f of PAG){const s=fs.readFileSync(f,'utf8');const i=s.lastIndexOf('<script type="module">')+22,j=s.indexOf('</script>',i);fs.writeFileSync(f,s.slice(0,i)+trata(s.slice(i,j),f)+s.slice(j))}
const T=trata.h||new Set();console.log([...T].join(' '));
for(const f of fs.readdirSync('fuente').filter(f=>/\.js$/.test(f))){const p='fuente/'+f,s=fs.readFileSync(p,'utf8');const n=trata(s,p,T);if(n!==s)fs.writeFileSync(p,n)}
