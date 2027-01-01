// ---------------------------------------------------------------------------------------------
// Les mondes : un pavage, une échelle, un décor.
// L = longueur d'une demi-rue en mètres ; R = rayon de courbure en mètres, choisi pour que a·R = L
// (ou l'inverse quand R est imposé, comme dans la version pour console).
// ---------------------------------------------------------------------------------------------
const FACADES=[[184,84,60],[217,163,90],[90,127,168],[111,154,112],[199,127,142],[216,205,180],[138,143,160],[138,106,168],[207,122,62],[79,143,150]];   // les dix teintes de la console, telles quelles
const VERTS=[[92,140,70],[74,122,66],[110,150,72],[84,134,88],[66,112,74],[120,146,64],[96,130,58],[78,128,78],[104,140,86],[88,120,62]];
// La Poste et sa lanterne sont à la sortie 5, {4,5}. On n'en change que par le métro : les autres lieux ont une station (gare) à la place.
const MONDES={
  plaine:{gare:1,p:4,q:4,R:30,style:'ville',s:4,etages:[3,4],brume:[26,30,42],portee:150,ciel:[[10,12,26],[44,46,66],[92,74,70]],lampe:[255,196,120],amb:[56,62,88],lune:.35,pluie:1,mus:4,rampe:'soir'},
  ville:{p:4,q:5,R:28,style:'ville',station:[3,2],s:4,etages:[3,4],brume:[45,49,97],portee:175,ciel:[[11,15,42],[35,42,94],[104,82,140]],lampe:[255,182,96],amb:[44,54,98],lune:.5,mus:5,rampe:'nuit'},
  six:{gare:1,p:4,q:6,R:22.8,style:'ville',s:4,etages:[3,4],brume:[42,24,56],portee:140,ciel:[[16,6,34],[60,28,84],[136,70,104]],lampe:[255,170,150],amb:[74,48,98],lune:.45,mus:6,rampe:'violet'},
  sept:{gare:1,p:3,q:7,R:53,style:'ville',s:4,etages:[3,4],brume:[18,42,44],portee:210,ciel:[[4,18,28],[18,62,68],[86,118,96]],lampe:[230,240,150],amb:[40,82,84],lune:.45,mus:7,rampe:'vert',feuilles:1},
  infini:{gare:1,p:4,q:Infinity,R:17,style:'ville',s:3.6,etages:[3,4],brume:[122,134,152],portee:80,ciel:[[70,82,108],[136,148,166],[190,190,190]],lampe:[255,214,150],amb:[128,138,160],lune:.2,neige:1,mus:0,rampe:'neige'},
  etoile:{gare:1,p:6,q:4,R:17,style:'ville',s:3.4,etages:[3,4],brume:[52,30,24],portee:88,ciel:[[24,10,20],[92,44,40],[196,110,60]],lampe:[255,190,90],amb:[98,66,66],lune:.4,mus:4,rampe:'cuivre'},
  couloirs:{p:4,q:5,R:10,style:'couloirs',s:1.5,etages:[],brume:[74,66,24],portee:46,ciel:[[30,26,10],[30,26,10],[30,26,10]],lampe:[255,238,168],amb:[112,102,66],lune:0,mus:-1,rampe:'jaune'},
  ballon:{gare:1,p:3,q:5,R:41,style:'ville',s:4.2,etages:[3,4],brume:[70,54,40],portee:400,ciel:[[96,74,54],[96,74,54],[96,74,54]],lampe:[255,206,130],amb:[116,96,78],lune:.0,mus:5,rampe:'sepia'},
  ruche:{gare:1,p:3,q:6,R:30,style:'ville',s:4,etages:[3,4],brume:[84,56,30],portee:150,ciel:[[58,36,52],[150,84,52],[244,170,84]],lampe:[255,200,110],amb:[122,98,82],lune:.5,sol:[1,.72,.42],mus:6,rampe:'miel'},
  caillou:{gare:1,p:3,q:3,R:15.7,style:'ville',s:3.8,etages:[2,3],brume:[104,58,84],portee:400,ciel:[[104,58,84],[104,58,84],[104,58,84]],lampe:[255,214,190],amb:[142,104,124],lune:0,mus:3,rampe:'rose'},
  planete:{gare:1,p:3,q:4,R:24.4,style:'ville',s:4,etages:[2,3],brume:[56,84,88],portee:400,ciel:[[56,84,88],[56,84,88],[56,84,88]],lampe:[255,236,190],amb:[104,130,128],lune:0,mus:4,rampe:'aube'},
  globe:{gare:1,p:5,q:3,R:27,style:'ville',s:3.6,etages:[2,3],brume:[92,112,146],portee:400,ciel:[[92,112,146],[92,112,146],[92,112,146]],lampe:[236,244,255],amb:[134,146,172],lune:0,neige:1,mus:3,rampe:'neige'},
  jardin:{gare:1,p:5,q:4,R:22,style:'jardin',s:2.6,etages:[3,4],jour:1,teintes:VERTS,brume:[186,208,214],portee:120,ciel:[[64,126,206],[132,186,232],[220,232,222]],lampe:[255,240,200],amb:[132,146,150],lune:.62,sol:[1,.9,.66],mus:4,rampe:'jour',clair:1.35},
  parc:{gare:1,p:5,q:3,R:30,style:'jardin',s:2.6,etages:[3,4],jour:1,teintes:VERTS,brume:[150,196,222],portee:115,ciel:[[96,164,214],[150,196,222],[206,226,214]],lampe:[255,240,200],amb:[136,148,146],lune:.62,sol:[1,.86,.6],mus:3,rampe:'jour',clair:1.35},
  arbre:{gare:1,p:3,q:Infinity,R:26,style:'jardin',s:2.4,etages:[3,4],teintes:VERTS,brume:[14,30,34],portee:120,ciel:[[6,12,26],[16,40,52],[40,82,78]],lampe:[255,206,120],amb:[52,74,82],lune:.55,mus:0,rampe:'foret'},
  metro:{p:3,q:8,R:20,style:'couloirs',habit:'metro',s:2.5,etages:[],brume:[52,66,68],portee:62,ciel:[[30,40,42],[30,40,42],[30,40,42]],lampe:[236,250,240],amb:[116,128,126],lune:0,mus:-1,rampe:'metro'},
  // la nuit du métro : aller et retour sur {3,8}, un quartier {8,3}, dual de ce métro, et un appartement. Aucune sphère dans l'histoire avant que le plan soit plié.
  retour:{cache:1,p:3,q:8,R:20,style:'couloirs',habit:'metro2',s:2.5,etages:[],brume:[72,56,58],portee:62,ciel:[[40,30,34],[40,30,34],[40,30,34]],lampe:[255,238,214],amb:[132,116,114],lune:0,mus:-1,rampe:'metro'},
  // la galerie garde sa version sphérique, {3,5} : même rayon, courbure opposée
  metroS:{p:3,q:5,R:20,style:'couloirs',habit:'metro2',s:2.5,etages:[],brume:[72,56,58],portee:62,ciel:[[40,30,34],[40,30,34],[40,30,34]],lampe:[255,238,214],amb:[132,116,114],lune:0,mus:-1,rampe:'metro'},
  ailleurs:{gare:1,p:8,q:3,R:20,style:'ville',s:3.4,etages:[3,4],jour:1,clair:1.12,brume:[196,208,216],portee:190,ciel:[[84,136,204],[150,190,226],[236,232,214]],lampe:[255,240,210],amb:[136,142,156],lune:.62,sol:[1,.9,.68],mus:3,rampe:'midi'},
  trois:{gare:1,p:6,q:3,L:18,style:'ville',s:3.4,etages:[3,4],jour:1,clair:1.12,brume:[196,208,216],portee:190,ciel:[[84,136,204],[150,190,226],[236,232,214]],lampe:[255,240,210],amb:[136,142,156],lune:.62,sol:[1,.9,.68],mus:3,rampe:'midi'},
  appart:{p:4,q:6,R:7,style:'couloirs',habit:'appart',s:2.7,salles:10,etages:[],brume:[30,22,20],portee:36,ciel:[[20,14,14],[20,14,14],[20,14,14]],lampe:[255,206,150],amb:[122,98,86],lune:0,mus:-1,rampe:'sepia'},
  envers:{p:4,q:3,R:15,style:'envers',s:3.6,etages:[2,3],brume:[18,40,104],portee:400,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[126,146,196],lune:0,mus:3,rampe:'bleu'},
  // la ligne de l'envers : deux métros à l'encre bleue et deux autres villes sphériques, de rayons très différents ; hors de la galerie des lieux.
  // Le premier métro du jeu, {3,8}, est hyperbolique et dual de la ville où il mène ; celui-ci, {3,4}, est sphérique et dual de l'envers {4,3}, au même rayon.
  sousA:{cache:1,encre:1,p:3,q:4,R:15,style:'couloirs',habit:'metro',s:2.5,etages:[],brume:[18,40,104],portee:62,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[112,124,150],lune:0,mus:-1,rampe:'bleu'},
  enversA:{cache:1,gare:1,p:3,q:4,R:24,style:'envers',s:3.6,etages:[2,3],brume:[18,40,104],portee:400,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[126,146,196],lune:0,mus:4,rampe:'bleu'},
  sousB:{cache:1,encre:1,p:3,q:3,R:8,style:'couloirs',habit:'metro2',s:2.5,etages:[],brume:[18,40,104],portee:62,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[112,124,150],lune:0,mus:-1,rampe:'bleu'},
  enversB:{cache:1,gare:1,p:5,q:3,R:20,style:'envers',s:3.2,etages:[2,3],brume:[18,40,104],portee:400,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[126,146,196],lune:0,mus:5,rampe:'bleu'},
  // deux arrêts de cette ligne : les douze feuilles et le jardin, à l'encre bleue eux aussi
  feuillesE:{cache:1,encre:1,gare:1,p:3,q:5,R:41,style:'ville',s:4.2,etages:[3,4],brume:[18,40,104],portee:400,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[126,146,196],lune:0,mus:5,rampe:'bleu'},
  parcE:{cache:1,encre:1,gare:1,p:5,q:3,R:30,style:'jardin',s:2.6,etages:[3,4],teintes:VERTS,brume:[18,40,104],portee:400,ciel:[[18,40,104],[18,40,104],[18,40,104]],lampe:[226,238,255],amb:[126,146,196],lune:0,mus:3,rampe:'bleu'},
  // l'épilogue : la ville plane, un matin sec ; la même ville plane que la première nuit
  matin:{cache:1,p:4,q:4,R:30,style:'ville',s:4,etages:[3,4],jour:1,clair:1.12,brume:[196,208,216],portee:190,ciel:[[84,136,204],[150,190,226],[236,232,214]],lampe:[255,240,210],amb:[136,142,156],lune:.62,sol:[1,.9,.68],mus:4,rampe:'midi'},
};
// un pavage quelconque, pour l'exploration libre
function mondeLibre(p,q,L=15){const P=new Pavage(p,q),k=P.k,o={p,q,style:'ville',s:4,etages:P.k>0&&L/P.a<20?[2,3]:[3,4],lune:k>0?0:.45,mus:q===Infinity?0:q};
  o.R=k?L/P.a:30;Object.assign(o,k>0?{brume:[70,54,40],portee:400,ciel:MONDES.ballon.ciel,lampe:[255,206,130],amb:[116,96,78],rampe:'sepia'}:k?{brume:[20,26,52],portee:Math.min(200,6.2*o.R),ciel:MONDES.ville.ciel,lampe:[255,182,96],amb:[44,54,98],rampe:'nuit'}:{...MONDES.plaine,p,q,R:30,s:4,mus:q});
  o.p=p;o.q=q;o.L=L;o.gare=p===4&&q===5?0:1;return o;}
// Le plan qu'on ouvre se rapproche, dans chaque ville, juste assez pour que les noms aient la place.
MONDES.veille={...MONDES.plaine,gare:0,station:[0,1,2],cache:1};                                              // la première nuit : la ville plane, avec sa Poste, avant que le métro ne la change
const ZOOM={veille:1.4,caillou:1.95,plaine:1.4,matin:1.4,ville:1.1,sept:1.5,ailleurs:1.22,ballon:2.4,feuillesE:2.5,globe:1.7,enversB:1.7,trois:1.8,planete:1.6,envers:1.25,enversA:1.4,ruche:1.9};
// Jusqu'où la carte se laisse glisser, en rues. Le nombre de rues explose avec la distance (à la sortie 5, 446 à trois rues, 11 000 à six) : on s'arrête là où chacune peut encore porter un nom à elle.
const GLISSE={ville:3,six:2.6,sept:3.5,etoile:1.7,ailleurs:1.7,infini:2.3,jardin:2,arbre:3.5};
class Monde{
  constructor(def,nom){
    Object.assign(this,def);this.nom=nom;const P=this.P=new Pavage(def.p,def.q);this.k=P.k;if(!P.k)this.R=(def.L||15)/P.a;this.U=1/this.R;this.a=P.a;if(def===MONDES[nom]&&def.style==='ville'&&!def.jour&&P.k<=0)this.portee=Math.min(def.portee,3.4*this.R);   // la nuit, la brume cache tout au-delà de trois rayons : inutile de le dessiner
    // demi-largeur de rue : réduite si les murs de deux rues voisines ne se coupaient pas dans la tuile
    let s=def.s*this.U;for(let i=0;i<40;i++){const c=this.coin(s);if(c&&dist(this.k,[0,0,1],c)<Math.min(P.rv*.8,P.a*1.35)&&c[2]>0)break;s*=.92;}
    this.s=s;this.P0=this.coin(s);this.PL=def.style==='couloirs'||def.style==='jardin'?null:this.coin(Math.max(s-.95*this.U,s*.68));   // PL : le réverbère, sur le trottoir, à l'angle du pâté
    if(this.PL){const x=-this.P0[1]/this.P0[2],f=P.k<0?Math.atanh(x):P.k>0?Math.atan2(-this.P0[1],this.P0[2]):x;this.TB=Math.max(f+.9*this.U,Math.min(f+3.3*this.U,P.a-3*this.U));this.LT=Math.min(1.5*this.U,.45*s);{const D=q=>dist(P.k,[0,0,1],q),r=Math.min(D(this.coin(Math.max(s-.5*this.U,s*.8))),Math.max(D(this.PL),5.4*this.U));this.PR=polaire(P.k,Math.atan2(this.P0[0],-this.P0[1]),r);}this.RE=dist(P.k,[0,0,1],this.PR)-.42*this.U;this.IL=Math.max(.9*this.U,Math.min(1.5*this.U,.28*this.RE));}else this.TB=this.LT=this.IL=this.RE=0;   // un petit rond-point : PR, le réverbère reculé contre le mur ; RE, rayon de la chaussée ; IL, rayon de l'îlot
      // TB : distance du centre aux barrières qui ferment la place d'une bouche de métro (cinq ou six mètres devant l'escalier) ; LT : largeur du trottoir
    const k=this.k;
    // glisse : la portée de la carte ; lit : jusqu'où, de son milieu, une rue est assez large pour qu'on y écrive un nom
    this.glisse=(GLISSE[nom]??(k<0?1.7:6))*2*P.a;this.lit=0;if(k<=0)for(const z of new Set([1,ZOOM[nom]||1]))for(let r=0;r<6;r+=.03){const m=avance(k,r),q=v=>k<0?[v[0]/(1+v[2]),v[1]/(1+v[2])]:[v[0]*.24,v[1]*.24],a=q(col3(mul3(m,droite(k,-s)),2)),b=q(col3(mul3(m,droite(k,s)),2));if(Math.hypot(a[0]-b[0],a[1]-b[1])*.35*z<.024||Math.hypot(a[0],a[1])*z>.97)break;this.lit=Math.max(this.lit,r+.15);}
    this.murs=[];for(let e=0;e<def.p;e++){const [a,b]=this.formes(s);this.murs.push([formeDe(k,a,P.rot[e]),formeDe(k,b,P.rot[e])]);}   // formes des deux murs du coin e
    this.bords=P.rot.map(r=>formeDe(k,[0,-Ck(k,P.a),-Sk(k,P.a)],r));
    this.V0=P.rv<9?polaire(k,Math.PI/def.p,P.rv):null;                                       // le sommet de la tuile, centre du bloc : c'est lui qu'un atrium met à découvert
    this.axes=P.rot.map(r=>formeDe(k,[1,0,0],r));
    this.Lmur=dist(k,this.P0,this.repMur(s,0,1).slice?col3(this.repMur(s,0,1),2):[0,0,1]);this.panL=this.Lmur/this.U;
  }
  // repère du mur de la rue e, côté sigma (+1 : à droite en sortant), posé sur le bord de la tuile et tourné vers le carrefour
  // les obstacles d'un atrium, dans le repère du coin : [point, rayon en mètres] ; le poteau, la table basse, puis un fauteuil (0, 1) ou une plante (2)
  atrium(g){const K=this.atr||(this.atr=[]);if(K[g])return K[g];const k=this.k,U=this.U,C=[0,0,1],l=[[this.P0,.32],[this.V0,.52]];l.push(g===2?[col3(mul3(vise(k,this.P0,this.V0),avance(k,1.15*U)),2),.3]:[col3(this.siege(),2),.46]);return K[g]=l;}
  // Un square, dans le repère d'un de ses coins. Grand : cinq mètres de dalles autour du milieu, une pelouse (six points), ses deux arbres, un banc ; petit : une placette dallée. null : le pâté est trop petit, ou infini.
  square(){if(this.sq!==undefined)return this.sq;const k=this.k,U=this.U,V=this.V0,O=[0,0,1],P=this.P;if(!V||!['ville','envers'].includes(this.style)||P.b<7*U)return this.sq=null;const d=dist(k,V,this.P0)/U;if(d<7.4)return this.sq=null;
    const E=[0,1].map(i=>col3(mul3(P.rot[i],avance(k,P.a)),2)),q=[0,1].map(i=>col3(this.repMur(this.s,i,i?-1:1),2)),lp=(a,b,t)=>pointK(k,[0,1,2].map(i=>a[i]*(1-t)+b[i]*t)),F=E.map(e=>vise(k,V,e)),D=vise(k,V,O),r=3*U,c=[F[0],D,F[1]].map(m=>col3(mul3(m,avance(k,r)),2));
    if(d<11.5||P.b<9.6*U)return this.sq={c,ob:[]};
    const cote=(i,t)=>{const l=[-1,1].map(s=>col3(mul3(mul3(F[i],avance(k,t*U)),droite(k,s*1.15*U)),2));return dist(k,l[0],O)<dist(k,l[1],O)?l[0]:l[1];},L=[0,1].map(i=>dist(k,V,q[i])/U-2.3),A=col3(mul3(D,avance(k,(d-2.4)*U)),2),r0=Math.max(3.1,Math.min(6,L[0]-1.8)),C=col3(mul3(D,avance(k,r0*U)),2),B=[0,1].map(i=>cote(i,L[i])),G=[0,1].map(i=>cote(i,r0)),
      ar=[lp(A,C,.42),lp(A,C,.42)],ba=mul3(mul3(D,avance(k,(r0-1.1)*U)),tourne(Math.PI));
    return this.sq={c,kiosque:r0>=5,l:[A,B[0],G[0],C,G[1],B[1]],ar,ba,ob:[[ar[0],.3],[ar[1],.3],[col3(ba,2),.8]]};}
  siege(){return mul3(mul3(vise(this.k,this.V0,[0,0,1]),avance(this.k,1.95*this.U)),tourne(Math.PI));}      // un fauteuil, tourné vers la table
  boite(j,c,l,p){const K=this.boites||(this.boites={}),n=[j,c,l,p].join();if(K[n])return K[n];const k=this.k,U=this.U,g=c?-1:1,W=mul3(this.P.rot[j],this.repMur(this.s,c,g)),u=this.panL/2,d=(v,m)=>formeDe(k,v,mul3(W,m));   // trois formes positives à l'intérieur d'un meuble : sa façade, ses deux flancs
    return K[n]=[d([-g,0,0],mul3(avance(k,u*U),droite(k,g*p*U))),d([0,-1,0],avance(k,(u-l)*U)),d([0,1,0],avance(k,(u+l)*U))];}
  repMur(s,e,sigma){const k=this.k;return mul3(mul3(mul3(this.P.rot[e%this.p],avance(k,this.P.a)),droite(k,sigma*s)),tourne(Math.PI));}
  formes(s){const k=this.k,a=formeDe(k,[-1,0,0],this.repMur(s,0,1)),b=formeDe(k,[1,0,0],this.repMur(s,1,-1));return [a,b];}   // positives du côté des maisons
  coin(s){const [a,b]=this.formes(s);let v=croix(a,b);if(v[2]<0)v=v.map(t=>-t);const p=pointK(this.k,v);if(!p)return null;const d=Math.atan2(p[0],-p[1]);return d>0&&d<2*Math.PI/this.p?p:null;}
}
