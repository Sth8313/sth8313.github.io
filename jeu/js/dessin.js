'use strict';
/* Le jardin d'Ellana — les dessins. Chaque fonction rend un morceau d'image SVG ; le moteur les transforme en images. */
class Defs {
  constructor(p){ this.p=p; this.n=0; this.map=new Map(); this.list=[]; }
  _add(key, make){ if(this.map.has(key)) return this.map.get(key); const id=this.p+(++this.n); this.map.set(key,id); this.list.push(make(id)); return id; }
  lin(stops, x1=0,y1=0,x2=0,y2=1){ const s=stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a===undefined?'':` stop-opacity="${a}"`}/>`).join('');
    const id=this._add('L'+s+[x1,y1,x2,y2], id=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`); return `url(#${id})`; }
  linU(stops, x1,y1,x2,y2){ const s=stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a===undefined?'':` stop-opacity="${a}"`}/>`).join('');
    const id=this._add('U'+s+[x1,y1,x2,y2], id=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`); return `url(#${id})`; }
  rad(stops, cx=.5,cy=.5,r=.5){ const s=stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a===undefined?'':` stop-opacity="${a}"`}/>`).join('');
    const id=this._add('R'+s+[cx,cy,r], id=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s}</radialGradient>`); return `url(#${id})`; }
  clip(d){ const id=this._add('C'+d, id=>`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `url(#${id})`; }
  out(){ return `<defs>${this.list.join('')}</defs>`; }
}

window.Dess=(()=>{
const f = n => { const v=Math.round(n*10)/10; return Object.is(v,-0)?0:v; };
const g = (x,y,s=1,inner='',rot=0,flip=false,extra='') => `<g transform="translate(${f(x)} ${f(y)})${rot?` rotate(${f(rot)})`:''} scale(${flip?-s:s} ${s})"${extra?' '+extra:''}>${inner}</g>`;
// courbe lisse passant par des points (Catmull-Rom)
function spl(p, closed=false, t=1){ const n=p.length, k=t/6; let d=`M${f(p[0][0])} ${f(p[0][1])}`;
  const at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))]; const m=closed?n:n-1;
  for(let i=0;i<m;i++){ const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);
    d+=`C${f(b[0]+(c[0]-a[0])*k)} ${f(b[1]+(c[1]-a[1])*k)} ${f(c[0]-(e[0]-b[0])*k)} ${f(c[1]-(e[1]-b[1])*k)} ${f(c[0])} ${f(c[1])}`; }
  return d+(closed?'Z':''); }
const c = (x,y,r,fill,ex='') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${ex?' '+ex:''}/>`;
const e = (x,y,rx,ry,fill,rot=0,ex='') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${rot?` transform="rotate(${f(rot)} ${f(x)} ${f(y)})"`:''}${ex?' '+ex:''}/>`;
const p = (d,fill,ex='') => `<path d="${d}" fill="${fill}"${ex?' '+ex:''}/>`;
const s = (d,stroke,w,ex='') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex?' '+ex:''}/>`;
const o = a => `opacity="${a}"`;
function rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function starPath(R,r,n=5,rot=-90){ let d=''; for(let i=0;i<n*2;i++){ const a=(rot+i*180/n)*Math.PI/180, q=i%2?r:R; d+=(i?'L':'M')+f(Math.cos(a)*q)+' '+f(Math.sin(a)*q); } return d+'Z'; }

const K={ encre:'#4A1B36', framb:'#E9457A', frambF:'#B92A60', rose:'#FFB1C8', creme:'#FFF6E0', beurre:'#FFE07A', or:'#FFBE3B', abri:'#FFB56B', corail:'#FF7E62',
  turq:'#22AFA6', turqF:'#0F7C7C', menthe:'#8CE3CF', vert:'#3DA768', vertF:'#167257', nuit:'#0B3247' };

// ---- Caracole, l'escargote qui porte sa maison ----
function caracole(D, q={}){
  const {mood='sourire', toit='tuiles', regard=[3,0], fumee=true, guirlande=false, dort=false, porte='#FFC145', lum=1, coquille=['#FF86A8','#EB477B','#B92A60']}=q;
  const corps='M-120 -1C-98 -5 -86 -21 -62 -30L18 -42C33 -46 38 -62 40 -80C42 -112 58 -134 81 -134C105 -134 119 -117 119 -97C119 -80 110 -70 104 -59C99 -49 102 -40 106 -28C110 -13 105 0 88 0Z';
  const cc=D.clip(corps), cx=-22, cy=-80, R=66;
  let O='';
  // pied et ombre portée
  O+=e(-8,2,112,9,'#2A1030',0,o(.18));
  // antennes derrière
  const cor=D.linU([[0,'#FFE9BE'],[.55,'#FFD08F'],[1,'#F5A668']],0,-140,0,0);
  O+=s('M66 -124C64 -140 58 -150 53 -160','#F0A062',17)+s('M66 -124C64 -140 58 -150 53 -160','#FFD79B',13);
  O+=s('M95 -126C98 -140 104 -150 109 -160','#F0A062',17)+s('M95 -126C98 -140 104 -150 109 -160','#FFD79B',13);
  // corps
  O+=p(corps,cor);
  O+=`<g clip-path="${cc}">`+e(26,-30,78,36,D.rad([[0,'#C9603F',.62],[.6,'#D9774A',.34],[1,'#D9774A',0]]),-8)+e(60,-62,26,40,D.rad([[0,'#D9774A',.42],[1,'#D9774A',0]]),-14)
    +p('M-124 4C-90 -14 60 -16 112 -10L112 8L-124 8Z','#FFF1D0')
    +Array.from({length:12},(_,i)=>s(`M${-92+i*17} -9Q${-89+i*17} -3 ${-92+i*17} 3`,'#F3B377',2.5,o(.7))).join('')
    +s('M46 -112C54 -128 72 -132 86 -130','#FFFDF0',6,o(.75))+'</g>';
  // cheminée derrière le toit
  const [hx,hy]={tuiles:[14,-164],fraise:[14,-164],feuille:[14,-160],champignon:[20,-186]}[toit]||[14,-164];
  const ch=g(hx,hy,1,p('M-10 26L-10 -14L10 -14L10 26Z','#F08A5B')+p('M2 26L2 -14L10 -14L10 26Z','#C9603F')+p('M-13 -20h26a2 2 0 0 1 2 2v5a2 2 0 0 1 -2 2h-26a2 2 0 0 1 -2 -2v-5a2 2 0 0 1 2 -2Z','#FFB48A'));
  if(fumee) O+=c(hx+4,hy-34,7,'#FFFFFF',o(.75))+c(hx+13,hy-48,9.5,'#FFFFFF',o(.6))+c(hx+26,hy-64,12,'#FFFFFF',o(.42));
  O+=ch;
  // coquille
  const cq=`M${cx-R} ${cy}a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0Z`, ck=D.clip(cq);
  O+=p(cq,D.rad([[0,coquille[0]],[.6,coquille[1]],[1,coquille[2]]],.36,.28,.78));
  const sp=[]; for(let i=0;i<=40;i++){ const t=i/40, a=(38-t*600)*Math.PI/180, r=69-t*44; sp.push([cx+Math.cos(a)*r, cy-2+Math.sin(a)*r]); }
  O+=`<g clip-path="${ck}">`+e(cx+26,cy+42,62,44,'#7E1549',-28,o(.28))
    +s(spl(sp),'#8E1B4F',9,o(.30)+' transform="translate(1.5 3)"')+s(spl(sp),'#FFC3D5',6.5)
    +s(`M${cx-56} ${cy-12}A57 57 0 0 1 ${cx-24} ${cy-52}`,'#FFFFFF',7,o(.55))+c(cx-57,cy+3,3.6,'#FFFFFF',o(.55))+'</g>';
  // fenêtre ronde (cœur de la spirale)
  O+=c(cx,cy-6,40,D.rad([[0,'#FFEFA0',.75*lum],[1,'#FFE07A',0]]));
  O+=c(cx,cy-6,21.5,'#FFF6E0')+c(cx,cy-6,16.5,D.rad([[0,'#FFF8C9'],[1,'#FFC94D']],.4,.35,.7))
    +s(`M${cx} ${cy-22}V${cy+10}M${cx-16} ${cy-6}H${cx+16}`,'#FFF6E0',4);
  // porte
  O+=p(`M${cx-17} -14V-36a17 17 0 0 1 34 0V-14Z`,'#FFF6E0')+p(`M${cx-12.5} -14V-36a12.5 12.5 0 0 1 25 0V-14Z`,porte)
    +p(`M${cx+1} -14V-48.4a12.5 12.5 0 0 1 11.5 12.4V-14Z`,'#C55A1E',o(.28))+c(cx+6.5,-29,2.6,'#8A3B14');
  // toit
  O+=toitDe(D,toit);
  if(guirlande) O+=guirl();
  // tête : yeux, bouche, joues, pâquerette
  const oeil=(x,y)=> dort ? c(x,y,16.5,'#FFD79B')+c(x,y,16.5,'#F0A062','fill-opacity="0" stroke="#F0A062" stroke-width="2"')+s(`M${x-9} ${y+2}Q${x} ${y+10} ${x+9} ${y+2}`,K.encre,4)
    : c(x,y,18.5,'#F0A062',o(.9))+c(x,y,17,'#FFFFFF')+c(x+regard[0],y+regard[1],12,K.encre)+c(x+regard[0]-4,y+regard[1]-5,4.6,'#FFFFFF')+c(x+regard[0]+4.5,y+regard[1]+4,2.2,'#FFFFFF',o(.85));
  O+=oeil(51,-169)+oeil(111,-170);
  O+=e(66,-88,9,6.2,'#FF7F78',0,o(.62))+e(109,-88,7.5,6.2,'#FF7F78',0,o(.62));
  if(mood==='sourire') O+=s('M78 -92Q89 -80 100 -92','#8A2F35',4.4);
  if(mood==='joie') O+=p('M74 -95Q89 -98 103 -95Q102 -74 89 -73Q76 -74 74 -95Z','#8A2338')+p('M81 -80Q89 -87 97 -80Q93 -74 89 -73.4Q84 -74 81 -80Z','#FF8FA0');
  if(mood==='dort') O+=s('M82 -88Q89 -83 96 -88','#8A2F35',4);
  if(mood==='chante') O+=e(90,-86,8,9.5,'#8A2338')+e(90,-81,5,4,'#FF8FA0');
  O+=g(63,-128,.58,paquerette(D));
  return O;
}
function toitDe(D,t){
  const base='M-90 -118C-70 -132 -52 -150 -40 -176C-34 -190 -30 -204 -14 -214C-16 -200 -14 -188 -8 -174C2 -150 24 -130 46 -118C28 -101 -72 -101 -90 -118Z';
  const ck=D.clip(base); let O='';
  const pal={tuiles:['#58D0C2','#1FA8A0','#0D6E72','#0F7C7C'],fraise:['#FF8C7A','#F0433F','#B3202F','#C22A34'],feuille:['#A5DC74','#4FAE57','#1C6E49','#2B7F4C']}[t]||null;
  if(t==='champignon'){
    const b='M-96 -112C-96 -160 -62 -190 -22 -190C18 -190 52 -160 52 -112C30 -98 -74 -98 -96 -112Z', k=D.clip(b);
    return p(b,D.rad([[0,'#FF9C7E'],[.6,'#FF5F55'],[1,'#C93343']],.34,.26,.8))+`<g clip-path="${k}">`+e(36,-112,50,48,'#8E1B3C',-20,o(.22))
      +e(-58,-140,13,11,'#FFF6E0')+e(-22,-168,15,11,'#FFF6E0')+e(18,-142,13,12,'#FFF6E0')+e(-24,-126,9,7,'#FFF6E0')+e(-86,-116,9,8,'#FFF6E0')+e(46,-122,8,9,'#FFF6E0')+s('M-82 -136C-76 -158 -60 -174 -44 -180','#FFFFFF',6,o(.55))+'</g>';
  }
  O+=p(base,D.linU([[0,pal[0]],[.55,pal[1]],[1,pal[2]]],-80,-200,40,-104));
  O+=`<g clip-path="${ck}">`+p('M-14 -214C-10 -186 0 -160 50 -118L50 -100L-8 -100C0 -140 -16 -170 -14 -214Z',pal[2],o(.38));
  if(t==='tuiles'){ for(const [y,n,w,x0] of [[-124,8,19,-98],[-141,5,18,-68],[-158,4,17,-56],[-175,3,15,-44]]) for(let i=0;i<n;i++) O+=s(`M${x0+i*w} ${y}a${w/2} ${w*.42} 0 0 0 ${w} 0`,pal[3],3.4,o(.75)); }
  if(t==='fraise'){ for(const [x,y] of [[-66,-122],[-40,-116],[-14,-118],[14,-116],[-52,-136],[-26,-134],[2,-134],[-40,-152],[-16,-152],[-28,-170],[-20,-188]]) O+=e(x,y,2.6,4.2,'#FFE28A',12); }
  if(t==='feuille'){ O+=s('M-14 -212C-22 -170 -24 -130 -22 -104M-24 -160L-46 -138M-24 -140L-62 -116M-22 -156L4 -136M-22 -136L20 -116','#D8F2A8',3,o(.8)); }
  O+=s('M-78 -122C-60 -136 -46 -154 -37 -176','#FFFFFF',5,o(.5))+'</g>';
  // bord festonné
  let d='M-92 -117'; const N=9; for(let i=0;i<N;i++){ const t0=i/N,t1=(i+1)/N, X=q=>-92+140*q, Y=q=>-117+ (1-Math.pow(2*q-1,2))*13; d+=`Q${f((X(t0)+X(t1))/2)} ${f((Y(t0)+Y(t1))/2+13)} ${f(X(t1))} ${f(Y(t1))}`; }
  O+=p(d+'C28 -106 -72 -106 -92 -117Z',pal[1])+s(d,pal[2],2.6,o(.7));
  if(t==='fraise') O+=g(-14,-212,1,p('M0 4C-16 6 -20 -4 -24 -10C-12 -12 -6 -8 -2 -4C-4 -12 -2 -20 2 -26C8 -18 8 -10 6 -4C12 -8 18 -8 26 -4C20 4 12 6 0 4Z','#49B35F'));
  else O+=g(-14,-216,.36,etoile(D,{face:false}));
  return O;
}
function guirl(){ let O='',pt=[]; for(let i=0;i<=8;i++){ const t=i/8; pt.push([-84+t*124,-104+Math.sin(t*Math.PI)*15]); } O+=s(spl(pt),'#5B2140',2.2);
  const col=['#FFE07A','#8CE3CF','#FFB1C8','#FFFFFF']; for(let i=1;i<8;i++){ const [x,y]=pt[i]; O+=c(x,y+6,9,col[i%4],o(.3))+c(x,y+5,4.6,col[i%4]); } return O; }

// ---- Étoile tombée ----
function etoile(D,q={}){ const {face=true,halo=false,ferme=false,surprise=false}=q; let O='';
  if(halo) O+=c(0,0,64,D.rad([[0,'#FFF3B0',.85],[.45,'#FFE07A',.38],[1,'#FFE07A',0]]));
  const d=starPath(31,16.5);
  O+=`<path d="${d}" fill="#F29A2E" stroke="#F29A2E" stroke-width="15" stroke-linejoin="round" transform="translate(0 2.5)"/>`
    +`<path d="${d}" fill="#FFD04F" stroke="#FFD04F" stroke-width="12" stroke-linejoin="round"/>`
    +`<path d="${starPath(25,13)}" fill="#FFE68C" stroke="#FFE68C" stroke-width="9" stroke-linejoin="round" transform="translate(-1 -2)"/>`
    +s('M-22 -9L-10 -11L-5 -22','#FFFFFF',4,o(.85));
  if(face){ if(ferme) O+=s('M-12 0Q-8 4 -4 0M4 0Q8 4 12 0',K.encre,2.8); else O+=e(-8,-1,3.6,4.6,K.encre)+e(8,-1,3.6,4.6,K.encre)+c(-9,-2.6,1.4,'#FFF')+c(7,-2.6,1.4,'#FFF');
    O+=e(-15,7,3.8,2.6,'#FF8F6B',0,o(.7))+e(15,7,3.8,2.6,'#FF8F6B',0,o(.7)); O+= surprise? e(0,9,3,3.8,'#8A2338') : s('M-5 7Q0 12.5 5 7','#8A3B14',2.8); }
  return O; }

// ---- Fleurs, champignons, herbes ----
function paquerette(D,q={}){ const {n=13,coeur=['#FFD54F','#F2A12B'],pet=['#FFFFFF','#F6DDE6']}=q; let O='';
  for(let i=0;i<n;i++){ const a=i*360/n; O+=`<ellipse cx="0" cy="-22" rx="6.6" ry="15" fill="${a>90&&a<250?pet[1]:pet[0]}" transform="rotate(${f(a)})"/>`; }
  return O+c(0,1.5,11.5,coeur[1])+c(0,0,11,coeur[0])+c(-3,-3.4,3.6,'#FFF1B0',o(.8)); }
function tigeFleur(D,x,y,h,lean,sc,q={}){ const X=x+lean, Y=y-h, w=q.w||9; // tige + fleur
  return p(`M${f(x-w*.7)} ${f(y)}C${f(x-w*.5)} ${f(y-h*.5)} ${f(X-w*.4-lean*.3)} ${f(Y+h*.25)} ${f(X-w*.25)} ${f(Y)}L${f(X+w*.25)} ${f(Y)}C${f(X+w*.5-lean*.3)} ${f(Y+h*.25)} ${f(x+w*.6)} ${f(y-h*.5)} ${f(x+w*.7)} ${f(y)}Z`,q.tige||'#2E8E5B')
    +(q.feuilles||[]).map(([t,L,cote])=>g(x+lean*t*t,y-h*t,L,feuille(D,q.fcol),cote>0?52:-52)).join('')+g(X,Y,sc,paquerette(D,q),q.rot||0); }
function feuille(D,col=['#7BCB6B','#2F9458','#D4F0A5']){ // pointe vers le haut, base en 0,0
  return p('M0 0C-26 -18 -30 -58 0 -100C30 -58 26 -18 0 0Z',col[0])+p('M0 0C26 -18 30 -58 0 -100Z',col[1])+s('M0 -2V-86M0 -24L-13 -38M0 -24L13 -38M0 -46L-14 -60M0 -46L14 -60',col[2],2.4,o(.6)); }
function herbe(x,y,h,lean,w,col,col2){ const X=x+lean,Y=y-h; const a=`M${f(x-w/2)} ${f(y)}Q${f(x-w*.4+lean*.12)} ${f(y-h*.6)} ${f(X)} ${f(Y)}`; 
  return p(a+`Q${f(x+w*.7+lean*.2)} ${f(y-h*.55)} ${f(x+w/2)} ${f(y)}Z`,col)+(col2?p(`M${f(x)} ${f(y)}Q${f(x+w*.15+lean*.16)} ${f(y-h*.58)} ${f(X)} ${f(Y)}Q${f(x+w*.7+lean*.2)} ${f(y-h*.55)} ${f(x+w/2)} ${f(y)}Z`,col2):''); }
function touffe(seed,x,y,w,n,h0,h1,cols){ const r=rng(seed); let O=''; for(let i=0;i<n;i++){ const t=i/(n-1||1); const h=h0+(h1-h0)*r(); const k=cols[Math.floor(r()*cols.length)]; O+=herbe(x+t*w+(r()-.5)*8,y,h,(r()-.5)*h*.5,9+r()*9,k[0],k[1]); } return O; }
function champignon(D,q={}){ const {cap=['#FF9C7E','#FF5F55','#C93343'],pois='#FFF6E0'}=q; // base en 0,0 ; ~120 large, 130 haut
  const pied='M-19 0C-15 -24 -17 -44 -21 -66L21 -66C17 -44 19 -24 23 0C12 6 -10 6 -19 0Z', kp=D.clip(pied), b='M-66 -62C-66 -106 -36 -132 0 -132C36 -132 66 -106 66 -62C46 -46 -46 -46 -66 -62Z', k=D.clip(b);
  return e(4,2,36,6,'#0B2B2A',0,o(.22))+p(pied,'#FFF0D2')+`<g clip-path="${kp}">`+p('M4 -70C10 -40 6 -10 12 8L30 8L30 -70Z','#E2BE95',o(.7))+e(0,-58,30,16,'#B98B6A',0,o(.6))+'</g>'
    +p(b,D.rad([[0,cap[0]],[.6,cap[1]],[1,cap[2]]],.34,.24,.82))+`<g clip-path="${k}">`+e(46,-58,40,46,'#7E1535',-22,o(.22))
    +e(-34,-88,12,10,pois,-14)+e(2,-112,15,10,pois)+e(34,-84,11,11,pois,14)+e(-2,-74,10,7.5,pois)+e(-60,-64,8,8,pois)+e(60,-66,7,8,pois)+s('M-54 -84C-50 -102 -38 -116 -22 -122','#FFFFFF',5.5,o(.6))+'</g>'
    +p('M-66 -62C-46 -46 46 -46 66 -62C50 -54 -50 -54 -66 -62Z','#FFE3C2'); }
function goutte(r=14){ return p(`M0 ${-r*1.7}C${r*.5} ${-r*.8} ${r} ${-r*.3} ${r} ${r*.25}A${r} ${r} 0 0 1 ${-r} ${r*.25}C${-r} ${-r*.3} ${-r*.5} ${-r*.8} 0 ${-r*1.7}Z`,'#BFF1FA',o(.85))+p(`M${-r*.62} ${r*.2}A${r*.66} ${r*.66} 0 0 0 ${-r*.1} ${r*.88}`,'none',`stroke="#FFFFFF" stroke-width="${r*.2}" stroke-linecap="round"`)+c(r*.3,-r*.25,r*.16,'#FFFFFF'); }
function eclat(r=10,col='#FFFFFF'){ return p(`M0 ${-r}Q${r*.14} ${-r*.14} ${r} 0Q${r*.14} ${r*.14} 0 ${r}Q${-r*.14} ${r*.14} ${-r} 0Q${-r*.14} ${-r*.14} 0 ${-r}Z`,col); }

// ---- Fruits ----
function fraise(D){ return p('M0 30C-15 25 -27 6 -26 -7C-25 -18 -12 -21 0 -18C12 -21 25 -18 26 -7C27 6 15 25 0 30Z',D.rad([[0,'#FF8274'],[.55,'#F0403F'],[1,'#BE2036']],.34,.28,.85))
  +[[-14,-4],[0,-6],[14,-4],[-9,7],[6,6],[-2,17],[16,8],[-18,5]].map(([x,y])=>e(x,y,1.7,2.7,'#FFE28A',10)).join('')+s('M-19 -10C-17 -14 -12 -15 -9 -15','#FFFFFF',3.4,o(.6))
  +p('M0 -13C-8 -10 -17 -11 -22 -17C-15 -20 -10 -20 -6 -19C-8 -24 -6 -29 -1 -33C4 -29 7 -24 6 -19C11 -21 17 -20 22 -17C17 -11 8 -10 0 -13Z','#4DB462')+p('M0 -13C2 -20 2 -26 -1 -33C4 -29 7 -24 6 -19C11 -21 17 -20 22 -17C17 -11 8 -10 0 -13Z','#2B8A50'); }
function myrtille(D){ return c(0,3,22,D.rad([[0,'#8CB4FF'],[.55,'#4C74DE'],[1,'#2C3F9E']],.34,.28,.82))+p('M-9 -14L-5 -8L0 -12L5 -8L9 -14L9 -5Q0 1 -9 -5Z','#27367F')+s('M-15 -1C-14 -6 -11 -10 -8 -12','#FFFFFF',3.4,o(.55)); }
function poire(D){ return p('M0 -24C8 -24 11 -15 12 -7C14 2 24 6 23 17C22 28 11 31 0 31C-11 31 -22 28 -23 17C-24 6 -14 2 -12 -7C-11 -15 -8 -24 0 -24Z',D.rad([[0,'#FFF0A0'],[.55,'#FFCF45'],[1,'#E3962A']],.34,.34,.8))+s('M0 -23C0 -29 2 -32 5 -35','#7A4A24',3.6)+p('M3 -30C9 -38 18 -38 23 -34C18 -27 10 -26 3 -30Z','#4DB462')+s('M-14 12C-14 8 -11 5 -9 2','#FFFFFF',3.6,o(.65)); }

const oeil=(x,y,r,dx=1.5,dy=0)=>c(x,y,r,'#FFFFFF')+c(x+dx,y+dy,r*.68,K.encre)+c(x+dx-r*.22,y+dy-r*.28,r*.27,'#FFFFFF')+c(x+dx+r*.25,y+dy+r*.24,r*.13,'#FFFFFF',o(.85));
const clos=(x,y,r)=>s(`M${f(x-r*.7)} ${f(y)}Q${f(x)} ${f(y+r*.7)} ${f(x+r*.7)} ${f(y)}`,K.encre,Math.max(2.4,r*.28));

// Grenouille de face, base en 0,0, ~120 x 100
function grenouille(D,q={}){ const {col=['#A9EE8E','#4FC06B','#1F8455'],ventre='#E9FBC9',chante=false,chapeau='',regard=[0,1]}=q; let O=e(0,1,56,8,'#062B33',0,o(.22));
  O+=e(-46,-14,20,17,col[2],-18)+e(46,-14,20,17,col[2],18);
  const b='M-50 -8C-60 -44 -42 -74 0 -74C42 -74 60 -44 50 -8C40 4 -40 4 -50 -8Z', k=D.clip(b), fill=D.rad([[0,col[0]],[.6,col[1]],[1,col[2]]],.36,.24,.86);
  O+=c(-27,-78,19,col[1])+c(27,-78,19,col[1])+c(-31,-82,12,col[0],o(.6))+c(23,-82,12,col[0],o(.6));
  O+=p(b,fill)+`<g clip-path="${k}">`+e(34,-6,36,34,col[2],-20,o(.38))+e(0,-6,33,27,ventre)+'</g>';
  O+= q.clos? clos(-27,-79,13)+clos(27,-79,13) : oeil(-27,-79,13.5,...regard)+oeil(27,-79,13.5,...regard);
  if(chante) O+=e(0,-13,29,22,'#F6FFDf')+s('M-17 -24C-12 -30 -4 -32 2 -32','#FFFFFF',4,o(.9))+p('M-17 -50Q0 -57 17 -50Q17 -30 0 -29Q-17 -30 -17 -50Z','#8A2338')+p('M-10 -36Q0 -43 10 -36Q6 -30 0 -29.4Q-6 -30 -10 -36Z','#FF8FA0');
  else O+=s('M-22 -46Q0 -33 22 -46',col[2],4.4);
  O+=e(-36,-47,7.5,5,'#FF8F7E',0,o(.6))+e(36,-47,7.5,5,'#FF8F7E',0,o(.6))+c(-4,-58,1.7,col[2])+c(4,-58,1.7,col[2]);
  for(const x of [-26,26]) O+=[-9,0,9].map(d=>e(x+d,-1,5.6,7.5,col[1])).join('')+s(`M${x-12} -5Q${x} -14 ${x+12} -5`,col[2],2.2,o(.5));
  if(chapeau==='fleur') O+=g(0,-97,.5,paquerette(D,{pet:['#FFC7DA','#F596B7'],coeur:['#FFE07A','#F2A12B']}));
  if(chapeau==='feuille') O+=g(-16,-92,.46,feuille(D),66);
  if(chapeau==='noeud') O+=g(0,-94,.86,p('M0 0C-12 -12 -26 -12 -26 0C-26 12 -12 12 0 0C12 -12 26 -12 26 0C26 12 12 12 0 0Z','#FF6F94')+c(0,0,6,'#C92F62'));
  if(chapeau==='couronne') O+=g(0,-10,.92,p('M-19 -78L-22 -101L-9 -91L0 -106L9 -91L22 -101L19 -78Q0 -72 -19 -78Z','#FFE07A')+p('M0 -106L9 -91L22 -101L19 -78Q10 -75 0 -75Z','#F7B63A',o(.75))+c(0,-86,3.8,'#E9457A')+c(-12,-85,2.8,'#22AFA6')+c(12,-85,2.8,'#22AFA6'));
  return O; }
function nenuphar(D,q={}){ const {rx=74,ry=26,col=['#7FD693','#2E9C72','#146457'],lueur=''}=q; let O='';
  if(lueur) O+=e(0,4,rx*1.35,ry*1.6,D.rad([[0,lueur,.85],[.6,lueur,.3],[1,lueur,0]]));
  O+=e(0,8,rx,ry,'#0A4A50',0,o(.7)); const a=`M${rx*.2} 0L${rx*.62} ${-ry*.78}A${rx} ${ry} 0 1 1 ${rx*.2} ${-ry*.98}Z`;
  return O+p(a,col[2],'transform="translate(0 4)"')+p(a,D.lin([[0,col[0]],[1,col[1]]]))+[[-.9,-.1],[-.7,.55],[-.1,.88],[.5,.72],[.86,.2],[-.6,-.62]].map(([u,v])=>s(`M${f(rx*.12)} ${f(-ry*.05)}L${f(rx*u*.9)} ${f(ry*v*.9)}`,'#D4F6BE',2,o(.45))).join(''); }
function lotus(D){ const pet=(a,w,h,f1)=>`<path d="M0 0C${-w} ${-h*.35} ${-w*.7} ${-h*.8} 0 ${-h}C${w*.7} ${-h*.8} ${w} ${-h*.35} 0 0Z" fill="${f1}" transform="rotate(${a})"/>`;
  return pet(-72,9,30,'#F07FA8')+pet(72,9,30,'#F07FA8')+pet(-48,10,34,'#FF9DBF')+pet(48,10,34,'#FF9DBF')+pet(-24,11,37,'#FFC0D5')+pet(24,11,37,'#FFC0D5')+pet(0,12,39,'#FFE0EB')+e(0,-3,9,4.5,'#FFD04F'); }

// Hérisson de face
function herisson(D,q={}){ const {dort=false,mood='sourire',regard=[1.5,2]}=q; let O=e(0,2,58,8,'#1B0F22',0,o(.2)); const pts=[],N=21;
  for(let i=0;i<=N*2;i++){ const a=(158+i*(224/(N*2)))*Math.PI/180, r=i%2?62:78; pts.push([Math.cos(a)*r, -34+Math.sin(a)*r*.98]); }
  O+=`<path d="M${pts.map(q=>f(q[0])+' '+f(q[1])).join('L')}Q0 14 ${pts[0].map(f).join(' ')}Z" fill="${D.rad([[0,'#A9714F'],[.6,'#83503A'],[1,'#5A3030']],.4,.3,.8)}" stroke="#5A3030" stroke-width="5" stroke-linejoin="round"/>`;
  const r=rng(7); for(let i=0;i<15;i++){ const a=(200+r()*140)*Math.PI/180,R=44+r()*18,x=Math.cos(a)*R,y=-34+Math.sin(a)*R; O+=s(`M${f(x)} ${f(y)}l${f(Math.cos(a)*9)} ${f(Math.sin(a)*9)}`,'#D8A27C',3,o(.65)); }
  O+=c(-38,-62,11,'#C48A62')+c(38,-62,11,'#C48A62')+c(-38,-61,6.4,'#F2B9A0')+c(38,-61,6.4,'#F2B9A0');
  O+=p('M-46 -26C-50 -56 -22 -66 0 -54C22 -66 50 -56 46 -26C44 -4 22 3 0 3C-22 3 -44 -4 -46 -26Z',D.rad([[0,'#FFF1D6'],[.7,'#FBDDB2'],[1,'#EAB98A']],.42,.3,.8));
  O+= dort? clos(-19,-34,11)+clos(19,-34,11) : oeil(-19,-35,10.5,...regard)+oeil(19,-35,10.5,...regard);
  O+=e(0,-23,7.5,5.6,K.encre)+c(-2.2,-25,1.8,'#FFFFFF',o(.8))+e(-31,-20,7.5,5,'#FF8F7E',0,o(.6))+e(31,-20,7.5,5,'#FF8F7E',0,o(.6));
  O+= mood==='joie'? p('M-10 -14Q0 -16 10 -14Q9 -3 0 -2.4Q-9 -3 -10 -14Z','#8A2338')+e(0,-5.6,5,3,'#FF8FA0') : dort? s('M-4 -12Q0 -9 4 -12','#8A3B2E',3) : s('M-9 -14Q-4 -9 0 -14Q4 -9 9 -14','#8A3B2E',3.2);
  return O+e(-22,0,11,6.5,'#D99B6C')+e(22,0,11,6.5,'#D99B6C'); }

// Coccinelle de face
function coccinelle(D,q={}){ const {mood='sourire',regard=[1.5,2]}=q; let O=e(0,2,50,7,'#1B0F22',0,o(.2));
  const b='M-52 -30C-52 -66 -28 -84 0 -84C28 -84 52 -66 52 -30C52 -6 30 2 0 2C-30 2 -52 -6 -52 -30Z',k=D.clip(b);
  O+=s('M-13 -78C-16 -92 -22 -99 -30 -102',K.encre,4)+s('M13 -78C16 -92 22 -99 30 -102',K.encre,4)+c(-31,-103,5.5,K.encre)+c(31,-103,5.5,K.encre);
  O+=p(b,D.rad([[0,'#FF8A6E'],[.55,'#F2433F'],[1,'#B51F39']],.36,.24,.86))+`<g clip-path="${k}">`+s('M0 -86V-60','#8E1738',4)+c(-30,-66,8.5,K.encre)+c(30,-66,8.5,K.encre)+c(-47,-38,8,K.encre)+c(47,-38,8,K.encre)+c(-15,-80,5,K.encre)+c(15,-80,5,K.encre)+e(40,-14,30,36,'#7E1535',-24,o(.25))+'</g>';
  O+=p('M-38 -24C-40 -50 -22 -60 0 -60C22 -60 40 -50 38 -24C36 -2 18 2 0 2C-18 2 -36 -2 -38 -24Z','#54233F')+p('M-31 -25C-33 -47 -14 -52 0 -44C14 -52 33 -47 31 -25C29 -7 14 -4 0 -4C-14 -4 -29 -7 -31 -25Z','#FFE3C2');
  O+=(q.clos?clos(-14,-30,9.5)+clos(14,-30,9.5):oeil(-14,-30,9.8,...regard)+oeil(14,-30,9.8,...regard))+e(-24,-17,6,4,'#FF8F7E',0,o(.7))+e(24,-17,6,4,'#FF8F7E',0,o(.7));
  O+= mood==='joie'? p('M-9 -17Q0 -19 9 -17Q8 -7 0 -6.6Q-8 -7 -9 -17Z','#8A2338')+e(0,-9.5,4.4,2.6,'#FF8FA0') : s('M-7 -15Q0 -8 7 -15','#8A3B2E',3.2);
  return O; }

// Souris de face
function souris(D,q={}){ const {mood='sourire',regard=[1.5,2]}=q; let O=e(0,2,48,7,'#1B0F22',0,o(.2)); const G=['#C9D6EE','#93A6CE','#6377A6'];
  for(const x of [-37,37]) O+=c(x,-72,25,G[1])+c(x,-72,25,D.rad([[0,G[0]],[1,G[1]]],.36,.3,.8))+c(x,-70,15.5,'#FFB9C6');
  const b='M-44 -28C-46 -62 -24 -76 0 -76C24 -76 46 -62 44 -28C42 -6 24 2 0 2C-24 2 -42 -6 -44 -28Z',k=D.clip(b);
  O+=p(b,D.rad([[0,G[0]],[.6,G[1]],[1,G[2]]],.36,.24,.86))+`<g clip-path="${k}">`+e(0,-10,28,22,'#F1F5FF')+e(38,-10,26,34,'#4B5C8E',-22,o(.22))+'</g>';
  O+=(q.clos?clos(-16,-42,10)+clos(16,-42,10):oeil(-16,-42,10.5,...regard)+oeil(16,-42,10.5,...regard))+e(0,-29,5.4,4.2,'#F0608A')+c(-1.6,-30.4,1.3,'#FFFFFF',o(.8))+e(-28,-27,6.5,4.4,'#FF9DB0',0,o(.75))+e(28,-27,6.5,4.4,'#FF9DB0',0,o(.75));
  O+= mood==='joie'? p('M-8 -21Q0 -23 8 -21Q7 -11 0 -10.6Q-7 -11 -8 -21Z','#8A2338')+e(0,-13.4,4,2.4,'#FF8FA0') : s('M-7 -20Q-3.4 -15.6 0 -20Q3.4 -15.6 7 -20','#54416B',3);
  return O+s('M-22 -23L-40 -26M-22 -19L-39 -17M22 -23L40 -26M22 -19L39 -17','#FFFFFF',1.8,o(.75)); }

// Lune, clochette-lampe, nuage, pierre, flaque, note
function lune(D,r=60,q={}){ return c(0,0,r*2.1,D.rad([[0,'#FFF4C9',.55],[.45,'#FFF4C9',.18],[1,'#FFF4C9',0]]))+c(0,0,r,D.rad([[0,'#FFFDF0'],[.6,'#FFF0BE'],[1,'#F5CF86']],.38,.32,.8))
  +e(-r*.42,-r*.38,r*.13,r*.11,'#F3D596',0,o(.8))+e(r*.46,-r*.5,r*.1,r*.09,'#F3D596',0,o(.8))+e(r*.5,r*.52,r*.13,r*.1,'#EEC583',0,o(.7))+e(-r*.62,r*.3,r*.08,r*.07,'#F3D596',0,o(.8))
  +(q.visage?clos(-r*.24,-r*.02,r*.17)+clos(r*.24,-r*.02,r*.17)+s(`M${f(-r*.1)} ${f(r*.26)}Q0 ${f(r*.36)} ${f(r*.1)} ${f(r*.26)}`,'#B9672F',r*.055)+e(-r*.42,r*.16,r*.12,r*.08,'#FF9C7E',0,o(.6))+e(r*.42,r*.16,r*.12,r*.08,'#FF9C7E',0,o(.6)):''); }
function clochette(D,q={}){ const {col=['#FFC1D6','#F27AA4','#C2447A'],lum=1}=q; // suspendue en 0,0
  return c(0,30,58,D.rad([[0,'#FFE9A0',.8*lum],[.5,'#FFD36A',.28*lum],[1,'#FFD36A',0]]))+p('M-7 2C-12 14 -23 20 -25 40C-21 46 -16 38 -12 45C-8 38 -4 46 0 46C4 46 8 38 12 45C16 38 21 46 25 40C23 20 12 14 7 2Z',D.lin([[0,col[1]],[1,col[0]]]))
    +p('M3 2C10 16 14 26 12 45C16 38 21 46 25 40C23 20 12 14 7 2Z',col[2],o(.4))+e(0,42,11,5,'#FFF6C9')+p('M-9 4C-6 -5 6 -5 9 4C4 7 -4 7 -9 4Z','#3DA768'); }
function nuage(col='#FFFFFF',a=.8){ return `<g opacity="${a}">`+e(0,0,58,15,col)+c(-24,-9,19,col)+c(6,-17,25,col)+c(33,-6,16,col)+'</g>'; }
function pierre(D){ const b='M-31 14C-36 -4 -24 -23 -4 -24C18 -26 33 -10 31 10C30 20 -28 22 -31 14Z',k=D.clip(b); return e(2,18,34,7,'#0B2B2A',0,o(.25))+p(b,D.rad([[0,'#DCE6EC'],[.6,'#A7B8C6'],[1,'#70859A']],.36,.24,.86))+`<g clip-path="${k}">`+e(22,12,24,22,'#4D6078',-20,o(.28))+p('M-34 -6C-26 -26 -4 -32 10 -26C0 -20 -10 -22 -18 -14C-24 -9 -28 -12 -34 -6Z','#7CC96F')+c(4,2,3,'#8397AA')+c(-12,8,2.4,'#8397AA')+'</g>'; }
function flaque(D){ return p('M-33 4C-36 -12 -18 -20 -4 -16C8 -26 32 -18 32 -2C38 12 22 22 8 18C-6 26 -32 20 -33 4Z','#2A7F9B')+p('M-29 2C-31 -10 -16 -17 -3 -13C9 -21 28 -15 28 -2C33 9 19 18 7 14C-5 21 -28 16 -29 2Z',D.lin([[0,'#A6ECF5'],[1,'#4DB9D6']]))+s('M-18 -3C-14 -8 -8 -9 -3 -8M8 6C13 7 18 5 20 2','#FFFFFF',3,o(.85)); }
function note(col,q=0){ return q? s('M-8 12V-18L16 -24V6',col,5)+p('M-8 -18L16 -24V-15L-8 -9Z',col)+e(-13,13,7.5,5.6,col,-18)+e(11,7,7.5,5.6,col,-18) : s('M4 12V-20C6 -12 16 -12 15 -2',col,5)+e(-2,13,8,6,col,-18); }
function doigt(D){ // main qui montre, pointe en 0,0
  const d='M-9 6C-9 -7 9 -7 9 6L9 34C14 28 26 30 27 38C36 36 42 42 42 50L42 66C42 84 30 94 14 94C0 94 -8 88 -16 76L-30 54C-36 44 -24 36 -16 44L-9 52Z';
  return p(d,'#5B2140',o(.22)+' transform="translate(4 6)"')+`<path d="${d}" fill="${D.lin([[0,'#FFFFFF'],[1,'#FFE3D2']])}" stroke="#5B2140" stroke-width="4" stroke-linejoin="round"/>`+s('M9 34V48M27 40V50','#5B2140',3.6,o(.65)); }

// « Ellana » en écriture attachée, tracé d'un seul trait (y vers le haut ici, retourné ensuite)
const LL_=(dx)=>[[dx+0,16],[dx+24,62],[dx+40,116],[dx+33,150],[dx+18,132],[dx+13,72],[dx+15,24],[dx+31,1],[dx+52,16]];
const AA_=(dx,fin=[[70,16]])=>({rond:[[dx+44,52],[dx+27,64],[dx+7,50],[dx+3,26],[dx+16,3],[dx+34,12],[dx+45,40],[dx+47,62]], jambe:[[dx+47,62],[dx+45,24],[dx+58,1],...fin.map(q=>[dx+q[0],q[1]])]});
function ellana(k,x0,y0,queue=[]){ const T=pts=>pts.map(([x,y])=>[x0+x*k,y0-y*k]); const P=[];
  P.push(T([[72,122],[66,142],[44,152],[20,138],[16,112],[30,92],[50,86]]));             // E : boucle du haut
  P.push(T([[50,86],[22,78],[4,48],[12,14],[42,-2],[72,16],[96,62],[112,116],[105,150],[90,132],[85,72],[87,24],[103,1],[124,16],[148,62],[164,116],[157,150],[142,132],[137,72],[139,24],[155,1],[178,20]])); // E bas + ll
  const a1=AA_(176,[[78,18]]); P.push(T(a1.rond)); P.push(T([...a1.jambe,[268,52],[281,63],[291,46],[291,2]]));     // a + 1er pont du n
  P.push(T([[291,2],[296,40],[312,62],[326,48],[327,20],[342,1],[362,18]]));             // n
  const a2=AA_(358,[]); P.push(T(a2.rond)); P.push([...T(a2.jambe),...queue]);
  return P; }

const colline=(D,d,c1,c2,bord,y0,y1,ep=4)=>p(d,D.linU([[0,c1],[1,c2]],0,y0,0,y1))+(bord?s(d.replace(/L.*$/,''),bord,ep,o(.7)):'');
const trace=(D,d,w,x0=0,x1=390,q={})=>s(d,q.bord||'#A32857',w+w*.55,`transform="translate(0 ${f(w*.16)})" ${o(q.ob||1)}`)+s(d,D.linU([[0,'#FFF3B0'],[.35,'#D6FBE6'],[.65,'#CDEEFF'],[1,'#FFE1EE']],x0,0,x1,0),w)+s(d,'#FFFFFF',w*.24,`opacity=".75" transform="translate(${f(-w*.1)} ${f(-w*.17)})"`);
const eclats=(L,col='#FFFFFF')=>L.map(([x,y,r,a])=>g(x,y,1,eclat(r,col),0,false,o(a||.95))).join('');
const lointain=(x,y,h,col,sc=1,n=9)=>s(`M${x} ${y}C${x-3} ${y-h*.4} ${x+4} ${y-h*.7} ${x} ${y-h}`,col,4*sc)+Array.from({length:n},(_,i)=>`<ellipse cx="${x}" cy="${f(y-h-10*sc)}" rx="${3.6*sc}" ry="${8.5*sc}" fill="${col}" transform="rotate(${f(i*360/n)} ${x} ${f(y-h)})"/>`).join('')+c(x,y-h,5*sc,col);

const neige=(d,ep=9)=>s(d,'#FFFFFF',ep)+s(d,'#CFE4F5',ep*.32,`transform="translate(0 ${f(ep*.34)})" opacity=".8"`);
function lanterne(D,x,y,h=70,col='#FFD36A'){ return g(x,y,1,c(0,-h-12,46,D.rad([[0,col,.75],[.5,col,.24],[1,col,0]]))+s(`M0 0V${-h}`,'#5A3A4E',5)+p(`M-11 ${-h}L-8 ${-h-24}H8L11 ${-h}Z`,'#FFF2B8')+p(`M2 ${-h}L1.500 ${-h-24}H8L11 ${-h}Z`,col,o(.8))+s(`M-11 ${-h}L-8 ${-h-24}H8L11 ${-h}Z`,'#5A3A4E',3.2)+p(`M-12 ${-h-23}L0 ${-h-34}L12 ${-h-23}Z`,'#5A3A4E')); }
// maisons des amis
function maisonTheiere(D,n){ let O=e(0,3,62,9,'#0B2B2A',0,o(.2)); const b='M-46 -6C-58 -30 -50 -66 0 -68C50 -66 58 -30 46 -6C40 4 -40 4 -46 -6Z',k=D.clip(b);
  O+=s('M44 -46C74 -56 74 -16 46 -18','#2F7FB8',11)+s('M44 -46C74 -56 74 -16 46 -18','#6FBDE8',5)+p('M-44 -26C-62 -28 -66 -46 -78 -58L-66 -64C-56 -56 -52 -48 -40 -50Z','#4FA3D8');
  O+=p(b,D.rad([[0,'#B8E6FF'],[.55,'#62B4E6'],[1,'#2B73B0']],.34,.26,.85))+`<g clip-path="${k}">`+e(34,-8,34,42,'#1B4F88',-20,o(.26))+p('M-60 -30Q-45 -40 -30 -30T0 -30T30 -30T60 -30V-22Q45 -32 30 -22T0 -22T-30 -22T-60 -22Z','#FFFFFF',o(.7))+'</g>';
  O+=p('M-24 -66C-20 -78 20 -78 24 -66C14 -62 -14 -62 -24 -66Z','#2F7FB8')+c(0,-80,6.5,'#FFD04F');
  O+=p('M-11 0V-19a11 11 0 0 1 22 0V0Z','#FFF6E0')+p('M-7.500 0V-19a7.500 7.500 0 0 1 15 0V0Z','#F0708F')+c(3.500,-9,1.700,'#7A1E42')+[[-29,-18],[29,-18]].map(([x,y])=>c(x,y,8.500,'#FFF6E0')+c(x,y,6,'#FFD36A')).join('');
  if(n) O+=neige('M-20 -74C-12 -80 12 -80 20 -74',8)+neige('M-44 -48C-40 -62 -26 -66 -22 -67M24 -67C34 -65 42 -58 45 -48',7); return O; }
function maisonBotte(D,n){ let O=e(4,3,60,9,'#0B2B2A',0,o(.2)); const b='M-34 -88C-20 -94 6 -94 20 -88C20 -66 20 -52 26 -44C44 -40 62 -32 62 -10C62 0 56 2 44 2L-30 2C-38 2 -40 -4 -38 -14C-34 -40 -36 -64 -34 -88Z',k=D.clip(b);
  O+=p(b,D.linU([[0,'#FFCB6B'],[.5,'#F39A3C'],[1,'#C4662A']],-40,-90,40,6))+`<g clip-path="${k}">`+p('M10 -94C8 -60 14 -34 66 -30L70 6L20 6C24 -20 2 -40 2 -94Z','#A84A22',o(.28))+p('M-44 -10H70V8H-44Z','#8A3B26')+'</g>';
  O+=s('M-34 -88C-20 -82 6 -82 20 -88','#FFF0C8',7)+s('M4 -62L18 -58M5 -52L21 -48','#FFF0C8',3.500);
  O+=p('M-24 -8V-26a10.500 10.500 0 0 1 21 0V-8Z','#FFF6E0')+p('M-20.500 -8V-26a7 7 0 0 1 14 0V-8Z','#2F8F8A')+c(-10,-16,1.700,'#0B3B3B')+c(-13,-58,10,'#FFF6E0')+c(-13,-58,7,'#FFE07A')+s('M-13 -65V-51M-20 -58H-6','#FFF6E0',2.400)+c(42,-20,7.500,'#FFF6E0')+c(42,-20,5,'#FFE07A');
  O+=g(-7,-88,1,p('M-40 4L-2 -30L38 4C20 10 -22 10 -40 4Z','#B0304F')+p('M-2 -30L38 4C28 8 14 8 6 8Z','#7E1D3C',o(.55))); if(n) O+=neige('M-42 -87L-9 -116L27 -87',9)+neige('M30 -43C44 -40 56 -34 60 -22',7); return O; }
function maisonChampi(D,n){ return champignon(D,{cap:['#FF9C7E','#FF5F55','#C93343']})+p('M-10 0V-20a10 10 0 0 1 20 0V0Z','#8A4B2A')+p('M-7 0V-20a7 7 0 0 1 14 0V0Z','#C97B45')+c(3,-10,1.700,'#5A2A14')+c(0,-46,7.500,'#FFF6E0')+c(0,-46,5,'#FFD36A')+(n?neige('M-58 -88C-46 -118 -22 -130 0 -131C22 -130 46 -118 58 -88',12):''); }
function sapin(D,x,y,k,n){ const et=(yy,w,h)=>p(`M0 ${yy-h}L${w} ${yy}C${w*.5} ${yy+8} ${-w*.5} ${yy+8} ${-w} ${yy}Z`,'#1F7F68')+p(`M0 ${yy-h}L${w} ${yy}C${w*.6} ${yy+6} ${w*.2} ${yy+6} ${w*.1} ${yy+6}Z`,'#0F5750')+(n?neige(`M${-w*.72} ${yy-h*.24}L0 ${yy-h}L${w*.72} ${yy-h*.24}`,8):''); return g(x,y,k,e(0,2,34,6,'#0B2B2A',0,o(.2))+`<rect x="-7" y="-20" width="14" height="22" rx="3" fill="#7A4A34"/>`+et(-16,42,46)+et(-44,34,42)+et(-70,25,38)); }

const feuillage=(D,x,y,k,col,seed=1,n=9)=>{ const r=rng(seed); let O='',P=[]; for(let i=0;i<n;i++){ const a=i*2*Math.PI/n; P.push([Math.cos(a)*(46+r()*14),Math.sin(a)*(24+r()*8),24+r()*12]); }
  O+=P.map(([u,v,q])=>c(u,v+6,q,col[2])).join('')+P.map(([u,v,q])=>c(u-1,v,q,col[1])).join('')+e(0,0,58,30,col[1])+`<g opacity=".62">`+P.slice(Math.floor(n/2)-1,n-1).map(([u,v,q])=>c(u-4,v-3,q*.62,col[0])).join('')+e(-10,-10,36,17,col[0])+'</g>'; return g(x,y,k,O); };
const case_=(D,x,y,t,i)=>`<rect x="${x+3}" y="${y+7}" width="${t-6}" height="${t-7}" rx="${t*.24}" fill="#9A6236"/><rect x="${x+3}" y="${y+2}" width="${t-6}" height="${t-8}" rx="${t*.24}" fill="${i%2?'#F6D9A8':'#EFCB92'}"/><rect x="${x+8}" y="${y+6}" width="${t*.42}" height="${t*.09}" rx="${t*.045}" fill="#FFFFFF" opacity=".5"/>`;
function plateau(D,q){ const {x,y,t,cols,rows,vides=[],items={},chemin=[],lt=.24}=q; let b=''; const at=(i,j)=>[x+i*t+t/2,y+j*t+t/2];
  b+=`<rect x="${x-12}" y="${y-8}" width="${cols*t+24}" height="${rows*t+30}" rx="30" fill="#4A2A1C" opacity=".35"/><rect x="${x-12}" y="${y-12}" width="${cols*t+24}" height="${rows*t+28}" rx="30" fill="#A66A3C"/><rect x="${x-5}" y="${y-5}" width="${cols*t+10}" height="${rows*t+12}" rx="24" fill="#7E4B2A"/>`;
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) if(!vides.some(v=>v[0]===i&&v[1]===j)) b+=case_(D,x+i*t,y+j*t,t,i+j);
  if(chemin.length) b+=trace(D,'M'+chemin.map(([i,j])=>at(i,j).map(f).join(' ')).join('L'),t*lt,x,x+cols*t,{bord:'#B4557C'});
  for(const [k,fn] of Object.entries(items)){ const [i,j]=k.split(',').map(Number),[u,v]=at(i,j); b+=fn(u,v); } return {b,at}; }
const JC={rose:['#FFA3BF','#E9457A','#A32857'],bleu:['#A8D4FF','#4B93E8','#2356A8'],jaune:['#FFEBA0','#FFC23D','#C27F1C'],vert:['#C6F2A0','#63BE5A','#2B7F4C']};
function chenille(D,pts,col,n,R,q={}){ // pts : de la tête vers la queue
  const P=[]; for(let i=0;i<pts.length-1;i++){ const a=pts[Math.max(0,i-1)],b1=pts[i],c1=pts[i+1],d1=pts[Math.min(pts.length-1,i+2)]; for(let k=0;k<24;k++){ const t=k/24,t2=t*t,t3=t2*t; P.push([0,1].map(j=>.5*((2*b1[j])+(-a[j]+c1[j])*t+(2*a[j]-5*b1[j]+4*c1[j]-d1[j])*t2+(-a[j]+3*b1[j]-3*c1[j]+d1[j])*t3))); } }
  const S=[P[0]]; let acc=0; for(let i=1;i<P.length&&S.length<n;i++){ acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if(acc>=R*1.22){ S.push(P[i]); acc=0; } }
  let O=''; S.slice(1).reverse().forEach(([x,y],k,L)=>{ const i=L.length-k, r=R*(1-.030*i); O+=e(x,y+r*.86,r*.9,r*.3,'#123B2A',0,o(.22))+c(x,y,r,i%2?col[1]:col[2])+c(x-r*.12,y-r*.14,r*.8,i%2?col[0]:col[1],o(.55))+c(x-r*.34,y-r*.38,r*.2,'#FFFFFF',o(.75)); });
  const [x,y]=S[0], h=R*1.42; O+=e(x,y+h*.86,h*.9,h*.28,'#123B2A',0,o(.24))+s(`M${f(x-h*.32)} ${f(y-h*.8)}Q${f(x-h*.5)} ${f(y-h*1.3)} ${f(x-h*.72)} ${f(y-h*1.42)}M${f(x+h*.32)} ${f(y-h*.8)}Q${f(x+h*.5)} ${f(y-h*1.3)} ${f(x+h*.72)} ${f(y-h*1.42)}`,col[2],h*.13)+c(x-h*.74,y-h*1.44,h*.17,col[2])+c(x+h*.74,y-h*1.44,h*.17,col[2])
    +c(x,y,h,D.rad([[0,col[0]],[.6,col[1]],[1,col[2]]],.36,.28,.8))+c(x-h*.34,y-h*.12,h*.32,'#FFFFFF')+c(x+h*.34,y-h*.12,h*.32,'#FFFFFF')+c(x-h*.3,y-h*.08,h*.2,K.encre)+c(x+h*.38,y-h*.08,h*.2,K.encre)+c(x-h*.36,y-h*.16,h*.08,'#FFF')+c(x+h*.32,y-h*.16,h*.08,'#FFF')
    +(q.bouche==='o'?e(x+h*.02,y+h*.46,h*.2,h*.22,'#8A2338'):p(`M${f(x-h*.28)} ${f(y+h*.32)}Q${f(x)} ${f(y+h*.28)} ${f(x+h*.28)} ${f(y+h*.32)}Q${f(x+h*.22)} ${f(y+h*.66)} ${f(x)} ${f(y+h*.66)}Q${f(x-h*.22)} ${f(y+h*.66)} ${f(x-h*.28)} ${f(y+h*.32)}Z`,'#8A2338'))+e(x-h*.62,y+h*.26,h*.15,h*.1,'#FF8F7E',0,o(.8))+e(x+h*.62,y+h*.26,h*.15,h*.1,'#FF8F7E',0,o(.8));
  return O; }

// ================= Ajouts pour le jeu =================
// Caracole en morceaux : corps, maison, visage (les yeux et la bouche sont dessinés en direct pour être vivants)
const COQ={ rose:['#FF86A8','#EB477B','#B92A60'], bleu:['#9AD0FF','#4B93E8','#2A5CB5'], jaune:['#FFE79A','#FFC23D','#D98A1F'], vert:['#C6F2A0','#63BE5A','#2B7F4C'], turquoise:['#A9F2E4','#2FB9AC','#0F7C7C'], corail:['#FFC2A6','#FF8159','#CB4A33'] };
const PORTE={ rose:'#FFC145', bleu:'#FF8FB0', jaune:'#2F8F8A', vert:'#FFC145', turquoise:'#FFB1C8', corail:'#3F8BE6' };
const CORPS='M-120 -1C-98 -5 -86 -21 -62 -30L18 -42C33 -46 38 -62 40 -80C42 -112 58 -134 81 -134C105 -134 119 -117 119 -97C119 -80 110 -70 104 -59C99 -49 102 -40 106 -28C110 -13 105 0 88 0Z';
function carCorps(D){ const cc=D.clip(CORPS), cor=D.linU([[0,'#FFE9BE'],[.55,'#FFD08F'],[1,'#F5A668']],0,-140,0,0);
  return s('M66 -124C64 -140 58 -150 53 -160','#F0A062',17)+s('M66 -124C64 -140 58 -150 53 -160','#FFD79B',13)+s('M95 -126C98 -140 104 -150 109 -160','#F0A062',17)+s('M95 -126C98 -140 104 -150 109 -160','#FFD79B',13)+p(CORPS,cor)
    +`<g clip-path="${cc}">`+e(26,-30,78,36,D.rad([[0,'#C9603F',.62],[.6,'#D9774A',.34],[1,'#D9774A',0]]),-8)+e(60,-62,26,40,D.rad([[0,'#D9774A',.42],[1,'#D9774A',0]]),-14)+p('M-124 4C-90 -14 60 -16 112 -10L112 8L-124 8Z','#FFF1D0')
    +Array.from({length:12},(_,i)=>s(`M${-92+i*17} -9Q${-89+i*17} -3 ${-92+i*17} 3`,'#F3B377',2.5,o(.7))).join('')+s('M46 -112C54 -128 72 -132 86 -130','#FFFDF0',6,o(.75))+'</g>'; }
// la maison se compose : un toit et une coquille. Les nouveaux s'inscrivent dans ces deux registres (voir tenues.js) :
// TOITS.nom={ d:D=>ce qui passe derrière la coquille, t:D=>le toit, n:D=>sa neige } ; COQS.nom={ c:[clair,moyen,foncé], porte:couleur, m:D=>motif sous la spirale, sp:couleur de la spirale }
const TOITS={}, COQS={}, GUIRL={}, CX=-22, CY=-80, RC=66, CQ=`M${CX-RC} ${CY}a${RC} ${RC} 0 1 0 ${2*RC} 0a${RC} ${RC} 0 1 0 ${-2*RC} 0Z`, SPIRALE=spl(Array.from({length:41},(_,i)=>{ const t=i/40,a=(38-t*600)*Math.PI/180,r=69-t*44; return [CX+Math.cos(a)*r,CY-2+Math.sin(a)*r]; }));
const cheminee=(x,y,h=40)=>g(x,y,1,p(`M-10 ${h-14}L-10 -14L10 -14L10 ${h-14}Z`,'#F08A5B')+p(`M2 ${h-14}L2 -14L10 -14L10 ${h-14}Z`,'#C9603F')+p('M-13 -20h26a2 2 0 0 1 2 2v5a2 2 0 0 1 -2 2h-26a2 2 0 0 1 -2 -2v-5a2 2 0 0 1 2 -2Z','#FFB48A'));
function carCoquille(D,coq='rose'){ const Q=COQS[coq], C3=Q?Q.c:COQ[coq]||COQ.rose, cx=CX, cy=CY, l=Q&&Q.sp||[C3[2],C3[0]];
  return p(CQ,D.rad([[0,C3[0]],[.6,C3[1]],[1,C3[2]]],.36,.28,.78))+`<g clip-path="${D.clip(CQ)}">`+(Q&&Q.m?Q.m(D)+p(CQ,D.rad([[0,'#FFFFFF',.10],[.5,l[0],0],[.8,l[0],.10],[1,l[0],.55]],.38,.32,.72)):e(cx+26,cy+42,62,44,'#3A0F3A',-28,o(.24)))+s(SPIRALE,l[0],9,o(.45)+' transform="translate(1.5 3)"')+s(SPIRALE,l[1],6.5)+s(SPIRALE,'#FFFFFF',6.5,o(.42))+(Q&&Q.f?Q.f(D):'')
    +s(`M${cx-56} ${cy-12}A57 57 0 0 1 ${cx-24} ${cy-52}`,'#FFFFFF',7,o(.55))+c(cx-57,cy+3,3.6,'#FFFFFF',o(.55))+'</g>'
    +c(cx,cy-6,40,D.rad([[0,'#FFEFA0',.75],[1,'#FFE07A',0]]))+c(cx,cy-6,21.5,'#FFF6E0')+c(cx,cy-6,16.5,D.rad([[0,'#FFF8C9'],[1,'#FFC94D']],.4,.35,.7))+s(`M${cx} ${cy-22}V${cy+10}M${cx-16} ${cy-6}H${cx+16}`,'#FFF6E0',4); }
function carMaison(D,q={}){ const {toit='tuiles',coq='rose',guir=0,neige:n=false}=q, T=TOITS[toit], cx=CX; let O='';
  if(T) O+=T.d?T.d(D):''; else O+=cheminee(...({fraise:[14,-164],feuille:[14,-160],champignon:[20,-186]}[toit]||[14,-164]));
  O+=carCoquille(D,coq);
  O+=p(`M${cx-17} -14V-36a17 17 0 0 1 34 0V-14Z`,'#FFF6E0')+p(`M${cx-12.5} -14V-36a12.5 12.5 0 0 1 25 0V-14Z`,(COQS[coq]||{}).porte||PORTE[coq]||'#FFC145')+p(`M${cx+1} -14V-48.4a12.5 12.5 0 0 1 11.5 12.4V-14Z`,'#3A0F2A',o(.2))+c(cx+6.5,-29,2.6,'#5A2414');
  O+=T?T.t(D):toitDe(D,toit==='champignon'||toit==='fraise'||toit==='feuille'?toit:'tuiles'); if(guir) O+=(GUIRL[guir]||guirl)(D); if(n) O+= T? (T.n?T.n(D):'') : toit==='champignon'? neige('M-88 -134C-80 -164 -54 -184 -22 -186C10 -184 36 -164 44 -134',13) : neige('M-86 -113C-64 -129 -49 -150 -40 -174',11)+neige('M10 -150C19 -138 31 -128 45 -119',10); return O; }
// les tiges des yeux seules : elles ressortent par les trous d'un chapeau
const carTiges=()=>[['M62.500 -138C60 -146 56.500 -154 53 -160',62.500],['M98.500 -139C101.500 -147 105 -154 109 -160',98.500]].map(([d,x])=>e(x,-136,11.500,5.200,'#3A0F2A',0,o(.28))+s(d,'#F0A062',17)+s(d,'#FFD79B',13)).join('');
const carJoues=()=>e(66,-88,9,6.2,'#FF7F78',0,o(.62))+e(109,-88,7.5,6.2,'#FF7F78',0,o(.62)), carVisage=D=>carJoues()+g(63,-128,.58,paquerette(D));

// Animaux amis, de face, posés en 0,0
const yeux=(q,x,y,r,dy=1)=> q.clos? clos(-x,y,r)+clos(x,y,r) : oeil(-x,y,r,1.2,dy)+oeil(x,y,r,1.2,dy);
const bouche=(q,y,l=9)=> q.joie? p(`M${-l} ${y}Q0 ${y-2} ${l} ${y}Q${l*.9} ${y+l*1.15} 0 ${y+l*1.2}Q${-l*.9} ${y+l*1.15} ${-l} ${y}Z`,'#8A2338')+e(0,y+l*.82,l*.5,l*.3,'#FF8FA0') : s(`M${-l*.9} ${y}Q${-l*.42} ${y+l*.52} 0 ${y}Q${l*.42} ${y+l*.52} ${l*.9} ${y}`,'#5A3040',3);
const joues=(x,y)=>e(-x,y,7.5,5,'#FF8F7E',0,o(.6))+e(x,y,7.5,5,'#FF8F7E',0,o(.6));
const dome=(D,G,w=46,h=78)=>{ const b=`M${-w} -28C${-w-2} ${-h*.82} ${-w*.52} ${-h} 0 ${-h}C${w*.52} ${-h} ${w+2} ${-h*.82} ${w} -28C${w-2} -5 ${w*.55} 2 0 2C${-w*.55} 2 ${-w+2} -5 ${-w} -28Z`,k=D.clip(b); return [p(b,D.rad([[0,G[0]],[.6,G[1]],[1,G[2]]],.36,.24,.86)),k]; };
const ombre=(l=50)=>e(0,2,l,7,'#1B0F22',0,o(.2));
function lapin(D,q={}){ const G=['#FFFFFF','#EFE6F2','#C3B3D2'],[b,k]=dome(D,G); let O=ombre();
  for(const x of [-1,1]) O+=`<g transform="translate(${x*20} -68) rotate(${x*10})">`+p('M-13 6C-20 -30 -14 -66 0 -68C14 -66 20 -30 13 6Z',x<0?G[1]:G[1])+p('M-6 4C-11 -26 -7 -54 0 -56C7 -54 11 -26 6 4Z','#FFB9CC')+'</g>';
  return O+b+`<g clip-path="${k}">`+e(0,-8,28,22,'#FFFFFF')+e(40,-10,26,36,'#9C88B4',-22,o(.25))+'</g>'+yeux(q,17,-42,10.5)+p('M-6 -31Q0 -34 6 -31Q4 -25 0 -24.500Q-4 -25 -6 -31Z','#F0708F')+joues(30,-27)+bouche(q,-21)+e(-20,0,11,6.500,G[1])+e(20,0,11,6.500,G[1]); }
function chat(D,q={}){ const G=['#FFD9A0','#F7A94E','#CC7328'],[b,k]=dome(D,G,47,76); let O=ombre()+s('M44 -8C70 -10 72 -40 60 -52','#F7A94E',13)+s('M61 -50L60 -52','#FFF1D6',13);
  for(const x of [-1,1]) O+=p(`M${x*42} -44C${x*46} -72 ${x*44} -88 ${x*38} -94C${x*26} -90 ${x*14} -80 ${x*8} -70Z`,G[1])+p(`M${x*35} -58C${x*38} -72 ${x*37} -80 ${x*35} -84C${x*28} -80 ${x*21} -74 ${x*17} -68Z`,'#FFB1B8');
  return O+b+`<g clip-path="${k}">`+e(0,-8,28,22,'#FFF3DE')+s('M-8 -76V-64M0 -78V-62M8 -76V-64M-48 -40H-36M-48 -30H-37M48 -40H36M48 -30H37','#CC7328',5,o(.8))+'</g>'+yeux(q,17,-42,10.5)+p('M-5 -30H5L0 -25Z','#F0708F')+joues(30,-26)+bouche(q,-21)+s('M-24 -24L-44 -28M-24 -20L-43 -18M24 -24L44 -28M24 -20L43 -18','#FFFFFF',1.800,o(.85))+e(-20,0,11,6.500,'#FFF3DE')+e(20,0,11,6.500,'#FFF3DE'); }
function ours(D,q={}){ const G=['#D9A273','#A86C43','#6E3F28'],[b,k]=dome(D,G,48,78); let O=ombre(); for(const x of [-34,34]) O+=c(x,-70,17,G[1])+c(x,-69,10,'#F2C9A0');
  return O+b+`<g clip-path="${k}">`+e(0,-4,28,20,'#F2C9A0')+e(40,-10,26,36,'#4B2716',-22,o(.24))+'</g>'+yeux(q,18,-44,10)+e(0,-27,17,13,'#F7DDBD')+e(0,-32,7,5,K.encre)+c(-2,-34,1.700,'#FFFFFF',o(.8))+joues(32,-28)+bouche(q,-24,7)+e(-21,0,12,7,G[1])+e(21,0,12,7,G[1]); }
function panda(D,q={}){ const G=['#FFFFFF','#EEF2F6','#B9C6D4'],[b,k]=dome(D,G,48,78); let O=ombre(); for(const x of [-35,35]) O+=c(x,-70,17,'#3B2B45');
  return O+b+`<g clip-path="${k}">`+e(-46,-4,24,16,'#3B2B45',-20)+e(46,-4,24,16,'#3B2B45',20)+e(40,-20,20,30,'#7D8EA6',-22,o(.2))+'</g>'+e(-19,-42,15.500,17,'#3B2B45',24)+e(19,-42,15.500,17,'#3B2B45',-24)+(q.clos?s('M-26 -42Q-19 -35 -12 -42M12 -42Q19 -35 26 -42','#FFFFFF',3.400):yeux(q,18,-43,9.500))+e(0,-28,6.500,4.600,K.encre)+joues(33,-25)+bouche(q,-21,8)+e(-21,0,12,7,'#3B2B45')+e(21,0,12,7,'#3B2B45'); }
function renard(D,q={}){ const G=['#FFB27A','#F2743A','#B8431F'],[b,k]=dome(D,G,47,76); let O=ombre()+p('M40 -2C78 0 84 -40 66 -62C62 -42 50 -28 38 -22Z',G[1])+p('M66 -62C74 -52 77 -40 75 -30C68 -34 62 -44 66 -62Z','#FFF3E4');
  for(const x of [-1,1]) O+=p(`M${x*44} -42C${x*50} -74 ${x*48} -92 ${x*42} -100C${x*28} -94 ${x*14} -82 ${x*8} -70Z`,G[1])+p(`M${x*47} -78C${x*47} -90 ${x*45} -96 ${x*42} -100C${x*36} -97 ${x*31} -93 ${x*27} -89Z`,'#5A2A24');
  return O+b+`<g clip-path="${k}">`+p('M-50 -36C-34 -40 -16 -34 0 -20C16 -34 34 -40 50 -36L46 6H-46Z','#FFF3E4')+'</g>'+yeux(q,18,-43,10)+e(0,-24,6.500,5,K.encre)+c(-2,-26,1.600,'#FFF',o(.8))+joues(31,-27)+bouche(q,-17,8)+e(-20,0,11,6.500,'#5A2A24')+e(20,0,11,6.500,'#5A2A24'); }
function poussin(D,q={}){ const G=['#FFF3A8','#FFD23F','#E39A1F'],[b,k]=dome(D,G,44,74); return ombre(44)+s('M-3 -72C-8 -84 -16 -88 -20 -86M0 -72C0 -88 4 -94 10 -94M4 -72C10 -82 16 -84 21 -80','#F2B52B',5)+b+`<g clip-path="${k}">`+e(0,-4,26,18,'#FFF8D0')+'</g>'+p('M-42 -34C-60 -34 -62 -14 -50 -8C-44 -10 -40 -20 -42 -34Z',G[1])+p('M42 -34C60 -34 62 -14 50 -8C44 -10 40 -20 42 -34Z',G[2])+yeux(q,16,-43,10)+(q.joie?p('M-10 -31Q0 -38 10 -31Q6 -18 0 -17Q-6 -18 -10 -31Z','#F2832B')+p('M-6 -28Q0 -31 6 -28Q3 -22 0 -21.500Q-3 -22 -6 -28Z','#8A2338'):p('M-9 -31Q0 -37 9 -31Q5 -24 0 -23Q-5 -24 -9 -31Z','#F2832B'))+joues(28,-29)+s('M-14 0V6M-20 7L-14 4L-8 7M14 0V6M8 7L14 4L20 7','#F2832B',4); }
function hibou(D,q={}){ const G=['#B9A6EC','#7D68C4','#4A3B8C'],[b,k]=dome(D,G,46,80); let O=ombre(); for(const x of [-1,1]) O+=p(`M${x*40} -56C${x*46} -78 ${x*46} -90 ${x*42} -98C${x*30} -92 ${x*18} -84 ${x*10} -74Z`,G[1]);
  return O+b+`<g clip-path="${k}">`+e(0,-2,27,26,'#EFE8FF')+s('M-16 -14q5 6 10 0M-4 -14q5 6 10 0M8 -14q5 6 10 0M-10 -5q5 6 10 0M2 -5q5 6 10 0','#B9A6EC',3)+'</g>'+p('M-46 -34C-58 -22 -54 -4 -40 -2C-36 -14 -38 -26 -46 -34Z',G[2])+p('M46 -34C58 -22 54 -4 40 -2C36 -14 38 -26 46 -34Z',G[2])+c(-18,-46,18,'#EFE8FF')+c(18,-46,18,'#EFE8FF')+yeux(q,18,-46,12)+p('M-7 -38Q0 -42 7 -38L0 -25Z','#FFB53B')+(q.joie?p('M-5 -31L0 -20L5 -31Z','#8A2338'):'')+s('M-16 1V6M16 1V6','#FFB53B',5); }
function papillon(D,q={}){ const ai=(x)=>p(`M0 -44C${x*18} -92 ${x*66} -92 ${x*62} -58C${x*60} -40 ${x*30} -36 0 -40Z`,D.rad([[0,'#FFB1D0'],[.6,'#F0609A'],[1,'#B82E78']],.4,.3,.9))+p(`M0 -38C${x*30} -38 ${x*54} -30 ${x*48} -10C${x*42} 8 ${x*12} -2 0 -26Z`,D.rad([[0,'#FFE79A'],[.6,'#FFB53B'],[1,'#DB7A22']],.4,.3,.9))+c(x*42,-64,9,'#FFF1F7')+c(x*42,-64,4.500,'#7D68C4')+c(x*32,-18,6,'#FFF8DC');
  return ai(-1)+ai(1)+s('M-5 -58C-8 -74 -16 -80 -22 -80M5 -58C8 -74 16 -80 22 -80',K.encre,3.200)+c(-23,-80,4,K.encre)+c(23,-80,4,K.encre)+e(0,-28,9,24,'#5A3A7A')+c(0,-50,15,D.rad([[0,'#A68BD8'],[1,'#6A4AA0']],.38,.3,.8))+(q.clos?clos(-6,-51,6)+clos(6,-51,6):oeil(-6,-51,5.600,.8,.6)+oeil(6,-51,5.600,.8,.6))+s('M-4 -43Q0 -39 4 -43','#FFE3F0',2.400); }
const AMIS={ lapin, chat, ours, souris:(D,q)=>souris(D,{mood:q.joie?'joie':'sourire',clos:q.clos}), grenouille:(D,q)=>grenouille(D,{chante:q.joie,clos:q.clos,chapeau:'noeud'}), renard, herisson:(D,q)=>herisson(D,{mood:q.joie?'joie':'sourire',dort:q.clos}), panda, poussin, papillon, coccinelle:(D,q)=>coccinelle(D,{mood:q.joie?'joie':'sourire',clos:q.clos}), hibou };

// Objets du jardin
function pommier(D,sai='ete'){ const F={printemps:['#FFE0EB','#FFB4CD','#E97FA6'],ete:['#9BE07C','#43AE64','#1C7552'],automne:['#FFCF7A','#F08A3C','#B9501F'],hiver:['#FFFFFF','#DCEBF6','#A9CBE2']}[sai]; let O=e(4,3,40,8,'#0B2B2A',0,o(.2))+p('M-11 2C-7 -20 -8 -40 -12 -62H12C8 -40 9 -20 13 2C6 6 -4 6 -11 2Z','#9A6240')+p('M3 4C6 -16 4 -40 4 -62H12C8 -40 9 -20 13 2C10 4 6 5 3 4Z','#6E3F28')+s('M0 -40L-18 -62M4 -48L22 -66','#9A6240',6)+feuillage(D,0,-92,1,F,31,9)+feuillage(D,-2,-116,.72,F,33,8);
  if(sai==='ete') O+=[[-34,-84],[-6,-74],[26,-88],[8,-112],[-20,-112],[44,-100]].map(([x,y])=>c(x,y,7.500,'#C2273F')+c(x-1,y-1,6.500,'#F0454F')+c(x-3,y-3,2,'#FFC2C0')).join(''); if(sai==='printemps') O+=[[-34,-84],[-6,-74],[26,-88],[8,-112],[-20,-112]].map(([x,y])=>c(x,y,4.500,'#FFFFFF')+c(x,y,2,'#FFC23D')).join(''); if(sai==='hiver') O+=neige('M-46 -112C-40 -132 -14 -148 6 -146C24 -146 40 -134 44 -118',9); return O; }
function barriere(D,n){ return e(0,3,52,6,'#0B2B2A',0,o(.18))+`<rect x="-50" y="-34" width="100" height="8" rx="4" fill="#F1E0C4"/><rect x="-50" y="-17" width="100" height="8" rx="4" fill="#F1E0C4"/>`+[-38,-13,13,38].map(x=>p(`M${x-9} 2V-42L${x} -52L${x+9} -42V2Z`,'#FFFFFF')+p(`M${x+2} 2V-50L${x+9} -42V2Z`,'#D9C6A4',o(.6))+(n?neige(`M${x-7} -44L${x} -51L${x+7} -44`,6):'')).join(''); }
function banc(D,n){ return e(0,3,50,6,'#0B2B2A',0,o(.18))+s('M-36 0V-22M36 0V-22M-36 -20V-50M36 -20V-50','#7A4A34',7)+['#E9457A','#FF7E9E'].map((q,i)=>`<rect x="-46" y="${-52+i*14}" width="92" height="10" rx="5" fill="${q}"/>`).join('')+`<rect x="-48" y="-24" width="96" height="11" rx="5.500" fill="#E9457A"/><rect x="-48" y="-24" width="96" height="4" rx="2" fill="#FFB1C8"/>`+(n?neige('M-42 -53H42',7)+neige('M-44 -25H44',6):''); }
function puits(D,n){ return e(0,3,46,8,'#0B2B2A',0,o(.2))+p('M-38 0V-34H38V0C38 8 -38 8 -38 0Z',D.lin([[0,'#C9D6E0'],[.5,'#A7B8C6'],[1,'#7A8EA2']],0,0,1,0))+s('M-38 -18H38M-14 -34V-18M14 -34V-18M-26 -18V-2M0 -18V0M26 -18V-2','#7A8EA2',2.600,o(.8))+e(0,-34,38,9,'#5E7288')+e(0,-33,31,6,'#123A52')+s('M-32 -36V-78M32 -36V-78','#8A5230',7)+p('M-48 -74L0 -108L48 -74C34 -66 -34 -66 -48 -74Z','#E9457A')+p('M0 -108L48 -74C40 -69 26 -68 14 -68Z','#A32857',o(.6))+s('M0 -70V-50','#5B2140',2)+p('M-8 -50H8L6 -38H-6Z','#C98F57')+(n?neige('M-46 -76L0 -108L46 -76',9):''); }
function mouPied(D){ return e(0,3,18,5,'#0B2B2A',0,o(.18))+s('M0 2V-86','#FFFFFF',7)+s('M0 2V-86','#E9457A',7,'stroke-dasharray="9 9"'); }
function mouRoue(D){ const q=['#E9457A','#FFC23D','#22AFA6','#3F8BE6']; return q.map((h,i)=>`<g transform="rotate(${i*90})">`+p('M0 0C-6 -14 -4 -30 12 -34C24 -28 26 -10 0 0Z',h)+p('M0 0C2 -12 8 -24 12 -34C24 -28 26 -10 0 0Z','#FFFFFF',o(.35))+'</g>').join('')+c(0,0,5,'#FFF6E0'); }
function tente(D,n){ return e(0,4,60,8,'#0B2B2A',0,o(.2))+p('M0 -84L-56 2H56Z','#FFD15C')+p('M0 -84L56 2H20Z','#E9A02E')+p('M-38 -26L-24 -47H-24L-10 2H-32Z','#FFFFFF',o(.7))+p('M0 -84L-18 2H18Z','#8E1F4C')+p('M0 -84L-18 2H-8Z','#FFF1CF')+p('M0 -84L18 2H8Z','#FFE0A0')+s('M0 -84V-98','#8A5230',4)+p('M0 -100L22 -93L0 -86Z','#E9457A')+(n?neige('M-20 -54L0 -84L20 -54',9):''); }
function parterre(D,sai){ const q={printemps:['#FFFFFF','#FFC7DA'],ete:['#FFD54F','#FF8F6B'],automne:['#F08A3C','#C9562A'],hiver:['#BFE3F6','#FFFFFF']}[sai]||['#FFFFFF','#FFC7DA']; return e(0,3,48,8,'#0B2B2A',0,o(.18))+e(0,-2,46,10,sai==='hiver'?'#EAF4FB':'#8A5230')+[[-32,-30,.42,0],[-12,-44,.5,1],[10,-32,.44,0],[30,-42,.46,1],[0,-20,.34,1]].map(([x,y,k,i])=>s(`M${x*.8} -4Q${x} ${y*.5} ${x} ${y}`,'#2E8E5B',4)+g(x,y,k,paquerette(D,{pet:[q[i],q[i]]}))).join(''); }
function escargotNeige(D){ return e(0,3,50,8,'#5B8FB3',0,o(.35))+p('M-56 2C-44 -4 -38 -12 -26 -14L20 -18C28 -22 28 -34 30 -42C36 -58 58 -56 58 -38C58 -26 50 -22 52 -12C54 -2 50 2 44 2Z','#FFFFFF')+p('M-56 2C-20 -6 20 -6 53 -8C54 -2 50 2 44 2Z','#CFE4F5')+c(-6,-34,29,D.rad([[0,'#FFFFFF'],[.6,'#F1F8FD'],[1,'#BBD8EC']],.34,.28,.8))+s('M14 -26A19 19 0 1 0 -4 -14M-14 -28A9 9 0 1 1 -4 -24','#A9CDE6',4)+s('M36 -52L32 -70M50 -54L56 -70','#8A5A3C',3.600)+c(32,-71,3.600,K.encre)+c(56,-71,3.600,K.encre)+p('M50 -38L70 -33L50 -31Z','#FF9A3C')+s('M40 -29Q45 -25 50 -28',K.encre,2.600)+s('M26 -20Q40 -12 54 -20','#22AFA6',7); }
function maisonOiseau(D,n){ return e(0,3,14,4,'#0B2B2A',0,o(.2))+s('M0 2V-60','#8A5230',8)+p('M-26 -58H26V-96L0 -118L-26 -96Z','#8CE3CF')+p('M6 -58H26V-96L0 -118Z','#22AFA6',o(.55))+p('M-36 -92L0 -124L36 -92L28 -86L0 -110L-28 -86Z','#E9457A')+c(0,-84,9,'#0F5C5C')+s('M0 -70V-64','#8A5230',4)+(n?neige('M-32 -95L0 -123L32 -95',8):''); }

return { oeil,clos,yeux,bouche,joues,dome,starPathN:starPath, ellanaPts:ellana, f,g,spl,c,e,p,s,o,rng,starPath,K,etoile,paquerette,tigeFleur,feuille,herbe,touffe,champignon,goutte,eclat,fraise,myrtille,poire,grenouille,nenuphar,lotus,herisson,coccinelle,souris,lune,clochette,nuage,pierre,flaque,note,doigt,fond:(D,st,w,h)=>`<rect width="${w}" height="${h}" fill="${D.lin(st)}"/>`,trace,eclats,lointain,neige,lanterne,maisonTheiere,maisonBotte,maisonChampi,sapin,feuillage,case_,JC,COQ,TOITS,COQS,GUIRL,cheminee,carCorps,carCoquille,carMaison,toitDe,guirl,carVisage,carJoues,carTiges,AMIS,lapin,chat,ours,panda,renard,poussin,hibou,papillon,pommier,barriere,banc,puits,mouPied,mouRoue,tente,parterre,escargotNeige,maisonOiseau };
})();
