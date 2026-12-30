// Audit visuel des quais : chaque anomalie comparée à la salle normale, vue par vue ; et les salles normales comparées entre elles.
[{n:'x',w:1280,h:720,ls:{langue:0,nuit:14,v:5,carte:0},f:async(p,ph,a)=>{const r=await p.evaluate(async()=>{const out=[],u=jeu;u.boucle=()=>{};const W=u.R.w,H=u.R.h,gl=u.R.gl;
 const photo=()=>{const S=scene(u.J,u.R,{fov:68,reflets:0,palette:1,lod:52,main:1,sobre:1});S.fondu=0;S.peur=0;S.halo=null;u.R.dessine(S);const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};
 const ecart=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4){if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>26)n++;}return 100*n/(W*H);};
 const vues={entree:[.8,0,0],avance:[.35,0,0],versPorte:[0,'ef',0],couloir:[-.3,'ef',0],plaque:[-.9,'ef',0],versRideau:[0,'tr',0],retour:[.25,'eb',0]},CHEMIN=['entree','avance','versPorte','couloir','plaque'];
 const pose=v=>{const J=u.J,M=J.M,k=M.k,q=J.quai,[d,o]=vues[v],E=M.P.rot[q.eb],p=M.p;if(!o)J.P=mul3(mul3(E,avance(k,M.a*d)),tourne(Math.PI));else{const nef=(q.eb+q.tour)%p,tr=(q.eb+p-q.tour)%p,e=o==='ef'?nef:o==='tr'?tr:q.eb;const c=d<0?mul3(M.P.rot[e],avance(k,-d*M.a)):mul3(E,avance(k,M.a*d));J.P=mul3(c,tourne(direction(k,c,col3(mul3(M.P.rot[e],avance(k,M.a)),2))));}J.regard=0;J.cielA=0;J.vit=J.lat=0;J.mv=0;J.va=0;};
 const sec=(an,t)=>{const J=u.J,q=J.quai;if(J.ici.cle!==q.cle)console.log('PAS DANS LA SECTION',J.nom,an);q.sec={an,v:['lettre','double','recul','immobile'].includes(an)?an:null,r:2,t:0};J.homme=null;q.dans=null;q.nx={};J.ouvre(q,J.ici);q.vs=q.sec.v?[J.passant(q)]:[];J.portesQuai();J.t=T0;if(an==='lampe'){let i=0;while(J.vacille(J.ici)!==0&&i++<200)J.t+=.05;T1=J.t;}else T1=T0;if(q.sec.v){pose('entree');for(let i=0;i<t*30;i++){J.vaQuai(1/30);}}J.t=T1;};
 let T0=100,T1=100;for(const [li,m] of [[7,'metro'],[7,'retour'],[14,'sousA'],[14,'sousB']]){u.prepare(li);u.a_commence();while(!(u.J.o.t==='quai'&&u.J.nom===m))u.J.suivant();const J=u.J,q=J.quai;J.message=null;J.fondu=0;
  for(let r=0;r<2;r++){J.anc=J.M.P.va(J.anc,J.versQuai(1));J.rayon();J.vaQuai(1/60);}q.n=3;if(u.neuf)u.charge();T0=J.t;
  // une salle dont la lampe est saine sert de référence
  const saine=()=>J.vacille(J.ici)===null;let g=0;while(!saine()&&g++<40){for(let r=0;r<2;r++){J.anc=J.M.P.va(J.anc,J.versQuai(1));J.rayon();J.vaQuai(1/60);}q.n=3;}
  sec(null);const ref={};for(const v in vues){pose(v);ref[v]=photo();}
  const B={};for(const v in vues){pose(v);B[v]=ecart(ref[v],photo());}out.push(m+' | bruit de fond '+JSON.stringify(B));
  const LS=new Set();for(const N of NUITS)for(const o of N.o)if(o.t==='quai'&&(o.m||N.m)===m)o.an.forEach(x=>LS.add(x));for(const an of LS){sec(an,2.4);const o=[];let mx=0;for(const v in vues){pose(v);const e=ecart(ref[v],photo());if(CHEMIN.includes(v))mx=Math.max(mx,e);o.push(v+' '+e.toFixed(2));}out.push((mx<(an==="affx3"?.1:.15)?'ÉCHEC trop discret : ':'')+m+' '+an.padEnd(9)+o.join('  '));}
  // salles normales : trente à la suite
  let pire={},vac=0;for(let i=0;i<30;i++){for(let r=0;r<2;r++){J.anc=J.M.P.va(J.anc,J.versQuai(1));J.rayon();J.vaQuai(1/60);}q.n=3;q.fin=0;sec(null);J.t=T0;const f=J.vacille(J.ici)!==null;if(f)vac++;for(const v of ['avance','versPorte']){pose(v);const e=ecart(ref[v],photo());const k=(f?'lampe malade ':'saine ')+v;pire[k]=Math.max(pire[k]||0,e);}}
  out.push(m+' | salles normales, pire écart : '+JSON.stringify(pire)+' lampes malades '+vac+'/30');}
 return out;});console.log(r.join('\n'));}}]
