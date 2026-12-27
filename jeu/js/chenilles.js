'use strict';
/* Les chenilles gourmandes : chacun dirige la sienne avec sa manette ronde. On mange, on grandit.
   Personne ne perd : se cogner fait seulement tomber quelques anneaux. À la fin du temps, la plus longue gagne.
   En réseau (à la fin du fichier) : le même pré pour tous, une seule grande manette en bas. */
(()=>{
const A=Dess,{f,g,c,e,p,s,o,rng,JC}=A,M=J.modele,DUREE=75, R=J.reseau; let G;
// les trois difficultés. v : vitesse ; perd : anneaux perdus en se cognant ; aie, inv : durée du choc, puis de la protection ; fr : fruits en plus de un par chenille ; dur : obstacles [dessin, où (de… à… en largeur, puis en hauteur), rayon].
// L'ordinateur : vo sa vitesse ; seul contre lui, il ralentit (len) quand il a plus de `av` anneaux d'avance et se presse (vit) quand il en a plus de `re` de retard ; il choisit un fruit toutes les `pens` secondes, se trompe de `flair` sur les distances et de `dev` sur la direction
const NIV=[0,{v:84,perd:1,aie:.55,inv:3,fr:7,dur:[['champ_rouge',.44,.56,.44,.54,17]],vo:50,av:-3,len:.6,re:14,vit:1.1,pens:[.8,1.4],flair:[.5,2],dev:1},
  {v:96,perd:3,aie:.55,inv:2,fr:5,dur:[['pierre',.36,.5,.6,.68,19],['champ_rouge',.52,.66,.28,.36,17]],vo:74,av:3,len:.72,re:7,vit:1.14,pens:[.35,.7],flair:[.75,1.5],dev:.5},
  {v:116,perd:5,aie:.7,inv:1.6,fr:4,dur:[['pierre',.33,.45,.64,.72,19],['champ_rouge',.55,.67,.25,.33,17],['pierre',.62,.72,.5,.58,19],['champ_rouge',.28,.38,.4,.48,17]],vo:91,av:9,len:.9,re:4,vit:1.1,pens:[.25,.5],flair:[.85,1.25],dev:.3}];
const NOMS=['rose','bleu','jaune','vert'];
for(const n of NOMS){ const k=JC[n];
  for(const i of [0,1]) M(`an_${n}_${i}`,44,44,22,22,()=>c(0,0,18,i?k[1]:k[2])+c(-2.2,-2.6,14.4,i?k[0]:k[1],o(.55))+c(-6,-7,3.8,'#FFFFFF',o(.75)),1.2);
  const tete=(D,ouvert)=>{ const h=24; return s('M-8 -19Q-12 -31 -17 -34M8 -19Q12 -31 17 -34',k[2],3.4)+c(-18,-35,4.4,k[2])+c(18,-35,4.4,k[2])+c(0,0,h,D.rad([[0,k[0]],[.6,k[1]],[1,k[2]]],.36,.28,.8))
    +(ouvert?e(0,11.5,7,7.4,'#8A2338')+e(0,14.6,4,2.8,'#FF8FA0'):p('M-7 7.5Q0 6.6 7 7.5Q5.500 16 0 16Q-5.500 16 -7 7.5Z','#8A2338'))+e(-15,6.4,3.7,2.5,'#FF8F7E',0,o(.85))+e(15,6.4,3.7,2.5,'#FF8F7E',0,o(.85)); };
  M('tete_'+n,64,74,32,46,D=>tete(D,false),1.4); M('tete_'+n+'_o',64,74,32,46,D=>tete(D,true),1.4); }
const FRUITS=['fraise','poire','myrtille'], fruit=()=>melange(FRUITS).sort((a,b)=>G.fr.filter(q=>q.t===a).length-G.fr.filter(q=>q.t===b).length)[0];

// ---------- mise en place ----------
const geo=n=>{ const L=J.L, b=clamp(L.h*.166,112,144), h=n===1?92:b; return {x:14,y:h,w:L.w-28,h:L.h-h-b,b,r:Math.min(54,b/2-9)}; };
const fond=(D,w,h,z=geo(G?G.n:2))=>{ const r=rng(101),X=z.x,Y=z.y,W=z.w,H=z.h; let b=`<rect width="${w}" height="${h}" fill="${D.lin([[0,'#0F6266'],[1,'#0B4A52']])}"/>`;
  for(let i=0;i<w*h/9000;i++){ const x=r()*w,y=r()*h; b+=s(`M${f(x)} ${f(y)}q-3 -8 -7 -11M${f(x)} ${f(y)}q0 -8 1 -13M${f(x)} ${f(y)}q3 -7 7 -9`,'#2C8F86',2.4,o(.4)); }
  b+=`<rect x="${X-8}" y="${Y-7}" width="${W+16}" height="${H+21}" rx="40" fill="#082F3A" opacity=".5"/><rect x="${X-8}" y="${Y-9}" width="${W+16}" height="${H+18}" rx="40" fill="#D99B5E"/><rect x="${X-3}" y="${Y-4}" width="${W+6}" height="${H+8}" rx="35" fill="#A66A3C"/>`;
  const k=D.clip(`M${X+32} ${Y}H${X+W-32}a32 32 0 0 1 32 32V${Y+H-32}a32 32 0 0 1 -32 32H${X+32}a32 32 0 0 1 -32 -32V${Y+32}a32 32 0 0 1 32 -32Z`), nx=Math.round(W/60), ny=Math.round(H/58), cw=W/nx, ch=H/ny;
  b+=`<g clip-path="${k}">`; for(let i=0;i<nx;i++) for(let j=0;j<ny;j++) b+=`<rect x="${f(X+i*cw)}" y="${f(Y+j*ch)}" width="${f(cw+1)}" height="${f(ch+1)}" fill="${(i+j)%2?'#A6D96F':'#97CF62'}"/>`;
  for(let i=0;i<W*H/7600;i++){ const x=X+14+r()*(W-28),y=Y+20+r()*(H-30); b+=s(`M${f(x)} ${f(y)}q-2 -6 -5 -8M${f(x)} ${f(y)}q1 -6 4 -8`,'#74B84C',2.4,o(.75)); } b+='</g>';
  return b+[[.1,.09,.38],[.91,.47,.38],[.09,.88,.34],[.55,.95,.3],[.6,.05,.28]].map(([u,v,q])=>g(X+u*W,Y+v*H,q,A.paquerette(D))).join(''); };
const libre=(x,y,m)=>!G.dur.some(q=>dist(x,y,q.x,q.y)<q.r+m);
const endroit=m=>{ const z=G.z; for(let i=0;i<40;i++){ const x=hasard(z.x+34,z.x+z.w-34),y=hasard(z.y+36,z.y+z.h-34); if(libre(x,y,24)&&!G.c.some(q=>dist(x,y,q.x,q.y)<m)&&!G.fr.some(q=>dist(x,y,q.x,q.y)<46)) return [x,y]; } return [z.x+z.w/2,z.y+z.h/2]; };
const pousse=(t,x,y)=>{ if(x===undefined) [x,y]=endroit(62); const q={t,x,y,u:0,d:hasard(0,6),id:G.num=(G.num||0)+1}; G.fr.push(q); G.neuf=1; J.anime(q,{u:1},.5,'ressort'); return q; };
function prepare(n){ const K=NIV[J.dif()], nb=n===1?4:n, z=geo(n), k=clamp(Math.min(z.w/362,z.h/520),.86,1.4), coins=n===1?J.coins(4):J.coins(n); G={n,K,z,k,RA:11.6*k,RT:16.4*k,etat:'pret',t:0,fr:[],dur:[],c:[],etoile:9,bip:10};
  G.dur=K.dur.map(([t,a,b,c2,d,r])=>({t,x:z.x+z.w*hasard(a,b),y:z.y+z.h*hasard(c2,d),r:r*k}));
  for(let i=0;i<nb;i++){ const [a,b]=coins[i], x=z.x+z.w*(a?.82:.18), y=z.y+z.h*(b?.86:.14), an=a?(b?-Math.PI/2:Math.PI):(b?0:Math.PI/2), q={i,x,y,a:an,but:an,tr:[],n:5,plus:0,tp:0,turbo:0,aie:0,inv:0,robot:i>=n,bos:[],hum:0,pens:hasard(0,.4),A:[],dev:0};
    for(let d=3;d<9*G.RA*1.3;d+=3) q.tr.push([x-Math.cos(an)*d,y-Math.sin(an)*d]); G.c.push(q); }
  for(let i=0;i<K.fr+nb;i++) pousse(fruit()); }
const placeManettes=()=>{ const L=J.L,z=G.z; G.man=(G.n===1?[[.5,1]]:J.coins(G.n)).map(([a,b],i)=>({i,x:a===.5?L.cx:a?L.w-z.r-16:z.r+16,y:b?L.h-z.b/2+1:z.b/2-3,dx:0,dy:0})); };

// ---------- la vie des chenilles ----------
const angle=a=>{ while(a>Math.PI) a-=TAU; while(a<-Math.PI) a+=TAU; return a; };
const anneaux=q=>{ const R=[],pas=G.RA*1.24; let d=0,k=1,px=q.x,py=q.y; for(const [x,y] of q.tr){ const l=dist(px,py,x,y); if(l>0) while(d+l>=k*pas&&R.length<q.n){ const u=(k*pas-d)/l; R.push([lerp(px,x,u),lerp(py,y,u)]); k++; } d+=l; px=x; py=y; if(R.length>=q.n) break; } return R; };
function pense(q,dt){ const K=G.K; q.pens-=dt; if(q.pens<=0){ q.pens=hasard(...K.pens); let m=null,b=1e9; for(const z of G.fr){ const d=dist(q.x,q.y,z.x,z.y)*(z.t==='etoile'?.8:1)*hasard(...K.flair); if(d<b){ b=d; m=z; } } q.vise=m; q.dev=hasard(-K.dev,K.dev); }
  if(q.vise&&!G.fr.includes(q.vise)) q.vise=null; if(q.vise) q.but=Math.atan2(q.vise.y-q.y,q.vise.x-q.x)+q.dev*clamp(dist(q.x,q.y,q.vise.x,q.vise.y)/160,0,1);
  const x=q.x+Math.cos(q.a)*G.RT*2.6,y=q.y+Math.sin(q.a)*G.RT*2.6; for(const r of G.c) if(r!==q) for(const [u,v] of r.A) if(dist(x,y,u,v)<G.RA*2.2){ const cote=Math.sign(angle(Math.atan2(v-q.y,u-q.x)-q.a))||1; q.but=q.a-cote*1.5; return; } }
function cogne(q,x,y){ q.aie=G.K.aie; q.inv=G.K.inv; const perdus=Math.min(G.K.perd,q.n-3); if(perdus>0){ for(const [u,v] of q.A.slice(q.n-perdus)) pousse('baie_'+NOMS[q.i],clamp(u,G.z.x+22,G.z.x+G.z.w-22),clamp(v,G.z.y+22,G.z.y+G.z.h-22)); q.n-=perdus; } q.a=q.but=Math.atan2(q.y-y,q.x-x); q.libre=.4; if(G.r) R.ev('cogne',q.i,Math.round(q.x),Math.round(q.y)); else choc(q.x,q.y,!q.robot); }
const choc=(X,Y,mien)=>{ if(mien){ J.son.aie(); J.vibre(30); } J.eclats(X,Y,8,'#FFFFFF',110); }, goute=(etoile,i,X,Y,mien)=>{ if(etoile){ if(mien) J.son.etoile(5); J.eclats(X,Y,12,'#FFE07A',160); } else { if(mien){ J.son.miam(); J.vibre(10); } J.eclats(X,Y,6,JC[NOMS[i]][0],100); } };
function mange(q,z){ G.fr.splice(G.fr.indexOf(z),1); G.neuf=1; const e2=z.t==='etoile'; if(e2) q.turbo=4; q.plus+=e2?3:1; if(G.r) R.ev('mange',q.i,z.id,e2?1:0,Math.round(z.x),Math.round(z.y)); else goute(e2,q.i,z.x,z.y,!q.robot); if(!e2&&!z.t.startsWith('baie')) J.apres(hasard(.5,1.3),()=>{ if(G.etat==='joue') pousse(fruit()); }); q.bos.push(0); q.hum=.4; }
// avancer d'un petit pas : la même règle pour l'hôte et pour celui qui devine la suite
function bougeC(q,dt,main){ const K=G.K,z=G.z,m2=G.RT*.9; let vers=q.libre>0?q.a:q.but;
  if(!main&&!q.robot){ const X=q.x+Math.cos(q.a)*42,Y=q.y+Math.sin(q.a)*42; if(X<z.x+m2||X>z.x+z.w-m2||Y<z.y+m2||Y>z.y+z.h-m2){ q.but=vers=Math.atan2(z.y+z.h/2-q.y,z.x+z.w/2-q.x); } }
  q.a=angle(q.a+clamp(angle(vers-q.a),-5.6*dt,5.6*dt)); const av=q.robot&&G.n===1?q.n-G.c[0].n:0, v=G.k*(q.robot?K.vo*(av>K.av?K.len:av<-K.re?K.vit:1):K.v)*(q.turbo>0?1.5:1)*(q.aie>0?.35:1); q.x+=Math.cos(q.a)*v*dt; q.y+=Math.sin(q.a)*v*dt; q.x=clamp(q.x,z.x+m2,z.x+z.w-m2); q.y=clamp(q.y,z.y+m2+4,z.y+z.h-m2);
  for(const r of G.dur){ const d=dist(q.x,q.y,r.x,r.y),m=r.r+G.RT*.72; if(d<m){ const u=(q.x-r.x)/(d||1),w=(q.y-r.y)/(d||1); q.x=r.x+u*m; q.y=r.y+w*m; if(q.robot) q.dev+=dt*3; } } }
// ce qui se passe pendant un pas de jeu : avancer, manger, se cogner
function vit(dt){
    for(const q of G.c){ q.inv=Math.max(0,q.inv-dt); q.aie=Math.max(0,q.aie-dt); q.turbo=Math.max(0,q.turbo-dt); q.hum=Math.max(0,q.hum-dt); q.libre=Math.max(0,(q.libre||0)-dt); if(q.plus>0){ q.tp+=dt; if(q.tp>.13){ q.tp=0; q.plus--; q.n++; } } q.bos=q.bos.map(b=>b+dt*16).filter(b=>b<q.n+4);
      if(q.robot) pense(q,dt); bougeC(q,dt,G.r?q.tenu:G.man.find(m=>m.i===q.i&&m.doigt));
      const t0=q.tr[0]; if(!t0||dist(t0[0],t0[1],q.x,q.y)>=3) q.tr.unshift([q.x,q.y]); const max=Math.ceil((q.n+q.plus+4)*G.RA*1.24/3)+4; if(q.tr.length>max) q.tr.length=max; q.A=anneaux(q);
      for(const y of G.fr.slice()) if(y.u>.4&&dist(q.x,q.y,y.x,y.y)<G.RT+15*G.k) mange(q,y);
      if(!G.r&&q.turbo>0&&Math.random()<.5){ const d=q.A[q.A.length-1]||[q.x,q.y]; J.part({x:d[0],y:d[1],vx:hasard(-20,20),vy:hasard(-20,20),r:hasard(4,8),c:'#FFE07A',vie:.5}); } }
    for(const q of G.c){ if(q.inv>0) continue; for(const r of G.c){ if(r===q) continue; const h=[r.x,r.y]; let choc=r.inv<=0&&dist(q.x,q.y,h[0],h[1])<G.RT*1.5?h:null; if(!choc) for(const a of r.A) if(dist(q.x,q.y,a[0],a[1])<G.RT*.72+G.RA*.8){ choc=a; break; } if(choc){ cogne(q,choc[0],choc[1]); break; } } } }
function pre(){ const q=J.x,t=J.t,k=G.k; const tete=G.c.slice().sort((a,b)=>(b.n+b.plus)-(a.n+a.plus))[0];
    for(const r of G.dur) if(r.t==='pierre') J.sp('pierre',r.x,r.y,.66*k);
    for(const y of G.fr){ const u=y.u*(1+Math.sin(t*4+y.d)*.05), Y=y.y+Math.sin(t*3+y.d)*2; J.ellipse(y.x,y.y+15*k,12*k*y.u,3.6*k,'rgba(18,59,42,.22)'); if(y.t==='etoile'){ J.sp('halo',y.x,Y,.62*k*u); J.sp('etoile',y.x,Y,.46*k*u,Math.sin(t*2)*.14); } else if(y.t.startsWith('baie')) J.sp('an_'+y.t.slice(5)+'_1',y.x,Y,.42*k*u); else J.sp(y.t,y.x,Y,.6*k*u); }
    for(const v of G.c.slice().sort((a,b)=>a.y-b.y)){ const n=NOMS[v.i], cl=v.inv>0&&Math.floor(t*12)%2?.45:1, LA=v.A; for(let i=LA.length-1;i>=0;i--){ const [x,y]=LA[i]; let r=G.RA*(1-.35*Math.max(0,(i-LA.length+5)/6)); for(const b of v.bos) r*=1+.34*Math.exp(-((i-b)**2)/2.4); J.ellipse(x,y+r*.86,r*.9,r*.3,'rgba(18,59,42,.2)'); J.sp(`an_${n}_${i%2}`,x,y+Math.sin(t*9-i*.9)*(G.etat==='joue'?.9:.3),r/18,0,false,cl); }
      const h=G.RT, x=v.x, y=v.y, ox=Math.cos(v.a), oy=Math.sin(v.a), pres=v.hum>0||G.fr.some(w=>dist(w.x,w.y,x,y)<54*k); J.ellipse(x,y+h*.88,h*.9,h*.28,'rgba(18,59,42,.24)'); const ec=v.hum>0?1+Math.sin(v.hum*24)*.08:1; J.sp('tete_'+n+(pres&&v.aie<=0?'_o':''),x,y,h/24*ec,v.aie>0?Math.sin(t*40)*.16:Math.sin(t*3+v.i)*.04,false,cl);
      const a=q.globalAlpha; q.globalAlpha=a*cl; for(const d of [-1,1]){ const X=x+d*h*.35,Y=y-h*.14; J.rond(X,Y,h*.33,'#FFFFFF'); if(v.aie>0){ q.strokeStyle='#4A1B36'; q.lineWidth=h*.12; q.lineCap='round'; q.beginPath(); q.moveTo(X-h*.14,Y-h*.14); q.lineTo(X+h*.14,Y+h*.14); q.moveTo(X+h*.14,Y-h*.14); q.lineTo(X-h*.14,Y+h*.14); q.stroke(); } else { J.rond(X+ox*h*.11,Y+oy*h*.11,h*.21,'#4A1B36'); J.rond(X+ox*h*.11-h*.06,Y+oy*h*.11-h*.08,h*.08,'#FFFFFF'); } } q.globalAlpha=a;
      if(v===tete&&G.t>4) J.sp('couronne',x,y-h*.86,.54*k,Math.sin(t*3)*.05); }
    for(const r of G.dur) if(r.t!=='pierre') J.sp('champ_rouge',r.x,r.y+15*k,.56*k); }
J.ecrans.chenilles={ sortie:'ensemble', fonds:['chenilles'], sprites:()=>[...J.communs,'fraise','poire','myrtille','pierre','champ_rouge','couronne',...NOMS.flatMap(n=>[`an_${n}_0`,`an_${n}_1`,'tete_'+n,'tete_'+n+'_o']),...J.JOUEURS.map(j=>J.maison(j))],
  charger:pa=>{ const n=pa.n||2; if(!G||G.n!==n||!J.ecran) G={n}; return J.fond('chenilles',fond,J.L.w,J.L.h,'n'+(n===1?1:2)); },
  placer(){ const L=J.L; J.boutons=[]; if(!G||!G.c) return; const z=geo(G.n), v=G.z; if(v.w!==z.w||v.h!==z.h){ const X=x=>z.x+(x-v.x)*z.w/v.w,Y=y=>z.y+(y-v.y)*z.h/v.h; for(const q of G.c){ q.x=X(q.x); q.y=Y(q.y); q.tr=q.tr.map(([a,b])=>[X(a),Y(b)]); } for(const q of [...G.fr,...G.dur]){ q.x=X(q.x); q.y=Y(q.y); } } G.z=z; placeManettes(); J.bouton(G.n===1?{x:42,y:46,r:25,ep:5,icone:'i_pause',action:J.menuPause}:{x:L.cx,y:z.b/2-6,r:24,ep:5,icone:'i_pause',action:J.menuPause}); },
  entrer(pa){ prepare(pa.n||2); for(const q of G.c) q.A=anneaux(q); this.placer(); J.son.musique('chenilles'); }, pret(){ J.decompte(()=>{ G.etat='joue'; }); },
  maj(dt){ for(const m of G.man){ const d=m.doigt; if(d&&d.manette){ const x=d.x-m.x,y=d.y-m.y,n=Math.hypot(x,y),q=G.c[m.i],lim=G.z.r*.46; m.dx=x*Math.min(1,lim/(n||1)); m.dy=y*Math.min(1,lim/(n||1)); if(n>7) q.but=Math.atan2(y,x); } else { m.dx*=Math.exp(-dt*14); m.dy*=Math.exp(-dt*14); if(d){ const q=G.c[m.i]; if(dist(d.x,d.y,q.x,q.y)>12) q.but=Math.atan2(d.y-q.y,d.x-q.x); } } }
    if(G.etat!=='joue') return; G.t+=dt; const reste=DUREE-G.t, z=G.z; if(reste<=G.bip&&G.bip>0){ G.bip--; J.son.tic(); J.vibre(12); } if(reste<=0){ this.finit(); return; }
    G.etoile-=dt; if(G.etoile<=0){ G.etoile=hasard(9,14); if(!G.fr.some(q=>q.t==='etoile')) pousse('etoile'); }
    vit(dt); },
  finit(){ if(G.etat==='fini') return; G.etat='fini'; J.son.compte(0); const T=G.c.slice().sort((a,b)=>(b.n+b.plus)-(a.n+a.plus)), S=[]; for(const q of G.c) S[q.i]=q.n+q.plus; J.finMulti({ordre:T.map(q=>q.i),scores:S,jeu:'chenilles',n:G.n,egal:S[T[0].i]===S[T[1].i]}); },
  dessine(){ const L=J.L,q=J.x,t=J.t,z=G.z,k=G.k; J.poseFond('chenilles'); pre();
    // le temps qui passe
    const reste=clamp(1-G.t/DUREE,0,1), hx=L.cx, hy=G.n===1?46:L.h-z.b/2+2, hr=G.n===1?27:25, bat=G.bip<10?1+Math.abs(Math.sin(t*6))*.1:1; J.rond(hx,hy+4,hr*bat,'rgba(8,47,58,.45)'); J.rond(hx,hy,hr*bat,'#FFF6E0'); q.fillStyle=G.bip<10?'#E9457A':'#FFBE3B'; q.beginPath(); q.moveTo(hx,hy); q.arc(hx,hy,(hr-5)*bat,-Math.PI/2,-Math.PI/2+TAU*reste); q.closePath(); q.fill(); if(G.bip<10) J.txt(String(Math.max(0,G.bip+1>9?9:G.bip+1)),hx,hy+1,24,'#8E1F4C');
    // manettes
    for(const m of G.man){ const j=J.JOUEURS[m.i],R=z.r; J.rond(m.x,m.y+6,R,'rgba(8,30,40,.38)'); J.rond(m.x,m.y,R,j.c[2]); q.strokeStyle='rgba(255,255,255,.55)'; q.lineWidth=4; q.lineCap='round'; q.lineJoin='round'; for(let i=0;i<4;i++){ q.save(); q.translate(m.x,m.y); q.rotate(i*Math.PI/2); q.beginPath(); q.moveTo(-6,-R+15); q.lineTo(0,-R+9); q.lineTo(6,-R+15); q.stroke(); q.restore(); } J.rond(m.x+m.dx,m.y+m.dy+5,R*.55,'rgba(8,30,40,.3)'); J.rond(m.x+m.dx,m.y+m.dy,R*.55,j.c[1]); J.rond(m.x+m.dx-R*.18,m.y+m.dy-R*.2,R*.13,'rgba(255,255,255,.55)'); }
    if(G.n===1&&!G.touche&&!J.fenetre&&!J.trans){ const m=G.man[0],a=t*1.7; J.main(m.x+Math.cos(a)*z.r*.5,m.y+Math.sin(a)*z.r*.5,1); } },
  bas(d){ const z=G.z; let m; if(G.n<=2){ m=G.n===1?G.man[0]:G.man[d.y>J.L.cy?0:1]; d.manette=G.n===1?d.y>z.y+z.h:d.y>z.y+z.h||d.y<z.y; } else { let b=1e9; for(const w of G.man){ const v=dist(d.x,d.y,w.x,w.y); if(v<b){ b=v; m=w; } } if(b>z.r+90) return; d.manette=true; } if(m.doigt) return; m.doigt=d; d.man=m; G.touche=true; },
  haut(d){ if(d.man&&d.man.doigt===d) d.man.doigt=null; } };
J.chenillesEtat=()=>G;

// ================= Chacun son écran : un pré de 400 sur 520 pour tous, que chaque appareil agrandit =================
const PRE={x:0,y:0,w:400,h:520}, PASM=1000/60, TOUTES=()=>['fraise','poire','myrtille','pierre','champ_rouge','couronne',...NOMS.flatMap(n=>[`an_${n}_0`,`an_${n}_1`,'tete_'+n,'tete_'+n+'_o'])];
const geoN=()=>{ const L=J.L, hT=75, e2=Math.min((L.w-30)/PRE.w,(L.h-hT-142)/PRE.h), w=PRE.w*e2, h=PRE.h*e2, y=hT+Math.min(26,Math.max(0,L.h-hT-172-h)*.3), rb=L.h-y-h; return {x:(L.w-w)/2,y,w,h,e:e2,R:clamp(rb/2-17,48,86),my:y+h+rb/2+2}; };
const fondN=(D,w,h)=>fond(D,w,h,geoN()), n2=v=>+v.toFixed(2), n1=v=>+v.toFixed(1);
const etatC=q=>[n1(q.x),n1(q.y),n2(q.a),n2(q.but),q.n,q.plus,n2(q.aie),n2(q.turbo),n2(q.inv),n2(q.libre||0),(q.robot?1:0)+(q.tenu?2:0)], deC=(a,q)=>{ [q.x,q.y,q.a,q.but,q.n,q.plus,q.aie,q.turbo,q.inv,q.libre]=a; q.robot=!!(a[10]&1); q.tenu=!!(a[10]&2); return q; };
const listeF=()=>G.fr.map(z=>[z.id,z.t,Math.round(z.x),Math.round(z.y)]), vueC=()=>{ G.moi=G.c.find(q=>q.i===R.moi); G.man=[]; G.b=[0,0]; G.centre=()=>[J.L.cx,geoN().my]; };
// le corps suit la tête : chaque anneau reste sur la trace
const traine=q=>{ const t0=q.tr[0]; if(!t0||dist(t0[0],t0[1],q.x,q.y)>=3) q.tr.unshift([q.x,q.y]); const max=Math.ceil((q.n+q.plus+4)*G.RA*1.24/3)+4; if(q.tr.length>max) q.tr.length=max; q.A=anneaux(q); };
R.ajoute('chenilles',{ musique:'chenilles',
  cree(P){ const dif=J.dif(), K=NIV[dif], coins=J.coins(P.length); G={r:true,dif,K,n:P.length,z:PRE,k:1,RA:11.6,RT:16.4,etat:'joue',t:0,fr:[],dur:[],c:[],etoile:9,bip:10,num:0,duree:R.court?14:DUREE}; G.dur=K.dur.map(([t,a,b,c2,d,r])=>({t,x:Math.round(400*hasard(a,b)),y:Math.round(520*hasard(c2,d)),r}));
    P.forEach((i,k)=>{ const [a,b]=coins[k],x=400*(a?.82:.18),y=520*(b?.86:.14),an=a?(b?-Math.PI/2:Math.PI):(b?0:Math.PI/2),q={i,x,y,a:an,but:an,tr:[],n:5,plus:0,tp:0,turbo:0,aie:0,inv:0,libre:0,robot:false,tenu:false,bos:[],hum:0,pens:hasard(0,.4),A:[],dev:0}; for(let d=3;d<9*G.RA*1.3;d+=3) q.tr.push([x-Math.cos(an)*d,y-Math.sin(an)*d]); q.A=anneaux(q); G.c.push(q); }); for(let i=0;i<K.fr+P.length;i++) pousse(fruit()); vueC(); return G; },
  tout:()=>({df:G.dif,dur:G.dur,du:G.duree,f:listeF(),c:G.c.map(q=>[q.i,etatC(q),q.tr.filter((_,k)=>k%4===0).map(p2=>p2.map(Math.round))])}),
  lis(d){ const dif=J.difLue(d.df); G={r:true,dif,K:NIV[dif],n:d.c.length,z:PRE,k:1,RA:11.6,RT:16.4,etat:'joue',t:0,duree:d.du,dur:d.dur,fr:d.f.map(([id,t,x,y])=>({id,t,x,y,u:1,d:id%6})),mange:new Map(),c:d.c.map(([i,a,tr])=>({...deC(a,{}),i,tr,bos:[],hum:0,A:[],dev:0,ex:0,ey:0}))}; for(const q of G.c) q.A=anneaux(q); vueC(); return G; },
  photo:()=>G.c.map(etatC), geste(N,i,d){ const q=G.c.find(z=>z.i===i); if(typeof d==='number'){ q.tenu=true; q.but=d; } else q.tenu=false; }, robot(N,i,v){ const q=G.c.find(z=>z.i===i); q.robot=v; q.tenu=false; },
  pas(N,dt){ G.t+=dt; if(G.t>=G.duree){ const T=G.c.slice().sort((a,b)=>(b.n+b.plus)-(a.n+a.plus)), S=[0,0,0,0]; for(const q of G.c) S[q.i]=q.n+q.plus; G.etat='fini'; R.finit({ordre:T.map(q=>q.i),scores:S,egal:S[T[0].i]===S[T[1].i]}); return; } G.etoile-=dt; if(G.etoile<=0){ G.etoile=hasard(9,14); if(!G.fr.some(q=>q.t==='etoile')) pousse('etoile'); } vit(dt); if(G.neuf){ G.neuf=0; R.ev('fr',listeF()); } },
  effet(N,[k,a,b,c2,d,e2]){ const hote=R.role==='hote'; if(k==='fr'){ if(hote) return; const av=new Map(G.fr.map(z=>[z.id,z])); G.fr=a.map(([id,t,x,y])=>{ const v=av.get(id); if(v) return v; const z={id,t,x,y,u:0,d:id%6}; J.anime(z,{u:1},.5,'ressort'); return z; }); return; }
    const q=G.c.find(z=>z.i===a), mien=a===R.moi; if(k==='mange'){ if(!hote){ if(mien&&G.mange.has(b)) return; q.bos.push(0); q.hum=.4; } goute(c2,a,...ecr(d,e2),mien); } else if(k==='cogne'&&(hote||!mien)) choc(...ecr(b,c2),mien); },
  // chez le joueur : les autres un peu dans le passé, entre deux états reçus ; la mienne devinée jusqu'à maintenant avec mes gestes
  suit(N,dt,j){ const v=R.autour(R.ta()), e=R.dernier(); if(!e){ return; } G.t=Math.max(0,R.tj()/1000); G.c.forEach((q,k)=>{ q.bos=q.bos.map(b=>b+dt*16).filter(b=>b<q.n+4); q.hum=Math.max(0,q.hum-dt); if(q!==G.moi){ const a=v.a[k],b=v.b[k]; deC(b,q); if(dist(a[0],a[1],b[0],b[1])<60){ q.x=lerp(a[0],b[0],v.u); q.y=lerp(a[1],b[1],v.u); } q.a=a[2]+angle(b[2]-a[2])*clamp(v.u,0,1); traine(q); return; }
      const p2=deC(e.s[k],{tr:0,dev:0}), G2=j.mes.slice(), aie0=q.aie, tm=Math.max(e.t,R.tm()); let t=e.t; const passe=()=>{ while(G2.length&&G2[0].t<=t){ const g2=G2.shift(); this.geste2(p2,g2.d); } }; passe(); for(let n=0;n<48&&t<tm-.01;n++){ const d=Math.min(PASM,tm-t); t+=d; if(d>16) passe(); for(const c2 of ['aie','turbo','inv','libre']) p2[c2]=Math.max(0,p2[c2]-d/1000); bougeC(p2,d/1000,p2.tenu); }
      let ex=q.px===undefined?0:q.px+Math.cos(q.a)*(q.v||0)*dt-p2.x, ey=q.px===undefined?0:q.py+Math.sin(q.a)*(q.v||0)*dt-p2.y; if(Math.hypot(ex,ey)>70||Math.hypot(ex,ey)<.3) ex=ey=0; const u=Math.exp(-dt*9); q.v=Math.hypot(p2.x-(q.qx??p2.x),p2.y-(q.qy??p2.y))/Math.max(.001,dt); if(q.v>200) q.v=0; q.qx=p2.x; q.qy=p2.y; const {x,y}=p2; Object.assign(q,p2,{tr:q.tr,x:x+ex*u,y:y+ey*u}); q.px=q.x; q.py=q.y; traine(q); if(q.aie>.3&&aie0<=.05) choc(...ecr(q.x,q.y),true);
      const T=performance.now(); for(const [id,t2] of G.mange) if(T-t2>900) G.mange.delete(id); for(const z of G.fr) if(!G.mange.has(z.id)&&z.u>.4&&dist(q.x,q.y,z.x,z.y)<G.RT+15){ G.mange.set(z.id,T); q.bos.push(0); q.hum=.4; goute(z.t==='etoile',q.i,...ecr(z.x,z.y),true); } }); },
  geste2(q,d){ if(typeof d==='number'){ q.tenu=true; q.but=d; } else q.tenu=false; },
  ecran:{ fonds:['chenilles_r'], sprites:TOUTES, charger:()=>J.fond('chenilles_r',fondN), placer(){},
    maj(N,dt){ const z=geoN(), d=G.doigt, moi=G.moi; const T=performance.now(), reste=G.duree-R.tj()/1000; if(R.role==='hote') G.t=Math.max(0,R.tj()/1000); if(reste<=10&&reste>0&&Math.ceil(reste)!==G.tic){ G.tic=Math.ceil(reste); J.son.tic(); J.vibre(12); }
      for(const q of G.c) if(q.turbo>0&&q.A.length&&Math.random()<dt*30){ const [X,Y]=ecr(...q.A[q.A.length-1]); J.part({x:X,y:Y,vx:hasard(-20,20),vy:hasard(-20,20),r:hasard(4,8),c:'#FFE07A',vie:.5}); }
      if(d&&moi){ let a=null; if(d.manette){ const x=d.x-J.L.cx,y=d.y-z.my,n=Math.hypot(x,y),l=z.R*.46; G.b=[x*Math.min(1,l/(n||1)),y*Math.min(1,l/(n||1))]; if(n>7) a=Math.atan2(y,x); } else { const [X,Y]=ecr(moi.x,moi.y); if(dist(d.x,d.y,X,Y)>12) a=Math.atan2(d.y-Y,d.x-X); } if(a!==null&&R.tj()>-150){ a=n2(a); if(G.dit===undefined||Math.abs(angle(a-G.dit))>.03&&T-G.tdit>30||T-G.tdit>140){ G.dit=a; G.tdit=T; R.geste(a); } } } else { G.b=G.b.map(v=>v*Math.exp(-dt*14)); if(G.dit!==undefined){ G.dit=undefined; R.geste(null); } } },
    dessine(){ const L=J.L,q=J.x,t=J.t,z=geoN(),reste=clamp(1-R.tj()/1000/G.duree,0,1); J.poseFond('chenilles_r'); q.save(); q.translate(z.x,z.y); q.scale(z.e,z.e); const fr=G.fr; if(G.mange) G.fr=fr.filter(w=>!G.mange.has(w.id)); pre(); G.fr=fr;
      if(G.moi&&G.t<4){ const m=G.moi,Y=m.y-62-Math.abs(Math.sin(t*5))*12,a=clamp(4-G.t,0,1); q.globalAlpha=a; for(const [c2,l] of [['#FFFFFF',11],[J.JOUEURS[m.i].c[1],5]]){ q.strokeStyle=q.fillStyle=c2; q.lineWidth=l; q.lineJoin='round'; q.beginPath(); q.moveTo(m.x-13,Y-12); q.lineTo(m.x+13,Y-12); q.lineTo(m.x,Y+7); q.closePath(); q.stroke(); q.fill(); } q.globalAlpha=1; } for(const v of G.c) if(v.robot) J.txt('ordi',v.x,v.y-46,14,'#FFFFFF',{bord:'#1F6E42',ep:4}); q.restore();
      // en haut : chacun sa petite tête et sa longueur, et le temps qui passe
      const x0=R.coin()?70:14,x1=L.w-70,n=G.c.length,l=Math.min(92,(x1-x0-(n-1)*7)/n),tete=Math.max(...G.c.map(v=>v.n+v.plus)); G.c.forEach((v,k)=>{ const c2=J.JOUEURS[v.i].c,m=v.i===R.moi,X=(x0+x1)/2+(k-(n-1)/2)*(l+7); J.boite(X-l/2,20,l,40,20,m?c2[1]:'#FFF6E0',4); if(m){ q.strokeStyle='#FFFFFF'; q.lineWidth=2.6; J.rr(X-l/2+2.5,22.5,l-5,35,17); q.stroke(); } const e2=l<80?.8:1, xt=X-l/2+20*e2; J.sp('tete_'+NOMS[v.i],xt,43,.58*e2); for(const d of [-1,1]){ J.rond(xt+d*4.9*e2,41.4,4.6*e2,'#FFFFFF'); J.rond(xt+d*4.4*e2+1,41.800,2.8*e2,'#4A1B36'); } J.txt(String(v.n+v.plus),X+(l<80?14:13),41,l<80?20:24,m?'#FFFFFF':c2[2]); if(v.n+v.plus===tete&&G.t>4) J.sp('couronne',xt,28,.36*e2,-.1); });
      const hx=L.w-36,bat=reste*G.duree<10?1+Math.abs(Math.sin(t*6))*.1:1; J.rond(hx,43,25*bat,'rgba(8,47,58,.45)'); J.rond(hx,40,25*bat,'#FFF6E0'); q.fillStyle=reste*G.duree<10?'#E9457A':'#FFBE3B'; q.beginPath(); q.moveTo(hx,40); q.arc(hx,40,20*bat,-Math.PI/2,-Math.PI/2+TAU*reste); q.closePath(); q.fill(); if(reste*G.duree<10) J.txt(String(Math.ceil(reste*G.duree)),hx,41,23,'#8E1F4C');
      if(R.joue()){ const j=J.JOUEURS[R.moi],r=z.R,x=L.cx,y=z.my,[dx,dy]=G.b; J.rond(x,y+7,r+3,'rgba(8,30,40,.38)'); J.rond(x,y,r+3,'#FFFFFF'); J.rond(x,y,r,j.c[2]); q.strokeStyle='rgba(255,255,255,.65)'; q.lineWidth=5; q.lineCap='round'; q.lineJoin='round'; for(let i=0;i<4;i++){ q.save(); q.translate(x,y); q.rotate(i*Math.PI/2); q.beginPath(); q.moveTo(-8,-r+18); q.lineTo(0,-r+10); q.lineTo(8,-r+18); q.stroke(); q.restore(); } J.rond(x+dx,y+dy+6,r*.55,'rgba(8,30,40,.3)'); J.rond(x+dx,y+dy,r*.55,j.c[1]); J.rond(x+dx-r*.18,y+dy-r*.2,r*.13,'rgba(255,255,255,.55)'); } },
    dessus(){ if(R.joue()&&!G.touche&&!J.fenetre&&!J.trans&&R.tj()<9000){ const z=geoN(),a=J.t*1.7; J.main(J.L.cx+Math.cos(a)*z.R*.5,z.my+Math.sin(a)*z.R*.5,1); } },
    bas(d){ const z=geoN(); if(G.doigt) return; d.manette=d.y>z.y+z.h+4; G.doigt=d; G.touche=true; }, haut(d){ if(G.doigt===d) G.doigt=null; } } });
const ecr=(x,y)=>{ const z=geoN(); return [z.x+x*z.e,z.y+y*z.e]; };
})();
