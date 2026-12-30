// Les squares : au hasard mais bien répartis. Jamais deux au même carrefour ni contre la Poste ; le même résultat quel que soit le chemin ; pas de grand vide ; une ville différente à chaque graine.
const g=require('./charge')(9,'Jeu,MONDES,peintMurs,peintSols,hache');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const dit=m=>{if(ko++<10)console.log('ECHEC',m);};
for(const nom of Object.keys(g.MONDES)){let part=[0,0],loin=0,nb=0,K=new Set(),sorte={},t=0;let ok=true;for(let s=1;s<=12;s++){const mk=()=>{const J=new g.Jeu(()=>{});J.graine=s;J.monde(nom);return J;},J=mk(),M=J.M,P=M.P;if(!M.square()||M.style==='couloirs'){ok=false;break;}
  const t0=Date.now(),B=new Map();for(const c of J.vus_){let n=0;for(let j=0;j<M.p;j++){const b=P.cleBloc(c.a,j);n+=J.vide(c,j);B.set(b,[c.a,j]);}if(n>1)dit(nom+' deux squares au même carrefour');if(c.cle===J.cles.maison&&n&&!M.gare)dit(nom+' square contre la Poste');}t+=Date.now()-t0;
  // un autre jeu, interrogé dans l'ordre inverse
  const J2=mk();for(const [b,[a,j]] of [...B].reverse())if(J2.carre(a,j)!==J.carre(a,j))dit(nom+' dépend du chemin');
  const S=[...B].filter(([b,[a,j]])=>J.carre(a,j));part[0]+=S.length;part[1]+=B.size;K.add(S.map(x=>x[0]).sort().join());for(const [b] of S)sorte[J.milieu(b)]=(sorte[J.milieu(b)]||0)+1;
  let m=0;for(const [b,[a,j]] of B){if(++m>120)break;nb++;if(J.carre(a,j))continue;const v=[...P.voisinsBloc(a,j)];if(!v.some(([d,x])=>J.carre(...x))&&!v.some(([d,x])=>[...P.voisinsBloc(...x)].some(([e,y])=>J.carre(...y))))loin++;}}
 if(!ok)continue;if(loin/nb>.03&&P_(nom)<=0)dit(nom+' grands vides '+loin/nb);console.log(nom.padEnd(10),`1 sur ${(part[1]/part[0]).toFixed(1)}`,`vides ${(100*loin/nb).toFixed(1)} %`,`${K.size}/12 villes`,JSON.stringify(sorte),(t/12).toFixed(0)+' ms');}
function P_(n){const J=new g.Jeu(()=>{});J.monde(n);return J.M.k;}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
