// Aucune horloge publique à un croisement, dans aucune ville : elles sont au milieu des squares. Seuls les jardins ont une fontaine au rond de la Poste.
const g=require('./charge')(9,'Jeu,NUITS,MONDES,peintMurs,peintSols');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0,nb=0,hs=0;
const voir=(J,q)=>{const M=J.M,vu=new Set();if(M.style==='couloirs')return;for(const c of J.vus_){nb++;if(J.decor(c).centre==='horloge'&&M.style!=='jardin'){ko++;console.log('ECHEC',q,J.nom);}for(let j=0;j<M.p;j++)if(J.vide(c,j)){const b=M.P.cleBloc(c.a,j);if(!vu.has(b)){vu.add(b);if(J.milieu(b)==='horloge')hs++;}}}};
for(const m of Object.keys(g.MONDES))for(let s=0;s<4;s++){const J=new g.Jeu(()=>{});J.sel=s;J.i='libre';J.graine=s*77+1;J.monde(m);voir(J,'exploration');}
for(let n=0;n<g.NUITS.length;n++){const J=new g.Jeu(()=>{});J.lance(n);for(let e=0;e<g.NUITS[n].o.length;e++){voir(J,'livraison '+(n+1)+' étape '+e);if(e<g.NUITS[n].o.length-1)J.suivant();}}
console.log(nb,'croisements,',hs,'horloges de square,',ko?ko+' ÉCHECS':'aucune horloge aux croisements : OK');process.exit(ko?1:0);
