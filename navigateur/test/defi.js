// Le défi : un numéro donne la même tournée partout, même si les fonctions mathématiques du navigateur diffèrent dans les derniers chiffres ; et le robot termine chaque tournée.
const noms='Jeu,NUITS,peintMurs,peintSols,PAS,hache';const charge=require('./charge');const A=charge(9,noms);
const vrai=Object.fromEntries(['cos','sin','cosh','sinh','acosh','asinh','acos','asin','atan2','exp','sqrt','hypot'].map(n=>[n,Math[n]]));let s0=1;
for(const n in vrai)Math[n]=(...a)=>{const v=vrai[n](...a);s0=(s0*16807)%2147483647;return v*(1+(s0/2147483647-.5)*4e-15);};const B=charge(9,noms);
let ko=0;const M={};const dit=(g,x)=>{const j=new g.Jeu(()=>{});j.lance('defi',x);return j.nom+' '+j.buts.map(b=>j.adresse(b)).join(' ; ');};
for(const g of [A,B]){g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;}
for(let i=0;i<150;i++){const x=1+Math.floor(i*i*7919.7+i*31)%2147483000,a=dit(A,x),b=dit(B,x),c=dit(A,x);M[a.split(' ')[0]]=(M[a.split(' ')[0]]||0)+1;if(a!==b||a!==c){ko++;console.log(x,'\n ',a,'\n ',b);}}
console.log(JSON.stringify(M),ko?'ECHEC '+ko:'mêmes tournées : OK');
