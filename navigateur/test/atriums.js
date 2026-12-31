// Répartition des atriums dans les couloirs, en nombre de salles à parcourir.
const g=require('./charge')(9,'Jeu,NUITS,peintMurs,peintSols');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;const N=200,verif=process.argv[2]!=='mesure';let ko=0;
for(const [n,et] of [[4,1],[6,1],[8,1]]){const E=[],D=[],X=[],F=[];let nb={},angle=0;for(let s=1;s<=N;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(n);while(J.etape<et)J.suivant();const M=J.M,A=new Map();nb[J.vides.size]=(nb[J.vides.size]||0)+1;
  for(const c of J.salles)for(let j=0;j<M.p;j++)if(J.vide(c,j)){const b=M.P.cleBloc(c.a,j);A.set(b,[...(A.get(b)||[]),c.cle]);}
  const large=S=>{const d=new Map(S.map(k=>[k,0])),f=[...S];for(const k of f)for(const v of J.reseau.get(k)||[])if(!d.has(v)){d.set(v,d.get(k)+1);f.push(v);}return d;};
  const L=[...A.values()];E.push(Math.min(...L.map(S=>Math.min(...S.map(k=>J.pied.get(k))))));for(let i=0;i<L.length;i++){const d=large(L[i]);for(let q=0;q<i;q++)D.push(Math.min(...L[q].map(k=>d.get(k))));}
  const d=large(L.flat()),x=J.salles.map(c=>d.get(c.cle));X.push(...x);F.push(Math.max(...x));}
 if(verif){const p2=D.filter(x=>x<2).length/(D.length||1),lo=X.filter(x=>x>6).length/X.length;if(p2>.04||lo>.02||Math.max(...F)>9){ko++;console.log('ECHEC répartition',p2,lo,Math.max(...F));}}
 const m=l=>(l.reduce((a,b)=>a+b,0)/l.length).toFixed(1),h=l=>{const o={};for(const x of l)o[x]=(o[x]||0)+1;return Object.entries(o).map(([k,v])=>`${k}:${Math.round(100*v/l.length)}%`).join(' ');};
 console.log(`livraison ${n+1} atriums ${JSON.stringify(nb)}\n  de l'entrée au premier : ${h(E)}\n  entre deux atriums : ${h(D)||'-'}\n  d'une salle au plus proche : ${h(X)} (moy ${m(X)})\n  la salle la plus éloignée : moy ${m(F)}, max ${Math.max(...F)}`);}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
