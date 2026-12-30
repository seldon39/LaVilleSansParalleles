// Un joueur automatique termine chaque nuit, avec plusieurs graines ; aucune image n'est dessinée.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,direction,col3,app3,inv3,mul3,ecart,dist,avance,tourne,asinK,forme,T,Sk,Ck`);
g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
const nb=+process.argv[2]||3,seul=process.argv[3]!==undefined?[+process.argv[3]]:null;let ech=0;
const M_=j=>j.M;function robot(j,n,gr){const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};const M=j.M,k=M.k,o=j.o;let cible=null,prox=1;const ici=j.ici;
 const vers=e=>{const p=g.col3(j.P,2),ec=Math.abs(g.asinK(k,g.forme(M.axes[e],p)))*M.R,au=Math.abs(g.direction(k,M.P.rot[e],p)),dc=g.dist(k,p,[0,0,1])*M.R;return (!j.passages&&j.obst(ici)&&dc<4.6)||ec<(j.passages?1:1.8)&&(au<1.6||dc<2.4)?g.col3(g.mul3(M.P.rot[e],g.avance(k,M.a*1.05)),2):[0,0,1];};
 const chemin=(cle,pt)=>{let c=null;
  if(j.reseau&&j.passages){const h=j.homme;let r=j.prochain(cle,h&&h.c&&h.d<24&&h.c!==ici&&h.c.cle!==cle?h.c.cle:null);if(!r&&h&&h.c){let b=null,m=-1;for(let e=0;e<M.p;e++){const v=ici.vois[e];if(!v||!j.ouvert(ici,e,1)||v===h.c)continue;const d=g.dist(k,g.col3(v.rel,2),g.col3(h.c.rel,2))+(j.ouvert(ici,e)?0:.5);if(d>m){m=d;b=v;}}if(b)r={c:b,n:1};}if(!r)r=j.prochain(cle);if(r&&r.n)c=r.c;}
  else{const x=j.chem.get(cle);if(x&&x.n>0){c=x.c;let y=x;while(y.vers&&y.vers!==ici)y=j.chem.get(y.vers.cle);c=y.c;}else if(!x&&pt){let m=1e9;for(const v of ici.vois){if(!v)continue;const d=g.dist(k,g.col3(v.rel,2),pt);if(d<m){m=d;c=v;}}}}
  if(c)for(let e=0;e<M.p;e++)if(ici.vois[e]===c)return vers(e);return pt||[0,0,1];};
 if(o.t==='tour'){const P=M.P;for(let i=0;i<M.p;i++)if(P.cleBloc(ici.a,i)===j.tour.b){const e=i;const v=ici.vois[e];cible=chemin(v.cle);}}
 else if(o.t==='longe'){const P=M.P;const b=j.but;if(b&&b.d<8)cible=b.pt;else for(let i=0;i<M.p;i++)if(P.cleBloc(ici.a,i)===j.longe.b)cible=chemin(ici.vois[i].cle);}
 else if(o.t==='rencontre'){if(j.double.vu>8&&j.double.vu<10)E.avant=1;return Object.assign(E,{action:j.invite?1:0});}
 else if(o.t==='suis'&&!j.chat.arrive){const c=j.chat;if(c.c&&c.d>4)cible=chemin(c.c.cle,g.col3(c.m,2));}
 else if(o.t==='tends'){if(j.t<9||!j.homme||!j.homme.c)return E;const h=j.homme;E.action=j.invite?1:0;return E;}
 else if(j.but&&j.but.pt){const b=j.but,cl=b.etre?b.etre.a.cle:b.cle;cible=chemin(cl,b.pt);if(cible===b.pt&&!j.ligneDroite({c:ici,m:g.mul3(j.P,[1,0,0,0,1,0,0,0,1]),__p:0,...{m:[1,0,b.pt[0],0,1,b.pt[1],0,0,b.pt[2]]}}))cible=[0,0,1];
   if(cible[0]===0&&cible[1]===0&&!j.passages&&j.obst(ici)&&g.dist(k,g.col3(j.P,2),[0,0,1])*M.R<2.6)cible=b.pt;}
 if(cible){const p=g.col3(j.P,2);if(M.TB&&j.obst(ici)==='metro')cible=j.passage_(p,cible);let d=g.direction(k,j.P,cible);
   if(!j.passages&&j.obst(ici)){const dc=g.dist(k,p,[0,0,1])*M.R,w=g.direction(k,j.P,[0,0,1]);if(dc<3.6&&Math.abs(g.ecart(w-d))<1.1)d=w+(g.ecart(d-w)>=0?1.35:-1.35);}
   E.tourne=Math.max(-.12,Math.min(.12,g.ecart(d)));E.avant=Math.cos(d);E.cote=Math.sin(d);const h=j.homme;E.court=!j.passages&&(!h||h.et==='suit'||h.d>40)||(j.passages&&h&&h.et==='suit')?1:0;}
 E.action=j.invite?1:0;return E;}
// Fréquence des rencontres avec l'homme : temps avant la première, nombre de poursuites, temps passé à portée de vue.
// « allure » : 1 = joueur qui court dès qu'il peut ; 0 = joueur qui marche et ne court que poursuivi.
const R=[];for(const allure of [0,1])for(let n=4;n<g.NUITS.length+8;n++){let vus=0,pris=0,T0=[],vue=0,tot=0,proche=0,ok=0,N=nb,actif=0;
 for(let s=0;s<nb;s++){let v=0;const j=new g.Jeu(e=>{if(e==='pris')pris++;if(e==='vu'){v++;if(v===1)T0.push(j.duree);}});j.cp=n-g.NUITS.length;j.lance(n<g.NUITS.length?n:'fin');if(process.env.SEL){j.sel=s+1+ +process.env.SEL;}if(s){j.rg=s*7717+n;j.etape=-1;j.homme=null;j.suivant();}
  let t=0;while(!j.fini&&t<600){const E=robot(j,n,s);if(!allure&&!(j.homme&&j.homme.et==='suit'))E.court=0;j.vis(E,g.PAS*2);t+=g.PAS*2;const h=j.homme;if(h&&!h.vient){actif+=g.PAS*2;if(h.c&&j.voit(h,60))vue+=g.PAS*2;if(h.c&&h.d<25)proche+=g.PAS*2;}}
  vus+=v;tot+=t;if(j.fini==='gagne')ok++;}
 if(actif)console.log(allure?'court ':'marche','nuit',String(n+1).padStart(2),(n<g.NUITS.length?g.NUITS[n].t[0]:'sans fin').padEnd(24),'durée',(tot/N).toFixed(0).padStart(4),'poursuites/partie',(vus/N).toFixed(1),'1re à',T0.length?(T0.reduce((a,b)=>a+b)/T0.length).toFixed(0)+'s':'—','parties sans rencontre',N-T0.length+'/'+N,'visible',(100*vue/actif).toFixed(0)+'%','pris/partie',(pris/N).toFixed(1),'gagnées',ok+'/'+N);}
