// Dans le métro, personne ne disparaît sous les yeux du joueur : ni les passants, ni l'homme à la valise, ni le facteur rouge. Un joueur se promène, se retourne, les suit et les regarde.
const g=require('./charge')(9,'Jeu,NUITS,PAS,peintMurs,peintSols,direction,col3,mul3,ecart,tourne,inv3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0,croises=0,figes=0,partis=0,duree=0;const O={};
for(const [li,et] of [[7,1],[7,5],[12,5],[15,0],[15,2]])for(let s=1;s<=30;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(li);J.jokers=99;while(J.etape<et)J.suivant();if(J.o.t!=='quai')throw new Error('étape '+li+' '+et+' '+J.o.t);const q0=J.o,mode=s%6,vus=new Set();let av=[],n=0;
  for(let i=0;i<60*75&&J.o===q0;i++){const q=J.quai,t=i/60;let cap=0;
    // où marcher : vers l'avant, avec des demi-tours ; où regarder : devant, derrière, ou vers le passant
    let cible=null;const p=(J.quai.vs.find(v=>v.m&&v.g!=='immobile')||J.homme||{}).m;if(p&&(mode===1||mode===2&&t%9<5||mode>=4&&J.loin(g.col3(p,2))<(mode===4?30:14)))cible=g.col3(p,2);
    if(cible){J.P=g.mul3(J.P,g.tourne(Math.max(-.09,Math.min(.09,g.ecart(g.direction(J.M.k,J.P,cible))))));}
    else{let b=J.versQuai(mode===3?Math.floor(t/14)%3!==2:1);if(!(b>=0))b=[0,1,2].find(e=>J.ouvert(J.ici,e))??0;const v=J.voisin(J.ici,b);J.P=g.mul3(J.P,g.tourne(Math.max(-.07,Math.min(.07,g.ecart(g.direction(J.M.k,J.P,g.col3(v.rel,2)))+.25*Math.sin(t*2)))));}
    const loin=cible?J.loin(cible):99;const L=[...J.quai.vs.filter(v=>v.m).map(v=>[v,()=>v.m]),...(J.homme?[[J.homme,()=>J.homme&&J.homme.m]]:[])].map(([o,m])=>[o,m(),J.vus_]);
    if(J.message)J.message=null;const avt=J.trouve_,pris0=J.jokers;J.champ=.95;const anc=J.anc,H0=J.H;
    J.vis({avant:cible&&mode>=4?((J.quai.vs[0]||{}).s>(mode===4?0:3)?(loin>2.6?1:0):0):cible&&loin<2.5?0:mode===1&&loin<9?-.4:1,cote:0,tourne:0,court:s%5===0?1:0,action:0,leve:0},g.PAS);if(J.o!==q0||J.jokers!==pris0)continue;duree+=g.PAS;
    const ici=new Set([...J.quai.vs,J.homme]);for(const [o,m] of L){if(!vus.has(o)){vus.add(o);croises++;}if(ici.has(o))continue;const mm=J.anc!==anc&&m?g.mul3(g.mul3(J.H,g.inv3(J.M.k,H0)),m):m;
      partis++;if(J.homme&&o.g==='lettre')continue;if(m&&J.aEcran(mm,99)&&!J.quai.vs.some(v=>v.pose)){ko++;{const c=(o.g||'homme')+(J.anc!==anc?'/coude':'')+(o.s?'/s'+(o.s/J.M.a*J.M.U).toFixed(1):'')+' à '+J.loin(g.col3(mm,2)).toFixed(0)+' m';O[c]=(O[c]||0)+1;}}}}}
console.log(croises,'croisés,',partis,'partis hors de vue,',Math.round(duree),'s ; disparus sous les yeux :',ko,JSON.stringify(O),ko?'ÉCHEC':'OK');process.exit(ko?1:0);
