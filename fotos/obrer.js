// Treballador: fa la feina pesada fora de la pantalla, dins del mateix mòbil. És a la carpeta de cada pàgina perquè també funcioni sense connexió.
let G=null,P=null,font=null;const A=new URL('../gent/',location.href).href;
const buit=()=>{const c=new OffscreenCanvas(64,48);c.getContext('2d').fillRect(0,0,64,48);return c};
const F={
 async engega(plaques){G=await import(A+'gent.js?v=4');await G.prepara();await G.sencera(buit());if(plaques){P=await import(A+'plaques.js?v=4');await P.prepara();await P.foto(buit())}else{await G.preparaC();await G.cares(buit())}},
 foto(b){font?.close();font=b},
 sencera:()=>G.sencera(font),tros:i=>G.tros(font,i),cares:()=>G.cares(font),placa:()=>P.foto(font),grup:Z=>P.grup(font,Z)};
let cua=Promise.resolve();onmessage=({data:[id,f,a]})=>{cua=cua.then(async()=>{try{postMessage([id,await F[f](a)])}catch(e){postMessage([id,null,String(e)])}})};
