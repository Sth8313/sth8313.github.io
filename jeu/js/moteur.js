'use strict';
/* Le jardin d'Ellana — moteur : affichage, doigts, boutons, animations, sauvegarde.
   Tout est dessiné dans un seul canevas. On travaille en « unités » : 390 de large sur un téléphone. */
const J = { t:0, h:0, L:{w:390,h:844,s:1,k:1,ox:0,oy:0}, ecrans:{}, ecran:null, boutons:[], parts:[], tweens:[], minuteurs:[], doigts:new Map(), trans:null, pause:false };

J.C = { encre:'#4A1B36', framb:'#E9457A', frambF:'#A32857', creme:'#FFF6E0', beurre:'#FFE07A', or:'#FFBE3B', prune:'#8E1F4C', nuit:'#0B3247',
  rose:['#FFA3BF','#E9457A','#A32857'], bleu:['#A8D4FF','#3F8BE6','#2356A8'], jaune:['#FFEBA0','#F5B02E','#B9721A'], vert:['#C6F2A0','#3FA55A','#1F6E42'], menthe:['#8CE3CF','#22AFA6','#0F7C7C'], cremes:['#FFFFFF','#FFF6E0','#DDA377'], gris:['#FFFFFF','#E6DCCB','#B8A88E'] };
J.JOUEURS = [
  { id:'rose',  c:J.C.rose,  toit:'tuiles',     coq:'rose'  },
  { id:'bleu',  c:J.C.bleu,  toit:'champignon', coq:'bleu'  },
  { id:'jaune', c:J.C.jaune, toit:'fraise',     coq:'jaune' },
  { id:'vert',  c:J.C.vert,  toit:'feuille',    coq:'vert'  } ];

// ---------- petites maths ----------
const TAU = Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hasard=(a,b)=>a+Math.random()*(b-a), entier=(a,b)=>Math.floor(hasard(a,b+1)), pioche=a=>a[Math.floor(Math.random()*a.length)], dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const melange=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
J.ease = { lin:t=>t, sort:t=>1-Math.pow(1-t,3), entre:t=>t*t*t, doux:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, dos:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}, ressort:t=>t===0||t===1?t:Math.pow(2,-9*t)*Math.sin((t*8-.75)*TAU/3)+1, rebond:t=>{const n=7.5625,d=2.75; if(t<1/d)return n*t*t; if(t<2/d)return n*(t-=1.5/d)*t+.75; if(t<2.5/d)return n*(t-=2.25/d)*t+.9375; return n*(t-=2.625/d)*t+.984375;} };

// ---------- écran ----------
// Finesse : si l'appareil est trop lent, l'image est dessinée avec un peu moins de points, à partir de l'écran suivant.
// M retient la durée d'une image par écran ; si baisser ne change rien, on remonte et on n'y touche plus.
const flu=J.flu={ q:1, voulu:0, fini:false, vain:0, L:[], M:new Map(), e:null }; try{ const m=JSON.parse(localStorage.getItem('ellana-finesse')||'null'); if(m&&Date.now()-m.t<4*864e5){ flu.q=clamp(+m.q||1,.6,1); flu.fini=!!m.f; } }catch(_){ }
const fluide=brut=>{ if(flu.fini||flu.voulu||J.trans||J.fenetre||!J.ecran||brut<=0||brut>.25) return; if(flu.e!==J.ecran){ flu.e=J.ecran; flu.L=[]; } flu.L.push(brut); if(flu.L.length<140) return; const m=flu.L.sort((a,b)=>a-b)[70], v=flu.M.get(J.ecran); flu.L=[];
  if(v&&v.q>flu.q){ if(m>v.m*.9){ if(++flu.vain>1){ flu.voulu=1; flu.fini=true; } } else { flu.vain=0; flu.M.set(J.ecran,{q:flu.q,m}); } } else flu.M.set(J.ecran,{q:flu.q,m}); if(!flu.voulu&&m>.0245&&flu.q>.65) flu.voulu=flu.q*.8; };
const affine=()=>{ if(!flu.voulu) return; flu.q=flu.voulu; flu.voulu=0; flu.L=[]; try{ localStorage.setItem('ellana-finesse',JSON.stringify({q:flu.q,f:flu.fini?1:0,t:Date.now()})); }catch(_){ } J.mesure(); J.pas(0); };
J.cv = document.getElementById('jeu'); J.x = J.cv.getContext('2d',{alpha:false});
J.mesure = function(){
  const W=Math.max(200,window.innerWidth), H=Math.max(200,window.innerHeight); let s=Math.min(W/390,H/700); let w=W/s, h=H/s; w=Math.min(w,600); h=Math.min(h,960);
  const dpr=Math.min(window.devicePixelRatio||1, W*H>900000?1.6:2.5)*flu.q; J.cv.width=Math.round(W*dpr); J.cv.height=Math.round(H*dpr);
  const k=s*dpr, avant=J.L; J.L={w,h,s,k,dpr,W,H,ox:(W-w*s)/2,oy:(H-h*s)/2,cx:w/2,cy:h/2};
  return !avant.W || Math.abs(avant.k-k)>.01 || Math.abs(avant.w-w)>.5 || Math.abs(avant.h-h)>.5; };

// ---------- images : chaque dessin SVG est transformé une fois en image ----------
J.S = {}; J.modeles = {};
J.modele = (nom,w,h,ax,ay,fn,z=1)=>{ J.modeles[nom]={w,h,ax,ay,fn,z}; };
J.derive = (nom,de,fait)=>{ J.modeles[nom]={de,fait}; }; // image fabriquée à partir d'une autre
let compteurId=0;
J.svgVersImage = (corps,x,y,w,h,k)=>new Promise(ok=>{ const pw=Math.max(1,Math.ceil(w*k)), ph=Math.max(1,Math.ceil(h*k));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${x} ${y} ${w} ${h}">${corps}</svg>`; const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})), im=new Image();
  const fini=()=>{ const c=document.createElement('canvas'); c.width=pw; c.height=ph; try{ c.getContext('2d').drawImage(im,0,0,pw,ph); }catch(e){ console.log('image',e.message); } URL.revokeObjectURL(u); ok(c); };
  im.onload=()=>{ im.decode?im.decode().then(fini,fini):fini(); }; im.onerror=()=>{ console.log('image illisible'); URL.revokeObjectURL(u); ok(null); }; im.src=u; });
J.dessinModele = nom=>{ const m=J.modeles[nom]; if(!m) { console.log('modèle inconnu',nom); return null; } const D=new Defs('q'+(++compteurId)+'_'), b=m.fn(D); return D.out()+b; };
J.charger = async noms=>{ const k=J.L.k, liste=[...new Set(noms)].filter(n=>!J.S[n]||J.S[n].k!==k); let i=0;
  const un=async()=>{ while(i<liste.length){ const n=liste[i++], m=J.modeles[n]; if(m&&m.de){ await J.charger([m.de]); const b=J.S[m.de]; if(b&&b.im){ const im=m.fait(b.im,k*(J.modeles[m.de].z||1)); J.S[n]={im,w:b.w,h:b.h,ax:b.ax,ay:b.ay,k,o:im.width*im.height*4}; } if(J.surCharge) J.surCharge(i/liste.length); continue; } const corps=J.dessinModele(n); if(corps===null) continue; const kk=k*m.z; const im=await J.svgVersImage(corps,-m.ax,-m.ay,m.w,m.h,kk), vieux=J.S[n]; if(vieux&&vieux.im&&vieux.im!==im){ vieux.im.width=1; vieux.im.height=1; } J.S[n]={im,w:m.w,h:m.h,ax:m.ax,ay:m.ay,k,o:im?im.width*im.height*4:0}; if(J.surCharge) J.surCharge(i/liste.length); } };
  await Promise.all([un(),un(),un(),un()]); };
// petite mémoire : au-delà de 60 Mo d'images, on oublie celles qui ne servent pas à l'écran suivant
J.poids = ()=>{ let t=0; for(const n in J.S) t+=J.S[n].o; return t; };
J.allege = garde=>{ if(J.poids()<60e6) return; const g=new Set([...J.communs,...garde]); for(const n of Object.keys(J.S)) if(!g.has(n)){ const q=J.S[n]; if(q.im){ q.im.width=1; q.im.height=1; } delete J.S[n]; } };
J.sp = (nom,x,y,s=1,rot=0,flip=false,a=1,sx=1,sy=1)=>{ const q=J.S[nom], c=J.x; if(!q||!q.im||a<=0) return; const al=c.globalAlpha; if(a<1) c.globalAlpha=al*a;
  if(rot||flip||sx!==1||sy!==1){ c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.scale((flip?-s:s)*sx,s*sy); c.drawImage(q.im,-q.ax,-q.ay,q.w,q.h); c.restore(); }
  else c.drawImage(q.im,x-q.ax*s,y-q.ay*s,q.w*s,q.h*s); if(a<1) c.globalAlpha=al; };
// fonds : un par écran, refaits si la taille change
J.fonds={};
J.fond = async (nom,fn,l=J.L.w,h=J.L.h,v='')=>{ const cle=[J.L.k,l,h,v].join(), f=J.fonds[nom]; if(f&&f.cle===cle) return f; const D=new Defs('f'+(++compteurId)+'_'), b=fn(D,l,h), im=await J.svgVersImage(D.out()+b,0,0,l,h,Math.min(J.L.k,l>700?2:3)), v2=J.fonds[nom]; if(v2&&v2.im){ v2.im.width=1; v2.im.height=1; } return J.fonds[nom]={cle,im,l,h}; };
J.poseFond = (nom,x=0,y=0)=>{ const f=J.fonds[nom]; if(f&&f.im) J.x.drawImage(f.im,x,y,f.l,f.h); };
J.oublieFonds = garde=>{ for(const n of Object.keys(J.fonds)) if(!garde.includes(n)){ const f=J.fonds[n]; if(f.im){ f.im.width=1; f.im.height=1; } delete J.fonds[n]; } };

// ---------- formes et textes ----------
J.rr = (x,y,w,h,r)=>{ const c=J.x; r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
J.boite = (x,y,w,h,r,coul,ombre=5)=>{ const c=J.x; if(ombre){ c.fillStyle='rgba(60,14,46,.22)'; J.rr(x,y+ombre,w,h,r); c.fill(); } c.fillStyle=coul; J.rr(x,y,w,h,r); c.fill(); };
J.rond = (x,y,r,coul)=>{ const c=J.x; c.fillStyle=coul; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); };
J.ellipse = (x,y,rx,ry,coul,rot=0)=>{ const c=J.x; c.fillStyle=coul; c.beginPath(); c.ellipse(x,y,rx,ry,rot,0,TAU); c.fill(); };
J.POLICE = "'Comic Relief','Comic Sans MS','Trebuchet MS',sans-serif";
J.txt = (t,x,y,taille,coul,q={})=>{ const c=J.x; c.font=`700 ${taille}px ${J.POLICE}`; c.textAlign=q.al||'center'; c.textBaseline='middle'; if(q.max){ const l=c.measureText(t).width; if(l>q.max) c.font=`700 ${taille*q.max/l}px ${J.POLICE}`; }
  if(q.bord){ c.lineJoin='round'; c.lineWidth=q.ep||6; c.strokeStyle=q.bord; c.strokeText(t,x,y+(q.dy||0)); } c.fillStyle=coul; c.fillText(t,x,y); };
J.largeur = (t,taille)=>{ J.x.font=`700 ${taille}px ${J.POLICE}`; return J.x.measureText(t).width; };
J.voile = (coul,a)=>{ const c=J.x; c.globalAlpha=a; c.fillStyle=coul; c.fillRect(-2,-2,J.L.w+4,J.L.h+4); c.globalAlpha=1; };

// ---------- boutons « jouets » ----------
J.Bouton = class { constructor(q){ Object.assign(this,{coul:J.C.cremes,ep:6,r:30,rot:0,visible:true,actif:true,bat:false,appui:0,ech:1,taille:24},q); }
  dedans(x,y){ if(!this.visible||!this.actif) return false; const m=8; if(this.l) return Math.abs(x-this.x)<this.l/2+m && Math.abs(y-this.y)<this.h/2+m; return dist(x,y,this.x,this.y)<this.r+m; }
  dessine(){ if(!this.visible) return; const c=J.x, e=this.ep, d=this.appui*e*.8, b=this.bat&&!this.presse?1+Math.sin(J.t*5)*.035:1; c.save(); c.translate(this.x,this.y); if(this.rot) c.rotate(this.rot); c.scale(this.ech*b,this.ech*b); if(!this.actif) c.globalAlpha*=.45;
    const f=(dy,coul)=>{ c.fillStyle=coul; if(this.l){ J.rr(-this.l/2,-this.h/2+dy,this.l,this.h,this.rayon||this.h/2); c.fill(); } else { c.beginPath(); c.arc(0,dy,this.r,0,TAU); c.fill(); } };
    c.globalAlpha*=.22; f(e+5,'#3C0E2E'); c.globalAlpha/=.22; f(e,this.coul[2]); f(d,this.coul[1]);
    c.translate(0,d); if(this.icone){ const z=this.zi||((this.l?this.h/2:this.r)/30); J.sp(this.icone,this.texte?this.dxi||0:0,this.dyi||0,z); } if(this.texte) J.txt(this.texte,this.dxt||0,1+(this.dyt||0),this.taille,this.ct||(this.coul===J.C.cremes?J.C.prune:'#FFFFFF')); if(this.apres) this.apres(c); c.restore();
    if(this.legende) J.txt(this.legende,this.x,this.y+(this.l?this.h/2:this.r)+e+17,this.tl||18,this.cl||'#FFF6E0',{bord:this.cb,ep:4}); }
};
J.bouton = q=>{ const b=new J.Bouton(q); J.boutons.push(b); return b; };

// ---------- doigts ----------
// un doigt appartient à la fenêtre ou à l'écran où il s'est posé (p.fen, p.ecr) : personne d'autre ne le reçoit
const versJeu=e=>{ const L=J.L; return [(e.clientX-L.ox)/L.s,(e.clientY-L.oy)/L.s]; };
const bas=e=>{ e.preventDefault(); if(J.son) J.son.reveille(); if(J.doigts.has(e.pointerId)) return; const [x,y]=versJeu(e), p={id:e.pointerId,x,y,x0:x,y0:y,px:x,py:y,t:J.t,btn:null}; J.doigts.set(e.pointerId,p); try{ J.cv.setPointerCapture(e.pointerId); }catch(_){ }
  if(J.trans) return; const liste=J.carte?J.carte.boutons:J.fenetre?J.fenetre.boutons:J.boutons; for(let i=liste.length-1;i>=0;i--) if(liste[i].dedans(x,y)){ p.btn=liste[i]; liste[i].presse=true; if(liste[i].auDoigt){ J.son.clic(); liste[i].auDoigt(p); } return; }
  if(J.carte) return; if(J.fenetre){ p.fen=J.fenetre; if(J.fenetre.bas) J.fenetre.bas(p); return; } if(!J.pause&&J.ecran&&J.ecran.bas){ p.ecr=J.ecran; J.ecran.bas(p); } };
const bouge=e=>{ const p=J.doigts.get(e.pointerId); if(!p) return; e.preventDefault(); const [x,y]=versJeu(e); p.px=p.x; p.py=p.y; p.x=x; p.y=y; if(p.btn){ p.btn.presse=p.btn.dedans(x,y); return; } if(J.trans) return; if(J.fenetre){ if(p.fen===J.fenetre&&J.fenetre.bouge) J.fenetre.bouge(p); return; } if(!J.pause&&p.ecr&&p.ecr===J.ecran&&J.ecran.bouge) J.ecran.bouge(p); };
const haut=e=>{ if(J.son&&e.type!=='pointercancel') J.son.reveille(); const p=J.doigts.get(e.pointerId); if(!p) return; J.doigts.delete(e.pointerId); const b=p.btn; if(b){ const ok=b.presse; b.presse=false; if(ok&&b.action&&!J.trans&&e.type!=='pointercancel'){ if(!b.muet) J.son.clic(); b.action(b); } return; } if(p.fen){ if(p.fen===J.fenetre&&J.fenetre.haut) J.fenetre.haut(p); return; } p.annule=!!J.fenetre||!!J.trans||e.type==='pointercancel'; if(p.ecr&&p.ecr===J.ecran&&J.ecran.haut) J.ecran.haut(p); };
J.cv.addEventListener('pointerdown',bas); J.cv.addEventListener('pointermove',bouge); J.cv.addEventListener('pointerup',haut); J.cv.addEventListener('pointercancel',haut);
for(const n of ['touchstart','touchmove','gesturestart','contextmenu','selectstart','dblclick']) document.addEventListener(n,e=>{ if(e.cancelable) e.preventDefault(); },{passive:false});
for(const n of ['touchend','click']) document.addEventListener(n,()=>{ if(J.son) J.son.reveille(); },{passive:true}); // iPhone : le son ne démarre qu'au lever du doigt
// clavier, pour jouer sur un ordinateur : l'écran reçoit 'gauche', 'droite', 'haut', 'bas', 'ok'
J.touches=new Set(); const TOU={ArrowLeft:'gauche',ArrowRight:'droite',ArrowUp:'haut',ArrowDown:'bas',' ':'ok',Enter:'ok'};
document.addEventListener('keydown',e=>{ const k=TOU[e.key]; if(!k) return; e.preventDefault(); if(J.son) J.son.reveille(); if(e.repeat||J.touches.has(k)) return; J.touches.add(k); if(!J.carte&&!J.fenetre&&!J.trans&&!J.pause&&J.ecran&&J.ecran.clavier) J.ecran.clavier(k); });
document.addEventListener('keyup',e=>{ const k=TOU[e.key]; if(k) J.touches.delete(k); }); window.addEventListener('blur',()=>J.touches.clear());
J.vibre = ms=>{ if(J.save&&J.save.sons===0) return; try{ navigator.vibrate&&navigator.vibrate(ms); }catch(_){ } };

// ---------- animations ----------
J.anime = (o,but,duree=.4,ease='sort',delai=0)=>new Promise(ok=>{ J.tweens.push({o,but,duree,f:J.ease[ease]||ease,t:-delai,de:null,ok,fen:J.fenetre}); });
J.apres = (sec,fn)=>{ const m={t:sec,fn,fen:J.fenetre}; J.minuteurs.push(m); return m; };
J.attends = sec=>new Promise(ok=>J.apres(sec,ok));
// pendant la pause (gel), seules avancent les animations nées avec une fenêtre
const majAnims=(dt,gel)=>{ for(let i=0;i<J.tweens.length;i++){ const a=J.tweens[i]; if(gel&&!a.fen) continue; a.t+=dt; if(a.t<0) continue; if(!a.de){ a.de={}; for(const k in a.but) a.de[k]=a.o[k]; } const u=clamp(a.t/a.duree,0,1), v=a.f(u); for(const k in a.but) a.o[k]=a.de[k]+(a.but[k]-a.de[k])*v; if(u>=1){ J.tweens.splice(i--,1); a.ok(); } }
  for(const m of J.minuteurs.slice()){ if(gel&&!m.fen) continue; m.t-=dt; if(m.t<=0){ const i=J.minuteurs.indexOf(m); if(i>=0){ J.minuteurs.splice(i,1); m.fn(); } } } };

// ---------- particules ----------
J.part = q=>{ if(J.parts.length<260) J.parts.push(Object.assign({vx:0,vy:0,g:0,fr:0,t:0,vie:.8,r:6,rot:0,vr:0,c:'#FFFFFF',type:'eclat'},q)); };
J.eclats = (x,y,n=8,c='#FFFFFF',v=120)=>{ for(let i=0;i<n;i++){ const a=TAU*i/n+hasard(-.3,.3), q=v*hasard(.6,1.2); J.part({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,fr:2.5,r:hasard(5,10),c,vie:hasard(.45,.8),vr:hasard(-3,3)}); } };
J.confettis = (n=60,y=-10)=>{ const cs=['#E9457A','#3F8BE6','#FFC23D','#3FA55A','#FFFFFF','#8CE3CF']; for(let i=0;i<n;i++) J.part({type:'conf',x:hasard(0,J.L.w),y:y-hasard(0,160),vx:hasard(-30,30),vy:hasard(90,190),g:50,r:hasard(5,9),c:pioche(cs),vie:hasard(2.2,3.6),rot:hasard(0,6),vr:hasard(-6,6)}); };
J.coeurs = (x,y,n=4)=>{ for(let i=0;i<n;i++) J.part({type:'coeur',x:x+hasard(-16,16),y:y+hasard(-8,8),vx:hasard(-22,22),vy:hasard(-90,-50),r:hasard(7,12),c:'#FF6F94',vie:hasard(.9,1.4)}); };
J.eclat = (x,y,r,c)=>{ const q=J.x; q.fillStyle=c; q.beginPath(); q.moveTo(x,y-r); q.quadraticCurveTo(x+r*.14,y-r*.14,x+r,y); q.quadraticCurveTo(x+r*.14,y+r*.14,x,y+r); q.quadraticCurveTo(x-r*.14,y+r*.14,x-r,y); q.quadraticCurveTo(x-r*.14,y-r*.14,x,y-r); q.fill(); };
const dessineParts=()=>{ const c=J.x; for(const p of J.parts){ const u=p.t/p.vie, a=p.fixe?1:u>.6?(1-u)/.4:1; if(p.t<0||a<=0) continue; c.globalAlpha=a*(p.a||1);
    if(p.type==='eclat') J.eclat(p.x,p.y,p.r*(1-u*.5),p.c);
    else if(p.type==='rond') J.rond(p.x,p.y,p.r*(p.gr?1+u*p.gr:1),p.c);
    else if(p.type==='anneau'){ c.strokeStyle=p.c; c.lineWidth=p.ep||4; c.beginPath(); c.arc(p.x,p.y,p.r*(1+u*(p.gr||2)),0,TAU); c.stroke(); }
    else if(p.type==='sp') J.sp(p.nom,p.x,p.y,p.s||1,p.rot);
    else if(p.type==='txt') J.txt(p.txt,p.x,p.y,p.taille||26,p.c,{bord:p.bord,ep:6});
    else { c.save(); c.translate(p.x,p.y); c.rotate(p.rot); c.fillStyle=p.c; if(p.type==='conf') c.fillRect(-p.r*.5,-p.r*.3*Math.abs(Math.cos(p.t*7+p.r)),p.r,p.r*.75*Math.abs(Math.cos(p.t*7+p.r)));
      else if(p.type==='coeur'){ const r=p.r; c.beginPath(); c.moveTo(0,r*.9); c.bezierCurveTo(-r*1.5,-r*.2,-r*.7,-r*1.2,0,-r*.35); c.bezierCurveTo(r*.7,-r*1.2,r*1.5,-r*.2,0,r*.9); c.fill(); }
      else if(p.type==='petale'){ c.beginPath(); c.ellipse(0,0,p.r,p.r*.55,0,0,TAU); c.fill(); } c.restore(); } } c.globalAlpha=1; };
const majParts=dt=>{ for(let i=0;i<J.parts.length;i++){ const p=J.parts[i]; p.t+=dt; if(p.t<0) continue; p.vy+=p.g*dt; if(p.fr){ const f=Math.exp(-p.fr*dt); p.vx*=f; p.vy*=f; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; if(p.t>=p.vie) J.parts.splice(i--,1); } };
// étoiles gagnées : inscrites tout de suite dans la sauvegarde (quitter l'écran n'en fait perdre aucune), puis elles volent vers le compteur, qui les montre à mesure
J.enVol=0; let finVol=0; J.credite=(n,sec=2)=>{ J.save.etoiles+=n; J.save.total+=n; J.soiree=(J.soiree||0)+n; J.enVol+=n; finVol=J.t+sec; J.sauver(); };
J.gagneEtoile = (x,y,n=1,deja)=>{ if(!deja) J.credite(n); finVol=Math.max(finVol,J.t+1.2+n*.09); const L=J.L; for(let i=0;i<n;i++){ const o={x,y,s:.5,t:0}; J.volantes.push(o); const mx=(x+L.w-60)/2+hasard(-60,60), my=y-hasard(60,140); J.anime(o,{t:1},.75,'doux',i*.09).then(()=>{ J.volantes.splice(J.volantes.indexOf(o),1); J.enVol=Math.max(0,J.enVol-1); J.compteurBat=1; J.son.piece(); }); o.f=()=>{ const u=o.t; return [lerp(lerp(x,mx,u),lerp(mx,L.w-52,u),u), lerp(lerp(y,my,u),lerp(my,46,u),u)]; }; } };
J.volantes=[]; J.compteurBat=0;

// ---------- sauvegarde ----------
const CLE='jardin-ellana-1';
const NEUF=()=>({ v:1, etoiles:0, total:0, niv:{glissade:1,chemin:1,grenouilles:1,gouter:1,dodo:1,taupes:1,fleur:1,obstacles:1,reflexes:1,docteur:1,memory:1,labyrinthe:1,briques:1,bulles:1}, rec:{}, au:{}, pages:{}, etape:1, soirs:0, age:6, debut:Date.now(), amis:[], jardin:null, maison:{toit:'tuiles',coq:'rose',guir:0}, toits:['tuiles'], coqs:['rose'], tenue:{tete:'paquerette',yeux:'',cou:'',ami:'',trace:'arcenciel',fumee:'ronds'}, garde:[], musique:1, sons:1, vu:{}, dif:2 });
J.lire = ()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem(CLE)||'null'); }catch(_){ } const n=NEUF(); if(s&&s.v===1){ for(const k in n) if(s[k]===undefined) s[k]=n[k]; s.niv=Object.assign(n.niv,s.niv); s.maison=Object.assign(n.maison,s.maison); s.tenue=Object.assign(n.tenue,s.tenue); J.save=s; } else J.save=n; if(J.majTenue) J.majTenue(); };
J.sauver = ()=>{ try{ localStorage.setItem(CLE,JSON.stringify(J.save)); }catch(_){ } };
J.effacer = ()=>{ const {age,debut}=J.save||{}; J.save=NEUF(); if(age){ J.save.age=age; J.save.debut=debut; } J.sauver(); if(J.majTenue) J.majTenue(); };
// le jeu grandit avec elle : l'âge réglé par les parents, plus les années passées depuis
// le prénom de qui joue ici : celui de sa carte, sinon Ellana
J.prenom = ()=>(J.amies&&J.amies.moi&&J.amies.moi.nom)||J.save.prenom||'Ellana';
J.age = ()=>Math.min(12,J.save.age+Math.max(0,Math.floor((Date.now()-J.save.debut)/31557600000)));

// ---------- passage d'un écran à l'autre : une étoile qui se ferme puis s'ouvre ----------
J.aller = async (nom,p={})=>{ if(J.trans) return; J.fenetre=null; J.carte=null; const T=J.trans={u:0,x:J.L.cx,y:J.L.cy}; J.son.passage(); await J.anime(T,{u:1},.42,'doux'); const v=J.ecran; if(v&&v.quitter) v.quitter(); J.pause=false;
  // si une page ne s'ouvre pas (une image, une erreur), on ne reste jamais dans le noir : retour à l'accueil
  const pose=async(nom,p)=>{ J.boutons=[]; J.parts=[]; J.tweens=[]; J.minuteurs=[]; J.volantes=[]; J.enVol=0; const E=J.ecrans[nom]; J.ecran=null; affine(); J.oublieFonds(E.fonds||[]);
    const noms=typeof E.sprites==='function'?E.sprites(p):E.sprites||[]; J.allege(noms); await J.charger(noms); if(E.charger) await E.charger(p); E.nom=nom; E.p=p; J.ecran=E; J.boutons=[]; E.entrer(p); return E; };
  let E=null; try{ E=await pose(nom,p); }catch(e){ console.error('page '+nom+' : '+(e&&e.stack||e)); try{ E=await pose('accueil',{}); }catch(f){ console.error('accueil : '+(f&&f.stack||f)); J.trans=null; return; } }
  T.ouvre=1; await J.anime(T,{u:0},.45,'doux'); J.trans=null; if(E.pret) E.pret(E.p); };
// l'étoile se ferme, puis la page change (on part jouer chez une amie, ou on rentre)
J.quitte = async fn=>{ if(!J.trans){ J.fenetre=null; J.carte=null; const T=J.trans={u:0,x:J.L.cx,y:J.L.cy}; J.son.passage(); await J.anime(T,{u:1},.42,'doux'); } fn(); };
const dessineTrans=()=>{ const T=J.trans; if(!T) return; const c=J.x,L=J.L,R=Math.hypot(L.w,L.h)*1.25*(1-T.u); c.fillStyle='#E9457A'; if(T.u>=.999){ c.fillRect(-2,-2,L.w+4,L.h+4); const n=3; for(let i=0;i<n;i++) J.rond(L.cx-26+i*26,L.cy+Math.sin(J.t*7-i*.8)*8,7,'#FFF6E0'); return; }
  c.beginPath(); c.rect(-2,-2,L.w+4,L.h+4); const rot=T.u*1.4; for(let i=0;i<=10;i++){ const a=-Math.PI/2+rot+i*Math.PI/5, r=R*(i%2?.62:1); c[i?'lineTo':'moveTo'](T.x+Math.cos(a)*r,T.y+Math.sin(a)*r); } c.closePath(); c.fill('evenodd'); };

// ---------- fenêtres (pause, fin de partie…) ----------
J.ouvre = F=>{ J.fenetre=F; F.boutons=F.boutons||[]; F.u=0; J.anime(F,{u:1},.38,'dos'); };
J.ferme = ()=>{ J.fenetre=null; J.pause=false; };
J.menuPause = ()=>{ if(J.fenetre||J.trans) return; J.pause=true; const L=J.L, F={titre:'Pause',boutons:[],fond:.55}; const B=q=>F.boutons.push(new J.Bouton(q)); const l0=J.livrePour?J.livrePour():'', H=l0?368:300, y=L.cy+6-(H-300)/2; if(l0) B({x:L.cx,y:y+159,l:226,h:54,ep:7,icone:'i_regles',zi:.92,dxi:-76,texte:'Les règles',dxt:20,taille:24,coul:J.C.bleu,action:()=>J.livre(l0)});
  B({x:L.cx,y:y-34,r:52,icone:'i_jouer',coul:J.C.rose,ep:8,action:()=>J.ferme()}); B({x:L.cx-86,y:y+70,r:34,icone:'i_recommence',coul:J.C.jaune,action:()=>{ const E=J.ecran; J.aller(E.nom,E.p); }}); B({x:L.cx+86,y:y+70,r:34,icone:'i_maisonB',coul:J.C.rose,action:()=>J.aller(J.ecran.p&&J.ecran.p.soir?'balade':J.ecran.sortie||'accueil')});
  const m=new J.Bouton({x:L.cx,y:y+84,r:30,coul:J.C.gris,icone:J.save.musique?'i_son':'i_muet',action:b=>{ J.save.musique=J.save.musique?0:1; b.icone=J.save.musique?'i_son':'i_muet'; J.sauver(); J.son.regle(); }}); F.boutons.push(m);
  F.dessine=()=>{ const c=J.x; c.save(); c.translate(L.cx,L.cy); c.scale(F.u,F.u); c.translate(-L.cx,-L.cy); J.boite(L.cx-150,y-164,300,H,40,'#FFF6E0',9); J.txt('Pause',L.cx,y-126,30,J.C.prune); for(const b of F.boutons) b.dessine(); c.restore(); }; J.ouvre(F); };
// une carte par-dessus tout, même par-dessus une fenêtre (une amie qui invite) : le jeu s'arrête dessous, et reprend quand elle s'en va
J.carte=null; J.montre=C=>{ C.boutons=C.boutons||[]; C.u=0; C.dessous=J.pause; C.avant=J.carte&&J.carte.sous?J.carte:null; J.pause=true; J.carte=C; }; J.cache=()=>{ const C=J.carte; if(C){ J.carte=C.avant||null; J.pause=C.dessous; } };
J.btnPause = (x=40,y=46)=>J.bouton({x,y,r:25,icone:'i_pause',ep:5,action:J.menuPause});

// compteur d'étoiles en haut à droite
J.compteur = ()=>{ if(J.enVol&&J.t>finVol) J.enVol=0; const L=J.L,n=String(J.save.etoiles-J.enVol),l=J.largeur(n,22)+54,x=L.w-16-l,y=28; J.compteurBat*=.88; J.boite(x,y,l,36,18,'#FFF6E0',4); J.sp('i_etoile',x+20,y+18,.5+J.compteurBat*.16); J.txt(n,x+38,y+19,22,J.C.prune,{al:'left'}); };
J.dessineVolantes = ()=>{ for(const o of J.volantes){ const [x,y]=o.f(); J.sp('etoile0',x,y,.42+Math.sin(o.t*Math.PI)*.18,o.t*6); } };

// ---------- boucle ----------
let dernier=0; J.images=0;
J.boucle = ts=>{ requestAnimationFrame(J.boucle); const brut=(ts-dernier)/1000; dernier=ts; if(document.hidden) return; fluide(brut); const dt=clamp(brut,0,.034); J.dt=dt; J.pas(dt); };
J.pas = dt=>{ J.images++; J.t+=dt; const c=J.x,L=J.L; for(const b of (J.carte?J.carte.boutons:J.fenetre?J.fenetre.boutons:J.boutons)) b.appui+=((b.presse?1:0)-b.appui)*Math.min(1,dt*22);
  majAnims(dt,J.pause&&!J.trans); if(!J.pause){ J.h+=dt; if(J.ecran&&J.ecran.maj) J.ecran.maj(dt); majParts(dt); }
  c.setTransform(1,0,0,1,0,0); c.fillStyle='#0E4F58'; c.fillRect(0,0,J.cv.width,J.cv.height); c.setTransform(L.k,0,0,L.k,L.ox*L.dpr,L.oy*L.dpr); c.save(); if(L.ox>1||L.oy>1){ c.beginPath(); c.rect(0,0,L.w,L.h); c.clip(); }
  if(J.ecran) J.ecran.dessine(); else if(!J.trans){ c.fillStyle='#E9457A'; c.fillRect(0,0,L.w,L.h); }
  if(J.ecran&&!J.ecran.sansBoutons) for(const b of J.boutons) b.dessine(); dessineParts(); J.dessineVolantes(); if(J.ecran&&J.ecran.dessus) J.ecran.dessus();
  if(J.fenetre){ J.voile('#2A0A20',(J.fenetre.fond??.5)*clamp(J.fenetre.u,0,1)); J.fenetre.dessine(); if(J.fenetre.parts) dessineParts(); } if(J.carte){ const C=J.carte; C.u=Math.min(1,C.u+dt*3.2); J.voile('#2A0A20',.6*C.u); C.dessine(J.ease.dos(C.u)); } if(J.avis) J.avis(dt); dessineTrans(); c.restore(); };
let attente=0;
window.addEventListener('resize',()=>{ clearTimeout(attente); attente=setTimeout(async()=>{ if(!J.mesure()) return; const E=J.ecran; if(!E) return; if(E.sprites) await J.charger(typeof E.sprites==='function'?E.sprites(E.p||{}):E.sprites); await J.charger(J.communs); if(E.charger) await E.charger(E.p||{}); if(E.placer) E.placer(); },160); });
// quand on quitte l'application en pleine partie, le menu pause attend au retour
document.addEventListener('visibilitychange',()=>{ if(J.son) J.son.veille(document.hidden); if(document.hidden&&!J.fenetre&&!J.trans&&!J.pause&&!(J.reseau&&J.reseau.jeu)&&J.boutons.some(b=>b.icone==='i_pause')) J.menuPause(); });
