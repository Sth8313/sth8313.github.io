'use strict';
/* La boîte de réception des parents : les réponses de Sylvain (J.save.fils, voir installe.js) et ses mots pour toutes les familles (J.save.boite).
   Un mot pour tous arrive par le tableau, signé, ou par la page publique, mot.json : {"id":"1","mot":"…","donner":true}. donner:false cache le QR code partout.
   Le jeu ne fait que lire. Tant qu'un parent (avec son code) n'a pas lu, un petit rappel revient une fois par jour. */
(()=>{
const ADR='https://sth8313.github.io/mot.json', TOT=3*36e5, VIEUX=21*864e5, jour=()=>new Date().toDateString(); let dernier=0, cours=0;
const B4=()=>J.save.boite=J.save.boite||{T:[],t:0,id:'',dT:1,dJ:1,j:''}, change=()=>{ J.sauver(); J.boiteChange&&J.boiteChange(); };
J.recoitTous=o=>{ if(!J.save||!o||!(o.t>B4().t)||!Array.isArray(o.L)) return; const b=B4(); b.t=o.t; b.dT=o.d===0?0:1; const L=o.L.slice(0,6).filter(z=>z&&z.i&&z.m); b.T=b.T.filter(z=>z.p||L.some(q=>q.i===z.i)); for(const z of L) if(!b.T.some(q=>q.i===z.i)&&!(b.x||[]).includes(z.i)&&Date.now()-z.t<VIEUX) b.T.push({i:String(z.i).slice(0,12),m:String(z.m).slice(0,500),t:+z.t}); change(); };
J.motRecoit=o=>{ if(!J.save||!o||typeof o!=='object') return; const b=B4(), id=String(o.id||'').slice(0,20), m=String(o.mot||'').trim().slice(0,500); b.dJ=o.donner===false?0:1; if(b.id!==id){ b.id=id; b.T=b.T.filter(z=>!z.p); if(m) b.T.push({i:'p'+id,p:1,m,t:Date.now()}); } change(); };
const regarde=async()=>{ if(cours||!J.save||Date.now()-dernier<TOT) return; cours=1; try{ const r=await fetch(ADR,{cache:'no-store'}); if(r.ok){ J.motRecoit(await r.json()); dernier=Date.now(); } }catch(_){ } cours=0; };
J.plusDonner=()=>!!J.save&&(!B4().dT||!B4().dJ)&&!(J.estCreateur&&J.estCreateur());
J.motsTous=()=>B4().T; J.oteMot=i=>{ const b=B4(); b.T=b.T.filter(z=>z.i!==i); (b.x=b.x||[]).push(i); b.x=b.x.slice(-30); change(); };
J.nonLus=()=>!J.save||J.estCreateur&&J.estCreateur()?0:B4().T.filter(z=>!z.vu).length+(J.save.fils||[]).reduce((a,f)=>a+f.R.filter(z=>!z.vu).length,0);
const coupe=(t,taille,l)=>{ const R=[]; let a=''; for(const m of t.split(' ')){ const b=a?a+' '+m:m; if(a&&J.largeur(b,taille)>l){ R.push(a); a=m; } else a=b; } if(a) R.push(a); return R; };
const cadre=(titre,texte,Bs)=>{ const F={boutons:[],fond:.6,retour:()=>J.ferme()}; let L=null,y0=0,T=[],H=0; const pose=()=>{ L=J.L; T=coupe(texte,18.500,286); H=92+T.length*26+18+Bs.length*58; y0=L.cy-H/2; F.boutons=Bs.map((b,i)=>new J.Bouton({x:L.cx,y:y0+H-18-(Bs.length-i)*58+30,l:i?170:236,h:i?40:50,ep:i?5:7,taille:i?18:21,...b})); }; F.mot=texte; F.dessine=()=>{ if(L!==J.L) pose(); const q=J.x; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(L.cx-166,y0,332,H,40,'#FFF6E0',10); J.sp('gr_cadenas',L.cx,y0-4,.8); J.txt(titre,L.cx,y0+58,25,J.C.prune,{max:300}); T.forEach((v,i)=>J.txt(v,L.cx,y0+96+i*26,18.500,'#A8607E',{max:300})); for(const b of F.boutons) b.dessine(); q.restore(); }; pose(); J.charger(['gr_cadenas']).then(()=>{ if(!J.fenetre) J.ouvre(F); }); };
J.direPlusDonner=()=>cadre('Donner le jeu','Sylvain demande de ne plus donner le jeu pour le moment.',[{texte:'D’accord',coul:J.C.rose,action:()=>J.ferme()}]);
setTimeout(regarde,5000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') setTimeout(regarde,2000); });
setInterval(()=>{ if(!J.save||J.pageOuverte||!J.nonLus()||B4().j===jour()||!J.ecran||J.ecran.nom!=='accueil'||J.trans||J.fenetre||J.carte||J.pause||J.aValider&&J.aValider()||J.reseau&&J.reseau.role==='joueur') return; B4().j=jour(); J.sauver();
  cadre('Un mot pour tes parents','Sylvain a écrit quelque chose aux grands. Va chercher un parent !',[{texte:'Je suis un grand',coul:J.C.rose,action:()=>{ J.ferme(); J.grand(()=>J.boiteParents()); }},{texte:'Plus tard',coul:J.C.gris,ct:J.C.prune,action:()=>J.ferme()}]); J.voix&&J.voix.dit('Il y a un message pour tes parents. Va chercher un grand !'); },1500);
})();
