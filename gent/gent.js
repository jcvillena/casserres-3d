// Busca persones en una foto, dins del mateix mòbil. La foto no s'envia enlloc.
// Torna una llista de caixes {x,y,w,h,s} en píxels de la foto. Mira la foto sencera i també a trossos, per trobar gent petita al fons.
let motor=null;
export const prepara=()=>motor??=(async()=>{const{FilesetResolver:F,ObjectDetector:O}=await import('./vision_bundle.mjs');const f=await F.forVisionTasks(new URL('.',import.meta.url).href.replace(/\/$/,''));
 return O.createFromOptions(f,{baseOptions:{modelAssetPath:new URL('model.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',scoreThreshold:.2,maxResults:25,categoryAllowlist:['person']})})().catch(e=>{motor=null;throw e});
export const TALL=.47,SENCERA=.35;
export const gent=async(font,brut)=>{const m=await prepara(),W=font.videoWidth||font.width,H=font.videoHeight||font.height,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),R=[];
 const mira=(x,y,w,h,min)=>{c.width=Math.min(640,Math.round(w));c.height=Math.round(c.width*h/w);g.drawImage(font,x,y,w,h,0,0,c.width,c.height);const k=w/c.width;for(const d of m.detect(c).detections){const s=d.categories[0].score,b=d.boundingBox;if(brut||s>=min)R.push({x:x+b.originX*k,y:y+b.originY*k,w:b.width*k,h:b.height*k,s,t:min===TALL})}};
 mira(0,0,W,H,SENCERA);await new Promise(r=>setTimeout(r));
 const tros=async(nx,ny)=>{const w=W/(nx-(nx-1)*.25),h=H/(ny-(ny-1)*.25);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){mira(i*w*.75,j*h*.75,w,h,TALL);await new Promise(r=>setTimeout(r))}};
 await tros(3,2);return R};
