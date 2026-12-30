'use strict';
/* El catálogo: qué diseño, qué colores, qué deporte y qué prenda se ven, el recorrido del movimiento y los botones.
   #003 en la dirección abre ese diseño; #003-2, ese diseño en su segundo color; #003-2-futbol-musculosa, además, el deporte y la prenda. */
{
const $=k=>document.getElementById(k),L=window.CATALOGO,lienzo=$('lienzo'),foto=$('foto'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=i=>String(i+1).padStart(3,'0'),mezcla=(a,b,k)=>a+(b-a)*k,imagen=async s=>{const i=new Image();i.src=s;await i.decode();return i};
const DEPORTES={padel:'un revés de pádel',futbol:'una patada de fútbol',running:'corriendo',gym:'levantando mancuernas'};
let deporte='padel',prenda='r',cual=0,elegido=L.map(()=>0),corto=false,V=null,D=null,puesto=-1,solo=true,anda=false,t=0,antes=0,K=null,K0=null,cambio=0,turno=0,pide=false,calidad=1,lentos=0,cuadros=0;
const vestidos=new Map(),pide3d=new Map();
// a veces el celular abre la página con ancho de compu (980 puntos) y todo lo escrito queda chiquito: se compara con el tamaño real de la pantalla y se agranda
let lupa=1;
function medidas(){
 const W=innerWidth,H=innerHeight,dedo=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches,real=H>W?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height);lupa=1;
 if(dedo&&W>500){if(real&&W>real*1.2)lupa=W/real;else if(H>W*1.6)lupa=W/400}
 const c=document.documentElement;c.style.setProperty('--u',lupa+'px');c.classList.toggle('ancho',W/lupa>=760);c.classList.toggle('angosto',W/lupa<380);c.classList.toggle('bajo',H/lupa<=480)
}
medidas();addEventListener('resize',medidas);
const PIEZAS={t:$('escudo'),p:document.querySelector('footer')},pie=()=>document.documentElement.style.setProperty('--pie',innerHeight-PIEZAS.p.offsetTop+'px');new ResizeObserver(pie).observe(PIEZAS.p);addEventListener('resize',pie);
/* ---------- colores */
const color=c=>Visor.colores(c);
const entre=(a,b,k)=>{const v=(x,y)=>x.map((n,i)=>mezcla(n,y[i],k));return{c:b.c.map((x,i)=>v(a.c[i]||x,x)),cuello:v(a.cuello,b.cuello),tira:v(a.tira,b.tira),logo:v(a.logo,b.logo)}};
const ahora=()=>{if(!K0)return K;const k=Math.min(1,(performance.now()-cambio)/280);if(k>=1){K0=null;return K}return entre(K0,K,k*k*(3-2*k))};
/* ---------- lo escrito */
function pintarBotones(){
 $('numero').textContent=num(cual);const v=elegido[cual];
 $('colores').replaceChildren(...L[cual].colores.map((c,i)=>{const b=document.createElement('button'),p=document.createElement('b'),dos=muestra(c);p.style.background=`linear-gradient(135deg,${dos[0]} 50%,${dos[1]} 50.5%)`;b.append(p);b.setAttribute('aria-label','Color '+(i+1));b.setAttribute('aria-pressed',String(i===v));b.onclick=()=>{solo=false;elegirColor(i)};return b}));
 $('corto').textContent=corto?'Sacar short':'Agregar short';$('prenda').textContent=prenda==='m'?'Remera':'Musculosa';$('prenda').setAttribute('aria-label',prenda==='m'?'Cambiar a remera':'Cambiar a musculosa');
 for(const b of $('deportes').children)b.setAttribute('aria-pressed',String(b.dataset.d===deporte));lienzo.setAttribute('aria-label',(prenda==='m'?'Musculosa':'Remera')+' en 3D, '+DEPORTES[deporte]);
 try{history.replaceState(null,'',solo?location.pathname+location.search:'#'+num(cual)+(v||deporte!=='padel'||prenda==='m'?'-'+(v+1):'')+(deporte!=='padel'||prenda==='m'?'-'+deporte:'')+(prenda==='m'?'-musculosa':''))}catch{}
}
// los dos colores que mejor lo cuentan: el del fondo y el de la tira
const lejos=(a,b)=>Math.hypot(...[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16))),muestra=c=>[c.tira,[c.c[0],c.cuello,...c.c].find(x=>lejos(x,c.tira)>70)||c.c[0]];
function mostrarFoto(){foto.src=`f/${L[cual].id}-${elegido[cual]+1}.webp`;foto.alt='Diseño '+num(cual)+', color '+(elegido[cual]+1);foto.classList.add('ya')}
/* ---------- elegir */
// en pleno golpe o si la tienen girada solo cambia el color; si estaba quieta de frente, hace el golpe de nuevo
function elegirColor(i){elegido[cual]=i;pintarBotones();if(!V)return mostrarFoto();if(!anda&&!calmo&&quieta()&&!girada()){dibujar(t);fundir();K0=null;K=color(L[cual].colores[i]);golpe();return}K0=ahora();K=color(L[cual].colores[i]);cambio=performance.now();repintar()}
const sin3d=()=>{for(const k of ['corto','deportes','prenda'])$(k).hidden=true;deporte='padel';prenda='r'};
const quieta=()=>t>=V.linea.length-1.01;
// un golpe y queda quieta, de frente
let vuelta=0,envion=0,girando=false,antesG=0,avisos=0;const girada=()=>Math.abs(Math.sin(vuelta/2))>.12;
function golpe(){vuelta=envion=0;pista(false);t=0;antes=0;anda=true;$('pausa').classList.remove('ya');repintar()}
async function ir(i){
 cual=(i+L.length)%L.length;pintarBotones();if(!V)return mostrarFoto();
 const mio=++turno,id=cual,aviso=setTimeout(()=>mio===turno&&avisar('Cargando el diseño…'),260);
 try{const d=await vestir(id);if(mio!==turno)return;D=d;puesto=id;K0=null;K=color(L[id].colores[elegido[id]]);if(calmo){t=V.linea.length-1;anda=false;$('pausa').classList.remove('ya');repintar()}else golpe();adelantar(id)}
 catch(e){console.warn(e);if(mio===turno)avisar('No se pudo cargar. Probá de nuevo.')}
 finally{clearTimeout(aviso);if(mio===turno&&$('carga').textContent==='Cargando el diseño…')avisar()}
}
// cada prenda y cada movimiento se bajan una sola vez, cuando hacen falta. En la memoria quedan los tres últimos movimientos
const bajado=new Map();let suma=null;
async function bajar(u){
 const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);if(!r.body)return r.text();const yo=suma,l=r.body.getReader(),q=[];
 for(;;){const {done,value}=await l.read();if(done)break;q.push(value);if(yo){yo.van+=value.length;if(yo===suma)avisar(yo.que+Math.min(99,Math.round(100*yo.van/yo.total))+' %')}}
 return new Blob(q).text()
}
const una=(k,f)=>{if(!bajado.has(k))bajado.set(k,f().catch(e=>{bajado.delete(k);throw e}));return bajado.get(k)};
async function traer(d,g,que){
 const k=d+'-'+g,falta=['prenda-'+g,k,d].filter(x=>!bajado.has(x)&&PESOS[x]);suma=falta.length?{que,van:0,total:falta.reduce((s,x)=>s+PESOS[x],0)}:null;
 const [p,texto]=await Promise.all([una('prenda-'+g,async()=>Visor.prenda(await bajar(`m/prenda-${g}.json`))),bajado.has(k)?null:bajar(`m/${k}.json`),una(d,async()=>Visor.traerCosas(d,PESOS[d]?await bajar(`m/${d}.json`):''))]);
 const m=await una(k,()=>Visor.movimiento(texto,p.n));bajado.delete(k);bajado.set(k,Promise.resolve(m));const ms=[...bajado.keys()].filter(x=>/^(padel|futbol|running|gym)-/.test(x));for(const x of ms.slice(0,-3))bajado.delete(x);
 return[p,m]
}
let pedido=0;
async function cambiar(d,g){
 const antes=[deporte,prenda],mio=++pedido;deporte=d;prenda=g;solo=false;pintarBotones();
 try{const r=await traer(d,g,'Cargando ');if(mio!==pedido)return;if(!V)return;avisar();dibujar(t);fundir();V=Visor.usar(...r);K0=null;if(calmo){vuelta=envion=0;t=V.linea.length-1;anda=false;repintar()}else golpe()}
 catch(e){console.warn(e);if(mio===pedido){[deporte,prenda]=antes;pintarBotones();avisar('No se pudo cargar. Probá de nuevo.');setTimeout(()=>{if(mio===pedido)avisar()},2600)}}
}
for(const b of $('deportes').children)b.onclick=()=>{if(b.dataset.d!==deporte)cambiar(b.dataset.d,prenda);else if(V&&!anda){solo=false;if(quieta()){dibujar(t);fundir()}golpe()}};
$('prenda').onclick=()=>cambiar(deporte,prenda==='m'?'r':'m');
const avisar=t=>{$('carga').hidden=!t;$('carga').textContent=t||''};
// en la placa quedan tres diseños: el que se ve y los de al lado
const manchas=i=>{if(!pide3d.has(i))pide3d.set(i,Promise.all(Array.from({length:L[i].manchas},(_,k)=>imagen(`d/${L[i].id}-${k+1}.webp`))).catch(e=>{pide3d.delete(i);throw e}));return pide3d.get(i)};
async function vestir(i){
 if(vestidos.has(i)){const d=vestidos.get(i);vestidos.delete(i);vestidos.set(i,d);return d}
 const ims=await manchas(i);if(vestidos.has(i))return vestidos.get(i);const d=Visor.vestir(ims);vestidos.set(i,d);pide3d.delete(i);
 for(const [k,v] of vestidos){if(vestidos.size<=3)break;if(k===i||k===puesto||v===D)continue;vestidos.delete(k);Visor.soltar(v)}
 return d
}
function adelantar(i){setTimeout(()=>{for(const k of [(i+1)%L.length,(i-1+L.length)%L.length])if(!vestidos.has(k))manchas(k).catch(()=>{})},500)}
/* ---------- dibujar */
function repintar(){if(!pide&&V){pide=true;requestAnimationFrame(cuadro)}}
const enLinea=q=>{const N=V.linea.length-1,i=Math.min(N,Math.floor(q)),j=Math.min(N,i+1),w=q-i;return V.linea[i].map((v,e)=>mezcla(v,V.linea[j][e],w))};
function cuadro(hora){
 pide=false;if(!V||!D||Visor.perdido())return;const N=V.linea.length-1;
 if(anda){
  const dt=antes?(hora-antes)/1000:0;if(antes&&dt<.25)medir(dt);antes=hora;t=Math.min(N,t+Math.min(dt,.1)*30);
  if(t>=N){anda=false;antes=0;if(avisos<2){avisos++;pista(true)}}
 }else antes=0;
 const sigue=girar(hora);dibujar(t);if(anda||K0||sigue)repintar()
}
function dibujar(q){
 const dpr=Math.min(devicePixelRatio||1,innerWidth/lupa<760?2.25:2)*calidad,W=lienzo.clientWidth,H=lienzo.clientHeight,w=Math.round(W*dpr),h=Math.round(H*dpr);if(!w||!h)return;if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h}
 const [p,tam,x,y,k]=enLinea(q),arriba=(PIEZAS.t.offsetTop+PIEZAS.t.offsetHeight)||58,abajo=H-PIEZAS.p.offsetTop,s=Math.min(W/1000,(H-arriba-abajo-6)/(corto?1330:1080)),baja=corto?0:-95-43*k;                          // el encuadre es el del video: 1080 x 1920
 Visor.dibujar(w,h,D,ahora(),p,tam*s*dpr,x*1080*s/W,(y*1920*s+(abajo-arriba)+2*(34+baja)*s)/H,corto,k,vuelta)
}
// si el teléfono no llega, se dibuja con menos puntos
function medir(dt){cuadros++;if(dt>.027)lentos++;if(cuadros<45)return;if(lentos>27&&calidad>.55)calidad*=.82;cuadros=lentos=0}
function fundir(){if(calmo)return;const c=document.createElement('canvas');c.width=lienzo.width;c.height=lienzo.height;c.getContext('2d').drawImage(lienzo,0,0);c.className='ya copia';lienzo.after(c);c.getBoundingClientRect();c.style.opacity='0';setTimeout(()=>{c.remove();c.width=1},340)}
/* ---------- tocar */
function pausar(si){if(!si&&quieta()){dibujar(t);fundir();return golpe()}anda=!si;$('pausa').classList.toggle('ya',si);antes=0;repintar()}
const pasar=n=>{solo=false;ir(cual+n)};
$('antes').onclick=()=>pasar(-1);$('despues').onclick=()=>pasar(1);
$('corto').onclick=()=>{corto=!corto;solo=false;pintarBotones();repintar()};
let toque=null,cierra=0;const E=$('escena');
function pista(si){clearTimeout(cierra);$('pista').classList.toggle('ya',si);if(si)cierra=setTimeout(()=>pista(false),4200)}
// al soltarla sigue un poco sola y, si quedó casi de frente o casi de espalda, termina de acomodarse
function girar(hora){
 const dt=Math.min(.05,antesG?(hora-antesG)/1000:0);antesG=hora;if(girando||anda||!quieta()){antesG=girando?hora:0;return false}
 const meta=Math.round(vuelta/Math.PI)*Math.PI,cerca=Math.abs(vuelta-meta);
 if(Math.abs(envion)>.35){vuelta+=envion*dt;envion*=Math.exp(-4.2*dt);return true}
 envion=0;if(cerca<.3&&cerca>.002){vuelta+=(meta-vuelta)*(1-Math.exp(-7*dt));return true}
 if(cerca<=.002)vuelta=meta;antesG=0;return false
}
E.onpointermove=e=>{if(!toque||!e.isPrimary||anda||!V||!quieta())return;const x=e.clientX,h=performance.now();if(!girando){if(Math.abs(x-toque[0])<7*lupa||Math.abs(x-toque[0])<Math.abs(e.clientY-toque[1]))return;girando=true;toque[3]=x;toque[4]=h;envion=0;try{E.setPointerCapture(e.pointerId)}catch{}avisos=9;pista(false);solo=false;return}
 const d=(x-toque[3])*Math.PI/(Math.min(innerWidth,760*lupa)*.72),s=Math.max(.004,(h-toque[4])/1000);vuelta+=d;envion=envion*.6+.4*d/s;toque[3]=x;toque[4]=h;repintar()};
E.onpointerdown=e=>{if(e.isPrimary)toque=[e.clientX,e.clientY,performance.now()]};E.onpointercancel=()=>{toque=null;girando=false;repintar()};
E.onpointerup=e=>{if(!toque||!e.isPrimary)return;const dx=e.clientX-toque[0],dy=e.clientY-toque[1],dt=performance.now()-toque[2];if(girando){girando=false;if(performance.now()-toque[4]>90)envion=0;envion=Math.max(-9,Math.min(9,envion));toque=null;return repintar()}toque=null;if(Math.hypot(dx,dy)<9*lupa&&dt<450&&V){solo=false;pintarBotones();pausar(anda)}};
// los dos carteles: otros colores e información
let abierto=null;function cartel(b){if(abierto){$(abierto.getAttribute('aria-controls')).classList.remove('ya');abierto.setAttribute('aria-expanded','false');if(!b&&document.activeElement?.closest('.cartel'))abierto.focus()}abierto=b===abierto?null:b;$('velo').hidden=!abierto;if(abierto){const c=$(abierto.getAttribute('aria-controls'));abierto.setAttribute('aria-expanded','true');c.scrollTop=0;c.classList.add('ya')}}
for(const k of ['mas','info'])$(k).onclick=()=>cartel($(k));$('velo').onclick=()=>cartel(null);for(const b of document.querySelectorAll('.cartel button'))b.onclick=()=>cartel(null);
addEventListener('keydown',e=>{const n=+e.key;if(e.key==='Escape')return cartel(null);if(e.shiftKey&&/^Arrow(Left|Right)$/.test(e.key)){if(V&&!anda&&quieta()){vuelta+=(e.key==='ArrowRight'?1:-1)*Math.PI/6;repintar()}}else if(e.key==='ArrowRight')pasar(1);else if(e.key==='ArrowLeft')pasar(-1);else if(n>0&&n<=L[cual].colores.length){solo=false;elegirColor(n-1)}else if(e.key===' '&&e.target===document.body&&V){e.preventDefault();solo=false;pausar(anda)}});
addEventListener('resize',repintar);new ResizeObserver(repintar).observe(lienzo);
document.addEventListener('visibilitychange',()=>{antes=0;repintar()});
function deLaDireccion(){const m=/^#0*(\d{1,3})(?:-(\d))?(?:-(padel|futbol|running|gym))?(?:-(musculosa))?$/.exec(location.hash);if(!m||!L[m[1]-1])return false;solo=false;cual=m[1]-1;elegido[cual]=Math.min(L[cual].colores.length,Math.max(1,+m[2]||1))-1;pide_=[m[3]||'padel',m[4]?'m':'r'];return true}
let pide_=null;
addEventListener('hashchange',()=>{const a=cual,b=elegido[cual];if(!deLaDireccion())return;if(pide_[0]!==deporte||pide_[1]!==prenda)cambiar(...pide_).then(()=>ir(cual));else if(a!==cual||b!==elegido[cual])ir(cual)});
window.catalogo={vuelta:()=>vuelta,poner(v){vuelta=v;envion=0;girando=true;repintar();setTimeout(()=>girando=false,60)},quieta:()=>!!V&&!anda&&quieta(),momento(q){anda=false;t=q;repintar()},ir,solo(s){solo=s}};
/* ---------- arrancar: primero la foto, después la prenda */
const PESOS={"futbol-m":1328043,"futbol-r":1607477,"gym-m":937538,"gym-r":1293421,"padel-m":1409129,"padel-r":1684049,"padel":20038,"prenda-m":1687605,"prenda-r":2028797,"running-m":1353866,"running-r":1601850};
(async()=>{
 if(deLaDireccion())[deporte,prenda]=pide_;pintarBotones();if(prenda==='r')mostrarFoto();avisar('Cargando…');
 try{
  if(!window.DecompressionStream||!window.WebGL2RenderingContext)throw Error('navegador viejo');
  const marcas=imagen('d/marcas.webp');manchas(cual).catch(()=>{});Visor.empezar(lienzo,await marcas);for(let r=null;!r||r.d!==deporte||r.g!==prenda;){const d=deporte,g=prenda;r={d,g,q:await traer(d,g,'Cargando ')};V=null;if(d===deporte&&g===prenda)V=Visor.usar(...r.q)}
  avisar();await ir(cual);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));lienzo.classList.add('ya');setTimeout(()=>{if(V)foto.classList.remove('ya')},380)
 }catch(e){console.warn(e);V=null;avisar();sin3d();mostrarFoto()}                 // sin 3D quedan las fotos, con las mismas flechas y colores
})();
lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();V=null;sin3d();lienzo.classList.remove('ya');mostrarFoto()});
}
