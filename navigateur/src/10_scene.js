// Compose, à partir de l'état du jeu, tout ce que le rendu doit dessiner.
// Des flaques les nuits de pluie seulement : elles montrent une seconde image de la rue, qu'il faut calculer.
// L'itinéraire vu de la rue : des flèches en tirets fins et translucides, un peu au-dessus du sol, l'une derrière l'autre jusqu'au prochain point. C'est un signe pour le joueur, pas un marquage de la chaussée.
// Ils gardent la même finesse à l'écran, de près comme de loin ; une onde plus claire les parcourt vers lui.
function ligneTrajet(J,R){
  const M=J.M,k=M.k,U=M.U,pj=col3(J.P,2),B=new Maille(M),l=R.tm.n.blanc,pts=J.trajet.map(o=>J.point(o)),loin=60*U,H=.2,C=M.style==='envers'?[255,232,170]:[150,206,255];
  const trait=(m,d,fin)=>{const q=mul3(m,avance(k,d)),a=col3(m,2),b=col3(q,2),bord=(x,p,m)=>{const w=Math.max(fin,.0021*dist(k,pj,p)/U)*U,h=((J.hauteurDe(p)||0)+H)*U;return leve(k,col3(mul3(m,droite(k,x*w)),2),h);};B.quad([bord(-1,a,m),bord(1,a,m),bord(1,b,q),bord(-1,b,q)],hautVec(k,a,0),[[0,0],[1,0],[1,1],[0,1]]);};
  let s=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(!a||!b)continue;const d=dist(k,a,b);if(d<1e-6)continue;const m=vise(k,a,b),pas=.9*U,N=6,bout=Math.max(d*.5,d-1.1*U);
    // compté depuis le point : une pointe, cinq tirets, une pointe… Au loin, un tiret trop court pour l'écran s'allonge.
    if(k>=0||dist(k,pj,a)<loin+d)for(let n=0,t=bout;t>.7*U;t-=pas,n++){const q=mul3(m,avance(k,t)),r=dist(k,pj,col3(q,2))/U;if(r*U>loin||n%N===1)continue;const o=Math.pow(.5+.5*Math.cos(((s+t)/U-J.t*6)*2*Math.PI/16),8);B.mat(l,K_FEU,C.map(v=>Math.min(255,v*.85+100*o)|0));
      if(n%N===0)for(const g of [-1,1])trait(mul3(q,tourne(Math.PI+g*.5)),.62*U,.024);else trait(q,Math.min(d-t,Math.max(.45,.0032*r*r)*U),.02);}
    s+=d;}
  // le point : un petit disque plein, du même bleu
  B.mat(l,K_FEU,C);for(let i=1;i<pts.length;i++){const p=pts[i];if(!p||dist(k,pj,p)>loin)continue;const m=repere(k,p),N=12,r=Math.max(.17,.006*dist(k,pj,p)/U),h=((J.hauteurDe(p)||0)+H)*U,c=(q,a)=>leve(k,col3(mul3(mul3(m,tourne(a*2*Math.PI/N)),avance(k,q*U)),2),h);for(let a=0;a<N;a++)B.quad([c(0,a),c(r,a),c(r,a+1),c(0,a+1)],hautVec(k,p,0),[[0,0],[1,0],[1,1],[0,1]]);}
  return B.n?{maille:B,m:I3(),sansReflet:1,lignes:1,voile:.62}:null;}
function scene(J,R,opt){
  const M=J.M,k=M.k,U=M.U,C=M.style==='couloirs',l=R.tm.n.blanc,S={P:J.P,vis:J.V||[],oeil:1.62+(J.marcheH||0)+Math.abs(Math.sin(J.mv))*.035*Math.min(1,J.va/3)+(J.ballon||0),regard:J.regard,cielA:J.cielA,t:J.t,fov:opt.fov||68,noir:J.noir,fenetres:M.jour?.03:M.neige?.5:.45,
    mouille:M.TB&&M.pluie?[1,.08,.95]:[0,0,0],pluie:M.pluie,reflets:opt.reflets,palette:opt.palette,ombres:opt.ombres??3,lueurs:opt.lueurs??1,lod:opt.lod*U,vitrines:Math.min(opt.lod,opt.vitrines||30)*U,langue:J.langue?1:0,      // en deçà, les boutiques sont de vraies pièces
    main:M.jour?[0,0,0,1]:C?[.55,.5,.36,7]:M.style==='envers'?[.35,.4,.6,8]:[.92,.68,.42,10],feux:[],poses:[],dyn:[],portee:J.ballon>1?Math.max(M.portee*2.2,900):0,peur:0,fondu:Math.min(1,J.fondu||0),fonduC:M.brume.map(v=>v*.35)};
  if(R.w&&R.h){const a=R.w/R.h;J.champ=Math.atan(Math.tan((opt.fov||68)*Math.PI/360)*(a<1?Math.min(1.35,1/Math.sqrt(a)):1)*a);}      // ce que l'image montre à gauche et à droite : l'homme-lettre s'en sert
  if(J.rallume!=null&&J.t-J.rallume>.5)S.noir=false;                    // les quatre réverbères rallumés, la lumière gagne toute la ville, de proche en proche
  S.lampe=c=>M.jour?0:J.noir?(J.allumes.has(c.cle)||J.rallume!=null&&c.dv*M.R<(J.t-J.rallume)*34?1:0):J.rare&&J.rare.off&&J.rare.g==='lampe'&&J.rare.cle===c.cle?.03:(v=>v===0?.1:C?.95:1)(J.vacille(c));
  {const n=opt.doux?0:J.panne();if(n){const l=S.lampe;S.lampe=c=>l(c)*(1-n);if(C){S.fondu=Math.max(S.fondu,n*.94);S.fonduC=[0,0,0];}}}
  if(C&&J.atria()){const fa=new Set();S.vide=(c,j)=>J.vide(c,j);for(const c of S.vis)for(let j=0;j<M.p;j++)if(J.vide(c,j)){const m=mul3(c.rel,M.P.rot[j]),b=M.P.cleBloc(c.a,j),g=J.garni(c,j);for(const lot of ['dalle','tapis',g===2?'plante':'fauteuil'+g])S.poses.push({lot,m,on:1});if(!fa.has(b)){fa.add(b);S.poses.push({lot:'tbasse',m,on:1});S.feux.push({p:app3(m,M.V0),h:3.7,c:[2.6,2.3,1.35],r:11,ombre:6.5});}}}      // l'atrium : ses meubles, et la lumière de sa dalle
  const bouche=(m,sq)=>{if(sq)for(const lot of ['bouche','portique','sqm'])S.poses.push({lot,m,on:1,nuit:lot==='sqm',t:lot==='sqm'?[1,1,1,.3]:undefined});      // les dalles du milieu : la lumière des dalles voisines, et celle des deux lampes
    const s=R.plaque(J.T('metroE'),3);S.poses.push({lot:'enseigneM',m,t:[s.x,s.y,0,.5],on:1});const de=(z,x=0)=>col3(mul3(m,mul3(avance(k,z*U),droite(k,x*U))),2);S.feux.push({p:de(-TREMIE.l*(M.jour?1.25:.8)),h:M.jour?-1.5:-.75,c:M.jour?[1.25,1.02,.66]:[3.1,2.45,1.5],r:M.jour?5.5:6.5});
    if(!M.jour){S.feux.push({p:de(TREMIE.l+.5),h:1.1,c:[2.6,2,1.2],r:4.6});(S.halos||(S.halos=[])).push({p:de(-TREMIE.l+.1),h:-.1,c:[.34,.25,.13],r:1.5},{p:de(TREMIE.l-.4),h:.1,c:[.17,.125,.06],r:2.1});      // la nuit, le métro est plus clair que la place : sa lumière monte de l'escalier et déborde devant les marches
      for(const g of [-1,1])S.feux.push({p:col3(mul3(m,mul3(avance(k,TREMIE.l*U),droite(k,g*1.1*U))),2),h:3.2,c:[4.2,2.05,.66],r:8,reflet:1,ombre:1});(S.halos||(S.halos=[])).push(...[-1,1].map(g=>({p:col3(mul3(m,mul3(avance(k,TREMIE.l*U),droite(k,g*1.1*U))),2),h:3.4,c:[.5,.26,.09],r:1})));}};
  if(!C&&M.square()&&J.sqB){const fa=new Set();S.vide=(c,j)=>J.vide(c,j);S.banc=(c,j)=>J.milieu(M.P.cleBloc(c.a,j))==='kiosque';for(const c of S.vis)if(c.dv<110*U||k>0)for(let j=0;j<M.p;j++)if(J.vide(c,j)){const b=M.P.cleBloc(c.a,j);if(fa.has(b)||J.sqB.has(b))continue;fa.add(b);const mi=J.milieu(b),[c1,j1]=J.repereSq(c,j),m=mul3(c1.rel,M.P.rot[j1]),F=mul3(m,vise(k,M.V0,col3(avance(k,M.a),2))),nu=M.jour||J.noir&&J.rallume==null;if(mi==='metro'){bouche(F,1);continue;}if(mi!=='vide')S.poses.push({lot:mi==='kiosque'?mi:'horlogeS',m:mi==='kiosque'?m:F});S.poses.push({lot:'sqk',m,t:[.9,.9,.93,.3]});
      if(mi==='horloge'){const h=J.i==='libre'?Date.now()/6e4:(M.style==='envers'?-1:1)*J.t/6+130;S.dyn.push({maille:S.aig||(S.aig=pAiguilles(M,l,{cadran:R.D.cadranS},(h/60)*Math.PI/6,(h%60)*Math.PI/30)),m:F,sansReflet:1});}
      if(!nu&&mi!=='vide')S.feux.push({p:app3(m,M.V0),h:mi==='kiosque'?3:4.9,c:mi==='kiosque'?[1.15,.8,.42]:[.75,.68,.5],r:mi==='kiosque'?13:15,reflet:.7,ombre:mi==='kiosque'?9:0});}}      // au milieu d'un square : le kiosque ou l'horloge (qui tourne à l'envers dans l'envers), et sa lumière
  if(J.sombre)S.fonduC=[0,0,0];S.decor=c=>J.decor(c);
  const ap=M.habit==='appart',Q=J.quai;if(ap)S.type=c=>J.piece(c)||'';S.ferme=(c,e)=>{if(!J.passages&&!ap)return null;if(Q&&['verte','entree'].includes(J.passages.get(J.cleBord(c,e))))return J.escalDe(c,e)?'escal':null;const v=c.vois&&c.vois[e];if(v&&v!==c&&c!==J.ici&&S.vis.includes(v)&&(v===J.ici||v.dv<c.dv||v.dv===c.dv&&v.cle<c.cle))return null;   // une porte appartient à deux salles : on la dessine depuis la plus proche
    if(!J.passages)return 'cadre';const t=J.passages.get(J.cleBord(c,e));return t==='libre'?(ap?'cadre':null):t==='sas'?null:Q&&!t&&(s=>s?{porte:'jaune2',avis:'nue'}[s.sec.an]:null)(J.secDe(c))||t||'close';};      // la feuille n'est jamais arrachée que dans une section : les grilles des sas gardent la leur
  if(Q){const l=S.vis=[J.ici];for(let i=0,n=1;i<n;i++)for(let e=0;e<M.p;e++)if(J.passages.get(J.cleBord(l[i],e))==='sas'){const v=J.voisin(l[i],e);if(!l.includes(v)){l.push(v);if(i===0)n++;}}for(const v of l)v.dv=dist(k,col3(J.P,2),col3(v.rel,2));}      // les quais : la salle où l'on est, et deux coudes de chaque côté
  const o=col3(J.H,2);S.lune=k<=0&&!C&&!M.neige&&!M.pluie&&!M.jour;const dl=dist(k,col3(J.P,2),o)*M.R;S.luneA=direction(k,J.P,o);S.luneH=.36+.5*Math.exp(-dl/26);S.clarte=J.nom==='ville'||J.sousLune&&J.sousLune()?1.6:0;
  const maison=J.vus_.carte.get(J.cles.maison);
  if(maison&&!C&&!M.gare&&S.vis.includes(maison)){const f=M.P.calage(J.home.a,maison.a),m=mul3(maison.rel,M.P.rot[f]),s=R.plaque(J.langue?'POST OFFICE':'POSTE',1),ja=M.style==='jardin';S.poses.push({lot:'poste',m,t:[s.x,s.y,0,.5],on:1});if(!ja){const d0=S.decor;S.decor=c=>{const d=d0(c);return c.cle!==maison.cle?d:{...d,coins:d.coins.map((q,i)=>i===f%M.p?{...q,s:4,obj:-1}:q)};};}
    if(!M.jour)S.feux.push({p:col3(mul3(m,J.devant(0,0,ja?1.3:1.1)),2),h:ja?3.3:2.75,c:ja?[2.1,.13,.07]:[2.4,.18,.1],r:9,reflet:ja?0:.8,ombre:ja?0:1});
    if(!M.jour)(S.halos||(S.halos=[])).push(...ja?[{p:col3(mul3(m,J.devant(0,0,1)),2),h:2.64,c:[.85,.07,.04],r:1.5}]:[-1,1].map(g=>({p:col3(mul3(m,J.devant(0,0,.55,J.D.porteU+g*J.D.lm*26.5/64)),2),h:2.46,c:[.8,.065,.035],r:1.25})));
    }
  for(const g of C?[]:J.metros||[]){const met=J.vus_.carte.get(g.cle),R0=met&&J.rel(g);if(!R0||!S.vis.includes(met))continue;bouche(g.F?mul3(R0,g.F):met.rel,!!g.F);}
  if(C&&M.habit)habille(J,R,S);
  // plaques de rue
  if(!C&&M.style!=='jardin')for(const c of S.vis){if(c.dv>34*U)break;for(let j=0;j<M.p;j++)for(let i=0;i<2;i++){if(S.vide&&S.vide(c,j))continue;const s=R.plaque(J.plaqueRue(c.a,(j+i)%M.p));S.poses.push({lot:'plaque'+i,m:mul3(c.rel,M.P.rot[j]),t:[s.x,s.y,0,.5]});}}
  const img=(m,nom,f,o)=>{const p=col3(m,2),h=C?0:J.hauteurDe(p);if(h)o={...o,sol:h};if(!o||!o.y)S.dyn.push({maille:ombreDe(M,nom[0]==='h'?.42:nom[0]==='f'?.36:.24,h),m:vise(k,p,col3(J.P,2)),sansReflet:1,lignes:1});S.dyn.push({maille:imageDe(M,nom,f,o),m:vise(k,p,col3(J.P,2)),sprite:1,t:o&&o.rouge?[2,1,1,.5]:undefined});},pas=o=>o.va>.25?Math.floor(o.ph/Math.PI*4)&7:0;
  const perso=(o,nom,m)=>{const [v,mi]=vueDe(M,J.P,m);img(m,nom+'_'+v,pas(o),{miroir:mi,rouge:o.rouge});};
  if(Q)for(const v of Q.vs)if(v.m){const iv=Q.o.inv,n=v.g==='lettre'?(iv?'facteur':'valise'):iv?'homme':'voyageur',t=v.g==='recul'?tourne(Math.PI):null;v.rouge=iv&&v.g==='lettre'?1:0;perso(v,n,t?mul3(v.m,t):v.m);if(v.m2)perso(v,n,v.m2);}
  if(Q)for(const c of S.vis){const s=J.secDe(c);if(s&&s.sec.an==='chat')img(mul3(c.rel,avance(k,.1*U)),'chat_assis',Math.min(7,Math.floor((J.t%3.4)*5)));}
  if(J.homme&&J.homme.c){const h=J.homme;perso(h,h.rouge?'facteur':h.valise?'valise':'homme',h.m);S.feux.push({p:col3(h.m,2),h:2.2,c:[.5,.46,.36],r:5});if(h.et==='suit')S.peur=Math.max(0,1-h.d/30);else S.peur=Math.max(0,.35-h.d/50);
    // une lueur rouge du côté d'où il vient, qui bat à chacun de ses pas (les LED de la console) : toujours dans les couloirs, en ville quand il te cherche
    if((C||h.et!=='erre')&&!(h.att>0)&&!h.vient&&!h.offert){const a=direction(k,J.P,col3(h.m,2)),x=Math.max(0,1-h.d/25),b=h.et==='fixe'?1:h.et==='ecoute'&&h.t>0?.55:Math.exp(-(J.t-(h.tp??-9))*4.5);S.halo=[Math.sin(a),Math.cos(a),Math.min(1,1.3*Math.pow(x,1.15))*(.38+.62*b)*(h.et==='erre'?.75:1)*(Math.abs(a)<.5&&J.voit(h,30)?.6:1)];}}
  if(C&&J.piste&&J.piste.z>0&&J.nom==='couloirs'){const q=J.piste;S.piste=[Math.sin(q.a),Math.cos(q.a),q.z*.78];}      // perdu depuis longtemps : la lueur bleue, fixe, du côté de l'objectif
  if(J.guide&&J.guide.c){const g=J.guide;if(g.genre==='double'&&g.d<4.5)img(g.m,'facteur_tend',0);else perso(g,g.genre==='passeur'?'voyageur':'facteur',g.m);}
  if(J.attend&&J.attend.c)img(J.attend.m,'homme_face',0);
  // le double marche devant soi, de dos, du même pas ; quand on s'arrête assez longtemps, il se retourne : de profil, puis de face
  if(J.double&&J.double.et!=='vient'&&J.double.m){const D=J.double,t=D.et==='tourne'?D.t:9;img(D.m,t>1.25?'facteur_dos':t>1.05?'facteur_profil':'facteur_face',D.et==='miroir'&&J.va>.2?Math.floor(J.mv/Math.PI*4)&7:0);}
  if(J.rare&&J.rare.m)img(J.rare.m,'chat_assis',Math.min(7,Math.floor((J.t%3.4)*5)));
  if(J.chat&&J.chat.c&&J.chat.m){const c=J.chat;S.feux.push({p:col3(c.m,2),h:.5+(c.y||0),c:[2.2,1.6,.6],r:5.5});   // le grelot du chat éclaire un peu le sol sous lui
    const [n,f,g]=J.chatImage(c);
    if(c.et==='banc'){let nom=n,i=f,mi=0;const [v,s]=vueDe(M,J.P,c.m);if(n==='saut'){nom=v==='profil'?'saut':'sautdos';mi=s;}if(n==='tour'){nom=['dos','profil','face','profil'][f];mi=f===3?1:0;i=Math.floor(g*8)&7;}
      const F=mul3(c.m,tourne(Math.PI)),a=Math.max(-.6,Math.min(.6,direction(k,F,col3(J.P,2))));   // sur le banc, l'image ne pivote pas au point de traverser le dossier
      if(c.y<.42)S.dyn.push({maille:ombreDe(M,.24,TROT),m:vise(k,col3(c.m,2),col3(J.P,2)),sansReflet:1,lignes:1});
      S.dyn.push({maille:imageDe(M,'chat_'+nom,i,{sol:TROT,y:c.y,miroir:mi,pied:.03}),m:mul3(F,tourne(a)),sprite:1});}
    else if(n==='galop'||n==='trot'||n==='pas'){const [v,s]=vueDe(M,J.P,c.m);img(c.m,'chat_'+(n==='galop'?{profil:'galop',dos:'galopdos',face:'galopface'}[v]:n==='trot'&&v==='profil'?'trot':v),f,{miroir:s});}
    else img(c.m,'chat_'+n,f);}
  for(const b of J.buts||[]){const m=J.rel(b.etre||b);if(!m||b.etre)continue;const c=J.vus_.carte.get(b.cle);
    if(b.genre==='jaune'||b.genre==='passage'){S.poses.push({lot:'jaune',m:mul3(m,M.P.rot[b.j]),on:1});S.feux.unshift({p:app3(m,col3(J.devant(b.j,0,1.5),2)),h:2.7,c:[5,3.5,.65],r:13,reflet:1.3});}      // la lanterne au-dessus de la porte : devant le mur, pour qu'elle éclaire la porte, le trottoir et la façade
    else if(['table','metro','nacelle','balise'].includes(b.genre)){}
    else if(b.genre!=='poste'&&b.genre!=='verte'&&b.genre!=='lampe'&&b.genre!=='passeur'&&c){const p=app3(m,b.p);img(repere(k,p),b.genre==='page'?'page':'lettre',Math.floor(J.t*7)&7,{y:(b.table?.7:1.2)+Math.sin(J.t*2.2)*(b.table?.03:.07),pied:0});S.feux.push({p,h:1.4,c:[.6,.5,.3],r:5});}
    if(b.genre==='verte'&&!Q)S.feux.push({p:app3(m,b.p),h:2.2,c:[.25,1,.5],r:6,reflet:.5});}
  if(J.table&&C){const m=J.rel(J.table);if(m){S.poses.push({lot:'table',m,on:1});img(repere(k,col3(m,2)),'lettre',J.posee?0:Math.floor(J.t*7)&7,{y:J.posee?.98:1.3+Math.sin(J.t*2.2)*.06,pied:0,e:J.posee?.009:.0125});S.feux.push({p:col3(m,2),h:1.5,c:[.7,.52,.3],r:5});}}
  if(J.jaune&&J.o&&J.etape>0&&!C){const m=J.rel(J.jaune);if(m)S.poses.push({lot:'jaune',m:mul3(m,M.P.rot[J.jaune.j]),on:1});}
  for(const d of J.dessins||[])S.dyn.push(d);
  if(!C&&J.trajet&&J.trajet.length>1){const m=ligneTrajet(J,R);if(m)S.dyn.push(m);}
  if(J.vol||J.nacelle){R.doux=opt.doux;sceneVol(J,R,S);}
  S.feux=S.feux.map(f=>({...f,d:dist(k,col3(J.P,2),f.p)})).sort((a,b)=>a.d-b.d).slice(0,6);
  // particules : pluie, neige, feuilles, poussière
  if(!opt.sobre&&(M.pluie||M.neige||M.feuilles||C||M.style==='jardin')&&(!(J.ballon>1)||J.vol&&M.pluie&&J.vol.et!=='vide')){const fine=J.vol||J.nacelle,y0=J.ballon>1?S.oeil-3.4:0,p=new Pantin(M,K_FEU,l),or=J.vol&&J.vol.et==='tempete'?Math.min(1,J.vol.tt/8):0,n=M.pluie?fine?70+230*or|0:150:M.neige?120:C&&!M.habit?46:26,V=C&&!M.habit?4.6:9;for(let i=0;i<n;i++){const a=alea(i,1),b=alea(i,2),c=alea(i,3),v=M.pluie?9:M.neige?.8:C?.05:.6;const X=((a*V*2+(M.pluie?0:Math.sin(J.t*.5+i)*.8)-(J.px||0))%(V*2)+V*2)%(V*2)-V,Z=((b*V*2-(J.pz||0))%(V*2)+V*2)%(V*2)-V,y=C?.4+c*2.2:((c*6-J.t*v)%6+6)%6;if(Math.hypot(X,Z)<(J.ballon>1?2.6:.8))continue;const s=M.pluie?.006:M.neige?.022:M.feuilles?.035:C&&!M.habit?.007+.006*b:.008,h=M.pluie?fine?.26+.6*or:.42:s*2;const r=-Math.atan2(X,Z);p.pose(0,-r,M.feuilles?J.t+i:0,[X,y+y0,Z]);p.quad([[-s,0,0],[s,0,0],[s,h,0],[-s,h,0]],[0,0,1],M.pluie?[120,136,170]:M.neige?[250,250,255]:C?(M.habit?[220,200,120]:[250,240,196]):[214,150,50]);}
    S.dyn.push({maille:p.B,m:mul3(J.P,tourne(-J.cielA)),sansReflet:1});}
  return S;}
// Ce qui distingue une salle d'une autre : affiches, panneaux et anomalies des quais ; tableaux et meubles de l'appartement
function habille(J,R,S){
  const M=J.M,k=M.k,U=M.U,Q=J.quai;
  if(M.habit==='appart'){
    // des lampadaires dans deux pièces sur trois ; les trois plus proches éclairent vraiment, et seulement leur pièce
    S.piece=new Map();S.feuxP=0;for(const c of S.vis){const h=hache(c.cle,63);if(h%3===0)continue;const m=mul3(c.rel,M.P.rot[(h>>>4)%M.p]),d=c.dv*M.R,f=Math.min(1,(17-d)/5);let ly=0;if(f>0&&S.feuxP<4&&S.feux.length===S.feuxP){const W=M.repMur(M.s,0,1);S.feux.push({p:col3(mul3(m,mul3(mul3(W,avance(k,.5*U)),droite(k,.5*U))),2),h:1.42,c:[3.4*f,2.05*f,.95*f],r:5.2,ombre:1,piece:c});S.piece.set(c,ly=++S.feuxP);}S.poses.push({lot:'lampad',m,on:1,ly});}
    for(const c of S.vis){const ly=S.piece.get(c)||0,n=J.pied&&J.pied.has(c.cle)?J.pied.get(c.cle):hache(c.cle,7)%4,t=J.piece(c),l=J.meubles(c);for(let j=0;j<M.p;j++)for(let i=0;i<2;i++){const m=mul3(c.rel,M.P.rot[j]);for(const o of l[j*2+i].split('+'))S.poses.push({lot:(o==='por'?'por'+Math.min(3,n):o==='bib'&&c.dv*M.R>9?'bibp':o==='fen'?(J.posee?'fen':'fenj'):o==='trace'?'trace'+t:o)+'_'+i,m,on:1,ly,t:o==='trace'?[1.24,1.21,1.15,.3]:undefined});}}return;}
  const L=J.langue;
  for(const c of S.vis){const q=Q?J.secDe(c):null,rel=c.rel,n0=S.poses.length,fin=()=>{for(let i=n0;i<S.poses.length;i++)S.poses[i].qc=c;};
    if(Q&&!q){const s=J.sasDe(c);if(s){const e=3-J.bordDe(c,s.k0)-J.bordDe(c,s.k1);['sasA','sasC','sasB'].forEach((n,i)=>S.poses.push({lot:n,m:mul3(rel,M.P.rot[(e+i)%3]),on:1}));
      // une plaque émaillée, sur le mur, passé la dernière affiche : la direction à suivre
      const f=s.fl,b=J.bordDe(c,f.k),g=R.plaque(J.T(f.av?Q.o.vers||'dirA':Q.o.de||'dirV'),f.i?6:5,M.encre);S.poses.push({lot:'email_'+f.i,m:mul3(rel,M.P.rot[f.i?(b+2)%3:b]),t:[g.x,g.y,0,.5],on:1});}fin();continue;}
    const rep=Q?-1:J.repos(c);if(rep>=0){['sasA','sasC','sasB'].forEach((n,i)=>S.poses.push({lot:n,m:mul3(rel,M.P.rot[(rep+i)%3]),on:1}));const g=R.plaque(J.T(hache(c.cle,93)%2?'dirA':'dirV'),5,M.encre);S.poses.push({lot:'email_0',m:mul3(rel,M.P.rot[(rep+1)%3]),t:[g.x,g.y,0,.5],on:1});fin();continue;}
    const an=q?q.sec.an:null,eb=q?J.bordDe(c,q.kb):0,ef=q?J.bordDe(c,q.kf):0;
    for(let j=0;j<M.p;j++)for(let i=0;i<2;i++){let s=((j-eb+M.p)%M.p)*2+i,v='';if(an==='tous')s=q.sec.r;if(an===`affx${s}`)v='x';if(an==='vide')continue;S.poses.push({lot:`aff${v}${s}_${i}`,m:mul3(rel,M.P.rot[j]),on:1,sc:c});}
    if(!q){if(M.p===3){const s=R.plaque(L?'EXIT':'SORTIE',2,M.encre);S.poses.push({lot:'panneau',m:rel,t:[s.x,s.y,0,.5],on:1});}fin();continue;}const o=Q.o;
    for(let e=0;e<M.p;e++){const t=J.passages.get(J.cleBord(c,e));if(!J.escalDe(c,e))continue;const m=mul3(rel,M.P.rot[e]);for(const [t,h,p,r] of [[ESC.T-1,2.4,10,9],[ESC.T-4.6,2.6,3.4,6]])S.feux.push({p:col3(mul3(m,avance(k,M.a+t*U)),2),h:montee(t)+h,c:[p,p*.97,p*.88],r});S.dyn.push({maille:J.D.marches(J.t),m,l:[1,7,99,0],sansReflet:1});if(t==='verte'){const s=R.plaque(L?'EXIT':'SORTIE',2,M.encre);S.poses.push({lot:'escalP',m,t:[s.x,s.y,0,.5],on:1});}}
    const s=R.plaque(o.calme?(L?'EXIT':'SORTIE'):an==='signe'?(L?'EXIT ∞':'SORTIE ∞'):`${L?'EXIT':'SORTIE'} ${q.n}`,2,M.encre);S.poses.push({lot:'panneau',m:rel,t:[s.x,s.y,0,.5],on:1});
    if(an==='porte')S.feux.push({p:col3(mul3(rel,mul3(M.P.rot[3-eb-ef],avance(k,M.a-1.3*U))),2),h:2.3,c:[1.5,1.15,.4],r:6});fin();}
  // les anomalies de lumière : ce que devient l'éclairage de la section ; le rendu les fond dans les sas voisins
  if(Q){S.zones=[];S.lampe=()=>.95;for(const c of S.vis){const q=J.secDe(c),a=q&&q.sec.an,z=a==='noir'||a==='lampe'&&J.vacille(c)===0?[.1,.1,.1]:a==='rouge'?[.80,.31,.26]:a==='teinte'?[1,.72,.74]:null;if(a==='rouge'){const A=M.a/U,n=M.s/U*.516,h=HM+voute(.516)-.2;for(let e=0;e<M.p;e++)for(const g of [-1,1])for(let t=2.4;t<A;t+=.95)(S.halos||(S.halos=[])).push({p:col3(mul3(c.rel,mul3(M.P.rot[e],mul3(avance(k,t*U),droite(k,g*n*U)))),2),h,c:[.30,.05,.045],r:1.05});}      // chaque tube rouge a son halo
      if(z&&S.zones.length<3)S.zones.push({p:col3(c.rel,2),c:z,l:[q.cle,q.A.cle,q.B.cle]});}
    S.masque=c=>S.zones.reduce((m,z,i)=>m|(z.l.includes(c.cle)?1<<i:0),0);for(const o of S.poses)if(o.qc)o.ly=S.masque(o.qc);}      // une section n'éclaire qu'elle-même et ses deux sas : sur une petite sphère, d'autres salles sont tout près derrière le mur
}
