'use strict';
/* Trois difficultés pour les jeux à plusieurs : 1 facile, 2 moyen, 3 difficile. Pour s'en servir dans un jeu :
   J.dif() donne mon réglage : un tableau NIV=[0,{…},{…},{…}] en tête du jeu, et K=NIV[J.dif()] pris au départ (entrer, ou cree chez l'hôte), gardé jusqu'au podium.
   J.btnDif(x,y) pose le bouton à étoiles, centré en x,y (200 de large, 48 de haut) ; à appeler dans placer(), il garde le choix tout seul.
   J.difLue(d.df) relit le chiffre de l'hôte : en réseau, tout() rend df:N.dif, et lis() prend NIV[J.difLue(d.df)], jamais J.dif(), qui est le réglage du téléphone. */
(()=>{
const A=Dess, MOTS=[,'Facile','Moyen','Difficile'], TEINTES=[,'#1F6E42','#A85F10','#A32857'], bon=v=>v===1||v===3?v:2;
// une étoile en creux : sa place attend
J.modele('etoileC',92,94,46,48,()=>{ const d=A.starPath(31,16.5), t=(k,l,q='')=>`<path d="${d}" fill="${k}" stroke="${k}" stroke-width="${l}" stroke-linejoin="round" ${q}/>`; return t('#D8B98A',15)+t('#F4E4C6',5)+t('#E6CFA6',5,'transform="translate(0 -3) scale(.93)"')+t('#F4E4C6',4,'transform="translate(0 1) scale(.92)"'); });
J.communs.push('etoileC');
J.dif=()=>bon(J.save.dif); J.difLue=bon; // s'il manque ou s'il est bizarre : moyen
const pop=[1,1,1]; // chaque étoile saute quand on la gagne
J.btnDif=(x,y)=>{ pop.fill(1); return J.bouton({x,y,l:200,h:42,ep:6,dif:1,muet:true,
  action:b=>{ const n=J.save.dif=J.dif()%3+1; J.sauver(); J.vibre(10); b.ech=1.12; J.anime(b,{ech:1},.6,'ressort'); for(let i=0;i<3;i++){ pop[i]=i<n?.2:1; if(i<n){ J.anime(pop,{[i]:1},.55,'ressort',i*.1); J.apres(i*.1,()=>J.son.etoile(i*2)); } } },
  apres(){ const n=J.dif(); for(let i=0;i<3;i++) J.sp(i<n?'etoile0':'etoileC',-75+i*28,-1.5,.35*pop[i],i<n?Math.sin(J.t*2+i)*.07:0); J.txt(MOTS[n],47,1,21,TEINTES[n],{max:84}); }}); };
})();
