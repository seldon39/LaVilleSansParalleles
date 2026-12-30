// Rien n'apparaît ni ne disparaît sous les yeux du joueur : au moment où la section suivante est préparée, où la précédente est oubliée, et où l'escalator de l'arrivée s'efface, l'image ne doit pas changer.
[{n:'x',w:1280,h:720,ls:{langue:0,nuit:14,v:5,carte:0},f:async(p,ph,a)=>{const r=await p.evaluate(async()=>{const out=[],u=jeu;u.boucle=()=>{};const W=u.R.w,H=u.R.h,gl=u.R.gl;
 const photo=()=>{const S=scene(u.J,u.R,{fov:68,reflets:0,palette:1,lod:52,main:1,sobre:1});S.fondu=0;S.peur=0;S.halo=null;u.R.dessine(S);const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};
 const ecart=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4){if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>26)n++;}return 100*n/(W*H);};
 for(const [li,m] of [[7,'metro'],[7,'retour'],[14,'sousA'],[14,'sousB']]){u.prepare(li);u.a_commence();while(!(u.J.o.t==='quai'&&u.J.nom===m))u.J.suivant();const J=u.J,q=J.quai,M=J.M,k=M.k,U=M.U;J.roule=null;J.message=null;J.fondu=0;if(u.neuf)u.charge();J.t=100;
  const saut=()=>{J.anc=M.P.va(J.anc,J.versQuai(1));J.rayon();J.vaQuai(1/60);},place=(e,l,x,a)=>{J.P=mul3(mul3(mul3(M.P.rot[e],avance(k,M.a-l*U)),droite(k,x*U)),tourne(a));J.regard=0;J.mv=0;J.va=0;},X=M.s/U-.45;
  const essai=(nom,e,l,avant,apres,dos)=>{let mx=0,ou='';for(const x of [-X,-X/2,0,X/2,X])for(const a of dos?[1.55,1.9,2.5,3.14,-2.5,-1.9,-1.55]:[-.9,-.45,0,.45,.9]){place(e,l,x,a);avant();const r=photo();apres();const d=ecart(r,photo());if(d>mx){mx=d;ou=x.toFixed(1)+' '+a;}}out.push((mx>.05?'ÉCHEC ':'')+m+' '+nom+' : écart '+mx.toFixed(2)+' % '+ou);};
  for(let r=0;r<4;r++)saut();q.fin=0;q.vs=[];q.anc=null;q.nx={};q.sec={an:null,v:null,r:0};q.n=2;J.ouvre(q,J.ici);J.portesQuai();const eb=J.bordDe(J.ici,q.kb),ef=J.bordDe(J.ici,q.kf),v=J.voisin(J.ici,ef),nu={nx:q.nx};
  // là où la section d'après se confond avec une salle voisine (petites sphères), elle n'est prête qu'au seuil : le seuil est alors le moment à contrôler
  for(const [d,c0,e] of [['B',v,ef],['A',J.voisin(J.ici,eb),eb]]){const t=J.voisin(c0,J.bordDe(c0,q[d].k1)).cle,tot=![q.cle,q.A.cle,q.B.cle].includes(t),s=J.prepare(d,c0),f=()=>{q.nx={};q.dans=null;J.portesQuai();},g=()=>{q.nx={[d]:s};if(!tot)q.dans=d;J.portesQuai();};q.vs=[];s.sec={an:null,v:null,r:0};
    essai('préparée '+(d==='A'?'derrière':'devant')+(tot?'':' (au seuil)'),e,tot?6.4:.05,f,g);f();
    if(d==='A'&&tot){const an={cle:s.cle,n:1,sec:s.sec,kb:s.kf,kf:s.kb,A:s.B,B:s.A};essai('oubliée',eb,6.5,()=>{q.anc=an;J.portesQuai();},()=>{q.anc=null;J.portesQuai();});}}
  const e3=3-eb-ef,R={cle:q.cle,k:J.cleBord(J.ici,e3)};essai('escalator',e3,8.1,()=>{q.entree=R;J.portesQuai();},()=>{q.entree=null;J.portesQuai();},1);
 }
 return out;});console.log(r.join('\n'));}}]