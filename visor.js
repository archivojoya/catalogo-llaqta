'use strict';
/* La remera o la musculosa, con el short, haciendo un deporte sin nadie adentro. La tela ya viene calculada cuadro por cuadro (m/<deporte>-<prenda>.json); acá se la dibuja sobre las mallas de m/prenda-<prenda>.json.
   Cada diseño llega como manchas grises (cuánto hay de cada color en cada punto) y los colores se ponen al dibujar: por eso cambiarlos es inmediato. */
window.Visor=(()=>{
const COMUN=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 e;layout(location=1) in vec2 nl;layout(location=2) in vec2 u;layout(location=3) in float luz;layout(location=4) in float h0;layout(location=5) in uvec3 tri;layout(location=6) in vec2 bar;layout(location=8) in vec4 obraD;layout(location=9) in vec4 obraS;
uniform highp sampler2D ahora;uniform int filas;uniform vec2 a;out float occlusion;out vec3 normal,pos;out vec2 uv;out vec4 cerco,paso;
vec3 rot(vec3 v){float c=cos(a.x),s=sin(a.x),ct=cos(a.y),st=sin(a.y);float x=v.x*c-v.y*s,y=v.x*s+v.y*c;return vec3(x,ct*v.z+st*y,-ct*y+st*v.z);}
vec3 abrir(vec2 o){vec3 v=vec3(o,1.-abs(o.x)-abs(o.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
ivec2 at(uint i,int o){return ivec2(int(i)&255,(int(i)>>8)+o);}
void tela(){
 vec4 A=texelFetch(ahora,at(tri.x,0),0),B=texelFetch(ahora,at(tri.y,0),0),C=texelFetch(ahora,at(tri.z,0),0);
 vec3 a=texelFetch(ahora,at(tri.x,filas),0).xyz,b=texelFetch(ahora,at(tri.y,filas),0).xyz,c=texelFetch(ahora,at(tri.z,filas),0).xyz,w=vec3(1.-bar.x-bar.y,bar);
 vec3 q=A.xyz*w.x+B.xyz*w.y+C.xyz*w.z,p=q-.75*(a*dot(q-A.xyz,a)*w.x+b*dot(q-B.xyz,b)*w.y+c*dot(q-C.xyz,c)*w.z);
 vec3 n=normalize(a*w.x+b*w.y+c*w.z),t=B.xyz-A.xyz;t=normalize(t-n*dot(t,n));mat3 G=mat3(t,cross(n,t),n);float h=A.w*w.x+B.w*w.y+C.w*w.z;
 occlusion=(1.-luz)*(1.-clamp((h-h0)*2.2,-.08,.45));normal=rot(G*abrir(nl));pos=rot(p+G*(e*1.63835));uv=u;cerco=obraD/50.;paso=obraS/50.;
}`,DURO=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 u;
uniform mat3 gira3;uniform vec3 va3;uniform vec2 a;out float occlusion;out vec3 normal,pos;out vec2 uv;out vec4 cerco,paso;
vec3 rot(vec3 v){float c=cos(a.x),s=sin(a.x),ct=cos(a.y),st=sin(a.y);float x=v.x*c-v.y*s,y=v.x*s+v.y*c;return vec3(x,ct*v.z+st*y,-ct*y+st*v.z);}
void tela(){occlusion=1.;normal=rot(gira3*n);pos=rot(gira3*p+va3);uv=u;cerco=vec4(100.,100.,100.,0.);paso=vec4(0.,0.,0.,2.);}`;
const ALOJO=`uniform vec2 scale,pan;void main(){tela();gl_Position=vec4(pos.xy*scale+pan,-pos.z*.5,1.);}`,ALUZ=`uniform mat3 marco;uniform float radio;void main(){tela();gl_Position=vec4(marco*pos/vec3(radio,radio,-2.),1.);}`;
const NADA=`#version 300 es
precision mediump float;out vec4 frag;void main(){frag=vec4(1.);}`;
const PLANO=`#version 300 es
precision highp float;out vec2 q;void main(){q=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(q*2.-1.,0.,1.);}`;
const BORRAR=`#version 300 es
precision highp float;in vec2 q;out vec4 frag;uniform sampler2D de;uniform vec2 paso;uniform vec2 ancho;
void main(){vec2 s=vec2(0.),t=vec2(0.);for(int i=-16;i<=16;i++){float x=float(i)/16.;vec2 w=vec2(exp(-4.5*x*x));vec4 a=texture(de,q+paso*x*ancho.x),b=texture(de,q+paso*x*ancho.y);s+=w*vec2(a.r,b.g);t+=w;}frag=vec4(s/t,0.,1.);}`;
// pasa una mancha gris al canal que le toca
const COPIAR=`#version 300 es
precision highp float;in vec2 q;out vec4 frag;uniform sampler2D de;uniform vec4 zona;void main(){frag=vec4(clamp((texture(de,zona.xy+q*zona.zw).r-.015)/.965,0.,1.));}`;
const TONO=`
float hombro(float x){return x<.55?x:.55+.45*(1.-exp(-(x-.55)/.45));}
float grano(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))))-.5;}`;
const PARED=`#version 300 es
precision highp float;in vec2 q;out vec4 frag;uniform sampler2D sombra;uniform vec2 scale,pan;uniform mat3 marco;uniform float radio;`+TONO+`
void main(){
 float X=2.*q.x-1.,Y=1.-2.*q.y;
 vec3 c=exp(vec3(-.89,-.933,-1.079)+Y*(vec3(-.531,-.517,-.516)+Y*(vec3(.039,.041,.035)+Y*vec3(.109,.103,.094)))
  +X*(vec3(-.331,-.29,-.255)+Y*(vec3(-.066,-.075,-.085)+Y*vec3(.037,.019,.017))+X*(vec3(.2,.195,.21)+Y*vec3(-.069,-.086,-.08)+X*vec3(.211,.186,.189))));
 vec2 d=texture(sombra,(marco*vec3((q*2.-1.-pan)/scale,-.165)).xy/radio*.5+.5).rg;
 frag=vec4(pow(c*(1.-(.215*d.r+.075*d.g)),vec3(.454545))+grano(gl_FragCoord.xy)/150.,1.);
}`;
const TELA=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in float occlusion;in vec3 normal,pos;in vec2 uv;in vec4 cerco,paso;out vec4 frag;
// modo: 0 liso, 1 paño con diseño, 2 paleta y pelota, 3 short, 5 cuello, 6 etiqueta de lienzo, 7 tapacostura
uniform int modo;uniform vec3 tone,reves,foco,tinte;uniform float radio,brillo,filo,puno,ancho,relleno;uniform mat3 marco;uniform bool gira,masCol,copia;uniform vec2 cm;uniform vec3 color[6];uniform sampler2D art,art2,marcas;uniform vec4 logoEn,logoDe,etiqueta,isoDe,nomDe;uniform vec3 logoCol;uniform sampler2DShadow mapa;`+TONO+`
float az(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}
float poro(vec2 c){vec2 g=c/vec2(.205,.178);g.x+=.5*mod(floor(g.y),2.);vec2 d=(fract(g)-.5)*vec2(.205,.178);return 1.-smoothstep(.026,.056,length(d));}
// de lejos el poro se disuelve: 1 = se ve, 0 = liso
float cerca(float px){return 1.-smoothstep(.13,.34,px/.2);}
// relieve en cm: c = lugar en la tela (cm), px = cm que ocupa un pixel
float relieve(vec2 c,float px){
 float h=.010*ru(c*.42)+.004*ru(c*1.1+9.);                      // caida irregular: apenas rompe las superficies lisas
 h-=.0125*poro(c)*cerca(px);h+=.004*ru(c*6.)*cerca(px*.6);
 return h;}
// LA COSTURA. d: cm hasta la unión, hasta el filo del ruedo y hasta el cuello; d.w: margen de este lado (1) y pespunte (2). s: por dónde va cada una; s.w: ancho del ruedo
float raya(float d,float w,float px){float a=max(w,.75*px);return exp(-d*d/(a*a))*sqrt(w/a);}
float cosido(vec4 d,vec4 s,float px,vec3 fijo){                   // fijo: 0 en las esquinas, donde se pasa de una costura a otra y el recorrido salta
 float h=0.;
 if(d.x<3.){                                                    // dos paños unidos: surco, margen que levanta de un lado y fruncido
  float m=min(d.w,1.),sale=smoothstep(0.,.24,d.x);
  h-=.060*raya(d.x,.12,px);
  h+=sale*(m*.040*(1.-smoothstep(.62,.88,d.x))+(1.-m)*.020*exp(-d.x*d.x*2.4));
  h+=fijo.x*sale*.056*exp(-d.x/.9)*(ru(vec2(s.x*.95,d.x*.45+3.))-.5);
  if(d.w>1.5)h-=.022*raya(d.x-.3,.07,px);
 }
 if(d.y<s.w+2.){                                                // ruedo: el filo redondo, la tela doble, las dos agujas y el fruncido en diagonal
  float W=s.w,e=d.y,q=1.-min(e/.2,1.);
  h+=.050*(1.-smoothstep(W-.03,W+.16,e))-.05*q*q;
  h-=.026*(raya(e-W+.14,.08,px)+raya(e-W+.62,.08,px));
  h+=fijo.y*.066*(ru(vec2((s.y+.5*e)*.9,e*.42+11.))-.5)*smoothstep(0.,.3,e)*exp(-max(e-W,0.)/.7);
 }
 if(d.z<3.){                                                    // la tira del cuello: surco, margen aplastado hacia el cuerpo y su pespunte
  float e=d.z,sale=smoothstep(0.,.2,e);
  h-=.060*raya(e,.12,px);h+=.036*sale*(1.-smoothstep(.58,.84,e));h-=.024*raya(e-.26,.07,px);
  h+=fijo.z*sale*.036*exp(-max(e,0.)/.8)*(ru(vec2(s.z*1.1,e*.5+23.))-.5);
 }
 return h;}
// una fila de puntadas: x = cuánto hilo se ve, y = cuánto oscurece el agujero de la aguja, z = la tela hundida al lado
vec3 puntada(float e,float s,float px,float fijo){
 float f=raya(e,.062,px),c=.34,k=abs(fract(s/c)-.5)*c,ve=(1.-smoothstep(.10,.30,px))*fijo;
 float largo=mix(.72,1.-smoothstep(.105-px*.5,.135+px*.5,k),ve);return vec3(f*largo,f*(1.-largo),max(raya(e,.13,px)-f*largo,0.));}
// cuellos, vivos y solapas se hacen con la misma tela que la prenda: mismo color, mismo negro
vec3 tejida(vec3 c){c=max((c-vec3(.006,.007,.009))/.94,0.);return c*.98+vec3(.0019,.0020,.0025)*(1.-smoothstep(.004,.03,pow(max(c.r,max(c.g,c.b)),.4545)*.12));}
// cuánta luz directa llega: 0 tapado, 1 libre
float directa(vec3 N){
 vec3 p=marco*(pos+N*.007);vec2 c=p.xy/radio*.5+.5;float z=(1.-p.z)*.5-.0018,r=.0125/radio,s=0.;
 for(int i=0;i<12;i++){float k=sqrt((float(i)+.5)/12.),f=float(i)*2.39996;s+=texture(mapa,vec3(c+r*k*vec2(cos(f),sin(f)),z));}
 return s/12.;}
vec4 pesos(sampler2D t,vec2 c){return texture(t,c);}
float estampa(vec2 c,vec4 en,vec4 de){vec2 l=(c-en.xy)/en.zw;return texture(marcas,de.xy+clamp(l,0.,1.)*de.zw).r*step(abs(l.x-.5),.5)*step(abs(l.y-.5),.5);}
// lienzo crudo: hilos cruzados. c en cm
vec3 lienzo(vec2 c,float px){vec2 h=c/.052;float ve=1.-smoothstep(.35,1.1,px/.052),t=mod(floor(h.x)+floor(h.y),2.),a=mix(abs(fract(h.y)-.5),abs(fract(h.x)-.5),t);return vec3(.84,.765,.61)*(1.-ve*(.34*smoothstep(.16,.5,a)+.10*t)+.10*(ru(c*vec2(3.,11.))-.5)+.08*(ru(c*vec2(13.,4.)+7.)-.5));}
void main(){
 vec3 N=normalize(normal);bool corto=modo==3,pano=modo==1||corto,tira=modo==5;
 if(pano){if(!gl_FrontFacing)N=-N;if(N.z<.03)N=normalize(vec3(N.xy,.03));}else if(N.z<0.)N=-N;
 vec3 t=vec3(0.);float costado=9.,tx=max(fwidth(uv.x),1e-5);
 float marca=estampa(uv,logoEn,logoDe),sombra=1.;
 if(modo==1){
  vec2 c=copia?vec2(1.-uv.x,uv.y):uv;vec4 w=pesos(art,c);float s=w.r+w.g+w.b+w.a,x=masCol?pesos(art2,c).r:0.;
  t=color[0]*max(0.,1.-s-x)+(color[1]*w.r+color[2]*w.g+color[3]*w.b+color[4]*w.a+color[5]*x)/max(1.,s+x);
  t=mix(t,tinte,smoothstep(puno-tx,puno+tx,uv.x));t=mix(t,logoCol,marca);
 }else if(corto){
  costado=abs(uv.x-.5)*70.9;t=mix(color[0],tinte,1.-smoothstep(ancho-tx*62.,ancho+tx*62.,costado));t=mix(t,logoCol,marca);
 }else if(modo==2){t=texture(art,uv).rgb;if(tinte.r>=0.)t=vec3(t.g)+(t.r-t.g)*tinte;}
 if(modo==1&&etiqueta.z>0.){vec2 d=(uv-etiqueta.xy-.5*etiqueta.zw)*vec2(56.,77.)-vec2(.05,-.08);float r=length(max(abs(d)-vec2(1.32,1.34),0.));sombra=1.-.58*exp(-r*r*10.);}             // la etiqueta apoya su sombra en la remera
 if(pano)t=max(t,vec3(.0824,.0863,.102));
 vec3 A=modo==0?tone:tira?tejida(tone):pow(t,vec3(2.2))*.98+(pano?vec3(.0019,.0020,.0025)*(1.-smoothstep(.004,.03,max(t.r,max(t.g,t.b))*.12)):vec3(0.));
 vec2 cinta=uv*2.;                                                            // la etiqueta y el tapacostura guardan la mitad: más de 1 no entra
 if(modo==6){
  vec2 c=cinta*2.7;float px=max(fwidth(c.x),fwidth(c.y)),p=estampa(cinta,vec4(.235,.332,.53,.408),isoDe);A=lienzo(c,px);A=mix(A,vec3(.012),p*.96);
  float b=min(c.x,2.7-c.x),y=abs(c.y);A*=1.-.30*(1.-smoothstep(0.,.10,b));                                                             // los costados
  float k=abs(fract(c.x/.26)-.5)*.26,h=exp(-pow((y-2.74)/.045,2.))*(1.-smoothstep(.075-px*.5,.105+px*.5,k));A=mix(A*(1.-.35*exp(-pow((y-2.74)/.10,2.))),vec3(.86,.80,.68),h*.9);       // la costura de arriba
 }else if(modo==7){
  vec2 c=vec2((cinta.x-.5)*40.,cinta.y*1.1);float px=max(fwidth(c.x),fwidth(c.y));A=lienzo(c,px);float x=mod(c.x+1.5,4.),p=max(estampa(vec2(x,c.y),vec4(.02,.325,.585,.45),isoDe),estampa(vec2(x,c.y),vec4(.77,.36,2.17,.376),nomDe));A=mix(A,vec3(.012),p*.96);
  float b=min(c.y,1.1-c.y),k=abs(fract(c.x/.3)-.5)*.3;A*=1.-.25*(1.-smoothstep(0.,.09,b));A*=1.-.28*exp(-pow((b-.13)/.03,2.))*(1.-smoothstep(.09,.13,k));
 }else if(!pano&&!tira)A=max(A-.0045,0.);
 if(pano&&!gl_FrontFacing)A=reves;
 vec3 M=N;float hueco=0.,hebra=0.,surco=0.,hilo=0.;
 if(pano||tira){
  float alto=uv.y*2.;vec2 c=tira?vec2(uv.x*54.,alto):gira?uv.yx*cm.yx:uv*cm;vec2 cx=dFdx(c),cy=dFdy(c);float px=max(length(cx),length(cy)),pp=pano&&cerco.w<-.5?9.:px;
  vec3 dx=dFdx(pos)*100.,dy=dFdy(pos)*100.;float h=relieve(c,pp),hx=relieve(c+cx,pp)-h,hy=relieve(c+cy,pp)-h;
  vec4 ce=cerco;if(corto&&costado<ancho+.5)ce.x=9.;                         // la tira tapa la costura del costado
  vec4 ax=dFdx(ce),ay=dFdy(ce),bx=dFdx(paso),by=dFdy(paso);if(corto&&abs(costado-ancho-.5)<.5){ax.x=ay.x=0.;}
  if(tira)surco=.42*raya(alto,.12,px);
  if(corto&&costado<ancho+1.){                                             // la tira cosida: un escalón, el borde aplastado y un pespunte de cada lado
   float d=costado-ancho,ex=dFdx(costado),ey=dFdy(costado);
   #define TIRA(q) (.05*(1.-smoothstep(-.05,.09,q))-.03*raya(q+.2,.07,px)-.03*raya(q-.05,.1,px))
   float o=TIRA(d);hx+=TIRA(d+ex)-o;hy+=TIRA(d+ey)-o;vec3 p=puntada(d+.2,uv.y*52.,px,1.);surco=max(.42*raya(d-.05,.11,px),.42*p.y);hilo=p.x;vec3 k=A+vec3(.006,.0065,.008);A=mix(A,A*.80+.023*k/max(k.r,max(k.g,k.b)),p.x*.85);
  }
  if(pano&&min(ce.x,min(ce.y-paso.w,ce.z))<3.5){
   vec3 fijo=1.-smoothstep(1.25,1.8,sqrt(bx.xyz*bx.xyz+by.xyz*by.xyz)/max(length(vec2(length(dx),length(dy)))*.72,1e-4));
   float o=cosido(ce,paso,px,fijo);hx+=cosido(ce+ax,paso+bx,px,fijo)-o;hy+=cosido(ce+ay,paso+by,px,fijo)-o;
   vec3 p=vec3(0.);if(ce.w>1.5)p+=puntada(ce.x-.3,paso.x,px,fijo.x);if(ce.y<paso.w+.5)p+=puntada(ce.y-paso.w+.14,paso.y,px,fijo.y)+puntada(ce.y-paso.w+.62,paso.y+.15,px,fijo.y);p+=puntada(ce.z-.26,paso.z,px,fijo.z);p=min(p,1.);
   surco=max(surco,max(.50*raya(ce.x,.12,px),max(.50*raya(ce.z,.13,px),max(.20*raya(ce.y-paso.w-.09,.13,px),max(.48*p.y,.24*p.z)))));
   hilo=max(hilo,min(p.x*1.4,1.));vec3 k=A+vec3(.006,.0065,.008);A=mix(A,A*.80+.023*k/max(k.r,max(k.g,k.b)),p.x*.85);
  }
  vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);M=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2));if(!(dot(M,M)>.5))M=N;
  float lej=1.-smoothstep(.35,1.1,px/.3);
  hebra=(ru(c*vec2(7.,4.2))-.5)*lej+(ru(c*vec2(2.6,1.7)+31.)-.5)*.42+(ru(c*vec2(1.05,.8)+77.)-.5)*.22;
  hueco=pano&&cerco.w<-.5?.16:mix(.16,poro(c)*(1.-hilo),cerca(px));
 }
 M=normalize(vec3(M.xy*1.32,M.z));
 vec3 hacia=foco-pos;float d2=dot(hacia,hacia);vec3 L=hacia/sqrt(d2);
 float cae=clamp(pow(dot(foco,foco)/d2,.8),.5,1.9),libre=directa(N),nl=dot(M,L),clave=max((nl+.27)/1.27,0.)*mix(.5,1.,libre)*cae;
 if(relleno>0.&&modo!=2)clave=mix(clave,max(clave,max((dot(M,vec3(-.40,.42,.814))+.27)/1.27,0.)*1.02),relleno);                     // en pleno golpe la prenda le da la espalda a la luz: una segunda luz de frente la mantiene clara
 float ex=pow(clamp(occlusion,0.,1.),1.3),cielo=.215*(.80+.20*M.y)*(.3+.7*ex),claro=dot(A,vec3(.3,.6,.1));
 vec3 col=A*(cielo+.99*clave*(.25+.75*ex)*vec3(.985,1.,1.012))*(1.+hebra*.16*(1.-.62*smoothstep(.15,.7,claro)))*(1.-.42*hueco)*(1.-surco);
 float borde=pow(1.-clamp(N.z,0.,1.),2.6),arriba=pow(max(dot(M,normalize(L+vec3(0.,.35,0.))),0.),2.);
 col+=(pano||tira?1.:.5)*ex*vec3(.95,.98,1.02)*(.0003+.0075*arriba*clave+.0045*borde*(.35+.65*clave))*(1.-.5*hueco);
 if(modo==2){vec3 H=normalize(L+vec3(0.,0.,1.)),R=reflect(vec3(0.,0.,-1.),N);float sp=pow(max(dot(N,H),0.),filo),fr=.04+.96*pow(1.-clamp(N.z,0.,1.),5.),caja=smoothstep(.25,.7,R.y)*smoothstep(-.9,.1,-R.x+.2)*smoothstep(1.,.75,R.y);col+=brillo*(sp*.55*libre+fr*(.10+.75*caja)+.035*caja);}
 else if(modo>5){if(modo==6&&!gl_FrontFacing)col*=.6;}else if(!gl_FrontFacing&&!tira)col*=.42;col*=sombra;
 float hi=max(col.r,max(col.g,col.b));col*=hombro(hi)/max(hi,1e-5);
 frag=vec4(pow(max(col,0.),vec3(.454545))+grano(gl_FragCoord.xy)/190.,1.);
}`;
let gl,P={},lug=new Map(),duras={},V,vacio,tex=[],buf,mapa,marcasT;const filas=26,mallas=()=>V.mallas;
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)),tono=c=>c.map((v,i)=>[.006,.007,.009][i]+.94*v**2.2),OSCURO=[.07,.075,.085];
const delReves=h=>{const c=tono(h),m=Math.min(...c),k=Math.min(1,Math.max(0,(m-.3)/.4));return OSCURO.map((o,i)=>(o+c[i]*.45)*(1-k)+(c[i]*.8+.04)*k)};
function armar(v,f){
 const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));gl.attachShader(p,a)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
const u=(p,n)=>{let m=lug.get(p);if(!m)lug.set(p,m=new Map());if(!m.has(n))m.set(n,gl.getUniformLocation(p,n));return m.get(n)};
/* ---------- los datos */
async function abrir(b64){
 const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);
 return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
}
async function tabla([c,b64],Tipo,por=1){                       // diferencias con el renglón anterior, columna por columna
 const B=await abrir(b64),t=B.length/2,n=t/c,o=new Tipo(t);let i=0;for(let k=0;k<c;k++){let v=0;for(let j=k;j<t;j+=c,i++){const z=B[i]|B[t+i]<<8;v+=(z>>>1)^-(z&1);o[j]=v*por}}return o
}
// la prenda: sus mallas y la tela quieta
async function prenda(texto){
 const R=JSON.parse(texto),d=R.find(r=>r.que==='tela'),{n}=d,o={n,q:d.q,etiqueta:d.etiqueta,marco:d.marco,radio:d.radio,mallas:[]};
 o.Q=await tabla(d.tablas.Q,Float32Array);o.T=await tabla(d.tablas.T,Uint16Array);o.E=await tabla(d.tablas.E,Uint16Array);o.x=new Float32Array(3*n);o.No=new Float32Array(3*n);o.hu=new Float32Array(n);o.h2=new Float32Array(n);o.gr=new Float32Array(n);for(const v of o.E)o.gr[v]++;
 for(const r of R)if(r!==d)o.mallas.push(await malla(r));
 const {L,R:Re,U}=o.marco;o.ejes=[Re[0],U[0],L[0],Re[1],U[1],L[1],Re[2],U[2],L[2]];o.foco=L.map(v=>v*1.3);return o
}
// el movimiento de esa prenda: dónde está cada punto en cada cuadro
async function movimiento(texto,n){
 const d=JSON.parse(texto)[0],{N}=d,B=await abrir(d.X),t=B.length/2,X=new Int16Array(t),a=new Int32Array(n),w=new Int32Array(n);let i=0;
 if(t!==3*N*n)throw Error('La tela y el movimiento no coinciden');
 for(let e=0;e<3;e++)for(let f=0;f<N;f++)for(let p=0,o=3*f*n+e;p<n;p++,i++,o+=3){const z=B[i]|B[t+i]<<8,r=(z>>>1)^-(z&1);if(!f)a[p]=r;else a[p]+=w[p]=f===1?r:w[p]+r;X[o]=a[p]}
 d.X=X;return d
}
const usar=(p,m)=>V={...p,...m};
const bufer=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
async function malla(d){
 const T=d.tablas,v=gl.createVertexArray(),L={e:await tabla(T.e,Int16Array),nl:await tabla(T.nl,Int16Array,16),u:await tabla(T.u,Int16Array,2),luz:await tabla(T.luz,Uint8Array),h:await tabla(T.h,Int8Array),tri:await tabla(T.tri,Uint16Array),bar:await tabla(T.bar,Uint16Array,64),I:await tabla(T.I,Uint16Array),o:T.obra?await tabla(T.obra,Int16Array):null};
 gl.bindVertexArray(v);const un=(at,a,n,t,nor,paso=0,de=0)=>{gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,n,t,nor,paso,de)};
 bufer(gl.ARRAY_BUFFER,L.e);un(0,0,3,gl.SHORT,true);bufer(gl.ARRAY_BUFFER,L.nl);un(1,0,2,gl.SHORT,true);bufer(gl.ARRAY_BUFFER,L.u);un(2,0,2,gl.SHORT,true);bufer(gl.ARRAY_BUFFER,L.luz);un(3,0,1,gl.UNSIGNED_BYTE,true);bufer(gl.ARRAY_BUFFER,L.h);un(4,0,1,gl.BYTE,true);
 bufer(gl.ARRAY_BUFFER,L.tri);gl.enableVertexAttribArray(5);gl.vertexAttribIPointer(5,3,gl.UNSIGNED_SHORT,0,0);bufer(gl.ARRAY_BUFFER,L.bar);un(6,0,2,gl.UNSIGNED_SHORT,true);
 if(L.o){bufer(gl.ARRAY_BUFFER,L.o);un(8,0,4,gl.SHORT,false,16,0);un(9,0,4,gl.SHORT,false,16,8)}
 bufer(gl.ELEMENT_ARRAY_BUFFER,L.I);gl.bindVertexArray(null);return{v,k:d.k,que:d.que,j:d.j,m:d.m,adentro:d.adentro,obra:!!L.o,sh:d.que.startsWith('Short')}
}
async function dura(d){
 const T=d.tablas,p=await tabla(T.p,Float32Array,1/50000),n=await tabla(T.n,Float32Array,16/32000),q=await tabla(T.u,Float32Array,1/10000),I=await tabla(T.I,Uint16Array),D=new Float32Array(8*d.n),E=36,W=28*E,A=1536*E/44|0;
 for(let i=0;i<d.n;i++){D.set(p.subarray(3*i,3*i+3),8*i);D.set(n.subarray(3*i,3*i+3),8*i+3);let x=q[2*i];if(d.que==='pala')x=x>1.5?(W+3+(x-2)*(A-W-6))/A:x*W/A;D[8*i+6]=x;D[8*i+7]=q[2*i+1]}
 const v=gl.createVertexArray();gl.bindVertexArray(v);bufer(gl.ARRAY_BUFFER,D);for(const [l,c,o] of [[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,32,o)}bufer(gl.ELEMENT_ARRAY_BUFFER,I);gl.bindVertexArray(null);return{v,k:d.k}
}
// la paleta y la pelota de pádel vienen modeladas; la pelota de fútbol y las mancuernas se arman acá
const solido=(D,I)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);bufer(gl.ARRAY_BUFFER,new Float32Array(D));for(const [l,c,o] of [[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,32,o)}bufer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I));gl.bindVertexArray(null);return{v,k:I.length}};
function balon(){
 const P=64,Q=32,D=[],I=[];for(let j=0;j<=Q;j++)for(let i=0;i<=P;i++){const t=j/Q*Math.PI,f=i/P*2*Math.PI,s=Math.sin(t),n=[s*Math.cos(f),s*Math.sin(f),Math.cos(t)];D.push(...n.map(x=>.109*x),...n,i/P,1-j/Q)}
 for(let j=0;j<Q;j++)for(let i=0;i<P;i++){const a=j*(P+1)+i,b=a+P+1;I.push(a,b,a+1,a+1,b,b+1)}
 // treinta y dos gajos: doce negros de cinco lados y veinte blancos de seis, con la costura hundida
 const W=768,H=384,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),M=g.createImageData(W,H),A=M.data,o=(1+Math.sqrt(5))/2,un=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cinco=[],seis=[];
 for(const s of [1,-1])for(const r of [o,-o])for(const e of [0,1,2]){const v=[0,0,0];v[e]=0;v[(e+1)%3]=s;v[(e+2)%3]=r;cinco.push(un(v))}
 const lado=2/Math.hypot(1,o);for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)for(let d=b+1;d<12;d++){const q=(x,y)=>Math.abs(Math.hypot(...cinco[x].map((v,e)=>v-cinco[y][e]))-lado)<.01;if(q(a,b)&&q(b,d)&&q(a,d))seis.push(un(cinco[a].map((v,e)=>v+cinco[b][e]+cinco[d][e])))}
 for(let v=0;v<H;v++){const t=(v+.5)/H*Math.PI,s=Math.sin(t),z=Math.cos(t);for(let h=0;h<W;h++){const f=(h+.5)/W*2*Math.PI,x=s*Math.cos(f),y=s*Math.sin(f);let a=9,b=9,n=false;for(const p of cinco){const d=p[0]*x+p[1]*y+p[2]*z;if(d>.1){const r=2.32744/d;if(r<a){b=a;a=r;n=true}else if(r<b)b=r}}for(const p of seis){const d=p[0]*x+p[1]*y+p[2]*z;if(d>.1){const r=2.26728/d;if(r<a){b=a;a=r;n=false}else if(r<b)b=r}}
  const k=Math.min(1,Math.max(0,(b-a-.012)/.05)),i=4*(v*W+h),w=n?[24,25,28]:[238,238,235];for(let e=0;e<3;e++)A[i+e]=w[e]*(.45+.55*k)*(n?1:.9+.1*k);A[i+3]=255}}
 g.putImageData(M,0,0);return{...solido(D,I),t:deImagen(c),brillo:.42,filo:46}
}
function mancuerna(){
 const D=[],I=[],COL=[.125,.375,.625,.875],cara=(ps,n,col)=>{const b=D.length/8;for(const [i,p] of ps.entries())D.push(...p.map(x=>x/100),...(Array.isArray(n[0])?n[i]:n),COL[col],.5);for(let i=1;i<ps.length-1;i++)I.push(b,b+i,b+i+1)},pt=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
 // perfil a lo largo, en cm: [x, radio, color]. Los pesos, de seis caras; el mango, redondo y con una panza
 const torno=(L,lados,plano)=>{for(let j=0;j<L.length-1;j++){const [x0,r0,c]=L[j],[x1,r1]=L[j+1],nx=(r0-r1)/Math.hypot(x1-x0,r1-r0)*Math.sign(1),nr=(x1-x0)/Math.hypot(x1-x0,r1-r0);for(let i=0;i<lados;i++){const a=(i+.5*0)/lados*2*Math.PI,b=(i+1)/lados*2*Math.PI,m=(a+b)/2,q=w=>[nx,nr*Math.cos(w),nr*Math.sin(w)];if(r0<.001&&r1<.001)continue;const ps=[pt(x0,r0,a),pt(x1,r1,a),pt(x1,r1,b),pt(x0,r0,b)];cara(ps,plano?q(m):[q(a),q(a),q(b),q(b)],c)}}};
 for(const s of [1,-1]){const L=[[6.3,0,0],[6.3,5.2,0],[7.2,6.2,0],[13.2,6.2,0],[14.2,5.1,0],[14.2,3.9,2],[14.35,3.7,2],[14.35,2.1,0],[14.2,1.9,0],[14.2,0,0]].map(([x,r,c])=>[s*x,r,c]);torno(s>0?L:L.reverse().map((p,i,Q)=>[p[0],p[1],(Q[i+1]||p)[2]]),6,true)}
 torno([[-6.4,1.35,1],[-4.6,1.35,1],[-3,1.62,1],[0,1.78,1],[3,1.62,1],[4.6,1.35,1],[6.4,1.35,1]],22,false);
 const c=document.createElement('canvas');c.width=64;c.height=16;const g=c.getContext('2d');['#1b1c1f','#b4b7bb','#ff0000','#e8e8e8'].forEach((h,i)=>{g.fillStyle=h;g.fillRect(16*i,0,16,16)});return{...solido(D,I),t:deImagen(c),brillo:.5,filo:30,tinte:true}
}
// lo que lleva cada deporte en el aire, una sola vez
async function traerCosas(k,texto){
 if(k==='padel'&&!duras.pala){const R=JSON.parse(texto);for(const r of R)duras[r.que]={...await dura(r),t:deImagen(r.que==='pala'?dibujarPaleta():dibujarPelota()),brillo:r.que==='pala'?1:.12,filo:70,tinte:r.que==='pala'}}
 if(k==='futbol'&&!duras.balon)duras.balon=balon();if(k==='gym'&&!duras.mancuerna)duras.mancuerna=mancuerna()
}
/* ---------- texturas */
const anis=t=>{const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
const orlas=(min,mag=gl.LINEAR)=>{for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,min],[gl.TEXTURE_MAG_FILTER,mag],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
function deImagen(im){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);orlas(gl.LINEAR_MIPMAP_LINEAR);return anis(t)}
function dibujarPaleta(){                                      // sin marca. Lo rojo es lo que toma el color de cada diseño
 const color='#ff0000',E=36,W=28*E,A=1536*E/44|0,c=document.createElement('canvas');c.width=A;c.height=46*E;const g=c.getContext('2d'),X=z=>(z+14)*E,Y=y=>(46-y)*E;g.fillStyle='#111';g.fillRect(0,0,A,46*E);
 g.save();g.beginPath();g.rect(0,0,W,46*E);g.clip();const zig=(y,al,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(X(-14),Y(y+14));g.lineTo(X(0),Y(y));g.lineTo(X(14),Y(y+14));g.lineTo(X(14),Y(y+14-al));g.lineTo(X(0),Y(y-al));g.lineTo(X(-14),Y(y+14-al));g.fill()};
 zig(24.5,16,color);zig(26.6,1.1,'#d0d0d0');zig(11.6,.7,'#d0d0d0');
 for(let f=-6;f<=6;f++)for(let i=-6;i<=6;i++){const z=i*2.15+(f&1?1.075:0),y=31.6+f*1.95;if(Math.hypot(z/8.9,(y-32.2)/10)>1)continue;const r=.56*E,G=g.createRadialGradient(X(z),Y(y)-r*.25,r*.2,X(z),Y(y),r);G.addColorStop(0,'#020202');G.addColorStop(.8,'#070707');G.addColorStop(1,'#2b2b2b');g.fillStyle=G;g.beginPath();g.arc(X(z),Y(y),r,0,7);g.fill()}
 g.restore();g.save();g.beginPath();g.rect(W,0,A-W,46*E);g.clip();g.fillStyle='#ececec';g.fillRect(W,0,A,46*E);g.lineWidth=4;
 for(let y=-6;y<22;y+=2.1)for(const [d,col] of [[0,'rgba(60,60,60,.42)'],[5,'rgba(255,255,255,.9)']]){g.strokeStyle=col;g.beginPath();g.moveTo(W,Y(y)+d);g.lineTo(A,Y(y+2.1)+d);g.stroke()}
 g.fillStyle=color;g.fillRect(W,Y(1),A,60);g.fillStyle='#111';g.fillRect(W,Y(16),A,3.1*E);g.restore();return c
}
function dibujarPelota(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#c9e02a';g.fillRect(0,0,512,256);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'rgba(255,255,190,.16)':'rgba(70,90,0,.14)';g.fillRect(r()*512,r()*256,2,2)}
 g.strokeStyle='#f6f7ee';g.lineWidth=7;g.beginPath();for(let i=0;i<=200;i++)g.lineTo(512*i/200,128+62*Math.sin(4*i/200*Math.PI));g.stroke();return c
}
// ims: las manchas del diseño, en orden. Quedan en un canal cada una: cuerpo a la izquierda del archivo, manga a la derecha
const FW=1120,FH=1540,SW=523,SH=900,AN=FW+8+SW;
function vestir(ims){
 const D={mas:ims.length>4,t:[]},fb=gl.createFramebuffer();gl.useProgram(P.copiar);gl.bindVertexArray(vacio);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u(P.copiar,'de'),0);
 const hacer=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h);orlas(gl.LINEAR_MIPMAP_LINEAR);anis();return t},cuerpo=[hacer(FW,FH)],manga=[hacer(SW,SH)];if(D.mas){cuerpo.push(hacer(FW,FH));manga.push(hacer(SW,SH))}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);for(const L of [cuerpo,manga])for(const t of L){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 ims.forEach((im,k)=>{const s=gl.createTexture(),q=k>>2,c=k&3;gl.bindTexture(gl.TEXTURE_2D,s);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);orlas(gl.LINEAR);gl.colorMask(c===0,c===1,c===2,c===3);
  for(const [t,w,h,z] of [[cuerpo[q],FW,FH,[0,0,FW/AN,1]],[manga[q],SW,SH,[(FW+8)/AN,1-SH/FH,SW/AN,SH/FH]]]){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);gl.uniform4f(u(P.copiar,'zona'),...z);gl.drawArrays(gl.TRIANGLES,0,3)}gl.deleteTexture(s)});
 gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);for(const t of [...cuerpo,...manga]){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D)}
 D.cuerpo=cuerpo;D.manga=manga;return D
}
const soltar=D=>[...D.cuerpo,...D.manga].forEach(t=>gl.deleteTexture(t));
/* ---------- arrancar */
function empezar(canvas,marcas){
 gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('sin WebGL 2');
 P.tela=armar(COMUN+ALOJO,TELA);P.luz=armar(COMUN+ALUZ,NADA);P.duro=armar(DURO+ALOJO,TELA);P.luzDura=armar(DURO+ALUZ,NADA);P.pared=armar(PLANO,PARED);P.borrar=armar(PLANO,BORRAR);P.copiar=armar(PLANO,COPIAR);
 vacio=gl.createVertexArray();buf=new Float32Array(256*filas*8);tex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,256,2*filas);orlas(gl.NEAREST,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);
 marcasT=deImagen(marcas);
 const lienzo=(n,prof)=>{const f=gl.createFramebuffer(),t=gl.createTexture();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);orlas(prof?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let z=null;
  if(prof){z=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,z);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);orlas(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0)}return{f,t,z,n}};
 mapa=[lienzo(1024,true),lienzo(384),lienzo(384)];gl.depthFunc(gl.LEQUAL)
}
/* ---------- la tela en un momento: entre cuadro y cuadro sigue una curva */
// k: de 0, la pose del golpe, a 1, la quieta. vuelta: cuánto la giró quien mira, sobre su propio eje
function acomodar(k,vuelta){
 const {x,n,q,Q}=V,{cf,c0,R,eje:[a,b,c],ang}=V.quieta,t=ang*k,s=Math.sin(t),o=1-Math.cos(t),G=[1-o*(b*b+c*c),o*a*b-s*c,o*a*c+s*b,o*a*b+s*c,1-o*(a*a+c*c),o*b*c-s*a,o*a*c-s*b,o*b*c+s*a,1-o*(a*a+b*b)],por=(A,B,tr)=>{const O=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let v=0;for(let e=0;e<3;e++)v+=A[3*i+e]*(tr?B[3*j+e]:B[3*e+j]);O.push(v)}return O},cv=Math.cos(vuelta),sv=Math.sin(vuelta),K=por([cv,-sv,0,sv,cv,0,0,0,1],por(R,G)),M=por(K,R,true),j=1-k;
 for(let i=0;i<3*n;i+=3){const u=x[i]-cf[0],v=x[i+1]-cf[1],w=x[i+2]-cf[2],d=Q[i]*q-c0[0],e=Q[i+1]*q-c0[1],f=Q[i+2]*q-c0[2];for(let r=0;r<3;r++)x[i+r]=cf[r]+j*(M[3*r]*u+M[3*r+1]*v+M[3*r+2]*w)+k*(K[3*r]*d+K[3*r+1]*e+K[3*r+2]*f)}
}
function ubicarTela(p,k,vuelta){
 const {X,N,n,q,x,No,hu,h2,gr,T,E}=V,f=Math.floor(p),w=p-f,en=i=>3*n*Math.max(0,Math.min(N-1,i)),a=en(f-1),b=en(f),c=en(f+1),d=en(f+2),w2=w*w,w3=w2*w,A=q*(-.5*w3+w2-.5*w),B=q*(1.5*w3-2.5*w2+1),C=q*(-1.5*w3+2*w2+.5*w),D=q*(.5*w3-.5*w2);
 for(let i=0;i<3*n;i++)x[i]=A*X[a+i]+B*X[b+i]+C*X[c+i]+D*X[d+i];
 if(k>0)acomodar(k,vuelta);
 No.fill(0);hu.fill(0);
 for(let t=0;t<T.length;t+=3){const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],vx=x[c]-x[a],vy=x[c+1]-x[a+1],vz=x[c+2]-x[a+2],px=uy*vz-uz*vy,py=uz*vx-ux*vz,pz=ux*vy-uy*vx;No[a]+=px;No[a+1]+=py;No[a+2]+=pz;No[b]+=px;No[b+1]+=py;No[b+2]+=pz;No[c]+=px;No[c+1]+=py;No[c+2]+=pz}
 for(let k=0;k<3*n;k+=3){const l=1/(Math.sqrt(No[k]*No[k]+No[k+1]*No[k+1]+No[k+2]*No[k+2])||1);No[k]*=l;No[k+1]*=l;No[k+2]*=l}
 for(let e=0;e<E.length;e+=2){const i=E[e],j=E[e+1],a=3*i,b=3*j,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=1/(Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-6);hu[i]+=(dx*No[a]+dy*No[a+1]+dz*No[a+2])*l;hu[j]-=(dx*No[b]+dy*No[b+1]+dz*No[b+2])*l}
 for(let i=0;i<n;i++)hu[i]/=gr[i];
 for(let r=0;r<3;r++){h2.fill(0);for(let e=0;e<E.length;e+=2){h2[E[e]]+=hu[E[e+1]];h2[E[e+1]]+=hu[E[e]]}for(let i=0;i<n;i++)hu[i]=.4*hu[i]+.6*h2[i]/gr[i]}
 const F=filas*1024;for(let i=0;i<n;i++){const a=4*i,b=3*i;buf[a]=x[b]*.01;buf[a+1]=x[b+1]*.01;buf[a+2]=x[b+2]*.01;buf[a+3]=hu[i];buf[F+a]=No[b];buf[F+a+1]=No[b+1];buf[F+a+2]=No[b+2]}
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,2*filas,gl.RGBA,gl.FLOAT,buf);gl.activeTexture(gl.TEXTURE0)
}
const lugar=new Float32Array(12);
function deCosa(k,p){                                          // el lugar de la paleta o la pelota: se mezclan los ejes y se vuelven a poner derechos
 const i=Math.floor(p),w=p-i,A=V.cosas[k][i],B=V.cosas[k][Math.min(i+1,V.N-1)],o=lugar;if(!A||!B)return null;for(let e=0;e<12;e++)o[e]=A[e]+(B[e]-A[e])*w;
 const c=j=>[o[j],o[3+j],o[6+j]],un=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},x=un(c(0)),y0=c(1),d=x[0]*y0[0]+x[1]*y0[1]+x[2]*y0[2],y=un(y0.map((v,e)=>v-d*x[e])),z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
 for(let e=0;e<3;e++){o[3*e]=x[e];o[3*e+1]=y[e];o[3*e+2]=z[e]}return o
}
// dónde va cada logo, en la textura de su pieza (x, y desde abajo, ancho, alto) y en el dibujo de los logos
const LOGOS={'iso':[0.02344, 0.42773, 0.35156, 0.54102],'nom':[0.02344, 0.0332, 0.95312, 0.33008],0:[0.29441, 0.72519, 0.09719, 0.04961, 0.01758, 0.41602, 0.36328, 0.56445],1:[0.41511, 0.91275, 0.16979, 0.0231, 0.01758, 0.02148, 0.96484, 0.35352],11:[0.30034, 0.09953, 0.06731, 0.07095, 0.01758, 0.41602, 0.36328, 0.56445]};
/* D: diseño vestido. K: colores {c:[…], cuello, tira, logo}, cada uno [r,g,b]. p: momento. tam, px, py: encuadre */
const claridad=p=>{if(Visor.claro!=null)return Visor.claro;const C=V.luz,i=Math.max(0,Math.min(C.length-2,Math.floor(p))),w=Math.min(1,p-i);return C[i]+(C[i+1]-C[i])*w};
function dibujar(w,h,D,K,p,tam,panx,pany,conShort,k=0,vuelta=0){
 ubicarTela(p,k,vuelta);const g=V.giro,i=Math.floor(p),giro=(g[i]+(g[Math.min(i+1,V.N-1)]-g[i])*(p-i))*Math.PI/180,sx=2*tam/w,sy=2*tam/h,cosas=(k<.7?Object.keys(V.cosas):[]).filter(c=>duras[c.replace(/\d/,'')]).map(c=>[c.replace(/\d/,''),deCosa(c,p)&&Float32Array.from(lugar)]).filter(c=>c[1]),ps=mallas().filter(m=>conShort||!m.sh);for(const c of cosas)c[1][11]-=260*k*k;                          // al acomodarse, la paleta se cae de cuadro
 
 // desde la luz: sombra propia y sobre la pared
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,mapa[0].f);gl.viewport(0,0,1024,1024);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const poner=q=>{gl.useProgram(q);gl.uniform2f(u(q,'a'),giro,0);gl.uniformMatrix3fv(u(q,'marco'),false,V.ejes);gl.uniform1f(u(q,'radio'),V.radio)},enTela=q=>{gl.uniform1i(u(q,'ahora'),4);gl.uniform1i(u(q,'filas'),filas)},enCosa=(q,o)=>{gl.uniformMatrix3fv(u(q,'gira3'),true,o.subarray(0,9));gl.uniform3f(u(q,'va3'),o[9]*.01,o[10]*.01,o[11]*.01)};
 poner(P.luz);enTela(P.luz);for(const m of ps){if(m.adentro||m.m===7||m.m===9)continue;gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.k,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(false);gl.disable(gl.DEPTH_TEST);poner(P.luzDura);for(const [k,o] of cosas){                         // la paleta y la pelota hacen sombra en la pared, no en la prenda: la tapaban en pleno golpe
  enCosa(P.luzDura,o);gl.bindVertexArray(duras[k].v);gl.drawElements(gl.TRIANGLES,duras[k].k,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.useProgram(P.borrar);gl.bindVertexArray(vacio);gl.uniform1i(u(P.borrar,'de'),0);gl.bindTexture(gl.TEXTURE_2D,mapa[0].t);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform2f(u(P.borrar,'ancho'),.07/(2*V.radio),.20/(2*V.radio));
 for(const [d,o,x,y] of [[mapa[0],mapa[1],1,0],[mapa[1],mapa[2],0,1]]){gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.n,o.n);gl.bindTexture(gl.TEXTURE_2D,d.t);gl.uniform2f(u(P.borrar,'paso'),x,y);gl.drawArrays(gl.TRIANGLES,0,3)}
 // la escena
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P.pared);gl.bindTexture(gl.TEXTURE_2D,mapa[2].t);gl.uniform1i(u(P.pared,'sombra'),0);gl.uniform2f(u(P.pared,'scale'),sx,sy);gl.uniform2f(u(P.pared,'pan'),panx,pany);gl.uniformMatrix3fv(u(P.pared,'marco'),false,V.ejes);gl.uniform1f(u(P.pared,'radio'),V.radio);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mapa[0].z);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,(D.cuerpo[1]||marcasT));gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,marcasT);gl.activeTexture(gl.TEXTURE0);
 for(const q of [P.tela,P.duro]){
  poner(q);gl.uniform2f(u(q,'scale'),sx,sy);gl.uniform2f(u(q,'pan'),panx,pany);gl.uniform3f(u(q,'foco'),...V.foco);gl.uniform1i(u(q,'art'),0);gl.uniform1i(u(q,'mapa'),1);gl.uniform1i(u(q,'art2'),2);gl.uniform1i(u(q,'marcas'),3);
  if(q===P.duro){gl.uniform1i(u(q,'modo'),2);for(const [k,o] of cosas){enCosa(q,o);const d=duras[k];gl.bindTexture(gl.TEXTURE_2D,d.t);gl.uniform3f(u(q,'tinte'),...(d.tinte?K.tira:[-1,-1,-1]));gl.uniform1f(u(q,'brillo'),d.brillo);gl.uniform1f(u(q,'filo'),d.filo);gl.bindVertexArray(duras[k].v);gl.drawElements(gl.TRIANGLES,duras[k].k,gl.UNSIGNED_SHORT,0)}continue}
  enTela(q);gl.uniform1f(u(q,'relleno'),claridad(p));gl.uniform1f(u(q,'ancho'),1.5);gl.uniform4f(u(q,'isoDe'),...LOGOS.iso);gl.uniform4f(u(q,'nomDe'),...LOGOS.nom);gl.uniform1i(u(q,'masCol'),D.mas?1:0);
  const remera=new Float32Array(18),corto=new Float32Array(18);for(let k=0;k<6;k++)remera.set(K.c[k]||[0,0,0],3*k);corto.set([.043,.043,.047]);const rev=delReves(K.fondo||K.c[0]);
  for(const m of ps){
   const pano=m.m===1,sh=m.sh,modo=pano?sh?3:1:m.m===5?5:m.que==='etiqueta'?6:m.que==='tapacostura'?7:0,L=pano&&LOGOS[m.adentro?'':m.j];gl.uniform1i(u(q,'modo'),modo);
   if(!m.obra){gl.vertexAttrib4f(8,5000,5000,5000,m.adentro?-50:0);gl.vertexAttrib4f(9,0,0,0,100)}
   if(pano){gl.uniform3fv(u(q,'color'),sh?corto:remera);gl.uniform1i(u(q,'copia'),m.j===1?1:0);gl.uniform1f(u(q,'puno'),m.j===2?.8538:9);gl.uniform3f(u(q,'tinte'),...(sh?K.tira:K.cuello));gl.uniform3f(u(q,'reves'),...(sh?OSCURO:rev));gl.uniform1i(u(q,'gira'),m.j===2?1:0);gl.uniform2f(u(q,'cm'),...(sh?[66,52]:m.j===2?[26.16,45]:[56,77]));
    if(!sh){gl.bindTexture(gl.TEXTURE_2D,m.j===2?D.manga[0]:D.cuerpo[0]);if(D.mas){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,m.j===2?D.manga[1]:D.cuerpo[1]);gl.activeTexture(gl.TEXTURE0)}}}
   const lo=L||[9,9,.1,.1,0,0,.01,.01];gl.uniform4f(u(q,'logoEn'),...lo.slice(0,4));gl.uniform4f(u(q,'logoDe'),...lo.slice(4));gl.uniform4f(u(q,'etiqueta'),...(modo===1&&m.j===0&&!m.adentro?V.etiqueta:[0,0,0,0]));gl.uniform3f(u(q,'logoCol'),...(sh?[.96,.96,.96]:m.j===1&&K.logo2||K.logo));
   gl.uniform3f(u(q,'tone'),...(m.m===5?tono(K.cuello):tono([.043,.043,.047]).map(v=>v*(/cinto/.test(m.que)?.85:.5))));gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.k,gl.UNSIGNED_SHORT,0)
  }
 }
 gl.bindVertexArray(null)
}
// de los colores de la lista a los del dibujo
const colores=c=>({c:c.c.map(lin),cuello:lin(c.cuello),tira:lin(c.tira),logo:lin(c.logo)});
return{colores,empezar,prenda,movimiento,usar,traerCosas,claro:null,vestir,soltar,dibujar,lin,perdido:()=>!gl||gl.isContextLost()}
})();
