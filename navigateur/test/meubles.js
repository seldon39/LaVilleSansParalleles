// Les pièces de l'appartement : encombrement des meubles comparé au mur, et axe des portes toujours libre.
const g=require('./charge')(9,'Jeu,Monde,peintMurs,peintSols,col3,mul3,avance,droite,tourne,forme,asinK,dist,MEUBLES,PIECES,ABRI');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;
const j=new g.Jeu(()=>{});j.lance('libre',{nom:'appart'});const M=j.M,k=M.k,U=M.U;let ko=0,n=0;const dit=(c,t)=>{n++;if(!c){ko++;console.log('RATÉ',t);}};
for(const [nom,b] of Object.entries(g.MEUBLES))for(let r=0;r<M.p;r++)for(const c of [0,1]){const F=M.boite(r,c,...b),s=c?-1:1,W=g.mul3(M.P.rot[r],M.repMur(M.s,c,s)),u=M.panL/2,pt=(a,p)=>g.col3(g.mul3(W,g.mul3(g.avance(k,a*U),g.droite(k,s*p*U))),2),v=q=>F.map(f=>g.asinK(k,g.forme(f,q))/U);
  dit(v(pt(u,b[1]/2)).every(x=>x>0),nom+' : le milieu du meuble est dedans');dit(Math.abs(v(pt(u,0))[0]-b[1])<1e-6,nom+' : saillie');dit(Math.abs(v(pt(u-b[0],0))[1])<1e-6&&Math.abs(v(pt(u+b[0],0))[2])<1e-6,nom+' : flancs');
  dit(Math.min(...v([0,0,1]))<-g.ABRI,nom+' : le centre de la pièce est libre');
  for(let t=0;t<=20;t++)for(let e=0;e<M.p;e++)for(const x of [-.5,0,.5]){const p=g.col3(g.mul3(M.P.rot[e],g.mul3(g.avance(k,M.a*t/20),g.droite(k,x*U))),2);dit(Math.min(...v(p))<-g.ABRI,`${nom} : passage libre vers la porte ${e}`);}}
const T=[0,0,0];for(let i=0;i<300;i++){const c={cle:i*7919+13},l=j.meubles(c);T[j.piece(c)]++;dit(l.length===8&&[...l].sort().join()===[...g.PIECES[j.piece(c)]].sort().join(),'huit pans, rien de perdu');}
console.log(ko?`${ko} ratés sur ${n}`:`MEUBLES OK (${n} contrôles)`,'pièces sur 300 :',T.join(' '));
