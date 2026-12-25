'use strict';
// Alzina dels Colls: 16,5 m d'alçada i 28,6 m de capçada (Plantipodes). Silueta, camí i camp segons una foto feta des de l'est.
(()=>{
const T=THREE,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const O=Mundo.ALZINA,CAMI=[[84.4,1.3],[63.7,-24.2],[51.1,-22.9],[33.8,-12.8],[17,2.1],[-4.6,14.9],[-19.9,22.4],[-38.8,25.2],[-73.5,29]].map(p=>[p[0]-741,p[1]-882]);
// corba suau del camí
let L=CAMI;for(let k=0;k<2;k++){const q=[L[0]];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];q.push([lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)])}q.push(L[L.length-1]);L=q}
const cami=(x,n)=>{let m=1e9,s=1;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dn=b[1]-a[1],t=cl(((x-a[0])*dx+(n-a[1])*dn)/(dx*dx+dn*dn),0,1),ex=x-a[0]-dx*t,en=n-a[1]-dn*t,d=Math.hypot(ex,en);if(d<m){m=d;s=dx*en-dn*ex>0?1:-1}}return{d:m,s}};
// radi de la capçada: 16 m cap al sud-sud-oest i 12 m cap al nord-nord-est, com a la foto
const EIX=[-.37,-.93],bony=(a,h)=>.97+.08*Math.sin(a*4+h*.55)+.07*Math.sin(a*7-h*.95+2)+.05*Math.sin(a*12+h*1.8);
const radi=(a,h)=>{const c=Math.cos(a)*EIX[0]+Math.sin(a)*EIX[1],R=14.3+1.7*c,H=O.alto*(.95+.05*Math.cos(a*3+1)),t=cl(h/H,0,1);return R*Math.pow(1-Math.pow(t,2.7),1/2.5)*bony(a,h)};
const peu=a=>lerp(1.7,.35,ss(-.3,.7,Math.cos(a)*EIX[0]+Math.sin(a)*EIX[1])); // les branques toquen a terra pel costat sud
let herba,capa;
Mundo.alzina=flojo=>{
  const g=new T.Group(),X=O.x,N=O.n,y0=Mundo.suelo(X,N),at=(a,k)=>new T.Float32BufferAttribute(a,k),uD={value:1},uA={value:1};
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  const mat=(o,f,clau)=>{const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,...o});m.onBeforeCompile=s=>{s.uniforms.uD=uD;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uD;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+f+'*uD;')};m.customProgramCacheKey=()=>clau;return m};
  const malla=(p,n,c,u,m)=>{const G=new T.BufferGeometry();G.setAttribute('position',at(p,3));G.setAttribute('normal',at(n,3));G.setAttribute('color',at(c,3));if(u)G.setAttribute('uv',at(u,2));const o=new T.Mesh(G,m);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  // ---------- tronc i branques ----------
  {const p=[],n=[],c=[],K=new T.Color(),geo=(G,col,m)=>{if(m)G.applyMatrix4(m);G=G.index?G.toNonIndexed():G;const a=G.attributes.position,b=G.attributes.normal;K.set(col);for(let i=0;i<a.count;i++){const k=.85+.3*hash(i*1.3);p.push(a.getX(i),a.getY(i),a.getZ(i));n.push(b.getX(i),b.getY(i),b.getZ(i));c.push(K.r*k,K.g*k,K.b*k)}};
    const V=(a,b,d)=>new T.Vector3(a,b,d),pal=(a,b,r0,r1)=>{const d=b.clone().sub(a),l=d.length();geo(new T.CylinderGeometry(r1,r0,l*1.03,9,1,true),'#5a4c40',new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))};
    pal(V(0,-.6,0),V(0,.5,0),.85,.62);pal(V(0,.45,0),V(.1,1.9,0),.62,.58);
    for(let i=0;i<9;i++){const a=i*.698+hash(i)*.35,baix=i%2,R=radi(a,baix?3:8);let q=V(.05,1.6,0),r=.36;const f=[[.22,baix?2.3:3.8],[.46,baix?3:6.6],[.7,baix?2.4:9]];f.forEach(([k,h],j)=>{const b=a+(hash(i*5+j)-.5)*.35,e=V(Math.cos(b)*R*k,h+hash(i*3+j)*.8,-Math.sin(b)*R*k);pal(q,e,r,r*.68);r*=.68;for(const s of[-1,1]){const z=b+s*(.3+.3*hash(i+j+s)),m=V(Math.cos(z)*R*(k+.07),e.y+(baix&&j===2?-1.2:1.4)*hash(i*7+j+s)+.3,-Math.sin(z)*R*(k+.07));pal(e,m,r*.6,r*.2)}q=e})}
    malla(p,n,c,null,mat({},'.2','alz-fusta'))}
  // ---------- fullatge ----------
  const ESP=O.alto/2;
  {const fulla=tex(256,256,x=>{const C=['#5f6645','#4a5135','#757a5a','#3a412b','#8f9172','#565d3f'];for(let i=0;i<620;i++){const a=hash(i)*6.283,r=112*Math.sqrt(hash(i+.3))*(.82+.18*Math.sin(a*5+1)),u=128+Math.cos(a)*r,v=128+Math.sin(a)*r;x.save();x.translate(u,v);x.rotate(hash(i+.6)*6.283);x.fillStyle=C[hash(i+.9)*C.length|0];x.beginPath();x.ellipse(0,0,8.2,3.9,0,0,7);x.fill();x.restore()}});
    const p=[],n=[],c=[],u=[],carta=(o,w,s,nn,k,tint)=>{const a=hash(s)*6.283,z=2*hash(s+.31)-1,r=Math.sqrt(1-z*z),e1=new T.Vector3(r*Math.cos(a),z,r*Math.sin(a)),d=new T.Vector3(nn[0]+(hash(s+.5)-.5)*1.3,nn[1]+(hash(s+.7)-.5)*1.3,nn[2]+(hash(s+.9)-.5)*1.3).normalize(),ux=e1.cross(d).normalize().multiplyScalar(w),vy=d.clone().cross(ux).normalize().multiplyScalar(w);
      for(const j of[0,1,2,0,2,3]){const[f,h]=[[-1,-1],[1,-1],[1,1],[-1,1]][j];p.push(o[0]+ux.x*f+vy.x*h,Math.max(.08,o[1]+ux.y*f+vy.y*h),o[2]+ux.z*f+vy.z*h);n.push(...nn);u.push((f+1)/2,(h+1)/2);c.push(k*tint[0],k*tint[1],k*tint[2])}};
    // brots a la superfície (n = 620) i a dins (n = 150), repartits en espiral
    const M=flojo?560:760,FUL=flojo?11:14;let q=0;
    for(let i=0;i<M;i++){const dins=i%5===4,v=(i+.5)/M,a=i*2.39996,t=Math.pow(v,.86),h0=peu(a),h=lerp(h0+.5,O.alto-.7,1-Math.pow(1-t,1.25)),R=radi(a,h)-.75,fr=h>O.alto*.86?Math.sqrt(hash(i+.4)):1,r=Math.max(0,R*fr*(dins?.72:1)),x=Math.cos(a)*r,m=Math.sin(a)*r;
      const nx=x/14.3,ny=(h-ESP*.55)/ESP*.9,nn=new T.Vector3(nx,ny,-m/14.3).normalize(),br=.8+.75*hash(i+.8),gris=hash(i*.77)<.045,tint=gris?[1.55,1.45,1.35]:[.9+.2*hash(i+.1),.95+.12*hash(i+.2),.85+.2*hash(i+.3)];
      for(let k=0;k<FUL;k++){const s=++q*1.17,b=hash(s+.2)*6.283,z=2*hash(s+.4)-1,e=Math.cbrt(hash(s+.6))*br*1.25,w=Math.sqrt(1-z*z),o=[x+Math.cos(b)*w*e,h+z*e*.8,-(m+Math.sin(b)*w*e)],l=nn.clone().multiplyScalar(1.1).add(new T.Vector3(Math.cos(b)*w,z,-Math.sin(b)*w).multiplyScalar(.75)).normalize();
        carta(o,.62+.3*hash(s+.8),s,[l.x,l.y,l.z],(dins?.42:lerp(.72,1.2,ss(1,13,h)))*(.62+.62*(z+1)/2),tint)}}
    const mf=mat({map:fulla,alphaTest:.42},'.2','alz-fulla');capa=malla(p,n,c,u,mf);capa.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:fulla,alphaTest:.42,side:T.DoubleSide})}
  g.position.set(X,y0,-N);
  // ---------- terra: sota la capçada, camí, marge i camp de cereal ----------
  const sol=new T.Group();sol.position.set(-X,-y0,N);g.add(sol);
  {const p=[],n=[],d=[],I=[],R=62,k=2*R+1;for(let j=0;j<k;j++)for(let i=0;i<k;i++){const x=X-R+i,m=N-R+j,h=1.5,S=Mundo.suelo,gx=(S(x-h,m)-S(x+h,m))/2/h,gn=(S(x,m-h)-S(x,m+h))/2/h,l=Math.hypot(gx,1,gn),q=cami(x,m),r=Math.hypot(x-X,m-N),a=Math.atan2(m-N,x-X);p.push(x,S(x,m)+.07,-m);n.push(gx/l,1/l,-gn/l);d.push(q.d*q.s,r-(14.3+1.7*(Math.cos(a)*EIX[0]+Math.sin(a)*EIX[1])),r);if(i<k-1&&j<k-1){const o=j*k+i;I.push(o,o+1,o+k,o+1,o+k+1,o+k)}}
    const G=new T.BufferGeometry();G.setAttribute('position',at(p,3));G.setAttribute('normal',at(n,3));G.setAttribute('aD',at(d,3));G.setIndex(I);
    const m=new T.MeshLambertMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
    m.onBeforeCompile=s=>{s.uniforms.uA=uA;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aD;varying vec3 vD;varying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vS=position.xz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vD;varying vec2 vS;uniform float uA;\n'+Mundo.RUIDO).replace('#include <map_fragment>',`
      float w=max(fwidth(vS.x),fwidth(vS.y)),fi=1.-smoothstep(.03,.2,w),mi=1.-smoothstep(.2,1.2,w);
      float a=vn(vS*.6),b=mix(.5,vn(vS*2.7),mi),c=mix(.5,vn(vS*17.),fi),dp=abs(vD.x)+(b-.5)*.7;
      vec3 marge=mix(vec3(.20,.21,.085),vec3(.36,.29,.17),smoothstep(.35,.7,a*.5+b*.5));
      vec3 camp=mix(vec3(.13,.20,.035),vec3(.20,.285,.05),b)*(.8+.4*c);
      vec3 sota=mix(vec3(.17,.10,.065),vec3(.25,.16,.10),b);
      vec3 pista=mix(vec3(.70,.55,.36),vec3(.90,.76,.55),b*.6+c*.4);pista=mix(pista,marge*1.25,(1.-smoothstep(.12,.4,dp))*.45*smoothstep(.4,.6,a));
      float vora=vD.x>0.?3.6:4.6;vec3 q=mix(marge*(.8+.4*c),camp,smoothstep(vora,vora+.5,dp)*smoothstep(.6,1.6,vD.y+(b-.5)));
      q=mix(sota,q,smoothstep(-1.6,.9,vD.y+(b-.5)*2.));q=mix(pista,q,smoothstep(1.35,1.75,dp));
      diffuseColor.rgb=q;float qc=smoothstep(3.4,5.,dp)*smoothstep(1.,2.5,vD.y);diffuseColor.a=(1.-smoothstep(38.,60.,vD.z+(a-.5)*14.))*mix(1.,uA,qc);`)};
    const o=new T.Mesh(G,m);o.receiveShadow=true;sol.add(o)}
  // cereal i herba, només de prop
  {const bri=tex(256,128,x=>{for(let i=0;i<110;i++){const a=6+hash(i)*244,h=50+hash(i+.3)*72,d=(hash(i+.6)-.5)*26;x.fillStyle=['#7d9c34','#6b8a2a','#8dab42','#587622'][hash(i+.8)*4|0];x.beginPath();x.moveTo(a-2.4,128);x.quadraticCurveTo(a-1+d*.3,128-h*.6,a+d,128-h);x.quadraticCurveTo(a+2+d*.3,128-h*.6,a+2.4,128);x.fill()}});
    const p=[],n=[],c=[],u=[],Q=flojo?9000:17000;for(let i=0;i<Q;i++){const a=hash(i+.17)*6.283,r=11+33*Math.sqrt(hash(i+.43)),x=X+Math.cos(a)*r,m=N+Math.sin(a)*r,q=cami(x,m),dc=r-(14.3+1.7*(Math.cos(a)*EIX[0]+Math.sin(a)*EIX[1]));if(q.d<1.9||dc<.6)continue;const camp=q.d>(q.s>0?3.8:4.8)&&dc>1.4;if(!camp&&hash(i+.71)<.6)continue;
      const b=hash(i+.9)*3.14,w=camp?.8:.3,h=(camp?.26:.13)*(.75+.5*hash(i+.5)),y=Mundo.suelo(x,m)+.04,cx=Math.cos(b)*w,cz=Math.sin(b)*w,k=.75+.45*hash(i+.6),t=camp?[1,1,.9]:[1.25,.95,.9];for(const j of[0,1,2,0,2,3]){const[f,g_]=[[-1,0],[1,0],[1,1],[-1,1]][j];p.push(x+cx*f,y+g_*h,-m+cz*f);n.push(0,1,0);u.push((f+1)/2,g_);c.push(k*t[0],k*t[1],k*t[2])}}
    herba=malla(p,n,c,u,mat({map:bri,alphaTest:.4},'.12','alz-herba'));g.remove(herba);sol.add(herba);herba.castShadow=false}
  Mundo.alzinaNit=n=>{uD.value=1-n};Mundo.alzinaLod=q=>{uA.value=1-.85*ss(45,190,q.y-y0);herba.visible=Math.hypot(q.x-X,q.y-y0,q.z+N)<140};
  return g};
})();
