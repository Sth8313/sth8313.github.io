'use strict';
/* « Quoi de neuf ? » : ce qui a changé, une seule fois après une grosse mise à jour, sur l'accueil. Une page pour l'enfant, une pour ses parents.
   Pour la fois suivante : changer la liste et ajouter 1 à N7. Celui qui installe le jeu pour la première fois ne la voit pas (J.save.nouv est posé pendant la bienvenue).
   On la relit dans « Pour les grands ». */
(()=>{
const N7=1, C=J.C, V=()=>J.voix;
const PAGES=()=>[
  { t:'Quoi de neuf ?', dit:'Quoi de neuf dans le jardin ? Chaque jeu a son petit livre, avec les règles en images. Une voix te lit les pages. À plusieurs, votez pour choisir le jeu. Dans la garde-robe, il y a cinq surprises par jour. Et dans le jardin, tu peux tout ranger d’un coup !', l:[
    ['i_regles',.86,'Un livre pour chaque jeu','Les règles, en images'],
    ['i_voix',.8,'Une voix te lit les pages','Un bouton pour la couper'],
    ['i_mini',.8,'On vote ensemble','Pour choisir le prochain jeu'],
    ['go_surprise',.8,'La surprise des habits','Cinq fois par jour'],
    ['i_ranger',.82,'Tout ranger au jardin','Et retrouver ses étoiles']]},
  { t:'Pour tes parents', dit:'Cette page est pour tes parents. Cette mise à jour renforce la sécurité, pour protéger les enfants qui jouent. Va la leur montrer !', l:[
    ['gr_cadenas',.5,'Plus de sécurité','Pour protéger les enfants qui jouent'],
    ['i_partage',.8,'Parler avec Sylvain','Question, problème ou idée'],
    ['i_coche',.8,'Tu choisis les amis','« Connais-tu ce joueur ? » avant d’ajouter'],
    V()&&V().liste().length>1?['i_voix',.8,'Choisir la voix','Dans les réglages']:null,
    J.appels&&J.appels.possible()?['i_cloche',.8,'Appeler un ami','Les iPhone aussi, maintenant']:null].filter(Boolean)}];
const IMG7=['i_regles','i_voix','i_voix0','i_mini','go_surprise','i_ranger','i_partage','gr_cadenas','i_cloche','no_livre','nv_cadeau','i_gauche','i_droite'];
J.quoiDeNeuf=async()=>{ await J.charger(IMG7); if(J.fenetre||J.trans||J.carte) return; const P=PAGES(), F={boutons:[],fond:.6,parts:true,neuf:1,i:0,dx:0,t:0}; let L=null,k=1,H=0;
  const fin=()=>{ if(V()) V().tais(); J.save.nouv=N7; J.sauver(); J.ferme(); }, lit=()=>{ const v=V(); if(v&&v.possible()) v.dit(P[F.i].dit); }, va=v=>{ F.i=v; F.dx=v?1:-1; F.t=0; J.son.carte(); pose(); lit(); };
  // tout est posé autour de (0,0), puis réduit si l'écran est petit : les boutons suivent la même échelle
  const pose=()=>{ L=J.L; H=108+5*62+88; k=Math.min(1,(L.h-56)/H,(L.w-16)/336); const y=L.cy+(H/2-50)*k, B=q=>F.boutons.push(new J.Bouton({ep:7,ech:k,...q})); F.boutons=[];
    if(F.i===0) B({x:L.cx,y,l:200,h:58,texte:'La suite',taille:25,coul:C.rose,bat:true,action:()=>va(1)}); else { B({x:L.cx-112*k,y,r:27,ep:6,icone:'i_gauche',coul:C.jaune,action:()=>va(0)}); B({x:L.cx+34*k,y,l:200,h:58,texte:'Super !',taille:25,coul:C.vert,bat:true,action:()=>{ J.confettis(40); J.son.bravo(); fin(); }}); }
    if(V()&&V().possible()) B({x:L.cx+136*k,y:L.cy-(H/2-34)*k,r:20,ep:4,icone:V().active()?'i_voix':'i_voix0',zi:.7,action:b=>{ if(V().active()){ J.save.voix=0; V().tais(); } else J.save.voix=1; J.sauver(); b.icone=V().active()?'i_voix':'i_voix0'; lit(); }}); };
  F.retour=fin; F.dessine=()=>{ if(L!==J.L) pose(); const q=J.x,X=P[F.i]; F.t+=J.dt||.016; F.dx+=(0-F.dx)*Math.min(1,(J.dt||.016)*11); if(V()) V().veille(); q.save(); q.translate(L.cx,L.cy); q.scale(F.u*k,F.u*k); J.boite(-164,-H/2,328,H,42,'#FFF6E0',10); J.sp('nv_cadeau',0,-H/2+2+Math.sin(J.t*3)*3,.62,Math.sin(J.t*2.2)*.05); J.txt(X.t,0,-H/2+72,29,C.prune,{max:250});
    X.l.forEach(([ic,z,a,b],i)=>{ const u=Math.max(0,Math.min(1,(F.t-i*.09)*5)), y=-H/2+134+i*62+(5-X.l.length)*18; q.globalAlpha=u; q.save(); q.translate(F.dx*-30+(1-u)*24,0); J.boite(-150,y-27,300,54,18,'#FFE9CF',0); J.rond(-120,y,22,'#FFFFFF'); J.sp(ic,-120,y,z*(1+Math.max(0,Math.sin(J.t*2-i*.8))*.05)); J.txt(a,-88,y-9,18.5,C.prune,{al:'left',max:232}); J.txt(b,-88,y+13,14.5,'#A8607E',{al:'left',max:232}); q.restore(); q.globalAlpha=1; });
    for(let i=0;i<2;i++) J.rond(-8+i*16,H/2-92,i===F.i?5.5:3.6,i===F.i?'#E9457A':'#E2C3A6'); q.restore(); q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); for(const b of F.boutons) b.dessine(); q.restore(); };
  J.son.fanfare&&J.son.fanfare(); J.confettis(30); J.ouvre(F); J.apres(.5,()=>{ if(J.fenetre===F) lit(); }); return F; };
setInterval(()=>{ const s=J.save; if(!s||!J.ecran||s.nouv===N7||J.essaiSeul||navigator.webdriver&&!window.ESSAI_NEUF) return; if(J.aValider&&J.aValider()){ s.nouv=N7; return; }
  if(J.ecran.nom!=='accueil'||J.h<2||J.trans||J.fenetre||J.carte||J.pause||J.pageOuverte||J.nouveau&&J.nouveau.pret()||J.reseau&&J.reseau.role==='joueur') return; if(J.aDemander&&J.aDemander()&&s.rappel!==new Date().toDateString()) return; // la question aux parents passe d'abord
  J.quoiDeNeuf(); },1300);
(J.lignesGrands=J.lignesGrands||[]).push({ic:'nv_cadeau',fait:()=>({t:'Quoi de neuf ?',s2:'Les nouveautés du jeu',ic:'nv_cadeau',zi:.28,go:()=>{ J.son.tic(); J.quoiDeNeuf(); }})});
})();
