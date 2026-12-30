'use strict';
/* Accueil : Caracole écrit « Ellana » avec sa trace brillante, puis attend. */
(()=>{
const A=Dess,{g,c,o}=A,{colline,ciel,HERBE}=J.dec;
let P=[],lg=0,av=0,fini=false,h0={},vitesse=1,habits=null,plan=null,touche=-9;
const fond=(D,w,h)=>{ const b=h-176, r=A.rng(5); let O=ciel(D,w,h,[[0,'#DE4A7C'],[.26,'#F2707A'],[.46,'#FF9C75'],[.60,'#FFC98A'],[.72,'#FFE9B5'],[1,'#FFE9B5']]); const sx=w*.75,sy=b-184;
  O+=c(sx,sy,190,D.rad([[0,'#FFF6D0',.95],[.4,'#FFE3A0',.5],[1,'#FFD08A',0]]))+c(sx,sy,66,'#FFF8DC'); const n=Math.round(w/62); for(let i=0;i<n;i++){ const x=(i+.4+r()*.3)*w/n; O+=A.lointain(x,b-104,56+r()*92,'#F4A184',.8+r()*.7); }
  O+=colline(D,w,h,[[0,b-120],[.3,b-138],[.55,b-116],[.82,b-126],[1,b-134]],'#F0A77E','#D98668','#FFE6AE',b-150,b-20); O+=colline(D,w,h,[[0,b-52],[.28,b-80],[.56,b-60],[.82,b-66],[1,b-86]],'#86B768','#3C8F5F','#F6EFA0',b-90,b+90); O+=colline(D,w,h,[[0,b-4],[.24,b-22],[.62,b-10],[.85,b-8],[1,b-24]],'#46A565','#157257','#C9EE95',b-20,b+130); return O; };
const avant=(D,w,h)=>{ const b=h-176; return colline(D,w,h,[[0,b+106],[.2,b+82],[.5,b+94],[.78,b+100],[1,b+78]],'#1E8460','#0B4A45','#7FD08A',b+76,h)+A.touffe(3,-12,h+6,110,8,56,104,HERBE)+A.touffe(8,w-96,h+6,110,8,50,112,HERBE); };
// la garde-robe : par le cintre, ou en touchant Caracole ; au retour, elle est déjà là, dans sa nouvelle tenue
const garderobe=()=>{ if(J.penderie) J.penderie({de:'accueil',q:{habits:1}}); };
function placer(){ const L=J.L, b=L.h-176, dx=(L.w-390)/2, yT=clamp(L.h*.31,196,300), k=.775, Y=y=>yT+(y-262)*(b+4-yT)/(668-262); h0={x:L.cx-23,y:b+0,yT};
  const q=[[366,276],[374,312],[348,350],[270,366],[170,372],[78,396],[32,450],[26,530],[24,606],[40,652],[84,664]].map(([x,y])=>[x+dx,Y(y)]); P=A.ellanaPts(k,28+dx,yT,q).map(s=>J.echant(s,6)); lg=0; for(const s of P){ for(let i=1;i<s.length;i++) lg+=dist(...s[i-1],...s[i]); }
  J.boutons=[]; const e5=Math.min(80,(L.w-70)/4); J.bouton({x:L.cx,y:b+62,r:46,icone:'i_jouer',zi:1.25,coul:J.C.rose,ep:8,bat:true,legende:'Jouer',tl:18,action:()=>J.aller('balade')}); [['i_mini','Mini-jeux','minijeux',-1],['i_deux','Ensemble','ensemble',1],['i_autoc','Album','autocollants',-2],['i_maison','Jardin','jardin',2]].forEach(([ic,leg,ec,d])=>J.bouton({x:L.cx+Math.sign(d)*(Math.abs(d)===1?e5+3:2*e5-2),y:b+(Math.abs(d)===1?72:82),r:Math.abs(d)===1?33:29,ep:6,icone:ic,zi:ic==='i_deux'?.84:ic==='i_maison'?.95:1,legende:leg,tl:16,action:()=>J.aller(ec),apres:ec==='autocollants'?()=>{ const n=J.aColler(); if(n){ J.rond(20,-20,13,'#FFF6E0'); J.rond(20,-20,10.500,'#E9457A'); J.txt(String(Math.min(99,n)),20,-19.500,13,'#FFFFFF'); } }:null}));
  habits=J.bouton({x:L.cx+156,y:b-62,r:28,ep:5,icone:'i_cintre',visible:fini,bat:!J.save.vu.penderie,action:garderobe});
  J.bouton({x:L.w-38,y:40,r:24,ep:4,icone:J.save.musique?'i_son':'i_muet',zi:.74,action:t=>{ J.save.musique=J.save.musique?0:1; t.icone=J.save.musique?'i_son':'i_muet'; J.sauver(); J.son.regle(); }}); J.bouton({x:38,y:40,r:24,ep:4,icone:'i_parents',zi:.7,action:()=>J.grand(()=>J.aller('grands')),apres:()=>{ if(J.neuve||J.codeNeuf()||J.nonLus&&J.nonLus()){ J.rond(16,-16,9,'#FFF6E0'); J.rond(16,-16,6.500,'#E9457A'); } }});
  if(J.amies&&J.amies.possible()) J.bouton({x:L.w-42,y:L.h<760?101:112,r:L.h<760?27:30,ep:5,icone:'i_amies',zi:L.h<760?.65:.72,coul:J.C.bleu,legende:'Amis',tl:16,action:()=>J.aller('amies',{vient:'accueil'}),apres:()=>J.pastille(22,-22,J.amies.liste.filter(a=>a.ligne).length)}); }
// position de la plume le long du tracé
const plume=d=>{ let r=d; for(const s of P) for(let i=1;i<s.length;i++){ const l=dist(...s[i-1],...s[i]); if(r<=l){ const u=l?r/l:0; return [lerp(s[i-1][0],s[i][0],u),lerp(s[i-1][1],s[i][1],u),Math.atan2(s[i][1]-s[i-1][1],s[i][0]-s[i-1][0])]; } r-=l; } const s=P[P.length-1]; return [...s[s.length-1],0]; };
const coupe=d=>{ const R=[]; let r=d; for(const s of P){ if(r<=0) break; const T=[s[0]]; for(let i=1;i<s.length;i++){ const l=dist(...s[i-1],...s[i]); if(r<=l){ const u=l?r/l:0; T.push([lerp(s[i-1][0],s[i][0],u),lerp(s[i-1][1],s[i][1],u)]); r=0; break; } T.push(s[i]); r-=l; } R.push(T); } return R; };
const heros={k:0,saute:0,sx:1,sy:1};
function arrive(){ if(fini) return; fini=true; av=lg; J.son.etoile(5); J.anime(heros,{k:1},.7,'dos'); J.eclats(h0.x+20,h0.y-60,14,'#FFE07A',190); J.apres(.55,montreCintre); }
const montreCintre=()=>{ habits.visible=true; habits.ech=.2; J.anime(habits,{ech:1},.7,'ressort'); J.eclats(habits.x,habits.y,8,'#FFF6E0',120); J.son.pop(); };
// elle saute, elle crie, des cœurs s'envolent
const bond=()=>{ J.son.cri('caracole'); J.vibre(12); heros.sx=1.12; heros.sy=.86; J.anime(heros,{sx:1,sy:1},.7,'ressort'); J.anime(heros,{saute:34},.18,'sort').then(()=>J.anime(heros,{saute:0},.34,'rebond')); J.coeurs(h0.x+50,h0.y-150,3); };
J.ecrans.accueil={ fonds:['accueil','accueil2'], sprites:()=>[...J.communs,'paq','champ_rouge','champ_or','nuage','i_deux','i_mini','i_autoc','i_parents','i_amies','i_cintre','etoileD','feuille',J.maison(J.save.maison)],
  charger:async()=>{ await Promise.all([J.fond('accueil',fond),J.fond('accueil2',avant)]); }, placer,
  entrer(pa){ fini=!!(pa&&pa.habits); placer(); av=fini?lg:0; heros.k=fini?1:0; heros.saute=0; heros.sx=heros.sy=1; plan=null; touche=-9; vitesse=J.dejaVu?2.4:1; J.dejaVu=true; J.son.musique('accueil'); },
  pret(pa){ if(pa&&pa.habits) bond(); }, quitter(){ J.oublieTraces(); },
  maj(dt){ if(!fini){ const u=av/lg; av+=dt*vitesse*lg*(.12+.3*Math.sin(clamp(u,0,1)*Math.PI))/1.02; const [x,y]=plume(Math.min(av,lg)); if(Math.random()<.5) J.part({x:x+hasard(-6,6),y:y+hasard(-6,6),vx:hasard(-20,20),vy:hasard(-10,40),r:hasard(3,7),c:pioche(['#FFF3B0','#FFFFFF','#CDEEFF']),vie:.6}); if(av>=lg) arrive(); }
    else if(Math.random()<dt*1.6){ const s=pioche(P), q=pioche(s); J.part({x:q[0],y:q[1],r:hasard(5,10),vie:.7,vr:2}); } },
  dessine(){ const L=J.L,t=J.t,b=L.h-176; J.poseFond('accueil'); const n=[[.16,.4,.72,.5],[.84,.49,.5,.65],[.82,.085,.46,.32]]; n.forEach(([x,y,k,a],i)=>J.sp('nuage',((x*L.w+t*(4+i*2)+80)%(L.w+160))-80,y*L.h,k,0,false,a)); const qt={x0:L.cx-167,x1:L.cx+177,mk:.62,me:1.35}; if(fini) J.traceFigee('nom',P,15.5,qt); else J.trace(coupe(av),15.5,qt);
    // fleurs à droite, qui se balancent
    const q=J.x; const tige=(x,y,h,k,ph)=>{ const v=Math.sin(t*1.1+ph)*9; q.strokeStyle='#2E8E5B'; q.lineCap='round'; q.lineWidth=11*k; q.beginPath(); q.moveTo(x,y); q.quadraticCurveTo(x+6,y-h*.5,x-14+v,y-h); q.stroke(); J.sp('feuille',x+1,y-h*.3,.62*k,-.95,false); J.sp('feuille',x-1+v*.3,y-h*.5,.5*k,.95,false); J.sp('paq',x-14+v,y-h,1.32*k,v*.02); }; tige(L.cx+178,b+118,262,1,0); tige(L.cx+136,b+112,116,.56,2);
    if(!fini||heros.k<.6){ const [x,y,a]=plume(Math.min(av,lg)); if(!fini) J.caracole(x+12,y+10,.24,{sansOmbre:true,fumee:false,rot:Math.sin(t*20)*.05,va:16,humeur:'joie'}); }
    if(heros.k>0) J.caracole(h0.x,h0.y-heros.saute,1.02*heros.k,{sx:heros.sx,sy:heros.sy,humeur:'joie',regard:J.t-J.regard.t<2.5?null:[3,-1]});
    J.sp('champ_rouge',L.cx-169,b+88,.66); J.poseFond('accueil2'); J.sp('halo',L.cx+156,b-62,.5,0,false,.8); J.sp('etoile',L.cx+177,b-88+Math.sin(t*2)*2,.36,.34+Math.sin(t*1.7)*.12); J.sp('halo',L.cx-113,b-170,.36,0,false,.8); J.sp('etoileD',L.cx-113,b-170+Math.sin(t*1.6+1)*4,.38,-.28);
    J.txt('Le jardin d’',L.cx,h0.yT-170,36,'#A32857'); J.txt('Le jardin d’',L.cx,h0.yT-173,36,'#FFF6E0'); },
  bas(p){ J.regard={x:p.x,y:p.y,t:J.t}; if(!fini){ arrive(); return; } if(Math.abs(p.x-h0.x)<125&&p.y>h0.y-230&&p.y<h0.y+10){ bond(); const seule=J.t-touche>1.4; touche=J.t; if(plan) plan.fn=()=>{}; plan=seule?J.apres(.75,()=>{ if(J.ecran===J.ecrans.accueil&&!J.trans&&!J.fenetre&&!J.carte) garderobe(); }):null; } else { J.eclats(p.x,p.y,7,'#FFF6E0'); J.son.bulle(); } },
  bouge(p){ J.regard={x:p.x,y:p.y,t:J.t}; } };
})();
