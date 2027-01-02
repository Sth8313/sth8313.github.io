'use strict';
/* Appeler un ami dont le jeu est fermé : son téléphone montre « Ellana veut jouer avec toi ! ». Seulement si, chez lui, un grand l'a voulu.
   Aucun serveur à nous : chaque appareil reçoit une adresse du service de notifications de son téléphone (norme Web Push), et la confie, chiffrée, à ses amis. L'appel est fermé avec la clé de cet appareil (RFC 8291) :
   ni Google ni Apple ne peuvent le lire. L'application Android envoie elle-même (Hote.poste) ; un iPhone passe par le relais, car les services refusent les pages web. Recevoir marche aussi sur un iPhone, si le jeu est sur l'écran d'accueil.
   Jamais trop : dix minutes entre deux appels au même ami, dix appels par jour, rien la nuit ; et celui qui reçoit compte aussi de son côté (Avis.java). */
(()=>{
const AM=J.amies; if(!AM||!AM.possible()) return;
const A=Dess,{g,c,p,s}=A,H=window.Hote&&Hote.avis?Hote:null, CLE3='ellana-appels', LEVER=8, COUCHER=20, UN_AMI=10*60e3, PAR_JOUR=10;
J.modele('i_cloche',48,48,24,24,D=>p('M-13 9C-9 5 -11 -3 -9 -8C-7 -13 -3 -15 0 -15C3 -15 7 -13 9 -8C11 -3 9 5 13 9Z',D.lin([[0,'#FFE07A'],[1,'#F2A12B']]),'stroke="#B9721A" stroke-width="1.600" stroke-linejoin="round"')+`<rect x="-15" y="8" width="30" height="5.500" rx="2.700" fill="#D98A1F"/>`+c(0,16,3.400,'#B9721A')+s('M-17 -9Q-20 -4 -17 1M17 -9Q20 -4 17 1','#E9457A',2.600),1.6);
const te=new TextEncoder(), alea=n=>crypto.getRandomValues(new Uint8Array(n)), b64u=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''), deB=t=>Uint8Array.from(atob(String(t).replace(/-/g,'+').replace(/_/g,'/')),z=>z.charCodeAt(0)), colle=(...L)=>{ L=L.map(z=>typeof z==='string'?te.encode(z):new Uint8Array(z)); const r=new Uint8Array(L.reduce((a,b)=>a+b.length,0)); let i=0; for(const b of L){ r.set(b,i); i+=b.length; } return r; };
const E={name:'ECDH',namedCurve:'P-256'}, S={name:'ECDSA',namedCurve:'P-256'};

// ---------- mon carnet : mes derniers appels, et sur une page web, mes clés ----------
let K={}; try{ K=JSON.parse(localStorage.getItem(CLE3)||'{}')||{}; }catch(_){ } const garde=()=>{ try{ localStorage.setItem(CLE3,JSON.stringify(K)); }catch(_){ } };

// ---------- mon adresse ----------
let etat={possible:false,permis:false,actif:false,adresse:null}; const heures=()=>({h:[LEVER,COUCHER],z:new Date().getTimezoneOffset()});
const lisH=()=>{ try{ etat=JSON.parse(H.avis()||'{}')||{}; }catch(_){ etat={}; } }, web=()=>!H&&!window.Hote&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&document.documentElement.hasAttribute('data-loin');
const lisW=async()=>{ if(!web()) return; const permis=Notification.permission==='granted'; etat={possible:true,permis,actif:!!K.actif&&permis,adresse:null}; if(!etat.actif) return; try{ const r=await navigator.serviceWorker.ready, u=await r.pushManager.getSubscription(); if(u&&K.v) etat.adresse={e:u.endpoint,p:b64u(u.getKey('p256dh')),a:b64u(u.getKey('auth')),v:K.v,d:K.d}; }catch(_){ } };
const relis=async()=>{ const a=JSON.stringify(etat); if(H) lisH(); else await lisW(); if(JSON.stringify(etat)!==a&&J.ecran&&J.ecran===J.ecrans.grands) J.ecran.placer(); AM.dis&&AM.dis(); };
window.addEventListener('ellana-avis',relis); relis();
AM.monAdresse=()=>etat.actif&&etat.adresse?{...etat.adresse,...heures()}:null; // distance.js la confie à chaque ami quand il est là
const AP=J.appels={ possible:()=>!!etat.possible, actif:()=>!!etat.actif&&!!etat.permis, etat:()=>etat };
// iPhone : les notifications n'existent que pour un jeu posé sur l'écran d'accueil
AP.aPoser=()=>!H&&/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone;
AP.active=async oui=>{ if(H){ Hote.avisActive(!!oui); setTimeout(relis,400); return; } if(!web()) return; if(!oui){ K.actif=0; delete K.v; delete K.d; garde(); try{ const r=await navigator.serviceWorker.ready, u=await r.pushManager.getSubscription(); if(u) await u.unsubscribe(); }catch(_){ } return relis(); }
  try{ const demande=Notification.requestPermission(); if(await demande!=='granted') return relis(); const k=await crypto.subtle.generateKey(S,true,['sign']), pub=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)), r=await navigator.serviceWorker.ready, vieux=await r.pushManager.getSubscription(); if(vieux) await vieux.unsubscribe(); await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub}); K.v=b64u(pub); K.d=(await crypto.subtle.exportKey('jwk',k.privateKey)).d; K.actif=1; garde(); }catch(e){ console.warn('avis : '+e.message); } return relis(); };

// Google n'a pas donné d'adresse (pas de réseau au moment du oui…) : le bouton restait vert et personne ne pouvait appeler. On redemande, sans changer les clés
let essais=0; const insiste=async()=>{ await relis(); if(H&&etat.actif&&etat.permis&&!etat.adresse&&essais<12){ essais++; try{ Hote.avisActive(true); }catch(_){ } } else if(web()&&etat.actif&&!etat.adresse&&essais<2){ essais++; AP.active(true); } }; setTimeout(insiste,6000); setInterval(insiste,45000); AP.insiste=insiste;
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ essais=0; setTimeout(insiste,3000); } });
// l'adresse ne vaut plus rien (un ami l'a essayée) : une neuve, au plus une fois par jour
AP.refait=async()=>{ const j=new Date().toDateString(); if(K.neuf===j||!etat.actif||!etat.permis) return; K.neuf=j; garde(); if(H){ Hote.avisActive(false); setTimeout(()=>Hote.avisActive(true),1500); } else { await AP.active(false); await AP.active(true); } };
// ---------- fermer un message pour lui seul (RFC 8291), et signer l'enveloppe (RFC 8292) ----------
const derive=async(sel,matiere,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:sel,info},await crypto.subtle.importKey('raw',matiere,'HKDF',false,['deriveBits']),n*8));
AP.ferme=async(ad,texte)=>{ const k=await crypto.subtle.generateKey(E,true,['deriveBits']), moi=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)), lui=deB(ad.p), commun=await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',lui,E,false,[])},k.privateKey,256), sel=alea(16);
  const m=await derive(deB(ad.a),commun,colle('WebPush: info\0',lui,moi),32), cle=await crypto.subtle.importKey('raw',await derive(sel,m,te.encode('Content-Encoding: aes128gcm\0'),16),'AES-GCM',false,['encrypt']), iv=await derive(sel,m,te.encode('Content-Encoding: nonce\0'),12); return colle(sel,[0,0,16,0],[65],moi,await crypto.subtle.encrypt({name:'AES-GCM',iv},cle,colle(texte,[2]))); };
AP.signe=async ad=>{ const pub=deB(ad.v), cle=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:b64u(pub.slice(1,33)),y:b64u(pub.slice(33)),d:ad.d,ext:true},S,false,['sign']), t=b64u(te.encode('{"typ":"JWT","alg":"ES256"}'))+'.'+b64u(te.encode(JSON.stringify({aud:new URL(ad.e).origin,exp:Math.floor(Date.now()/1000)+6*3600,sub:'https://sth8313.github.io/'}))); return `vapid t=${t}.${b64u(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},cle,te.encode(t)))}, k=${ad.v}`; };

// ---------- appeler ----------
const poste=new Map(); window.addEventListener('ellana-poste',e=>{ const d=e.detail; if(d&&poste.has(d.n)){ poste.get(d.n)(d.c); poste.delete(d.n); } });
// l'application envoie elle-même ; la page web (iPhone) passe par le relais : il porte l'enveloppe fermée sans pouvoir la lire
const RELAIS='https://relais-ellana.syl-thom.workers.dev/', PAGE='https://sth8313.github.io'; AP.relais=()=>!H&&(location.origin===PAGE||!!window.RELAIS_ESSAI);
AP.peut=()=>!!(H?H.poste:AP.relais());
// rend la réponse d'Apple ou de Google (201 : reçu), 0 si rien n'est parti
const envoie=async(ad,clair,ttl)=>{ const corps=b64u(await AP.ferme(ad,JSON.stringify(clair))), h={Authorization:await AP.signe(ad),TTL:ttl,Urgency:'high','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream'};
  if(H){ const n=b64u(alea(6)).replace(/[-_]/g,'x'), rep=new Promise(ok=>{ poste.set(n,ok); setTimeout(()=>{ if(poste.delete(n)) ok(0); },15000); }); H.poste(n,ad.e,JSON.stringify(h),corps); return rep; }
  const stop=new AbortController(), t=setTimeout(()=>stop.abort(),15000); try{ const q=await fetch(window.RELAIS_ESSAI||RELAIS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:ad.e,h,c:corps}),signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer'}); return q.ok?(await q.json()).c||0:0; }catch(_){ return 0; }finally{ clearTimeout(t); } };
// chez lui, est-ce l'heure de jouer ? (son heure à lui, pas la nôtre)
const nuit=ad=>{ const d=new Date(Date.now()-(ad.z??new Date().getTimezoneOffset())*60e3).getUTCHours(), [a,b]=ad.h||[LEVER,COUCHER]; return d<a||d>=b; };
// rend 'ok', 'tot' (on vient de l'appeler), 'trop' (assez pour aujourd'hui), 'nuit', 'sans' (pas d'adresse) ou 'rate'
AP.appelle=async id=>{ const ad=AM.adresseDe(id), m=AM.moi; if(!ad||!m||!AP.peut()) return 'sans'; const t=Date.now(), j=new Date().toDateString(); K.t=K.t||{}; if(K.j!==j){ K.j=j; K.n=0; } if(nuit(ad)) return 'nuit'; if(t-(K.t[id]||0)<UN_AMI) return 'tot'; if(K.n>=PAR_JOUR) return 'trop';
  K.t[id]=t; K.n++; garde(); try{ const c2=await envoie(ad,{k:'inv',i:AM.monId(),n:m.nom,t},'900'); if(c2>=200&&c2<300){ attente[id]=Date.now(); return 'ok'; } if(c2===404||c2===410) AM.oublieAdresse(id); delete K.t[id]; K.n--; garde(); return 'rate'; }catch(e){ console.warn('appel : '+e.message); return 'rate'; } };
// prévenir Sylvain qu'un parent lui écrit (installe.js) : juste le genre de message, ni prénom ni texte
AP.previens=async(ad,genre)=>{ if(!AP.peut()||!ad||!/^https:\/\//.test(ad.e||'')||!ad.p||!ad.a||!ad.v||!ad.d) return 0; const j=new Date().toDateString(); if(K.sj!==j){ K.sj=j; K.sn=0; } if(K.sn>=12) return 0; K.sn++; garde();
  try{ return await envoie(ad,{k:'syl',g:genre,t:Date.now()},'172800'); }catch(e){ console.warn('prévenir : '+e.message); return 0; } };
// l'ami qu'on vient d'appeler ouvre son jeu : on l'invite tout de suite, sans rien toucher (une seule fois)
let attente={}; AP.attendu=id=>Date.now()-(attente[id]||0)<15*60e3; AP.venu=id=>{ delete attente[id]; };
AP.DIT={ok:'Ça sonne là-bas !',tot:'Attends un peu',trop:'Assez pour aujourd’hui',nuit:'C’est l’heure du dodo',sans:'Son jeu est fermé',rate:'Ça ne passe pas'};

// ---------- la ligne chez les grands ----------
(J.lignesGrands=J.lignesGrands||[]).push({si:()=>AP.possible(),fait:()=>AP.aPoser()?{t:'Prévenir d’un appel',s2:'D’abord, pose le jeu sur l’écran d’accueil',ic:'i_cloche',go:()=>J.son.non()}:{t:'Prévenir d’un appel',s2:etat.actif&&!etat.permis?'Bloqué dans les réglages du téléphone':H&&etat.actif&&!etat.adresse?(etat.erreur?'Google dit : '+etat.erreur:'En attente de Google…'):'Quand un ami veut jouer, jeu fermé',ic:'i_cloche',oui:()=>AP.actif(),go:()=>{ AP.active(!AP.actif()); J.son.tic(); }},ic:'i_cloche'});
})();
