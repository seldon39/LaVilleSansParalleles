// Événements rares : ils n'arrivent que dans les rues, se terminent toujours, au plus un par livraison ; un joueur qui s'en approche les fait cesser.
const g=require('./charge')(9,'Jeu,NUITS,peintMurs,peintSols,PAS,col3,mul3,avance,inv3,vise');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const N={};
for(const genre of ['lampe','tel','chat'])for(let s=1;s<=30;s++){const ev=[],j=new g.Jeu((e,d)=>{if(e==='rare'||e==='relais'||e==='tel')ev.push(e);});j.sel=s;j.vuR=['lampe','tel','chat'].filter(x=>x!==genre);const nb=[2,3,4,6,8][s%5];j.lance(nb);if(j.homme){j.homme=null;}j.rareT=.05;const E={avant:0,cote:0,tourne:0,leve:0,court:0,action:0};
 for(let t=0;t<20&&!j.rare;t+=g.PAS*2)j.vis(E,g.PAS*2);if(!j.rare){N[genre+' absent']=(N[genre+' absent']||0)+1;continue;}
 if(j.rare.g!==genre){ko++;console.log(genre,s,nb,'autre :',j.rare.g);}const r=j.rare,P=j.M.P;let vis=0;j.vis(E,g.PAS*2);if(genre==='chat'&&!r.m&&!r.off&&j.vus_.carte.get(r.cle)){ko++;console.log(genre,s,nb,'invisible');}
 // approche : on se pose dans la rue de l'événement, puis on marche vers lui
 const c=j.vus_.carte.get(r.cle);const ch=[];let x=j.chem.get(r.cle);while(x&&x.n>0){ch.unshift(x.c.cle);x=j.chem.get(x.vers.cle);}for(const k of ch){let e=0;for(let i=0;i<P.p;i++)if(j.ici.vois[i]&&j.ici.vois[i].cle===k)e=i;j.anc=P.va(j.anc,e);j.H=g.mul3(P.pasInv[e],j.H);j.rayon();}
 j.homme=null;j.P=g.vise(j.M.k,g.col3(g.mul3(P.rot[(P.calage(r.a,j.ici.a)+r.j)%P.p],g.avance(j.M.k,.98*j.M.a)),2),j.point(r));const av=ev.length;let t=0;for(;t<30&&j.rare;t+=g.PAS*2){j.homme=null;j.vis({...E,avant:t<3?1:-1},g.PAS*2);}
 if(j.rare){ko++;console.log(genre,s,'ne finit pas');}if(j.rareT){ko++;console.log(genre,s,nb,'recommence');}N[genre]=(N[genre]||0)+1;if(genre!=='tel'&&!ev.includes('relais')){ko++;console.log(genre,s,'sans fin sonore');}}
// jamais ailleurs que dans les rues
for(const n of [4,6,7,8,14])for(const m of ['couloirs','metro','retour','appart','sousA','ailleurs','envers','matin']){const j=new g.Jeu(()=>{});j.sel=3;j.lance(n);j.monde(m);j.D=j.decorDe();if(j.M.style==='couloirs')j.labyrinthe();j.rareT=.01;j.homme=null;j.guide=null;j.buts=[];j.o={t:'livre'};j.quai=null;for(let i=0;i<40;i++)j.vis({avant:0,cote:0,tourne:0,leve:0,court:0,action:0},g.PAS*2);if(j.rare){ko++;console.log('événement dans',m);}}
console.log(JSON.stringify(N),ko?'ECHEC '+ko:'OK');
