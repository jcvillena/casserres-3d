// Fa borroses les matrícules d'una foto, dins del mateix mòbil. La foto no s'envia enlloc.
// Primer mira la foto sencera i després, de prop, cada vehicle que ha trobat gent.js (caixes [x0,y0,x1,y1]).
let motor=null;const M=640;
export const prepara=()=>motor??=(async()=>{const o=await import('./ort.mjs');o.env.wasm.numThreads=1;o.env.wasm.wasmPaths={wasm:new URL('ort.wasm',import.meta.url).href};
 return[o,await o.InferenceSession.create(new URL('matricules.onnx',import.meta.url).href,{executionProviders:['wasm']})]})().catch(e=>{motor=null;throw e});
const dins=(x,y,b,m)=>{const w=(b[2]-b[0])*m,h=(b[3]-b[1])*m;return x>b[0]-w&&x<b[2]+w&&y>b[1]-h&&y<b[3]+h};
export const matricules=async(font,cotxes=[])=>{const[o,s]=await prepara(),W=font.width,H=font.height,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),R=[];c.width=c.height=M;
 const mira=async(x,y,w,h)=>{const r=Math.min(M/w,M/h),a=(M-w*r)/2,b=(M-h*r)/2;g.fillStyle='rgb(114,114,114)';g.fillRect(0,0,M,M);g.imageSmoothingQuality='high';g.drawImage(font,x,y,w,h,a,b,w*r,h*r);const p=g.getImageData(0,0,M,M).data,n=M*M,t=new Float32Array(n*3);for(let i=0;i<n;i++){t[i]=p[i*4]/255;t[i+n]=p[i*4+1]/255;t[i+2*n]=p[i*4+2]/255}
  const q=(await s.run({images:new o.Tensor('float32',t,[1,3,M,M])})).output0;for(let i=0;i<q.dims[0];i++){const d=q.data.subarray(i*7,i*7+7),z=[(d[1]-a)/r+x,(d[2]-b)/r+y,(d[3]-a)/r+x,(d[4]-b)/r+y],cx=(z[0]+z[2])/2,cy=(z[1]+z[3])/2;if(d[6]>=.35||d[6]>=.1&&cotxes.some(v=>dins(cx,cy,v,.1)))R.push([...z,d[6]])}await new Promise(f=>setTimeout(f))};
 await mira(0,0,W,H);
 // un mateix cotxe pot sortir a més d'un tros: les caixes gairebé iguals es miren una sola vegada
 const fets=[],area=b=>(b[2]-b[0])*(b[3]-b[1]);for(const v of[...cotxes].sort((a,b)=>area(b)-area(a))){if(fets.length>7)break;if(area(v)>W*H*.6||fets.some(f=>{const w=Math.min(f[2],v[2])-Math.max(f[0],v[0]),h=Math.min(f[3],v[3])-Math.max(f[1],v[1]);return w>0&&h>0&&w*h>area(v)*.85}))continue;fets.push(v);
  const mw=(v[2]-v[0])*.12,mh=(v[3]-v[1])*.12,x=Math.max(0,v[0]-mw),y=Math.max(0,v[1]-mh);await mira(x,y,Math.min(W,v[2]+mw)-x,Math.min(H,v[3]+mh)-y)}
 return R};
// Tapa cada matrícula: la redueix a quatre taques de color i l'estira, i així el número no es pot recuperar.
export const tapa=(c,L)=>{const g=c.getContext('2d'),m=document.createElement('canvas'),k=m.getContext('2d');for(const b of L){const w=b[2]-b[0],h=b[3]-b[1],x=Math.max(0,b[0]-w*.12),y=Math.max(0,b[1]-h*.2),W=Math.min(c.width,b[2]+w*.12)-x,H=Math.min(c.height,b[3]+h*.2)-y;if(W<1||H<1)continue;m.width=4;m.height=2;k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';
  // reduir de mica en mica fa la mitjana de tots els píxels, no una mostra
  let s=c,a=[x,y,W,H];while(a[2]>16||a[3]>8){const t=document.createElement('canvas');t.width=Math.max(4,Math.ceil(a[2]/2));t.height=Math.max(2,Math.ceil(a[3]/2));t.getContext('2d').drawImage(s,...a,0,0,t.width,t.height);s=t;a=[0,0,t.width,t.height]}
  k.drawImage(s,...a,0,0,4,2);g.imageSmoothingEnabled=true;g.drawImage(m,.5,.5,3,1,x,y,W,H)}};
export const difumina=async(c,cotxes)=>{const L=await matricules(c,cotxes);tapa(c,L);return L.length};
