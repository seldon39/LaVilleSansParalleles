// La porte vagabonde : rythme, distance, facteur à côté, jamais de saut sous le nez du joueur.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,direction,col3,dist`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;
for(const n of [4,6])for(let s=0;s<5;s++){let ev=[];const j=new g.Jeu((e,d)=>ev.push([e,d]));j.lance(n);j.rg+=s*7717;j.etape=-1;j.suivant();let t=0,der=0,cle=j.jaune.cle,ds=[],dt=[],pr=0;while(t<240){const a=j.jaune;j.vis({avant:0,cote:0,tourne:0,court:0,action:0,leve:0},g.PAS);t+=g.PAS;if(j.jaune!==a){dt.push(t-der);der=t;const p=j.point(j.jaune);ds.push(p?j.loin(p):999);if(j.guide.a.toString()!==j.jaune.a.toString()||j.buts.length!==1||j.jaune.cle===a.cle)ko++;}}
 if(dt.some(x=>Math.abs(x-30)>.1)||ds.some(x=>x>100||x<28)||dt.length!==8&&dt.length!==7){ko++;console.log('ÉCHEC',n,s,dt.map(x=>x.toFixed(1)),ds.map(x=>x.toFixed(0)));}
 if(s===0)console.log('nuit',n+1,'intervalles',dt.map(x=>x.toFixed(1)).join(' '),'distances',ds.map(x=>x.toFixed(0)).join(' '),'coups',ev.filter(e=>e[0]==='toc').length,'claquements',ev.filter(e=>e[0]==='claque').length);
 const b=j.jaune;j.vague=.01;const L=j.loin;j.loin=()=>10;for(let i=0;i<60;i++)j.fJaune(g.PAS);if(j.jaune!==b){ko++;console.log('saut trop près');}j.loin=()=>20;j.fJaune(g.PAS);j.loin=L;}
console.log(ko?ko+' échecs':'OK');
