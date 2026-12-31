// L'itinéraire se suit au pied de la lettre, quel que soit le côté où l'on regarde en partant : un promeneur ne lit que les mots, les noms des rues et ses pas.
const g=require('./charge')(9,'Jeu,NUITS,T,PAS,peintMurs,peintSols,mul3,avance,tourne,direction,dist,col3,I3,ecart,inv3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0,n=0;const vus=new Set();
const suit=(J,b)=>{const M=J.M,k=M.k,P=M.P,p=M.p,L=J.langue,nom=(c,e)=>J.nomRue(c.a,e),txt=J.itineraire(b).replace(/^[^:]*: /,''),pas=txt.split(L?', then ':', puis '),A=x=>x.replace(/^(à la |à l'|au )/,'');vus.add(J.nom+' : '+txt);
  // là où l'on arrive par le bord e de c, vers le bord f : à gauche, à droite, tout droit ? Mesuré sur les angles, pas sur les numéros.
  const va=(c,e)=>{const v=J.voisin(c,e);let b=-1;for(let i=0;i<p;i++)if(P.cleBord(v.a,i)===P.cleBord(c.a,e))b=i;return {c:v,b};},angle=(b,f)=>g.ecart(g.direction(k,P.rot[f],g.col3(g.mul3(P.rot[b],g.avance(k,.1)),2))),cote=(b,f)=>{const d=g.direction(k,P.rot[b],g.col3(g.mul3(P.rot[f],g.avance(k,.1)),2)),x=g.ecart(d-Math.PI);return Math.abs(x)<.05?0:x>0?1:-1;};
  const mot=w=>/gauche|left/.test(w)?-1:/droite|right/.test(w)?1:0;
  let l=[];
  if(p%2){let c=null,b=-1;for(let e=0;e<p;e++)if(nom(J.vus_.carte.get(J.cles.maison),e)===pas[0]){const x=va(J.vus_.carte.get(J.cles.maison),e);for(let f=0;f<p;f++)if(pas.length<2||f!==x.b&&nom(x.c,f)===pas[1])l.push(pas.length<2?x:va(x.c,f));}
    for(const w of pas.slice(2))l=l.flatMap(x=>[...Array(p).keys()].filter(f=>f!==x.b&&cote(x.b,f)===mot(w)).map(f=>va(x.c,f)));}
  else pas.forEach((w,i)=>{const [d,v]=w.split(L?' to ':" jusqu'").map(A),marche=(c,e)=>{let x=va(c,e);for(let t=0;t<4;t++){for(let f=0;f<p;f++)if(f!==x.b&&cote(x.b,f)!==0&&nom(x.c,f)===v)return x;x=va(x.c,(x.b+p/2)%p);}return null;};
    if(!i){const h=J.vus_.carte.get(J.cles.maison);for(let e=0;e<p;e++)if(nom(h,e)===d)l.push(marche(h,e));}else l=l.flatMap(x=>[...Array(p).keys()].filter(f=>f!==x.b&&cote(x.b,f)===mot(d)).map(f=>marche(x.c,f)));l=l.filter(Boolean);});
  n++;const fins=new Set(l.map(x=>x.c.cle));if(fins.size!==1||!fins.has(b.cle)){if(ko++<6)console.log('ECHEC',J.nom,txt,[...fins].length,'arrivées, la bonne',fins.has(b.cle));}};
for(const L of [0,1])for(let s=1;s<=40;s++)for(const [i,e] of [[2,0],[3,0],[12,0]]){const J=new g.Jeu(()=>{});J.langue=L;J.sel=s;J.lance(i);for(let t=0;t<e;t++)J.suivant();if(J.o.iti)J.buts.forEach(b=>suit(J,b));if(i<12){J.rg=s*977;J.tireBalcons(4,[1,3]).forEach(b=>suit(J,b));}}
console.log([...vus].filter((_,i)=>i%Math.ceil(vus.size/12)===0).join('\n'));console.log(n,'itinéraires suivis,',ko,'faux',ko?'KO':'OK');process.exit(ko?1:0);
