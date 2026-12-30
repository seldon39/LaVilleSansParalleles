// L'homme et le facteur ne restent jamais coincés contre une horloge, une bouche de métro ou un coin :
// partis de n'importe où (y compris du centre), ils rejoignent un joueur immobile à découvert, ou caché dans une rue voisine.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,col3,mul3,dist,avance,tourne,direction,I3,norme`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0,n=0,pire=0;
const rien={avant:0,cote:0,tourne:0,court:0,action:0,leve:0},cas=[[14,'deplie'],[13,'livre'],[14,'station'],[14,'livre'],[3,'livre'],[8,'cherche'],[5,'lampes'],['fin','livre',1],['fin','livre',5],['fin','livre',7],['fin','livre',10],['fin','livre',11]];
for(const [nuit,et,cp] of cas)for(let s=0;s<40;s++){const j=new g.Jeu(()=>{});j.sel=s+1;j.cp=cp||0;j.lance(nuit);while(j.o.t!==et)j.suivant();j.rg=s*7919+5;let a=0;const al=()=>j.al();
  const M=j.M,k=M.k,U=M.U;const e0=Math.floor(al()*M.p),x0=(.35+al()*.55)*M.a;j.P=g.mul3(M.P.rot[e0],g.avance(k,x0));j.vit=j.lat=0;j.V=j.visibles(false);
  const l=[...j.chem.values()].filter(x=>x.n<=3),x=l[Math.floor(al()*l.length)],h=j.homme=j.etre(x.c,'homme');h.rouge=j.o.rouge?1:0;const mode=s%4;
  if(mode===1)h.P=g.mul3(g.tourne(al()*6.283),g.avance(k,.5*U));if(mode===2)h.P=g.mul3(g.tourne(al()*6.283),g.avance(k,1.6*U));if(mode===3)h.P=g.mul3(g.tourne(al()*6.283),g.avance(k,3*U));
  h.att=0;h.et='suit';j.situe(h);let t=0,pris=0,fige=0,fmax=0,dp=h.P;j.attrape=()=>{pris=1;};
  while(!pris&&t<40){j.situe(h);j.repere_(h);h.et='suit';h.sans=0;h.nv=0;const p=g.col3(h.P,2),c=h.c;j.t+=g.PAS*2;j.hommeVit(g.PAS*2);if(j.homme!==h)break;const d=c===h.c?g.dist(k,p,g.col3(h.P,2))*M.R:1;fige=d<.02?fige+g.PAS*2:0;fmax=Math.max(fmax,fige);t+=g.PAS*2;}
  n++;pire=Math.max(pire,t);if(!pris||fmax>1){ko++;if(ko<9)console.log('ÉCHEC',j.nom,et,'graine',s,'départ',mode,'n',x.n,'pris',pris,'figé',fmax.toFixed(1)+' s','reste',h.d.toFixed(1),'m, à',(h.c?g.dist(k,g.col3(h.P,2),[0,0,1])*M.R:0).toFixed(2),'m du centre',j.obst(h.c)||'');}}
console.log(n,'poursuites, pire durée',pire.toFixed(1)+' s',ko?ko+' ÉCHECS':'TOUT EST BON');process.exit(ko?1:0);
