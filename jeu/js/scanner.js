'use strict';
/* Le jardin d'Ellana — lire un QR code sans bibliothèque (J.qrLit, fonction pure) et la fenêtre de l'appareil photo (J.scanne).
   Le lecteur ne devine jamais : si le code de format ou la correction d'erreurs ne passe pas, il rend null. */
(()=>{
// ================= 1. le lecteur : octets RVBA → texte ou null =================
// Reed-Solomon sur GF(256)
const EXP=new Uint8Array(512), LOG=new Uint8Array(256); for(let i=0,x=1;i<255;i++){ EXP[i]=EXP[i+255]=x; LOG[x]=i; x<<=1; if(x&256) x^=285; }
const fois=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0, divise=(a,b)=>a?EXP[LOG[a]+255-LOG[b]]:0;
const vaut=(P,x)=>{ let v=0; for(let i=P.length-1;i>=0;i--) v=fois(v,x)^P[i]; return v; }; // P[i] : coefficient de x^i
// corrige le bloc sur place ; nc octets de correction, au plus tmax erreurs ; faux si c'est impossible
function corrige(B,nc,tmax){ const n=B.length, S=[]; let sale=0; for(let i=0;i<nc;i++){ let v=0; for(let j=0;j<n;j++) v=fois(v,EXP[i])^B[j]; S.push(v); sale|=v; } if(!sale) return true;
  let C=[1], P=[1], L=0, m=1, b=1; for(let k=0;k<nc;k++){ let d=S[k]; for(let i=1;i<=L;i++) d^=fois(C[i]||0,S[k-i]); if(!d){ m++; continue; } const T=C.slice(), f=divise(d,b); for(let i=0;i<P.length;i++) C[i+m]=(C[i+m]||0)^fois(f,P[i]); for(let i=0;i<C.length;i++) C[i]=C[i]||0; if(2*L<=k){ L=k+1-L; P=T; b=d; m=1; } else m++; }
  if(L>tmax) return false; const O=[]; for(let i=0;i<nc;i++){ let v=0; for(let j=0;j<=i;j++) v^=fois(S[j],C[i-j]||0); O.push(v); } const D=[]; for(let i=1;i<C.length;i+=2) D[i-1]=C[i]; for(let i=0;i<D.length;i++) D[i]=D[i]||0;
  let trouve=0; for(let p=0;p<n;p++){ const xi=EXP[(255-(n-1-p)%255)%255]; if(vaut(C,xi)) continue; const d=vaut(D,xi); if(!d) return false; B[p]^=fois(EXP[(n-1-p)%255],divise(vaut(O,xi),d)); trouve++; }
  if(trouve!==L) return false; for(let i=0;i<nc;i++){ let v=0; for(let j=0;j<n;j++) v=fois(v,EXP[i])^B[j]; if(v) return false; } return true; }

// par version (1 à 10) puis niveau (L, M, Q, H) : correction par bloc, puis paires (nombre de blocs, octets utiles)
const BLOCS=[0,
  [[7,1,19],[10,1,16],[13,1,13],[17,1,9]], [[10,1,34],[16,1,28],[22,1,22],[28,1,16]], [[15,1,55],[26,1,44],[18,2,17],[22,2,13]], [[20,1,80],[18,2,32],[26,2,24],[16,4,9]],
  [[26,1,108],[24,2,43],[18,2,15,2,16],[22,2,11,2,12]], [[18,2,68],[16,4,27],[24,4,19],[28,4,15]], [[20,2,78],[18,4,31],[18,2,14,4,15],[26,4,13,1,14]], [[24,2,97],[22,2,38,2,39],[22,4,18,2,19],[26,4,14,2,15]],
  [[30,2,116],[22,3,36,2,37],[20,4,16,4,17],[24,4,12,4,13]], [[18,2,68,2,69],[26,4,43,1,44],[24,6,19,2,20],[28,6,15,2,16]] ];
const REP=[0,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const MARGE={'1:0':3,'1:1':2,'1:2':1,'1:3':1,'2:0':2,'3:0':1}; // octets gardés pour détecter les fausses corrections (norme)
const bch=(v,n,g,d)=>{ let r=v<<n; for(let i=d+n-1;i>=n;i--) if(r>>i&1) r^=g<<(i-n); return v<<n|r; };
const FORMATS=Array.from({length:32},(_,i)=>bch(i,10,0x537,5)^0x5412), VERSIONS=[7,8,9,10].map(v=>bch(v,12,0x1F25,6));
const ecart=(a,b)=>{ let n=0; for(let x=a^b;x;x&=x-1) n++; return n; };
const MASQUES=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((y>>1)+(x/3|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
const PRIS=[]; const reserve=v=>{ if(PRIS[v]) return PRIS[v]; const n=17+4*v, P=new Uint8Array(n*n), bloc=(x,y,l,h)=>{ for(let j=y;j<y+h;j++) for(let i=x;i<x+l;i++) P[j*n+i]=1; };
  bloc(0,0,9,9); bloc(n-8,0,8,9); bloc(0,n-8,9,8); bloc(0,6,n,1); bloc(6,0,1,n); for(const X of REP[v]) for(const Y of REP[v]) if(!(X===6&&Y===6||X===6&&Y===n-7||X===n-7&&Y===6)) bloc(X-2,Y-2,5,5); if(v>6){ bloc(n-11,0,3,6); bloc(0,n-11,6,3); } return PRIS[v]=P; };
const ALNUM='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
// octets utiles → texte
function segments(D,v){ let i=0; const total=D.length*8, lit=k=>{ let r=0; while(k--){ r=r*2+(D[i>>3]>>(7-(i&7))&1); i++; } return r; }, reste=()=>total-i, oct=[];
  while(reste()>=4){ const mode=lit(4); if(!mode) break;
    if(mode===7){ if(reste()<8) return null; const a=lit(8), plus=a<128?0:a<192?8:16; if(reste()<plus) return null; lit(plus); continue; } // jeu de caractères annoncé
    if(mode!==1&&mode!==2&&mode!==4) return null; const nb=mode===1?(v<10?10:12):mode===2?(v<10?9:11):(v<10?8:16); if(reste()<nb) return null; let k=lit(nb);
    if(mode===4){ if(reste()<k*8) return null; while(k--) oct.push(lit(8)); }
    else if(mode===1){ while(k>0){ const c=Math.min(3,k), b=[0,4,7,10][c]; if(reste()<b) return null; const q=lit(b); if(q>=[0,10,100,1000][c]) return null; for(const ch of String(q).padStart(c,'0')) oct.push(ch.charCodeAt(0)); k-=c; } }
    else { while(k>0){ const c=Math.min(2,k), b=c===2?11:6; if(reste()<b) return null; const q=lit(b); if(q>=(c===2?2025:45)) return null; if(c===2) oct.push(ALNUM.charCodeAt(q/45|0)); oct.push(ALNUM.charCodeAt(q%45)); k-=c; } } }
  if(!oct.length) return null; try{ return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(oct)); }catch(_){ return null; } }
// grille de modules (1 = sombre) → texte
function decode(G,n){ const v=(n-17)/4, g=(x,y)=>G[y*n+x];
  let a=0,b=0; for(let i=0;i<15;i++){ const [x,y]=i<6?[8,i]:i<8?[8,i+1]:i===8?[7,8]:[14-i,8]; a|=g(x,y)<<i; b|=(i<8?g(n-1-i,8):g(8,n-15+i))<<i; }
  let f=-1,min=4,double_=false; FORMATS.forEach((m,i)=>{ const d=Math.min(ecart(a,m),ecart(b,m)); if(d<min){ min=d; f=i; double_=false; } else if(d===min) double_=true; }); if(f<0||double_) return null;
  const niveau=[1,0,3,2][f>>3], masque=MASQUES[f&7], P=reserve(v), T=BLOCS[v][niveau], nc=T[0], tailles=[]; for(let i=1;i<T.length;i+=2) for(let k=0;k<T[i];k++) tailles.push(T[i+1]);
  const total=tailles.reduce((s,l)=>s+l+nc,0), flux=new Uint8Array(total); let k=0;
  for(let X=n-1;X>0;X-=2){ if(X===6) X--; const monte=(X+1&2)===0; for(let t=0;t<n;t++){ const y=monte?n-1-t:t; for(let x=X;x>X-2;x--){ if(P[y*n+x]||k>=total*8) continue; flux[k>>3]|=(G[y*n+x]^(masque(x,y)===0?1:0))<<(7-(k&7)); k++; } } }
  const B=tailles.map(()=>[]); let p=0; const long=Math.max(...tailles); for(let i=0;i<long;i++) tailles.forEach((l,j)=>{ if(i<l) B[j].push(flux[p++]); }); for(let i=0;i<nc;i++) for(const bl of B) bl.push(flux[p++]);
  const tmax=(nc-(MARGE[v+':'+niveau]||0))>>1, D=[]; for(let j=0;j<B.length;j++){ if(!corrige(B[j],nc,tmax)) return null; for(let i=0;i<tailles[j];i++) D.push(B[j][i]); } return segments(D,v); }

// ---------- images grises et seuils ----------
const image=(g,w,h)=>({g,w,h,T:null,bin:null});
const moitie=I=>{ const w=I.w>>1, h=I.h>>1, g=new Uint8Array(w*h), s=I.g; for(let y=0;y<h;y++){ let a=2*y*I.w, k=y*w; for(let x=0;x<w;x++,a+=2) g[k++]=(s[a]+s[a+1]+s[a+I.w]+s[a+I.w+1]+2)>>2; } return image(g,w,h); };
const inverse=I=>{ const g=new Uint8Array(I.g.length); for(let i=0;i<g.length;i++) g[i]=255-I.g[i]; return image(g,I.w,I.h); };
// seuil par petits carrés de 8 points, lissé sur 5×5 carrés
function seuilBlocs(I){ const {g,w,h}=I, bw=Math.ceil(w/8), bh=Math.ceil(h/8), M=new Float32Array(bw*bh);
  for(let j=0;j<bh;j++) for(let i=0;i<bw;i++){ const x0=Math.max(0,Math.min(i*8,w-8)), y0=Math.max(0,Math.min(j*8,h-8)); let s=0,a=255,b=0; for(let y=y0;y<y0+8;y++) for(let k=y*w+x0+(y&1),f=y*w+x0+8;k<f;k+=2){ const v=g[k]; s+=v; if(v<a) a=v; if(v>b) b=v; }
    let m=s/32; if(b-a<=28){ m=a/2; if(i&&j){ const v=(M[(j-1)*bw+i]+2*M[j*bw+i-1]+M[(j-1)*bw+i-1])/4; if(a<v) m=v; } } M[j*bw+i]=m; }
  const T=new Uint8Array(w*h); for(let j=0;j<bh;j++) for(let i=0;i<bw;i++){ const ci=Math.max(2,Math.min(i,bw-3)), cj=Math.max(2,Math.min(j,bh-3)); let s=0,n=0; for(let y=cj-2;y<=cj+2;y++) for(let x=ci-2;x<=ci+2;x++) if(x>=0&&y>=0&&x<bw&&y<bh){ s+=M[y*bw+x]; n++; } const t=s/n, x1=Math.min(w,i*8+8), y1=Math.min(h,j*8+8); for(let y=j*8;y<y1;y++) T.fill(t,y*w+i*8,y*w+x1); }
  return binaire(I,T); }
// seuil = moyenne d'un grand voisinage (pour les gros modules et les ombres)
function seuilLarge(I,part,moins){ const {g,w,h}=I, S=new Int32Array((w+1)*(h+1)), W=w+1; for(let y=0;y<h;y++){ let l=0; for(let x=0;x<w;x++){ l+=g[y*w+x]; S[(y+1)*W+x+1]=S[y*W+x+1]+l; } }
  const r=Math.max(8,Math.round(Math.max(w,h)*part)), T=new Uint8Array(w*h); for(let y=0;y<h;y+=4){ const a=Math.max(0,y+2-r), b=Math.min(h,y+2+r+1); for(let x=0;x<w;x+=4){ const c=Math.max(0,x+2-r), d=Math.min(w,x+2+r+1), t=Math.max(0,(S[b*W+d]-S[a*W+d]-S[b*W+c]+S[a*W+c])/((b-a)*(d-c))-moins), x1=Math.min(w,x+4); for(let j=y;j<y+4&&j<h;j++) T.fill(t,j*w+x,j*w+x1); } } return binaire(I,T); }
const binaire=(I,T)=>{ const b=new Uint8Array(I.g.length); for(let i=0;i<b.length;i++) b[i]=I.g[i]<=T[i]?1:0; return {g:I.g,w:I.w,h:I.h,T,bin:b}; };

// ---------- les trois grands repères ----------
const bonnes=(r,m,tol)=>Math.abs(r[0]-m)<tol&&Math.abs(r[1]-m)<tol&&Math.abs(r[2]-3*m)<3*tol&&Math.abs(r[3]-m)<tol&&Math.abs(r[4]-m)<tol;
// depuis un point sombre, dans la direction (dx,dy) : longueurs des cinq bandes ; rend le milieu (décalage en pas) et la somme
const R5=[0,0,0,0,0];
function croise(I,x,y,dx,dy,max,tolf){ const {bin,w,h}=I; if(x<0||y<0||x>=w||y>=h||!bin[y*w+x]) return null;
  // nombre de pas possibles en arrière et en avant avant de sortir de l'image
  const arr=Math.min(dx>0?x:dx<0?w-1-x:1e9,dy>0?y:dy<0?h-1-y:1e9), av=Math.min(dx>0?w-1-x:dx<0?x:1e9,dy>0?h-1-y:dy<0?y:1e9), pas=dy*w+dx, o=y*w+x;
  let a=0,b=0,c=0,d=0,e=0,k=0; while(k<=arr&&bin[o-k*pas]){ c++; k++; } while(k<=arr&&!bin[o-k*pas]&&b<=max){ b++; k++; } while(k<=arr&&bin[o-k*pas]&&a<=max){ a++; k++; } if(!a||!b) return null; const avant=c;
  k=1; while(k<=av&&bin[o+k*pas]){ c++; k++; } while(k<=av&&!bin[o+k*pas]&&d<=max){ d++; k++; } while(k<=av&&bin[o+k*pas]&&e<=max){ e++; k++; } if(!d||!e) return null;
  const s=a+b+c+d+e, m=s/7, t=m*tolf; if(Math.abs(a-m)>=t||Math.abs(b-m)>=t||Math.abs(c-3*m)>=3*t||Math.abs(d-m)>=t||Math.abs(e-m)>=t) return null; return [(c-avant+1-avant)/2, s]; }
function reperes(I){ const {bin,w,h}=I, F=[], r=[0,0,0,0,0], pas=2; let essais=0;
  for(let y=1;y<h;y+=pas){ const l=y*w; let n=0, c=bin[l], debut=0; for(let x=1;x<=w;x++){ const v=x<w?bin[l+x]:2; if(v===c) continue; const lon=x-debut; r[0]=r[1]; r[1]=r[2]; r[2]=r[3]; r[3]=r[4]; r[4]=lon; n++; debut=x;
        if(c===1&&n>=5){ const s=r[0]+r[1]+r[2]+r[3]+r[4]; if(s>=7&&bonnes(r,s/7,s/7*.75)) verifie(Math.floor(x-r[4]-r[3]-r[2]/2),y,s); } c=v; } }
  function verifie(cx,y,s){ if(essais>2500) return; const m=s/7; for(const q of F) if(Math.abs(cx-q.x)<q.m*1.2&&Math.abs(y-q.y)<q.m*1.2&&Math.abs(m-q.m)<q.m*.4){ q.vu++; if(q.vu>3) return; }
    essais++; const max=Math.ceil(m*3), V=croise(I,cx,y,0,1,max,.75); if(!V||Math.abs(V[1]-s)>s*.5) return; const cy=y+V[0], H=croise(I,cx,Math.round(cy),1,0,max,.75); if(!H||Math.abs(H[1]-s)>s*.4) return; const x=cx+H[0];
    if(!croise(I,Math.round(x),Math.round(cy),1,1,max,.9)&&!croise(I,Math.round(x),Math.round(cy),1,-1,max,.9)) return;
    const mm=(H[1]+V[1])/14, X=x+.5, Y=cy+.5; for(const q of F) if(Math.abs(X-q.x)<=q.m*2&&Math.abs(Y-q.y)<=q.m*2&&Math.abs(mm-q.m)<=Math.max(1,q.m*.5)){ const k=q.n+1; q.x+=(X-q.x)/k; q.y+=(Y-q.y)/k; q.m+=(mm-q.m)/k; q.n=k; return; } F.push({x:X,y:Y,m:mm,n:1,vu:0}); }
  return F; }
const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// vite fait, avec les axes du code supposé : depuis chaque centre, sombre, clair, sombre, à 1,5 puis 2,5 puis 3,5 modules (proportions)
function entoure(I,t,u,v){ for(const q of t){ let bons=0, rates=0; for(const [dx,dy] of [u,v,[-u[0],-u[1]],[-v[0],-v[1]]]){ const pas=Math.max(.5,q.m/4), d=[]; let sombre=true; for(let k=pas;k<q.m*8&&d.length<3;k+=pas) if((clair(I,q.x+dx*k,q.y+dy*k)<0)!==sombre){ sombre=!sombre; d.push(k-pas/2); }
      const b=d[1]/d[0], c=d[2]/d[0]; if(d.length===3&&b>1.2&&b<2.5&&c>1.6&&c<3.7&&d[0]>q.m*.6&&d[0]<q.m*2.4) bons++; else if(++rates>1) return false; } } return true; }
function trios(F,I){ const vus=F.filter(q=>q.n>1), C=(vus.length>=3?vus:F.slice()).sort((a,b)=>b.n-a.n).slice(0,12), L=[];
  for(let i=0;i<C.length;i++) for(let j=i+1;j<C.length;j++) for(let k=j+1;k<C.length;k++){ const t=[C[i],C[j],C[k]], ms=t.map(q=>q.m), lo=Math.min(...ms), hi=Math.max(...ms); if(hi>lo*1.8) continue;
    const c=[d2(t[1],t[2]),d2(t[0],t[2]),d2(t[0],t[1])], o=c[0]>c[1]?(c[0]>c[2]?0:2):(c[1]>c[2]?1:2), A=t[o]; let [B,D]=t.filter((_,z)=>z!==o); const a=d2(A,B), b=d2(A,D), m=(ms[0]+ms[1]+ms[2])/3; if(Math.min(a,b)<m*8||Math.max(a,b)>m*80||a>b*1.7||b>a*1.7) continue;
    const cos=((B.x-A.x)*(D.x-A.x)+(B.y-A.y)*(D.y-A.y))/a/b; if(Math.abs(cos)>.5) continue; let ab=a, ad=b; if((B.x-A.x)*(D.y-A.y)-(B.y-A.y)*(D.x-A.x)<0){ [B,D]=[D,B]; ab=b; ad=a; }
    if(!entoure(I,[A,B,D],[(B.x-A.x)/ab,(B.y-A.y)/ab],[(D.x-A.x)/ad,(D.y-A.y)/ad])) continue;
    L.push({p:[A,B,D],s:Math.abs(a-b)/(a+b)*2+Math.abs(cos)+(hi/lo-1)-Math.min(9,t[0].n+t[1].n+t[2].n)*.04}); }
  return L.sort((a,b)=>a.s-b.s).slice(0,4).map(q=>q.p); }

// les quatre coins extérieurs d'un repère : on remplit son anneau sombre, puis une droite par côté
let VU=null, GEN=0;
function coins(I,q,u,v){ const {bin,w,h}=I, det=u[0]*v[1]-u[1]*v[0]; if(Math.abs(det)<.3) return null; const m=q.m*Math.max(Math.abs(u[0]),Math.abs(u[1])), /* bandes mesurées à l'horizontale : on corrige la rotation */ at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:bin[y*w+x];
  let k=0, etat=0, sx=-1, sy=-1; while(k<m*9){ const x=Math.floor(q.x-u[0]*k), y=Math.floor(q.y-u[1]*k), c=at(x,y); if(c<0) return null; if(etat===0&&c===0) etat=1; else if(etat===1&&c===1){ sx=x; sy=y; break; } k+=.5; } if(sx<0) return null;
  if(!VU||VU.length<w*h) VU=new Int32Array(w*h); GEN++; const pile=[sy*w+sx], tous=[], max=Math.ceil(m*m*90)+60; VU[pile[0]]=GEN;
  while(pile.length){ const p=pile.pop(); tous.push(p); if(tous.length>max) return null; const x=p%w, y=(p-x)/w; for(const [X,Y] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){ if(X<0||Y<0||X>=w||Y>=h) continue; const z=Y*w+X; if(bin[z]&&VU[z]!==GEN){ VU[z]=GEN; pile.push(z); } } }
  const cote=[[],[],[],[]]; let amax=0; const loc=tous.map(p=>{ const x=p%w+.5, y=(p-p%w)/w+.5, dx=x-q.x, dy=y-q.y, a=(dx*v[1]-dy*v[0])/det, b=(dy*u[0]-dx*u[1])/det; amax=Math.max(amax,Math.abs(a),Math.abs(b)); return [x,y,a,b,p]; }); if(amax>m*7) return null;
  for(const [x,y,a,b,p] of loc){ if(Math.max(Math.abs(a),Math.abs(b))<m*2.7) continue; const px=p%w, py=(p-px)/w;
    for(const [X,Y] of [[px-1,py],[px+1,py],[px,py-1],[px,py+1]]){ if(at(X,Y)===1) continue; const ex=(X-px)*.5, ey=(Y-py)*.5, da=(ex*v[1]-ey*v[0])/det, db=(ey*u[0]-ex*u[1])/det;
      if(Math.abs(a)>Math.abs(b)){ if(Math.abs(b)<Math.abs(a)*.78&&da*a>.05) cote[a>0?1:3].push([x+ex,y+ey]); } else if(Math.abs(a)<Math.abs(b)*.78&&db*b>.05) cote[b>0?2:0].push([x+ex,y+ey]); } }
  const D=cote.map(P=>{ if(P.length<4) return null; let mx=0,my=0; for(const [x,y] of P){ mx+=x; my+=y; } mx/=P.length; my/=P.length; let xx=0,yy=0,xy=0; for(const [x,y] of P){ xx+=(x-mx)**2; yy+=(y-my)**2; xy+=(x-mx)*(y-my); } const t=.5*Math.atan2(2*xy,xx-yy), nx=-Math.sin(t), ny=Math.cos(t); return [nx,ny,nx*mx+ny*my]; });
  if(D.some(z=>!z)) return null; const C=[[3,0],[0,1],[1,2],[2,3]].map(([i,j])=>{ const [a,b,c]=D[i], [d,e,f]=D[j], z=a*e-b*d; return Math.abs(z)<.2?null:{x:(c*e-b*f)/z,y:(a*f-c*d)/z}; });
  if(C.some(c=>!c||d2(c,q)>m*9)) return null; return C; } // haut-gauche, haut-droite, bas-droite, bas-gauche (dans le sens du code)

// ---------- la mise à plat ----------
// homographie au mieux (moindres carrés) : points [x module, y module, x image, y image, poids]
function homographie(P){ let mx=0,my=0,ix=0,iy=0; for(const p of P){ mx+=p[0]; my+=p[1]; ix+=p[2]; iy+=p[3]; } mx/=P.length; my/=P.length; ix/=P.length; iy/=P.length; let sm=0,si=0; for(const p of P){ sm+=Math.hypot(p[0]-mx,p[1]-my); si+=Math.hypot(p[2]-ix,p[3]-iy); } sm=P.length/sm; si=P.length/si;
  const A=Array.from({length:8},()=>new Float64Array(9)); for(const p of P){ const x=(p[0]-mx)*sm, y=(p[1]-my)*sm, u=(p[2]-ix)*si, v=(p[3]-iy)*si, pd=p[4]||1;
    for(const L of [[x,y,1,0,0,0,-x*u,-y*u,u],[0,0,0,x,y,1,-x*v,-y*v,v]]) for(let i=0;i<8;i++) if(L[i]) for(let j=0;j<9;j++) A[i][j]+=pd*L[i]*L[j]; }
  for(let c=0;c<8;c++){ let m=c; for(let l=c+1;l<8;l++) if(Math.abs(A[l][c])>Math.abs(A[m][c])) m=l; if(Math.abs(A[m][c])<1e-9) return null; const t=A[c]; A[c]=A[m]; A[m]=t; for(let l=0;l<8;l++) if(l!==c){ const f=A[l][c]/A[c][c]; for(let j=c;j<9;j++) A[l][j]-=f*A[c][j]; } }
  const h=A.map((l,i)=>l[8]/l[i]);
  return (x,y)=>{ const X=(x-mx)*sm, Y=(y-my)*sm, z=h[6]*X+h[7]*Y+1; return [(h[0]*X+h[1]*Y+h[2])/z/si+ix,(h[3]*X+h[4]*Y+h[5])/z/si+iy]; }; }
// gris moins seuil, entre les points : positif = clair
function clair(I,x,y){ const {g,w,h,T}=I; x-=.5; y-=.5; if(x<0) x=0; else if(x>w-1.001) x=w-1.001; if(y<0) y=0; else if(y>h-1.001) y=h-1.001; const i=x|0, j=y|0, a=x-i, b=y-j, k=j*w+i; return (g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+w]*(1-a)+g[k+w+1]*a)*b-T[k]; }
const CIBLE=[]; for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++) CIBLE.push([i,j,Math.max(Math.abs(i),Math.abs(j))===1?1:-1]); CIBLE.sort((a,b)=>Math.max(Math.abs(a[0]),Math.abs(a[1]))%2===Math.max(Math.abs(b[0]),Math.abs(b[1]))%2?0:Math.max(Math.abs(a[0]),Math.abs(a[1]))===1?-1:1);
// un petit repère d'alignement près de la position prévue ; (ux,uy) et (vx,vy) : un module à cet endroit
function alignement(I,px,py,ux,uy,vx,vy,rayon){ let meilleur=-1e9, bx=0, by=0, egal=[];
  const note=(x,y)=>{ let s=0, rates=0; for(const [i,j,signe] of CIBLE){ const z=signe*clair(I,x+ux*i+vx*j,y+uy*i+vy*j); if(z<=0&&++rates>4) return -1e9; s+=z>40?40:z<-40?-40:z; } return s-Math.hypot(x-px,y-py)/Math.hypot(ux,uy)*6; };
  for(let j=-rayon;j<=rayon;j+=.5) for(let i=-rayon;i<=rayon;i+=.5){ const x=px+ux*i+vx*j, y=py+uy*i+vy*j, s=note(x,y); if(s>meilleur){ meilleur=s; bx=x; by=y; } } if(meilleur<=-1e8) return null;
  let sx=0,sy=0,sp=0; for(let j=-.5;j<=.501;j+=.125) for(let i=-.5;i<=.501;i+=.125){ const x=bx+ux*i+vx*j, y=by+uy*i+vy*j, s=note(x,y); if(s>meilleur-60){ const p=(s-meilleur+60)**2; sx+=x*p; sy+=y*p; sp+=p; } } return [sx/sp,sy/sp]; }
function releve(I,H,n){ const G=new Uint8Array(n*n); for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const [x,y]=H(i+.5,j+.5); if(x<-2||y<-2||x>I.w+2||y>I.h+2) return null; let s=2*clair(I,x,y); for(const [dx,dy] of [[.3,.5],[.7,.5],[.5,.3],[.5,.7]]){ const [a,b]=H(i+dx,j+dy); s+=clair(I,a,b); } G[j*n+i]=s<0?1:0; } return G; }
const lisH=(I,H,n)=>{ if(!H) return null; const G=releve(I,H,n); return G&&decode(G,n); };

// la version écrite sur le code (7 et plus)
function versionLue(I,H,n){ const G=(x,y)=>{ const [a,b]=H(x+.5,y+.5); return clair(I,a,b)<0?1:0; }; let a=0,b=0; for(let i=0;i<18;i++){ const p=i/3|0, q=n-11+i%3; a|=G(p,q)<<i; b|=G(q,p)<<i; } let f=0,min=4; VERSIONS.forEach((m,i)=>{ const d=Math.min(ecart(a,m),ecart(b,m)); if(d<min){ min=d; f=i+7; } }); return f; }

// les pointillés entre les repères (ligne et colonne 6) : s'ils n'y sont pas, inutile d'aller plus loin
function pointilles(I,H,n){ if(!H) return 0; let pire=1, tout=0; for(const ligne of [0,1]){ let bons=0; for(let i=8;i<n-8;i++){ const [a,b]=ligne?H(6.5,i+.5):H(i+.5,6.5); if((clair(I,a,b)<0)===(i%2===0)) bons++; } pire=Math.min(pire,bons/(n-16)); tout+=bons/(n-16)/2; } return pire>=.6?tout:0; }

// les trois grands repères doivent bien avoir leurs trois carrés emboîtés (au moins 40 modules sur 49)
function carres(I,H,n){ if(!H) return false; for(const [ox,oy] of [[0,0],[n-7,0],[0,n-7]]){ let rates=0; for(let j=0;j<7;j++) for(let i=0;i<7;i++){ const [a,b]=H(ox+i+.5,oy+j+.5), d=Math.max(Math.abs(i-3),Math.abs(j-3)); if((clair(I,a,b)<0)!==(d!==2)&&++rates>(ox||oy?11:9)) return false; } } return true; }

function essaieTrio(I,trio,bilan){ const [A,B,C]=trio, dab=d2(A,B), dac=d2(A,C), u=[(B.x-A.x)/dab,(B.y-A.y)/dab], v=[(C.x-A.x)/dac,(C.y-A.y)/dac];
  const K=trio.map(q=>coins(I,q,u,v));
  // taille d'un module le long de chaque côté : d'après les coins, sinon d'après les bandes (corrigées de la rotation)
  const biais=a=>1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))), mod=(i,axe)=>K[i]?(axe?(d2(K[i][0],K[i][3])+d2(K[i][1],K[i][2])):(d2(K[i][0],K[i][1])+d2(K[i][3],K[i][2])))/14:trio[i].m/biais(Math.atan2(axe?v[1]:u[1],axe?v[0]:u[0]));
  const est=(dab/((mod(0,0)+mod(1,0))/2)+dac/((mod(0,1)+mod(2,1))/2))/2+7; let v0=Math.round((est-17)/4); if(v0<0||v0>12) return null; v0=Math.max(1,Math.min(10,v0));
  for(const ver of [v0,v0-1,v0+1,v0-2,v0+2]){ if(ver<1||ver>10) continue; if(Math.abs(17+4*ver-est)>9) continue; const t=essaieVersion(I,trio,K,ver,bilan); if(t!==null) return t; } return null; }

function essaieVersion(I,[A,B,C],K,ver,bilan){ const n=17+4*ver, c=[[3.5,3.5],[n-3.5,3.5],[3.5,n-3.5]], base=[A,B,C].map((q,i)=>[c[i][0],c[i][1],q.x,q.y,2]);
  const P=base.slice(); [[0,0],[n-7,0],[0,n-7]].forEach(([ox,oy],i)=>{ if(K[i]) [[0,0],[7,0],[7,7],[0,7]].forEach(([x,y],j)=>P.push([ox+x,oy+y,K[i][j].x,K[i][j].y,1])); });
  const para=[n-3.5,n-3.5,B.x+C.x-A.x,B.y+C.y-A.y,1], H12=P.length>6?homographie(P):null, H3=homographie(base.concat([para])); if(!H3) return null;
  if(!carres(I,H12,n)&&!carres(I,H3,n)) return null; if(Math.max(pointilles(I,H12,n),pointilles(I,H3,n))<.75) return null; if(bilan) bilan.serieux++;
  let t;
  if(ver>6){ const lue=versionLue(I,H12||H3,n); if(lue&&lue!==ver) return null; }
  if(ver>1){ const m=n-6.5;
    for(const H of [H12,H3]){ if(!H) continue; const [px,py]=H(m,m), [ax,ay]=H(m+1,m), [bx,by]=H(m,m+1), q=alignement(I,px,py,ax-px,ay-py,bx-px,by-py,H===H12?3:5); if(!q) continue; const pa=[m,m,q[0],q[1],3];
      const H1=homographie(base.concat([pa])); if((t=lisH(I,H1,n))!==null) return t; const H2=homographie(P.concat([pa])); if((t=lisH(I,H2,n))!==null) return t;
      // grandes versions : tous les petits repères servent à ajuster
      if(ver>6&&H2){ const Q=P.concat([pa]); for(const X of REP[ver]) for(const Y of REP[ver]){ if(X===n-7&&Y===n-7||X===6&&(Y===6||Y===n-7)||Y===6&&X===n-7) continue; const [x,y]=H2(X+.5,Y+.5), [x1,y1]=H2(X+1.5,Y+.5), [x2,y2]=H2(X+.5,Y+1.5), r=alignement(I,x,y,x1-x,y1-y,x2-x,y2-y,1.5); if(r) Q.push([X+.5,Y+.5,r[0],r[1],2]); } if((t=lisH(I,homographie(Q),n))!==null) return t; } break; } }
  if(H12&&(t=lisH(I,H12,n))!==null) return t;
  return lisH(I,H3,n); }

// une passe : chercher les repères dans une image déjà seuillée, puis essayer les meilleurs trios
function passe(I,bilan){ const F=reperes(I); if(bilan) for(const q of F) if(q.n>1){ bilan.reperes++; bilan.module=Math.min(bilan.module,q.m); } if(F.length<3) return null; for(const t of trios(F,I)){ if(bilan){ if(bilan.serieux>8) break; bilan.trios++; } const r=essaieTrio(I,t,bilan); if(r!==null) return r; } return null; }
const nettete=I=>{ const {g,w,h}=I, o=g.slice(); for(let y=1;y<h-1;y++) for(let k=y*w+1,f=y*w+w-1;k<f;k++){ const v=g[k]*3-(g[k-1]+g[k+1]+g[k-w]+g[k+w])/2; o[k]=v<0?0:v>255?255:v; } return image(o,w,h); };
const agrandit=I=>{ const w=I.w*2, h=I.h*2, o=new Uint8Array(w*h), g=I.g; for(let y=0;y<h;y++){ const fy=Math.max(0,Math.min(I.h-1.001,y/2-.25)), j=fy|0, b=fy-j; for(let x=0;x<w;x++){ const fx=Math.max(0,Math.min(I.w-1.001,x/2-.25)), i=fx|0, a=fx-i, k=j*I.w+i; o[y*w+x]=(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+I.w]*(1-a)+g[k+I.w+1]*a)*b; } } return image(o,w,h); };

J.qrLit=(donnees,largeur,hauteur)=>{ const w=largeur|0, h=hauteur|0; if(!donnees||w<21||h<21||donnees.length<w*h*4) return null;
  const g=new Uint8Array(w*h); for(let i=0,k=0;i<g.length;i++,k+=4) g[i]=(donnees[k]*77+donnees[k+1]*150+donnees[k+2]*29)>>8;
  const I=image(g,w,h), bilan={reperes:0,trios:0,serieux:0,module:99}; let r, demi=null;
  if((r=passe(seuilBlocs(I),bilan))!==null) return r;
  if(w>=200&&h>=200){ demi=moitie(I); if((r=passe(seuilBlocs(demi),bilan))!==null) return r; }
  if((r=passe(seuilLarge(I,.09,4),bilan))!==null) return r;
  const N=inverse(I); if((r=passe(seuilBlocs(N),bilan))!==null) return r;
  if(demi&&(r=passe(seuilBlocs(inverse(demi)),bilan))!==null) return r;
  // les pointillés d'un code ont été vus : on insiste (flou, très petit code, gros code très proche)
  if(bilan.serieux){ const nets=nettete(I); if((r=passe(seuilBlocs(nets),null))!==null) return r; if((r=passe(seuilLarge(I,.2,0),null))!==null) return r; if((r=passe(seuilLarge(N,.09,4),null))!==null) return r;
    if(bilan.module<3.2&&w*h<=500000){ const G=agrandit(I); if((r=passe(seuilBlocs(G),null))!==null) return r; if((r=passe(seuilBlocs(nettete(G)),null))!==null) return r; } }
  else if(demi){ const q=moitie(demi); if(q.w>=60&&q.h>=60&&(r=passe(seuilBlocs(q),null))!==null) return r; }
  return null; };

// ================= 2. la fenêtre de l'appareil photo =================
J.peutScanner=()=>typeof navigator!=='undefined'&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&typeof window!=='undefined'&&window.isSecureContext!==false;
if(typeof document==='undefined') return;

// J.fenetre est surveillée : quoi qu'il arrive à la fenêtre (fermeture, J.aller, autre fenêtre), l'appareil photo est prévenu aussitôt
let actuelle=J.fenetre||null, S=null; Object.defineProperty(J,'fenetre',{configurable:true,enumerable:true,get:()=>actuelle,set:v=>{ actuelle=v; if(S&&S.F!==v) fin(S); }});
const eteint=s=>{ const f=s.flux; s.flux=null; if(f) for(const t of f.getTracks()) t.stop(); const v=s.video; s.video=null; if(v){ try{ v.pause(); v.srcObject=null; }catch(_){ } v.remove(); } };
function fin(s){ s.ferme=true; eteint(s); if(S===s) S=null; }
const ERREURS={ NotAllowedError:'refus', PermissionDeniedError:'refus', SecurityError:'refus', NotFoundError:'aucune', DevicesNotFoundError:'aucune', OverconstrainedError:'aucune', NotSupportedError:'aucune', TypeError:'aucune' };
function fabrique(){ const v=document.createElement('video'); v.muted=true; v.autoplay=true; v.playsInline=true; for(const a of ['muted','autoplay','playsinline','webkit-playsinline']) v.setAttribute(a,''); v.setAttribute('aria-hidden','true');
  v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.appendChild(v); return v; }
const joue=v=>{ try{ const p=v.play(); if(p) p.catch(()=>{}); }catch(_){ } };
// allume l'appareil photo ; une seule demande à la fois, et une réponse arrivée trop tard est aussitôt éteinte
async function allume(s){ if(s.ferme||s.flux||s.demande||s.etat==='bravo'||document.hidden) return; if(!J.peutScanner()){ s.etat='aucune'; return; }
  s.demande=true; s.etat='attend'; const v=s.video=s.video||fabrique(); joue(v); // dans le geste du doigt (Safari)
  let flux=null; try{ flux=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}); }
  catch(e){ s.demande=false; if(!s.ferme){ eteint(s); s.etat=ERREURS[e&&e.name]||'prise'; } return; }
  s.demande=false; if(s.ferme||document.hidden||s.video!==v){ for(const t of flux.getTracks()) t.stop(); if(!s.ferme&&!document.hidden) allume(s); return; }
  try{ s.flux=flux; const t=flux.getVideoTracks()[0]; s.miroir=!!(t.getSettings&&t.getSettings().facingMode==='user'); t.addEventListener('ended',()=>{ if(s.flux===flux){ eteint(s); s.etat='prise'; } }); v.srcObject=flux; v.onloadedmetadata=()=>joue(v); joue(v); s.etat='voit'; s.depuis=performance.now(); }
  catch(e){ console.log('appareil photo : '+e.message); eteint(s); s.etat='prise'; } }
document.addEventListener('visibilitychange',()=>{ const s=S; if(!s) return; if(document.hidden) eteint(s); else if(s.etat==='voit'||s.etat==='attend') allume(s); });
window.addEventListener('pagehide',()=>{ if(S) eteint(S); }); window.addEventListener('pageshow',()=>{ const s=S; if(s&&!s.flux&&(s.etat==='voit'||s.etat==='attend')) allume(s); });

// ---------- lire : environ 6 fois par seconde, le milieu puis l'image entière ----------
const toile=document.createElement('canvas'); let tx=null;
function regarde(s){ const v=s.video, vw=v.videoWidth, vh=v.videoHeight; if(!vw||!vh||v.readyState<2) return null; let sx=0, sy=0, sw=vw, sh=vh, w, h; s.tour++;
  if(s.tour&1){ sw=sh=Math.min(vw,vh)*.72; sx=(vw-sw)/2; sy=(vh-sh)/2; w=h=Math.round(Math.min(480,sw)); } else { const k=Math.min(1,720/Math.max(vw,vh)); w=Math.round(vw*k); h=Math.round(vh*k); }
  if(toile.width!==w||toile.height!==h||!tx){ toile.width=w; toile.height=h; tx=toile.getContext('2d',{willReadFrequently:true}); } tx.drawImage(v,sx,sy,sw,sh,0,0,w,h); return J.qrLit(tx.getImageData(0,0,w,h).data,w,h); }
function essaie(s){ const t=regarde(s); if(t===null||t===undefined) return; const avant=s.dits.get(t); if(avant!==undefined&&J.t-avant<1.5) return; s.dits.set(t,J.t);
  let r=false; try{ r=s.lu?s.lu(t):false; }catch(e){ console.error('scanner : '+(e.stack||e)); }
  if(r===true) reussi(s); else if(typeof r==='string'&&r&&!s.ferme){ s.mot=r; s.motT=J.t; J.son.non(); } }
function reussi(s){ // le texte est bon : on garde la dernière image, on éteint, on fête, on ferme
  if(s.ferme){ J.son.bravo(); return; } const v=s.video; if(v&&v.videoWidth){ const c=Math.min(v.videoWidth,v.videoHeight), f=document.createElement('canvas'); f.width=f.height=Math.min(720,c); f.getContext('2d').drawImage(v,(v.videoWidth-c)/2,(v.videoHeight-c)/2,c,c,0,0,f.width,f.height); s.fige=f; }
  eteint(s); s.etat='bravo'; s.mot=''; s.quand=J.t; s.F.boutons=[]; J.son.bravo(); J.vibre(40);
  s.eclats=Array.from({length:26},(_,i)=>({a:TAU*i/26+hasard(-.1,.1),v:hasard(.55,1.05),r:hasard(7,15),c:pioche(['#FFE07A','#FFFFFF','#FFA3BF','#C6F2A0','#A8D4FF'])}));
  J.apres(1.15,()=>{ if(J.fenetre===s.F) J.ferme(); }); }

// ---------- le dessin ----------
const geo=()=>{ const L=J.L, c=Math.min(L.w-48,L.h-350,440), y=Math.round(Math.max(172,(L.h-c)/2-8)); return {c,x:L.cx-c/2,y}; };
const lignes=(t,taille,max)=>{ const L=[]; let l=''; for(const m of String(t).split(' ')){ const z=l?l+' '+m:m; if(l&&J.largeur(z,taille)>max){ L.push(l); l=m; } else l=z; } if(l) L.push(l); return L; };
const ecrit=(t,x,y,taille,coul,max,q={})=>{ let L=lignes(t,taille,max); while(L.length>(q.n||2)&&taille>11){ taille--; L=lignes(t,taille,max); } L.forEach((l,i)=>J.txt(l,x,y+(i-(L.length-1)/2)*taille*1.24,taille,coul,{...q,max})); return L.length; };
const trait=(coul,ep,fn)=>{ const q=J.x; q.strokeStyle=coul; q.lineWidth=ep; q.lineCap='round'; q.lineJoin='round'; q.beginPath(); fn(q); q.stroke(); };
// un petit appareil photo qui a une tête : humeur 'attend' | 'refus' | 'aucune' | 'prise'
function appareil(x,y,k,humeur){ const q=J.x,t=J.t; q.save(); q.translate(x,y); q.scale(k,k); if(humeur==='attend') q.translate(0,Math.sin(t*3)*4); else q.rotate(Math.sin(t*1.6)*.03);
  J.ellipse(0,62,70,9,'rgba(74,27,54,.14)'); J.boite(-44,-58,46,30,12,'#C23866',0); J.boite(-74,-42,148,98,28,'#C23866',0); J.boite(-74,-42,148,89,28,'#E9457A',0); J.boite(-64,-36,128,16,8,'#FF86AC',0); J.boite(34,-52,26,15,7,'#FFC23D',0);
  J.rond(0,11,39,'#FFF6E0'); J.rond(0,11,32,'#2356A8'); J.rond(0,11,24,'#3F8BE6');
  if(humeur==='aucune') for(const s of [-1,1]) trait('#FFFFFF',4,c=>c.arc(s*11,8,7,.15*Math.PI,.85*Math.PI));
  else { const clin=(t%3.4)<.13; for(const s of [-1,1]){ if(clin) trait('#FFFFFF',4,c=>{ c.moveTo(s*11-6,8); c.lineTo(s*11+6,8); }); else { J.rond(s*11,7,8,'#FFFFFF'); const dx=humeur==='attend'?Math.sin(t*1.4)*2.2:0, dy=humeur==='refus'?2.5:0; J.rond(s*11+dx,7+dy,5,'#2A0A20'); J.rond(s*11+dx-1.8,5+dy,1.9,'#FFFFFF'); } } }
  trait('#FFFFFF',3.5,c=>{ if(humeur==='refus'||humeur==='prise') c.arc(0,29,7,1.2*Math.PI,1.8*Math.PI); else c.arc(0,19,7,.2*Math.PI,.8*Math.PI); });
  for(const s of [-1,1]) J.ellipse(s*55,22,10,6.500,'#FFA3BF');
  if(humeur==='refus'){ q.translate(52,34); trait('#8E7A62',8,c=>{ c.arc(0,-10,12,Math.PI,0); c.moveTo(-12,-10); c.lineTo(-12,0); c.moveTo(12,-10); c.lineTo(12,0); }); J.boite(-21,-5,42,35,10,'#F5B02E',4); J.rond(0,9,5.500,'#7A4A0C'); J.boite(-2.500,9,5,13,2,'#7A4A0C',0); }
  else if(humeur==='aucune'){ [[58,-48,15],[76,-72,20],[97,-99,25]].forEach(([a,b,s],i)=>{ q.globalAlpha=.45+.55*Math.abs(Math.sin(t*1.5-i*.7)); J.txt('z',a,b,s,'#3F8BE6'); }); q.globalAlpha=1; }
  else if(humeur==='prise'){ q.translate(56,32); J.rond(0,0,26,'#FFF6E0'); J.rond(0,0,21,'#22AFA6'); const a=t*1.8; trait('#FFFFFF',4.500,c=>{ c.moveTo(0,-13); c.lineTo(0,0); c.lineTo(9,5); }); J.rond(Math.cos(a)*15,Math.sin(a)*15,3,'#FFE07A'); }
  else for(let i=0;i<3;i++) J.rond(-20+i*20,-78-Math.max(0,Math.sin(t*5-i*.9))*9,6,'#FFC23D');
  q.restore(); }
const ETATS={ attend:['On attend l’appareil photo…','Un grand doit dire oui'], refus:['L’appareil photo est bloqué','Un grand peut l’autoriser dans les réglages'], aucune:['Pas d’appareil photo','Demande à un grand'], prise:['L’appareil photo est déjà pris','Ferme l’autre application, puis réessaie'] };
const etoiles=Array.from({length:34},(_,i)=>[(i*.6180339)%1,(i*.7548776+.13)%1,1.200+(i*37%17)/9,i*1.7]);
function dessine(s){ const F=s.F, L=J.L, q=J.x, t=J.t, {c,x,y}=geo(), u=clamp(F.u,0,1.08), R=34, bravo=s.etat==='bravo';
  // l'appareil photo et la lecture ne tournent que fenêtre ouverte
  if(s.etat==='voit'&&s.video){ if(s.video.paused) joue(s.video); const T=performance.now(); if(!J.carte&&!J.trans&&T-s.essai>165){ try{ essaie(s); }catch(e){ console.error('scanner : '+(e.stack||e)); eteint(s); s.etat='prise'; } s.essai=performance.now()-Math.min(100,performance.now()-T); if(s.ferme) return; } }
  const d=q.createLinearGradient(0,0,0,L.h); d.addColorStop(0,'#0B3247'); d.addColorStop(1,'#4A1B5E'); q.save(); q.globalAlpha=clamp(F.u*1.6,0,1); q.fillStyle=d; q.fillRect(-2,-2,L.w+4,L.h+4);
  for(const [a,b,r,p] of etoiles){ q.globalAlpha=clamp(F.u,0,1)*(.25+.55*Math.abs(Math.sin(t*.8+p))); J.eclat(a*L.w,b*L.h,r*2.600,'#FFF6D8'); } q.globalAlpha=1;
  ecrit(s.titre,L.cx,y-92,30,'#FFF6E0',L.w-40,{bord:'#A32857',ep:8}); ecrit(s.aide,L.cx,y-40,18,'#CDEFFA',L.w-56);
  q.translate(L.cx,y+c/2); q.scale(.75+.25*u,.75+.25*u); q.translate(-L.cx,-y-c/2);
  // le carré
  J.boite(x-9,y-9,c+18,c+18,R+9,bravo?'#3FA55A':'#FFF6E0',9); J.boite(x,y,c,c,R,'#FFF6E0',0); q.save(); J.rr(x,y,c,c,R); q.clip();
  const v=s.video, voit=s.etat==='voit'&&v&&v.videoWidth&&v.readyState>=2;
  if(voit||bravo&&s.fige){ q.save(); if(s.miroir){ q.translate(2*L.cx,0); q.scale(-1,1); } if(voit){ const m=Math.min(v.videoWidth,v.videoHeight); q.drawImage(v,(v.videoWidth-m)/2,(v.videoHeight-m)/2,m,m,x,y,c,c); } else q.drawImage(s.fige,x,y,c,c); q.restore(); }
  else if(s.etat==='voit'){ q.fillStyle='#10283A'; q.fillRect(x,y,c,c); appareil(L.cx,y+c/2,.9,'attend'); }
  else if(ETATS[s.etat]){ const k=Math.min(1,c/342); appareil(L.cx,y+c*.4,k,s.etat); const n=ecrit(ETATS[s.etat][0],L.cx,y+c*.69,23*k+1,J.C.prune,c-36); ecrit(ETATS[s.etat][1],L.cx,y+c*.69+n*17*k+22*k+8,16*k+1,'#8E5A74',c-44); }
  if(voit){ // la barre de lumière douce
    const p=.5-.5*Math.cos(t*1.9), by=y+20+p*(c-40), g=q.createLinearGradient(0,by-34,0,by+34); g.addColorStop(0,'rgba(255,224,122,0)'); g.addColorStop(.5,'rgba(255,236,160,.42)'); g.addColorStop(1,'rgba(255,224,122,0)'); q.fillStyle=g; q.fillRect(x,by-34,c,68); J.boite(x+22,by-2,c-44,4,2,'rgba(255,255,255,.8)',0); }
  if(bravo){ q.globalAlpha=.3*clamp(1-(t-s.quand)*1.4,0,1)+.12; q.fillStyle='#3FA55A'; q.fillRect(x,y,c,c); q.globalAlpha=1; }
  q.restore();
  // les coins qui respirent
  if(voit||bravo){ const e=bravo?3:12+Math.sin(t*3)*5, l=c*.14, r=R-8; for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const X=L.cx+sx*(c/2-e-8), Y=y+c/2+sy*(c/2-e-8); const forme=k=>{ k.moveTo(X-sx*(l+r*.4),Y); k.lineTo(X-sx*r*.7,Y); k.quadraticCurveTo(X,Y,X,Y-sy*r*.7); k.lineTo(X,Y-sy*(l+r*.4)); }; trait('rgba(42,10,32,.35)',15,forme); trait(bravo?'#C6F2A0':'#FFE07A',9,forme); } }
  if(bravo){ const a=t-s.quand, k=J.ease.dos(clamp(a/.35,0,1)); for(const p of s.eclats){ const r=c*(.18+.62*p.v*J.ease.sort(clamp(a/.9,0,1))); q.globalAlpha=clamp(1.6-a*1.5,0,1); J.eclat(L.cx+Math.cos(p.a)*r,y+c/2+Math.sin(p.a)*r+a*a*40,p.r,p.c); } q.globalAlpha=1;
    J.rond(L.cx,y+c/2+5,54*k,'rgba(42,10,32,.25)'); J.rond(L.cx,y+c/2,54*k,'#FFF6E0'); J.rond(L.cx,y+c/2,46*k,'#3FA55A'); J.sp('i_coche',L.cx,y+c/2,1.700*k); }
  q.restore();
  // ce qu'on répond à un code qui n'est pas le bon
  if(s.mot){ const a=t-s.motT; if(a>2) s.mot=''; else { const k=J.ease.dos(clamp(a/.3,0,1)), al=clamp((2-a)*5,0,1), l=Math.min(L.w-40,J.largeur(s.mot,19)+48), n=Math.min(2,lignes(s.mot,19,l-36).length), h=n*24+26, Y=y+c-h/2-18;
      q.save(); q.globalAlpha=al; q.translate(L.cx,Y); q.scale(k,k); J.boite(-l/2,-h/2,l,h,24,'#FFF6E0',6); ecrit(s.mot,0,1,19,J.C.prune,l-36); q.restore(); } }
  // les boutons : fermer, et réessayer quand l'appareil photo n'a pas voulu
  const rate=s.etat==='refus'||s.etat==='aucune'||s.etat==='prise', yb=Math.min(L.h-58,y+c+(L.h-y-c)/2+4);
  if(!bravo){ s.croix.x=L.cx-(rate?58:0); s.croix.y=yb; s.encore.visible=rate; s.encore.x=L.cx+58; s.encore.y=yb; for(const b of F.boutons) b.dessine(); } }

J.scanne=({titre='Montre le code',aide='Mets le dessin noir et blanc dans le carré',lu}={})=>{ if(J.trans&&!J.trans.ouvre) return;
  const F={boutons:[],fond:0}, s={F,titre,aide,lu,etat:'attend',flux:null,video:null,demande:false,ferme:false,essai:0,tour:0,dits:new Map(),mot:'',motT:0,miroir:false,fige:null,eclats:[],quand:0};
  s.croix=new J.Bouton({x:0,y:0,r:32,ep:7,icone:'i_croix',zi:1.1,coul:J.C.rose,action:()=>J.ferme()}); s.encore=new J.Bouton({x:0,y:0,r:32,ep:7,icone:'i_recommence',coul:J.C.jaune,visible:false,action:()=>{ eteint(s); allume(s); }}); F.boutons.push(s.croix,s.encore);
  F.retour=()=>J.ferme(); F.dessine=()=>dessine(s); F.bas=()=>{ if(s.video) joue(s.video); };
  J.pause=true; J.ouvre(F); S=s; J.charger(['i_croix','i_recommence','i_coche']); allume(s); };
})();
