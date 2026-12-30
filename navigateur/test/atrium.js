// Les atriums des couloirs : bien raccordés, infranchissables là où il faut, et l'homme n'y reste pas coincé.
const g=require('./charge')(9,'Jeu,NUITS,PAS,peintMurs,peintSols,mul3,avance,tourne,direction,dist,col3,app3,inv3,forme,asinK,vise,I3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const ok=(c,m)=>{if(!c&&ko++<12)console.log('ECHEC',m);};
const N={},E0={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};let coince=0,pris=0,ess=0,mur=0;
for(const [n,et] of [[4,1],[6,1],[8,1]])for(let s=1;s<=60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(n);while(J.etape<et)J.suivant();const M=J.M,P=M.P,U=M.U,k=M.k;N[n]=N[n]||{};N[n][J.vides.size]=(N[n][J.vides.size]||0)+1;
  const co=[];for(const c of J.salles)for(let j=0;j<4;j++)if(J.vide(c,j))co.push([c,j]);ok(co.length===5*J.vides.size,'cinq coins par atrium');
  for(const [c,j] of co)for(const e of [j,(j+1)%4])ok(J.passages.get(J.cleBord(c,e))==='libre','côté ouvert');
  ok(J.pied.size===J.salles.length,'tout est accessible '+J.pied.size+'/'+J.salles.length);
  if(s>20||!co.length)continue;
  // un marcheur au hasard, lancé dans l'atrium : jamais dans un mur, un poteau, une table ou un fauteuil
  const [c,j]=co[s%co.length];J.anc=c.a;J.H=J.Hde(c);J.rayon();J.homme=null;J.absent=1e9;J.P=g.mul3(P.rot[j],g.avance(k,.5*U));let a=0;
  for(let t=0;t<1500;t++){if(t%40===0)a=(Math.sin(t*12.9898+s)*43758.5453%1)*.12;J.bouge({...E0,avant:1,court:1,tourne:a},g.PAS);J.V=J.visibles(false);const p=g.col3(J.P,2);
    for(let q=0;q<4;q++){if(J.vide(J.ici,q)){for(const [o,R] of M.atrium(J.garni(J.ici,q)))if(g.dist(k,g.app3(P.rot[q],o),p)<(R+.25)*U)mur++;}else{const [f,h]=M.murs[q];if(g.asinK(k,g.forme(f,p))>-.3*U&&g.asinK(k,g.forme(h,p))>-.3*U)mur++;}}}
  // la table entre lui et nous, nous immobiles : il doit la contourner et arriver
  {const c2=J.vus_.carte.get(c.cle);J.anc=c.a;J.H=J.Hde(c2);J.rayon();const V=g.app3(P.rot[j],M.V0);J.P=g.mul3(g.vise(k,g.col3(P.rot[j],2),V),g.avance(k,P.rv-3.2*U));J.V=J.visibles(false);const e=J.voisin(J.ici,(j+1)%4),f=J.voisin(J.ici,j);const h=J.homme=J.etre(s%2?e:f,'homme');h.att=0;h.et='suit';J.situe(h);ess++;let t=0;const at=J.attrape;let eu=0;J.attrape=()=>{eu=1;};for(;t<20*60&&!eu;t++){J.V=J.visibles(false);J.t+=g.PAS;J.hommeVit(g.PAS);if(!J.homme)break;}J.attrape=at;if(eu)pris++;else coince++;}}
ok(!mur,'marcheur dans un obstacle '+mur);ok(!coince,'homme coincé '+coince);
console.log('atriums par labyrinthe',JSON.stringify(N),'| poursuites',ess,'abouties',pris,ko?'KO '+ko:'OK');
