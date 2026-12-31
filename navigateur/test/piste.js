// Perdu dans les couloirs : rien avant deux minutes et demie, puis une lueur bleue du côté de la salle suivante du chemin ; elle glisse sans sauter, s'éteint à l'arrivée, et le compte repart de zéro à chaque lettre trouvée. En la suivant, on arrive.
const g=require('./charge')(9,'Jeu,NUITS,T,PAS,PERDU,peintMurs,peintSols,col3,direction,ecart,dist');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const ok=(c,...m)=>{if(!c&&ko++<12)console.log('ECHEC',...m);},E0={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};
for(const [n,et] of [[4,1],[6,1],[6,2],[8,1],[8,2]]){let deb=0,saut=0,N=0,pire=0,arr=0,mots=0;for(let s=1;s<=12;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(n);while(J.etape<et)J.suivant();const calme=()=>{J.homme=null;J.absent=1e9;J.rare=null;};
  // on tourne en rond dans la première salle
  let t=0;for(;t<g.PERDU*60+60;t++){calme();J.vis({...E0,tourne:.02},g.PAS);if(J.message&&/lueur|glow/.test(J.message.s))mots=1;if(t<g.PERDU*60-5)ok(!(J.piste&&J.piste.z>0),'trop tôt',n+1,s,t);}
  if(!J.pied.get(J.ici.cle)&&J.piste.z<=0){ok(false,'pas de lueur',n+1,s);continue;}deb++;
  // puis on suit la lueur, et elle seule
  const o=J.o,b0=J.buts.length;let a0=null;const but=()=>o.t==='sortie'?[J.verte]:J.buts,cl=b=>b.etre?(b.etre.c||b.etre.a).cle:b.cle;for(t=0;t<60*90&&J.o===o&&J.buts.length===b0;t++){calme();const q=J.piste;if(!(q.z>0))break;const d=q.a,T=Math.max(-.05,Math.min(.05,d));J.vis({...E0,avant:Math.abs(d)<.9?1:0,tourne:T},g.PAS);if(J.piste.z>0){if(a0!==null)saut=Math.max(saut,Math.abs(g.ecart(J.piste.a+T-a0)));a0=J.piste.a;}}
  const reste=Math.min(...but().map(b=>(J.prochain(cl(b))||{n:99}).n));N++;pire=Math.max(pire,t/60);if(J.o!==o||J.buts.length!==b0||reste===0)arr++;else ok(false,'pas arrivé',n+1,o.t,s,'reste',reste,'salles');
  if(o.t==='trouve'){J.buts.pop();calme();J.vis(E0,g.PAS);for(let i=0;i<120;i++){calme();J.vis(E0,g.PAS);}ok(J.piste.z===0&&J.perdu<3,'compte non remis à zéro',J.piste.z,J.perdu);}}
 console.log(`livraison ${n+1}, étape ${et} (${g.NUITS[n].o[et].t}) : lueur ${deb}/12 ; en la suivant, arrivé ${arr}/${N}, en ${pire.toFixed(0)} s au pire ; au plus ${(saut*180/Math.PI).toFixed(1)}° par pas en plus de la rotation`);ok(saut<.06,'saut');ok(!mots,'un message explique la lueur');}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
