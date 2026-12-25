// Comprova una foto dins del mateix mòbil: si hi surt gent i on són les matrícules. La foto no s'envia enlloc.
// Reparteix la feina entre dos treballadors (obrer.js) perquè vagi més de pressa i la pantalla no s'encalli. Si el mòbil no pot, ho fa tot a la pàgina.
import*as G from'./gent.js?v=4';import*as P from'./plaques.js?v=4';
class Obrer{constructor(plaques){this.plaques=plaques;this.n=0;this.E=new Map;this.w=new Worker(new URL('obrer.js?v=4',location.href));this.w.onmessage=({data:[id,r,e]})=>{const p=this.E.get(id);this.E.delete(id);e?p[1](Error(e)):p[0](r)};this.w.onerror=e=>{e.preventDefault?.();for(const p of this.E.values())p[1](Error('obrer'));this.E.clear();this.mort=true};this.apunt=this.fes('engega',plaques)}
 fes(f,a,t=[]){return this.mort?Promise.reject(Error('obrer')):new Promise((r,x)=>{this.E.set(++this.n,[r,x]);this.w.postMessage([this.n,f,a],t)})}}
// el mateix, sense treballadors
const local=async()=>{await Promise.all([G.prepara(),G.preparaC(),P.prepara()]);let font=null;const F={foto:c=>{font=c},sencera:()=>G.sencera(font),tros:i=>G.tros(font,i),cares:()=>G.cares(font),placa:()=>P.foto(font),grup:Z=>P.grup(font,Z)};return[{plaques:true,cares:true,fes:async(f,a)=>{await new Promise(r=>setTimeout(r));return F[f](a)}}]};
let colla=null;export const prepara=()=>colla??=(async()=>{if(!globalThis.Worker||!globalThis.OffscreenCanvas)return local();const O=[];
 try{O.push(...navigator.deviceMemory<3?[new Obrer(true)]:[new Obrer(false),new Obrer(true)]);O[0].cares=true;await Promise.all(O.map(o=>o.apunt));return O}catch{for(const o of O)o.w.terminate();return local()}})().catch(e=>{colla=null;throw e});
// Torna {gent, cares, plaques}. Si troba algú, para de seguida: aquella foto ja no serveix i no cal mirar res més (amb tot, no para: és per a les proves).
export const comprova=(c,tot)=>{const p=torn.then(()=>fes(c,tot));torn=p.catch(()=>{});return p};
// les fotos, d'una en una
let torn=Promise.resolve();const fes=async(c,tot)=>{const O=await prepara(),W=c.width,H=c.height;try{await Promise.all(O.map(async o=>{if(!o.w)return o.fes('foto',c);const b=await createImageBitmap(c);return o.fes('foto',b,[b])}));
 const R=[],V=[],L=[];let cares=[],prou=false;const suma=r=>{R.push(...r.R);V.push(...r.V);if(R.length)prou=!tot};
 const F=[['cares',async o=>{cares=await o.fes('cares').catch(()=>[]);if(cares.length)prou=!tot},o=>o.cares],['placa',async o=>{L.push(...await o.fes('placa'))},o=>o.plaques],['sencera',async o=>suma(await o.fes('sencera'))],...Array.from({length:G.TROSSOS},(_,i)=>['tros',async o=>suma(await o.fes('tros',i))])];
 const reparteix=F=>Promise.all(O.map(async o=>{for(;!prou;){const i=F.findIndex(f=>!f[2]||f[2](o));if(i<0)return;await F.splice(i,1)[0][1](o)}}));
 await reparteix(F);if(!prou)await reparteix(P.grups(V,W,H).map(Z=>['grup',async o=>{L.push(...await o.fes('grup',Z))},o=>o.plaques]));
 return prou?{gent:G.suma(R,cares),cares,plaques:[]}:{gent:tot?G.suma(R,cares):[],cares,plaques:P.tria(L,V)}}catch(e){if(O[0].w){for(const o of O)o.w.terminate();colla=local().catch(e=>{colla=null;throw e});return fes(c,tot)}throw e}};
export const tapa=P.tapa;
