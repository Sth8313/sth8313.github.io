'use strict';
/* Le mode d'emploi : une ligne dans « Pour les grands » qui ouvre la notice illustrée, sur la page du jeu (rien n'est envoyé). */
(()=>{
const A=Dess,{p,s,c}=A;
J.modele('no_livre',74,66,37,33,D=>p('M0 -18C-9 -26 -24 -27 -32 -23V18C-24 14 -9 15 0 23C9 15 24 14 32 18V-23C24 -27 9 -26 0 -18Z','#FFFFFF','stroke="#8E1F4C" stroke-width="5" stroke-linejoin="round"')+s('M0 -17V22','#8E1F4C',4)+s('M-24 -13C-18 -15 -12 -14 -7 -11M-24 -4C-18 -6 -12 -5 -7 -2M-24 5C-18 3 -12 4 -7 7','#E9A0BC',3.4)+s('M10 -9C11 -16 24 -15 22 -7C21 -2 16 -2 16 4','#E9457A',4.6)+c(16,11,2.9,'#E9457A'));
(J.lignesGrands=J.lignesGrands||[]).push({ic:'no_livre',fait:()=>({t:'Mode d’emploi',s2:'Tout est expliqué en images',ic:'no_livre',zi:.74,go:()=>{ J.son.tic(); if(window.Hote){ if(Hote.notice) Hote.notice(); else if(Hote.page) Hote.page(); return; } const u='https://sth8313.github.io/notice/'; try{ if(window.open(u,'_blank')) return; }catch(_){ } location.href=u; }})});
})();
