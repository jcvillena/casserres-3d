'use strict';
// Parc dels Avets: esplanada de terra, tres avets, roure, tanca de fusta i mur de pedra, segons una foto.
(()=>{
const T=THREE,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const A=[-150.9,273.4],B=[-169.5,263.2],C=[-194.7,298.4],D=[-173.7,310.4],P=[A,D,C,B]; // antihorari
const AVETS=[[-153.9,274.6,15.5],[-166.5,285.5,17],[-171.6,289.1,16]],ROURE=[-180.6,304.4];
const eu=(()=>{const x=A[0]-D[0],n=A[1]-D[1],l=Math.hypot(x,n);return[x/l,n/l,l]})();
const pla=(x,n)=>lerp(-7.4,-5.2,cl(((x-D[0])*eu[0]+(n-D[1])*eu[1])/eu[2],-.05,1.05));
const dist=(x,n)=>{let m=1e9;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],dx=b[0]-a[0],dn=b[1]-a[1],t=cl(((x-a[0])*dx+(n-a[1])*dn)/(dx*dx+dn*dn),0,1);m=Math.min(m,Math.hypot(x-a[0]-dx*t,n-a[1]-dn*t))}return Mundo.dentroP(P,x,n)?-m:m};
const prop=(x,n)=>Math.abs(x+173)<45&&Math.abs(n-287)<45;
let orig;
Mundo.parc={
dins:(x,n)=>prop(x,n)&&dist(x,n)<2.5,
mur(x,n){if(!prop(x,n))return false;const dx=B[0]-C[0],dn=B[1]-C[1],l=Math.hypot(dx,dn),t=((x-C[0])*dx+(n-C[1])*dn)/l,o=((x-C[0])*-dn+(n-C[1])*dx)/l;return t>0&&t<l&&Math.abs(o)<.45},
terra(L,muestra){ // la malla de 5 m s'enfonsa sota el parc i Mundo.suelo passa a donar el pla real
  const l=L[0],copia={...l,a:l.a.slice()},sol=Mundo.suelo;orig=(x,n)=>muestra(copia,x,n);
  for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++){const x=-l.half+i*l.step,n=l.half-j*l.step;if(prop(x,n)&&dist(x,n)<5){const k=j*l.n+i;l.a[k]=Math.min(l.a[k],pla(x,n))-.5}}
  Mundo.suelo=(x,n)=>{if(!prop(x,n))return sol(x,n);return dist(x,n)<=0?pla(x,n):orig(x,n)}},
malla(img,cap,matTerra,half){
  const g=new T.Group(),at=(a,k)=>new T.Float32BufferAttribute(a,k),pro=(p,n,u,c,m,sh=1)=>{const G=new T.BufferGeometry();G.setAttribute('position',at(p,3));G.setAttribute('normal',at(n,3));if(u)G.setAttribute('uv',at(u,2));if(c)G.setAttribute('color',at(c,3));const o=new T.Mesh(G,m);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o};
  const tex=(c,rep)=>{const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=cap.aniso;return t},llenc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
  // entorn: mateix relleu i mateixa pintura que el terreny
  {const p=[],n=[],u=[],v=(x,m)=>{const d=dist(x,m);if(d<0){let b=1e9,q;for(let i=0;i<4;i++){const a=P[i],c=P[(i+1)%4],l=Math.hypot(c[0]-a[0],c[1]-a[1]),u=(c[0]-a[0])/l,w=(c[1]-a[1])/l,t=cl((x-a[0])*u+(m-a[1])*w,0,l),X=a[0]+u*t,M=a[1]+w*t,e=Math.hypot(x-X,m-M);if(e<b){b=e;q=[X+w*.1,M-u*.1]}}[x,m]=q}const y=orig(x,m),h=1.5,gx=(orig(x-h,m)-orig(x+h,m))/2/h,gn=(orig(x,m-h)-orig(x,m+h))/2/h,k=Math.hypot(gx,1,gn);return[d,[x,y,-m],[gx/k,1/k,-gn/k],[(x+half)/2/half,(m+half)/2/half]]};
    for(let x=-215;x<-131;x++)for(let m=246;m<330;m++){const q=[v(x,m),v(x+1,m),v(x+1,m+1),v(x,m+1)];if(q.every(a=>a[0]<0)||q.every(a=>a[0]>13))continue;for(const i of[0,1,2,0,2,3]){p.push(...q[i][1]);n.push(...q[i][2]);u.push(...q[i][3])}}
    pro(p,n,u,null,matTerra,0)}
  // esplanada
  const terra=tex(llenc(512,512,x=>{x.fillStyle='#9b8a78';x.fillRect(0,0,512,512);for(let i=0;i<16000;i++){const r=hash(i+.7),s=.5+hash(i+.3)*1.6,a=hash(i)*512,b=hash(i+.5)*512;x.fillStyle=r<.45?'#5d4e4055':r<.85?'#c0ae9850':'#e2d6c470';x.beginPath();x.ellipse(a,b,s*1.3,s,r*9,0,7);x.fill()}for(let i=0;i<90;i++){x.strokeStyle='#4a3b2f60';x.lineWidth=1.5;const a=hash(i+.11)*490,b=hash(i+.77)*512;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+9,b+3,a+18,b-1);x.stroke()}}),1);
  {const p=[],n=[],u=[],c=[],N=22,M=44,V=(i,j)=>{const s=i/N,t=j/M,x=lerp(lerp(D[0],C[0],s),lerp(A[0],B[0],s),t),m=lerp(lerp(D[1],C[1],s),lerp(A[1],B[1],s),t),e=1-cl(Math.min(s*N*1.1,(N-i)*.9)/2.6-(hash(i*7+j*3)-.5)*.5,0,1),h=.88+.2*hash(Math.floor(i/3)*5+Math.floor(j/3)*11);return[[x,pla(x,m),-m],[x/3,m/3],[lerp(1,.62,e)*h,lerp(1,.98,e)*h,lerp(1,.45,e)*h]]};
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=[V(i,j),V(i,j+1),V(i+1,j+1),V(i+1,j)];for(const k of[0,2,1,0,3,2]){p.push(...q[k][0]);n.push(-.0,1,0);u.push(...q[k][1]);c.push(...q[k][2])}}
    // vora vertical
    for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nn=[(b[1]-a[1])/l,0,(b[0]-a[0])/l];for(const[q,o]of[[a,0],[b,0],[b,2],[a,0],[b,2],[a,2]]){p.push(q[0],pla(...q)-o,-q[1]);n.push(...nn);u.push((q===a?0:l)/3,o/3);c.push(.6,.75,.42)}}
    pro(p,n,u,c,new T.MeshLambertMaterial({map:terra,vertexColors:true,side:T.DoubleSide}),0)}
  // geometria amb color
  const ple=(f,pla_)=>s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+f+'*uD;').replace('#include <common>','#include <common>\nuniform float uD;');s.uniforms.uD=uD;if(pla_)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')},uD={value:1};this.nit=n=>{uD.value=1-n};
  const p=[],n=[],c=[],K=new T.Color(),geo=(G,col,m)=>{if(m)G.applyMatrix4(m);G=G.index?G.toNonIndexed():G;const a=G.attributes.position,b=G.attributes.normal;K.set(col);for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));n.push(b.getX(i),b.getY(i),b.getZ(i));c.push(K.r,K.g,K.b)}};
  const V3=(x,y,m)=>new T.Vector3(x,y,-m),pal=(a,b,r0,r1,col,k=8)=>{const d=b.clone().sub(a),L=d.length();geo(new T.CylinderGeometry(r1,r0,L,k,1),col,new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)))};
  // tanca de pals rodons
  const FUS=['#b8935c','#c19d68','#ab874f','#b39464'];let ip=0;const tanca=(a,b,d0,d1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round((d1-d0)/2.4));let q=null;for(let i=0;i<=k;i++){const t=(d0+(d1-d0)*i/k)/l,x=lerp(a[0],b[0],t),m=lerp(a[1],b[1],t),y=pla(x,m);pal(V3(x,y-.3,m),V3(x,y+1.08,m),.075,.072,FUS[ip++%4]);if(q)for(const h of[.5,.9])pal(V3(q[0],q[2]+h,q[1]),V3(x,y+h,m),.055,.055,FUS[ip++%4]);q=[x,m,y]}};
  const cap_=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return l};tanca(D,C,4.6,cap_(D,C)-.6);tanca(D,A,0,cap_(D,A));tanca(A,B,0,cap_(A,B)-.5);
  // avets: capes de branques planes, amb la fulla dibuixada
  const branca=tex(llenc(256,256,x=>{x.lineCap='round';x.strokeStyle='#3d3226';x.lineWidth=5;x.beginPath();x.moveTo(128,256);x.lineTo(128,12);x.stroke();for(let i=0;i<34;i+=1.5){const y=246-i*7,l=112*Math.pow(Math.sin(Math.PI*cl((i+3)/39,0,1)),.7);for(const s of[-1,1]){const ex=128+s*l,ey=y-l*.42;x.strokeStyle='#4a4334';x.lineWidth=1.6;x.beginPath();x.moveTo(128,y);x.lineTo(ex,ey);x.stroke();for(let k=2;k<l/3.4;k++){const t=k*3.4/l,a=lerp(128,ex,t),b=lerp(y,ey,t),w=7+4*hash(i*50+k);x.strokeStyle=['#48664f','#54745a','#3e5a47','#5f7f62'][hash(i*31+k*7+s)*4|0];x.lineWidth=2.3;x.beginPath();x.moveTo(a-w*.5,b+w*.4);x.lineTo(a+s*w*.4,b-w*.8);x.stroke()}}}}));
  const fulla=tex(llenc(128,128,x=>{for(let i=0;i<15;i++){const a=22+hash(i)*84,b=22+hash(i+.4)*84;x.save();x.translate(a,b);x.rotate(hash(i+.8)*6.3);x.fillStyle=['#5f7a2e','#7a8d35','#4c6a28','#a6a03a','#c79a2e'][hash(i+.2)*5|0];x.beginPath();x.moveTo(0,-15);x.bezierCurveTo(13,-9,7,0,11,5);x.bezierCurveTo(5,9,3,13,0,16);x.bezierCurveTo(-3,13,-5,9,-11,5);x.bezierCurveTo(-7,0,-13,-9,0,-15);x.fill();x.restore()}}));
  const bp=[],bn=[],bu=[],bc=[],carta=(P4,N4,k)=>{for(const i of[0,1,2,0,2,3]){bp.push(...P4[i]);bn.push(...N4);bu.push(...[[0,0],[1,0],[1,1],[0,1]][i]);bc.push(k,k,k)}};
  AVETS.forEach(([x,m,h],q)=>{const y=pla(x,m);pal(V3(x,y-.3,m),V3(x+.1,y+h*.55,m),.36,.19,'#7a6656',10);pal(V3(x+.1,y+h*.55,m),V3(x,y+h,m),.19,.02,'#5b4a3e');
    const pisos=23;for(let i=0;i<pisos;i++){const t=i/(pisos-1),yy=y+h*lerp(.17,.985,t),R=(h*.25)*Math.pow(1-t,.75)+.35,nb=t>.85?5:6;for(let k=0;k<nb;k++){const s=q*1000+i*20+k,a=(k+hash(s)*.7+i*.37)/nb*Math.PI*2,r=R*(.72+.45*hash(s+.3)),cau=lerp(-.22,.35,t)+(hash(s+.6)-.5)*.25,w=Math.min(1.25,r*.38),ca=Math.cos(a),sa=Math.sin(a),e=[x+ca*r,yy+cau*r,-(m+sa*r)],o=[x+ca*.05,yy,-(m+sa*.05)],px=-sa*w,pz=-ca*w,tilt=(hash(s+.9)-.5)*.5*w;
        const v=.62+.5*t+.2*hash(s+.2);carta([[o[0]-px,o[1]-tilt,o[2]-pz],[o[0]+px,o[1]+tilt,o[2]+pz],[e[0]+px,e[1]+tilt,e[2]+pz],[e[0]-px,e[1]-tilt,e[2]-pz]],[ca*.35,.93,-sa*.35],v)}}
    // brossa seca al peu
    geo(new T.CircleGeometry(1.1,16),'#6b5644',new T.Matrix4().makeRotationX(-Math.PI/2).premultiply(new T.Matrix4().makeTranslation(x,y+.02,-m)))});
  const mb=new T.MeshLambertMaterial({map:branca,vertexColors:true,side:T.DoubleSide,alphaTest:.35}),bosc=pro(bp,bn,bu,bc,mb);mb.onBeforeCompile=ple('.28',1);mb.customProgramCacheKey=()=>'avet';bosc.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:branca,alphaTest:.35,side:T.DoubleSide});
  // roure de dos troncs
  {const[x,m]=ROURE,y=pla(x,m),caps=[];for(const[dx,dm,lx,lm,s]of[[0,0,-.55,.3,1],[.35,-.15,.5,-.3,2]]){let a=V3(x+dx,y-.2,m+dm),r=.13;for(let i=1;i<=4;i++){const b=V3(x+dx+lx*i*.5+(hash(s*9+i)-.5)*.3,y+i*1.15,m+dm+lm*i*.5+(hash(s*5+i)-.5)*.3);pal(a,b,r,r*.8,'#6a5a48');r*=.8;a=b;if(i>1)for(let k=0;k<4;k++){const g=hash(s*70+i*9+k)*6.3,l=1+hash(s*30+i*5+k)*1.1,e=V3(b.x+Math.cos(g)*l,b.y+.35+hash(s+k+i)*.9,-b.z+Math.sin(g)*l);pal(b,e,.045,.015,'#6a5a48',5);caps.push(e)}}}
    const lp=[],ln=[],lu=[],lc=[];caps.forEach((e,i)=>{for(let k=0;k<24;k++){const s=i*40+k,o=[e.x+(hash(s)-.5)*1.5,e.y+(hash(s+.3)-.5)*1.15,e.z+(hash(s+.6)-.5)*1.5],w=.34+.16*hash(s+.8),a=hash(s+.1)*6.3,b=(hash(s+.5)-.5)*1.4,ux=[Math.cos(a)*w,0,Math.sin(a)*w],vy=[-Math.sin(a)*Math.sin(b)*w,Math.cos(b)*w,Math.cos(a)*Math.sin(b)*w],v=.75+.4*hash(s+.7);for(const j of[0,1,2,0,2,3]){const[f,h]=[[-1,-1],[1,-1],[1,1],[-1,1]][j];lp.push(o[0]+ux[0]*f+vy[0]*h,o[1]+vy[1]*h,o[2]+ux[2]*f+vy[2]*h);ln.push(0,.9,.3);lu.push((f+1)/2,(h+1)/2);lc.push(v,v,v)}}});
    const mf=new T.MeshLambertMaterial({map:fulla,vertexColors:true,side:T.DoubleSide,alphaTest:.4});mf.onBeforeCompile=ple('.35',1);mf.customProgramCacheKey=()=>'fulla';const o=pro(lp,ln,lu,lc,mf);o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:fulla,alphaTest:.4,side:T.DoubleSide})}
  // mata fosca davant del mur
  for(let i=0;i<16;i++){const t=.60+hash(i+.2)*.1,x=lerp(C[0],B[0],t)+.9*eu[1]*-1+hash(i+.5)*.8,m=lerp(C[1],B[1],t)+hash(i+.7)*.9;geo(new T.IcosahedronGeometry(.55+.35*hash(i),1),['#2f3f25','#38492b','#293820'][i%3],new T.Matrix4().makeTranslation(x+.5,pla(x,m)+.3+hash(i+.9)*2.2,-m))}
  {const mo=new T.MeshLambertMaterial({vertexColors:true});mo.onBeforeCompile=ple('.25');mo.customProgramCacheKey=()=>'obraparc';pro(p,n,null,c,mo)}
  // mur de contenció, més alt com més al sud
  {const mp=[],mn=[],mu=[],dx=B[0]-C[0],dm=B[1]-C[1],l=Math.hypot(dx,dm),ux=dx/l,um=dm/l,ix=-um,im=ux,k=22,q=(A4,N,U)=>{for(const i of[0,1,2,0,2,3]){mp.push(...A4[i]);mn.push(...N);mu.push(...U[i])}};
    const S=(t,o)=>[C[0]+ux*t+ix*o,C[1]+um*t+im*o],alt=t=>{let h=0;for(const o of[-.4,-1.2])h=Math.max(h,orig(...S(t,o))-pla(...S(t,0)));return Math.max(.7,h+.12)};
    for(let i=0;i<k;i++){const t0=l*i/k,t1=l*(i+1)/k,f=S(t0,.35),g_=S(t1,.35),r=S(t0,-.35),s=S(t1,-.35),b0=pla(...f),b1=pla(...g_),h0=b0+alt(t0),h1=b1+alt(t1);
      q([[f[0],b0-.3,-f[1]],[g_[0],b1-.3,-g_[1]],[g_[0],h1,-g_[1]],[f[0],h0,-f[1]]],[ix,0,-im],[[t0/2.4,b0/2.4],[t1/2.4,b1/2.4],[t1/2.4,h1/2.4],[t0/2.4,h0/2.4]]);q([[f[0],h0,-f[1]],[g_[0],h1,-g_[1]],[s[0],h1,-s[1]],[r[0],h0,-r[1]]],[0,1,0],[[t0/2.4,0],[t1/2.4,0],[t1/2.4,.3],[t0/2.4,.3]]);
      for(const[e,a,b,c2,s2]of[[i===0,f,r,b0,h0],[i===k-1,g_,s,b1,h1]])if(e)q([[a[0],c2-.3,-a[1]],[b[0],c2-1,-b[1]],[b[0],s2,-b[1]],[a[0],s2,-a[1]]],[i?ux:-ux,0,i?-um:um],[[0,0],[.3,0],[.3,.8],[0,.8]])}
    const t=new T.Texture(img.pedra2);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=cap.aniso;t.needsUpdate=true;const mm=new T.MeshLambertMaterial({map:t,color:'#f4f6f8'});mm.side=T.DoubleSide;mm.onBeforeCompile=ple('.55',1);mm.customProgramCacheKey=()=>'mur';pro(mp,mn,mu,null,mm)}
  return g}
};
})();
