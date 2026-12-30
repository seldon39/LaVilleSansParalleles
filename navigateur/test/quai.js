// Les quais : la règle (avancer si rien n'a changé, sinon demi-tour), le compteur, les tirages, la capture, les sas, la géométrie des deux lignes.
const g=require('./charge')(9,`Jeu,NUITS,MONDES,Monde,peintMurs,peintSols,dist,col3,PAS,direction,mul3,avance,tourne`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const ok=(b,m)=>{if(!b){ko++;console.log('ÉCHEC',m);}};
const saut=(J,e)=>{J.anc=J.M.P.va(J.anc,e);J.rayon();J.vaQuai(g.PAS);},sas=J=>J.quai.dans,section=(J,av)=>{saut(J,J.versQuai(av));ok(sas(J)===(av?'B':'A'),'un sas entre deux sections');ok(J.sasDe(J.ici)&&!J.secDe(J.ici),'le sas est vide');saut(J,J.versQuai(av));},
 ouv=(J,c)=>[0,1,2].filter(e=>J.passages.get(J.cleBord(c,e))==='sas').length;
const vu={},tot={n:0,an:0,v:0},va=(J,et,n)=>{J.sel=n;};
for(const et of [1,5])for(let s=1;s<40;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(7);while(J.etape<et)J.suivant();const q=J.quai;J.vaQuai(g.PAS);ok(ouv(J,J.ici)===2,'deux ouvertures au départ');section(J,1);ok(q.n===0,'la section de départ ne compte pas');
  for(let i=0;i<60;i++){const an=q.sec.an,n=q.n,juste=(i*7+s)%4!==0,premier=q.premier;tot.n++;if(an){tot.an++;vu[an]=(vu[an]||0)+1;}if(q.sec.v)tot.v++;if(q.fin)break;ok(ouv(J,J.ici)===2,'deux ouvertures');
    const dem=(an!==null)===juste;
    if(i%5===2){saut(J,J.versQuai(!dem));ok(ouv(J,J.ici)===2,'sas ouvert des deux côtés');const x=JSON.stringify(q.nx[q.dans].sec);saut(J,J.bordDe(J.ici,q[q.dans].k0));ok(q.n===n&&q.sec.an===an&&!q.dans,'revenir du sas ne compte pas');saut(J,J.versQuai(!dem));ok(x===JSON.stringify(q.nx[q.dans].sec),'la section au bout du sas ne change pas');saut(J,J.bordDe(J.ici,q[q.dans].k0));}
    section(J,!dem);ok(premier?q.n===n:q.n===(juste?n+1:0),`compteur étape ${et} ${n}->${q.n} juste ${juste}`);if(!juste&&!premier)ok(q.sec.an===null,'section normale après une erreur');}
  while(!q.fin)section(J,q.sec.an===null||q.premier);ok(J.buts[0]&&J.buts[0].genre==='verte'&&q.sec.an===null,'sortie verte');
  J.quai=null;J.passages=null;J.etape=et-1;J.suivant();J.attrape();ok(J.jokers===2&&J.quai.n===0&&!J.homme,'capture');}
// de quel côté est la sortie, vue par quelqu'un qui entre : constant sur un trajet, opposé sur l'autre, inversé seulement par l'anomalie « cote »
{const C={};for(const et of [1,5])for(let s=1;s<60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(7);while(J.etape<et)J.suivant();const M=J.M,P=M.P,q=J.quai;for(let i=0;i<20&&!q.fin;i++){
  const ent=g.mul3(g.mul3(P.rot[q.eb],g.avance(M.k,M.a*.9)),g.tourne(Math.PI)),b=g.col3(g.mul3(P.rot[q.ef],g.avance(M.k,M.a)),2),d=g.direction(M.k,ent,b)>0?'droite':'gauche';const c=J.nom+(q.sec.an==='cote'?' (anomalie)':'')+' '+d;C[c]=(C[c]||0)+1;section(J,!(q.sec.an!==null&&!q.premier));}}console.log(C);ok(Object.keys(C).length===4,'un seul côté par trajet');}
// l'escalator de l'arrivée : là quand on arrive, disparu dès qu'on s'en éloigne en lui tournant le dos, et introuvable ensuite ; revenu si l'on est rattrapé
for(const [n,et] of [[7,1],[7,5],[14,0],[14,2]]){const J=new g.Jeu(()=>{});J.sel=5;J.lance(n);while(J.etape<et)J.suivant();const q=J.quai,M=J.M,la=()=>[...J.passages.values()].filter(x=>x==='entree').length,E={avant:0,cote:0,tourne:0};ok(la()===1,'escalator à l\'arrivée');let i=0;while(J.roule&&i++<900)J.vis(E,g.PAS);ok(i<400,'descente finie');for(let t=0;t<120;t++)J.vis(E,g.PAS);ok(la()===1,'toujours là tant qu\'on ne bouge pas');
  for(let t=0;t<900&&la();t++)J.vis({...E,avant:1},g.PAS);ok(la()===0,'il a disparu '+J.nom);ok(J.ici.cle===q.cle,'encore dans la première section');for(let t=0;t<6;t++){section(J,q.sec.an===null||q.premier);ok(la()===0,'introuvable');}if(n===7){J.attrape();ok(la()===1&&!J.roule,'rattrapé : au pied de l\'escalator');}}
// la ligne de l'envers : la règle est retournée
for(const et of [0,2])for(let s=1;s<60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(14);while(J.etape<et)J.suivant();const q=J.quai;for(let i=0;i<80&&!q.fin;i++){const an=q.sec.an!==null,n=q.n,pr=q.premier,juste=(i*5+s)%9!==0||pr,suis=pr||an===juste;section(J,suis);if(!pr)ok(q.n===(juste?n+1:0),`envers étape ${et} ${n}->${q.n} juste ${juste} anomalie ${an}`);else ok(q.n===0,'départ');ok(ouv(J,J.ici)===2,'deux ouvertures');}ok(q.fin,'envers : sortie trouvée');}
console.log('sections',tot.n,'anomalies',(tot.an/tot.n).toFixed(2),'voyageurs',(tot.v/tot.n).toFixed(2));console.log(vu);
for(const n of ['metro','retour']){const M=new g.Monde(g.MONDES[n],n);console.log(n,'K',M.k,'couloir',(2*M.a*M.R).toFixed(2)+' m');}
console.log(ko?ko+' échecs':'OK');
