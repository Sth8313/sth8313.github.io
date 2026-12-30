'use strict';
/* Un mot de Sylvain pour les parents, et l'interrupteur « ne plus donner le jeu ». Il écrit dans mot.json, sur la page publique : {"id":"1","mot":"…","donner":true}.
   Chaque jeu va le lire de lui-même, sans rien envoyer. Le mot revient une fois par jour tant qu'un parent (avec son code) ne l'a pas lu. */
(()=>{
const CLE5='ellana-mot', ADR='https://sth8313.github.io/mot.json', TOT=3*36e5, lis=()=>{ try{ return JSON.parse(localStorage.getItem(CLE5)||'null')||{}; }catch(_){ return {}; } }, garde=o=>{ try{ localStorage.setItem(CLE5,JSON.stringify(o)); }catch(_){ } }, jour=()=>new Date().toDateString(); let M4=lis(), dernier=0, cours=0;
const recoit=o=>{ if(!o||typeof o!=='object') return; const id=String(o.id||'').slice(0,20), mot=String(o.mot||'').replace(/\s+/g,' ').trim().slice(0,260); M4={id,mot,donner:o.donner!==false,vu:M4.id===id?M4.vu:0,j:M4.id===id?M4.j:''}; garde(M4); };
const regarde=async()=>{ if(cours||Date.now()-dernier<TOT) return; cours=1; try{ const r=await fetch(ADR,{cache:'no-store'}); if(r.ok){ recoit(await r.json()); dernier=Date.now(); } }catch(_){ } cours=0; };
J.plusDonner=()=>M4.donner===false&&!(J.estCreateur&&J.estCreateur());
const coupe=(t,taille,l)=>{ const R=[]; let a=''; for(const m of t.split(' ')){ const b=a?a+' '+m:m; if(a&&J.largeur(b,taille)>l){ R.push(a); a=m; } else a=b; } if(a) R.push(a); return R; };
// titre, texte, boutons [{texte, coul, ct, action}] : le premier est le plus gros
const cadre=(titre,texte,Bs)=>{ const F={boutons:[],fond:.6,retour:()=>J.ferme()}; let L=null,y0=0,T=[],H=0; const pose=()=>{ L=J.L; T=coupe(texte,18.500,286); H=92+T.length*26+18+Bs.length*58; y0=L.cy-H/2; F.boutons=Bs.map((b,i)=>new J.Bouton({x:L.cx,y:y0+H-18-(Bs.length-i)*58+30,l:i?170:236,h:i?40:50,ep:i?5:7,taille:i?18:21,...b})); }; F.mot=texte; F.dessine=()=>{ if(L!==J.L) pose(); const q=J.x; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(L.cx-166,y0,332,H,40,'#FFF6E0',10); J.sp('gr_cadenas',L.cx,y0-4,.8); J.txt(titre,L.cx,y0+58,25,J.C.prune,{max:300}); T.forEach((v,i)=>J.txt(v,L.cx,y0+96+i*26,18.500,'#A8607E',{max:300})); for(const b of F.boutons) b.dessine(); q.restore(); }; pose(); J.charger(['gr_cadenas']).then(()=>{ if(!J.fenetre) J.ouvre(F); }); };
J.direPlusDonner=()=>cadre('Donner le jeu','Sylvain demande de ne plus donner le jeu pour le moment.',[{texte:'D’accord',coul:J.C.rose,action:()=>J.ferme()}]);
const lire=()=>cadre('Un mot de Sylvain',M4.mot,[{texte:'J’ai lu',coul:J.C.rose,action:()=>{ M4.vu=Date.now(); garde(M4); J.ferme(); if(J.ecran===J.ecrans.grands) J.ecran.placer(); }}]);
const neuf=()=>!!M4.mot&&!M4.vu; J.motEtat=()=>({...M4}); J.motRecoit=recoit;
setTimeout(regarde,5000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') setTimeout(regarde,2000); });
setInterval(()=>{ if(!neuf()||M4.j===jour()||!J.ecran||J.ecran.nom!=='accueil'||J.trans||J.fenetre||J.carte||J.pause||J.aValider&&J.aValider()||J.reseau&&J.reseau.role==='joueur') return; M4.j=jour(); garde(M4);
  cadre('Un mot pour tes parents','Sylvain a écrit quelque chose aux grands. Va chercher un parent !',[{texte:'Je suis un grand',coul:J.C.rose,action:()=>{ J.ferme(); J.grand(lire); }},{texte:'Plus tard',coul:J.C.gris,ct:J.C.prune,action:()=>J.ferme()}]); },1500);
(J.lignesGrands=J.lignesGrands||[]).unshift({si:()=>!!M4.mot,ic:'gr_cadenas',fait:()=>({t:'Un mot de Sylvain',s2:M4.vu?'Le relire':'Nouveau : à lire',alerte:!M4.vu,ic:'i_partage',go:lire})});
})();
