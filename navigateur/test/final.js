// La poursuite de l'envers : temps pris, captures, et ce que fait un joueur qui reste immobile ou fuit tout droit.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,dist,col3`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
const Z=o=>({avant:0,cote:0,tourne:0,court:0,action:0,leve:0,...o});
for(const [nom,E] of [['immobile après l\'alerte',Z()],['fuit tout droit en courant',Z({avant:1,court:1})],['fuit tout droit en marchant',Z({avant:1})],['demi-tour puis court',null]]){const R=[];for(let s=0;s<6;s++){let pr=0;const j=new g.Jeu(e=>{if(e==='pris')pr++;});j.sel=s+1;j.lance(14);while(j.o.t!=='rencontre')j.suivant();j.double.vu=20;j.double.arret=9;let n=0;while(j.o.t==='rencontre'&&n++<3000)j.vis(Z(),g.PAS);
 if(!E)j.P=j.P&&require('./charge')(1,'mul3,tourne').mul3(j.P,[-1,0,0,0,-1,0,0,0,1]);let t=0;while(!pr&&t<40){j.vis(E||Z({avant:1,court:1}),g.PAS);t+=g.PAS;}R.push(pr?t.toFixed(1)+'s':'libre');}console.log(nom.padEnd(30),'première capture :',R.join(' '));}
