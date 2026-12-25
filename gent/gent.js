// Busca persones en una foto, dins del mateix mòbil. La foto no s'envia enlloc.
// Cada peça torna {R: persones {x,y,w,h,s}, V: vehicles [x0,y0,x1,y1]} en píxels de la foto. Es mira sencera i també a trossos, per trobar gent petita al fons.
let motor=null;
export const prepara=()=>motor??=(async()=>{const{FilesetResolver:F,ObjectDetector:O}=await import('./vision_bundle.mjs');const f=await F.forVisionTasks(new URL('.',import.meta.url).href.replace(/\/$/,''));
 return O.createFromOptions(f,{baseOptions:{modelAssetPath:new URL('model.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',scoreThreshold:.2,maxResults:40,categoryAllowlist:['person','car','truck','bus','motorcycle']})})().catch(e=>{motor=null;throw e});
export const TALL=.47,SENCERA=.35;
export const llenc=(w,h)=>{const c=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(1,1);c.width=w;c.height=h;return c};
let C=null,g=null;const mida=f=>[f.videoWidth||f.width,f.videoHeight||f.height];
const mira=async(font,x,y,w,h,min,brut)=>{const m=await prepara(),R=[],V=[];if(!C){C=llenc(1,1);g=C.getContext('2d',{willReadFrequently:true})}
 C.width=Math.min(640,Math.round(w));C.height=Math.round(C.width*h/w);g.drawImage(font,x,y,w,h,0,0,C.width,C.height);const k=w/C.width;for(const d of m.detect(C).detections){const s=d.categories[0].score,b=d.boundingBox;if(d.categories[0].categoryName!=='person'){if(s>=.25)V.push([x+b.originX*k,y+b.originY*k,x+(b.originX+b.width)*k,y+(b.originY+b.height)*k]);continue}if(brut||s>=min)R.push({x:x+b.originX*k,y:y+b.originY*k,w:b.width*k,h:b.height*k,s,t:min===TALL})}return{R,V}};
// la feina, a peces, perquè mira.js la pugui repartir: la foto sencera i sis trossos (0 a 5)
export const sencera=(font,brut)=>mira(font,0,0,...mida(font),SENCERA,brut),TROSSOS=6;
export const tros=(font,i,brut)=>{const[W,H]=mida(font),w=W/2.5,h=H/1.75;return mira(font,i%3*w*.75,(i/3|0)*h*.75,w,h,TALL,brut)};
// suma les cares a la gent, si no hi eren ja
export const suma=(R,cares)=>{for(const c of cares)if(!R.some(p=>c.x+c.w/2>p.x&&c.x+c.w/2<p.x+p.w&&c.y+c.h/2>p.y&&c.y+c.h/2<p.y+p.h))R.push({x:c.x,y:c.y,w:c.w,h:c.h,s:c.s});return R};

// Cares de prop, amb la posició dels ulls: {x,y,w,h,s,ulls:[[x,y],[x,y]]} en píxels, d'esquerra a dreta de la foto.
let motorC=null;export const preparaC=()=>motorC??=(async()=>{const{FilesetResolver:F,FaceDetector:O}=await import('./vision_bundle.mjs');const f=await F.forVisionTasks(new URL('.',import.meta.url).href.replace(/\/$/,''));
 return O.createFromOptions(f,{baseOptions:{modelAssetPath:new URL('cara.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',minDetectionConfidence:.6})})().catch(e=>{motorC=null;throw e});
export const cares=async font=>{const m=await preparaC(),W=font.width,H=font.height,k=Math.max(1,Math.max(W,H)/1280),c=llenc(W/k,H/k);c.getContext('2d').drawImage(font,0,0,c.width,c.height);
 return m.detect(c).detections.map(d=>{const b=d.boundingBox;return{x:b.originX*k,y:b.originY*k,w:b.width*k,h:b.height*k,s:d.categories[0].score,ulls:d.keypoints.slice(0,2).map(p=>[p.x*W,p.y*H]).sort((a,b)=>a[0]-b[0])}}).sort((a,b)=>b.w-a.w).slice(0,4)};
