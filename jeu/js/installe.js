'use strict';
/* Dire à Sylvain, qui a fait ce jeu, où il est installé. C'est un parent qui décide, à la première ouverture, et la page lui dit exactement ce qui part :
   oui : le prénom, qui a donné le jeu (si l'autre parent l'a permis), le genre d'appareil, la version, la date. Non : « quelqu'un a dit non », et rien d'autre.
   Le mot est fermé avec la clé publique de Sylvain (lui seul a l'autre moitié), puis accroché à trois tableaux publics jusqu'à ce qu'il l'ait lu : son jeu répond « reçu », et on n'en parle plus.
   Donner le jeu : le QR code porte le prénom de celui qui donne (?de#numéro.prénom), et ne se montre qu'après le oui de son parent. Chacun peut changer d'avis dans « Pour les grands ».
   Dans J.save : annonce {i,s,oui|non}, mots [{i,k,m}] (ce que Sylvain n'a pas encore lu), don {g,oui}, recuDe {g,n}. */
(()=>{
const D=J.distance, AM=J.amies; if(!D||!D.tableau||!AM||!AM.possible()) return;
const PUB='BLDGCXCQfpyUzAx-aoj-W4R1ftai_IBsKUcslHApTf8GYpZPDDg7sKV4Z374XysoKEIX1sPqmOEaV2V6PbM8IG4', PRE='jdl1/n/', CLE4='ellana-createur', E={name:'ECDH',namedCurve:'P-256'};
const te=new TextEncoder(), alea=n=>crypto.getRandomValues(new Uint8Array(n)), hexa=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join(''), b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))), deB=t=>Uint8Array.from(atob(String(t).replace(/-/g,'+').replace(/_/g,'/')),z=>z.charCodeAt(0)), b64u=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''), colle=(...L)=>{ const r=new Uint8Array(L.reduce((a,b)=>a+b.length,0)); let i=0; for(const b of L){ r.set(b,i); i+=b.length; } return r; };
const publique=u=>crypto.subtle.importKey('raw',u,E,false,[]), commune=async(k,p)=>new Uint8Array(await crypto.subtle.digest('SHA-256',colle(new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:p},k,256)),te.encode('installation')))), aes=u=>crypto.subtle.importKey('raw',u,'AES-GCM',false,['encrypt','decrypt']);
const ferme=async(k,o)=>{ const iv=alea(12); return colle(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(k),te.encode(JSON.stringify(o))))); }, ouvre=async(k,u)=>{ try{ return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},await aes(k),u.slice(12)))); }catch(_){ return null; } };

let moi=null; // la clé de Sylvain, sur son appareil à lui seulement
// ---------- celui qui donne : son prénom dans l'adresse ----------
const PAGE='https://sth8313.github.io/', RE=/^([0-9a-f]{12})\.([\w-]{1,80})$/, propre=n=>String(n||'').replace(/[^\p{L}\p{M}\p{N} '’.-]/gu,'').trim().slice(0,14);
const lisDon=h=>{ const m=RE.exec(String(h||'').replace(/^#/,'')); if(!m) return null; try{ const n=propre(new TextDecoder().decode(deB(m[2]))); return n?{g:m[1],n}:null; }catch(_){ return null; } };
J.donOK=()=>!!(moi||J.save.don&&J.save.don.oui); J.donOui=()=>{ J.save.don={g:hexa(alea(6)),oui:Date.now()}; J.sauver(); };
J.donNon=()=>{ const d=J.save.don; if(!d||!d.oui) return; J.save.don=null; J.sauver(); mot({oubli:d.g}); };
J.lienDon=()=>{ if(!J.donOK()||J.plusDonner&&J.plusDonner()) return ''; if(!J.save.don) J.donOui(); return PAGE+'?de#'+J.save.don.g+'.'+b64u(te.encode(propre(J.prenom())||'?')); };
// ---------- celui qui reçoit : de qui vient ce jeu ? ----------
let don=null; const retiens=d=>{ if(!d) return; don=d; if(J.save&&!(J.save.annonce&&J.save.annonce.oui)){ J.save.recuDe=d; J.sauver(); } };
J.quiADonne=()=>(J.save.recuDe&&J.save.recuDe.n)||(don&&don.n)||'';
// sur iPhone, Safari et l'icône de l'écran d'accueil n'ont pas la même mémoire, mais ils partagent les fichiers gardés : le mot y attend
const COIN='ellana-don', range=h=>{ try{ if(window.caches&&!window.Hote) caches.open(COIN).then(c=>c.put('./don',new Response(h))).catch(()=>{}); }catch(_){ } };
if(/[?&]de\b/.test(location.search)&&lisDon(location.hash)){ const h=location.hash.slice(1); don=lisDon(h); range(h); try{ history.replaceState(null,'',location.pathname+location.search.replace(/([?&])de\b=?&?/,'$1').replace(/[?&]$/,'')); }catch(_){ } }
else try{ if(window.caches&&!window.Hote) caches.open(COIN).then(c=>c.match('./don')).then(z=>z&&z.text()).then(h=>{ if(h&&!don) retiens(lisDon(h)); }).catch(()=>{}); }catch(_){ }
{ const h=setInterval(()=>{ if(!J.save) return; clearInterval(h); if(don) retiens(don); },300); }
J.scanneDon=apres=>J.scanne({titre:'Qui t’a donné le jeu ?',aide:'Montre-moi le QR code « Donner le jeu »',lu:t=>{ const m=/^https:\/\/sth8313\.github\.io\/(?:jeu\/)?\?de#(.+)$/.exec(String(t).trim()), d=m&&lisDon(m[1]); if(!d) return 'Ce code ne dit pas qui donne le jeu'; retiens(d); if(apres) apres(); return true; }});

// ---------- les mots pour Sylvain ----------
const genre=()=>{ const u=navigator.userAgent; return /iPhone|iPod/.test(u)?'un iPhone':/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'un iPad':/Android/.test(u)?(/Mobile/.test(u)?'un téléphone Android':'une tablette Android'):'un ordinateur'; };
const mot=async(o,i=hexa(alea(8)))=>{ try{ const k=await crypto.subtle.generateKey(E,true,['deriveBits']), p=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)), s=await commune(k.privateKey,await publique(deB(PUB))), m=b64(colle(p,await ferme(s,{i,...o}))); (J.save.mots=J.save.mots||[]).push({i,k:b64(s),m}); J.sauver(); suis(); }catch(e){ console.warn('mot : '+e.message); } };
J.annonceOui=()=>!!(J.save.annonce&&!J.save.annonce.non);
J.annonce=async()=>{ if(J.annonceOui()) return; const i=hexa(alea(8)), s=hexa(alea(8)), d=J.save.recuDe; J.save.annonce={i,s,oui:Date.now()}; J.sauver(); await mot({s,nom:String(J.prenom()).slice(0,14),quoi:genre(),ap:window.Hote?1:0,v:J.version?J.version():'',t:Date.now(),...(d?{de:d}:{})},i); };
// à la première ouverture seulement : « non » part sans prénom, sans appareil, sans date
J.annonceNon=()=>{ if(J.save.annonce) return; J.save.annonce={non:Date.now()}; J.sauver(); mot({non:1}); };
// changer d'avis plus tard : la ligne s'en va de chez Sylvain
J.annonceRetire=()=>{ const a=J.save.annonce; if(!a||a.non) return; const q=(J.save.mots||[]).find(z=>z.i===a.i); if(q){ J.save.mots=J.save.mots.filter(z=>z!==q); D.tableau.efface(PRE+a.i); } J.save.annonce={non:Date.now()}; J.sauver(); mot({sup:a.i,s:a.s||''}); };
const suivis=new Set(); const suis=()=>{ for(const a of J.save.mots||[]) if(!suivis.has(a.i)) suit(a); }, suit=a=>{ suivis.add(a.i); D.veut.add('mot'+a.i); const debut=Date.now(), ici=()=>(J.save.mots||[]).some(z=>z.i===a.i); let dit=0; D.tableau.ecoute(PRE+a.i+'/ok',async(s,u)=>{ if(!u.length||!ici()) return; const o=await ouvre(deB(a.k),u); if(o&&o.ok===a.i){ J.save.mots=(J.save.mots||[]).filter(z=>z.i!==a.i); J.sauver(); D.tableau.efface(s); fin(); } });
  const h=setInterval(()=>{ if(!ici()||Date.now()-debut>240000) return fin(); const t=Date.now(); if(D.tableau.prets()&&t-dit>40000){ dit=t; D.tableau.pose(PRE+a.i,deB(a.m)); } },1500), fin=()=>{ clearInterval(h); setTimeout(()=>D.veut.delete('mot'+a.i),1500); }; };

// ---------- chez Sylvain ----------
let L4=[], morts=[]; const carnet=()=>{ let o=null; try{ o=JSON.parse(localStorage.getItem(CLE4)||'null'); }catch(_){ } if(!o) try{ if(window.Hote&&Hote.prends) o=JSON.parse(Hote.prends('createur')||'null'); }catch(_){ } return o; }, garde=()=>{ const t=JSON.stringify({d:moi.d,l:L4,x:morts}); try{ localStorage.setItem(CLE4,t); }catch(_){ } try{ if(window.Hote&&Hote.range) Hote.range('createur',t); }catch(_){ } };
// la clé qu'on me donne est-elle bien l'autre moitié ? on l'essaie avec une clé d'un instant
const essaie=async d=>{ const q=deB(PUB), k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:b64u(q.slice(1,33)),y:b64u(q.slice(33)),d,ext:true},E,false,['deriveBits']), t=await crypto.subtle.generateKey(E,true,['deriveBits']); if(b64(await commune(k,t.publicKey))!==b64(await commune(t.privateKey,await publique(q)))) throw new Error('clé'); return k; };
const commence=async(d,l,x)=>{ const k=await essaie(d); moi={d,k}; L4=l||[]; morts=x||[]; garde(); D.veut.add('createur'); D.tableau.ecoute(PRE+'+',recu); };
J.createur=async d=>{ try{ if(!moi) await commence(d); J.son.bravo(); J.confettis(40); return true; }catch(_){ return false; } }; J.estCreateur=()=>!!moi;
const enCours=new Set(), recu=async(sujet,u)=>{ if(u.length<90||u.length>1200||enCours.has(sujet)) return; enCours.add(sujet); try{ const s=await commune(moi.k,await publique(u.slice(0,65))), o=await ouvre(s,u.slice(65)), i=sujet.slice(PRE.length); if(!o||o.i!==i) return; D.tableau.pose(sujet+'/ok',await ferme(s,{ok:i})); D.tableau.efface(sujet); if(o.sup){ const v=String(o.sup), z=L4.find(z=>z.i===v); if(z&&z.s&&z.s!==o.s) return; L4=L4.filter(q=>q!==z); morts.push(v); morts=morts.slice(-200); garde(); return; } if(o.oubli){ for(const z of L4) if(z.de&&z.de.g===o.oubli) z.de={x:1}; garde(); return; }
  if(L4.some(z=>z.i===i)||morts.includes(i)) return; if(o.non) L4.unshift({i,non:1,neuf:1}); else L4.unshift({i,s:String(o.s||'').slice(0,20),nom:propre(o.nom)||'?',quoi:String(o.quoi||'').slice(0,30),ap:o.ap?1:0,v:String(o.v||'').slice(0,12),t:+o.t||Date.now(),...(o.de&&propre(o.de.n)?{de:{g:String(o.de.g).slice(0,12),n:propre(o.de.n)}}:{}),neuf:1}); L4.length=Math.min(L4.length,400); garde(); }catch(_){ } finally{ setTimeout(()=>enCours.delete(sujet),3000); } };
const quand=t=>{ const d=new Date(t); return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+' à '+d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0'); };
// la liste : un cadre par jeu installé ; ceux qui ont dit non ne sont qu'un nombre
const HL=84, oui4=()=>L4.filter(z=>!z.non), non4=()=>L4.length-oui4().length, pl=(n,a,b)=>n+' '+(n>1?b:a), places=()=>oui4().filter(z=>z.ap).length;
J.installations=()=>{ const F={boutons:[],fond:.62,tir:0,retour:()=>sors()}, nI=L4.filter(z=>z.neuf&&!z.non).length, nN=L4.filter(z=>z.neuf&&z.non).length, T=oui4(), N=non4(); let L=null; const sors=()=>{ for(const z of L4) delete z.neuf; garde(); J.ferme(); if(J.ecran===J.ecrans.grands) J.ecran.placer(); }, pose=()=>{ L=J.L; F.h=clamp(214+Math.max(1,T.length)*HL,300,L.h-50); F.y=L.cy-F.h/2; F.boutons=[new J.Bouton({x:L.cx,y:F.y+F.h-40,r:30,icone:'i_coche',coul:J.C.vert,action:sors})]; };
  F.bas=d=>{ d.dep=F.tir; }; F.bouge=d=>{ F.tir=clamp(d.dep-(d.y-d.y0),0,Math.max(0,T.length*HL-(F.h-202))); };
  F.dessine=()=>{ if(L!==J.L) pose(); const q=J.x,l=Math.min(L.w-24,420),x0=L.cx-l/2; q.save(); q.translate(L.cx,L.cy); q.scale(F.u,F.u); q.translate(-L.cx,-L.cy); J.boite(x0,F.y,l,F.h,38,'#FFF6E0',10); J.txt(nI?(nI>1?nI+' nouvelles installations':'Nouvelle installation !'):nN?'Quelqu’un a dit non':'Les installations',L.cx,F.y+34,24,J.C.prune,{max:l-50});
    J.txt(pl(T.length,'jeu installé','jeux installés')+(places()?' · Android : '+places()+' sur 50':''),L.cx,F.y+64,16.500,'#A8607E',{max:l-40}); J.txt(N?pl(N,'personne a dit non','personnes ont dit non'):'Personne n’a dit non',L.cx,F.y+86,16.500,'#A8607E',{max:l-40}); if(!T.length) J.txt('Aucune pour le moment',L.cx,F.y+154,19,'#A8607E');
    q.save(); q.beginPath(); q.rect(x0,F.y+106,l,F.h-186); q.clip(); T.forEach((z,i)=>{ const y=F.y+110+i*HL-F.tir; if(y<F.y||y>F.y+F.h) return; J.boite(x0+14,y,l-28,HL-8,20,z.neuf?'#FFE9A8':'#F6E4C6',0); const M={al:'left',max:l-64}; J.txt(z.nom,x0+32,y+19,20,J.C.prune,M); J.txt(z.de?z.de.n?'Donné par '+z.de.n:'Le donneur a changé d’avis':'On ne sait pas qui l’a donné',x0+32,y+41,15.500,z.de&&z.de.n?J.C.prune:'#A8607E',M); J.txt(z.quoi.replace(/^une? /,s=>s[0].toUpperCase()+s.slice(1))+(z.ap===0&&/Android/.test(z.quoi)?', sans installer':'')+', le '+quand(z.t),x0+32,y+61,14,'#A8607E',M); }); q.restore(); for(const b of F.boutons) b.dessine(); q.restore(); }; pose(); J.ouvre(F); };
setInterval(()=>{ if(moi&&L4.some(z=>z.neuf)&&J.ecran===J.ecrans.accueil&&!J.fenetre&&!J.carte&&!J.trans&&!J.pause){ J.son.etoile(6); J.installations(); } },2500);
(J.lignesGrands=J.lignesGrands||[]).push({si:()=>!!moi,ic:'i_droite',fait:()=>({t:'Les installations',s2:L4.length?pl(oui4().length,'jeu','jeux')+(non4()?', '+pl(non4(),'non','non'):''):'Aucune pour le moment',ic:'gr_cle',go:J.installations})});
// ceux qui ont dit oui, ou pas : on peut changer d'avis
J.lignesGrands.push({si:()=>!moi&&!!J.save.annonce,ic:'i_coche',fait:()=>({t:'Sylvain sait qu’on a le jeu',s2:J.annonceOui()?'Toucher pour retirer cet accord':'Toucher pour lire ce qu’il recevrait',ic:'gr_cle',oui:J.annonceOui,go:()=>{ if(J.annonceOui()){ J.annonceRetire(); J.son.tic(); J.ecran.placer(); } else J.demandeAnnonce(()=>J.ecran.placer()); }})});
J.lignesGrands.push({si:()=>!moi&&!!(J.save.don&&J.save.don.oui),ic:'i_coche',fait:()=>({t:'Le prénom est dans le QR code',s2:'Retirer cet accord cache le QR code',ic:'i_qr',oui:true,go:()=>{ J.donNon(); J.son.tic(); J.ecran.placer(); }})});
const vieux=carnet(); if(vieux&&vieux.d) commence(vieux.d,vieux.l,vieux.x).catch(()=>{});
// un mot écrit par une version d'avant attend peut-être encore
setTimeout(()=>{ const a=J.save&&J.save.annonce; if(a&&a.m){ (J.save.mots=J.save.mots||[]).push({i:a.i,k:a.k,m:a.m}); delete a.m; delete a.k; J.sauver(); } if(J.save) suis(); },6000);
J.installeEtat=()=>({moi:!!moi,liste:L4,morts,annonce:J.save&&J.save.annonce,mots:J.save&&J.save.mots||[],don});
})();
