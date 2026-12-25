'use strict';
// Arranjaments fets a mà des del visor (editor.js): arbres canviats, moguts, trets o nous, i cases amb altres plantes, color o material.
// A la web pública vénen d'arranjaments.js (window.ARRANJ); a la pàgina privada, de la seva base de dades.
(()=>{
const T=THREE,A=Mundo.arranja={dades:{...(window.ARRANJ||{})}};
// espècie -> forma que dibuixa vegetacio.js, color, mida habitual [alçada, amplada] i com es pot escriure
A.ESP={
  caducifoli:['Arbre de fulla','arbre','#6d8a3c',7,5,'arbre arbol caducifoli fulla'],
  figuera:['Figuera','figuera','#5f8a3f',4.5,5.5,'figuera higuera'],
  olivera:['Olivera','olivera','#8c9c78',4,3.6,'olivera olivo olivos'],
  alzina:['Alzina','arbre','#4b6135',8,7.5,'alzina encina carrasca'],
  roure:['Roure','arbre','#6b7f3a',10,8,'roure roble'],
  pi:['Pi','pi','#55753c',10,5.5,'pi pino pinassa'],
  avet:['Avet','avet','#37573d',9,4,'avet abeto pinsap'],
  xiprer:['Xiprer','xiprer','#3d5636',7,1.6,'xiprer cipres ciprer'],
  palmera:['Palmera','palmera','#6f8f45',6,4.5,'palmera'],
  platan:['Plàtan','arbre','#7d9a45',11,8,'platan plataner platanero platano'],
  noguera:['Noguera','arbre','#72903f',8,7,'noguera nogal noguer'],
  ametller:['Ametller','arbre','#83974f',4.5,4,'ametller almendro'],
  cirerer:['Cirerer','arbre','#64873c',5,4.5,'cirerer cerezo'],
  pomera:['Fruiter','arbre','#7a9446',3.8,3.4,'fruiter frutal pomera manzano perera peral pruner prunera ciruelo presseguer melocotonero albercoquer albaricoquero codony codonyer membrillo caqui magraner granado'],
  llimoner:['Llimoner','arbre','#4f7f35',3,2.6,'llimoner limonero taronger naranjo','#e8c63a'],
  tiller:['Til·ler','arbre','#6f9440',9,6,'tiller tilo til·ler'],
  morera:['Morera','arbre','#6f9a3e',5,5,'morera moral moreral'],
  acacia:['Acàcia','arbre','#86a052',7,5,'acacia robinia'],
  pollancre:['Pollancre','avet','#7d9b4a',15,4,'pollancre xop chopo alamo alber'],
  salze:['Salze','arbre','#94aa58',8,7,'salze sauce desmai'],
  mimosa:['Mimosa','arbre','#8fa06a',5,4.5,'mimosa','#e6c52f'],
  llorer:['Llorer','arbre','#41602f',4,3,'llorer laurel'],
  arbust:['Arbust','arbust','#55753a',1.3,1.6,'arbust arbusto mata boix boj'],
  roser:['Roser','arbust','#4f7038',1.2,1.1,'roser rosal rosa','#c23a4a'],
  baladre:['Baladre','arbust','#5c7a48',2.4,2.2,'baladre adelfa','#d9728f'],
  hortensia:['Hortènsia','arbust','#5a7f3e',1.1,1.3,'hortensia','#7f8fd0'],
  lavanda:['Lavanda','arbust','#7f8f70',.6,.8,'lavanda espigol romani romero','#8470b8'],
  parra:['Parra','arbust','#6d8f3c',2.2,2.6,'parra vinya vid']};
A.net=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
A.clau=(x,n)=>`t${Math.round(x*10)}_${Math.round(n*10)}`.replace(/-/g,'m');
A.edificis=D=>{for(const k in A.dades)A.edifici(D,A.dades[k])};
A.edifici=(D,d,treu)=>{if(!d||d.k!=='casa')return null;const b=D.edificios[d.casa];if(!b)return null;
  if(!b.orig)b.orig={h:b.h,f:b.f};b.h=b.orig.h;b.f=b.orig.f;b.paret=b.material=null;b.cega=false;if(b.major||treu)return b;
  if(d.plantes>0){b.h=d.plantes*3+.4;b.f=d.plantes}b.paret=/^#[0-9a-f]{6}$/i.test(d.paret||'')?d.paret:null;b.material=d.material||null;b.cega=!!d.cega;return b};
// arbres: els originals es treuen de la massa i els canviats es dibuixen a part
A.arbres=(D,flojo,bosque)=>{const l=[];const ama=new Set();
  for(const k in A.dades){const d=A.dades[k];if(d.k!=='arbre')continue;if(d.de)ama.add(d.de);if(d.tret)continue;const e=A.ESP[d.especie]||A.ESP.caducifoli;
    l.push({x:+d.x,n:+d.n,tipus:e[1],u:0,dist:0,h:Math.min(35,Math.max(.3,+d.h||e[3])),w:Math.min(30,Math.max(.3,+d.w||e[4])),color:e[2],flor:e[6]})}
  if(bosque&&bosque.userData.amaga)bosque.userData.amaga(ama);
  return Mundo.vegetacio(D,flojo,l)};
})();
