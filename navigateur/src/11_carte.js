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
class Carte{
  constructor(cv){this.cv=cv;this.x=cv.getContext('2d');}
  formes(M){                                                                                // contours, dans une tuile : la tuile, les maisons, les passages
    if(this.fM===M)return this.f;this.fM=M;const k=M.k,P=M.P,m=Math.min(P.b,2.6),E=(e,t)=>{const r=mul3(P.rot[(e+M.p)%M.p],avance(k,M.a));return col3(mul3(r,droite(k,t)),2);},lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t));
    const coin=(j,n)=>{const p0=app3(P.rot[j],M.P0),l=[p0],q1=E(j,M.s),q2=E(j+1,-M.s);for(let i=1;i<=n;i++)l.push(lp(p0,q1,i/n));for(let i=1;i<=n;i++)l.push(E(j,M.s+(m-M.s)*i/n));for(let i=n-1;i>=0;i--)l.push(E(j+1,-(M.s+(m-M.s)*i/n)));for(let i=n-1;i>0;i--)l.push(lp(p0,q2,i/n));return l;};
    const t=[],js=[...Array(M.p).keys()];for(const e of js)for(let i=-3;i<=3;i++)t.push(E(e,m*i/3));
    return this.f={tuile:t,coins:js.map(j=>coin(j,3)),gros:js.map(j=>coin(j,1)),facades:js.map(j=>{const l=coin(j,3);return [l[3],l[2],l[1],l[0],l[11],l[10],E(j+1,-M.s)];}),portes:js.map(e=>[E(e,-M.s),E(e,M.s)])};}
  // la ville autour de la Poste, et non autour du joueur : quatre carrefours à la ronde, calculés une fois
  autour(J){const M=J.M,P=M.P;if(this.aM===M)return this.a4;this.aM=M;const l=[{a:P.origine(),rel:I3(),n:0}],vu=new Set([P.cle(l[0].a)]);l[0].cle=P.cle(l[0].a);
    for(let i=0;i<l.length;i++){const x=l[i];if(x.n>=4)continue;for(let e=0;e<M.p;e++){const a=P.va(x.a,e),cle=P.cle(a);if(vu.has(cle))continue;vu.add(cle);l.push({a,cle,n:x.n+1,rel:norme(M.k,mul3(x.rel,P.pas[e]))});}}return this.a4=l;}
  dessine(J,nom,px,o={}){
    const cv=this.cv,g=this.x,M=J.M,k=M.k,n=px;if(cv.width!==n){cv.width=cv.height=n;}const r=n/2-2,c=n/2,fx=!!o.fixe&&k<0,iP=fx?inv3(k,J.H):inv3(k,J.P);     // fixe : la Poste au centre, sa rue vers le haut, et pas de « vous êtes ici »
    nom=PROJ[k].includes(nom)?nom:PROJ[k][0];const demi=nom==='demiplan';
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.save();g.beginPath();if(demi)g.rect(2,2,n-4,n-4);else g.arc(c,c,r,0,7);g.fillStyle=o.fond||'#10163a';g.fill();g.clip();
    const P=v=>{const q=projette(k,nom,v);return q&&[c+q[0]*r,demi?c+r-(q[1]+1)*r:c-q[1]*r];};this.P=P;
    // chaque carrefour : la chaussée (claire si l'on y est déjà passé), puis les maisons, de la couleur de leur façade
    const C=J.passages||M.style==='couloirs',O=[0,0,1],lim=k<0?(o.grand?4.1:3.3):99,F=this.formes(M),tr=(R,l)=>{let n=0;for(const p of l){const s=P(app3(R,p));if(!s||Math.abs(s[0])>30*n0||Math.abs(s[1])>30*n0)return false;n++?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}return true;},n0=n;
    const pl=!C&&M.style==='ville'&&!M.encre;g.fillStyle=C?'#5a4a20':pl?JAUNE:k>0?'#33508e':'#3d4668';      // un plan de ville : toutes les rues du même jaune ; l'envers reste à l'encre bleue
    g.fillRect(0,0,n,n);
    for(const q of fx?this.autour(J):J.vus_){const R=fx?q.rel:mul3(iP,q.rel),d=dist(k,O,col3(R,2));if(d>lim)continue;if(k>0&&nom==='gnomonique'&&R[8]<.2)continue;const vu=!fx&&J.connus.has(q.cle);
      if(vu&&!(k>0&&R[8]<-.6)){g.beginPath();if(tr(R,F.tuile)){g.fillStyle=C?'#eed070':pl?'#f6e6b4':'#ffe9b0';g.fill();}}
      const D=C?null:J.decor(q);
      for(let j=0;j<M.p;j++){const l=d<2.3||k>=0?F.coins[j]:F.gros[j];g.beginPath();if(!tr(R,l))continue;const t=C?null:(M.teintes||FACADES)[D.coins[j].t],m=vu?1:pl?.8:.62,f=k<0&&d>2?Math.max(.35,1-(d-2)*.45):1;g.fillStyle=C?(vu?'#8a6a28':'#4a3a18'):`rgb(${t[0]*m*f|0},${t[1]*m*f|0},${t[2]*m*f+(1-f)*40|0})`;g.fill();if(pl){g.lineWidth=1.4;g.strokeStyle=g.fillStyle;g.stroke();}
        if(d<1.7||k>=0){g.beginPath();tr(R,F.facades[j]);g.lineWidth=Math.max(.6,n*.004);g.strokeStyle='rgba(16,18,40,.9)';g.stroke();}}
      if(J.passages)for(let e=0;e<M.p;e++){const t=J.passages.get(J.cleBord(q,e));if(t==='libre')continue;g.beginPath();if(tr(R,F.portes[e])){g.lineWidth=Math.max(1.5,n*.02);g.strokeStyle=t==='tache'?'#b06a3a':t==='verte'?'#40d080':'#1a1408';g.stroke();}}}
    if(o.nu){g.restore();g.beginPath();g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.014);g.strokeStyle='#c8d2f6';g.stroke();return;}
    // la rue où l'on marche, prolongée tout droit : une géodésique
    if(fx)this.rues(J,g,P,iP,n);else if(!J.passages){const ici=mul3(iP,J.ici.rel),l=mul3(ici,M.P.rot[J.rueE||0]);g.beginPath();const D=k<0?4:k>0?Math.PI:9;for(let i=0;i<=40;i++){const s=P(app3(l,polaire(k,0,(i/20-1)*(M.p%2?M.a:D))));if(s)i&&Math.abs(s[0])<4*n?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}g.lineWidth=Math.max(1.5,.016*n);g.strokeStyle='#f6b25a';g.stroke();}
    for(const d of J.traits||[]){g.beginPath();let on=false;for(const p of d.pts){const s=P(app3(iP,p));if(!s||Math.abs(s[0])>4*n||Math.abs(s[1])>4*n){on=false;continue;}on?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);on=true;}g.lineWidth=Math.max(1.5,.02*n);g.strokeStyle=d.c;g.stroke();}
    const u=fx?Math.max(1,n/165):Math.max(1,Math.round(n/84)),pose=(p,f)=>{if(!p)return;let s=P(app3(iP,p));if(!s)return;if(!demi){const dx=s[0]-c,dy=s[1]-c,l=Math.hypot(dx,dy),m=r-8*u;if(l>m)s=[c+dx*m/l,c+dy*m/l];}else s=[Math.max(6*u,Math.min(n-6*u,s[0])),Math.max(6*u,Math.min(n-6*u,s[1]))];f(Math.round(s[0]),Math.round(s[1]));};
    const R=(x,y,w,h,co)=>{g.fillStyle=co;g.fillRect(x*u,y*u,w*u,h*u);},ic=f=>(x,y)=>{g.save();g.translate(x,y);f();g.restore();};
    const poste=ic(()=>{R(-3,-4,6,7,'#1a1010');R(-2,-3,4,5,'#ff5a3c');R(-1,-2,2,2,'#ffd0a0');}),let_=ic(()=>{R(-5,-4,10,8,'#1a1420');R(-4,-3,8,6,'#fff2cf');R(-4,-3,1,1,'#a08a60');R(3,-3,1,1,'#a08a60');R(-3,-2,1,1,'#a08a60');R(2,-2,1,1,'#a08a60');R(-1,-1,2,2,'#d23c32');}),
      bas=ic(()=>{R(-4,-3,8,6,'#1c2a3a');R(-3,-4,6,8,'#1c2a3a');R(-3,-2,6,4,'#8ccbe6');R(-2,-3,4,6,'#8ccbe6');R(-1,-1,2,2,'#f4fbff');}),por=ic(()=>{R(-3,-5,6,10,'#2a2008');R(-2,-4,4,8,'#f6c834');R(1,0,1,1,'#7a5a10');}),lam=ic(()=>{                                            // un réverbère : lanterne, mât, socle
        const n='#141624',f='#dfe6ff';R(-1,-9,3,3,n);R(-4,-8,9,7,n);R(-1,-2,3,6,n);R(-3,3,7,3,n);R(0,-8,1,1,f);R(-2,-7,5,1,f);R(-3,-6,7,1,f);R(-2,-5,5,3,'#ffb43c');R(-1,-5,3,3,'#fff0b0');R(-1,-2,3,1,f);R(0,-1,1,5,f);R(-2,4,5,1,f);}),
      pag=ic(()=>{R(-4,-5,9,11,'#1a1420');R(-3,-4,7,9,'#fff8e4');R(3,-4,1,1,'#1a1420');R(2,-4,1,2,'#c4b890');R(-2,-3,1,7,'#e08a80');for(let i=0;i<3;i++)R(0,-2+2*i,3,1,'#5a6a9a');}),mt=ic(()=>{R(-5,-5,10,10,'#141624');R(-4,-4,8,8,'#f6ecd0');R(-3,-3,1,6,'#8c2a22');R(2,-3,1,6,'#8c2a22');R(-2,-2,1,2,'#8c2a22');R(1,-2,1,2,'#8c2a22');R(-1,-1,2,2,'#8c2a22');}),
      cha=ic(()=>{const T=['.##.....##.','#nn#...#nn#','#nnn###nnn#','#nnnnnnnnn#','#nyynnnyyn#','#nyonnnoyn#','#nnnnpnnnn#','.#nnnnnnn#.','..#rrrrr#..','...##g##...'],C={'#':'#e4e6ff',n:'#15151f',y:'#ffd84a',o:'#15151f',r:'#d83a30',p:'#d88a90',g:'#ffe08a'};T.forEach((l,y)=>[...l].forEach((q,x)=>C[q]&&R(x-5,y-5,1,1,C[q])));}),fac=ic(()=>{R(-3,-3,6,3,'#4666c0');R(-3,0,6,1,'#1a1a28');R(-2,1,4,3,'#e8c0a0');});
    if(!J.passages){if(M.style==='jardin'&&!M.gare)pose(col3(J.H,2),bas);if(!M.gare)pose(app3(J.H,col3(J.devant(0,0,.5),2)),poste);if(M.gare)pose(col3(J.H,2),mt);else if(J.gare&&!(J.buts||[]).some(b=>b.genre==='metro')){const q=J.vus_.carte.get(J.gare.cle);if(q&&dist(k,O,col3(mul3(iP,q.rel),2))<2.6)pose(col3(q.rel,2),mt);}}
    for(const b of J.buts||[]){if(b.genre==='poste'||!b.pt&&!b.a)continue;const p=b.pt||J.point(b);pose(p,b.genre==='jaune'||b.genre==='passage'?por:b.genre==='lampe'?lam:b.genre==='metro'?mt:b.genre==='immeuble'?por:b.genre==='facteur'?fac:b.genre==='page'?pag:let_);}
    if(J.chat&&J.chat.m)pose(col3(J.chat.m,2),cha);
    if(J.double&&J.double.et==='vient'&&J.guide.m)pose(col3(J.guide.m,2),fac);
    // le joueur
    if(fx){g.restore();g.beginPath();g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.012);g.strokeStyle=o.bord||'#c8d2f6';g.stroke();return;}
    const s=demi?P([0,0,1]):[c,c];g.save();g.translate(Math.round(s[0]),Math.round(s[1]));g.beginPath();g.moveTo(0,-6*u);g.lineTo(4*u,5*u);g.lineTo(0,2.5*u);g.lineTo(-4*u,5*u);g.closePath();g.fillStyle='#fff';g.strokeStyle='#101430';g.lineWidth=1.5*u;g.stroke();g.fill();g.restore();
    g.restore();g.beginPath();if(demi){g.moveTo(2,n-2);g.lineTo(n-2,n-2);}else g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.012);g.strokeStyle=o.bord||'#c8d2f6';g.stroke();}
  // sur la carte fixe, les rues à connaître : celles de la Poste et les deux de chaque adresse. Leur nom s'écrit sur la chaussée en suivant sa courbe, comme sur un plan de ville
  rues(J,g,P,iP,n){const M=J.M,k=M.k,faits=new Set(),place=[],noms=[],T=4.6,N=60,fam=getComputedStyle(document.body).fontFamily;g.textAlign='center';g.textBaseline='middle';
    const rue=(R,a,e)=>{const cl=M.P.cleRue(a,e);if(faits.has(cl))return;faits.add(cl);const l=mul3(R,M.P.rot[e]),pt=[],bo=[[],[]];
      for(let i=-N;i<=N;i++){const m=mul3(l,avance(k,i/N*T));pt.push(P(col3(m,2)));[-1,1].forEach((s,q)=>bo[q].push(P(col3(mul3(m,droite(k,s*M.s*.9)),2))));}
      noms.push([J.plaqueRue(a,e),pt,bo]);};
    const o=M.P.origine();for(const b of J.buts||[]){if(b.genre==='poste'||!b.a||!b.H)continue;const R=inv3(k,b.H);place.push(P(col3(R,2)));rue(R,b.a,0);rue(R,b.a,1);}
    rue(I3(),o,0);rue(I3(),o,1);place.push([n/2,n/2]);const ga=J.gare&&J.vus_.carte.get(J.gare.cle);if(ga)place.push(P(col3(mul3(iP,ga.rel),2)));
    for(const [nom,pt,bo] of noms.reverse()){                                                // au plus large de la rue, loin des lettres, des carrefours déjà nommés et du bord
      const cum=[0];for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
      const la=i=>Math.hypot(bo[0][i][0]-bo[1][i][0],bo[0][i][1]-bo[1][i][1]),en=x=>{let i=1;while(i<cum.length-1&&cum[i]<x)i++;const t=(x-cum[i-1])/(cum[i]-cum[i-1]||1),a=pt[i-1],b=pt[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])];};
      let best=null,m=-1e9;for(const f of [1,.86,.74,.64]){if(best&&best[3]>n*.03)break;m=-1e9;for(let i=3;i<pt.length-3;i++){const t=f*Math.max(n*.031,Math.min(n*.042,la(i)*.8));g.font=`${t}px ${fam}`;const L=g.measureText(nom).width*1.06;if(cum[i]-L/2<n*.012||cum[i]+L/2>cum[cum.length-1]-n*.012)continue;
        let d=n*.2;for(let q=-3;q<=3;q++){const s=en(cum[i]+q*L/6);for(const x of place)d=Math.min(d,Math.hypot(x[0]-s[0],x[1]-s[1]));}const v=Math.min(d,n*.09)*2+la(i)*1.2;if(v>m){m=v;best=[cum[i],t,L,d];}}}
      if(!best)continue;const [c0,t,L]=best;g.font=`${t}px ${fam}`;const mi=en(c0),sens=Math.cos(mi[2])<-1e-6||Math.abs(Math.cos(mi[2]))<1e-3&&Math.sin(mi[2])>0?-1:1;let x=c0-sens*L/2;
      for(const q of [-1,0,1]){const s=en(c0+q*L/3);place.push([s[0],s[1]]);}
      for(const ch of nom){const w=g.measureText(ch).width*1.06,s=en(x+sens*w/2);x+=sens*w;g.save();g.translate(s[0],s[1]);g.rotate(s[2]+(sens<0?Math.PI:0));g.lineWidth=t*.26;g.lineJoin='round';g.strokeStyle='rgba(250,238,204,.95)';g.strokeText(ch,0,0);g.restore();}
      x=c0-sens*L/2;for(const ch of nom){const w=g.measureText(ch).width*1.06,s=en(x+sens*w/2);x+=sens*w;g.save();g.translate(s[0],s[1]);g.rotate(s[2]+(sens<0?Math.PI:0));g.fillStyle='#1b2038';g.fillText(ch,0,0);g.restore();}}}
}
