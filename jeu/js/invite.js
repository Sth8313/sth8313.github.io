'use strict';
/* Ajouter un ami, au plus simple : on montre son QR code, ou on scanne celui de l'autre ; sinon on envoie ou on tape les douze chiffres (écran « tape », dans amies.js).
   Et tout ce qu'un QR code du jeu peut dire : un ami à ajouter (?ami#douze chiffres), une partie à rejoindre (?ici#clé), le jeu à installer. */
(()=>{
const AM=J.amies; if(!AM||!AM.possible()){ J.lienLu=()=>'Impossible sur cette page'; return; }
const A=Dess,{f,g,c,e,p,s,o}=A,M=J.modele, PAGE='https://sth8313.github.io/', quatre=n=>[n.slice(0,4),n.slice(4,8),n.slice(8,12)];
let attend=''; // un code reçu par un lien, en attendant qu'un grand donne son code et que la carte soit faite
M('i_photo',56,48,28,24,D=>p('M-10 -17H10L14 -11H20a5 5 0 0 1 5 5V13a5 5 0 0 1 -5 5H-20a5 5 0 0 1 -5 -5V-6a5 5 0 0 1 5 -5H-14Z','#A32857')+c(0,3,10.500,'#FFF6E0')+c(0,3,7,'#3F8BE6')+c(-2.500,.5,2.300,'#FFFFFF')+c(18,-5,2.200,'#FFE07A'),1.6);
M('i_pave',48,48,24,24,()=>`<rect x="-15" y="-18" width="30" height="36" rx="7" fill="#A32857"/>`+[-8,0,8].map(x=>[-10,-2,6].map(y=>`<rect x="${x-2.800}" y="${y-1}" width="5.600" height="5.600" rx="1.800" fill="#FFF6E0"/>`).join('')).join(''),1.6);
const scan=()=>!!(J.scanne&&J.peutScanner&&J.peutScanner());

// ce que dit un QR code (ou un lien) : rend true si on s'en occupe, sinon une phrase à montrer
J.lienLu=(txt,q={})=>{ const t=String(txt||'').trim(); let m;
  if((m=/^https:\/\/sth8313\.github\.io\/(?:jeu\/)?\?ami#(\d{12})$/.exec(t))||(m=/^(\d{12})$/.exec(t.replace(/[ .-]/g,'')))) return ajoute(m[1]);
  if(m=/^https?:\/\/[^#]*[?&]ici#([\w-]{20,24})$/.exec(t)){ if(q.ami) return 'C’est le code d’une partie'; J.distance.entre(m[1]); return true; }
  if((m=/^https:\/\/sth8313\.github\.io\/(?:jeu\/)?\?createur#([\w-]{43})$/.exec(t))&&J.createur){ J.createur(m[1]); return true; }
  if(/^https:\/\/sth8313\.github\.io\/?(?:jeu\/?)?(?:\?de#.*)?$/.test(t)) return 'Ce code sert à installer le jeu'; return 'Ce n’est pas un code du jeu'; };
const DIT={mauvais:'Ce code a une erreur',moi:'C’est ton code à toi !',deja:'Déjà dans la liste',plein:'La liste est pleine'};
const ajoute=code=>{ if(!AM.moi){ attend=code; J.aller('carte',{vient:'ajout'}); return true; } const r=AM.ajoute(code); if(r!=='ok') return DIT[r]||DIT.mauvais; J.aller('tape',{va:code}); return true; };
J.scanneAmi=()=>{ if(scan()) J.scanne({titre:'Ajouter un ami',aide:'Montre-moi le QR code de ton ami',lu:t=>J.lienLu(t,{ami:1})}); };
J.scannePartie=()=>{ if(scan()) J.scanne({titre:'Rejoindre une partie',aide:'Montre-moi le QR code de l’autre écran',lu:t=>{ if(/[?&]ami#/.test(t)) return 'C’est le code d’un ami, pas d’une partie'; return J.lienLu(t); }}); }; J.peutScan=scan;

// ---------- l'écran : mon QR code en grand, puis scanner ou taper ----------
const fond=(D,w,h)=>J.dec.ciel(D,w,h,[[0,'#1B1650'],[.42,'#4B2F8F'],[.72,'#A65AA8'],[.9,'#F19A97'],[1,'#F19A97']])+J.dec.etoilesFond(A.rng(23),w,h*.7,Math.round(w/7))+J.dec.colline(D,w,h,[[0,h-150],[.3,h-176],[.62,h-146],[1,h-170]],'#6B4A9E','#3E2C70','#B79AE8',h-180,h)+J.dec.colline(D,w,h,[[0,h-84],[.3,h-104],[.7,h-78],[1,h-100]],'#2F8F86','#0F4C55','#93E3C4',h-106,h)+A.touffe(8,-12,h+6,110,7,30,66,[['#1D7A78','#0E4F58'],['#14606A','#0A3F4E']])+A.touffe(12,w-100,h+6,110,7,30,66,[['#1D7A78','#0E4F58'],['#14606A','#0A3F4E']]);
let U=null; const geo=()=>{ const L=J.L, lw=Math.min(L.w-28,400), hB=L.h>=780?88:78, yB=L.h-(AM.liste.length||AM.attente.length?78:34)-hB/2, y0=86, hP=Math.min(yB-hB/2-26-y0,480), cote=Math.min(lw-70,hP-166); return {lw,hB,yB,y0:y0+Math.max(0,(yB-hB/2-26-y0-hP)/2),hP,cote}; };
const faitQR=()=>{ const m=AM.moi; U.code=m&&m.code||''; U.qr=U.code?J.imageQR(PAGE+'jeu/?ami#'+U.code,U.z.cote-14):null; };
J.ecrans.ajout={ sortie:'amies', fonds:['ajout2'], sprites:()=>[...J.communs,'i_photo','i_pave','i_partage','i_poubelle',...(AM.moi?['ami_'+AM.moi.animal,'ami_'+AM.moi.animal+'_j','ami_'+AM.moi.animal+'_c']:[]),...AM.sprites()], charger:()=>J.fond('ajout2',fond),
  entrer(q){ U={copie:0,code:'',qr:null,z:geo()}; this.vient=q&&q.vient||this.vient||'amies'; this.placer(); J.son.musique('dodo'); }, pret(){ if(!AM.moi){ J.aller('carte',{vient:'ajout'}); return; } if(attend){ const a=attend; attend=''; const r=ajoute(a); if(r!==true) this.dit(r); } },
  dit(m){ U.msg=m; U.msgT=J.t+3.2; J.son.non(); },
  placer(){ const L=J.L; J.boutons=[]; if(!U) return; const z=U.z=geo(), av=scan(), l=av?(z.lw-14)/2:z.lw; faitQR(); J.bouton({x:42,y:46,r:26,ep:5,icone:'i_retour',action:()=>J.aller(this.vient==='grands'?'grands':'amies')});
    const B=(x,ic,t1,coul,ct,bat,action)=>J.bouton({x,y:z.yB,l,h:z.hB,rayon:28,ep:8,coul,bat,action,apres:()=>{ J.sp(ic,av?0:-88,av?-13:0,1.02); J.txt(t1,av?0:26,av?25:1,av?18.500:22,ct,{max:l-20}); }}); if(av) B(L.cx-(l+14)/2,'i_photo','Scanner son code',J.C.jaune,J.C.prune,true,J.scanneAmi); B(av?L.cx+(l+14)/2:L.cx,'i_pave','Taper son code',J.C.cremes,J.C.prune,!av,()=>J.aller('tape'));
    if(AM.peutPartager()) J.bouton({x:L.cx,y:z.y0+z.hP-34,l:200,h:42,ep:5,icone:'i_partage',zi:.7,dxi:-72,texte:'Envoyer le code',dxt:16,taille:17.500,coul:J.C.menthe,action:()=>{ AM.partage(); U.copie=J.t+2; }}); if(AM.liste.length||AM.attente.length) J.bouton({x:L.cx,y:L.h-38,l:196,h:38,ep:4,icone:'i_poubelle',zi:.6,dxi:-74,texte:'Retirer un ami',dxt:14,taille:17,coul:J.C.gris,ct:J.C.prune,action:()=>AM.fenetreRetirer(()=>this.placer())}); },
  maj(){ const m=AM.moi; if(m&&m.code!==U.code) this.placer(); if((AM.liste.length+AM.attente.length>0)!==J.boutons.some(b=>b.icone==='i_poubelle')) this.placer(); },
  dessine(){ const L=J.L,q=J.x,t=J.t,z=U.z,m=AM.moi; J.poseFond('ajout2'); J.txt('Ajouter un ami',L.cx+12,47,29,'#FFF6E0',{bord:'#2E1B62',ep:7,max:L.w-120}); J.boite(L.cx-z.lw/2,z.y0,z.lw,z.hP,38,'#FFF6E0',9); if(!m) return;
    const yQ=z.y0+62+z.cote/2; if(AM.portrait) AM.portrait(L.cx-z.lw/2+44,z.y0+37,25,{...m,ligne:false},{la:true}); J.txt('Le code de '+m.nom,L.cx+26,z.y0+37,22,J.C.prune,{max:z.lw-120}); J.boite(L.cx-z.cote/2,yQ-z.cote/2,z.cote,z.cote,22,'#FFFFFF',4); if(U.qr) J.poseQR(U.qr,L.cx,yQ); else for(let i=0;i<3;i++) J.rond(L.cx-20+i*20,yQ+Math.sin(t*5-i)*5,6,'#CDBFF7'); J.txt(U.code?quatre(U.code).join('  '):'',L.cx,yQ+z.cote/2+27,25,J.C.prune,{max:z.lw-40});
    if(U.msgT>t){ const l=J.largeur(U.msg,18)+40; J.boite(L.cx-l/2,z.yB-z.hB/2-44,l,34,17,'#E9457A',4); J.txt(U.msg,L.cx,z.yB-z.hB/2-26,18,'#FFFFFF'); } } };

// la clé de Sylvain, donnée par un lien : ce jeu-là saura qui l'installe
if(/[?&]createur\b/.test(location.search)&&/^#[\w-]{43}$/.test(location.hash)&&J.lignesGrands){ const d=location.hash.slice(1); setTimeout(()=>{ J.createur&&J.createur(d); try{ history.replaceState(null,'',location.pathname+location.search.replace(/([?&])createur\b=?&?/,'$1').replace(/[?&]$/,'')); }catch(_){ } },2500); }
// ---------- on arrive par un lien d'ami : le jeu s'ouvre, un grand donne le code, et c'est ajouté ----------
const lien=/[?&]ami\b/.test(location.search)&&/^#\d{12}$/.test(location.hash)?location.hash.slice(1):'';
if(lien){ const h=setInterval(()=>{ if(!J.ecran||J.trans||J.fenetre||J.carte||J.ecran!==J.ecrans.accueil) return; clearInterval(h); try{ history.replaceState(null,'',location.pathname+location.search.replace(/([?&])ami\b&?/,'$1').replace(/[?&]$/,'')); }catch(_){ } J.grand(()=>{ attend=lien; J.aller('ajout'); },{aide:'Pour ajouter un ami'}); },400); }
})();
