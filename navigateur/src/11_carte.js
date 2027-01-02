// ---------------------------------------------------------------------------------------------
// La carte, centrée sur le joueur, sa direction vers le haut. Projections : disque de Poincaré,
// disque de Klein, demi-plan (k<0) ; globe, stéréographique, gnomonique, équidistante (k>0) ; plan (k=0).
// Sur une sphère, la carte est un globe vu de dessus, comme sur la console : la face où l'on est, et les rues de l'autre face en transparence. Ce qui est derrière se montre au bord, dans sa direction.
// ---------------------------------------------------------------------------------------------
const PROJ={'-1':['poincare','klein','demiplan'],'0':['plan'],'1':['globe','stereo','gnomonique','equidistante']};
function projette(k,nom,v){                                                                 // (x, z, w) vu du joueur -> point du disque unité (y vers le haut), ou null
  const x=v[0],y=-v[1],w=v[2];
  if(nom==='poincare')return [x/(1+w),y/(1+w)];if(nom==='klein')return [x/w,y/w];
  if(nom==='demiplan'){const X=x/(1+w),Y=y/(1+w),d=X*X+(1-Y)*(1-Y);return [2*X/d*.5,(1-X*X-Y*Y)/d*.5-1];}        // le joueur est au point i ; le bord est la droite du bas
  if(nom==='globe')return w<-1e-9?null:[x,y];
  if(nom==='stereo'){return w<-.997?null:[x/(1+w)*.36,y/(1+w)*.36];}if(nom==='gnomonique')return w<.12?null:[x/w*.4,y/w*.4];
  if(nom==='equidistante'){const r=Math.hypot(x,y),d=Math.atan2(r,w);return r<1e-9?[0,0]:[x/r*d/Math.PI,y/r*d/Math.PI];}
  return [x*.24,y*.24];}
const JAUNE='#e6c469';
// les repères qu'on pose sur la carte : dans le même bleu que le crayon , pour ne pas les confondre avec ce que la carte sait d'elle-même
const REPERES={lettre:['###########','#wwwwwwwww#','#gwwwwwwwg#','#wgwwwwwgw#','#wwgwrwgww#','#wwwgggwww#','#wwwwwwwww#','###########'],
  porte:['#########','#jjjjjjj#','#jbbjbbj#','#jbbjbbj#','#jjjjjjj#','#jjjjjoj#','#jbbjbbj#','#jbbjbbj#','#jbbjbbj#','#jjjjjjj#','#########'],
  lampe:['.....#.....','....#k#....','..##kkk##..','.#kkkkkkk#.','###########','#ff#fff#ff#','#fy#yyy#yf#','#fy#yhy#yf#','.#y#yyy#y#.','.#f#fyf#f#.','..#######..','...#kkk#...','....###....'],
  rond:['..###..','.#ccc#.','#ccccc#','#ccccc#','#ccccc#','.#ccc#.','..###..'],
  gomme:['....#####..','...#rrrrr#.','..#rrrrr#.#','.#wrrrr#.#.','#wwwrr#.#..','#wwwww#.#..','.#www##....','..###......'],
  main:['....#.#.#...','...#w#w#w#..','...#w#w#w##.','...#w#w#w#w#','.#.#w#w#w#w#','#w##wwwwwww#','#ww#wwwwwww#','.#wwwwwwwww#','..#wwwwwwww#','...#wwwwww#.','....#wwwww#.','....######..'],
  crayon:['##........','#k#.......','.#bb#.....','.#bbb#....','..#bbb#...','...#bbb#..','....#bbb#.','.....#bw#.','......##..']},
  REPC={'#':'#1c3f8c',w:'#f6ecd0',g:'#a08a60',r:'#c8402f',j:'#e6b93c',b:'#a8781e',o:'#4a3512',f:'#ffb43c',k:'#5d7fb8',y:'#ffd06a',h:'#fff6d8',c:'#b4d0f2'};
function dessineRepere(g,sorte,x,y,u){const l=REPERES[sorte],w=l[0].length,x0=Math.round(x-w*u/2),y0=Math.round(y-l.length*u/2),C=sorte==='crayon'?{...REPC,k:'#1c3f8c',b:'#7ea6d8'}:REPC;l.forEach((t,j)=>[...t].forEach((q,i)=>{if(C[q]){g.fillStyle=C[q];g.fillRect(x0+i*u,y0+j*u,u,u);}}));}
const BLEU='#7ea6d8';                                                                       // le bleu de l'itinéraire
class Carte{
  constructor(cv){this.cv=cv;this.x=cv.getContext('2d');}
  formes(M){                                                                                // contours, dans une tuile : la tuile, les maisons, les passages
    if(this.fM===M)return this.f;this.fM=M;const k=M.k,P=M.P,m=Math.min(P.b,2.6),E=(e,t)=>{const r=mul3(P.rot[(e+M.p)%M.p],avance(k,M.a));return col3(mul3(r,droite(k,t)),2);},lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t));
    // b : en combien de morceaux se dessinent les deux bords que le coin partage avec ses voisins ; toujours le même nombre, sinon le jaune des rues passe entre deux coins du même pâté
    const coin=(j,n,b=3)=>{const p0=app3(P.rot[j],M.P0),l=[p0],q1=E(j,M.s),q2=E(j+1,-M.s);for(let i=1;i<=n;i++)l.push(lp(p0,q1,i/n));for(let i=1;i<=b;i++)l.push(E(j,M.s+(m-M.s)*i/b));for(let i=b-1;i>=0;i--)l.push(E(j+1,-(M.s+(m-M.s)*i/b)));for(let i=n-1;i>0;i--)l.push(lp(p0,q2,i/n));return l;};
    const t=[],js=[...Array(M.p).keys()];for(const e of js)for(let i=-3;i<=3;i++)t.push(E(e,m*i/3));
    // sur la sphère, un pâté se peint d'un seul contour, et non coin par coin : il peut contenir le point opposé au joueur
    let blocs=null;if(k>0&&M.V0&&isFinite(M.q))blocs=js.map(j=>{const l=coin(j,3),arc=[l[3],l[2],l[1],l[0],l[11],l[10]],fin=E(j+1,-M.s),V=vise(k,app3(P.rot[j],M.V0),[0,0,1]),Vi=inv3(k,V),T=a=>mul3(mul3(V,tourne(a)),Vi),w=2*Math.PI/M.q,s=dist(k,app3(T(w),arc[0]),fin)<dist(k,app3(T(-w),arc[0]),fin)?1:-1,o=[];for(let i=0;i<M.q;i++){const t=T(s*w*i);for(const x of arc)o.push(app3(t,x));}return o;});
    // Un pâté à une infinité de coins : ses carrefours sont sur un horocycle, et l'on passe de l'un au suivant par une isométrie parabolique T. Le contour suit N coins de chaque côté, puis rejoint le point idéal, au bord du disque.
    let infinis=null;if(k<0&&M.q===Infinity&&M.style!=='couloirs')infinis=js.map(j=>{const l=coin(j,3),arc=[l[3],l[2],l[1],l[0],l[11],l[10]],T=mul3(P.pas[(j+1)%M.p],P.rot[(M.p-j)%M.p]),Ti=inv3(k,T),bout=col3(mul3(mul3(P.rot[j],tourne(Math.PI/M.p)),avance(k,9)),2);
      return [3,7,18].map(N=>{const o=[];let A=I3();for(let i=0;i<N;i++)A=norme(k,mul3(A,Ti));for(let i=-N;i<=N;i++){for(const x of arc)o.push(app3(A,x));A=norme(k,mul3(A,T));}o.push(bout);return o;});});
    return this.f={blocs,infinis,tuile:t,coins:js.map(j=>coin(j,3)),gros:js.map(j=>coin(j,1)),facades:js.map(j=>{const l=coin(j,3);return [l[3],l[2],l[1],l[0],l[11],l[10],E(j+1,-M.s)];}),portes:js.map(e=>[E(e,-M.s),E(e,M.s)])};}
  // Faire glisser la carte. this.D est le déplacement, dans le repère du joueur ; null : la carte est centrée sur lui. Le point saisi reste sous le doigt.
  leve_(J,x,y){const k=J.M.k,n=this.cv.width;let X=(x-n/2)/this.rz,Y=(n/2-y)/this.rz;if(k===0)return [X/.24,-Y/.24,1];if(k>0&&this.nom==='globe'){const h=Math.hypot(X,Y),q=h>.985?.985/h:1;X*=q;Y*=q;return [X,-Y,Math.sqrt(1-X*X-Y*Y)];}if(k>0){X/=.36;Y/=.36;const s=X*X+Y*Y;return [2*X/(1+s),-2*Y/(1+s),(1-s)/(1+s)];}let s=Math.hypot(X,Y);if(s>.8){X*=.8/s;Y*=.8/s;}s=X*X+Y*Y;return [2*X/(1-s),-2*Y/(1-s),(1+s)/(1-s)];}
  glisse(J,x0,y0,x1,y1){const M=J.M,k=M.k;if(!this.iP||!this.rz)return;const a=this.leve_(J,x0,y0),b=this.leve_(J,x1,y1),d=dist(k,a,b);if(!(d>1e-6))return;const F=vise(k,a,b),D0=this.D||I3(),D=norme(k,mul3(mul3(mul3(F,avance(k,d)),inv3(k,F)),D0)),O=[0,0,1],l=D=>dist(k,O,col3(D,2));
    if(k<=0&&l(D)>l(D0)){const b=J.but,q=b&&(b.pt||J.point(b));if(l(D)>Math.max(M.glisse,q?dist(k,col3(J.P,2),q)+.2:0))return;}this.D=D;}      // jusqu'où il y a des noms, ou jusqu'à l'adresse cherchée
  // La faire tourner de l'angle a (vers la droite) autour du point (x, y) de l'écran, ou de son centre. Les noms se retournent d'eux-mêmes pour rester lisibles.
  pivote(J,a,x,y){if(!this.iP||!this.rz||!a)return;const k=J.M.k,O=[0,0,1],p=x===undefined?O:this.leve_(J,x,y),d=dist(k,O,p),T=d>1e-6?mul3(vise(k,O,p),avance(k,d)):I3();this.D=norme(k,mul3(mul3(mul3(T,tourne(a)),inv3(k,T)),this.D||I3()));}
  // un repère sous le doigt ? sinon, le point touché et son carrefour
  repereA(J,x,y,f=1){const n=this.cv.width;let b=-1,m=n*.045*f;J.reperes.forEach((r,i)=>{const p=J.point(r),s=p&&this.P(app3(this.iP,p)),d=s?Math.hypot(s[0]-x,s[1]-y):1e9;if(d<m){m=d;b=i;}});return b;}
  lieuA(J,x,y){const k=J.M.k,n=this.cv.width;if(!this.iP||Math.hypot(x-n/2,y-n/2)>n/2)return null;const X=app3(inv3(k,this.iP),this.leve_(J,x,y));let c=null,m=1e9;for(const q of this.L){const d=dist(k,X,col3(q.rel,2));if(d<m){m=d;c=q;}}return c&&[X,c];}
  // le milieu de la carte, dans le repère de la ville : là où est le joueur, ou là où l'on a fait glisser le plan
  milieu(J){return this.D?mul3(J.P,inv3(J.M.k,this.D)):J.P;}
  // Le halo bleu : de quel côté faire glisser la carte pour trouver la rue. Un quart du bord, tourné vers elle depuis le milieu du plan ; on le suit, et il s'éteint quand le nom de la rue apparaît.
  zone(J){const b=J.but,k=J.M.k;if(!b||J.passages||J.i==='libre'||!J.muet||!J.muet()||!['boite','immeuble','lampe','destin'].includes(b.genre))return null;const q=b.pt||J.point(b),W=this.milieu(J);return !q||dist(k,q,col3(W,2))<1e-6?null:direction(k,W,q);}
  // la rue cherchée est-elle écrite sur le plan ? Celle de l'adresse ; pour un réverbère ou un rendez-vous, l'une des deux qui se croisent là
  rueEcrite(J){const b=J.but,p=J.M.p,E=this.ecritesK;if(!E)return false;return b.j!==undefined?E.has(J.cleR(b.a,(b.j+(b.c||0))%p)):[...Array(p).keys()].some(e=>E.has(J.cleR(b.etre?b.etre.a:b.a,e)));}
  // la part de chaque direction du bord de la carte (de 0 à 1) qui tombe dans le quart de milieu phi
  bordZone(J,phi){const N=240,o=[];for(let i=0;i<N;i++){const t=2*Math.PI*i/N,w=Math.max(0,Math.min(1,(Math.PI/4+.22-Math.abs(ecart(Math.atan2(Math.cos(t),-Math.sin(t))-phi)))/.44));o.push(w*w*(3-2*w));}return o;}
  // Le halo tourne avec la carte. Pour le reste (une autre lettre, une lettre qu'on dépasse en faisant glisser le plan), il rejoint sa place en glissant, à 170° par seconde au plus : il ne saute jamais. Il s'efface en fondu dès que la rue cherchée est écrite, et ne revient que si elle ne l'est plus depuis un moment.
  halo(J,g,n,temps){const t=(temps??performance.now())/1000,H=this.H_||(this.H_={t:-9,a:0,ec:-9}),k=J.M.k,neuf=t-H.t>.6||H.M!==J.M||H.phi===undefined,dt=neuf?0:Math.max(0,t-H.t),z=this.zone(J),W=mul3(inv3(k,J.H),this.milieu(J));H.t=t;H.M=J.M;
    if(z===null){H.a=0;H.phi=undefined;return;}
    if(neuf){H.phi=z;H.ec=-9;}else H.phi=glisse(k,H.W,W,H.phi,z,dt);H.W=W;const phi=H.phi;
    if(this.rueEcrite(J))H.ec=t;const but=t-H.ec>.5?1:0;H.a=neuf?but:Math.max(0,Math.min(1,H.a+(but?1:-1)*dt/.35));if(H.a<=0)return;
    const m=this.bordZone(J,phi).map(x=>x*H.a),N=m.length,S=112;if(!this.hT){this.hT=document.createElement('canvas');this.hT.width=this.hT.height=S;}
    const c=this.hT.getContext('2d'),I=c.createImageData(S,S),D=I.data,V=[34,132,255];for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i+=4){const X=(x+.5)/S*2-1,Y=(y+.5)/S*2-1,h=Math.hypot(X,Y);if(h<.7)continue;const a=(Math.atan2(Y,X)/(2*Math.PI)+1)%1*N,j=Math.floor(a),f=a-j,w=m[j%N]*(1-f)+m[(j+1)%N]*f,u=Math.min(1,(h-.7)/.3);D[i]=V[0];D[i+1]=V[1];D[i+2]=V[2];D[i+3]=255*.92*w*u*u;}
    c.putImageData(I,0,0);g.save();g.imageSmoothingEnabled=true;g.drawImage(this.hT,0,0,n,n);g.restore();this.hM=[m,V];}
  // les carrefours à dessiner : ceux qui entourent le joueur, ou ceux qui entourent le milieu de la carte quand on l'a fait glisser
  liste(J){const M=J.M,k=M.k,P=M.P;if(!this.D||k>0)return J.vus_;const X=col3(mul3(J.P,inv3(k,this.D)),2);let c={a:J.ici.a,rel:I3()},m=dist(k,X,[0,0,1]);for(let i=0;i<24;i++){let b=null;for(let e=0;e<M.p;e++){const rel=mul3(c.rel,P.pas[e]),d=dist(k,X,col3(rel,2));if(d<m-1e-9){m=d;b=[e,rel];}}if(!b)break;c={a:P.va(c.a,b[0]),rel:norme(k,b[1])};}
    const cle=P.cle(c.a);if(this.lC===cle&&this.lI===J.ici)return this.lL;this.lC=cle;this.lI=J.ici;const T=J.vus_.carte;return this.lL=P.autour(c.a,k<0?4.4:J.dmax||4.6,k<0?420:260).map(q=>{const v=T.get(q.cle);return v&&!v.loin?v:{a:q.a,cle:q.cle,n:q.n,rel:mul3(c.rel,q.rel)};});}
  // où se pose un point : au milieu de la chaussée la plus proche, ou là où l'on touche si c'est dans un square
  visePoint(J,x,y){const l=this.lieuA(J,x,y);if(!l)return null;const [X,c]=l;return [J.dansSquare(c,X)?X:J.surAxe(c,X),c];}
  pointA(J,x,y,f=1){const n=this.cv.width;let b=-1,m=n*.04*f;J.trajet.forEach((r,i)=>{if(!i)return;const p=J.point(r),s=p&&this.P(app3(this.iP,p)),d=s?Math.hypot(s[0]-x,s[1]-y):1e9;if(d<m){m=d;b=i;}});return b;}
  // ce qu'un clic en (x, y) effacerait : un repère, quel que soit l'outil, ou un point de l'itinéraire, si l'on tient le crayon ou la gomme (elle vise plus large) ; sinon null, et le clic pose
  cible(J,x,y,outil){const go=outil==='gomme',f=go?1.6:1,q=this.repereA(J,x,y,f),at=o=>{const s=this.P(app3(this.iP,J.point(o)));return Math.hypot(s[0]-x,s[1]-y);};if(outil!=='rond'&&!go)return q<0?null:{t:'repere',i:q,o:J.reperes[q]};
    let i=this.pointA(J,x,y,f);if(q>=0&&(i<0||at(J.reperes[q])<at(J.trajet[i])))return {t:'repere',i:q,o:J.reperes[q]};if(i<0){const v=J.trajet.length&&this.visePoint(J,x,y),w=v&&this.P(app3(this.iP,v[0]));if(w)i=this.pointA(J,w[0],w[1]);}return i<0?null:{t:'point',i,o:J.trajet[i]};}      // le point se pose au milieu de la rue, à côté du curseur : recommencer au même endroit l'enlève
  // un point de l'itinéraire : un petit disque plein, des mêmes bleus que les tirets et les flèches
  rond(g,x,y,n){for(const [r,co] of [[.0125,'#0b3fb4'],[.0072,'#9ccfff']]){g.beginPath();g.arc(x,y,n*r,0,7);g.fillStyle=co;g.fill();}}
  icone(J,o,n){return o.grand&&J.i!=='libre'?Math.max(1,n/125):Math.max(1,Math.round(n/84));}      // la taille d'un point d'icône
  dessine(J,nom,px,o={}){
    const cv=this.cv,g=this.x,M=J.M,k=M.k,n=px;if(cv.width!==n){cv.width=cv.height=n;}if(!o.grand||J.i==='libre'||this.DM!==M){this.D=null;this.DM=M;}
    // la carte déplacée ne bouge plus avec le joueur : qu'il tourne ou qu'il marche, seule sa flèche bouge
    {const W=mul3(inv3(k,J.H),J.P);if(this.D&&this.W&&W.some((v,i)=>v!==this.W[i]))this.D=norme(k,mul3(this.D,mul3(inv3(k,this.W),W)));this.W=W;}const r=n/2-2,c=n/2,iP=this.iP=this.D?mul3(this.D,inv3(k,J.P)):inv3(k,J.P);this.L=this.liste(J);
    nom=this.nom=PROJ[k].includes(nom)?nom:PROJ[k][0];const demi=nom==='demiplan',globe=nom==='globe';
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.save();g.beginPath();if(demi)g.rect(2,2,n-4,n-4);else g.arc(c,c,r,0,7);g.fillStyle=o.fond||'#10163a';g.fill();g.clip();
    const z=o.grand&&!globe&&J.i!=='libre'&&!J.passages&&ZOOM[J.nom]||1;
    const rz=this.rz=r*z,P=v=>{const q=projette(k,nom,v);return q&&[c+q[0]*rz,demi?c+r-(q[1]+1)*r:c-q[1]*rz];};this.P=P;const cib=this.cib=o.crayon&&o.outil?this.cible(J,o.crayon.x*n,o.crayon.y*n,o.outil):null;
    // chaque carrefour : la chaussée (claire si l'on y est déjà passé), puis les maisons, de la couleur de leur façade
    const C=J.passages||M.style==='couloirs',O=[0,0,1],lim=k<0?(o.grand?4.1:3.3):99,F=this.formes(M),lo=F.infinis&&!C?1e5:30,tr=(R,l)=>{let n=0;for(const p of l){const s=P(app3(R,p));if(!s||Math.abs(s[0])>lo*n0||Math.abs(s[1])>lo*n0)return false;n++?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}return true;},n0=n,
      // sur la sphère, un pâté qui contient le point opposé au joueur entoure toute la carte : c'est son extérieur qu'il faut peindre
      autour=(R,l)=>{if(k<=0)return false;let t=0,w=0,q=null;for(const p of [...l,l[0]]){const v=app3(R,p),a=Math.atan2(v[0],v[1]);if(q!==null)t+=ecart(a-q);q=a;w+=v[2];}return w<0&&Math.abs(t)>3.2;},
      // sur le globe, un contour s'arrête à l'horizon et le suit jusqu'à l'endroit où il revient ; face : 1 devant, -1 derrière, vu par transparence
      coupe=(x,R,l,face=1)=>{const v=l.map(p=>app3(R,p)),N=v.length,i0=v.findIndex(p=>p[2]*face>0);if(i0<0)return false;let sort=null;x.moveTo(c+v[i0][0]*rz,c+v[i0][1]*rz);for(let i=1;i<=N;i++){const a=v[(i0+i-1)%N],b=v[(i0+i)%N],da=a[2]*face>0,db=b[2]*face>0;
          if(da!==db){const t=a[2]/(a[2]-b[2]),h=Math.atan2(a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t);if(da){sort=h;x.lineTo(c+Math.cos(h)*rz,c+Math.sin(h)*rz);}else{const e=ecart(h-sort);x.arc(c,c,rz,sort,sort+e,e<0);}}if(db)x.lineTo(c+b[0]*rz,c+b[1]*rz);}x.closePath();return true;},
      trace=(R,l)=>{if(globe)return coupe(g,R,l);if(!autour(R,l))return tr(R,l);g.rect(-n,-n,3*n,3*n);let i=0;for(const p of l){let v=app3(R,p);if(v[2]<-.985){const h=Math.hypot(v[0],v[1])||1e-9,s=Math.sqrt(1-.985*.985)/h;v=[v[0]*s,v[1]*s,-.985];}const s=P(v);if(!s)return false;i++?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}g.closePath();return true;};
    const pl=!C&&(M.style==='ville'||k>0);
    g.fillStyle=C?'#5a4a20':pl?JAUNE:'#3d4668';      // un plan de ville : toutes les rues du même jaune. Les mêmes couleurs partout, dans l'envers aussi
    g.fillRect(0,0,n,n);
    const INF=!C&&F.infinis,BL=INF||!C&&nom!=='gnomonique'&&F.blocs,faits=new Set(),conn=new Set();if(BL)for(const q of this.L)if(J.connus.has(q.cle))for(let j=0;j<M.p;j++)conn.add(M.P.cleBloc(q.a,j));
    const claire=R=>{if(k>0&&!globe&&R[8]<-.6)return;g.beginPath();if(globe?coupe(g,R,F.tuile):tr(R,F.tuile)){g.fillStyle=g.strokeStyle=C?'#eed070':pl?'#f6e6b4':'#ffe9b0';g.fill();if(BL){g.lineWidth=1.2;g.stroke();}}};
    if(BL)for(const q of this.L)if(J.connus.has(q.cle))claire(mul3(iP,q.rel));      // un pâté peint d'un seul contour déborde sur les carrefours voisins : toutes les chaussées claires passent donc avant le premier pâté
    for(const q of this.L){const R=mul3(iP,q.rel),d=dist(k,O,col3(R,2));if(d>lim)continue;if(k>0&&nom==='gnomonique'&&R[8]<.2)continue;const vu=J.connus.has(q.cle);
      if(vu&&!BL)claire(R);
      const D=C?null:J.decor(q);
      for(let j=0;j<M.p;j++){let vb=vu;if(BL){const b=M.P.cleBloc(q.a,j);if(faits.has(b))continue;faits.add(b);vb=conn.has(b);}const l=INF?INF[j][d<.9?2:d<2?1:0]:BL?BL[j]:d<2.3||k>=0?F.coins[j]:F.gros[j];g.beginPath();const au=!globe&&autour(R,l);if(!trace(R,l))continue;const t=C?null:(M.teintes||FACADES)[D.coins[j].t],m=vb?1:pl?.8:.62,f=k<0&&d>2?Math.max(.35,1-(d-2)*.45):1;const sq=!C&&J.vide&&J.vide(q,j);const at=C&&J.i==='libre'&&J.vide(q,j);g.fillStyle=at?(vu?'#e8c96a':'#a88a3c'):C?(vu?'#8a6a28':'#4a3a18'):sq?(vb?'#9cc07e':'#86aa6c'):`rgb(${t[0]*m*f|0},${t[1]*m*f|0},${t[2]*m*f+(1-f)*40|0})`;g.fill(au?'evenodd':'nonzero');if(pl&&!au){g.lineWidth=1.4;g.strokeStyle=g.fillStyle;g.stroke();}
        if((d<1.7||k>=0)&&!sq){g.beginPath();if(globe)trace(R,l);else if(BL){if(tr(R,l))g.closePath();}else tr(R,F.facades[j]);g.lineWidth=Math.max(.6,n*.004);g.strokeStyle='rgba(16,18,40,.9)';g.stroke();}}
      if(J.passages)for(let e=0;e<M.p;e++){const t=J.passages.get(J.cleBord(q,e));if(t==='libre')continue;g.beginPath();if(tr(R,F.portes[e])){g.lineWidth=Math.max(1.5,n*.02);g.strokeStyle=t==='tache'?'#b06a3a':t==='verte'?'#40d080':'#1a1408';g.stroke();}}}
    if(globe){const T=this.cG||(this.cG=document.createElement('canvas')),t=T.getContext('2d'),tous=(face,f)=>{const v=new Set();t.beginPath();for(const q of this.L){const R=mul3(iP,q.rel);for(let j=0;j<M.p;j++){if(BL){const b=M.P.cleBloc(q.a,j);if(v.has(b))continue;v.add(b);}coupe(t,R,BL?BL[j]:F.coins[j],face);}}t.fill();};
      // les rues de l'autre face, à travers les pâtés de celle-ci
      if(T.width!==n)T.width=T.height=n;t.globalCompositeOperation='source-over';t.clearRect(0,0,n,n);t.fillStyle=C?'#eed070':'#fff';t.beginPath();t.arc(c,c,rz,0,7);t.fill();t.globalCompositeOperation='destination-out';tous(-1);t.globalCompositeOperation='destination-in';tous(1);g.globalAlpha=.14;g.drawImage(T,0,0);g.globalAlpha=1;
      // le globe s'assombrit vers son bord
      const o=g.createRadialGradient(c,c,rz*.62,c,c,rz);o.addColorStop(0,'rgba(8,12,40,0)');o.addColorStop(.7,'rgba(8,12,40,.16)');o.addColorStop(1,'rgba(8,12,40,.5)');g.fillStyle=o;g.fillRect(0,0,n,n);}
    if(o.nu){g.restore();g.beginPath();g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.014);g.strokeStyle='#c8d2f6';g.stroke();return;}
    // la rue où l'on marche, prolongée tout droit : une géodésique ; avec trois ou cinq rues par carrefour, aucune ne se prolonge, et l'on s'arrête au carrefour suivant
    if(!J.passages){const ici=mul3(iP,J.ici.rel),l=mul3(ici,M.P.rot[J.rueE||0]);g.beginPath();const D=k<0?4:k>0?Math.PI:9;let on=false;for(let i=0;i<=80;i++){const s=P(app3(l,polaire(k,0,M.p%2?i/40*M.a:(i/40-1)*D)));if(s)on&&Math.abs(s[0])<4*n?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);on=!!s;}g.lineWidth=Math.max(1.5,.016*n);g.strokeStyle='#f6b25a';g.stroke();}
    this.hM=null;
    // l'itinéraire. D'abord où il passe, et ses points ; puis les noms des rues, qui l'évitent quand ils peuvent ; enfin ses tirets, interrompus autour des points. Le tout, dessiné à part, se pose avec une seule et même transparence ; les noms s'écrivent par-dessus, sans liseré là où ils le croisent, pour qu'on le voie jusque dans le creux des lettres.
    let ecrire=[];const legs=[],ronds=[];this.sousNom=[];if(!J.passages&&J.i!=='libre'){const pts=J.trajet.map(q=>J.point(q)),aj=(a,b,plein)=>{const d=a&&b?dist(k,a,b):0;if(d<1e-6)return;const m=mul3(iP,vise(k,a,b)),l=[];for(let i=0;i<=80;i++){const s=P(col3(mul3(m,avance(k,d*i/80)),2));l.push(s&&Math.abs(s[0])<4*n&&Math.abs(s[1])<4*n?s:null);if(plein&&i%2&&l[i])this.sousNom.push(l[i]);}legs.push([l,plein]);};
      for(let i=1;i<pts.length;i++)aj(pts[i-1],pts[i],1);if(o.crayon&&o.outil==='rond'&&!cib){const v=this.visePoint(J,o.crayon.x*n,o.crayon.y*n);if(v)aj(pts.length?pts[pts.length-1]:col3(J.P,2),v[0],0);}
      pts.forEach((q,i)=>{const s=i&&q&&P(app3(iP,q));if(s&&Math.hypot(s[0]-c,s[1]-c)<r){ronds.push(s);this.sousNom.push([s[0],s[1],1]);}});}
    if(o.grand&&!C){const u=this.icone(J,o,n),pris=this.squares(J,g,P,iP,n,u,null);if(!demi)ecrire=this.rues(J,g,P,iP,n,pris)||[];if(!demi)this.halo(J,g,n,o.temps);this.squares(J,g,P,iP,n,u,pris);}      // d'abord les rues : ce sont elles que citent les adresses
    if(legs.length||ronds.length){const T=this.cT||(this.cT=document.createElement('canvas'));if(T.width!==n)T.width=T.height=n;const t=T.getContext('2d');t.clearRect(0,0,n,n);t.lineCap=t.lineJoin='round';const pres=(s,q,r)=>q&&Math.hypot(s[0]-q[0],s[1]-q[1])<r*n;
      for(const [lw,co] of [[.021,'#0b3fb4'],[.0095,'#9ccfff']]){t.lineWidth=lw*n;t.strokeStyle=co;for(const [l,plein] of legs){const de=l[0],e=l[80];t.globalAlpha=plein?1:.55;t.beginPath();let on=false;for(const s of l){if(!s||pres(s,de,.022)||pres(s,e,.034)){on=false;continue;}on?t.lineTo(s[0],s[1]):t.moveTo(s[0],s[1]);on=true;}t.setLineDash([n*.01,n*.022]);t.lineDashOffset=-n*.012;t.stroke();t.setLineDash([]);
        let f=null;if(e)for(let i=79;i>=0&&!f;i--)if(l[i]&&!pres(l[i],e,.03))f=l[i];if(f){const h=Math.atan2(e[1]-f[1],e[0]-f[0]),x=e[0]-Math.cos(h)*n*.026,y=e[1]-Math.sin(h)*n*.026;t.beginPath();for(const q of [-1,1]){t.moveTo(x,y);t.lineTo(x-Math.cos(h+q*.65)*n*.018,y-Math.sin(h+q*.65)*n*.018);}t.stroke();}}}
      t.globalAlpha=1;for(const s of ronds)this.rond(t,s[0],s[1],n);g.globalAlpha=.76;g.drawImage(T,0,0);g.globalAlpha=1;}
    for(const f of ecrire)f();
    for(const d of J.traits||[]){g.beginPath();let on=false;for(const p of d.pts){const s=P(app3(iP,p));if(!s||Math.abs(s[0])>4*n||Math.abs(s[1])>4*n){on=false;continue;}on?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);on=true;}g.lineWidth=Math.max(1.5,.02*n);g.strokeStyle=d.c;g.stroke();}
    const c0=c,u=this.icone(J,o,n),pose=(p,f)=>{if(!p)return;const v=app3(iP,p);let s=P(v);if(!s&&globe){const h=Math.hypot(v[0],v[1])||1e-9;s=[c+v[0]/h*rz,c+v[1]/h*rz];}if(!s)return;if(!demi){const dx=s[0]-c,dy=s[1]-c,l=Math.hypot(dx,dy),m=r-8*u;if(l>m)s=[c+dx*m/l,c+dy*m/l];}else s=[Math.max(6*u,Math.min(n-6*u,s[0])),Math.max(6*u,Math.min(n-6*u,s[1]))];f(Math.round(s[0]),Math.round(s[1]));};
    const R=(x,y,w,h,co)=>{g.fillStyle=co;g.fillRect(x*u,y*u,w*u,h*u);},ic=f=>(x,y)=>{g.save();g.translate(x,y);f();g.restore();};
    const poste=ic(()=>{R(-3,-4,6,7,'#1a1010');R(-2,-3,4,5,'#ff5a3c');R(-1,-2,2,2,'#ffd0a0');}),let_=ic(()=>{R(-5,-4,10,8,'#1a1420');R(-4,-3,8,6,'#fff2cf');R(-4,-3,1,1,'#a08a60');R(3,-3,1,1,'#a08a60');R(-3,-2,1,1,'#a08a60');R(2,-2,1,1,'#a08a60');R(-1,-1,2,2,'#d23c32');}),
      bas=ic(()=>{R(-4,-3,8,6,'#1c2a3a');R(-3,-4,6,8,'#1c2a3a');R(-3,-2,6,4,'#8ccbe6');R(-2,-3,4,6,'#8ccbe6');R(-1,-1,2,2,'#f4fbff');}),por=ic(()=>{R(-3,-5,6,10,'#2a2008');R(-2,-4,4,8,'#f6c834');R(1,0,1,1,'#7a5a10');}),lam=ic(()=>{                                            // un réverbère : lanterne, mât, socle
        const n='#141624',f='#dfe6ff';R(-1,-9,3,3,n);R(-4,-8,9,7,n);R(-1,-2,3,6,n);R(-3,3,7,3,n);R(0,-8,1,1,f);R(-2,-7,5,1,f);R(-3,-6,7,1,f);R(-2,-5,5,3,'#ffb43c');R(-1,-5,3,3,'#fff0b0');R(-1,-2,3,1,f);R(0,-1,1,5,f);R(-2,4,5,1,f);}),
      pag=ic(()=>{R(-4,-5,9,11,'#1a1420');R(-3,-4,7,9,'#fff8e4');R(3,-4,1,1,'#1a1420');R(2,-4,1,2,'#c4b890');R(-2,-3,1,7,'#e08a80');for(let i=0;i<3;i++)R(0,-2+2*i,3,1,'#5a6a9a');}),mt=ic(()=>{R(-5,-5,10,10,'#141624');R(-4,-4,8,8,'#f6ecd0');R(-3,-3,1,6,'#8c2a22');R(2,-3,1,6,'#8c2a22');R(-2,-2,1,2,'#8c2a22');R(1,-2,1,2,'#8c2a22');R(-1,-1,2,2,'#8c2a22');}),
      bal=ic(()=>{R(-4,-7,8,8,'#1a1420');R(-3,-8,6,10,'#1a1420');R(-3,-6,6,6,'#d84a3a');R(-1,-7,2,8,'#f6e8c4');R(-3,-5,1,4,'#f6e8c4');R(2,-5,1,4,'#f6e8c4');R(-2,2,4,4,'#1a1420');R(-1,3,2,2,'#b07a40');}),bali=ic(()=>{R(-4,-4,8,8,'#0a0c18');R(-3,-3,6,6,'#2a2c44');R(-1,-1,2,2,'#e8b060');}),
      cha=ic(()=>{const T=['.##.....##.','#nn#...#nn#','#nnn###nnn#','#nnnnnnnnn#','#nyynnnyyn#','#nyonnnoyn#','#nnnnpnnnn#','.#nnnnnnn#.','..#rrrrr#..','...##g##...'],C={'#':'#e4e6ff',n:'#15151f',y:'#ffd84a',o:'#15151f',r:'#d83a30',p:'#d88a90',g:'#ffe08a'};T.forEach((l,y)=>[...l].forEach((q,x)=>C[q]&&R(x-5,y-5,1,1,C[q])));}),fac=ic(()=>{R(-3,-3,6,3,'#4666c0');R(-3,0,6,1,'#1a1a28');R(-2,1,4,3,'#e8c0a0');});
    if(!J.passages){if(M.style==='jardin'&&!M.gare)pose(col3(J.H,2),bas);if(!M.gare)pose(app3(J.H,col3(J.devant(0,0,.5),2)),poste);if(!(J.buts||[]).some(b=>b.genre==='metro'))for(const g of J.metros||[]){const q=J.point(g);if(q&&(M.gare||dist(k,O,app3(iP,q))<2.6))pose(q,mt);}
      if(o.grand&&M.square()&&J.sqB){const vb=new Set();for(const c of this.L)for(let j=0;j<M.p;j++)if(J.vide(c,j)){const b=M.P.cleBloc(c.a,j);if(vb.has(b)||J.sqB.has(b))continue;vb.add(b);if(J.milieu(b)!=='metro')continue;const s=P(app3(mul3(mul3(iP,c.rel),M.P.rot[j]),M.V0));if(s&&Math.hypot(s[0]-c0,s[1]-c0)<r-9*u)mt(Math.round(s[0]),Math.round(s[1]));}}}
    const muet=!!J.muet&&J.muet();      // quand on a un itinéraire ou deux noms de rues, le plan ne montre pas les lettres : on les cherche, du côté du halo bleu
    for(const b of J.buts||[]){if(b.genre==='poste'||muet&&['boite','immeuble','lampe','destin'].includes(b.genre)||b.genre==='passeur'||J.o&&J.o.t==='entre'||!b.pt&&!b.a)continue;const p=b.pt||J.point(b);pose(p,b.genre==='jaune'||b.genre==='passage'?por:b.genre==='lampe'?lam:b.genre==='metro'?mt:b.genre==='nacelle'?bal:b.genre==='balise'?bali:b.genre==='immeuble'?por:b.genre==='facteur'?fac:b.genre==='page'?pag:let_);}
    if(J.chat&&J.chat.m)pose(col3(J.chat.m,2),cha);
    if(J.double&&J.double.et==='vient'&&J.guide.m)pose(col3(J.guide.m,2),fac);
    if(!J.passages&&J.i!=='libre')for(const m of J.reperes){const p=J.point(m);if(p)pose(p,(x,y)=>dessineRepere(g,m.sorte,x,y,u));}
    // le joueur
    let s=demi?P([0,0,1]):[c,c],cap=0;if(this.D){const D=this.D,p=col3(D,2),q=col3(mul3(D,avance(k,.02)),2);s=P(p);const t=P(q);if(s&&t)cap=Math.atan2(t[0]-s[0],s[1]-t[1]);if(!s){const l=Math.hypot(p[0],p[1])||1;s=[c+p[0]/l*9*n,c+p[1]/l*9*n];}const l=Math.hypot(s[0]-c,s[1]-c),m=r-9*u;if(l>m)s=[c+(s[0]-c)*m/l,c+(s[1]-c)*m/l];}      // sorti du plan, il reste au bord, du côté où il est
    g.save();g.translate(Math.round(s[0]),Math.round(s[1]));g.rotate(cap);g.beginPath();g.moveTo(0,-6*u);g.lineTo(4*u,5*u);g.lineTo(0,2.5*u);g.lineTo(-4*u,5*u);g.closePath();g.fillStyle='#fff';g.strokeStyle='#101430';g.lineWidth=1.5*u;g.stroke();g.fill();g.restore();
    // ce que le prochain clic effacera : un anneau rouge, barré
    const barre=(c,R)=>{const q=J.point(c),s=q&&P(app3(iP,q));if(s){const d=R*.72;for(const [e,co] of [[n*.0095,'#2a0d10'],[n*.005,'#ff5a4a']]){g.lineWidth=e;g.strokeStyle=co;g.beginPath();g.arc(s[0],s[1],R,0,7);g.moveTo(s[0]-d,s[1]-d);g.lineTo(s[0]+d,s[1]+d);g.stroke();}}};
    if(o.tout){for(const t of J.trajet.slice(1))barre(t,n*.021);for(const m of J.reperes)barre(m,n*.036);}else if(cib)barre(cib.o,cib.t==='point'?n*.021:n*.036);      // la gomme tenue appuyée : tout est barré
    if(o.crayon&&o.outil==='gomme')dessineRepere(g,'gomme',o.crayon.x*n+4*u,o.crayon.y*n-4*u,u);      // son coin est sur le curseur
    else if(cib){if(!o.souris)ic(()=>dessineRepere(g,'crayon',4.5*u,4.5*u,u))(Math.round(o.crayon.x*n),Math.round(o.crayon.y*n));}
    else if(o.crayon&&o.outil==='rond'){const v=this.visePoint(J,o.crayon.x*n,o.crayon.y*n),s=v&&P(app3(iP,v[0]));if(s){g.globalAlpha=.6;this.rond(g,s[0],s[1],n);g.globalAlpha=1;}if(!o.souris)ic(()=>dessineRepere(g,'crayon',4.5*u,4.5*u,u))(Math.round(o.crayon.x*n),Math.round(o.crayon.y*n));}else if(o.crayon&&o.outil){g.globalAlpha=.75;dessineRepere(g,o.outil,o.crayon.x*n,o.crayon.y*n,u);g.globalAlpha=1;}
    g.restore();g.beginPath();if(demi){g.moveTo(2,n-2);g.lineTo(n-2,n-2);}else g.arc(c,c,r,0,7);g.lineWidth=Math.max(1.5,n*.012);g.strokeStyle=o.bord||'#c8d2f6';g.stroke();
    if(this.hM){const [m,V]=this.hM,N=m.length;g.strokeStyle=`rgb(${V})`;const W=i=>Math.round((m[i%N]+m[(i+1)%N])*8)/16;let i0=0;while(i0<N&&W(i0)===W(i0+N-1))i0++;for(let i=i0;i<i0+N;){let j=i+1;while(j<i0+N&&W(j)===W(i))j++;if(W(i)>.02){g.globalAlpha=W(i);g.beginPath();g.arc(c,c,r,2*Math.PI*i/N,2*Math.PI*j/N);g.stroke();}i=j;}g.globalAlpha=1;}}
  // le nom des squares, droit, au milieu de leur pelouse, quand elle est assez large ; sous l'icône s'il y a une bouche de métro
  // Premier passage (deja vide) : seulement la place des icônes ; second passage : on écrit, là où aucune rue n'est écrite.
  squares(J,g,P,iP,n,u,deja){const M=J.M,k=M.k,pris=[];if(!M.square()||!J.nomSquare)return pris;const vus=new Set(),mis=[],moi=P(app3(iP,col3(J.P,2)))||[-n,-n],fam=getComputedStyle(document.body).fontFamily;g.textAlign='center';g.textBaseline='middle';
    for(const c of this.L)for(let j=0;j<M.p;j++){if(!J.vide(c,j))continue;const b=M.P.cleBloc(c.a,j);if(vus.has(b))continue;vus.add(b);const R=mul3(mul3(iP,c.rel),M.P.rot[j]),v=app3(R,M.V0),s=P(v);if(!s||k>0&&v[2]<-.6||Math.hypot(s[0]-moi[0],s[1]-moi[1])<n*.08)continue;      // celui où l'on se trouve est déjà écrit en haut de l'écran
     
      let l=1e9;for(let i=0;i<M.q;i++){const q=P(app3(R,col3(mul3(mul3(vise(k,M.V0,M.P0),tourne(2*Math.PI*i/M.q)),avance(k,dist(k,M.V0,M.P0))),2)));if(!q){l=0;break;}l=Math.min(l,Math.hypot(q[0]-s[0],q[1]-s[1]));}
      if(l<n*.02)continue;const L=J.nomSquare(b).split(' ');g.font=`100px ${fam}`;const w=Math.max(...L.map(t=>g.measureText(t).width)),t0=l*150/w;if(t0<n*.016)continue;const t=Math.max(n*.027,Math.min(n*.036,t0)),y=J.milieu(b)==='metro'?5.5*u+t*.95:0,W=w*t/200;      // le nom peut déborder un peu sur la rue : un liseré clair le détache
      if(Math.hypot(Math.abs(s[0]-n/2)+W,Math.abs(s[1]+y-n/2)+t)>n*.485||mis.some(q=>Math.abs(q[0]-s[0])<q[2]+W&&Math.abs(q[1]-s[1]-y)<t*2))continue;if(!deja){if(y)pris.push([s[0],s[1]],[s[0]-4*u,s[1]],[s[0]+4*u,s[1]]);continue;}if(deja.some(q=>q.length>2&&Math.abs(q[0]-s[0])<W+t*.6&&Math.abs(q[1]-s[1]-y)<t*1.6))continue;mis.push([s[0],s[1]+y,W]);
      g.font=`${t}px ${fam}`;g.lineJoin='round';g.lineWidth=t*.28;g.strokeStyle='#c2dba6';g.fillStyle='#24401c';for(const f of ['strokeText','fillText'])L.forEach((q,i)=>g[f](q,s[0],s[1]+y+(i-(L.length-1)/2)*t*.95));}return pris;}
  // Les noms des rues, écrits sur la chaussée en suivant sa courbe, comme sur un plan de ville : seulement là où elle est assez large pour les porter.
  // Chaque nom est accroché au milieu d'un tronçon : quand on marche, il se déplace avec la rue, et ne change de tronçon que si l'ancien ne convient plus.
  rues(J,g,P,iP,n,place){const M=J.M,k=M.k;if(M.style==='couloirs')return;const odd=M.p%2,LT=odd?M.a:k>0?1.1:2.4*(k?1:2);      // trois ou cinq rues par carrefour : le nom change à chaque carrefour, et doit tenir sur son tronçon
    this.ecrites=new Set();this.ecritesK=new Set();const ecrire=[],T=2.4,N=16,O=[0,0,1],fam=getComputedStyle(document.body).fontFamily,R=n/2-3,moi=P(app3(iP,col3(J.P,2)))||[-n,-n];if(this.rM!==M){this.rM=M;this.choix=new Map();}g.textAlign='center';g.textBaseline='middle';
    const l=new Map();for(const c of this.L){if(!this.D&&c.n>5)break;const C=mul3(iP,c.rel);if(k&&dist(k,O,col3(C,2))>2.6)continue;for(let e=0;e<M.p;e++){const b=M.P.cleBord(c.a,e),m=mul3(mul3(C,M.P.rot[e]),avance(k,M.a)),d=dist(k,O,col3(m,2)),q=J.cleR(c.a,e);let v=l.get(q);if(!v)l.set(q,v={d:9e9,nom:()=>J.plaqueRue(c.a,e),t:[]});if(k>0&&!odd&&!v.t.some(x=>x.b===c.cle+'x'))v.t.push({b:c.cle+'x',m:mul3(C,M.P.rot[e]),d:dist(k,O,col3(C,2))+.01});      // une ville de trois rues : le nom peut aussi se poser sur un carrefour
      if(k>0&&d>(odd?1.5:2.1))continue;if(v.t.some(x=>x.b===b))continue;v.t.push({b,m,d});v.d=Math.min(v.d,d);
      }}
    const sous=this.sousNom||[],essai=(x0,nom,dec=0,ech=1,evite=0)=>{const x=dec?{m:mul3(x0.m,avance(k,dec*M.a))}:x0,[a,b]=[-1,1].map(s=>P(col3(mul3(x.m,droite(k,s*M.s)),2)));if(!a||!b)return null;let t=ech*Math.min(n*.036,Math.hypot(a[0]-b[0],a[1]-b[1])*.7);if(t<n*.024)return null;g.font=`${t}px ${fam}`;if(nom.call)nom=nom();let L=g.measureText(nom).width*1.05;const pt=[],cum=[0];
      for(let i=-N;i<=N;i++){const q=P(col3(mul3(x.m,avance(k,i/N*LT)),2));if(!q)return null;pt.push(q);if(i>-N)cum.push(cum[cum.length-1]+Math.hypot(q[0]-pt[pt.length-2][0],q[1]-pt[pt.length-2][1]));}
      const c0=cum[N];if(odd){const d=2*Math.min(c0,cum[cum.length-1]-c0)*.92;if(L>d){t*=d/L;L=d;if(t<n*.023)return null;}}const en=x=>{let i=1;while(i<cum.length-1&&cum[i]<x)i++;const t=(x-cum[i-1])/(cum[i]-cum[i-1]||1),a=pt[i-1],b=pt[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])];};if(c0<L/2||cum[cum.length-1]-c0<L/2)return null;
      const pl=[];for(let i=-3;i<=3;i++){const s=en(c0+i*L/6);if(Math.hypot(s[0]-n/2,s[1]-n/2)>R-t*.6||Math.hypot(s[0]-moi[0],s[1]-moi[1])<n*.055||place.some(q=>Math.hypot(q[0]-s[0],q[1]-s[1])<t*1.25)||evite&&sous.some(q=>(evite>1||q[2])&&Math.hypot(q[0]-s[0],q[1]-s[1])<t*1.1))return null;pl.push(s);}return {t,L,c0,en,pl};};
    for(const [q,v] of [...l].sort((a,b)=>a[1].d-b[1].d)){const av=this.choix.get(q);v.t.sort((a,b)=>(b.b===av)-(a.b===av)||a.d-b.d);let r=null;// au milieu d'un tronçon si possible ; sinon un peu décalé, ou un peu plus petit : une rue proche ne reste pas sans nom
      // et d'abord là où l'itinéraire ne passe pas ; sinon par-dessus lui, qui s'interrompt
      let sur=0;for(const evite of sous.length?[2,1,0]:[0]){for(const [dec,ech] of odd?[[0,1]]:[[0,1],[.35,1],[-.35,1],[0,.8],[.35,.8],[-.35,.8],[.6,.8],[-.6,.8]]){for(const x of v.t){if(dec&&x.d>v.d+M.a*2.2)continue;r=essai(x,v.nom,dec,ech,evite);if(r){this.choix.set(q,x.b);break;}}if(r)break;}if(r){sur=sous.length&&evite<2;break;}}if(!r)continue;v.nom=v.nom();this.ecrites.add(v.nom);this.ecritesK.add(q);place.push(...r.pl.map(q=>[q[0],q[1],1,r.t]));
      ecrire.push(()=>{const {t,L,c0,en}=r,mi=en(c0),sens=Math.cos(mi[2])<-1e-6||Math.abs(Math.cos(mi[2]))<1e-3&&Math.sin(mi[2])>0?-1:1;g.font=`${t}px ${fam}`;g.lineJoin='round';g.lineWidth=t*.22;g.strokeStyle='#f0d791';g.fillStyle=sur?'#2c1d08':'#4a3512';
      for(const f of sur?['fillText']:['strokeText','fillText']){let x=c0-sens*L/2;for(const ch of v.nom){const w=g.measureText(ch).width*1.05,s=en(x+sens*w/2);x+=sens*w;g.save();g.translate(s[0],s[1]);g.rotate(s[2]+(sens<0?Math.PI:0));g[f](ch,0,0);g.restore();}}});}return ecrire;}
}
