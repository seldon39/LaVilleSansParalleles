// Les pâtés à une infinité de coins, {4,∞} et {3,∞}, sur la carte : leurs carrefours sont sur un horocycle, et chaque pâté est peint d'un seul contour qui rejoint son point idéal, sans trou.
const g=require('./charge')(11,'Jeu,MONDES,peintMurs,peintSols,dist,Carte,app3,mul3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const ok=(c,...m)=>{if(!c){ko++;console.log('ÉCHEC',...m);}};
for(const nom of ['infini','arbre']){const J=new g.Jeu(()=>{});J.graine=1;J.monde(nom);const M=J.M,P=M.P,p=M.p,F=(new g.Carte({getContext:()=>null})).formes(M);
 // disque de Poincaré ; r : rayon de l'horocycle d'un pâté, tangent au bord, à la distance de l'inradius du sommet
 for(let j=0;j<p;j++){const T=g.mul3(P.pas[(j+1)%p],P.rot[(p-j)%p]),o=F.infinis[j][2],b=o[o.length-1],h=Math.hypot(b[0],b[1]),u=[b[0]/h,b[1]/h];let v=[0,0,1];
  for(let n=0;n<=8;n++){const x=v[0]/(1+v[2]),y=v[1]/(1+v[2]);ok(Math.abs(Math.hypot(x-u[0]/2,y-u[1]/2)-.5)<1e-9,nom,j,n,'hors de l’horocycle');const d=Math.acosh(Math.max(1,v[2])),pas=Math.sinh(M.a);ok(Math.abs(d-2*Math.asinh(n*pas))<1e-6,nom,j,n,'distance',d);v=g.app3(T,v);}
  // deux coins de suite : le contour passe d'une façade à la suivante en suivant la rue
  const s=F.coins[0].map(x=>g.app3(P.pas[(j+1)%p],x))[0];ok(Math.min(...o.map(x=>g.dist(-1,x,s)))<1e-5,nom,j,'le coin suivant manque');
  for(let i=1;i<o.length-1;i++)ok(g.dist(-1,o[i-1],o[i])<.6,nom,j,'trou dans le contour');ok(b[2]>1e3,nom,'le point idéal manque');}}
// ailleurs : deux coins voisins d'un même pâté partagent exactement leur bord, de près comme de loin
for(const nom of ['ville','six','sept','ailleurs','etoile','plaine','ruche','trois']){const J=new g.Jeu(()=>{});J.graine=1;J.monde(nom);const F=(new g.Carte({getContext:()=>null})).formes(J.M);F.coins.forEach((c,j)=>{for(const q of F.gros[j].slice(1))ok(Math.min(...c.map(x=>g.dist(J.M.k,x,q)))<1e-6,nom,j,'bords différents');});}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
