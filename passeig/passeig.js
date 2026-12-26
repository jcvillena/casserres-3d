// Càmera que dispara sola mentre camines: una foto cada pocs metres, amb posició i rumb. Tot es queda al mòbil fins que es baixa el fitxer.
{const $=i=>document.getElementById(i),{ed,ca}=PLANOL,PAS=4,GRAN=1600,PART=20e6; // un fitxer de com a molt 20 MB
// ---------- magatzem ----------
const bd=new Promise((s,n)=>{const q=indexedDB.open('casserres-passeig',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});q.onsuccess=()=>s(q.result);q.onerror=()=>n(q.error)});
const ord=(m,f)=>bd.then(d=>new Promise((s,n)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>s(q&&q.result);t.onerror=t.onabort=()=>n(t.error)}));
const desa=f=>ord('readwrite',o=>o.put(f)),treu=id=>ord('readwrite',o=>o.delete(id)),claus=()=>ord('readonly',o=>o.getAllKeys()),una=id=>ord('readonly',o=>o.get(id));
// ---------- plànol ----------
const vistes=new Map(),cam=e=>{let d='';for(let i=2;i<e.length;i+=2)d+=(i>2?'L':'M')+e[i]+' '+-e[i+1];return d};
const base=ca.map(c=>`<path d="${cam([0,0,...c])}" fill="none" stroke="var(--via)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`).join('')+ed.map(e=>`<path data-c="${e[0]}" d="${cam(e)}Z" fill="var(${e[1]?'--fet':'--falta'})"/>`).join('');
$('mapa').innerHTML=`<svg viewBox="-330 -240 420 400" role="img" aria-label="Plànol del poble">${base}</svg>`;
$('mm').innerHTML=`<svg><g id="gir">${base}<path id="con" d="M0 0L-16-28 16-28z" fill="#1f45ad" opacity=".4"/><circle id="jo" r="2.6" fill="#1f45ad" stroke="#fff"/></g></svg>`;
const groc=id=>{for(const p of document.querySelectorAll(`[data-c="${id}"]`))p.style.fill='var(--vist)'};
// cases que té al davant la càmera: raigs dins del camp de visió fins a la primera paret
const davant=(x,n,r)=>{const L=new Set,P=ed.filter(e=>Math.hypot(e[2]-x,e[3]-n)<75);for(let g=-22;g<=22;g+=5.5){const a=(r+g)*Math.PI/180,dx=Math.sin(a),dn=Math.cos(a);let m=45,b=null;for(const e of P)for(let i=2;i<e.length;i+=2){const j=i+2<e.length?i+2:2,ux=e[j]-e[i],un=e[j+1]-e[i+1],D=dx*un-dn*ux;if(Math.abs(D)<1e-6)continue;const wx=e[i]-x,wn=e[i+1]-n,t=(wx*un-wn*ux)/D,s=(wx*dn-wn*dx)/D;if(t>0&&t<m&&s>=0&&s<=1){m=t;b=e[0]}}if(b!=null)L.add(b)}return[...L]};
// ---------- posició i rumb ----------
let pos=null,rumb=null,mov=null,ancora=null,vigia=null,permis=true;
const gps=p=>{const c=p.coords;pos={x:(c.longitude-1.8435)*111320*Math.cos(42.013*Math.PI/180),n:(c.latitude-42.013)*111070,e:c.accuracy,q:Date.now()};ancora=ancora||[pos.x,pos.n];const dx=pos.x-ancora[0],dn=pos.n-ancora[1];if(Math.hypot(dx,dn)>Math.max(5,Math.min(pos.e*.7,12))){mov=(Math.atan2(dx,dn)*180/Math.PI+360)%360;ancora=[pos.x,pos.n]}};
const gir=e=>{if(e.alpha==null||(!e.absolute&&e.type!=='deviceorientationabsolute'))return;const r=Math.PI/180,a=e.alpha*r,b=e.beta*r,g=e.gamma*r,E=-(Math.cos(a)*Math.sin(g)+Math.sin(a)*Math.sin(b)*Math.cos(g)),N=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.sin(b)*Math.cos(g)),h=Math.hypot(E,N)>.5?Math.atan2(E,N):Math.atan2(-Math.sin(a)*Math.cos(b),Math.cos(a)*Math.cos(b)),v=(h/r+362)%360;rumb=rumb==null?v:(rumb+(((v-rumb+540)%360)-180)*.35+360)%360};
// ---------- passeig ----------
let flux=null,llum=null,bucle=null,inici=0,pausa=false,ult=null,des=0,fotos=0,gent=0,sq=[],disparant=false,seguit=0;
const mini=new OffscreenCanvas(160,120),mg=mini.getContext('2d',{willReadFrequently:true});
// nitidesa de la imatge d'ara: com més contrast entre píxels veïns, menys moguda
const nitid=()=>{mg.drawImage($('v'),0,0,160,120);const d=mg.getImageData(0,0,160,120).data;let s=0;for(let y=1;y<119;y+=2)for(let x=1;x<159;x+=2){const i=(y*160+x)*4+1,q=4*d[i]-d[i-4]-d[i+4]-d[i-640]-d[i+640];s+=q*q}return s};
const avis=t=>{$('avis').hidden=!t;if($('avis').textContent!==t)$('avis').textContent=t};
const tic=()=>{if(!flux||!$('v').videoWidth)return;const ara=Date.now(),q=nitid();sq.push(q);if(sq.length>8)sq.shift();
 const viu=pos&&ara-pos.q<9000&&pos.e<30,desv=rumb!=null&&mov!=null?Math.abs(((rumb-mov+540)%360)-180):90,malament=desv<32;
 if(pausa)avis('En pausa');else if(!permis)avis('Falta el permís d\'ubicació');else if(!pos)avis('Buscant el GPS…');else if(malament){seguit=seguit||ara;avis(ara-seguit>2500?'Apunta a les cases':'')}else{seguit=0;avis('')}
 $('g').textContent=!pos?'':viu?`GPS ±${Math.round(pos.e)} m`:'GPS fluix';pintaMini();
 if(pausa||disparant||!pos||(rumb==null&&ara-inici<5000)||(malament&&ara-seguit>2500))return;
 const toca=!ult||(viu?Math.hypot(pos.x-ult.x,pos.n-ult.n)>=Math.max(PAS,Math.min(pos.e*.4,7)):ara-ult.q>4500)&&ara-ult.q>1200;if(!toca){des=0;return}
 des=des||ara;if(sq.length>3&&q<Math.max(...sq)*.8&&ara-des<1300)return; // espera un instant que no surti moguda
 dispara(ara)};
const dispara=async ara=>{disparant=true;des=0;const p={...pos},r=rumb;ult={...p,q:ara};try{const v=$('v'),k=Math.min(1,GRAN/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);
  const b=await new Promise(s=>c.toBlob(s,'image/jpeg',.8));if(!b)throw Error('foto');const cs=r==null?[]:davant(p.x,p.n,r),f={id:'p'+ara,quan:ara,x:+p.x.toFixed(1),n:+p.n.toFixed(1),e:Math.round(p.e),r:r==null?null:Math.round(r),m:mov==null?null:Math.round(mov),cases:cs,mirada:false,foto:b};
  await desa(f);cs.forEach(groc);for(const i of cs)vistes.set(i,1);$('n').textContent=++fotos;$('llum').classList.remove('x');void $('llum').offsetWidth;$('llum').classList.add('x');try{navigator.vibrate?.(25)}catch{}mira()}catch(e){avis('No es pot desar la foto. Mira si el mòbil té espai.');pausa=true;$('pau').textContent='Continua'}disparant=false};
const pintaMini=()=>{if(!pos)return;const s=$('gir').parentNode,az=rumb??mov??0;s.setAttribute('viewBox','-38 -38 76 76');$('gir').setAttribute('transform',`rotate(${-az}) translate(${-pos.x} ${pos.n})`);$('jo').setAttribute('cx',pos.x);$('jo').setAttribute('cy',-pos.n);$('con').setAttribute('transform',`translate(${pos.x} ${-pos.n}) rotate(${az})`)};
// ---------- revisió: fora les fotos amb gent, i matrícules tapades ----------
let M=null,mirant=null,falla='';const mira=()=>mirant=mirant||(async()=>{try{M=M||await import('../gent/mira.js?v=4');for(let fet=true;fet;){fet=false;for(const id of await claus()){const f=await una(id);if(!f||f.mirada)continue;fet=true;
   const b=await createImageBitmap(f.foto),c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);b.close();const r=await M.comprova(c);
   if(r.gent.length||r.cares.length){await treu(id);gent++}else{if(r.plaques.length){M.tapa(c,r.plaques);f.foto=await new Promise(s=>c.toBlob(s,'image/jpeg',.8))}f.mirada=true;await desa(f)}if($('k').hidden)await resum()}}falla=''}catch(e){falla=String(e&&e.message||e)}mirant=null;await resum()})();
// ---------- final ----------
const resum=async()=>{const K=await claus();let falten=0,cs=new Set;for(const id of K){const f=await una(id);if(!f)continue;if(!f.mirada)falten++;f.cases.forEach(i=>{cs.add(i);groc(i)})}
 $('res').hidden=!K.length&&!gent;$('sum').textContent=`${K.length} ${K.length===1?'foto':'fotos'} de ${cs.size} ${cs.size===1?'casa':'cases'}.`+(gent?` ${gent} ${gent===1?'descartada':'descartades'} perquè hi sortia gent.`:'')+(falla?' No s\'han pogut revisar totes.':falten?` Revisant gent i matrícules: en queden ${falten}.`:'');$('sum').className=falla?'mal':'';
 $('baixa').hidden=$('esb').hidden=!K.length;$('baixa').disabled=!falla&&falten>0;$('baixa').textContent=falla?'Torna a revisar-les':'Baixa el fitxer'};
const b64=b=>new Promise((s,n)=>{const r=new FileReader;r.onload=()=>s(r.result.split(',')[1]);r.onerror=()=>n(r.error);r.readAsDataURL(b)});
const fitxers=async()=>{const P=[];let l=[],m=0;for(const id of await claus()){const f=await una(id);if(!f.mirada)continue;const t=JSON.stringify({...f,foto:await b64(f.foto)})+'\n';if(m+t.length>PART&&l.length){P.push(l);l=[];m=0}l.push(t);m+=t.length}if(l.length)P.push(l);return P.map((l,i)=>new Blob([`passeig-casserres 1, part ${i+1} de ${P.length}\n`,...l],{type:'text/plain'}))};
let baixades=false;
$('baixa').onclick=async()=>{if(falla){falla='';mira();return resum()}$('baixa').disabled=true;const L=await fitxers(),d=new Date,z=x=>String(x).padStart(2,'0'),nom=`passeig-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}-${z(d.getMinutes())}`;$('parts').replaceChildren();
 const baixa=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
 if(L.length===1)baixa(L[0],nom+'.txt');else L.forEach((b,i)=>{const x=document.createElement('button');x.textContent=`Baixa la part ${i+1} de ${L.length} (${Math.round(b.size/1e6)} MB)`;x.onclick=()=>baixa(b,`${nom}-${i+1}.txt`);$('parts').append(x)});
 baixades=true;$('com2').hidden=false;$('com2').textContent=L.length===1?'Ara adjunta-ho al fil de Claude, des de Descàrregues.':'És un passeig llarg: baixa cada part i adjunta-les totes al fil de Claude.';$('baixa').disabled=false};
let segur=0;$('esb').onclick=async()=>{if(Date.now()-segur>5000){segur=Date.now();$('esb').textContent=baixades?'Segur? Toca una altra vegada':'Encara no les has baixat. Toca una altra vegada per esborrar-les';setTimeout(()=>$('esb').textContent='Esborra les fotos d\'aquest mòbil',5000);return}await ord('readwrite',o=>o.clear());segur=0;gent=0;baixades=false;$('parts').replaceChildren();$('com2').hidden=true;await resum();$('est').textContent='Esborrades.'};
const acaba=async()=>{clearInterval(bucle);flux?.getTracks().forEach(t=>t.stop());flux=null;$('v').srcObject=null;for(const e of['deviceorientationabsolute','deviceorientation'])removeEventListener(e,gir);navigator.geolocation.clearWatch(vigia);llum?.release().catch(()=>{});llum=null;$('k').hidden=true;await resum();mira();$('res').scrollIntoView({block:'start'})};
const desperta=()=>navigator.wakeLock?.request('screen').then(l=>llum=l).catch(()=>{});
$('com').onclick=async()=>{$('com').disabled=true;$('est').textContent='Obrint la càmera…';$('est').className='';try{flux=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440},aspectRatio:{ideal:4/3}}})}catch(e){$('est').className='mal';$('est').textContent=e.name==='NotAllowedError'?'La càmera no té permís. Toca la icona de l\'esquerra de l\'adreça, Permisos, i activa Càmera.':'No s\'ha pogut obrir la càmera. Obre la pàgina amb Chrome.';$('com').disabled=false;return}
 $('com').disabled=false;$('est').textContent='';$('v').srcObject=flux;$('v').play().catch(()=>{});$('k').hidden=false;pausa=false;$('pau').textContent='Pausa';ult=pos=ancora=mov=null;sq=[];fotos=0;gent=0;$('n').textContent=0;baixades=false;$('parts').replaceChildren();$('com2').hidden=true;
 for(const e of['deviceorientationabsolute','deviceorientation'])addEventListener(e,gir);permis=true;vigia=navigator.geolocation.watchPosition(gps,e=>{permis=e.code!==1},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});desperta();navigator.storage?.persist?.().catch(()=>{});inici=Date.now();rumb=null;bucle=setInterval(tic,160)};
$('pau').onclick=()=>{pausa=!pausa;$('pau').textContent=pausa?'Continua':'Pausa'};$('fi').onclick=acaba;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&flux)desperta()});
if(!isSecureContext||!navigator.mediaDevices)$('est').textContent='Obre aquesta pàgina amb Chrome, al mòbil.';
claus().then(async k=>{if(k.length){await resum();mira()}});
}
