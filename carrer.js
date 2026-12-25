'use strict';
// Carrer Major: façanes, paviment, fanals i banderes fets a partir de tres fotos del carrer.
// Coordenades com a mundo.js: metres, x = est, n = nord (z = -n), y = altitud - 600.
(()=>{
const T=THREE,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),S=(x,n)=>Mundo.suelo(x,n);
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const EIX=[[-113.9,150.3],[-124.8,149.6],[-155.1,150.4],[-169,155.7],[-185.3,198.5],[-189.9,209.9],[-219.6,232.6],[-216.3,243.3]],S0=64,S1=160,AMPLE=4.3;
const eix=(x,n)=>{let d=1e9,s=0,a=0;for(let k=0;k<EIX.length-1;k++){const u=EIX[k],v=EIX[k+1],dx=v[0]-u[0],dn=v[1]-u[1],l=Math.hypot(dx,dn),t=cl(((x-u[0])*dx+(n-u[1])*dn)/l/l,0,1),e=Math.hypot(x-u[0]-dx*t,n-u[1]-dn*t);if(e<d){d=e;s=a+t*l}a+=l}return{d,s}};
const en=s=>{for(let k=0;k<EIX.length-1;k++){const u=EIX[k],v=EIX[k+1],l=Math.hypot(v[0]-u[0],v[1]-u[1]);if(s<=l||k===EIX.length-2){const t=s/l;return{x:lerp(u[0],v[0],t),n:lerp(u[1],v[1],t),dx:(v[0]-u[0])/l,dn:(v[1]-u[1])/l}}s-=l}};

// cases de la plaça de la Creu: pedra vista, planta baixa i dos pisos (descripció del patrimoni)
const CASES_CREU=[324,328,360,512,516,517,519,521];
const CREU=[-125,135.7]; // coordenades de Wikidata
// ---------- què hi ha a cada casa ----------
// u = posició de 0 a 1, d'esquerra a dreta mirant la façana; y = alçada de l'ampit sobre el carrer
// p porta, a portal d'arc, c cotxera, o obertura fosca, f finestra, b balcó, g galeria d'arcs
const TAR='#c4702f',MAR='#5a3524',GRI='#7d7264',VEL='#6b4630';
const CASES={
 // costat est, visible a les tres fotos
 492:{h:7.2,m:1,e:[['o',.3,1.5,2.5,{arc:1}],['o',.78,1.35,2.5,{biga:1}],['f',.5,3.7,1.25,1.5,{llinda:1}]],baix:['#4a3f38',0]},
 490:{h:8,m:1,e:[['a',.4,1.15,2.45,{c:TAR}],['f',.8,.95,.75,1.35,{marc:1}],['b',.66,2.95,.95,2.4,{ban:1}],['f',.2,3.3,.55,.95,{marc:1}],['f',.74,6.2,.6,1],['f',.22,6,.7,1.2,{reixa:1}]],baix:['#d8d6cf',0]},
 491:{h:8,m:1,e:[['f',.8,.8,.8,1.5,{reixa:1}],['a',.38,1.1,2.35,{c:GRI,planta:1}],['f',.75,3.3,.75,1.3,{testos:1}],['f',.3,3.3,.75,1.3],['g',.5,5.7,3.9,1.35,{n:3}]],baix:['#cfcfca',0],fanal:.93},
 493:{h:8,m:1,e:[['a',.2,1.45,2.6,{c:MAR,num:'13'}],['c',.6,2.2,2.5,{c:MAR}],['b',.2,3.15,.95,2.2,{testos:1}],['b',.68,3.15,.85,2.1],['f',.3,6.1,.7,1],['f',.7,6.1,.7,1]],baix:['#c9cdd0',.985]},
 494:{h:8.2,m:1,e:[['f',.14,.8,.75,1.35,{arc:1,reixa:1}],['p',.45,.9,2.2,{c:'#3d2a1f'}],['f',.8,.7,1.15,1.6,{arc:1,reixa:1}],['b',.55,3.05,1,2.1,{testos:1}],['f',.16,3.4,.7,1.2],['g',.28,5.9,1.75,1.5,{n:2,testos:1}],['g',.73,5.9,1.75,1.5,{n:2,testos:1}]],baix:['#4a3f38',.02]},
 // costat oest
 496:{h:5.7,m:2,e:[['p',.3,1.15,2.25,{c:TAR,vidre:1}],['f',.42,3.3,.75,1.35]],baix:['#4b4540',.97],gas:.75},
 497:{h:7.4,m:2,e:{1:[['c',.24,1.75,2.55,{c:VEL,maons:1}],['f',.76,1.3,.65,.95],['f',.72,4.4,.65,1]],2:[['p',.5,1,2.2,{c:VEL}],['f',.5,4.4,.6,.95]]},baix:['#4b4540',.97]},
 476:{h:7.6,m:2,e:[['p',.13,1.05,2.4,{c:VEL,maons:1}],['f',.4,1.1,.9,1.2,{c:TAR}],['p',.68,1,2.2,{c:MAR}],['f',.2,3.7,.75,1.25],['f',.55,3.7,.75,1.25],['b',.84,3,.9,2.1]],baix:['#8d9296',.03]}};
// ---------- Plaça de l'Ajuntament (avui, de l'U d'Octubre de 2017), segons una foto ----------
// cara = façana principal; alt = alçada del sòcol de roca; base = alçada on acaba la pedra; t = metres des de l'esquerra
const F462=16.3,uN=d=>(F462-d)/F462,PLACA={
 479:{h:9.2,m:4,cara:1,tint:'#f1ede3',banda:4.85,roca:1.8,baix:['#8a4a35',.99],e:{1:[
   ...[2.5,4.01,6.29,7.45].map(t=>['f',t/7.9,3.25,.88,2.15,{arc:1,pers:1}]),['f',2.68/7.9,7.35,2.75,1.2,{pers:1}],['b',5.2/7.9,6.3,1.05,2.2,{pers:1}],['f',7.15/7.9,7.35,1.25,1.2,{pers:1}]],
   0:[['f',.5,3.3,.85,1.7,{pers:1}],['f',.5,7.35,1.2,1.2,{pers:1}]],4:[['p',.2,1.05,2.2,{c:'#6b4630'}],['f',.55,3.3,.85,1.7,{pers:1}],['f',.25,7.35,1.2,1.2,{pers:1}],['f',.7,7.35,1.2,1.2,{pers:1}]],3:[]},placa:[1,.42,4.95],fanal:[1,.12,5.4]},
 480:{h:9.2,m:4,cara:0,tint:'#f1ede3',banda:4.85,roca:1.8,baix:['#8a4a35',.9],e:{0:[],1:[['f',.5,3.25,.88,2.15,{arc:1,pers:1}],['f',.5,7.35,1.3,1.2,{pers:1}]],2:[['p',.25,1.1,2.3,{c:'#7a4526'}],['f',.7,3.25,.88,2.15,{arc:1,pers:1}],['f',.3,7.35,1.3,1.2,{pers:1}],['f',.75,7.35,1.3,1.2,{pers:1}]],3:[['f',.2,3.25,.88,2.15,{arc:1,pers:1}],['f',.5,3.25,.88,2.15,{arc:1,pers:1}],['f',.8,3.25,.88,2.15,{arc:1,pers:1}],['f',.35,7.35,1.3,1.2,{pers:1}],['f',.7,7.35,1.3,1.2,{pers:1}]]}},
 462:{h:7.3,m:4,cara:1,tint:'#c3ab88',baix:['#a9a69e',.985],e:{1:[
   ...[.95,2.05,3.2,4.3].map(d=>['g',uN(d),4.45,1.08,2.1,{n:1,barana:1}]),['f',uN(1.1),2.7,.5,1,{net:1}],['b',uN(2.35),2.1,.75,1.95,{net:1}],['f',uN(3.8),2.7,.5,1,{net:1}],['p',uN(1.15),.85,1.95,{net:1,arc:1,c:'#8a4a2a'}],['p',uN(2.45),.5,1.6,{net:1,c:'#6b4630'}],['c',uN(3.95),1.7,1.95,{net:1,c:'#6f7472'}],
   ['f',uN(6.6),2.7,.75,1.2,{net:1}],['f',uN(9.4),2.7,.75,1.2,{net:1}],['b',uN(12.2),2.5,.85,2,{net:1}],['f',uN(15),2.7,.75,1.2,{net:1}],['f',uN(6.6),5,.75,1.1,{net:1}],['f',uN(9.4),5,.75,1.1,{net:1}],['f',uN(12.2),5.2,.75,1.1,{net:1}],['f',uN(15),5,.75,1.1,{net:1}],['p',uN(7),1,2.1,{net:1,c:'#6b4630'}],['c',uN(10.2),2.2,2.2,{net:1,c:'#5a3524'}],['p',uN(13.6),1,2.1,{net:1,c:'#5a3524'}]],
   0:[['f',.2,2.8,.8,1.2,{net:1}],['f',.5,2.8,.8,1.2,{net:1}],['f',.8,2.8,.8,1.2,{net:1}],['f',.35,5,.8,1.1,{net:1}],['f',.65,5,.8,1.1,{net:1}]],4:[['f',.15,4.7,.8,1.2,{net:1}],['b',.42,4.45,.9,1.9,{net:1}],['p',.3,1,2,{net:1,c:'#6b4630'}],['f',.7,2.7,.8,1.1,{net:1}]]}},
 464:{h:5.4,m:2,cara:1,vell:1,baix:['#6d6259',.95],e:{0:[['f',.5,2.9,.6,.95,{net:1}]],1:[['f',.3,3.1,.65,1,{net:1}],['c',.45,1.9,2.1,{net:1,c:'#7a5838'}]],3:[]}}};
function inventa(L,h,id){ // cases que no surten a les fotos
  const n=Math.max(1,Math.round(L/3.1)),e=[],r=k=>hash(id*3.7+k);
  for(let i=0;i<n;i++){const u=(i+.5)/n,a=r(i),b=r(i+20),w=L/n;
    if(a<.3)e.push(['a',u,1.15,2.4,{c:[TAR,MAR,GRI][b*3|0]}]);else if(a<.5&&w>2.9)e.push(['c',u,2.1,2.5,{c:b<.5?MAR:VEL}]);else if(a<.72)e.push(['p',u,.95,2.2,{c:[VEL,MAR,TAR][b*3|0]}]);else e.push(['f',u,1,.8,1.2,{reixa:1}]);
    if(b<.32&&w>2.2)e.push(['b',u,3,.9,2.1,b<.16?{testos:1}:{}]);else e.push(['f',u,3.4,.75,1.25,{marc:b>.7,testos:b>.85}]);
    if(h>7.2)e.push(['f',u,6,.65,.9])}
  return e}

let cases=[],D0;
const info=(x,n)=>{const c=eix(x,n);return c};
Mundo.carrer={eix,dins:(x,n)=>{const e=eix(x,n);return e.d<6&&e.s>S0&&e.s<S1},faroles:[],
prepara(D){for(const i of CASES_CREU){D.edificios[i].pedra=1;D.edificios[i].h=8.6}D0=D;cases=[];const prop=[];
  D.edificios.forEach((b,id)=>{if(eix(b.p[0]/10,b.p[1]/10).d>75)return;let P=[];for(let i=0;i<b.p.length;i+=2)P.push([b.p[i]/10,b.p[i+1]/10]);let A=0;P.forEach((a,i)=>{const c=P[(i+1)%P.length];A+=a[0]*c[1]-c[0]*a[1]});if(A<0)P.reverse();prop.push({b,id,P})});
  this.prop=prop;this.a=(x,n)=>prop.find(q=>Mundo.dentroP(q.P,x,n));
  for(const q of prop){const E=[];q.P.forEach((a,i)=>{const c=q.P[(i+1)%q.P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)return;const N=[(c[1]-a[1])/L,-(c[0]-a[0])/L],mx=(a[0]+c[0])/2,mn=(a[1]+c[1])/2,e=eix(mx,mn);
      E.push({i,a,c,L,N,e,mitgera:[.2,.5,.8].every(t=>this.a(lerp(a[0],c[0],t)+N[0]*.4,lerp(a[1],c[1],t)+N[1]*.4))})});
    const PL=PLACA[q.id],F=PL?E.filter(e=>!e.mitgera):E.filter(e=>!e.mitgera&&e.e.d<7&&e.e.s>S0&&e.e.s<S1),pr=PL?E.find(e=>e.i===PL.cara):F.filter(e=>e.L>2).sort((a,b)=>b.L/(1+b.e.d)-a.L/(1+a.e.d))[0];if(!pr)continue;
    const C=PL||CASES[q.id]||{m:hash(q.id*1.3)<.5?1:2,h:6.4+1.7*hash(q.id*2.9),baix:[hash(q.id)<.5?'#4a3f38':'#c9cdd0',hash(q.id+5)<.5?.02:.98]};
    q.b.h=C.h;q.b.a=Math.atan2(pr.c[1]-pr.a[1],pr.c[0]-pr.a[0]);q.b.teules=true;q.b.major=new Map();
    for(const e of F)q.b.major.set(e.i,e===pr||e.L>1.5?1:2);for(const e of E)if(e.mitgera)q.b.major.set(e.i,2);
    cases.push({q,C,pr,E:E.filter(e=>q.b.major.has(e.i))})}},
malla(img,cap){
  // ---------- blocs de geometria per material ----------
  const mats={},B={},bloc=k=>B[k]||(B[k]={p:[],n:[],u:[],c:[]}),K=new T.Color(),cols=new Map(),col=c=>{let o=cols.get(c);if(!o){K.set(c);cols.set(c,o=[K.r,K.g,K.b])}return o};
  let F; // façana en curs: origen, direcció i normal
  const W=(t,y,d)=>[F.a[0]+F.d[0]*t+F.N[0]*d,y,-(F.a[1]+F.d[1]*t+F.N[1]*d)],nor=(t,y,d)=>[F.d[0]*t+F.N[0]*d,y,-(F.d[1]*t+F.N[1]*d)];
  const vert=(k,p,n,u,c)=>{const b=bloc(k);b.p.push(...p);b.n.push(...n);b.u.push(...u);b.c.push(...c)};
  const quad=(k,P,n,U,c)=>{for(const i of[0,1,2,0,2,3])vert(k,P[i],n,U?U[i]:[0,0],c)};
  const caixa=(t0,t1,y0,y1,d0,d1,c,k='obra')=>{c=typeof c==='string'?col(c):c;const f=(A,n)=>quad(k,A.map(a=>W(...a)),nor(...n),null,c);
    f([[t0,y0,d1],[t1,y0,d1],[t1,y1,d1],[t0,y1,d1]],[0,0,1]);f([[t0,y0,d0],[t0,y0,d1],[t0,y1,d1],[t0,y1,d0]],[-1,0,0]);f([[t1,y0,d1],[t1,y0,d0],[t1,y1,d0],[t1,y1,d1]],[1,0,0]);
    f([[t0,y1,d1],[t1,y1,d1],[t1,y1,d0],[t0,y1,d0]],[0,1,0]);f([[t0,y0,d0],[t1,y0,d0],[t1,y0,d1],[t0,y0,d1]],[0,-1,0])};
  const forma=(k,O,H,d,uv,c)=>{const v=a=>a.map(p=>new T.Vector2(p[0],p[1])),pts=[O,...H].flat(),n=nor(0,0,1);for(const f of T.ShapeUtils.triangulateShape(v(O),H.map(v)))for(const i of f)vert(k,W(pts[i][0],pts[i][1],d),n,uv(pts[i]),c)};
  const geo=(g,k,c,m)=>{if(m)g.applyMatrix4(m);g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,q=col(c);for(let i=0;i<p.count;i++)vert(k,[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],[0,0],q)};
  const mou=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),tub=(a,b,r,c,m=6)=>{const A=new T.Vector3(...a),V=new T.Vector3(...b).sub(A),L=V.length();geo(new T.CylinderGeometry(r,r,L,m,1,true),'obra',c,new T.Matrix4().compose(A.addScaledVector(V,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),V.normalize()),new T.Vector3(1,1,1)))};
  const PICADA=['#b3a183','#a99778','#bcab8e','#a08e72','#b7a78c'],MAO=['#a5694b','#b0765a','#955b41','#b98468'],pedra=i=>PICADA[hash(i)*5|0];
  let ll=1;const flors=(t,y,d)=>{const p=W(t,y,d);geo(new T.CylinderGeometry(.11,.08,.18,7),'obra','#8a4d35',mou(p[0],p[1]+.09,p[2]));for(let i=0;i<6;i++){const g=new T.IcosahedronGeometry(.08+.05*hash(ll++),0);geo(g,'obra',i===5?'#b8453f':['#4f6b33','#5d7a3b','#43602e'][i%3],mou(p[0]+(hash(ll)-.5)*.22,p[1]+.24+hash(ll+.3)*.16,p[2]+(hash(ll+.6)-.5)*.22))}};
  // contorn d'un forat, en sentit antihorari
  const forat=(t,y,w,h,arc)=>{const a=t-w/2,b=t+w/2;if(!arc)return[[a,y],[b,y],[b,y+h],[a,y+h]];const r=w/2,e=y+h-r,o=[[a,y],[b,y]];for(let i=0;i<=12;i++){const g=Math.PI*i/12;o.push([t+Math.cos(g)*r,e+Math.sin(g)*r])}return o};
  const dovelles=(t,y,w,h,g,sd)=>{const r=w/2,e=y+h-r,N=11;for(let i=0;i<N;i++){const A=Math.PI*(i+.03)/N,Z=Math.PI*(i+.97)/N,M=(A+Z)/2,q=(R,a)=>[t+Math.cos(a)*R,e+Math.sin(a)*R],R2=r+g,c=col(pedra(sd+i));for(const[x,z]of[[A,M],[M,Z]])quad('obra',[q(r,x),q(R2,x),q(R2,z),q(r,z)].map(p=>W(p[0],p[1],.03)),nor(0,0,1),null,c)}};
  const brancals=(t,y0,y1,w,sd,maons)=>{const pas=maons?.085:.36;let i=0;for(let y=y0;y<y1-.02;y+=pas,i++)for(const s of[-1,1]){const g=maons?(i%2?.16:.24):((i+(s>0))%2?.17:.27),a=t+s*w/2,b=a+s*g,Y=Math.min(y1,y+pas*(maons?.86:.97));caixa(Math.min(a,b),Math.max(a,b),y,Y,0,.025,(maons?MAO:PICADA)[hash(sd+i*2+s)*(maons?4:5)|0])}};
  const teranyina=(p0,p1,y,sag,c,r)=>{let a=null;for(let i=0;i<=10;i++){const t=i/10,p=[lerp(p0[0],p1[0],t),y-Math.sin(Math.PI*t)*sag,-lerp(p0[1],p1[1],t)];if(a)tub(a,p,r,c,3);a=p}};
  const PROF=.3,LAM='#9c5a2c';
  function element(e,terra,ref,top,id,H){
    const[k,u]=e,op=typeof e[e.length-1]==='object'?e[e.length-1]:{},sd=id*7.3+u*31,t=u*F.L;let y,w,h;
    const baixa=k==='p'||k==='a'||k==='c'||k==='o';if(baixa){[,,w,h]=e;y=terra(t)+.06}else{[,,y,w,h]=e;y+=ref}
    if(k==='b'||!baixa){const m=top-.45-y;if(m<.6)return;h=Math.min(h,m)}
    if(t-w/2<.12||t+w/2>F.L-.12){w=Math.min(w,2*Math.min(t,F.L-t)-.24);if(w<.4)return}
    if(k==='g'){const n=op.n,p=w/n;for(let i=0;i<n;i++){const x=t-w/2+(i+.5)*p,q=p*.74;H.push(forat(x,y,q,h,1));if(op.barana){fons(x,y,q,h,1,'o',{},sd+i);const fe='#2a2826';for(const v of[.06,.98])caixa(x-q/2,x+q/2,y+v,y+v+.03,-.1,-.07,fe);for(let v=x-q/2+.06;v<x+q/2;v+=.11)caixa(v-.007,v+.007,y+.06,y+1,-.09,-.076,fe);continue}fons(x,y,q,h,1,'f',{testos:op.testos,obert:1},sd+i);caixa(x-q/2-.06,x+q/2+.06,y-.09,y,0,.07,pedra(sd+i))}return}
    const arc=k==='a'||op.arc;H.push(forat(t,y,w,h,arc));fons(t,y,w,h,arc,k,op,sd);
    const cap=arc?y+h-w/2:y+h;
    if(op.net||op.pers){if(op.pers&&!arc)caixa(t-w/2-.08,t+w/2+.08,y-.1,y,0,.09,'#a5593f')}
    else if(op.maons){brancals(t,y,cap,w,sd,1);caixa(t-w/2-.24,t+w/2+.24,y+h,y+h+.16,0,.03,VEL)}
    else if(k==='o'&&op.biga){caixa(t-w/2-.25,t+w/2+.25,y+h,y+h+.24,-.05,.05,'#6d5238')}
    else if(k==='c')caixa(t-w/2-.2,t+w/2+.2,y+h,y+h+.26,0,.02,pedra(sd));
    else{brancals(t,y,cap,w,sd);if(arc)dovelles(t,y,w,h,baixa?.36:.22,sd);else{const m=op.llinda?.42:op.marc?.24:.22;caixa(t-w/2-.22,t+w/2+.22,y+h,y+h+m,0,.028,pedra(sd+4))}}
    if(baixa)caixa(t-w/2-.05,t+w/2+.05,y-.35,y,-PROF,.12,k==='c'?'#8f887c':'#a4694c');
    else if(k==='b'){const a=t-w/2-.32,b=t+w/2+.32,d=.62,fe='#23211f';caixa(a-.06,b+.06,y-.15,y-.02,0,d+.06,op.net?'#a8977c':pedra(sd+9));if(!op.net&&!op.pers)caixa(a,b,y-.24,y-.15,0,d-.1,pedra(sd+8));
      for(const yy of[y+.04,y+1])for(const[q0,q1,e0,e1]of[[a,b,d-.02,d+.01],[a,a+.025,0,d],[b-.025,b,0,d]])caixa(q0,q1,yy,yy+.025,e0,e1,fe);
      for(let x=a;x<=b+.01;x+=.115)caixa(x-.006,x+.006,y,y+1,d-.012,d,fe);for(let x=.1;x<d;x+=.115)for(const q of[a,b-.012])caixa(q,q+.012,y,y+1,x,x+.012,fe);
      if(op.ban){const n=nor(0,0,1);quad('ban',[W(a+.05,y-.25,d+.04),W(a+.95,y-.25,d+.05),W(a+.95,y+1.03,d+.03),W(a+.05,y+1.03,d+.03)],n,[[.51,0],[.99,0],[.99,1],[.51,1]],[1,1,1])}
      if(op.testos)for(const x of[a+.2,t,b-.2])flors(x,y,d-.17)}
    else{caixa(t-w/2-.06,t+w/2+.06,y-.08,y,-PROF,.07,op.net?'#9c8a70':op.marc?pedra(sd+3):'#a4694c');if(op.testos)for(const x of[-.2,.2])flors(t+x*w,y,-.06)}
    if(op.reixa){const fe='#2a2826';for(let x=t-w/2+.08;x<t+w/2;x+=.14)caixa(x-.008,x+.008,y,cap+(arc?Math.sqrt(Math.max(0,w*w/4-(x-t)**2)):0),-.04,-.024,fe);for(let q=y+.25;q<cap;q+=.45)caixa(t-w/2,t+w/2,q,q+.02,-.045,-.02,fe)}
    if(op.planta)for(let i=0;i<9;i++){const p=W(t+w*.75+(hash(sd+i)-.5)*.4,y+2.5+(hash(sd+i+.4)-.5)*.35,.2+(hash(sd+i+.7)-.5)*.2);geo(new T.IcosahedronGeometry(.13,0),'obra',['#4f6b33','#5d7a3b'][i%2],mou(...p))}
    if(op.num)caixa(t+w/2+.42,t+w/2+.58,y+2.2,y+2.36,.0,.035,'#d9d8d2')
  }
  function fons(t,y,w,h,arc,k,op,sd){const C=forat(t,y,w,h,arc),n=C.length;
    C.forEach((a,i)=>{const b=C[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)return;quad('obra',[W(a[0],a[1],0),W(b[0],b[1],0),W(b[0],b[1],-PROF),W(a[0],a[1],-PROF)],nor(-(b[1]-a[1])/l,(b[0]-a[0])/l,0),null,col('#93836a'))});
    if(k==='o')return forma('obra',C,[],-PROF-.02,()=>[0,0],col('#0d0b0a'));
    if(op.pers&&(k==='f'||k==='b')){const e=arc?y+h-w/2:y+h,m='#7d4523',R=[[t-w/2,y],[t+w/2,y],[t+w/2,e],[t-w/2,e]],nf=Math.max(2,Math.round(w/.55));forma('persiana',R,[],-.1,p=>[0,(p[1]-y)/.55],col(LAM));if(arc)forma('fusta',[...C.slice(2),[t-w/2,e]].filter((p,i,A)=>!i||Math.hypot(p[0]-A[i-1][0],p[1]-A[i-1][1])>1e-3).filter((p,i,A)=>i<A.length-1||Math.hypot(p[0]-A[0][0],p[1]-A[0][1])>1e-3),[],-.09,p=>[(p[0]-t)/1.6+.5,p[1]/2.4],col('#d98440'));for(let i=0;i<=nf;i++){const x=t-w/2+w*i/nf;caixa(cl(x-.035,t-w/2,t+w/2),cl(x+.035,t-w/2,t+w/2),y,e,-.1,-.06,m)}for(const q of[y,e-.06])caixa(t-w/2,t+w/2,q,q+.06,-.1,-.055,m);return}
    if(k==='f'||k==='b'){const enc=hash(sd*1.9)<.45,m=op.c||(hash(sd)<.5?'#4b3223':'#6a4329'),d=-PROF+.02;forma(enc?'vidreE':'vidre',C,[],-PROF,()=>[0,0],[1,1,1]);if(op.obert&&hash(sd+3)<.5)return;
      const cap=arc?y+h-w/2:y+h;caixa(t-w/2,t-w/2+.07,y,cap,d,d+.05,m);caixa(t+w/2-.07,t+w/2,y,cap,d,d+.05,m);caixa(t-.04,t+.04,y,y+h-.01,d,d+.05,m);caixa(t-w/2,t+w/2,y,y+.08,d,d+.05,m);caixa(t-w/2,t+w/2,cap-.07,cap,d,d+.05,m);
      if(k==='b')caixa(t-w/2,t+w/2,y+.08,y+.62,d,d+.035,m);if(!arc&&h>1.1)caixa(t-w/2,t+w/2,y+h*.62,y+h*.62+.04,d,d+.045,m);return}
    const c=col(op.c).map(v=>v*1.9);forma('fusta',C,[],-PROF,p=>[(p[0]-t)/1.2+.5,(p[1]-y)/2.4],c);
    if(op.vidre)caixa(t+w*.18,t+w*.4,y+.3,y+h-.15,-PROF,-PROF+.02,'#2b3134');
    if(k==='c'||w>1.3)caixa(t-.012,t+.012,y,y+h-.02,-PROF,-PROF+.006,'#1c120c');
    if(k!=='c'){caixa(t+w*.3,t+w*.36,y+1.02,y+1.08,-PROF,-PROF+.07,'#2a2522')}else for(const s of[-1,1])for(const q of[.45,h-.55])caixa(s<0?t-w/2:t+.12*w,s<0?t-.12*w:t+w/2,y+q,y+q+.05,-PROF,-PROF+.012,'#241b16')
  }
  const vidreFanal=[];
  function fanal(t,y){const p=d=>W(t,y,d),fe='#1b1d1c',o=p(.95);tub(p(0),p(.95),.022,fe);tub(W(t,y-.42,0),p(.62),.016,fe);for(let i=0;i<9;i++){const a=i/8*Math.PI*1.7,b=(i+1)/8*Math.PI*1.7;if(i<8)tub(W(t,y-.15+Math.sin(a)*.1,.28+Math.cos(a)*.1),W(t,y-.15+Math.sin(b)*.1,.28+Math.cos(b)*.1),.011,fe,4)}
    caixa(t-.03,t+.03,y-.5,y+.12,0,.03,fe);geo(new T.CylinderGeometry(.05,.09,.12,8),'obra',fe,mou(o[0],o[1]+.06,o[2]));geo(new T.CylinderGeometry(.2,.11,.42,10,1,true),'fanal','#ffffff',mou(o[0],o[1]+.33,o[2]));geo(new T.SphereGeometry(.22,12,6,0,6.3,0,1.57),'obra',fe,mou(o[0],o[1]+.54,o[2]));geo(new T.CylinderGeometry(.23,.23,.05,12),'obra',fe,mou(o[0],o[1]+.54,o[2]));geo(new T.SphereGeometry(.045,6,5),'obra',fe,mou(o[0],o[1]+.8,o[2]));
    Mundo.carrer.faroles.push(o[0],o[1]+.33,o[2])}
  // ---------- façanes ----------
  let ultim=-99;cases.sort((a,b)=>a.pr.e.s-b.pr.e.s);
  for(const{q,C,pr,E}of cases){const b=q.b,mur='mur'+C.m,to=C.tint?col(C.tint):col(['#ffffff','#f2eee6','#e6e0d6'][hash(q.id*5.1)*3|0]);
    const mid=(()=>{const s=q.P.map(p=>-p[0]*Math.sin(b.a)+p[1]*Math.cos(b.a)),lo=Math.min(...s),hi=Math.max(...s);return{m:(lo+hi)/2,hw:(hi-lo)/2}})(),RY=(x,n)=>b.y1+(b.ytop-b.y1)*(1-Math.abs(-x*Math.sin(b.a)+n*Math.cos(b.a)-mid.m)/mid.hw);
    for(const e of E){const L=e.L;F={a:e.a,d:[(e.c[0]-e.a[0])/L,(e.c[1]-e.a[1])/L],N:e.N,L};const X=t=>[e.a[0]+F.d[0]*t,e.a[1]+F.d[1]*t],terra=t=>{const p=X(t);return S(p[0]+e.N[0]*.15,p[1]+e.N[1]*.15)};
      const y0=Math.min(terra(0),terra(L))-1,A=[[0,y0],[L,y0]],n=Math.max(1,Math.ceil(L/2));for(let i=n;i>=0;i--)A.push([L*i/n,RY(...X(L*i/n))]);
      const H=[],ref=terra(L/2),top=Math.min(RY(...X(.05)),RY(...X(L-.05)));let ob=null;
      if(!e.mitgera&&L>1.5)ob=PLACA[q.id]?C.e[e.i]:C.e?(Array.isArray(C.e)?(e===pr?C.e:null):C.e[e.i])||(L>4.5?inventa(L,C.h,q.id+e.i):null):inventa(L,C.h,q.id+e.i);
      if(ob)for(const o of ob)element(o,terra,ref,top,q.id,H);
      const du=q.id*1.37%1,[su,sv]=C.m===1?[2.8,2.24]:[2.2,2.2];forma(mur,A,H,0,C.m===4?p=>[p[0]+e.i*7.3+q.id,C.banda?(p[1]-ref-C.banda)/100+(p[1]-ref<0?0:0):1+(p[1]-ref)/100]:p=>[p[0]/su+du,p[1]/sv],to);
      if(C.banda&&!e.mitgera){const Q=(H||[]).filter(h=>h.some(p=>p[1]>ref+C.banda)&&h[0][1]<ref+C.banda).map(h=>[Math.min(...h.map(p=>p[0]))-.12,Math.max(...h.map(p=>p[0]))+.12]).sort((a,b)=>a[0]-b[0]);let x=0;for(const[a,z]of[...Q,[L,L]]){if(a>x)caixa(x,a,ref+C.banda,ref+C.banda+.07,0,.07,'#a5593f');x=Math.max(x,z)}caixa(-.06,L+.06,ref+C.roca-.12,ref+C.roca,0,.16,'#a98f74')}
      if(C.placa&&C.placa[0]===e.i){const[,t,y]=C.placa,z=.05;caixa(t-.33,t+.33,ref+y,ref+y+.46,0,z-.01,'#8a4a35');quad('retol',[W(t-.3,ref+y+.03,z),W(t+.3,ref+y+.03,z),W(t+.3,ref+y+.43,z),W(t-.3,ref+y+.43,z)],nor(0,0,1),[[0,0],[1,0],[1,1],[0,1]],[1,1,1])}
      if(Array.isArray(C.fanal)&&C.fanal[0]===e.i)fanal(C.fanal[1],ref+C.fanal[2]);
      if(!ob)continue;
      if(Math.abs(F.d[0]*Math.cos(b.a)+F.d[1]*Math.sin(b.a))>.97){ // ràfec de maons i canaló
        const y=b.y1;caixa(-.05,L+.05,y-.22,y-.13,0,.1,'#a87a5b');for(let t=.06;t<L-.05;t+=.2)caixa(t,t+.11,y-.13,y-.05,0,.2,MAO[hash(t+q.id)*4|0]);caixa(-.05,L+.05,y-.05,y+.02,0,.26,'#a87a5b');
        const r=.075,g=C.baix[0];for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/5,z=a+Math.PI/5,P=(a,t)=>W(t,y+.0+Math.sin(a)*r,.45+Math.cos(a)*r);quad('obra',[P(a,-.1),P(a,L+.1),P(z,L+.1),P(z,-.1)],nor(0,Math.sin((a+z)/2),Math.cos((a+z)/2)),null,col(g))}
        const t=cl(C.baix[1]*L,.12,L-.12);if(e===pr){tub(W(t,y-.07,.45),W(t,y-.38,.07),.045,g);tub(W(t,y-.38,.07),W(t,terra(t)-.1,.07),.045,g);for(let q=terra(t)+1;q<y-.6;q+=1.9)caixa(t-.06,t+.06,q,q+.04,0,.12,g)}}
      if(e===pr&&!PLACA[q.id]){tub(W(0,ref+2.86,.03),W(L,ref+2.82,.03),.018,'#26221f',4);tub(W(0,ref+2.8,.035),W(L,ref+2.78,.035),.012,'#1d1b1a',4);
        if(C.gas){const t=C.gas*L;caixa(t-.13,t+.13,terra(t)+.45,terra(t)+.95,0,.04,'#c9cbc9');caixa(t-.12,t+.12,ref+3,ref+3.4,0,.14,'#cfcfca');tub(W(t,terra(t)+.95,.03),W(t,ref+3,.03),.016,'#222')}
        else{const t=(hash(q.id+2)<.5?.06:.94)*L;caixa(t-.13,t+.13,terra(t)+.4,terra(t)+.8,0,.02,'#c2c3bf')}
        if(!PLACA[q.id]&&(C.fanal||(e.e.s-ultim>17&&!CASES[q.id]))){const y=Math.min(ref+4.35,top-1.3);fanal(cl((C.fanal||.5+(L>3?.5/Math.max(1,Math.round(L/3.1))*(Math.round(L/3.1)%2?1:0):0))*L,.3,L-.3),y);ultim=e.e.s}}
    }}
  // ---------- banderes de banda a banda ----------
  let nb=0;const paret=(q,s)=>{for(let d=.8;d<6;d+=.1){const x=q.x-q.dn*s*d,n=q.n+q.dx*s*d;if(this.a(x,n))return[x,n]}return null};
  for(let s=96;s<124;s+=5.2){const q=en(s),a=paret(q,1),b=paret(q,-1);if(!a||!b)continue;const y=S(q.x,q.n)+4.75,L=Math.hypot(b[0]-a[0],b[1]-a[1]);teranyina(a,b,y,.12,'#d5d2ca',.008);const N=[q.dx,0,-q.dn];
    for(const u of L>3.3?[.29,.71]:[.5]){const esc=nb++%2,w=.9,h=esc?1.65:1.35,ux=(b[0]-a[0])/L,un=(b[1]-a[1])/L,cx=lerp(a[0],b[0],u),cn=lerp(a[1],b[1],u),y1=y-Math.sin(Math.PI*u)*.12-.01,G=(i,j)=>{const t=(i/6-.5)*w,v=j/8,o=Math.sin(i*1.25+nb)*.045*(.25+v)+v*.12*Math.sin(nb*2.1);return[cx+ux*t+q.dx*o,y1-v*h,-(cn+un*t+q.dn*o)]},U=(i,j)=>[(esc?.005:.505)+i/6*.49,1-j/8];
      for(let i=0;i<6;i++)for(let j=0;j<8;j++){const k=Math.cos(i*1.25+nb)*.3;const n=new T.Vector3(N[0]+ux*k,0,N[2]-un*k).normalize().toArray();quad('ban',[G(i,j+1),G(i+1,j+1),G(i+1,j),G(i,j)],n,[U(i,j+1),U(i+1,j+1),U(i+1,j),U(i,j)],[1,1,1])}}}
  // ---------- jardí de la plaça: plàtan, jardinera, arbustos i muret ----------
  {F=null;const U=(x,n,h)=>new T.Vector3(x,S(x,n)+h,-n),pal=(a,b,r0,r1)=>{const d=b.clone().sub(a),L=d.length(),G=new T.CylinderGeometry(r1,r0,L*1.02,14,3,true),m=new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1));const g=G.applyMatrix4(m).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)vert('escorca',[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],[u.getX(i)*Math.max(1,Math.round(r0*5)),p.getY(i)/2.2],[1,1,1])};
   let k=0;const PLATANS=[[-198.8,139.4],[-204.2,135]]; // el segon treu una branca per l'esquerra de la foto
   const carta=(o,w,c,b='fullam')=>{const a=hash(++k)*6.283,z=hash(k+.3)*2-1,s=Math.sqrt(1-z*z),n=new T.Vector3(s*Math.cos(a),z,s*Math.sin(a)),ux=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(w),vy=n.clone().cross(ux);quad(b,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([f,h])=>[o.x+ux.x*f+vy.x*h,o.y+ux.y*f+vy.y*h,o.z+ux.z*f+vy.z*h]),[n.x*.4,.85,n.z*.4],[[0,0],[1,0],[1,1],[0,1]],c)};
   PLATANS.forEach(([X,N],iq)=>{const q=U(X,N,4.7),P=(a,r,h)=>new T.Vector3(q.x+Math.cos(a)*r,q.y+h,q.z-Math.sin(a)*r);pal(U(X,N,-.3),U(X,N,.5),.56,.45);pal(U(X,N,.45),q,.45,.41);const T0=q.clone();
   const gir=iq*2.2,fulles=[];[[.4,1.7,2],[1.9,1.5,2.3],[3.3,1.9,1.9],[4.8,1.6,2.2]].forEach(([a,r,h],i)=>{a+=gir;const e=P(a,r,h);pal(T0,e,.33,.22);for(const s of[-.45,.4]){const f=P(a+s,r+1.7,h+1.7+hash(i+s)*.6);pal(e,f,.18,.1);for(const z of[-.3,.35]){const w=P(a+s+z*.7,r+2.9,h+2.9+hash(i+s+z));pal(f,w,.08,.03);fulles.push(f.clone().lerp(w,.6),w)}}});
   for(const o of fulles)for(let i=0;i<26;i++)carta(o.clone().add(new T.Vector3((hash(k+.1)-.5)*3,(hash(k+.2)-.5)*2,(hash(k+.4)-.5)*3)),.34+.14*hash(k+.5),[1.05,1.15,.7].map(v=>v*(.75+.45*hash(k+.7))))});
   const mata=(x,n,r,h,c,Q)=>{for(let i=0;i<Q;i++){const a=hash(++k+.11)*6.283,t=hash(k+.21),e=Math.sqrt(hash(k+.31)),f=h>r*2?Math.sin(Math.PI*Math.min(1,.12+t*.88))**.7:Math.sqrt(1-t*t);carta(U(x+Math.cos(a)*r*f*e,n+Math.sin(a)*r*f*e,.15+t*h),.2+.1*hash(k+.41),c.map(v=>v*(.55+.6*t)*(.8+.3*hash(k+.6))))}};
   const flo=cap.px0<4096?.6:1;for(const[X,N]of PLATANS){mata(X-1.2,N-.9,.8,1.1,[.75,1,.5],190*flo|0);mata(X-.1,N-1.5,.75,1,[.8,1.05,.5],170*flo|0);mata(X+1.45,N+.2,.85,1.2,[.7,.95,.45],190*flo|0)}mata(-197.6,147,1.05,2.9,[.7,.9,.42],420*flo|0);mata(-200.6,147.4,.7,1.1,[.75,1,.5],140*flo|0);mata(-208.2,144.9,.9,1.2,[.7,.9,.42],170*flo|0);mata(-207,145.7,.8,1.1,[.7,.9,.42],150*flo|0);
   const mur=(a,b,h,w,cap_)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L];F={a,d,N:[d[1],-d[0]],L};const y=Math.max(S(...a),S(...b)),y0=Math.min(S(...a),S(...b))-.3;for(const[o,sg]of[[w/2,1],[-w/2,-1]])quad('mur1',[W(0,y0,o),W(L,y0,o),W(L,y+h,o),W(0,y+h,o)],nor(0,0,sg),[[0,y0/2.2],[L/2.8,y0/2.2],[L/2.8,(y+h)/2.2],[0,(y+h)/2.2]],[1,.96,.9]);for(const t of[0,L])quad('mur1',[W(t,y0,-w/2),W(t,y0,w/2),W(t,y+h,w/2),W(t,y+h,-w/2)],nor(t?1:-1,0,0),[[0,0],[.12,0],[.12,.4],[0,.4]],[1,.96,.9]);for(let t=0;t<L-.05;t+=.62)caixa(t,Math.min(L,t+.6),y+h,y+h+.09,-w/2-.06,w/2+.06,cap_[hash(t+a[0])*cap_.length|0])};
   for(const[X,N]of PLATANS){const j=[[X-2.3,N-2],[X+1.2,N-2.7],[X+2.4,N+.9],[X-1.1,N+1.6]];j.forEach((a,i)=>mur(a,j[(i+1)%4],.38,.24,['#c4a183','#b99577','#cbaa8c']));const c=j.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);quad('obra',j.map(p=>[p[0],S(...c)+.3,-p[1]]),[0,1,0],null,col('#5d4636'))}
   mur([-196.3,140],[-192.6,139.2],1,.42,['#b5826a','#a97660','#bd8f76'])}
  // ---------- creu de terme de la plaça de la Creu, segons la descripció del patrimoni ----------
  // podi piramidal de carreus, base circular, pilar quadrat de cantells aixamfranats acabat en bola, i creu de ferro
  {const[x,n]=CREU,y=S(x,n),pedra=(g,h,k='mur1',t0='#d9d0bc')=>{g.applyMatrix4(mou(x,y+h,-n));g=g.index?g.toNonIndexed():g;const a=g.attributes.position,b=g.attributes.normal,c=g.attributes.uv,e=g.parameters;for(let i=0;i<a.count;i++){const nx=b.getX(i),nz=b.getZ(i),t=Math.abs(nx)>.6?a.getZ(i):a.getX(i);vert(k,[a.getX(i),a.getY(i),a.getZ(i)],[nx,b.getY(i),nz],[t/2.8,(b.getY(i)>.7?a.getZ(i):a.getY(i))/2.2],k==='mur1'?[.98,.95,.88]:col(t0))}};
   let h=-.35;[[2,.6],[1.5,.25],[1.05,.25]].forEach(([w,d])=>{pedra(new T.BoxGeometry(w,d,w),h+d/2);h+=d});
   pedra(new T.CylinderGeometry(.36,.42,.34,24),h+.17,'obra','#a89c84');h+=.34;
   const a=.15,b=.1,sh=new T.Shape([[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(sh,{depth:2.5,bevelEnabled:false});g.rotateX(-Math.PI/2);pedra(g,h,'obra','#b3a78f');h+=2.5;
   pedra(new T.SphereGeometry(.19,18,12),h+.12,'obra','#a89c84');h+=.28;
   const Y=y+h;tub([x,Y,-n],[x,Y+.75,-n],.022,'#26221f');tub([x-.23,Y+.48,-n],[x+.23,Y+.48,-n],.022,'#26221f');for(const d of[-.23,.23])geo(new T.SphereGeometry(.04,8,6),'obra','#26221f',mou(x+d,Y+.48,-n));geo(new T.SphereGeometry(.04,8,6),'obra','#26221f',mou(x,Y+.77,-n))}
  // ---------- paviment de lloses ----------
  const g=new T.Group(),px=[],pn=[],pu=[],pd=[],pas=.5,V=new Map(),vora=(x,n)=>{let m=9;for(const c of this.prop){if(Math.hypot(c.P[0][0]-x,c.P[0][1]-n)>40)continue;for(let i=0;i<c.P.length;i++){const a=c.P[i],b=c.P[(i+1)%c.P.length],dx=b[0]-a[0],dn=b[1]-a[1],t=cl(((x-a[0])*dx+(n-a[1])*dn)/(dx*dx+dn*dn||1),0,1),d=Math.hypot(x-a[0]-dx*t,n-a[1]-dn*t);if(d<m)m=d}}return m};
  const vt=(i,j)=>{const k=i*10000+j;let v=V.get(k);if(!v){const x=i*pas,n=j*pas,e=eix(x,n),h=.6,gx=(S(x-h,n)-S(x+h,n))/2/h,gn=(S(x,n-h)-S(x,n+h))/2/h,m=Math.hypot(gx,1,gn);V.set(k,v={e,f:Math.max(e.d-AMPLE,S0-3-e.s),p:[x,S(x,n)+.05,-n],n:[gx/m,1/m,-gn/m],u:[x/6,n/6],d:e.d<AMPLE+1?(this.a(x,n)?-1:1)*vora(x,n):9})}return v};
  const x0=Math.min(...EIX.map(p=>p[0]))-6,x1=-160,n0=150,n1=250;
  for(let i=Math.floor(x0/pas);i<x1/pas;i++)for(let j=n0/pas;j<n1/pas;j++){const q=[vt(i,j),vt(i+1,j),vt(i+1,j+1),vt(i,j+1)];if(q.every(v=>v.f>0)||q.every(v=>v.d<-.4))continue;for(const k of[0,1,3,1,2,3]){const v=q[k];px.push(...v.p);pn.push(...v.n);pu.push(...v.u);pd.push(v.f,v.d)}}
  const tex=(im,c=1)=>{const t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=cap.aniso;t.needsUpdate=true;return t};
  const uR={value:.38},nf=this.faroles.length/3,uF={value:Array.from({length:nf},(_,i)=>new T.Vector3(...this.faroles.slice(i*3,i*3+3)))},uL={value:0},rebot=s=>{s.uniforms.uR=uR;s.uniforms.uF=uF;s.uniforms.uL=uL;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uR,uL;uniform vec3 uF['+nf+'];varying vec3 vP;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uR;if(uL>.01){float q=0.;for(int i=0;i<'+nf+';i++){vec3 v=uF[i]-vP;q+=1./(1.+dot(v,v)*.22);}totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*q*uL;}')};
  const mp=new T.MeshLambertMaterial({map:tex(img.lloses),color:'#d6d2cb',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  mp.onBeforeCompile=s=>{rebot(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aD;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vD;').replace('#include <map_fragment>',`if(vD.x>0.)discard;
    float gris=dot(texture2D(map,vMapUv*3.7).rgb,vec3(.33))*2.6;
    #include <map_fragment>
    float o=.42+.1*(gris-1.);diffuseColor.rgb=mix(vec3(.27,.245,.21)*(.75+.25*gris),diffuseColor.rgb,smoothstep(o,o+.03,vD.y));diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,.35,vD.y));`)};
  const gp=new T.BufferGeometry(),at=(a,k)=>new T.Float32BufferAttribute(a,k);gp.setAttribute('position',at(px,3));gp.setAttribute('normal',at(pn,3));gp.setAttribute('uv',at(pu,2));gp.setAttribute('aD',at(pd,2));const ter=new T.Mesh(gp,mp);ter.receiveShadow=true;g.add(ter);
  const disc=(s,o,r,c,h)=>{const q=en(s),x=q.x-q.dn*o,n=q.n+q.dx*o,P=a=>[x+Math.cos(a)*r,S(x+Math.cos(a)*r,n+Math.sin(a)*r)+h,-(n+Math.sin(a)*r)],o0=[x,S(x,n)+h,-n];for(let i=0;i<20;i++)for(const v of[o0,P(i*Math.PI/10),P((i+1)*Math.PI/10)])vert('terra',v,[0,1,0],[0,0],col(c))};
  for(const[s,o]of[[74,.2],[97,0],[112,-.3],[131,.2],[146,0]]){disc(s,o,.36,'#2f2a28',.062);disc(s,o,.31,'#4a423e',.066);disc(s,o,.17,'#38322f',.07);disc(s,o,.13,'#4f4743',.074)}
  {const q=en(113.6),f=(a,b,h,c)=>quad('terra',[[a[0],b[0]],[a[1],b[0]],[a[1],b[1]],[a[0],b[1]]].map(([u,v])=>{const x=q.x-q.dn*u+q.dx*v,n=q.n+q.dx*u+q.dn*v;return[x,S(x,n)+h,-n]}),[0,1,0],null,col(c));f([-.75,.75],[-.13,.13],.064,'#4a4643');for(let i=0;i<20;i++)f([-.71+i*.073,-.675+i*.073],[-.1,.1],.07,'#0c0b0b')}
  // ---------- materials ----------
  const fusta=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#d8d0c8';x.fillRect(0,0,256,512);for(let i=0;i<8;i++){const v=195+45*hash(i+3)|0;x.fillStyle=`rgb(${v},${v-5},${v-10})`;x.fillRect(i*32+1,0,30,512);x.fillStyle='#1c1512';x.fillRect(i*32,0,1.5,512)}for(let i=0;i<900;i++){x.fillStyle=hash(i)<.6?'#00000018':'#ffffff14';x.fillRect(hash(i+.1)*256,hash(i+.2)*512,1,20+hash(i+.3)*90)}for(const y of[70,250,440])for(let i=0;i<8;i++){x.fillStyle='#120e0c';x.beginPath();x.arc(i*32+16,y,2.4,0,7);x.fill()}return tex(c)})();
  const llenc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return tex(c)};
  const lam=llenc(32,256,x=>{for(let i=0;i<8;i++){const g=x.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#fff');g.addColorStop(.62,'#b9b0a8');g.addColorStop(.68,'#1a1412');g.addColorStop(1,'#2a201b');x.fillStyle=g;x.fillRect(0,i*32,32,32)}});
  const retol=llenc(384,256,x=>{x.fillStyle='#c98d78';x.fillRect(0,0,384,256);x.strokeStyle='#5b2a1e';x.lineWidth=5;x.strokeRect(12,12,360,232);x.fillStyle='#3b1a12';x.textAlign='center';x.font='600 46px Georgia,serif';['PLAÇA','DE',"L'U D'OCTUBRE",'DE 2017'].forEach((t,i)=>x.fillText(t,192,64+i*54,340))});
  const esc=llenc(256,512,x=>{x.fillStyle='#a3a48c';x.fillRect(0,0,256,512);const C=['#8b8d74','#b9b89c','#d3cfae','#75795f','#c5b994','#9a8f74'];for(let i=0;i<260;i++){const a=hash(i)*256,b=hash(i+.3)*512,r=5+hash(i+.6)*17,h=r*(1.2+hash(i+.8)*1.6);for(const dx of[-256,0,256])for(const dy of[-512,0,512]){x.fillStyle=C[hash(i+.9)*6|0];x.beginPath();for(let k=0;k<9;k++){const t=k/9*6.283,q=.65+.5*hash(i*9+k);x.lineTo(a+dx+Math.cos(t)*r*q,b+dy+Math.sin(t)*h*q)}x.fill()}}});
  const full=llenc(128,128,x=>{for(let i=0;i<26;i++){x.save();x.translate(18+hash(i)*92,18+hash(i+.4)*92);x.rotate(hash(i+.8)*6.3);x.fillStyle=['#7f9b4a','#6d8b3e','#93ab5c','#5c7834'][hash(i+.2)*4|0];x.beginPath();x.ellipse(0,0,6,14,0,0,7);x.fill();x.restore()}});
  const M={mur1:{map:tex(img.pedra1)},mur2:{map:tex(img.pedra2)},obra:{},fusta:{map:fusta},vidre:{color:'#1c242b'},vidreE:{color:'#20262b',emissive:'#ffa851'},persiana:{map:lam},retol:{map:retol},escorca:{map:esc},fullam:{map:full,alphaTest:.4},mur4:{},ban:{map:tex(img.banderes),color:'#ffffff'},fanal:{color:'#e9e4d6',emissive:'#ffc98a'},terra:{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}};
  const mP={value:M.mur1.map},mR={value:M.mur2.map};for(const k in B){const b=B[k],G=new T.BufferGeometry();G.setAttribute('position',at(b.p,3));G.setAttribute('normal',at(b.n,3));G.setAttribute('uv',at(b.u,2));G.setAttribute('color',at(b.c,3));const m=mats[k]=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...M[k]});if(!/vidre|fanal/.test(k))m.onBeforeCompile=k==='mur4'?s=>{rebot(s);s.uniforms.mP=mP;s.uniforms.mR=mR;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vM;uniform sampler2D mP,mR;\n'+Mundo.RUIDO).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 m=vec2(vM.x,vM.y*100.);vec3 c=diffuseColor.rgb;float q=vn(m*.7),z=vn(m*vec2(3.5,.8)),w=max(fwidth(m.x),fwidth(m.y));c*=.9+.12*q+.07*z+.1*(vn(m*28.)-.5)*(1.-smoothstep(.02,.12,w));if(m.y>50.)c=mix(c,c*vec3(.86,.83,.8),smoothstep(.62,.85,vn(m*vec2(.9,.35)+7.)));vec3 p=texture2D(mP,m/vec2(3.6,2.9)).rgb*vec3(.82,.74,.66),r=texture2D(mR,m/vec2(5.2,3.6)).rgb*vec3(1.08,.98,.9);if(m.y<0.)c=m.y<-3.05?r:p;diffuseColor.rgb=c;}`)}:rebot;m.customProgramCacheKey=()=>k==='mur4'?'mur4':'rebot'+(M[k].map?1:0);const o=new T.Mesh(G,m);o.castShadow=k!=='terra';o.receiveShadow=true;g.add(o)}
  this.nit=(n,llum=1)=>{uR.value=.38*(1-n)*llum;uL.value=n*1.3;if(mats.vidreE)mats.vidreE.emissiveIntensity=n*.9;if(mats.fanal)mats.fanal.emissiveIntensity=n*2.2};this.nit(0);return g}
};
})();
