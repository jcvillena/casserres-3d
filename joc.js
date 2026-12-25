// Joc de pistes per a nens: es camina pel poble, es troba el que diu la pista i es toca.
// [títol, pista, ajuda, est, nord, alçada sobre el terra, distància màxima per tocar-ho, pregunta, respostes (la primera és la bona), què n'has après, on et deixa «Porta-m'hi»]
(()=>{
const PROVES=[
 ['El monument de les ones','Soc una pedra alta i prima al mig d\'una plaça on aparquen cotxes. Tinc un rombe i, a sota, unes ratlles que fan ones.','Busca\'m entre dos olivers, a la plaça de Santa Maria.',-144.7,81.2,2.4,32,'Quina bandera oneja al meu costat?',['La senyera','Una de pirata','Una de blanca'],'La senyera és la bandera de Catalunya.',[-151,64,.35]],
 ['El rellotge','No tinc boca, però dic l\'hora a tot el poble. Visc molt amunt, en una torre de pedra.','Mira cap al campanar de l\'església.',-102.9,97,12.3,95,'Com es diu l\'església del poble?',['Mare de Déu dels Àngels','Mare de Déu de la Mercè','Sant Jordi'],'L\'església de Casserres és la Mare de Déu dels Àngels.',[-140,72,.93]],
 ['La creu','Soc de ferro i estic dreta dalt d\'un pilar de pedra. La plaça porta el meu nom.','La plaça es diu plaça de la Creu, és clar!',-125,135.7,3.2,32,'Al meu peu hi ha un any gravat, molt antic. Quin?',['1773','1995','2024'],'Al peu hi diu 1773. Fa més de 250 anys!',[-125.8,122,0]],
 ['La casa dels tres arcs','Soc una casa de pedra. Dalt de tot tinc tres finestres rodones de dalt, juntes com tres germanes.','Des de la creu, mira cap al nord, darrere de l\'olivera.',-128.5,151.9,7.6,34,'Com en diem, d\'una finestra rodona de dalt?',['Un arc','Un quadrat','Una escala'],'Els arcs aguanten molt bé el pes de les pedres.',[-125.8,128,-.05]],
 ['Els plàtans gegants','El meu nom sembla una fruita, però soc un arbre enorme. La meva pell té taques, com un camuflatge.','Som a la plaça de l\'Ajuntament.',-191.5,139.5,5,34,'Quants plàtans grans hi ha a la plaça? Compta\'ls!',['5','2','9'],'Són cinc. L\'escorça els cau a trossos i per això tenen taques.',[-206.5,127.5,.85]],
 ['La font','Tinc aigua i no soc el mar. Soc de pedra i visc a l\'ombra de cinc arbres.','Soc entre els plàtans de la plaça de l\'Ajuntament.',-195.4,142.9,1.1,20,'Per a què servia una font abans que hi hagués aixetes a casa?',['Per anar a buscar aigua','Per pescar taurons','Per encendre el foc'],'Abans la gent omplia càntirs a la font del poble.',[-203,133,.7]],
 ['Les banderes del carrer','Pengem d\'una paret a l\'altra i ballem quan fa vent. Som grogues i vermelles.','Busca\'ns al Carrer Major, damunt del cap.',0,0,3.9,45,'Quantes barres vermelles té la senyera?',['4','7','1'],'Quatre barres vermelles sobre fons groc.',[-181.6,187.6,-.36]],
 ['Els tres avets','Som tres germans molt alts i punxeguts. Sempre anem vestits de verd, també a l\'hivern.','El parc porta el nostre nom: Parc dels Avets.',0,0,6,60,'Quin arbre s\'assembla a nosaltres i surt per Nadal?',['L\'arbre de Nadal','La palmera','El llimoner'],'Molts arbres de Nadal són avets.',[-180.4,309.2,2.845]],
 ['L\'arbre tresor','Soc l\'arbre més gran d\'aquest joc. Visc lluny, entre els camps, i sota la meva ombra hi cap molta gent.','Em dic Alzina dels Colls. És lluny: toca «Porta-m\'hi».',-738,-881,8,95,'Quant faig d\'alçada?',['16 metres i mig, com una casa de cinc pisos','2 metres, com una porta','300 metres, com la Torre Eiffel'],'La capçada fa 28 metres i mig d\'ample. Heu trobat el tresor!',[-705.5,-895.3,-1.13]]];
const POS={6:[-187,202.5],7:[-166.5,285.5]};for(const i in POS){PROVES[i][3]=POS[i][0];PROVES[i][4]=POS[i][1]}
const $=i=>document.getElementById(i),v=()=>window.visor,est=document.createElement('style');
est.textContent=`#bjoc{position:fixed;left:max(12px,env(safe-area-inset-left));top:calc(94px + env(safe-area-inset-top));background:#ffd23f;color:#16224f;font-weight:700;box-shadow:0 2px 14px #0a143a40}
#joc{left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:min(560px,calc(100vw - 24px));padding:12px 14px;z-index:4;border-top:6px solid #ffd23f}
#joc h2{font-size:21px;margin:0 0 4px}#joc p{margin:0 0 8px;font-size:18px;line-height:1.3}
#joc .f{display:flex;gap:8px;flex-wrap:wrap}#joc .f button{background:var(--soft);flex:1 1 auto}#joc .f .pr{background:var(--cob);color:var(--on);font-weight:700}
#jt{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-weight:700}#jt i{flex:1;height:10px;border-radius:5px;background:var(--soft);overflow:hidden}#jt i b{display:block;height:100%;width:0;border-radius:5px;transition:width .3s}
#jt span{min-width:86px}#jt svg{flex:none}
#js{position:fixed;left:50%;transform:translateX(-50%);top:calc(100px + env(safe-area-inset-top));display:flex;gap:5px;padding:7px 10px;z-index:3}#js i{width:22px;height:22px;border-radius:50%;border:2px dashed var(--mute);display:grid;place-items:center;font:700 13px/1 system-ui;font-style:normal}#js i.ok{background:#ffd23f;border:2px solid #16224f;color:#16224f}
body.joc #bar,body.joc #placa,body.joc #bjoc,body.joc #ayuda,body.joc #info,body.joc #blug,body.joc #bfue{display:none!important}body.joc #stick{bottom:calc(268px + env(safe-area-inset-bottom))}
#info{top:calc(150px + env(safe-area-inset-top))}
@media(max-width:620px){body.pie #ayuda{top:calc(142px + env(safe-area-inset-top))}#bjoc{top:calc(88px + env(safe-area-inset-top))}#js{top:calc(84px + env(safe-area-inset-top))}}
@media(prefers-reduced-motion:reduce){#jt i b{transition:none}}`;document.head.append(est);
document.body.insertAdjacentHTML('beforeend','<button id="bjoc">Joc de pistes</button><div id="js" class="p" hidden role="img"></div><section id="joc" class="p" hidden aria-live="polite"><h2 id="jh"></h2><p id="jp"></p><div id="jt" aria-hidden="true"><svg width="30" height="30" viewBox="-15 -15 30 30"><path id="jf" d="M0-13 9 10 0 4-9 10z" fill="currentColor"/></svg><span id="jd"></span><i><b id="jb"></b></i></div><div class="f" id="jo"></div></section>');
const mida=new ResizeObserver(()=>{if($('joc').offsetHeight)$('stick').style.bottom=$('joc').offsetHeight+30+'px'});mida.observe($('joc'));
let k=-1,fase='',aj=0,est_=[],ultim='';
const desa=()=>{try{localStorage.setItem('casserres-joc',JSON.stringify({k,e:est_}))}catch{}},recorda=()=>{try{const d=JSON.parse(localStorage.getItem('casserres-joc'));return d&&d.k>0&&d.k<PROVES.length&&Array.isArray(d.e)?d:null}catch{return null}};
const botons=l=>$('jo').replaceChildren(...l.map(([t,f,p])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(p)b.className='pr';return b}));
const mostra=(h,p,b,rumb)=>{$('jh').textContent=h;$('jp').textContent=p;botons(b);$('jt').style.display=rumb?'':'none';$('js').innerHTML=PROVES.map((_,i)=>`<i class="${i<est_.length?'ok':''}">${i<est_.length?(est_[i]?'★':'✓'):i+1}</i>`).join('');$('js').setAttribute('aria-label',`${est_.length} de ${PROVES.length} trobades`);ultim=''};
const surt=()=>{k=-1;fase='';document.body.classList.remove('joc');$('joc').hidden=$('js').hidden=true;$('stick').style.bottom=''};
const porta=()=>{const[x,n,y]=PROVES[k][10];v().pie(x,n,y)};
const pista=()=>{fase='busca';const P=PROVES[k],b=[];if(aj<1)b.push(['Ajuda\'m',()=>{aj=1;pista()}]);else b.push(['Porta-m\'hi',()=>{aj=2;porta();pista()}]);b.push(['Surt',surt]);mostra(`Pista ${k+1}`,P[1]+(aj?' '+P[2]:'')+' Quan ho vegis, toca-ho.',b,true)};
const diu=t=>{$('jp').textContent=t+' '+PROVES[k][1]+(aj?' '+PROVES[k][2]:'')};
const seguent=()=>{k++;aj=0;desa();if(k<PROVES.length)pista();else final()};
const trobat=()=>{fase='pregunta';const P=PROVES[k];pregunta(P,`Molt bé! ${P[7]}`)};
const pregunta=(P,t)=>{const r=[0,1,2].sort((a,b)=>(a*7+k*5)%3-(b*7+k*5)%3);mostra(P[0],t,r.map(i=>[P[8][i],()=>{if(i)return pregunta(P,'Gairebé! Torna-ho a provar. '+P[7]);est_.push(aj?0:1);desa();fase='fet';mostra(P[0],P[9],[[k+1<PROVES.length?'Pista següent':'Acaba el joc',seguent,1]])}]))};
const final=()=>{fase='final';const s=est_.filter(Boolean).length;try{localStorage.removeItem('casserres-joc')}catch{}mostra('Ja coneixes Casserres!',`Has trobat les ${PROVES.length} coses. ${s?`En ${s} no t'ha calgut ajuda i tens ${s} ${s>1?'estrelles':'estrella'}.`:'Torna-hi i prova de trobar-les sense ajuda per guanyar estrelles.'} Ara busca-les al poble de veritat!`,[['Torna a jugar',()=>comença(),1],['Surt',surt]])};
const comença=d=>{k=d?d.k:0;est_=d?d.e.slice(0,d.k):[];aj=0;document.body.classList.add('joc');$('joc').hidden=$('js').hidden=false;$('lista').hidden=$('fuentes').hidden=true;$('blug').setAttribute('aria-expanded',false);if(d)porta();else v().pie(-160,50,.6);pista()};
const obre=()=>{if(document.body.classList.contains('joc'))return;const d=recorda();document.body.classList.add('joc');$('joc').hidden=false;$('js').hidden=false;est_=d?d.e:[];fase='inici';mostra('Joc de pistes',`Troba ${PROVES.length} coses de Casserres. Llegeix la pista, camina i toca el que has trobat. Sense ajuda guanyes una estrella.`,[...(d?[['Continua',()=>comença(d),1],['Comença de nou',()=>comença()]]:[['Comença',()=>comença(),1]]),['Surt',surt]])};
$('bjoc').onclick=obre;
const lloc=()=>{const P=PROVES[k],T=v().T;return new T.Vector3(P[3],Mundo.suelo(P[3],P[4])+P[5],-P[4])};
window.joc={
 // fred o calent, i la fletxa quan s'ha demanat ajuda
 mou(){if(fase!=='busca')return;const p=lloc(),c=v().cam.position,d=Math.hypot(p.x-c.x,p.z-c.z),t=d<PROVES[k][6]*.55?['Et cremes!','#e2402b',100]:d<PROVES[k][6]*1.2?['Calent','#f08a24',75]:d<130?['Tebi','#f2c230',45]:['Fred','#4a90d9',18];
  if(t[0]!==ultim){ultim=t[0];$('jd').textContent=t[0];$('jb').style.width=t[2]+'%';$('jb').style.background=t[1]}
  $('jf').style.display=aj?'':'none';if(aj)$('jf').setAttribute('transform',`rotate(${(Math.atan2(p.x-c.x,c.z-p.z)-v().w.yaw)*180/Math.PI})`)},
 // cert si el toc s'ha de quedar dins del joc
 toca(px,py){if(!document.body.classList.contains('joc'))return false;if(fase!=='busca')return true;const cam=v().cam,p=lloc(),o=cam.position,d=o.distanceTo(p),q=p.clone().project(cam);
  if(q.z<1){const x=(q.x+1)*innerWidth/2,y=(1-q.y)*innerHeight/2,r=Math.max(48,Math.min(170,(k===4||k>6?6:2.2)/d*innerHeight/(2*Math.tan(cam.fov*Math.PI/360))));
   if(Math.hypot(x-px,y-py)<r){let tapat=false;for(let s=1;s<d-4&&!tapat;s+=.5){const t=s/d,X=o.x+(p.x-o.x)*t,Y=o.y+(p.y-o.y)*t,b=v().edif(X,-(o.z+(p.z-o.z)*t));if(b&&Y<b.ytop-1.5)tapat=true}
    if(d<=PROVES[k][6]&&!tapat){trobat();return true}diu(tapat?'Hi ha una casa al davant. Camina una mica més.':'Ho has vist! Però ets massa lluny: acosta-t\'hi i torna-ho a tocar.');return true}}
  diu('Això no és.');return true},
 obre,_:()=>({k,fase,aj,est_}),PROVES,lloc};
if(location.hash==='#joc'){const t=setInterval(()=>{if($('carga').hidden){clearInterval(t);obre()}},200)}
addEventListener('hashchange',()=>{if(location.hash==='#joc'&&$('carga').hidden)obre()});
})();
