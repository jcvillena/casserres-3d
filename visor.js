'use strict';
(async()=>{
const $=i=>document.getElementById(i),T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const espera=()=>new Promise(r=>setTimeout(r,20));
const fallo=t=>{$('carga').hidden=false;$('pt').textContent=t;$('pr').hidden=true};
if(!window.THREE)return fallo('No s\'ha pogut carregar el motor 3D. Comprova la connexió i torna a obrir la pàgina.');
let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){return fallo('Aquest navegador no té activat WebGL, que cal per veure el poble en 3D.')}

// ---------- carga con progreso real ----------
const FICH={terreno:['terreno.json',906e3],edificios:['edificios.json',482e3],calles:['calles.json',410e3],zonas:['zonas.json',496e3],near:['orto2.jpg',1185e3],orto:['orto1.jpg',1865e3],mid:['mid.jpg',1000e3],far:['far.jpg',283e3],pedra1:['pedra1.jpg',220e3],pedra2:['pedra2.jpg',90e3],lloses:['lloses.jpg',200e3],banderes:['banderes.jpg',35e3]},D={},img={};
let leido=0;const total=Object.values(FICH).reduce((s,f)=>s+f[1],0);
try{await Promise.all(Object.entries(FICH).map(async([k,[f]])=>{
  const r=await fetch(f+'?v=30');if(!r.ok)throw Error(f);const tr=[];
  if(r.body){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;tr.push(value);leido+=value.length;$('pr').value=Math.min(.8,leido/total*.8);$('pt').textContent=`Carregant el poble, ${(leido/1e6).toFixed(1).replace('.',',')} MB`}}else tr.push(await r.arrayBuffer());
  const b=new Blob(tr,{type:f.endsWith('jpg')?'image/jpeg':'application/json'});
  if(f.endsWith('jpg')){const i=new Image();i.src=URL.createObjectURL(b);await i.decode();img[k]=i}else D[k]=JSON.parse(await b.text());
}))}catch(e){return fallo('No s\'han pogut carregar les dades del poble. Torna a obrir la pàgina.')}
const fase=async(t,v)=>{$('pt').textContent=t;$('pr').value=v;await espera()};

// ---------- escena ----------
const tactil=matchMedia('(pointer:coarse)').matches,flojo=tactil||(navigator.deviceMemory||8)<4;
const cap={px0:Math.min(R.capabilities.maxTextureSize,flojo?3072:4096),px1:Math.min(R.capabilities.maxTextureSize,flojo?2048:4096),aniso:Math.min(8,R.capabilities.getMaxAnisotropy())};
const E=new T.Scene(),cam=new T.PerspectiveCamera(50,1,1,120000);cam.rotation.order='YXZ';
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;
Mundo.prepara(D.terreno);Mundo.orto=img.orto;Mundo.orto2=img.near;Mundo.pxOrto=flojo?3072:4096;
await fase('Pintant el terreny i els carrers',.84);const terra=Mundo.terreno(D,img,cap);E.add(terra);
await fase('Aixecant els edificis',.9);Mundo.carrer.prepara(D);Mundo.arranja.edificis(D);const cases3d=Mundo.edificios(D);E.add(cases3d);E.add(Mundo.carrer.malla(img,cap),Mundo.parc.malla(img,cap,terra.children[0].material,D.terreno.levels[0].half));
await fase('Plantant els boscos',.95);const bosque=Mundo.arboles(flojo?.55:1);E.add(bosque,Mundo.alzina(flojo),Mundo.vegetacio(D,flojo),Mundo.vegetacio(D,flojo,[...Mundo.ROT.plantes,...Mundo.carrer.plantes]),Mundo.voreres(cap),Mundo.pont.malla());
let arr3d=Mundo.arranja.arbres(D,flojo,bosque);E.add(arr3d);
E.fog=new T.FogExp2(0xffffff,2.9e-5);
const sol=new T.DirectionalLight(0xffffff,3),cieloL=new T.HemisphereLight(0xffffff,0x8a7a60,1);sol.castShadow=true;sol.shadow.mapSize.setScalar(flojo?2048:4096);sol.shadow.normalBias=.35;sol.shadow.bias=-.0004;E.add(sol,sol.target,cieloL);
const uC={cen:{value:new T.Color()},hor:{value:new T.Color()},hal:{value:new T.Color()},sol:{value:V(0,1,0)},n:{value:0}};
const cielo=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({uniforms:uC,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.)).xyww;}',
fragmentShader:`varying vec3 d;uniform vec3 cen,hor,hal,sol;uniform float n;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,normalize(sol)),0.);vec3 c=mix(hor,cen,1.-pow(1.-y,3.2));c+=hal*(pow(s,6.)*.35*(1.-y)+pow(s,90.)*.4);c+=vec3(1.,.95,.85)*smoothstep(.99975,.9999,s)*4.*(1.-n);
vec3 g=floor(v*190.);float e=h(g);c+=vec3(.9)*step(.9975,e)*n*smoothstep(.03,.3,y)*(1.-smoothstep(.1,.45,length(fract(v*190.)-.5)));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));cielo.frustumCulled=false;cielo.renderOrder=-1;E.add(cielo);
// farolas cada ~28 m en calles del pueblo
{const p=[];for(const r of D.calles)if(/residential|living|pedestrian|tertiary/.test(r.c)&&r.n){let resto=10,l=0;for(let i=0;i<r.p.length-2;i+=2){const a=[r.p[i]/10,r.p[i+1]/10],b=[r.p[i+2]/10,r.p[i+3]/10],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(resto<L){const t=resto/L,x=lerp(a[0],b[0],t),n=lerp(a[1],b[1],t),s=(l++%2?1:-1)*(Mundo.ANCHO[r.c]/2+.3);if(Math.abs(x+30)<900&&Math.abs(n)<520&&!(r.n==='Carrer Major'&&Mundo.carrer.dins(x,n))){const X=x-(b[1]-a[1])/L*s,N=n+(b[0]-a[0])/L*s;p.push(X,Mundo.suelo(X,N)+4.2,-N)}resto+=28}resto-=L}}
p.push(...Mundo.carrer.faroles);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.12,'#ffd9a0');q.addColorStop(.35,'#ff9a3c50');q.addColorStop(1,'#ff800000');x.fillStyle=q;x.fillRect(0,0,64,64);
var farolas=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),size:9,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffc27a,fog:false}));E.add(farolas)}

// ---------- sol y hora (17 de junio, UTC+2) ----------
let hora=19;const dirSol=V(0,1,0);
const mez=(o,tabla,e)=>{let i=0;while(i<tabla.length-2&&e>tabla[i+1][0])i++;const[a,b]=[tabla[i],tabla[i+1]],t=clamp((e-a[0])/(b[0]-a[0]),0,1);return o.set(a[1]).lerp(new T.Color(b[1]),t)};
function ponHora(h){hora=h;const la=42.013*Math.PI/180,de=23.38*Math.PI/180,H=(h-2+1.8435/15-12-.01)*15*Math.PI/180;
  const se=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(H),e=Math.asin(se),es=-Math.cos(de)*Math.sin(H),no=Math.cos(la)*Math.sin(de)-Math.sin(la)*Math.cos(de)*Math.cos(H),g=e*180/Math.PI;
  uC.sol.value.set(es,se,-no);const n=1-T.MathUtils.smoothstep(g,-9,1);uC.n.value=n;Mundo.uNoche.value=n;Mundo.carrer.nit(n);Mundo.parc.nit(n);Mundo.alzinaNit(n);Mundo.vegNit(n);Mundo.vorNit(n);
  mez(uC.cen.value,[[-12,'#050a1c'],[-4,'#1c2b57'],[4,'#3f66a4'],[20,'#3573c4'],[60,'#2b6ac2']],g);mez(uC.hor.value,[[-12,'#0d1530'],[-5,'#5b4a6b'],[1,'#e79a6b'],[10,'#e3cdb2'],[25,'#bcd3e6'],[60,'#b5d0e8']],g);mez(uC.hal.value,[[-12,'#000000'],[-5,'#8a3c30'],[2,'#ff9a50'],[15,'#ffd9a0'],[50,'#ffffff']],g);
  E.fog.color.copy(uC.hor.value);
  if(g>-1){dirSol.set(es,Math.max(se,.03),-no).normalize();mez(sol.color,[[-1,'#ff6a30'],[4,'#ffa066'],[14,'#ffd7a6'],[35,'#fff3e0'],[60,'#ffffff']],g);sol.intensity=3.3*T.MathUtils.smoothstep(g,-1,9)+.001}
  else{dirSol.set(-.45,.75,.45).normalize();sol.color.set('#8fa8e8');sol.intensity=.9*T.MathUtils.smoothstep(-g,1,7)}
  mez(cieloL.color,[[-12,'#3a4c86'],[-3,'#7a7fae'],[5,'#c5cbe0'],[25,'#d6e6fa']],g);mez(cieloL.groundColor,[[-12,'#1b1d2c'],[0,'#54443c'],[15,'#94805f']],g);cieloL.intensity=1.5;
  R.toneMappingExposure=lerp(lerp(.94,.74,T.MathUtils.smoothstep(g,20,55)),1.2,n);farolas.visible=n>.25;farolas.material.opacity=n;
  $('hr').value=h;const m=Math.round((h%1)*60);$('ht').textContent=String(h|0).padStart(2,'0')+':'+String(m).padStart(2,'0');sombra=true;sucio()}

// ---------- índices para calles y colisiones ----------
const CEL=30,ind=new Map(),cel=(x,n)=>Math.floor(x/CEL)*100003+Math.floor(n/CEL);
for(const b of D.edificios)for(let i=Math.floor(b.x0/CEL);i<=Math.floor(b.x1/CEL);i++)for(let j=Math.floor(b.n0/CEL);j<=Math.floor(b.n1/CEL);j++){const k=i*100003+j;(ind.get(k)||ind.set(k,[]).get(k)).push(b)}
const edif=(x,n)=>(ind.get(cel(x,n))||[]).find(b=>x>=b.x0&&x<=b.x1&&n>=b.n0&&n<=b.n1&&Mundo.dentroP(b.P,x,n));
const RAD=[[.35,0],[-.35,0],[0,.35],[0,-.35]],choca=(x,n)=>Mundo.parc.mur(x,n)||modo==='pie'&&Mundo.pont.pila(x,n,w.y)||RAD.some(o=>edif(x+o[0],n+o[1]));
const seg=[];for(const r of D.calles)if(r.c[0]!=='~')for(let i=0;i<r.p.length-2;i+=2)seg.push([r.p[i]/10,r.p[i+1]/10,r.p[i+2]/10,r.p[i+3]/10,r]);
function calle(x,n,f,mx){let m=mx,o=null;for(const s of seg){if(Math.min(s[0],s[2])-m>x||Math.max(s[0],s[2])+m<x||Math.min(s[1],s[3])-m>n||Math.max(s[1],s[3])+m<n||!f(s[4]))continue;const a=s[2]-s[0],b=s[3]-s[1],t=clamp(((x-s[0])*a+(n-s[1])*b)/(a*a+b*b||1),0,1),X=s[0]+a*t,N=s[1]+b*t,d=Math.hypot(x-X,n-N);if(d<m){m=d;o={x:X,n:N,d,r:s[4],az:Math.atan2(a,b)}}}return o}

// ---------- lugares ----------
// [nombre, este, norte, qué es, distancia, rumbo de la cámara en grados]
const LUG=[['Mare de Déu dels Àngels',-99,99,'Església parroquial',130,75],['Plaça de Santa Maria',-150,62,'Plaça',150,20],["Plaça de l'Ajuntament",-198,140,'Plaça',75,-40,"Avui es diu plaça de l'U d'Octubre de 2017."],['Plaça de la Creu',-125,135.7,'Plaça',60,10,"La creu és de ferro, sobre un pilar de pedra. Al peu hi ha inscripcions: Missió 1965, Salitons 1773, Casserres i Restaurada 1971."],["Ermita de l'Antiguitat",53,281,'Ermita',130,330],['Cementiri',76,300,'Cementiri',200,350],['Parc dels Avets',-172,287,'Parc',90,165],['Escola Princesa Làscaris',-90,-77,'Escola',200,20],['Pavelló municipal',-95,-140,'Pavelló',200,20],['Camp de futbol',-942,-5,'Camp de futbol',300,60],['Les Tres Creus',-150,435,'Indret',220,340],['Sant Pau de Casserres',-68,1626,'Església romànica, segle XII',150,330],["Pont d'accés",101,1018,'Pont de la carretera',330,-20,"Uns 380 metres de llarg i nou pilars, a més de 45 metres d'alçada sobre la vall."],['Alzina dels Colls',-738,-881,'Arbre monumental',75,-68,"Alzina de 16,5 m d'alçada, amb una capçada de 28,6 m de diàmetre i 3,80 m de volt de canó."],['El Guixaró',3577,-1813,'Colònia tèxtil',650,30],['Gironella',3233,2306,'Poble veí',1100,20]];
for(const l of LUG){const b=D.edificios.find(b=>b.n&&(b.n===l[0]||l[0].includes('Antiguitat')&&b.n.includes('Antiguitat')));if(b){l[1]=b.torre?b.torre[0]:b.cx;l[2]=b.torre?b.torre[1]:b.cn;l.b=b}}
const VIS=[['Tot el poble','Vista general des del sud',()=>aire(-60,20,900,8,62)],['El poble i els Pirineus','Amb el relleu real al fons',()=>aire(-120,330,1050,-12,80)],['Nucli antic','Els carrers més antics, des de l\'aire',()=>aire(-110,140,260,-30,58)],['Passeig pel Carrer Major','A peu, amb les façanes fetes a partir de fotos',()=>pie(-181.6,187.6,-.36)],["Passeig per la Plaça de l'Ajuntament",'A peu, segons fotos de la plaça',()=>pie(-206.5,127.5,.45)],['Passeig per la Plaça de la Creu','A peu, segons fotos de la plaça',()=>pie(-125.8,125,-.03)],['Entrada al Parc dels Avets','A peu, segons una foto del parc',()=>pie(-180.4,309.2,2.845)],['Camí de l\'Alzina dels Colls','A peu, des del lloc d\'una foto',()=>pie(-705.5,-895.3,-1.13)],['Passeig per la Plaça de Santa Maria','A peu, segons fotos de la plaça',()=>pie(-151.3,58.3,.55)]];
const etq=[...LUG.map(l=>({t:l[0],p:V(l[1],(l.b?l.b.ytop:Mundo.suelo(l[1],l[2])+(l[6]?17:6))+1,-l[2]),max:l[4]>600?9000:3200,min:0}))];
for(const[t,lo,la,h]of[['Pedraforca',1.7028,42.2397,2506]]){const x=(lo-1.8435)*D.terreno.k[0],n=(la-42.013)*D.terreno.k[1];etq.push({t:t+', 2.506 m',p:V(x,h-600-(x*x+n*n)/1.464e7+30,-n),max:90000,min:15000})}
for(const e of etq){e.el=document.createElement('span');e.el.textContent=e.t;$('rot').append(e.el)}
const calles=new Map();for(const r of D.calles)if(r.n&&r.c[0]!=='~'){const m=(r.p.length/4|0)*2,x=r.p[m]/10,n=r.p[m+1]/10,c=calles.get(r.n),d=Math.hypot(x+60,n-20);if(!c||d<c.d)calles.set(r.n,{x,n,d})}
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function lista(){const q=llano($('busca').value.trim()),o=[];
  for(const[t,s,f]of VIS)o.push([t,s,f]);for(const l of LUG)o.push([l[0],l[3],()=>{aire(l[1],l[2],l[4],l[5],62);ficha(l[0],l[6]||l[3]+(l.b?'. '+describe(l.b):''))}]);
  for(const b of D.edificios)if(q&&b.n&&!LUG.some(l=>l.b===b))o.push([b.n,'Edifici',()=>{aire(b.cx,b.cn,150,0,58);ficha(b.n,describe(b))}]);
  if(q)for(const[t,c]of[...calles].sort((a,b)=>a[1].d-b[1].d))o.push([t,c.d<1000?'Carrer de Casserres':'Via dels voltants',()=>pie(c.x,c.n)]);
  const r=o.filter(e=>llano(e[0]).includes(q)).slice(0,40);$('res').replaceChildren(...(r.length?r.map(([t,s,f])=>{const b=document.createElement('button'),m=document.createElement('small');b.textContent=t;m.textContent=s;b.append(m);b.onclick=()=>{if(innerWidth<900)abre(false);f()};return b}):[Object.assign(document.createElement('p'),{textContent:'No hi ha cap carrer ni cap lloc amb aquest nom.'})]))}
const abre=v=>{$('lista').hidden=!v;$('blug').setAttribute('aria-expanded',v);if(v){$('ayuda').hidden=true;lista();if(innerWidth<900)$('info').hidden=true}};
$('blug').onclick=()=>abre($('lista').hidden);$('busca').oninput=lista;
const describe=b=>{const a=Math.round(b.area).toLocaleString('ca-ES'),h=b.h.toFixed(0);return(b.f?`${b.f} ${b.f===1?'planta':'plantes'}, uns ${h} m d\'alçada`:b.e==='medida'?`Uns ${h} m d\'alçada`:`Alçada estimada: ${h} m`)+`. ${a} m² de planta. Dada de ${b.s}.`};
const ficha=(t,p)=>{$('it').textContent=t;$('ip').textContent=p;$('info').hidden=false};
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>{b.parentNode.hidden=true;if(marca)marca.visible=false;sucio()});
$('bfue').onclick=()=>{$('fuentes').hidden=!$('fuentes').hidden;abre(false)};
{const e=D.edificios,n=e.length,p=e.filter(b=>b.e==='plantas').length,m=e.filter(b=>b.e==='medida').length;$('cuenta').textContent=`Dels ${n.toLocaleString('ca-ES')} edificis, ${p.toLocaleString('ca-ES')} tenen el nombre de plantes i ${m.toLocaleString('ca-ES')} una alçada publicada. En els altres ${(n-p-m).toLocaleString('ca-ES')} l\'alçada és estimada.`}

// ---------- cámara ----------
let modo='aire',sombra=true,pend=true,anim=null;const sucio=()=>{pend=true};
const o={x:-60,n:20,d:900,az:.14,po:1.08},w={x:0,y:0,n:0,yaw:0,pit:0}; // az: rumbo hacia el que mira
const poseAire=()=>{const s=Math.sin(o.po),y=Mundo.suelo(o.x,o.n)+3,p=V(o.x-Math.sin(o.az)*s*o.d,y+Math.cos(o.po)*o.d,-(o.n-Math.cos(o.az)*s*o.d));p.y=Math.max(p.y,Mundo.suelo(p.x,-p.z)+4);const h=Math.hypot(o.x-p.x,-o.n-p.z);return{p,yaw:o.az,pit:Math.atan2(y-p.y,h),f:45}};
const posePie=()=>({p:V(w.x,w.y,-w.n),yaw:w.yaw,pit:w.pit,f:innerWidth<innerHeight?72:64});
const pose=()=>modo==='aire'?poseAire():posePie();let act=null;
function pon(p){act=p;cam.position.copy(p.p);cam.rotation.set(p.pit,-p.yaw,0);cam.fov=p.f*(modo==='aire'&&innerWidth<innerHeight?1.25:1);const al=Math.min(p.p.y-Mundo.suelo(p.p.x,-p.p.z),Mundo.pont.dins(p.p.x,-p.p.z,40)?4:1e9);cam.near=clamp(al*.05,.15,20);cam.updateProjectionMatrix()}
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
function viaja(){const a=act;if(!a||calma){pon(pose());sombra=true;return sucio()}const b=pose(),D=a.p.distanceTo(b.p);let dy=(b.yaw-a.yaw)%(2*Math.PI);if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI;anim={a,b,dy,t:0,T:clamp(.7+Math.log10(1+D)*.55,.7,2.8),alto:D>400?Math.min(D*.12,300):0};sucio()}
function setModo(m){modo=m;for(const[i,k]of[['maire','aire'],['mpie','pie'],['mdron','dron']])$(i).setAttribute('aria-pressed',m===k);document.body.classList.toggle('pie',m!=='aire');$('stick').hidden=!(tactil&&m!=='aire');
  $('ayuda').textContent=tactil?{aire:'Un dit mou, dos dits giren i apropen. Toca un edifici per veure\'n les dades.',pie:'Camina amb el cercle. Arrossega a la resta de la pantalla per mirar.',dron:'Vola amb el cercle cap on miris. Arrossega per girar la vista.'}[m]:{aire:'Arrossega per moure\'t, amb el botó dret gires i amb la roda t\'apropes. Fes clic en un edifici per veure\'n les dades.',pie:'Camina amb les fletxes o WASD i arrossega per mirar. Amb Maj vas més de pressa.',dron:'Vola amb WASD cap on miris. E puja i Q baixa. Amb Maj vas més de pressa.'}[m];
  $('ayuda').hidden=false;clearTimeout(setModo.t);setModo.t=setTimeout(()=>$('ayuda').hidden=true,6500);if(m==='aire')$('placa').hidden=true}
function aire(x,n,d,az,po){Object.assign(o,{x,n,d:d*(innerWidth<innerHeight?1.15:1),az:az*Math.PI/180,po:po*Math.PI/180});if(modo!=='aire')setModo('aire');viaja()}
function pie(x,n,yaw){const c=calle(x,n,r=>!/motorway/.test(r.c),600);if(c){x=c.x;n=c.n}
  for(let r=0;choca(x,n)&&r<40;r+=.5){const a=r*2.4;if(!choca(x+Math.cos(a)*r,n+Math.sin(a)*r)){x+=Math.cos(a)*r;n+=Math.sin(a)*r;break}}
  if(yaw===undefined&&c)yaw=c.az;w.x=x;w.n=n;w.y=Mundo.pont.peu(x,n,1e9)+1.65;w.yaw=yaw||0;w.pit=.04;setModo('pie');marca.visible=false;$('info').hidden=true;viaja()}
$('maire').onclick=()=>{if(modo!=='aire'){const f=modo==='dron'?120:0;Object.assign(o,{x:w.x+Math.sin(w.yaw)*f,n:w.n+Math.cos(w.yaw)*f,d:260,az:w.yaw,po:1.02});setModo('aire');viaja()}};
$('mpie').onclick=()=>{if(modo==='aire')pie(o.x,o.n);else if(modo==='dron')pie(w.x,w.n,w.yaw)};
$('mdron').onclick=()=>{if(modo==='dron')return;if(modo==='aire'){const p=act.p;Object.assign(w,{x:p.x,y:p.y,n:-p.z,yaw:act.yaw,pit:act.pit})}else{w.y+=25;w.pit=-.25}setModo('dron');viaja()};
$('norte').onclick=()=>{if(modo==='aire')o.az=0;else w.yaw=0;viaja()};
$('hr').oninput=e=>ponHora(+e.target.value);

// edificio marcado
const marca=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x2f6bff,depthTest:false,transparent:true}));marca.visible=false;marca.renderOrder=5;E.add(marca);
function toca(px,py){if(visor.editor&&visor.editor.actiu)return visor.editor.toca(px,py); // recorre el rayo hasta el primer edificio
  const r=new T.Raycaster();r.setFromCamera(new T.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),cam);const p=r.ray.origin.clone(),d=r.ray.direction;
  for(let t=0;t<6000;){const x=p.x+d.x*t,y=p.y+d.y*t,n=-(p.z+d.z*t),g=Mundo.suelo(x,n);if(y<g)break;const h=y-g;if(h<40){const b=edif(x,n);if(b&&y<b.ytop){const P=[];b.P.forEach((a,i)=>{const c=b.P[(i+1)%b.P.length];for(const y of[b.base,b.y1])P.push(a[0],y,-a[1],c[0],y,-c[1]);P.push(a[0],b.base,-a[1],a[0],b.y1,-a[1])});marca.geometry.dispose();marca.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3));marca.geometry.computeBoundingSphere();marca.visible=true;
      const c=calle(b.cx,b.cn,r=>r.n,45),k={industrial:'Nau industrial',church:'Església',religious:'Edifici religiós',farm:'Masia',farm_auxiliary:'Edifici agrícola',cowshed:'Granja',nichos:'Cementiri'}[b.c]||'Edifici';ficha(b.n||(c?`${k}, ${c.r.n}`:k),describe(b));if(innerWidth<900)abre(false);sucio();return}t+=.6}else t+=Math.max(.6,(h-38)*.7)}
  marca.visible=false;$('info').hidden=true;sucio()}

// ---------- gestos ----------
const C=$('c'),pt=new Map();let mov=0;
const mira=(dx,dy)=>{const k=(tactil?.0042:.003);w.yaw+=dx*k*-1;w.pit=clamp(w.pit+dy*k,-1.4,1.4)};
const mueve=(dx,dy)=>{const k=2*o.d*Math.tan(cam.fov*Math.PI/360)/innerHeight,s=Math.sin(o.az),c=Math.cos(o.az),f=dy*k/Math.max(.35,Math.cos(o.po));o.x=clamp(o.x-dx*k*c+f*s,-4500,4500);o.n=clamp(o.n+dx*k*s+f*c,-4500,4500)};
const gira=(dx,dy)=>{o.az-=dx*.005;o.po=clamp(o.po-dy*.004,.02,1.5)};
const zoom=f=>{o.d=clamp(o.d*f,25,9000)};
C.addEventListener('pointerdown',e=>{C.setPointerCapture(e.pointerId);C.focus({preventScroll:true});pt.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pt.size===1)mov=0;if(anim){anim=null;if(modo==='aire')pon(pose())}});
C.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;mov+=Math.abs(dx)+Math.abs(dy);
  if(modo!=='aire')mira(dx,dy);else if(pt.size===2){const q=[...pt].find(a=>a[0]!==e.pointerId)[1],a=[p.x-q.x,p.y-q.y],b=[e.clientX-q.x,e.clientY-q.y],la=Math.hypot(...a),lb=Math.hypot(...b);if(la>10&&lb>10)zoom(la/lb);let g=Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]);if(g>3.14)g-=6.283;if(g<-3.14)g+=6.283;o.az-=g;o.po=clamp(o.po-dy*.0025,.02,1.5)}
  else if(e.buttons&2||e.ctrlKey||e.shiftKey)gira(dx,dy);else mueve(dx,dy);
  p.x=e.clientX;p.y=e.clientY;if(!anim)pon(pose());sombra=true;sucio()});
const fin=e=>{if(pt.delete(e.pointerId)&&e.type==='pointerup'&&!pt.size&&mov<9&&e.button!==2)toca(e.clientX,e.clientY)};C.addEventListener('pointerup',fin);C.addEventListener('pointercancel',fin);C.addEventListener('contextmenu',e=>e.preventDefault());
C.addEventListener('wheel',e=>{e.preventDefault();if(modo!=='aire')return;anim=null;zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0012));pon(pose());sombra=true;sucio()},{passive:false});
const tec={};addEventListener('keydown',e=>{if(e.target.matches('input'))return;tec[e.code]=1;if(/^Arrow/.test(e.code))e.preventDefault();if(e.code==='Escape'){$('fuentes').hidden=true;abre(false)}sucio()});addEventListener('keyup',e=>delete tec[e.code]);addEventListener('blur',()=>{for(const k in tec)delete tec[k]});
const st=[0,0],S=$('stick'),pal=S.firstElementChild;let sid=null;const stp=e=>{const r=S.getBoundingClientRect();let x=(e.clientX-r.left-58)/46,y=(e.clientY-r.top-58)/46;const l=Math.max(1,Math.hypot(x,y));st[0]=x/l;st[1]=-y/l;pal.style.transform=`translate(${st[0]*36}px,${-st[1]*36}px)`;sucio()};
S.addEventListener('pointerdown',e=>{sid=e.pointerId;S.setPointerCapture(sid);stp(e)});S.addEventListener('pointermove',e=>{if(e.pointerId===sid)stp(e)});for(const k of['pointerup','pointercancel'])S.addEventListener(k,()=>{sid=null;st[0]=st[1]=0;pal.style.transform=''});
function paso(dt){let f=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0)+st[1],l=(tec.KeyD?1:0)-(tec.KeyA?1:0)+st[0],g=(tec.ArrowRight?1:0)-(tec.ArrowLeft?1:0),v=(tec.KeyE?1:0)-(tec.KeyQ?1:0);const ra=tec.ShiftLeft||tec.ShiftRight;
  if(!f&&!l&&!g&&!v)return false;
  if(modo==='aire'){const k=o.d*dt*.8*(ra?2:1),s=Math.sin(o.az),c=Math.cos(o.az);l+=g;o.x=clamp(o.x+(s*f+c*l)*k,-4500,4500);o.n=clamp(o.n+(c*f-s*l)*k,-4500,4500);return true}
  w.yaw+=g*dt*1.6;const s=Math.sin(w.yaw),c=Math.cos(w.yaw);
  if(modo==='dron'){const k=dt*(ra?90:30),h=Math.cos(w.pit);w.x=clamp(w.x+(s*f*h+c*l)*k,-8000,8000);w.n=clamp(w.n+(c*f*h-s*l)*k,-8000,8000);w.y=Math.max(Mundo.suelo(w.x,w.n)+2,Math.min(3000,w.y+(Math.sin(w.pit)*f+v)*k));return true}
  const k=dt*(ra?13:5.5),dx=(s*f+c*l)*k,dn=(c*f-s*l)*k,N=Math.max(1,Math.ceil(Math.hypot(dx,dn)/.25)),ya=choca(w.x,w.n);for(let i=0;i<N;i++){if(ya||!choca(w.x+dx/N,w.n))w.x=clamp(w.x+dx/N,-8000,8000);if(ya||!choca(w.x,w.n+dn/N))w.n=clamp(w.n+dn/N,-8000,8000)}
  Mundo.pont.limita(w);const y=Mundo.pont.peu(w.x,w.n,w.y)+1.65;w.y=lerp(w.y,y,Math.min(1,dt*10));return true}

// ---------- dibujo ----------
function tam(){const W=innerWidth,H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,flojo?1.6:2));R.setSize(W,H,false);cam.aspect=W/H;if(act)pon(anim?act:pose());sucio()}addEventListener('resize',tam);
const uS=V(1e9,0,0);let uL=0;
function sombras(){const p=act.p,alto=Math.max(2,p.y-Mundo.suelo(p.x,-p.z)),r=modo==='aire'?clamp(o.d*1.05,110,2600):clamp(alto*4,130,1800);
  const c=modo==='aire'?V(o.x,0,-o.n):V(p.x+Math.sin(act.yaw)*r*.6,0,p.z-Math.cos(act.yaw)*r*.6);c.y=Mundo.suelo(c.x,-c.z);
  if(!sombra&&c.distanceTo(uS)<r*.12&&Math.abs(r-uL)<r*.1)return;uS.copy(c);uL=r;const s=sol.shadow.camera;s.left=s.bottom=-r;s.right=s.top=r;s.near=10;s.far=r*2+3000;s.updateProjectionMatrix();sol.target.position.copy(c);sol.position.copy(c).addScaledVector(dirSol,r+1200);sol.target.updateMatrixWorld();sol.shadow.normalBias=clamp(r/900,.12,1.6);R.shadowMap.needsUpdate=true;sombra=false}
const q=V();function rotulos(){const pie=modo==='pie',W=innerWidth,H=innerHeight,puestos=[];for(const e of etq){const d=act.p.distanceTo(e.p);q.copy(e.p).project(cam);let v=q.z<1&&Math.abs(q.x)<1.05&&q.y<1-150/innerHeight&&q.y>-1&&d<e.max&&d>e.min&&!(pie&&d>90&&d<15000)&&!(modo==='aire'&&o.d>1700&&e.max<9000);
  const x=(q.x+1)*W/2,y=(1-q.y)*H/2;if(v&&puestos.some(p=>Math.abs(p[0]-x)<(p[2]+e.t.length)*4.6&&Math.abs(p[1]-y)<20))v=false;if(v&&d>15000){for(let i=1;i<60;i++){const t=i/60,X=lerp(act.p.x,e.p.x,t*t),Z=lerp(act.p.z,e.p.z,t*t);if(Mundo.suelo(X,-Z)>lerp(act.p.y,e.p.y,t*t)+15){v=false;break}}}
  e.el.style.display=v?'':'none';if(v){puestos.push([x,y,e.t.length]);e.el.style.transform=`translate(${x}px,${y}px) translateY(-100%)`}}
  $('aguja').setAttribute('transform',`rotate(${-act.yaw*180/Math.PI})`);
  if(modo==='pie'&&!anim){const c=calle(w.x,w.n,r=>r.n,14);$('placa').hidden=!c;if(c)$('placa').textContent=c.r.n}else $('placa').hidden=true}
let ant=0,lod=0,fps=0,nf=0;
function cuadro(t){const dt=Math.min(.05,(t-ant)/1000);ant=t;
  if(anim){anim.t+=dt/anim.T;const k=clamp(anim.t,0,1),s=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,{a,b}=anim,p=a.p.clone().lerp(b.p,s);p.y+=Math.sin(Math.PI*s)*anim.alto;p.y=Math.max(p.y,Mundo.suelo(p.x,-p.z)+1.6);pon({p,yaw:a.yaw+anim.dy*s,pit:lerp(a.pit,b.pit,s),f:lerp(a.f,b.f,s)});if(k>=1){anim=null;pon(pose());sombra=true}pend=true}
  else if(paso(dt)){pon(pose());pend=true}
  if(pend){pend=false;dibuja();
    if(dt<.05&&dt>.001){fps+=dt;if(++nf===40){if(fps/nf>.034&&R.getPixelRatio()>1){R.setPixelRatio(Math.max(1,R.getPixelRatio()*.8));R.setSize(innerWidth,innerHeight,false);pend=true}fps=nf=0}}}
  requestAnimationFrame(cuadro)}
function dibuja(){Mundo.alzinaLod(act.p);bosque.userData.lod(act.p,flojo?260:480);sombras();cielo.position.copy(act.p);cam.updateMatrixWorld();R.render(E,cam);rotulos()}
// per a l'editor: torna a dibuixar els arbres canviats o el grup d'una casa
const llenca=o=>{o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material!==Mundo.matEd){if(m.material.map)m.material.map.dispose();m.material.dispose()}if(m.customDepthMaterial)m.customDepthMaterial.dispose()})};
const refesArbres=()=>{const v=arr3d;arr3d=Mundo.arranja.arbres(D,flojo,bosque);E.add(arr3d);E.remove(v);llenca(v);sombra=true;sucio()};
const refesCasa=b=>{const v=cases3d.children.find(m=>m.name===b.lot),g=Mundo.edificios(D,b.lot),m=g.children[0];if(m){cases3d.add(m);cases3d.remove(v);llenca(v)}sombra=true;sucio()};
window.visor={get rumb(){return act?act.yaw:0},get modo(){return modo},posa(){if(!anim)pon(pose());sucio()},D,marca,etq,sucio,refesArbres,refesCasa,calle,calles,describe,pon,cam,E,T,bosque,aire,pie,ponHora,setModo,o,w,R,LUG,VIS,edif,choca,listo:()=>!anim,salta(){if(anim){anim=null;pon(pose());sombra=true}dibuja()},paso(d){paso(d);pon(pose())},tec};
ponHora(19);setModo('aire');o.d*=innerWidth<innerHeight?1.15:1;pon(pose());tam();lista();
await fase('Fet',1);dibuja();$('carga').hidden=true;
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();fallo('El navegador s\'ha quedat sense memòria gràfica. Torna a obrir la pàgina.')});
requestAnimationFrame(cuadro);
})();
