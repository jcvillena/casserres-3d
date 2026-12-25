// Fa borroses les matrícules d'una foto, dins del mateix mòbil. La foto no s'envia enlloc.
// Primer mira la foto sencera i després, de prop, els vehicles que ha trobat gent.js (caixes [x0,y0,x1,y1]).
import{llenc}from'./gent.js?v=4';
let motor=null;const M=640;
export const prepara=()=>motor??=(async()=>{const o=await import('./ort.mjs');o.env.wasm.numThreads=1;o.env.wasm.wasmPaths={wasm:new URL('ort.wasm',import.meta.url).href};
 return[o,await o.InferenceSession.create(new URL('matricules.onnx',import.meta.url).href,{executionProviders:['wasm']})]})().catch(e=>{motor=null;throw e});
const dins=(x,y,b,m)=>{const w=(b[2]-b[0])*m,h=(b[3]-b[1])*m;return x>b[0]-w&&x<b[2]+w&&y>b[1]-h&&y<b[3]+h};
let C=null,g=null;
// mira fins a quatre zones [x,y,w,h] de la foto en una sola passada: una de sola omple la imatge i, si n'hi ha més, van en quadrícula
const mira=async(font,Z,cotxes)=>{const[o,s]=await prepara(),R=[],n=Z.length>1?2:1,z=M/n;if(!C){C=llenc(M,M);g=C.getContext('2d',{willReadFrequently:true})}
 g.fillStyle='rgb(114,114,114)';g.fillRect(0,0,M,M);g.imageSmoothingQuality='high';const P=Z.map(([x,y,w,h],i)=>{const r=Math.min(z/w,z/h),a=i%n*z+(z-w*r)/2,b=(i/n|0)*z+(z-h*r)/2;g.drawImage(font,x,y,w,h,a,b,w*r,h*r);return[x,y,r,a,b]});
 const p=g.getImageData(0,0,M,M).data,N=M*M,t=new Float32Array(N*3);for(let i=0;i<N;i++){t[i]=p[i*4]/255;t[i+N]=p[i*4+1]/255;t[i+2*N]=p[i*4+2]/255}
 const q=(await s.run({images:new o.Tensor('float32',t,[1,3,M,M])})).output0;for(let i=0;i<q.dims[0];i++){const d=q.data.subarray(i*7,i*7+7),c=P[((d[2]+d[4])/2/z|0)*n+((d[1]+d[3])/2/z|0)];if(!c)continue;const[x,y,r,a,b]=c;R.push([(d[1]-a)/r+x,(d[2]-b)/r+y,(d[3]-a)/r+x,(d[4]-b)/r+y,d[6]])}return R};
export const foto=font=>mira(font,[[0,0,font.width,font.height]]);
export const grup=(font,Z)=>mira(font,Z);
// de les caixes de vehicles, les zones que cal mirar de prop: una per passada o, si són més de dues, de quatre en quatre
export const grups=(cotxes,W,H)=>{// un mateix cotxe pot sortir a més d'un tros: les caixes gairebé iguals es miren una sola vegada
 const fets=[],area=b=>(b[2]-b[0])*(b[3]-b[1]);for(const v of[...cotxes].sort((a,b)=>area(b)-area(a))){if(fets.length>7)break;if(area(v)>W*H*.6||fets.some(f=>{const w=Math.min(f[2],v[2])-Math.max(f[0],v[0]),h=Math.min(f[3],v[3])-Math.max(f[1],v[1]);return w>0&&h>0&&w*h>area(v)*.85}))continue;fets.push(v)}
 const Z=fets.map(v=>{const mw=(v[2]-v[0])*.12,mh=(v[3]-v[1])*.12,x=Math.max(0,v[0]-mw),y=Math.max(0,v[1]-mh);return[x,y,Math.min(W,v[2]+mw)-x,Math.min(H,v[3]+mh)-y]}),G=[],n=Z.length>2?4:1;while(Z.length)G.push(Z.splice(0,n));return G};
// les bones: les clares, i les dubtoses només si són sobre un vehicle
export const tria=(R,cotxes)=>R.filter(b=>b[4]>=.35||b[4]>=.1&&cotxes.some(v=>dins((b[0]+b[2])/2,(b[1]+b[3])/2,v,.1)));
// Tapa cada matrícula: la redueix a quatre taques de color i l'estira, i així el número no es pot recuperar.
export const tapa=(c,L)=>{const g=c.getContext('2d'),m=document.createElement('canvas'),k=m.getContext('2d');for(const b of L){const w=b[2]-b[0],h=b[3]-b[1],x=Math.max(0,b[0]-w*.12),y=Math.max(0,b[1]-h*.2),W=Math.min(c.width,b[2]+w*.12)-x,H=Math.min(c.height,b[3]+h*.2)-y;if(W<1||H<1)continue;m.width=4;m.height=2;k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';
  // reduir de mica en mica fa la mitjana de tots els píxels, no una mostra
  let s=c,a=[x,y,W,H];while(a[2]>16||a[3]>8){const t=document.createElement('canvas');t.width=Math.max(4,Math.ceil(a[2]/2));t.height=Math.max(2,Math.ceil(a[3]/2));t.getContext('2d').drawImage(s,...a,0,0,t.width,t.height);s=t;a=[0,0,t.width,t.height]}
  k.drawImage(s,...a,0,0,4,2);g.imageSmoothingEnabled=true;g.drawImage(m,.5,.5,3,1,x,y,W,H)}};
