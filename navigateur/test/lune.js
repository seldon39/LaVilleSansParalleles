// Dès que la lune est dans le ciel, on rentre sans flèche ; et l'on n'est jamais sans repère ailleurs.
const g=require('./charge')(9,'Jeu,NUITS,peintMurs,peintSols,PAS');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0},res=[];
const essai=(J,q)=>{let f=0,m=[];J.homme=null;for(let i=0;i<60*60;i++){J.homme=null;J.vis(E,g.PAS);if(J.guidee)f=1;const s=J.message&&J.message.s;if(s&&m[m.length-1]!==s)m.push(s);}const l=J.sousLune();if(l===!!f){ko++;console.log('ECHEC',q,J.nom,l,f);}res.push(`${q} ${J.nom} : ${l?'lune':'flèche'}`);if(J.o.lune)console.log(q,m.map(x=>Array.isArray(x)?x[0]:x).join(' / '));};
for(let n=0;n<g.NUITS.length;n++){const J=new g.Jeu(()=>{});J.lance(n);const O=g.NUITS[n].o;for(let e=0;e<O.length;e++){if(O[e].t==='rentre')essai(J,'livraison '+(n+1));if(e<O.length-1)J.suivant();}}
for(let c=0;c<12;c++){const J=new g.Jeu(()=>{});J.cp=c;J.lance('fin');J.suivant();essai(J,'tournée '+(c+1));}
console.log(res.join('\n'));console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
