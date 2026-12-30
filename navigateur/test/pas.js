// Un joueur automatique termine chaque nuit, avec plusieurs graines ; aucune image n'est dessinée.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,direction,col3,app3,inv3,mul3,ecart,dist,avance,tourne,asinK,forme,T`);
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
// Les pas de l'homme : distance réellement parcourue entre deux bruits de pas, par état et par vitesse.
for(const n of (process.argv[4]||'10,13,4').split(',').map(Number)){const A={};let dep=0,t=0,der=0,ps=[];const j=new g.Jeu((e,d)=>{if(e==='pasH')ps.push([t,dep,d.d]);if(e==='pris')ps=[];});
 for(let s=0;s<4;s++){j.lance(n);j.rg=s*7717+n;j.etape=-1;j.homme=null;j.suivant();t=0;let av=null;
 while(!j.fini&&t<300){const h0=j.homme,p0=h0&&h0.c&&h0.m?{c:h0.c.cle,p:g.col3(h0.P,2)}:null;j.vis(robot(j,n,s),g.PAS*2);t+=g.PAS*2;const h=j.homme;if(!h||!h.c||!h0||h!==h0||!p0)continue;
  if(p0.c===h.c.cle){const l=g.dist(j.M.k,p0.p,g.col3(h.P,2))*j.M.R;const k=h.et+(h.c===j.ici?' (même carrefour)':'');const a=A[k]=A[k]||{t:0,l:0,n:0,va:0};a.t+=g.PAS*2;a.l+=l;a.va+=h.va*g.PAS*2;if(ps.length)a.n+=ps.length;}ps=[];}}
 console.log('nuit',n+1);for(const k in A){const a=A[k];console.log('  ',k.padEnd(28),'temps',a.t.toFixed(0).padStart(4)+'s','vitesse réelle',(a.l/a.t).toFixed(2),'vitesse voulue',(a.va/a.t).toFixed(2),'pas/s',(a.n/a.t).toFixed(2),'m par pas',(a.l/a.n).toFixed(2));}}
