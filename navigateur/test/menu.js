// La caméra de l'accueil reste-t-elle au milieu de la rue ? Une heure de marche, avec et sans écart de départ.
const fs=require('fs');const g=require('./charge')(9,`Jeu,PAS,MONDES,peintMurs,peintSols,asinK,forme,col3,app3,inv3,mul3,avance,droite,tourne,direction`);
g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
for(const [nom,rec] of [['ville',0],['ville',1]]){const J=new g.Jeu(()=>{});J.sansHorloge=1;J.lance('libre',{nom});if(rec){J.P=g.mul3(J.P,g.mul3(g.droite(J.M.k,1.5*J.M.U),g.tourne(.7)));}
 let pire=0,t=0,sortie=null,cal=null,c=new Set();const N=3600/g.PAS|0;for(let i=0;i<N;i++){if(J.promene&&!process.env.AVANT)J.promene();else J.bouge({avant:.33,court:0},g.PAS);t+=g.PAS;
  const p=g.col3(J.P,2);let m=9;for(const l of J.M.axes)m=Math.min(m,Math.abs(g.asinK(J.M.k,g.forme(l,p)))*J.M.R);if(cal===null&&m<.02)cal=t;if(t>(rec?30:0))pire=Math.max(pire,m);if(sortie===null&&m>1&&t>(rec?30:0))sortie=t;c.add(J.ici.cle);if(!isFinite(p[2]))throw 'NaN à '+t;}
 console.log(nom,rec?'départ de travers':'départ droit','écart max à la ligne (m)',pire.toFixed(4),'quitte la ligne à',sortie===null?'jamais':sortie.toFixed(0)+' s','recalée à',cal&&cal.toFixed(1)+' s','carrefours vus',c.size);}
