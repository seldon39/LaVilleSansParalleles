// Un joueur automatique termine chaque nuit, avec plusieurs graines ; aucune image n'est dessinée.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS,direction,col3,app3,inv3,mul3,ecart,dist,avance,tourne,asinK,forme,T,Sk,Ck,VOL`);
g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
const pilote=require('./pilote')(g);const nb=+process.argv[2]||3,seul=process.argv[3]!==undefined?[+process.argv[3]]:null;let ech=0;
const M_=j=>j.M;function robot(j,n,gr){const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0};const M=j.M,k=M.k,o=j.o;let cible=null,prox=1;const ici=j.ici;
 const vers=e=>{const p=g.col3(j.P,2),ec=Math.abs(g.asinK(k,g.forme(M.axes[e],p)))*M.R,au=Math.abs(g.direction(k,M.P.rot[e],p)),dc=g.dist(k,p,[0,0,1])*M.R;return (j.obst(ici)&&dc<4.6)||ec<(j.passages?1:1.8)&&(au<1.6||dc<2.4)?g.col3(g.mul3(M.P.rot[e],g.avance(k,M.a*1.05)),2):[0,0,1];};
 const chemin=(cle,pt)=>{let c=null;
  if(j.reseau&&j.passages){const h=j.homme;let r=j.prochain(cle,h&&h.c&&h.d<24&&h.c!==ici&&h.c.cle!==cle?h.c.cle:null);if(!r&&h&&h.c){let b=null,m=-1;for(let e=0;e<M.p;e++){const v=ici.vois[e];if(!v||!j.ouvert(ici,e,1)||v===h.c)continue;const d=g.dist(k,g.col3(v.rel,2),g.col3(h.c.rel,2))+(j.ouvert(ici,e)?0:.5);if(d>m){m=d;b=v;}}if(b)r={c:b,n:1};}if(!r)r=j.prochain(cle);if(r&&r.n)c=r.c;}
  else{const x=j.chem.get(cle);if(x&&x.n>0){c=x.c;let y=x;while(y.vers&&y.vers!==ici)y=j.chem.get(y.vers.cle);c=y.c;}else if(!x&&pt){let m=1e9;for(const v of ici.vois){if(!v)continue;const d=g.dist(k,g.col3(v.rel,2),pt);if(d<m){m=d;c=v;}}}}
  if(c)for(let e=0;e<M.p;e++)if(ici.vois[e]===c)return vers(e);return pt||[0,0,1];};
 if(o.t==='vol'&&j.vol&&j.vol.et!=='pied')return pilote(j);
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
   if((b.genre==='metro'||b.genre==='passeur'||b.genre==='nacelle')&&!j.obst(ici)&&b.d<30&&j.degage(ici,g.col3(j.P,2),b.pt))cible=b.pt;      // une bouche de métro au milieu d'un square : on coupe à travers
   if(cible[0]===0&&cible[1]===0&&j.obst(ici)&&g.dist(k,g.col3(j.P,2),[0,0,1])*M.R<2.6)cible=b.pt;}
 if(cible){const p=g.col3(j.P,2);if(j.obst(ici)&&M.s*M.R<3){const dc=g.dist(k,p,[0,0,1])*M.R,cap=Math.atan2(cible[0],-cible[1]),a=Math.atan2(p[0],-p[1]),da=g.ecart(cap-a);if(dc<5.2&&Math.abs(da)>.25&&g.dist(k,cible,[0,0,1])*M.R>1){const an=a+Math.sign(da)*Math.min(.5,Math.abs(da)),r=3.25*M.U,z=g.Sk(k,r);cible=[z*Math.sin(an),-z*Math.cos(an),g.Ck(k,r)];}}   // allées étroites : longer la bouche de métro en cercle
   if(j.place(ici))cible=j.passage_(p,cible);let d=g.direction(k,j.P,cible);
   if(j.obst(ici)){const dc=g.dist(k,p,[0,0,1])*M.R,w=g.direction(k,j.P,[0,0,1]);if(dc<3.6&&Math.abs(g.ecart(w-d))<1.1)d=w+(g.ecart(d-w)>=0?1.35:-1.35);}
   E.tourne=Math.max(-.12,Math.min(.12,g.ecart(d)));E.avant=Math.cos(d);E.cote=Math.sin(d);const h=j.homme;E.court=!j.passages&&(!h||h.et==='suit'||h.d>40)||(j.passages&&h&&h.et==='suit')?1:0;}
 E.action=j.invite?1:0;return E;}
for(let n=0;n<g.NUITS.length+8;n++){if(seul&&!seul.includes(n))continue;const st=[];for(let s=0;s<nb;s++){
  const log=[];const j=new g.Jeu((e,d)=>{if(e==='pris')log.push('pris');});j.cp=n-g.NUITS.length;if(n<g.NUITS.length)j.lance(n);else j.lance('fin');if(process.env.SEL){j.sel=s+1+ +process.env.SEL;}if(s){j.rg=s*7717+n;const o=j.etape;j.etape=-1;j.homme=null;j.suivant();}
  if(!process.env.JK)j.jokers=99;if(!process.env.JK)j.sansPiege=1;let t=0,err=null;if(process.env.V)setTimeout(()=>{},0);try{while((!j.fini||j.raison==='place'&&(j.releve(),1))&&t<900){const E=t<(+process.env.ATT||0)&&j.o.t==="entre"?{avant:0,cote:0,tourne:0,court:0,action:0,leve:0}:robot(j,n,s);if(process.env.MARCHE)E.court=0;j.vis(E,g.PAS*2);if(process.env.V&&Math.floor(t)%10===0&&Math.floor(t)!==j.zz){j.zz=Math.floor(t);console.log(j.zz,j.o.t,'n',j.ici.n,'c',(g.dist(M_(j).k,g.col3(j.P,2),[0,0,1])*j.M.R).toFixed(1),'but',j.but&&j.but.d.toFixed(1),j.longe&&j.longe.pages,j.message&&j.message.s);}t+=g.PAS*2;const p=g.col3(j.P,2);if(!isFinite(p[0]))throw new Error('NaN');}}catch(e){err=e;}
  if(j.fini!=='gagne'){ech++;console.log('nuit',n+1,'graine',s,j.fini||'BLOQUE',err?err.stack.split('\n').slice(0,3).join('|'):'',`étape ${j.etape} ${j.o&&j.o.t} but ${j.but&&j.but.genre} d=${j.but&&j.but.d} homme ${j.homme&&j.homme.d}`);}st.push(Math.round(t)+(log.length?'!'.repeat(log.length):''));}
 console.log('nuit',n+1,n<g.NUITS.length?g.NUITS[n].t[0]:'sans fin','durées',st.join(' '));}
console.log(ech?'ECHECS '+ech:'TOUT FINI');
