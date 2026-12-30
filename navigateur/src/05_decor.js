// ---------------------------------------------------------------------------------------------
// Maillages. Chaque sommet porte un point et une normale de l'espace courbe à trois dimensions,
// en coordonnées (x, y, z, w) : y est la hauteur. Un point du sol b monté de h est (C(h)·b, S(h)).
// ---------------------------------------------------------------------------------------------
const K_FACADE=0,K_UNI=1,K_SOL=2,K_LAMPE=3,K_FEU=4,K_PLAQUE=5,K_ENCRE=6,K_FEUILLE=7,K_SPRITE=8,K_ENSEIGNE=9,K_PORTE=10;                                       // K_PORTE : les vieilles portes des couloirs, qui gardent la lumière et la palette ambrées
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
const TREMIE={a:1,l:1.7};                                                                    // bouche de métro : demi-largeur et demi-longueur de l'ouverture dans la chaussée
const HL=2.8*26/80;                                                                         // hauteur du lambris des couloirs
const HE=3.2,HM=2.8;                                                                       // hauteur d'un étage, d'un couloir
class Decor{
  constructor(M,tx,ts){
    this.M=M;this.tx=tx;this.ts=ts;const k=M.k,s=M.s;this.k=k;
    this.W=[M.repMur(s,0,1),M.repMur(s,1,-1)];this.sig=[1,-1];
    this.L=dist(k,col3(this.W[0],2),M.P0)/M.U;                                             // longueur d'un pan de mur, en mètres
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
    this.lot('sol',(B,m)=>this.sol(B,m,6));this.lot('sol1',(B,m)=>this.sol(B,m,2));
    this.lot('lanterne',(B,m)=>this.lanterne(B));
    for(const c of [-1,1])this.lot('poste'+(c<0?'':'b'),(B,m)=>this.poste(B,m,c));this.lot('jaune',(B,m)=>{const w=m(0),u=this.porteU,h=this.lm/2;B.mat(this.tx.jaune);w.face(u-h,u+h,0,HE,.03,[[0,1],[1,1],[1,0],[0,0]]);B.mat(this.tx.blanc,K_FEU,[255,214,90]);w.boite(u-.16,u+.16,.2,.5,2.95,3.3);});
    this.lot('craie',(B,m)=>{const w=m(0),u=this.porteU;B.mat(this.tx.craie);w.face(u-.42,u+.42,1.0,2.05,-.3,[[0,1],[1,1],[1,0],[0,0]]);});
    for(const c of [0,1])this.lot('plaque'+c,(B,m)=>{const w=m(c),L=this.L,a=c?1:0;B.mat(0,K_PLAQUE);w.libre([[L-2.35,.17,3.0],[L-.15,.17,3.0],[L-.15,.17,3.36],[L-2.35,.17,3.36]],'n',[[a,1],[1-a,1],[1-a,0],[a,0]]);});
    for(let i=0;i<5;i++)for(let s=0;s<4;s++)this.lot('objet'+i+s,(B,m)=>this.objet(B,m,i,s));
    this.lot('horloge',B=>this.horloge(B));this.lot('place',(B,m)=>this.sol(B,m,6,1));this.lot('barrieres',B=>this.barrieres(B));this.lot('ilot',B=>this.ilot(B));this.lot('dome',B=>this.ilot(B,1));this.lot('solr',(B,m)=>this.sol(B,m,9,0,1));this.lot('solr1',(B,m)=>this.sol(B,m,3,0,1));this.lot('lanterner',B=>this.lanterne(B,this.M.PR||this.M.PL));this.bouche();
    this.lot('plat',B=>this.pave(B));                                                       // le plan nu : le pâté à plat, de la couleur de la façade
  }
  // --- une maison d'angle : deux façades, un toit, deux pignons
  maison(B,m,s,et,lod){
    const T=this.tx,N=this.nm,lm=this.lm,L=this.L,H=et*HE,q=(x0,x1,y0,y1,i,f)=>[[i+x0/64,-f+-1+y0/80],[i+x1/64,-f-1+y0/80],[i+x1/64,-f-1+y1/80],[i+x0/64,-f-1+y1/80]];
    for(let c=0;c<2;c++){const w=m(c);
      for(let f=0;f<et;f++){const y=f*HE,at=f===et-1&&s!==2;
        const type=i=>f?at?'attique'+s:'fen'+s:i===1?'porte'+s:((s+i)%3===0||(i===N-1&&s!==1))?'vit'+s:'fen'+s;
        if(lod&&f){B.mat(T[type(0)],K_FACADE);w.face(0,L,y,y+HE,0,[[0,-f],[N,-f],[N,-f-1],[0,-f-1]]);continue;}
        for(let i=0;i<N;i++){const t0=type(i),v=(i*5+f*3+c*2)%4,ty=!lod&&t0.startsWith('fen')&&v?t0+'bcd'[v-1]:t0,u0=i*lm,R=ty[0]==='f'?RECT[s]:ty[0]==='p'?PORTE:ty[0]==='v'?VITRINE:null;B.mat(T[ty],K_FACADE);
          const X=x=>u0+x/64*lm,Y=v=>y+HE*(1-v/80);
          if(lod||!R){w.face(u0,u0+lm,y,y+HE,0,[[i,-f],[i+1,-f],[i+1,-f-1],[i,-f-1]]);continue;}
          const [x0,y0,x1,y1]=R,rc=(a,b,c1,d,n)=>w.face(X(a),X(c1),Y(d),Y(b),n,q(a,c1,d,b,i,f)),pr=ty[0]==='v'?.12:ty[0]==='p'?.34:.24;
          rc(0,0,64,y0,0);if(y1<80)rc(0,y1,64,80,0);rc(0,y0,x0,y1,0);rc(x1,y0,64,y1,0);rc(x0,y0,x1,y1,-pr);
          const p=[[i+1/64,-f-1+.5],[i+3/64,-f-1+.5],[i+3/64,-f-1+.6],[i+1/64,-f-1+.6]],o=[150,150,160];
          w.libre([[X(x0),-pr,Y(y1)],[X(x0),0,Y(y1)],[X(x0),0,Y(y0)],[X(x0),-pr,Y(y0)]],'u',p,o);w.libre([[X(x1),-pr,Y(y1)],[X(x1),0,Y(y1)],[X(x1),0,Y(y0)],[X(x1),-pr,Y(y0)]],'-u',p,o);
          w.libre([[X(x0),-pr,Y(y0)],[X(x1),-pr,Y(y0)],[X(x1),0,Y(y0)],[X(x0),0,Y(y0)]],'-h',p,[110,110,124]);
          if(ty[0]==='f'){B.mat(T.blanc,K_UNI,[196,186,166]);w.boite(X(x0-4),X(x1+4),0,.13,Y(y1+3),Y(y1),undefined,'b');
            if(s===0&&f>0&&(f===1||i%2===0)){B.mat(T.blanc,K_UNI,[170,162,148]);w.boite(X(8),X(56),0,.55,y+.12,y+.26);B.mat(T.grille,K_UNI);w.libre([[X(8),.52,y+.26],[X(56),.52,y+.26],[X(56),.52,y+1.15],[X(8),.52,y+1.15]],'n',[[0,.95],[1,.95],[1,0],[0,0]]);for(const x of [8,56])w.libre([[X(x),0,y+.26],[X(x),.52,y+.26],[X(x),.52,y+1.15],[X(x),0,y+1.15]],'u',[[0,.95],[.25,.95],[.25,0],[0,0]]);}
            if(s===2&&f){B.mat(T.blanc,K_UNI,[92,58,40]);w.boite(X(14),X(50),.02,.3,Y(y1+9),Y(y1+3));B.mat(T.feuille,K_UNI,[255,170,170]);w.boite(X(15),X(49),.04,.34,Y(y1+4),Y(y1-3),undefined,'b');}}
          if(ty[0]==='v'){B.mat(T.store,K_FACADE);w.libre([[X(2),1.15,y+2.35],[X(62),1.15,y+2.35],[X(62),.02,y+2.95],[X(2),.02,y+2.95]],'h',[[i,.9],[i+1,.9],[i+1,.1],[i,.1]]);w.libre([[X(2),1.15,y+2.12],[X(62),1.15,y+2.12],[X(62),1.15,y+2.35],[X(2),1.15,y+2.35]],'n',[[i,.9],[i+1,.9],[i+1,.7],[i,.7]]);}
          if(ty[0]==='p'){B.mat(T.blanc,K_UNI,[150,146,150]);w.boite(X(x0-4),X(x1+4),0,.34,.12,.24,undefined,'b');w.libre([[X(x0),-pr,.24],[X(x1),-pr,.24],[X(x1),0,.24],[X(x0),0,.24]],'h');B.mat(T.blanc,K_UNI,[176,168,152]);w.boite(X(x0-5),X(x1+5),0,.32,Y(y0-5),Y(y0-8));}
        }
        if(!lod&&f&&s!==2){B.mat(T.blanc,K_FACADE,[230,226,216]);w.boite(0,L,0,.09,y-.07,y+.07,undefined,'u');}
      }
      if(!lod){B.mat(T.blanc,K_UNI,[58,62,74]);w.boite(.1,.2,.02,.12,.13,H,undefined,'hb');w.boite(.06,.24,.01,.14,H-.5,H-.2);   // descente d'eau, lampe de porte, soubassement
        if(s!==3){const u=1.5*lm;B.mat(T.blanc,K_UNI,[36,34,42]);w.boite(u-.1,u+.1,.0,.2,2.72,2.78);B.mat(T.blanc,K_FEU,[255,206,120]);w.boite(u-.07,u+.07,.03,.17,2.58,2.72,undefined,'h');}
        B.mat(T.blanc,K_FACADE,[150,146,150]);const xp=x=>(1+x/64)*lm;for(const [a,b] of [[0,xp(PORTE[0]-4)],[xp(PORTE[2]+4),L]])if(b>a+.02)w.boite(a,b,0,.06,.13,.5,undefined,'b');}   // le soubassement s'arrête de part et d'autre de la porte
      // corniche, brisis d'ardoise et lucarnes
      B.mat(T.blanc,K_FACADE,[236,230,216]);w.boite(0,L+(lod?0:.1),0,.3,H-.16,H+.08,undefined,lod?'ub':'u');
      const off=1.3,l2=this.long(off),w2=m(c,off),hR=H+2.3;
      if(l2){B.mat(T.ardoise);const nS=lod?1:3;for(let i=0;i<nS;i++){const a=i/nS,b=(i+1)/nS;const P=[w.pt(a*L,0,H),w.pt(b*L,0,H),w2.pt(b*l2,0,hR),w2.pt(a*l2,0,hR)],n=w.norm(L/2,0,H,'n'),h=w.norm(L/2,0,H,'h'),nn=n.map((t,j)=>.87*t+.5*h[j]);B.quad(P,nn,[[a*N,1],[b*N,1],[b*N,.22],[a*N,.22]]);}
        if(!lod)for(let i=0;i<N;i+=(s===3?3:2)){const u=(i+.5)*lm;if(u>l2-.6)continue;B.mat(T.blanc,K_UNI,[188,180,166]);w.boite(u-.62,u+.62,-1.25,-.12,H+.2,H+1.85,undefined,'b');B.mat(T['fen1'],K_FACADE);w.face(u-.46,u+.46,H+.34,H+1.66,-.1,[[i+18/64,-et-1+58/80],[i+46/64,-et-1+58/80],[i+46/64,-et-1+20/80],[i+18/64,-et-1+20/80]]);B.mat(T.ardoise);w.boite(u-.72,u+.72,-1.3,.02,H+1.85,H+1.98);}
      }
      // pignon, au bord de la tuile
      const lim=this.pan(c),np=lod?1:3;B.mat(T.pignon);for(let i=0;i<np;i++){const a=-lim*i/np,b=-lim*(i+1)/np;w.libre([[0,a,0],[0,b,0],[0,b,i?hR:H+.1],[0,a,i?hR:H]],'-u',[[a/2.56,0],[b/2.56,0],[b/2.56,-hR/HE],[a/2.56,-hR/HE]]);if(!i&&np>1)w.libre([[0,a,H],[0,b,H],[0,b,hR],[0,-Math.min(off,-b),hR]],'-u',[[a/2.56,0],[b/2.56,0],[b/2.56,-.7],[0,-.7]]);}
      if(!lod){B.mat(T.pignon);const u=.5;w.boite(u,u+.9,-3,-2.2,hR,hR+1.3);B.mat(T.blanc,K_UNI,[150,84,60]);for(const d of [.15,.5])w.boite(u+d,u+d+.22,-2.75,-2.5,hR+1.3,hR+1.75);}
    }
    // terrasse
    const hR=H+2.3,off=1.3,A=m(0,off),C=m(1,off),l2=this.long(off);B.mat(this.ts.gravier+100);
    if(l2){const n=lod?2:4,up=A.norm(0,0,hR,'h'),lim=this.pan(0)-off,a=i=>A.pt(0,-lim*i/n,hR),b=i=>C.pt(0,-lim*i/n,hR),t=[[0,0],[2,0],[2,2],[0,2]];
      const P=A.pt(l2,0,hR);B.quad([P,a(0),b(0),P],up,t);for(let i=0;i<n;i++)B.quad([a(i),a(i+1),b(i+1),b(i)],up,t);}
  }
  pan(c){const M=this.M,b=M.P.b;return (Math.min(b,3.2)-M.s)/M.U;}                           // du mur au centre du pâté, le long du bord de la tuile
  // --- le sol d'un secteur : chaussée puis trottoir
  sol(B,m,N,place,rond){
    const M=this.M,k=this.k,U=M.U,s=M.s,ja=M.style==='jardin',sc=Math.max(s-(ja?.7:1.5)*U,s*.55),Pc=M.coin(sc),up=b=>hautVec(k,b,0),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t));
    for(let c=0;c<2;c++){const sg=this.sig[c],ax=M.P.rot[c%M.p]||I3(),rep=mul3(ax,avance(k,M.a)),mil=col3(rep,2),q=col3(mul3(rep,droite(k,sg*s)),2),qc=col3(mul3(rep,droite(k,sg*sc)),2),O=[0,0,1];
      const rgs=ja?1:Math.round(M.a/U/.64)*.64/(M.a/U);                                        // un nombre entier de rangs jusqu'au milieu de la rue, où deux pavages se rejoignent
      const uv=p=>{const l=formeDe(k,[1,0,0],ax),f=forme(l,p),d=app3(inv3(k,ax),p);return [asinK(k,f)/U/5.12,(k<0?Math.atanh(Math.max(-.999999,Math.min(.999999,-d[1]/d[2]))):k>0?Math.atan2(-d[1],d[2]):-d[1])/U/5.12*rgs];};
      const tri=(a,b,c1,d,l,h,g=K_SOL)=>{B.mat(l+100,g);const P=[a,b,c1,d];B.quad(P.map(p=>leve(k,p,h*U)),P.map(p=>up(p)),P.map(uv));};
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
        B.mat(this.ts.rond+100,K_SOL);for(const [q0,q1,w] of [[0,rm,1],[rm,rg,2]])for(let q=q0;q<q1;q+=N>3?2:9){const e=Math.min(q1,q+(N>3?2:9));an(ray(q),ray(e),[[i/n*w,q/8],[(i+1)/n*w,q/8],[(i+1)/n*w,e/8],[i/n*w,e/8]]);}
        B.mat(this.tx.blanc,K_SOL,[120,118,140]);an(R1,M.RE*1.002,z);}
      return;}
    const r=Math.min(3.2*U,M.s*.8),n=N>3?6:2;for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n;for(const [r0,r1] of N>3?[[0,r*.5],[r*.5,r]]:[[0,r]]){const P=[polaire(k,a,r0),polaire(k,b,r0),polaire(k,b,r1),polaire(k,a,r1)];B.mat((ja?this.ts.dalles:this.ts.rond)+100,ja?K_UNI:K_SOL);const w=M.p*2;B.quad(P.map(p=>leve(k,p,.015*U)),P.map(up),[[a*w/6.2832,r0/U/5.12],[b*w/6.2832,r0/U/5.12],[b*w/6.2832,r1/U/5.12],[a*w/6.2832,r1/U/5.12]]);}}
  }
  // l'îlot d'un petit rond-point de village, un secteur à la fois : des dalles de niveau autour d'une horloge, ou un simple dôme de pavés, que les voitures peuvent mordre
  ilot(B,dome){const M=this.M,k=this.k,U=M.U,R=M.IL,n=6,p=(t,r)=>polaire(k,t,r),r1=R-.2*U,H=dome?r=>(DOME*(1-(r/R)**2)+.05)*U:()=>TROT*U,up=b=>hautVec(k,b,0),z=[[0,0],[1,0],[1,1],[0,1]],w=M.p*2/6.2832;
    for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n,an=(r0,r2,uv)=>{const O=[[a,r0],[b,r0],[b,r2],[a,r2]];B.quad(O.map(([t,r])=>leve(k,p(t,r),H(r))),O.map(([t,r])=>up(p(t,r))),uv?O.map(uv):z);};
      B.mat((dome?this.ts.rond:this.ts.dalles)+100,dome?K_SOL:K_UNI);const uv=dome?([t,r])=>[t*w,r/U/5.12]:([t,r])=>{const q=p(t,r);return [q[0]/U/5.12,q[1]/U/5.12];};an(0,r1*.55,uv);an(r1*.55,r1,uv);
      B.mat(this.tx.blanc,K_SOL,[176,173,190]);an(r1,R);
      B.mat(this.tx.blanc,K_UNI,[112,109,128]);B.quad([leve(k,p(a,R),0),leve(k,p(b,R),0),leve(k,p(b,R),H(R)),leve(k,p(a,R),H(R))],plat(col3(mul3(tourne((a+b)/2),avance(k,R)),1)).map(v=>-v),z);}}
  // la barrière de ville française, au milieu de la chaussée : un cadre vert sombre à croix de Saint-André. On passe de part et d'autre.
  barrieres(B){const M=this.M,k=this.k,U=M.U,T=this.tx.blanc,a=.62,V=[42,78,72],C=[58,98,90],ax=M.P.rot[0]||I3(),R=(t,n)=>mul3(mul3(ax,avance(k,M.TB+t*U)),droite(k,n*U)),P=(n,h,t)=>leve(k,col3(R(t,n),2),(h+TROT)*U),nf=s=>plat(col3(mul3(ax,avance(k,M.TB)),1).map(v=>v*s));
    const barre=(n0,h0,n1,h1,e)=>{for(const s of [-1,1])B.quad([P(n0,h0,s*.02),P(n1,h1,s*.02),P(n1,h1+e,s*.02),P(n0,h0+e,s*.02)],nf(-s),[[0,1],[1,1],[1,0],[0,0]]);};
    B.mat(T,K_UNI,V);barre(-a,.2,a,.92,.05);barre(-a,.92,a,.2,.05);barre(-a,.17,a,.17,.05);for(const n of [-a,a])this.tour(B,R(0,n),6,0,1+TROT,.045,.045,undefined,1);
    B.mat(T,K_UNI,C);barre(-a-.06,.96,a+.06,.96,.08);}
  // feuillage : une masse sombre et pleine, puis les feuilles par-dessus, à la même échelle dans les deux sens
  feuillage(B,R,q,c){for(let i=1;i<c.length;i++){const [h0,r0]=c[i-1],[h1,r1]=c[i],e=Math.max(1.1,Math.max(r0,r1)*.9);B.mat(this.tx.blanc,K_FEUILLE,[30,52,34]);this.tour(B,R,q,h0+.04,h1+.02,r0*.87,r1*.87);B.mat(this.tx.feuille,K_FEUILLE);this.tour(B,R,q,h0,h1,r0,r1,undefined,0,[Math.max(1,Math.round(Math.max(r0,r1)*6.28/e)),h0/e,h1/e]);}}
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
  poste(B,m,cote){const w=m(0),u=this.porteU,h=this.lm/2,T=this.tx,D=.72,y=v=>v+D;
    B.mat(T.blanc,K_ENSEIGNE,[232,178,34]);w.boite(u-h*1.02,u+h*1.02,.02,.16,2.86,3.34);B.mat(0,K_PLAQUE);w.libre([[u-h*.98,.175,2.89],[u+h*.98,.175,2.89],[u+h*.98,.175,3.31],[u-h*.98,.175,3.31]],'n',[[.16,1],[.84,1],[.84,0],[.16,0]]);
    B.mat(T.blanc,K_UNI,[40,36,44]);w.boite(u-.04,u+.04,.0,1.1,y(3.72),y(3.8));for(const [a,b,c,d,co] of [[-.21,.21,.79,1.21,[196,14,16]],[-.12,.12,.785,1.215,[246,40,26]],[-.05,.05,.78,1.22,[255,120,64]]]){B.mat(T.blanc,K_FEU,co);w.boite(u+a,u+b,c,d,y(3.05)+(co[1]>30?.09:0),y(3.6)-(co[1]>30?.09:0),undefined,'hb');}   // verre rouge, plus clair au cœur
    B.mat(T.blanc,K_FEU,[236,30,22]);for(const n of [.795,1.205])w.libre([[u-.12,n,y(3.12)],[u+.12,n,y(3.12)],[u+.12,n,y(3.53)],[u-.12,n,y(3.53)]],'n');
    B.mat(T.blanc,K_UNI,[46,14,18]);for(const a of [-.215,.185])for(const n of [.785,1.185])w.boite(u+a,u+a+.03,n,n+.03,y(3.05),y(3.6));w.boite(u-.28,u+.28,.72,1.28,y(3.6),y(3.68));w.boite(u-.17,u+.17,.83,1.17,y(3.68),y(3.8));w.boite(u-.24,u+.24,.76,1.24,y(2.98),y(3.05));w.boite(u-.05,u+.05,.95,1.05,y(2.88),y(2.98));
    const x=u+cote*h*.93;B.mat(T.blanc,K_UNI,[240,190,40]);w.boite(x-.27,x+.27,.02,.36,.75,1.7);B.mat(T.blanc,K_UNI,[40,34,30]);w.boite(x-.19,x+.19,.36,.375,1.4,1.46);B.mat(T.blanc,K_UNI,[206,150,30]);w.boite(x-.3,x+.3,.0,.4,1.7,1.77);}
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
    this.lot('bouche',B=>{const V=[36,78,62],V2=[62,122,98],G=[128,126,134],{a,l}=TREMIE;
      for(const g of [-1,1])bx(B,g>0?a:-a-.16,g>0?a+.16:-a,-l,l,0,.3,G);bx(B,-a-.16,a+.16,-l-.16,-l,0,.3,G);                       // margelle
      // l'escalier : dix-neuf marches sous la rue, entre deux murs carrelés, puis un palier éclairé ; la trémie est fermée de tous côtés
      const n=19,gi=.28,he=.185,zb=l-n*gi,hb=-n*he,zf=zb-1.5,up=hautVec(k,[0,0,1],0),dn=up.map(v=>-v),q=(P,N,c,uv)=>B.quad(P.map(p=>pt(...p)),N,uv||Z,c),fz=h=>1-.45*Math.min(1,-h/3.4);
      for(let i=0;i<n;i++){const z1=l-i*gi,z0=z1-gi,h=-(i+1)*he,h1=h+he,f=fz(h),g=v=>v.map(t=>t*f|0);B.mat(T.blanc,K_UNI);
        q([[-a,z1,h],[a,z1,h],[a,z1,h1],[-a,z1,h1]],nm(0,z1,1,-1).map(v=>-v),g([84,80,92]));q([[-a,z0+.05,h],[a,z0+.05,h],[a,z1,h],[-a,z1,h]],up,g([150,146,152]));q([[-a,z0,h],[a,z0,h],[a,z0+.05,h],[-a,z0+.05,h]],up,g([236,206,120]));}
      q([[-a,zf,hb],[a,zf,hb],[a,zb,hb],[-a,zb,hb]],up,[110,106,112]);
      const pl=z=>z>=-l?0:-.34-.42*(-l-z);                                                        // plafond : à l'air libre, puis une voûte qui descend avec l'escalier
      for(const g of [-1,1])for(let z=l;z>zf+1e-6;){const z0=Math.max(zf,z>-l+1e-6?Math.max(-l,z-.6):z-.6),b=y=>y>=zb?-(l-y)/gi*he-.02:hb-.02,h0=b(z0)-.2,h1=b(z)-.2,t0=z>-l+1e-6?0:pl(z0),t1=z>-l+1e-6?0:pl(z),f=fz((h0+t0)/2);B.mat(T.carreaux,K_UNI);
        q([[g*a,z,h1],[g*a,z0,h0],[g*a,z0,t0],[g*a,z,t1]],nm(g*a,(z+z0)/2,0,-g),[228,230,226].map(v=>v*f|0),[[-z/2.4,-h1/2.4],[-z0/2.4,-h0/2.4],[-z0/2.4,-t0/2.4],[-z/2.4,-t1/2.4]]);
        B.mat(T.blanc,K_UNI);const m=.86,r0=Math.min(t0-.06,-(l-z0)/gi*he+m),r1=Math.min(t1-.06,-(l-z)/gi*he+m);if(z0>zb&&z<l-.7)q([[g*(a-.05),z,r1-.06],[g*(a-.05),z0,r0-.06],[g*(a-.05),z0,r0],[g*(a-.05),z,r1]],nm(g*a,z,0,-g),V2);z=z0;}
      B.mat(T.blanc,K_UNI);q([[-a,-l,-.34],[a,-l,-.34],[a,-l,0],[-a,-l,0]],nm(0,-l,1,1).map(v=>-v),V);                                    // linteau
      for(let z=-l;z>zf+1e-6;){const z0=Math.max(zf,z-.6);q([[-a,z,pl(z)],[a,z,pl(z)],[a,z0,pl(z0)],[-a,z0,pl(z0)]],dn,[150,150,148]);z=z0;}
      B.mat(T.carreaux,K_UNI);q([[-a,zf,hb],[a,zf,hb],[a,zf,pl(zf)],[-a,zf,pl(zf)]],nm(0,zf,1,1).map(v=>-v),[220,222,218],[[0,0],[.84,0],[.84,-.6],[0,-.6]]);
      B.mat(T.blanc,K_FEU);q([[-.55,zb+.1,pl(zb+.1)-.03],[.55,zb+.1,pl(zb+.1)-.03],[.55,zb-.12,pl(zb-.12)-.03],[-.55,zb-.12,pl(zb-.12)-.03]],dn,[255,238,196]);q([[-.55,zf+.02,-2.55],[.55,zf+.02,-2.55],[.55,zf+.02,-2.3],[-.55,zf+.02,-2.3]],nm(0,zf,1,1).map(v=>-v),[255,226,160]);
      const barre=(x0,x1,z0,z1)=>{bx(B,x0,x1,z0,z1,1.02,1.1,V2);bx(B,x0,x1,z0,z1,.36,.42,V);};for(const g of [-1,1]){const x=g*(a+.08);barre(x-.03,x+.03,-l,l);for(let i=0;i<=6;i++)bx(B,x-.02,x+.02,-l+i*l/3-.02,-l+i*l/3+.02,.3,1.05,V);bx(B,x-.05,x+.05,l-.05,l+.05,0,1.2,V);
        const R=mul3(avance(k,l*U),droite(k,x*U));B.mat(T.blanc,K_UNI,V);to(B,R,6,1.2,2.5,.05,.035);to(B,R,6,2.5,2.62,.05,.13);B.mat(T.blanc,K_FEU,[255,150,60]);to(B,R,8,2.62,2.74,.13,.19);to(B,R,8,2.74,2.86,.19,.19);to(B,R,8,2.86,3.02,.19,.02);}
      barre(-a-.08,a+.08,-l-.11,-l-.05);for(let i=1;i<5;i++)bx(B,-a+i*a*.4-.02,-a+i*a*.4+.02,-l-.1,-l-.06,.3,1.05,V);
      for(const g of [-1,1])bx(B,g*(a+.08)-.04,g*(a+.08)+.04,-l-.12,-l-.04,0,3.2,V);bx(B,-a-.12,a+.12,-l-.14,-l-.02,2.62,3.22,V);});
    this.lot('enseigneM',B=>{const l=TREMIE.l;B.mat(0,K_PLAQUE);const h=.9*.24;for(const g of [-1,1]){const z=g>0?-l-.01:-l-.15;B.quad([pt(-.9*g,z,2.92-h),pt(.9*g,z,2.92-h),pt(.9*g,z,2.92+h),pt(-.9*g,z,2.92+h)],nm(0,z,1,-g),[[1,1],[0,1],[0,0],[1,0]]);}});}
  horloge(B){const O=I3(),T=this.tx,M=this.M,k=this.k,U=M.U,p=M.p;B.mat(T.blanc,K_UNI,[96,92,104]);{const e=M.IL?.68:1;this.tour(B,O,8,0,.4,1.05*e,1.05*e,undefined,1);this.tour(B,O,8,.4,.85,.7*e,.55*e,undefined,1);}B.mat(T.blanc,K_UNI,[72,96,98]);this.tour(B,O,8,.8,3.6,.2,.15);this.tour(B,O,8,3.6,3.9,.2,.6,undefined,1);
    // un cadran par rue : la tête de l'horloge compte les rues du carrefour, trois, quatre, cinq… comme la géométrie de la ville
    const n=p,D=tourne(-Math.PI/n),rh=n<4?1.08:Math.max(.92,Math.min(1.3,.5/Math.sin(Math.PI/n))),ap=rh*Math.cos(Math.PI/n);this.tour(B,D,n,3.9,5.75,rh,rh);this.tour(B,D,n,5.75,6.0,rh*1.18,rh*1.18,undefined,1);this.tour(B,D,n,6,7,rh*1.03,.03);
    for(let e=0;e<n;e++){const R=mul3(tourne(2*Math.PI*e/n),avance(k,(ap+.03)*U)),pt=(x,y,z=0)=>leve(k,col3(mul3(mul3(R,avance(k,z*U)),droite(k,x*U)),2),y*U),nn=plat(col3(R,1).map(t=>-t));
      const cy=4.83,ra=Math.min(.74,.94*rh*Math.sin(Math.PI/n));B.mat(T.blanc,K_FEU,[255,240,200]);const N=16;for(let i=0;i<N;i+=2){const q=j=>[ra*Math.sin(j/N*2*Math.PI),cy+ra*Math.cos(j/N*2*Math.PI)];B.quad([pt(0,cy),pt(...q(i)),pt(...q(i+1)),pt(...q(i+2))],nn,[[0,0],[1,0],[1,1],[0,1]]);}
      B.mat(T.blanc,K_UNI,[30,28,34]);for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%3?.09:.16,c=Math.cos(a),s=Math.sin(a),f=(r,d)=>pt(r*s+d*c,cy+r*c-d*s,.015),d=i%3?.02:.035;B.quad([f(ra*.92,-d),f(ra*.92,d),f(ra*.92-l,d),f(ra*.92-l,-d)],nn,[[0,0],[1,0],[1,1],[0,1]]);}}
    this.cadran={n,r:(ap+.05),y:4.83,ra:Math.min(.74,.94*rh*Math.sin(Math.PI/n))};
  }
  // --- jardin : haies taillées, arbres, bassin
  jardin(){const T=this.tx,M=this.M,L=this.L;this.bouche();
    for(const s of [0,1,2,3])for(const e of M.etages)for(const l of [0,1])this.lot(`mai${s}${e}${l}`,(B,m)=>{const h=2.5+(e-3)*.35;
      for(let c=0;c<2;c++){const w=m(c),N=this.nm;B.mat(s===2?T.haief:T.haie,K_FEUILLE);w.face(0,L,0,h,0,[[0,1],[N,1],[N,0],[0,0]]);const l2=this.long(1.1);if(l2){const w2=m(c,1.1),up=w.norm(L/2,0,h,'h'),n=l?1:3;for(let i=0;i<n;i++)B.quad([w.pt(L*i/n,0,h),w.pt(L*(i+1)/n,0,h),w2.pt(l2*(i+1)/n,0,h),w2.pt(l2*i/n,0,h)],up,[[i*2,0],[i*2+2,0],[i*2+2,.4],[i*2,.4]]);B.quad([w2.pt(0,0,0),w2.pt(l2,0,0),w2.pt(l2,0,h),w2.pt(0,0,h)],w2.norm(l2/2,0,0,'-n'),[[0,1],[N,1],[N,0],[0,0]]);}}
      // pelouse derrière les haies
      const A=m(0),C=m(1),lim=this.pan(0),n=l?2:4;B.mat(this.ts.herbe+100);const up=A.norm(0,0,0,'h');B.quad([A.pt(L,0,.04),A.pt(0,0,.04),C.pt(0,0,.04),A.pt(L,0,.04)],up,[[0,0],[2,0],[2,2],[0,2]]);for(let i=0;i<n;i++){const a=-lim*i/n,b=-lim*(i+1)/n;B.quad([A.pt(0,a,.04),A.pt(0,b,.04),C.pt(0,b,.04),C.pt(0,a,.04)],up,[[0,0],[2,0],[2,2],[0,2]]);}
      const arbre=(R,H,r)=>{B.mat(T.blanc,K_UNI,[96,68,48]);this.tour(B,R,6,0,H*.5,.2,.13);this.feuillage(B,R,l?6:9,[[H*.32,r*.45],[H*.5,r],[H*.78,r*.8],[H,r*.12]]);};
      const prof=Math.min(5,lim*.6);if(s===0||s===3)arbre(m(0).rep(L*.55,-prof),e===3?7:8.6,2.1);if(s===1)arbre(m(1).rep(L*.35,-prof*.9),6,1.7);
      if(s===3&&!l){const R=m(0,.55).rep(this.long(.55)*.985,0);B.mat(T.haie,K_FEUILLE);this.tour(B,R,8,h,h+.35,.3,.62);this.tour(B,R,8,h+.35,h+.8,.62,.62);this.tour(B,R,8,h+.8,h+1.2,.62,.1);}});
    this.lot('sol',(B,m)=>this.sol(B,m,6));this.lot('sol1',(B,m)=>this.sol(B,m,2));for(let s=0;s<4;s++){this.lot('objet0'+s,(B,m)=>this.objet(B,m,0,s));this.lot('objet1'+s,(B,m)=>this.objet(B,m,1,s));}
    if(!M.jour)this.lot('lanterne',B=>{const O=I3();B.mat(T.blanc,K_UNI,[34,40,44]);this.tour(B,O,6,0,.3,.2,.12);this.tour(B,O,6,.3,2.75,.05,.045);this.tour(B,O,6,3.35,3.6,.34,.05);this.tour(B,O,6,2.75,2.82,.08,.2,undefined,1);B.mat(T.blanc,K_LAMPE,[255,236,190]);this.tour(B,O,6,2.82,3.35,.18,.28);});
    this.lot('horloge',B=>{const O=I3(),g=[176,172,166];B.mat(T.blanc,K_UNI,g);this.tour(B,O,10,0,.55,1.12,1.12);this.tour(B,O,10,.55,.6,1.18,1.18);this.tour(B,O,10,.6,.42,1.18,.98);B.mat(T.blanc,K_SOL,[70,130,160]);this.tour(B,O,10,.41,.42,.98,.98,undefined,1);B.mat(T.blanc,K_UNI,g);this.tour(B,O,8,.42,1.5,.16,.11);this.tour(B,O,8,1.5,1.72,.12,.55);this.tour(B,O,8,1.7,1.71,.5,.5,[90,150,180],1);this.tour(B,O,6,1.7,2.1,.07,.05);B.mat(T.blanc,K_UNI,[188,220,232]);for(let i=0;i<8;i++){const R=mul3(tourne(i*Math.PI/4),avance(this.k,.56*M.U));this.tour(B,R,3,.42,1.68,.014,.02);}this.tour(B,O,5,2.1,2.5,.05,.01);});
    this.lot('poste',(B,m)=>{const w=m(0),u=this.porteU;B.mat(T.blanc,K_UNI,[46,14,18]);w.boite(u-.05,u+.05,.45,.55,.05,3.0);w.boite(u-.05,u+.05,.5,1.05,2.95,3.03);for(const [a,b,c1,d,co] of [[-.19,.19,.81,1.19,[196,14,16]],[-.1,.1,.805,1.195,[246,40,26]]]){B.mat(T.blanc,K_FEU,co);w.boite(u+a,u+b,c1,d,2.4,2.88);}B.mat(T.blanc,K_UNI,[46,14,18]);w.boite(u-.24,u+.24,.76,1.24,2.88,2.95);w.boite(u-.2,u+.2,.8,1.2,2.33,2.4);B.mat(T.blanc,K_UNI,[240,190,40]);w.boite(u+.35,u+.95,.1,.5,.7,1.7);B.mat(T.blanc,K_UNI,[40,34,30]);w.boite(u+.44,u+.86,.5,.52,1.35,1.42);});
    this.lot('plat',(B,m)=>this.pave(B));
  }
  pave(B){const k=this.k,U=this.M.U,s=this.M.s,b=Math.min(this.M.P.b,3.2),n=6,up=[0,1,0,0],A=i=>col3(mul3(this.W[0],droite(k,-(b-s)*i/n)),2),C=i=>col3(mul3(this.W[1],droite(k,(b-s)*i/n)),2),e=p=>leve(k,p,.14*U),t=[[0,0],[1,0],[1,1],[0,1]];B.mat(this.tx.blanc,K_FEUILLE,[235,235,235]);B.quad([e(this.M.P0),e(A(0)),e(C(0)),e(this.M.P0)],up,t);for(let i=0;i<n;i++)B.quad([e(A(i)),e(A(i+1)),e(C(i+1)),e(C(i))],up,t);}
  couloirs(){
    const ha=this.M.habit||'',me=ha.startsWith('metro'),ap=ha==='appart',x=this.tx,d2=ha==='metro2'?'2':'',T=me?{...x,papier:x['carreaux'+d2],close:x['mclose'+d2],tache:x.mtache,verte:x['mverte'+d2],battant:x['mbat'+d2],jaune2:x['mjaune'+d2]}:ap?{...x,papier:x.salon,close:x.sclose,verte:x.sverte}:x,S=me?{...this.ts,moquette:this.ts.quai,plafond:this.ts.voute}:ap?{...this.ts,moquette:this.ts.parquet,plafond:this.ts.moulure}:this.ts,M=this.M,k=this.k,U=M.U;
    // un tableau au milieu d'un pan de mur : affiches du métro, portraits et meubles de l'appartement
    const pan=(nom,t,l,h0,h1,ep,co)=>{for(const c of [0,1])this.lot(nom+'_'+c,(B,m)=>{const w=m(c),u=this.L/2,a=c?1:0;if(ep){B.mat(T.blanc,K_UNI,co);w.boite(u-l/2,u+l/2,0,ep-.005,h0,h1);}B.mat(t);w.face(u-l/2,u+l/2,h0,h1,ep||.02,[[a,1],[1-a,1],[1-a,0],[a,0]]);});};
    if(me)for(let i=0;i<6;i++)for(const v of ['','x'])pan(`aff${v}${i}`,M.encre&&x[`aff${v}${i}e`]||x[`aff${v}${i}`],1.3,.72,2.32,.05,[60,50,40]);
    if(ap){for(let i=0;i<4;i++)pan('por'+i,x['por'+i],.86,1.12,2.2,.06,[96,64,24]);pan('bib',x.livres,1.7,0,2.3,.3,[70,46,32]);pan('fen',x.fenetre,1.5,.7,2.5,.04,[226,216,194]);pan('fenj',x.fenetrej,1.5,.7,2.5,.04,[226,216,194]);
      // un lampadaire à abat-jour, dans l'angle d'une pièce
      this.lot('lampad',(B,m)=>{const R=m(0).rep(.5,.5);B.mat(T.blanc,K_UNI,[74,50,34]);this.tour(B,R,8,0,.05,.17,.15,undefined,1);B.mat(T.blanc,K_UNI,[140,106,58]);this.tour(B,R,6,.05,1.42,.022,.018);B.mat(T.blanc,K_FEU,[236,172,92]);this.tour(B,R,10,1.36,1.54,.27,.235);B.mat(T.blanc,K_FEU,[214,140,68]);this.tour(B,R,10,1.54,1.76,.235,.18);B.mat(T.blanc,K_FEU,[255,226,160]);this.tour(B,R,10,1.375,1.376,.26,.03,undefined,1);});
      this.lot('table',B=>{const O=I3();B.mat(T.blanc,K_UNI,[92,58,36]);this.tour(B,O,8,0,.06,.34,.28);this.tour(B,O,8,.06,.7,.07,.06);B.mat(T.blanc,K_UNI,[104,66,40]);this.tour(B,O,12,.7,.76,.62,.62,undefined,1);B.mat(T.blanc,K_UNI,[176,168,150]);this.tour(B,O,12,.762,.765,.4,.4,undefined,1);});
      // une embrasure entre deux pièces, posée au milieu du bord 0 : deux montants, un linteau
      this.lot('cadre',B=>{const R=avance(k,M.a-.09*U),R2=avance(k,M.a),s=M.s*1.02/U,o=.95,pt=(Q,X,h)=>leve(k,col3(mul3(Q,droite(k,X*U)),2),h*U),n=plat(col3(R,1)),q=(Q,a,b,h0,h1,t,c,nn=n)=>{B.mat(t,t===T.blanc?K_UNI:K_FACADE,c);const y=h=>1-h/HM;B.quad([pt(Q,a,h0),pt(Q,b,h0),pt(Q,b,h1),pt(Q,a,h1)],nn,[[a/1.08,y(h0)],[b/1.08,y(h0)],[b/1.08,y(h1)],[a/1.08,y(h1)]]);};
        q(R2,-s,-o,0,HM,T.papier);q(R2,o,s,0,HM,T.papier);q(R2,-o,o,2.25,HM,T.papier);const bl=[214,202,176];q(R,-o-.14,-o,0,2.39,T.blanc,bl);q(R,o,o+.14,0,2.39,T.blanc,bl);q(R,-o,o,2.25,2.39,T.blanc,bl);
        for(const g of [-1,1]){const c=plat(col3(R,0).map(t=>-t*g));B.mat(T.blanc,K_UNI,[186,172,146]);B.quad([pt(R,g*o,0),pt(R2,g*o,0),pt(R2,g*o,2.25),pt(R,g*o,2.25)],c,[[0,0],[1,0],[1,1],[0,1]]);}});}
    if(me){this.lot('dir',B=>{const R=avance(k,M.a-.04*U),pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U);B.mat(0,K_PLAQUE);B.quad([pt(-1.35,2.36),pt(1.35,2.36),pt(1.35,2.7),pt(-1.35,2.7)],plat(col3(R,1)),[[0,1],[1,1],[1,0],[0,0]]);});
      this.lot('panneau',B=>{for(let e=0;e<M.p;e++)for(const g of [0]){const R=mul3(tourne(2*Math.PI*e/M.p),avance(k,.62*Math.cos(Math.PI/M.p)*U)),l=.62*Math.sin(Math.PI/M.p)*2.0/2,pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),n=plat(col3(R,1).map(t=>-t)),h=l*.25;B.mat(0,K_PLAQUE);B.quad([pt(-l,2.42-h),pt(l,2.42-h),pt(l,2.42+h),pt(-l,2.42+h)],n,[[1,1],[0,1],[0,0],[1,0]]);B.mat(T.blanc,K_UNI,[16,16,20]);for(const [y,s2] of [[2.42-h,-1],[2.42+h,1]]){const O=leve(k,[0,0,1],y*U);B.quad([pt(-l,y),pt(l,y),O,O],hautVec(k,[0,0,1],0).map(v=>v*s2),[[0,0],[1,0],[1,1],[0,1]]);}}});}
    this.lot('mai',(B,m)=>{for(let c=0;c<2;c++){const w=m(c),N=this.nm;const z=me||ap?1:6;for(let i=0;i<N*z;i++){const a=i/z,b=(i+1)/z,v=z>1?Math.round(255*(c?.945+.055*i/(N*z-1):.945-.065*i/(N*z-1))):255;B.mat(T.papier,me||ap?K_FACADE:K_UNI)&&w.face(a*this.lm,b*this.lm,z>1?HL:0,HM,0,[[a,z>1?54/80:1],[b,z>1?54/80:1],[b,0],[a,0]],[v,v,v]);}if(z>1)for(let i=0;i<N;i++){B.mat(T.lambris,K_PORTE);w.face(i*this.lm,(i+1)*this.lm,0,HL,0,[[i,1],[i+1,1],[i+1,54/80],[i,54/80]]);}   /* les deux clartés de la console de part et d'autre d'un angle (.88 et 1), qui se rejoignent au milieu de la rue */}});
    this.lot('sol',(B,m)=>{const up=b=>hautVec(k,b,0),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t)),N=4;
      for(let c=0;c<2;c++){const sg=this.sig[c],ax=M.P.rot[c],rep=mul3(ax,avance(k,M.a)),mil=col3(rep,2),q=col3(mul3(rep,droite(k,sg*M.s)),2),O=[0,0,1],uv=p=>[p[0]/U/2.56,p[1]/U/2.56];
        const J=M.encre?[[0,1,1],[.5,1,1],[1,1,1]]:me?[[0,1,.84],[.34,1,1],[.68,.94,1],[1,.68,.7]]:[[0,1,1],[.45,1,1],[.8,.88,.9],[1,.56,.66]];   // du milieu à la paroi : place, clarté du sol, clarté du plafond (l'ombre de contact au pied et en haut des murs)
        for(let i=0;i<N;i++)for(let j=0;j<J.length-1;j++){const [b0,s0,h0]=J[j],[b1,s1,h1]=J[j+1],f=(a,b)=>lp(lp(O,mil,a),lp(M.P0,q,a),b),P=[f(i/N,b0),f((i+1)/N,b0),f((i+1)/N,b1),f(i/N,b1)],cl=(a,b)=>[a,a,b,b].map(v=>{v=Math.round(255*v);return [v,v,v];});B.mat(S.moquette+100,K_SOL);B.quad(P.map(p=>leve(k,p,0)),P.map(up),P.map(uv),cl(s0,s1));B.mat(S.plafond+100);B.quad(P.map(p=>leve(k,p,HM*U)),P.map(p=>up(p).map(t=>-t)),P.map(uv),cl(h0,h1));}}
      if(me){   // le métro : deux rampes de tubes fluorescents le long de chaque couloir, dans un coffrage à la couleur de la frise ; celles de deux couloirs voisins se rejoignent en angle au carrefour
        const n=.98,al=Math.PI/M.p,x0=n/Math.tan(al),x1=M.a/U,N=5,pas=(x1-x0-.12)/N,cf=d2?[150,46,40]:[52,104,80],cs=cf.map(v=>v*.62|0),dn=up([0,0,1]).map(v=>-v),z=[[0,0],[1,0],[1,1],[0,1]];
        for(let c=0;c<2;c++){const sg=this.sig[c],R=t=>mul3(M.P.rot[c],avance(k,t*U)),pt=(t,y,h)=>leve(k,col3(mul3(R(t),droite(k,sg*y*U)),2),h*U),qd=(t0,t1,y0,y1,h0,h1,N_,d0=0)=>B.quad([pt(t0+d0*(n-y0),y0,h0),pt(t1,y0,h0),pt(t1,y1,h1),pt(t0+d0*(n-y1),y1,h1)],N_,z),lat=(t,s)=>plat(col3(R(t),0).map(v=>v*s*sg));
          const b=HM-.13,cot=-1/Math.tan(al),bouts=[];for(let i=0;i<=N;i++)bouts.push(i?x0+.12+pas*i:x0);
          for(let i=0;i<N;i++){const t0=bouts[i],t1=bouts[i+1],tm=(t0+t1)/2,d=i?0:cot;B.mat(T.blanc,K_UNI,cf);qd(t0,t1,n-.15,n+.15,b,b,dn,d);B.mat(T.blanc,K_UNI,cs);qd(t0,t1,n-.15,n-.15,b,HM,lat(tm,-1),d);qd(t0,t1,n+.15,n+.15,b,HM,lat(tm,1),d);
            const u0=t0+(i?.06:.1),u1=t1-.06,h=b-.05;B.mat(T.blanc,K_LAMPE,[246,252,246]);qd(u0,u1,n-.045,n+.045,h,h,dn);qd(u0,u1,n-.045,n-.045,b,h,lat(tm,-1));qd(u0,u1,n+.045,n+.045,b,h,lat(tm,1));}}
        return;}
      if(ap){   // un plafonnier rond en verre opalin, légèrement bombé, dans son cerclage de métal
        const n=6,r=(ap?.34:.42)*U,q=(t,x,h)=>leve(k,polaire(k,t,x),(HM-h)*U),dn=p=>up(p).map(t=>-t),z=[[0,0],[1,0],[1,1],[0,1]];
        for(let i=0;i<n;i++){const a=2*Math.PI/M.p*i/n,b=2*Math.PI/M.p*(i+1)/n,N_=dn([0,0,1]);B.mat(T.blanc,K_LAMPE,[255,250,ap?214:232]);B.quad([q(0,0,.17),q(a,r*.62,.145),q(b,r*.62,.145),q(0,0,.17)],N_,z);B.quad([q(a,r*.62,.145),q(a,r,.06),q(b,r,.06),q(b,r*.62,.145)],N_,z);
          B.mat(T.blanc,K_UNI,ap?[126,96,52]:[84,92,94]);B.quad([q(a,r,.075),q(a,r*1.16,.05),q(b,r*1.16,.05),q(b,r,.075)],N_,z);B.quad([q(a,r*1.16,.05),q(a,r*1.16,0),q(b,r*1.16,0),q(b,r*1.16,.05)],plat(col3(tourne((a+b)/2),1).map(t=>-t)),z);}
        return;}
      const r=.62*U,a=0,b=2*Math.PI/M.p;const P=[[0,0,1],polaire(k,a,r),polaire(k,(a+b)/2,r*1.42),polaire(k,b,r)];B.mat(T.blanc,K_LAMPE,[255,250,220]);B.quad(P.map(p=>leve(k,p,(HM-.03)*U)),P.map(p=>up(p).map(t=>-t)),[[0,0],[1,0],[1,1],[0,1]]);});
    // ce qui ferme un passage, posé au milieu du bord 0
    if(ap)for(const n of ['close','verte'])this.lot(n,B=>{const R=avance(k,M.a),s=M.s*1.02/U,o=.92,pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),nn=plat(col3(R,1)),q=(a,b,t,U0,U1)=>{B.mat(t,K_FACADE);B.quad([pt(a,0),pt(b,0),pt(b,HM),pt(a,HM)],nn,[[U0,1],[U1,1],[U1,0],[U0,0]]);};q(-s,-o,T.papier,-s/1.08,-o/1.08);q(o,s,T.papier,o/1.08,s/1.08);q(-o,o,T[n],0,1);});
    for(const n of ap?[]:['close','tache','verte',...(me?['battant','jaune2']:[])])if(!me)this.lot(n,B=>{const R=avance(k,M.a),x=M.s*1.02/U,o=Math.min(x,this.lm/2),pt=(X,h)=>leve(k,col3(mul3(R,droite(k,X*U)),2),h*U),nn=plat(col3(R,1)),q=(a,b,t,U0,U1)=>{B.mat(t);B.quad([pt(a,HL),pt(b,HL),pt(b,HM+.05),pt(a,HM+.05)],nn,[[U0,54/80],[U1,54/80],[U1,0],[U0,0]]);B.mat(T.lambris,K_PORTE);B.quad([pt(a,0),pt(b,0),pt(b,HL),pt(a,HL)],nn,[[U0,1],[U1,1],[U1,54/80],[U0,54/80]]);},u=(x-o)/this.lm;
      if(n==='tache'){q(-o,o,T[n],0,1);if(u>.01){q(-x,-o,T.papier,1-u,1);q(o,x,T.papier,0,u);}}
      else{q(-x,x,T.papier,.5-x/this.lm/2,.5+x/this.lm/2);                                      // le mur entier, puis la porte et son chambranle, posés dessus : 1,91 m sur 2,45 m
        const w=.956,h=2.45,e=.025,Q=(X,Y,z)=>leve(k,col3(mul3(mul3(R,avance(k,-z*U)),droite(k,X*U)),2),Y*U);B.mat(T[n],K_PORTE);B.quad([Q(-w,0,e),Q(w,0,e),Q(w,h,e),Q(-w,h,e)],nn,[[12/64,1],[52/64,1],[52/64,10/80],[12/64,10/80]]);
        B.mat(T.blanc,K_PORTE,n==='verte'?[30,64,44]:[92,70,40]);const z=[[0,0],[1,0],[1,1],[0,1]],co=plat(col3(R,0));for(const g of [-1,1])B.quad([Q(g*w,0,0),Q(g*w,0,e),Q(g*w,h,e),Q(g*w,h,0)],co.map(v=>v*g),z);B.quad([Q(-w,h,0),Q(w,h,0),Q(w,h,e),Q(-w,h,e)],hautVec(k,[0,0,1],0),z);}
      if(n==='verte'){const W=.34,b=2.485,h=2.755,e=.08,P=(X,Y,z)=>leve(k,col3(mul3(mul3(R,avance(k,-z*U)),droite(k,X*U)),2),Y*U),f=(t,g,co,Q,N,uv)=>{B.mat(t,g,co);B.quad(Q.map(a=>P(...a)),N,uv||[[0,0],[1,0],[1,1],[0,1]]);},co=plat(col3(R,0)),hv=hautVec(k,[0,0,1],0);   // le bloc lumineux au-dessus de la porte
        f(T.issue,K_ENSEIGNE,undefined,[[-W,b,e],[W,b,e],[W,h,e],[-W,h,e]],nn,[[0,1],[1,1],[1,0],[0,0]]);for(const g of [-1,1])f(T.blanc,K_UNI,[96,96,84],[[g*W,b,0],[g*W,b,e],[g*W,h,e],[g*W,h,0]],co.map(v=>v*g));f(T.blanc,K_UNI,[62,62,54],[[-W,b,0],[W,b,0],[W,b,e],[-W,b,e]],hv.map(v=>-v));f(T.blanc,K_UNI,[128,126,110],[[-W,h,0],[W,h,0],[W,h,e],[-W,h,e]],hv);}});   // un module entier au milieu, du papier et sa plinthe de chaque côté
    else this.lot(n,B=>{B.mat(T[n]);const R=avance(k,M.a),pt=(x,h)=>leve(k,col3(mul3(R,droite(k,x)),2),h*U),x=M.s*1.02;B.quad([pt(-x,0),pt(x,0),pt(x,HM),pt(-x,HM)],plat(col3(R,1)),[[0,1],[1,1],[1,0],[0,0]]);});
  }
}
