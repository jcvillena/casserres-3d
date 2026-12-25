'use strict';
// Pont de la carretera de Casserres (accés des de la C-16), segons la foto de Juan Carlos i les ortofotos de l'ICGC de 2020 a 2025.
// Mesurat: juntes de dilatació i ombres dels pilars. t = metres des de l'estrep del poble, l = metres cap al nord-oest de l'eix.
(()=>{
const T=THREE,A=[-44.16,895.19],B=[246.82,1141.12],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],N=[-d[1],d[0]];
const PILARS=[35.5,75.5,115.5,155.5,195.5,235.5,275.5,310.5,345.5],JUNTES=[0,115.5,275.5,L],T0=-34,T1=L+28,M=4.85; // M = mitja amplada
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)},P2=(t,l)=>[A[0]+d[0]*t+N[0]*l,A[1]+d[1]*t+N[1]*l];
let y0,y1;const tl=(x,n)=>{const a=x-A[0],b=n-A[1];return[a*d[0]+b*d[1],a*N[0]+b*N[1]]};
const alt=t=>{if(y0===undefined){y0=Mundo.suelo(...P2(T0,0))+.12;y1=Mundo.suelo(...P2(T1,0))+.12}return y0+(y1-y0)*(t-T0)/(T1-T0)};
const dins=(x,n,m)=>{const[t,l]=tl(x,n);return t>T0&&t<T1&&Math.abs(l)<m?[t,l]:null};
Mundo.pont={dins,P2,alt,T0,T1,PILARS,
 // alçada on es posen els peus: el tauler si s'hi ve de dalt, el terreny si es passa per sota
 peu(x,n,y){const s=Mundo.suelo(x,n),q=dins(x,n,M);if(!q)return s;const a=alt(q[0]);return y>a-2.2?Math.max(a,s):s},
 // les baranes no deixen caure
 limita(w){const q=dins(w.x,w.n,M+2.5);if(!q||w.y<alt(q[0])-1)return;const m=M-.75,s=Mundo.suelo(w.x,w.n);if(Math.abs(q[1])>m&&alt(q[0])-s>1.2){[w.x,w.n]=P2(q[0],Math.sign(q[1])*m)}},
 pila(x,n,y){const q=dins(x,n,2.5);return!!q&&y<alt(q[0])-2&&PILARS.some(p=>Math.abs(q[0]-p)<1.5)},
 // a l'ortofoto la carretera surt pintada al fons de la vall: s'hi copia el bosc del costat
 terra(g,c,half,px){const s=px/(2*half),q=P2(2,0),D=17;g.save();g.setTransform(1,0,0,1,0,0);const U=(t,l)=>{const p=P2(t,l);return[(p[0]+half)*s,(half-p[1])*s]};
  g.beginPath();[[-2,-6.5],[L+2,-6.5],[L+2,6.5],[-2,6.5]].forEach((p,i)=>g[i?'lineTo':'moveTo'](...U(...p)));g.closePath();g.clip();
  const o=U(0,0),e=U(0,-D),X0=Math.min(U(0,0)[0],U(L,0)[0])-40,Y0=Math.min(U(0,0)[1],U(L,0)[1])-40,W=L*s+80,k=document.createElement('canvas');k.width=W;k.height=W;k.getContext('2d').drawImage(c,X0+e[0]-o[0],Y0+e[1]-o[1],W,W,0,0,W,W);g.drawImage(k,X0,Y0);g.restore()},
 malla(){
  const b={formigo:[[],[],[],[]],asfalt:[[],[],[],[]],terra:[[],[],[],[]]},K=new T.Color(),W=(t,y,l)=>{const p=P2(t,l);return[p[0],y,-p[1]]},a=new T.Vector3(),e=new T.Vector3(),n=new T.Vector3();
  const quad=(k,P,c,uv)=>{K.set(c);const g=b[k];a.set(P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]);e.set(P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]);n.crossVectors(a,e).normalize();for(const i of[0,1,2,0,2,3]){g[0].push(...P[i]);g[1].push(n.x,n.y,n.z);g[2].push(...(uv?uv[i]:[P[i][0]*.13+P[i][2]*.13,P[i][1]*.13]));g[3].push(K.r,K.g,K.b)}};
  // secció [l, alçada respecte al tauler] seguida entre t0 i t1; la cara de fora queda a la dreta del recorregut
  const tira=(k,t0,t1,s,c,pas=12)=>{const m=Math.max(1,Math.ceil((t1-t0)/pas));for(let i=0;i<m;i++){const u=t0+(t1-t0)*i/m,v=t0+(t1-t0)*(i+1)/m,yu=alt(u),yv=alt(v);for(let j=0;j<s.length-1;j++){const[p,q]=[s[j],s[j+1]];quad(k,[W(u,yu+p[1],p[0]),W(v,yv+p[1],p[0]),W(v,yv+q[1],q[0]),W(u,yu+q[1],q[0])],Array.isArray(c)?c[j]:c,k==='formigo'?[[u/8,p[1]/8+.02*j],[v/8,p[1]/8+.02*j],[v/8,q[1]/8+.02*j],[u/8,q[1]/8+.02*j]]:null)}}};
  // calçada, ratlles i juntes
  tira('asfalt',T0,T1,[[-M+.4,0],[M-.4,0]],'#8f9093');for(const l of[-3.75,3.75,0])tira('asfalt',T0,T1,[[l-.08,.025],[l+.08,.025]],'#e8e8e4');for(const j of JUNTES)tira('asfalt',j-.22,j+.22,[[-M+.4,.03],[M-.4,.03]],'#2c2d2f');
  // tauler: caixó amb ales; vores amb imposta
  const D0=0,D1=L;for(const s of[-1,1]){const o=[[s*(M-.4),0],[s*(M-.4),.3],[s*M,.3],[s*M,-.42],[s*3.35,-.72],[s*2.95,-3]];tira('formigo',D0,D1,s>0?o:o.slice().reverse(),s>0?['#dcdcd8','#e6e6e2','#d6d8d7','#b4b7b7','#bdc3c5']:['#bdc3c5','#b4b7b7','#d6d8d7','#e6e6e2','#dcdcd8']);
   for(const[t0,t1]of[[T0,D0],[D1,T1]])tira('formigo',t0,t1,(o=>s>0?o:o.reverse())([[s*(M-.4),0],[s*(M-.4),.3],[s*M,.3],[s*M,-.5]]),'#c9c9c5')}
  tira('asfalt',D0,D1,[[2.95,-3],[-2.95,-3]],'#a3b1c6');
  // baranes metàl·liques
  for(const s of[-1,1]){const l=s*(M-.2);for(const h of[.62,.86,1.1])tira('asfalt',T0+4,T1-4,[[l-.035,h-.035],[l-.035,h+.035],[l+.035,h+.035],[l+.035,h-.035],[l-.035,h-.035]],'#b9bdbf',24);
   for(let t=T0+4;t<T1-4;t+=2.5){const y=alt(t);for(const[x,z]of[[.05,0],[0,.05]])quad('asfalt',[W(t-x,y+.28,l-z),W(t+x,y+.28,l+z),W(t+x,y+1.12,l+z),W(t-x,y+1.12,l-z)],'#a4a8aa')}}
  // prismes de formigó (pilars, capitells i estreps)
  const prisma=(t,y,Y,a0,a1,g0,c)=>{const F=[[-g0,-1],[g0,-1],[g0,1],[-g0,1]];F.forEach((p,i)=>{const q=F[(i+1)%4],w=i%2?2*a0:2*g0,x=i*.31;quad('formigo',[W(t+p[0],y,p[1]*a0),W(t+q[0],y,q[1]*a0),W(t+q[0],Y,q[1]*a1),W(t+p[0],Y,p[1]*a1)],c,[[x,y/8],[x+w/8,y/8],[x+w/8,Y/8],[x,Y/8]])});quad('formigo',[W(t-g0,Y,-a1),W(t+g0,Y,-a1),W(t+g0,Y,a1),W(t-g0,Y,a1)],c)};
  for(const t of PILARS){const Y=alt(t)-3,p=[-2.1,2.1].flatMap(l=>[-1.1,1.1].map(u=>Mundo.suelo(...P2(t+u,l)))),g=Math.min(...p)-1.5;prisma(t,g,Y-2,2.1,2.1,1.1,'#cfcfca');prisma(t,Y-2,Y-1,2.1,3,1.12,'#c9c9c4');prisma(t,Y-1,Y-.1,3,3,1.12,'#d2d2cd');for(const l of[-2,2])prisma2(t,Y,l)}
  function prisma2(t,Y,l){quad('formigo',[W(t-.5,Y-.12,l),W(t+.5,Y-.12,l),W(t+.5,Y+.02,l),W(t-.5,Y+.02,l)],'#55585a')}
  // estreps i terraplens: un vessant que baixa fins a trobar el terreny
  for(const[t,s]of[[0,1],[L,-1]]){const y=alt(t),g=Math.min(Mundo.suelo(...P2(t,-4)),Mundo.suelo(...P2(t,4)))-2;prisma(t-s*.6,g,y-.45,M,M,.6,'#b4b4af');
   const R=[],fi=s>0?T0:T1,m=9;for(let i=0;i<m;i++)R.push([fi+(t-fi)*i/(m-1),M,0,1,.35]);for(let i=1;i<=8;i++){const w=i/8*Math.PI/2;R.push([t,M,s*Math.sin(w),Math.cos(w),.35+3*i/8])}
   for(const c of[-1,1]){let ant=null;for(const[u,l,du,dl,b0]of R.concat([[t,0,s,0,3.35]])){const yy=alt(u)-b0,k=1.35;let r=.3;for(;r<34;r+=.4){const q=P2(u+du*r,c*(l+dl*r));if(Mundo.suelo(...q)>=yy-r/k)break}
     const e0=W(u,yy,c*l),q=P2(u+du*r,c*(l+dl*r)),e1=[q[0],Mundo.suelo(...q)-.25,-q[1]];if(ant)quad('terra',c*s>0?[ant[0],e0,e1,ant[1]]:[e0,ant[0],ant[1],e1],['#6f6b45','#756f4a','#68663f'][hash(u*3+r)*3|0]);ant=[e0,e1]}}}
  // formigó encofrat: junta horitzontal cada 4 m i taques suaus
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fdfdf9';x.fillRect(0,0,512,512);for(let i=0;i<260;i++){const v=hash(i)<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${.015+.04*hash(i+.2)})`;x.fillRect(hash(i+.4)*512-40,hash(i+.6)*512,20+hash(i+.8)*150,6+hash(i+.9)*120)}for(let i=0;i<26;i++){const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(60,58,52,.16)');g.addColorStop(1,'rgba(60,58,52,0)');x.fillStyle=g;const u=hash(i+.3)*512;for(const y of[0,256]){x.save();x.translate(0,y);x.fillRect(u,0,2+hash(i)*7,256);x.restore()}}x.fillStyle='rgba(50,50,48,.55)';for(const y of[0,256])x.fillRect(0,y,512,3);
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const G=new T.Group();for(const k in b){const g=new T.BufferGeometry();[['position',3],['normal',3],['uv',2],['color',3]].forEach(([m,z],i)=>g.setAttribute(m,new T.Float32BufferAttribute(b[k][i],z)));const o=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:k==='formigo'?tx:null}));o.castShadow=true;o.receiveShadow=true;G.add(o)}
  return G}};
})();
