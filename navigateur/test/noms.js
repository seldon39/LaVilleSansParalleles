// Les noms de rues : deux rues différentes au même nom, combien et à quelle distance, vues de la Poste puis d'ailleurs, sur toute la portée de la carte ; un nom ne dépend que de l'adresse et de la graine ; le temps d'un appel.
const g=require('./charge')(9,'Jeu,MONDES,Pavage,SAVANTS,SAV_EN,SQUARES,hache,mondeLibre');let ko=0;const dit=m=>{if(ko++<12)console.log('ECHEC',m);},ville=(nom,s,def)=>{const J=new g.Jeu(()=>{});J.i='libre';J.graine=s;J.monde(nom,def);return J;};
const rues=J=>{const R=new Map();for(const x of J.chem.values())for(let e=0;e<J.M.p;e++){const k=J.cleR(x.c.a,e),o=R.get(k);if(!o||o.n>x.n)R.set(k,{nom:J.nomRue(x.c.a,e),n:x.n});}return [...R.values()].sort((a,b)=>a.n-b.n);};
const compte=J=>{const R=rues(J),N=new Set();let d=0,m=99;for(const r of R){if(N.has(r.nom)){d++;m=Math.min(m,r.n);}N.add(r.nom);}return {n:R.length,d,m};};
const va=(J,c)=>{J.H=J.Hde(c);J.anc=c.a;J.rayon();},loin=m=>m===99?'aucun':'à '+m;
// Le plus proche homonyme admis, vu de la Poste, puis de n'importe où (99 : aucun à portée de carte). Septiaville montre 757 rues et le jardin 535 : plus que de noms.
const POSTE={sept:6,jardin:3},PARTOUT={ville:5,six:4,sept:5,etoile:2,ailleurs:2,jardin:2,arbre:4};
for(const nom of Object.keys(g.MONDES)){if(g.MONDES[nom].style==='couloirs')continue;let P={n:0,d:0,m:99},A={d:0,m:99,nb:0};
  for(let s=1;s<=6;s++){let J=ville(nom,s*37-36);const r=compte(J);P={n:r.n,d:P.d+r.d/6,m:Math.min(P.m,r.m)};
    for(let t=0;t<2;t++){J=ville(nom,s*37-36);for(let i=0;i<2+3*t+s%2;i++)va(J,J.voisin(J.ici,g.hache(s,t,i)%J.M.p));const r=compte(J);A.d+=r.d/12;A.m=Math.min(A.m,r.m);}}
  console.log(nom.padEnd(10),`${P.n} rues ; de la Poste : ${P.d.toFixed(1)} doublons, le plus proche ${loin(P.m)} ; à 2-6 rues de là : ${A.d.toFixed(1)}, ${loin(A.m)}`);if(process.env.SRC)continue;
  if(P.m<(POSTE[nom]??99))dit(nom+' homonyme vu de la Poste, à '+P.m);if(A.m<(PARTOUT[nom]??99))dit(nom+' homonyme ailleurs, à '+A.m);}
// Le même carrefour par des chemins différents, dans des jeux différents, les rues demandées dans un autre ordre : les mêmes noms.
let nb=0;for(const nom of ['ville','plaine','six','sept','ruche','infini','etoile','ailleurs','ballon','globe','jardin'])for(let s=1;s<=4;s++){const vus=new Map();
  for(let t=0;t<4;t++){const J=ville(nom,s*50);J.langue=0;for(let i=0;i<5;i++){const l=t%2?[...J.vus_].reverse():J.vus_;for(const c of l)for(let e=0;e<J.M.p;e++){const k=J.cleR(c.a,e),n=J.nomRue(c.a,e);if(vus.has(k)){nb++;if(vus.get(k)!==n)dit(`${nom} une rue a deux noms : ${vus.get(k)}, ${n}`);}vus.set(k,n);}va(J,J.voisin(J.ici,g.hache(s,t,i,7)%J.M.p));}}}
console.log(nb,'rues revues par un autre chemin');
{const a=ville('ville',3),b=ville('ville',4),c=ville('ville',3),l=J=>rues(J).map(r=>r.nom).join();if(l(a)===l(b))dit('la graine ne change pas les noms');if(l(a)!==l(c))dit('la même graine donne deux villes');}
// Tous les pavages de l'exploration ont des numéros, même ceux qu'aucun petit nombre premier ne replie en moins de rues que de noms.
if(!process.env.SRC)for(let p=3;p<9;p++)for(const q of [3,4,5,6,7,8,Infinity])for(const nom of ['ville','ballon']){const J=ville(nom,1,{...g.mondeLibre(p,q),nom});for(const c of J.vus_)for(let e=0;e<p;e++){let n=null;try{n=J.nomRue(c.a,e);}catch(x){}if(!n){dit(`{${p},${q}} rue sans nom`);break;}}const r=compte(J);if(r.m<2&&nom==='ville')dit(`{${p},${q}} homonyme à ${r.m}`);}
{const S=[...g.SAVANTS,...g.SQUARES],E=S.map(s=>g.SAV_EN[s]||s);if(new Set(S).size<S.length||new Set(E).size<E.length)dit('un savant deux fois');for(const s of g.SAVANTS)if(Math.max(s.length,(g.SAV_EN[s]||s).length)>12)dit('nom trop long : '+s);}
for(const nom of ['ville','sept','ailleurs']){if(g.Pavage.finis)g.Pavage.finis.clear();let t=performance.now();const J=ville(nom,1),pr=performance.now()-t;const l=[];for(const c of J.vus_.slice(0,60))for(let e=0;e<J.M.p;e++)l.push([c.a,e]);let n=0;t=performance.now();while(performance.now()-t<200)for(const [a,e] of l){J.nomRue(a,e);n++;}console.log(nom.padEnd(10),`entrée en ville ${pr.toFixed(0)} ms, ${((performance.now()-t)/n*1000).toFixed(2)} µs par nom`);if((performance.now()-t)/n>.01)dit(nom+' nom trop lent');}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
