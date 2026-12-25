'use strict';
// Construye el mundo: relieve, suelo pintado, edificios y árboles.
// Unidades en metros. x = este, z = -norte, y = altitud - Y0.
const Mundo={};
(()=>{
const T=THREE,Y0=600;
const b64i16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let L=[];

// ---------- relieve ----------
function muestra(l,x,n){ // x este, n norte; misma triangulación que la malla
  const u=clamp((x+l.half)/l.step,0,l.n-1.0001),v=clamp((l.half-n)/l.step,0,l.n-1.0001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*l.n+i,h=l.a;
  const p=h[k],q=h[k+1],r=h[k+l.n],s=h[k+l.n+1];
  return a+b<=1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b);
}
Mundo.suelo=(x,n)=>{const m=Math.max(Math.abs(x),Math.abs(n));for(const l of L)if(m<l.half)return muestra(l,x,n);return 0};
Mundo.prepara=meta=>{
  L=meta.levels.map(l=>{const h=b64i16(l.h),a=new Float32Array(h.length);
    for(let j=0,k=0;j<l.n;j++)for(let i=0;i<l.n;i++,k++){const x=-l.half+i*l.step,z=-l.half+j*l.step;a[k]=h[k]/10-Y0-(x*x+z*z)/1.464e7}
    return{...l,a}});
  for(let q=L.length-2;q>=0;q--){const l=L[q],o=L[q+1],c=6; // los bordes encajan con el nivel exterior
    for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++){const d=Math.min(i,j,l.n-1-i,l.n-1-j);if(d<c){const k=j*l.n+i;l.a[k]=lerp(muestra(o,-l.half+i*l.step,l.half-j*l.step),l.a[k],d/c)}}}
  Mundo.arbolesXY=b64i16(meta.trees);Mundo.parc.terra(L,muestra);
};
function malla(l,dentro,mat){
  const n=l.n,P=new Float32Array(n*n*3),N=new Float32Array(n*n*3),U=new Float32Array(n*n*2),I=[];
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
    const g=(a,b)=>l.a[clamp(b,0,n-1)*n+clamp(a,0,n-1)];
    P[3*k]=-l.half+i*l.step;P[3*k+1]=l.a[k];P[3*k+2]=-l.half+j*l.step;
    const dx=(g(i-1,j)-g(i+1,j))/(2*l.step),dz=(g(i,j-1)-g(i,j+1))/(2*l.step),m=Math.hypot(dx,1,dz);
    N[3*k]=dx/m;N[3*k+1]=1/m;N[3*k+2]=dz/m;U[2*k]=i/(n-1);U[2*k+1]=1-j/(n-1);
    if(i<n-1&&j<n-1){const cx=Math.abs(P[3*k]+l.step/2),cz=Math.abs(P[3*k+2]+l.step/2);if(Math.max(cx,cz)>dentro)I.push(k,k+n,k+1,k+1,k+n,k+n+1)}
  }
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('uv',new T.BufferAttribute(U,2));G.setIndex(I);
  const M=new T.Mesh(G,mat);M.receiveShadow=true;return M;
}

// ---------- suelo pintado ----------
const ANCHO={motorway:11,secondary:8,tertiary:7,residential:6,living_street:5,unclassified:4.5,service:3.5,track:2.8,path:1.1,pedestrian:4,footway:1.8,steps:2,cycleway:2,unknown:3};
Mundo.ANCHO=ANCHO;
const URB={residential:1,living_street:1,pedestrian:1};
// ortofoto de l'ICGC: el poble (25 cm) i els voltants (2 m)
Mundo.ORTO=[-625,-375,375,250];const FIL='brightness(1.12) saturate(1.06)';
function pinta(img,imgHalf,half,px,D,nivel){
  const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),s=px/(2*half);
  g.imageSmoothingQuality='high';const r=half/imgHalf,w=img.width*r;
  g.filter=nivel<2?FIL:'brightness(1.14) saturate(.8)';g.drawImage(img,(img.width-w)/2,(img.height-w)/2,w,w,0,0,px,px);
  if(nivel===0){const[x0,n0,x1,n1]=Mundo.ORTO,k=px/(2*half);g.drawImage(Mundo.orto,(x0+half)*k,(half-n1)*k,(x1-x0)*k,(n1-n0)*k)}g.filter='none';
  g.setTransform(s,0,0,-s,px/2,px/2);g.lineJoin=g.lineCap='round';
  const cam=(p,cierra)=>{g.moveTo(p[0]/10,p[1]/10);for(let i=2;i<p.length;i+=2)g.lineTo(p[i]/10,p[i+1]/10);if(cierra)g.closePath()};
  const vis=p=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i]);e=Math.min(e,p[i+1]);f=Math.max(f,p[i+1])}const h=half*10;return a<h&&b>-h&&e<h&&f>-h};
  const zona=(z,col)=>{g.beginPath();cam(z.p,1);for(const h of z.i)cam(h,1);g.fillStyle=col;g.fill('evenodd')};
  const Z=D.zonas.filter(z=>vis(z.p)),R=D.calles.filter(r=>vis(r.p));
  if(nivel===2){
    const C={residential:'#b3a88fa8',industrial:'#aaa69c90',farmyard:'#b59f7c70',park:'#6f8f4b',garden:'#6d8d49',grass:'#7b9a52',village_green:'#7b9a52',school:'#b9ab95',cemetery:'#a9a897',playground:'#c9ab7c',allotments:'#6d7a4180',parking:'#77777a',works:'#a5a29a90'};
    for(const t of Object.keys(C))for(const z of Z)if(z.t===t)zona(z,C[t]);
    for(const z of Z)if(z.t==='plaza'||z.t==='pedestrian')zona(z,'#c4b49c');
  }
  for(const z of Z){if(nivel===2&&/water|pond|river|reservoir/.test(z.t))zona(z,'#40645f')}
  const VN=new Set((window.VORERES||{noms:[]}).noms),ambVor=r=>VN.has(r.n);
  const linea=(r,w,col)=>{g.beginPath();cam(r.p);g.lineWidth=w;g.strokeStyle=col;g.stroke()};
  for(const r of R)if(r.c[0]==='~'&&nivel===2)linea(r,1.6,'#4c6a5c');
  if(nivel===1){const a=Mundo.ALZINA,q=g.createRadialGradient(a.x,a.n,5,a.x,a.n,a.copa*.56);q.addColorStop(0,'#5a4531');q.addColorStop(.8,'#64503ae0');q.addColorStop(1,'#64503a00');g.fillStyle=q;g.fillRect(a.x-17,a.n-17,34,34)}
  const min=nivel===2?9:0;
  if(nivel===0){ // sombra de contacto bajo los edificios
    g.save();g.globalAlpha=.16;for(const w of[5,3,1.4]){g.beginPath();for(const b of D.edificios)if(vis(b.p))cam(b.p,1);g.lineWidth=w;g.strokeStyle='#2a2018';g.stroke()}g.restore();
    for(const r of R)if(URB[r.c]&&!ambVor(r))linea(r,ANCHO[r.c]+1.4,'#b9b2a6');
  }
  if(nivel===2){for(const r of R)if(/motorway|secondary|tertiary/.test(r.c))linea(r,min*1.3,'#a7a39a');return c}
  // a prop, els camins i les carreteres de fora ja es veuen a l'ortofoto; només es repinten els carrers del poble, sense cotxes ni ombres
  if(nivel===1){Mundo.pont.terra(g,c,half,px);return c}
  for(const a of (window.VORERES||{a:[]}).a){g.beginPath();cam(a,1);g.fillStyle='#737273';g.fill()}
  for(const r of R)if(/residential|living|pedestrian/.test(r.c))linea(r,ANCHO[r.c],r.c==='residential'?'#7c7b7c':'#a59a8b');
  for(const r of R)if(/motorway|secondary|tertiary/.test(r.c)){linea(r,ANCHO[r.c],'#68686c')}
  if(nivel===0){g.setLineDash([3,4]);const O=Mundo.ROT,prop=(x,n)=>Math.hypot(x/10-O.x,n/10-O.n)<O.r2+3;for(const r of R)if(/secondary|tertiary/.test(r.c)&&!prop(r.p[0],r.p[1])&&!prop(...r.p.slice(-2)))linea(r,.18,'#ffffffc0');g.setLineDash([]);
    g.strokeStyle=g.fillStyle='#68686c';g.lineWidth=O.r2-O.r1+.6;g.beginPath();g.arc(O.x,O.n,(O.r1+O.r2-.6)/2,0,7);g.stroke();for(const t of O.illes){g.beginPath();t.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.lineWidth=1;g.fill();g.stroke()}}
  // carrer del davant del bloc 330, on l'ortofoto té ombres i cotxes
  if(nivel===0){g.beginPath();[[-130,74],[-112,78],[-98,90],[-107,97],[-118,92],[-131,86]].forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fillStyle='#7d7c7c';g.fill()}
  // esplanada de l'ermita de l'Antiguitat
  if(nivel===0){g.beginPath();[[50.6,268],[52.7,270.2],[59.2,272.3],[63.4,267.7],[74.5,255.6],[63.8,242],[60.5,238],[53,240]].forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fillStyle='#7c7b7c';g.fill()}
  // les dues places asfaltades, per damunt dels carrers que les creuen
  if(nivel<2)for(const z of Z)if(/^Plaça de (Santa Maria|l'Ajuntament)/.test(z.n)){zona(z,'#7d7c7c');if(z.n.endsWith('Maria')){g.lineWidth=3.4;g.strokeStyle='#7d7c7c';g.stroke()}}
  for(const z of Z)if(z.t==='pitch'&&!(z.p[0]>-6250&&z.p[0]<3750&&z.p[1]>-3750&&z.p[1]<2500)){const q=[];for(let i=0;i<z.p.length;i+=2)q.push([z.p[i]/10,z.p[i+1]/10]);
    let a=0;for(let i=0;i<q.length;i++){const m=q[i],n=q[(i+1)%q.length];a+=m[0]*n[1]-n[0]*m[1]}a=Math.abs(a/2);
    zona(z,a>2500?'#587c42':'#5e7fa3');g.save();g.beginPath();cam(z.p,1);g.clip();g.lineWidth=.5;g.strokeStyle='#fff';
    if(q.length===4){const A=(p,o,t)=>[lerp(p[0],o[0],t),lerp(p[1],o[1],t)],l=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]),m=Math.hypot(q[1][0]-q[2][0],q[1][1]-q[2][1]);
      const P=(u,v)=>A(A(q[0],q[1],u),A(q[3],q[2],u),v),e=.03;g.beginPath();[[e,e],[1-e,e],[1-e,1-e],[e,1-e]].forEach((t,i)=>g[i?'lineTo':'moveTo'](...P(...t)));g.closePath();
      const c0=P(.5,.5);if(l>m){g.moveTo(...P(.5,e));g.lineTo(...P(.5,1-e))}else{g.moveTo(...P(e,.5));g.lineTo(...P(1-e,.5))}g.moveTo(c0[0]+Math.min(l,m)*.13,c0[1]);g.arc(c0[0],c0[1],Math.min(l,m)*.13,0,7);g.stroke()}
    g.restore()}
  return c;
}
const RUIDO=`float hh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
Mundo.RUIDO=RUIDO;
function matSuelo(cv,aniso){
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;
  t.onUpdate=()=>{cv.width=cv.height=1;t.onUpdate=null};
  const m=new T.MeshLambertMaterial({map:t});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vS;\n'+RUIDO).replace('#include <map_fragment>',`#include <map_fragment>
    float w=max(fwidth(vS.x),fwidth(vS.y));float d=1.;
    d+=(vn(vS*.35)-.5)*.16*(1.-smoothstep(.5,2.5,w));d+=(vn(vS*1.7)-.5)*.16*(1.-smoothstep(.1,.6,w));d+=(vn(vS*9.)-.5)*.2*(1.-smoothstep(.02,.1,w));
    diffuseColor.rgb*=d;`)};
  return m;
}
Mundo.terreno=(D,img,cap)=>{
  const G=new T.Group(),px=[cap.px0,cap.px1,2048];
  [img.near,img.near,img.mid].forEach((im,i)=>G.add(malla(L[i],i?L[i-1].half:0,matSuelo(pinta(im,[2250,2250,9000][i],L[i].half,px[i],D,i),cap.aniso))));
  const c=document.createElement('canvas');c.width=c.height=img.far.width;const g=c.getContext('2d');g.filter='brightness(1.14) saturate(.8)';g.drawImage(img.far,0,0);
  G.add(malla(L[3],L[2].half,matSuelo(c,4)));return G;
};

// ---------- edificios ----------
const PARED=['#e9dcc0','#e3cfa6','#d9b98a','#efe8da','#dcc7a8','#e6d3b8','#cfa57c','#f0e6cf','#d8c9b0','#e2bd98'],PIEDRA=['#b8a585','#a99877','#c0ad8c'],TEJA=['#a8603f','#b56a45','#9c5638','#b87a54','#a56a4c','#8f523a'],METAL=['#9fa5a6','#b4b1a8','#8b9698','#a97762'];
const TIPO={pared:0,teja:1,metal:2,llano:3,iglesia:4,nave:5,liso:6};
Mundo.uNoche={value:0};
function matEdificio(){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uN=Mundo.uNoche;s.uniforms.uO={value:texOrto()};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aW;attribute float aT;attribute vec2 aO;varying vec2 vO;varying vec4 vW;varying float vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;vT=aT;vO=aO;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vW;varying float vT;varying vec2 vO;uniform sampler2D uO;uniform float uN;vec3 luz=vec3(0.);\n'+RUIDO+`
float caja(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return q.x*q.y;}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
    {vec2 fw=max(fwidth(vW.xy),vec2(1e-4));vec3 c=diffuseColor.rgb;float cerca=1.-smoothstep(.03,.25,max(fw.x,fw.y));
    if(vT<.5||(vT>3.5&&vT<5.5)){ // muros: x = vanos, y = metros sobre la base
      float sd=floor(vW.w*256.+.5)/256.,plantas=floor(vW.z+.5);vec2 p=vec2(fract(vW.x),fract(vW.y/3.));float pi=floor(vW.y/3.),bi=floor(vW.x);vec2 w=vec2(fw.x,fw.y/3.)*.6;w=min(w,vec2(.3));
      float piedra=step(vT,.5)*step(1.001,sd);sd=fract(sd);
      if(piedra>.5||vT>3.5&&vT<4.5){vec2 q=vec2(vW.x*3.2/.55,vW.y/.32);q.x+=floor(q.y)*.5;vec2 f=fract(q);c*=mix(1.,(.82+.3*hh(floor(q)))*(.8+.2*caja(f,vec2(.05),vec2(.95),vec2(.06))),cerca);}
      else c*=1.+(vn(vW.xy*vec2(1.5,.7)+sd*50.)-.5)*.1;
      c*=mix(.8,1.,smoothstep(0.,.7,vW.y));
      float r=hh(vec2(bi+sd*91.,pi+sd*37.)),r2=hh(vec2(bi*3.1+sd*17.,pi+5.));
      if(vT<.5&&vW.x>=0.&&pi>=0.&&pi<plantas){
        float hay=step(r,pi<.5?.7:.88),balcon=step(.5,sd)*step(.5,pi);
        vec2 a=vec2(.33,balcon>.5?.06:.32),b=vec2(.67,.8);
        if(pi<.5&&r2<.34){a=vec2(.3,.0);b=vec2(.7,.74);}else if(pi<.5&&r2<.5){a=vec2(.12,.0);b=vec2(.88,.8);}
        float marco=caja(p,a-vec2(.035,.02),b+vec2(.035,.025),w)*hay,v=caja(p,a,b,w)*hay;
        c=mix(c,mix(c*1.12+.03,vec3(.42,.33,.24),piedra*.6),marco);
        bool puerta=pi<.5&&r2<.5;vec3 mad=mix(vec3(.16,.08,.04),vec3(.1,.13,.09),step(.5,fract(sd*7.)));
        vec3 vid=puerta?mad*(.85+.3*step(.5,fract(p.x*12.))):vec3(.045,.06,.075);
        float pers=puerta?0.:step(p.y,b.y)*step(b.y-(b.y-a.y)*step(.45,r2)*fract(r2*9.),p.y);
        vid=mix(vid,vec3(.5,.46,.38)*(.8+.2*step(.5,fract(vW.y*9.))),pers);
        c=mix(c,vid,v);
        if(!puerta){float enc=step(.52,hh(vec2(r*31.,r2*17.)));luz+=vec3(1.,.62,.27)*v*(1.-pers*.8)*enc*uN*(.5+.8*r);}
        if(balcon>.5){float bx=caja(p,vec2(.22,.0),vec2(.78,.34),w)*hay;float bar=max(step(.72,fract(vW.x*3.2/.13)),caja(p,vec2(0.,.31),vec2(1.,.34),w));bar=mix(.3,bar,cerca);c=mix(c,vec3(.03),bx*bar);c=mix(c,vec3(.55,.5,.43),caja(p,vec2(.2,-.1),vec2(.8,.045),w)*hay);}
      }
      if(vT>4.5){c*=mix(1.,.9+.1*step(.5,fract(vW.x*3.2/.5)),cerca);float v=caja(vec2(p.x,vW.y),vec2(.1,vW.z*3.-1.6),vec2(.9,vW.z*3.-.7),vec2(w.x,w.y*3.));c=mix(c,vec3(.1,.13,.15),v*.8);luz+=vec3(.8,.85,.8)*v*uN*.25*step(.6,sd);}
      if(vT>3.5&&vT<4.5&&vW.x>=0.){float v=caja(vec2(p.x,vW.y),vec2(.44,4.),vec2(.56,5.6),vec2(w.x,w.y*3.))*step(.45,r);c=mix(c,vec3(.05),v);luz+=vec3(1.,.6,.25)*v*uN*.6;}
    }else if(vT<3.5&&vO.x>0.){ // teulada real, de l'ortofoto
      vec3 o=texture2D(uO,vO).rgb;float lo=dot(o,vec3(.3,.59,.11));c=max(mix(vec3(lo),o,vT<1.5?1.3:1.05),0.)*(vT<1.5?vec3(.76,.67,.6):vec3(.76));float k=0.;
      if(vT<1.5){vec2 q=vec2(vW.x/.24,vW.y/.4);k=1.-smoothstep(.15,.6,max(fw.x/.24,fw.y/.4));c*=mix(1.,(.72+.42*sin(fract(q.x)*3.1416))*(.88+.14*fract(q.y))*(.88+.24*hh(floor(q))),k);}
      else if(vT<2.5)c*=mix(1.,.9+.12*sin(vW.x/.18*6.2832)*.5+.06,1.-smoothstep(.2,.8,fw.x/.18));
    }else if(vT<1.5){ // teja árabe
      vec2 q=vec2(vW.x/.24,vW.y/.4);float cc=1.-smoothstep(.15,.6,max(fw.x/.24,fw.y/.4));c*=mix(1.,(.68+.45*sin(fract(q.x)*3.1416))*(.86+.14*fract(q.y))*(.85+.3*hh(floor(q))),cc);
      c*=.86+.28*vn(vW.xy*.7+vW.w*40.);
    }else if(vT<2.5){c*=mix(1.,.86+.14*step(.3,fract(vW.x/.9)),1.-smoothstep(.2,.8,fw.x/.9));c*=.92+.16*vn(vW.xy*.2);}
    else if(vT<3.5)c*=.88+.24*vn(vW.xy*.8);
    diffuseColor.rgb=c;}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=luz;')};
  return m;
}
// ortofoto del poble per a les teulades
function texOrto(){const c=document.createElement('canvas'),w=Math.min(Mundo.orto?Mundo.orto.width:1,Mundo.pxOrto||4096);c.width=w;c.height=Math.max(1,w*.625|0);if(Mundo.orto)c.getContext('2d').drawImage(Mundo.orto,0,0,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
class Lote{constructor(){this.o=[];this.p=[];this.n=[];this.c=[];this.w=[];this.t=[]}
  v(x,y,n,N,col,w,t,o){this.o.push(o?o[0]:0,o?o[1]:0);this.p.push(x,y,-n);this.n.push(N[0],N[1],-N[2]);this.c.push(col.r,col.g,col.b);this.w.push(w[0],w[1],w[2],w[3]);this.t.push(t)}
  // cuadrilátero a,b (abajo) c,d (arriba) en [este, altura, norte]
  q(a,b,c,d,N,col,W,t){[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]].forEach(([p,i])=>this.v(p[0],p[1],p[2],N,col,W[i],t))}
  malla(mat){const g=new T.BufferGeometry(),f=(a,k)=>new T.BufferAttribute(new Float32Array(a),k);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('aW',f(this.w,4));g.setAttribute('aT',f(this.t,1));g.setAttribute('aO',f(this.o,2));const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}}
function corta(P,s0,signo,S){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(S(a)-s0)*signo,db=(S(b)-s0)*signo;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o}
function caja(l,cx,cn,ux,un,w,d,y0,y1,col,t=6,W){ // caja orientada; u = eje del ancho
  const vx=-un,vn=ux,P=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[cx+ux*a+vx*b,cn+un*a+vn*b]);
  P.forEach((a,i)=>{const b=P[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L],k=W||(()=>[-1,5,0,.5]);l.q([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],N,col,[k(0,0),k(L,0),k(L,y1-y0),k(0,y1-y0)],t)});
  for(const y of[y0,y1])l.q([P[0][0],y,P[0][1]],[P[1][0],y,P[1][1]],[P[2][0],y,P[2][1]],[P[3][0],y,P[3][1]],[0,y===y1?1:-1,0],col,[0,0,0,0].map(()=>[-1,5,0,.5]),t);
}
Mundo.edificios=(D,nomes)=>{ // nomes: refà només el lot amb aquesta clau
  const lotes=new Map(),mat=Mundo.matEd||(Mundo.matEd=matEdificio()),col=new T.Color(),[ox0,on0,ox1,on1]=Mundo.ORTO;
  D.edificios.forEach((b,id)=>{
    if(nomes&&b.lot!==nomes)return;if(b.k0===undefined)b.k0=b.k;b.k=b.k0;
    let P=[];for(let i=0;i<b.p.length;i+=2)P.push([b.p[i]/10,b.p[i+1]/10]);
    let A=0;P.forEach((a,i)=>{const c=P[(i+1)%P.length];A+=a[0]*c[1]-c[0]*a[1]});if(A<0)P.reverse();A=Math.abs(A/2);
    const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cn=P.reduce((s,p)=>s+p[1],0)/P.length;
    const G=P.map(p=>Mundo.suelo(...p)),g0=Math.min(...G),g1=Math.max(...G),base=g0+Math.min(g1-g0,2.5)*.5,y1=Math.max(base+b.h,g1+(b.e==='foto'?1:2.2));
    b.P=P;b.cx=cx;b.cn=cn;b.base=base;b.y1=y1;b.area=A;b.id=id;b.x0=Math.min(...P.map(p=>p[0]));b.x1=Math.max(...P.map(p=>p[0]));b.n0=Math.min(...P.map(p=>p[1]));b.n1=Math.max(...P.map(p=>p[1]));
    const key=Math.floor(cx/500)+','+Math.floor(cn/500);b.lot=key;let l=lotes.get(key);if(!l)lotes.set(key,l=new Lote());
    const r=hash(id+1),r2=hash(id*1.7+3),angels=b.n.includes('dels Àngels');
    const viejo=cx>-240&&cx<20&&cn>40&&cn<260||b.k!==2&&/farm/.test(b.c),piedra=b.material==='pintura'?false:b.k===3||b.pedra||b.material==='pedra'||viejo&&r<.45||Math.abs(cx)>900&&cx<2500&&r<.4;
    const cp=new T.Color(piedra?PIEDRA[r2*3|0]:b.k===2?['#d9d2c2','#c9c3b6','#d8cdb4','#bfb6a4'][r2*4|0]:PARED[r2*PARED.length|0]).multiplyScalar(.9+.15*r);if(b.paret&&!piedra)cp.set(b.paret);
    const ct=new T.Color(b.k===2?METAL[r*METAL.length|0]:TEJA[r2*7.3%1*TEJA.length|0]);
    const tl=(window.TEULADES||[])[id]||'0',tk=+tl[0],real=(tk===1||tk===2)&&Mundo.orto&&b.x0>ox0+1&&b.x1<ox1-1&&b.n0>on0+1&&b.n1<on1-1;if(tk===1||tk===2)ct.set('#'+tl.slice(1)),tk===1?(ct.r*=.8,ct.g*=.66,ct.b*=.56):ct.multiplyScalar(.8);
    const enc=1-.9/Math.max(4,Math.sqrt(A)*.6),UV=real?p=>[(cx+(p[0]-cx)*enc-ox0)/(ox1-ox0),(cn+(p[1]-cn)*enc-on0)/(on1-on0)]:()=>null;
    if(b.k===2&&b.f>1&&A<900)b.k=0;
    const tp=b.k===3?TIPO.iglesia:b.k===2?TIPO.nave:TIPO.pared,plano=b.k===1||(!b.teules&&tk!==1&&b.k===0&&A>420&&r<.6);
    const a=angels?.278:b.a,dn=[-Math.sin(a),Math.cos(a)],S=p=>p[0]*dn[0]+p[1]*dn[1],ss=P.map(S),s0=Math.min(...ss),s1=Math.max(...ss),mid=(s0+s1)/2,hw=(s1-s0)/2;
    const sube=plano?0:Math.min(hw*({2:.14,3:.42}[b.k]||.3),b.k===2?2.4:b.k===3?4.5:2.7),RY=p=>y1+sube*(1-Math.abs(S(p)-mid)/hw);
    b.ytop=y1+sube;
    const alto=(b.h/3)|0||1,sd=.02+.96*r2+(piedra&&b.k!==3?1:0);
    P.forEach((p,i)=>{const q=P[(i+1)%P.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.05||b.major&&b.major.has(i))return;
      const N=[(q[1]-p[1])/len,0,-(q[0]-p[0])/len],nb=len<1.7?0:Math.max(1,Math.round(len/3.3)),wsd=(sd|0)+((sd%1)*.97+.001),u=t=>nb?t*nb*.9999+(b.k===0?0:0):-1-t*len/3.2;
      const cortes=[0,1];if(!plano){const da=S(p)-mid,db=S(q)-mid;if(da*db<0)cortes.splice(1,0,da/(da-db))}
      for(let k=0;k<cortes.length-1;k++){const A_=cortes[k],B_=cortes[k+1],pa=[lerp(p[0],q[0],A_),lerp(p[1],q[1],A_)],pb=[lerp(p[0],q[0],B_),lerp(p[1],q[1],B_)],ya=plano?y1+.5:RY(pa),yb=plano?y1+.5:RY(pb),y0=g0-.6;
        const W=(t,y)=>[u(t),y-base,alto,wsd];
        l.q([pa[0],y0,pa[1]],[pb[0],y0,pb[1]],[pb[0],yb,pb[1]],[pa[0],ya,pa[1]],N,cp,[W(A_,y0),W(B_,y0),W(B_,yb),W(A_,ya)],b.k===1||b.cega||b.c==='nichos'?TIPO.liso:tp)}
    });
    const tri=(Q,yf,N,c,t,uv)=>{if(Q.length<3)return;const v=Q.map(p=>new T.Vector2(p[0],p[1]));for(const f of T.ShapeUtils.triangulateShape(v,[]))for(const i of f)l.v(Q[i][0],yf(Q[i]),Q[i][1],N,c,uv(Q[i]),t,UV(Q[i]))};
    if(plano)tri(P,()=>y1,[0,1,0],tk===1||tk===2?ct:col.set(b.k===1?'#b08a70':'#b5a08c').clone(),TIPO.llano,p=>[p[0],p[1],0,r]);
    else{
      const e=b.k===1?.1:.38,O=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],c=P[(i+1)%P.length],n=(u,v)=>{const L=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[(v[1]-u[1])/L,-(v[0]-u[0])/L]},n1=n(a,p),n2=n(p,c),k=Math.max(.45,1+n1[0]*n2[0]+n1[1]*n2[1]);return[p[0]+(n1[0]+n2[0])*e/k,p[1]+(n1[1]+n2[1])*e/k]});
      const pend=sube/hw,m=Math.hypot(1,pend),yf=p=>RY(p)+.13,tt=tk===1?TIPO.teja:tk===2||b.k===2?TIPO.metal:TIPO.teja;
      for(const sg of[-1,1])tri(corta(O,mid,sg,S),yf,[dn[0]*sg*pend/m,1/m,dn[1]*sg*pend/m],ct,tt,p=>[p[0]*Math.cos(a)+p[1]*Math.sin(a),Math.abs(S(p)-mid)*m,0,r]);
      const cf=ct.clone().multiplyScalar(.7);O.forEach((p,i)=>{const q=O[(i+1)%O.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.05)return;const N=[(q[1]-p[1])/len,0,-(q[0]-p[0])/len],w=[-1,5,0,.5],da=S(p)-mid,db=S(q)-mid,t=da*db<0?[0,da/(da-db),1]:[0,1];
        for(let k=0;k<t.length-1;k++){const x=[lerp(p[0],q[0],t[k]),lerp(p[1],q[1],t[k])],y=[lerp(p[0],q[0],t[k+1]),lerp(p[1],q[1],t[k+1])];l.q([x[0],yf(x)-.2,x[1]],[y[0],yf(y)-.2,y[1]],[y[0],yf(y),y[1]],[x[0],yf(x),x[1]],N,cf,[w,w,w,w],6)}});
      if(b.k===0&&!b.cega&&b.c!=='nichos'&&A>45&&r>.25){const t=(r*7%1-.5)*.5,k=hw*.45*(r2>.5?1:-1),px=cx+dn[0]*k+Math.cos(a)*t*6,pn=cn+dn[1]*k+Math.sin(a)*t*6;if(dentroP(P,px,pn))caja(l,px,pn,Math.cos(a),Math.sin(a),.7,.7,y1,RY([px,pn])+1.1,cp)}
    }
    if(angels){ // campanario cuadrado con balaustrada, a la derecha de la fachada de poniente
      const C=[-102.1,94.5],f=[-.3,.954],inn=[.954,.3],w=5.2,tx=C[0]+f[0]*w/2+inn[0]*w/2,tn=C[1]+f[1]*w/2+inn[1]*w/2,h=base+20,c2=new T.Color('#b5a282'),osc=new T.Color('#1d1a17');
      caja(l,tx,tn,...inn,w,w,g0,h,c2,TIPO.iglesia,(x,y)=>[-1-x/3.2,y,0,.5]);caja(l,tx,tn,...inn,w+.5,w+.5,h-6,h-5.6,c2);caja(l,tx,tn,...inn,w+.7,w+.7,h-.2,h+.25,c2);
      for(const[ax,an]of[inn,f]){const bx=-an,bn=ax;caja(l,tx,tn,ax,an,1.5,w+.08,h-4.7,h-1.6,osc);caja(l,tx,tn,ax,an,w,.22,h+.25,h+.25,c2);for(const s of[-1,1]){const ox=tx+bx*s*(w/2),on=tn+bn*s*(w/2);caja(l,ox,on,ax,an,w+.3,.28,h+1.1,h+1.3,c2);for(let i=-4;i<=4;i++)caja(l,ox+ax*i*.62,on+an*i*.62,ax,an,.22,.2,h+.2,h+1.15,c2)}}
      const m=[-104.8-.2,103.2];caja(l,m[0],m[1],...f,2,.35,g0,base+3.2,new T.Color('#3a2417'));caja(l,m[0],m[1],...f,3,.45,base+3.2,base+3.6,c2);
      b.ytop=h+1.3;b.torre=[tx,tn];
    }
  });
  const g=new T.Group();for(const[k,l]of lotes){const m=l.malla(mat);m.name=k;g.add(m)}return g;
};
function dentroP(P,x,n){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>n)!==(P[j][1]>n)&&x<(P[j][0]-P[i][0])*(n-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c}
Mundo.dentroP=dentroP;

// ---------- árboles ----------
// textura de fulles: la cantonada superior esquerra és opaca i blanca (tronc i cor de la copa)
function texFulles(){
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
  for(let i=0;i<230;i++){const a=hash(i*1.3)*6.283,d=Math.sqrt(hash(i*2.7+5))*104,x=N/2+Math.cos(a)*d,y=N/2+Math.sin(a)*d,l=120+135*hash(i*4.1+2)|0;
    g.save();g.translate(x,y);g.rotate(hash(i*7.7)*6.283);g.fillStyle=`rgb(${l},${l},${l*.92|0})`;g.beginPath();g.ellipse(0,0,13+7*hash(i+.3),5.5+3*hash(i+.6),0,0,6.283);g.fill();g.restore()}
  g.fillStyle='#fff';g.fillRect(0,0,22,22);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function geoArbol(fino,pino,mata){
  const P=[],N=[],C=[],W=[],ll=y=>.72+.5*clamp(y/9,0,1),
  add=(g,c,ox,oy,oz)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=Array.isArray(c)?1:c*ll(mata?p.getY(i)*2.2+3:p.getY(i)+oy);P.push(p.getX(i)+ox,p.getY(i)+oy,p.getZ(i)+oz);N.push(n.getX(i),n.getY(i),n.getZ(i));Array.isArray(c)?C.push(...c):C.push(k,k,k);W.push(.03,.97)}};
  if(!mata){const tr=new T.CylinderGeometry(.13,.25,4.4,fino?7:3,1,true);add(tr,[.95,.55,.95],0,1.6,0)}
  let h=pino?1:mata?2:3;const R=()=>hash(h+=1.37);
  const bola=(r,sy,x,y,z)=>{
    const g=new T.IcosahedronGeometry(fino?r*.74:r,fino?1:0);g.scale(1,sy,1);add(g,fino?.5:.86,x,y,z);
    if(fino){const n=Math.round(r*r*(mata?9:8.5)),u=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3();
      for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,f=i*2.39996+R()*.5,w=Math.sqrt(1-v*v),k=r*(.78+.24*R()),t=r*(.3+.12*R())+.12;u.set(Math.cos(f)*w,v,Math.sin(f)*w);
        a.set(R()-.5,R()-.5,R()-.5).cross(u).normalize();b.copy(u).multiplyScalar(.45+.5*R()).addScaledVector(q.crossVectors(u,a),1).normalize();
        const ox=x+u.x*k,oy=y+u.y*k*sy,oz=z+u.z*k,l=1.22*(.78+.45*R())*(.72+.36*(v*.5+.5))*ll(mata?5+u.y*3:oy);
        for(const[s1,s2]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(ox+(a.x*s1+b.x*s2)*t,Math.max(mata?.05:-9,oy+(a.y*s1+b.y*s2)*t),oz+(a.z*s1+b.z*s2)*t);N.push(u.x,u.y*.8+.35,u.z);C.push(l,l,l);W.push(.5+.405*s1,.5+.405*s2)}}}};
  if(mata){bola(3,.95,0,1.6,0);if(fino){bola(1.9,.9,1.4,1.3,.9);bola(1.9,.9,-1.3,1.5,-.9)}}
  else if(pino){bola(2.6,.72,0,5.2,0);if(fino){bola(1.9,.75,.9,7,.3);bola(1.7,.7,-1,6.6,-.6)}else bola(1.8,.8,0,7.1,0)}
  else{bola(3,.85,0,5,0);if(fino){bola(2,.8,1.4,4.6,.8);bola(2.1,.8,-1.2,5.6,-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(W,2));return g;
}
// Alzina dels Colls: 16,5 m de alto, 28,6 m de copa y 3,80 m de perímetro de tronco
Mundo.ALZINA={x:-738,n:-881,alto:16.5,copa:28.6};
Mundo.arboles=frac=>{
  const q=Mundo.arbolesXY,m=(q.length/2*frac)|0,celdas=new Map(),mat=new T.MeshLambertMaterial({vertexColors:true,map:texFulles(),alphaTest:.42,side:T.DoubleSide}),GEO=[[geoArbol(false,true),geoArbol(true,true)],[geoArbol(false,false),geoArbol(true,false)]];
  const reals=window.ARBRES||[],[ox0,on0,ox1,on1]=Mundo.ORTO;
  for(let i=0;i<m;i++){const x=q[2*i]/10,n=q[2*i+1]/10;if(Mundo.parc.dins(x,n)||Mundo.pont.dins(x,n,8.5)||reals.length&&x>ox0+2&&x<ox1-2&&n>on0+2&&n<on1-2)continue;const e=hash(i*3.3)<.7?0:1,k=Math.floor(x/375)+','+Math.floor(n/375)+','+e;(celdas.get(k)||celdas.set(k,[]).get(k)).push(x,n,i)}
  const g=new T.Group(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),c=new T.Color();
  for(const[k,a]of celdas){const e=+k.split(',')[2],I=new T.InstancedMesh(GEO[e][0],mat,a.length/3);
    for(let i=0;i<a.length/3;i++){const[x,n,id]=[a[3*i],a[3*i+1],a[3*i+2]],s=.75+hash(id)*.65;E.set(0,hash(id+.5)*6.28,0);M.compose(new T.Vector3(x,Mundo.suelo(x,n)-.2,-n),Q.setFromEuler(E),new T.Vector3(s*1.05,s*(.9+.35*hash(id+.2)),s*1.05));I.setMatrixAt(i,M);
      c.setHSL(e?.22+.04*hash(id+.7):.25+.05*hash(id+.7),e?.38:.4,.17+.09*hash(id+.9));I.setColorAt(i,c)}
    I.computeBoundingSphere();I.castShadow=true;I.receiveShadow=false;I.userData={geo:GEO[e],c:I.boundingSphere.center};g.add(I)}
  // al poble: arbres i arbustos situats amb l'ortofoto infraroja, amb la seva mida i color
  if(reals.length){const cel=new Map(),GM=[geoArbol(false,false,true),geoArbol(true,false,true)],hsl={};
    reals.forEach((a,i)=>{const x=a[0]/10,n=a[1]/10,t=+a[3];if(Mundo.parc.dins(x,n))return;const e=t===0?2:t===2||hash(i*3.3)<.75?1:0,k=Math.floor(x/90)+','+Math.floor(n/90)+','+e;(cel.get(k)||cel.set(k,[]).get(k)).push([x,n,a[2]/10,t,a[4],i])});
    const lloc=new Map(),zero=new T.Matrix4().makeScale(0,0,0);let amagats=new Set();
    g.userData.amaga=s=>{for(const[k,p]of lloc)if(s.has(k)!==amagats.has(k)){p[0].setMatrixAt(p[1],s.has(k)?zero:p[2]);p[0].instanceMatrix.needsUpdate=true}amagats=s};g.userData.amagat=k=>amagats.has(k);
    for(const[k,a]of cel){const e=+k.split(',')[2],G=e===2?GM:GEO[e],I=new T.InstancedMesh(G[0],mat,a.length);
      a.forEach(([x,n,r,t,h,id],i)=>{const s=r/(e===0?2.6:3.3),alt=t===2?3.4+r*1.1:2.4+r*1.75,sy=t===0?(.55+r*.85)/4.4:alt*(.9+.25*hash(id+.2))/7.6;E.set(0,hash(id+.5)*6.28,0);M.compose(new T.Vector3(x,Mundo.suelo(x,n)-(t===0?.1:.05),-n),Q.setFromEuler(E),new T.Vector3(s,sy,s));I.setMatrixAt(i,M);lloc.set(Mundo.arranja.clau(x,n),[I,i,M.clone()]);
        c.set('#'+h).getHSL(hsl);c.setHSL(clamp(hsl.h,.16,.3)*.6+.24*.4,clamp(hsl.s*1.5+.12,.24,.46),clamp(hsl.l*.7+.12,.15,.27)+.04*hash(id+.9));I.setColorAt(i,c)});
      I.computeBoundingSphere();I.castShadow=true;I.receiveShadow=false;I.userData={geo:G,prop:.5,c:I.boundingSphere.center};g.add(I)}}
  g.userData.lod=(cam,d)=>{for(const I of g.children)I.geometry=I.userData.geo[cam.distanceTo(I.userData.c)<d*(I.userData.prop||1)?1:0]};
  return g;
};
})();
