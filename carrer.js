'use strict';
// Carrer Major: façanes, paviment, fanals i banderes fets a partir de tres fotos del carrer.
// Coordenades com a mundo.js: metres, x = est, n = nord (z = -n), y = altitud - 600.
(()=>{
const T=THREE,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),S=(x,n)=>Mundo.suelo(x,n);
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const EIX=[[-113.9,150.3],[-124.8,149.6],[-155.1,150.4],[-169,155.7],[-185.3,198.5],[-189.9,209.9],[-219.6,232.6],[-216.3,243.3]],S0=64,S1=160,AMPLE=4.3;
const eix=(x,n)=>{let d=1e9,s=0,a=0;for(let k=0;k<EIX.length-1;k++){const u=EIX[k],v=EIX[k+1],dx=v[0]-u[0],dn=v[1]-u[1],l=Math.hypot(dx,dn),t=cl(((x-u[0])*dx+(n-u[1])*dn)/l/l,0,1),e=Math.hypot(x-u[0]-dx*t,n-u[1]-dn*t);if(e<d){d=e;s=a+t*l}a+=l}return{d,s}};
const en=s=>{for(let k=0;k<EIX.length-1;k++){const u=EIX[k],v=EIX[k+1],l=Math.hypot(v[0]-u[0],v[1]-u[1]);if(s<=l||k===EIX.length-2){const t=s/l;return{x:lerp(u[0],v[0],t),n:lerp(u[1],v[1],t),dx:(v[0]-u[0])/l,dn:(v[1]-u[1])/l}}s-=l}};

// cases de la plaça de la Creu: pedra vista, planta baixa i dos pisos (descripció del patrimoni)
const CASES_CREU=[324,328,512];
const CREU=[-125,135.7]; // coordenades de Wikidata
// plaça de la Creu, segons les fotos: replà pla a l'entorn de la creu i cinc graons que baixen cap al nord, amb una rampa al costat de llevant
const REPLA={x0:-130.95,x1:-123.3,n0:133.4,n1:138.4,y:13.96,graons:5,fons:.42,alt:.17};
const alt0=(sol,x,n)=>{const y=sol(x,n),r=REPLA;if(x<r.x0||x>r.x1||n<r.n0||n>r.n1+r.fons*(r.graons-1))return y;return Math.max(y,r.y-(n>r.n1?Math.ceil((n-r.n1)/r.fons)*r.alt:0))},alt=(x,n)=>alt0(S,x,n);
// ---------- què hi ha a cada casa ----------
// u = posició de 0 a 1, d'esquerra a dreta mirant la façana; y = alçada de l'ampit sobre el carrer
// p porta, a portal d'arc, c cotxera, o obertura fosca, f finestra, b balcó, g galeria d'arcs
const TAR='#c4702f',MAR='#5a3524',GRI='#7d7264',VEL='#6b4630';
const CASES={
 // costat est, visible a les tres fotos
 492:{h:7.2,m:1,e:[['o',.3,1.5,2.5,{arc:1}],['o',.78,1.35,2.5,{biga:1}],['f',.5,3.7,1.25,1.5,{llinda:1}]],baix:['#4a3f38',0]},
 490:{h:8,m:1,e:[['a',.4,1.15,2.45,{c:TAR}],['f',.8,.95,.75,1.35,{marc:1}],['b',.66,2.95,.95,2.4,{ban:1}],['f',.2,3.3,.55,.95,{marc:1}],['f',.74,6.2,.6,1],['f',.22,6,.7,1.2,{reixa:1}]],baix:['#d8d6cf',0]},
 491:{h:8,m:1,e:[['f',.8,.8,.8,1.5,{reixa:1}],['a',.38,1.1,2.35,{c:GRI,planta:1}],['f',.75,3.3,.75,1.3,{testos:1}],['f',.3,3.3,.75,1.3],['g',.5,5.7,3.9,1.35,{n:3}]],baix:['#cfcfca',0],fanal:.93},
 493:{h:8,m:1,e:[['a',.2,1.45,2.6,{c:MAR,num:'13'}],['c',.6,2.2,2.5,{c:MAR}],['b',.2,3.15,.95,2.2,{testos:1}],['b',.68,3.15,.85,2.1],['f',.3,6.1,.7,1],['f',.7,6.1,.7,1]],baix:['#c9cdd0',.985]},
 494:{h:8.2,m:1,e:[['f',.14,.8,.75,1.35,{arc:1,reixa:1}],['p',.45,.9,2.2,{c:'#3d2a1f'}],['f',.8,.7,1.15,1.6,{arc:1,reixa:1}],['b',.55,3.05,1,2.1,{testos:1}],['f',.16,3.4,.7,1.2],['g',.28,5.9,1.75,1.5,{n:2,testos:1}],['g',.73,5.9,1.75,1.5,{n:2,testos:1}]],baix:['#4a3f38',.02]},
 // costat oest
 496:{h:5.7,m:2,e:[['p',.3,1.15,2.25,{c:TAR,vidre:1}],['f',.42,3.3,.75,1.35]],baix:['#4b4540',.97],gas:.75},
 497:{h:7.4,m:2,e:{1:[['c',.24,1.75,2.55,{c:VEL,maons:1}],['f',.76,1.3,.65,.95],['f',.72,4.4,.65,1]],2:[['p',.5,1,2.2,{c:VEL}],['f',.5,4.4,.6,.95]]},baix:['#4b4540',.97]},
 476:{h:7.6,m:2,e:[['p',.13,1.05,2.4,{c:VEL,maons:1}],['f',.4,1.1,.9,1.2,{c:TAR}],['p',.68,1,2.2,{c:MAR}],['f',.2,3.7,.75,1.25],['f',.55,3.7,.75,1.25],['b',.84,3,.9,2.1]],baix:['#8d9296',.03]}};
// ---------- Plaça de l'Ajuntament (avui, de l'U d'Octubre de 2017), segons una foto ----------
// cara = façana principal; alt = alçada del sòcol de roca; base = alçada on acaba la pedra; t = metres des de l'esquerra
const F462=16.3,uN=d=>(F462-d)/F462,PLACA={
 479:{h:9.2,m:4,cara:1,tint:'#f1ede3',banda:4.85,roca:1.8,baix:['#8a4a35',.99],e:{1:[
   ...[2.5,4.01,6.29,7.45].map(t=>['f',t/7.9,3.25,.88,2.15,{arc:1,pers:1}]),['f',2.68/7.9,7.35,2.75,1.2,{pers:1}],['b',5.2/7.9,6.3,1.05,2.2,{pers:1}],['f',7.15/7.9,7.35,1.25,1.2,{pers:1}]],
   0:[['f',.5,3.3,.85,1.7,{pers:1}],['f',.5,7.35,1.2,1.2,{pers:1}]],4:[['p',.2,1.05,2.2,{c:'#6b4630'}],['f',.55,3.3,.85,1.7,{pers:1}],['f',.25,7.35,1.2,1.2,{pers:1}],['f',.7,7.35,1.2,1.2,{pers:1}]],3:[]},placa:[1,.42,4.95],fanal:[1,.12,5.4]},
 480:{h:9.2,m:4,cara:0,tint:'#f1ede3',banda:4.85,roca:1.8,baix:['#8a4a35',.9],e:{0:[],1:[['f',.5,3.25,.88,2.15,{arc:1,pers:1}],['f',.5,7.35,1.3,1.2,{pers:1}]],2:[['p',.25,1.1,2.3,{c:'#7a4526'}],['f',.7,3.25,.88,2.15,{arc:1,pers:1}],['f',.3,7.35,1.3,1.2,{pers:1}],['f',.75,7.35,1.3,1.2,{pers:1}]],3:[['f',.2,3.25,.88,2.15,{arc:1,pers:1}],['f',.5,3.25,.88,2.15,{arc:1,pers:1}],['f',.8,3.25,.88,2.15,{arc:1,pers:1}],['f',.35,7.35,1.3,1.2,{pers:1}],['f',.7,7.35,1.3,1.2,{pers:1}]]}},
 462:{h:7.3,m:4,cara:1,tint:'#c3ab88',baix:['#a9a69e',.985],e:{1:[
   ...[.95,2.05,3.2,4.3].map(d=>['g',uN(d),4.45,1.08,2.1,{n:1,barana:1}]),['f',uN(1.1),2.7,.5,1,{net:1}],['b',uN(2.35),2.1,.75,1.95,{net:1}],['f',uN(3.8),2.7,.5,1,{net:1}],['p',uN(1.15),.85,1.95,{net:1,arc:1,c:'#8a4a2a'}],['p',uN(2.45),.5,1.6,{net:1,c:'#6b4630'}],['c',uN(3.95),1.7,1.95,{net:1,c:'#6f7472'}],
   ['f',uN(6.6),2.7,.75,1.2,{net:1}],['f',uN(9.4),2.7,.75,1.2,{net:1}],['b',uN(12.2),2.5,.85,2,{net:1}],['f',uN(15),2.7,.75,1.2,{net:1}],['f',uN(6.6),5,.75,1.1,{net:1}],['f',uN(9.4),5,.75,1.1,{net:1}],['f',uN(12.2),5.2,.75,1.1,{net:1}],['f',uN(15),5,.75,1.1,{net:1}],['p',uN(7),1,2.1,{net:1,c:'#6b4630'}],['c',uN(10.2),2.2,2.2,{net:1,c:'#5a3524'}],['p',uN(13.6),1,2.1,{net:1,c:'#5a3524'}]],
   0:[['f',.2,2.8,.8,1.2,{net:1}],['f',.5,2.8,.8,1.2,{net:1}],['f',.8,2.8,.8,1.2,{net:1}],['f',.35,5,.8,1.1,{net:1}],['f',.65,5,.8,1.1,{net:1}]],4:[['f',.15,4.7,.8,1.2,{net:1}],['b',.42,4.45,.9,1.9,{net:1}],['p',.3,1,2,{net:1,c:'#6b4630'}],['f',.7,2.7,.8,1.1,{net:1}]]}},
 464:{h:5.4,m:2,cara:1,vell:1,baix:['#6d6259',.95],e:{0:[['f',.5,2.9,.6,.95,{net:1}]],1:[['f',.3,3.1,.65,1,{net:1}],['c',.45,1.9,2.1,{net:1,c:'#7a5838'}]],3:[]}}};
// ---------- cases de les tres places segons fotos ----------
// em = [x,n de mig de la façana, elements, {sota}] ; la primera és la principal
// t balcó corregut, r plafó, w finestra moderna amb persiana (s = part tancada)
const V_='#8a9f77',VF='#66785a',BL='#e9e6dc',PIS=[3.75,6.6,9.45],per=f=>PIS.flatMap(f);
const finV=(u,y,w,h=2.05,s=.75,o={})=>['w',u,y,w,h,{s,pc:BL,c:'#5b4433',...o}];
const cos=(u,w,y)=>[['r',u,y-.55,w+.7,3,{c:V_,d:.22}],['r',u,y+2.02,w,.42,{c:BL,d:.26}],finV(u,y+.02,w,2,[1,.95,.55][PIS.indexOf(y)]||.8,{d:.26,n:2}),['t',u,y-.05,w-.1,{d:.36,r:'b',rc:BL,h:.85}]];
Object.assign(PLACA,{
 // bloc verd de la plaça de Santa Maria (tres parcel·les)
 330:{h:12.4,m:4,tint:V_,vol:1.15,vc:VF,baix:['#dfe3da',.7],em:[[-122.5,68.55,[...per(y=>[['r',.34,y-.02,9,2.45,{m:'mur5',c:'#c07a5a',d:.02}],finV(.42,y,2.2,2.1,[.35,.95,.8][PIS.indexOf(y)]),finV(.13,y,.9,2.1,.6),['t',.335,y-.12,9.5,{d:1.15,r:'v',c:V_,rb:[.45,.85]}],...cos(.83,3.4,y)]),
     ['w',.3,.25,2.3,2.2,{c:'#2c4a35',s:0}],['r',.3,2.5,2.6,.6,{c:'#1c2630',d:.12}],['r',.24,2.63,.32,.32,{c:'#3fa3dc',d:.14}],['w',.6,.05,1.1,2.3,{c:'#2c3a35',s:0}],['w',.83,.9,2,1.5,{c:'#4b3223',s:.3,pc:BL}]],{sota:{h:3.15,c:'#c0904f'}}],
   [-121.6,78,[...per(y=>[finV(.62,y+.6,.8,1.2,.45),finV(.86,y+.6,.8,1.2,.5),finV(.3,y+.6,1,1.2,.6)]),['p',.4,1.1,2.2,{c:'#7a4c2c'}],['p',.62,1,2.2,{c:'#7a4c2c'}]],{sota:{h:3.15,c:'#c0904f'}}]]},
 335:{h:12.4,m:4,tint:V_,vol:1.15,vc:VF,baix:['#dfe3da',.98],em:[[-117.15,59.05,[...per(y=>[['r',.5,y-.02,7.2,2.45,{m:'mur5',c:'#c07a5a',d:.02}],finV(.22,y,1.5,2.1,.7),finV(.68,y,1.5,2.1,.6),['t',.5,y-.12,7.45,{d:.95,r:'v',c:V_}]]),['w',.3,.6,2.8,1.8,{c:'#2f6a42',s:0}],['r',.3,2.5,3,.6,{c:'#1c2630',d:.12}],['r',.3,2.63,.34,.34,{c:'#3fa3dc',d:.14}],['w',.83,.05,1.5,2.7,{c:'#d9d6cd',s:0,n:2}]],{sota:{h:3.15,c:'#c0904f'}}]]},
 336:{h:12.4,m:4,tint:V_,vol:1.15,vc:VF,baix:['#dfe3da',.35],em:[[-112.2,50.25,[...per(y=>[...cos(.17,3.3,y),['r',.67,y-.02,8,2.45,{m:'mur5',c:'#c07a5a',d:.02}],finV(.52,y,1.6,2.1,.6),finV(.8,y,2,2.1,.7),['t',.67,y-.12,8.2,{d:.95,r:'v',c:V_,rb:[.55,.95]}]]),['c',.2,3,2.6,{c:'#a9aaa4',net:1}],['p',.45,1.1,2.3,{c:'#7a4c2c',net:1}],['c',.72,3,2.6,{c:'#a9aaa4',net:1}]],{sota:{h:3.15,c:'#c0904f'}}]]},
 337:{h:13,m:4,tint:'#e8cf92',vol:1.2,vc:'#c9b88c',baix:['#dfe3da',.03],em:[[-105.7,39.85,[...per(y=>[['r',.2,y,2.2,2.4,{m:'mur5',c:'#c98a52',d:.02}],finV(.42,y+.15,1.9,2.1,.4),finV(.78,y+.15,1.9,2.1,.6),['t',.52,y,11.2,{d:1.25,r:'b',rc:'#efece2'}]]),['c',.25,2.8,2.5,{c:'#4a4038',net:1}],['p',.55,1.1,2.3,{c:'#5a4433',net:1}],['c',.8,2.6,2.5,{c:'#4a4038',net:1}]],{sota:{h:3.1,c:'#97866d'}}]]},
 // edifici de maó vist
 329:{h:15.8,m:5,tint:'#c27457',vol:.7,vc:'#9b8d7c',baix:['#6b5a50',.02],em:[[-132.1,92.55,[...[4.35,7.2,10.05].flatMap((y,i)=>[['r',.6,y,5.2,2.55,{c:'#55524e',d:.02}],['r',.42,y,.9,2.55,{m:'mur5',c:'#c27457',d:.04}],['w',.24,y,.95,2.2,{c:'#d9d4c8',s:0,n:2,d:.05}],['w',.68,y,2.4,2.2,{c:'#5a4a3e',s:[.9,.55,0][i],pc:'#5c5852',n:4,d:.05}],['t',.57,y-.02,5.9,{d:1.25,r:'b',rc:'#e4ddd0',slab:'#d5cfc2'}]]),['t',.57,12.9,5.9,{d:1.25,r:'b',rc:'#e4ddd0',slab:'#d5cfc2'}],['r',.5,12.95,6.6,2,{c:'#d8cfc0',d:.03}],['w',.55,12.95,3.4,1.9,{c:'#6a5a4c',s:0,n:4,d:.05}],['c',.42,4.1,3.5,{c:'#5d5d63',net:1}],['w',.88,1,.7,1,{c:'#444',s:0}]],{sota:{h:4.05,c:'#8f8f8a'}}],
   [-124.15,96,[['w',.3,5,.8,1.1,{s:.5,pc:BL}],['w',.3,8,.8,1.1,{s:.5,pc:BL}],['w',.3,11,.8,1.1,{s:.5,pc:BL}],['w',.65,5,.8,1.1,{s:.3,pc:BL}],['w',.65,8,.8,1.1,{s:.6,pc:BL}]],{sota:{h:4.05,c:'#8f8f8a'}}]]},
 // casa de pedra i maó; la façana nord dona a la plaça de la Creu
 360:{h:11.2,m:1,tint:'#e6d3b8',baix:['#6b4630',.02],torreta:[.4,4],em:[[-140.45,96.55,[...[[.12,1.5,.6],[.37,2,1],[.67,1.9,.3],[.88,1.3,.35]].map(([u,w,q])=>['f',u,7.35,w,1.35,{maons:1,s:q,sc:'#7fae98'}]),...[[.12,1.5,.7,'#2d5a4a'],[.37,2,.55,'#2d5a4a'],[.67,1.9,1,'#a3b9a0'],[.88,1.3,1,'#a3b9a0']].map(([u,w,q,c])=>['f',u,4.55,w,1.35,{maons:1,s:q,sc:c}]),
     ['w',.14,.1,1.9,2.4,{c:'#4a4038',s:0,n:3}],['w',.45,.1,3.6,3.5,{c:'#c9cac6',s:0,n:3}],['r',.45,.1,3.5,1.4,{c:'#a9acae',d:.12}],['r',.45,3.65,4.2,.4,{c:'#a99a83',d:.06}],['w',.85,2,1.4,.7,{c:'#c9cac6',s:0,n:5}]]],
   [-130.1,123.9,[...[[.1,1],[.28,1.5],[.5,1.4],[.7,1.6],[.9,1.4]].flatMap(([u,w])=>[['w',u,8.2,w,1.35,{s:1,pc:'#cfcabd',c:'#8b8272'}],['w',u,5.9,w,1.35,{s:.9,pc:'#cfcabd',c:'#8b8272'}]]),['f',.22,3.5,.8,1.4,{reixa:1}],['w',.5,3.4,1.8,1.1,{c:'#b9b2a2',s:0,n:6}],['w',.72,3.4,2.4,1.1,{c:'#b9b2a2',s:0,n:7}],['a',.27,1.9,2.6,{c:'#b9a3a0'}],['p',.5,.95,2.3,{c:'#3a2c28'}],['p',.7,1.1,2.3,{c:'#2f5a44',reixa:1}],['f',.9,1,.9,1.1,{reixa:1}]],{sota:{h:5.4,m:'mur1',c:'#e2d3b6'},dalt:{m:'mur4',c:'#c3b092'}}]]},
 361:{h:6.4,m:4,tint:'#e0b84e',baix:['#8a8072',.99],em:[[-149,100.5,[['p',.3,1,2.1,{c:'#7a4c2c',net:1}],['c',.7,2.2,2.3,{c:'#6b5a48',net:1}],['w',.31,3.2,.95,2.1,{s:1,pc:'#9fb1ae',c:'#d9c98a'}],['w',.72,3.2,.95,2.1,{s:1,pc:'#9fb1ae',c:'#d9c98a'}],['t',.33,3.15,3,{d:.6,r:'b',rc:'#d9cfae',slab:'#cdb46a'}]]]]},
 // casa grisa de la cantonada i la bruna del costat
 331:{h:12,m:4,tint:'#b3ad9c',baix:['#8b8a84',.62],em:[[-129,39.5,[['p',.07,.95,2.1,{c:'#7d4523',net:1}],['w',.26,.9,1.5,1.4,{c:'#4a4640',s:0,n:2}],['c',.8,1.8,2.5,{c:'#74838e',net:1}],...[3.85,6.75].flatMap((y,i)=>[['w',.2,y,1.6,1.4,{s:1,pc:BL}],i?['b',.5,y-.45,.8,2,{net:1}]:['w',.5,y+.3,1.1,1,{s:1,pc:BL}],['w',.8,y,1.9,1.5,{s:1,pc:BL}]]),['w',.2,9.6,1.2,1.1,{c:'#8a8272',s:0,n:2}],['g',.76,9.35,2.9,1.75,{n:2,barana:2}]]],
   [-133.5,39,[['c',.5,2.3,2.5,{c:'#74838e',net:1}],['w',.5,3.6,1.1,2.1,{s:1,pc:BL}],['t',.52,3.5,3,{d:.7,r:'b',rc:'#2a2826',slab:'#a29a88'}],['w',.5,6.5,1.1,2.1,{s:1,pc:BL}],['t',.52,6.4,2.4,{d:.8,r:'p',c:'#8d8575'}],['g',.5,9.35,3.1,1.75,{n:2,barana:2}]]]]},
 332:{h:8.8,m:4,tint:'#a88f72',baix:['#6b5a48',.03],em:[[-122.15,36.8,[['f',.3,6.2,.65,1.1,{net:1}],['f',.76,6.2,.65,1.1,{net:1}],['f',.3,3.6,.65,1.1,{net:1}],['f',.76,3.6,.65,1.1,{net:1}],['c',.38,2.1,2.3,{c:'#4d5f70',net:1}],['f',.8,.9,.6,1,{net:1,reixa:1}]]]]},
 333:{h:6.6,m:5,tint:'#b8694a',baix:['#6b5a48',.98],em:[[-114.75,34.05,[['c',.68,3,3,{c:'#6d7f88',net:1}]]]]},
 334:{h:7,m:4,tint:'#ece9e2',baix:['#8b8a84',.02],em:[[-104.35,29.65,[['w',.2,5.2,1,.9,{s:.5,pc:BL}],['w',.7,5.2,1,.8,{s:.2,pc:BL}],['w',.25,2.9,.8,1.9,{s:1,pc:BL}],['w',.55,2.9,.8,1.9,{s:1,pc:BL}],['w',.82,2.9,.8,1.9,{s:1,pc:BL}],['t',.55,2.75,8,{d:.8,r:'b',rc:'#2b2b2b'}],['p',.2,1,2.1,{c:'#5b5650',net:1}],['p',.75,1,2.1,{c:'#5b5650',net:1}]],{sota:{h:2.6,c:'#8a8272'}}]]},
 // plaça de la Creu
 517:{h:8.4,m:1,baix:['#c9c6bd',.99],em:[[-130.95,134.85,[['f',.2,.45,.6,1.95,{net:1,c:'#2f363b'}],['w',.55,.06,1.6,2.35,{c:'#2f363b',s:0,n:2,d:.03}],['r',.55,2.42,2.4,.24,{c:'#8a5a34',d:.06}],['f',.84,.65,.95,1.5,{net:1,c:'#2f363b'}],['f',.59,3.15,.9,2.1,{c:'#2f363b',marc:1}],['t',.5,3.1,3.7,{d:.75,r:'f',rc:'#25282a',slab:'#cfc3a6'}],['f',.92,4.15,.6,.95,{c:'#2f363b',marc:1}],['f',.66,6.15,.65,1.6,{c:'#2f363b',llinda:1}],['t',.66,6.1,1,{d:.35,r:'f',rc:'#25282a',slab:'#b8a583'}],['f',.86,7,.38,.5,{net:1}]]]],fanalE:[0,.12,4.3]},
 516:{h:6.7,m:1,baix:['#c9c6bd',.02],em:[[-130.45,141.3,[['a',.52,1.05,2.2,{c:'#a8682f'}],['f',.84,.2,1,1.9,{reixa:1,net:1}],['f',.27,3,.6,1.9,{marc:1}],['f',.62,3,.8,1.9,{marc:1}],['t',.45,2.85,4.4,{d:1,r:'w',rc:'#a5713f',slab:'#9c7c55'}],['f',.24,5.5,.5,.8,{net:1}]]]]},
 521:{h:6.7,m:1,baix:['#5a4133',.02],em:[[-121.6,136.1,[['f',.17,2,1.55,1.45,{c:'#5a3524',biga:1}],['f',.37,2,1.4,1.45,{c:'#5a3524',biga:1}],['f',.66,1.7,1.05,1.4,{c:'#5a3524',biga:1}],['f',.16,5,.55,1,{maons:1}],['f',.44,5,.55,1,{maons:1}]]]]},
 519:{h:6.4,m:1,baix:['#5a4133',.98],em:[[-121.1,144.65,[['p',.7,1.1,2.2,{c:'#2a3338',biga:1}],['f',.7,2.9,1.1,1.25,{c:'#4a5258',marc:1}],['f',.7,5,.85,.95,{net:1}],['f',.25,3,.6,1.1,{marc:1}]]]]},
 518:{h:10.4,m:1,tint:'#fff3dc',baix:['#a87a5b',.99],em:[[-128.5,151.95,[...[.1,.27,.77,.93].flatMap(u=>[['b',u,3.3,.95,2.15,{testos:1}],['b',u,6.35,.95,2.1,{testos:1}]]),['g',.52,6.45,4.6,1.95,{n:3,barana:1,marcA:1}],['b',.53,3.3,.95,2.15,{testos:1}],['a',.53,1.8,2.5,{c:'#a8743a'}],['f',.4,1,.8,1,{reixa:1}],['a',.27,1.5,2.4,{c:'#8a5a34'}],['f',.77,1,.7,.9,{reixa:1}]]]]},
 // casa del porxo de la plaça de l'Ajuntament
 485:{h:7.3,m:1,tint:'#fff0da',baix:['#a99a83',.99],em:[[-184,149.2,[['p',.33,1,2.1,{c:'#6d6156',net:1}],['p',.85,1,2.1,{c:'#5a4433',net:1}],['p',.3,.01,.01],['f',.25,2.95,1.6,2,{net:1}],['f',.68,2.95,1.4,2,{net:1}],['w',.38,6,1.7,.75,{c:'#7a4c2c',s:0,n:3}],['w',.74,6,.9,.75,{c:'#7a4c2c',s:0,n:2}]]],
   [-189.2,153.9,[['f',.14,2.3,.8,1.1,{marc:1}],['f',.14,4.9,.8,1.1,{marc:1}],['f',.42,2.8,.8,1.1,{marc:1}],['f',.42,5.2,.8,1.1,{marc:1}],['w',.76,2.4,1.7,1.35,{c:'#4a3323',s:0,n:3}],['w',.74,5,1.1,1.2,{c:'#4a3323',s:0,n:2}]]]],porxo:1},
});
// cases que l'agent ha tret de les fotos de la bústia (cases.js, només dades)
Object.assign(PLACA,window.CASES_FOTO||{});const EXTRA=Object.keys(window.CASES_FOTO||{}).map(Number);
PLACA[479].sensePeu=4;PLACA[479].e[4]=[['a',.62,1.75,2.95,{c:'#6b3f22'}],['f',.86,1.3,1.2,1.9,{reixa:1,net:1}],['f',.36,1.2,.8,1.7,{net:1}],['f',.2,7.35,1.8,1.1,{pers:1}],['f',.5,7.35,2.4,1.1,{pers:1}],['f',.8,7.35,2.4,1.1,{pers:1}]];
// costats llisos dels blocs de pisos: una filera de finestres per planta
function pisos(L,h){const o=[],n=Math.max(1,Math.floor((L-1)/3.2));for(let y=4.2;y+1.6<h;y+=2.9)for(let i=0;i<n;i++)o.push(['w',(i+.5)/n,y,1.2,1.2,{s:(i+y*3|0)%3*.45}]);return o}
function inventa(L,h,id){ // cases que no surten a les fotos
  const n=Math.max(1,Math.round(L/3.1)),e=[],r=k=>hash(id*3.7+k);
  for(let i=0;i<n;i++){const u=(i+.5)/n,a=r(i),b=r(i+20),w=L/n;
    if(a<.3)e.push(['a',u,1.15,2.4,{c:[TAR,MAR,GRI][b*3|0]}]);else if(a<.5&&w>2.9)e.push(['c',u,2.1,2.5,{c:b<.5?MAR:VEL}]);else if(a<.72)e.push(['p',u,.95,2.2,{c:[VEL,MAR,TAR][b*3|0]}]);else e.push(['f',u,1,.8,1.2,{reixa:1}]);
    if(b<.32&&w>2.2)e.push(['b',u,3,.9,2.1,b<.16?{testos:1}:{}]);else e.push(['f',u,3.4,.75,1.25,{marc:b>.7,testos:b>.85}]);
    if(h>7.2)e.push(['f',u,6,.65,.9])}
  return e}

let cases=[],D0;
const info=(x,n)=>{const c=eix(x,n);return c};
Mundo.carrer={eix,dins:(x,n)=>{const e=eix(x,n);return e.d<6&&e.s>S0&&e.s<S1},faroles:[],
prepara(D){for(const i of CASES_CREU){D.edificios[i].pedra=1;D.edificios[i].h=8.6}D0=D;cases=[];const prop=[],PROP=EXTRA.map(i=>[D.edificios[i].p[0]/10,D.edificios[i].p[1]/10]);
  D.edificios.forEach((b,id)=>{{const x=b.p[0]/10,n=b.p[1]/10;if(!PLACA[id]&&!PROP.some(p=>Math.hypot(p[0]-x,p[1]-n)<45)&&eix(x,n).d>75&&!(x>-175&&x<-85&&n>15&&n<130))return}let P=[];for(let i=0;i<b.p.length;i+=2)P.push([b.p[i]/10,b.p[i+1]/10]);let A=0;P.forEach((a,i)=>{const c=P[(i+1)%P.length];A+=a[0]*c[1]-c[0]*a[1]});if(A<0)P.reverse();prop.push({b,id,P})});
  this.prop=prop;this.a=(x,n)=>prop.find(q=>Mundo.dentroP(q.P,x,n));
  for(const q of prop){const E=[];q.P.forEach((a,i)=>{const c=q.P[(i+1)%q.P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)return;const N=[(c[1]-a[1])/L,-(c[0]-a[0])/L],mx=(a[0]+c[0])/2,mn=(a[1]+c[1])/2,e=eix(mx,mn);
      E.push({i,a,c,L,N,e,mitgera:[.2,.5,.8].every(t=>this.a(lerp(a[0],c[0],t)+N[0]*.4,lerp(a[1],c[1],t)+N[1]*.4))})});
    const PL=PLACA[q.id];if(PL&&PL.em){PL.e={};PL.op={};PL.em.forEach(([x,n,els,o],k)=>{const e=E.reduce((a,b)=>Math.hypot((b.a[0]+b.c[0])/2-x,(b.a[1]+b.c[1])/2-n)<Math.hypot((a.a[0]+a.c[0])/2-x,(a.a[1]+a.c[1])/2-n)?b:a);PL.e[e.i]=els;PL.op[e.i]=o||{};if(!k)PL.cara=e.i})}
    const F=PL?E.filter(e=>!e.mitgera):E.filter(e=>!e.mitgera&&e.e.d<7&&e.e.s>S0&&e.e.s<S1),pr=PL?E.find(e=>e.i===PL.cara):F.filter(e=>e.L>2).sort((a,b)=>b.L/(1+b.e.d)-a.L/(1+a.e.d))[0];if(!pr)continue;
    const C=PL||CASES[q.id]||{m:hash(q.id*1.3)<.5?1:2,h:6.4+1.7*hash(q.id*2.9),baix:[hash(q.id)<.5?'#4a3f38':'#c9cdd0',hash(q.id+5)<.5?.02:.98]};
    q.b.h=C.h;q.b.a=Math.atan2(pr.c[1]-pr.a[1],pr.c[0]-pr.a[0]);q.b.teules=true;q.b.major=new Map();
    for(const e of F)q.b.major.set(e.i,e===pr||e.L>1.5?1:2);for(const e of E)if(e.mitgera)q.b.major.set(e.i,2);
    cases.push({q,C,pr,E:E.filter(e=>q.b.major.has(e.i))})}},
malla(img,cap){
  // ---------- blocs de geometria per material ----------
  const mats={},B={},bloc=k=>B[k]||(B[k]={p:[],n:[],u:[],c:[]}),K=new T.Color(),cols=new Map(),col=c=>{let o=cols.get(c);if(!o){K.set(c);cols.set(c,o=[K.r,K.g,K.b])}return o};
  let F; // façana en curs: origen, direcció i normal
  const W=(t,y,d)=>[F.a[0]+F.d[0]*t+F.N[0]*d,y,-(F.a[1]+F.d[1]*t+F.N[1]*d)],nor=(t,y,d)=>[F.d[0]*t+F.N[0]*d,y,-(F.d[1]*t+F.N[1]*d)];
  const vert=(k,p,n,u,c)=>{const b=bloc(k);b.p.push(...p);b.n.push(...n);b.u.push(...u);b.c.push(...c)};
  const quad=(k,P,n,U,c)=>{for(const i of[0,1,2,0,2,3])vert(k,P[i],n,U?U[i]:[0,0],c)};
  const caixa=(t0,t1,y0,y1,d0,d1,c,k='obra')=>{c=typeof c==='string'?col(c):c;const f=(A,n)=>quad(k,A.map(a=>W(...a)),nor(...n),null,c);
    f([[t0,y0,d1],[t1,y0,d1],[t1,y1,d1],[t0,y1,d1]],[0,0,1]);f([[t0,y0,d0],[t0,y0,d1],[t0,y1,d1],[t0,y1,d0]],[-1,0,0]);f([[t1,y0,d1],[t1,y0,d0],[t1,y1,d0],[t1,y1,d1]],[1,0,0]);
    f([[t0,y1,d1],[t1,y1,d1],[t1,y1,d0],[t0,y1,d0]],[0,1,0]);f([[t0,y0,d0],[t1,y0,d0],[t1,y0,d1],[t0,y0,d1]],[0,-1,0])};
  const forma=(k,O,H,d,uv,c)=>{const v=a=>a.map(p=>new T.Vector2(p[0],p[1])),pts=[O,...H].flat(),n=nor(0,0,1);for(const f of T.ShapeUtils.triangulateShape(v(O),H.map(v)))for(const i of f)vert(k,W(pts[i][0],pts[i][1],d),n,uv(pts[i]),c)};
  const geo=(g,k,c,m)=>{if(m)g.applyMatrix4(m);g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,q=col(c);for(let i=0;i<p.count;i++)vert(k,[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],[0,0],q)};
  const mou=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),tub=(a,b,r,c,m=6)=>{const A=new T.Vector3(...a),V=new T.Vector3(...b).sub(A),L=V.length();geo(new T.CylinderGeometry(r,r,L,m,1,true),'obra',c,new T.Matrix4().compose(A.addScaledVector(V,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),V.normalize()),new T.Vector3(1,1,1)))};
  const PICADA=['#b3a183','#a99778','#bcab8e','#a08e72','#b7a78c'],MAO=['#a5694b','#b0765a','#955b41','#b98468'],pedra=i=>PICADA[hash(i)*5|0];
  let ll=1;const flors=(t,y,d)=>{const p=W(t,y,d);geo(new T.CylinderGeometry(.11,.08,.18,7),'obra','#8a4d35',mou(p[0],p[1]+.09,p[2]));for(let i=0;i<6;i++){const g=new T.IcosahedronGeometry(.08+.05*hash(ll++),0);geo(g,'obra',i===5?'#b8453f':['#4f6b33','#5d7a3b','#43602e'][i%3],mou(p[0]+(hash(ll)-.5)*.22,p[1]+.24+hash(ll+.3)*.16,p[2]+(hash(ll+.6)-.5)*.22))}};
  // contorn d'un forat, en sentit antihorari
  const forat=(t,y,w,h,arc)=>{const a=t-w/2,b=t+w/2;if(!arc)return[[a,y],[b,y],[b,y+h],[a,y+h]];const r=w/2,e=y+h-r,o=[[a,y],[b,y]];for(let i=0;i<=12;i++){const g=Math.PI*i/12;o.push([t+Math.cos(g)*r,e+Math.sin(g)*r])}return o};
  const dovelles=(t,y,w,h,g,sd)=>{const r=w/2,e=y+h-r,N=11;for(let i=0;i<N;i++){const A=Math.PI*(i+.03)/N,Z=Math.PI*(i+.97)/N,M=(A+Z)/2,q=(R,a)=>[t+Math.cos(a)*R,e+Math.sin(a)*R],R2=r+g,c=col(pedra(sd+i));for(const[x,z]of[[A,M],[M,Z]])quad('obra',[q(r,x),q(R2,x),q(R2,z),q(r,z)].map(p=>W(p[0],p[1],.03)),nor(0,0,1),null,c)}};
  const brancals=(t,y0,y1,w,sd,maons)=>{const pas=maons?.085:.36;let i=0;for(let y=y0;y<y1-.02;y+=pas,i++)for(const s of[-1,1]){const g=maons?(i%2?.16:.24):((i+(s>0))%2?.17:.27),a=t+s*w/2,b=a+s*g,Y=Math.min(y1,y+pas*(maons?.86:.97));caixa(Math.min(a,b),Math.max(a,b),y,Y,0,.025,(maons?MAO:PICADA)[hash(sd+i*2+s)*(maons?4:5)|0])}};
  const teranyina=(p0,p1,y,sag,c,r)=>{let a=null;for(let i=0;i<=10;i++){const t=i/10,p=[lerp(p0[0],p1[0],t),y-Math.sin(Math.PI*t)*sag,-lerp(p0[1],p1[1],t)];if(a)tub(a,p,r,c,3);a=p}};
  const PROF=.3,LAM='#9c5a2c';
  const barres=(a,b,y,d,h,c,ps=.115,g=.007)=>{caixa(a,b,y+h,y+h+.04,d-.02,d+.02,c);caixa(a,b,y+.06,y+.09,d-.012,d+.012,c);for(let x=a;x<=b+.001;x+=ps)caixa(x-g,x+g,y,y+h,d-g,d+g,c)};
  // portes i finestres de cada casa: les enfiladisses no les tapen
  const forats_=(id,...f)=>{(this.obertures[id]||(this.obertures[id]=[])).push([...f,F.a[0],F.a[1]])};this.obertures={};
  function element(e,terra,ref,top,id,H){
    const[k,u]=e,op=typeof e[e.length-1]==='object'?e[e.length-1]:{},sd=id*7.3+u*31,t=u*F.L;let y,w,h;
    if(k==='r'){const[,,yy,ww,hh]=e,d=op.d||.03,y=ref+yy,a=Math.max(0,t-ww/2),b=Math.min(F.L,t+ww/2),c=col(op.c);if(!op.m)return caixa(a,b,y,y+hh,0,d,op.c);quad(op.m,[W(a,y,d),W(b,y,d),W(b,y+hh,d),W(a,y+hh,d)],nor(0,0,1),[[a/2,y/2],[b/2,y/2],[b/2,(y+hh)/2],[a/2,(y+hh)/2]],c);return}
    if(k==='w'){const[,,yy,ww,hh]=e,d=op.d||.03,y=ref+yy,a=Math.max(.05,t-ww/2),b=Math.min(F.L-.05,t+ww/2),_=forats_(id,t,y,ww,hh),fc=op.c||'#8d8778',n=op.n||1,enc=hash(sd*1.9)<.4;caixa(a,b,y,y+hh,0,d+.02,[1,1,1],enc?'vidreE':'vidre');for(const[x,z]of[[a,a+.06],[b-.06,b]])caixa(x,z,y,y+hh,0,d+.05,fc);for(const q of[y,y+hh-.06])caixa(a,b,q,q+.06,0,d+.05,fc);for(let i=1;i<n;i++){const x=lerp(a,b,i/n);caixa(x-.025,x+.025,y,y+hh,0,d+.045,fc)}if(op.s)caixa(a+.03,b-.03,y+hh*(1-op.s)+.03,y+hh-.03,0,d+.035,op.pc||'#e9e6dc');caixa(a-.05,b+.05,y-.07,y,0,d+.09,op.c&&op.c[1]<'6'?'#a5968a':fc);return}
    if(k==='t'){const[,,yy,ww]=e,d=op.d,y=ref+yy,a=Math.max(-.05,t-ww/2),b=Math.min(F.L+.05,t+ww/2),H_=op.h||1,rc=op.rc||'#e9e6dc';
      if(op.r==='v'){caixa(a,b,y-.28,y,0,d,op.c);const g=(p,q)=>caixa(p,q,y-.28,y+.95,d-.1,d+.02,op.c);if(op.rb){const p=lerp(a,b,op.rb[0]),q=lerp(a,b,op.rb[1]);g(a,p);g(q,b);barres(p,q,y,d-.05,.95,rc,.1)}else g(a,b);caixa(a,a+.1,y-.28,y+.95,0,d,op.c);caixa(b-.1,b,y-.28,y+.95,0,d,op.c);caixa(a,b,y+1.04,y+1.08,d-.06,d-.02,'#5a4a3e');return}
      caixa(a,b,y-.16,y,0,d+.05,op.slab||'#cfc8b8');
      if(op.r==='p'){caixa(a,b,y+.85,y+1,d-.14,d+.04,op.c);caixa(a,b,y,y+.1,d-.14,d+.04,op.c);for(let x=a+.1;x<b;x+=.22){const p=W(x,y+.47,d-.05);geo(new T.CylinderGeometry(.06,.06,.75,6),'obra',op.c,mou(...p))}for(const x of[a,b-.14])caixa(x,x+.14,y,y+1,0,d,op.c);return}
      const fu=op.r==='w',ps=fu?.15:.115,gr=fu?.03:.007;barres(a,b,y,d-.02,H_,rc,ps,gr);for(const x of[a,b-.02])for(let z=.06;z<d;z+=ps)caixa(x,x+gr*2,y,y+H_,z,z+gr*2,rc);for(const x of[a,b-.03])caixa(x,x+.03,y+H_,y+H_+.04,0,d,rc);
      if(op.r==='f')for(let x=a+.06;x<b;x+=.23){let q=null;for(let i=0;i<=5;i++){const v=i/5,p=W(x,y+.02+v*.5,d-.02+.17*Math.sin(v*Math.PI));if(q)tub(q,p,.008,rc,3);q=p}}
      return}
    const baixa=k==='p'||k==='a'||k==='c'||k==='o';if(baixa){[,,w,h]=e;y=terra(t)+.06}else{[,,y,w,h]=e;y+=ref}forats_(id,t,y,w,h);
    if(k==='b'||!baixa){const m=top-.45-y;if(m<.6)return;h=Math.min(h,m)}
    if(t-w/2<.12||t+w/2>F.L-.12){w=Math.min(w,2*Math.min(t,F.L-t)-.24);if(w<.4)return}
    if(k==='g'){const n=op.n,p=w/n;for(let i=0;i<n;i++){const x=t-w/2+(i+.5)*p,q=p*.74;H.push(forat(x,y,q,h,1));if(op.barana===2){fons(x,y,q,h,1,'o',{},sd+i);caixa(x-q/2,x+q/2,y+.75,y+.88,-.2,.05,'#8d8575');for(let v=x-q/2+.1;v<x+q/2;v+=.19)geo(new T.CylinderGeometry(.055,.055,.72,6),'obra','#8d8575',mou(...W(v,y+.4,-.08)));continue}if(op.barana){fons(x,y,q,h,1,'o',{},sd+i);if(op.marcA)dovelles(x,y,q,h,.24,3);const fe='#2a2826';for(const v of[.06,.98])caixa(x-q/2,x+q/2,y+v,y+v+.03,-.1,-.07,fe);for(let v=x-q/2+.06;v<x+q/2;v+=.11)caixa(v-.007,v+.007,y+.06,y+1,-.09,-.076,fe);continue}fons(x,y,q,h,1,'f',{testos:op.testos,obert:1},sd+i);caixa(x-q/2-.06,x+q/2+.06,y-.09,y,0,.07,pedra(sd+i))}return}
    const arc=k==='a'||op.arc;H.push(forat(t,y,w,h,arc));fons(t,y,w,h,arc,k,op,sd);if(op.s)caixa(t-w/2+.03,t+w/2-.03,y+h*(1-op.s),y+h-.02,-PROF+.06,-PROF+.1,op.sc);if(op.biga&&k!=='o')caixa(t-w/2-.25,t+w/2+.25,y+h,y+h+.2,-.05,.06,'#6d5a45');
    const cap=arc?y+h-w/2:y+h;
    if(op.net||op.pers){if(op.pers&&!arc)caixa(t-w/2-.08,t+w/2+.08,y-.1,y,0,.09,'#a5593f')}
    else if(op.maons){brancals(t,y,cap,w,sd,1);caixa(t-w/2-.24,t+w/2+.24,y+h,y+h+.16,0,.03,VEL)}
    else if(k==='o'&&op.biga){caixa(t-w/2-.25,t+w/2+.25,y+h,y+h+.24,-.05,.05,'#6d5238')}
    else if(k==='c')caixa(t-w/2-.2,t+w/2+.2,y+h,y+h+.26,0,.02,pedra(sd));
    else{brancals(t,y,cap,w,sd);if(arc)dovelles(t,y,w,h,baixa?.36:.22,sd);else{const m=op.llinda?.42:op.marc?.24:.22;caixa(t-w/2-.22,t+w/2+.22,y+h,y+h+m,0,.028,pedra(sd+4))}}
    if(baixa)caixa(t-w/2-.05,t+w/2+.05,y-.35,y,-PROF,.12,k==='c'?'#8f887c':'#a4694c');
    else if(k==='b'){const a=t-w/2-.32,b=t+w/2+.32,d=.62,fe='#23211f';caixa(a-.06,b+.06,y-.15,y-.02,0,d+.06,op.net?'#a8977c':pedra(sd+9));if(!op.net&&!op.pers)caixa(a,b,y-.24,y-.15,0,d-.1,pedra(sd+8));
      for(const yy of[y+.04,y+1])for(const[q0,q1,e0,e1]of[[a,b,d-.02,d+.01],[a,a+.025,0,d],[b-.025,b,0,d]])caixa(q0,q1,yy,yy+.025,e0,e1,fe);
      for(let x=a;x<=b+.01;x+=.115)caixa(x-.006,x+.006,y,y+1,d-.012,d,fe);for(let x=.1;x<d;x+=.115)for(const q of[a,b-.012])caixa(q,q+.012,y,y+1,x,x+.012,fe);
      if(op.ban){const n=nor(0,0,1);quad('ban',[W(a+.05,y-.25,d+.04),W(a+.95,y-.25,d+.05),W(a+.95,y+1.03,d+.03),W(a+.05,y+1.03,d+.03)],n,[[.51,0],[.99,0],[.99,1],[.51,1]],[1,1,1])}
      if(op.testos)for(const x of[a+.2,t,b-.2])flors(x,y,d-.17)}
    else{caixa(t-w/2-.06,t+w/2+.06,y-.08,y,-PROF,.07,op.net?'#9c8a70':op.marc?pedra(sd+3):'#a4694c');if(op.testos)for(const x of[-.2,.2])flors(t+x*w,y,-.06)}
    if(op.reixa){const fe='#2a2826';for(let x=t-w/2+.08;x<t+w/2;x+=.14)caixa(x-.008,x+.008,y,cap+(arc?Math.sqrt(Math.max(0,w*w/4-(x-t)**2)):0),-.04,-.024,fe);for(let q=y+.25;q<cap;q+=.45)caixa(t-w/2,t+w/2,q,q+.02,-.045,-.02,fe)}
    if(op.planta)for(let i=0;i<9;i++){const p=W(t+w*.75+(hash(sd+i)-.5)*.4,y+2.5+(hash(sd+i+.4)-.5)*.35,.2+(hash(sd+i+.7)-.5)*.2);geo(new T.IcosahedronGeometry(.13,0),'obra',['#4f6b33','#5d7a3b'][i%2],mou(...p))}
    if(op.num)caixa(t+w/2+.42,t+w/2+.58,y+2.2,y+2.36,.0,.035,'#d9d8d2')
  }
  function fons(t,y,w,h,arc,k,op,sd){const C=forat(t,y,w,h,arc),n=C.length;
    C.forEach((a,i)=>{const b=C[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)return;quad('obra',[W(a[0],a[1],0),W(b[0],b[1],0),W(b[0],b[1],-PROF),W(a[0],a[1],-PROF)],nor(-(b[1]-a[1])/l,(b[0]-a[0])/l,0),null,col('#93836a'))});
    if(k==='o')return forma('obra',C,[],-PROF-.02,()=>[0,0],col('#0d0b0a'));
    if(op.pers&&(k==='f'||k==='b')){const e=arc?y+h-w/2:y+h,m='#7d4523',R=[[t-w/2,y],[t+w/2,y],[t+w/2,e],[t-w/2,e]],nf=Math.max(2,Math.round(w/.55));forma('persiana',R,[],-.1,p=>[0,(p[1]-y)/.55],col(LAM));if(arc)forma('fusta',[...C.slice(2),[t-w/2,e]].filter((p,i,A)=>!i||Math.hypot(p[0]-A[i-1][0],p[1]-A[i-1][1])>1e-3).filter((p,i,A)=>i<A.length-1||Math.hypot(p[0]-A[0][0],p[1]-A[0][1])>1e-3),[],-.09,p=>[(p[0]-t)/1.6+.5,p[1]/2.4],col('#d98440'));for(let i=0;i<=nf;i++){const x=t-w/2+w*i/nf;caixa(cl(x-.035,t-w/2,t+w/2),cl(x+.035,t-w/2,t+w/2),y,e,-.1,-.06,m)}for(const q of[y,e-.06])caixa(t-w/2,t+w/2,q,q+.06,-.1,-.055,m);return}
    if(k==='f'||k==='b'){const enc=hash(sd*1.9)<.45,m=op.c||(hash(sd)<.5?'#4b3223':'#6a4329'),d=-PROF+.02;forma(enc?'vidreE':'vidre',C,[],-PROF,()=>[0,0],[1,1,1]);if(op.obert&&hash(sd+3)<.5)return;
      const cap=arc?y+h-w/2:y+h;caixa(t-w/2,t-w/2+.07,y,cap,d,d+.05,m);caixa(t+w/2-.07,t+w/2,y,cap,d,d+.05,m);caixa(t-.04,t+.04,y,y+h-.01,d,d+.05,m);caixa(t-w/2,t+w/2,y,y+.08,d,d+.05,m);caixa(t-w/2,t+w/2,cap-.07,cap,d,d+.05,m);
      if(k==='b')caixa(t-w/2,t+w/2,y+.08,y+.62,d,d+.035,m);if(!arc&&h>1.1)caixa(t-w/2,t+w/2,y+h*.62,y+h*.62+.04,d,d+.045,m);return}
    const c=col(op.c).map(v=>v*1.9);forma('fusta',C,[],-PROF,p=>[(p[0]-t)/1.2+.5,(p[1]-y)/2.4],c);
    if(op.vidre)caixa(t+w*.18,t+w*.4,y+.3,y+h-.15,-PROF,-PROF+.02,'#2b3134');
    if(k==='c'||w>1.3)caixa(t-.012,t+.012,y,y+h-.02,-PROF,-PROF+.006,'#1c120c');
    if(k!=='c'){caixa(t+w*.3,t+w*.36,y+1.02,y+1.08,-PROF,-PROF+.07,'#2a2522')}else for(const s of[-1,1])for(const q of[.45,h-.55])caixa(s<0?t-w/2:t+.12*w,s<0?t-.12*w:t+w/2,y+q,y+q+.05,-PROF,-PROF+.012,'#241b16')
  }
  const vidreFanal=[];
  function fanal(t,y){const p=d=>W(t,y,d),fe='#1b1d1c',o=p(.95);tub(p(0),p(.95),.022,fe);tub(W(t,y-.42,0),p(.62),.016,fe);for(let i=0;i<9;i++){const a=i/8*Math.PI*1.7,b=(i+1)/8*Math.PI*1.7;if(i<8)tub(W(t,y-.15+Math.sin(a)*.1,.28+Math.cos(a)*.1),W(t,y-.15+Math.sin(b)*.1,.28+Math.cos(b)*.1),.011,fe,4)}
    caixa(t-.03,t+.03,y-.5,y+.12,0,.03,fe);geo(new T.CylinderGeometry(.05,.09,.12,8),'obra',fe,mou(o[0],o[1]+.06,o[2]));geo(new T.CylinderGeometry(.2,.11,.42,10,1,true),'fanal','#ffffff',mou(o[0],o[1]+.33,o[2]));geo(new T.SphereGeometry(.22,12,6,0,6.3,0,1.57),'obra',fe,mou(o[0],o[1]+.54,o[2]));geo(new T.CylinderGeometry(.23,.23,.05,12),'obra',fe,mou(o[0],o[1]+.54,o[2]));geo(new T.SphereGeometry(.045,6,5),'obra',fe,mou(o[0],o[1]+.8,o[2]));
    Mundo.carrer.faroles.push(o[0],o[1]+.33,o[2])}
  // ---------- façanes ----------
  let ultim=-99;cases.sort((a,b)=>a.pr.e.s-b.pr.e.s);
  for(const{q,C,pr,E}of cases){const b=q.b,mur='mur'+C.m,to=C.tint?col(C.tint):col(['#ffffff','#f2eee6','#e6e0d6'][hash(q.id*5.1)*3|0]);
    const mid=(()=>{const s=q.P.map(p=>-p[0]*Math.sin(b.a)+p[1]*Math.cos(b.a)),lo=Math.min(...s),hi=Math.max(...s);return{m:(lo+hi)/2,hw:(hi-lo)/2}})(),RY=(x,n)=>b.y1+(b.ytop-b.y1)*(1-Math.abs(-x*Math.sin(b.a)+n*Math.cos(b.a)-mid.m)/mid.hw);
    for(const e of E){const L=e.L;F={a:e.a,d:[(e.c[0]-e.a[0])/L,(e.c[1]-e.a[1])/L],N:e.N,L};const X=t=>[e.a[0]+F.d[0]*t,e.a[1]+F.d[1]*t],terra=t=>{const p=X(t);return S(p[0]+e.N[0]*.15,p[1]+e.N[1]*.15)};
      const y0=Math.min(terra(0),terra(L))-1,A=[[0,y0],[L,y0]],n=Math.max(1,Math.ceil(L/2));for(let i=n;i>=0;i--)A.push([L*i/n,RY(...X(L*i/n))]);
      const H=[],ref=terra(L/2),top=Math.min(RY(...X(.05)),RY(...X(L-.05)));let ob=null;
      if(!e.mitgera&&L>1.5)ob=PLACA[q.id]?C.e[e.i]||(C.em&&L>3?(/^(329|330|333|336|337)$/.test(q.id)?pisos(L,C.h):null)||inventa(L,C.h,q.id+e.i):null):C.e?(Array.isArray(C.e)?(e===pr?C.e:null):C.e[e.i])||(L>4.5?inventa(L,C.h,q.id+e.i):null):inventa(L,C.h,q.id+e.i);
      if(ob)for(const o of ob)element(o,terra,ref,top,q.id,H);
      const du=q.id*1.37%1,[su,sv]=C.m===1?[2.8,2.24]:[2.2,2.2];const uvM=m=>m==='mur4'?p=>[p[0]+e.i*7.3+q.id,C.banda?(p[1]-ref-C.banda)/100:1+(p[1]-ref)/100]:m==='mur5'?p=>[p[0]/2,p[1]/2]:p=>[p[0]/su+du,p[1]/sv],O=(C.op||{})[e.i]||{};
      if(O.sota){const z=ref+O.sota.h,lo=[[0,y0],[L,y0],[L,z],[0,z]],up=[[0,z],[L,z],...A.slice(2)],m0=O.sota.m||'mur4',m1=(O.dalt||{}).m||mur;forma(m0,lo,H.filter(h=>h[0][1]<z),0,uvM(m0),col(O.sota.c));forma(m1,up,H.filter(h=>h[0][1]>=z),0,uvM(m1),O.dalt?col(O.dalt.c):to)}
      else forma(mur,A,H,0,uvM(mur),to);
      if(C.vol&&e===pr){caixa(-.02,L+.02,RY(...X(.05))-.16,RY(...X(.05))+.02,0,C.vol,C.vc)}
      if(C.torreta&&e===pr){const t=C.torreta[0]*L,w=1.9,y=b.y1;caixa(t-w,t+w,y,y+3,-C.torreta[1]-3,-C.torreta[1],'#c2ab8c');caixa(t-w-.3,t+w+.3,y+3,y+3.15,-C.torreta[1]-3.3,-C.torreta[1]+.3,'#9b5a3c');for(const s of[-.7,.7])caixa(t+s-.5,t+s+.5,y+1.5,y+2.4,-C.torreta[1],-C.torreta[1]+.05,BL)}
      if(C.porxo&&e===pr){const y=ref+2.75,D=1.7,pd=(t,h)=>caixa(t-.22,t+.22,terra(t)-.6,ref+h,D-.45,D,'#e9dcc4');caixa(0,L,y-.2,y,0,D,'#8a6a48');for(const t of[.25,L*.5,L-.25]){for(const d of[0])pd(t,5.15)}
        for(const q of[.08,.95])caixa(.3,L-.3,y+q,y+q+.07,D-.12,D-.05,'#7a5230');for(let t=.4;t<L-.3;t+=.16)caixa(t-.03,t+.03,y+.08,y+.95,D-.11,D-.07,'#8a5f38');caixa(0,.08,y+.08,y+1,0,D,'#7a5230');
        const P=(t,d,y)=>W(t,y,d);quad('obra',[P(-.3,D+.35,ref+5.1),P(L+.3,D+.35,ref+5.1),P(L+.3,0,ref+5.85),P(-.3,0,ref+5.85)],nor(0,.93,.37),null,col('#b06a48'));quad('obra',[P(-.3,D+.35,ref+5),P(L+.3,D+.35,ref+5),P(L+.3,D+.35,ref+5.12),P(-.3,D+.35,ref+5.12)],nor(0,0,1),null,col('#8a4f36'));for(let t=-.2;t<L+.3;t+=.24){const a=P(t,D+.36,ref+5.14),c=P(t,0,ref+5.89);tub(a,c,.06,'#b8734f',5)}}
      if(C.fanalE&&e===pr)fanal(C.fanalE[1]*L,ref+C.fanalE[2]);
      if(C.banda&&!e.mitgera){const Q=(H||[]).filter(h=>h.some(p=>p[1]>ref+C.banda)&&h[0][1]<ref+C.banda).map(h=>[Math.min(...h.map(p=>p[0]))-.12,Math.max(...h.map(p=>p[0]))+.12]).sort((a,b)=>a[0]-b[0]);let x=0;for(const[a,z]of[...Q,[L,L]]){if(a>x)caixa(x,a,ref+C.banda,ref+C.banda+.07,0,.07,'#a5593f');x=Math.max(x,z)}if(!C.sensePeu||C.sensePeu!==e.i)caixa(-.06,L+.06,ref+C.roca-.12,ref+C.roca,0,.16,'#a98f74')}
      if(C.placa&&C.placa[0]===e.i){const[,t,y]=C.placa,z=.05;caixa(t-.33,t+.33,ref+y,ref+y+.46,0,z-.01,'#8a4a35');quad('retol',[W(t-.3,ref+y+.03,z),W(t+.3,ref+y+.03,z),W(t+.3,ref+y+.43,z),W(t-.3,ref+y+.43,z)],nor(0,0,1),[[0,0],[1,0],[1,1],[0,1]],[1,1,1])}
      if(Array.isArray(C.fanal)&&C.fanal[0]===e.i)fanal(C.fanal[1],ref+C.fanal[2]);
      if(!ob)continue;
      if(Math.abs(F.d[0]*Math.cos(b.a)+F.d[1]*Math.sin(b.a))>.97){ // ràfec de maons i canaló
        const y=b.y1;caixa(-.05,L+.05,y-.22,y-.13,0,.1,'#a87a5b');for(let t=.06;t<L-.05;t+=.2)caixa(t,t+.11,y-.13,y-.05,0,.2,MAO[hash(t+q.id)*4|0]);caixa(-.05,L+.05,y-.05,y+.02,0,.26,'#a87a5b');
        const r=.075,g=C.baix[0];for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/5,z=a+Math.PI/5,P=(a,t)=>W(t,y+.0+Math.sin(a)*r,.45+Math.cos(a)*r);quad('obra',[P(a,-.1),P(a,L+.1),P(z,L+.1),P(z,-.1)],nor(0,Math.sin((a+z)/2),Math.cos((a+z)/2)),null,col(g))}
        const t=cl(C.baix[1]*L,.12,L-.12);if(e===pr){tub(W(t,y-.07,.45),W(t,y-.38,.07),.045,g);tub(W(t,y-.38,.07),W(t,terra(t)-.1,.07),.045,g);for(let q=terra(t)+1;q<y-.6;q+=1.9)caixa(t-.06,t+.06,q,q+.04,0,.12,g)}}
      if(e===pr&&!PLACA[q.id]){tub(W(0,ref+2.86,.03),W(L,ref+2.82,.03),.018,'#26221f',4);tub(W(0,ref+2.8,.035),W(L,ref+2.78,.035),.012,'#1d1b1a',4);
        if(C.gas){const t=C.gas*L;caixa(t-.13,t+.13,terra(t)+.45,terra(t)+.95,0,.04,'#c9cbc9');caixa(t-.12,t+.12,ref+3,ref+3.4,0,.14,'#cfcfca');tub(W(t,terra(t)+.95,.03),W(t,ref+3,.03),.016,'#222')}
        else{const t=(hash(q.id+2)<.5?.06:.94)*L;caixa(t-.13,t+.13,terra(t)+.4,terra(t)+.8,0,.02,'#c2c3bf')}
        if(!PLACA[q.id]&&(C.fanal||(e.e.s-ultim>17&&!CASES[q.id]))){const y=Math.min(ref+4.35,top-1.3);fanal(cl((C.fanal||.5+(L>3?.5/Math.max(1,Math.round(L/3.1))*(Math.round(L/3.1)%2?1:0):0))*L,.3,L-.3),y);ultim=e.e.s}}
    }}
  // ---------- banderes de banda a banda ----------
  let nb=0;const paret=(q,s)=>{for(let d=.8;d<6;d+=.1){const x=q.x-q.dn*s*d,n=q.n+q.dx*s*d;if(this.a(x,n))return[x,n]}return null};
  for(let s=96;s<124;s+=5.2){const q=en(s),a=paret(q,1),b=paret(q,-1);if(!a||!b)continue;const y=S(q.x,q.n)+4.75,L=Math.hypot(b[0]-a[0],b[1]-a[1]);teranyina(a,b,y,.12,'#d5d2ca',.008);const N=[q.dx,0,-q.dn];
    for(const u of L>3.3?[.29,.71]:[.5]){const esc=nb++%2,w=.9,h=esc?1.65:1.35,ux=(b[0]-a[0])/L,un=(b[1]-a[1])/L,cx=lerp(a[0],b[0],u),cn=lerp(a[1],b[1],u),y1=y-Math.sin(Math.PI*u)*.12-.01,G=(i,j)=>{const t=(i/6-.5)*w,v=j/8,o=Math.sin(i*1.25+nb)*.045*(.25+v)+v*.12*Math.sin(nb*2.1);return[cx+ux*t+q.dx*o,y1-v*h,-(cn+un*t+q.dn*o)]},U=(i,j)=>[(esc?.005:.505)+i/6*.49,1-j/8];
      for(let i=0;i<6;i++)for(let j=0;j<8;j++){const k=Math.cos(i*1.25+nb)*.3;const n=new T.Vector3(N[0]+ux*k,0,N[2]-un*k).normalize().toArray();quad('ban',[G(i,j+1),G(i+1,j+1),G(i+1,j),G(i,j)],n,[U(i,j+1),U(i+1,j+1),U(i+1,j),U(i,j)],[1,1,1])}}}
  // ---------- jardí de la plaça: plàtan, jardinera, arbustos i muret ----------
  {F=null;const U=(x,n,h)=>new T.Vector3(x,alt(x,n)+h,-n),pal=(a,b,r0,r1)=>{const d=b.clone().sub(a),L=d.length(),G=new T.CylinderGeometry(r1,r0,L*1.02,14,3,true),m=new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1));const g=G.applyMatrix4(m).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)vert('escorca',[p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],[u.getX(i)*Math.max(1,Math.round(r0*5)),p.getY(i)/2.2],[1,1,1])};
   let k=0;const PLATANS=[[-198.8,139.4],[-191,144.8],[-186.7,141.6],[-187.6,138.4],[-192.7,135]]; // situats amb tres fotos; els dos primers tenen jardinera
   const carta=(o,w,c,b='fullam')=>{const a=hash(++k)*6.283,z=hash(k+.3)*2-1,s=Math.sqrt(1-z*z),n=new T.Vector3(s*Math.cos(a),z,s*Math.sin(a)),ux=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(w),vy=n.clone().cross(ux);quad(b,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([f,h])=>[o.x+ux.x*f+vy.x*h,o.y+ux.y*f+vy.y*h,o.z+ux.z*f+vy.z*h]),[n.x*.4,.85,n.z*.4],[[0,0],[1,0],[1,1],[0,1]],c)};
   PLATANS.forEach(([X,N],iq)=>{const q=U(X,N,4.7),P=(a,r,h)=>new T.Vector3(q.x+Math.cos(a)*r,q.y+h,q.z-Math.sin(a)*r);pal(U(X,N,-.3),U(X,N,.5),.56,.45);pal(U(X,N,.45),q,.45,.41);const T0=q.clone();
   const gir=iq*2.2,fulles=[];[[.4,1.7,2],[1.9,1.5,2.3],[3.3,1.9,1.9],[4.8,1.6,2.2]].forEach(([a,r,h],i)=>{a+=gir;const e=P(a,r,h);pal(T0,e,.33,.22);for(const s of[-.45,.4]){const f=P(a+s,r+1.7,h+1.7+hash(i+s)*.6);pal(e,f,.18,.1);for(const z of[-.3,.35]){const w=P(a+s+z*.7,r+2.9,h+2.9+hash(i+s+z));pal(f,w,.08,.03);fulles.push(f.clone().lerp(w,.6),w)}}});
   for(const o of fulles)for(let i=0;i<26;i++)carta(o.clone().add(new T.Vector3((hash(k+.1)-.5)*3,(hash(k+.2)-.5)*2,(hash(k+.4)-.5)*3)),.34+.14*hash(k+.5),[1.05,1.15,.7].map(v=>v*(.75+.45*hash(k+.7))))});
   const mata=(x,n,r,h,c,Q)=>{for(let i=0;i<Q;i++){const a=hash(++k+.11)*6.283,t=hash(k+.21),e=Math.sqrt(hash(k+.31)),f=h>r*2?Math.sin(Math.PI*Math.min(1,.12+t*.88))**.7:Math.sqrt(1-t*t);carta(U(x+Math.cos(a)*r*f*e,n+Math.sin(a)*r*f*e,.15+t*h),.2+.1*hash(k+.41),c.map(v=>v*(.55+.6*t)*(.8+.3*hash(k+.6))))}};
   const flo=cap.px0<4096?.6:1;for(const[X,N]of PLATANS.slice(0,2)){mata(X-1.2,N-.9,.8,1.1,[.75,1,.5],190*flo|0);mata(X-.1,N-1.5,.75,1,[.8,1.05,.5],170*flo|0);mata(X+1.45,N+.2,.85,1.2,[.7,.95,.45],190*flo|0)}mata(-197.6,147,1.05,2.9,[.7,.9,.42],420*flo|0);mata(-200.6,147.4,.7,1.1,[.75,1,.5],140*flo|0);mata(-208.2,144.9,.9,1.2,[.7,.9,.42],170*flo|0);mata(-207,145.7,.8,1.1,[.7,.9,.42],150*flo|0);
   const mur=(a,b,h,w,cap_)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L];F={a,d,N:[d[1],-d[0]],L};const y=Math.max(S(...a),S(...b)),y0=Math.min(S(...a),S(...b))-.3;for(const[o,sg]of[[w/2,1],[-w/2,-1]])quad('mur1',[W(0,y0,o),W(L,y0,o),W(L,y+h,o),W(0,y+h,o)],nor(0,0,sg),[[0,y0/2.2],[L/2.8,y0/2.2],[L/2.8,(y+h)/2.2],[0,(y+h)/2.2]],[1,.96,.9]);for(const t of[0,L])quad('mur1',[W(t,y0,-w/2),W(t,y0,w/2),W(t,y+h,w/2),W(t,y+h,-w/2)],nor(t?1:-1,0,0),[[0,0],[.12,0],[.12,.4],[0,.4]],[1,.96,.9]);for(let t=0;t<L-.05;t+=.62)caixa(t,Math.min(L,t+.6),y+h,y+h+.09,-w/2-.06,w/2+.06,cap_[hash(t+a[0])*cap_.length|0])};
   for(const[X,N]of PLATANS.slice(0,2)){const j=[[X-2.3,N-2],[X+1.2,N-2.7],[X+2.4,N+.9],[X-1.1,N+1.6]];j.forEach((a,i)=>mur(a,j[(i+1)%4],.38,.24,['#c4a183','#b99577','#cbaa8c']));const c=j.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);quad('obra',j.map(p=>[p[0],S(...c)+.3,-p[1]]),[0,1,0],null,col('#5d4636'))}
   // olivera, tests, tanques, fonts i fanals de peu
   const olivera=(x,n,H_,R,h0=0)=>{const b=U(x,n,h0),c=U(x,n,h0+H_*.42),P=(a,r,h)=>new T.Vector3(b.x+Math.cos(a)*r,b.y+h,b.z-Math.sin(a)*r);tub(b.toArray(),c.toArray(),.05*H_,'#6f6455',9);for(let i=0;i<4;i++)tub(c.toArray(),P(i*1.6+x,R*.55,H_*.7).toArray(),.02*H_,'#6f6455',6);for(let i=0;i<520*flo*Math.min(1,R)+80;i++){const a=hash(++k)*6.283,z=hash(k+.3),e=Math.pow(hash(k+.6),.4);const o=P(a,R*e*Math.sqrt(Math.max(0,1-(z*2-1)**2)),H_*(.7+.3*(z*2-1)*e));carta(o,.11+.045*R,[1,1,1].map(v=>v*(.6+.5*z)),'oliva')}};
   const fusta_='#4b3526',rail=(P,alt=1)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/2.6));for(let j=0;j<m;j++){const p=[lerp(a[0],b[0],j/m),lerp(a[1],b[1],j/m)],q=[lerp(a[0],b[0],(j+1)/m),lerp(a[1],b[1],(j+1)/m)],A=U(...p,0),B_=U(...q,0),v=(o,h)=>[o.x,o.y+h,o.z];tub(v(A,-.1),v(A,alt+.05),.075,fusta_,8);if(j===m-1)tub(v(B_,-.1),v(B_,alt+.05),.075,fusta_,8);tub(v(A,alt),v(B_,alt),.06,fusta_,8);tub(v(A,.25),v(B_,.25),.06,fusta_,8);tub(v(j%2?A:B_,.25),v(j%2?B_:A,alt),.045,fusta_,7)}}};
   rail([[-201,143.4],[-201.2,132.6],[-190,130.8]]);rail([[-186,135.2],[-180,134.4],[-179.6,142]]);
   const peu=(x,n,modern)=>{const o=U(x,n,0),v=h=>[o.x,o.y+h,o.z],fe=modern?'#3b4548':'#1d2020';if(modern){tub(v(0),v(1.2),.1,fe,10);tub(v(1.2),v(6.4),.06,fe,8);for(const[s,h]of[[.75,6.4],[-.6,5.8]]){tub(v(h-.15),[o.x+s,o.y+h,o.z],.035,fe);geo(new T.SphereGeometry(.34,14,8).scale(1,.42,1),'obra',fe,mou(o.x+s,o.y+h+.05,o.z));geo(new T.CylinderGeometry(.27,.27,.03,14),'fanal','#ffffff',mou(o.x+s,o.y+h-.08,o.z))}Mundo.carrer.faroles.push(o.x+.4,o.y+6,o.z);return}
     tub(v(0),v(.25),.17,fe,10);tub(v(.2),v(1),.1,fe,10);tub(v(1),v(3.4),.055,fe,8);geo(new T.CylinderGeometry(.2,.11,.42,8,1,true),'fanal','#ffffff',mou(o.x,o.y+3.66,o.z));geo(new T.SphereGeometry(.22,12,6,0,6.3,0,1.57),'obra',fe,mou(o.x,o.y+3.87,o.z));geo(new T.SphereGeometry(.05,6,5),'obra',fe,mou(o.x,o.y+4.12,o.z));Mundo.carrer.faroles.push(o.x,o.y+3.66,o.z)};
   peu(-184.5,134);peu(-123.75,140.6);peu(-149.7,86,1);peu(-139.8,82.4,1);
   // font de pedra de la plaça de l'Ajuntament
   F={a:[-195.9,143.2],d:[1,0],N:[0,-1],L:1};{const y=S(-195.4,143);caixa(-.6,1.6,y-.2,y+.38,-.7,1.1,'#a5937a');caixa(-.35,1.35,y+.3,y+.36,-.1,.85,'#5c6f73');caixa(.1,.9,y,y+1.75,-.55,-.05,'#b09d82');geo(new T.CylinderGeometry(.3,.3,.8,16).rotateZ(Math.PI/2),'obra','#b09d82',mou(...W(.5,y+1.72,-.3)))}
   // olivera i arbustos de la plaça de la Creu
   {const j=[[-127.2,144.1],[-123.9,143.9],[-123.7,146.5],[-127,146.7]];j.forEach((a,i)=>mur(a,j[(i+1)%4],.42,.22,['#8b7a66','#7d6d5b']));quad('obra',j.map(p=>[p[0],S(-125.5,144.6)+.35,-p[1]]),[0,1,0],null,col('#5d4636'));olivera(-125.7,145.3,3.3,1.55,.3);mata(-124.3,144.6,.45,1.2,[.5,.75,.4],150*flo|0);mata(-126.7,144.6,.4,1.1,[.5,.75,.4],130*flo|0);
    const test=(x,n,h,R)=>{const o=U(x,n,0);geo(new T.CylinderGeometry(.3,.22,.62,14),'obra','#c2a27a',mou(o.x,o.y+.31,o.z));olivera(x,n,h,R,.55)};test(-129.5,136.6,1.7,.5)}
   // graons de pedra grisa, del replà cap avall, i la vora del replà que dóna a la rampa
   {const r=REPLA,L=r.x1-r.x0,G=['#a9a59c','#b1ada3','#a19d95','#aba79f'];F={a:[r.x1,r.n1],d:[-1,0],N:[0,1],L};
    for(let i=0;i<r.graons;i++){const y=r.y+.05-i*r.alt,d0=i?(i-1)*r.fons:-.42,d1=i*r.fons;for(let t=0,j=0;t<L-.05;j++){const u=Math.min(L,t+1.1+.35*hash(i*7+j+.4)),c=G[hash(i*3+j)*4|0];caixa(t,u-.012,y-1,y-.05,d0,d1,'#8f8a80');caixa(t,u-.012,y-.05,y,d0,d1+.03,c);t=u}}
    F={a:[r.x1,r.n0],d:[0,1],N:[1,0],L:5};for(let t=0;t<4.6;t+=1.15)caixa(t,t+1.14,r.y-1,r.y+.09,-.32,.02,G[t*3%4|0])}
   // banc de fusta de la plaça de Santa Maria, d'esquena a l'illa
   {const o=[-145.3,82.75],y=S(...o)+.13;F={a:o,d:[.876,-.482],N:[-.482,-.876],L:1.8};for(const t of[-.68,.62]){caixa(t,t+.06,y,y+.42,-.22,.22,'#2c2f30');caixa(t,t+.06,y+.42,y+.84,-.26,-.2,'#2c2f30');caixa(t,t+.06,y+.36,y+.42,-.24,.24,'#2c2f30')}
    for(let i=0;i<4;i++)caixa(-.9,.9,y+.42,y+.46,-.2+i*.115,-.1+i*.115,'#7a5236');for(let i=0;i<3;i++)caixa(-.9,.9,y+.52+i*.12,y+.62+i*.12,-.205,-.165,'#7a5236')}
   // plaça de Santa Maria: monument, oliveres, bandera i tanca, sobre l'illa que es veu a l'ortofoto
   olivera(-148.1,86.6,4.1,2.1);olivera(-141.9,83.3,4.1,2.1);
   F={a:[-145.6,85.2],d:[.92,-.39],N:[-.39,-.92],L:1.2};{const y=S(-145,85);caixa(0,1.15,y-.2,y+4.4,-.4,0,'#8d755d','obra');caixa(-.4,1.6,y-.2,y+.25,-.8,.4,'#9b9284');const q=(P,c)=>quad('obra',P.map(([t,h])=>W(t,y+h,.012)),nor(0,0,1),null,col(c));q([[.57,2.7],[.85,3],[.57,3.3],[.29,3]],'#b39b80');for(let j=0;j<5;j++)for(let i=0;i<8;i++){const t=.18+j*.19,h=.75+i*.2,g=v=>.05*Math.sin(v*1.6);q([[t+g(i),h],[t+.08+g(i),h],[t+.08+g(i+1),h+.2],[t+g(i+1),h+.2]],'#b39b80')}}
   {const o=U(-143.6,84.3,0);tub([o.x,o.y,o.z],[o.x,o.y+6,o.z],.035,'#c9ccce',8);F={a:[-143.6,84.3],d:[.92,-.39],N:[-.39,-.92],L:1};for(let i=0;i<9;i++){const z=t=>.05*Math.sin(t*9),a=.03+i*.06,b=a+.06;quad('obra',[W(a,o.y+4.1-i*.05,z(a)),W(b,o.y+4.1-i*.05,z(b)),W(b,o.y+5.9-i*.09,z(b)),W(a,o.y+5.9-i*.09,z(a))],nor(0,0,1),null,col(i%2?'#c8332b':'#f0c132'))}}
   for(const P of[[[-150.9,87.4],[-150.2,85.2],[-147.4,83.7]],[[-143.4,81.5],[-140.3,80.7],[-139,82.4]]])for(let i=0;i<P.length-1;i++){const A=U(...P[i],0),B_=U(...P[i+1],0);for(const h of[.35,.65,.95])tub([A.x,A.y+h,A.z],[B_.x,B_.y+h,B_.z],.03,'#2c2f30');for(const o of[A,B_])tub([o.x,o.y,o.z],[o.x,o.y+1,o.z],.045,'#2c2f30',8)}
   // ratlles d'aparcament
   const ratlla=(a,b,w=.1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L*w/2,un=(b[1]-a[1])/L*w/2,N_=Math.ceil(L/2);for(let i=0;i<N_;i++){const p=[lerp(a[0],b[0],i/N_),lerp(a[1],b[1],i/N_)],q=[lerp(a[0],b[0],(i+1)/N_),lerp(a[1],b[1],(i+1)/N_)];quad('terra',[[p[0]-un,p[1]+ux],[p[0]+un,p[1]-ux],[q[0]+un,q[1]-ux],[q[0]-un,q[1]+ux]].map(([x,n])=>[x,S(x,n)+.05,-n]),[0,1,0],null,col('#dedbd2'))}};
   {const d=[.489,-.872],e=[-.872,-.489],o=[-128.2,72.6];for(let i=0;i<11;i++){const p=[o[0]+d[0]*i*2.6,o[1]+d[1]*i*2.6];ratlla(p,[p[0]+e[0]*4.6,p[1]+e[1]*4.6])}const a=[-158,75],u=[.93,-.37];for(let i=0;i<9;i++){const p=[a[0]+u[0]*i*2.6,a[1]+u[1]*i*2.6];ratlla(p,[p[0]-1.7,p[1]-4.4])}ratlla(a,[a[0]+u[0]*20.8,a[1]+u[1]*20.8])}
   // façana de l'església: finestra rodona, portal amb frontó, rellotge i rellotge de sol
   {const C0=[-107.5,111.7],C1=[-102.1,94.5],L=Math.hypot(C1[0]-C0[0],C1[1]-C0[1]);F={a:C0,d:[(C1[0]-C0[0])/L,(C1[1]-C0[1])/L],N:[(C1[1]-C0[1])/L,-(C1[0]-C0[0])/L],L};const y=S(-106,102.8),disc_=(t,h,r,d,c,m)=>{const p=W(t,y+h,d),g=new T.CylinderGeometry(r,r,.06,28).rotateX(Math.PI/2).rotateY(Math.atan2(F.N[0],-F.N[1]));geo(g,m||'obra',c,mou(...p))};
    disc_(8.2,7.2,.95,.02,'#c2ac88');disc_(8.2,7.2,.72,.05,'#1b2126');const tr=(w,h0,h1,d,c)=>vert3([W(8.2-w,y+h0,d),W(8.2+w,y+h0,d),W(8.2,y+h1,d)],c),vert3=(P,c)=>{for(const p of P)vert('obra',p,nor(0,0,1),[0,0],col(c))};tr(2.3,3.55,5.9,.1,'#c9b48f');tr(1.8,3.75,5.45,.13,'#a8926f');caixa(5.8,10.6,y+3.3,y+3.6,0,.22,'#c2ac88');for(const t of[6.4,9.6])caixa(t,t+.4,y,y+3.3,0,.12,'#bda680');caixa(7.9,8.5,y+3.7,y+4.55,0,.16,'#3a3128');
    caixa(8,8.5,y+9.6,y+10.3,0,.03,'#1b2126');caixa(13.2,13.8,y+4.2,y+5.4,0,.04,'#2a2622');caixa(16.4,16.9,y+2.7,y+3.4,0,.03,'#1b2126');disc_(15.4,8,.95,.03,'#cf9f6c');
    disc_(15.4,12.3,.8,.06,'#8d8370');disc_(15.4,12.3,.7,.09,'#f0ede4');for(const[a,l]of[[.5,.4],[2.7,.58]]){const o=W(15.4,y+12.3,.14),q=W(15.4+Math.sin(a)*l,y+12.3+Math.cos(a)*l,.14);tub(o,q,.03,'#1a1a1a',4)}}
  }
  // ---------- creu de terme de la plaça de la Creu, segons la descripció del patrimoni ----------
  // podi piramidal de carreus, base circular, pilar quadrat de cantells aixamfranats acabat en bola, i creu de ferro
  {const[x,n]=CREU,y=alt(x,n)+.04,pedra=(g,h,k='mur1',t0='#d9d0bc')=>{g.applyMatrix4(mou(x,y+h,-n));g=g.index?g.toNonIndexed():g;const a=g.attributes.position,b=g.attributes.normal,c=g.attributes.uv,e=g.parameters;for(let i=0;i<a.count;i++){const nx=b.getX(i),nz=b.getZ(i),t=Math.abs(nx)>.6?a.getZ(i):a.getX(i);vert(k,[a.getX(i),a.getY(i),a.getZ(i)],[nx,b.getY(i),nz],[t/2.8,(b.getY(i)>.7?a.getZ(i):a.getY(i))/2.2],k==='mur1'?[.98,.95,.88]:col(t0))}};
   pedra(new T.BoxGeometry(1.95,.75,1.95),-.05);let h=.32;{const g=new T.CylinderGeometry(.62*1.4142,.975*1.4142,.36,4,1);g.rotateY(Math.PI/4);const f=g.toNonIndexed();f.computeVertexNormals();pedra(f,h+.18,'obra','#877f6e');h+=.36}
   pedra(new T.CylinderGeometry(.46,.5,.55,24),h+.27,'obra','#8a806d');h+=.55;
   const a=.16,b=.105,sh=new T.Shape([[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(sh,{depth:2.95,bevelEnabled:false});g.rotateX(-Math.PI/2);pedra(g,h,'obra','#a89a80');h+=2.95;pedra(new T.BoxGeometry(.33,.1,.33),h-.02,'obra','#a89a80');
   // creu patada de ferro
   const Y=y+h+.42,c='#2b3438';tub([x,y+h,-n],[x,Y,-n],.02,c);geo(new T.CylinderGeometry(.07,.07,.04,14).rotateX(Math.PI/2),'obra',c,mou(x,Y,-n));for(let q=0;q<4;q++){const s2=new T.Shape([[-.025,.04],[.025,.04],[.11,.33],[0,.3],[-.11,.33]].map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(s2,{depth:.03,bevelEnabled:false});g.translate(0,0,-.015);g.rotateZ(q*Math.PI/2);geo(g,'obra',c,mou(x,Y,-n))}}
  // ---------- paviment de lloses ----------
  const g=new T.Group(),px=[],pn=[],pu=[],pd=[],pas=.5,V=new Map(),vora=(x,n)=>{let m=9;for(const c of this.prop){if(Math.hypot(c.P[0][0]-x,c.P[0][1]-n)>40)continue;for(let i=0;i<c.P.length;i++){const a=c.P[i],b=c.P[(i+1)%c.P.length],dx=b[0]-a[0],dn=b[1]-a[1],t=cl(((x-a[0])*dx+(n-a[1])*dn)/(dx*dx+dn*dn||1),0,1),d=Math.hypot(x-a[0]-dx*t,n-a[1]-dn*t);if(d<m)m=d}}return m};
  const vt=(i,j)=>{const k=i*10000+j;let v=V.get(k);if(!v){const x=i*pas,n=j*pas,e=eix(x,n),h=.6,gx=(S(x-h,n)-S(x+h,n))/2/h,gn=(S(x,n-h)-S(x,n+h))/2/h,m=Math.hypot(gx,1,gn);V.set(k,v={e,f:Math.max(e.d-AMPLE,S0-3-e.s),p:[x,S(x,n)+.05,-n],n:[gx/m,1/m,-gn/m],u:[x/6,n/6],d:e.d<AMPLE+1?(this.a(x,n)?-1:1)*vora(x,n):9})}return v};
  const x0=Math.min(...EIX.map(p=>p[0]))-6,x1=-160,n0=150,n1=250;
  for(let i=Math.floor(x0/pas);i<x1/pas;i++)for(let j=n0/pas;j<n1/pas;j++){const q=[vt(i,j),vt(i+1,j),vt(i+1,j+1),vt(i,j+1)];if(q.every(v=>v.f>0)||q.every(v=>v.d<-.4))continue;for(const k of[0,1,3,1,2,3]){const v=q[k];px.push(...v.p);pn.push(...v.n);pu.push(...v.u);pd.push(v.f,v.d)}}
  for(const P of[[[-109.5,130.2],[-108,114.1],[-111.5,113.6],[-142.6,130.6],[-141.4,134.3],[-130.9,131.6],[-130,144.5],[-130.2,152],[-120.9,152.4],[-120.9,144.1],[-121.5,131]],[[-199.6,142.6],[-200.6,133.2],[-181,132],[-180.5,143.6]]]){
    const ds=(x,n)=>{let m=9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dn=b[1]-a[1],t=cl(((x-a[0])*dx+(n-a[1])*dn)/(dx*dx+dn*dn),0,1);m=Math.min(m,Math.hypot(x-a[0]-dx*t,n-a[1]-dn*t))}return Mundo.dentroP(P,x,n)?-m:m},V2=new Map(),v2=(i,j)=>{const k=i*10000+j;let v=V2.get(k);if(!v){const x=i*pas,n=j*pas,h=.6,gx=(S(x-h,n)-S(x+h,n))/2/h,gn=(S(x,n-h)-S(x,n+h))/2/h,m=Math.hypot(gx,1,gn);V2.set(k,v={f:ds(x,n),p:[x,S(x,n)+.055,-n],n:[gx/m,1/m,-gn/m],u:[x/6,n/6]})}return v},X_=P.map(p=>p[0]),N_=P.map(p=>p[1]);
    for(let i=Math.floor(Math.min(...X_)/pas)-1;i<Math.max(...X_)/pas+1;i++)for(let j=Math.floor(Math.min(...N_)/pas)-1;j<Math.max(...N_)/pas+1;j++){const q=[v2(i,j),v2(i+1,j),v2(i+1,j+1),v2(i,j+1)];if(q.every(v=>v.f>0))continue;for(const k of[0,1,3,1,2,3]){const v=q[k];px.push(...v.p);pn.push(...v.n);pu.push(...v.u);pd.push(v.f,9)}}}
  {const r=REPLA,X=[r.x0,r.x1],N=[r.n0,r.n1-.4];for(let i=0;i<8;i++)for(let j=0;j<5;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[lerp(X[0],X[1],a/8),lerp(N[0],N[1],b/5)]);for(const k of[0,1,3,1,2,3]){const[x,n]=q[k];px.push(x,r.y+.05,-n);pn.push(0,1,0);pu.push(x/6,n/6);pd.push(-1,9)}}}
  const tex=(im,c=1)=>{const t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=cap.aniso;t.needsUpdate=true;return t};
  const uR={value:.38},nf=this.faroles.length/3,uF={value:Array.from({length:nf},(_,i)=>new T.Vector3(...this.faroles.slice(i*3,i*3+3)))},uL={value:0},rebot=s=>{s.uniforms.uR=uR;s.uniforms.uF=uF;s.uniforms.uL=uL;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uR,uL;uniform vec3 uF['+nf+'];varying vec3 vP;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uR;if(uL>.01){float q=0.;for(int i=0;i<'+nf+';i++){vec3 v=uF[i]-vP;q+=1./(1.+dot(v,v)*.22);}totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*q*uL;}')};
  const mp=new T.MeshLambertMaterial({map:tex(img.lloses),color:'#d6d2cb',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  mp.onBeforeCompile=s=>{rebot(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aD;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vD;').replace('#include <map_fragment>',`if(vD.x>0.)discard;
    float gris=dot(texture2D(map,vMapUv*3.7).rgb,vec3(.33))*2.6;
    #include <map_fragment>
    float o=.42+.1*(gris-1.);diffuseColor.rgb=mix(vec3(.27,.245,.21)*(.75+.25*gris),diffuseColor.rgb,smoothstep(o,o+.03,vD.y));diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,.35,vD.y));`)};
  const gp=new T.BufferGeometry(),at=(a,k)=>new T.Float32BufferAttribute(a,k);gp.setAttribute('position',at(px,3));gp.setAttribute('normal',at(pn,3));gp.setAttribute('uv',at(pu,2));gp.setAttribute('aD',at(pd,2));const ter=new T.Mesh(gp,mp);ter.receiveShadow=true;g.add(ter);
  const disc=(s,o,r,c,h)=>{const q=en(s),x=q.x-q.dn*o,n=q.n+q.dx*o,P=a=>[x+Math.cos(a)*r,S(x+Math.cos(a)*r,n+Math.sin(a)*r)+h,-(n+Math.sin(a)*r)],o0=[x,S(x,n)+h,-n];for(let i=0;i<20;i++)for(const v of[o0,P(i*Math.PI/10),P((i+1)*Math.PI/10)])vert('terra',v,[0,1,0],[0,0],col(c))};
  for(const[s,o]of[[74,.2],[97,0],[112,-.3],[131,.2],[146,0]]){disc(s,o,.36,'#2f2a28',.062);disc(s,o,.31,'#4a423e',.066);disc(s,o,.17,'#38322f',.07);disc(s,o,.13,'#4f4743',.074)}
  {const q=en(113.6),f=(a,b,h,c)=>quad('terra',[[a[0],b[0]],[a[1],b[0]],[a[1],b[1]],[a[0],b[1]]].map(([u,v])=>{const x=q.x-q.dn*u+q.dx*v,n=q.n+q.dx*u+q.dn*v;return[x,S(x,n)+h,-n]}),[0,1,0],null,col(c));f([-.75,.75],[-.13,.13],.064,'#4a4643');for(let i=0;i<20;i++)f([-.71+i*.073,-.675+i*.073],[-.1,.1],.07,'#0c0b0b')}
  // ---------- materials ----------
  const fusta=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#d8d0c8';x.fillRect(0,0,256,512);for(let i=0;i<8;i++){const v=195+45*hash(i+3)|0;x.fillStyle=`rgb(${v},${v-5},${v-10})`;x.fillRect(i*32+1,0,30,512);x.fillStyle='#1c1512';x.fillRect(i*32,0,1.5,512)}for(let i=0;i<900;i++){x.fillStyle=hash(i)<.6?'#00000018':'#ffffff14';x.fillRect(hash(i+.1)*256,hash(i+.2)*512,1,20+hash(i+.3)*90)}for(const y of[70,250,440])for(let i=0;i<8;i++){x.fillStyle='#120e0c';x.beginPath();x.arc(i*32+16,y,2.4,0,7);x.fill()}return tex(c)})();
  const llenc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return tex(c)};
  const lam=llenc(32,256,x=>{for(let i=0;i<8;i++){const g=x.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#fff');g.addColorStop(.62,'#b9b0a8');g.addColorStop(.68,'#1a1412');g.addColorStop(1,'#2a201b');x.fillStyle=g;x.fillRect(0,i*32,32,32)}});
  const retol=llenc(384,256,x=>{x.fillStyle='#c98d78';x.fillRect(0,0,384,256);x.strokeStyle='#5b2a1e';x.lineWidth=5;x.strokeRect(12,12,360,232);x.fillStyle='#3b1a12';x.textAlign='center';x.font='600 46px Georgia,serif';['PLAÇA','DE',"L'U D'OCTUBRE",'DE 2017'].forEach((t,i)=>x.fillText(t,192,64+i*54,340))});
  const esc=llenc(256,512,x=>{x.fillStyle='#a3a48c';x.fillRect(0,0,256,512);const C=['#8b8d74','#b9b89c','#d3cfae','#75795f','#c5b994','#9a8f74'];for(let i=0;i<260;i++){const a=hash(i)*256,b=hash(i+.3)*512,r=5+hash(i+.6)*17,h=r*(1.2+hash(i+.8)*1.6);for(const dx of[-256,0,256])for(const dy of[-512,0,512]){x.fillStyle=C[hash(i+.9)*6|0];x.beginPath();for(let k=0;k<9;k++){const t=k/9*6.283,q=.65+.5*hash(i*9+k);x.lineTo(a+dx+Math.cos(t)*r*q,b+dy+Math.sin(t)*h*q)}x.fill()}}});
  const oli=llenc(128,128,x=>{for(let i=0;i<40;i++){x.save();x.translate(12+hash(i)*104,12+hash(i+.4)*104);x.rotate(hash(i+.8)*6.3);x.fillStyle=['#6f7d5c','#86926f','#59674a','#9aa585'][hash(i+.2)*4|0];x.beginPath();x.ellipse(0,0,3.4,13,0,0,7);x.fill();x.restore()}});
  const mao=llenc(256,256,x=>{x.fillStyle='#cfc6ba';x.fillRect(0,0,256,256);for(let j=0;j<32;j++)for(let i=-1;i<8;i++){const v=205+50*hash(j*9+i+3)|0;x.fillStyle=`rgb(${v},${v-6*hash(i+j)|0},${v-8|0})`;x.fillRect(i*32+(j%2)*16+1,j*8+1,30,6.4)}});
  const full=llenc(128,128,x=>{for(let i=0;i<26;i++){x.save();x.translate(18+hash(i)*92,18+hash(i+.4)*92);x.rotate(hash(i+.8)*6.3);x.fillStyle=['#7f9b4a','#6d8b3e','#93ab5c','#5c7834'][hash(i+.2)*4|0];x.beginPath();x.ellipse(0,0,6,14,0,0,7);x.fill();x.restore()}});
  const M={mur1:{map:tex(img.pedra1)},mur2:{map:tex(img.pedra2)},obra:{},fusta:{map:fusta},vidre:{color:'#1c242b'},vidreE:{color:'#20262b',emissive:'#ffa851'},persiana:{map:lam},retol:{map:retol},escorca:{map:esc},fullam:{map:full,alphaTest:.4},mur4:{},mur5:{map:mao},oliva:{map:oli,alphaTest:.4},ban:{map:tex(img.banderes),color:'#ffffff'},fanal:{color:'#e9e4d6',emissive:'#ffc98a'},terra:{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}};
  const mP={value:M.mur1.map},mR={value:M.mur2.map};for(const k in B){const b=B[k],G=new T.BufferGeometry();G.setAttribute('position',at(b.p,3));G.setAttribute('normal',at(b.n,3));G.setAttribute('uv',at(b.u,2));G.setAttribute('color',at(b.c,3));const m=mats[k]=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...M[k]});if(!/vidre|fanal/.test(k))m.onBeforeCompile=k==='mur4'?s=>{rebot(s);s.uniforms.mP=mP;s.uniforms.mR=mR;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vM;uniform sampler2D mP,mR;\n'+Mundo.RUIDO).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 m=vec2(vM.x,vM.y*100.);vec3 c=diffuseColor.rgb;float q=vn(m*.7),z=vn(m*vec2(3.5,.8)),w=max(fwidth(m.x),fwidth(m.y));c*=.9+.12*q+.07*z+.1*(vn(m*28.)-.5)*(1.-smoothstep(.02,.12,w));if(m.y>50.)c=mix(c,c*vec3(.86,.83,.8),smoothstep(.62,.85,vn(m*vec2(.9,.35)+7.)));vec3 p=texture2D(mP,m/vec2(3.6,2.9)).rgb*vec3(.82,.74,.66),r=texture2D(mR,m/vec2(5.2,3.6)).rgb*vec3(1.08,.98,.9);if(m.y<0.)c=m.y<-3.05?r:p;diffuseColor.rgb=c;}`)}:rebot;m.customProgramCacheKey=()=>k==='mur4'?'mur4':'rebot'+(M[k].map?1:0);const o=new T.Mesh(G,m);o.castShadow=k!=='terra';o.receiveShadow=true;g.add(o)}
  this.nit=(n,llum=1)=>{uR.value=.38*(1-n)*llum;uL.value=n*1.3;if(mats.vidreE)mats.vidreE.emissiveIntensity=n*.9;if(mats.fanal)mats.fanal.emissiveIntensity=n*2.2};this.nit(0);const sol=Mundo.suelo;Mundo.suelo=(x,n)=>x>REPLA.x0&&x<REPLA.x1&&n>REPLA.n0&&n<141?alt0(sol,x,n):sol(x,n);return g}
};
})();
