// « À quoi ça sert » : chaque lieu du mode exploration a sa note, dans les deux langues, et les nombres qu'elle cite sont ceux du pavage du jeu.
const g=require('./charge')(13,'MONDES,Pavage,USAGES,LIEUX,LIENS,liens');let ko=0;const ok=(c,...m)=>{if(!c){ko++;console.log('ÉCHEC',...m);}};
for(const n in g.MONDES)if(!g.MONDES[n].cache)ok(g.USAGES[n]&&g.USAGES[n].length===2&&g.USAGES[n].every(t=>t.length>20),n,'sans note');
for(const n in g.USAGES){ok(g.LIEUX[n],n,'inconnu');const l=g.liens(n);ok(Array.isArray(l)&&l.length&&l.every(([t,u])=>t&&/^https:\/\/[^\s"<>]+$/.test(u)),n,'sans lien');}
// la puce de Princeton : un pâté de la sortie 7 et deux couronnes, soit 29 pâtés et 140 rues
{const P=new g.Pavage(3,7),l=P.autour(P.origine(),9,3000),B=new Map();for(const c of l)for(let j=0;j<3;j++){const b=P.cleBloc(c.a,j);B.set(b,(B.get(b)||[]).concat(c));}
 let S=new Set([P.cleBloc(l[0].a,0)]);for(let n=0;n<2;n++){const T=new Set(S);for(const b of S)for(const c of B.get(b))for(let j=0;j<3;j++)T.add(P.cleBloc(c.a,j));S=T;}const E=new Set();for(const c of l)for(let e=0;e<3;e++)if(S.has(P.cleBloc(c.a,e))||S.has(P.cleBloc(c.a,(e+2)%3)))E.add(P.cleBord(c.a,e));ok(S.size===29&&E.size===140,'sortie 7',S.size,E.size);}
// l'Étoile : pâtés d'angles pi/3, comme le quadrilatère de Klein |x|,|y| < 1/racine(3) de Yu et De Sa ; métro : seize carrefours pour une surface de genre 2
{const r=Math.atanh(1/Math.sqrt(3));ok(Math.abs(2*Math.acos(Math.cosh(r)*Math.SQRT1_2)-2*Math.PI/g.MONDES.etoile.p)<1e-12,'étoile');ok(Math.abs(4*Math.PI/new g.Pavage(3,8).aire-16)<1e-9,'métro');}
// codes du jardin : 1 - 2/p - 2/q bit protégé par bit fragile, à la limite
ok(Math.abs(1-2/5-2/4-.1)<1e-12&&g.MONDES.jardin.p===5&&g.MONDES.jardin.q===4,'jardin');
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
