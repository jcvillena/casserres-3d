'use strict';
// Editor del poble. Surt a la pàgina privada (base de dades) i, a la web, només amb l'enllaç #arregla: allà els canvis
// i les fotos es queden al mòbil fins que s'envien amb un fitxer. A la resta de visitants no els surt.
(async()=>{
const claude=window.claude,LOCAL=!(claude&&claude.use);
if(LOCAL){try{if(/(^#|&)arregla\b/.test(location.hash))localStorage.arregla='1';if(localStorage.arregla!=='1')return}catch{return}}
// al mòbil: magatzem propi (IndexedDB) amb la mateixa forma que la base de dades de la pàgina privada
const FETS=window.FETS||{},fet=(k,d)=>d.quan<=(FETS[k]||0); // el que en Claude ja ha passat a la web mana sobre la còpia vella del mòbil
const local=()=>{const bd=new Promise((s,n)=>{const q=indexedDB.open('casserres-arranja',1);q.onupgradeneeded=()=>{q.result.createObjectStore('d');q.result.createObjectStore('f')};q.onsuccess=()=>s(q.result);q.onerror=()=>n(q.error)}),
  ord=(t,m,f)=>bd.then(d=>new Promise((s,n)=>{const x=d.transaction(t,m),q=f(x.objectStore(t));x.oncomplete=()=>s(q&&q.result);x.onerror=x.onabort=()=>n(x.error)})),PUB={...(window.ARRANJ||{})};let cb=null,cb2=null;
  const tots=async()=>{const[c,d]=await Promise.all([ord('d','readonly',o=>o.getAllKeys()),ord('d','readonly',o=>o.getAll())]);return Object.fromEntries(c.map((k,i)=>[k,d[i]]).filter(([k,d])=>!fet(k,d)))};
  const avisa=async()=>{try{const t={...PUB,...await tots()};cb({metadata:{fromCache:false},docs:Object.entries(t).map(([id,d])=>({id,data:()=>d}))})}catch(e){cb2(e)}};
  return{tots,fotoDe:id=>ord('f','readonly',o=>o.get(id)),collection:()=>({onSnapshot(f,g){cb=f;cb2=g;avisa()}}),doc:p=>{const k=p.split('/')[1];return{set:d=>ord('d','readwrite',o=>o.put(d,k)),delete:()=>ord('d','readwrite',o=>PUB[k]?o.put({k:'anul',quan:Date.now()},k):o.delete(k))}},
    assets:{async upload(b){const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await ord('f','readwrite',o=>o.put(b,id));navigator.storage?.persist?.().catch(()=>{});return{id}}}}};
const db=LOCAL?local():await claude.use('db').catch(()=>null);if(!db)return;
while(!window.visor)await new Promise(r=>setTimeout(r,200));
let assets=null;(LOCAL?Promise.resolve(db.assets):claude.use('assets')).then(a=>{assets=a;if(sel)pinta()}).catch(()=>{});
const v=window.visor,{D,T}=v,A=Mundo.arranja,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),net=A.net;
const el=(t,o={},...f)=>{const e=Object.assign(document.createElement(t),o);e.append(...f);return e};
document.head.append(el('style',{textContent:`
#edi{position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));box-shadow:0 2px 14px #0a143a40}
#edi[aria-pressed=true]{background:var(--cob);color:var(--on)}
#full{left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:min(520px,calc(100vw - 24px));max-height:64vh;overflow:auto;padding:12px 14px 14px;z-index:4;display:grid;gap:10px}
#full h2{font-size:22px;padding-right:44px;min-height:32px}#full[hidden]{display:none}body.edita #ayuda{display:none}body.edita.fitxa #stick{display:none}#seg{position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(116px + env(safe-area-inset-top));box-shadow:0 2px 14px #0a143a40}#seg[aria-pressed=true]{background:var(--cob);color:var(--on)}#full p{margin:0;font-size:16px}#full .est{color:var(--mute)}
#full form{display:flex;gap:8px}#full input[type=text]{flex:1;height:46px;font-size:17px;border:2px solid var(--cob);border-radius:6px;background:var(--bg);padding:0 12px;-webkit-user-select:text;user-select:text}
#full .pri{background:var(--cob);color:var(--on)}#full .fila{display:flex;flex-wrap:wrap;gap:8px}#full .fila button,#full .fila label.b{background:var(--soft)}#full .fila button.pri{background:var(--cob);color:var(--on)}
#full label.b{min-height:44px;border-radius:6px;padding:0 14px;display:inline-flex;align-items:center;font-weight:500;cursor:pointer}#full label.b:focus-within{outline:3px solid var(--cob);outline-offset:2px}
#full label.b input{position:absolute;opacity:0;width:1px;height:1px}
#full .mida{display:grid;grid-template-columns:72px 1fr 58px;align-items:center;gap:8px;font-variant-numeric:tabular-nums}#full .mida input{height:36px;margin:0;accent-color:var(--cob)}
#full figure{margin:0}#full figcaption{font-size:14px;color:var(--mute);margin-top:3px}#full .baer{display:block;width:100%;padding:0;height:auto;min-height:0;background:none}#full .aer{display:block;width:100%;height:132px;border-radius:6px}#full .aer.gran{height:min(300px,38vh)}#full .fotos{display:flex;gap:6px;overflow-x:auto}#full .fotos img{height:64px;border-radius:4px;display:block}
body.edita.pie #stick{bottom:calc(58vh + 12px)}
#avis{left:50%;transform:translateX(-50%);top:calc(172px + env(safe-area-inset-top));padding:9px 16px;font-size:16px;width:max-content;max-width:calc(100vw - 32px);text-align:center;pointer-events:none;z-index:4}`}));
const bot=el('button',{id:'edi',type:'button',textContent:'Arregla'}),full=el('section',{id:'full',className:'p',hidden:true}),avis=el('div',{id:'avis',className:'p',hidden:true});bot.setAttribute('aria-pressed','false');full.setAttribute('aria-label','Arregla el poble');avis.setAttribute('role','status');document.body.append(bot,full,avis);
const diu=(t,ms=4500)=>{avis.textContent=t;avis.hidden=false;clearTimeout(diu.t);diu.t=setTimeout(()=>avis.hidden=true,ms)};

// ---------- dades ----------
let llest=false,error=false,sel=null,mou=false,pendents=0;const cues={};
const vaEtq=new Map();
function notes(){for(const[k,e]of vaEtq){if(!A.dades[k]||!A.dades[k].nota){e.el.remove();v.etq.splice(v.etq.indexOf(e),1);vaEtq.delete(k)}}
  for(const k in A.dades){const d=A.dades[k];if(!d.nota)continue;let e=vaEtq.get(k);const x=d.x??d.cx,n=d.n??d.cn,t='Nota: '+(d.nota.length>38?d.nota.slice(0,36)+'…':d.nota),y=(v.edif(x,n)?.ytop||Mundo.suelo(x,n)+(d.h||0))+1.5;
    if(!e){e={el:document.createElement('span'),min:0,max:900};document.getElementById('rot').append(e.el);v.etq.push(e);vaEtq.set(k,e)}e.t=t;e.p=new T.Vector3(x,y,-n);e.el.textContent=t}
  v.sucio()}
function aplica(noves){const lots=new Map();for(const k of new Set([...Object.keys(A.dades),...Object.keys(noves)]))for(const d of[A.dades[k],noves[k]])if(d&&d.k==='casa'){const b=A.edifici(D,noves[k]||d,!noves[k]);if(b)lots.set(b.lot,b)}
  A.dades=noves;for(const b of lots.values())v.refesCasa(b);v.refesArbres();notes()}
const temps=setTimeout(()=>{if(!llest){error=true;pinta()}},12000);
db.collection('arranjaments').onSnapshot(q=>{if(q.metadata&&q.metadata.fromCache)return;clearTimeout(temps);error=false;const noves={...(window.ARRANJ||{})};for(const s of q.docs){const d=s.data();if(fet(s.id,d))continue;if(d.k==='anul')delete noves[s.id];else noves[s.id]={...d}}
  if(pendents)return;const canvia=JSON.stringify(ordena(noves))!==JSON.stringify(ordena(A.dades));if(canvia)aplica(noves);if(!llest){llest=true;let f;try{f=localStorage.faltes}catch{}if(f)marcaFaltes(true);pinta()}else if(marques&&canvia)marcaFaltes(true)},()=>{error=true;pinta()});
const ordena=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,ordena(o[k])])):o;
function desa(k){if(marques&&k[0]==='c')marcaFaltes(true);pendents++;cues[k]=(cues[k]||Promise.resolve()).then(async()=>{const d=A.dades[k],r=db.doc('arranjaments/'+k);if(d)await r.set(JSON.parse(JSON.stringify({...d,quan:Date.now()})));else if(!LOCAL&&(window.ARRANJ||{})[k])await r.set({k:'anul',quan:Date.now()});else await r.delete()}).then(()=>{estat(missatge||'Desat')},()=>{estat('No s\'ha pogut desar. Comprova la connexió i torna-ho a provar.')}).finally(()=>pendents--)}
const estat=t=>{const e=full.querySelector('.est');if(e)e.textContent=t};
const canvis=()=>Object.keys(A.dades).length;

// ---------- façanes que encara no surten de cap foto ----------
// vermell: falta la foto; groc: ja n'hi ha una d'enviada o apuntada, però encara no s'ha fet
let costats=null,marques=null,faltaTxt='';
function mira3(){ // costats que es veuen des d'un carrer, a menys de 620 m del centre
  const R=/^(residential|living_street|pedestrian|tertiary|secondary|unclassified|service|steps|footway|unknown)$/,o=[];
  for(const b of D.edificios){if(b.area<45||b.c==='nichos'||Math.hypot(b.cx+110,b.cn-60)>620)continue;
    b.P.forEach((a,i)=>{const c=b.P[(i+1)%b.P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2.4)return;const N=[(c[1]-a[1])/L,-(c[0]-a[0])/L],m=[(a[0]+c[0])/2,(a[1]+c[1])/2];
      const vist=[.25,.5,.75].some(t=>{const p=[a[0]+(c[0]-a[0])*t+N[0]*.7,a[1]+(c[1]-a[1])*t+N[1]*.7];if(v.edif(...p))return false;const q=v.calle(p[0]+N[0]*2,p[1]+N[1]*2,r=>R.test(r.c),16);if(!q)return false;const dx=q.x-p[0],dn=q.n-p[1],l=Math.hypot(dx,dn);if(l>.5&&(dx*N[0]+dn*N[1])/l<.3)return false;for(let s=1;s<l;s+=1)if(v.edif(p[0]+dx*s/l,p[1]+dn*s/l))return false;return true});
      if(vist)o.push({b,i,a,c,N,L})})}
  return o}
const enviada=id=>{const d=A.dades['c'+id];return!!(d&&(d.foto||d.nota))};
const descrita=id=>!!(A.dades['c'+id]||{}).cega; // un cobert sense finestres ja està resolt
const pendent=q=>!(Mundo.carrer.fetes.get(q.b.id)||new Set).has(q.i)&&!descrita(q.b.id);
function marcaFaltes(si){if(marques){v.E.remove(marques);marques.traverse(m=>m.geometry&&(m.geometry.dispose(),m.material.dispose()));marques=null}try{si?localStorage.faltes='1':delete localStorage.faltes}catch{}if(!si)return v.sucio();
  costats=costats||mira3();const P=[],C=[];let falten=0;
  for(const q of costats){if(!pendent(q))continue;falten++;const{b,a,c,N,L}=q,k=enviada(b.id)?[.98,.7,.05]:[.9,.09,.09],w=(t,y,d)=>[a[0]+(c[0]-a[0])*t+N[0]*d,y,-(a[1]+(c[1]-a[1])*t+N[1]*d)],m=.12/L,y0=t=>{const p=w(t,0,.3);return Mundo.suelo(p[0],-p[2])+.05},y1=b.y1-.05;
    const cara=(A_,op)=>{for(const i of[0,1,2,0,2,3]){P.push(...A_[i]);C.push(...k,op)}};
    cara([w(m,y0(m),.16),w(1-m,y0(1-m),.16),w(1-m,y1,.16),w(m,y1,.16)],.5);cara([w(m,y1,.1),w(1-m,y1,.1),w(1-m,y1,1),w(m,y1,1)],.95)} // la franja de dalt es veu des de l'aire
  const tot=new Set(costats.map(q=>q.b)),be=[...tot].filter(b=>descrita(b.id)||costats.some(q=>q.b===b&&!pendent(q))).length;faltaTxt=`${be} edificis de ${tot.size} ja tenen alguna façana feta amb foto. Falten ${falten} façanes i costats que donen al carrer. Vermell: no hi ha foto. Groc: ja l'has fet o apuntat, i encara s'ha de dibuixar.`;
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)).setAttribute('color',new T.Float32BufferAttribute(C,4));
  marques=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}));marques.renderOrder=3;marques.frustumCulled=false;v.E.add(marques);v.sucio()}
// ---------- què s'ha tocat ----------
const originals=(window.ARBRES||[]).map(a=>{const x=a[0]/10,n=a[1]/10,r=a[2]/10,t=+a[3];return{id:A.clau(x,n),x,n,w:r*2,h:t===0?.55+r*.85:t===2?3.4+r*1.1:2.4+r*1.75,especie:t===0?'arbust':'caducifoli'}}).filter(a=>!Mundo.parc.dins(a.x,a.n));
const arbres=()=>{const de=new Set(),l=[];for(const k in A.dades){const d=A.dades[k];if(d.k==='arbre'){if(d.de)de.add(d.de);if(!d.tret)l.push({id:k,...d})}}for(const a of originals)if(!de.has(a.id))l.push(a);return l};
function raig(px,py){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),v.cam);const p=r.ray.origin,d=r.ray.direction;let terra=null,casa=null;
  for(let t=0;t<6000;){const x=p.x+d.x*t,y=p.y+d.y*t,n=-(p.z+d.z*t),h=y-Mundo.suelo(x,n);if(h<0){terra={t,x,n};break}if(h<40&&!casa){const b=v.edif(x,n);if(b&&y<b.ytop)casa={t,b}}t+=h<40?.4:Math.max(.4,(h-38)*.7)}
  let ar=null;for(const a of arbres()){const y=Mundo.suelo(a.x,a.n)+(a.h>2?a.h*.58:a.h*.5),rx=Math.max(.6,a.w/2),ry=Math.max(.5,a.h*.45),ox=(p.x-a.x)/rx,oy=(p.y-y)/ry,oz=(p.z+a.n)/rx,dx=d.x/rx,dy=d.y/ry,dz=d.z/rx,q=dx*dx+dy*dy+dz*dz,b=ox*dx+oy*dy+oz*dz,c=ox*ox+oy*oy+oz*oz-1,s=b*b-q*c;if(s<0)continue;const t=(-b-Math.sqrt(s))/q;if(t>.3&&(!ar||t<ar.t))ar={t,a}}
  return{terra,casa,ar}}
function marca(){const m=v.marca,P=[];m.visible=!!sel;if(!sel)return v.sucio();
  if(sel.k==='casa'){const b=sel.b;b.P.forEach((a,i)=>{const c=b.P[(i+1)%b.P.length];for(const y of[b.base,b.y1])P.push(a[0],y,-a[1],c[0],y,-c[1]);P.push(a[0],b.base,-a[1],a[0],b.y1,-a[1])})}
  else{const d=dada()||sel,r=Math.max(.5,(d.w||1.2)/2),y0=Mundo.suelo(d.x,d.n)+.2;for(const y of d.h?[y0,y0+d.h]:[y0])for(let i=0;i<28;i++)for(const j of[i,i+1])P.push(d.x+Math.cos(j*.2244)*r,y,-d.n+Math.sin(j*.2244)*r);if(d.h)for(let i=0;i<4;i++)for(const y of[y0,y0+d.h])P.push(d.x+Math.cos(i*1.571)*r,y,-d.n+Math.sin(i*1.571)*r)}
  m.geometry.dispose();m.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3));m.geometry.computeBoundingSphere();v.sucio()}
const dada=()=>sel&&A.dades[sel.id];
function toca(px,py){if(!llest)return;const r=raig(px,py);
  if(mou){if(!r.terra)return;const d=crea();d.x=+r.terra.x.toFixed(1);d.n=+r.terra.n.toFixed(1);mou=false;avis.hidden=true;desa(sel.id);v.refesArbres();notes();pinta();return}
  const t=o=>o?o.t:1e9,m=Math.min(t(r.ar),t(r.casa),t(r.terra));missatge='';
  if(m===1e9)sel=null;
  else if(m===t(r.ar))sel={k:'arbre',...r.ar.a,de:r.ar.a.k?r.ar.a.de:r.ar.a.id};
  else if(m===t(r.casa))sel={k:'casa',id:'c'+r.casa.b.id,b:r.casa.b};
  else{const x=+r.terra.x.toFixed(1),n=+r.terra.n.toFixed(1),a=Object.entries(A.dades).find(([,d])=>d.k==='nota'&&Math.hypot(d.x-x,d.n-n)<2.5);sel=a?{k:'nota',id:a[0],x:a[1].x,n:a[1].n}:{k:'nota',id:'p'+Date.now().toString(36),x,n}}
  document.getElementById('info').hidden=true;pinta();puja()}
// des de l'aire, corre la vista perquè el panell no tapi el que s'ha tocat
function puja(){if(!sel||v.modo!=='aire'||innerWidth>900)return;const y=1-(full.getBoundingClientRect().top*.62)/innerHeight*2,d=dada()||sel,x=sel.k==='casa'?sel.b.cx:d.x,n=sel.k==='casa'?sel.b.cn:d.n,q=new T.Vector3();for(let i=0;i<14;i++){v.cam.updateMatrixWorld();q.set(x,Mundo.suelo(x,n)+(d.h||0)/2,-n).project(v.cam);const e=y-q.y;if(Math.abs(e)<.02)break;const k=e*v.o.d*.4;v.o.x-=Math.sin(v.o.az)*k;v.o.n-=Math.cos(v.o.az)*k;v.posa()}}
// crea la fitxa del que hi ha seleccionat, si encara no en té
function crea(){let d=dada();if(d)return d;
  d=sel.k==='arbre'?{k:'arbre',de:sel.de,x:sel.x,n:sel.n,h:+sel.h.toFixed(1),w:+sel.w.toFixed(1),especie:sel.especie}:sel.k==='casa'?{k:'casa',casa:sel.b.id,cx:+sel.b.cx.toFixed(1),cn:+sel.b.cn.toFixed(1)}:{k:'nota',x:sel.x,n:sel.n};
  return A.dades[sel.id]=d}

// ---------- entendre el que s'escriu, en català o castellà ----------
const NUM={un:1,una:1,dos:2,dues:2,tres:3,quatre:4,cuatro:4,cinc:5,cinco:5,sis:6,seis:6},COL={blanc:'#f0ebe0',blanca:'#f0ebe0',blanco:'#f0ebe0',crema:'#e9dcc0',beix:'#dcc7a8',beige:'#dcc7a8',ocre:'#d1a566',groc:'#e6c874',groga:'#e6c874',amarillo:'#e6c874',amarilla:'#e6c874',taronja:'#d98f5a',naranja:'#d98f5a',rosa:'#dba79a',salmo:'#dfa487',salmon:'#dfa487',vermell:'#a8503f',vermella:'#a8503f',rojo:'#a8503f',roja:'#a8503f',gris:'#aeaca6',verd:'#9fb08a',verda:'#9fb08a',verde:'#9fb08a',blau:'#8fa9c2',blava:'#8fa9c2',azul:'#8fa9c2',marro:'#8a6a50',marron:'#8a6a50'};
const TREU=/\b(treu|treure|treus|quita|quitar|quitalo|borra|borrar|elimina|eliminar|no hi ha|no hay|no existeix|no existe|ja no hi es|ya no esta|tallat|talat|talado|cortado)\b/;
const especie=t=>{const w=t.split(/[^a-z·]+/).flatMap(a=>[a,a.replace(/s$/,''),a.replace(/es$/,'')]);let cau=null;for(const k in A.ESP)for(const a of net(A.ESP[k][5]).split(' '))if(w.includes(a)){if(k==='caducifoli')cau=cau||k;else return k}return cau};
const metres=t=>{const o={};for(const m of t.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:m|metres?|metros?)\b(?:\s*(?:d'|de |d )?\s*(\w+))?/g)){const n=parseFloat(m[1].replace(',','.'));/^(ampl|anch|diam)/.test(m[2]||'')?o.w=n:o.h===undefined?o.h=n:o.w=n}return o};
function posa(d,e,m){const E=A.ESP[e],vell=d.especie;d.especie=e;if(m.w)d.w=m.w;else if(!d.w)d.w=m.h?m.h*E[4]/E[3]:E[4];if(m.h)d.h=m.h;else if(!d.h||vell!==e)d.h=cl(d.w*E[3]/E[4],E[3]*.6,E[3]*1.4);d.h=+cl(d.h,.3,35).toFixed(1);d.w=+cl(d.w,.3,30).toFixed(1)}
let missatge='';
function fes(text){text=text.trim().slice(0,400);if(!text)return;let t=net(text);const m=metres(t);let entes=[];
  if(sel.k==='nota'){const e=especie(t),pregunta=/\b(vorera|acera|carrer|calle|banc|banco|fanal|farola|mur|muro|tanca|valla)\b/.test(t);if(e&&!pregunta&&!TREU.test(t)){const id='n'+Date.now().toString(36);if(dada()){delete A.dades[sel.id];desa(sel.id)}A.dades[id]={k:'arbre',x:sel.x,n:sel.n,text};posa(A.dades[id],e,m);sel={k:'arbre',id,...A.dades[id]};entes.push(A.ESP[e][0]+' de '+num(A.dades[id].h)+' m')}}
  const d=crea();d.text=text;
  if(sel.k==='arbre'&&!entes.length){const e=especie(t);if(TREU.test(t)&&!e||/^(treu|quita|borra|elimina)/.test(t)){d.tret=true;entes.push('tret')}
    else{if(e){posa(d,e,m);entes.push(A.ESP[e][0]+' de '+num(d.h)+' m')}else if(m.h||m.w){if(m.h)d.h=m.h;if(m.w)d.w=m.w;entes.push('mida canviada')}
      const k=/\bmes (gran|alt|alta)|mas (grande|alto|alta)\b/.test(t)?1.25:/\bmes (petit|petita|baix|baixa)|mas (peque\w*|baj[oa])\b/.test(t)?.8:0;if(k&&!m.h){d.h=+cl(d.h*k,.3,35).toFixed(1);if(!/alt|baix|baj/.test(t))d.w=+cl(d.w*k,.3,30).toFixed(1);if(!entes.length)entes.push('mida canviada')}}}
  if(sel.k==='casa'&&!sel.b.major){const SF=/\b(sin|sense|cap|no \w+)( \w+)? (ventan|finestr)\w*|\b(cobert|cobertizo|garatge|garaje|magatzem|almacen)\b/g;if(SF.test(t)){d.cega=true;entes.push('sense finestres');t=t.replace(/\b(sin|sense|cap|no \w+)( \w+)? (ventan|finestr)\w*/g,' ')}const p=t.match(/\b(\d+|un|una|dos|dues|tres|quatre|cuatro|cinc|cinco|sis|seis)\s+(plant|pis)/);if(p&&!/finestr|ventan|porta|puerta|balco/.test(t)){const n=+p[1]||NUM[p[1]];if(n>0&&n<=8){d.plantes=n;entes.push(n===1?'1 planta':n+' plantes')}}
    const nom=t.replace(/(finestr|ventan|port|puert|balco|persian|reix|rej|teula|teja|tejad)\w*[^,.;]*/g,' ');
    if(/\b(pedra|piedra)\b/.test(nom)){const no=/\bno\b[^,.]*(pedra|piedra)/.test(nom);d.material=no?'pintura':'pedra';entes.push(no?'sense pedra':'de pedra')}
    const c=nom.split(/[^a-z]+/).find(w=>COL[w]);if(c){d.paret=COL[c];d.material='pintura';entes.push('color '+c)}}
  if(entes.length){missatge='Fet: '+entes.join(', ')+'.';if(!d.foto&&!d.nota)d.pendent=false;const resta=t.split(/[,.;]| i | y /).filter(s=>s.trim().length>12).length;if(resta>entes.length){d.nota=text;d.pendent=true;missatge+=' La resta queda apuntada per a en Claude.'}}
  else{d.nota=text;d.pendent=true;missatge='Això no ho sé fer sol. Queda apuntat perquè ho faci en Claude.'}
  desa(sel.id);refes();if(d.tret){sel=null}pinta()}
const num=x=>(+x).toFixed(x<10&&x%1?1:0).replace('.',',');
function refes(){if(!sel)return;if(sel.k==='casa'){const b=A.edifici(D,dada()||{k:'casa',casa:sel.b.id},!dada());if(b&&!b.major)v.refesCasa(b)}else v.refesArbres();notes()}
const redueix=async f=>{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),e=Math.min(1,2400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*e);c.height=Math.round(b.height*e);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return new Promise((s,n)=>c.toBlob(x=>x?s(x):n(Error('foto')),'image/jpeg',.86))};
// les de la galeria poden ser d'un altre dia: no s'hi apunta la posició d'ara
async function galeria(fs){const s=sel;for(const f of[...fs].slice(0,10))await foto(f,true,s)}
async function foto(f,vella,s=sel){if(!f||!s)return;estat('Pujant la foto…');try{const a=await assets.upload(await redueix(f));const abans=sel;sel=s;const d=crea();d.foto=[...(d.foto||[]),a.id];if(on&&!vella)d.punts={...(d.punts||{}),[a.id]:[+on.x.toFixed(1),+on.n.toFixed(1),rumb==null?null:Math.round(rumb),Math.round(on.e)]};d.pendent=true;desa(s.id);if(s.k==='arbre')v.refesArbres();sel=abans;if(sel===s){missatge=LOCAL?'Foto desada en aquest mòbil. Quan acabis, prem «Baixa\'ls amb les fotos».':'Foto desada. En Claude la mirarà i ho passarà al 3D.';pinta()}else diu('Foto desada.')}catch(e){estat('No s\'ha pogut pujar la foto. Torna-ho a provar.')}}

// ---------- la foto aèria del lloc, girada com la vista ----------
let gran=false,aeria=null;
function pintaAeria(){const c=aeria;if(!c||!sel||!c.isConnected)return;const k=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;if(!W)return;c.width=W*k;c.height=H*k;const g=c.getContext('2d'),d=dada()||sel,casa=sel.k==='casa',b=sel.b,x=casa?(b.x0+b.x1)/2:d.x,n=casa?(b.n0+b.n1)/2:d.n;
  const mida=casa?Math.max(b.x1-b.x0,b.n1-b.n0)*1.9:Math.max(16,(d.w||3)*3.2),m=Math.max(mida,gran?46:20),e=Math.min(H/m,W/m)*k,r=v.rumb;
  g.fillStyle='#8a9078';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(-r);g.scale(e,e);g.translate(-x,n);g.imageSmoothingQuality='high'; // ara 1 unitat = 1 metre, amb el nord cap a -y
  if(Mundo.orto2)g.drawImage(Mundo.orto2,-2250,-2250,4500,4500);const[x0,n0,x1,n1]=Mundo.ORTO;if(Mundo.orto)g.drawImage(Mundo.orto,x0,-n1,x1-x0,n1-n0);
  g.beginPath();if(casa)b.P.forEach((p,i)=>i?g.lineTo(p[0],-p[1]):g.moveTo(p[0],-p[1]));else g.arc(x,-n,Math.max(.6,(d.w||1.2)/2),0,7);g.closePath();g.lineWidth=5*k/e;g.strokeStyle='#fff';g.stroke();g.lineWidth=2.5*k/e;g.strokeStyle='#1f6bff';g.stroke();
  g.setTransform(k,0,0,k,0,0);g.translate(W-24,24);g.rotate(-r);g.fillStyle='#fff';g.beginPath();g.arc(0,0,15,0,7);g.fill();g.fillStyle='#d8352a';g.beginPath();g.moveTo(0,-12);g.lineTo(5,2);g.lineTo(-5,2);g.fill();g.fillStyle='#16224f';g.font='700 9px system-ui';g.textAlign='center';g.fillText('N',0,11);
  g.setTransform(k,0,0,k,0,0);const M=[1,2,5,10,20].findLast(q=>q*e/k<W*.3)||1,L=M*e/k;g.fillStyle='#fff';g.strokeStyle='#16224f';g.lineWidth=3;g.font='700 13px system-ui';g.textAlign='left';g.strokeText(M+' m',10,H-16);g.fillText(M+' m',10,H-16);g.fillRect(9,H-12,L+2,5);g.fillStyle='#16224f';g.fillRect(10,H-11,L,3)}
const fotoAeria=()=>{const c=aeria=el('canvas',{className:'aer'+(gran?' gran':'')});c.setAttribute('role','img');c.setAttribute('aria-label','Foto aèria del lloc');const b=el('button',{type:'button',className:'baer',onclick:()=>{gran=!gran;c.classList.toggle('gran',gran);b.setAttribute('aria-label',gran?'Fes petita la foto aèria':'Amplia la foto aèria');pintaAeria()}},c);b.setAttribute('aria-label',gran?'Fes petita la foto aèria':'Amplia la foto aèria');return el('figure',{},b,el('figcaption',{textContent:'Foto aèria de l\'ICGC, 2020-2024. Toca-la per veure-la més gran.'}))};
addEventListener('resize',()=>pintaAeria());
// ---------- panell ----------
const boto=(t,f,c='')=>el('button',{type:'button',textContent:t,onclick:f,className:c});
function pinta(){bot.setAttribute('aria-pressed',ed.actiu);document.body.classList.toggle('edita',ed.actiu);document.body.classList.toggle('fitxa',ed.actiu&&!!sel);if(seg)seg.hidden=!ed.actiu;document.getElementById('bar').hidden=ed.actiu&&!!sel;full.hidden=!ed.actiu||mou;if(mou)diu('Toca el lloc on ha d\'anar.',9000);marca();if(!ed.actiu)return;
  if(!sel){full.style.bottom='';full.replaceChildren(el('h2',{textContent:'Arregla el poble'}),el('p',{textContent:error?'No s\'han pogut llegir els canvis desats. Tanca la pàgina i torna-la a obrir.':!llest?'Llegint els canvis desats…':missatge||'Toca un arbre, una casa o el terra i digues què hi ha de veritat.'}),el('p',{className:'est',textContent:llest?(canvis()?`${canvis()} ${canvis()===1?'canvi desat':'canvis desats'}. De moment només els veus tu.`:''):''}),...(marques?[el('p',{textContent:faltaTxt})]:[]),...(llest?[el('div',{className:'fila'},boto(marques?'Treu les marques':'Marca les façanes que falten',()=>{marcaFaltes(!marques);pinta()}),...(LOCAL?[boto('Fotos caminant',()=>{location.href='passeig/'})]:[])),enviaments()]:[]),tanca());full.style.bottom=`calc(${document.getElementById('bar').offsetHeight+22}px + env(safe-area-inset-bottom))`;return}
  full.style.bottom='';const d=dada(),q=d||sel,f=[];
  const carrer=sel.k==='casa'&&v.calle(sel.b.cx,sel.b.cn,r=>r.n,45);
  f.push(el('h2',{textContent:sel.k==='arbre'?(A.ESP[q.especie]||A.ESP.caducifoli)[0]:sel.k==='casa'?sel.b.n||(carrer?'Casa, '+carrer.r.n:'Casa'):d?'Nota':'Aquí'}));
  if(sel.k==='casa'&&marques){const t=costats.filter(q=>q.b===sel.b),n=t.filter(pendent).length;if(t.length)f.push(el('p',{textContent:n?`Façanes sense resoldre: ${n} de ${t.length}.`:'Aquesta casa ja té totes les façanes resoltes.'}))}
  if(sel.k==='casa'&&sel.b.major)f.push(el('p',{textContent:'Aquesta casa ja segueix una foto. Escriu què hi falla o posa-hi una foto millor.'}));
  const inp=el('input',{type:'text',maxLength:400,enterKeyHint:'done',autocomplete:'off',placeholder:{arbre:'una figuera de 4 metres',casa:'3 plantes, de pedra',nota:'un pi, o la vorera és més ampla'}[sel.k]});inp.setAttribute('aria-label','Què hi ha de veritat');
  f.push(el('form',{onsubmit:e=>{e.preventDefault();inp.blur();fes(inp.value)}},inp,el('button',{type:'submit',textContent:'Fes-ho',className:'pri'})));
  f.push(el('p',{className:'est',textContent:missatge||(d&&d.nota?'Apuntat: '+d.nota:'')}));
  f.push(fotoAeria());
  if(sel.k==='arbre')for(const[k,t,a,b]of[['h','Alçada',.5,25],['w','Amplada',.4,20]]){const o=el('span',{textContent:num(q[k])+' m'}),r=el('input',{type:'range',min:0,max:100,step:1,value:100*Math.sqrt((q[k]-a)/(b-a))||0});r.setAttribute('aria-label',t);const val=()=>+(a+(b-a)*(r.value/100)**2).toFixed(1);
    r.oninput=()=>{o.textContent=num(val())+' m';if(dada()){dada()[k]=val();pintaAeria()}};r.onchange=()=>{missatge='';const nou=!dada();crea()[k]=val();desa(sel.id);v.refesArbres();marca();if(nou)pinta()};f.push(el('div',{className:'mida'},el('span',{textContent:t}),r,o))}
  const b=el('div',{className:'fila'});
  if(assets)b.append(...(LOCAL?[el('label',{className:'b'},'Fes una foto',el('input',{type:'file',accept:'image/*',capture:'environment',onchange:e=>foto(e.target.files[0])}))]:[]),el('label',{className:'b'},LOCAL?'De la galeria':'Afegeix fotos',el('input',{type:'file',accept:'image/*',multiple:true,onchange:e=>galeria(e.target.files)})));
  if(sel.k==='arbre')b.append(boto('Mou-lo',()=>{mou=true;pinta()}),boto('Treu-lo',()=>{const s=sel;if(!s.de){delete A.dades[s.id]}else crea().tret=true;desa(s.id);v.refesArbres();notes();sel=null;missatge='Arbre tret.';pinta()}));
  if(d)b.append(boto('Desfés',()=>{const s=sel;delete A.dades[s.id];desa(s.id);refes();sel=null;missatge='Desfet: torna a ser com abans.';pinta()}));
  if(b.childNodes.length)f.push(b);
  if(d&&d.foto&&d.foto.length)f.push(el('div',{className:'fotos'},...d.foto.map(i=>{const m=el('img',{alt:'Foto desada'});if(LOCAL)db.fotoDe(i).then(b=>{if(b){m.src=URL.createObjectURL(b);m.onload=()=>URL.revokeObjectURL(m.src)}}).catch(()=>{});else m.src='/_blob/'+encodeURIComponent(i);return m})));
  f.push(tanca());full.replaceChildren(...f);pintaAeria()}
const tanca=()=>{const x=el('button',{type:'button',className:'x',textContent:'×',onclick:()=>{if(sel){sel=null;missatge=''}else ed.actiu=false;pinta()}});x.setAttribute('aria-label',sel?'Tanca la fitxa':'Deixa d\'arreglar');return x};
// ---------- seguir el mòbil amb el GPS i la brúixola (només a la web: dins de Claude no hi ha GPS) ----------
let on=null,rumb=null,desv=0,fixat=false,vigia=null,seg=null,punt=null,arros=0,ix=null,iN=null,ir=null;const rad=Math.PI/180;
const gir=e=>{let c;if(e.webkitCompassHeading!=null)c=e.webkitCompassHeading;else{if(e.alpha==null||(!e.absolute&&e.type!=='deviceorientationabsolute'))return;const a=e.alpha*rad,b=e.beta*rad,g=(e.gamma||0)*rad,E=-(Math.cos(a)*Math.sin(g)+Math.sin(a)*Math.sin(b)*Math.cos(g)),N=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.sin(b)*Math.cos(g));c=Math.hypot(E,N)>.5?Math.atan2(E,N)/rad:Math.atan2(-Math.sin(a)*Math.cos(b),Math.cos(a)*Math.cos(b))/rad}
  c=(c+360)%360;rumb=rumb==null?c:(rumb+((c-rumb+540)%360-180)*.2+360)%360};
const posicio=p=>{const K=D.terreno.k,x=(p.coords.longitude-1.8435)*K[0],n=(p.coords.latitude-42.013)*K[1];if(Math.hypot(x+140,n-110)>2500){fixat=false;seg.setAttribute('aria-pressed','false');diu('Ara mateix ets lluny de Casserres. Quan hi siguis, el visor et seguirà.',7000);atura();return}
  const nou=!on;on={x,n,e:p.coords.accuracy};if(nou)diu(on.e>20?'Et veig, però el GPS encara no ho té clar.':'Ja et segueixo. Toca el que vulguis arreglar.')};
const pas=()=>{if(!on)return;ix=ix==null?on.x:ix+(on.x-ix)*.12;iN=iN==null?on.n:iN+(on.n-iN)*.12;const r=((rumb||0)+desv)*rad;ir=ir==null?r:ir+Math.atan2(Math.sin(r-ir),Math.cos(r-ir))*.35;
  if(!punt){const g=new T.Group(),m=(G,c,o)=>{const q=new T.Mesh(G.rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true,opacity:o,fog:false}));q.renderOrder=6;g.add(q)};m(new T.CircleGeometry(1.5,28),0xffffff,.95);m(new T.CircleGeometry(1.1,28),0x1f6bff,1);const s=new T.Shape();s.moveTo(-.9,1.5);s.lineTo(0,3.3);s.lineTo(.9,1.5);m(new T.ShapeGeometry(s),0x1f6bff,.9);punt=g;v.E.add(g)}
  punt.visible=v.modo!=='pie';punt.position.set(ix,Mundo.suelo(ix,iN)+.4,-iN);punt.rotation.y=-ir;
  if(fixat&&!sel&&!mou){if(v.modo==='aire')Object.assign(v.o,{x:ix,n:iN,az:ir});else if(v.modo==='pie'){let x=ix,n=iN;if(v.choca(x,n)){const c=v.calle(x,n,()=>true,30);if(c){x=c.x;n=c.n}}Object.assign(v.w,{x,n,y:Mundo.pont.peu(x,n,1e9)+1.65,yaw:ir})}v.posa()}else v.sucio()};
let rellotge=null;const atura=()=>{if(vigia!=null)navigator.geolocation.clearWatch(vigia);vigia=null;clearInterval(rellotge);for(const e of['deviceorientationabsolute','deviceorientation'])removeEventListener(e,gir);on=ix=iN=null;if(punt)punt.visible=false;v.sucio()};
if(LOCAL&&navigator.geolocation){seg=el('button',{id:'seg',type:'button',textContent:'Segueix-me',hidden:true});seg.setAttribute('aria-pressed','false');document.body.append(seg);
  seg.onclick=async()=>{fixat=!fixat;seg.setAttribute('aria-pressed',fixat);if(!fixat)return atura();if(vigia!=null)return;desv=0;if(v.modo==='aire'){v.o.d=60;v.o.po=.95}else if(v.modo==='dron')v.setModo('aire');
    try{await window.DeviceOrientationEvent?.requestPermission?.()}catch{}for(const e of['deviceorientationabsolute','deviceorientation'])addEventListener(e,gir);navigator.wakeLock?.request('screen').catch(()=>{});diu('Buscant el GPS…',9000);
    vigia=navigator.geolocation.watchPosition(posicio,e=>{if(e.code===1){fixat=false;seg.setAttribute('aria-pressed','false');atura();diu('Sense permís d\'ubicació no et puc seguir. Activa\'l als permisos del navegador.',7000)}else if(!on)diu('Buscant el GPS…',9000)},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});rellotge=setInterval(pas,90)};
  const C=document.getElementById('c');let px=null;C.addEventListener('pointerdown',e=>{px=e.clientX;arros=0});C.addEventListener('pointermove',e=>{if(px==null||!on||!fixat)return;const dx=e.clientX-px;px=e.clientX;arros+=Math.abs(dx);if(v.modo==='pie')desv-=dx*.24;else if(arros>40&&e.isPrimary){fixat=false;seg.setAttribute('aria-pressed','false');seg.textContent='Torna on soc'}});for(const k of['pointerup','pointercancel'])C.addEventListener(k,()=>px=null);
  const cl0=seg.onclick;seg.onclick=()=>{if(on&&!fixat){fixat=true;seg.textContent='Segueix-me';seg.setAttribute('aria-pressed','true');return}cl0()}}
// ---------- enviar i importar ----------
const b64=b=>new Promise((s,n)=>{const r=new FileReader();r.onload=()=>s(r.result);r.onerror=n;r.readAsDataURL(b)});
async function baixa(){try{const t=await db.tots(),q=Object.entries(t);if(!q.length)return estat('Encara no hi ha res per baixar.');
    const fotos={};for(const[,d]of q)for(const i of d.foto||[]){const b=await db.fotoDe(i);if(b)fotos[i]=await b64(b)}
    const f=new File([JSON.stringify({casserres:1,arranjaments:Object.fromEntries(q),fotos})],`canvis-casserres-${new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')}.txt`,{type:'text/plain'});
    const a=el('a',{href:URL.createObjectURL(f),download:f.name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
    estat(`Desat a Baixades: ${f.name}. Ara adjunta'l al xat d'en Claude.`)}catch{estat('No s\'ha pogut desar. Torna-ho a provar.')}}
// sense fotos: el text es copia i s'enganxa al xat
async function copia(){try{const t=await db.tots(),n=Object.keys(t).length;if(!n)return estat('Encara no hi ha res per copiar.');const s=JSON.stringify({casserres:1,arranjaments:t});let be=false;try{await navigator.clipboard.writeText(s);be=true}catch{const a=el('textarea',{value:s});a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();be=document.execCommand('copy');a.remove()}
    if(!be)throw 0;const f=Object.values(t).some(d=>d.foto&&d.foto.length);estat(`Copiat: ${n} ${n===1?'canvi':'canvis'}. Ara enganxa-ho al xat.`+(f?' Les fotos no hi van: fes servir «Baixa\'ls amb les fotos».':''))}catch{estat('No s\'ha pogut copiar. Fes servir l\'altre botó.')}}
async function importa(f){if(!f)return;estat('Llegint el fitxer…');try{const j=JSON.parse(await f.text());if(j.casserres!==1)throw 0;const nous={...A.dades};let n=0;
    for(const[k,d]of Object.entries(j.arranjaments)){if(!/^[a-z0-9_]{2,40}$/.test(k))continue;if(d.k==='anul')delete nous[k];else{const e={...d};if(e.foto&&assets){const ids=[];for(const i of e.foto){const s=j.fotos[i];if(!s)continue;const x=atob(s.split(',')[1]),u=new Uint8Array(x.length);for(let c=0;c<x.length;c++)u[c]=x.charCodeAt(c);const a=await assets.upload(new Blob([u],{type:'image/jpeg'}));ids.push(a.id);if(e.punts&&e.punts[i]){e.punts={...e.punts,[a.id]:e.punts[i]};delete e.punts[i]}}e.foto=ids}nous[k]=e}n++;estat(`Important, ${n}…`)}
    aplica(nous);for(const k in j.arranjaments)desa(k);missatge=`Importat: ${n} ${n===1?'canvi':'canvis'}.`;pinta()}catch{estat('Aquest fitxer no és dels canvis de Casserres.')}}
const enviaments=()=>{const f=el('div',{className:'fila'});if(LOCAL){if(canvis()){f.append(boto('Copia els canvis',copia,'pri'),boto('Baixa\'ls amb les fotos',baixa,''))}}else f.append(el('label',{className:'b'},'Importa els del mòbil',el('input',{type:'file',accept:'.txt,.json,text/plain,application/json',onchange:e=>importa(e.target.files[0])})));return f};
// el teclat del mòbil no ha de tapar el panell
window.visualViewport?.addEventListener('resize',()=>{const k=innerHeight-visualViewport.height-visualViewport.offsetTop;if(sel)full.style.bottom=k>80?k+8+'px':''});
const ed=v.editor={get on(){return on},actiu:false,toca,fes,get sel(){return sel}};
bot.onclick=()=>{ed.actiu=!ed.actiu;sel=null;mou=false;missatge='';document.getElementById('info').hidden=true;document.getElementById('lista').hidden=true;pinta()};
})();
