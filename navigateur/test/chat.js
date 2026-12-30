// Le chat noir : il court, attend aux coins, ne traverse rien, saute sur un vrai banc et s'y endort. Joueur qui marche, puis qui court.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,direction,col3,app3,inv3,mul3,ecart,dist,avance,tourne,asinK,forme`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;
for(let s=0;s<24;s++){const j=new g.Jeu(()=>{});j.sel=s+1;j.rg=s*911+3;j.lance(8);while(j.o.t!=='suis')j.suivant();const c=j.chat,M=j.M,k=M.k;let t=0,vm=0,am=0,assis=0,n=0,saut=0,p0=null,c0=null,va=0,mur=0,dor=0,cou=0,dm=0,ets='',nd=0;
  while(t<120&&!dor){// le joueur suit le chat par les rues
    let cible=[0,0,1];const p=g.col3(j.P,2),but=c.c?c.c:j.ici;if(but===j.ici)cible=g.col3(c.m||c.P,2);else{const pl=j.plan(but),q=pl.get(j.ici.cle);if(q&&q.e>=0){const e=q.e,ec=Math.abs(g.asinK(k,g.forme(M.axes[e],p)))*M.R,au=Math.abs(g.direction(k,M.P.rot[e],p));cible=ec<1.8&&au<1.6||g.dist(k,p,[0,0,1])*M.R<(j.obst(j.ici)?4.6:2)?g.col3(g.mul3(M.P.rot[e],g.avance(k,M.a*1.05)),2):[0,0,1];}}
    let d=g.direction(k,j.P,cible);if(j.obst(j.ici)){const dc=g.dist(k,p,[0,0,1])*M.R,w=g.direction(k,j.P,[0,0,1]);if(dc<3.6&&Math.abs(g.ecart(w-d))<1.1)d=w+(g.ecart(d-w)>=0?1.35:-1.35);}
    const pres=c.d<2.5;j.vis({avant:pres?0:Math.cos(d),cote:pres?0:Math.sin(d),tourne:Math.max(-.1,Math.min(.1,g.ecart(d))),court:s%2,action:0,leve:0},g.PAS);t+=g.PAS;
    if(!c.c)continue;const q=g.col3(c.P,2),et=c.et+(c.et==='banc'?':'+j.chatImage(c)[0]:'');if(et!==ets.split(' ').pop())ets+=' '+et;
    if(p0&&c0===c.c&&c.et!=='banc'){const v=g.dist(k,p0,q)*M.R/g.PAS;if(v>9.5)saut=Math.max(saut,v);vm=Math.max(vm,v);am=Math.max(am,Math.abs(v-va)/g.PAS);va=v;}p0=q;c0=c.c;if(c.et==='assis')assis+=g.PAS;dm=Math.max(dm,c.d);
    if(c.et!=='banc')for(const [a,b] of M.murs)mur=Math.max(mur,Math.min(g.asinK(k,g.forme(a,q)),g.asinK(k,g.forme(b,q)))*M.R);
    if(c.et==='banc'&&c.T>12.5)dor=1;}
  const d=j.decor(c.c),b=d.coins.findIndex(x=>x.b===j.banc.b);const ok=dor&&!saut&&d.coins[b].obj===0&&mur<=.01;if(!ok)ko++;
  if(!ok||s<4)console.log('graine',s,s%2?'court':'marche','fin à',t.toFixed(0)+'s','vmax',vm.toFixed(1),'assis',assis.toFixed(1)+'s','loin max',dm.toFixed(1),'saut',saut.toFixed(1),'dans un mur',mur.toFixed(2),ok?'':'ÉCHEC',ets.slice(0,260));}
console.log(ko?ko+' ÉCHECS':'24 trajets, TOUT EST BON');process.exit(ko?1:0);
