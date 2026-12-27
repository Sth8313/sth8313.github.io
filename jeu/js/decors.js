'use strict';
/* Le jardin d'Ellana — catalogue des images, décors et personnages animés. */
(()=>{
const A=Dess, {f,g,spl,c,e,p,s,o,rng,K}=A;
const M=J.modele;
// ---------- objets ----------
M('etoile',92,94,46,48,D=>A.etoile(D),1.3); M('etoile0',92,94,46,48,D=>A.etoile(D,{face:false})); M('etoileD',92,94,46,48,D=>A.etoile(D,{ferme:true})); M('halo',136,136,68,68,D=>c(0,0,66,D.rad([[0,'#FFF3B0',.85],[.45,'#FFE07A',.38],[1,'#FFE07A',0]])),.6);
M('fraise',64,74,32,37,A.fraise,1.3); M('myrtille',56,58,28,27,A.myrtille,1.3); M('poire',60,78,28,42,A.poire,1.3);
M('champ_rouge',144,150,72,138,D=>A.champignon(D)); M('champ_or',144,150,72,138,D=>A.champignon(D,{cap:['#FFE08A','#FFB53B','#D97A1F']})); M('champ_bleu',144,150,72,138,D=>A.champignon(D,{cap:['#7FD8DC','#3FA9B8','#1C6E86']}));
M('paq',80,80,40,40,D=>A.paquerette(D),1.5); M('paqR',80,80,40,40,D=>A.paquerette(D,{pet:['#FFC7DA','#F596B7']})); M('goutte',44,56,22,36,()=>A.goutte(16)); M('pierre',84,62,42,34,A.pierre,1.2); M('flaque',84,56,42,28,A.flaque,1.2); M('feuille',74,112,37,106,D=>A.feuille(D));
M('nenuphar',176,84,88,38,D=>A.nenuphar(D,{rx:80}),1.1); M('nenuphar2',176,84,88,38,D=>e(0,8,80,26,'#0A4A50',0,o(.7))+e(0,4,80,26,'#146457')+e(0,0,80,26,D.lin([[0,'#7FD693'],[1,'#2E9C72']]))+[-160,-120,-60,-20,20,60,120,160].map(a=>s(`M0 0L${f(Math.cos(a*Math.PI/180)*68)} ${f(Math.sin(a*Math.PI/180)*22)}`,'#D4F6BE',2,o(.45))).join(''),1.1); M('lotus',72,54,36,46,A.lotus); M('doigt',92,120,44,14,A.doigt,.8); M('note0',40,50,18,28,()=>A.note('#FFF6E0')); M('note1',56,56,26,32,()=>A.note('#FFF6E0',1)); M('lune',150,150,75,75,D=>A.lune(D,34,{visage:true}),1.6); M('nuage',130,62,62,45,()=>A.nuage('#FFFFFF',1)); M('luciole',24,24,12,12,D=>c(0,0,11,D.rad([[0,'#FFF3A0',.95],[.3,'#FFF3A0',.5],[1,'#FFF3A0',0]]))+c(0,0,2.4,'#FFFBE0'));
const GC={vert:[['#A9EE8E','#4FC06B','#1F8455'],'#E9FBC9','fleur'],or:[['#FFE08A','#FFB53B','#D97A1F'],'#FFF6D0','couronne'],bleu:[['#A8DCFF','#4FA0EE','#2B62B8'],'#E3F4FF','noeud'],rose:[['#FFC1D6','#F27AA4','#C2447A'],'#FFEAF1','feuille'],turq:[['#B5F5E8','#35BFB0','#0F7F80'],'#E6FFF9',''],viol:[['#D9C9FF','#9A80E0','#5D45A8'],'#F3EDFF','fleur']};
for(const n in GC){ const [col,ventre,chapeau]=GC[n]; for(const [suf,q] of [['',{}],['_c',{clos:true}],['_o',{chante:true}]]) M('gren_'+n+suf,150,138,75,126,D=>A.grenouille(D,{col,ventre,chapeau,...q}),1.15); }
for(const n in A.AMIS) for(const [suf,q] of [['',{}],['_c',{clos:true}],['_j',{joie:true}]]) M('ami_'+n+suf,178,158,89,146,D=>A.AMIS[n](D,q),1.1);
M('car_corps',250,186,126,178,A.carCorps,1.15); M('car_visage',92,90,-34,162,A.carVisage,1.15);
J.maison=(m,n)=>{ const nom=`car_m_${m.toit}_${m.coq}_${m.guir?1:0}_${n?1:0}`; if(!J.modeles[nom]) M(nom,170,250,110,238,D=>A.carMaison(D,{toit:m.toit,coq:m.coq,guir:!!m.guir,neige:!!n}),1.15); return nom; };
J.saison=()=>{ const d=new Date(),x=(d.getMonth()+1)*100+d.getDate(); return x>=1221||x<320?'hiver':x<621?'printemps':x<923?'ete':'automne'; };

// ---------- icônes ----------
const I=(n,fn,z=1.6)=>M('i_'+n,48,48,24,24,fn,z), R='#E9457A',F='#A32857';
I('jouer',()=>`<path d="M-7 -13L13 0L-7 13Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>`); I('pause',()=>`<rect x="-9.500" y="-10" width="7" height="20" rx="3.500" fill="${F}"/><rect x="2.500" y="-10" width="7" height="20" rx="3.500" fill="${F}"/>`);
I('maison',()=>p('M-14 0L0 -13L14 0V11a3 3 0 0 1 -3 3h-22a3 3 0 0 1 -3 -3Z',R,`stroke="${R}" stroke-width="4" stroke-linejoin="round"`)+p('M-5 14V5.500a5 5 0 0 1 10 0V14Z','#FFF6E0')); I('retour',()=>s('M-6 -11L-13 -3.500L-6 4M-12 -3.500H5A8.500 8.500 0 0 1 5 13.500H-4',F,5)); I('recommence',()=>s('M9 -8A12 12 0 1 0 12 2M11.500 -15V-7H3.500',F,5)); I('idee',()=>p('M0 -15A12 12 0 0 0 -7.500 6.300C-5.700 8 -5.200 9 -5 10.500H5C5.200 9 5.700 8 7.500 6.300A12 12 0 0 0 0 -15Z','#FFC53D')+s('M-5 -5A5.500 5.500 0 0 1 -1 -9.500','#FFFFFF',2.600)+s('M-4 15H4',F,3.600));
const hp=p('M-14 -5H-8L0 -12V12L-8 5H-14Z',F,`stroke="${F}" stroke-width="3" stroke-linejoin="round"`); I('son',()=>hp+s('M6 -6A8 8 0 0 1 6 6M10 -11A14 14 0 0 1 10 11',F,3.600)); I('muet',()=>hp+s('M6 -6L16 6M16 -6L6 6',R,4)); I('coche',()=>s('M-10 1L-3 8L11 -8','#FFFFFF',6)); I('croix',()=>s('M-9 -9L9 9M9 -9L-9 9',F,6)); I('plus',()=>s('M-11 0H11M0 -11V11',R,7)); I('gauche',()=>s('M5 -10L-6 0L5 10','#FFFFFF',6.500)); I('droite',()=>s('M-5 -10L6 0L-5 10','#FFFFFF',6.500)); I('haut',()=>s('M0 13V-11M-11 0L0 -12L11 0','#FFFFFF',7)); I('tourne',()=>s('M9 -8A12 12 0 1 0 12 2M11.500 -15V-7H3.500','#FFFFFF',5)); I('droiteF',()=>s('M-5 -10L6 0L-5 10',F,6.500)); I('gaucheF',()=>s('M5 -10L-6 0L5 10',F,6.500));
I('maisonB',()=>p('M-14 0L0 -13L14 0V11a3 3 0 0 1 -3 3h-22a3 3 0 0 1 -3 -3Z','#FFFFFF','stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"')+p('M-5 14V5.500a5 5 0 0 1 10 0V14Z',R)); I('etoile',D=>g(0,1,.62,A.etoile(D,{face:false}))); I('cadenas',()=>s('M-6 -2V-6A6 6 0 0 1 6 -6V-2',F,4)+`<rect x="-10" y="-3" width="20" height="15" rx="4.500" fill="${F}"/>`); I('poubelle',()=>s('M-10 -8H10M-4 -8V-12H4V-8M-8 -8L-6 12H6L8 -8M-2.500 -2V7M2.500 -2V7',F,3.400)); I('parents',()=>c(0,0,5,F)+[0,60,120,180,240,300].map(a=>`<rect x="-3" y="-15" width="6" height="7" rx="2" fill="${F}" transform="rotate(${a})"/>`).join('')+c(0,0,9.500,'none',`stroke="${F}" stroke-width="4"`)); I('album',()=>c(-6,-4,8,'#F7A94E')+p('M-13 -8L-12 -15L-6 -11ZM1 -8L0 -15L-6 -11Z','#F7A94E')+c(8,5,8,'#EFE6F2')+p('M4 -1L2 -13L7 -3ZM12 -1L14 -13L9 -3Z','#EFE6F2')+c(-9,-4,1.500,K.encre)+c(-3,-4,1.500,K.encre)+c(5,5,1.500,K.encre)+c(11,5,1.500,K.encre));
const mini=(x,k,fl)=>g(x,3,1,s('M-9 9.500H9.500','#F3AE6A',5.400)+s('M8 9L11 -2M8 9L6.500 -1','#F3AE6A',3)+c(11.200,-3,2.700,K.encre)+c(6.200,-2.200,2.700,K.encre)+c(-1.600,1.500,8,k[1])+s('M4 4A6 6 0 1 0 -3.600 6.400M-3.500 -1.200A3 3 0 1 1 1 3',k[0],1.900),0,fl);
M('i_deux',62,40,31,20,()=>mini(-14,J.C.rose,false)+mini(14,J.C.bleu,true),1.6); M('i_un',40,36,20,18,()=>mini(0,J.C.rose,false),1.6); M('i_quatre',62,62,31,31,()=>g(0,-15,1,mini(-14,J.C.rose,false)+mini(14,J.C.bleu,true))+g(0,14,1,mini(-14,J.C.jaune,false)+mini(14,J.C.vert,true)),1.6);
J.communs=['soleil_lune','etoile','etoile0','halo','doigt','car_corps','car_visage','i_etoile','i_pause','i_jouer','i_maison','i_recommence','i_son','i_muet','i_retour','i_droite','i_gauche','i_coche','i_croix','i_haut','i_maisonB'];

// ---------- aides pour les décors ----------
const crete=(w,pts)=>{ const P=pts.map(([u,y])=>[u*w,y]); return spl([[-14,P[0][1]],...P,[w+14,P[P.length-1][1]]]); };
const colline=(D,w,h,pts,c1,c2,bord,y0,y1,ep=4)=>{ const d=crete(w,pts); return p(d+`L${w+14} ${h+12}L-14 ${h+12}Z`,D.linU([[0,c1],[1,c2]],0,y0,0,y1))+(bord?s(d,bord,ep,o(.7)):''); };
const ciel=(D,w,h,st)=>`<rect x="-2" y="-2" width="${w+4}" height="${h+4}" fill="${D.lin(st)}"/>`;
const etoilesFond=(r,w,h,n)=>Array.from({length:n},()=>c(r()*w,r()*h,.7+r()*1.6,'#FFF6D8',o(f(.3+r()*.6)))).join('');
const HERBE=[['#2C9A66','#0F5C4E'],['#176F57','#0C4A45']];
const touffes=(D,w,y,seed,q=1,cols=HERBE)=>A.touffe(seed,-14,y,120,8,50*q,104*q,cols)+A.touffe(seed+3,w-104,y,118,8,46*q,96*q,cols);
J.dec={crete,colline,ciel,etoilesFond,HERBE,touffes};

// ---------- traînée brillante ----------
J.echant=(P,pas=6,t=.94)=>{ const k=t/6,at=i=>P[clamp(i,0,P.length-1)],R=[P[0].slice()]; for(let i=0;i<P.length-1;i++){ const a=at(i-1),b=at(i),d=at(i+1),z=at(i+2),c1=[b[0]+(d[0]-a[0])*k,b[1]+(d[1]-a[1])*k],c2=[d[0]-(z[0]-b[0])*k,d[1]-(z[1]-b[1])*k],n=Math.max(2,Math.ceil(dist(b[0],b[1],d[0],d[1])/pas)); for(let j=1;j<=n;j++){ const u=j/n,v=1-u; R.push([0,1].map(m=>v*v*v*b[m]+3*v*v*u*c1[m]+3*v*u*u*c2[m]+u*u*u*d[m])); } } return R; };
const chemin=(c2,Ls)=>{ c2.beginPath(); for(const L of Ls){ if(L.length<1) continue; c2.moveTo(L[0][0],L[0][1]); if(L.length===1) c2.lineTo(L[0][0]+.1,L[0][1]); for(let i=1;i<L.length;i++) c2.lineTo(L[i][0],L[i][1]); } };
J.trace=(Ls,w,q={})=>{ const x=J.x; if(!Ls.length) return; const a=q.x0??0,b=q.x1??J.L.w; x.save(); x.lineCap='round'; x.lineJoin='round'; if(q.a) x.globalAlpha*=q.a; x.save(); x.translate(0,w*.16); chemin(x,Ls); x.strokeStyle=q.bord||'#A32857'; x.lineWidth=w*1.55; x.stroke(); x.restore(); const G=x.createLinearGradient(a,0,b,0); const C=q.cols||['#FFF3B0','#D6FBE6','#CDEEFF','#FFE1EE']; C.forEach((k,i)=>G.addColorStop(i/(C.length-1),k)); chemin(x,Ls); x.strokeStyle=G; x.lineWidth=w; x.stroke(); x.translate(-w*.1,-w*.17); x.globalAlpha*=.75; x.strokeStyle='#FFFFFF'; x.lineWidth=w*.24; x.stroke(); x.restore(); };

// ---------- Caracole vivante ----------
J.regard={x:0,y:0,t:-9};
J.oeilVivant=(x,y,r,dx,dy,ferme,cil='#FFD79B')=>{ const q=J.x; J.rond(x,y,r+1.5,'#F0A062'); if(ferme>=.98){ J.rond(x,y,r,cil); q.strokeStyle=K.encre; q.lineWidth=r*.24; q.lineCap='round'; q.beginPath(); q.moveTo(x-r*.55,y+r*.1); q.quadraticCurveTo(x,y+r*.6,x+r*.55,y+r*.1); q.stroke(); return; }
  J.rond(x,y,r,'#FFFFFF'); J.rond(x+dx,y+dy,r*.7,K.encre); J.rond(x+dx-r*.24,y+dy-r*.3,r*.27,'#FFFFFF'); q.globalAlpha*=.85; J.rond(x+dx+r*.26,y+dy+r*.24,r*.13,'#FFFFFF'); q.globalAlpha/=.85; if(ferme>.02){ q.save(); q.beginPath(); q.arc(x,y,r+.6,0,TAU); q.clip(); q.fillStyle=cil; q.fillRect(x-r-2,y-r-2,2*r+4,(2*r+2)*ferme+2); q.restore(); } };
J.boucheVive=(h,x,y,k=1)=>{ const q=J.x; q.lineCap='round'; q.lineJoin='round'; q.strokeStyle='#8A2F35'; q.lineWidth=4.4*k; q.save(); q.translate(x,y); q.scale(k,k); q.lineWidth=4.4; q.beginPath();
  if(h==='joie'){ q.moveTo(-15,-7); q.quadraticCurveTo(0,-10,14,-7); q.quadraticCurveTo(13,14,0,15); q.quadraticCurveTo(-13,14,-15,-7); q.fillStyle='#8A2338'; q.fill(); q.beginPath(); q.ellipse(0,9,7.500,4.600,0,0,TAU); q.fillStyle='#FF8FA0'; q.fill(); }
  else if(h==='chante'||h==='oh'){ q.ellipse(0,2,h==='oh'?6:8,h==='oh'?7:9.500,0,0,TAU); q.fillStyle='#8A2338'; q.fill(); q.beginPath(); q.ellipse(0,7,4.600,3.600,0,0,TAU); q.fillStyle='#FF8FA0'; q.fill(); }
  else if(h==='dort'){ q.moveTo(-7,0); q.quadraticCurveTo(0,5,7,0); q.stroke(); } else if(h==='aie'){ q.moveTo(-10,3); q.quadraticCurveTo(-5,-4,0,3); q.quadraticCurveTo(5,-4,10,3); q.stroke(); } else if(h==='triste'){ q.moveTo(-9,4); q.quadraticCurveTo(0,-6,9,4); q.stroke(); } else { q.moveTo(-11,-4); q.quadraticCurveTo(0,8,11,-4); q.stroke(); } q.restore(); };
J.caracole=(x,y,s0,st={})=>{ const q=J.x, t=J.t+(st.dec||0), m=st.maison||J.save.maison, dir=st.flip?-1:1; if(!st.sansOmbre) J.ellipse(x-8*s0*dir,y+2.5*s0,108*s0,8.500*s0,'rgba(42,16,48,.18)'); q.save(); q.translate(x,y); if(st.rot) q.rotate(st.rot); const r=Math.sin(t*2.4)*.012, a=st.va?Math.sin(t*st.va)*.045:0; q.scale(dir*s0*(st.sx||1)*(1+r+a),s0*(st.sy||1)*(1-r-a));
  if(st.fumee!==false){ const [hx,hy]={champignon:[24,-222],feuille:[18,-194]}[m.toit]||[18,-198]; for(let i=0;i<3;i++){ const u=(t*.32+i/3)%1; q.globalAlpha=(1-u)*.7; J.rond(hx+u*26+Math.sin(u*5+i)*3,hy-u*44,5+u*9,'#FFFFFF'); } q.globalAlpha=1; }
  if(st.a!==undefined) q.globalAlpha=st.a; J.sp('car_corps',0,0); q.save(); q.translate(-22,-14); q.rotate((st.balance||0)+Math.sin(t*2.4+.7)*.012); q.translate(22,14); J.sp(J.maison(m,st.neige),0,0); q.restore(); J.sp('car_visage',0,0);
  let dx=3,dy=0; if(st.regard){ dx=st.regard[0]; dy=st.regard[1]; } else if(J.t-J.regard.t<2.5){ const vx=(J.regard.x-x)*dir,vy=J.regard.y-(y-150*s0),n=Math.hypot(vx,vy)||1; dx=vx/n*4.6; dy=vy/n*4.6; } else { dx=Math.sin(t*.7)*3+1.5; dy=Math.sin(t*.43)*2; }
  const cy=(t+1.3)%3.7, fe=st.dort?1:st.ferme??(cy<.16?Math.sin(cy/.16*Math.PI):0), b=Math.sin(t*2.4+.4)*1.6; J.oeilVivant(51,-169+b,17,dx,dy,fe); J.oeilVivant(111,-170-b*.6,17,dx,dy,fe); J.boucheVive(st.dort?'dort':st.humeur||'sourire',89,-87); q.restore(); };

// ---------- amis vivants ----------
J.ami=(n,x,y,s0,st={})=>{ const t=J.t+(st.dec||0), cy=(t*.9+(st.dec||0)*3)%4.1, et=st.joie?'_j':(cy<.15||st.dort)?'_c':'', r=Math.sin(t*2.6)*.014; let yy=y; if(n==='papillon'){ yy-=(26+Math.sin(t*3)*7)*s0; J.ellipse(x,y+2,22*s0,4*s0,'rgba(20,10,30,.16)'); J.sp('ami_papillon'+et,x,yy,s0,Math.sin(t*2)*.08,!!st.flip,1,.72+Math.abs(Math.sin(t*9))*.28,1); return; } J.sp('ami_'+n+et,x,yy-(st.saut||0),s0,st.rot||0,!!st.flip,1,(1+r)*(st.sx||1),(1-r)*(st.sy||1)); };
J.spritesAmi=n=>['ami_'+n,'ami_'+n+'_c','ami_'+n+'_j'];
J.gren=(n,x,y,s0,st={})=>{ const t=J.t+(st.dec||0), cy=(t+(st.dec||0)*2)%3.9, et=st.chante?'_o':cy<.15?'_c':'', r=Math.sin(t*2.8)*.016; J.sp('gren_'+n+et,x,y-(st.saut||0),s0,st.rot||0,false,1,(1+r)*(st.sx||1),(1-r)*(st.sy||1)); };
J.spritesGren=l=>l.flatMap(n=>['gren_'+n,'gren_'+n+'_c','gren_'+n+'_o']);

// main qui montre
J.main=(x,y,a=1,appui=0)=>{ if(a<=0) return; if(appui>0){ J.x.globalAlpha=a*.35*(1-appui); J.rond(x,y,14+appui*26,'#FFFFFF'); J.x.globalAlpha=1; } J.sp('doigt',x,y,.6*(1-(appui>0&&appui<.4?.08:0)),-.22,false,a); };

// barre du soir : du soleil à la lune
M('soleil_lune',210,52,105,26,D=>`<rect x="-102" y="-14" width="204" height="36" rx="18" fill="#3C0E2E" opacity=".22"/><rect x="-102" y="-18" width="204" height="36" rx="18" fill="#FFF6E0"/><rect x="-96" y="-12" width="192" height="24" rx="12" fill="${D.lin([[0,'#FFC15E'],[.32,'#FF8A6E'],[.62,'#2E8FA3'],[1,'#0B3247']],0,0,1,0)}"/>`+c(-85,0,9,'#FFE68C')+c(-85,0,6,'#FFF6D8')+c(85,0,8.500,'#FFF0BE')+c(88.600,-2.200,7.400,'#12405A'));
J.barreSoir=(etape,av=0)=>{ const x=Math.max(174,(J.L.w-120)/2+20), y=46; J.sp('soleil_lune',x,y); const X=i=>x-74+148*(i-.5)/5; for(let i=1;i<=5;i++) if(i<etape) J.sp('etoile0',X(i),y,.17); else if(i>etape) J.rond(X(i),y,4.600,'rgba(255,246,224,.75)'); const q=X(etape)+av*29.600; J.rond(q,y,15.500,'#FFF6E0'); J.rond(q,y,12,'#E9457A'); const c2=J.x; c2.strokeStyle='#FFC3D5'; c2.lineWidth=2.200; c2.beginPath(); c2.arc(q,y,8,.4,5); c2.stroke(); J.rond(q,y,4.600,'#FFE07A'); };

// texte d'aide dans une bulle
J.bulle=(t,x,y,taille=20,q={})=>{ const l=J.largeur(t,taille)+34; J.boite(x-l/2,y-taille,l,taille*2,taille,q.fond||'#FFF6E0',5); J.txt(t,x,y+1,taille,q.c||J.C.prune); };
})();
