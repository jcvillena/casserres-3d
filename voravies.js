'use strict';
// Voreres amb vorada, parterres i passos de vianants. Dades: voreres.js, fet per voreres.py
(()=>{
const T=THREE,hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
// rotonda de la carretera de Casserres, mesurada a l'ortofoto: illa de terra, anell de formigó, calçada i tres illetes pintades
const ROT=Mundo.ROT={x:-154.3,n:360.5,r0:9.8,r1:12,r2:20.9,illes:[[[-165.3,377.4],[-170.2,372.8],[-178.2,384.4]],[[-172.3,351.1],[-167.7,345.5],[-183.8,336.8]],[[-143.9,342.7],[-137.6,347.3],[-130.3,332.6]]]};
const cim=d=>.3+.65*(1-(d/ROT.r0)**2); // alçada de la terra de l'illa
ROT.plantes=[[-5.7,1.5,1.2,2.2],[0,-5.7,1.7,3.6],[5.8,-4,1,1.7],[2,6.4,1.1,1.8],[-4.3,4.6,1.3,2.4],[6,2.8,.9,1.6],[-6.3,-4,.9,1.5],[2.6,.8,.8,1.3]].map(([x,n,h,w],i)=>({x:ROT.x+x,n:ROT.n+n,h,w,u:0,dist:0,y:cim(Math.hypot(x,n))-.1,tipus:'arbust',color:['#55753a','#6b8046','#4b6338'][i%3]}));
Mundo.voreres=(cap,V=window.VORERES)=>{
  const g=new T.Group(),uD={value:1};Mundo.vorNit=n=>{uD.value=1-n};if(!V)return g;
  const at=(a,k)=>new T.Float32BufferAttribute(a,k),S=Mundo.suelo,H=.12,llenc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=cap.aniso;return t};
  // panot de quatre pastilles, 1,6 m de costat
  const panot=llenc(512,512,x=>{x.fillStyle='#8f887c';x.fillRect(0,0,512,512);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=188+26*hash(i*9+j)|0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const w=v+8*hash(i+j*7+a*3+b)-4|0;x.fillStyle=`rgb(${w},${w-7},${w-18})`;x.fillRect(i*64+1.5+a*31,j*64+1.5+b*31,29.5,29.5)}}for(let i=0;i<2600;i++){x.fillStyle=hash(i)<.5?'#0000000d':'#ffffff12';x.fillRect(hash(i+.3)*512,hash(i+.6)*512,3+hash(i)*5,2)}});
  const terra=llenc(256,256,x=>{x.fillStyle='#6b5642';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){x.fillStyle=['#55432f80','#80694f80','#4f5a2c70','#8f785c60'][hash(i)*4|0];x.beginPath();x.arc(hash(i+.3)*256,hash(i+.6)*256,1+hash(i+.8)*3,0,7);x.fill()}});
  const mat=(o,clau)=>{const m=new T.MeshLambertMaterial(o);m.onBeforeCompile=s=>{s.uniforms.uD=uD;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uD;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.18*uD;')};m.customProgramCacheKey=()=>'vor'+clau;return m};
  const malla=(p,n,u,c,m)=>{const G=new T.BufferGeometry();G.setAttribute('position',at(p,3));G.setAttribute('normal',at(n,3));if(u)G.setAttribute('uv',at(u,2));if(c)G.setAttribute('color',at(c,3));const o=new T.Mesh(G,m);o.receiveShadow=true;g.add(o)};
  const sobre=([X,I],h,m,esc)=>{const p=[],n=[],u=[];for(const i of I){const x=X[2*i]/100,k=X[2*i+1]/100;p.push(x,S(x,k)+h,-k);n.push(0,1,0);u.push(x/esc,k/esc)}malla(p,n,u,null,m)};
  sobre(V.v,H,mat({map:panot},'p'),1.6);sobre(V.t,H-.03,mat({map:terra},'t'),2);
  // vorades: pedra de 15 cm a la vora, amb la cara vertical cap al carrer
  {const p=[],n=[],c=[],K=new T.Color(),rgb=s=>{K.set(s);return[K.r,K.g,K.b]},PED=rgb('#c3bcae'),GRO=rgb('#d3a33a'),G=V.g.map(v=>v/100),w=.14;
    for(const L of[...V.k,...V.kt])for(let i=0;i+3<L.length;i+=2){const a=[L[i]/100,L[i+1]/100],b=[L[i+2]/100,L[i+3]/100],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.02)continue;const N=[(b[1]-a[1])/l,-(b[0]-a[0])/l],ya=S(...a),yb=S(...b),gr=a[0]>G[0]-.1&&a[0]<G[2]+.1&&a[1]>G[1]-.1&&a[1]<G[3]+.1,k=.9+.16*hash(a[0]*3+a[1]),col=(gr?GRO:PED).map(v=>v*k),q=(P,m,cc)=>{for(const j of[0,1,2,0,2,3]){p.push(...P[j]);n.push(...m);c.push(...cc)}};
      q([[a[0],ya-.25,-a[1]],[b[0],yb-.25,-b[1]],[b[0],yb+H+.004,-b[1]],[a[0],ya+H+.004,-a[1]]],[N[0],0,-N[1]],col.map(v=>v*.86));
      q([[a[0],ya+H+.006,-a[1]],[b[0],yb+H+.006,-b[1]],[b[0]-N[0]*w,yb+H+.006,-b[1]+N[1]*w],[a[0]-N[0]*w,ya+H+.006,-a[1]+N[1]*w]],[0,1,0],col)}
    malla(p,n,null,c,mat({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2},'k'))}
  // ratlles dels passos de vianants, partides perquè segueixin el pendent
  {const p=[],n=[];for(const q of V.z){const P=[0,2,4,6].map(i=>[q[i]/100,q[i+1]/100]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let i=0;i<3;i++){const A=mix(P[0],P[1],i/3),B=mix(P[0],P[1],(i+1)/3),C=mix(P[3],P[2],(i+1)/3),D=mix(P[3],P[2],i/3);for(const v of[A,B,C,A,C,D]){p.push(v[0],S(...v)+.035,-v[1]);n.push(0,1,0)}}}
    malla(p,n,null,null,mat({color:'#e8e6df',polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8},'z'))}
  // rotonda
  {const{x:cx,n:cn,r0,r1,r2}=ROT,N=96,P=(r,a,h)=>{const x=cx+Math.cos(a)*r,n=cn+Math.sin(a)*r;return[x,S(x,n)+h,-n]},anell=(ra,ha,rb,hb,m,esc)=>{const p=[],n=[],u=[],s=Math.hypot(rb-ra,hb-ha),nr=(ha-hb)/s*Math.sign(rb-ra||1),ny=Math.abs(rb-ra)/s;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,q=[P(ra,a,ha),P(rb,a,hb),P(rb,b,hb),P(ra,b,ha)],w=[a,a,b,b];for(const j of[0,1,2,0,2,3]){p.push(...q[j]);n.push(Math.cos(w[j])*nr,ny,-Math.sin(w[j])*nr);u.push(q[j][0]/esc,q[j][2]/esc)}}malla(p,n,u,null,m)};
    const F=c=>mat({color:c,side:T.DoubleSide},'r'),vora=F('#c9c3b6'),formigo=mat({color:'#bdb3a0',side:T.DoubleSide},'r'),roja=mat({map:terra,color:'#d8a08f',side:T.DoubleSide},'t');
    anell(r1,H,r1+.001,-.3,vora,1);anell(r1-.18,H,r1,H,vora,1);anell(r0,H+.04,r1-.18,H,formigo,1);anell(r0-.22,.4,r0,.4,vora,1);anell(r0,.4,r0+.001,-.1,vora,1);for(let i=0;i<6;i++){const a=(r0-.2)*i/6,b=(r0-.2)*(i+1)/6;anell(a,cim(a),b,cim(b),roja,2.5)}
    {const p=[],n=[];for(let i=0;i<11;i++){const a=hash(i+.2)*6.28,r=3.4*Math.sqrt(hash(i+.5)),k=.3+.4*hash(i+.8),G=new T.DodecahedronGeometry(k,0).scale(1.2,.75,1),o=P(r,a,cim(r)+k*.2),q=G.attributes.position,w=G.attributes.normal;for(let j=0;j<q.count;j++){p.push(q.getX(j)+o[0],q.getY(j)+o[1],q.getZ(j)+o[2]);n.push(w.getX(j),w.getY(j),w.getZ(j))}}malla(p,n,null,null,F('#b9b1a4'))}
    const p=[],n=[],tira=(a,b,w)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.ceil(L/1.2),u=[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2],m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let i=0;i<k;i++){const c=m(i/k),d=m((i+1)/k);for(const[q,s]of[[c,1],[c,-1],[d,-1],[c,1],[d,-1],[d,1]]){const x=q[0]+u[0]*s,z=q[1]+u[1]*s;p.push(x,S(x,z)+.04,-z);n.push(0,1,0)}}},pt=(r,g)=>[cx+Math.cos(g*Math.PI/180)*r,cn+Math.sin(g*Math.PI/180)*r];
    for(let g=0;g<360;g+=3)tira(pt(r1+.45,g),pt(r1+.45,g+3),.15);
    const E=[134,214,312];for(let g=0;g<360;g+=3)if(E.every(e=>Math.abs(((g+1.5-e+540)%360)-180)>27))tira(pt(r2-.5,g),pt(r2-.5,g+3),.15);
    for(const e of E)for(let g=5;g<24;g+=2.6)tira(pt(r2-.3,e+g),pt(r2-.3,e+g+1.5),.4);
    for(const[a,b,c]of ROT.illes){tira(a,b,.2);tira(b,c,.2);tira(c,a,.2);const L=Math.hypot(c[0]-(a[0]+b[0])/2,c[1]-(a[1]+b[1])/2),m=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];for(let t=.7;t<L-1.2;t+=1.25)tira(m(a,c,t/L),m(b,c,Math.min(1,(t+1)/L)),.5)}
    malla(p,n,null,null,mat({color:'#e8e6df',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8},'z'))}
  return g};
})();
