// Un joueur simulé plus humain que le robot des autres essais : il marche ou court vers son but, met .6 s à réagir,
// puis fuit hors de vue, au premier coin, tant que l'homme le poursuit.
module.exports=(g,D)=>{
function robot(j,n,gr){const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};const M=j.M,k=M.k,o=j.o;let cible=null,prox=1;const ici=j.ici;
 const vers=e=>{const p=g.col3(j.P,2),ec=Math.abs(g.asinK(k,g.forme(M.axes[e],p)))*M.R,au=Math.abs(g.direction(k,M.P.rot[e],p)),dc=g.dist(k,p,[0,0,1])*M.R;return (j.obst(ici)&&dc<4.6)||ec<(j.passages?1:1.8)&&(au<1.6||dc<2.4)?g.col3(g.mul3(M.P.rot[e],g.avance(k,M.a*1.05)),2):[0,0,1];};
 const chemin=(cle,pt)=>{let c=null;
  if(j.reseau&&j.passages){const h=j.homme;let r=j.prochain(cle,h&&h.c&&h.d<24&&h.c!==ici&&h.c.cle!==cle?h.c.cle:null);if(!r&&h&&h.c){let b=null,m=-1;for(let e=0;e<M.p;e++){const v=ici.vois[e];if(!v||!j.ouvert(ici,e,1)||v===h.c)continue;const d=g.dist(k,g.col3(v.rel,2),g.col3(h.c.rel,2))+(j.ouvert(ici,e)?0:.5);if(d>m){m=d;b=v;}}if(b)r={c:b,n:1};}if(!r)r=j.prochain(cle);if(r&&r.n)c=r.c;}
  else{const x=j.chem.get(cle);if(x&&x.n>0){c=x.c;let y=x;while(y.vers&&y.vers!==ici)y=j.chem.get(y.vers.cle);c=y.c;}else if(!x&&pt){let m=1e9;for(const v of ici.vois){if(!v)continue;const d=g.dist(k,g.col3(v.rel,2),pt);if(d<m){m=d;c=v;}}}}
  if(c)for(let e=0;e<M.p;e++)if(ici.vois[e]===c)return vers(e);return pt||[0,0,1];};
 if(o.t==='rien'){}
 else if(o.t==='tour'){const P=M.P;for(let i=0;i<M.p;i++)if(P.cleBloc(ici.a,i)===j.tour.b){const e=i;const v=ici.vois[e];cible=chemin(v.cle);}}
 else if(o.t==='quai'&&!j.quai.fin){const q=j.quai;cible=vers(j.versQuai(q.premier||(q.sec.an===null)!==!!o.inv));if(gr&&gr%3===2&&q.sec.t<.1&&j.al()<.12)q.triche=1;}
 else if(o.t==='longe'){const P=M.P;const b=j.but;if(b&&b.d<8)cible=b.pt;else for(let i=0;i<M.p;i++)if(P.cleBloc(ici.a,i)===j.longe.b)cible=chemin(ici.vois[i].cle);}
 else if(o.t==='plie'){E.action=1;return E;}
 else if(o.t==='deplie'){const q=j.depli;if(q.i<0)E.action=j.invite?1:0;else if(q.t>.4)E.combo=[q.l[q.i]];return E;}      // un joueur qui a bonne mémoire : un peu plus de deux signes par seconde
 else if(o.t==='rencontre'){if(j.double.vu>8&&j.double.vu<10)E.avant=1;return Object.assign(E,{action:j.invite?1:0});}
 else if(o.t==='suis'&&!j.chat.arrive){const c=j.chat;if(c.c&&c.d>4)cible=chemin(c.c.cle,g.col3(c.m,2));}
 else if(o.t==='tends'){if(j.t<9||!j.homme||!j.homme.c)return E;const h=j.homme;E.action=j.invite?1:0;return E;}
 else if(j.but&&j.but.pt){const b=j.but,cl=b.etre?b.etre.a.cle:b.cle;cible=chemin(cl,b.pt);if(cible===b.pt&&!j.ligneDroite({c:ici,m:g.mul3(j.P,[1,0,0,0,1,0,0,0,1]),__p:0,...{m:[1,0,b.pt[0],0,1,b.pt[1],0,0,b.pt[2]]}}))cible=[0,0,1];
   if(cible[0]===0&&cible[1]===0&&j.obst(ici)&&g.dist(k,g.col3(j.P,2),[0,0,1])*M.R<2.6)cible=b.pt;}
 if(cible){const p=g.col3(j.P,2);if(j.obst(ici)&&M.s*M.R<3){const dc=g.dist(k,p,[0,0,1])*M.R,cap=Math.atan2(cible[0],-cible[1]),a=Math.atan2(p[0],-p[1]),da=g.ecart(cap-a);if(dc<5.2&&Math.abs(da)>.25&&g.dist(k,cible,[0,0,1])*M.R>1){const an=a+Math.sign(da)*Math.min(.5,Math.abs(da)),r=3.25*M.U,z=g.Sk(k,r);cible=[z*Math.sin(an),-z*Math.cos(an),g.Ck(k,r)];}}   // allées étroites : longer la bouche de métro en cercle
   if(M.TB&&j.obst(ici)==='metro')cible=j.passage_(p,cible);let d=g.direction(k,j.P,cible);
   if(j.obst(ici)){const dc=g.dist(k,p,[0,0,1])*M.R,w=g.direction(k,j.P,[0,0,1]);if(dc<3.6&&Math.abs(g.ecart(w-d))<1.1)d=w+(g.ecart(d-w)>=0?1.35:-1.35);}
   E.tourne=Math.max(-.12,Math.min(.12,g.ecart(d)));E.avant=Math.cos(d);E.cote=Math.sin(d);const h=j.homme;E.court=!j.passages&&(!h||h.et==='suit'||h.d>40)||(j.passages&&h&&h.et==='suit')?1:0;}
 E.action=j.invite?1:0;return E;}
 const degage=(j,ca,p,q)=>D.call(j,ca,p,q);
 function fuite(j,m,E0){const h=j.homme,M=j.M,k=M.k,ici=j.ici,p=g.col3(j.P,2),E={avant:0,cote:0,tourne:0,court:1,action:0,leve:0};
  if(m.cle!==ici.cle){m.cle=ici.cle;let b=-1,bs=-1e9;const w=j.chem.get(h.c.cle);let dv=-1;if(w&&w.n>0){let y=w;while(y.vers&&y.vers!==ici)y=j.chem.get(y.vers.cle);for(let e=0;e<M.p;e++)if(ici.vois[e]===y.c)dv=e;}
   for(let e=0;e<M.p;e++){if(!j.ouvert(ici,e,1))continue;const v=j.voisin(ici,e),c=g.col3(v.rel,2),ph=g.app3(g.inv3(k,ici.rel),g.col3(h.m,2)),pc=g.app3(g.inv3(k,ici.rel),c);let s=g.dist(k,g.col3(h.m,2),c)*M.R*.5+(degage(j,ici,ph,pc)?0:16)-(e===dv?60:0)+(j.al2()*3);if(s>bs){bs=s;b=e;}}m.e=b;}
  if(m.e<0)return E0;const e=m.e,ec=Math.abs(g.asinK(k,g.forme(M.axes[e],p)))*M.R,au=Math.abs(g.direction(k,M.P.rot[e],p)),dc=g.dist(k,p,[0,0,1])*M.R;
  const but=(j.obst(ici)&&dc<4.6)||ec<(j.passages?1:1.8)&&(au<1.6||dc<2.4)?g.col3(g.mul3(M.P.rot[e],g.avance(k,M.a*1.05)),2):[0,0,1];let d=g.direction(k,j.P,but);
  if(j.obst(ici)){const w=g.direction(k,j.P,[0,0,1]);if(dc<3.6&&Math.abs(g.ecart(w-d))<1.1)d=w+(g.ecart(d-w)>=0?1.35:-1.35);}
  E.tourne=Math.max(-.12,Math.min(.12,g.ecart(d)));E.avant=Math.cos(d);E.cote=Math.sin(d);return E;}
 return (j,n,s,allure,m)=>{const h=j.homme;if(!j.al2){let r=s*991+7;j.al2=()=>{r=Math.imul(r,1103515245)+12345>>>0;return (r>>>8)/16777216;};}
  const E=robot(j,n,s);if(!allure)E.court=0;else if(!j.passages&&(E.avant||E.cote))E.court=1;const suit=h&&h.c&&!h.vient&&(h.et==='suit'||h.et==='fixe')&&(h.d<60);
  if(suit){const p=g.app3(g.inv3(j.M.k,j.ici.rel),g.col3(h.m,2));m.nv=degage(j,j.ici,g.col3(j.P,2),p)?0:(m.nv||0)+g.PAS*2;}
  if(suit&&m.nv<4)m.r=(m.r||0)+g.PAS*2;else{m.r=0;m.cle=null;}
  if(suit&&m.nv<4&&m.r>.6&&!j.quai&&!(j.but&&j.but.d<4&&h.d>9))return fuite(j,m,E);
  if(suit&&h.d<20)E.court=1;return E;};};
