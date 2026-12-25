// Busca persones en una foto, dins del mateix mòbil. La foto no s'envia enlloc.
// Torna una llista de caixes {x,y,w,h,s} en píxels de la foto. Mira la foto sencera i també a trossos, per trobar gent petita al fons.
let motor=null;
export const prepara=()=>motor??=(async()=>{const{FilesetResolver:F,ObjectDetector:O}=await import('./vision_bundle.mjs');const f=await F.forVisionTasks(new URL('.',import.meta.url).href.replace(/\/$/,''));
 return O.createFromOptions(f,{baseOptions:{modelAssetPath:new URL('model.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',scoreThreshold:.2,maxResults:40,categoryAllowlist:['person','car','truck','bus','motorcycle']})})().catch(e=>{motor=null;throw e});
export const TALL=.47,SENCERA=.35;
export const gent=async(font,brut)=>{const m=await prepara(),W=font.videoWidth||font.width,H=font.videoHeight||font.height,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),R=[],V=[];
 const mira=(x,y,w,h,min)=>{c.width=Math.min(640,Math.round(w));c.height=Math.round(c.width*h/w);g.drawImage(font,x,y,w,h,0,0,c.width,c.height);const k=w/c.width;for(const d of m.detect(c).detections){const s=d.categories[0].score,b=d.boundingBox;if(d.categories[0].categoryName!=='person'){if(s>=.25)V.push([x+b.originX*k,y+b.originY*k,x+(b.originX+b.width)*k,y+(b.originY+b.height)*k]);continue}if(brut||s>=min)R.push({x:x+b.originX*k,y:y+b.originY*k,w:b.width*k,h:b.height*k,s,t:min===TALL})}};
 mira(0,0,W,H,SENCERA);await new Promise(r=>setTimeout(r));
 const tros=async(nx,ny)=>{const w=W/(nx-(nx-1)*.25),h=H/(ny-(ny-1)*.25);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){mira(i*w*.75,j*h*.75,w,h,TALL);await new Promise(r=>setTimeout(r))}};
 await tros(3,2);R.cotxes=V;R.cares=[];if(!brut)try{R.cares=await cares(font);for(const c of R.cares)if(!R.some(p=>c.x+c.w/2>p.x&&c.x+c.w/2<p.x+p.w&&c.y+c.h/2>p.y&&c.y+c.h/2<p.y+p.h))R.push({x:c.x,y:c.y,w:c.w,h:c.h,s:c.s})}catch{}return R};

// Cares de prop, amb la posició dels ulls: {x,y,w,h,s,ulls:[[x,y],[x,y]]} en píxels, d'esquerra a dreta de la foto.
let motorC=null;export const preparaC=()=>motorC??=(async()=>{const{FilesetResolver:F,FaceDetector:O}=await import('./vision_bundle.mjs');const f=await F.forVisionTasks(new URL('.',import.meta.url).href.replace(/\/$/,''));
 return O.createFromOptions(f,{baseOptions:{modelAssetPath:new URL('cara.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',minDetectionConfidence:.6})})().catch(e=>{motorC=null;throw e});
export const cares=async font=>{const m=await preparaC(),W=font.width,H=font.height,c=document.createElement('canvas'),k=Math.max(1,Math.max(W,H)/1280);c.width=W/k;c.height=H/k;c.getContext('2d').drawImage(font,0,0,c.width,c.height);
 return m.detect(c).detections.map(d=>{const b=d.boundingBox;return{x:b.originX*k,y:b.originY*k,w:b.width*k,h:b.height*k,s:d.categories[0].score,ulls:d.keypoints.slice(0,2).map(p=>[p.x*W,p.y*H]).sort((a,b)=>a[0]-b[0])}}).sort((a,b)=>b.w-a.w).slice(0,4)};
