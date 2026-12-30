// ---------------------------------------------------------------------------------------------
// La carte, centrée sur le joueur, sa direction vers le haut. Projections : disque de Poincaré,
// disque de Klein, demi-plan (k<0) ; stéréographique, gnomonique, équidistante (k>0) ; plan (k=0).
// ---------------------------------------------------------------------------------------------
const PROJ={'-1':['poincare','klein','demiplan'],'0':['plan'],'1':['stereo','gnomonique','equidistante']};
function projette(k,nom,v){                                                                 // (x, z, w) vu du joueur -> point du disque unité (y vers le haut), ou null
  const x=v[0],y=-v[1],w=v[2];
  if(nom==='poincare')return [x/(1+w),y/(1+w)];if(nom==='klein')return [x/w,y/w];
  if(nom==='demiplan'){const X=x/(1+w),Y=y/(1+w),d=X*X+(1-Y)*(1-Y);return [2*X/d*.5,(1-X*X-Y*Y)/d*.5-1];}        // le joueur est au point i ; le bord est la droite du bas
  if(nom==='stereo'){return w<-.997?null:[x/(1+w)*.36,y/(1+w)*.36];}if(nom==='gnomonique')return w<.12?null:[x/w*.4,y/w*.4];
  if(nom==='equidistante'){const r=Math.hypot(x,y),d=Math.atan2(r,w);return r<1e-9?[0,0]:[x/r*d/Math.PI,y/r*d/Math.PI];}
  return [x*.24,y*.24];}
const JAUNE='#e6c469';
// le plan qu'on ouvre se rapproche, dans chaque ville, juste assez pour que les noms aient la place
const ZOOM={plaine:1.4,matin:1.4,ville:1.1,sept:1.12,ailleurs:1.22,ballon:1.5,feuillesE:1.5,globe:1.7,enversB:1.7,trois:1.8,planete:1.1,envers:1.1,enversA:1.1,ruche:1.3};
class Carte{
  constructor(cv){this.cv=cv;this.x=cv.getContext('2d');}
  formes(M){                                                                                // contours, dans une tuile : la tuile, les maisons, les passages
    if(this.fM===M)return this.f;this.fM=M;const k=M.k,P=M.P,m=Math.min(P.b,2.6),E=(e,t)=>{const r=mul3(P.rot[(e+M.p)%M.p],avance(k,M.a));return col3(mul3(r,droite(k,t)),2);},lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t));
    const coin=(j,n)=>{const p0=app3(P.rot[j],M.P0),l=[p0],q1=E(j,M.s),q2=E(j+1,-M.s);for(let i=1;i<=n;i++)l.push(lp(p0,q1,i/n));for(let i=1;i<=n;i++)l.push(E(j,M.s+(m-M.s)*i/n));for(let i=n-1;i>=0;i--)l.push(E(j+1,-(M.s+(m-M.s)*i/n)));for(let i=n-1;i>0;i--)l.push(lp(p0,q2,i/n));return l;};
    const t=[],js=[...Array(M.p).keys()];for(const e of js)for(let i=-3;i<=3;i++)t.push(E(e,m*i/3));
    // sur la sphère, un pâté se peint d'un seul contour, et non coin par coin : il peut contenir le point opposé au joueur
    let blocs=null;if(k>0&&M.V0&&isFinite(M.q))blocs=js.map(j=>{const l=coin(j,3),arc=[l[3],l[2],l[1],l[0],l[11],l[10]],fin=E(j+1,-M.s),V=vise(k,app3(P.rot[j],M.V0),[0,0,1]),Vi=inv3(k,V),T=a=>mul3(mul3(V,tourne(a)),Vi),w=2*Math.PI/M.q,s=dist(k,app3(T(w),arc[0]),fin)<dist(k,app3(T(-w),arc[0]),fin)?1:-1,o=[];for(let i=0;i<M.q;i++){const t=T(s*w*i);for(const x of arc)o.push(app3(t,x));}return o;});
    return this.f={blocs,tuile:t,coins:js.map(j=>coin(j,3)),gros:js.map(j=>coin(j,1)),facades:js.map(j=>{const l=coin(j,3);return [l[3],l[2],l[1],l[0],l[11],l[10],E(j+1,-M.s)];}),portes:js.map(e=>[E(e,-M.s),E(e,M.s)])};}
  // la ville autour de la Poste, et non autour du joueur : quatre carrefours à la ronde, calculés une fois
  autour(J){const M=J.M,P=M.P;if(this.aM===M)return this.a4;this.aM=M;const l=[{a:P.origine(),rel:I3(),n:0}],vu=new Set([P.cle(l[0].a)]);l[0].cle=P.cle(l[0].a);
    for(let i=0;i<l.length;i++){const x=l[i];if(x.n>=4)continue;for(let e=0;e<M.p;e++){const a=P.va(x.a,e),cle=P.cle(a);if(vu.has(cle))continue;vu.add(cle);l.push({a,cle,n:x.n+1,rel:norme(M.k,mul3(x.rel,P.pas[e]))});}}return this.a4=l;}
  icone(J,o,n,fx){return fx?Math.max(1,n/165):o.grand&&J.i!=='libre'?Math.max(1,n/125):Math.max(1,Math.round(n/84));}      // la taille d'un point d'icône
  dessine(J,nom,px,o={}){
    const cv=this.cv,g=this.x,M=J.M,k=M.k,n=px;if(cv.width!==n){cv.width=cv.height=n;}const r=n/2-2,c=n/2,fx=!!o.fixe&&k<0,iP=fx?inv3(k,J.H):inv3(k,J.P);     // fixe : la Poste au centre, sa rue vers le haut, et pas de « vous êtes ici »
    nom=PROJ[k].includes(nom)?nom:PROJ[k][0];const demi=nom==='demiplan';
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.save();g.beginPath();if(demi)g.rect(2,2,n-4,n-4);else g.arc(c,c,r,0,7);g.fillStyle=o.fond||'#10163a';g.fill();g.clip();
    let z=o.grand&&J.i!=='libre'&&!J.passages&&ZOOM[J.nom]||1;if(fx)for(const b of J.buts||[]){const p=b.genre!=='poste'&&(b.pt||b.a&&J.point(b)),q=p&&projette(k,nom,app3(iP,p));if(q)z=Math.max(1,Math.min(z,.9/Math.hypot(q[0],q[1])));}      // sans flèche, toutes les lettres doivent rester sur le plan
    const rz=r*z,P=v=>{const q=projette(k,nom,v);return q&&[c+q[0]*rz,demi?c+r-(q[1]+1)*r:c-q[1]*rz];};this.P=P;
    // chaque carrefour : la chaussée (claire si l'on y est déjà passé), puis les maisons, de la couleur de leur façade
    const C=J.passages||M.style==='couloirs',O=[0,0,1],lim=k<0?(o.grand?4.1:3.3):99,F=this.formes(M),tr=(R,l)=>{let n=0;for(const p of l){const s=P(app3(R,p));if(!s||Math.abs(s[0])>30*n0||Math.abs(s[1])>30*n0)return false;n++?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}return true;},n0=n,
      // sur la sphère, un pâté qui contient le point opposé au joueur entoure toute la carte : c'est son extérieur qu'il faut peindre
      autour=(R,l)=>{if(k<=0)return false;let t=0,w=0,q=null;for(const p of [...l,l[0]]){const v=app3(R,p),a=Math.atan2(v[0],v[1]);if(q!==null)t+=ecart(a-q);q=a;w+=v[2];}return w<0&&Math.abs(t)>3.2;},
      trace=(R,l)=>{if(!autour(R,l))return tr(R,l);g.rect(-n,-n,3*n,3*n);let i=0;for(const p of l){let v=app3(R,p);if(v[2]<-.985){const h=Math.hypot(v[0],v[1])||1e-9,s=Math.sqrt(1-.985*.985)/h;v=[v[0]*s,v[1]*s,-.985];}const s=P(v);if(!s)return false;i++?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}g.closePath();return true;};
    const pl=!C&&M.style==='ville'&&!M.encre;g.fillStyle=C?'#5a4a20':pl?JAUNE:k>0?'#33508e':'#3d4668';      // un plan de ville : toutes les rues du même jaune ; l'envers reste à l'encre bleue
    g.fillRect(0,0,n,n);
    const BL=!C&&nom!=='gnomonique'&&F.blocs,faits=new Set(),conn=new Set();if(BL)for(const q of J.vus_)if(J.connus.has(q.cle))for(let j=0;j<M.p;j++)conn.add(M.P.cleBloc(q.a,j));
    for(const q of fx?this.autour(J):J.vus_){const R=fx?q.rel:mul3(iP,q.rel),d=dist(k,O,col3(R,2));if(d>lim)continue;if(k>0&&nom==='gnomonique'&&R[8]<.2)continue;const vu=!fx&&J.connus.has(q.cle);
      if(vu&&!(k>0&&R[8]<-.6)){g.beginPath();if(tr(R,F.tuile)){g.fillStyle=C?'#eed070':pl?'#f6e6b4':'#ffe9b0';g.fill();}}
      const D=C?null:J.decor(q);
      for(let j=0;j<M.p;j++){let vb=vu;if(BL){const b=M.P.cleBloc(q.a,j);if(faits.has(b))continue;faits.add(b);vb=conn.has(b);}const l=BL?BL[j]:d<2.3||k>=0?F.coins[j]:F.gros[j];g.beginPath();const au=autour(R,l);if(!trace(R,l))continue;const t=C?null:(M.teintes||FACADES)[D.coins[j].t],m=vb?1:pl?.8:.62,f=k<0&&d>2?Math.max(.35,1-(d-2)*.45):1;const sq=!C&&J.vide&&J.vide(q,j);g.fillStyle=C?(vu?'#8a6a28':'#4a3a18'):sq?k>0&&!pl?'#5d84c4':(vb?'#9cc07e':'#86aa6c'):`rgb(${t[0]*m*f|0},${t[1]*m*f|0},${t[2]*m*f+(1-f)*40|0})`;g.fill(au?'evenodd':'nonzero');if(pl&&!au){g.lineWidth=1.4;g.strokeStyle=g.fillStyle;g.stroke();}
        if((d<1.7||k>=0)&&!sq){g.beginPath();if(BL){if(tr(R,l))g.closePath();}else tr(R,F.facades[j]);g.lineWidth=Math.max(.6,n*.004);g.strokeStyle='rgba(16,18,40,.9)';g.stroke();}}
      if(J.passages)for(let e=0;e<M.p;e++){const t=J.passages.get(J.cleBord(q,e));if(t==='libre')continue;g.beginPath();if(tr(R,F.portes[e])){g.lineWidth=Math.max(1.5,n*.02);g.strokeStyle=t==='tache'?'#b06a3a':t==='verte'?'#40d080':'#1a1408';g.stroke();}}}
    if(o.nu){g.restore();g.beginPath();g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.014);g.strokeStyle='#c8d2f6';g.stroke();return;}
    // la rue où l'on marche, prolongée tout droit : une géodésique
    if(fx)this.rues(J,g,P,iP,n);else if(!J.passages){const ici=mul3(iP,J.ici.rel),l=mul3(ici,M.P.rot[J.rueE||0]);g.beginPath();const D=k<0?4:k>0?Math.PI:9;for(let i=0;i<=40;i++){const s=P(app3(l,polaire(k,0,(i/20-1)*(M.p%2?M.a:D))));if(s)i&&Math.abs(s[0])<4*n?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}g.lineWidth=Math.max(1.5,.016*n);g.strokeStyle='#f6b25a';g.stroke();}
    if(o.grand&&!C)this.squares(J,g,P,iP,n,fx,this.icone(J,o,n,fx));
    for(const d of J.traits||[]){g.beginPath();let on=false;for(const p of d.pts){const s=P(app3(iP,p));if(!s||Math.abs(s[0])>4*n||Math.abs(s[1])>4*n){on=false;continue;}on?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);on=true;}g.lineWidth=Math.max(1.5,.02*n);g.strokeStyle=d.c;g.stroke();}
    const u=this.icone(J,o,n,fx),pose=(p,f)=>{if(!p)return;let s=P(app3(iP,p));if(!s)return;if(!demi){const dx=s[0]-c,dy=s[1]-c,l=Math.hypot(dx,dy),m=r-8*u;if(l>m)s=[c+dx*m/l,c+dy*m/l];}else s=[Math.max(6*u,Math.min(n-6*u,s[0])),Math.max(6*u,Math.min(n-6*u,s[1]))];f(Math.round(s[0]),Math.round(s[1]));};
    const R=(x,y,w,h,co)=>{g.fillStyle=co;g.fillRect(x*u,y*u,w*u,h*u);},ic=f=>(x,y)=>{g.save();g.translate(x,y);f();g.restore();};
    const poste=ic(()=>{R(-3,-4,6,7,'#1a1010');R(-2,-3,4,5,'#ff5a3c');R(-1,-2,2,2,'#ffd0a0');}),let_=ic(()=>{R(-5,-4,10,8,'#1a1420');R(-4,-3,8,6,'#fff2cf');R(-4,-3,1,1,'#a08a60');R(3,-3,1,1,'#a08a60');R(-3,-2,1,1,'#a08a60');R(2,-2,1,1,'#a08a60');R(-1,-1,2,2,'#d23c32');}),
      bas=ic(()=>{R(-4,-3,8,6,'#1c2a3a');R(-3,-4,6,8,'#1c2a3a');R(-3,-2,6,4,'#8ccbe6');R(-2,-3,4,6,'#8ccbe6');R(-1,-1,2,2,'#f4fbff');}),por=ic(()=>{R(-3,-5,6,10,'#2a2008');R(-2,-4,4,8,'#f6c834');R(1,0,1,1,'#7a5a10');}),lam=ic(()=>{                                            // un réverbère : lanterne, mât, socle
        const n='#141624',f='#dfe6ff';R(-1,-9,3,3,n);R(-4,-8,9,7,n);R(-1,-2,3,6,n);R(-3,3,7,3,n);R(0,-8,1,1,f);R(-2,-7,5,1,f);R(-3,-6,7,1,f);R(-2,-5,5,3,'#ffb43c');R(-1,-5,3,3,'#fff0b0');R(-1,-2,3,1,f);R(0,-1,1,5,f);R(-2,4,5,1,f);}),
      pag=ic(()=>{R(-4,-5,9,11,'#1a1420');R(-3,-4,7,9,'#fff8e4');R(3,-4,1,1,'#1a1420');R(2,-4,1,2,'#c4b890');R(-2,-3,1,7,'#e08a80');for(let i=0;i<3;i++)R(0,-2+2*i,3,1,'#5a6a9a');}),mt=ic(()=>{R(-5,-5,10,10,'#141624');R(-4,-4,8,8,'#f6ecd0');R(-3,-3,1,6,'#8c2a22');R(2,-3,1,6,'#8c2a22');R(-2,-2,1,2,'#8c2a22');R(1,-2,1,2,'#8c2a22');R(-1,-1,2,2,'#8c2a22');}),
      cha=ic(()=>{const T=['.##.....##.','#nn#...#nn#','#nnn###nnn#','#nnnnnnnnn#','#nyynnnyyn#','#nyonnnoyn#','#nnnnpnnnn#','.#nnnnnnn#.','..#rrrrr#..','...##g##...'],C={'#':'#e4e6ff',n:'#15151f',y:'#ffd84a',o:'#15151f',r:'#d83a30',p:'#d88a90',g:'#ffe08a'};T.forEach((l,y)=>[...l].forEach((q,x)=>C[q]&&R(x-5,y-5,1,1,C[q])));}),fac=ic(()=>{R(-3,-3,6,3,'#4666c0');R(-3,0,6,1,'#1a1a28');R(-2,1,4,3,'#e8c0a0');});
    if(!J.passages){if(M.style==='jardin'&&!M.gare)pose(col3(J.H,2),bas);if(!M.gare)pose(app3(J.H,col3(J.devant(0,0,.5),2)),poste);if(!(J.buts||[]).some(b=>b.genre==='metro'))for(const g of J.metros||[]){const q=J.point(g);if(q&&(M.gare||dist(k,O,app3(iP,q))<2.6))pose(q,mt);}}
    for(const b of J.buts||[]){if(b.genre==='poste'||!b.pt&&!b.a)continue;const p=b.pt||J.point(b);pose(p,b.genre==='jaune'||b.genre==='passage'?por:b.genre==='lampe'?lam:b.genre==='metro'?mt:b.genre==='immeuble'?por:b.genre==='facteur'?fac:b.genre==='page'?pag:let_);}
    if(J.chat&&J.chat.m)pose(col3(J.chat.m,2),cha);
    if(J.double&&J.double.et==='vient'&&J.guide.m)pose(col3(J.guide.m,2),fac);
    // le joueur
    if(fx){g.restore();g.beginPath();g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.012);g.strokeStyle=o.bord||'#c8d2f6';g.stroke();return;}
    const s=demi?P([0,0,1]):[c,c];g.save();g.translate(Math.round(s[0]),Math.round(s[1]));g.beginPath();g.moveTo(0,-6*u);g.lineTo(4*u,5*u);g.lineTo(0,2.5*u);g.lineTo(-4*u,5*u);g.closePath();g.fillStyle='#fff';g.strokeStyle='#101430';g.lineWidth=1.5*u;g.stroke();g.fill();g.restore();
    g.restore();g.beginPath();if(demi){g.moveTo(2,n-2);g.lineTo(n-2,n-2);}else g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.012);g.strokeStyle=o.bord||'#c8d2f6';g.stroke();}
  // le nom des squares, droit, au milieu de leur pelouse, quand elle est assez large ; sous l'icône s'il y a une bouche de métro
  squares(J,g,P,iP,n,fx,u){const M=J.M,k=M.k;if(!M.square()||!J.nomSquare)return;const vus=new Set(),mis=[],fam=getComputedStyle(document.body).fontFamily;g.textAlign='center';g.textBaseline='middle';
    for(const c of fx?this.autour(J):J.vus_)for(let j=0;j<M.p;j++){if(!J.vide(c,j))continue;const b=M.P.cleBloc(c.a,j);if(vus.has(b))continue;vus.add(b);const R=mul3(fx?c.rel:mul3(iP,c.rel),M.P.rot[j]),v=app3(R,M.V0),s=P(v);if(!s||k>0&&v[2]<-.6||!fx&&Math.hypot(s[0]-n/2,s[1]-n/2)<n*.08)continue;      // celui où l'on se trouve est déjà écrit en haut de l'écran
     
      let l=1e9;for(let i=0;i<M.q;i++){const q=P(app3(R,col3(mul3(mul3(vise(k,M.V0,M.P0),tourne(2*Math.PI*i/M.q)),avance(k,dist(k,M.V0,M.P0))),2)));if(!q){l=0;break;}l=Math.min(l,Math.hypot(q[0]-s[0],q[1]-s[1]));}
      const L=J.nomSquare(b).split(' ');g.font=`100px ${fam}`;const w=Math.max(...L.map(t=>g.measureText(t).width)),t0=l*150/w;if(t0<n*.016)continue;const t=Math.max(n*.027,Math.min(n*.036,t0)),y=J.sqB.has(b)?5.5*u+t*.95:0,W=w*t/200;      // le nom peut déborder un peu sur la rue : un liseré clair le détache
      if(Math.hypot(s[0]-n/2,s[1]-n/2)+W>n*.485||mis.some(q=>Math.abs(q[0]-s[0])<q[2]+W&&Math.abs(q[1]-s[1]-y)<t*2))continue;mis.push([s[0],s[1]+y,W]);
      g.font=`${t}px ${fam}`;g.lineJoin='round';g.lineWidth=t*.28;g.strokeStyle=M.encre?'#c4d6f4':'#c2dba6';g.fillStyle=M.encre?'#1c3468':'#24401c';for(const f of ['strokeText','fillText'])L.forEach((q,i)=>g[f](q,s[0],s[1]+y+(i-(L.length-1)/2)*t*.95));}}
  // les noms des rues, écrits sur la chaussée en suivant sa courbe, comme sur un plan de ville : seulement les rues assez larges pour les porter, celles qui passent par la Poste ou par un carrefour voisin
  rues(J,g,P,iP,n){const M=J.M,k=M.k,faits=new Set(),T=4.6,N=60,fam=getComputedStyle(document.body).fontFamily,place=[[n/2,n/2]];g.textAlign='center';g.textBaseline='middle';
    const pose=p=>{if(p)place.push(p);};for(const b of J.buts||[])if(b.genre!=='poste'&&b.H)pose(P(col3(inv3(k,b.H),2)));for(const g of J.metros||[]){const q=J.point(g);if(q)pose(P(app3(iP,q)));}
    for(const c of this.autour(J)){if(c.n>1)break;for(let e=0;e<2;e++){const cl=M.P.cleRue(c.a,e);if(faits.has(cl))continue;faits.add(cl);
      const l=mul3(c.rel,M.P.rot[e]),pt=[],la=[],cum=[0];for(let i=-N;i<=N;i++){const m=mul3(l,avance(k,i/N*T)),[a,b]=[-1,1].map(s=>P(col3(mul3(m,droite(k,s*M.s)),2)));pt.push(P(col3(m,2)));la.push(Math.hypot(a[0]-b[0],a[1]-b[1]));}
      for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
      const nom=J.plaqueRue(c.a,e),en=x=>{let i=1;while(i<cum.length-1&&cum[i]<x)i++;const t=(x-cum[i-1])/(cum[i]-cum[i-1]||1),a=pt[i-1],b=pt[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0]),la[i-1]+(la[i]-la[i-1])*t];};
      let best=null,m=-1e9;for(let i=3;i<pt.length-3;i++){const t=Math.min(n*.036,la[i]*.66);if(t<n*.026)continue;g.font=`${t}px ${fam}`;const L=g.measureText(nom).width*1.05;if(cum[i]-L/2<0||cum[i]+L/2>cum[cum.length-1])continue;
        let d=n;for(let q=-3;q<=3;q++){const s=en(cum[i]+q*L/6);for(const x of place)d=Math.min(d,Math.hypot(x[0]-s[0],x[1]-s[1]));}const v=Math.min(d,n*.07)*3+la[i];if(v>m){m=v;best=[cum[i],t,L];}}
      if(!best)continue;const [c0,t,L]=best,mi=en(c0),sens=Math.cos(mi[2])<-1e-6||Math.abs(Math.cos(mi[2]))<1e-3&&Math.sin(mi[2])>0?-1:1;for(const q of [-1,0,1]){const s=en(c0+q*L/3);place.push([s[0],s[1]]);}
      g.font=`${t}px ${fam}`;g.fillStyle='#4a3512';let x=c0-sens*L/2;for(const ch of nom){const w=g.measureText(ch).width*1.05,s=en(x+sens*w/2);x+=sens*w;g.save();g.translate(s[0],s[1]);g.rotate(s[2]+(sens<0?Math.PI:0));g.fillText(ch,0,0);g.restore();}}}}
}
