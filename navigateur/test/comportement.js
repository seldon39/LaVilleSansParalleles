// Ce que l'homme doit faire, situation par situation, dans plusieurs villes et dans les couloirs.
const g=require('./charge')(9,`Jeu,peintMurs,peintSols,PAS,col3,app3,inv3,mul3,dist,avance,tourne,direction,I3`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
let rates=0;const dit=(n,ok,x)=>{if(!ok)rates++;console.log((ok?'ok    ':'ÉCHEC ')+n+(x?' : '+x:''));},rien={avant:0,cote:0,tourne:0,court:0,action:0,leve:0},dt=g.PAS*2;
const scene=(nuit,etape)=>{const evs=[];const j=new g.Jeu(e=>evs.push(e));j.cp=1;j.lance(nuit);if(etape){j.etape=etape-1;j.suivant();}j.evs=evs;j.homme=null;j.absent=0;j.vis(rien,dt);return j;};
// place le joueur dans la rue e à x mètres du centre, tourné vers l'extérieur (ou l'intérieur), et l'homme dans la rue f à y mètres, tourné vers le centre
const met=(j,e,x,f,y,sens=1)=>{const M=j.M,k=M.k,U=M.U;j.P=g.mul3(M.P.rot[e],g.avance(k,x*U));if(sens<0)j.P=g.mul3(j.P,g.tourne(Math.PI));j.vit=j.lat=0;const h=j.homme=j.etre(j.ici,'homme',g.mul3(g.mul3(M.P.rot[f],g.avance(k,y*U)),g.tourne(Math.PI)));h.att=0;h.halte=99;h.but=j.ici.cle;h.plC=j.ici.cle;j.situe(h);j.V=j.visibles(false);return h;};
const villes=[[3,0,'Quintia'],['fin',0,'six coins']];
for(const [n,et,nom] of villes){let j=scene(n,et),h=met(j,0,12,1,12);const d0=h.d,cache=!j.voit(h,99);
  for(let t=0;t<4;t+=dt){h.halte=9;j.vis(rien,dt);}dit(nom+', immobile derrière le coin d\'un immeuble, il ne réagit pas',cache&&h.et==='erre'&&!j.evs.includes('vu'),`à ${d0.toFixed(0)} m, vu : ${!cache}`);
  // on marche sans courir derrière l'immeuble
  j=scene(n,et);h=met(j,0,14,1,14,1);for(let t=0;t<1.2;t+=dt){h.halte=9;j.vis({...rien,avant:.4},dt);}dit(nom+', on marche derrière l\'immeuble : rien',h.et==='erre');
  j=scene(n,et);h=met(j,0,11,1,9,1);let t=0;for(;t<.5;t+=dt){h.halte=9;j.vis({...rien,avant:1,court:1},dt);}const ec=h.et,evv=j.evs.includes('vu'),lieu=j.P.slice();const da=h.d;for(;t<3.6&&h.et==='ecoute';t+=dt)j.vis(rien,dt);dit(nom+', on court derrière l\'immeuble : il écoute, puis vient vers le bruit',ec==='ecoute'&&!evv&&h.d<da,`${da.toFixed(0)} m puis ${h.d.toFixed(0)} m`);
  // vu de dos : il ne voit pas derrière lui
  j=scene(n,et);h=met(j,0,2,0,14,-1);h.P=g.mul3(h.P,g.tourne(Math.PI));for(let t=0;t<2;t+=dt){h.halte=9;j.vis(rien,dt);}dit(nom+', à découvert dans son dos : en ville, il est aux aguets, il voit quand même',h.et!=='erre'&&j.evs.includes('vu'));
  j=scene(n,et);h=met(j,0,2.6,2,14,-1);for(let t=0;t<.4;t+=dt){h.halte=9;j.vis(rien,dt);}dit(nom+', à découvert devant lui : il voit',h.et==='fixe'&&j.evs.includes('vu'));
  // il nous voit tourner : on part dans la rue 1, il doit prendre la même
  let bons=0,N=0;for(const e of [1,3]){j=scene(n,et);h=met(j,e%j.M.p,3.2,2,15,1);h.et='suit';h.t=0;const M=j.M,v=j.voisin(j.ici,e%M.p);let suivi=false,perduV=0;for(let t=0;t<9;t+=dt){j.vis({...rien,avant:1,court:t<1?1:0},dt);if(!j.homme)break;if(!j.voit(h,99))perduV+=dt;j.situe(h);const c=j.vus_.carte.get(v.cle);if(h.c&&(h.c.cle===v.cle))suivi=true;const cen=g.app3(g.inv3(M.k,h.c.rel),[0,0,1]);}
    N++;if(suivi)bons++;}
  dit(nom+', on tourne au coin sous ses yeux : il prend la même rue',bons===N,`${bons}/${N}`);
  // semé : sa dernière piste est au carrefour voisin, on ne bouge plus dans une rue latérale
  j=scene(n,et);h=met(j,1,13,2,10,1);{const v=j.voisin(j.ici,2);h.c=v;h.a=v.a;h.P=g.mul3(g.tourne(.3),g.avance(j.M.k,9*j.M.U));h.et='suit';h.sans=0;h.nv=9;h.tr={a:v.a,c:v,P:g.I3(),d:0,devine:1};j.situe(h);}let fini=0;for(let t=0;t<14&&!fini;t+=dt){j.vis(rien,dt);if(h.et==='erre')fini=t;}dit(nom+', caché et silencieux : il cherche, puis renonce',!!fini&&j.evs.includes('perdu')&&!j.evs.includes('vu'),`après ${fini.toFixed(0)} s`);
}
console.log(rates?rates+' ÉCHECS':'TOUT EST BON');process.exit(rates?1:0);
