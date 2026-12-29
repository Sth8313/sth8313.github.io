'use strict';
/* Une nouvelle version du jeu : un message bien visible sur l'accueil, une fois par jour tant qu'elle n'est pas là.
   Application Android : on compare notre numéro à celui de la page du jeu, sans rien envoyer ; un grand touche « Installer ».
   Page web (iPhone, ordinateur) : le nouveau jeu arrive tout seul en cachette ; il suffit de le rouvrir, un bouton le fait. */
(()=>{
const N=v=>(v||'').split('.').reduce((s,x)=>s*10000+(+x||0),0), lis=n=>{ try{ return JSON.parse(localStorage.getItem(n)||'null'); }catch(_){ return null; } }, garde=(n,v)=>{ try{ localStorage.setItem(n,JSON.stringify(v)); }catch(_){ } };
const appli=()=>!!window.Hote&&!!Hote.page, SW=!appli()&&navigator.serviceWorker, jour=()=>new Date().toDateString(), TOT=3*36e5; let dernier=0, dit=false, fraiche=false;
async function regarde(){ if(appli()){ let m=lis('ellana-version'); if(!m||!(Date.now()-m.t<TOT)){ try{ const r=await fetch('https://sth8313.github.io/version.json',{cache:'no-store'}); m={t:Date.now(),v:(await r.json()).application||''}; garde('ellana-version',m); }catch(_){ } } if(m&&N(m.v)>N(Hote.version())) J.neuve=m.v; }
  else if(SW&&Date.now()-dernier>TOT){ dernier=Date.now(); try{ const r=await SW.getRegistration(); if(r) await r.update(); }catch(_){ } } }
if(SW&&SW.controller) SW.addEventListener('controllerchange',()=>{ fraiche=true; }); // le nouveau jeu est prêt
J.nouveau={regarde,pret:()=>appli()?!!J.neuve:fraiche,essai:()=>{ fraiche=true; }};
setTimeout(regarde,4000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') setTimeout(regarde,1500); });
setInterval(()=>{ if(dit||!J.ecran||J.ecran.nom!=='accueil'||J.h<2||J.trans||J.fenetre||J.carte||!J.nouveau.pret()||J.reseau&&J.reseau.role==='joueur') return; const m=lis('ellana-nouveau'); if(appli()&&m&&m.v===J.neuve&&m.j===jour()) return; dit=true; J.charger(['nv_cadeau']).then(()=>{ if(J.ecran&&J.ecran.nom==='accueil'&&!J.fenetre&&!J.trans) montre(); else dit=false; }); },1000);
const A=Dess,{p,s,c}=A;
J.modele('nv_cadeau',150,140,75,82,D=>p('M-52 -14H52V44A10 10 0 0 1 42 54H-42A10 10 0 0 1 -52 44Z',D.lin([[0,'#F4699A'],[1,'#D9356F']]))+p('M-60 -34H60A6 6 0 0 1 66 -28V-14A6 6 0 0 1 60 -8H-60A6 6 0 0 1 -66 -14V-28A6 6 0 0 1 -60 -34Z',D.lin([[0,'#FF8DB4'],[1,'#EE5287']]))+p('M-11 -34H11V54H-11Z','#FFD766')+p('M0 -36C-14 -66 -46 -68 -44 -48C-42 -34 -16 -34 0 -36C16 -34 42 -34 44 -48C46 -68 14 -66 0 -36Z','#FFC23D','stroke="#E8942A" stroke-width="3" stroke-linejoin="round"')+c(0,-38,8,'#F5A52E')+c(-22,18,4.6,'#4A1B36')+c(22,18,4.6,'#4A1B36')+c(-20.500,16,1.7,'#FFF')+c(23.500,16,1.7,'#FFF')+p('M-9 24Q0 36 9 24Z','#8A2338'));
function montre(){ const L=J.L, ap=appli(), v=J.neuve, tard=()=>{ if(ap) garde('ellana-nouveau',{v,j:jour()}); J.ferme(); };
  const B=q=>new J.Bouton(q), F={fond:.55,parts:true,retour:tard,boutons:[B({x:L.cx,y:L.cy+92,l:246,h:62,ep:8,texte:ap?'Installer':'Voir',taille:27,coul:J.C.rose,bat:true,action:()=>{ if(!ap){ location.reload(); return; } J.ferme(); garde('ellana-nouveau',{v,j:jour()}); J.grand(()=>Hote.page(),{titre:'Nouvelle version'}); }}),B({x:L.cx,y:L.cy+156,l:150,h:42,ep:5,texte:'Plus tard',taille:19,coul:J.C.gris,action:tard})]};
  F.dessine=()=>{ const q=J.x,t=J.t; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(L.cx-164,L.cy-150,328,350,42,'#FFF6E0',10); J.sp('nv_cadeau',L.cx,L.cy-140+Math.sin(t*3)*4,.92,{r:Math.sin(t*2.2)*.05}); J.txt('Du nouveau !',L.cx,L.cy-52,32,J.C.prune); J.txt(ap?'Une nouvelle version est là.':'Le jeu s’est agrandi.',L.cx,L.cy-12,20,'#A32857',{max:300}); J.txt(ap?'Un grand peut l’installer.':'Viens voir !',L.cx,L.cy+14,20,'#A32857',{max:300}); J.txt('Rien n’est perdu.',L.cx,L.cy+40,17,J.C.prune,{max:300}); for(const b of F.boutons) b.dessine(); q.restore(); };
  J.son.fanfare&&J.son.fanfare(); J.confettis&&J.confettis(30); J.ouvre(F); }
})();
