// L'homme à la lettre, dans le métro : il nous suit dans le coude et ne lâche qu'à la section d'après. En courant, on lui échappe ; en marchant, non.
const g=require('./charge')(9,'Jeu,NUITS,PAS,peintMurs,peintSols,direction,col3,mul3,ecart,tourne');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;const R={};let ko=0;
for(const [li,et] of [[7,1],[7,5],[12,6],[15,0],[15,2]])for(const court of [1,0])for(const att of [.35,.8]){let echap=0,pris=0,coude=0,n=0,tc=0;for(let s=1;s<=60&&n<20;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(li);J.jokers=99;while(J.etape<et)J.suivant();const q0=J.o;let vu=0,t0=0;
  for(let i=0;i<60*90&&J.o===q0;i++){const h=J.homme;if(h&&!vu){vu=1;t0=i;n++;}if(vu&&!h){J.jokers<99?pris++:echap++;break;}
    // dès qu'il nous fixe, demi-tour et fuite par le sas d'où l'on vient (dans l'envers, il est derrière : on file devant)
    const q=J.quai,fuit=vu&&i-t0>60*att;if(vu&&q.dans&&h)coude=Math.max(coude,1);if(fuit&&q.dans&&h)tc+=g.PAS;let b=J.versQuai(fuit?!!q0.inv:1);if(!(b>=0))b=[0,1,2].find(e=>J.ouvert(J.ici,e))??0;const v=J.voisin(J.ici,b);
    J.P=g.mul3(J.P,g.tourne(Math.max(-.12,Math.min(.12,g.ecart(g.direction(J.M.k,J.P,g.col3(v.rel,2)))))));J.vis({avant:vu&&!fuit?0:1,cote:0,tourne:0,court:fuit?court:0,action:0,leve:0},g.PAS);if((J.jokers<99||J.fini)&&vu){pris++;break;}}}
 console.log(`livraison ${li+1} étape ${et} ${court?'en courant':'en marchant'}, réaction ${att} s : ${n} rencontres, ${echap} échappées, ${pris} pris ; dans le coude avec lui ${(tc/Math.max(1,n)).toFixed(1)} s`);if(court&&att<.5&&n&&pris>n*.15)ko++;}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
