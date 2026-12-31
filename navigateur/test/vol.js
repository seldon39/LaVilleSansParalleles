// L'aéropostale, du square vide à l'atterrissage, dans des villes hyperboliques, plates et sphériques.
const g=require('./charge')(9,'Jeu,NUITS,MONDES,VOL,PAS,peintMurs,peintSols,direction,col3,app3,mul3,ecart,dist,Ck');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;const pil=require('./pilote')(g);
let ko=0;const v=(ok,...x)=>{if(!ok){ko++;console.log('ECHEC',...x);}};const N=g.NUITS.length;
for(const w of (process.argv[2]||'ville,plaine,six,ballon,planete,enversA,enversB').split(','))for(let s=0;s<(+process.argv[3]||4);s++){g.NUITS[N]={m:w,t:['',''],c:['',''],f:['',''],o:[{t:'vol',n:3,d:[1,2],fleche:1}]};
  const ev={},J=new g.Jeu(e=>{ev[e]=(ev[e]||0)+1;});J.sel=s+1;J.graine=s*31+1;J.lance(N);if(s){J.rg=s*991;J.etape=-1;J.suivant();}const M=J.M,k=M.k;let t=0,mx=0,mur=0,x=0;
  // à pied jusqu'au ballon : on y est posé d'un coup
  const b=J.nacelle;J.anc=b.a;J.H=b.H;J.rayon();J.P=g.mul3(b.F,[1,0,0,0,1,0,0,0,1]);for(let i=0;i<3;i++)J.vis({avant:0,cote:0,tourne:0,court:0,action:i,leve:0},g.PAS);v(J.vol&&J.vol.et==='air',w,s,'on monte dans la nacelle');if(!J.vol)continue;
  for(;t<60*600&&!J.fini;t++){J.vis({...pil(J),tourne:.004*Math.sin(t/200)},g.PAS*1);const p=g.col3(J.P,2);if(!isFinite(p[0])){v(0,w,s,'NaN');break;}if(!J.vol)break;mx=Math.max(mx,J.vol.h);const to=J.toitDe([J.ici,p]);if(to&&J.vol.h<to-5)mur++;}
  v(J.fini==='gagne',w,s,'vol non terminé, t',(t/60)|0,'s, étape',J.vol&&J.vol.et,'h',J.vol&&J.vol.h.toFixed(1),'restent',J.buts.length,JSON.stringify(ev));v(mur<30,w,s,'dans un mur',mur);
  console.log(w,s,(t/60).toFixed(0)+' s','plafond',mx.toFixed(0),'lâchés',ev.sacLache,'ratés',ev.sacRate||0);}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
