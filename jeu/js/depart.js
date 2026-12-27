'use strict';
/* Démarrage : on lit la sauvegarde, on prépare les images communes, puis l'accueil. */
(async()=>{ J.lire(); J.borne(); J.mesure(); if(window.Hote) J.son.reveille(); // dans l'application, la musique commence toute seule ; un navigateur attend le premier doigt
  const j=document.getElementById('jauge'), a=document.getElementById('attente'); J.surCharge=u=>{ j.style.width=Math.round(4+u*96)+'%'; };
  try{ await Promise.race([document.fonts.load("700 20px 'Comic Relief'"),new Promise(r=>setTimeout(r,2500))]); }catch(_){ }
  const premier=J.reseau&&J.reseau.role!=='joueur'&&J.aValider()&&(!navigator.webdriver||/[?&]bienvenue/.test(location.search))?'bienvenue':'accueil', E=J.ecrans[premier]; await J.charger(typeof E.sprites==='function'?E.sprites({}):E.sprites); J.surCharge=null; await E.charger({}); J.ecran=E; E.nom=premier; E.p={}; E.entrer({}); requestAnimationFrame(J.boucle); a.style.opacity=0; setTimeout(()=>a.remove(),500);
  // les images communes restantes se préparent en douceur
  setTimeout(()=>J.charger(J.communs),600);
  // l'application a-t-elle une version plus récente sur la page du jeu ? on regarde deux fois par jour au plus, sans rien envoyer
  if(window.Hote&&Hote.page) setTimeout(async()=>{ const N=v=>(v||'').split('.').reduce((s,x)=>s*10000+(+x||0),0); let m=null; try{ m=JSON.parse(localStorage.getItem('ellana-version')||'null'); if(!m||Date.now()-m.t>4e7){ const r=await fetch('https://sth8313.github.io/version.json',{cache:'no-store'}); m={t:Date.now(),v:(await r.json()).application||''}; localStorage.setItem('ellana-version',JSON.stringify(m)); } }catch(_){ } if(m&&N(m.v)>N(Hote.version())) J.neuve=m.v; },4000); })();
