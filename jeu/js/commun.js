'use strict';
/* Le jardin d'Ellana — morceaux communs aux jeux : fin de partie, niveaux, aide avec la main. */
(()=>{
const A=Dess,{f,g,c,e,p,s,o,K}=A, M=J.modele;
M('ruban',330,96,165,48,D=>p('M-150 -14L-118 -22V34L-150 26L-138 6Z','#A32857')+p('M150 -14L118 -22V34L150 26L138 6Z','#A32857')+p('M-128 -30C-60 -42 60 -42 128 -30V28C60 16 -60 16 -128 28Z','#E9457A')+p('M-128 -30C-60 -42 60 -42 128 -30V-24C60 -36 -60 -36 -128 -24Z','#FF8FB0',o(.8)));
J.communs.push('ruban','etoileD');
const BRAVOS=['Bravo !','Super !','Trop beau !','Génial !','Youpi !'];
// note : 1 à 3 étoiles ; gain : étoiles gagnées ; suite, rejoue : actions des boutons
J.fin=({note=3,gain=0,titre,suite,rejoue,dessin,icone='i_jouer',icoR='i_recommence'})=>{ const L=J.L,F={boutons:[],fond:.5,parts:true,n:0}, H=dessin?410:350, y0=L.cy-H/2; const T=titre||(note>=2?pioche(BRAVOS):'Bien joué !');
  if(rejoue) F.boutons.push(new J.Bouton({x:L.cx-(suite?64:0),y:y0+H-22,r:32,icone:icoR,action:()=>{ J.ferme(); rejoue(); }})); if(suite) F.boutons.push(new J.Bouton({x:L.cx+(rejoue?44:0),y:y0+H-26,r:44,icone,coul:J.C.rose,ep:8,bat:true,zi:1.15,action:()=>{ J.ferme(); suite(); }}));
  const E=[0,1,2].map(()=>({s:0})); if(gain) J.credite(gain,3.5); J.ouvre(F); J.son.fanfare(); J.confettis(46); J.vibre(30);
  E.forEach((q,i)=>{ if(i<note) J.anime(q,{s:1},.6,'ressort',.35+i*.28).then(()=>{}); J.apres(.4+i*.28,()=>{ if(i<note&&J.fenetre===F){ J.son.etoile(2+i*2); J.eclats(L.cx-84+i*84,y0+104-(i===1?14:0),9,'#FFE07A',150); } }); }); if(gain) J.apres(1.3,()=>{ if(J.fenetre===F) J.gagneEtoile(L.cx,y0+200,gain,true); });
  F.dessine=()=>{ const q=J.x,t=J.t; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(L.cx-155,y0,310,H-24,42,'#FFF6E0',10); J.sp('ruban',L.cx,y0+4,1); J.txt(T,L.cx,y0-3,31,'#FFFFFF',{max:220});
    for(let i=0;i<3;i++){ const x=L.cx-84+i*84,y=y0+104-(i===1?14:0),k=i===1?1.12:.94; q.globalAlpha=.2; J.sp('etoile0',x,y,k); q.globalAlpha=1; if(E[i].s>0) J.sp('etoile',x,y,k*E[i].s,Math.sin(t*2+i)*.06); }
    if(dessin) dessin(L.cx,y0+240); else { J.caracole(L.cx-(gain?30:6),y0+276,.56,{humeur:'joie',sy:1+Math.abs(Math.sin(t*5))*.05}); } if(gain){ const G2='+'+gain,lg=J.largeur(G2,28),x=L.cx+140-15,y=y0+(dessin?196:206); J.sp('etoile0',x,y-2,.42); J.txt(G2,x-19-lg/2,y,28,J.C.prune); } for(const b of F.boutons) b.dessine(); q.restore(); J.compteur(); }; };
// étoiles gagnées selon la note, et niveau suivant (avec un plafond selon l'âge : 6, 7, 8 ans ; libre à partir de 9)
// 3 étoiles : on monte ; 2 : on reste (cinq fois de suite, on monte quand même) ; 1 : on descend
const CAP=J.CAP={gouter:[9,12,15],dodo:[7,11,15],fleur:[6,8,11],grenouilles:[8,11,15],chemin:[10,14,20],taupes:[9,13,18],obstacles:[8,12,18],reflexes:[8,12,18],docteur:[7,10,14],memory:[5,6,9],labyrinthe:[8,11,15],bulles:[12,18,30]};
// au plafond de son âge, trois parties à 3 étoiles ouvrent quand même le niveau suivant : une enfant douée n'est jamais arrêtée
const sup=jeu=>J.save&&J.save.sup&&+J.save.sup[jeu]||0;
J.plafond=jeu=>{ const a=J.age(),c=CAP[jeu]; return !c||a>=9?999:(a<6?Math.ceil(c[0]*(a<5?.5:.75)):c[a-6])+sup(jeu); };
J.borne=()=>{ for(const k in CAP) J.save.niv[k]=Math.min(J.save.niv[k]||1,J.plafond(k)); }; // après un changement d'âge, et au démarrage
J.gain=note=>[0,5,8,12][note]; J.monte=(jeu,note)=>{ const n=J.save.niv[jeu]||1, P=J.save.pal=J.save.pal||{}; if(note>=3&&n>=J.plafond(jeu)){ const H=J.save.haut=J.save.haut||{}; H[jeu]=(H[jeu]||0)+1; if(H[jeu]>=3){ H[jeu]=0; (J.save.sup=J.save.sup||{})[jeu]=sup(jeu)+1; } } const monte=Math.min(n+1,J.plafond(jeu)); if(note>=3){ J.save.niv[jeu]=monte; P[jeu]=0; } else if(note===2){ P[jeu]=(P[jeu]||0)+1; if(P[jeu]>=5){ J.save.niv[jeu]=monte; P[jeu]=0; } } else { J.save.niv[jeu]=Math.max(1,n-1); P[jeu]=0; } J.sauver(); };
// fin d'un jeu du soir : on retourne sur la carte
J.finSoir=(jeu,etape,note,q={})=>{ const p=J.ecran&&J.ecran.p||{}; if(etape===1) J.save.notes={}; (J.save.notes=J.save.notes||{})[etape]=note; J.monte(jeu,note); J.fin({note,gain:J.gain(note),titre:q.titre,dessin:q.dessin,suite:()=>J.pochette(jeu==='dodo'?3:1,()=>J.aller('balade',{fini:etape})),rejoue:()=>J.pochette(1,()=>J.aller(jeu,p))}); };
// fin d'un mini-jeu : niveau suivant ou retour au menu, avec une pochette d'autocollants
J.finMini=(jeu,note,q={})=>{ const soir=J.ecran&&J.ecran.p&&J.ecran.p.soir; if(soir){ J.finSoir(jeu,soir,note,q); return; } J.monte(jeu,note); const n=note>=3?2:1; J.fin({note,gain:J.gain(note),titre:q.titre,dessin:q.dessin,icoR:'i_maison',suite:()=>J.pochette(n,()=>J.aller(jeu)),rejoue:()=>J.pochette(n,()=>J.aller('minijeux'))}); };
// meilleur score gardé
J.record=(jeu,v)=>{ const a=J.save.rec[jeu]||0; if(v>a){ J.save.rec[jeu]=v; J.sauver(); return true; } return false; };
// compte à rebours 3, 2, 1 pour les jeux à plusieurs
J.decompte=fn=>{ const L=J.L; let n=3; const un=()=>{ if(n>0){ J.son.compte(n); J.part({type:'txt',txt:String(n),x:L.cx,y:L.cy,c:'#FFF6E0',bord:'#A32857',taille:110,vie:.8,vy:-14}); n--; J.apres(.8,un); } else { J.son.compte(0); J.part({type:'txt',txt:'Partez !',x:L.cx,y:L.cy,c:'#FFF6E0',bord:'#A32857',taille:64,vie:.8,vy:-30}); fn(); } }; un(); };
})();
