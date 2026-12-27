'use strict';
/* La balade du soir : la carte. Cinq étapes, du coucher du soleil à la nuit. */
(()=>{
const A=Dess,{f,g,spl,c,e,p,s,o,rng}=A,{colline,ciel,etoilesFond}=J.dec,M=J.modele;
// chaque soir, la balade change : quatre programmes qui tournent, et toujours le dodo à la fin
const TOURS=[['glissade','chemin','grenouilles','gouter','dodo'],['obstacles','labyrinthe','fleur','gouter','dodo'],['glissade','briques','memory','docteur','dodo'],['taupes','chemin','bulles','gouter','dodo']];
const NOMS={glissade:'Glissade',chemin:'Chemin',grenouilles:'Grenouilles',gouter:'Goûter',dodo:'Dodo',obstacles:'Obstacles',labyrinthe:'Labyrinthe',fleur:'Fleur',briques:'Briques',memory:'Memory',docteur:'Docteur',taupes:'Taupes',bulles:'Bulles'}, MED={glissade:'med1',chemin:'med2',grenouilles:'med3',gouter:'med4',dodo:'med5'};
const JEUX=()=>TOURS[(J.save.soirs||0)%TOURS.length], medaille=n=>MED[n]||'medm_'+n;
const BASE=[[60,812],[112,742],[196,700],[276,622],[236,548],[132,498],[104,434],[176,372],[272,334],[250,264],[170,236],[128,196]], ARRETS=[[112,738],[280,618],[106,446],[272,336],[128,186]];
let S=[],idx=[],pos=0,marche=false,k=1,X,Y,med=[];
const cercle='M-37 0a37 37 0 1 0 74 0a37 37 0 1 0 -74 0Z', anneau=(D,fd,bord,b)=>e(0,46,40,9,'#0B2B33',0,o(.25))+c(0,5,43,bord)+c(0,0,43,'#FFF6E0')+c(0,0,37,fd)+`<g clip-path="${D.clip(cercle)}">${b}</g>`;
M('med1',100,112,50,50,D=>anneau(D,D.lin([[0,'#FF9A6C'],[1,'#FFDFA0']]),'#DDA377',p('M-50 -14C-24 -10 -10 12 14 12C26 12 34 4 50 -4L50 50L-50 50Z','#3DA768')+s('M-50 -14C-24 -10 -10 12 14 12C26 12 34 4 50 -4','#B5EC9C',4)+g(4,-12,.62,A.etoile(D))),1.2);
M('med2',100,112,50,50,D=>anneau(D,'#C98F57','#A32857',[[-26,-26],[0,-26],[26,-26],[-26,0],[0,0],[26,0],[-26,26],[0,26],[26,26]].map(([x,y])=>`<rect x="${x-11.5}" y="${y-11.5}" width="23" height="23" rx="6" fill="#F3D3A0"/>`).join('')+s('M-26 0H0V-26','#FFFFFF',9)+s('M-26 0H0V-26','#7FE0C4',5)+g(26,1,.42,A.fraise(D))+g(-1,26,.42,A.fraise(D))),1.2);
M('med3',100,112,50,50,D=>anneau(D,'#2A8FA0','#0F5C5C',g(0,38,.62,A.grenouille(D,{chante:true}))+g(-1,-25,.5,A.note('#FFFFFF'))),1.2);
M('med4',100,112,50,50,D=>anneau(D,'#E9457A','#0F5C5C',e(0,19,27,9,'#FFFFFF')+e(0,17,20,6,'#E8EEF5')+g(-11,6,.56,A.fraise(D))+g(13,8,.52,A.myrtille(D))+g(2,-7,.5,A.poire(D))),1.2);
M('med5',100,112,50,50,D=>anneau(D,'#0B3247','#071F30',s('M-19 13L-9 -13L9 -5L20 15','#8CE3CF',2.6)+[[-19,13],[-9,-13],[9,-5],[20,15]].map(([x,y])=>g(x,y,.2,A.etoile(D,{face:false}))).join('')),1.2);
for(const n of ['obstacles','labyrinthe','fleur','briques','memory','docteur','taupes','bulles']) M('medm_'+n,100,112,50,50,D=>anneau(D,'#FFF6E0','#0F5C5C',g(0,0,.82,J.modeles['mini_'+n].fn(D))),1.2);
const fond=(D,w,h)=>{ const r=rng(5),y=v=>v*h/844; let b=ciel(D,w,h,[[0,'#082A40'],[.16,'#0F4A62'],[.30,'#1E7F8C'],[1,'#1E7F8C']])+etoilesFond(r,w,y(210),Math.round(w/10));
  b+=colline(D,w,h,[[0,y(224)],[.2,y(202)],[.6,y(228)],[.85,y(226)],[1,y(208)]],'#1B6F80','#12566E','#5FC2C4',y(205),y(360)); b+=g(38,y(238),.42,A.champignon(D,{cap:['#7FD8DC','#3FA9B8','#1C6E86']}))+g(w-36,y(234),.36,A.champignon(D,{cap:['#7FD8DC','#3FA9B8','#1C6E86']}));
  b+=colline(D,w,h,[[0,y(334)],[.25,y(346)],[.52,y(320)],[.8,y(302)],[1,y(322)]],'#1F9088','#147072','#7FE0C4',y(300),y(480)); b+=g(w-40,y(354),.5,A.nenuphar(D))+g(w-70,y(348),.5,A.lotus(D));
  b+=colline(D,w,h,[[0,y(464)],[.25,y(436)],[.6,y(456)],[.85,y(462)],[1,y(448)]],'#3FA971','#1F8364','#B5EC9C',y(430),y(610)); b+=A.touffe(21,-6,y(470),80,6,24,54,[['#6FCB7C','#2A8F62']])+g(w-36,y(478),.46,A.champignon(D,{cap:['#FFE08A','#FFB53B','#D97A1F']}));
  b+=colline(D,w,h,[[0,y(598)],[.25,y(606)],[.52,y(578)],[.8,y(562)],[1,y(588)]],'#9CC665','#5CA45F','#EFF5A8',y(560),y(730)); b+=A.tigeFleur(D,36,y(664),64,-4,.62,{w:6})+A.tigeFleur(D,66,y(668),40,6,.46,{w:5})+g(w-28,y(614),.5,A.champignon(D));
  b+=colline(D,w,h,[[0,y(734)],[.22,y(706)],[.6,y(724)],[.85,y(730)],[1,y(714)]],'#FFCB6B','#F29A56','#FFF3C0',y(700),h); b+=A.tigeFleur(D,w-38,y(816),66,8,.7,{w:7})+A.tigeFleur(D,w-74,y(832),44,-4,.5,{w:6})+A.touffe(9,-14,h+8,110,8,26,54,[['#E98C47','#B9592F'],['#F7B25A','#CF7437']])+A.touffe(12,w-116,h+8,130,9,22,46,[['#E98C47','#B9592F'],['#F7B25A','#CF7437']]);
  const kx=clamp(w/390,1,1.3), P=BASE.map(([a,q])=>[(a-195)*kx+w/2,y(q)]), d=spl(P,false,.94); return b+s(d,'#0B3B45',30,o(.18)+' transform="translate(0 5)"')+s(d,'#FFF1CF',26,o(.95))+s(d,'#E9C48E',3.4,'stroke-dasharray="1 15"'); };
function placer(){ const L=J.L, kx=clamp(L.w/390,1,1.3); k=clamp(L.h/844,.8,1.06); X=a=>(a-195)*kx+L.w/2; Y=a=>a*L.h/844; S=J.echant(BASE.map(([a,q])=>[X(a),Y(q)]),5); med=ARRETS.map(([a,q])=>[X(a),Y(q)]); idx=med.map(([a,q])=>{ let m=0,b=1e9; S.forEach((z,i)=>{ const d=dist(a,q,...z); if(d<b){ b=d; m=i; } }); return m; }); if(!marche) pos=idx[J.save.etape-1];
  J.boutons=[]; J.bouton({x:42,y:46,r:26,ep:5,icone:'i_retour',action:()=>J.aller('accueil')}); }
function lance(i){ J.son.etoile(3); const n=JEUX()[i]; J.aller(n,MED[n]?{}:{soir:i+1}); }
J.ecrans.balade={ fonds:['balade'], sprites:()=>[...J.communs,...JEUX().map(medaille),'lune',J.maison(J.save.maison)], charger:()=>J.fond('balade',fond), placer,
  entrer(pa){ marche=false; J.son.musique('jardin'); if(pa.fini===J.save.etape&&J.save.etape<5) marche=true; placer(); if(marche) pos=idx[J.save.etape-1]; },
  pret(pa){ if(!marche) return; const o2={v:pos}, but=idx[J.save.etape]; J.save.etape++; J.sauver(); J.son.vent(); J.anime(o2,{v:but},1.9,'doux',.25).then(()=>{ marche=false; J.son.etoile(6); J.eclats(...med[J.save.etape-1],12,'#FFE07A',170); }); this.suit=o2; },
  maj(dt){ if(this.suit&&marche) pos=this.suit.v; if(Math.random()<dt*2){ const L=J.L; J.part({type:'eclat',x:hasard(20,L.w-20),y:hasard(40,L.h-60),r:hasard(3,7),c:'#FFF6D8',vie:1.2}); } },
  dessine(){ const L=J.L,q=J.x,t=J.t,et=J.save.etape; J.poseFond('balade'); J.sp('lune',X(292),Y(150)+Math.sin(t*.8)*3,1.18*k); const i=Math.floor(pos), T=S.slice(0,i+1); if(T.length>1) J.trace([T],11,{x0:X(40),x1:X(300),bord:'#C76A86'});
    J.voile('#071F33',(et-1)*.055); med.forEach(([x,y],n)=>{ const on=n+1===et&&!marche, b=on?1+Math.sin(t*4)*.045:1; if(on) J.sp('halo',x,y,1.12*k*b); const jeu=JEUX()[n], nom=NOMS[jeu]; J.sp(medaille(jeu),x,y,k*b*(n===4?1.02:1)); const l=J.largeur(nom,18)+24; J.boite(x-l/2,y+47*k,l,28,14,'#FFF6E0',0); J.txt(nom,x,y+47*k+14.5,18,J.C.prune); const bx=x+33*k*(on&&x<J.L.w/2?-1:1); J.rond(bx,y-31*k,14,'#FFF6E0'); J.rond(bx,y-31*k,11.500,'#E9457A'); J.txt(String(J.save.niv[jeu]),bx,y-30.500*k,14,'#FFFFFF'); if(n+1<et){ const nt=(J.save.notes||{})[n+1]||0; for(let j=0;j<3;j++) J.sp('etoile0',x-18+j*18,y+40*k-(j===1?-3:0),.22,0,false,j<nt?1:.28); } });
    const [cx,cy]=S[Math.min(i,S.length-1)], av=S[Math.min(i+3,S.length-1)]; const fl=marche&&av[0]<cx-1; const dec=marche?0:(cx>L.w/2?-88:86); this.dx=(this.dx??dec)+(dec-(this.dx??dec))*.12; J.caracole(cx+this.dx*k,cy+30*k,.36*k,{va:marche?14:0,flip:marche?fl:cx<L.w/2,humeur:'joie',fumee:false});
    if(!marche&&!J.trans){ const [x,y]=med[et-1]; const q=J.x; q.save(); q.translate(x+4,y-20-Math.abs(Math.sin(t*4))*6); q.rotate(Math.PI*.94); J.main(0,0,.95,(t*1.2)%1); q.restore(); } J.compteur(); },
  bas(pt){ if(marche) return; J.regard={x:pt.x,y:pt.y,t:J.t}; med.forEach(([x,y],n)=>{ if(dist(pt.x,pt.y,x,y)<54*k) lance(n); }); } };
})();
