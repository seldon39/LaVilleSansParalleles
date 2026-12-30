// Les quais : la règle (avancer si rien n'a changé, sinon demi-tour), le compteur, les tirages, la capture, la géométrie des deux lignes.
const g=require('./charge')(9,`Jeu,NUITS,MONDES,Monde,peintMurs,peintSols,dist,col3,PAS`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const ok=(b,m)=>{if(!b){ko++;console.log('ÉCHEC',m);}};
const vu={},tot={n:0,an:0,v:0};
for(const et of [1,5])for(let s=1;s<40;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(7);while(J.etape<et)J.suivant();const P=J.M.P,q=()=>J.quai;
  const va=e=>{J.anc=P.va(J.anc,e);J.rayon();J.vaQuai(g.PAS);},autre=()=>{const eb=J.bordVers(q().prev);for(let e=0;e<3;e++)if(e!==eb&&J.passages.get(J.cleBord(J.ici,e))==='battant')return e;};
  ok([0,1,2].filter(e=>J.passages.get(J.cleBord(J.ici,e))==='battant').length===2,'deux portes au départ');va(0);ok(q().n===0,'la salle de départ ne compte pas');
  let ser=0;for(let i=0;i<60;i++){const an=q().sec.an,n=q().n,juste=(i*7+s)%4!==0,premier=q().premier;tot.n++;if(an){tot.an++;vu[an]=(vu[an]||0)+1;}if(q().sec.v)tot.v++;if(q().fin)break;
    const dem=(an!==null)===juste;const ouv=[0,1,2].filter(e=>J.passages.get(J.cleBord(J.ici,e))==='battant');ok(ouv.length===2,'deux portes '+ouv);const e=dem?J.bordVers(q().prev):autre();ok(e>=0,'sortie trouvée');va(e);
    ok(premier?q().n===0||q().n===n:q().n===(juste?n+1:0),`compteur étape ${et} ${n}->${q().n} juste ${juste}`);if(!juste&&!premier)ok(q().sec.an===null,'salle normale après une erreur');}
  if(!q().fin){while(!q().fin)va(q().sec.an!==null&&!q().premier?J.bordVers(q().prev):autre());}ok(J.buts[0]&&J.buts[0].genre==='verte'&&q().sec.an===null,'sortie verte');
  J.quai=null;J.passages=null;J.etape=et-1;J.suivant();J.attrape();ok(J.jokers===2&&J.quai.n===0&&!J.homme,'capture');}
// de quel côté est la porte à suivre, vue par quelqu'un qui entre : constant sur un trajet, opposé sur l'autre, inversé seulement par l'anomalie « cote »
{const {direction,mul3,avance,tourne}=require('./charge')(9,`direction,mul3,avance,tourne`),C={};for(const et of [1,5])for(let s=1;s<60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(7);while(J.etape<et)J.suivant();const M=J.M,P=M.P,q=J.quai;for(let i=0;i<20&&!q.fin;i++){
  const ent=mul3(mul3(P.rot[q.eb],avance(M.k,M.a*.9)),tourne(Math.PI)),b=g.col3(mul3(P.rot[q.ef],avance(M.k,M.a)),2),d=direction(M.k,ent,b)>0?'droite':'gauche';const c=J.nom+(q.sec.an==='cote'?' (anomalie)':'')+' '+d;C[c]=(C[c]||0)+1;ok(J.passages.size===2,'deux portes');
  const e=q.sec.an!==null&&!q.premier?q.eb:q.ef;J.anc=P.va(J.anc,e);J.rayon();J.vaQuai(g.PAS);}}console.log(C);ok(Object.keys(C).length===4,'un seul côté par trajet');}
// la ligne de l'envers : la règle est retournée
for(const et of [0,2])for(let s=1;s<60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(14);while(J.etape<et)J.suivant();const P=J.M.P,q=J.quai;let tours=0;for(let i=0;i<80&&!q.fin;i++){const an=q.sec.an!==null,n=q.n,pr=q.premier,juste=(i*5+s)%9!==0||pr,suis=pr||an===juste,e=suis?q.ef:J.bordVers(q.prev);J.anc=P.va(J.anc,e);J.rayon();J.vaQuai(g.PAS);tours++;if(!pr)ok(q.n===(juste?n+1:0),`envers étape ${et} ${n}->${q.n} juste ${juste} anomalie ${an}`);else ok(q.n===0,'départ');ok(J.passages.size===2||q.fin,'deux portes');}ok(q.fin,'envers : sortie trouvée');}
console.log('salles',tot.n,'anomalies',(tot.an/tot.n).toFixed(2),'voyageurs',(tot.v/tot.n).toFixed(2));console.log(vu);
for(const n of ['metro','retour']){const M=new g.Monde(g.MONDES[n],n),P=M.P;let a=P.origine(),o=P.cle(a),k=0;for(;k<300;k++){a=P.va(a,k?1+(k&1):0);if(P.cle(a)===o)break;}console.log(n,'K',M.k,'couloir',(2*M.a*M.R).toFixed(2)+' m','zigzag refermé après',k<300?k+1:'jamais (300)');}
console.log(ko?ko+' échecs':'OK');
