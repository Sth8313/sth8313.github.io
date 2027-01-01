'use strict';
/* Temps de jeu : un grand peut choisir une durée par jour (jamais au départ). Quand elle est écoulée, la partie en cours se termine tranquillement, puis Caracole dort jusqu'au lendemain. Rien n'est perdu.
   J.save.lim : minutes par jour (0 : sans limite) ; J.save.tps={j:jour, s:secondes jouées, plus:secondes offertes} */
(()=>{
const A=Dess,{p,s,c,o}=A, CHOIX=[0,15,20,30,45,60,90,120], MENUS=new Set(['accueil','balade','minijeux','autocollants','jardin','penderie','ensemble','amies','salon']), LIBRES=new Set(['repos','grands','carte','ajout','bienvenue','tape']);
const jour=()=>{ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }, moi=()=>{ const z=J.save.tps; return z&&z.j===jour()?z:J.save.tps={j:jour(),s:0,plus:0}; };
const limite=()=>CHOIX.includes(J.save.lim)?J.save.lim:0, reste=()=>{ const l=limite(); if(!l) return Infinity; const z=moi(); return l*60+(z.plus||0)-z.s; }, fini=()=>reste()<=0;
J.temps={limite,reste,fini,CHOIX};
J.modele('tp_sablier',60,68,30,34,D=>`<rect x="-20" y="-29" width="40" height="9" rx="4.500" fill="#C9781E"/><rect x="-20" y="20" width="40" height="9" rx="4.500" fill="#C9781E"/>`+p('M-14 -20H14C14 -8 4 -5 4 0C4 5 14 8 14 20H-14C-14 8 -4 5 -4 0C-4 -5 -14 -8 -14 -20Z','#E3F4FA','stroke="#8FC4DA" stroke-width="2.400"')+p('M-9 -11H9C7 -6 2 -4 0 -1C-2 -4 -7 -6 -9 -11Z','#FFC23D')+p('M-11 18C-10 11 -4 9 0 7C4 9 10 11 11 18Z','#FFC23D')+s('M0 -1V8','#FFC23D',2.400));
(J.lignesGrands=J.lignesGrands||[]).push({ic:'tp_sablier',fait:()=>{ const l=limite(), r=Math.max(0,Math.ceil(reste()/60)); return {t:'Temps de jeu',s2:l?`${l} minutes par jour, reste ${r}`:'Sans limite',ic:'tp_sablier',zi:.74,go:z=>{ J.save.lim=CHOIX[(CHOIX.indexOf(limite())+1)%CHOIX.length]; averti=''; J.sauver(); J.son.tic(); z.bat=1; J.anime(z,{bat:0},.5,'ressort'); J.ecran.placer(); }}; }});
// chaque seconde passée à jouer compte ; les pages des grands et l'écran éteint ne comptent pas
let averti='', depuis=0; const seconde=()=>{ if(!limite()||!J.ecran||document.visibilityState!=='visible'||LIBRES.has(J.ecran.nom)) return; const z=moi(); z.s++; if(++depuis>=15){ depuis=0; J.sauver(); }
  if(J.trans||J.fenetre||!MENUS.has(J.ecran.nom)||enSalle()) return; if(fini()) J.aller('repos'); else if(reste()<=300&&averti!==jour()){ averti=jour(); bientot(); } };
setInterval(seconde,1000);
const enSalle=()=>{ const R=J.reseau; return !!R&&(R.role==='joueur'||R.role==='hote'&&R.places.filter(q=>q.la).length>1); }; // des amis sont là : on finit avec eux
const EN_JEU=()=>{ const n=J.ecran&&J.ecran.nom; return !!n&&!MENUS.has(n)&&!LIBRES.has(n)&&n!=='repos'; }; // un jeu est lancé (ni menu, ni page des grands)
const va=J.aller; J.aller=(n,q)=>{ if(limite()&&fini()&&!LIBRES.has(n)&&!n.startsWith('r_')&&!EN_JEU()){ const R=J.reseau; if(!R||R.role!=='joueur'){ if(R&&R.role==='hote') R.ferme(); return va('repos'); } } return va(n,q); }; // en pleine partie, on laisse finir : le dodo s'affichera au retour au menu
const cadre=(F,h,fait)=>{ F.dessine=()=>{ const L=J.L,q=J.x; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(L.cx-158,L.cy-h/2,316,h,42,'#FFF6E0',10); fait(L); for(const b of F.boutons) b.dessine(); q.restore(); }; };
function bientot(){ const L=J.L,F={boutons:[new J.Bouton({x:L.cx,y:L.cy+92,r:38,ep:7,icone:'i_coche',zi:1.1,coul:J.C.vert,action:()=>J.ferme()})],fond:.5,retour:()=>J.ferme()}; cadre(F,300,L=>{ J.caracole(L.cx-4,L.cy+22,.4,{humeur:'sourire',sansOmbre:true}); J.txt('Bientôt dodo !',L.cx,L.cy-112,28,J.C.prune); J.txt('encore 5 minutes',L.cx,L.cy+42,19,'#A32857'); }); J.son.cri('hibou'); J.ouvre(F); }
function rallonge(){ const L=J.L, plus=m=>{ const z=moi(); z.plus=(z.plus||0)+Math.max(0,-reste())+m*60; J.sauver(); averti=jour(); J.ferme(); J.son.bravo(); va('accueil'); }, B=(y,texte,coul,action)=>new J.Bouton({x:L.cx,y,l:250,h:58,ep:7,texte,taille:22,coul,action});
  const F={boutons:[B(L.cy-34,'15 minutes de plus',J.C.vert,()=>plus(15)),B(L.cy+38,'30 minutes de plus',J.C.jaune,()=>plus(30)),B(L.cy+110,'Changer la durée',J.C.cremes,()=>{ J.ferme(); va('grands'); })],fond:.6,retour:()=>J.ferme()}; cadre(F,320,L=>{ J.sp('tp_sablier',L.cx-96,L.cy-108,.8); J.txt('Temps de jeu',L.cx+18,L.cy-106,26,J.C.prune); }); J.ouvre(F); }
J.ecrans.repos={ sortie:'repos', sansBoutons:true, fonds:['dodo'], sprites:()=>[...J.communs,'i_parents','lune','luciole','tp_sablier',J.maison(J.save.maison)], charger:()=>J.ecrans.dodo.charger(),
  placer(){ J.boutons=[]; J.bouton({x:42,y:46,r:24,ep:5,icone:'i_parents',zi:.62,action:()=>J.grand(rallonge,{toujours:true})}); }, entrer(){ this.placer(); J.sauver(); J.son.musique('dodo'); }, retour(){ return false; },
  maj(){ if(!fini()&&!J.trans&&!J.fenetre) va('accueil'); }, // minuit est passé, ou un grand a changé la durée
  dessine(){ const L=J.L,t=J.t; J.poseFond('dodo'); J.sp('halo',L.cx+96,L.h*.2,2.2); J.sp('lune',L.cx+96,L.h*.2+Math.sin(t*.6)*4,1); for(let i=0;i<5;i++) J.sp('luciole',L.cx+Math.sin(t*.3+i*2.1)*L.w*.38,L.h*(.42+.07*i)+Math.cos(t*.5+i*1.7)*16,.7+Math.sin(t*3+i*2)*.2);
    const k=Math.min(.92,L.h/900), y=L.h-150; J.caracole(L.cx-6,y+Math.sin(t*1.4)*1.5,k,{dort:true}); for(let i=0;i<3;i++){ const u=(t*.32+i/3)%1; J.x.globalAlpha=Math.sin(u*Math.PI); J.txt('z',L.cx+96*k+u*44+Math.sin(u*6)*8,y-190*k-u*92,18+u*20,'#FFFFFF'); J.x.globalAlpha=1; }
    J.txt('Caracole dort',L.cx,L.h*.33,34,'#FFFFFF',{max:L.w-50}); J.txt('À demain, '+J.prenom()+' !',L.cx,L.h*.33+42,24,'#FFE9A8',{max:L.w-50}); },
  bas(d){ const L=J.L; if(Math.abs(d.x-L.cx)<130&&d.y>L.h-360&&d.y<L.h-110){ J.son.cri('caracole'); J.eclats&&J.eclats(d.x,d.y,5,'#FFE9A8'); } } };
})();
