'use strict';
/* Les règles en images : un petit livre par jeu. On l'ouvre avec le bouton livre, sous la pause ; le jeu s'arrête, puis reprend quand on ferme.
   Les pages sont dans regles_pages.js : J.regle('taupes',[{ t:'Tape !', l:['une ou deux lignes'], dit:'à lire tout haut', s(t,S){ une petite scène qui bouge } },…]).
   Une scène tient dans 300 × 224, centrée en 0,0 ; t : les secondes ; elle peut rendre 0 ou 1, la ligne à allumer. S : les outils ci-dessous. */
(()=>{
const A=Dess,{p,s}=A, M=J.modele, PAGES={};
M('i_regles',48,48,24,24,()=>p('M0 -10C-6 -15 -13 -15 -18 -13V11C-13 9 -6 9 0 14C6 9 13 9 18 11V-13C13 -15 6 -15 0 -10Z','#A32857','stroke="#A32857" stroke-width="3" stroke-linejoin="round"')+p('M-1.500 -7C-6 -11 -11 -12 -15.500 -11V8C-11 7 -6 8 -1.500 11ZM1.500 -7C6 -11 11 -12 15.500 -11V8C11 7 6 8 1.500 11Z','#FFF6E0')+s('M-12 -5Q-8 -6 -5 -3M-12 1Q-8 0 -5 3M12 -5Q8 -6 5 -3M12 1Q8 0 5 3','#E9A5BC',2),1.6);
M('i_voix',48,48,24,24,()=>p('M-19 -6a13 11 0 0 1 13 -9H3a13 11 0 0 1 0 22H-2L-11 15L-10 6A13 11 0 0 1 -19 -6Z','#A32857')+s('M-10 -4H5M-10 2H0','#FFF6E0',2.800)+s('M20 -12Q24 -4 20 4','#A32857',3),1.6);
M('i_voix0',48,48,24,24,()=>p('M-19 -6a13 11 0 0 1 13 -9H3a13 11 0 0 1 0 22H-2L-11 15L-10 6A13 11 0 0 1 -19 -6Z','#B99AA8')+s('M-10 -4H5M-10 2H0','#FFF6E0',2.800)+s('M-20 -17L20 17','#E9457A',4),1.6);
J.communs.push('i_regles');
J.regle=(n,L)=>{ PAGES[n]=L; };
// le jeu d'un écran : en réseau « r_course », sur un seul écran « course » ; les réflexes à plusieurs ont leur propre livre
const nomDe=E=>{ const n=E&&E.nom||''; if(!n.startsWith('r_')) return n; const m=n.slice(2); return m==='reflexes'?'reflexesM':m; }, pagesDe=n=>{ const P=PAGES[n]; return typeof P==='function'?P():P; };
J.livrePour=()=>{ const n=nomDe(J.ecran); return PAGES[n]?n:''; }; J.aRegles=n=>!!PAGES[n];

// ---------- la voix : elle lit la page à celles qui ne lisent pas encore ----------
// Un téléphone a plusieurs voix « françaises », dont des voix de robot (Eddy, Flo, Reed…) à l'accent bizarre, et la première de la liste en est souvent une : on note chaque voix, et on garde la meilleure
const ROBOT=/eloquence|^(eddy|flo|grandma|grandpa|grand-mère|grand-père|reed|rocko|sandy|shelley|jacques)\b/i, BELLE=/audrey|aur[ée]lie|marie|thomas|virginie|am[ée]lie|google|hortense|denise|julie/i;
const noteVoix=v=>{ const n=(v.name||'')+' '+(v.voiceURI||''); if(!/^fr/i.test(v.lang||'')) return -1; if(ROBOT.test(v.name||'')||/eloquence/i.test(n)) return 0; return 1+(/^fr[-_]FR/i.test(v.lang)?8:0)+(/audrey/i.test(n)?8:BELLE.test(n)?/thomas/i.test(n)?3:4:0)+(/premium|enhanced|améliorée|natural/i.test(n)?2:0)+(v.localService?1:0); };
const V=J.voix=(()=>{ const syn=window.speechSynthesis; let choix=null, toutes=[]; const base=v=>(v.name||'').replace(/\s*\(.*$/,''); // « Thomas » et « Thomas (améliorée) » : une seule voix, la meilleure
  const cherche=()=>{ try{ const L=syn.getVoices().filter(v=>noteVoix(v)>=0).sort((a,b)=>noteVoix(b)-noteVoix(a)); toutes=L.filter((v,i)=>noteVoix(v)>0&&L.findIndex(q=>base(q)===base(v))===i); choix=L.find(v=>J.save&&J.save.voixNom&&v.name===J.save.voixNom)||L[0]||null; }catch(_){ } }; if(syn){ cherche(); try{ syn.addEventListener('voiceschanged',cherche); }catch(_){ syn.onvoiceschanged=cherche; } }
  const appli=()=>!!(window.Hote&&Hote.parle); let fin=0, ouverte=false, tard=0;
  // sur iPhone, la voix ne se laisse réveiller que par un doigt : le toucher qui ouvre le livre l'éveille, sans un bruit
  const eveille=()=>{ if(ouverte||!syn||appli()||!(J.carte&&J.carte.livre)) return; ouverte=true; try{ if(!syn.speaking&&!syn.pending){ const m=new SpeechSynthesisUtterance(' '); m.volume=0; syn.speak(m); } }catch(_){ } }; for(const n of ['touchend','click']) document.addEventListener(n,eveille,{passive:true});
  const voixAppli=()=>{ try{ return !Hote.voix||Hote.voix()!=='non'; }catch(_){ return false; } };
  return { nom:()=>choix?choix.name:'', liste:()=>{ if(!appli()&&syn) cherche(); return appli()?[]:toutes.map(v=>v.name); }, prends(n){ J.save.voixNom=n; J.sauver(); cherche(); }, possible:()=>appli()?voixAppli():!!syn&&(!!choix||(cherche(),!!choix)), active:()=>J.save.voix!==0&&J.save.sons!==0,
    dit(t){ this.tais(); if(!this.possible()||!this.active()) return; fin=J.t+2+t.length*.085; J.son.baisse(.25); try{ if(appli()) Hote.parle(t); else { const m=new SpeechSynthesisUtterance(t); if(noteVoix(choix)>0){ m.voice=choix; m.lang=choix.lang; } else m.lang='fr-FR'; m.rate=.95; m.pitch=1; m.onend=()=>{ if(m!==this.m) return; fin=0; J.son.baisse(1); }; this.m=m; clearTimeout(tard); tard=setTimeout(()=>{ try{ if(this.m===m) syn.speak(m); }catch(_){ } },70); } }catch(_){ fin=0; J.son.baisse(1); } },
    tais(){ if(fin) J.son.baisse(1); fin=0; this.m=null; clearTimeout(tard); try{ if(appli()) Hote.parle(''); else if(syn&&(syn.speaking||syn.pending)) syn.cancel(); }catch(_){ } }, veille(){ if(fin&&J.t>fin){ fin=0; J.son.baisse(1); } } }; })();

// ---------- les outils des petites scènes ----------
const C=J.C, sp=(...a)=>J.sp(...a), ici=()=>J.x;
const S={ sp, pas:(t,a,b)=>J.ease.doux(clamp((t-a)/(b-a),0,1)), dos:(t,a,b)=>J.ease.dos(clamp((t-a)/(b-a),0,1)), saute:(t,v=5,h=8)=>Math.abs(Math.sin(t*v))*h,
  halo(x=0,y=0,k=2.6,a=.8){ sp('halo',x,y,k,0,false,a); },
  // la main : elle arrive un peu avant l'instant a, appuie, puis s'en va
  tape(x,y,t,a,d=.75){ const u=t-a; if(u<-.45||u>d+.25) return false; const v=clamp((u+.45)/.35,0,1)*clamp((d+.25-u)/.25,0,1); J.main(lerp(x+26,x,J.ease.sort(clamp((u+.45)/.45,0,1))),lerp(y+22,y,J.ease.sort(clamp((u+.45)/.45,0,1))),v,u>0?Math.min(1,u/.6):0); return u>0; },
  main:(x,y,u=0,a=1)=>J.main(x,y,a,u),
  fleche(x,y,r=0,k=1,c='#E9457A'){ const q=ici(), d=Math.sin(J.t*5)*4; q.save(); q.translate(x,y); q.rotate(r); q.scale(k,k); q.strokeStyle=c; q.lineWidth=8; q.lineCap='round'; q.lineJoin='round'; q.beginPath(); q.moveTo(-18+d,0); q.lineTo(14+d,0); q.moveTo(4+d,-11); q.lineTo(16+d,0); q.lineTo(4+d,11); q.stroke(); q.restore(); },
  oui(x,y,k=1){ if(k<=0) return; J.rond(x,y,17*k,'#FFFFFF'); J.rond(x,y,14*k,'#3DA768'); sp('i_coche',x,y,.7*k); }, non(x,y,k=1){ if(k<=0) return; J.rond(x,y,17*k,'#FFFFFF'); J.rond(x,y,14*k,'#E9457A'); sp('i_croixB',x,y,.7*k); },
  etoile:(x,y,k=.5,r=0,a=1)=>sp('etoile0',x,y,k,r,false,a),
  // trois étoiles qui s'allument une à une
  notes(x,y,t,n=3,k=.5){ for(let i=0;i<3;i++){ sp('etoile0',x+(i-1)*76*k,y-(i===1?8*k:0),k,0,false,.22); const u=clamp((t-i*.3)/.4,0,1); if(i<n&&u>0) sp('etoile0',x+(i-1)*76*k,y-(i===1?8*k:0),k*J.ease.dos(u),Math.sin(J.t*2+i)*.08); } },
  car:(x,y,k=.42,o={})=>J.caracole(x,y,k,{humeur:'joie',fumee:false,...o}), ami:(n,x,y,k=.7,o={})=>J.ami(n,x,y,k,o),
  sol(y,c='#8FCB62',c2='#A6D96F'){ const q=ici(); q.fillStyle=c; q.fillRect(-151,y,302,200); q.fillStyle=c2; q.fillRect(-150,y,300,8); }, fond(c){ const q=ici(); q.fillStyle=c; q.fillRect(-151,-113,302,226); }, nuit(a='#2B2A6B',b='#5B4B9C'){ const q=ici(), g=q.createLinearGradient(0,-112,0,112); g.addColorStop(0,a); g.addColorStop(1,b); q.fillStyle=g; q.fillRect(-151,-113,302,226); for(let i=0;i<14;i++) J.eclat(-140+i*53%281,-100+i*37%120,2.4+Math.sin(J.t*2+i)*1.1,'#FFF3C4'); },
  boite:(x,y,l,h,r,c,o=4)=>J.boite(x-l/2,y-h/2,l,h,r,c,o), rond:(x,y,r,c)=>J.rond(x,y,r,c), txt:(t,x,y,n,c='#FFFFFF',o={})=>J.txt(t,x,y,n,c,o),
  trait(P,c,l=6,tirets){ const q=ici(); q.strokeStyle=c; q.lineWidth=l; q.lineCap='round'; q.lineJoin='round'; if(tirets) q.setLineDash(tirets); q.beginPath(); P.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x,y)); q.stroke(); if(tirets) q.setLineDash([]); },
  // les escargots des joueurs, avec leur couleur
  joueur:(i,x,y,k=.3,o={})=>J.caracole(x,y,k,{maison:J.JOUEURS[i],tenue:{tete:'paquerette'},humeur:'joie',fumee:false,dec:i,...o}) };
J.reglesS=S;
M('i_croixB',48,48,24,24,()=>s('M-10 -10L10 10M10 -10L-10 10','#FFFFFF',7),1.4);
// les images d'un livre : on joue ses scènes à blanc, en notant ce qu'elles demandent
const releve=P=>{ const avant=new Set(Object.keys(J.S)), vu=new Set(['ruban','i_croix','i_croixB','i_coche','i_gauche','i_droite','i_voix','i_voix0']), sp0=J.sp, x0=J.x, t0=J.t; const muet=document.createElement('canvas').getContext('2d'); muet.canvas.width=muet.canvas.height=1; J.sp=n=>{ vu.add(n); }; J.x=muet; try{ for(const X of P) for(let t=0;t<9;t+=.23){ J.t=t0+t; try{ X.s(t,S); }catch(e){ console.error('règles « '+X.t+' » : '+(e.stack||e)); break; } } } finally{ J.sp=sp0; J.x=x0; J.t=t0; for(const n of Object.keys(J.S)) if(!avant.has(n)) delete J.S[n]; } // une image composée à blanc (une carte à jouer) serait vide : on la refera
  for(const n of [...vu]) vu.add(n+'_c').add(n.replace(/_[jo]$/,'_c')).add(n.replace(/_[jo]$/,'')); // les yeux fermés : un clin d'œil trop court pour être noté
  return [...vu].filter(n=>J.modeles[n]); };
J.reglesPages=n=>(pagesDe(n)||[]).length;

// ---------- le livre ----------
const panneau=(X,t,pret)=>{ const L=J.L,q=J.x,y0=L.cy-206; J.boite(L.cx-166,y0,332,392,42,'#FFF6E0',10); q.save(); q.beginPath(); J.rr(L.cx-150,y0+42,300,224,28); q.fillStyle='#CFF0EC'; q.fill(); q.clip(); q.fillStyle='#E4F8F5'; q.globalAlpha=.5; for(let i=0;i<7;i++){ q.beginPath(); const a=i*TAU/7+t*.1; q.moveTo(L.cx,y0+154); q.lineTo(L.cx+Math.cos(a)*260,y0+154+Math.sin(a)*260); q.lineTo(L.cx+Math.cos(a+.42)*260,y0+154+Math.sin(a+.42)*260); q.fill(); } q.globalAlpha=1; q.translate(L.cx,y0+154);
  let m; if(pret){ try{ m=X.s(t,S); }catch(e){ if(!X.ko){ X.ko=1; console.error('règles : '+(e.stack||e)); } } } else for(let i=0;i<3;i++) J.rond(-26+i*26,Math.sin(J.t*7-i*.8)*8,7,'#E9457A'); q.restore();
  J.sp('ruban',L.cx,y0+4,1); J.txt(X.t,L.cx,y0-3,28,'#FFFFFF',{max:222}); X.l.forEach((l,i)=>J.txt(l,L.cx,y0+296+i*28-(X.l.length<2?-12:0),23,m===undefined||m===i?C.prune:'#C9A2B2',{max:304})); };
const aDire=X=>X.dit||(X.t+(/[.!?…]$/.test(X.t)?' ':'. ')+X.l.join(' ')).replace(/…/g,',').replace(/\s+,/g,',').replace(/,+\s*$/,'').replace(/,+(?=\S)/g,', ');
J.livre=nom=>{ if(J.carte||J.trans) return; const P=pagesDe(nom); if(!P||!P.length) return; const F={boutons:[],i:0,t:0,dx:0,pret:false,sous:true,livre:nom}, noms=releve(P), neuves=noms.filter(n=>!J.S[n]);
  const lit=()=>V.dit(aDire(P[F.i])), va=v=>{ F.i=(F.i+v+P.length)%P.length; F.t=0; F.dx=v; J.son.carte(); lit(); }, ferme=()=>{ if(J.carte!==F) return; V.tais(); J.cache(); J.son.clic(); if(J.poids()>45e6) for(const n of neuves){ const q=J.S[n]; if(q&&!J.communs.includes(n)){ if(q.im){ q.im.width=1; q.im.height=1; } delete J.S[n]; } } };
  let L=null; const B=q=>F.boutons.push(new J.Bouton(q)), pose=()=>{ L=J.L; F.boutons=[]; const y=L.cy+192; if(P.length>1) B({x:L.cx-118,y,r:36,ep:7,icone:'i_gauche',coul:C.rose,action:()=>va(-1)}); B({x:L.cx,y:y+4,r:32,ep:6,icone:'i_croix',action:ferme}); if(P.length>1) B({x:L.cx+118,y,r:36,ep:7,icone:'i_droite',coul:C.rose,action:()=>va(1)});
    if(V.possible()) B({x:L.cx+140,y:L.cy-150,r:21,ep:4,icone:V.active()?'i_voix':'i_voix0',zi:.74,voix:1,action:b=>{ if(V.active()){ J.save.voix=0; V.tais(); } else { J.save.voix=1; if(J.save.sons===0) J.save.sons=1; } J.sauver(); b.icone=V.active()?'i_voix':'i_voix0'; lit(); }}); };
  F.dessine=u=>{ const q=J.x,dt=J.dt||.016; if(L!==J.L) pose(); F.t+=dt; F.dx+=(0-F.dx)*Math.min(1,dt*11); V.veille(); q.save(); q.translate(L.cx,L.cy); q.scale(u,u); q.translate(-L.cx,-L.cy); q.save(); q.translate(F.dx*-40,0); panneau(P[F.i],F.t,F.pret); q.restore(); const n=P.length; if(n>1) for(let i=0;i<n;i++) J.rond(L.cx+(i-(n-1)/2)*15,L.cy+153,i===F.i?5.5:3.6,i===F.i?'#E9457A':'#E2C3A6'); for(const b of F.boutons) b.dessine(); q.restore(); };
  F.ferme=ferme; F.va=va; J.son.carte(); J.montre(F); J.charger(noms).then(()=>{ F.pret=true; F.t=0; if(J.carte===F) lit(); }); return F; };
// un changement d'écran emporte le livre : la voix se tait aussi
const aller0=J.aller; J.aller=(...a)=>{ if(J.carte&&J.carte.livre) V.tais(); return aller0(...a); };
document.addEventListener('visibilitychange',()=>{ if(document.hidden) V.tais(); });
// le choix de la voix, quand le téléphone en propose plusieurs en français : toucher la ligne passe à la suivante et la fait entendre
(J.lignesGrands=J.lignesGrands||[]).push({si:()=>V.liste().length>1,ic:'i_voix',fait:()=>({t:'La voix des règles',s2:V.nom().replace(/\s*\(.*$/,'')+', toucher pour changer',ic:'i_voix',zi:1,go:()=>{ const N=V.liste(); V.prends(N[(N.indexOf(V.nom())+1)%N.length]); J.ecran.placer(); V.dit('Bonjour ! C’est moi qui lis les règles des jeux.'); }})});
document.addEventListener('keydown',e=>{ const F=J.carte; if(!F||!F.livre) return; if(e.key==='ArrowLeft') F.va(-1); else if(e.key==='ArrowRight') F.va(1); else if(e.key==='Escape') F.ferme(); });

// ---------- le bouton livre ----------
J.btnLivre=(x,y,nom,q={})=>J.bouton({x,y,r:18,ep:4,icone:'i_regles',zi:.66,estLivre:1,action:()=>J.livre(nom),...q});
// dans un jeu qu'on joue seule : juste sous la pause
const seule=()=>{ const n=J.ecran&&J.ecran.nom; return J.MINI.some(j=>j[0]===n)||['glissade','chemin','grenouilles','gouter','dodo'].includes(n)?n:''; }, pause0=J.btnPause, COTE={briques:[52,0],bulles:[52,0]}; // là où le jeu commence tout en haut, le livre se met à droite de la pause
J.btnPause=(x=40,y=46)=>{ const b=pause0(x,y), n=seule(); if(n&&PAGES[n]){ const d=COTE[n]||[1,48]; J.btnLivre(x+d[0],y+d[1],n); } return b; };
})();
