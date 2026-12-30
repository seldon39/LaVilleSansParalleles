// L'itinéraire donné depuis la Poste mène bien au carrefour de la lettre : on le suit au pied de la lettre, en tournant pour de bon.
const g=require('./charge')(9,'Jeu,NUITS,T,peintMurs,peintSols,mul3,avance,tourne,direction,dist,col3,I3,ecart');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0,n=0;
for(let s=1;s<=60;s++)for(const i of [2,3]){const J=new g.Jeu(()=>{});J.sel=s;J.lance(i);J.rg=s*977;J.buts=J.tireBalcons(4,[1,3]);const M=J.M,k=M.k;for(const b of J.buts){const mots=J.itineraire(b).replace(/^De la Poste : /,'').split(', puis ');let P=M.P.rot[0];      // au carrefour de la Poste, dans le sens de sa rue
  for(const m of mots){const t={'tout droit':0,'à droite':Math.PI/2,'à gauche':-Math.PI/2,'derrière vous':Math.PI}[m];P=g.mul3(g.mul3(P,g.tourne(t)),g.avance(k,2*M.a));}
  const d=g.dist(k,g.col3(P,2),g.col3(J.rel(b),2))*M.R;n++;if(d>.5)ko++;}}
console.log(n,'itinéraires suivis,',ko,'faux',ko?'KO':'OK');
