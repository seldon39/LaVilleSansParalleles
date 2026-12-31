// Le pâté sans fin : si le joueur dépasse la porte jaune du coin 14, on le prévient, dans les deux sens, et le rappel cesse quand il revient.
const g=require('./charge')(9,'Jeu,NUITS,PAS,peintMurs,peintSols,dist,mul3,col3,direction,tourne,I3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};let ko=0;const v=(ok,...x)=>{console.log(ok?'ok   ':'ECHEC',...x);if(!ok)ko++;};
for(const langue of [0,1]){const J=new g.Jeu(()=>{});J.langue=langue;J.lance(g.NUITS.findIndex(n=>n.m==='infini'));const M=J.M,k=M.k,P=M.P,pose=(a,H)=>{J.H=H;J.anc=a;J.rayon();J.P=g.I3();};
  let dits=[];const d0=J.dis.bind(J);J.dis=(m,...x)=>{d0(m,...x);dits.push(J.message&&J.message.s);};const vis=s=>{for(let q=0;q<60*s;q++){J.homme=null;J.vis(E,g.PAS);}const r=dits;dits=[];return r;};
  for(let i=0;i<5;i++){const b=J.buts[0];pose(b.a,b.H);vis(.1);J.vis({...E,action:1},g.PAS);J.vis(E,g.PAS);}
  const b=J.buts[0];v(b&&b.genre==='passage','la porte est au coin 14');dits=[];
  const coin=n=>{let a=J.home.a,H=g.I3(),e=0;for(let i=0;i<n;i++){a=P.va(a,e);H=g.mul3(P.pasInv[e],H);e=P.p-1;}pose(a,H);};
  coin(15);let r=vis(8);v(r.length===1&&/15/.test(r[0]),'un coin trop loin :',r.join(' | '));v(J.longe.loin===1,'la consigne change');
  coin(16);r=vis(8);v(r.length===0,'pas de rappel à chaque coin');coin(18);r=vis(8);v(r.length===1&&/18/.test(r[0]),'trois coins plus loin :',r.join(' | '));r=vis(32);v(r.length===1,'puis de temps en temps');
  coin(14);r=vis(8);v(r.length===1&&/113/.test(r[0])&&!J.longe.loin,'de retour :',r.join(' | '));
  coin(12);r=vis(5);v(r.length===1&&/12/.test(r[0])&&/14/.test(r[0]),'reparti en arrière :',r.join(' | '));
  // en marchant vraiment : de la dernière page au coin suivant, puis retour jusqu'à la porte
  coin(15);let t=0;for(;t<60*60;t++){J.homme=null;const p=J.point(b);if(!p)break;J.P=g.mul3(J.P,g.tourne(g.direction(k,J.P,p)));if(g.dist(k,g.col3(J.P,2),p)*M.R<2.4)break;J.vis({...E,avant:1},g.PAS);}v(g.dist(k,g.col3(J.P,2),J.point(b))*M.R<2.6,'on revient à la porte à pied en',(t/60).toFixed(0),'s');
  const et=J.etape;J.vis({...E,action:1},g.PAS);v(J.etape!==et||J.fini,'et on la prend');}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
