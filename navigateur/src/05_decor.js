// ---------------------------------------------------------------------------------------------
// Maillages. Chaque sommet porte un point et une normale de l'espace courbe à trois dimensions,
// en coordonnées (x, y, z, w) : y est la hauteur. Un point du sol b monté de h est (C(h)·b, S(h)).
// ---------------------------------------------------------------------------------------------
const SOLS=200;                                                                              // une couche de texture à partir de 200 est un sol ; en dessous, un mur ou un objet
const K_FACADE=0,K_UNI=1,K_SOL=2,K_LAMPE=3,K_FEU=4,K_PLAQUE=5,K_ENCRE=6,K_FEUILLE=7,K_SPRITE=8,K_ENSEIGNE=9,K_PORTE=10,K_VIT=11,K_BAIE=12,K_NAPPE=13;                                       // K_PORTE : les vieilles portes des couloirs, qui gardent la lumière et la palette ambrées
class Maille{
  constructor(M){this.M=M;this.f=[];this.n=0;this.c=[255,255,255];this.l=0;this.g=K_UNI;}
  mat(l,g=K_UNI,c=[255,255,255]){this.l=l;this.g=g;this.c=c;return this;}
  sommet(p,n,u,v,c=this.c){this.f.push(p[0],p[1],p[2],p[3],n[0],n[1],n[2],n[3],u,v,c[0]|c[1]<<8|c[2]<<16|0xff000000,this.l|this.g<<8);this.n++;}
  quad(P,N,uv,c){const t=[0,1,2,0,2,3];for(const i of t)this.sommet(P[i],N.length===4&&N[0].length?N[i]:N,uv[i][0],uv[i][1],c&&c[0].length?c[i]:c);}
  donnees(){const a=new ArrayBuffer(this.f.length*4),F=new Float32Array(a),U=new Uint32Array(a);for(let i=0;i<this.f.length;i+=12){for(let j=0;j<10;j++)F[i+j]=this.f[i+j];U[i+10]=this.f[i+10];U[i+11]=this.f[i+11];}return F;}
}
// point et base orthonormée (droite, haut, avant) au point du repère m, à la hauteur h (rayons de courbure)
function leve(k,b,h){const c=Ck(k,h);return k?[c*b[0],Sk(k,h),c*b[1],c*b[2]]:[b[0],h,b[1],1];}
function hautVec(k,b,h){return k?[-k*Sk(k,h)*b[0],Ck(k,h),-k*Sk(k,h)*b[1],-k*Sk(k,h)*b[2]]:[0,1,0,0];}
const plat=v=>[v[0],0,v[1],v[2]];
// Un mur : repère W (origine au bord de la tuile, avançant vers le carrefour), u le long du mur, n vers la rue, h en hauteur, tout en mètres
class Mur{
  constructor(B,W,sig){this.B=B;this.W=W;this.sig=sig;this.k=B.M.k;this.U=B.M.U;}
  rep(u,n){const k=this.k;return mul3(mul3(this.W,avance(k,u*this.U)),droite(k,this.sig*n*this.U));}
  pt(u,n,h){return leve(this.k,col3(this.rep(u,n),2),h*this.U);}
  norm(u,n,h,d){const m=this.rep(u,n);if(d==='n')return plat(col3(m,0).map(t=>t*this.sig));if(d==='-n')return plat(col3(m,0).map(t=>-t*this.sig));if(d==='u')return plat(col3(m,1).map(t=>-t));if(d==='-u')return plat(col3(m,1));const v=hautVec(this.k,col3(m,2),h*this.U);return d==='h'?v:v.map(t=>-t);}
  // rectangle dans le plan du mur, texture en modules (u) et en étages (h)
  face(u0,u1,h0,h1,n,uv,c){const P=[[u0,h0],[u1,h0],[u1,h1],[u0,h1]];this.B.quad(P.map(([u,h])=>this.pt(u,n,h)),P.map(([u,h])=>this.norm(u,n,h,'n')),uv,c);}
  libre(P,d,uv,c){this.B.quad(P.map(q=>this.pt(...q)),P.map(q=>this.norm(q[0],q[1],q[2],d)),uv||[[0,0],[1,0],[1,1],[0,1]],c);}
  boite(u0,u1,n0,n1,h0,h1,c,sans=''){const z=[[0,0],[1,0],[1,1],[0,1]];
    if(!sans.includes('n'))this.libre([[u0,n1,h0],[u1,n1,h0],[u1,n1,h1],[u0,n1,h1]],'n',z,c);
    if(!sans.includes('h'))this.libre([[u0,n0,h1],[u1,n0,h1],[u1,n1,h1],[u0,n1,h1]],'h',z,c);
    if(!sans.includes('b'))this.libre([[u0,n0,h0],[u1,n0,h0],[u1,n1,h0],[u0,n1,h0]],'-h',z,c);
    if(!sans.includes('u')){this.libre([[u1,n0,h0],[u1,n1,h0],[u1,n1,h1],[u1,n0,h1]],'u',z,c);this.libre([[u0,n0,h0],[u0,n1,h0],[u0,n1,h1],[u0,n0,h1]],'-u',z,c);}}
}
const DOME=.13;                                                                            // hauteur du dôme pavé d'un rond-point sans horloge
const TROT=.18,PLACE=.35;                                                                   // hauteur du trottoir ; le bord de la place, juste après la barrière
const PORTAIL=[10,3,54,80];                                                                 // l'ouverture du portail de la Poste, sur un module de 64 x 80
const TREMIE={a:1,l:1.7};                                                                    // bouche de métro : demi-largeur et demi-longueur de l'ouverture dans la chaussée
// l'escalator double du métro : pied à 1,3 m du bord, 30 degrés, avec un arrondi au départ ; hauteur des marches à la distance t du bord
const ESC={t0:1.3,T:12,x:1.05,l:.5,v:.75},montee=t=>{const s=t-ESC.t0;return s<0?0:s<.8?.577*s*s/1.6:.577*(s-.4);};
const VO=1.62,VB=[...Array(10).keys()].map(i=>Math.sin(i*Math.PI/18)),voute=b=>VO*Math.sqrt(Math.max(0,1-b*b));                  // la voûte du métro : flèche au-dessus du haut des murs, et son profil presque en plein cintre, qui quitte le mur à la verticale ; de l'axe (0) au mur (1), à angles égaux
const HL=2.8*26/80;                                                                         // hauteur du lambris des couloirs
const HE=3.2,HM=2.8,MZ=1.5;                                                                // hauteur d'un étage, d'un couloir, du bandeau qui porte les enseignes entre le rez-de-chaussée et le premier
class Decor{
  constructor(M,tx,ts){
    this.M=M;this.tx=tx;this.ts=ts;const k=M.k,s=M.s;this.k=k;
    this.W=[M.repMur(s,0,1),M.repMur(s,1,-1)];this.sig=[1,-1];
    this.L=dist(k,col3(this.W[0],2),M.P0)/M.U;                                             // longueur d'un pan de mur, en mètres
    {const p=[0,1].map(c=>col3(new Mur({M},this.W[c],this.sig[c]).rep(this.L*.7,0),2));this.demi=Math.abs(direction(k,vise(k,M.P0,p[0]),p[1]))/2;}      // le demi-angle de la maison à l'angle de la rue : il dépend de la courbure, pas seulement du nombre de rues
    this.nm=Math.max(2,Math.min(14,Math.round(this.L/2.56)));this.lm=this.L/this.nm;
    this.porteU=(1.5)*this.lm;                                                             // les portes sont au deuxième module depuis le milieu de la rue
    this.lots={};this.construit();
  }
  lot(nom,f){const B=new Maille(this.M);f(B,(i,x=0)=>new Mur(B,x?this.M.repMur(this.M.s+x*this.M.U,i,this.sig[i]):this.W[i],this.sig[i]));this.lots[nom]={v:B.donnees(),n:B.n};}
  long(off){const M=this.M,c=M.coin(M.s+off*M.U);if(!c)return null;return dist(M.k,col3(M.repMur(M.s+off*M.U,0,1),2),c)/M.U;}
  construit(){
    const st=this.M.style;
    if(st==='couloirs'){this.couloirs();return;}
    if(st==='jardin'){this.jardin();return;}
    for(const s of [0,1,2,3])for(const e of this.M.etages)for(const l of [0,1])this.lot(`mai${s}${e}${l}`,(B,m)=>this.maison(B,m,s,e,l));
    for(const e of this.M.etages)for(const l of [0,1])this.lot(`mai4${e}${l}`,(B,m)=>this.maison(B,m,0,e,l,1));for(const p of [0,1])this.lot(p?'bou4':'bop4',(B,m)=>this.devantures(B,m,4,p));
    this.lot('sol',(B,m)=>this.sol(B,m,6));this.lot('sol1',(B,m)=>this.sol(B,m,2));
    for(const s of [0,1,2,3]){this.lot('bop'+s,(B,m)=>this.devantures(B,m,s,0));this.lot('bou'+s,(B,m)=>this.devantures(B,m,s,1));for(const l of [0,1])this.lot('ens'+s+l,(B,m)=>this.enseignes(B,m,s,l));}
    this.lot('lanterne',(B,m)=>this.lanterne(B));
    this.lot('poste',(B,m)=>this.poste(B,m));this.lot('jaune',(B,m)=>{const w=m(0),u=this.porteU,h=this.lm/2;B.mat(this.tx.jaune);w.face(u-h,u+h,0,HE,.03,[[0,1],[1,1],[1,0],[0,0]]);B.mat(this.tx.blanc,K_FEU,[255,214,90]);w.boite(u-.16,u+.16,.2,.5,2.95,3.3);});
    this.lot('craie',(B,m)=>{const w=m(0),u=this.porteU;B.mat(this.tx.craie);w.face(u-.42,u+.42,1.0,2.05,-.3,[[0,1],[1,1],[1,0],[0,0]]);});
    for(const c of [0,1])this.lot('plaque'+c,(B,m)=>{const w=m(c),L=this.L,a=c?1:0;B.mat(0,K_PLAQUE);w.libre([[L-2.35,.17,3.0],[L-.15,.17,3.0],[L-.15,.17,3.36],[L-2.35,.17,3.36]],'n',[[a,1],[1-a,1],[1-a,0],[a,0]]);});
    for(let i=0;i<5;i++)for(let s=0;s<4;s++)this.lot('objet'+i+s,(B,m)=>this.objet(B,m,i,s));
    this.lot('place',(B,m)=>this.sol(B,m,6,1));this.lot('barrieres',B=>this.barrieres(B));this.lot('ilot',B=>this.ilot(B));this.lot('dome',B=>this.ilot(B,1));this.lot('solr',(B,m)=>this.sol(B,m,9,0,1));this.lot('solr1',(B,m)=>this.sol(B,m,3,0,1));this.lot('lanterner',B=>this.lanterne(B,this.M.PR||this.M.PL));this.bouche();
    if(this.M.square())this.square();
    this.lot('plat',B=>this.pave(B));                                                       // le plan nu : le pâté à plat, de la couleur de la façade
  }
  // --- une maison d'angle : deux façades, un toit, deux pignons
  // po : la maison de la Poste, un rez-de-chaussée de pierre avec un portail entre deux grandes baies ; les étages sont ceux de la rue
  maison(B,m,s,et,lod,po){
    const sm=po?4:s;
    const T=this.tx,N=this.nm,lm=this.lm,L=this.L,H=et*HE+MZ,q=(x0,x1,y0,y1,i,f)=>[[i+x0/64,-f+-1+y0/80],[i+x1/64,-f-1+y0/80],[i+x1/64,-f-1+y1/80],[i+x0/64,-f-1+y1/80]];
    for(let c=0;c<2;c++){const w=m(c);
      B.mat(T['mur'+s],K_FACADE);w.face(0,L,HE,HE+MZ,0,[[0,-.6],[N,-.6],[N,-.6-MZ/HE],[0,-.6-MZ/HE]]);
      for(let f=0;f<et;f++){const y=f*HE+(f?MZ:0),at=f===et-1&&s!==2;
        const type=i=>f?at?'attique'+s:'fen'+s:i===1?'porte'+s:this.metier(sm,c,i)>=0?'vit'+this.metier(sm,c,i):'fen'+s;
        if(lod&&f){B.mat(T[type(0)],K_FACADE);w.face(0,L,y,y+HE,0,[[0,-f],[N,-f],[N,-f-1],[0,-f-1]]);continue;}
        for(let i=0;i<N;i++){const ty=type(i),u0=i*lm,gd=po&&!f&&!c&&i<3&&(i===1||ty[0]==='v'),R=gd?i===1?PORTAIL:BAIE:ty[0]==='f'?RECT[s]:ty[0]==='a'?ATTIQUE[s]:ty[0]==='p'?PORTE:ty[0]==='v'?VITRINE:null;B.mat(T[gd&&!lod?'mur'+s:ty],K_FACADE);
          const X=x=>u0+x/64*lm,Y=v=>y+HE*(1-v/80);
          if(lod||!R){w.face(u0,u0+lm,y,y+HE,0,[[i,-f],[i+1,-f],[i+1,-f-1],[i,-f-1]]);continue;}
          const [x0,y0,x1,y1]=R,rc=(a,b,c1,d,n)=>w.face(X(a),X(c1),Y(d),Y(b),n,q(a,c1,d,b,i,f)),pr=ty[0]==='v'?.12:gd?.42:ty[0]==='p'?.34:.24;
          rc(0,0,64,y0,0);if(y1<80)rc(0,y1,64,80,0);rc(0,y0,x0,y1,0);rc(x1,y0,64,y1,0);if(ty[0]!=='v'&&!gd)rc(x0,y0,x1,y1,-pr);      // derrière une vitrine, la boutique est un lot à part (05_vitrines.js)
          const p=[[i+1/64,-f-1+.5],[i+3/64,-f-1+.5],[i+3/64,-f-1+.6],[i+1/64,-f-1+.6]],o=[150,150,160];
          w.libre([[X(x0),-pr,Y(y1)],[X(x0),0,Y(y1)],[X(x0),0,Y(y0)],[X(x0),-pr,Y(y0)]],'u',p,o);w.libre([[X(x1),-pr,Y(y1)],[X(x1),0,Y(y1)],[X(x1),0,Y(y0)],[X(x1),-pr,Y(y0)]],'-u',p,o);
          w.libre([[X(x0),-pr,Y(y0)],[X(x1),-pr,Y(y0)],[X(x1),0,Y(y0)],[X(x0),0,Y(y0)]],'-h',p,[110,110,124]);
          if(ty[0]==='f'||ty[0]==='a'){B.mat(T.blanc,K_UNI,[196,186,166]);w.boite(X(x0-4),X(x1+4),0,.13,Y(y1+3),Y(y1),undefined,'b');
            if(s===0&&f>1&&ty[0]==='f'&&i%2===0){B.mat(T.blanc,K_UNI,[170,162,148]);w.boite(X(8),X(56),0,.55,y+.12,y+.26);B.mat(T.grille,K_UNI);w.libre([[X(8),.52,y+.26],[X(56),.52,y+.26],[X(56),.52,y+1.15],[X(8),.52,y+1.15]],'n',[[0,.95],[1,.95],[1,0],[0,0]]);for(const x of [8,56])w.libre([[X(x),0,y+.26],[X(x),.52,y+.26],[X(x),.52,y+1.15],[X(x),0,y+1.15]],'u',[[0,.95],[.25,.95],[.25,0],[0,0]]);}
            if(s===2&&f){B.mat(T.blanc,K_UNI,[92,58,40]);w.boite(X(14),X(50),.02,.3,Y(y1+9),Y(y1+3));B.mat(T.fleurs,K_UNI,[[255,120,110],[255,206,96],[232,150,230]][(i+f+c)%3]);w.boite(X(15),X(49),.04,.34,Y(y1+4),Y(y1-3),undefined,'b');}}
          if(gd)continue;      // le portail et l'encadrement des baies : lot « poste »
          if(ty[0]==='v'){B.mat(T.store,K_FACADE);w.libre([[X(2),1.15,y+2.35],[X(62),1.15,y+2.35],[X(62),.02,y+2.95],[X(2),.02,y+2.95]],'h',[[i,.9],[i+1,.9],[i+1,.1],[i,.1]]);w.libre([[X(2),1.15,y+2.12],[X(62),1.15,y+2.12],[X(62),1.15,y+2.35],[X(2),1.15,y+2.35]],'n',[[i,.9],[i+1,.9],[i+1,.7],[i,.7]]);for(const e of [2,62])w.libre([[X(e),.02,y+2.12],[X(e),1.15,y+2.12],[X(e),1.15,y+2.35],[X(e),.02,y+2.95]],e<9?'-u':'u',[[i+.03,.9],[i+.1,.9],[i+.1,.7],[i+.03,.1]]);}
          if(ty[0]==='p'){B.mat(T.blanc,K_UNI,[150,146,150]);w.boite(X(x0-4),X(x1+4),0,.34,.12,.24,undefined,'b');w.libre([[X(x0),-pr,.24],[X(x1),-pr,.24],[X(x1),0,.24],[X(x0),0,.24]],'h');B.mat(T.blanc,K_UNI,[176,168,152]);w.boite(X(x0-5),X(x1+5),0,.32,Y(y0-5),Y(y0-8));}
        }
        if(!lod&&f&&s!==2){B.mat(T.blanc,K_FACADE,[230,226,216]);w.boite(0,L,0,.09,y-.07,y+.07,undefined,'u');}
        if(!lod&&!f){B.mat(T.blanc,K_FACADE,s===2?[112,82,62]:[230,226,216]);w.boite(0,L,0,.07,HE-.05,HE+.05,undefined,'u');}
      }
      if(!lod){B.mat(T.blanc,K_UNI,[58,62,74]);w.boite(.1,.2,.02,.12,.13,H,undefined,'hb');w.boite(.06,.24,.01,.14,H-.5,H-.2);   // descente d'eau, lampe de porte, soubassement
        if(s!==3&&!(po&&!c)){const u=1.5*lm;B.mat(T.blanc,K_UNI,[36,34,42]);w.boite(u-.1,u+.1,.0,.2,2.72,2.78);B.mat(T.blanc,K_FEU,[255,206,120]);w.boite(u-.07,u+.07,.03,.17,2.58,2.72,undefined,'h');}
        B.mat(T.blanc,K_FACADE,[150,146,150]);const xp=x=>(1+x/64)*lm;for(const [a,b] of po&&!c?[[0,xp(PORTAIL[0]-9)],[xp(PORTAIL[2]+9),L]]:[[0,xp(PORTE[0]-4)],[xp(PORTE[2]+4),L]])if(b>a+.02)w.boite(a,b,0,.06,.13,.5,undefined,'b');}   // le soubassement s'arrête de part et d'autre de la porte
      if(!lod)this.parure(B,m,c,s,et,H);
      // corniche, brisis d'ardoise et lucarnes
      B.mat(T.blanc,K_FACADE,[236,230,216]);w.boite(0,L+(lod?0:.1),0,.3,H-.16,H+.08,undefined,lod?'ub':'u');
      const off=1.3,l2=this.long(off),w2=m(c,off),hR=H+2.3;
      if(l2){B.mat(T.ardoise);const nS=lod?1:3;for(let i=0;i<nS;i++){const a=i/nS,b=(i+1)/nS;const P=[w.pt(a*L,0,H),w.pt(b*L,0,H),w2.pt(b*l2,0,hR),w2.pt(a*l2,0,hR)],n=w.norm(L/2,0,H,'n'),h=w.norm(L/2,0,H,'h'),nn=n.map((t,j)=>.87*t+.5*h[j]);B.quad(P,nn,[[a*N,1],[b*N,1],[b*N,.22],[a*N,.22]]);}
        if(!lod)for(let i=0;i<N;i+=(s===2?2:1)){const u=(i+.5)*lm;if(u>l2-.6)continue;B.mat(T.blanc,K_UNI,[188,180,166]);w.boite(u-.62,u+.62,-1.25,-.12,H+.2,H+1.85,undefined,'b');B.mat(T['fen1'],K_FACADE);w.face(u-.46,u+.46,H+.34,H+1.66,-.1,[[i+18/64,-et-1+58/80],[i+46/64,-et-1+58/80],[i+46/64,-et-1+20/80],[i+18/64,-et-1+20/80]]);B.mat(T.ardoise);w.boite(u-.72,u+.72,-1.3,.02,H+1.85,H+1.98);}
      }
      // pignon, au bord de la tuile
      const lim=this.pan(c),np=lod?1:3;B.mat(T.pignon);for(let i=0;i<np;i++){const a=-lim*i/np,b=-lim*(i+1)/np;w.libre([[0,a,0],[0,b,0],[0,b,i?hR:H+.1],[0,a,i?hR:H]],'-u',[[a/2.56,0],[b/2.56,0],[b/2.56,-hR/HE],[a/2.56,-hR/HE]]);if(!i&&np>1)w.libre([[0,a,H],[0,b,H],[0,b,hR],[0,-Math.min(off,-b),hR]],'-u',[[a/2.56,0],[b/2.56,0],[b/2.56,-.7],[0,-.7]]);}
      if(!lod){B.mat(T.pignon);const u=.5;w.boite(u,u+.9,-3,-2.2,hR,hR+1.3);B.mat(T.blanc,K_UNI,[150,84,60]);for(const d of [.04,.26,.48,.7])w.boite(u+d,u+d+.16,-2.7,-2.54,hR+1.3,hR+1.62+(d*50|0)%3*.07);}
    }
    // terrasse
    const hR=H+2.3,off=1.3,A=m(0,off),C=m(1,off),l2=this.long(off);B.mat(this.ts.gravier+SOLS);
    if(l2){const n=lod?2:4,up=A.norm(0,0,hR,'h'),lim=this.pan(0)-off,a=i=>A.pt(0,-lim*i/n,hR),b=i=>C.pt(0,-lim*i/n,hR),t=[[0,0],[2,0],[2,2],[0,2]];
      const P=A.pt(l2,0,hR);B.quad([P,a(0),b(0),P],up,t);for(let i=0;i<n;i++)B.quad([a(i),a(i+1),b(i+1),b(i)],up,t);}
    if(this.M.V0)this.combles(B,s,hR,lod,off);
  }
  // ce qu'on voit d'un ballon : sur chaque terrasse, une ou deux verrières, des souches de cheminées et, selon l'immeuble, un réservoir. Tout est placé sur la bissectrice du pâté, donc jamais à cheval sur le voisin.
  combles(B,s,hR,lod,off){const M=this.M,k=this.k,U=M.U,D=dist(k,M.P0,M.V0)/U,R=vise(k,M.P0,M.V0),G=this.tx.blanc,z=[[0,0],[1,0],[1,1],[0,1]],d0=off/Math.sin(Math.max(.3,this.demi)),at=(f,n=0)=>mul3(mul3(R,avance(k,f*U)),droite(k,n*U)),lar=f=>f*Math.tan(Math.min(1.1,this.demi))*.8;if(D-d0<4)return;
    const verriere=(f,n,l,p,h)=>{const F=at(f,n),q=(a,b,y)=>leve(k,col3(mul3(mul3(F,avance(k,a*U)),droite(k,b*U)),2),(hR+y)*U),nn=(x,y,w)=>{const a=plat(col3(F,1).map(v=>-v)),d=plat(col3(F,0)),t=hautVec(k,col3(F,2),hR*U);return a.map((v,i)=>v*x+d[i]*y+t[i]*w);},m=.28,c=[62,70,96],v=[118,150,186];
      for(const [e,g,o] of [[-1,0,0],[1,0,0],[0,-1,1],[0,1,1]]){B.mat(G,K_UNI,c);const P=o?[[-p,g*l],[p,g*l]]:[[e*p,-l],[e*p,l]];B.quad([q(...P[0],0),q(...P[1],0),q(...P[1],m),q(...P[0],m)],nn(e,g,0),z);}
      const N=lod?1:3;for(const g of [-1,1])for(let i=0;i<N;i++){const a=-p+2*p*i/N+(lod?0:.05),b=-p+2*p*(i+1)/N-(lod?0:.05);B.mat(G,s&1||lod?K_UNI:K_UNI,s===2?[232,196,118]:v);B.quad([q(a,g*l,m),q(b,g*l,m),q(b,0,m+h),q(a,0,m+h)],nn(0,g*.6,.8),z);}
      if(!lod){B.mat(G,K_UNI,c);for(const g of [-1,1])B.quad([q(-p,g*l,m-.005),q(p,g*l,m-.005),q(p,0,m+h-.02),q(-p,0,m+h-.02)],nn(0,g*.6,.8),z);}for(const g of [-1,1]){B.mat(G,K_UNI,c);B.quad([q(g*p,-l,m),q(g*p,l,m),q(g*p,0,m+h),q(g*p,0,m+h)],nn(g,0,0),z);}};
    const f1=Math.max(d0+2.4,D*.42),f2=Math.min(D-1.6,f1+3.6);verriere(f1,0,Math.min(1.1,lar(f1)*.7),1.5,.65);
    if(!lod){const f=Math.min(D-1,d0+1.5+(s&1)*.5);if(lar(f)>.8)for(const g of [-1,1])if(s!==1||g>0)this.pose(B,at(f+.8,g*Math.min(lar(f),2.2)),'souche',hR,.95,s);
      if(s===3&&f2-f1>2.6&&lar(f2)>1.6)this.pose(B,at(f2+.3,0),'reservoir',hR,.8,.4);else if(s!==1&&f2-f1>2.6)verriere(f2,0,.7,.9,.45);}}
  // ce qui distingue un immeuble de son voisin : 0 pierre de taille, balcon continu à l'étage noble et sous l'attique ; 1 brique, chaînes d'angle en pierre ; 2 pans de bois ; 3 enduit, une travée en bow-window
  parure(B,m,c,s,et,H){
    const T=this.tx,G=T.blanc,N=this.nm,lm=this.lm,L=this.L,w=m(c),Pi=[214,206,190],y=f=>f*HE+(f?MZ:0),R=RECT[s];
    const filant=(h,d,ht)=>{const w2=m(c,-d),l2=this.long(-d)||L,n=3,up=w.norm(L/2,0,h,'h');B.mat(G,K_FACADE,[206,198,182]);w2.face(0,l2,h,h+.13,0,[[0,0],[1,0],[1,1],[0,1]]);
      for(let i=0;i<n;i++)for(const [z,q] of [[h+.13,1],[h,-1]]){const P=[w.pt(L*i/n,0,z),w.pt(L*(i+1)/n,0,z),w2.pt(l2*(i+1)/n,0,z),w2.pt(l2*i/n,0,z)];B.quad(P,up.map(v=>v*q),[[0,0],[1,0],[1,1],[0,1]]);}
      B.mat(G,K_FACADE,[188,180,164]);for(let i=0;i<=N;i++)for(const e of i===0?[.14]:i===N?[-.14]:[-.42,.42]){const u=i*lm+e;w.boite(u-.07,u+.07,0,d*.8,h-.2,h);}
      B.mat(T.grille,K_UNI);w2.face(0,l2,h+.13,h+.13+ht,.02,[[0,.95],[l2/1.95,.95],[l2/1.95,.95-ht/.93],[0,.95-ht/.93]]);w.libre([[.03,0,h+.13],[.03,d,h+.13],[.03,d,h+.13+ht],[.03,0,h+.13+ht]],'-u',[[0,.95],[.25,.95],[.25,.95-ht/.93],[0,.95-ht/.93]]);
      B.mat(G,K_UNI,[34,36,46]);w2.boite(0,l2,-.03,.05,h+.11+ht,h+.16+ht,undefined,'uv');};
    const fleurs=(x0,x1,h,n0,n1,k)=>{B.mat(G,K_UNI,[[92,58,40],[70,84,74],[116,74,56]][k%3]);w.boite(x0,x1,n0,n1,h,h+.17);B.mat(T.fleurs,K_UNI,[[255,120,110],[255,206,96],[232,150,230],[255,236,220]][k%4]);w.boite(x0+.03,x1-.03,n0+.01,n1+.03,h+.1,h+.36,undefined,'b');};
    if(s===0){filant(y(1),.55,.9);filant(y(et-1),.34,.62);for(const [i,f] of [[0,1],[3,1],[2,et-1]])if(i<N)fleurs((i+.22)*lm,(i+.78)*lm,y(f)+.14,f===1?.3:.1,f===1?.5:.3,i+c+f);}
    if(s===1||s===3)for(let f=1;f<et-1;f++)for(let i=0;i<N;i++){if(s===3&&i===2&&N>3)continue;const X=x=>(i+x/64)*lm,b=y(f)+HE*(1-R[3]/80),k=hache(i,f,s,c)%7;      // un garde-corps bas à chaque fenêtre, parfois une jardinière
      B.mat(T.grille,K_UNI);w.libre([[X(R[0]-1),.1,b],[X(R[2]+1),.1,b],[X(R[2]+1),.1,b+.42],[X(R[0]-1),.1,b+.42]],'n',[[0,.95],[.8,.95],[.8,.5],[0,.5]]);B.mat(G,K_UNI,[34,36,46]);w.boite(X(R[0]-2),X(R[2]+2),.07,.13,b+.41,b+.46);if(k<3)fleurs(X(R[0]),X(R[2]),b,.12,.32,k+c+i);}
    if(s===1){B.mat(G,K_FACADE,Pi);for(let j=0,h=.5;h<H-.4;j++,h+=.42){if(h>HE-.3&&h<HE+.2)continue;const l=j&1?.34:.52;w.boite(L-l,L,0,.045,h+.02,h+.4,undefined,'ub');w.boite(0,l*.8,0,.045,h+.02,h+.4,undefined,'vb');}      // les chaînes d'angle, une pierre longue, une courte
      for(let f=1;f<et-1;f++)for(let i=0;i<N;i++){const u=(i+.5)*lm,h=y(f)+HE*(1-R[1]/80);w.boite(u-.12,u+.12,.0,.1,h-.04,h+.3);w.boite(u-.72,u+.72,0,.12,h+.3,h+.4);}}      // la clé et le larmier au-dessus des fenêtres
    if(s===3&&N>3){const X=x=>(2+x/64)*lm,d=.55,y0=y(1),y1=y(et-1);for(let f=1;f<et-1;f++){const a=y(f);B.mat(T.fen3,K_FACADE);w.face(X(6),X(58),a,a+HE,d,[[2+6/64,-f],[2+58/64,-f],[2+58/64,-f-1],[2+6/64,-f-1]]);B.mat(T.mur3,K_FACADE);for(const [x,q] of [[6,'-u'],[58,'u']])w.libre([[X(x),0,a],[X(x),d,a],[X(x),d,a+HE],[X(x),0,a+HE]],q,[[.2,0],[.42,0],[.42,-.9],[.2,-.9]]);B.mat(G,K_FACADE,Pi);w.boite(X(5),X(59),0,d+.05,a-.09,a+.09);}
      B.mat(G,K_FACADE,Pi);w.boite(X(12),X(52),0,.36,y0-.26,y0-.09);w.boite(X(20),X(44),0,.18,y0-.42,y0-.26);w.boite(X(4),X(60),0,d+.08,y1-.06,y1+.14);B.mat(T.grille,K_UNI);w.face(X(6),X(58),y1+.14,y1+.74,d,[[0,.95],[1.2,.95],[1.2,.3],[0,.3]]);for(const [x,q] of [[6,'-u'],[58,'u']])w.libre([[X(x),0,y1+.14],[X(x),d,y1+.14],[X(x),d,y1+.74],[X(x),0,y1+.74]],q,[[0,.95],[.25,.95],[.25,.3],[0,.3]]);fleurs(X(12),X(52),y1+.15,d-.28,d-.06,c);}
    // la frise peinte sous la corniche, à la mode de Bruxelles et de Nancy
    if(s===1||s===3){const a=H-.92,b=H-.44;B.mat(T.frise,K_FACADE);w.face(0,L,a,b,.03,[[0,1],[Math.round(L/1.6),1],[Math.round(L/1.6),.5],[0,.5]]);B.mat(G,K_FACADE,Pi);w.boite(0,L,0,.06,a-.07,a,undefined,'uv');w.boite(0,L,0,.06,b,b+.06,undefined,'uv');}
    if(s===1){B.mat(G,K_FACADE,[196,186,168]);for(let f=0;f<et;f++)for(const v of [.38,.62]){const h=y(f)+HE*v;for(let i=0;i<N;i++){const X=x=>(i+x/64)*lm;if(f?0:i===1||this.metier(s,c,i)>=0)continue;const q=f===et-1?ATTIQUE[1]:R;w.boite(X(0),X(q[0]-3),0,.02,h,h+.09,undefined,'uvhb');w.boite(X(q[2]+3),X(64),0,.02,h,h+.09,undefined,'uvhb');}}}      // des lits de pierre claire dans la brique
    if(s===2){const b=[92,62,46],b2=[70,46,34];      // l'Alsace : les têtes de poutres sous chaque étage, des croix de bois dans le bandeau, un poteau cornier sculpté
      for(let f=1;f<et;f++){B.mat(G,K_UNI,b);w.boite(0,L,0,.2,y(f)-.1,y(f)+.08,undefined,'uv');B.mat(G,K_UNI,b2);for(let u=.25;u<L;u+=.64)w.boite(u-.07,u+.07,0,.17,y(f)-.27,y(f)-.1,undefined,'h');}
      B.mat(G,K_UNI,b2);const h0=HE+.16,h1=HE+MZ-.3;for(let i=0;i<N;i++){if(i===1||this.metier(s,c,i)>=0)continue;const u0=(i+.12)*lm,u1=(i+.88)*lm,um=(u0+u1)/2,e=.075;
        for(const [a0,a1] of [[u0,um],[um,u1]])for(const [z0,z1] of [[h0,h1],[h1,h0]])w.libre([[a0,.035,z0-e],[a1,.035,z1-e],[a1,.035,z1+e],[a0,.035,z0+e]],'n',[[0,0],[1,0],[1,1],[0,1]]);for(const u of [u0,um,u1])w.boite(u-.07,u+.07,0,.05,HE+.05,HE+MZ-.1,undefined,'hb');}
      B.mat(G,K_UNI,b);w.boite(L-.2,L,0,.1,.5,HE,undefined,'b');w.boite(L-.24,L,0,.16,HE-.5,HE-.3);w.boite(L-.24,L,0,.16,1.3,1.42);}
    if(s===3){B.mat(G,K_FACADE,Pi);for(let f=1;f<et-1;f++)for(let i=0;i<N;i++){if(i===2&&N>3)continue;const u=(i+.5)*lm,l=.66*lm*.62,h=y(f)+HE*(1-R[1]/80)+.12,n=7,P=(t,q)=>[u-l*q*Math.cos(t),.05,h+.34*q*Math.sin(t)];      // Nancy : un arc en anse de panier au-dessus de chaque fenêtre, et sa coquille
        for(let j=0;j<n;j++){const t0=Math.PI*j/n,t1=Math.PI*(j+1)/n;w.libre([P(t0,1),P(t1,1),P(t1,1.16),P(t0,1.16)],'n',[[0,0],[1,0],[1,1],[0,1]]);}w.boite(u-.1,u+.1,0,.1,h+.16,h+.46);}}
    if(s!==2){B.mat(G,K_FACADE,[206,198,182]);for(let u=.3;u<L-.2;u+=.62)w.boite(u,u+.18,0,.24,H-.34,H-.16,undefined,'h');}      // les modillons de la corniche
  }
  pan(c){const M=this.M,b=M.P.b;return (Math.min(b,3.2)-M.s)/M.U;}                           // du mur au centre du pâté, le long du bord de la tuile
  // --- le sol d'un secteur : chaussée puis trottoir
  sol(B,m,N,place,rond){
    const M=this.M,k=this.k,U=M.U,s=M.s,ja=M.style==='jardin',sc=Math.max(s-(ja?.7:1.5)*U,s*.55),Pc=M.coin(sc),up=b=>hautVec(k,b,0),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t));
    for(let c=0;c<2;c++){const sg=this.sig[c],ax=M.P.rot[c%M.p]||I3(),rep=mul3(ax,avance(k,M.a)),mil=col3(rep,2),q=col3(mul3(rep,droite(k,sg*s)),2),qc=col3(mul3(rep,droite(k,sg*sc)),2),O=[0,0,1];
      const rgs=ja?1:Math.round(M.a/U/.64)*.64/(M.a/U);                                        // un nombre entier de rangs jusqu'au milieu de la rue, où deux pavages se rejoignent
      const uv=p=>{const l=formeDe(k,[1,0,0],ax),f=forme(l,p),d=app3(inv3(k,ax),p);return [asinK(k,f)/U/5.12,(k<0?Math.atanh(Math.max(-.999999,Math.min(.999999,-d[1]/d[2]))):k>0?Math.atan2(-d[1],d[2]):-d[1])/U/5.12*rgs];};
      const tri=(a,b,c1,d,l,h,g=K_SOL)=>{B.mat(l+SOLS,g);const P=[a,b,c1,d];B.quad(P.map(p=>leve(k,p,h*U)),P.map(p=>up(p)),P.map(uv));};
      const axe=p=>{const l=app3(inv3(k,ax),p),x=-l[1]/l[2];return k<0?Math.atanh(Math.min(.9999999,x)):k>0?Math.atan2(-l[1],l[2]):x;},coupe=(A,Z)=>{let lo=0,hi=1;if(place)for(let i=0;i<40;i++){const m=(lo+hi)/2;if(axe(lp(A,Z,m))<M.TB+PLACE*U)lo=m;else hi=m;}return lo;},fa=coupe(O,mil),fc=coupe(Pc,qc),ray=(a,b)=>{let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(dist(k,O,lp(a,b,m))<M.RE)lo=m;else hi=m;}return hi;},tr=rond?ray(Pc,qc):0,bord=(t,D)=>{const C=lp(Pc,qc,t);return rond&&t<tr?lp(C,D,ray(C,D)):C;},nc=N>3?6:2,pas=(i,f)=>place?i<=3?f*i/3:f+(1-f)*(i-3)/(N-3):rond?i<=nc?tr*i/nc:tr+(1-tr)*(i-nc)/(N-nc):i/N;   // la place : des dalles jusqu'aux barrières
      // la chaussée qui mène à un giratoire : des bandes perpendiculaires à la rue, pour que les rangs de pavés restent droits jusqu'au cercle
      if(rond){const Cr=lp(Pc,qc,tr),x0=axe(Cr),nb=N>3?7:2,nv=N>3?3:1,su=t=>col3(mul3(ax,avance(k,t)),2),bd=i=>{if(i<0){const t=M.RE*.6;return [su(t),col3(mul3(mul3(ax,avance(k,t)),droite(k,sg*dist(k,Cr,su(x0)))),2)];}const C=lp(Pc,qc,tr+(1-tr)*i/nb);return [su(axe(C)),C];};
        for(let i=-1;i<nb;i++){const [A0,C0]=bd(i),[A1,C1]=bd(i+1);for(let j=0;j<nv;j++)tri(lp(A0,C0,j/nv),lp(A1,C1,j/nv),lp(A1,C1,(j+1)/nv),lp(A0,C0,(j+1)/nv),this.ts.paves,0);}}
      for(let i=0;i<N;i++){const a=pas(i,fa),b=pas(i+1,fa),e=pas(i,fc),f=pas(i+1,fc),A0=lp(O,mil,a),A1=lp(O,mil,b),D0=lp(M.P0,q,e),D1=lp(M.P0,q,f),C0=bord(e,D0),C1=bord(f,D1);
        const nv=N>3?3:1;if(!rond)for(let j=0;j<nv;j++)tri(lp(A0,C0,j/nv),lp(A1,C1,j/nv),lp(A1,C1,(j+1)/nv),lp(A0,C0,(j+1)/nv),ja?this.ts.allee:place&&i<3?this.ts.dalles:this.ts.paves,place&&i<3?TROT:0,ja||place&&i<3?K_UNI:K_SOL);
        const ht=ja?.13:TROT;tri(C0,C1,D1,D0,ja?this.ts.herbe:this.ts.dalles,ht,K_UNI);
        if(!ja&&N>3&&!(place&&i<3)){const t=.17*U/Math.max(.2*U,dist(k,C0,D0)),u=.17*U/Math.max(.2*U,dist(k,C1,D1));B.mat(this.tx.blanc,K_SOL,[176,173,190]);B.quad([C0,C1,lp(C1,D1,u),lp(C0,D0,t)].map(p=>leve(k,p,(TROT+.004)*U)),[up(C0),up(C1),up(C1),up(C0)],[[0,0],[1,0],[1,1],[0,1]]);}   // la pierre de bordure
        if(place&&i<3)continue;
        B.mat(this.tx.blanc,K_UNI,ja?[84,76,58]:[112,109,128]);const n=plat([0,1,2].map(j=>(A0[j]-C0[j])));const nl=Math.hypot(...n)||1;B.quad([leve(k,C0,0),leve(k,C1,0),leve(k,C1,ht*U),leve(k,C0,ht*U)],n.map(t=>t/nl),[[0,0],[1,0],[1,1],[0,1]]);}
      if(N>3&&!ja){const pq=(t,n)=>col3(mul3(mul3(ax,avance(k,t*U)),droite(k,sg*n*U)),2),bande=(t0,t1,n0,n1,co)=>{B.mat(this.tx.blanc,K_SOL,co);const P=[pq(t0,n0),pq(t1,n0),pq(t1,n1),pq(t0,n1)];B.quad(P.map(p=>leve(k,p,.014*U)),P.map(p=>up(p)),[[0,0],[1,0],[1,1],[0,1]]);},lp0=app3(inv3(k,ax),M.P0),t0=(k<0?Math.atanh(-lp0[1]/lp0[2]):k>0?Math.atan2(-lp0[1],lp0[2]):-lp0[1])/U+.1,tz=rond?Math.max(t0,Math.min(M.RE/U+2.6,M.a/U-3.2)):t0,bl=[212,208,191];
        if(place){const b=M.TB/U+PLACE,h=TROT*U,PA=lp(O,mil,fa),PC=lp(Pc,qc,fc),PB=lp(O,mil,fa*(1-.17/b)),PD=lp(Pc,qc,fc-.17*U/dist(k,Pc,qc)),X=[0,1,2,3].map(i=>[lp(PA,PC,i/3),lp(PB,PD,i/3)]);const N_=plat(col3(mul3(ax,avance(k,b*U)),1)).map(v=>-v);for(let i=0;i<3;i++){const [p,q]=X[i],[p1,q1]=X[i+1];B.mat(this.tx.blanc,K_SOL,[176,173,190]);B.quad([q,p,p1,q1].map(p=>leve(k,p,h+.004*U)),[up(q),up(p),up(p1),up(q1)],[[0,0],[1,0],[1,1],[0,1]]);B.mat(this.tx.blanc,K_UNI,[112,109,128]);B.quad([leve(k,p,0),leve(k,p1,0),leve(k,p1,h),leve(k,p,h)],N_,[[0,0],[1,0],[1,1],[0,1]]);}}else for(let n=.28;n<sc/U-.35;n+=.8)bande(tz,tz+1.7,n,n+.42,bl);}
      // dans le jardin, une bordure au bord de la tuile : le côté du pavage, visible dans l'allée
      if(!ja)continue;const r2=mul3(ax,avance(k,M.a-.22*U));B.mat(this.tx.blanc,K_SOL,ja?[118,94,58]:[120,118,140]);const e=[mil,qc,col3(mul3(r2,droite(k,sg*sc)),2),col3(r2,2)];B.quad(e.map(p=>leve(k,p,.012*U)),e.map(up),[[0,0],[1,0],[1,1],[0,1]]);
    }
    // le milieu d'un carrefour : des rangs de pavés en cercle autour de l'îlot, tenus par une bordure de pierre au ras du sol ; ou, dans le jardin, une rosace
    if(place)return;
    if(rond){const n=N>3?9:3,R0=M.IL-.02*U,R1=M.RE-.22*U,rg=Math.max(2,Math.round((R1-R0)/U/.6)),rm=Math.round(rg*.45),ray=r=>R0+(R1-R0)*r/rg,z=[[0,0],[1,0],[1,1],[0,1]];
      for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n,an=(r0,r1,uv)=>{const P=[polaire(k,a,r0),polaire(k,b,r0),polaire(k,b,r1),polaire(k,a,r1)];B.quad(P.map(p=>leve(k,p,.015*U)),P.map(up),uv);};
        B.mat(this.ts.rond+SOLS,K_SOL);for(const [q0,q1,w] of [[0,rm,1],[rm,rg,2]])for(let q=q0;q<q1;q+=N>3?2:9){const e=Math.min(q1,q+(N>3?2:9));an(ray(q),ray(e),[[i/n*w,q/8],[(i+1)/n*w,q/8],[(i+1)/n*w,e/8],[i/n*w,e/8]]);}
        B.mat(this.tx.blanc,K_SOL,[120,118,140]);an(R1,M.RE*1.002,z);}
      return;}
    const r=Math.min(3.2*U,M.s*.8),n=N>3?6:2;for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n;for(const [r0,r1] of N>3?[[0,r*.5],[r*.5,r]]:[[0,r]]){const P=[polaire(k,a,r0),polaire(k,b,r0),polaire(k,b,r1),polaire(k,a,r1)];B.mat((ja?this.ts.dalles:this.ts.rond)+SOLS,ja?K_UNI:K_SOL);const w=M.p*2;B.quad(P.map(p=>leve(k,p,.015*U)),P.map(up),[[a*w/6.2832,r0/U/5.12],[b*w/6.2832,r0/U/5.12],[b*w/6.2832,r1/U/5.12],[a*w/6.2832,r1/U/5.12]]);}}
  }
  // l'îlot d'un petit rond-point de village, un secteur à la fois : des dalles de niveau autour d'une horloge, ou un simple dôme de pavés, que les voitures peuvent mordre
  ilot(B,dome){const M=this.M,k=this.k,U=M.U,R=M.IL,n=6,p=(t,r)=>polaire(k,t,r),r1=R-.2*U,H=dome?r=>(DOME*(1-(r/R)**2)+.05)*U:()=>TROT*U,up=b=>hautVec(k,b,0),z=[[0,0],[1,0],[1,1],[0,1]],w=M.p*2/6.2832;
    for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n,an=(r0,r2,uv)=>{const O=[[a,r0],[b,r0],[b,r2],[a,r2]];B.quad(O.map(([t,r])=>leve(k,p(t,r),H(r))),O.map(([t,r])=>up(p(t,r))),uv?O.map(uv):z);};
      B.mat((dome?this.ts.rond:this.ts.dalles)+SOLS,dome?K_SOL:K_UNI);const uv=dome?([t,r])=>[t*w,r/U/5.12]:([t,r])=>{const q=p(t,r);return [q[0]/U/5.12,q[1]/U/5.12];};an(0,r1*.55,uv);an(r1*.55,r1,uv);
      B.mat(this.tx.blanc,K_SOL,[176,173,190]);an(r1,R);
      B.mat(this.tx.blanc,K_UNI,[112,109,128]);B.quad([leve(k,p(a,R),0),leve(k,p(b,R),0),leve(k,p(b,R),H(R)),leve(k,p(a,R),H(R))],plat(col3(mul3(tourne((a+b)/2),avance(k,R)),1)).map(v=>-v),z);}}
  // la barrière de ville française, au milieu de la chaussée : un cadre vert sombre à croix de Saint-André. On passe de part et d'autre.
  barrieres(B){const M=this.M,k=this.k,U=M.U,T=this.tx.blanc,a=.62,V=[42,78,72],C=[58,98,90],ax=M.P.rot[0]||I3(),R=(t,n)=>mul3(mul3(ax,avance(k,M.TB+t*U)),droite(k,n*U)),P=(n,h,t)=>leve(k,col3(R(t,n),2),(h+TROT)*U),nf=s=>plat(col3(mul3(ax,avance(k,M.TB)),1).map(v=>v*s));
    const barre=(n0,h0,n1,h1,e)=>{for(const s of [-1,1])B.quad([P(n0,h0,s*.02),P(n1,h1,s*.02),P(n1,h1+e,s*.02),P(n0,h0+e,s*.02)],nf(-s),[[0,1],[1,1],[1,0],[0,0]]);};
    B.mat(T,K_UNI,V);barre(-a,.2,a,.92,.05);barre(-a,.92,a,.2,.05);barre(-a,.17,a,.17,.05);for(const n of [-a,a])this.tour(B,R(0,n),6,0,1+TROT,.045,.045,undefined,1);
    B.mat(T,K_UNI,C);barre(-a-.06,.96,a+.06,.96,.08);}
  // feuillage : une masse sombre et pleine, puis les feuilles par-dessus, à la même échelle dans les deux sens
  feuillage(B,R,q,c){for(let i=1;i<c.length;i++){const [h0,r0]=c[i-1],[h1,r1]=c[i],e=Math.max(1.1,Math.max(r0,r1)*.9);B.mat(this.tx.blanc,K_FEUILLE,[30,52,34]);this.tour(B,R,q,h0+.04,h1+.02,r0*.87,r1*.87);B.mat(this.tx.feuille,K_FEUILLE);this.tour(B,R,q,h0,h1,r0,r1,undefined,0,[Math.max(1,Math.round(Math.max(r0,r1)*6.28/e)),h0/e,h1/e]);}}
  // un arbre modelé (ARBRES), haut de H, posé à la hauteur h0 : son tronc, une masse sombre au cœur de la couronne, puis les touffes ; de loin, moins de touffes, plus grandes
  arbre(B,R,h0,H,g,lod){
    const A=ARBRES[g%ARBRES.length],k=this.k,U=this.M.U,e=H/A.h,T=this.tx,Q=mul3(R,tourne(g*2.1)),pos=(x,z)=>mul3(mul3(Q,avance(k,x*U)),droite(k,z*U)),pt=(x,y,z)=>leve(k,col3(pos(x,z),2),(h0+y)*U),m0=pos(0,0),av=plat(col3(m0,1).map(v=>-v)),dr=plat(col3(m0,0)),ht=hautVec(k,col3(m0,2),0),dir=(x,y,z)=>av.map((v,i)=>v*x+dr[i]*z+ht[i]*y);
    B.mat(T.blanc,K_UNI);const V=[];for(let i=0;i<A.v.length;i+=3)V.push([A.v[i]*e,A.v[i+1]*e,A.v[i+2]*e]);
    if(lod)this.tour(B,R,4,h0,h0+H*.55,H*.028,H*.012,[88,64,50]);
    else for(let i=0;i<A.f.length;i+=3){const P=[0,1,2].map(j=>V[A.f[i+j]]),x=P[1].map((v,j)=>v-P[0][j]),y=P[2].map((v,j)=>v-P[0][j]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1,c=[104,76,58].map(v=>v*(.78+.26*((i*7)%5)/4)|0);for(const p of P)B.sommet(pt(...p),dir(n[0]/l,n[1]/l,n[2]/l),.5,.5,c);}
    const n=A.q.length/6,E=e*10,C=[];let y0=1e9,y1=0,cx=0,cz=0;for(let i=0;i<n;i++){const c=[0,1,2].map(j=>A.q[6*i+j]*E);C.push(c);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1]);cx+=c[0]/n;cz+=c[2]/n;}
    const ym=(y0+y1)/2,rm=Math.max(...C.map(c=>Math.hypot(c[0]-cx,c[2]-cz))),nq=lod?42:n,t=(lod?1.5:.92)*H/7;
    const D=mul3(pos(cx,cz),tourne(.3));for(const [a,b,p,q] of [[y0-.1*t,y0+(y1-y0)*.35,.3,.74],[y0+(y1-y0)*.35,y0+(y1-y0)*.75,.74,.62],[y0+(y1-y0)*.75,y1+.2*t,.62,.06]]){B.mat(T.blanc,K_FEUILLE,[34,58,40]);this.tour(B,D,lod?5:7,h0+a,h0+b,rm*p,rm*q);}
    B.mat(T.touffe,K_FEUILLE);for(let i=0;i<nq;i++){const c=C[i],N=[3,4,5].map(j=>A.q[6*i+j]/99),o=[c[0]-cx,(c[1]-ym)*.9,c[2]-cz],l=Math.hypot(...o)||1,O=o.map(v=>v/l);
      let a=[N[2],0,-N[0]],q=Math.hypot(...a);a=q<.1?[1,0,0]:a.map(v=>v/q);const b=[N[1]*a[2]-N[2]*a[1],N[2]*a[0]-N[0]*a[2],N[0]*a[1]-N[1]*a[0]],w=i*2.4,cw=Math.cos(w)*t,sw=Math.sin(w)*t,x=a.map((v,j)=>v*cw+b[j]*sw),y=a.map((v,j)=>b[j]*cw-v*sw);
      const cl=Math.min(255,255*(.56+.34*(c[1]-y0)/(y1-y0||1)+.2*Math.min(1,l/rm))*(.9+.14*((i*5)%7)/6))|0,no=dir(O[0]*.75,O[1]*.6+.4,O[2]*.75);
      B.quad([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,r_])=>pt(c[0]+x[0]*p+y[0]*r_,c[1]+x[1]*p+y[1]*r_,c[2]+x[2]*p+y[2]*r_)),no,[[0,1],[1,1],[1,0],[0,0]],[cl,cl,cl]);}
  }
  // une touffe d'herbe : trois brins croisés
  herbe(B,R,h0,e,g,co){const k=this.k,U=this.M.U;B.mat(this.tx.herbe,K_FEUILLE,co);for(let i=0;i<3;i++){const Q=mul3(R,tourne(g+i*Math.PI/3)),a=(x,y)=>leve(k,col3(mul3(Q,droite(k,x*e*U)),2),(h0+y*e)*U);B.quad([a(-.5,0),a(.5,0),a(.5,.62),a(-.5,.62)],hautVec(k,col3(R,2),0),[[0,1],[1,1],[1,.4],[0,.4]]);}}
  tour(B,R,n,h0,h1,r0,r1,c,cap,t){                                                             // tronc de cône à n pans autour du point R
    const k=this.k,U=this.M.U;const p=(a,r)=>col3(mul3(mul3(R,tourne(a)),avance(k,r*U)),2),nn=a=>plat(col3(mul3(R,tourne(a)),1).map(t=>-t));
    for(let i=0;i<n;i++){const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n,m=(a+b)/2;B.quad([leve(k,p(a,r0),h0*U),leve(k,p(b,r0),h0*U),leve(k,p(b,r1),h1*U),leve(k,p(a,r1),h1*U)],nn(m),t?[[i/n*t[0],-t[1]],[(i+1)/n*t[0],-t[1]],[(i+1)/n*t[0],-t[2]],[i/n*t[0],-t[2]]]:[[i/n,1],[(i+1)/n,1],[(i+1)/n,0],[i/n,0]],c);
      if(cap)B.quad([leve(k,p(a,r1),h1*U),leve(k,p(b,r1),h1*U),leve(k,col3(R,2),h1*U),leve(k,col3(R,2),h1*U)],hautVec(k,col3(R,2),0),[[0,0],[1,0],[1,1],[0,1]],c);}
  }
  // un réverbère à chaque angle du carrefour, comme sur la console : fonte bleu nuit, une barre pour l'échelle, une lanterne à quatre vitres
  lanterne(B,ou){const M=this.M,k=this.k,R=repere(k,ou||M.PL),T=this.tx.blanc,F=[74,89,123],N=[40,50,80];B.mat(T,K_UNI,N);this.tour(B,R,6,.13,.42,.17,.13,undefined,1);this.tour(B,R,6,.42,.58,.1,.07);B.mat(T,K_UNI,F);this.tour(B,R,6,.58,2.62,.045,.04);
    const X=mul3(R,avance(k,-.27*M.U));B.quad([[X,2.4],[mul3(R,avance(k,.27*M.U)),2.4],[mul3(R,avance(k,.27*M.U)),2.46],[X,2.46]].map(([m,h])=>leve(k,col3(m,2),h*M.U)),[1,0,0,0],[[0,0],[1,0],[1,1],[0,1]]);
    B.mat(T,K_UNI,N);this.tour(B,R,4,2.62,2.7,.06,.15,undefined,1);this.tour(B,R,4,3.16,3.22,.27,.27,undefined,1);this.tour(B,R,4,3.22,3.42,.25,.05);this.tour(B,R,4,3.42,3.52,.03,.01);B.mat(T,K_LAMPE,[255,236,196]);this.tour(B,R,4,2.7,3.16,.14,.23);
    B.mat(T,K_UNI,N);for(let i=0;i<4;i++){const q=(a,h)=>leve(k,col3(mul3(mul3(R,tourne(i*Math.PI/2+a)),avance(k,(h?.24:.15)*M.U)),2),(h?3.16:2.7)*M.U);B.quad([q(-.07,0),q(.07,0),q(.05,1),q(-.05,1)],[0,0,1,0],[[0,0],[1,0],[1,1],[0,1]]);}}
  // la Poste : enseigne au-dessus de sa porte seulement, lanterne rouge plus haut pour ne rien cacher, boîte sur le pan de mur libre (la fenêtre voisine est d'un côté ou de l'autre selon le style)
// La Poste, à l'ancienne : un portail de pierre en saillie, une haute porte vitrée derrière sa grille, une lanterne rouge de chaque côté, et deux baies à trois vantaux
  poste(B,m){const w=m(0),lm=this.lm,u=this.porteU,T=this.tx,G=T.blanc,Pi=[214,206,190],Ps=[178,170,154],F=[36,42,56],F2=[62,72,92],X=(x,i=1)=>(i+x/64)*lm,Y=v=>HE*(1-v/80),b=(...q)=>w.boite(...q),mat=(c,k=K_UNI)=>B.mat(G,k,c);
    const x0=X(PORTAIL[0]),x1=X(PORTAIL[2]),h1=Y(PORTAIL[1]),pl=9/64*lm,e0=.36;
    // la pierre : le perron, deux piliers, l'entablement, sa corniche
    mat(Ps);b(x0-.05,x1+.05,-.42,.3,.1,.27,undefined,'b');b(x0+.1,x1-.1,-.42,.12,.27,e0,undefined,'b');
    mat(Pi);for(const [p,q] of [[x0-pl,x0],[x1,x1+pl]]){b(p,q,0,.2,.1,h1+.02,undefined,'b');mat(Ps);b(p-.03,q+.03,0,.25,.1,.62,undefined,'b');mat(Pi);}
    b(x0-pl,x1+pl,0,.24,h1,3.74);mat([228,220,204]);b(x0-pl-.08,x1+pl+.08,0,.34,3.74,3.84);
    // l'enseigne, dans l'entablement
    mat([232,178,34],K_ENSEIGNE);b(x0-pl*.5,x1+pl*.5,.2,.28,3.18,3.66);B.mat(0,K_PLAQUE);w.libre([[x0-pl*.4,.285,3.21],[x1+pl*.4,.285,3.21],[x1+pl*.4,.285,3.63],[x0-pl*.4,.285,3.63]],'n',[[.16,1],[.84,1],[.84,0],[.16,0]]);
    // la porte : une verrière éclairée derrière une grille de barres droites, deux vantaux au milieu, une imposte
    mat([206,166,98],K_ENSEIGNE);w.face(x0,x1,e0,h1,-.4,[[0,0],[1,0],[1,1],[0,1]]);
    mat(F);const L=x1-x0,d=Math.min(.56,L*.3),n0=-.4,n1=-.33,ht=2.3;b(x0,x0+.06,n0,n1,e0,h1);b(x1-.06,x1,n0,n1,e0,h1);b(x0,x1,n0,n1,h1-.07,h1);b(x0,u-d,n0,n1,e0,e0+.42);b(u+d,x1,n0,n1,e0,e0+.42);b(x0,x1,n0,n1,ht,ht+.09);
    for(const g of [-1,1]){const p=u+g*d,q=g<0?x0:x1,me=(p+q)/2;b(p-.05,p+.05,n0,n1+.05,e0,ht+.09);b(me-.015,me+.015,n0,n1-.02,e0+.4,h1);for(const h of [1.2,1.75])b(Math.min(p,q),Math.max(p,q),n0,n1-.02,h-.015,h+.015);}
    for(const t of [-.5,0,.5])b(u+t*d-.015,u+t*d+.015,n0,n1-.02,ht,h1);b(x0,x1,n0,n1-.02,2.68,2.71);
    mat(F2);for(const g of [0,1]){const p=u-d+.05+g*(d-.05)+.012,q=p+d-.075;b(p,q,n0,n1,e0,1.02);b(p,q,n0,n1,ht-.1,ht);b(p,p+.07,n0,n1,1.02,ht-.1);b(q-.07,q,n0,n1,1.02,ht-.1);b((p+q)/2-.012,(p+q)/2+.012,n0,n1-.02,1.02,ht-.1);mat(F);b(p+.08,q-.08,n1,n1+.012,e0+.12,.92);mat([206,168,84]);b(g?p+.02:q-.05,g?p+.05:q-.02,n1,n1+.05,1.1,1.42);mat(F2);}
    // une lanterne rouge de chaque côté du portail
    for(const g of [-1,1]){const c=g<0?x0-pl/2:x1+pl/2,z=2.02;mat([40,36,44]);b(c-.05,c+.05,.2,.24,z+.86,z+1.06);b(c-.025,c+.025,.2,.62,z+.94,z+.99);
      for(const [a,co,e] of [[.15,[196,14,16],0],[.09,[246,40,26],.07],[.04,[255,120,64],.07]]){B.mat(G,K_FEU,co);b(c-a,c+a,.52-a,.52+a+(e?.008*(a<.05?2:1):0),z+.2+e,z+.68-e,undefined,'hb');}
      mat([46,14,18]);for(const a of [-1,1])for(const n of [-1,1])b(c+a*.15-.014,c+a*.15+.014,.52+n*.15-.014,.52+n*.15+.014,z+.2,z+.68);b(c-.2,c+.2,.32,.72,z+.68,z+.75);b(c-.12,c+.12,.4,.64,z+.75,z+.86);b(c-.17,c+.17,.35,.69,z+.13,z+.2);}
    // les baies : un encadrement de pierre, deux meneaux, des barres, un appui, un soupirail
    for(const i of [0,2]){if(i>=this.nm)continue;const a=X(BAIE[0],i),z=X(BAIE[2],i),h0=Y(BAIE[3]),h2=Y(BAIE[1]),l=z-a;mat(Pi);b(a-.05,a,0,.1,h0,h2+.1);b(z,z+.05,0,.1,h0,h2+.1);b(a-.05,z+.05,0,.1,h2,h2+.12);mat([228,220,204]);b(a-.07,z+.07,0,.16,h0-.12,h0);
      mat(Pi);for(const t of [.27,.73])b(a+l*t-.05,a+l*t+.05,-.12,.07,h0,h2,undefined,'hb');mat(F);for(const h of [h0+(h2-h0)*.36,h0+(h2-h0)*.72])b(a,z,-.05,-.03,h-.013,h+.013,undefined,'u');for(const t of [.135,.42,.58,.865])b(a+l*t-.011,a+l*t+.011,-.05,-.03,h0,h2,undefined,'hb');
      mat([30,30,38]);for(const t of [.2,.5,.8])w.face(a+l*t-.2,a+l*t+.2,.24,.4,.065,[[0,0],[1,0],[1,1],[0,1]]);}
    // la boîte aux lettres, contre le pilier
    const x=x1+pl*.5;mat([240,190,40]);b(x-.2,x+.2,.2,.46,.72,1.52);mat([40,34,30]);b(x-.14,x+.14,.46,.472,1.28,1.34);mat([206,150,30]);b(x-.23,x+.23,.18,.5,1.52,1.59);}
  // le commerce du module i de la façade c d'un immeuble de style s, ou -1 : deux boutiques voisines ne vendent jamais la même chose ; à l'angle, où la place manque, un commerce de détail
  metier(s,c,i){if(s===4)return !c&&(i===0||i===2)&&i<this.nm?8:-1;const N=this.nm,v=i=>i!==1&&((s+i)%3===0||i===N-1&&s!==1);if(!v(i))return -1;if(i===N-1)return [[3,4],[6,1],[2,0],[1,5]][s][c];let k=0;for(let j=0;j<i;j++)if(v(j))k++;return [[0,7,5,6],[1,4,7,2],[5,7,3,4],[6,3,0,7]][s][(2*k+c)%4];}
  // une place libre le long du mur, après la porte : jamais sous le store d'une devanture pour ce qui est haut (arbre, colonne)
  etal(s,l,haut){const N=this.nm,lm=this.lm,L=this.L,vit=i=>i!==1&&((s+i)%3===0||i===N-1&&s!==1);if(haut){let b=null;for(let i=0;i<N;i++)if(i!==1&&!vit(i)&&(b===null||Math.abs(i-.6*N)<Math.abs(b-.6*N)))b=i;return b===null?null:(b+.5)*lm;}
    const u=Math.max(L*.62,2*lm+l+.15);return u+l<L-.1?u:Math.min(.5*lm,lm-l);}
  objet(B,m,i,s){const T=this.tx,w=m(0);
    if(i===0){const u=this.etal(s,.9),n=.75;B.mat(T.blanc,K_UNI,[70,50,36]);for(let j=0;j<3;j++)w.boite(u-.9,u+.9,n-.24+j*.17,n-.12+j*.17,.55,.6);for(let j=0;j<2;j++)w.boite(u-.9,u+.9,n-.32,n-.28,.72+j*.18,.84+j*.18);B.mat(T.blanc,K_UNI,FER);for(const d of [-.7,.7])w.boite(u+d-.04,u+d+.04,n-.3,n+.28,.13,.56);}
    if(i===1){const g=this.etal(s,.8,1),R=w.rep(g??this.etal(s,.45),g===null?.62:.9);B.mat(T.blanc,K_UNI,[120,72,52]);this.tour(B,R,6,.13,.6,.3,.38,undefined,1);B.mat(T.blanc,K_UNI,[84,60,44]);
      if(g===null)this.feuillage(B,R,7,[[.6,.3],[.95,.46],[1.5,.4],[1.95,.05]]);else{this.tour(B,R,5,.6,1.5,.08,.06);this.feuillage(B,R,8,[[1.3,.3],[1.75,.78],[2.45,.74],[3.08,.08]]);}}
    if(i===2){const g=this.etal(s,.8,1);if(g===null)return;const R=w.rep(g,.86);B.mat(T.morris,K_UNI);this.tour(B,R,10,.13,2.3,.55,.55);B.mat(T.blanc,K_UNI,[40,74,58]);this.tour(B,R,10,2.3,2.5,.7,.7,undefined,1);this.tour(B,R,10,2.5,3.1,.62,.05);this.tour(B,R,10,.13,.4,.63,.63,undefined,1);}
    if(i===3){const R=w.rep(2*this.lm,1.12);B.mat(T.blanc,K_UNI,[246,200,52]);this.tour(B,R,4,.75,1.65,.34,.34,undefined,1);B.mat(T.blanc,K_UNI,[60,54,60]);this.tour(B,R,4,.13,.75,.1,.1);B.mat(T.blanc,K_UNI,[40,34,30]);this.tour(B,R,4,1.4,1.46,.35,.35);}
    if(i===4){const c=[[150,110,70],[130,92,58]],u=this.etal(s,.7)-.7;B.mat(T.blanc,K_UNI);w.boite(u,u+.7,.12,.7,.13,.68,c[0]);w.boite(u+.8,u+1.4,.1,.6,.13,.6,c[1]);w.boite(u+.2,u+.8,.16,.64,.68,1.12,c[1]);}
  }
  // une bouche de métro au centre d'un carrefour : garde-corps, escalier qui s'enfonce, deux globes orangés et une enseigne
  bouche(){const k=this.k,U=this.M.U,T=this.tx,e=this.M.PL?TROT:0,to=(B,R,n,h0,h1,a,b)=>this.tour(B,R,n,h0+e,h1+e,a,b),pt=(x,z,h)=>leve(k,col3(mul3(avance(k,z*U),droite(k,x*U)),2),(h+e)*U),Z=[[0,0],[1,0],[1,1],[0,1]],nm=(x,z,j,g)=>plat(col3(mul3(avance(k,z*U),droite(k,x*U)),j).map(t=>t*g));
    const bx=(B,x0,x1,z0,z1,h0,h1,c,g=K_UNI)=>{B.mat(T.blanc,g,c);const mx=(x0+x1)/2,mz=(z0+z1)/2;B.quad([pt(x0,z1,h0),pt(x1,z1,h0),pt(x1,z1,h1),pt(x0,z1,h1)],nm(mx,z1,1,-1),Z);B.quad([pt(x0,z0,h0),pt(x1,z0,h0),pt(x1,z0,h1),pt(x0,z0,h1)],nm(mx,z0,1,1),Z);B.quad([pt(x1,z0,h0),pt(x1,z1,h0),pt(x1,z1,h1),pt(x1,z0,h1)],nm(x1,mz,0,1),Z);B.quad([pt(x0,z0,h0),pt(x0,z1,h0),pt(x0,z1,h1),pt(x0,z0,h1)],nm(x0,mz,0,-1),Z);B.quad([pt(x0,z0,h1),pt(x1,z0,h1),pt(x1,z1,h1),pt(x0,z1,h1)],hautVec(k,[0,0,1],0),Z);};
    this.lot('bouche',B=>{const V=[38,55,68],V2=[60,84,100],G=[128,126,134],{a,l}=TREMIE;
      for(const g of [-1,1])bx(B,g>0?a:-a-.16,g>0?a+.16:-a,-l,l,0,.3,G);bx(B,-a-.16,a+.16,-l-.16,-l,0,.3,G);                       // margelle
      // l'escalier : dix-neuf marches sous la rue, entre deux murs carrelés, puis un palier éclairé ; la trémie est fermée de tous côtés
      const n=19,gi=.28,he=.185,zb=l-n*gi,hb=-n*he,zf=zb-1.5,up=hautVec(k,[0,0,1],0),dn=up.map(v=>-v),q=(P,N,c,uv)=>B.quad(P.map(p=>pt(...p)),N,uv||Z,c),fz=h=>1-.45*Math.min(1,-h/3.4);
      for(let i=0;i<n;i++){const z1=l-i*gi,z0=z1-gi,h=-(i+1)*he,h1=h+he,f=fz(h),g=v=>v.map(t=>t*f|0);B.mat(T.blanc,K_UNI);
        q([[-a,z1,h],[a,z1,h],[a,z1,h1],[-a,z1,h1]],nm(0,z1,1,-1).map(v=>-v),g([84,80,92]));q([[-a,z0+.05,h],[a,z0+.05,h],[a,z1,h],[-a,z1,h]],up,g([150,146,152]));q([[-a,z0,h],[a,z0,h],[a,z0+.05,h],[-a,z0+.05,h]],up,g([236,206,120]));}
      q([[-a,zf,hb],[a,zf,hb],[a,zb,hb],[-a,zb,hb]],up,[110,106,112]);
      const pl=z=>z>=-l?0:-.34-.42*(-l-z);                                                        // plafond : à l'air libre, puis une voûte qui descend avec l'escalier
      for(const g of [-1,1])for(let z=l;z>zf+1e-6;){const z0=Math.max(zf,z>-l+1e-6?Math.max(-l,z-.6):z-.6),b=y=>y>=zb?-(l-y)/gi*he-.02:hb-.02,h0=b(z0)-.2,h1=b(z)-.2,t0=z>-l+1e-6?0:pl(z0),t1=z>-l+1e-6?0:pl(z),f=fz((h0+t0)/2);B.mat(T.escalier,K_UNI);
        q([[g*a,z,h1],[g*a,z0,h0],[g*a,z0,t0],[g*a,z,t1]],nm(g*a,(z+z0)/2,0,-g),[228,230,226].map(v=>v*f|0),[[-z/2.4,-h1/2.4],[-z0/2.4,-h0/2.4],[-z0/2.4,-t0/2.4],[-z/2.4,-t1/2.4]]);
        B.mat(T.blanc,K_UNI);const m=.86,r0=Math.min(t0-.06,-(l-z0)/gi*he+m),r1=Math.min(t1-.06,-(l-z)/gi*he+m);if(z0>zb&&z<l-.7)q([[g*(a-.05),z,r1-.06],[g*(a-.05),z0,r0-.06],[g*(a-.05),z0,r0],[g*(a-.05),z,r1]],nm(g*a,z,0,-g),V2);z=z0;}
      B.mat(T.blanc,K_UNI);q([[-a,-l,-.34],[a,-l,-.34],[a,-l,0],[-a,-l,0]],nm(0,-l,1,1).map(v=>-v),[206,196,176]);                                    // linteau de pierre claire : cinq lampes rondes, et le bandeau bleu dessous
      for(let i=-2;i<=2;i++){const x0=i*a*.4,o=(r,z,c,kd)=>{B.mat(T.blanc,kd,c);for(let j=0;j<8;j++){const t=q_=>[x0+r*Math.cos(q_*Math.PI/4),-l+z,-.15+r*Math.sin(q_*Math.PI/4)];B.quad([pt(x0,-l+z,-.15),pt(...t(j)),pt(...t(j+.5)),pt(...t(j+1))],nm(0,-l,1,1).map(v=>-v),Z);}};o(.125,.012,[52,66,72],K_UNI);o(.092,.02,[255,236,184],K_FEU);}
      B.mat(T.blanc,K_ENSEIGNE,[34,58,140]);q([[-a,-l-.02,-.56],[a,-l-.02,-.56],[a,-l-.02,-.35],[-a,-l-.02,-.35]],nm(0,-l,1,1).map(v=>-v),undefined);
      for(let z=-l;z>zf+1e-6;){const z0=Math.max(zf,z-.6);q([[-a,z,pl(z)],[a,z,pl(z)],[a,z0,pl(z0)],[-a,z0,pl(z0)]],dn,[150,150,148]);z=z0;}
      B.mat(T.escalier,K_UNI);q([[-a,zf,hb],[a,zf,hb],[a,zf,pl(zf)],[-a,zf,pl(zf)]],nm(0,zf,1,1).map(v=>-v),[220,222,218],[[0,0],[.84,0],[.84,-.6],[0,-.6]]);
      B.mat(T.blanc,K_FEU);q([[-.55,zb+.1,pl(zb+.1)-.03],[.55,zb+.1,pl(zb+.1)-.03],[.55,zb-.12,pl(zb-.12)-.03],[-.55,zb-.12,pl(zb-.12)-.03]],dn,[255,238,196]);q([[-.55,zf+.02,-2.55],[.55,zf+.02,-2.55],[.55,zf+.02,-2.3],[-.55,zf+.02,-2.3]],nm(0,zf,1,1).map(v=>-v),[255,226,160]);
      // le garde-corps : un socle de pierre aux bouts arrondis, deux lisses et des barreaux droits
      for(const g of [-1,1]){const R=mul3(avance(k,l*U),droite(k,g*(a+.08)*U));B.mat(T.blanc,K_UNI,[150,146,150]);to(B,R,10,0,.34,.24,.22);this.tour(B,R,10,.34+e,.345+e,.22,.02,undefined,0);B.mat(T.blanc,K_SOL,[168,164,166]);this.tour(B,R,10,.34+e,.341+e,.22,.22,undefined,1);}
      const trav=(p0,p1,n)=>{const f=t=>[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t],dx=Math.abs(p1[0]-p0[0])>.1,b=(t0,t1,e_,h0,h1,c)=>{const A=f(t0),Z=f(t1);bx(B,Math.min(A[0],Z[0])-(dx?0:e_),Math.max(A[0],Z[0])+(dx?0:e_),Math.min(A[1],Z[1])-(dx?e_:0),Math.max(A[1],Z[1])+(dx?e_:0),h0,h1,c);},L=dx?Math.abs(p1[0]-p0[0]):Math.abs(p1[1]-p0[1]),w=x=>x/L;
        b(0,1,.035,1.04,1.11,V2);b(0,1,.022,.4,.45,V);for(let i=0;i<=n;i++){const t=i/n;b(Math.max(0,t-w(.025)),Math.min(1,t+w(.025)),.025,.3,1.05,V);}};
      for(const g of [-1,1])trav([g*(a+.08),l],[g*(a+.08),-l-.08],14);trav([-a-.08,-l-.08],[a+.08,-l-.08],8);
      // au fond, le plan du quartier dans son cadre
      bx(B,-.36,.36,-l-.12,-l-.05,1.11,1.92,V);bx(B,-.05,.05,-l-.11,-l-.06,1.9,2.02,V2);for(const g of [-1,1]){const z=g>0?-l-.045:-l-.125,x=(x0,x1,h0,h1,c,o=0)=>{B.mat(T.blanc,K_ENSEIGNE,c);q([[x0,z+g*o,h0],[x1,z+g*o,h0],[x1,z+g*o,h1],[x0,z+g*o,h1]],nm(0,z,1,-g),undefined);};x(-.31,.31,1.17,1.86,[214,204,170]);x(-.31,.31,1.42,1.5,[112,150,176],.003);x(-.22,.02,1.56,1.72,[150,178,130],.003);x(-.1,.26,1.24,1.36,[196,150,120],.003);x(.08,.12,1.17,1.86,[238,232,206],.005);}});
    // une tige de fonte qui se courbe : P est une liste de [écart au milieu, hauteur, rayon], dans le plan z
    const tige=(B,z,P,c,n=6)=>{const O=(i,t)=>{const [x,h,r_]=P[i],A=P[Math.max(0,i-1)],Z_=P[Math.min(P.length-1,i+1)],dx=Z_[0]-A[0],dh=Z_[1]-A[1],m=Math.hypot(dx,dh)||1,u=Math.cos(t)*r_,v=Math.sin(t)*r_;return [pt(x+dh/m*u,z+v,h-dx/m*u),nm(x,z,0,1).map((q,j)=>q*Math.cos(t)*dh/m-nm(x,z,1,1)[j]*Math.sin(t)-hautVec(k,[0,0,1],0)[j]*Math.cos(t)*dx/m)];};
      B.mat(T.blanc,K_UNI,c);for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const t0=j*2*Math.PI/n,t1=(j+1)*2*Math.PI/n,Q=[O(i,t0),O(i,t1),O(i+1,t1),O(i+1,t0)];B.quad(Q.map(x=>x[0]),Q.map(x=>x[1]),Z);}},
      VA=[38,55,68],VB_=[60,84,100],tz=TREMIE.l,cadre=B=>{bx(B,-.84,.84,tz-.05,tz+.05,2.71,3.17,VA);},
      lampe=(B,x,z,h)=>{const R=mul3(avance(k,z*U),droite(k,x*U));B.mat(T.blanc,K_UNI,VB_);to(B,R,7,h-.1,h,.045,.13);B.mat(T.blanc,K_FEU,[255,150,60]);to(B,R,8,h,h+.12,.13,.19);to(B,R,8,h+.12,h+.24,.19,.19);to(B,R,8,h+.24,h+.4,.19,.05);B.mat(T.blanc,K_UNI,VB_);to(B,R,6,h+.38,h+.46,.07,.01);};
    // l'entourage : deux lampadaires droits, évasés au pied, et l'enseigne entre eux, tenue de chaque côté par deux barres droites
    this.lot('portique',B=>{for(const g of [-1,1]){const m=P=>P.map(([x,h,r_])=>[x*g,h,r_]);tige(B,tz,m([[1.1,.3,.17],[1.1,.45,.095],[1.1,.8,.068],[1.1,3.12,.045]]),VA,7);tige(B,tz,m([[1.1,1.5,.085],[1.1,1.58,.085]]),VB_,7);for(const h of [2.8,3.04])bx(B,g>0?.8:-1.1,g>0?1.1:-.8,tz-.022,tz+.022,h,h+.045,VB_);lampe(B,g*1.1,tz,3.2);}cadre(B);});
    this.lot('enseigneM',B=>{B.mat(0,K_PLAQUE);const h=.2,w=.8;for(const g of [-1,1]){const z=tz+g*.056;B.quad([pt(-w*g,z,2.94-h),pt(w*g,z,2.94-h),pt(w*g,z,2.94+h),pt(-w*g,z,2.94+h)],nm(0,z,1,-g),[[1,1],[0,1],[0,0],[1,0]]);}});}
  // l'horloge publique : un socle, un piédestal à panneaux, une colonne droite, et un caisson de fonte.
  // Un cadran par allée : la tête compte les côtés du square, trois, quatre, cinq… comme la géométrie de la ville
  horloge(B,p=this.M.p){const O=I3(),T=this.tx,M=this.M,k=this.k,U=M.U,n=p,D=tourne(-Math.PI/n),co=Math.cos(Math.PI/n),tn=Math.tan(Math.PI/n),F=[58,70,92],N=[40,49,68],F2=[76,90,112],kc=1/Math.max(co,.62);
    const pan=(h0,h1,a0,a1,c,cap)=>{B.mat(T.blanc,K_UNI,c);this.tour(B,D,n,h0,h1,a0*kc,a1*kc,undefined,cap);};
    pan(0,.17,.6,.6,[96,92,104],1);pan(.17,.32,.42,.42,N,1);pan(.32,1.72,.28,.28,F);pan(1.72,1.84,.34,.34,F2,1);
    for(let e=0;e<n;e++){const R=mul3(tourne(2*Math.PI*e/n),avance(k,(.295*kc*co+.008)*U)),w=Math.min(.17,.27*kc*co*tn*.66),q=(x,y)=>leve(k,col3(mul3(R,droite(k,x*U)),2),y*U);B.mat(T.blanc,K_UNI,N);B.quad([q(-w,.68),q(w,.68),q(w,1.56),q(-w,1.56)],plat(col3(R,1).map(t=>-t)),[[0,0],[1,0],[1,1],[0,1]]);}      // le panneau en creux
    pan(1.84,3.8,.115,.1,F);
    const ap=Math.max(.44,Math.min(1,.62/tn)),rh=ap/co,cy=4.66,ra=Math.min(.54,.86*ap*tn),tete=(h0,h1,a0,a1,c,cap)=>{B.mat(T.blanc,K_UNI,c);this.tour(B,D,n,h0,h1,a0/co,a1/co,undefined,cap);};
    tete(3.8,3.98,ap*.62,ap*.9,N);tete(3.98,4.06,ap*1.06,ap*1.06,F2,1);tete(4.0,5.3,ap,ap,F);tete(5.28,5.4,ap*1.09,ap*1.09,F2,1);tete(5.4,5.72,ap*.98,.03,N);
    for(let e=0;e<n;e++){const R=mul3(tourne(2*Math.PI*e/n),avance(k,(ap+.03)*U)),pt=(x,y,z=0)=>leve(k,col3(mul3(mul3(R,avance(k,z*U)),droite(k,x*U)),2),y*U),nn=plat(col3(R,1).map(t=>-t));
      const N=16,q=(j,r=ra)=>[r*Math.sin(j/N*2*Math.PI),cy+r*Math.cos(j/N*2*Math.PI)];B.mat(T.blanc,K_UNI,F2);for(let i=0;i<N;i++)B.quad([pt(...q(i,ra*1.17),-.02),pt(...q(i+1,ra*1.17),-.02),pt(...q(i+1),.03),pt(...q(i),.03)],nn,[[0,0],[1,0],[1,1],[0,1]]);B.mat(T.blanc,K_FEU,[255,240,200]);for(let i=0;i<N;i+=2){B.quad([pt(0,cy),pt(...q(i)),pt(...q(i+1)),pt(...q(i+2))],nn,[[0,0],[1,0],[1,1],[0,1]]);}
      B.mat(T.blanc,K_UNI,[30,28,34]);for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%3?.09:.16,c=Math.cos(a),s=Math.sin(a),f=(r,d)=>pt(r*s+d*c,cy+r*c-d*s,.015),d=i%3?.02:.035;B.quad([f(ra*.92,-d),f(ra*.92,d),f(ra*.92-l,d),f(ra*.92-l,-d)],nn,[[0,0],[1,0],[1,1],[0,1]]);}}
    return {n,r:(ap+.05),y:cy,ra};
  }
  // --- jardin : haies taillées, arbres, bassin
  jardin(){const T=this.tx,M=this.M,L=this.L;this.bouche();
    for(const s of [0,1,2,3])for(const e of M.etages)for(const l of [0,1])this.lot(`mai${s}${e}${l}`,(B,m)=>{const h=2.5+(e-3)*.35;
      for(let c=0;c<2;c++){const w=m(c),N=this.nm;B.mat(s===2?T.haief:T.haie,K_FEUILLE);w.face(0,L,0,h,0,[[0,1],[N,1],[N,0],[0,0]]);const l2=this.long(1.1);if(l2){const w2=m(c,1.1),up=w.norm(L/2,0,h,'h'),n=l?1:3;for(let i=0;i<n;i++)B.quad([w.pt(L*i/n,0,h),w.pt(L*(i+1)/n,0,h),w2.pt(l2*(i+1)/n,0,h),w2.pt(l2*i/n,0,h)],up,[[i*2,0],[i*2+2,0],[i*2+2,.4],[i*2,.4]]);B.quad([w2.pt(0,0,0),w2.pt(l2,0,0),w2.pt(l2,0,h),w2.pt(0,0,h)],w2.norm(l2/2,0,0,'-n'),[[0,1],[N,1],[N,0],[0,0]]);}}
      // pelouse derrière les haies
      const A=m(0),C=m(1),lim=this.pan(0),n=l?2:4;B.mat(this.ts.herbe+SOLS);const up=A.norm(0,0,0,'h');B.quad([A.pt(L,0,.04),A.pt(0,0,.04),C.pt(0,0,.04),A.pt(L,0,.04)],up,[[0,0],[2,0],[2,2],[0,2]]);for(let i=0;i<n;i++){const a=-lim*i/n,b=-lim*(i+1)/n;B.quad([A.pt(0,a,.04),A.pt(0,b,.04),C.pt(0,b,.04),C.pt(0,a,.04)],up,[[0,0],[2,0],[2,2],[0,2]]);}
      const arbre=(R,H,g)=>this.arbre(B,R,0,H,g,l);
      const prof=Math.min(5,lim*.6);if(s===0||s===3)arbre(m(0).rep(L*.55,-prof),e===3?7.4:9,s?2:1);if(s===1)arbre(m(1).rep(L*.35,-prof*.9),6.4,0);
      if(s===3&&!l){const R=m(0,.55).rep(this.long(.55)*.985,0);B.mat(T.haie,K_FEUILLE);this.tour(B,R,8,h,h+.35,.3,.62);this.tour(B,R,8,h+.35,h+.8,.62,.62);this.tour(B,R,8,h+.8,h+1.2,.62,.1);}});
    this.lot('sol',(B,m)=>this.sol(B,m,6));this.lot('sol1',(B,m)=>this.sol(B,m,2));for(let s=0;s<4;s++){this.lot('objet0'+s,(B,m)=>this.objet(B,m,0,s));this.lot('objet1'+s,(B,m)=>this.objet(B,m,1,s));}
    if(!M.jour)this.lot('lanterne',B=>{const O=I3();B.mat(T.blanc,K_UNI,[34,40,44]);this.tour(B,O,6,0,.3,.2,.12);this.tour(B,O,6,.3,2.75,.05,.045);this.tour(B,O,6,3.35,3.6,.34,.05);this.tour(B,O,6,2.75,2.82,.08,.2,undefined,1);B.mat(T.blanc,K_LAMPE,[255,236,190]);this.tour(B,O,6,2.82,3.35,.18,.28);});
    this.lot('horloge',B=>{const O=I3(),g=[176,172,166];B.mat(T.blanc,K_UNI,g);this.tour(B,O,10,0,.55,1.12,1.12);this.tour(B,O,10,.55,.6,1.18,1.18);this.tour(B,O,10,.6,.42,1.18,.98);B.mat(T.blanc,K_SOL,[70,130,160]);this.tour(B,O,10,.41,.42,.98,.98,undefined,1);B.mat(T.blanc,K_UNI,g);this.tour(B,O,8,.42,1.5,.16,.11);this.tour(B,O,8,1.5,1.72,.12,.55);this.tour(B,O,8,1.7,1.71,.5,.5,[90,150,180],1);this.tour(B,O,6,1.7,2.1,.07,.05);B.mat(T.blanc,K_UNI,[188,220,232]);for(let i=0;i<8;i++){const R=mul3(tourne(i*Math.PI/4),avance(this.k,.56*M.U));this.tour(B,R,3,.42,1.68,.014,.02);}this.tour(B,O,5,2.1,2.5,.05,.01);});
    this.lot('poste',(B,m)=>{const w=m(0),u=this.porteU;B.mat(T.blanc,K_UNI,[46,14,18]);w.boite(u-.05,u+.05,.45,.55,.05,3.0);w.boite(u-.05,u+.05,.5,1.05,2.95,3.03);for(const [a,b,c1,d,co] of [[-.19,.19,.81,1.19,[196,14,16]],[-.1,.1,.805,1.195,[246,40,26]]]){B.mat(T.blanc,K_FEU,co);w.boite(u+a,u+b,c1,d,2.4,2.88);}B.mat(T.blanc,K_UNI,[46,14,18]);w.boite(u-.24,u+.24,.76,1.24,2.88,2.95);w.boite(u-.2,u+.2,.8,1.2,2.33,2.4);B.mat(T.blanc,K_UNI,[240,190,40]);w.boite(u+.35,u+.95,.1,.5,.7,1.7);B.mat(T.blanc,K_UNI,[40,34,30]);w.boite(u+.44,u+.86,.5,.52,1.35,1.42);});
    this.lot('plat',(B,m)=>this.pave(B));
  }
  pave(B){const k=this.k,U=this.M.U,s=this.M.s,b=Math.min(this.M.P.b,3.2),n=6,up=[0,1,0,0],A=i=>col3(mul3(this.W[0],droite(k,-(b-s)*i/n)),2),C=i=>col3(mul3(this.W[1],droite(k,(b-s)*i/n)),2),e=p=>leve(k,p,.14*U),t=[[0,0],[1,0],[1,1],[0,1]];B.mat(this.tx.blanc,K_FEUILLE,[235,235,235]);B.quad([e(this.M.P0),e(A(0)),e(C(0)),e(this.M.P0)],up,t);for(let i=0;i<n;i++)B.quad([e(A(i)),e(A(i+1)),e(C(i+1)),e(C(i))],up,t);}
  // les marches de l'escalator à l'instant t : la volée de droite monte, celle de gauche descend
  marches(t){const B=new Maille(this.M),k=this.k,M=this.M,U=M.U,G=this.tx.blanc,pas=.4,Z=[[0,0],[1,0],[1,1],[0,1]],P=(X,t,h)=>leve(k,col3(mul3(avance(k,M.a+t*U),droite(k,X*U)),2),h*U),O=avance(k,M.a+2*U),H=hautVec(k,col3(O,2),0),F=plat(col3(O,1));
    for(const g of [-1,1]){const ph=((g*t*ESC.v/pas)%1+1)%1,x0=g*ESC.x-ESC.l,x1=g*ESC.x+ESC.l;for(let i=-1;i<27;i++){const a=Math.max(1.05,ESC.t0-.4+(i+ph)*pas),b=Math.max(1.05,ESC.t0-.4+(i+1+ph)*pas);if(b-a<.01||b>ESC.T)continue;const h=montee(a+.2),h1=montee(b+.2);
      B.mat(G,K_UNI,i&1?[50,55,58]:[46,51,54]);B.quad([P(x0,a,h),P(x1,a,h),P(x1,b,h),P(x0,b,h)],H,Z);B.mat(G,K_UNI,[104,112,112]);B.quad([P(x0,a,h+.006),P(x1,a,h+.006),P(x1,a+.045,h+.006),P(x0,a+.045,h+.006)],H,Z);if(h1-h>.004){B.mat(G,K_UNI,[30,33,36]);B.quad([P(x0,b,h),P(x1,b,h),P(x1,b,h1),P(x0,b,h1)],F,Z);}}}
    return B;}
  // Le square : un pâté sans maisons. Des allées dallées comme les trottoirs partent du milieu de chaque rue vers un kiosque, ou une bouche de métro ; entre elles, des pelouses, des arbres et des bancs
  square(){const M=this.M,k=this.k,U=M.U,T=this.tx,G=T.blanc,V=M.V0,Q=M.square(),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t)),up=b=>hautVec(k,b,0),z=[[0,0],[1,0],[1,1],[0,1]],uv=p=>[p[0]/U/5.12,p[1]/U/5.12],q1=col3(M.repMur(M.s,0,1),2),q2=col3(M.repMur(M.s,1,-1),2);
    for(const l of [0,1])this.lot('squ'+(l||''),B=>{const N=l?2:4,plan=(P,t,h,g=K_SOL,c)=>{B.mat(t+SOLS,g,c);B.quad(P.map(p=>leve(k,p,h*U)),P.map(up),P.map(uv));};
      for(const [a,b,c,d] of [[M.P0,q1,Q.c[0],Q.c[1]],[M.P0,Q.c[1],Q.c[2],q2]]){const f=(x,y)=>lp(lp(a,b,x),lp(d,c,x),y);for(let i=0;i<N;i++)for(let j=0;j<N;j++)plan([f(i/N,j/N),f((i+1)/N,j/N),f((i+1)/N,(j+1)/N),f(i/N,(j+1)/N)],this.ts.dalles,TROT,K_UNI);}
      if(!Q.l)return;
      const [A,B0,G0,C,G1,B1]=Q.l,h=TROT+.12,n=l?1:3;for(const [a,b,c,d] of [[A,B0,G0,C],[A,C,G1,B1]])for(let i=0;i<n;i++)for(let j=0;j<n;j++){const g=(x,y)=>lp(lp(a,b,x),lp(d,c,x),y);plan([g(i/n,j/n),g((i+1)/n,j/n),g((i+1)/n,(j+1)/n),g(i/n,(j+1)/n)],this.ts.herbe,h,K_UNI,[255,236,190]);}
      if(!l)for(let i=0;i<6;i++){const a=Q.l[i],b=Q.l[(i+1)%6],W=vise(k,a,b),L=dist(k,a,b)/U,ns=Math.max(1,Math.round(L/2));const N_=plat(col3(W,0)),s=dist(k,col3(mul3(W,droite(k,.3*U)),2),lp(A,C,.5))<dist(k,col3(mul3(W,droite(k,-.3*U)),2),lp(A,C,.5))?-1:1,p=(u,n,y)=>leve(k,col3(mul3(mul3(W,avance(k,u*U)),droite(k,s*n*U)),2),y*U);   // la bordure de pierre
        for(let j=0;j<ns;j++){const u=L*j/ns,v=L*(j+1)/ns;B.mat(G,K_UNI,[112,109,128]);B.quad([p(u,.07,TROT),p(v,.07,TROT),p(v,.07,h+.03),p(u,.07,h+.03)],N_.map(t=>t*s),z);B.mat(G,K_SOL,[176,173,190]);B.quad([p(u,.07,h+.03),p(v,.07,h+.03),p(v,-.09,h+.03),p(u,-.09,h+.03)],up(a),z);}}
      this.arbre(B,repere(k,Q.ar[0]),TROT+.1,7.8,1,l);
      if(l)return;
      // les parterres à la française : chaque massif a la forme de sa pelouse, donc de la géométrie ; de l'extérieur vers le centre, une bordure de buis, de la terre, deux couleurs, un if taillé
      const g=(x,y,q)=>q?lp(lp(A,C,x),lp(B1,G1,x),y):lp(lp(A,B0,y),lp(C,G0,y),x),X0=.2,X1=.88,Y0=.45,Y1=.9;      // l'arbre est dans l'axe, un parterre de chaque côté, de la pelouse entre eux
      for(const q of [0,1]){const P=(t,e)=>{const x=X0+(X1-X0)*t,X=X1-(X1-X0)*t,y=Y0+(Y1-Y0)*t,Y=Y1-(Y1-Y0)*t;return g(...[[x,y],[X,y],[X,Y],[x,Y]][e&3],q);},mi=g((X0+X1)/2,.5,q),
          anneau=(t0,t1,z0,z1,tex,co,kd=K_FEUILLE)=>{B.mat(tex,kd,co);for(let e=0;e<4;e++){const a=P(t0,e),b=P(t0,e+1),c=P(t1,e+1),d=P(t1,e),lg=dist(k,a,b)/U,W=vise(k,a,b),mil=lp(a,b,.5),D=vise(k,mil,mi),nn=plat(col3(D,1)),pr=dist(k,mil,lp(c,d,.5))/U;
            B.quad([leve(k,a,z0*U),leve(k,b,z0*U),leve(k,b,z1*U),leve(k,a,z1*U)],nn,[[0,z0],[lg,z0],[lg,z1],[0,z1]]);B.quad([leve(k,a,z1*U),leve(k,b,z1*U),leve(k,c,z1*U),leve(k,d,z1*U)],up(mil),[[0,0],[lg,0],[lg-pr,pr],[pr,pr]]);
            if(tex===T.haie)B.quad([leve(k,d,z0*U),leve(k,c,z0*U),leve(k,c,z1*U),leve(k,d,z1*U)],nn.map(v=>-v),[[0,z0],[lg,z0],[lg,z1],[0,z1]]);}};
        anneau(.1,.17,h,h+.05,G,[92,70,54],K_UNI);anneau(0,.1,h,h+.28,T.haie,[74,108,70]);anneau(.17,.33,h,h+.2,T.haie,[70,102,66]);anneau(.17,.33,h+.02,h+.27,T.fleurs,[255,124,116]);anneau(.33,.5,h,h+.32,T.haie,[70,102,66]);anneau(.33,.5,h+.05,h+.4,T.fleurs,[255,226,150]);
        const R=repere(k,mi);B.mat(T.haie,K_FEUILLE,[66,104,72]);this.tour(B,R,8,h+.3,h+.75,.3,.34);this.tour(B,R,8,h+.75,h+1.75,.34,.03);}
      for(let i=0;i<44;i++){const a=.03+.94*(hache(i,71)%997/997),b=.05+.9*(hache(i,72)%997/997);if(a>X0-.05&&a<X1+.05&&b>Y0-.06&&b<Y1+.06)continue;this.herbe(B,repere(k,g(a,b,i&1)),h,.24+.14*(hache(i,74)%100)/100,i,[[230,244,170],[214,236,160],[240,240,170]][i%3]);}
      });
    // le sol du milieu : plein sous le kiosque ; percé pour l'escalier du métro (repère : au centre, l'escalier vers l'avant)
    const n2=2*M.q,rs=3*U,som=i=>col3(mul3(tourne(Math.PI*i/M.q),avance(k,rs)),2),pm=(P)=>P.map(p=>leve(k,p,TROT*U));
    this.lot('sqk',B=>{const R=vise(k,V,col3(avance(k,M.a),2));B.mat(this.ts.dalles+SOLS,K_UNI);for(let i=0;i<n2;i++){const P=[[0,0,1],som(i),som(i+1),[0,0,1]].map(p=>app3(R,p));B.quad(pm(P),up(V),P.map(uv));}});
    this.lot('sqm',B=>{const w=TREMIE.a+.1,l=TREMIE.l+.04,l0=TREMIE.l+.1,an=[];for(let i=0;i<n2;i++)an.push(Math.PI*i/M.q);for(const [x,y] of [[w,l],[w,-l0],[-w,-l0],[-w,l]]){const a=Math.atan2(x,y);an.push(a<0?a+2*Math.PI:a);}an.sort((a,b)=>a-b);
      const dehors=a=>{const i=Math.min(n2-1,Math.floor(a/(Math.PI/M.q)+1e-9)),A=som(i),C=som(i+1),f=[Math.cos(a),0],x=[Math.sin(a),-Math.cos(a)],g=p=>[p[0]/p[2],p[1]/p[2]],[a0,a1]=g(A),[c0,c1]=g(C),dx=c0-a0,dy=c1-a1,t=(a0*dy-a1*dx)/(x[0]*dy-x[1]*dx);return pointK(k,[x[0]*t,x[1]*t,1]);},
        dedans=a=>{const s=Math.sin(a),c=Math.cos(a),r=Math.min(Math.abs(s)>1e-9?w/Math.abs(s):9e9,Math.abs(c)>1e-9?(c>0?l:l0)/Math.abs(c):9e9);return col3(mul3(avance(k,r*c*U),droite(k,r*s*U)),2);};
      B.mat(this.ts.dalles+SOLS,K_UNI);for(let i=0;i<an.length;i++){const a=an[i],b=i+1<an.length?an[i+1]:an[0]+2*Math.PI;if(b-a<1e-6)continue;const bb=b>=2*Math.PI?b-2*Math.PI:b;const P=[dedans(a),dehors(a),b>=2*Math.PI-1e-9?som(n2):dehors(bb),dedans(bb)];B.quad(pm(P),up([0,0,1]),P.map(uv));}});
    this.lot('horlogeS',B=>{this.cadranS=this.horloge(B,M.q);});                               // une face par allée
    if(!Q.l)return;
    this.lot('squm',B=>{const w=[1,-1].map(s=>new Mur(B,Q.ba,s)),b=(c,...x)=>this.meubleLibre(B,w,G,c,...x),e=TROT,vb=[72,110,78];for(let i=0;i<3;i++)b(vb,-.2+i*.16,-.07+i*.16,-.85,.85,e+.42,e+.46);for(let i=0;i<2;i++)b(vb,-.31,-.27,-.85,.85,e+.6+i*.18,e+.72+i*.18);      // un banc entier : trois lattes d'assise, deux de dossier, un pied de fonte à chaque bout
      for(const n of [-.64,.6]){b(FER,-.27,-.22,n,n+.04,e,e+.92);b(FER,.14,.19,n,n+.04,e,e+.42);b(FER,-.27,.24,n,n+.04,e+.37,e+.42);b(FER,-.3,.24,n,n+.04,e,e+.04);}});
// le kiosque à musique : six côtés, un socle de pierre bordé d'une haie, des poteaux de fonte, un garde-corps à croisillons, un toit d'ardoise à pente cassée qui déborde, et trois marches dans la travée ouverte
    this.lot('kiosque',B=>{const R=vise(k,V,[0,0,1]),n=6,op=3,F=[74,89,123],N=[40,50,80],P=[112,109,128],e=TROT,s0=e+.57,rs=2.2,Rt=mul3(R,tourne(-Math.PI/n)),d2=(a,r)=>col3(mul3(mul3(Rt,tourne(a)),avance(k,r*U)),2),A=i=>2*Math.PI*i/n,
        nn=a=>plat(col3(mul3(Rt,tourne(a)),1).map(t=>-t)),L=(p,h)=>leve(k,p,h*U),mur=(a,b,h0,h1,m,c,g=K_UNI,t=G)=>{B.mat(t,g,c);B.quad([L(a,h0),L(b,h0),L(b,h1),L(a,h1)],nn(m),z);},dal=(p,h,c,g=K_UNI)=>{B.mat(G,g,c);B.quad(p.map(x=>L(x,h)),up(V),z);};
      const rm=[2.48,2.2,1.92,1.64];      // les nez de marche
      for(let i=0;i<n;i++){const a=A(i),b=A(i+1),m=(a+b)/2;if(i!==op){mur(d2(a,rs),d2(b,rs),e,s0,m,P);dal([d2(a,rs),d2(b,rs),col3(R,2),col3(R,2)],s0,[150,147,164],K_SOL);
          const ha=(r0,r1,h0,h1)=>{B.mat(T.haie,K_FEUILLE,[74,108,70]);B.quad([L(d2(a,r0),h0),L(d2(b,r0),h0),L(d2(b,r1),h1),L(d2(a,r1),h1)],nn(m),[[0,h0*2],[2.4,h0*2],[2.4,h1*2],[0,h1*2]]);};ha(2.52,2.5,e,e+.46);ha(2.5,2.21,e+.46,e+.47);}
        else{for(let j=0;j<3;j++){const h0=e+j*.19,h1=h0+.19;mur(d2(a,rm[j]),d2(b,rm[j]),h0,h1,m,ton(P,.82));dal([d2(a,rm[j]),d2(b,rm[j]),d2(b,rm[j+1]),d2(a,rm[j+1])],h1,[150,147,164],K_SOL);}dal([d2(a,rm[3]),d2(b,rm[3]),col3(R,2),col3(R,2)],s0,[150,147,164],K_SOL);
          for(const q of [a,b]){const x=nn(q+Math.PI/2);B.mat(G,K_UNI,P);B.quad([L(d2(q,1.64),e),L(d2(q,2.5),e),L(d2(q,2.5),s0),L(d2(q,1.64),s0)],x,z);}}}
      for(let i=0;i<n;i++){const a=A(i),X=mul3(mul3(Rt,tourne(a)),avance(k,2.12*U)),t=(h0,h1,r0,r1,c,cp)=>{B.mat(G,K_UNI,c);this.tour(B,mul3(X,tourne(Math.PI/4)),4,h0,h1,r0,r1,undefined,cp);};
        if(i===op||i===op+1){const Y=mul3(mul3(Rt,tourne(a)),avance(k,2.42*U));B.mat(G,K_UNI,P);this.tour(B,mul3(Y,tourne(Math.PI/4)),4,e,s0+.06,.2,.2,undefined,1);}
        t(s0,s0+.12,.14,.14,N,1);t(s0+.12,3.3,.07,.07,F);
        if(i===op)continue;const b=A(i+1),m=(a+b)/2,p=u=>{const x=d2(a,2.12),y=d2(b,2.12);return pointK(k,[0,1,2].map(q=>x[q]*(1-u)+y[q]*u));},bar=(u0,h0,u1,h1,w,c)=>{B.mat(G,K_UNI,c);B.quad([L(p(u0),h0-w),L(p(u1),h1-w),L(p(u1),h1+w),L(p(u0),h0+w)],nn(m),z);},b0=s0+.16,b1=s0+.92;
        bar(0,b1,1,b1,.028,F);bar(0,b0,1,b0,.02,N);for(let q=0;q<4;q++){const u=q/4,v=(q+1)/4;bar(u,b0,v,b1,.014,N);bar(u,b1,v,b0,.014,N);if(q){B.mat(G,K_UNI,N);this.tour(B,repere(k,p(u)),4,b0,b1,.016,.016);}}}
      // le toit : un plafond clair à nervures, un bandeau sombre, l'ardoise à pente cassée
      for(let i=0;i<n;i++){const a=A(i),b=A(i+1),m=(a+b)/2;B.mat(G,K_UNI,[206,184,146]);B.quad([L(d2(a,2.85),3.28),L(d2(b,2.85),3.28),L(d2(b,.25),3.72),L(d2(a,.25),3.72)],up(V).map(t=>-t),z);
        const X=mul3(Rt,tourne(a)),c=(r,x)=>col3(mul3(mul3(X,avance(k,r*U)),droite(k,x*U)),2);B.mat(G,K_UNI,F);B.quad([L(c(2.8,-.035),3.27),L(c(2.8,.035),3.27),L(c(.25,.035),3.7),L(c(.25,-.035),3.7)],up(V).map(t=>-t),z);}
      B.mat(G,K_UNI,N);this.tour(B,Rt,n,3.24,3.46,2.88,2.92);B.mat(T.ardoise,K_UNI);this.tour(B,Rt,n,3.46,3.86,2.95,1.85,undefined,0,[10,0,1]);this.tour(B,Rt,n,3.86,5.02,1.85,.1,undefined,0,[8,1,3]);B.mat(G,K_UNI,F);this.tour(B,R,4,4.98,5.3,.1,.02);
      B.mat(G,K_LAMPE,[255,236,196]);this.tour(B,R,6,2.86,3.06,.1,.15);this.tour(B,R,6,3.06,3.16,.15,.05);B.mat(G,K_UNI,N);this.tour(B,R,4,3.16,3.72,.02,.02);});}
  // L'atrium des couloirs : un bloc évidé, plafond surélevé, et un coin de repos dont personne ne se sert
  atrium(T,S){const M=this.M,k=this.k,U=M.U,G=T.blanc,H2=4.35,V=M.V0,O=[0,0,1],lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t)),up=(b,s=1)=>hautVec(k,b,0).map(v=>v*s),E0=col3(avance(k,M.a),2),E1=col3(mul3(M.P.rot[1],avance(k,M.a)),2),q1=col3(mul3(avance(k,M.a),droite(k,M.s)),2),q2=col3(mul3(mul3(M.P.rot[1],avance(k,M.a)),droite(k,-M.s)),2);
    const uv=p=>[p[0]/U/2.56,p[1]/U/2.56],vers=(A,B,d)=>col3(mul3(vise(k,A,B),avance(k,d*U)),2);
    this.lot('atr',(B,m)=>{const N=5,f=(a,b)=>lp(lp(M.P0,q1,a),lp(q2,V,a),b);
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){const P=[f(i/N,j/N),f((i+1)/N,j/N),f((i+1)/N,(j+1)/N),f(i/N,(j+1)/N)];B.mat(S.moquette+SOLS,K_SOL);B.quad(P.map(p=>leve(k,p,0)),P.map(p=>up(p)),P.map(uv),[255,255,255]);B.mat(S.plafond+SOLS);B.quad(P.map(p=>leve(k,p,H2*U)),P.map(p=>up(p,-1)),P.map(uv),[214,214,214]);}
      });
    this.lot('atrm',(B,m)=>{      // la structure : piliers et linteaux
      // le poteau d'angle
      const R=mul3(vise(k,M.P0,V),tourne(Math.PI/4));const E1_=[186,164,104],E2_=[166,146,92],Cl=[222,204,150],z=[[0,0],[1,0],[1,1],[0,1]],X=T.enduit,f_=(c,m)=>c.map(v=>v*m|0),
        pil=(h0,h1,r_,c,m0=1,m1=1,t=X)=>{B.mat(t,K_PORTE);const co=Math.SQRT1_2*2*r_/1.6;for(let i=0;i<4;i++){const P=[i,i+1].map(q=>col3(mul3(mul3(R,tourne(q*Math.PI/2)),avance(k,r_*U)),2)),n=plat(col3(mul3(R,tourne((i+.5)*Math.PI/2)),1).map(v=>-v)),u=i*.37,a=f_(c,m0),b=f_(c,m1);B.quad([leve(k,P[0],h0*U),leve(k,P[1],h0*U),leve(k,P[1],h1*U),leve(k,P[0],h1*U)],n,[[u,-h0/2],[u+co,-h0/2],[u+co,-h1/2],[u,-h1/2]],[a,a,b,b]);}};
      // un gros pilier carré, en vieux plâtre : plinthe et chapiteau clairs, sali au pied par les frottements, plus sombre sous le plafond ; il porte les linteaux, de même enduit, qui franchissent chaque couloir
      pil(.2,.75,.43,E1_,.66,.94);pil(.75,HM-.3,.43,E1_,.94,1);pil(HM-.3,H2-.6,.43,E1_,1,.97);pil(H2-.6,H2-.22,.43,E1_,.97,.7);pil(0,.2,.46,Cl,.72,.9);B.mat(X,K_PORTE,Cl);this.tour(B,R,4,.2,.205,.46,.43,undefined,1);pil(H2-.22,H2,.47,Cl,.92,1);pil(H2-.245,H2-.22,.445,E1_,.5,.5);
      for(let c=0;c<2;c++){const w=m(c),u1=this.L-.1,l=.18,nb=Math.max(1,Math.round((u1-.45)/1.7)),U_=[...Array(nb+1).keys()].map(i=>(u1-.45)*i/nb).concat(u1),om=u=>u>u1-.01?.74:1,
          pa=(n,h0,h1,d,co,m0=1,m1=1,t=X)=>{B.mat(t,K_PORTE);for(let i=0;i<=nb;i++){const a=U_[i],b=U_[i+1],q=(u,m)=>f_(co,m*om(u)),v=h=>-h/2+c*.31;w.libre([[a,n,h0],[b,n,h0],[b,n,h1],[a,n,h1]],d,[[a/1.6,v(h0)],[b/1.6,v(h0)],[b/1.6,v(h1)],[a/1.6,v(h1)]],[q(a,m0),q(b,m0),q(b,m1),q(a,m1)]);}},
          sous=(n0,n1,h,co)=>{B.mat(X,K_PORTE,co);w.libre([[0,n0,h],[u1,n0,h],[u1,n1,h],[0,n1,h]],'-h',[[0,0],[u1/1.6,0],[u1/1.6,(n1-n0)/2],[0,(n1-n0)/2]]);};      // plein, du passage au plafond, et sans papier peint
        const b0=HM-.22,b1=b0+.13,e=.035;pa(-l,b1,HM+.45,'-n',E1_,.8,1);pa(-l,HM+.45,H2-.62,'-n',E1_);pa(-l,H2-.62,H2-.22,'-n',E1_,1,.66);pa(-l-.05,H2-.22,H2,'-n',Cl,.9,1);sous(-l-.05,-l,H2-.22,f_(E2_,.55));
        pa(-l-e,b0,b1,'-n',Cl,.86,.98);B.mat(X,K_PORTE,Cl);w.libre([[0,-l-e,b1],[u1,-l-e,b1],[u1,-l,b1],[0,-l,b1]],'h',z);sous(-l-e,l,b0,[132,114,70]);pa(l,b0,HM+.05,'n',E2_,.95,.72);      // l'arête du bas, en légère saillie
        for(let i=1;i<=nb;i++){const u=U_[i];B.mat(X,K_PORTE,f_(E1_,.52));w.libre([[u-.012,-l-.004,b1],[u+.012,-l-.004,b1],[u+.012,-l-.004,H2-.22],[u-.012,-l-.004,H2-.22]],'-n',z);B.mat(X,K_PORTE,f_(E1_,1.1));w.libre([[u+.012,-l-.004,b1],[u+.03,-l-.004,b1],[u+.03,-l-.004,H2-.22],[u+.012,-l-.004,H2-.22]],'-n',z);}      // les joints, d'une travée à l'autre
        // les coulures : l'eau a suivi la corniche
        for(let i=0;i<7;i++){const h=q=>hache(i,q,c,241)%1000/1000,u=.2+h(1)*(u1-.8),la=.04+h(2)*.1,ht=.25+h(3)*.6,y=H2-.22,a=f_(E1_,.62),b=f_(E1_,.93);B.mat(X,K_PORTE);w.libre([[u+la*.3,-l-.006,y-ht],[u+la*.7,-l-.006,y-ht],[u+la,-l-.006,y],[u,-l-.006,y]],'-n',[[u,ht/2],[u+la*.4,ht/2],[u+la*.4,0],[u,0]],[b,b,a,a]);}}
      });
    this.lot('dalle',B=>{      // la dalle lumineuse du milieu, un cinquième de pentagone
      const pa=[V,vers(V,E1,1.0),vers(V,O,1.0/Math.cos(Math.PI/M.q)),vers(V,E0,1.0)];B.mat(G,K_LAMPE,[255,250,220]);B.quad(pa.map(p=>leve(k,p,(H2-.03)*U)),pa.map(p=>up(p,-1)),[[0,0],[1,0],[1,1],[0,1]]);});
    this.lot('tapis',B=>{
      // un tapis rond, usé, et la table basse
      const D=vise(k,V,O),n=5,r=(x,i,h)=>leve(k,col3(mul3(mul3(D,tourne((i/n-.5)*2*Math.PI/M.q)),avance(k,x*U)),2),h*U);for(const [x0,x1,co] of [[0,2.5,[92,68,44]],[2.5,2.66,[122,98,58]],[2.66,2.8,[84,60,40]]])for(let i=0;i<n;i++){B.mat(G,K_UNI,co);B.quad([r(x0,i,.012),r(x1,i,.012),r(x1,i+1,.012),r(x0,i+1,.012)],up(V),[[.5,.5],[.5,.5],[.5,.5],[.5,.5]]);}});
    this.lot('tbasse',B=>{const R=vise(k,V,O);B.mat(G,K_UNI,[66,44,28]);this.tour(B,R,8,0,.36,.09,.07);this.tour(B,R,8,0,.04,.3,.26);B.mat(this.tx.mbois,K_UNI);this.tour(B,R,12,.36,.42,.52,.52,undefined,1);
      const w=[1,-1].map(s=>new Mur(B,R,s)),b=(c,u0,u1,n0,n1,h0,h1)=>this.meubleLibre(B,w,G,c,u0,u1,n0,n1,h0,h1);b([150,138,104],-.3,-.02,-.28,-.06,.42,.434);b([124,70,54],-.27,.0,-.25,-.04,.434,.446);B.mat(G,K_UNI,[176,170,150]);this.tour(B,mul3(R,mul3(avance(k,.2*U),droite(k,.16*U))),7,.42,.5,.04,.05);B.mat(G,K_UNI,[84,92,86]);this.tour(B,mul3(R,mul3(avance(k,.12*U),droite(k,-.2*U))),8,.42,.45,.075,.09);});
    for(const i of [0,1])this.lot('fauteuil'+i,B=>{const R=mul3(M.siege(),tourne(i*.62)),w=[1,-1].map(s=>new Mur(B,R,s)),t=this.tx.mtissu,b=(m,c,...x)=>this.meubleLibre(B,w,m,c,...x),p=[56,38,26],T1=[156,186,150],T2=[136,162,130];
      for(const u of [-.36,.3])for(const n of [-.38,.32])b(G,p,u,u+.06,n,n+.06,0,.14);b(t,T2,-.4,.4,-.4,.4,.14,.32);b(t,T1,-.22,.42,-.27,.27,.32,.46);b(t,T1,-.44,-.2,-.4,.4,.32,.94);b(t,T2,-.4,.36,-.44,-.27,.3,.62);b(t,T2,-.4,.36,.27,.44,.3,.62);});
    // la plante sert de repère : on doit pouvoir la compter d'un bout à l'autre de l'atrium, donc un pot clair et un feuillage plus haut et plus frais que le papier peint
    this.lot('plante',B=>{const R=mul3(vise(k,M.P0,V),avance(k,1.15*U));B.mat(G,K_UNI,[186,104,70]);this.tour(B,R,8,0,.46,.2,.29,undefined,1);B.mat(G,K_UNI,[206,124,86]);this.tour(B,R,8,.42,.52,.32,.32,undefined,1);B.mat(G,K_UNI,[42,32,22]);this.tour(B,R,8,.46,.47,.27,.02,undefined,1);
      for(let i=0;i<13;i++){const a=i*2.4,l=.3+.13*(i%4),h=.95+.19*(i%5),Q=mul3(R,tourne(a)),pt=(u,n,y)=>leve(k,col3(mul3(mul3(Q,avance(k,u*U)),droite(k,n*U)),2),y*U);B.mat(G,K_UNI,[[112,160,104],[138,184,118],[88,136,92]][i%3]);const n=up(col3(R,2));
        B.quad([pt(.02,0,.44),pt(l*.55,-.11,h),pt(l*1.05,0,h-.1),pt(l*.55,.11,h)],n,[[0,0],[1,0],[1,1],[0,1]]);B.quad([pt(l*.55,.11,h),pt(l*1.05,0,h-.1),pt(l*.55,-.11,h),pt(.02,0,.44)],n,[[0,0],[1,0],[1,1],[0,1]]);}});}
  // un objet modelé (OBJETS), posé debout au point R, à la hauteur h0, à l'échelle e, tourné de t
  pose(B,R,nom,h0,e=1,t=0,te){const o=OBJETS[nom],k=this.k,U=this.M.U,Q=mul3(R,tourne(t)),V=[];B.mat(this.tx.blanc,K_UNI);for(let i=0;i<o.v.length;i+=3)V.push([o.v[i],o.v[i+1],o.v[i+2]].map(v=>v*e/1000));
    const av=plat(col3(Q,1).map(v=>-v)),dr=plat(col3(Q,0)),ht=hautVec(k,col3(Q,2),0),pt=p=>leve(k,col3(mul3(mul3(Q,avance(k,p[0]*U)),droite(k,p[2]*U)),2),(h0+p[1])*U);
    for(let i=0;i<o.c.length;i++){const P=[0,1,2].map(j=>V[o.f[3*i+j]]),x=P[1].map((v,j)=>v-P[0][j]),y=P[2].map((v,j)=>v-P[0][j]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1,N=av.map((v,j)=>(v*n[0]+dr[j]*n[2]+ht[j]*n[1])/l),c=[0,1,2].map(j=>Math.min(255,o.p[3*o.c[i]+j]*(te?te[j]:1))|0);for(const p of P)B.sommet(pt(p),N,.5,.5,c);}}
  meubleLibre(B,w,t,c,u0,u1,n0,n1,h0,h1){B.mat(t,K_UNI,c);w[0].boite(u0,u1,n0,n1,h0,h1,undefined,'b');w[1].boite(u0,u1,-n1,-n0,h0,h1,undefined,'bhu');}      // un pavé vu de tous les côtés, sauf dessous
  couloirs(){
    const ha=this.M.habit||'',me=ha.startsWith('metro'),ap=ha==='appart',x=this.tx,d2=ha==='metro2'?'2':'',T=me?{...x,papier:x['carreaux'+d2],tache:x.mtache,verte:x['mverte'+d2],jaune2:x['mjaune'+d2]}:ap?{...x,papier:x.salon,close:x.sclose,verte:x.sverte}:x,S=me?{...this.ts,moquette:this.ts.quai,plafond:this.ts.voute}:ap?{...this.ts,moquette:this.ts.parquet,plafond:this.ts.moulure}:this.ts,M=this.M,k=this.k,U=M.U;
    // un tableau au milieu d'un pan de mur : affiches du métro, portraits et meubles de l'appartement
    const pan=(nom,t,l,h0,h1,ep,co,g)=>{for(const c of [0,1])this.lot(nom+'_'+c,(B,m)=>{const w=m(c),u=this.L/2,a=c?1:0;if(ep){B.mat(T.blanc,K_UNI,co);w.boite(u-l/2,u+l/2,0,ep-.005,h0,h1);}B.mat(t,g);w.face(u-l/2,u+l/2,h0,h1,ep||.02,[[a,1],[1-a,1],[1-a,0],[a,0]]);});};
    if(me)for(let i=0;i<6;i++)for(const v of ['','x'])pan(`aff${v}${i}`,M.encre&&x[`aff${v}${i}e`]||x[`aff${v}${i}`],1.3,.72,2.32,.05,[60,50,40]);
    if(ap){for(let i=0;i<4;i++)pan('por'+i,x['por'+i],.86,1.12,2.2,.06,[96,64,24]);pan('fen',x.fenetre,1.5,.7,2.5,.04,[226,216,194],K_BAIE);pan('fenj',x.fenetrej,1.5,.7,2.5,.04,[226,216,194],K_BAIE);pan('gra',x.gravure,.86,1.12,2.2,.05,[54,34,22]);
      // les meubles, chacun au milieu d'un pan de mur (abscisse le long du mur, saillie, hauteur) ; leurs encombrements sont dans MEUBLES
      const meuble=(nom,f)=>{for(const c of [0,1])this.lot(nom+'_'+c,(B,m)=>{const w=m(c),u=this.L/2,O=[],bo=(t,co,a,b,n0,n1,h0,h1,sans='b')=>{B.mat(t,K_UNI,co);w.boite(u+a,u+b,n0,n1,h0,h1,undefined,sans);};f(bo,B,w,u);});},G=T.blanc,W=[255,255,255],bo2=(b,t,l,p,h,h0=0,co=W)=>{b(x.mbois,co,-l/2,l/2,.02,p-.012,h0,h,'bn');b(t,co,-l/2,l/2,p-.012,p,h0,h,'hbu');};
      meuble('canape',b=>{const t=x.mtissu,p=[56,36,26];for(const a of [-.86,.78])for(const n of [.14,.74])b(G,p,a,a+.08,n,n+.07,0,.13);b(t,[205,200,200],-.9,.9,.1,.84,.13,.34);b(t,W,-.72,-.01,.28,.88,.34,.47);b(t,W,.01,.72,.28,.88,.34,.47);b(t,[225,220,220],-.9,.9,.06,.29,.34,.88);b(t,[190,186,186],-.94,-.73,.08,.86,.13,.62);b(t,[190,186,186],.73,.94,.08,.86,.13,.62);});
      meuble('buffet',(b,B,w,u)=>{bo2(b,x.mbuffet,1.5,.46,.88);b(x.mbois,[225,220,216],-.79,.79,.02,.49,.88,.92);b(G,[72,46,34],-.62,-.18,.12,.34,.92,1.09);b(G,[178,158,116],-.58,-.4,.34,.345,.95,1.06,'bhu');b(G,[196,150,70],-.36,-.22,.34,.345,1.0,1.06,'bhu');B.mat(G,K_UNI,[70,90,96]);this.tour(B,w.rep(u+.5,.24),7,.92,1.02,.05,.085);this.tour(B,w.rep(u+.5,.24),7,1.02,1.12,.085,.035);});
      meuble('bureau',(b,B,w,u)=>{b(x.mbureau,W,-.8,-.36,.08,.68,0,.72);b(x.mbureau,W,.36,.8,.08,.68,0,.72);b(x.mbois,[190,170,160],-.84,.84,.03,.73,.72,.765,'');b(G,[52,72,58],-.4,.4,.24,.68,.765,.769,'bu');b(G,[206,198,176],-.24,.02,.34,.6,.769,.775,'bu');b(G,[190,180,154],.1,.32,.3,.58,.769,.79,'b');b(G,[120,52,46],-.74,-.5,.16,.44,.765,.85);b(G,[66,78,98],-.72,-.52,.18,.42,.85,.9);
        b(G,[70,44,30],-.22,.22,.62,1.02,.42,.46,'');for(const a of [-.2,.16])for(const n of [.64,.97])b(G,[60,38,27],a,a+.04,n,n+.04,0,n>.9?.92:.42);b(G,[70,44,30],-.2,.2,.975,1.005,.66,.9,'');
        const R=w.rep(u+.6,.3);B.mat(G,K_UNI,[176,138,70]);this.tour(B,R,7,.765,.79,.08,.07,undefined,1);this.tour(B,R,5,.79,1.06,.013,.012);B.mat(G,K_FEU,[60,150,98]);this.tour(B,R,8,1.03,1.15,.15,.06,undefined,1);B.mat(G,K_FEU,[255,240,190]);this.tour(B,R,8,1.034,1.035,.145,.02,undefined,1);});
      meuble('cartonnier',(b,B,w,u)=>{for(const a of [-.62,.02])for(let i=0;i<1;i++){b(x.mbureau,[205,215,210],a,a+.6,.02,.46,0,1.02);}b(G,[178,160,120],-.5,-.12,.08,.4,1.02,1.2);b(G,[150,134,102],-.46,-.1,.1,.42,1.2,1.33);b(G,[186,172,140],.1,.5,.06,.38,1.02,1.05);b(G,[166,150,118],.13,.47,.08,.4,1.05,1.09);});
      meuble('lit',(b,B,w,u)=>{const c=[92,60,42];b(x.mbois,W,-.99,-.93,.03,1.0,0,1.02);b(x.mbois,W,.93,.99,.03,1.0,0,.66);b(G,c,-.93,.93,.05,.97,.16,.32);b(G,[196,188,168],-.93,.93,.05,.97,.32,.48,'bu');b(x.mlit,W,-.42,.93,.04,.985,.3,.535,'bu');b(x.mlit,[225,222,218],-.42,-.24,.035,.99,.5,.57,'b');b(G,[206,200,186],-.88,-.5,.16,.84,.48,.6);});
      meuble('armoire',b=>{bo2(b,x.marmoire,1.42,.6,2.12);b(x.mbois,[215,206,200],-.76,.76,.02,.65,2.12,2.2,'');b(G,[104,74,50],-.5,.1,.1,.5,2.2,2.42);b(G,[176,146,84],-.24,-.16,.5,.505,2.28,2.34,'bhu');});
      pan('bibp',x.livres,1.7,0,2.3,.3,[70,46,32]);      // de loin, la même en à-plat
      meuble('bib',b=>{const l=.85,p=.3,bo=[70,46,32],H=[.09,.52,.94,1.36,1.78];b(G,[52,34,24],-l,l,.0,.02,0,2.3,'bhuv');for(const a of [-l,l-.05])b(x.mbois,W,a,a+.05,.02,p,0,2.3,'b');for(const h of [...H,2.2])b(G,bo,-l+.05,l-.05,.02,p-.015,h-.035,h,'uv');b(x.mbois,W,-l-.04,l+.04,.0,p+.04,2.2,2.3,'');b(G,bo,-l+.05,l-.05,.02,p-.02,0,.055,'buv');
        H.forEach((h,e)=>{let u=-l+.07;for(let k=0;u<l-.12;k++){const q=n=>hache(e,k,n,91)%1000/1000,c=n=>FACADES[hache(e,k,n,92)%10].map(v=>v*.8+8|0);if(q(1)<.07){u+=.1+q(2)*.12;continue;}
          if(q(1)<.12&&u<l-.42){for(let j=0;j<4;j++)b(G,c(j),u+j*.008,u+.25-j*.012,.05,.24,h+j*.04,h+j*.04+.036,'b');u+=.28;continue;}
          const d=.028+q(3)*.034,t=.22+q(4)*.12,n=.2+q(5)*.045;b(G,c(9),u,u+d,.04,n,h,h+t,'b');if(d>.04){b(G,[214,184,116],u,u+d,n,n+.002,h+t*.74,h+t*.8,'bhuv');b(G,[214,184,116],u,u+d,n,n+.002,h+t*.16,h+t*.2,'bhuv');}u+=d+.003;}});});
      meuble('commode',(b,B,w,u)=>{bo2(b,x.mcommode,1.1,.46,.84);b(G,[186,176,154],-.58,.58,.02,.49,.84,.875);b(x.mbois,[230,220,206],-.36,.36,.03,.07,.95,1.95);b(G,[116,128,132],-.31,.31,.07,.075,1.0,1.9,'bhu');b(G,[142,154,156],-.31,-.05,.075,.078,1.5,1.9,'bhu');B.mat(G,K_UNI,[160,150,150]);this.tour(B,w.rep(u-.36,.26),6,.875,.98,.045,.03);this.tour(B,w.rep(u-.24,.32),6,.875,.93,.035,.035,undefined,1);b(G,[122,84,58],.2,.46,.16,.36,.875,.96);});
      meuble('chaise',(b,B,w,u)=>{const c=[98,64,44];for(const a of [-.21,.17])for(const n of [.1,.44])b(G,c,a,a+.04,n,n+.04,0,n<.2?.96:.44);b(G,[116,76,52],-.22,.22,.09,.5,.44,.48,'');b(G,c,-.2,.2,.105,.13,.62,.94,'');b(G,[104,110,122],-.19,.17,.14,.46,.48,.56);b(G,[150,142,128],-.15,.14,.16,.42,.56,.6);});
      // le rectangle resté clair d'un tableau décroché, avec son clou
      for(let i=0;i<3;i++)for(const c of [0,1])this.lot(`trace${i}_${c}`,(B,m)=>{const w=m(c),u=this.L/2,l=this.lm,f=(d,h0,h1,z,co)=>{B.mat(x['salon'+(i||'')],K_FACADE,co);w.face(u-d,u+d,h0,h1,z,[[(u-d)/l,1-h0/HM],[(u+d)/l,1-h0/HM],[(u+d)/l,1-h1/HM],[(u-d)/l,1-h1/HM]]);};
        f(.465,1.075,2.235,.012,[196,190,180]);f(.445,1.1,2.215,.016,[164,156,144]);f(.425,1.12,2.195,.02,[255,255,255]);      // la poussière s'est déposée tout autour du cadre
        B.mat(G,K_UNI,[36,30,26]);w.boite(u-.016,u+.016,0,.012,2.335,2.367);B.mat(G,K_UNI,[168,138,84]);w.boite(u-.01,u+.01,.012,.045,2.342,2.36);});
      // un lampadaire à abat-jour, dans l'angle d'une pièce
      this.lot('lampad',(B,m)=>{const R=m(0).rep(.5,.5);B.mat(T.blanc,K_UNI,[74,50,34]);this.tour(B,R,8,0,.05,.17,.15,undefined,1);B.mat(T.blanc,K_UNI,[140,106,58]);this.tour(B,R,6,.05,1.42,.022,.018);B.mat(T.blanc,K_FEU,[236,172,92]);this.tour(B,R,10,1.36,1.54,.27,.235);B.mat(T.blanc,K_FEU,[214,140,68]);this.tour(B,R,10,1.54,1.76,.235,.18);B.mat(T.blanc,K_FEU,[255,226,160]);this.tour(B,R,10,1.375,1.376,.26,.03,undefined,1);});
      this.lot('table',B=>{const O=I3();B.mat(T.blanc,K_UNI,[92,58,36]);this.tour(B,O,8,0,.06,.34,.28);this.tour(B,O,8,.06,.7,.07,.06);B.mat(T.blanc,K_UNI,[104,66,40]);this.tour(B,O,12,.7,.76,.62,.62,undefined,1);B.mat(T.blanc,K_UNI,[176,168,150]);this.tour(B,O,12,.762,.765,.4,.4,undefined,1);});
      // une embrasure entre deux pièces, posée au milieu du bord 0 : deux montants, un linteau
      for(let i=0;i<3;i++)this.lot('cadre'+(i||''),B=>{const pa=x['salon'+(i||'')],bl=[[214,202,176],[74,48,34],[206,196,172]][i],R=avance(k,M.a-.09*U),R2=avance(k,M.a),s=M.s*1.02/U,o=.95,pt=(Q,X,h)=>leve(k,col3(mul3(Q,droite(k,X*U)),2),h*U),n=plat(col3(R,1)),q=(Q,a,b,h0,h1,t,c,nn=n)=>{B.mat(t,t===T.blanc?K_UNI:K_FACADE,c);const y=h=>1-h/HM;B.quad([pt(Q,a,h0),pt(Q,b,h0),pt(Q,b,h1),pt(Q,a,h1)],nn,[[a/1.08,y(h0)],[b/1.08,y(h0)],[b/1.08,y(h1)],[a/1.08,y(h1)]]);};
        q(R2,-s,-o,0,HM,pa);q(R2,o,s,0,HM,pa);q(R2,-o,o,2.25,HM,pa);q(R,-o-.14,-o,0,2.39,T.blanc,bl);q(R,o,o+.14,0,2.39,T.blanc,bl);q(R,-o,o,2.25,2.39,T.blanc,bl);
        for(const g of [-1,1]){const c=plat(col3(R,0).map(t=>-t*g));B.mat(T.blanc,K_UNI,bl.map(v=>v*.86|0));B.quad([pt(R,g*o,0),pt(R2,g*o,0),pt(R2,g*o,2.25),pt(R,g*o,2.25)],c,[[0,0],[1,0],[1,1],[0,1]]);}});}
    if(me){const G=T.blanc,cf=[58,98,82];
      // un escalator double au bout du bras : la gaine carrelée, trois balustrades, deux mains courantes par volée ; les marches, qui bougent, sont faites à part (marches)
      this.lot('escal',B=>{const s=M.s/U,Z=[[0,0],[1,0],[1,1],[0,1]],P=(X,t,h)=>leve(k,col3(mul3(avance(k,M.a+t*U),droite(k,X*U)),2),h*U),N=(X,t,d)=>{const m=mul3(avance(k,M.a+t*U),droite(k,X*U));return d==='x'?plat(col3(m,0)):d==='-u'?plat(col3(m,1)):d==='-x'?plat(col3(m,0).map(v=>-v)):d==='h'?hautVec(k,col3(m,2),0):hautVec(k,col3(m,2),0).map(v=>-v);},
        ts=[0,.35,.72,1,1.3,1.7,2.1,2.6,3.4,4.4,5.4,6.6,7.8,9,10.4,ESC.T],pl=t=>HM+montee(t-.7),BA=[[-s,-ESC.x-ESC.l],[-ESC.x+ESC.l,ESC.x-ESC.l],[ESC.x+ESC.l,s]],main=(x,d)=>d==='x'?[x+.02,x-.12]:[x-.02,x+.12],q=(A,n,uv,c)=>B.quad(A.map(a=>P(...a)),n,uv||Z,c);
        for(let i=0;i<ts.length-1;i++){const a=ts[i],b=ts[i+1],fa=montee(a),fb=montee(b);
          for(const g of [-1,1]){const n=N(g*s,a,g>0?'-x':'x'),V=(t,h)=>1-(h-(t===a?pl(a)-HM:pl(b)-HM))/HM;B.mat(T.papier,K_FACADE);q([[g*s,a,pl(a)-HM],[g*s,b,pl(b)-HM],[g*s,b,pl(b)],[g*s,a,pl(a)]],n,[[a/this.lm*g,V(a,pl(a)-HM)],[b/this.lm*g,V(b,pl(b)-HM)],[b/this.lm*g,0],[a/this.lm*g,0]]);}
          for(const g of [-1,1])for(let j=0,r=0;j<VB.length-1;j++){const c=VB[j],e=VB[j+1],r1=r+Math.hypot((e-c)*s,voute(e)-voute(c)),nn=z=>{const y=Math.min(.985,z),m=VO*y/Math.sqrt(1-y*y)/s,l=Math.hypot(1,m),H=N(0,a,'-h'),X=N(0,a,g>0?'-x':'x');return H.map((v,i)=>v/l+X[i]*m/l);};
            B.mat(x['cvoute'+d2],K_UNI);q([[g*c*s,a,pl(a)+voute(c)],[g*c*s,b,pl(b)+voute(c)],[g*e*s,b,pl(b)+voute(e)],[g*e*s,a,pl(a)+voute(e)]],[nn(c),nn(c),nn(e),nn(e)],[[a/this.lm,r/HM],[b/this.lm,r/HM],[b/this.lm,r1/HM],[a/this.lm,r1/HM]],[238,238,238]);r=r1;}
          for(const g of [-s*.516,s*.516]){const e=.15,V=voute(.516);B.mat(G,K_UNI,cf);q([[g-.15,a,pl(a)+V-e],[g+.15,a,pl(a)+V-e],[g+.15,b,pl(b)+V-e],[g-.15,b,pl(b)+V-e]],N(0,a,'-h'));B.mat(G,K_UNI,cf.map(v=>v*.62|0));for(const x of [g-.15,g+.15])q([[x,a,pl(a)+V-e],[x,b,pl(b)+V-e],[x,b,pl(b)+V],[x,a,pl(a)+V]],N(x,a,x<g?'-x':'x'));B.mat(G,K_LAMPE,[246,252,246]);q([[g-.05,a+.04,pl(a)+V-.18],[g+.05,a+.04,pl(a)+V-.18],[g+.05,b,pl(b)+V-.18],[g-.05,b,pl(b)+V-.18]],N(0,a,'-h'));}
          if(a>=.72)for(const [x0,x1] of BA){                                                    // le corps des balustrades : tôle brossée, soubassement plus sombre, dessus plat
            for(const [x,d] of [[x0,'-x'],[x1,'x']])if(Math.abs(x)<s-.01){B.mat(G,K_UNI,[70,78,80]);q([[x,a,fa-.14],[x,b,fb-.14],[x,b,fb+.2],[x,a,fa+.2]],N(x,a,d));B.mat(G,K_UNI,[142,150,150]);q([[x,a,fa+.2],[x,b,fb+.2],[x,b,fb+.62],[x,a,fa+.62]],N(x,a,d));B.mat(G,K_UNI,[168,176,174]);q([[x,a,fa+.62],[x,b,fb+.62],[x,b,fb+.91],[x,a,fa+.91]],N(x,a,d));
              const [u,v]=main(x,d);B.mat(G,K_UNI,[24,25,28]);q([[u,a,fa+.88],[u,b,fb+.88],[u,b,fb+.98],[u,a,fa+.98]],N(u,a,d));q([[v,a,fa+.9],[v,b,fb+.9],[v,b,fb+.98],[v,a,fa+.98]],N(v,a,d==='x'?'-x':'x'));B.mat(G,K_UNI,[44,46,50]);q([[u,a,fa+.98],[v,a,fa+.98],[v,b,fb+.98],[u,b,fb+.98]],N(u,a,'h'));}
            B.mat(G,K_UNI,[136,146,146]);q([[x0,a,fa+.91],[x1,a,fa+.91],[x1,b,fb+.91],[x0,b,fb+.91]],N(0,a,'h'));}}
        // les têtes : un tambour d'acier, et la main courante noire qui en fait le tour avant de rentrer dessous
        const n=8,arc=(r,i)=>{const w=Math.PI*(.5-i/n);return [.72-r*Math.cos(w),.62+r*Math.sin(w)];},nz=i=>{const w=Math.PI*(.5-i/n),A=N(0,.5,'-u'),H=N(0,.5,'h');return A.map((v,q)=>v*Math.cos(w)+H[q]*Math.sin(w));},ac=[1.2,1.32,1.14,.98,.9,.84,.74,.6];
        for(const [x0,x1] of BA){for(let i=0;i<n;i++){const [a,h]=arc(.29,i),[b,g]=arc(.29,i+1),A=nz(i),C=nz(i+1);B.mat(G,K_UNI,[138,146,146].map(v=>Math.min(255,v*ac[i])|0));q([[x0,a,h],[x1,a,h],[x1,b,g],[x0,b,g]],[A,A,C,C]);
            for(const [x,d] of [[x0,'-x'],[x1,'x']])if(Math.abs(x)<s-.01){B.mat(G,K_UNI,[150,158,157]);q([[x,.72,.62],[x,a,h],[x,b,g],[x,.72,.62]],N(x,.6,d));
              const [u,v]=main(x,d),[a1,h1]=arc(.36,i),[b1,g1]=arc(.36,i+1);B.mat(G,K_UNI,[34,35,39].map(v=>v*(i<3?1.35:1)|0));q([[u,a1,h1],[v,a1,h1],[v,b1,g1],[u,b1,g1]],[A,A,C,C]);B.mat(G,K_UNI,[22,23,26]);q([[u,a,h],[u,a1,h1],[u,b1,g1],[u,b,g]],N(u,.6,d));q([[v,a,h],[v,a1,h1],[v,b1,g1],[v,b,g]],N(v,.6,d==='x'?'-x':'x'));}}
          B.mat(G,K_UNI,[98,106,107]);q([[x0,.56,0],[x1,.56,0],[x1,.56,.36],[x0,.56,.36]],N(0,.5,'-u'));for(const [x,d] of [[x0,'-x'],[x1,'x']])if(Math.abs(x)<s-.01){B.mat(G,K_UNI,[84,92,93]);q([[x,.56,0],[x,.72,0],[x,.72,.4],[x,.56,.4]],N(x,.6,d));}}
        // voyants : arrêts d'urgence rouges sur le tambour du milieu, veilleuses orange au pied, vert pour la volée qui monte, rouge pour l'autre
        const vo=(x,h,l,e,co)=>{B.mat(G,K_FEU,co);q([[x-l,.553,h],[x+l,.553,h],[x+l,.553,h+e],[x-l,.553,h+e]],N(0,.5,'-u'));};for(const g of [-1,1]){vo(g*(ESC.x-ESC.l)*.5,.2,.035,.06,[176,44,36]);vo(g*(ESC.x+ESC.l+.42),.12,.1,.035,[236,146,52]);
          const x=g*(ESC.x+ESC.l)-g*.004,d=g>0?'-x':'x';B.mat(G,K_UNI,[18,20,22]);q([[x,.86,.42],[x,1.1,.42],[x,1.1,.68],[x,.86,.68]],N(x,1,d));B.mat(G,K_FEU,g>0?[70,214,110]:[206,52,42]);q([[x-g*.004,.92,g>0?.5:.53],[x-g*.004,1.04,g>0?.5:.53],[x-g*.004,1.04,g>0?.6:.57],[x-g*.004,.92,g>0?.6:.57]],N(x,1,d));}
        // le palier : une plaque vissée par volée, qui déborde un peu dans le couloir, et le peigne où les marches rentrent
        B.mat(G,K_UNI,[70,77,79]);q([[-s,-.06,.006],[s,-.06,.006],[s,1.02,.006],[-s,1.02,.006]],N(0,0,'h'));
        for(const g of [-1,1]){const a=g*ESC.x-ESC.l-.12,b=g*ESC.x+ESC.l+.12;B.mat(x.mpalier,K_UNI);q([[a,-.55,.012],[b,-.55,.012],[b,.98,.012],[a,.98,.012]],N(0,0,'h'),[[0,1],[1,1],[1,0],[0,0]]);
          B.mat(x.mpeigne,K_UNI);q([[g*ESC.x-ESC.l,.94,.016],[g*ESC.x+ESC.l,.94,.016],[g*ESC.x+ESC.l,1.08,.016],[g*ESC.x-ESC.l,1.08,.016]],N(0,0,'h'),[[0,1],[1,1],[1,0],[0,0]]);}
        const e=ESC.T;B.mat(G,K_FEU,[255,252,238]);q([[-s,e,montee(e)-.3],[s,e,montee(e)-.3],[s,e,pl(e)+VO],[-s,e,pl(e)+VO]],N(0,e,'-u'));});
      this.lot('escalP',B=>{const P=(X,h)=>leve(k,col3(mul3(avance(k,M.a-.06*U),droite(k,X*U)),2),h*U),n=plat(col3(avance(k,M.a),1));B.mat(0,K_PLAQUE);B.quad([P(-.8,2.3),P(.8,2.3),P(.8,2.62),P(-.8,2.62)],n,[[0,1],[1,1],[1,0],[0,0]]);B.mat(G,K_UNI,[16,16,20]);for(const x of [-.6,.6])B.quad([P(x-.012,2.62),P(x+.012,2.62),P(x+.012,HM+voute(.25)),P(x-.012,HM+voute(.25))],n,[[0,0],[1,0],[1,1],[0,1]]);});
      // la plaque émaillée « direction », vissée au mur à l'entrée d'un sas, un peu plus loin de la dernière affiche que deux affiches ne le sont l'une de l'autre ; sa texture occupe trois lignes de la planche des plaques
      for(const c of [0,1])this.lot('email_'+c,(B,m)=>{const w=m(c),u=this.L/2+.45,l=.95,a=c?1:0;B.mat(G,K_UNI,[92,74,66]);w.boite(u-l,u+l,0,.025,1.4,2.11,undefined,'n');B.mat(0,K_PLAQUE);w.face(u-l,u+l,1.4,2.11,.026,[[a,3],[1-a,3],[1-a,0],[a,0]]);});
      // le sas : deux paires de sièges face à face dans le bras fermé, une corbeille, un extincteur, et de quoi habiller les murs nus
      // sièges coques orange, par deux, chacun porté par une potence noire scellée au mur
      const COQ=[[.075,.93,.15],[.1,.84,.19],[.15,.66,.2],[.2,.53,.205],[.27,.46,.21],[.37,.435,.22],[.52,.45,.22],[.61,.44,.2],[.635,.415,.17]],TC=[1.02,.96,.92,1.12,1.24,1.02,1,1.08,.78];
      const banc=(B,w)=>{for(const g of [-.29,.29]){const c=this.L/2+g,n=COQ.length,no=COQ.map((_,i)=>{const a=COQ[Math.max(0,i-1)],b=COQ[Math.min(n-1,i+1)],x=b[0]-a[0],y=a[1]-b[1],l=Math.hypot(x,y);return [y/l,x/l];}),
          som=(i,t,e)=>{const [N,h,l]=COQ[i],[a,b]=no[i],r=.028*t*t-e;return w.pt(c+l*t,N+a*r,h+b*r);},nor=(i,t,s)=>{const [N,h,l]=COQ[i],[a,b]=no[i],A=w.norm(c,N,h,'n'),H=w.norm(c,N,h,'h'),X=w.norm(c,N,h,'u');return A.map((v,q)=>s*(v*a+H[q]*b)*.96-X[q]*t*.28*s);},co=(i,s)=>[226,104,30].map(v=>Math.min(255,v*TC[i]*(s>0?1:.62))|0),T3=[-1,-.5,.5,1],z=[[0,0],[1,0],[1,1],[0,1]];
        for(const s of [1,-1])for(let i=0;i<n-1;i++)for(let q=0;q<3;q++){const a=T3[q],b=T3[q+1],e=s>0?0:.016;B.mat(G,K_UNI);B.quad([som(i,a,e),som(i,b,e),som(i+1,b,e),som(i+1,a,e)],[nor(i,a,s),nor(i,b,s),nor(i+1,b,s),nor(i+1,a,s)],z,[co(i,s),co(i,s),co(i+1,s),co(i+1,s)]);}
        B.mat(G,K_UNI,[28,30,32]);w.boite(c-.04,c+.04,0,.46,.33,.405,undefined,'');w.boite(c-.075,c+.075,0,.02,.27,.47,undefined,'');}};
      const plaq=(B,w,t,u,l,h0,h1,c)=>{const a=c?1:0;B.mat(G,K_UNI,[120,124,122]);w.boite(u-l,u+l,0,.012,h0,h1,undefined,'n');B.mat(t);w.face(u-l,u+l,h0,h1,.013,[[a,1],[1-a,1],[1-a,0],[a,0]]);};
      this.lot('sasA',(B,m)=>{const w=m(0),u=this.L/2+1.15,O=w.rep(u,.3);banc(B,w);B.mat(G,K_UNI,[62,70,72]);this.tour(B,O,9,.06,.74,.17,.2);B.mat(G,K_UNI,[96,106,106]);this.tour(B,O,9,.74,.79,.215,.215);B.mat(G,K_UNI,[16,18,20]);this.tour(B,O,9,.755,.756,.2,.01,undefined,1);B.mat(G,K_UNI,[40,46,48]);w.boite(u-.05,u+.05,0,.12,.4,.5);});
      this.lot('sasB',(B,m)=>{const w=m(1),u=this.L/2+1.25,O=w.rep(u,.12);banc(B,w);B.mat(G,K_UNI,[158,40,34]);this.tour(B,O,8,.92,1.36,.085,.085);this.tour(B,O,8,1.36,1.43,.085,.03);B.mat(G,K_UNI,[30,30,32]);this.tour(B,O,6,1.43,1.5,.03,.025);w.boite(u-.09,u+.02,.11,.14,1.46,1.49);w.boite(u-.1,u-.075,.11,.135,1.08,1.48);B.mat(G,K_UNI,[196,190,170]);w.boite(u-.05,u+.05,.2,.206,1.08,1.24,undefined,'bhu');plaq(B,w,x.mextinct,u,.13,1.66,1.98,1);});
      this.lot('sasC',(B,m)=>{const a=m(0),b=m(1),u=this.L-.85;plaq(B,a,x.mfumer,u,.2,1.4,1.9,0);const v=this.L-1.6;B.mat(G,K_UNI,[70,78,80]);b.boite(v-.42,v+.42,0,.03,.22,.66);B.mat(G,K_UNI,[18,22,24]);b.face(v-.37,v+.37,.27,.61,.032,[[0,1],[1,1],[1,0],[0,0]]);B.mat(G,K_UNI,[104,114,114]);for(let i=0;i<5;i++)b.boite(v-.37,v+.37,.03,.045,.285+i*.066,.315+i*.066);
        const c=this.L-.5;B.mat(G,K_UNI,[186,188,180]);b.boite(c-.05,c+.05,0,.16,2.2,2.24);b.boite(c-.17,c+.17,.1,.22,2.08,2.2,undefined,'');B.mat(G,K_UNI,[20,22,26]);b.boite(c+.17,c+.2,.12,.2,2.1,2.18);});
      this.lot('panneau',B=>{B.mat(T.blanc,K_UNI,[40,74,60]);this.tour(B,I3(),4,2.5,HM+VO,.022,.022);for(let e=0;e<M.p;e++)for(const g of [0]){const R=mul3(tourne(2*Math.PI*e/M.p),avance(k,.62*Math.cos(Math.PI/M.p)*U)),l=.62*Math.sin(Math.PI/M.p)*2.0/2,pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),n=plat(col3(R,1).map(t=>-t)),h=l*.25;B.mat(0,K_PLAQUE);B.quad([pt(-l,2.42-h),pt(l,2.42-h),pt(l,2.42+h),pt(-l,2.42+h)],n,[[1,1],[0,1],[0,0],[1,0]]);B.mat(T.blanc,K_UNI,[40,74,60]);for(const [a,b] of [[-h-.035,-h],[h,h+.035]])B.quad([pt(-l,2.42+a),pt(l,2.42+a),pt(l,2.42+b),pt(-l,2.42+b)],n,[[0,0],[1,0],[1,1],[0,1]]);B.mat(T.blanc,K_UNI,[28,50,42]);for(const [y,s2] of [[2.385-h,-1],[2.455+h,1]]){const O=leve(k,[0,0,1],y*U);B.quad([pt(-l,y),pt(l,y),O,O],hautVec(k,[0,0,1],0).map(v=>v*s2),[[0,0],[1,0],[1,1],[0,1]]);}}});}
    for(let q=0;q<(ap?3:1);q++)this.lot('mai'+(q||''),(B,m)=>{const pap=q?x['salon'+q]:T.papier;for(let c=0;c<2;c++){const w=m(c),N=this.nm;const z=me||ap?1:6;for(let i=0;i<N*z;i++){const a=i/z,b=(i+1)/z,v=z>1?Math.round(255*(c?.945+.055*i/(N*z-1):.945-.065*i/(N*z-1))):255;B.mat(pap,me||ap?K_FACADE:K_UNI)&&w.face(a*this.lm,b*this.lm,z>1?HL:0,HM,0,[[a,z>1?54/80:1],[b,z>1?54/80:1],[b,0],[a,0]],[v,v,v]);}if(z>1)for(let i=0;i<N;i++){B.mat(T.lambris,K_PORTE);w.face(i*this.lm,(i+1)*this.lm,0,HL,0,[[i,1],[i+1,1],[i+1,54/80],[i,54/80]]);}   /* les deux clartés de la console de part et d'autre d'un angle (.88 et 1), qui se rejoignent au milieu de la rue */}});
    for(let qs=0;qs<(ap?3:ha?1:2);qs++)this.lot(!ha&&qs?'solv':'sol'+(qs||''),(B,m)=>{const ouv=!ha&&qs,moq=qs&&ha?this.ts['parquet'+qs]:S.moquette;const up=b=>hautVec(k,b,0),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t)),N=4;
      for(let c=0;c<2;c++){const sg=this.sig[c],ax=M.P.rot[c],rep=mul3(ax,avance(k,M.a)),mil=col3(rep,2),q=col3(mul3(rep,droite(k,sg*M.s)),2),O=[0,0,1],uv=p=>[p[0]/U/2.56,p[1]/U/2.56];
        const J=ouv?[[0,1,1],[.5,1,.94],[1,1,.8]]:M.encre?[[0,1,1],[.5,1,1],[1,1,1]]:me?[[0,1,.84],[.34,1,1],[.68,.94,1],[1,.68,.7]]:[[0,1,1],[.45,1,1],[.8,.88,.9],[1,.56,.66]];   // du milieu à la paroi : place, clarté du sol, clarté du plafond (l'ombre de contact au pied et en haut des murs)
        for(let i=0;i<N;i++)for(let j=0;j<J.length-1;j++){const [b0,s0,h0]=J[j],[b1,s1,h1]=J[j+1],f=(a,b)=>lp(lp(O,mil,a),lp(M.P0,q,a),b),P=[f(i/N,b0),f((i+1)/N,b0),f((i+1)/N,b1),f(i/N,b1)],cl=(a,b)=>[a,a,b,b].map(v=>{v=Math.round(255*v);return [v,v,v];});B.mat(moq+SOLS,K_SOL);B.quad(P.map(p=>leve(k,p,0)),P.map(up),P.map(uv),cl(s0,s1));if(me)continue;B.mat(S.plafond+SOLS);B.quad(P.map(p=>leve(k,p,HM*U)),P.map(p=>up(p).map(t=>-t)),P.map(uv),cl(h0,h1));}}
      if(me){   // la voûte carrelée : une demi-ellipse d'un mur à l'autre ; au carrefour les trois berceaux se coupent en arêtes
        const sm=M.s/U,cv=x['cvoute'+d2],arc=[0];for(let j=1;j<VB.length;j++)arc.push(arc[j-1]+Math.hypot((VB[j]-VB[j-1])*sm,voute(VB[j])-voute(VB[j-1])));
        for(let c=0;c<2;c++){const ax=M.P.rot[c],ia=inv3(k,ax),q=col3(mul3(mul3(ax,avance(k,M.a)),droite(k,this.sig[c]*M.s)),2),mil=col3(mul3(ax,avance(k,M.a)),2),O=[0,0,1],n=6;
          const som=(a,j)=>{const b=VB[j],p=lp(lp(O,mil,a),lp(M.P0,q,a),b),r=app3(ia,p),y=asinK(k,r[0])/U,t=(k<0?Math.atanh(-r[1]/r[2]):k>0?Math.atan2(-r[1],r[2]):-r[1])/U,g=Math.min(.985,b),m=VO*g/Math.sqrt(1-g*g)/sm,l=Math.hypot(1,m),R=col3(mul3(mul3(ax,avance(k,t*U)),droite(k,y*U)),0),h=up(p),e=.92+.08*Math.exp(-(((b-.52)/.24)**2)),v=Math.round(255*(j===VB.length-1?.86:e));
            return {p:leve(k,p,(HM+voute(b))*U),n:h.map((z,i2)=>-z/l-plat(R)[i2]*Math.sign(y||1)*m/l),uv:[t/this.lm,b?arc[j]*Math.abs(y)/(b*sm)/HM:0],c:[v,v,v]};};
          for(let i=0;i<n;i++)for(let j=0;j<VB.length-1;j++){const Q=[som(i/n,j),som((i+1)/n,j),som((i+1)/n,j+1),som(i/n,j+1)];B.mat(cv,K_UNI);B.quad(Q.map(z=>z.p),Q.map(z=>z.n),Q.map(z=>z.uv),Q.map(z=>z.c));}}}
      if(me){   // le métro : deux rampes de tubes fluorescents le long de chaque couloir, dans un coffrage à la couleur de la frise ; celles de deux couloirs voisins se rejoignent en angle au carrefour
        const n=M.s/U*.516,al=Math.PI/M.p,x0=n/Math.tan(al),x1=M.a/U,N=5,pas=(x1-x0-.12)/N,cf=[52,104,80],cs=cf.map(v=>v*.62|0),dn=up([0,0,1]).map(v=>-v),z=[[0,0],[1,0],[1,1],[0,1]];
        for(let c=0;c<2;c++){const sg=this.sig[c],R=t=>mul3(M.P.rot[c],avance(k,t*U)),pt=(t,y,h)=>leve(k,col3(mul3(R(t),droite(k,sg*y*U)),2),h*U),qd=(t0,t1,y0,y1,h0,h1,N_,d0=0)=>B.quad([pt(t0+d0*(n-y0),y0,h0),pt(t1,y0,h0),pt(t1,y1,h1),pt(t0+d0*(n-y1),y1,h1)],N_,z),lat=(t,s)=>plat(col3(R(t),0).map(v=>v*s*sg));
          const hh=HM+voute(.516),b=hh-.15,cot=-1/Math.tan(al),bouts=[];for(let i=0;i<=N;i++)bouts.push(i?x0+.12+pas*i:x0);
          for(let i=0;i<N;i++){const t0=bouts[i],t1=bouts[i+1],tm=(t0+t1)/2,d=i?0:cot;B.mat(T.blanc,K_UNI,cf);qd(t0,t1,n-.15,n+.15,b,b,dn,d);B.mat(T.blanc,K_UNI,cs);qd(t0,t1,n-.15,n-.15,b,hh+.05,lat(tm,-1),d);qd(t0,t1,n+.15,n+.15,b,hh,lat(tm,1),d);
            const u0=t0+(i?.06:.1),u1=t1-.06,h=b-.05;B.mat(T.blanc,K_LAMPE,[246,252,246]);qd(u0,u1,n-.045,n+.045,h,h,dn);qd(u0,u1,n-.045,n-.045,b,h,lat(tm,-1));qd(u0,u1,n+.045,n+.045,b,h,lat(tm,1));}}
        return;}
      if(ap){   // un plafonnier rond en verre opalin, légèrement bombé, dans son cerclage de métal
        const n=6,r=(ap?.34:.42)*U,q=(t,x,h)=>leve(k,polaire(k,t,x),(HM-h)*U),dn=p=>up(p).map(t=>-t),z=[[0,0],[1,0],[1,1],[0,1]];
        for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n,N_=dn([0,0,1]);B.mat(T.blanc,K_LAMPE,[255,250,ap?214:232]);B.quad([q(0,0,.17),q(a,r*.62,.145),q(b,r*.62,.145),q(0,0,.17)],N_,z);B.quad([q(a,r*.62,.145),q(a,r,.06),q(b,r,.06),q(b,r*.62,.145)],N_,z);
          B.mat(T.blanc,K_UNI,ap?[126,96,52]:[84,92,94]);B.quad([q(a,r,.075),q(a,r*1.16,.05),q(b,r*1.16,.05),q(b,r,.075)],N_,z);B.quad([q(a,r*1.16,.05),q(a,r*1.16,0),q(b,r*1.16,0),q(b,r*1.16,.05)],plat(col3(tourne((a+b)/2),1).map(t=>-t)),z);}
        return;}
      const r=.62*U,a=0,b=2*Math.PI/M.p;const P=[[0,0,1],polaire(k,a,r),polaire(k,(a+b)/2,r*1.42),polaire(k,b,r)];B.mat(T.blanc,K_LAMPE,[255,250,220]);B.quad(P.map(p=>leve(k,p,(HM-.03)*U)),P.map(p=>up(p).map(t=>-t)),[[0,0],[1,0],[1,1],[0,1]]);});
    if(!ha)this.atrium(T,S);
    // ce qui ferme un passage, posé au milieu du bord 0
    if(ap)for(const n of ['close','verte'])for(let i=0;i<3;i++)this.lot(n+(i||''),B=>{const pa=x['salon'+(i||'')],po=x['s'+n+(i||'')];const R=avance(k,M.a),s=M.s*1.02/U,o=.92,pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),nn=plat(col3(R,1)),q=(a,b,t,U0,U1)=>{B.mat(t,K_FACADE);B.quad([pt(a,0),pt(b,0),pt(b,HM),pt(a,HM)],nn,[[U0,1],[U1,1],[U1,0],[U0,0]]);};q(-s,-o,pa,-s/1.08,-o/1.08);q(o,s,pa,o/1.08,s/1.08);q(-o,o,po,0,1);});
    for(const n of ap?[]:['close','tache','verte',...(me?['jaune2','nue']:[])])if(!me)this.lot(n,B=>{const R=avance(k,M.a),x=M.s*1.02/U,o=Math.min(x,this.lm/2),pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),nn=plat(col3(R,1)),q=(a,b,t,U0,U1)=>{B.mat(t);B.quad([pt(a,HL),pt(b,HL),pt(b,HM+.05),pt(a,HM+.05)],nn,[[U0,54/80],[U1,54/80],[U1,0],[U0,0]]);B.mat(T.lambris,K_PORTE);B.quad([pt(a,0),pt(b,0),pt(b,HL),pt(a,HL)],nn,[[U0,1],[U1,1],[U1,54/80],[U0,54/80]]);},u=(x-o)/this.lm;
      if(n==='tache'){q(-o,o,T[n],0,1);if(u>.01){q(-x,-o,T.papier,1-u,1);q(o,x,T.papier,0,u);}}
      else{q(-x,x,T.papier,.5-x/this.lm/2,.5+x/this.lm/2);                                      // le mur entier, puis la porte et son chambranle, posés dessus : 1,91 m sur 2,45 m
        const w=.956,h=2.45,e=.025,Q=(X,Y,z)=>leve(k,col3(mul3(mul3(R,avance(k,-z*U)),droite(k,X*U)),2),Y*U);B.mat(T[n],K_PORTE);B.quad([Q(-w,0,e),Q(w,0,e),Q(w,h,e),Q(-w,h,e)],nn,[[12/64,1],[52/64,1],[52/64,10/80],[12/64,10/80]]);
        B.mat(T.blanc,K_PORTE,n==='verte'?[30,64,44]:[92,70,40]);const z=[[0,0],[1,0],[1,1],[0,1]],co=plat(col3(R,0));for(const g of [-1,1])B.quad([Q(g*w,0,0),Q(g*w,0,e),Q(g*w,h,e),Q(g*w,h,0)],co.map(v=>v*g),z);B.quad([Q(-w,h,0),Q(w,h,0),Q(w,h,e),Q(-w,h,e)],hautVec(k,[0,0,1],0),z);}
      if(n==='verte'){const W=.34,b=2.485,h=2.755,e=.08,P=(X,Y,z)=>leve(k,col3(mul3(mul3(R,avance(k,-z*U)),droite(k,X*U)),2),Y*U),f=(t,g,co,Q,N,uv)=>{B.mat(t,g,co);B.quad(Q.map(a=>P(...a)),N,uv||[[0,0],[1,0],[1,1],[0,1]]);},co=plat(col3(R,0)),hv=hautVec(k,[0,0,1],0);   // le bloc lumineux au-dessus de la porte
        f(T.issue,K_ENSEIGNE,undefined,[[-W,b,e],[W,b,e],[W,h,e],[-W,h,e]],nn,[[0,1],[1,1],[1,0],[0,0]]);for(const g of [-1,1])f(T.blanc,K_UNI,[96,96,84],[[g*W,b,0],[g*W,b,e],[g*W,h,e],[g*W,h,0]],co.map(v=>v*g));f(T.blanc,K_UNI,[62,62,54],[[-W,b,0],[W,b,0],[W,b,e],[-W,b,e]],hv.map(v=>-v));f(T.blanc,K_UNI,[128,126,110],[[-W,h,0],[W,h,0],[W,h,e],[-W,h,e]],hv);}});   // un module entier au milieu, du papier et sa plinthe de chaque côté
    else if(n!=='tache'&&n!=='verte')this.lot(n,B=>{                                         // le fond d'un bras : rideau de fer avec son avis (close) ou sans lui (nue, une anomalie), ou porte jaune ; de part et d'autre, le mur et sa frise, qui s'arrêtent au montant
      const s=M.s*1.02/U,g=n!=='jaune2',wo=g?1.72:.66,bo=g?wo+.16:wo+.08,cvt=x['cvoute'+d2],G=T.blanc,Z=[[0,0],[1,0],[1,1],[0,1]],R=z=>avance(k,M.a-z*U),P=(X,h,z)=>leve(k,col3(mul3(R(z),droite(k,X*U)),2),h*U),F=plat(col3(R(0),1)),L=plat(col3(R(0),0)),H=hautVec(k,col3(R(0),2),0),q=(A,N,co,t=G,uv=Z,k_=K_UNI)=>{B.mat(t,k_,co);B.quad(A.map(a=>P(...a)),N,uv);},
        f=(X0,X1,h0,h1,z,co,t,uv,k_)=>q([[X0,h0,z],[X1,h0,z],[X1,h1,z],[X0,h1,z]],F,co,t,uv,k_),flanc=(X,h0,h1,z0,z1,sg,co)=>q([[X,h0,z0],[X,h0,z1],[X,h1,z1],[X,h1,z0]],L.map(v=>v*sg),co),mur=(X0,X1,h0,h1)=>f(X0,X1,h0,h1,0,[255,255,255],T.papier,[[X0/this.lm,1-h0/HM],[X1/this.lm,1-h0/HM],[X1/this.lm,1-h1/HM],[X0/this.lm,1-h1/HM]],K_FACADE);
      mur(-s,-bo+.02,0,HM);mur(bo-.02,s,0,HM);
      for(const e of [-1,1])for(let j=0;j<VB.length-1;j++){const a=e*VB[j]*M.s/U,b=e*VB[j+1]*M.s/U,va=voute(VB[j]),vb=voute(VB[j+1]);q([[a,HM-.01,0],[b,HM-.01,0],[b,HM+vb,0],[a,HM+va,0]],F,[214,214,214],cvt,[[a/this.lm,0],[b/this.lm,0],[b/this.lm,-vb/HM],[a/this.lm,-va/HM]]);}
      if(g){const hl=2.36,zb=-.07,li=bo+.03;f(-wo,wo,.4,hl,zb,[255,255,255],x.mgrille,[[-wo*1.45,-.4*1.3],[wo*1.45,-.4*1.3],[wo*1.45,-hl*1.3],[-wo*1.45,-hl*1.3]]);
        for(let i=0;i<4;i++){f(-wo,wo,i*.105,i*.105+.09,zb+.03,i&1?[118,126,126]:[132,140,139]);f(-wo,wo,i*.105+.09,i*.105+.105,zb+.02,[44,48,50]);}
        for(const e of [-1,1]){const a=e*wo,b=e*bo;f(Math.min(a,b),Math.max(a,b),0,hl+.02,.08,[104,110,110]);f(Math.min(a,a+e*.035),Math.max(a,a+e*.035),0,hl,.083,[40,44,46]);flanc(a,0,hl,zb,.08,-e,[66,72,74]);flanc(b,0,hl+.02,0,.08,e,[84,90,91]);}
        f(-li,li,hl,HM+.04,.2,[136,142,140]);f(-li,li,HM+.01,HM+.04,.203,[126,96,62]);f(-.008,.008,hl,HM+.01,.203,[70,76,78]);q([[-li,hl,zb],[li,hl,zb],[li,hl,.2],[-li,hl,.2]],H.map(v=>-v),[56,62,64]);q([[-li,HM+.04,0],[li,HM+.04,0],[li,HM+.04,.2],[-li,HM+.04,.2]],H,[120,126,124]);for(const e of [-1,1])flanc(e*li,hl,HM+.04,0,.2,e,[108,114,113]);
        q([[-wo,.005,zb],[wo,.005,zb],[wo,.005,.22],[-wo,.005,.22]],H,[78,84,85]);if(n==='close')f(.32,.9,.97,1.73,zb+.03,[255,255,255],x.mavis,[[0,1],[1,1],[1,0],[0,0]]);}
      else{const h=2.18;mur(-bo+.02,bo-.02,h,HM);f(-wo,wo,0,h,.03,[255,255,255],T.jaune2,[[16/64,1],[48/64,1],[48/64,14/80],[16/64,14/80]]);for(const e of [-1,1]){const a=e*wo,b=e*bo;f(Math.min(a,b),Math.max(a,b),0,h+.07,.05,[104,74,24]);flanc(b,0,h+.07,0,.05,e,[84,60,20]);flanc(a,0,h,0,.05,-e,[70,50,16]);}f(-wo,wo,h,h+.07,.05,[104,74,24]);}});
    else this.lot(n,B=>{B.mat(T[n]);const R=avance(k,M.a),pt=(x,h)=>leve(k,col3(mul3(R,droite(k,x)),2),h*U),z=M.s*1.02;B.quad([pt(-z,0),pt(z,0),pt(z,HM),pt(-z,HM)],plat(col3(R,1)),[[0,1],[1,1],[1,0],[0,0]]);});
  }
}
