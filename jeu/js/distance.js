'use strict';
/* Jouer de loin : les amies ajoutées une fois restent dans la liste, on voit qui est là, on s'invite, et on joue d'une maison à l'autre.
   Aucun compte et aucun serveur à nous. Ce que l'hôte et les joueurs se disent est le même que dans la même maison (reseau.js) : seule la route change. */
(()=>{
/* 1. Le rendez-vous : trois boîtes aux lettres publiques (MQTT sur WebSocket) ouvertes en même temps ; une seule qui marche suffit. Tout ce qu'on y dépose est chiffré (AES).
      Mon code de 12 chiffres donne l'adresse et la clé de MA boîte : elle ne sert qu'à recevoir les demandes d'amitié.
      Chaque amitié a ensuite son propre secret (32 octets au hasard), donc sa propre adresse, que personne d'autre ne connaît.
   2. La route d'une partie : elle commence tout de suite par la boîte aux lettres, puis passe en direct d'un appareil à l'autre dès que c'est possible (WebRTC),
      et revient par la boîte si le direct se coupe. Le jeu ne voit rien : les messages sont numérotés, confirmés, et redits s'il en manque un.
   Entre amies (k) : la (je suis là) · bye · inv (viens !) · non · pris (je joue déjà) · stop (invitation annulée) · retire
   Pour entrer : toc (je peux ?) → oui, fini (plus de salle) · offre, reponse, ice (chercher la route directe) · r (des messages de la partie) · adieu */
const Q=new URLSearchParams(location.search), ici=()=>performance.now(), LOCAL=/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname), PC=window.RTCPeerConnection||window.webkitRTCPeerConnection;
const D=J.distance={ V:1, salle:null, chez:null, raison:'', trace:[] }, AM=J.amies={ moi:null, liste:[], attente:[], reseau:'ferme', MAX:12, sur:null };
const note=(...m)=>{ D.trace.push(Math.round(ici())+' '+m.join(' ')); if(D.trace.length>200) D.trace.shift(); };
const outils=()=>!!(window.WebSocket&&window.crypto&&crypto.subtle&&window.TextEncoder); // absents des pages http d'un autre appareil : là, on est déjà dans la même maison
AM.possible=()=>outils()&&!Q.has('salle')&&(!!window.Hote||Q.has('loin')||document.documentElement.hasAttribute('data-loin'));

// ---------- octets et clés ----------
const alea=n=>crypto.getRandomValues(new Uint8Array(n)), hexa=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join(''), oct=t=>new TextEncoder().encode(t), b64=u=>btoa(String.fromCharCode(...u)), deB64=t=>Uint8Array.from(atob(t),z=>z.charCodeAt(0)), sha=async(...L)=>{ const n=L.reduce((a,b)=>a+b.length,0), u=new Uint8Array(n); let i=0; for(const b of L){ u.set(b,i); i+=b.length; } return new Uint8Array(await crypto.subtle.digest('SHA-256',u)); };
const aes=u=>crypto.subtle.importKey('raw',u,'AES-GCM',false,['encrypt','decrypt']);
// le code tapé par les parents est court : on le rend très long à essayer au hasard (600 000 tours), une seule fois, puis on garde le résultat
const mouture=async code=>{ const k=await crypto.subtle.importKey('raw',oct('ellana '+code),'PBKDF2',false,['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:oct('le jardin, de loin'),iterations:600000},k,384)); };
const boiteDe=async p=>({sujet:'jdl1/'+hexa(p.slice(0,16)),cle:await aes(p.slice(16))}), boitePaire=async(s,r)=>{ const S=deB64(s), h=hexa((await sha(S,oct('lieu'))).slice(0,16)); return {ici:`jdl1/${h}/${r}`,la:`jdl1/${h}/${1-r}`,cle:await aes(await sha(S,oct('cle')))}; };
const chiffre=async(cle,o)=>{ const iv=alea(12), c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},cle,oct(typeof o==='string'?o:JSON.stringify(o)))), r=new Uint8Array(12+c.length); r.set(iv); r.set(c,12); return r; };
const dechiffre=async(cle,u)=>{ try{ return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},cle,u.slice(12)))); }catch(_){ return null; } };
const cleCode=c=>[...c].reduce((s,v,i)=>{ v=+v; if(i%2===0){ v*=2; if(v>9) v-=9; } return s+v; },0)%10; AM.verifie=c=>/^\d{12}$/.test(c)&&cleCode(c)===0; // le 12e chiffre attrape les fautes de frappe
const nouveauCode=()=>{ let c=''; while(c.length<11){ const v=alea(1)[0]; if(v<250&&(c||v%10)) c+=v%10; } return c+(10-cleCode(c+'0'))%10; };

// ---------- les boîtes aux lettres publiques : le strict nécessaire de MQTT 3.1.1 ----------
// n : combien de messages par seconde la boîte accepte sans en perdre (mesuré)
const RDV=LOCAL&&Q.get('rdv')?Q.get('rdv').split(',').map(u=>({u,n:20})):[{u:'wss://broker.hivemq.com:8884/mqtt',n:20},{u:'wss://test.mosquitto.org:8081/mqtt',n:20},{u:'wss://broker.emqx.io:8084/mqtt',n:8}], MOI=hexa(alea(5));
const RV={ B:[], S:new Map(), t0:0, prets:()=>RV.B.filter(b=>b.pret), meilleure(sujet){ const S=RV.S.get(sujet), t=ici(), L=RV.prets(), P=S?L.filter(b=>t-(S.par.get(b)||-1e9)<45000):[]; return P.find(b=>b.n>=12)||P[0]||L[0]||null; }, // une boîte est bonne pour nous deux si j'y ai reçu quelque chose d'elle il y a peu
  ouvre(){ if(RV.B.length) return; RV.t0=ici(); RV.B=RDV.map(boite); }, ferme(){ for(const b of RV.B) b.fin(); RV.B=[]; }, reveille(){ for(const b of RV.B) b.verifie(); },
  ecoute(sujet,cle,recoit){ if(RV.S.has(sujet)) return; RV.S.set(sujet,{cle,recoit,par:new Map()}); for(const b of RV.B) b.abonne([sujet]); }, oublie(sujet){ if(!RV.S.delete(sujet)) return; for(const b of RV.B) b.desabonne(sujet); },
  // sur toutes les boîtes à la fois, ou sur une seule (q)
  async envoie(sujet,cle,o,q){ const u=await chiffre(cle,{...o,e:MOI,m:hexa(alea(5))}); return RV.poste(sujet,u,q); }, poste(sujet,u,q){ let n=0; for(const b of q?[q]:RV.B) if(b.poste(sujet,u)) n++; return n; } };
let vus=new Set(), vieux=new Set(); const dejaVu=m=>{ if(vus.has(m)||vieux.has(m)) return true; vus.add(m); if(vus.size>400){ vieux=vus; vus=new Set(); } return false; };
function boite({u:url,n}){ let w=null, reste=new Uint8Array(0), lie=false, mort=false, essais=0, attente=null, num=0, vu=0, demande=0;
  const texte=t=>{ const b=oct(t); return [b.length>>8,b.length&255,...b]; }, dit=(genre,corps)=>{ const l=[]; let k=corps.length; do{ let o=k%128; k=Math.floor(k/128); if(k) o|=128; l.push(o); }while(k); const r=new Uint8Array(1+l.length+corps.length); r[0]=genre; r.set(l,1); r.set(corps,1+l.length); try{ w.send(r); return true; }catch(_){ return false; } };
  const numero=()=>{ num=num%65535+1; return [num>>8,num&255]; }, retente=()=>{ if(!mort){ clearTimeout(attente); attente=setTimeout(ouvre,Math.min(D.salle||D.chez?2500:20000,600*2**essais++)); } };
  const b={ url, n, pret:false, abonne(L){ if(lie&&L.length) dit(0x82,[...numero(),...L.flatMap(t=>[...texte(t),0])]); }, desabonne(t){ if(lie) dit(0xA2,[...numero(),...texte(t)]); },
    poste(sujet,u){ if(!b.pret||w.bufferedAmount>300000) return false; const s=oct(sujet), c=new Uint8Array(2+s.length+u.length); c[0]=s.length>>8; c[1]=s.length&255; c.set(s,2); c.set(u,2+s.length); return dit(0x30,c); },
    // la ligne est-elle encore vivante ? on demande, et sans réponse on la refait
    verifie(){ if(!w){ essais=0; clearTimeout(attente); ouvre(); } else if(lie&&!demande){ demande=ici(); dit(0xC0,[]); } }, tic(t){ if(w&&(demande&&t-demande>4000||!lie&&t-vu>9000)){ const s=w; w=null; b.pret=lie=false; demande=0; try{ s.close(); }catch(_){ } retente(); } else if(lie&&!demande&&t-vu>22000) b.verifie(); },
    fin(){ mort=true; clearTimeout(attente); const s=w; w=null; b.pret=lie=false; if(s) try{ if(s.readyState===1) s.send(new Uint8Array([0xE0,0])); s.close(); }catch(_){ } } };
  const pret=()=>{ if(b.pret) return; b.pret=true; essais=0; note('boîte',url); bonjour(); };
  const lis=()=>{ for(;;){ let k=0,m=1,i=1,o; do{ if(i>=reste.length) return; o=reste[i++]; k+=(o&127)*m; m*=128; }while(o&128); if(reste.length<i+k) return; const g=reste[0]>>4, c=reste.slice(i,i+k); reste=reste.slice(i+k);
    if(g===2){ if(c[1]){ note('refus',url,c[1]); w.close(); return; } lie=true; if(RV.S.size) b.abonne([...RV.S.keys()]); else pret(); } else if(g===9) pret(); else if(g===3){ const l=c[0]<<8|c[1], S=RV.S.get(new TextDecoder().decode(c.subarray(2,2+l))); if(S) dechiffre(S.cle,c.slice(2+l)).then(m=>{ if(!m||m.e===MOI) return; S.par.set(b,ici()); if(!dejaVu(m.m)) S.recoit(m); }).catch(e=>note('reçu',e.message)); } } };
  function ouvre(){ if(mort) return; let s; try{ s=w=new WebSocket(url,'mqtt'); }catch(_){ retente(); return; } vu=ici(); demande=0; s.binaryType='arraybuffer'; reste=new Uint8Array(0); s.onerror=()=>{}; s.onopen=()=>{ if(w===s) dit(0x10,[...texte('MQTT'),4,2,0,60,...texte('jdl'+hexa(alea(9)))]); };
    s.onmessage=e=>{ if(w!==s) return; vu=ici(); demande=0; const a=new Uint8Array(e.data); if(reste.length){ const z=new Uint8Array(reste.length+a.length); z.set(reste); z.set(a,reste.length); reste=z; } else reste=a; lis(); }; s.onclose=()=>{ if(w!==s) return; w=null; b.pret=lie=false; retente(); }; }
  ouvre(); return b; }

// ---------- la route directe : chacun demande « à quoi je ressemble, vu d'Internet ? » (STUN), l'écrit à l'autre, et on essaie de se joindre ----------
const SERVEURS=LOCAL&&Q.has('sansstun')?[]:LOCAL&&Q.has('stun')?[{urls:Q.get('stun')}]:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}], SANS_DIRECT=!PC||LOCAL&&Q.get('direct')==='0';
const directe=q=>{ const p=new PC({iceServers:SERVEURS,bundlePolicy:'max-bundle'}), z={p,sur:null,vite:null,ouvert:0,vu:0,ecart:400,mort:false}; let lot=[], horloge=null, partie=false, distante=false, tot=[]; const vide=()=>{ horloge=null; if(partie&&lot.length){ const c=lot; lot=[]; q.ice(c); } };
  const canal=(c,nom)=>{ z[nom]=c; if(nom==='sur'){ c.onopen=()=>{ if(z.mort) return; z.ouvert=z.vu=ici(); q.ouvert(z); }; c.onclose=()=>z.fin(); } c.onmessage=e=>{ if(z.mort) return; const t=ici(); z.ecart+=(Math.min(1000,t-z.vu)-z.ecart)*.1; z.vu=t; let l; try{ l=JSON.parse(e.data); }catch(_){ return; } q.recu(l); }; };
  p.onicecandidate=e=>{ if(!e.candidate||!e.candidate.candidate) return; const c=e.candidate.candidate.split(' '); note('route',c[7],c[2],/:/.test(c[4])?'v6':/local$/.test(c[4])?'cachée':'v4',c[5]); lot.push(e.candidate.toJSON?e.candidate.toJSON():e.candidate); if(!horloge) horloge=setTimeout(vide,250); }; p.onconnectionstatechange=()=>{ if(p.connectionState==='failed'||p.connectionState==='closed') z.fin(); }; p.ondatachannel=e=>canal(e.channel,e.channel.label);
  z.appelle=()=>{ canal(p.createDataChannel('sur',{ordered:true}),'sur'); canal(p.createDataChannel('vite',{ordered:false,maxRetransmits:0}),'vite'); };
  // les premières routes trouvées partent avec la lettre ; les suivantes arriveront après
  z.lettre=async d=>{ await p.setLocalDescription(d); await new Promise(r=>{ if(p.iceGatheringState==='complete') return r(); p.addEventListener('icegatheringstatechange',()=>{ if(p.iceGatheringState==='complete') r(); }); setTimeout(r,700); }); lot=[]; partie=true; return p.localDescription.sdp; };
  z.recue=async d=>{ await p.setRemoteDescription(d); distante=true; for(const c of tot.splice(0)) p.addIceCandidate(c).catch(()=>{}); }; z.route=L=>{ for(const c of L||[]) if(distante) p.addIceCandidate(c).catch(()=>{}); else tot.push(c); };
  z.dit=(t,perissable)=>{ if(z.mort||!z.sur||z.sur.readyState!=='open') return false; const c=perissable&&z.vite&&z.vite.readyState==='open'?z.vite:z.sur; if(perissable&&c.bufferedAmount>30000) return true; try{ c.send(t); return true; }catch(_){ return false; } };
  z.fin=()=>{ if(z.mort) return; z.mort=true; clearTimeout(horloge); try{ p.close(); }catch(_){ } q.ferme(z); }; return z; };

// ---------- un lien avec une amie : deux routes possibles, une seule conversation ----------
// Chaque message sûr porte un numéro ; l'autre confirme le dernier reçu dans l'ordre ; sans nouvelle, on redit. Les images de la partie (périssables) ne sont jamais redites.
const LIENS=new Set(); D.liens=()=>[...LIENS];
const lien=(f,j,appelant,q)=>{ const z={f,j,id:0,direct:null,mort:false,route:'boîte',essais:0,tEssai:0,boite:null,octets:0}; let nE=0, nR=0, A=[], tot=new Map(), lot=[], etat=null, conf=false, parti=0, reveil=null, candidat=null, lettre='', numero=0, repondu=false, tLettre=0;
  const parBoite=()=>!(z.direct&&!z.direct.mort), rythme=()=>Math.max(70,1000/((z.boite&&z.boite.n)||8))*Math.max(1,[...LIENS].filter(l=>!l.direct).length);
  const vide=tous=>{ clearTimeout(reveil); reveil=null; if(z.mort) return; const l=[]; if(conf){ l.push(`[-1,${nR}]`); conf=false; } l.push(...lot); lot=[]; if(etat!==null){ l.push(`[0,${etat}]`); etat=null; } if(!l.length) return; const t=l.join(); parti=ici(); z.octets+=t.length; z.boite=RV.meilleure(f.K.ici); const b=tous?null:z.boite; chiffre(f.K.cle,`{"k":"r","e":"${MOI}","m":"${hexa(alea(5))}","j":"${j}","x":${z.perdu?1:0},"l":[${t}]}`).then(u=>RV.poste(f.K.la,u,b)); };
  const bientot=()=>{ if(reveil) return; const d=parti+rythme()-ici(); if(d<=1) vide(); else reveil=setTimeout(vide,d); };
  // d : le message déjà en texte
  z.dit=(d,perissable)=>{ if(z.mort) return; if(perissable){ if(parBoite()){ etat=d; bientot(); } else if(!z.direct.dit(`[[0,${d}]]`,true)) z.direct.fin(); return; } const m=`[${++nE},${d}]`; A.push({n:nE,m,t:ici(),r:0}); if(parBoite()){ lot.push(m); bientot(); } else if(!z.direct.dit(`[${conf?`[-1,${nR}],`:''}${m}]`)) z.direct.fin(); else conf=false; };
  z.recu=l=>{ if(z.mort) return; z.vu=ici(); for(const m of l){ const n=m[0]; if(n===0) q.recoit(m[1]); else if(n===-1){ while(A.length&&A[0].n<=m[1]) A.shift(); } else { conf=true; if(n===nR+1){ nR=n; q.recoit(m[1]); while(tot.has(nR+1)){ const d=tot.get(++nR); tot.delete(nR); q.recoit(d); } } else if(n>nR&&tot.size<300) tot.set(n,m[1]); } if(z.mort) return; } };
  z.tic=t=>{ if(conf&&t-parti>90){ if(parBoite()) bientot(); else { z.direct.dit(`[[-1,${nR}]]`); conf=false; parti=t; } } const attend=parBoite()?900:1600, vieux2=A.filter(a=>t-a.t>attend*(1+a.r*.6)).slice(0,24); if(vieux2.length){ for(const a of vieux2){ a.t=t; a.r++; } if(parBoite()){ lot.push(...vieux2.map(a=>a.m)); vide(true); } else z.direct.dit(`[${vieux2.map(a=>a.m).join()}]`); }
    // plus rien par la route directe alors qu'il en arrivait sans arrêt : on repasse par la boîte
    if(z.direct&&t-z.direct.vu>clamp(z.direct.ecart*16,1300,3000)) z.direct.fin(); if(appelant&&!SANS_DIRECT&&!z.direct&&t>z.tEssai) essaie().catch(e=>note('essai',e.message)); if(appelant&&candidat&&lettre&&!repondu&&t-tLettre>2500){ tLettre=t; ecris({k:'offre',n:numero,s:lettre}); } };
  const ecris=o=>RV.envoie(f.K.la,f.K.cle,{...o,j}), prises=n=>({ ice:c=>ecris({k:'ice',n,c}), recu:l=>z.recu(l), ouvert(d){ if(z.mort){ d.fin(); return; } if(z.direct&&z.direct!==d) z.direct.fin(); z.direct=d; z.perdu=false; z.route='direct'; note('direct',Math.round(ici()-z.tEssai0)); if(candidat===d) candidat=null; const l=A.map(a=>a.m); lot=[]; if(l.length) d.dit(`[${l.join()}]`); if(appelant) z.essais=0; }, ferme(d){ if(candidat===d) candidat=null; if(z.direct===d){ z.direct=null; z.perdu=true; z.route='boîte'; note('direct perdu'); if(appelant) z.tEssai=Math.min(z.tEssai,ici()+800); for(const a of A){ a.t=ici(); lot.push(a.m); } bientot(); } } });
  // celle qui arrive propose, l'hôte répond ; trois essais rapprochés, puis de temps en temps : la partie continue par la boîte pendant ce temps
  const essaie=async()=>{ const n=numero=++z.nEssai; z.tEssai0=ici(); z.essais++; z.tEssai=ici()+(z.essais<3?11000:z.essais<6?40000:180000); if(candidat) candidat.fin(); lettre=''; repondu=false; const d=candidat=directe(prises(n)); d.appelle(); const s=await d.lettre(await d.p.createOffer()); if(candidat===d){ lettre=s; tLettre=0; } }; z.nEssai=0;
  z.signal=async m=>{ if(z.mort||SANS_DIRECT) return; if(m.k==='offre'&&!appelant){ if(m.n===numero){ if(lettre) ecris({k:'reponse',n:numero,s:lettre}); return; } if(m.n<numero) return; numero=m.n; lettre=''; z.tEssai0=ici(); if(candidat) candidat.fin(); const d=candidat=directe(prises(m.n)); await d.recue({type:'offer',sdp:m.s}); const s=await d.lettre(await d.p.createAnswer()); if(numero===m.n){ lettre=s; ecris({k:'reponse',n:numero,s}); } }
    else if(m.k==='reponse'&&appelant&&candidat&&m.n===numero&&!repondu){ repondu=true; await candidat.recue({type:'answer',sdp:m.s}); } else if(m.k==='ice'&&candidat&&m.n===numero) candidat.route(m.c); };
  z.parBoite=m=>{ if(m.x&&z.direct&&ici()-z.direct.ouvert>3000) z.direct.fin(); z.recu(m.l); };
  z.fin=(poli=true)=>{ if(z.mort) return; if(poli) ecris({k:'adieu',s:D.salle||''}); z.mort=true; clearTimeout(reveil); LIENS.delete(z); if(candidat){ const d=candidat; candidat=null; d.fin(); } if(z.direct){ const d=z.direct; z.direct=null; if(poli) setTimeout(()=>d.fin(),250); else d.fin(); } q.ferme(z); }; z.vu=ici(); LIENS.add(z); return z; };
// par où passe la partie, et en combien de temps (pour les essais, et le petit voyant du salon)
D.chemin=async z=>{ if(!z||!z.direct) return {par:'boîte',boite:z&&z.boite&&z.boite.url}; try{ const S=await z.direct.p.getStats(); let r=null; S.forEach(s=>{ if(s.type==='candidate-pair'&&(s.nominated||s.selected)&&s.state==='succeeded'){ const a=S.get(s.localCandidateId), b=S.get(s.remoteCandidateId); r={par:'direct',ici:a&&a.candidateType,la:b&&b.candidateType,ms:Math.round((s.currentRoundTripTime||0)*1000)}; } }); return r||{par:'direct'}; }catch(_){ return {par:'direct'}; } };

// ---------- mes amies : gardées dans l'appareil (et dans la copie de l'application, comme la partie) ----------
const CLE2='ellana-amies', F=new Map(); let tCarte=0, carte=null, dem=[], maBoite=null, pretes=false; // carte : { id, nom, animal, code, p } ; dem : demandes envoyées { code, p, s }
const garde=()=>{ const t=JSON.stringify({v:1,moi:carte,l:[...F.values()].map(({id,nom,animal,s,r,code})=>({id,nom,animal,s,r,code})),a:dem.map(({code,p,s})=>({code,p,s}))}); try{ localStorage.setItem(CLE2,t); }catch(_){ } try{ if(window.Hote&&Hote.range) Hote.range('amies',t); }catch(_){ } };
const relis=()=>{ let o=null; try{ o=JSON.parse(localStorage.getItem(CLE2)||'null'); }catch(_){ } if(!o||!o.moi) try{ if(window.Hote&&Hote.prends) o=JSON.parse(Hote.prends('amies')||'null')||o; }catch(_){ } return o&&o.v===1?o:null; };
const refais=()=>{ AM.moi=carte?{nom:carte.nom,animal:carte.animal,code:carte.code}:null; AM.liste=[...F.values()].map(f=>({id:f.id,nom:f.nom,animal:f.animal,ligne:!!f.ligne,salle:!!(f.ligne&&f.salle),appel:f.appel||0,ici:!!(D.salle&&[...LIENS].some(l=>l.f===f&&l.id)),vieux:f.v&&f.v<D.V?1:0,neuf:f.v>D.V?1:0})); AM.attente=dem.map(a=>({code:a.code})); }, dis=e=>{ if(AM.sur) try{ AM.sur(e); }catch(x){ console.error('amies : '+(x.stack||x)); } };
const ajouteAmie=async(id,nom,animal,s,r)=>{ let f=F.get(id); if(f&&f.s===s){ f.nom=nom; f.animal=animal; garde(); refais(); return f; } if(f) enleve(f); f={id,nom,animal,s,r,vu:-1e9,ligne:false,salle:'',appel:0,o:0,v:0,te:0}; F.set(id,f); garde(); await branche(f); refais(); return f; };
const branche=async f=>{ f.K=await boitePaire(f.s,f.r); f.bye=await chiffre(f.K.cle,{k:'bye',e:MOI,m:hexa(alea(5))}); if(F.get(f.id)===f) RV.ecoute(f.K.ici,f.K.cle,m=>recuAmie(f,m)); }, enleve=f=>{ F.delete(f.id); if(f.K) RV.oublie(f.K.ici); for(const l of [...LIENS]) if(l.f===f) l.fin(false); };
// dire à une amie que je suis là ; q : je veux une réponse ; o : 0 libre, 1 occupée, 2 dans ma salle ouverte
const occupee=()=>{ const R=J.reseau; return R&&R.role==='joueur'?1:D.salle?(R.places.some(q=>q.i&&!q.id)?2:1):0; }, la=(f,q)=>{ if(!f.K||!carte) return; f.te=ici()+19000+Math.random()*4000; RV.envoie(f.K.la,f.K.cle,{k:'la',q:q?1:0,nom:carte.nom,animal:carte.animal,v:D.V,o:occupee(),s:D.salle&&occupee()===2?D.salle:''}); };
let tBonjour=0; const bonjour=()=>{ tBonjour=ici()+120; }; D.dis=()=>{ for(const f of F.values()) f.te=0; }; // ma situation a changé : tout le monde le saura au prochain battement
async function demarre(){ const o=relis(); if(o&&o.moi){ carte=o.moi; dem=(o.a||[]).slice(0,AM.MAX); for(const f of o.l||[]) F.set(f.id,{...f,vu:-1e9,ligne:false,salle:'',appel:0,o:0,v:0,te:0}); refais(); }
  if(!outils()) return; for(const f of [...F.values()]) await branche(f); if(carte) await maPorte(); pretes=true; }
const maPorte=async()=>{ if(maBoite||!carte) return; if(!carte.p){ const c=carte.code, p=b64(await mouture(c)); if(!carte||carte.code!==c) return; carte.p=p; garde(); } const b=await boiteDe(deB64(carte.p)); if(maBoite) return; maBoite=b; RV.ecoute(b.sujet+'/h',b.cle,recuPorte); };

// ---------- devenir amies ----------
AM.cree=(nom,animal)=>{ nom=String(nom).trim().slice(0,14); if(!nom) return; const neuve=!carte; carte={...(carte||{id:hexa(alea(8)),code:nouveauCode()}),nom,animal}; garde(); refais(); if(neuve) maPorte().catch(e=>note('porte',e.message)); D.dis(); };
AM.ajoute=code=>{ if(!AM.verifie(code)) return 'mauvais'; if(!carte) return 'mauvais'; if(code===carte.code) return 'moi'; if(dem.some(a=>a.code===code)||[...F.values()].some(f=>f.code===code)) return 'deja'; if(F.size+dem.length>=AM.MAX) return 'plein'; const a={code,p:'',s:b64(alea(32)),te:0}; dem.push(a); garde(); refais(); prepare(a); return 'ok'; };
const prepare=async a=>{ if(a.occ||a.K) return; a.occ=1; try{ if(!a.p){ a.p=b64(await mouture(a.code)); garde(); } a.K=await boiteDe(deB64(a.p)); if(dem.includes(a)){ RV.ecoute(a.K.sujet+'/j',a.K.cle,m=>recuReponse(a,m)); tCarte=ici()+300; } }catch(e){ note('prepare',e.message); } a.occ=0; }, oublieDem=a=>{ dem=dem.filter(z=>z!==a); if(a.K) RV.oublie(a.K.sujet+'/j'); garde(); refais(); };
// les parents envoient le code par message, avec l'adresse où trouver le jeu ; sinon il est copié
const PAGE='https://sth8313.github.io/', enTrois=c=>c.replace(/(\d{4})(?=\d)/g,'$1 '); AM.peutPartager=()=>!!carte&&!!(window.Hote&&Hote.partage||navigator.share||navigator.clipboard);
AM.partage=()=>{ if(!carte) return; const t=`Pour jouer avec ${carte.nom} :\n1. Installe le jeu : ${PAGE}\n2. Ouvre-le, va dans « Ensemble » puis « Mes amies ».\n3. Tape ce code : ${enTrois(carte.code)}`; try{ if(window.Hote&&Hote.partage) Hote.partage(t); else if(navigator.share) navigator.share({text:t}).catch(()=>{}); else navigator.clipboard.writeText(t).catch(()=>{}); }catch(_){ } };
// iPhone : le jeu ouvert dans Safari et le même posé sur l'écran d'accueil n'ont pas la même mémoire ; autant préparer sa carte au bon endroit
AM.conseil=()=>!LOCAL&&document.documentElement.hasAttribute('data-loin')&&/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone;
AM.annule=code=>{ const a=dem.find(z=>z.code===code); if(a) oublieDem(a); };
AM.retire=id=>{ const f=F.get(id); if(!f) return; if(f.K) RV.envoie(f.K.la,f.K.cle,{k:'retire'}); enleve(f); garde(); refais(); };
// à ma porte : quelqu'un connaît mon code et demande à être mon amie
const portes=new Map(); async function recuPorte(m){ if(m.k!=='dem'||!m.id||m.id===carte.id||!m.s) return; const rep=ok=>RV.envoie(maBoite.sujet+'/j',maBoite.cle,{k:ok?'ok':'refus',a:m.id,id:carte.id,nom:carte.nom,animal:carte.animal}); const f=F.get(m.id); if(f&&f.s===m.s){ rep(true); return; }
  const moi2=dem.find(a=>a.code===m.c); if(moi2){ if(m.id<carte.id){ oublieDem(moi2); await ajouteAmie(m.id,m.nom,m.animal,m.s,0); rep(true); dis({k:'nouvelle',id:m.id,nom:m.nom,animal:m.animal}); } return; } // les deux familles ont tapé le code de l'autre : une seule des deux demandes compte
  const d=portes.get(m.id); if(d){ d.m=m; if(d.non&&ici()-d.non<120000) rep(false); return; } if(F.size>=AM.MAX){ rep(false); return; } portes.set(m.id,{m,rep}); dis({k:'demande',id:m.id,nom:m.nom,animal:m.animal}); }
AM.accepte=async(id,oui)=>{ const d=portes.get(id); if(!d) return; if(!oui){ d.non=ici(); RV.envoie(maBoite.sujet+'/j',maBoite.cle,{k:'refus',a:id}); setTimeout(()=>portes.delete(id),120000); return; } portes.delete(id); if(F.size>=AM.MAX) return; const m=d.m; await ajouteAmie(id,m.nom,m.animal,m.s,0); d.rep(true); dis({k:'nouvelle',id,nom:m.nom,animal:m.animal}); };
async function recuReponse(a,m){ if(!carte||m.a!==carte.id||!dem.includes(a)) return; if(m.k==='refus'){ oublieDem(a); dis({k:'refus',code:a.code}); return; } if(m.k!=='ok') return; oublieDem(a); const f=await ajouteAmie(m.id,m.nom,m.animal,a.s,1); f.code=a.code; garde(); dis({k:'nouvelle',id:m.id,nom:m.nom,animal:m.animal}); la(f,true); }

// ---------- être là, inviter, venir ----------
AM.invite=id=>{ const f=F.get(id); if(!f||!f.ligne||J.trans) return; f.appel=1; f.tA=ici(); f.tI=0; f.nI=hexa(alea(3)); refais(); if(J.ecran!==J.ecrans.salon||!D.salle) J.aller('salon',{loin:1}); };
AM.rejoint=id=>{ const f=F.get(id); if(f&&f.salle) D.va(id,f.salle); };
AM.repond=(id,oui)=>{ const f=F.get(id); if(!f||!f.inv) return; const [s,i]=f.inv.split('.'); f.inv=''; if(oui) D.va(id,s); else { f.refus=s+'.'+i; RV.envoie(f.K.la,f.K.cle,{k:'non',i}); } };
const parametres=()=>{ const u=new URLSearchParams(LOCAL?location.search:''); for(const k of ['chez','s']) u.delete(k); return u; }, vaA=u=>{ const t=u.toString(); location.replace(location.pathname+(t?'?'+t:'')); };
D.va=(id,s)=>{ if(D.part) return; D.part=1; const u=parametres(); u.set('chez',id); u.set('s',s); J.quitte(()=>vaA(u)); }; D.rentre=()=>{ if(D.part) return; D.part=1; for(const l of [...LIENS]) l.fin(); J.quitte(()=>vaA(parametres())); };
function recuAmie(f,m){ const t=ici(), avant=f.ligne; if(m.k==='bye'){ if(f.e===m.e||!f.e){ f.vu=-1e9; f.tBye=t; f.salle=''; if(f.inv){ f.inv=''; dis({k:'stop',id:f.id}); } } return maj(f); } if(m.k==='retire'){ enleve(f); garde(); refais(); return; }
  f.vu=t; f.e=m.e; if(m.k==='la'){ f.o=m.o; f.salle=m.o===2?m.s:''; f.v=m.v; if(m.nom&&(m.nom!==f.nom||m.animal!==f.animal)){ f.nom=String(m.nom).slice(0,14); f.animal=m.animal; garde(); } if(m.q) la(f); }
  else if(m.k==='inv'){ const n=m.s+'.'+m.i, R=J.reseau; if(D.chez&&D.chez.id===f.id) ;
    // nous nous invitons toutes les deux au même moment : une seule se déplace, toujours la même
    else if(D.salle&&f.appel===1&&R.role==='hote'&&!R.places.some(q=>q.i&&q.id)){ if(carte.id>f.id&&!J.trans){ R.ferme(); D.va(f.id,m.s); } } else if(occupee()) RV.envoie(f.K.la,f.K.cle,{k:'pris',i:m.i}); else if(f.inv===n) f.tInv=t; else if(f.refus!==n){ f.inv=n; f.tInv=t; dis({k:'invite',id:f.id,nom:f.nom,animal:f.animal}); } }
  else if(m.k==='stop'){ if(f.inv){ f.inv=''; dis({k:'stop',id:f.id}); } } else if((m.k==='non'||m.k==='pris')&&f.appel===1&&m.i===f.nI){ f.appel=m.k==='non'?2:3; f.tA=t; dis({k:m.k,id:f.id}); }
  else if(m.k==='toc') toc(f,m); else if(D.chez&&D.chez.f===f&&D.chez.recu) D.chez.recu(m); else { const l=[...LIENS].find(z=>z.f===f&&z.j===m.j); if(l){ if(m.k==='r') l.parBoite(m); else if(m.k==='adieu') l.fin(false); else l.signal(m).catch(e=>note('signal',e.message)); } else if(m.k==='r') RV.envoie(f.K.la,f.K.cle,{k:'fini',j:m.j,s:D.salle||''}); }
  maj(f,avant); }
const maj=(f,avant=f.ligne)=>{ f.ligne=ici()-f.vu<52000; if(!f.ligne) f.salle=''; if(f.ligne&&!avant&&!f.tu&&!D.chez&&ici()-(f.tBye||-1e9)>25000) dis({k:'arrive',id:f.id,nom:f.nom,animal:f.animal}); if(f.ligne!==avant) f.tu=false; refais(); };

// ---------- chez l'hôte : une salle, où les amies entrent par leur lien ----------
let suiv=9; D.ouvre=()=>{ if(D.salle||!AM.possible()) return; let s=''; try{ s=sessionStorage.getItem('ellana-loin')||''; }catch(_){ } D.salle=s||hexa(alea(6)); try{ sessionStorage.setItem('ellana-loin',D.salle); }catch(_){ } D.dis(); };
D.ferme=()=>{ const s=D.salle; if(!s) return; D.salle=null; try{ sessionStorage.removeItem('ellana-loin'); }catch(_){ } for(const f of F.values()) if(f.appel===1){ f.appel=0; if(f.K) RV.envoie(f.K.la,f.K.cle,{k:'stop'}); } D.dis(); refais(); const L=[...LIENS]; setTimeout(()=>{ for(const l of L) l.fin(); refais(); },450); }; // le temps que l'au revoir arrive
function toc(f,m){ const rep=o=>RV.envoie(f.K.la,f.K.cle,{...o,j:m.j,v:D.V}); if(!D.salle||m.s!==D.salle||J.reseau.role!=='hote'){ rep({k:'fini'}); return; } if(m.v!==D.V){ rep({k:'oui'}); return; } let l=[...LIENS].find(z=>z.f===f); if(l&&l.j!==m.j){ l.fin(false); l=null; }
  if(!l){ const id=++suiv; l=lien(f,m.j,false,{ recoit:d=>J.reseau.recuHote({t:'m',id,d}), ferme(){ note('sort',id); if(D.salle) J.reseau.recuHote({t:'sort',id}); refais(); } }); l.id=id; f.appel=0; note('entre',id); refais(); } rep({k:'oui'}); }
// ce que l'hôte dit à sa salle : la part des amies lointaines (numéros à partir de 10). Rend vrai si le message n'était que pour l'une d'elles.
D.hote=o=>{ if(!LIENS.size&&o.t!=='ferme') return o.id>9; if(o.t==='a'){ if(!o.id||o.id>9){ let t=null; for(const l of LIENS) if(!o.id||l.id===o.id) l.dit(t=t||JSON.stringify(o.d),o.p); } } else if(o.t==='vire'){ const l=[...LIENS].find(z=>z.id===o.id); if(l) setTimeout(()=>l.fin(),200); } else if(o.t==='ferme') D.ferme(); return o.id>9; };

// ---------- chez celle qui arrive : un objet qui se comporte comme une WebSocket ----------
if(Q.has('chez')&&outils()) D.chez={id:Q.get('chez'),s:Q.get('s')||'',f:null,recu:null}; D.nomChez=()=>{ const f=D.chez&&F.get(D.chez.id); return f?f.nom:''; };
D.prise=()=>{ const w={readyState:0,onopen:null,onmessage:null,onclose:null,onerror:null}, j=hexa(alea(5)), t0=ici(), C=D.chez; let z=null, tToc=0, fini=false, vu=0; D.raison=''; const f=()=>C.f=F.get(C.id)||null;
  const fin=(c,raison='')=>{ if(fini) return; fini=true; clearInterval(h); D.raison=raison; w.readyState=3; if(z){ const l=z; z=null; l.fin(); } if(w.onclose) w.onclose({code:c}); };
  w.objet=o=>{ if(z) z.dit(JSON.stringify(o),o.p); }; w.close=()=>fin(1000); C.recu=m=>{ if(fini||m.j!==j) return; vu=1; if(m.k==='oui'){ if(m.v!==D.V){ fin(4004,m.v>D.V?'vieux':'neuf'); return; } if(z) return; z=lien(C.f,j,true,{ recoit:d=>{ if(w.onmessage) w.onmessage({objet:d}); }, ferme(){ if(z){ z=null; fin(1006); } } }); w.lien=z; w.readyState=1; note('entrée'); if(w.onopen) w.onopen(); } else if(m.k==='fini') fin(m.s===C.s?1006:4003); else if(z){ if(m.k==='r') z.parBoite(m); else if(m.k==='adieu'){ const l=z; z=null; l.fin(false); fin(m.s===C.s?1006:4003); } else z.signal(m).catch(e=>note('signal',e.message)); } };
  const h=setInterval(()=>{ if(z) return; const t=ici(); if(!pretes&&t-t0<9000) return; if(!f()||!C.f.K){ fin(4001,'inconnue'); return; } if(!RV.prets().length){ if(t-t0>9000) fin(4005,'internet'); return; } if(t-tToc>1200){ tToc=t; RV.envoie(C.f.K.la,C.f.K.cle,{k:'toc',s:C.s,j,v:D.V}); } if(t-t0>13000) fin(4001,'absente'); },100); return w; };

// ---------- le battement : qui est là, qui n'y est plus ----------
const voulu=()=>AM.possible()&&!!carte&&!document.hidden;
setInterval(()=>{ const t=ici(); if(!voulu()){ AM.reseau='ferme'; return; } RV.ouvre(); for(const b of RV.B) b.tic(t); const n=RV.prets().length, avant=AM.reseau; AM.reseau=n?'pret':navigator.onLine===false||t-RV.t0>8000?'internet':'cherche'; if(n) RV.t0=t; else if(avant==='pret') RV.t0=t; for(const l of LIENS) l.tic(t);
  if(!n){ for(const f of F.values()) if(f.ligne&&t-f.vu>12000&&AM.reseau==='internet'){ f.vu=-1e9; f.tu=true; maj(f,false); } return; } const salut=tBonjour&&t>tBonjour; if(salut) tBonjour=0;
  for(const f of F.values()){ if(!f.K) continue; if(salut) la(f,true); else if(t>f.te) la(f,!f.ligne&&t-f.vu<200000); if(f.ligne&&t-f.vu>52000) maj(f,true); if(f.appel===1){ if(t-f.tA>50000){ f.appel=0; if(D.salle) RV.envoie(f.K.la,f.K.cle,{k:'stop'}); refais(); } else if(D.salle&&t>f.tI){ f.tI=t+2500; RV.envoie(f.K.la,f.K.cle,{k:'inv',s:D.salle,i:f.nI}); } } else if(f.appel>1&&t-f.tA>5000){ f.appel=0; refais(); } if(f.inv&&t-f.tInv>9000){ f.inv=''; dis({k:'stop',id:f.id}); } }
  if(t>tCarte){ tCarte=t+(J.ecran&&J.ecran.nom==='ajout'?3500:15000); for(const a of dem) if(a.K&&carte) RV.envoie(a.K.sujet+'/h',a.K.cle,{k:'dem',id:carte.id,nom:carte.nom,animal:carte.animal,c:carte.code,s:a.s}); else if(!a.K) prepare(a); } },100);
// l'application passe derrière : au revoir tout de suite (le mot est déjà prêt), et bonjour au retour
const aurevoir=()=>{ for(const f of F.values()) if(f.bye&&f.K) RV.poste(f.K.la,f.bye); for(const f of F.values()) if(f.K) chiffre(f.K.cle,{k:'bye',e:MOI,m:hexa(alea(5))}).then(u=>{ f.bye=u; }); };
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(RV.B.length) aurevoir(); } else { RV.t0=ici(); RV.reveille(); bonjour(); } }); window.addEventListener('pagehide',aurevoir); window.addEventListener('online',()=>{ RV.t0=ici(); RV.reveille(); });
D.etat=()=>({boites:RV.B.map(b=>[b.url,b.pret]),sujets:RV.S.size,liens:[...LIENS].map(l=>({id:l.id,amie:l.f.nom,route:l.route,essais:l.nEssai,octets:l.octets})),trace:D.trace.slice(-40)});
demarre().catch(e=>{ note('demarre',e.message); pretes=true; });
})();
