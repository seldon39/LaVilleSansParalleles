// Le facteur au bout de la rue, dans l'envers : on marche droit devant soi, au milieu ou sur le côté de la chaussée ; il doit rester dans l'axe de la rue, sans jamais filer vers les murs.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,mul3,inv3,avance,droite,col3,direction`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;
const n=g.NUITS.findIndex(x=>x.o.some(o=>o.t==='rencontre'));
for(const x of [-2,-1,-.5,0,.5,1,2])for(let e=0;e<4;e++){const J=new g.Jeu(()=>{});J.lance(n);while(J.o.t!=='rencontre')J.suivant();J.roule=null;J.absent=1e9;const M=J.M,U=M.U;J.P=g.mul3(g.mul3(M.P.rot[e],g.avance(1,2*U)),g.droite(1,x*U));let mx=0,m=0;
 for(let t=0;t<900;t++){J.double.vu=0;J.vis({avant:1,cote:0,tourne:0,court:0,action:0,leve:0},1/30);const F=g.col3(g.mul3(g.inv3(1,J.P),J.double.m),2),a=Math.abs(Math.atan2(F[0],-F[1]));mx=Math.max(mx,a);m+=J.va/30;}
 if(mx>.3||m<20){ko++;console.log('ÉCHEC départ à',x,'m, rue',e,': écart de',mx.toFixed(2),'rad, marché',m.toFixed(0),'m');}}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
