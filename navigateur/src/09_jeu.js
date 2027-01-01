// ---------------------------------------------------------------------------------------------
// Le jeu lui-même, sans affichage ni son : il tourne aussi hors du navigateur pour les essais.
// ---------------------------------------------------------------------------------------------
const SQUARE=28,RECUL=2,SEUL=60,PERDU=150,REPIT=40,PAS=1/60,ABRI=.42,PLIAGE={plie:1.5,ferme:4.2,globe:5.6,fin:8.2};                    // le plan : à plat, plié, fermé en cube, gonflé en globe (secondes)

const ERRE=30;                                                                             // secondes entre deux déplacements de la porte jaune
// les pièces de l'appartement : huit pans de mur chacune, « meuble+ce qui est accroché au-dessus » ; et l'encombrement des meubles profonds (demi-largeur, saillie), en mètres
const PIECES=[['canape+por','buffet+por','bib','fen','fen','por','trace','canape+gra'],['bureau+gra','bib','bib','cartonnier+por','fen','por','trace','por'],['lit+por','armoire','commode','chaise+por','fen','fen','por','trace']];
const MEUBLES={canape:[.94,.88],buffet:[.79,.49],bureau:[.84,.74],cartonnier:[.62,.46],lit:[.99,1],armoire:[.76,.65],commode:[.58,.49],chaise:[.22,.5],banc:[.52,.62]};
class Jeu{
  constructor(ev){this.ev=ev||(()=>{});this.langue=0;this.decors={};this.t=0;}
  T(c,o){let s=T[c][this.langue];if(o!==undefined)s=s.replace('%s',o);return s;}
  suite(...l){this.file=l;}                                                                  // messages à dire l'un après l'autre, chacun quand le précédent s'efface
  dis(c,d=4.5,o){const s=typeof c==='string'&&T[c]?this.T(c,o):c;this.message={s,t:d,n:(this.message?.n||0)+1,bulle:/^(dial|voix)/.test(c)||!!this.parole&&c===this.parole};this.ev('message',s);}
  // --- monde et adresse du joueur -------------------------------------------------------------
  monde(nom,def,arret){this.reseau=null;this.reperes=[];this.trajet=[];
    const M=this.M=new Monde(def||MONDES[nom],nom);this.nom=nom;if(nom==='ville'&&!def&&([6,10,11].includes(this.i)||this.i==='fin'&&(this.sel||0)%2))M.pluie=1;if(this.i==='libre'&&!def&&['ville','six','etoile'].includes(nom)&&!this.sansHorloge)M.pluie=(this.visites=(this.visites||0)+1)%2;   // en exploration, il pleut une visite sur deux
    M.averse=M.pluie;if(this.sec)M.pluie=0;this.graine=this.graine||1;const P=M.P;this.reg=null;this.rueE=0;this.home={a:P.origine(),H:I3()};this.anc=P.origine();this.H=I3();this.souvenirs=new Map([[P.cle(this.anc),{a:this.anc,H:I3()}]]);this.decors=new Map();this.passages=null;this.vides=null;this.connus=new Set();
    const u=P.a-6*M.U;this.pose(mul3(P.rot[0],avance(M.k,Math.max(u*.35,1.2*M.U,M.gare&&M.TB&&!M.square()?M.TB+.8*M.U:0))));this.cielA=0;this.regard=0;this.vit=0;this.lat=0;this.course=1;this.ess=false;this.pas=0;this.mv=0;this.ballon=0;this.cles={maison:P.cle(this.anc),bord:P.cleBord(this.anc,0)};this.gare=null;this.metros=[];this.sqB=new Set();this.sqV=undefined;this.vol=this.nacelle=null;this.sqS=new Map();this.sqF=new Set();this.gS=this.graine;this.nomsS=new Map();this.repS=new Map();this.quai=null;if(arret)M.gare=1;this.sqN=new Set([...Array(M.p).keys()].map(j=>P.cleBloc(this.home.a,j)));if(M.station){let a=this.anc,H=I3();for(const e of M.station){a=P.va(a,e);H=mul3(P.pasInv[e],H);}this.gare=this.metro(a,P.cle(a),H,Math.max(0,[...Array(M.p).keys()].findIndex(j=>!this.sqN.has(P.cleBloc(a,j)))));this.cles.gare=this.gare.cle;}if(M.gare){this.gare=this.metro(this.anc,this.cles.maison,I3(),M.p-1);this.cles.gare=this.cles.maison;if(this.gare.F&&this.i!==0)this.pose(mul3(this.gare.F,avance(M.k,3.4*M.U)));}this.sqF=new Set(this.sqB);this.ev('monde',M);this.rayon();}
  pose(P){this.P=P;}
  rayon(){                                                                                 // carrefours alentour, recalculés à chaque changement de tuile
    const M=this.M,c=this.anc,P=M.P,cle=P.cle(c),s=this.souvenirs.get(cle);(this.connus||(this.connus=new Set())).add(cle);
    if(s){const e=P.calage(s.a,c);this.H=mul3(P.rot[e],s.H);}else this.souvenirs.set(cle,{a:c,H:norme(M.k,this.H)});
    if(this.souvenirs.size>60000)this.souvenirs=new Map([[this.cles.maison,this.souvenirs.get(this.cles.maison)],[cle,{a:c,H:this.H}]]);
    const D=M.k>0?9:M.k?Math.min(M.style==='couloirs'?3.6:4.4,this.dmax||9):(this.dmax||4.6);this.vus_=P.autour(c,D,M.k<0?420:260);this.ici=this.vus_[0];this.V=null;      // la liste des carrefours visibles est à refaire : l'ancienne parle d'un autre endroit, parfois d'un autre monde
   
    this.chem=this.plan(this.ici);}
  voisin(c,e){if(!c.vois)c.vois=new Array(this.M.p);let v=c.vois[e];if(v)return v;const P=this.M.P,b=P.va(c.a,e),cl=P.cle(b);v=this.vus_.carte.get(cl);if(!v){let rel=mul3(c.rel,P.pas[e]);if((c.n&3)===3)rel=norme(this.M.k,rel);v={a:b,cle:cl,rel,n:c.n+1,d:dist(this.M.k,[0,0,1],col3(rel,2)),par:c,e,loin:1};this.vus_.carte.set(cl,v);}c.vois[e]=v;return v;}
  // Un bloc évidé (atrium) : les cinq coins de tuile qui le bordent n'ont plus de mur. vide(c,j) : le coin j de c donne-t-il sur un vide ?
  // Les squares : au hasard, mais bien répartis. Une part des pâtés est candidate et tire un numéro ; un candidat est un square si aucun voisin de meilleur numéro n'en est déjà un.
  // Jamais deux squares au même carrefour, donc, et jamais de grand quartier sans square. Le résultat ne dépend que de l'adresse, pas du chemin suivi. Aucun ne touche la Poste ; la bouche de métro où l'on arrive en est un.
  carre(a,j){const M=this.M,P=M.P,b=P.cleBloc(a,j);if(this.sqB.has(b))return true;let r=this.sqS.get(b);if(r!==undefined)return r;const [h,ok]=this.tirage(b);if(!ok){this.sqS.set(b,false);return false;}
    r=true;for(const [d,[c,k]] of P.voisinsBloc(a,j)){if(this.sqF.has(d)){r=false;break;}const [g,bon]=this.tirage(d);if(bon&&(g<h||g===h&&d<b)&&this.carre(c,k)){r=false;break;}}this.sqS.set(b,r);return r;}
  tirage(b){const M=this.M,h=hache(b,this.gS,SQUARE);return [h,!this.sqN.has(b)&&(h>>>12)%100<(M.k>0?60:M.p>5?30:22)];}
  // au milieu : une bouche de métro, une horloge ou un kiosque, ou rien (le square du ballon, un par ville) ; le kiosque demande de la place
  milieu(b){const h=hache(b,this.graine,5);if(!this.sqB.has(b)&&(this.squareVide()||{}).b===b)return 'vide';return this.sqB.has(b)?'metro':this.M.square().kiosque?['metro','kiosque','horloge'][h%3]:h%2?'metro':'horloge';}
  // tous les joueurs voient un square du même côté : parmi les carrefours qui le bordent, le plus petit par l'adresse sert de repère
  repereSq(c,j){const P=this.M.P,b=P.cleBloc(c.a,j);let r=this.repS.get(b);if(r===undefined){let a=c.a,e=(j+1)%this.M.p;r=Infinity;for(let i=0;i<this.M.q;i++){r=Math.min(r,P.cle(a));a=P.va(a,e);e=1;}this.repS.set(b,r);}
    const v=this.vus_.carte.get(r);if(v)for(let i=0;i<this.M.p;i++)if(P.cleBloc(v.a,i)===b)return [v,i];return [c,j];}
  // la bouche de métro devant laquelle on se trouve, s'il y en a une ; toutes mènent à la même ligne
  metroIci(sauf){const M=this.M;if(!M.square()||this.passages)return false;const p=col3(this.P,2);for(let j=0;j<M.p;j++)if(this.vide(this.ici,j)){const b=M.P.cleBloc(this.ici.a,j);if(b!==sauf&&this.milieu(b)==='metro'&&this.loin(app3(mul3(this.ici.rel,M.P.rot[j]),M.V0))<3.3)return true;}return false;}
  // Une bouche de métro s'ouvre au milieu d'un square, au bord du carrefour a ; l'escalier fait face à une allée. Si le pâté est trop petit, ou infini, elle reste au milieu du carrefour.
  metro(a,cle,H,j){const M=this.M,k=M.k,P=M.P,g={a,cle,H,p:[0,0,1],genre:'metro'};if(M.square()){if(j===undefined)j=[...Array(M.p).keys()].find(i=>this.carre(a,i));if(j===undefined){const N=new Set([...Array(M.p).keys()].map(i=>P.cleBloc(this.home.a,i)));j=Math.max(0,[...Array(M.p).keys()].findIndex(i=>!N.has(P.cleBloc(a,i))));}
      const V=app3(P.rot[j],M.V0);g.F=vise(k,V,col3(mul3(P.rot[j],avance(k,M.a)),2));g.p=V;g.j=j;this.sqB=new Set(this.sqB).add(P.cleBloc(a,j));}
    this.metros.push(g);return g;}
  plein(c,j){for(let i=0;i<this.M.p&&this.vide(c,j);i++)j=(j+1)%this.M.p;return j;}                              // le premier coin bâti à partir de j
  vide(c,j){if(this.M.style!=='couloirs'){if(!this.sqB||!this.M.square())return false;let v=c.vd;if(!v||c.vdS!==this.sqB){c.vdS=this.sqB;v=c.vd=[...Array(this.M.p).keys()].map(i=>this.carre(c.a,i));}return v[j];}
    if(this.i==='libre'){if(!this.atria())return false;let v=c.vd;if(!v||c.vdS!==this.sqS){c.vdS=this.sqS;v=c.vd=[...Array(this.M.p).keys()].map(i=>this.carre(c.a,i));}return v[j];}
    if(!this.vides||!this.vides.size)return false;let v=c.vd;if(!v||c.vdS!==this.vides){c.vdS=this.vides;v=c.vd=[...Array(this.M.p).keys()].map(i=>this.vides.has(this.M.P.cleBloc(c.a,i)));}return v[j];}
  // Y a-t-il des atriums ici ? Dans l'histoire, ceux que le labyrinthe a creusés ; en exploration, où les couloirs n'ont pas de fin, ils sont répartis comme les squares de la ville.
  atria(){return this.i==='libre'?this.nom==='couloirs':!!this.vides&&this.vides.size>0;}
  // En exploration, le métro n'a ni sections ni sas : une salle sur trois environ reçoit les sièges d'un sas et une plaque, les autres le panneau de sortie. Rend le bras où sont les sièges, ou -1.
  repos(c){const M=this.M;if(this.quai||M.p!==3||!(M.habit||'').startsWith('metro'))return -1;if(c.cle===this.cles.maison||hache(c.cle,91)%3)return -1;let b=0,m=Infinity;for(let e=0;e<3;e++){const h=hache(this.cleBord(c,e),94);if(h<m){m=h;b=e;}}return b;}
  // ce qu'il y a dedans, vu d'un des cinq coins : 0 un fauteuil, 1 un fauteuil de travers, 2 une plante
  garni(c,j){if(this.i==='libre')return hache(c.cle,this.M.P.cleBloc(c.a,j),92)%3;const h=this.coins&&this.coins.get(this.M.P.cleBloc(c.a,j));return h?h.get(c.cle)??0:0;}
  ouvert(c,e,mou){if(!this.passages)return true;const t=this.passages.get(this.cleBord(c,e));return t==='libre'||t==='sas'||!!mou&&t==='tache';}      // un sas n'a pas de porte : on y passe et on y voit ; le papier taché, seul le joueur le traverse
  cleBord(c,e){const b=c.kb||(c.kb=[]);return b[e]??(b[e]=this.M.P.cleBord(c.a,e));}
  plan(dep,mou){                                                                           // plus courts chemins dans les rues depuis un carrefour
    const m=new Map([[dep.cle,{n:0,e:-1,c:dep}]]),l=[dep];m.dep=dep.cle;for(let i=0;i<l.length;i++){const c=l[i],n=m.get(c.cle).n;for(let e=0;e<this.M.p;e++){const v=c.vois&&c.vois[e];if(!v||v.loin||m.has(v.cle)||!this.ouvert(c,e,mou))continue;
      m.set(v.cle,{n:n+1,c:v,vers:c,e:this.M.P.calage({m:this.M.P.va(c.a,e).m},v.a)});l.push(v);}}return m;}   // e : bord de v qui ramène vers le départ
  // dans les couloirs, le plan ci-dessus ne connaît que les salles chargées ; celui-ci suit tout le réseau : par quel bord sortir de c pour aller vers « dest »
  route(dest,c){if(!this.reseau||dest===undefined||!this.reseau.has(c.cle))return null;if(c.cle===dest)return {n:0,e:-1,c};let t=this.rt;if(!t||t.dest!==dest||t.r!==this.reseau){const d=new Map([[dest,0]]),l=[dest];for(const k of l)for(const v of this.reseau.get(k)||[])if(!d.has(v)){d.set(v,d.get(k)+1);l.push(v);}t=this.rt={dest,d,r:this.reseau};}
    const n=t.d.get(c.cle);if(n===undefined)return null;for(let e=0;e<this.M.p;e++)if(this.ouvert(c,e)&&t.d.get(this.voisin(c,e).cle)===n-1)return {n,e,c};return null;}
  // position relative : repère de l'objet (adresse a, matrice H depuis la Poste) dans la tuile du joueur
  rel(o){const M=this.M,cl=o.a.cle??M.P.cle(o.a),c=this.vus_.carte.get(cl);if(c){const e=M.P.calage(o.a,c.a);return e<0?null:mul3(c.rel,M.P.rot[e]);}if(!o.H)return null;return mul3(this.H,inv3(M.k,o.H));}
  point(o){const r=this.rel(o);return r?app3(r,o.p||[0,0,1]):null;}
  loin(p){return dist(this.M.k,col3(this.P,2),p)*this.M.R;}
  // --- décor de chaque carrefour, tiré de son adresse ------------------------------------------
  centreDe(a,cle){                                                                         // au centre d'un carrefour : plus rien, sauf la bouche de métro quand aucun square ne peut l'accueillir, et la fontaine du jardin
    const M=this.M,P=M.P;if(M.style==='couloirs')return 0;if(this.sansHorloge&&cle!==this.cles.maison)return 0;if(cle===this.cles.maison)return M.gare?M.square()?0:'metro':M.style==='jardin'?'horloge':0;if(cle===this.cles.gare)return M.square()?0:'metro';return 0;}
  obst(c){return !this.passages&&this.decor(c).centre;}
  place(c){return !!this.M.TB&&this.obst(c)==='metro';}                                     // une bouche de métro s'ouvre au milieu d'une place, fermée par une barrière dans chaque rue ; une horloge se dresse sur l'îlot d'un rond-point
  decor(c){let d=this.decors.get(c.cle);if(!d||d.a!==c.a){const M=this.M,P=M.P,n=M.p;d={a:c.a,g:alea(c.cle,1),centre:this.centreDe(c.a,c.cle),coins:[]};d.rond=!!M.IL&&d.centre!=='metro';   // chaque carrefour est un petit giratoire, sauf la place d'une bouche de métro
     
      if(M.style!=='couloirs')for(let j=0;j<n;j++){const b=P.cleBloc(c.a,j),h=hache(c.cle,b,this.graine),B=hache(b,this.graine,21),t=(B>>>3)%10;/* un pâté est un seul bâtiment : couleur, style et hauteur viennent de son adresse */d.coins.push({s:(B>>>8)%4,e:M.etages[(B>>>12)%M.etages.length],t,teinte:(M.teintes||FACADES)[t].map(v=>v/255*(M.clair||1)),g:alea(c.cle,b,5),obj:this.banc&&this.banc.cle===c.cle&&this.banc.b===b?0:(h>>>16)%9<5&&!(d.centre)?(h>>>16)%9:-1,num:1+(h>>>20)%98,b});}
      if(this.decors.size>4000)this.decors.clear();this.decors.set(c.cle,d);}return d;}
  // les repères posés à la main sur la carte : {sorte, a, cle, H, p}. X : le point, dans le repère du carrefour courant ; c : le carrefour le plus proche.
  poseRepere(sorte,X,c){this.reperes.push({sorte,...this.ancre(X,c)});if(this.reperes.length>6)this.reperes.shift();}
  // L'itinéraire tracé à la main : des points, reliés dans l'ordre par des lignes droites. trajet[0] est le départ (là où l'on était en posant le premier, puis le dernier atteint), le reste, les points à venir.
  ancre(X,c){return {a:c.a,cle:c.cle,H:mul3(inv3(this.M.k,c.rel),this.H),p:app3(inv3(this.M.k,c.rel),X)};}
  posePoint(X,c){const t=this.trajet;if(t.length>20)return false;if(!t.length){const q=col3(this.P,2);t.push(this.ancre(this.dansSquare(this.ici,q)?q:this.surAxe(this.ici,q),this.ici));}t.push(this.ancre(X,c));return true;}
  otePoint(i){this.trajet.splice(i,1);if(this.trajet.length<2)this.trajet=[];}
  // ce qu'il reste à marcher, d'un point à l'autre
  resteTrajet(){let d=0,q=col3(this.P,2);for(const o of this.trajet.slice(1)){const p=this.point(o);if(!p)return null;d+=dist(this.M.k,q,p);q=p;}return d*this.M.R;}
  // un point atteint devient le départ ; en coupant au plus court, on peut en sauter un
  vaTrajet(){const t=this.trajet;if(t.length<2||this.planOuvert||this.passages)return;for(const i of [2,1]){const p=t[i]&&this.point(t[i]);if(p&&this.loin(p)<6.5){t.splice(0,i);if(t.length<2)this.trajet=[];this.ev('jalon',{fin:t.length<2});return;}}}
  // le point de la chaussée le plus proche, au milieu d'une rue du carrefour c ; tout près du carrefour, son centre
  surAxe(c,X){const M=this.M,k=M.k,q=app3(inv3(k,c.rel),X);if(dist(k,q,[0,0,1])<4.5*M.U)return col3(c.rel,2);let b=null,m=1e9;for(let e=0;e<M.p;e++){const v=app3(inv3(k,M.P.rot[e]),q);let t=k<0?Math.atanh(-v[1]/v[2]):k>0?Math.atan2(-v[1],v[2]):-v[1];t=Math.max(0,Math.min(M.a,t));const p=col3(mul3(M.P.rot[e],avance(k,t)),2),d=dist(k,p,q);if(d<m){m=d;b=p;}}return app3(c.rel,b);}
  // le point X est-il dans un square ? On peut y passer : le point reste où on le pose
  dansSquare(c,X){const M=this.M,k=M.k,p=M.p,q=app3(inv3(k,c.rel),X),O=I3(),a=direction(k,O,q),dir=e=>direction(k,O,col3(mul3(M.P.rot[(e+p)%p],avance(k,.1)),2));if(dist(k,this.surAxe({rel:I3(),a:c.a},q),q)<M.s)return false;let j=0,m=9;for(let i=0;i<p;i++){const d=Math.abs(ecart(a-dir(i)))+Math.abs(ecart(a-dir(i+1)));if(d<m){m=d;j=i;}}return this.vide(c,j);}
  // la lettre livrée ou le réverbère rallumé, son repère ne sert plus
  oteRepere(){let b=-1,m=16;this.reperes.forEach((r,i)=>{const p=this.point(r),d=p?this.loin(p):99;if(d<m){m=d;b=i;}});if(b>=0)this.reperes.splice(b,1);}
  cleR(a,e){return this.M.P.cleR(a,e);}
  voies(){const V=VOIES_LIEU[this.nom]||VOIES;return V.filter((v,i)=>V.findIndex(w=>w[0]===v[0])===i);}      // les mots du lieu, chacun une fois
  // Les noms des rues. Une rue reçoit le sien la première fois qu'on le lit, et le garde. Il est choisi pour qu'aucune autre rue déjà nommée que la carte pourrait montrer du même endroit ne le porte : deux rues
  // ne sont comparées que si elles sont à moins de 2 D l'une de l'autre, D étant ce qu'on atteint en faisant glisser la carte (M.glisse) et en lisant au bout (M.lit). On évite aussi de redonner le même savant, même avec un autre
  // mot (rue Dehn, avenue Dehn) : nulle part à portée tant qu'il en reste, sinon le plus loin possible. Les environs de la Poste sont nommés d'avance, du plus proche au plus lointain : la même graine donne toujours les mêmes.
  registre(){const M=this.M,P=M.P,g=this.graine+'|'+this.nom;let R=this.reg;if(R&&R.g===g&&R.P===P)return R;const V=VOIES_LIEU[this.nom]||VOIES,D=(this.i==='libre'?0:M.glisse)+M.lit,C=M.lit;
    R=this.reg={g,P,V:this.voies(),W:V,noms:new Map(),par:SAVANTS.map(()=>[]),l:SAVANTS.map((s,i)=>i).sort((a,b)=>alea(a,this.graine,8)-alea(b,this.graine,8)),n:0,D:[2*D,2*C+M.a],plein:0};R.ch=R.D.map(Math.cosh);
    for(const c of P.autour(P.origine(),Math.max(0,M.k>0?9:D),3000))for(let e=0;e<M.p;e++)this.nomme(c.a,e);return R;}
  nomme(a,e){const R=this.registre(),k=this.cleR(a,e);let r=R.noms.get(k);if(r)return r;const P=R.P,u=a.g?P.ligne(a,e):{p:[0,0,1],n:[1,0,0]},S=R.l.length,h=hache(k,this.graine,8),pres=(v,i)=>P.proches(u,v,R.D[i],R.ch[i]),d0=R.noms.size<S&&!R.plein;
    const mots=s=>{const t=R.W[(h>>>12)%R.W.length],i=R.V.findIndex(w=>w[0]===t[0]);return R.V.map((_,j)=>(i+j)%R.V.length);};      // le mot tiré, puis les autres
    let b=null;for(let q=0;q<S&&!b;q++){const s=R.l[(R.n+q)%S];if(!R.par[s].some(x=>pres(x.u,0))){b={s,t:mots(s)[0]};R.n=(R.n+q+1)%S;}}
    for(const i of [1,2]){if(b)break;for(let q=0;q<S&&!b;q++){const s=R.l[(h+q)%S],l=R.par[s];if(i<2&&l.some(x=>pres(x.u,1)))continue;const t=mots(s).find(t=>!l.some(x=>x.t===t&&pres(x.u,0)));if(t!==undefined)b={s,t};}}
    if(!b){R.plein++;b={s:R.l[h%S],t:mots(0)[0]};}
    R.par[b.s].push({t:b.t,u});r={v:R.V[b.t],s:SAVANTS[b.s]};R.noms.set(k,r);return r;}
  nomRue(a,e){const {v,s}=this.nomme(a,e);return this.langue?v[1].replace('%s',SAV_EN[s]||s):v[0]+s;}
  // les trois rues de l'envers, telles qu'on les lira une fois le plan plié : pour la carte que l'on plie
  nomsPli(){const N=new Jeu(()=>{});N.graine=this.graine;N.langue=this.langue;N.nom='envers';N.M=new Monde(MONDES.envers,'envers');const P=N.M.P,a=P.origine();return [[a,1],[a,0],[P.va(a,0),1]].map(([a,e])=>N.plaqueRue(a,e));}
  // le verso : les rues de Quadriaville autour de la Poste, avec leurs vrais noms
  nomsVerso(){const N=new Jeu(()=>{});N.graine=this.graine;N.langue=this.langue;N.nom='matin';N.M=new Monde(MONDES.matin,'matin');const P=N.M.P,a=P.origine(),n=(a,e)=>N.plaqueRue(a,e),g=P.va(a,3);return {v0:n(a,0),h0:n(a,1),vg:n(g,1),vd:n(P.va(a,1),1),vgg:n(P.va(g,2),1),hh:n(P.va(a,0),1),hb:n(P.va(a,2),1)};}
  // les pâtés des deux côtés du plan, avec la teinte qu'ils ont dans la ville (un pâté est un seul bâtiment) ; un square est vert, comme sur la carte.
  // Au verso, la clé est la place du centre du pâté autour de la Poste, à droite et en haut, en demi-rues ; au recto, le sommet du cube.
  patesPlan(){const ville=n=>{const N=new Jeu(()=>{});N.graine=this.graine;N.i=this.i;N.sel=this.sel;N.monde(n);return N;},tous=(N,cle)=>{const m=new Map(),M=N.M;for(const c of N.vus_)for(let j=0;j<M.p;j++){const k=cle(app3(mul3(c.rel,M.P.rot[j]),M.V0),M);if(!m.has(k))m.set(k,N.vide(c,j)?-1:N.decor(c).coins[j].t);}return m;};
    const s=x=>x<0?-1:1;return {verso:tous(ville('matin'),(v,M)=>[Math.round(v[0]/v[2]/M.a),Math.round(-v[1]/v[2]/M.a)].join()),recto:tous(ville('envers'),v=>[s(v[0]),s(-v[1]),s(-v[2])].join())};}
  // le nom d'un square : « Square » s'il a des pelouses, « Place » s'il est trop petit ; deux squares proches n'ont jamais le même
  nomSquare(b){let i=this.nomsS.get(b);if(i===undefined){const n=SQUARES.length,pris=new Set([...this.nomsS.values()].slice(1-n));i=hache(b,this.graine,31)%n;while(pris.has(i))i=(i+1)%n;this.nomsS.set(b,i);}const s=SQUARES[i],g=!!this.M.square().l;return this.langue?`${SAV_EN[s]||s} ${g?'Gardens':'Square'}`:`${g?'Square':'Place'} ${s}`;}
  plaqueRue(a,e){const s=this.nomRue(a,e);return s[0].toUpperCase()+s.slice(1);}                    // sur une plaque : « Avenue Dehn » ; dans une adresse : « 12, avenue Dehn »
  adresse(o){const d=this.decor({a:o.a,cle:this.M.P.cle(o.a)}),c=d.coins[o.j];return `${o.c?c.num+1:c.num}, ${this.nomRue(o.a,(o.j+o.c)%this.M.p)}`;}
  // l'autre rue du carrefour : deux rues ne se croisent qu'une fois, deux noms désignent donc un seul carrefour
  angle(o){return this.nomRue(o.a,(o.j+1-o.c)%this.M.p);}
  // L'itinéraire depuis la Poste (ou le métro) : des noms de rues d'abord, pour ne pas dépendre du côté où l'on regarde en partant.
  // Quatre rues par carrefour : « rue A jusqu'à la rue B, puis à gauche jusqu'à la rue C ». Trois ou cinq, où le nom change à chaque carrefour : les deux premiers tronçons par leur nom, puis des tournants.
  itineraire(o){const M=this.M,p=M.p,P=M.P,cle=o.cle,L=this.langue;if(this.itC&&this.itC.has(cle+L))return this.itC.get(cle+L);let l=[{a:P.origine(),cap:-1,s:[]}],vu=new Set([this.cles.maison]),r=null;
    while(l.length&&!r){const n=[];for(const x of l){for(let e=0;e<p&&!r;e++){const v=P.va(x.a,e),k=P.cle(v),s=[...x.s,{a:x.a,e,cap:x.cap,v}];if(k===cle){r=s;break;}if(vu.has(k))continue;vu.add(k);let b=0;for(let j=0;j<p;j++)if(P.cleBord(v,j)===P.cleBord(x.a,e))b=j;n.push({a:v,cap:b,s});}if(r)break;}l=n;}
    const g=direction(M.k,M.P.rot[0],col3(mul3(M.P.rot[1],avance(M.k,M.a)),2))>0?1:-1,N=q=>this.nomRue(q.a,q.e),tourn=q=>{const t=(g*(q.e-q.cap)+2*p)%p;return T[t===p/2?'itD':t<p/2?'itG':'itR'][L];},m=[];r=r||[];
    if(p%2)r.forEach((q,i)=>m.push(i<2?N(q):tourn(q)));
    else for(let i=0;i<r.length;){let j=i;while(j+1<r.length&&T.itD[L]===tourn(r[j+1]))j++;const f=r[j],w=j+1<r.length?N(r[j+1]):(()=>{for(let e=0;e<p;e++){const x=this.nomRue(f.v,e);if(x!==N(f))return x;}return N(f);})();m.push((i?tourn(r[i]):N(r[i]))+T.itJ[L]+this.le(w));i=j+1;}
    const s=T[M.gare?'itM':'itP'][L]+' '+(m.length?m.join(T.itE[L]):T.itI[L]);(this.itC||(this.itC=new Map())).set(cle+L,s);return s;}
  // « la rue », « l'avenue », « le quai », après « jusqu'à »
  le(n){return this.langue?n:/^[aeé]/.test(n)?"à l'"+n:/^(rue|ruelle|venelle|galerie|couture|promenade) /.test(n)?'à la '+n:'au '+n;}
  // la première fois qu'on rentre à la lune, à la livraison 3, la consigne dit quoi faire ; ensuite, elle le rappelle
  motLune(){return this.M.gare?'rentreML':this.i===2?'rentreL1':'rentreL';}
  // où est-ce ? Le nom du square pour une bouche de métro, et l'angle de deux rues
  lieu(o){const M=this.M,P=M.P,L=this.langue;let a=o.etre?o.etre.a:o.a,j=o.j||0;
    if(o.j!==undefined&&M.square()&&!o.etre){const b=P.cleBloc(a,j);let q=this.coinDit;if(!q||q.b!==b||q.e!==this.etape){q=this.coinDit={b,e:this.etape,a,j};for(const c of this.vus_){const i=[...Array(M.p).keys()].find(i=>P.cleBloc(c.a,i)===b);if(i!==undefined){q.a=c.a;q.j=i;break;}}}a=q.a;j=q.j;}      // un square a plusieurs coins : on nomme celui dont on est le plus près quand l'étape commence
    const x=this.nomRue(a,j),y=this.nomRue(a,(j+1)%M.p),r=T.angle[L]+x+(x===y?'':(L?' and ':' et ')+y);return o.j!==undefined&&M.square()&&this.carre(a,j)?`${this.nomSquare(P.cleBloc(a,j))}, ${r}`:r;}
  // Dans l'histoire, la flèche n'existe qu'à la première livraison ; ensuite, on se guide avec la carte, les noms et les indices.
  sansFleche(){return this.i!==0&&this.i!=='libre';}
  muet(){const o=this.o;return !!o&&(!!o.iti||!!o.fixe||this.sansFleche()&&['livre','lampes','dernier'].includes(o.t));}      // la carte ne montre pas ce qu'on cherche
  facade(o){const d=this.decor({a:o.a,cle:this.M.P.cle(o.a)}),t=TEINTES[d.coins[o.j].t];return this.langue?t[1]+' front':'façade '+t[0];}
  rueIci(){const M=this.M;let b=0,m=9;const p=col3(this.P,2);for(let e=0;e<M.p;e++){const d=direction(M.k,M.P.rot[e],p);if(Math.abs(d)<m){m=Math.abs(d);b=e;}}this.rueE=b;this.squareIci=null;if(this.passages)return '';if(M.square()){const F=M.formes(M.s),vu=(f,q)=>f[0]*q[0]+f[1]*q[1]+f[2]*q[2]>0;for(let j=0;j<M.p;j++){if(!this.vide(this.ici,j))continue;const q=app3(inv3(M.k,M.P.rot[j]),p);if(vu(F[0],q)&&vu(F[1],q))return this.squareIci=this.nomSquare(M.P.cleBloc(this.ici.a,j));}}return this.plaqueRue(this.ici.a,b);}
  // --- repères sur les murs : porte du mur c (0 ou 1) du coin j
  devant(j,c,n=.5,u){const M=this.M,W=M.repMur(M.s,(j+c)%M.p,c?-1:1),D=this.D;u=u??D.porteU;return mul3(mul3(W,avance(M.k,u*M.U)),droite(M.k,(c?-1:1)*n*M.U));}
  porte(c,j,m,genre){j=this.plein(c,j);const M=this.M,a=c.a,r=this.devant(j,m,.5);return {a,cle:c.cle,H:inv3(M.k,mul3(inv3(M.k,this.H),c.rel)),j,c:m,p:col3(r,2),genre};}
  // --- déplacements ---------------------------------------------------------------------------
  deplace(q,f,s){const k=this.M.k,U=this.M.U,d=Math.hypot(f,s)*U;if(d<1e-12)return;const a=Math.atan2(s,f);q.P=mul3(mul3(mul3(q.P,tourne(a)),avance(k,d)),tourne(-a));}
  // l'appartement : à chaque salle sa pièce (0 salon, 1 bureau, 2 chambre) ; la table de la lettre est toujours dans un salon
  piece(c){const t=this.typeP&&this.typeP.get(c.cle);return t!==undefined&&t!==null?t:this.table&&this.table.cle===c.cle?0:hache(c.cle,64)%3;}      // 0 : salon, 1 : bureau, 2 : chambre
  meubles(c){const t=this.piece(c),K=this.meu||(this.meu=new Map()),o=K.get(c.cle);if(o&&o.t===t)return o.l;
    const l=PIECES[t].slice(),s=(hache(c.cle,63)>>>4)%this.M.p*2;for(let i=l.length-1;i>0;i--){const j=hache(c.cle,i,65)%(i+1);[l[i],l[j]]=[l[j],l[i]];}
    if(MEUBLES[l[s].split('+')[0]]){const e=l.findIndex(n=>!MEUBLES[n.split('+')[0]]);[l[s],l[e]]=[l[e],l[s]];}      // rien de profond là où peut se tenir le lampadaire
    if(K.size>200)K.clear();K.set(c.cle,{t,l});return l;}
  bancs(c,s){const e=typeof s==='number'?s:3-this.bordDe(c,s.k0)-this.bordDe(c,s.k1),l=[];l[2*e]='banc';l[2*((e+2)%3)+1]='banc';for(let i=0;i<6;i++)l[i]=l[i]||'';return l;}      // les sièges d'un sas se font face dans le bras fermé
  pousse(q,r,joueur){const M=this.M,k=M.k,U=M.U;r*=U;let touche=0;
    const recule=(l,pen)=>{const m=q.P,a=l[0]*m[0]+l[1]*m[3]+l[2]*m[6],b=l[0]*m[1]+l[1]*m[4]+l[2]*m[7],an=Math.atan2(a,-b);q.P=mul3(mul3(mul3(m,tourne(an)),avance(k,-pen)),tourne(-an));touche=1;};
    for(let it=0;it<3;it++){const p=col3(q.P,2);let ok=true;
      for(let j=0;j<M.p;j++){if(this.vide(q.c,j)){                                          // un atrium : le poteau d'angle, la table basse, le fauteuil ou la plante
          for(const [o,R] of M.style==='couloirs'?this.M.atrium(this.garni(q.c,j)):(m=>[[M.V0,{metro:1.98,horloge:.85,kiosque:2.55,vide:-9}[m]],...M.square().ob.slice(0,m==='kiosque'?3:2)])(this.milieu(M.P.cleBloc(q.c.a,j)))){const z=app3(M.P.rot[j],o),d=dist(k,z,p),m=R*U+r-.06*U;if(d<m&&d>1e-7){const a=direction(k,q.P,z);q.P=mul3(mul3(mul3(q.P,tourne(a)),avance(k,d-m)),tourne(-a));if(!joueur)q.P=mul3(mul3(mul3(q.P,tourne(a+Math.PI/2)),avance(k,.05*U)),tourne(-a-Math.PI/2));touche=1;ok=false;}}
          if(!ok)break;continue;}
        const [fa,fb]=M.murs[j],a=asinK(k,forme(fa,p))+r,b=asinK(k,forme(fb,p))+r;if(a>1e-9&&b>1e-9){ok=false;if(a<b)recule(fa,a);else recule(fb,b);break;}}
      if(ok)break;}
    if(this.passages)for(let e=0;e<M.p;e++){const p=col3(q.P,2),d=asinK(k,forme(M.bords[e],p))+r;if(d>1e-9&&!this.ouvert(q.c,e,joueur))recule(M.bords[e],d);}
    const sas=this.quai&&M.p===3?this.sasDe(q.c):null,rep=this.passages?-1:this.repos(q.c),l=M.habit==='appart'?this.meubles(q.c):sas?this.bancs(q.c,sas):rep>=0?this.bancs(q.c,rep):null;if(l){for(let s=0;s<l.length;s++){const b=l[s]&&MEUBLES[l[s].split('+')[0]];if(!b)continue;   // les meubles : une boîte contre le mur, dont on sort par le côté le plus proche
      const F=M.boite(s>>1,s&1,...b),p=col3(q.P,2),e=F.map(f=>asinK(k,forme(f,p))+r);if(e[0]>1e-9&&e[1]>1e-9&&e[2]>1e-9){const i=e.indexOf(Math.min(...e));recule(F[i],e[i]);}}}
    if(this.passages&&M.habit==='appart')for(let e=0;e<M.p;e++){const p=col3(q.P,2),d=asinK(k,forme(M.bords[e],p)),x=asinK(k,forme(M.axes[e],p)),h=.92*U-r*.6;if(d>-r*.55&&Math.abs(x)>h){const a=d+r*.55,b=Math.abs(x)-h;if(a<b)recule(M.bords[e],a);else recule(x>0?M.axes[e]:M.axes[e].map(t=>-t),b);}}
    if(this.obst(q.c)){const p=col3(q.P,2),d=dist(k,[0,0,1],p),R=(this.obst(q.c)==='metro'?1.98:1.15)*U+r;if(d<R&&!(joueur&&this.ballon>.05)){const m=repere(k,p),a=direction(k,m,[0,0,1]);const l=Math.max(d,1e-5);if(l<1e-4){q.P=mul3(q.P,avance(k,.01*U));}else{const w=mul3(m,tourne(a));const pen=R-d;const np=col3(mul3(w,avance(k,-pen)),2);q.P=this.memeCap(q.P,np);}touche=1;}}
    return touche;}
  // position le long de la rue e et écart à son axe (positif à droite)
  reperage(e,p){const M=this.M,k=M.k,l=app3(inv3(k,M.P.rot[e]),p);return [k<0?Math.atanh(Math.max(-.9999999,Math.min(.9999999,-l[1]/l[2]))):k>0?Math.atan2(-l[1],l[2]):-l[1],asinK(k,l[0])];}
  // aller de p à T sur une place sans traverser la barrière qui ferme chaque rue : au besoin, viser d'abord le passage le plus proche
  passage_(p,T){const M=this.M,k=M.k,U=M.U;for(let e=0;e<M.p;e++){const [a,x]=this.reperage(e,p),[b,y]=this.reperage(e,T);if(a<=0||b<=0&&a<M.TB||(a<M.TB)===(b<M.TB)&&Math.abs(a-M.TB)>.3*U)continue;
      const f=Math.abs(b-a)<1e-9?0:Math.max(0,Math.min(1,(M.TB-a)/(b-a))),n=x+(y-x)*f;if(Math.abs(n)>1.02*U||Math.abs(x)>1.02*U&&Math.abs(a-M.TB)<.3*U)continue;return col3(mul3(mul3(M.P.rot[e],avance(k,M.TB+(b<M.TB?-.1:.1)*U)),droite(k,(n<0?-1.3:1.3)*U)),2);}
    return T;}
  // hauteur du sol sous un point : la chaussée est à 0 ; le trottoir et la place d'une bouche de métro sont une marche plus haut
  hauteur(c,p){const M=this.M,k=M.k;if(!M.PL)return 0;if(this.place(c)){let r=false;for(let e=0;e<M.p&&!r;e++)r=this.reperage(e,p)[0]>M.TB+PLACE*M.U&&Math.abs(asinK(k,forme(M.axes[e],p)))<M.s;if(!r)return TROT;}
    if(this.decor(c).rond){const d=dist(k,[0,0,1],p);if(d<M.IL)return this.obst(c)?TROT:DOME*(1-(d/M.IL)**2)+.05;if(d<M.RE)return 0;}
    for(const [a,b] of M.murs)if(Math.max(-asinK(k,forme(a,p)),-asinK(k,forme(b,p)))<M.LT)return TROT;return 0;}
  hauteurDe(p){const k=this.M.k;if(!this.M.PL)return 0;for(const c of this.V||[]){if(c.dv>40*this.M.U)break;const q=app3(inv3(k,c.rel),p);if(this.M.bords.every(b=>forme(b,q)<1e-9))return this.hauteur(c,q);}return 0;}
  // on ne traverse pas un réverbère : on glisse autour du pied
  poteau(q){const M=this.M,k=M.k,r=.34*M.U;let p=col3(q.P,2);
    // la croix de Saint-André d'une place : on passe à gauche ou à droite
    if(this.place(q.c)){const U=M.U;for(let e=0;e<M.p;e++){const [t,n]=this.reperage(e,p),d=t-M.TB,x=.28*U-Math.abs(d),y=.9*U-Math.abs(n);if(!(x>0&&y>0)||t<=0)continue;
      const a=ecart(direction(k,q.P,col3(mul3(M.P.rot[e],avance(k,M.a)),2))),b=x<y?(d<0?Math.PI:0):(n<0?-1:1)*Math.PI/2;q.P=mul3(mul3(mul3(q.P,tourne(a+b)),avance(k,Math.min(x,y))),tourne(-a-b));p=col3(q.P,2);}}
    for(let j=0;j<M.p;j++){const l=app3(M.P.rot[j],this.decor(q.c).rond?M.PR:M.PL),d=dist(k,l,p);if(d<r&&d>1e-6){const a=direction(k,q.P,l);q.P=mul3(mul3(mul3(q.P,tourne(a)),avance(k,d-r)),tourne(-a));return;}}}
  memeCap(P,np){const k=this.M.k,a=direction(k,P,np),d=dist(k,col3(P,2),np);return mul3(mul3(mul3(P,tourne(a)),avance(k,d)),tourne(-a));}
  // l'accueil : marcher sans fin sur l'axe de la rue, en contournant ce qui se trouve au milieu d'un carrefour. La position est remise sur la courbe à chaque
  // image : sans cela, un écart d'arrondi croît comme exp(t/R) et finit dans un mur.
  promene(){
    const M=this.M,k=M.k,U=M.U;if(Math.abs(this.H[8])>1e100){this.lance('libre',{nom:this.nom});this.titre=1;}
    this.sansMur=true;this.bouge({avant:.33,court:0,tourne:0},PAS);this.sansMur=false;
    const p=col3(this.P,2),D={horloge:2.35,metro:3}[this.obst(this.ici)]||0;let b=null,m=9;const fixe=this.axe&&this.axe[0]===this.ici.cle&&this.axe[1]===this.ici;
    for(let e=0;e<M.p;e++){if(fixe&&e!==this.axe[2])continue;const q=app3(inv3(k,M.P.rot[e]),p),t=k<0?Math.atanh(-q[1]/q[2]):k>0?Math.atan2(-q[1],q[2]):-q[1],a=Math.abs(ecart(direction(k,this.P,col3(mul3(M.P.rot[e],avance(k,t+7*U)),2))));if(a<m){m=a;b=[e,t/U];}}
    this.axe=[this.ici.cle,this.ici,b[0]];const [e,t]=b,L=Math.min(9.5,M.a/U-.5),y=t=>{const x=Math.abs(t);return x>=L?0:D*.5*(1+Math.cos(Math.PI*Math.min(1,Math.max(0,(x-1.2)/(L-1.2)))));};
    this.P=mul3(mul3(mul3(M.P.rot[e],avance(k,t*U)),droite(k,y(t)*U)),tourne(Math.atan((y(t+.1)-y(t-.1))/.2)));}
  passe(q){const M=this.M,k=M.k;for(let it=0;it<3;it++){const p=col3(q.P,2);let e=-1,m=1e-9;for(let i=0;i<M.p;i++){const d=forme(M.bords[i],p);if(d>m){m=d;e=i;}}if(e<0)return it>0;
      q.P=norme(k,mul3(M.P.pasInv[e],q.P));q.sortie=e;if(q.joueur){if(this.passages&&!(this.t-this.papT<.35)){const t=this.passages.get(this.cleBord(this.ici,e));if(t==='tache'){this.papT=this.t;this.ev('traverse',{court:this.court});}}this.anc=M.P.va(this.anc,e);this.H=mul3(M.P.pasInv[e],this.H);for(const o of this.traces||[])o.m=mul3(M.P.pasInv[e],o.m);this.rayon();q.c=this.ici;}else{const v=this.voisin(q.c,e);const f=M.P.calage(M.P.va(q.c.a,e),v.a);q.P=mul3(M.P.rot[f],q.P);q.c=v;}}return true;}
  bouge(E,dt){                                                                             // le joueur
    const M=this.M,c=!!this.passages,q=this.moi||(this.moi={joueur:1});q.P=this.P;q.c=this.ici;
    q.P=mul3(q.P,tourne(E.tourne||0));this.cielA+=E.tourne||0;this.regard=Math.max(this.ballon>.05?-1.5708:-1.35,Math.min(1.5,this.regard+(E.leve||0)));
    const n=Math.hypot(E.avant||0,E.cote||0),nn=n>1?1/n:1,court=E.court&&n>.3&&!this.ess;if(court){this.course-=dt/(c?5.5:7.7);if(this.course<=0){this.course=0;this.ess=true;if(!this.essDit&&!this.message){this.essDit=1;this.dis('essoufle',2);}}}else{this.course=Math.min(1,this.course+dt/5);if(this.ess&&this.course>.45)this.ess=false;}
    const v=(c?(court?5.4:3):(court?8.2:4.6))*(this.turbo||1),f=1-Math.exp(-dt*11);this.vit+=((E.avant||0)*nn*v-this.vit)*f;this.lat+=((E.cote||0)*nn*v*.85-this.lat)*f;this.court=court;
    const av=col3(q.P,2),N=Math.max(1,Math.ceil(Math.hypot(this.vit,this.lat)*dt/.3));for(let i=0;i<N;i++){this.deplace(q,this.vit*dt/N,this.lat*dt/N);if(!(this.ballon>.05)&&!this.sansMur){if(this.M.PL)this.poteau(q);this.pousse(q,ABRI,1);}}
    const d=dist(M.k,av,col3(q.P,2))*M.R;this.parcouru=(this.parcouru||0)+d;this.mv+=d*2.1;const pp=Math.floor(this.mv/Math.PI);if(pp!==this.pp){this.pp=pp;if(d>.01)this.ev('pas',{court,c});}this.va=d/dt;
    this.nouvelle=this.passe(q);if(!this.nouvelle&&(this.nrm=(this.nrm||0)+1)%30===0)q.P=norme(M.k,q.P);this.P=q.P;}
  // --- visibilité : on suit les ouvertures entre pâtés de maisons, de carrefour en carrefour ------------
  // Jusqu'où dessiner : tant qu'une maison de 10 m fait au moins deux ou trois points à l'écran. Vue à la distance d, elle fait 10/(R·sinh(d/R)) radians :
  // en géométrie hyperbolique, au-delà, il y a une foule de carrefours et rien à voir. « cote » : jusqu'où ajouter les carrefours voisins de ceux qu'on voit ; « pres » : tout ce qui nous entoure.
  bornes(){const M=this.M;if(M.bornes&&M.bornesP===M.portee)return M.bornes;M.bornesP=M.portee;return (M.bornes=M.k<0?[Math.min(M.portee,M.R*Math.asinh(10/(M.R*.009))),Math.min(95,2*M.R),Math.min(52,2*M.R)]:[M.portee,95,52]);}
  visibles(tout){
    const M=this.M,k=M.k,o=[],vu=new Map(),iP=inv3(k,this.P),pj=col3(this.P,2),met=c=>{if(!vu.has(c.cle)){c.dv=dist(k,pj,col3(c.rel,2));vu.set(c.cle,c);o.push(c);}};
    if(k>0||tout){for(const c of this.vus_)met(c);o.sort((a,b)=>a.dv-b.dv);this.direct=tout?null:new Set(o.filter(c=>c===this.ici||this.degage(this.ici,pj,col3(c.rel,2))).map(c=>c.cle));return o;}
    if(!this.ouv){const g=mul3(M.P.rot[0],avance(k,M.a));const s=M.s*1.25;this.ouv=[col3(mul3(g,droite(k,-s)),2),col3(mul3(g,droite(k,s)),2)];this.ouvL=M.P.b<9?[col3(mul3(g,droite(k,-M.P.b)),2),col3(mul3(g,droite(k,M.P.b)),2)]:this.ouv;this.ouvM=M;}      // ouvL : quand le mur d'un côté a disparu, l'ouverture va jusqu'au sommet de la tuile
    
    if(this.ouvM!==M){this.ouv=null;return this.visibles(tout);}
    const [vue,cote,pres]=this.REG||this.bornes(),D=vue*M.U,pile=[[this.ici,-1,0,Math.PI,0]];met(this.ici);const direct=this.direct=new Set([this.ici.cle]);
    while(pile.length){const [c,de,mi,la,n]=pile.pop();const R=mul3(iP,c.rel);
      for(let e=0;e<M.p;e++){if(e===de||!this.ouvert(c,e))continue;const E=mul3(R,M.P.rot[e]),A=app3(E,(this.vide(c,(e+M.p-1)%M.p)?this.ouvL:this.ouv)[0]),B=app3(E,(this.vide(c,e)?this.ouvL:this.ouv)[1]);let a=Math.atan2(A[0],-A[1]),b=Math.atan2(B[0],-B[1]);
        let lo,hi;if(n===0){const w=((b-a)%6.283185307+6.283185307)%6.283185307;lo=a;hi=a+(w>Math.PI+.2?6.2831853:w);if(w>Math.PI+.2){lo=a;hi=a+6.28;}}else{lo=mi+ecart(a-mi);hi=mi+ecart(b-mi);if(lo>hi){const t=lo;lo=hi;hi=t;}lo=Math.max(lo,mi-la);hi=Math.min(hi,mi+la);if(hi-lo<1e-5)continue;}
        const v=this.voisin(c,e);const d=dist(k,pj,col3(v.rel,2));if(d>D||n>26)continue;v.dv=d;met(v);direct.add(v.cle);const f=M.P.calage(M.P.va(c.a,e),v.a);pile.push([v,f,(lo+hi)/2,(hi-lo)/2,n+1]);}}
    if(M.style==='couloirs'&&this.atria()||M.style!=='couloirs'&&this.sqB&&M.square())for(const c of o)for(let j=0;j<M.p;j++)if(this.vide(c,j)){met(this.voisin(c,j));met(this.voisin(c,(j+1)%M.p));}      // un atrium se dessine en entier dès qu'on en voit un coin
    if(!this.passages){const L=o.slice(),r=cote*M.U;for(const c of L)if(c.dv<r)for(let e=0;e<M.p;e++){const v=this.voisin(c,e);if(!v.dvn){}met(v);}for(const c of this.vus_)if(dist(k,pj,col3(c.rel,2))<pres*M.U)met(c);}
    o.sort((a,b)=>a.dv-b.dv);return o;}
  aVue(o){const c=o.c&&this.vus_.carte.get(o.c.cle);return !!(c&&this.direct&&this.direct.has(c.cle));}   // son carrefour est-il dans le champ, au moins en partie ? (pour ne pas le faire surgir ou disparaître sous les yeux)
  voit(o,max){return !!o.c&&o.d<max&&this.degage(this.ici,col3(this.P,2),app3(inv3(this.M.k,this.ici.rel),col3(o.m,2)));}
  // est-il à l'écran ? Une épaule qui dépasse d'un angle suffit. « champ » : le demi-angle horizontal de l'image, donné par le rendu.
  aEcran(m,max){const k=this.M.k,U=this.M.U,q=col3(m,2),d=this.loin(q);if(d>max)return false;if(Math.abs(direction(k,this.P,q))-Math.min(.6,.35/Math.max(.5,d))>(this.champ||.9))return false;
    const V=vise(k,col3(this.P,2),q),i=inv3(k,this.ici.rel),p=col3(this.P,2);return [0,-.32,.32].some(x=>this.degage(this.ici,p,app3(i,col3(mul3(V,mul3(avance(k,Math.max(0,d-.1)*U),droite(k,x*U))),2))));}
  // la même chose pour un corps : le passage est-il assez large pour des épaules ?
  large(c,p,q){const k=this.M.k,V=vise(k,p,q);return [-1,1].every(s=>this.degage(c,col3(mul3(V,droite(k,s*.4*this.M.U)),2),q));}
  // Rien entre p et q (dans le repère de c) ? Exact : le long du segment (1-t)p+tq, la forme de chaque mur est affine en t. On suit le segment de carrefour en carrefour.
  degage(c,p,q){const M=this.M,k=M.k;let t0=0,de=-1;for(let n=0;n<30;n++){
      let t1=1,e=-1;for(let i=0;i<M.p;i++){if(i===de)continue;const u=forme(M.bords[i],p),v=forme(M.bords[i],q);if(v>1e-9&&v>u){const t=Math.max(t0,-u/(v-u));if(t<t1){t1=t;e=i;}}}
      for(let mj=0;mj<M.p;mj++){if(this.vide(c,mj))continue;const m=M.murs[mj];let a=t0,b=t1;for(const f of m){const u=forme(f,p),v=forme(f,q),d=v-u;if(Math.abs(d)<1e-15){if(u<=0)b=-1;}else if(d>0)a=Math.max(a,-u/d);else b=Math.min(b,-u/d);}if(b-a>1e-7)return false;}
      if(e<0)return true;if(!this.ouvert(c,e))return false;
      if(M.habit==='appart'){const x=pointK(k,[0,1,2].map(j=>p[j]*(1-t1)+q[j]*t1));if(!x||Math.abs(asinK(k,forme(M.axes[e],x)))>.92*M.U)return false;}
      const v=this.voisin(c,e),f=M.P.calage(M.P.va(c.a,e),v.a),T=mul3(M.P.rot[f],M.P.pasInv[e]);p=app3(T,p);q=app3(T,q);de=f;t0=t1;c=v;}
    return false;}
  // --- marcheurs ------------------------------------------------------------------------------
  etre(c,genre,P){return {genre,a:c.a,c,P:P||I3(),ph:0,va:0,d:99,et:'erre'};}
  situe(o){                                                                                // retrouve le carrefour de l'être dans la carte courante ; false s'il est trop loin
    const v=this.vus_.carte.get(o.a.cle??this.M.P.cle(o.a));if(!v||v.loin){o.c=null;o.d=999;return false;}
    if(v.a!==o.a){const e=this.M.P.calage(o.a,v.a);o.P=mul3(this.M.P.rot[e],o.P);o.a=v.a;}o.c=v;o.m=mul3(v.rel,o.P);o.d=this.loin(col3(o.m,2));return true;}
  marche(o,v,chem,dt,but){                                                                 // suit les rues le long d'un plan de chemins, ou va droit vers « but »
    const M=this.M,k=M.k,p=col3(o.P,2);let cible=null;
    if(but)cible=but;else{const n=chem.get(o.c.cle)||this.route(chem.dep,o.c);if(!n)return false;if(n.e<0)return true;const e=n.e,l=M.axes[e],ec=Math.abs(asinK(k,forme(l,p)))*M.R,au=direction(k,M.P.rot[e],p);
      cible=this.obst(o.c)?this.contourne(o,p,col3(mul3(M.P.rot[e],avance(k,M.a*1.02)),2),ec<1.3&&Math.abs(au)<1.6):ec<1.3&&(Math.abs(au)<1.6||dist(k,p,[0,0,1])*M.R<1.6)?col3(mul3(M.P.rot[e],avance(k,M.a*1.02)),2):[0,0,1];}
    if(but&&this.obst(o.c))cible=this.contourne(o,p,but,true);
    if(this.place(o.c))cible=this.passage_(p,cible);
    const d=direction(k,o.P,cible),r=dist(k,p,cible)*M.R,t=Math.max(-6*dt,Math.min(6*dt,d));if(r<.05)return false;o.P=mul3(o.P,tourne(t));const f=Math.max(0,Math.cos(d)),l=Math.min(r,v*dt*(.25+.75*f));const q={P:o.P,c:o.c};this.deplace(q,Math.cos(d-t)*l,Math.sin(d-t)*l);this.pousse(q,.36);this.passe(q);o.P=q.P;if(q.c!==o.c){o.c=q.c;o.a=q.c.a;}o.ph+=l*(this.passages?3.1:2.4);o.va=l/dt;return false;}
  // Une horloge ou une bouche de métro occupe le centre : si elle barre la route de p à T, passer sur un cercle autour d'elle, toujours dans le même sens.
  // « libre » : T est en vue, on y va tout droit si rien ne gêne ; sinon (T dans une autre rue) on s'approche d'abord du cercle.
  contourne(o,p,T,libre){const M=this.M,k=M.k,U=M.U,r0=(this.obst(o.c)==='metro'?1.98:1.15)+.36,rc=r0+.45,O=[0,0,1],dc=dist(k,p,O)/U;
    let barre=dc<r0+.05&&dist(k,T,O)/U>r0;for(let i=1;i<12&&!barre;i++){const q=pointK(k,[0,1,2].map(j=>p[j]*(1-i/12)+T[j]*i/12));if(q&&dist(k,q,O)/U<r0+.08)barre=true;}
    const a=Math.atan2(p[0],-p[1]),da=ecart(Math.atan2(T[0],-T[1])-a);if(Math.abs(da)<.12||libre&&!barre){o.sens=0;return T;}
    if(!libre&&dc>rc+1.1)return O;                                                          // encore dans sa rue : jusqu'au cercle
    if(!o.sens)o.sens=da<0?-1:1;const reste=o.sens*da>=0?Math.abs(da):Math.abs(da)<1.2?0:2*Math.PI-Math.abs(da);if(!reste){o.sens=0;return T;}
    return polaire(k,a+o.sens*Math.min(.9,reste),rc*U);}
  // --- l'homme --------------------------------------------------------------------------------
  poseHomme(n){const cache=x=>!(this.direct&&this.direct.has(x.c.cle));let l=[...this.chem.values()].filter(x=>x.n===n&&cache(x));if(!l.length)l=[...this.chem.values()].filter(x=>x.n===n);this.calme=0;if(!l.length)l=[...this.chem.values()].filter(x=>x.n>=Math.min(2,n-1));if(!l.length){this.homme=null;return;}const c=l[Math.floor(this.al()*l.length)].c;this.homme=this.etre(c,'homme');this.homme.att=1;this.homme.rouge=this.o&&this.o.rouge?1:0;this.situe(this.homme);}
  al(){this.rg=Math.imul(this.rg||12345,1103515245)+12345>>>0;return (this.rg>>>8)/16777216;}
  rode(h){                                                                                 // où il va quand il ne te voit pas : sur ton trajet le plus souvent, au large juste après t'avoir perdu
    const cour=!!this.passages,L=[...this.chem.values()],tire=f=>{const l=L.filter(x=>f(x)&&x.c!==h.c);return l.length?l[Math.floor(this.al()*l.length)].c.cle:null;};
    if(!cour&&!h.rouge&&!(h.repos>0)&&this.calme>5)return h.c===this.ici?tire(x=>x.n===1)||this.ici.cle:this.ici.cle;   // en ville, on ne l'évite pas longtemps : il finit toujours par venir voir
    // semé en ville, il cherche du mauvais côté : il s'éloigne, sans repasser par le carrefour du joueur
    if(h.repos>0&&!cour&&!h.rouge){const br=x=>{while(x&&x.n>1)x=x.vers&&this.chem.get(x.vers.cle);return x&&x.c;},m=this.chem.get(h.c.cle),b=m&&m.n&&br(m),n=m?Math.max(2,m.n):2;return (b?tire(x=>x.n>=n&&x.n<=5&&br(x)===b):null)||tire(x=>x.n>=3&&x.n<=4)||h.c.cle;}
    if(h.repos>0)return tire(x=>x.n>=(cour?4:3)&&x.n<=(cour?9:4))||this.ici.cle;
    const b=this.but;let x=b&&(this.calme>(cour?30:10)||this.al()<(cour?.3:.8))?this.chem.get(b.etre?b.etre.a.cle??'':b.cle):null;
    if(x){while(x.n>2&&x.vers)x=this.chem.get(x.vers.cle);if(x.c!==h.c)return x.c.cle;}
    return tire(x=>x.n<=(cour?3:2))||this.ici.cle;}
  hommeVit(dt){
    const h=this.homme,M=this.M,cour=!!this.passages;if(!h){if(this.absent>0&&(this.absent-=dt)<=0&&cour)this.poseHomme(4);return;}const la=this.situe(h),pl=la&&this.chem.get(h.c.cle);if(!la||(!cour&&!h.vient&&h.et==='erre'&&!(h.repos>0)&&(!pl||pl.n>4))){h.hors=(h.hors||0)+dt;if(h.hors>4&&!(la&&this.aVue(h))){const v=h.vient,r=h.repos;this.poseHomme(r>0?4:3);if(this.homme){this.homme.att=1;this.homme.vient=v;if(r>0)this.homme.repos=r;}return;}if(!la)return;}else h.hors=0;
    const ecran=cour&&!h.vient&&!h.offert&&!!h.m&&this.aEcran(h.m,42);if(h.att>0){if(ecran)h.att=Math.min(h.att,.1);h.att-=dt;h.va=0;return;}      // à l'arrêt, il se réveille dès qu'on peut le voir
    // Ce qu'il perçoit. La vue : rien entre lui et toi, et, tant qu'il ne te cherche pas, seulement devant lui (ou tout près). L'ouïe : ta course, à travers les murs, mais elle ne lui donne qu'un endroit.
    const k=M.k,R=h.rouge,ville=!cour&&!R,toi=app3(inv3(k,h.c.rel),col3(this.P,2)),az=direction(k,h.P,toi),chasse=h.et==='suit'||h.et==='fixe';
    // En ville, il est aux aguets : il voit de tous côtés et loin, entend de loin, et se souvient longtemps. Dans les couloirs et dans l'envers, on peut se glisser dans son dos.
    // En intérieur, la règle est simple : s'il est à l'écran, il vous a vu, où qu'il regarde. Hors de l'écran, il lui faut ses propres yeux.
    const vu=ecran||!h.offert&&(chasse||h.vient||ville&&!(h.repos>0)||Math.abs(az)<1.9||h.d<(cour?3.5:5))&&this.voit(h,cour?(chasse?13:24):R?(chasse?16:20):chasse?24:h.repos>0?11:46),enten=this.court&&h.d<(chasse?(cour?9:ville?11:13):cour?19:ville?34:24)*(h.repos>0?.5:1);
    this.calme=vu?0:(this.calme||0)+dt;h.nv=vu?0:(h.nv??9)+dt;if(h.repos>0)h.repos-=dt;let vit=(cour?2:3)+Math.min(cour?.9:ville?2.2:1.6,this.calme/(ville?9:20));
    const versToi=()=>{h.va=0;h.P=mul3(h.P,tourne(Math.max(-5*dt,Math.min(5*dt,az))));h.m=mul3(h.c.rel,h.P);h.d=this.loin(col3(h.m,2));};
    if(h.vient){vit=3.2;if(h.d<6&&this.voit(h,20)){vit=2.4;if(h.d<2.3){h.va=0;versToi();return;}}}      // il s'arrête à portée de main, et attend qu'on le regarde
    if((h.et==='erre'||h.et==='ecoute')&&!h.vient){
      if(vu){h.et='fixe';h.t=cour?.2:.9;h.halte=0;this.ev('vu');}
      else if(enten){this.repere_(h);if(h.et==='erre'){h.et='ecoute';h.t=.7;h.halte=h.guet=0;this.ev('entendu');}}}
    // Dans le métro, il ne lâche pas : un seul couloir, il entend nos pas et nous suit dans le coude, jusqu'à ce qu'on passe à la section suivante.
    // « il t'a vu tourner » : pendant une seconde et des poussières après t'avoir perdu de vue, il sait encore où tu vas
    if(h.et==='suit'||h.et==='fixe'){if(vu||enten||h.nv<(ville?.8:1.2)||!h.tr||this.fige||this.quai){this.repere_(h);h.sans=0;h.guet=0;}else h.sans=(h.sans||0)+dt;}
    if(h.et==='fixe'){h.t-=dt;versToi();if(h.t>0&&h.d>4)return;h.et='suit';h.t=0;}
    if(h.et==='suit'){vit=cour?3.4:R?5.2*Math.max(.7,1-.06*this.mort):6.2;
      if(vu&&h.d<13&&(h.d<2.2||this.large(h.c,col3(h.P,2),toi)))this.marche(h,vit,null,dt,toi);
      else if(this.versTrace(h,vit,dt)&&(!this.devine(h)||h.sans>(cour?4.5:ville?5:8))&&this.scrute(h,dt,1.3)){h.et='erre';h.att=this.depli&&this.o.t==='deplie'?6:1;h.repos=cour?14:ville?REPIT:18;h.but=null;this.ev('perdu');if(ville&&!this.message)this.dis('seme',3);}}
    else if(h.et==='ecoute'){if(h.t>0){h.t-=dt;versToi();}else if(this.versTrace(h,cour?2.8:ville?5.6:4.4,dt)&&this.scrute(h,dt,1.6)){h.et='erre';h.but=null;}}
    else if(h.vient){if(h.d<13&&this.voit(h,20))this.marche(h,vit,null,dt,toi);else this.marche(h,vit,this.chem,dt,h.c===this.ici?col3(this.P,2):null);}
    else{if(!h.but||h.arr){if(h.arr&&h.but){h.halte=cour?.3+this.al()*.7:.5+this.al()*1.6;}h.but=this.rode(h);h.plC=null;h.arr=false;}
      if(h.halte>0){h.halte-=dt;h.va=0;}else{
      if(h.plC!==this.ici.cle){h.plC=this.ici.cle;const c=this.vus_.carte.get(h.but);h.dest=c&&!c.loin?this.plan(c):this.reseau?{get:()=>null,dep:h.but}:null;}     // le plan dépend des repères de la carte courante : on le refait quand elle change
      if(!h.dest||this.marche(h,vit,h.dest,dt)||!(h.dest.get(h.c.cle)||this.route(h.dest.dep,h.c)))h.arr=true;}}
    if(h.c){h.m=mul3(h.c.rel,h.P);h.d=this.loin(col3(h.m,2));}
    const pp=Math.floor(h.ph/Math.PI+.5);if(pp!==h.pp){h.pp=pp;h.tp=this.t;if(h.va>.2)this.ev('pasH',{d:h.d,a:direction(M.k,this.P,col3(h.m,2)),suit:h.et==='suit'});}
    if(h.et==='suit'&&!h.vient&&h.d<1.45)this.attrape();}
  // La dernière position connue du joueur, tournée dans le sens de sa marche : c'est elle que l'homme poursuit, jamais le joueur lui-même.
  repere_(h){h.tr={a:this.ici.a,c:this.ici,P:mul3(this.P,tourne(Math.hypot(this.vit,this.lat)>.6?Math.atan2(this.lat,this.vit):0)),d:0};}
  versTrace(h,vit,dt){                                                                     // vrai quand il y est
    const M=this.M,k=M.k,tr=h.tr;if(!tr||!this.situe(tr))return true;
    if(h.c===tr.c){const p=col3(h.P,2),b=col3(tr.P,2);if(dist(k,p,b)*M.R<(tr.devine&&this.obst(tr.c)?4:1.1))return true;if(this.large(h.c,p,b)){this.marche(h,vit,null,dt,b);return false;}
      let e=0,m=9;for(let i=0;i<M.p;i++){const a=Math.abs(direction(k,M.P.rot[i],b));if(a<m){m=a;e=i;}}this.marche(h,vit,new Map([[h.c.cle,{n:1,e,c:h.c}]]),dt);return false;}   // un coin les sépare : il passe par le milieu, puis prend cette rue
    if(h.trC!==tr.c||h.trI!==this.ici){h.trC=tr.c;h.trI=this.ici;h.trP=tr.c===this.ici?this.chem:this.plan(tr.c);}
    if(!h.trP.get(h.c.cle)&&!this.route(tr.c.cle,h.c))return true;this.marche(h,vit,h.trP,dt);return false;}
  devine(h){                                                                               // arrivé là où il t'a perdu : il pousse jusqu'au carrefour suivant, dans le sens où tu allais (une seule fois)
    const M=this.M,k=M.k,tr=h.tr;if(!tr||!tr.c||tr.devine)return false;let e=-1,m=9;for(let i=0;i<M.p;i++){if(!this.ouvert(tr.c,i))continue;const a=Math.abs(direction(k,tr.P,col3(mul3(M.P.rot[i],avance(k,M.a)),2)));if(a<m){m=a;e=i;}}
    if(e<0)return false;const v=this.voisin(tr.c,e);h.tr={a:v.a,c:v,P:I3(),d:0,devine:1};h.guet=0;return true;}
  scrute(h,dt,T){h.va=0;h.P=mul3(h.P,tourne(3*dt));h.guet=(h.guet||0)+dt;return h.guet>T;}      // il regarde tout autour
  ligneDroite(h){                                                                          // la ligne droite entre l'être et le joueur reste-t-elle dans la rue ?
    const M=this.M,k=M.k,a=col3(this.P,2),b=col3(h.m,2);for(let i=1;i<8;i++){const t=i/8,p=pointK(k,[0,1,2].map(j=>a[j]*(1-t)+b[j]*t));if(!p)return false;for(const c of [this.ici,h.c]){const q=app3(inv3(k,c.rel),p);let ded=true;for(const l of M.bords)if(forme(l,q)>0)ded=false;if(ded)for(let mj=0;mj<M.p;mj++){const [f,g]=M.murs[mj];if(!this.vide(c,mj)&&forme(f,q)>-.3*M.U&&forme(g,q)>-.3*M.U)return false;}}}return true;}
  // --- nuits ----------------------------------------------------------------------------------
  lance(i,def){                                                                            // i : numéro de nuit ; 'fin' : tournée sans fin ; 'libre' : exploration
    const N=this.N=i==='libre'?{m:def.nom,o:[],t:['','']}:i==='fin'?this.tournee():i==='defi'?this.leDefi(def):NUITS[i];this.i=i;this.rg=typeof i==='number'?i*7919+17:i==='defi'?hache(def,3)&0x7fffffff:Math.floor(this.t*977)+this.cp*31+5;this.trouvees=null;this.absent=0;this.jokers=3;this.raison='';this.chasse=!!(N.h&&!N.h.vient||N.o.some(o=>o.h&&!o.h.vient||o.t==='quai'&&!o.calme));this.table=null;this.posee=0;
    // ce que valent les lettres en bas de l'écran : des lettres de rechange pendant une livraison, les lettres déjà retrouvées pendant une recherche, rien sinon
    this.vies=!this.chasse?null:N.o.some(o=>o.t==='trouve')?'trouve':N.o.some(o=>o.t==='livre'&&!o.rouge||o.t==='quai'&&!o.calme&&!o.inv)?'joker':null;this.graine=i==='fin'||i==='defi'?this.rg%1000+3:1;this.etape=-1;this.fini=null;this.homme=this.guide=this.chat=this.banc=null;this.sors=this.sombre=this.remise=this.guidee=0;this.perdu=0;this.perduC=this.piste=null;this.egC=null;this.egL=0;this.itC=null;this.poches=0;this.parcouru=0;this.duree=0;this.message=null;this.fondu=1;this.allumes=new Set();this.traces=[];this.noir=N.noir;this.rallume=null;this.rdv=null;this.buts=[];this.but=null;this.o=null;this.file=null;this.essDit=0;this.attend=null;this.indice=this.coins=this.tables=this.typeP=this.route1=this.route2=null;this.pliage=this.leve=0;this.plSens=1;this.plVite=0;this.double=this.tour=this.longe=this.jaune=this.verte=null;this.fleche=0;this.delai=0;this.invite=null;this.papierDit=0;this.rare=this.rareG=null;this.rareN=this.rareV=this.rareR=0;
    // un événement rare toutes les deux livraisons en moyenne : 2 chances sur 3 après une livraison calme, 3 sur 10 sinon ; quand la livraison passe par les couloirs ou l'appartement, il a lieu dedans une fois sur deux
    {const al=n=>alea(this.sel||0,i,n);this.rareO=typeof i==='number'&&i>1&&al(75)<(this.rareAv?.3:.65);const de=this.rareO&&i!==8&&al(74)<.5&&N.o.some(o=>o.m==='couloirs'||o.m==='appart');this.rareT=this.rareO&&!de?6+16*al(78):0;}
    this.ballon=0;this.mort=0;
    this.monde(N.m,i==='libre'?def.def:null);this.D=this.decorDe();this.debut=this.sauvePos();if(i==='fin'||i==='defi')this.graineJuste();if(i!=='libre')this.suivant();return this;}
  // La graine d'une tournée ou d'un défi : la première qui, dans l'ancien tirage des noms, n'avait pas d'homonymes près de la Poste. Les noms s'en passeraient, mais pas les façades, les numéros et les squares des défis déjà partagés.
  // la ville d'une tournée ou d'un défi : le tri d'origine, sur les mots d'origine, pour que les liens déjà envoyés mènent aux mêmes villes
  graineJuste(){const M=this.M,V=(VOIES_LIEU[this.nom]||VOIES).slice(0,VOIES_LIEU[this.nom]?{etoile:2}[this.nom]||3:5);for(let t=0;t<200;t++,this.graine++){const N=new Map();let ok=true;for(const c of this.vus_){if(c.n>1||N.size>24)break;for(let e=0;e<M.p&&ok;e++){const k=this.cleR(c.a,e),h=hache(k,this.graine,8),s=V[(h>>>10)%V.length][0]+h%48;if(N.has(s)&&N.get(s)!==k)ok=false;N.set(s,k);}if(!ok)break;}if(ok)break;}this.decors.clear();this.nomsS.clear();}
  decorDe(){const n=this.nom+'|'+this.M.p+'|'+this.M.q+'|'+this.M.R;const c=Jeu.cacheD||(Jeu.cacheD=new Map());if(!c.has(n)){if(c.size>5)c.clear();c.set(n,new Decor(this.M,Jeu.tx,Jeu.ts));}return c.get(n);}
  tournee(){const c=this.cp=(this.cp||0)+1,m=['ville','six','ruche','sept','ballon','etoile','planete','ville','infini','globe','caillou','ailleurs'][(c-1)%12],n=Math.min(m==='caillou'?3:6,2+(c>>1));return {m,n,t:[`${T.tournee[0]} ${c}`,`${T.tournee[1]} ${c}`],c:(m==='ville'?T.tourneeC:T.tourneeM).map((s,i)=>s.replace('%n',n).replace('%v',T.mondes[m][i])),f:T.tourneeF,h:c>1&&MONDES[m].p*0===0&&new Pavage(MONDES[m].p,MONDES[m].q).k<=0?{d:3}:null,o:[{t:'livre',n,d:[1,m==='caillou'?1:m==='sept'?2:3],fleche:c<4?1:0},{t:'rentre',fleche:1}]};}
  // Le défi : un nombre donne la ville, les adresses et les façades ; tous ceux qui ont le même nombre ont la même tournée.
  leDefi(g){const L=['ville','plaine','six','ville','ballon','etoile','ruche','ville','globe','ailleurs'],m=L[hache(g,1)%L.length],n=3+hache(g,2)%2,k=new Pavage(MONDES[m].p,MONDES[m].q).k;return {m,n,t:T.defiT,c:T.defiC.map((s,i)=>s.replace('%n',n).replace('%v',T.mondes[m][i])),f:T.defiF,h:k<=0?{d:3}:null,o:[{t:'livre',n,d:[1,m==='ville'||m==='plaine'||m==='six'?3:2],fleche:1},{t:'rentre',fleche:1}]};}
  sauvePos(){return {anc:this.anc,H:this.H,P:this.P,cielA:this.cielA};}
  ramene_(){const d=this.debut;this.anc=d.anc;this.H=d.H;this.P=d.P;this.cielA=d.cielA;this.vit=this.lat=0;this.regard=0;this.rayon();}
  suivant(){
    this.file=null;this.but=null;this.invite=null;this.etape++;const o=this.o=this.N.o[this.etape];if(!o){this.gagne();return;}
    this.buts=[];const M0=this.nom;if(o.m&&o.m!==M0){this.fondu=1;this.chat=null;this.guide=null;const pk=this.parcouru;this.monde(o.m,null,o.arret);this.parcouru=pk;this.D=this.decorDe();if(o.m==='couloirs')this.labyrinthe();if(o.gare)this.placeGare();this.debut=this.sauvePos();}
    if(o.t==='quai')this.entreQuai(o);
    if(this.M.style==='couloirs'&&!this.passages){this.labyrinthe();this.debut=this.sauvePos();}
    const h=o.h||(this.etape===0||o.m?this.N.h:null);if(h){this.poseHomme(h.d);if(this.homme){this.homme.att=h.vient?6:o.t==='trouve'?14:4;this.homme.vient=h.vient;}}else if(o.m){this.homme=null;this.absent=0;}
    if(o.m&&o.m!==M0)this.rare=null;if(this.passages&&!this.quai&&o.m&&o.m!==M0&&typeof this.i==='number')this.rareT=this.i===8||this.rareV||!this.rareO?0:2+5*alea(this.sel||0,this.i,77);   // dedans : seulement s'il ne s'est rien passé dehors ; pas dans la livraison du chat noir, où il a déjà son rôle
    const g=o.t;this.fleche=o.fleche;this.delai=o.temps||0;
    if(g==='tour'){this.tour={b:this.M.P.cleBloc(this.home.a,0),n:0,q:this.M.q,faux:false,zone:true};this.dis('t0',6);}
    if(g==='livre'){for(const b of this.tireBalcons(o.n,o.d))this.buts.push(b);if(this.nom==='sept')this.dis('zigzag',7);if(this.nom==='ballon')this.dis('sphere',6);if(this.i==='defi'||this.i==='fin'&&this.cp===1)this.suite(['uneAdresse',7]);}
    if(g==='vol')this.prepareVol(o);if(o.vide)this.entreVide();
    if(o.passeur)this.posePasseur();
    if(g==='passeur'){this.buts.push({...this.gare,p:col3(this.guide.P,2),genre:'passeur'});this.dis('passeur',7);}
    if(g==='lampes'){const l=this.tire(o.n,o.d,1,this.lisibles(o.n,o.d));for(const c of l)this.buts.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'lampe'});this.dis('lampes');}
    if(g==='entre'||g==='suis'){const c=this.tire(1,[o.d,o.d])[0];
      if(g==='entre'){this.poseJaune(c);this.vague=ERRE;this.sauts=this.toc=0;this.dis('jauneR',7);}
      else{this.buts=[this.jaune=this.porte(c,Math.floor(this.al()*this.M.p),0,'jaune')];const P=mul3(this.M.P.rot[0],avance(this.M.k,this.M.a*.62));this.banc={cle:c.cle,b:this.M.P.cleBloc(c.a,this.jaune.j)};this.decors.delete(c.cle);this.chat=this.etre(this.ici,'chat',P);this.situe(this.chat);this.dis('suis');}}
    if(g==='ramasse'){for(const c of this.tire(o.n,o.d,1))this.buts.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'lettre'});this.dis(this.nom==='arbre'?'boucle':'ramasse',6);}
    if(g==='trouve'){this.trouvees=[];this.tables=this.coins&&this.coins.size>=o.n?[...this.coins.keys()].slice(0,o.n):null;if(this.tables){for(const b of this.tables)this.buts.push(this.surTable(b));this.dis('trouveT',7);this.suite(['trouveP',5]);}
      else{this.places=this.fonds(o.n);this.places.forEach((c,i)=>this.buts.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'lettre'}));this.dis('trouveR',6);}}
    if(g==='cherche'){const c=this.fonds(1,1)[0];this.guide=this.etre(c,'facteur');this.guide.attend=1;this.situe(this.guide);this.buts.push({etre:this.guide,genre:'facteur'});this.dis('cherche',6);}
    if(g==='sortie'){const v=this.verte;this.buts.push(v);if(this.nom==='appart'){this.dis('service',7);if(this.route2)this.suite([this.T('serviceM').replace('%s',this.enfilade(this.route2)),8]);}else if(!this.indice){if(!o.ramene)this.dis(this.N.o.length===2?'seul':'sortie',5);}
      else{const q=this.T(o.ramene?'indiceR':'indiceM').replace('%s',this.indiceDit());if(this.N.o.length===2){this.dis('seul',5);this.suite([q,8]);}else if(o.ramene){this.parole=q;this.suite([q,8]);}else this.dis(q,8);}}
    if(g==='station'){if(o.arret){const S=new Set([this.cles.maison]),dj=this.M.square()?[...this.chem.values()].filter(x=>x.n>0&&x.n<=o.d[1]+1&&[...Array(this.M.p).keys()].some(i=>this.vide(x.c,i)&&!this.sqB.has(this.M.P.cleBloc(x.c.a,i)))).sort((a,b)=>b.n-a.n)[0]:null,c=dj?dj.c:this.tire(1,o.d,1,S)[0]||this.tire(1,[1,9],1,S)[0];this.gare=this.metro(c.a,c.cle,this.Hde(c));this.cles.gare=c.cle;this.decors.clear();}this.buts.push({...this.gare});this.dis(o.mot||'station',o.mot?8:6);}
    if(g==='immeuble'){const N=new Set();for(const c of this.vus_)if(c.n<=1)for(let e=0;e<this.M.p;e++)N.add(this.nomRue(c.a,e));let b=null;for(let i=0;i<40;i++){b=this.porte(this.tire(1,o.d)[0],Math.floor(this.al()*this.M.p),0,'immeuble');const x=this.nomRue(b.a,b.j),y=this.angle(b);if(x!==y&&(N.has(x)||N.has(y)))break;}this.buts.push({...b});      // une adresse dont une rue au moins est sur le plan dès le départ, et deux noms différents
     this.dis('jour',7);}
    if(g==='salon'){                                                                              // la table, à deux pièces au moins de l'entrée et à trois au moins de l'escalier de service ; à défaut, le plus loin possible de lui
      const d=new Map([[this.verte.cle,0]]),f=[this.verte.cle];for(const k of f)for(const v of this.reseau.get(k))if(!d.has(v)){d.set(v,d.get(k)+1);f.push(v);}
      const w=x=>this.pied.get(x.cle),L=this.salles.filter(x=>w(x)>=1&&x.cle!==this.verte.cle),P=L.filter(x=>w(x)>=2&&d.get(x.cle)>=3),m=Math.max(...L.map(x=>d.get(x.cle)+(w(x)>=2?.5:0))),l=P.length?P:L.filter(x=>d.get(x.cle)+(w(x)>=2?.5:0)===m),c=this.distribue(l,L);this.table={a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'table'};this.buts.push(this.table);this.dis('salon',7);this.suite([this.T('salonM').replace('%s',this.enfilade(this.route1)),8]);}
    if(g==='immeuble'&&o.libre)this.suite(['uneAdresse',7]);else if(o.libre&&(o.iti||o.fixe))this.dis(o.iti?this.i>2?'itineraireM':'sansFleche':'deuxRues',8);
    if(g==='rentre'){this.buts.push(this.M.gare?{...this.gare}:this.poste());this.dis(o.mot||(this.sousLune()&&!o.gare?this.motLune():o.gare?'nuitR':this.M.gare?'rentreM':'rentre'),o.gare||o.mot?7:4.5);
      if(o.arrive)this.dmax=8;if(o.loin){const c=[...this.chem.values()].filter(x=>x.n===o.loin).map(x=>x.c)[0],m=this.ici;this.anc=c.a;this.H=mul3(inv3(this.M.k,c.rel),this.H);this.rayon();const d=direction(this.M.k,this.M.P.rot[0],col3(this.vus_.carte.get(m.cle).rel,2));this.P=mul3(mul3(this.M.P.rot[0],tourne(d)),avance(this.M.k,-3*this.M.U));   // l'épilogue commence à deux rues de la Poste, un collègue devant la porte
        const h=this.vus_.carte.get(m.cle);this.guide=this.etre(h,'facteur',mul3(mul3(this.M.P.rot[this.M.P.calage(this.home.a,h.a)],this.devant(0,0,1.7)),mul3(droite(this.M.k,1.5*this.M.U),tourne(-Math.PI/2))));this.guide.attend=1;this.situe(this.guide);}if(o.arrive)this.arriveVol();}
    if(g==='longe'){this.longe={b:this.M.P.cleBloc(this.home.a,0),n:0,pages:0,coins:o.coins};this.dis('longe',6);this.placePage();}
    if(g==='tends'){this.dis('vient',6);this.deFace();}
    if(g==='plie'&&!o.vide)this.dis('planM',10);
    if(g==='tour'&&this.nom==='envers'){this.dis('roles',6);}
    if(g==='dernier'){this.homme=null;this.absent=0;this.guette();this.buts=[{etre:this.attend,genre:'destin'}];this.dis('dernier',6);this.suite(['grand',6]);}
    if(g==='deplie'&&o.vol&&this.vol){if(!this.depli||this.depli.vu>0)this.nouveauPlan();const q=this.depli;q.vu=q.av=0;q.i=-1;q.t=0;this.plis=0;this.message=null;this.auCentre();this.dis('volZ4',8);}
    else if(g==='deplie'){this.message=null;this.ev('lettre');this.poseHomme(3);this.nouveauPlan();const h=this.homme;if(h){h.rouge=1;h.et='fixe';h.t=this.depli.vu;h.att=0;}}   // il est là, il vous fixe : le temps de lire la combinaison
    if(g==='rencontre'){this.dis('leve',7);this.double={ph:0,arret:0,et:'miroir',vu:0};}
    this.ev('etape',o);}
  // le métro sans ses quais : le bruit de l'escalator, un fondu au noir, et l'on est ailleurs. Le noir tient jusqu'au monde suivant, ou jusqu'à la lettre de fin.
  escalator(){this.invite=null;this.message=null;this.sors=1e-3;this.sombre=1;this.ev('escal',{D:3.2});}
  // la dernière lettre : il apparaît au bout de la rue que l'on a sous les yeux, trois carrefours plus loin, sous un réverbère, et la remonte
  deFace(){const M=this.M,k=M.k,p=col3(mul3(this.P,avance(k,6*M.a)),2);let c=null,m=1e9;for(const x of this.chem.values()){if(x.n<2||x.n>3)continue;const d=dist(k,p,col3(x.c.rel,2));if(d<m){m=d;c=x.c;}}if(!c||!this.homme)return;
    const h=this.homme=this.etre(c,'homme');h.vient=1;h.att=3;this.situe(h);h.P=mul3(h.P,tourne(direction(k,h.m,col3(this.P,2))));this.situe(h);this.remise=0;}
  // le voyageur du métro : il attend en haut des marches depuis le début de la tournée, et n'a rien à dire tant que tout n'est pas livré
  posePasseur(){const M=this.M;this.guide=this.etre(this.gare,'passeur',mul3(mul3(this.gare.F||M.P.rot[0],avance(M.k,3.1*M.U)),droite(M.k,1.5*M.U)));this.guide.attend=1;this.situe(this.guide);}
  placeGare(){const g=this.gare,M=this.M;this.anc=g.a;this.H=g.H;this.P=g.F?mul3(g.F,avance(M.k,3.4*M.U)):mul3(M.P.rot[1],avance(M.k,Math.max(3.6*M.U,M.TB&&M.TB+.8*M.U)));this.rayon();}
  // --- les quais : une suite de sections, séparées par des sas vides (quatre sièges, pas une affiche). Rien d'étrange : on avance. Un détail cloche : on fait demi-tour. Dans l'envers (o.inv), c'est le contraire.
  // Une section et un sas sont chacun un coude de couloir. On ne voit jamais au-delà du coude suivant : la section d'après est tirée quand on entre dans le sas, et la réponse compte quand on y entre.
  // Les bords sont repérés par leur clé, qui ne change pas quand la tuile est abordée d'un autre côté. sas : {cle, k0 (vers la section), k1 (de l'autre côté)}.
  // à l'arrivée, l'escalator nous descend. La position dépasse le bord de la tuile, sans changer de tuile : rien d'autre ne bouge pendant ce temps.
  fRoule(dt){const r=this.roule,M=this.M,k=M.k,U=M.U,a=M.a/U;r.t+=dt;let t,X,c;
    t=Math.max(-.9,3.6-ESC.v*1.25*r.t);X=-ESC.x*Math.min(1,Math.max(0,(t+.9)/1.2));c=Math.PI;if(t<=-.9){this.roule=null;this.quai.vs.push(this.passant(this.quai));}
    this.P=mul3(mul3(mul3(M.P.rot[r.e],avance(k,(a+t)*U)),droite(k,X*U)),tourne(c));this.marcheH=montee(t+.2);this.vit=this.lat=0;this.va=0;}
  entreQuai(o,reprise){const n0=reprise&&this.quai&&this.quai.o===o?Math.max(0,this.quai.n-RECUL):0;
    this.passages=new Map();if(this.sel)this.rg=(this.rg^Math.imul(this.sel,2654435761))>>>0||7;
    // la sortie d'une section est toujours du même côté quand on y entre : à droite à l'aller, à gauche au retour. Du mauvais côté, c'est une anomalie.
    const p=this.M.p,tour=this.nom==='retour'||this.nom==='sousA'?1:p-1,c=this.ici,eb=(p-tour)%p;
    const q=this.quai={n:n0,N:o.n,o,tour,cle:c.cle,kb:this.cleBord(c,eb),premier:true,sec:{an:null,v:'voyageur',ref:0},vus:[],vs:[],suite:0,dans:null,nx:{}};q.A=this.sasVers(c,eb,p-tour);q.A.fl={k:q.A.k1,av:true,i:tour===1?1:0};this.ouvre(q,c);
    // on arrive par l'escalator, au bout du troisième bras ; dès qu'on s'en éloigne et qu'on ne le voit plus, il n'a jamais été là
    const e=3-q.eb-q.ef;q.entree={cle:c.cle,k:this.cleBord(c,e)};this.portesQuai();if(reprise)this.P=mul3(mul3(this.M.P.rot[e],avance(this.M.k,this.M.a-1.1*this.M.U)),tourne(Math.PI)),q.vs.push(this.passant(q));else{this.roule={e,t:0};this.fRoule(0);this.ev('escal',{D:4});}this.reseau=null;this.jaune=null;
    // à l'aller, l'homme-lettre est au rendez-vous une fois et une seule, dans une section tirée au hasard ; le rendez-vous survit à une capture
    if(!this.rdv||this.rdv.o!==o)this.rdv=(this.nom==='metro'||o.inv)&&o.an.includes('lettre')?{o,k:1+Math.floor(this.al()*(o.n-1)),vu:0}:null;
    if(o!==this.dernQ)this.message=null;this.dernQ=o;if(o.calme)this.dis('quaiC',7);if(o.mot)this.dis(o.mot,5);if(o.inv)o.mot?this.suite(['quaiI',7]):this.dis('quaiI',7);}      // tout l'envers suit la règle retournée, vers Demain comme vers Hier
  bordDe(c,k){for(let e=0;e<this.M.p;e++)if(this.cleBord(c,e)===k)return e;return -1;}
  sasVers(c,e,sens){const v=this.voisin(c,e),k0=this.cleBord(c,e);return {cle:v.cle,k0,k1:this.cleBord(v,(this.bordDe(v,k0)+sens)%this.M.p)};}
  ouvre(s,c){const p=this.M.p,q=this.quai;s.eb=this.bordDe(c,s.kb);s.ef=(s.eb+(s.sec.an==='cote'?p-q.tour:q.tour))%p;s.kf=this.cleBord(c,s.ef);s.B=this.sasVers(c,s.ef,q.tour);s.B.fl={k:s.kf,av:s.sec.an!=='dir',i:(s.ef-s.eb+p)%p===1?1:0};}      // fl : la plaque « direction » à l'entrée du sas ; ce qu'elle annonce, et sur quel mur
  portesQuai(){const q=this.quai,m=this.passages,sas=k=>m.set(k,'sas'),tiers=(s,g)=>{const c=this.vus_.carte.get(s.cle);if(c)for(let e=0;e<this.M.p;e++){const k=this.cleBord(c,e);if(k!==s.kb&&k!==s.kf)g?m.set(k,g):m.delete(k);}};
    m.clear();const l=this.sections();for(const s of l)[s.kb,s.kf,s.A.k1,s.B.k1].forEach(sas);for(const s of l.reverse())tiers(s,s.fin?'verte':s===q&&q.entree?'entree':null);
    for(const x of q.dans?[q[q.dans]]:[q.A,q.B])tiers({cle:x.cle,kb:x.k0,kf:x.k1},null);}      // sur les petites sphères tout se touche : le bras fermé d'un sas voisin le reste
  // les sections en place : celle où l'on est, celles déjà prêtes au bout des sas, et celle que l'on vient de quitter tant qu'on peut encore l'apercevoir
  sections(){const q=this.quai;return [...(q.dans?[q.nx[q.dans]]:[]),q,...(q.dans?[]:[q.nx.A,q.nx.B]),q.anc].filter(Boolean);}
  // ce qu'est une salle : une section (celle où l'on est, ou celle qui attend au bout du sas), un sas, ou rien
  secDe(c){return this.quai&&this.sections().find(s=>s.cle===c.cle)||null;}
  sasDe(c){const q=this.quai;if(!q||q.cle===c.cle)return null;const d=q.dans&&q[q.dans].cle===c.cle?q[q.dans]:q.A.cle===c.cle?q.A:q.B.cle===c.cle?q.B:null;if(d&&!(q.dans&&q.nx[q.dans]&&q.nx[q.dans].cle===c.cle))return d;if(this.secDe(c))return null;for(const s of this.sections())for(const x of [s.A,s.B])if(x.cle===c.cle)return x;return null;}
  // L'escalator au bout du bras e de c : d'arrivée, ou de sortie. Un bras est commun à deux salles, et sur une petite sphère on les voit toutes les deux : l'escalator n'appartient qu'à celle d'où l'on y entre.
  escalDe(c,e){const q=this.quai,t=q&&this.passages.get(this.cleBord(c,e));if(t==='entree')return !!q.entree&&q.entree.cle===c.cle;const s=t==='verte'&&this.secDe(c);return !!s&&!!s.fin;}
  versQuai(avance){const q=this.quai,c=this.ici,s=c.cle===q.cle?null:this.sasDe(c);return this.bordDe(c,s?s.k1:avance?q.kf:q.kb);}      // par quel bord sortir d'ici
  // Le voyageur fait partie du décor : il passe dans chaque section, qu'un détail y cloche ou non. S'il manquait, ce serait une anomalie.
  tireSection(n){                                                                          // une section : normale, ou avec un seul détail changé ; jamais deux fois le même avant de les avoir tous vus ; la grille sans sa feuille a quatre chances au lieu d'une
    const q=this.quai,s={an:null,v:null},R=this.rdv;if(R&&!R.vu&&n>=R.k&&q.sec.an!=='lettre'){q.suite=1;s.an=s.v='lettre';s.r=0;return s;}const veut=q.suite>=2?false:q.suite<=-2?true:this.al()<.56;q.suite=veut?Math.max(1,q.suite+1):Math.min(-1,q.suite-1);
    if(veut){const L=R?q.o.an.filter(x=>x!=='lettre'):q.o.an;let l=L.filter(x=>!q.vus.includes(x));if(!l.length){q.vus=[];l=L.slice();}const u=l.flatMap(x=>x==='avis'?[x,x,x,x]:[x]);s.an=u[Math.floor(this.al()*u.length)];q.vus.push(s.an);}
    if(['lettre','double','recul','immobile'].includes(s.an))s.v=s.an;else s.v='voyageur';s.r=Math.floor(this.al()*6);return s;}
  prepare(d,c=this.ici){                                                                              // on entre dans le sas d (A : demi-tour, B : on avance) : la section qui attend au bout
    const q=this.quai,x=q[d],demi=d==='A',calme=q.o.calme;let ok=true,n=q.n;if(calme)n=Math.max(0,n+(demi?-1:1));else if(!q.premier){ok=(q.sec.an!==null)===(demi!==!!q.o.inv);n=ok?n+1:Math.max(0,n-RECUL);}
    const T=this.voisin(c,this.bordDe(c,x.k1)),fin=n>=q.N,s={cle:T.cle,n,ok,fin,kb:x.k1,sec:calme||!ok||fin?{an:null,v:'voyageur',r:0}:this.tireSection(n),A:{cle:x.cle,k0:x.k1,k1:x.k0,fl:x.fl}};s.vus=q.vus;s.suite=q.suite;this.ouvre(s,T);if(s.sec.v==='immobile')q.vs.push(this.passant(s));return s;}
  change(){                                                                                // on entre dans la section suivante : la réponse est donnée
    const q=this.quai,s=q.nx[q.dans],av=q.sec.an,c=this.ici;if(!s.ok)this.dis(av!==null?'rateA':'rateN',5);
    q.anc={cle:q.cle,n:q.n,sec:q.sec,kb:q.kb,kf:q.kf,A:q.A,B:q.B};
    Object.assign(q,{cle:s.cle,n:s.n,sec:s.sec,kb:s.kb,A:s.A,premier:!s.ok,dans:null,nx:{},vus:s.vus,suite:s.suite,entree:null});q.vs=q.vs.filter(v=>v.sec===q.sec||this.quaiVu(v)&&(v.reste=1));      // la réponse donnée, plus personne de la section d'avant, sauf ceux qu'on a encore sous les yeux : ils s'arrêtent, et s'en vont quand on ne les voit plus
    this.ouvre(q,c);if([q.cle,q.A.cle,q.B.cle].includes(q.anc.cle))q.anc=null;this.homme=null;if(!q.o.calme)this.ev('volet',{ok:s.ok,n:q.n});
    if(q.sec.v&&q.sec.v!=='immobile')q.vs.push(this.passant(q));
    if(s.fin){q.fin=1;const e=[0,1,2].find(e=>e!==q.eb&&e!==q.ef);this.verte={a:c.a,cle:c.cle,H:this.Hde(c),p:col3(mul3(this.M.P.rot[e],avance(this.M.k,this.M.a-.9*this.M.U)),2),genre:'verte',e};this.buts=[this.verte];this.dis('quaiFin',5);}
    this.portesQuai();}
  // un passant : il vient du sas d'en face, traverse la section et s'arrête au fond du sas précédent ; on ne le retire que lorsqu'il est hors de vue. Dans l'envers, le facteur rouge arrive au contraire dans votre dos.
  passant(s,tard){const a=this.M.a/this.M.U,moi=this.quai.o.inv&&s.sec.v==='lettre',S={cle:s.cle,i:s.kf,o:s.kb},de=x=>({cle:x.cle,i:x.k1,o:x.k0}),vers=x=>({cle:x.cle,i:x.k0,o:x.k1});
    return {g:s.sec.v,sec:s.sec,cle:s.cle,moi,s:moi?.2-2*a:tard?-a-4.5:-4.5,va:s.sec.v==='immobile'?0:moi?5:2.2,ph:0,t:0,seg:moi?[de(s.A),{cle:s.cle,i:s.kb,o:s.kf},vers(s.B)]:[de(s.B),S,vers(s.A)]};}
  // l'a-t-on sous les yeux, murs compris ? Dans le métro, personne ne s'efface tant que la réponse est oui.
  // On recalcule d'abord où il est : quand le joueur vient de changer de carrefour, l'ancienne position est donnée dans l'ancien repère.
  ouQuai(v){const M=this.M,k=M.k;if(v.g==='immobile'){const x=this.vus_.carte.get(v.cle);v.m=x?mul3(x.rel,mul3(mul3(M.P.rot[this.bordDe(x,v.seg[1].i)],avance(k,1.2*M.U)),tourne(-1.9))):null;v.m2=null;}else{v.m=this.pas_(v,v.s);v.m2=v.g==='double'?this.pas_(v,v.s-1.6):null;}}
  quaiVu(v){this.ouQuai(v);return !!v.m&&(this.aEcran(v.m,99)||!!v.m2&&this.aEcran(v.m2,99));}
  pas_(v,s){const M=this.M,k=M.k,U=M.U,a=M.a/U,x=s+2*a,i=Math.floor(x/(2*a)),g=v.seg[i],c=g&&this.vus_.carte.get(g.cle);if(!c)return null;const r=x-2*a*i,f=r<a?mul3(M.P.rot[this.bordDe(c,g.i)],mul3(avance(k,(a-r)*U),tourne(Math.PI))):mul3(M.P.rot[this.bordDe(c,g.o)],avance(k,(r-a)*U));return mul3(c.rel,mul3(f,droite(k,.62*Math.min(1,Math.abs(r-a)/1.1)*U)));}
  vaQuai(dt){const q=this.quai,M=this.M,k=M.k,U=M.U,a=M.a/U,c=this.ici;
    if(q.entree&&!this.roule){const x=this.vus_.carte.get(q.entree.cle),p=x&&col3(mul3(mul3(x.rel,M.P.rot[this.bordDe(x,q.entree.k)]),avance(k,M.a)),2);if(p&&this.loin(p)>8&&Math.abs(ecart(direction(k,this.P,p)))>1.5){q.entree=null;this.portesQuai();}}
    // passer par un sas fait table rase : ceux de la section quittée s'effacent, dès qu'ils sont hors de vue. Revenu sur ses pas, on retrouve la section comme au premier regard, son anomalie comprise.
    if(c.cle===q.cle){if(q.dans){const av=q.dans==='B';q.dans=null;this.portesQuai();if(q.sec.v&&!['voyageur','immobile'].includes(q.sec.v)&&!this.homme&&!q.vs.some(v=>v.sec===q.sec))q.vs.push(this.passant(q,av));}}else if(q.dans&&!q.fin&&q.nx[q.dans].cle===c.cle)this.change();
    else{const d=q.A.cle===c.cle?'A':q.B.cle===c.cle?'B':null;if(d&&q.dans!==d){q.dans=d;if(!q.fin&&!q.nx[d]){const g=[q.vus,q.suite];q.vus=q.vus.slice();q.nx[d]=this.prepare(d);[q.vus,q.suite]=g;}this.portesQuai();}}
    const ici=c.cle===q.cle,s=q.sec;
    if(q.dans){
      q.vs=q.vs.filter(v=>v.sec!==q.sec||v.g==='immobile'||this.quaiVu(v));}      // celui qui nous poursuit, lui, nous suit dans le coude, jusqu'à la section d'après
    // la section qui suit un sas est tirée dès qu'on ne peut rien voir de ce côté : on est dans un autre bras, ou on lui tourne le dos. Sa lumière et ses affiches sont donc là avant le regard.
    if(ici&&!q.fin){let n=0;const mil=this.loin(col3(c.rel,2));for(const d of ['A','B']){const k=d==='A'?q.kb:q.kf,b=col3(mul3(c.rel,mul3(M.P.rot[this.bordDe(c,k)],avance(M.k,M.a))),2),l=this.loin(b),cache=mil>3.2&&l>a+1||Math.abs(ecart(direction(M.k,this.P,b)))-Math.atan2(M.s/U,l)>1;
      if(d==='A'&&q.anc&&cache){q.anc=null;n=1;}
      if((cache||l<6.4)&&!q.nx[d]&&!(d==='A'&&q.anc)){const v=this.voisin(c,this.bordDe(c,k)),T=this.voisin(v,this.bordDe(v,q[d].k1)).cle,o=q.nx[d==='A'?'B':'A'];if(![q.cle,q.A.cle,q.B.cle,o&&o.cle].includes(T)){const g=[q.vus,q.suite];q.vus=q.vus.slice();q.nx[d]=this.prepare(d,v);[q.vus,q.suite]=g;n=1;}}}
      if(n)this.portesQuai();}
    if(ici){q.eb=this.bordDe(c,q.kb);q.ef=this.bordDe(c,q.kf);s.t=(s.t||0)+dt;}
    q.vs=q.vs.filter(v=>{
      if(v.g==='immobile'){this.ouQuai(v);return !v.reste||this.quaiVu(v);}
      const bout=(v.seg.length-1)*2*a-1.3;if(v.reste||v.s>=bout)v.va=0;else{v.s+=v.va*dt;if(v.s>(v.moi?-1:-.5))v.va=1.35;v.ph+=v.va*dt*2.6;}      // au bout de son chemin, il s'arrête
      this.ouQuai(v);if(!v.m)return false;
      v.d=this.loin(col3(v.m,2));const pp=Math.floor(v.ph/Math.PI+.5);if(pp!==v.pp){v.pp=pp;if(v.d<17)this.ev('pasV',{d:v.d,a:direction(k,this.P,col3(v.m,2))});}
      if(ici&&v.g==='lettre'&&v.cle===q.cle&&!this.homme&&!q.fin&&(v.s>(v.moi?.9:1.6)&&v.d<(v.moi?16:11)||v.s>.3&&this.aEcran(v.m,30))){const h=this.homme=this.etre(c,'homme',mul3(inv3(k,c.rel),v.m));if(v.moi)h.rouge=1;else h.valise=1;if(this.rdv)this.rdv.vu=1;h.att=0;h.et='fixe';h.t=v.moi?.4:.2;h.ph=v.ph;this.situe(h);this.dis(v.moi?'sac':'valise',4);this.ev('vu');return false;}
      return v.va>0||this.quaiVu(v);});}
  poste(){const M=this.M,o={a:this.home.a,cle:this.cles.maison,H:I3(),j:0,c:0,p:col3(this.devant(0,0,.5),2),genre:'poste'};return o;}
  // la porte vagabonde : elle et son facteur changent de carrefour toutes les trente secondes, sans dépasser cent mètres autour du joueur.
  // Elle reste si l'on est tout près, et s'éloigne un peu moins à chaque fois.
  poseJaune(c,j=Math.floor(this.al()*this.M.p)){j=this.plein(c,j);this.buts=[this.jaune=this.porte(c,j,0,'jaune')];this.guide=this.etre(c,'facteur',mul3(this.devant(j,0,1.6),tourne(-Math.PI/2)));this.guide.attend=1;this.situe(this.guide);}
  fJaune(dt){const k=this.M.k,b=this.jaune,av=this.vague,ou=()=>{const p=this.point(this.jaune);return p?{d:this.loin(p),a:direction(k,this.P,p)}:null;};this.vague=Math.max(0,av-dt);
    if(this.toc>0&&(this.toc-=dt)<=0){const o=ou();if(o)this.ev('toc',o);}
    const o=ou(),pres=o&&o.d<15;if(av>3&&this.vague<=3&&o&&!pres)this.ev('toc',o);if(this.vague>0||pres)return;
    const max=Math.max(50,100-12*this.sauts),l=[];for(const x of this.chem.values())if(x.n>0&&x.n<3&&x.c.cle!==b.cle&&x.c.cle!==this.cles.maison)for(let j=0;j<this.M.p;j++){const p=this.point(this.porte(x.c,j,0,'jaune')),d=p?this.loin(p):999;if(d>28&&d<max)l.push([x.c,j]);}
    if(!l.length){this.vague=2;return;}if(o)this.ev('claque',o);this.poseJaune(...l[Math.floor(this.al()*l.length)]);this.vague=ERRE;this.sauts++;this.toc=1.3;this.dis('jauneB',3);}
  // --- événements rares : à peu près un toutes les deux livraisons, jamais deux dans la même, jamais un humain, et rien ne les explique.
  // Dans les rues : un réverbère qui s'éteint quand on passe dessous, un téléphone qui sonne quelque part, un chat assis sous une lampe.
  // Dans les couloirs et l'appartement : le chat seulement. Toutes les lumières clignotent, on cligne des yeux, et il n'est plus là. Dans le métro, jamais : une bizarrerie y veut dire quelque chose.
  // Ils sont posés sur le chemin du joueur ; un événement passé inaperçu ne compte pas, il recommence ailleurs. Rien tant que l'homme nous cherche ou se tient tout près.
  chemin_(){const b=this.but,cl=b&&(b.etre?b.etre.a.cle:b.cle);let x=cl===undefined||cl===null?null:this.chem.get(cl);const l=[];while(x&&x.n>0){l.unshift(x.c.cle);x=this.chem.get(x.vers.cle);}return l;}
  fRare(dt){const M=this.M,o=this.o,h=this.homme,k=M.k,C=!!this.passages,danger=!!h&&!!h.c&&(h.et!=='erre'||h.vient||h.d<14);let r=this.rare;if(C?!!this.quai||M.encre||(M.habit||'').startsWith('metro'):M.style!=='ville'||this.nom==='matin'){this.rare=null;return;}
    const seul=M.jour||this.noir;                                                          // de jour ou dans le noir, il ne reste que le téléphone
    if(!this.rareG){const L=['lampe','tel','chat'].filter(g=>!(this.vuR||[]).includes(g)),l=L.length?L:['lampe','tel','chat'];this.rareG=l[Math.floor(alea(this.sel||0,this.i,76)*l.length)];if(this.rareG==='chat'&&!C&&!seul&&this.rareT>0)this.rareT=.001;}   // chacun son tour ; le chat, lui, est déjà assis là quand la livraison commence
    if(!r){if(!(this.rareT>0)||danger||!(C?['sortie','trouve','cherche','salon']:['livre','rentre','tour','station','entre','longe','lampes','immeuble','suis']).includes(o.t))return;if((this.rareT-=dt)>0)return;
      const N=this.rareN=(this.rareN||0)+1,al=n=>alea(this.sel||0,this.i,80+n+N*10),pref=this.rareG,
        g=C?'chat':seul?'tel':this.rareR>24?'tel':this.rareR>12&&pref!=='tel'?(N&1?'lampe':'chat'):pref==='chat'&&this.chat?'lampe':pref,R=this.chemin_(),nu=x=>x.n>0&&!this.decor(x.c).centre&&this.vacille(x.c)===null&&!(C&&this.buts.some(b=>b.cle===x.c.cle)),loin=x=>this.duree<.3||!(this.direct&&this.direct.has(x.c.cle))||!C&&this.loin(col3(x.c.rel,2))>44;
      let l=[...this.chem.values()].filter(x=>g==='tel'?x.n>=1&&x.n<=2:nu(x)&&(g==='lampe'?x.n<=2:x.n<=3&&loin(x)));if(g!=='tel'){const m=l.filter(x=>R.includes(x.c.cle));if(m.length)l=m;else if(R.length&&this.rareR<12)l=[];}
      if(!l.length){this.rareT=C?.4:1;this.rareR++;return;}
      const c=l[Math.floor(al(1)*l.length)].c,j=Math.floor(al(2)*M.p);r=this.rare={g,t:0,s:0,vu:0,...this.porte(c,j,0,'rare')};if(g==='chat'){r.P=mul3(M.P.rot[j],avance(k,(C?.35:.9)*M.U));r.p=col3(r.P,2);}return;}
    r.t+=dt;const p=this.point(r),d=p?this.loin(p):999,c=this.vus_.carte.get(r.cle),relais=()=>this.ev('relais',{d,a:p?direction(k,this.P,p):0}),vue=c&&this.direct&&this.direct.has(r.cle);
    const percu=()=>{if(!r.percu){r.percu=1;this.rareV++;this.ev('rare',C?'dedans':r.g);}},fin=()=>{this.rare=null;if(r.percu)this.rareT=0;else{this.rareT=C?.4:1.5;this.rareR++;}};
    if(!r.off&&!vue&&!r.percu&&r.g!=='tel'&&r.t>(C?6:12)){fin();return;}                     // personne n'est passé par là : il attend ailleurs
    if(danger&&!r.off){if(!vue||d<3.2){fin();return;}r.t-=dt;r.vu=0;}                      // poursuivi : rien ne se produit, et le chat s'en va dès qu'on ne le regarde plus
    if(d>140||r.t>90){fin();return;}
    if(r.g==='lampe'){const e=d<11;if(e!==!!r.off&&(e||d>15)&&!(danger&&e)){r.off=e;relais();if(e)percu();else fin();}}
    else if(r.g==='tel'){if(r.t>4||d<9&&r.n){fin();return;}if((r.s-=dt)<=0&&!danger&&(r.n||0)<2){r.s=2.5;r.n=(r.n||0)+1;this.ev('tel',{d,a:direction(k,this.P,p)});percu();}}   // deux coups, pas plus : ce n'est pas pour nous
    else if(r.off){const a=r.e||0,e=r.e=a+dt,x=t=>a<=t&&e>t;if(x(.34)||x(.66))relais();if(x(.95))this.ev('cille');if(e>=1.6)fin();}
    else{const regarde=vue&&Math.abs(direction(k,this.P,p))<.6&&this.degage(this.ici,col3(this.P,2),app3(inv3(k,this.ici.rel),p));if(regarde&&d<(C?16:36))r.vu+=dt;if(!C&&r.vu>.8)percu();if(!danger&&(d<(C?3.2:12)||C&&r.vu>1.3)&&(r.vu>.25||d<3.2)){r.off=1;percu();relais();}}   // il faut l'avoir vu ; il disparaît quand les yeux sont fermés
    if(this.rare)this.rare.m=c&&r.P&&!(r.off&&r.e>1.1)?mul3(this.rel(r)||I3(),r.P):null;}
  // Le chat disparaît : la lumière a trois ratés en une seconde, puis on cligne des yeux ; quand ils se rouvrent, il n'est plus là.
  // panne : 0 tout est allumé, 1 tout est éteint (dedans, toutes les lampes ; dehors, les réverbères). paupiere : 0 yeux ouverts, 1 fermés.
  panne(){const r=this.rare,e=r&&r.off&&r.g==='chat'?r.e||0:9;return e<.11||e>.34&&e<.48||e>.66&&e<.76?.85:0;}
  paupiere(){const r=this.rare,e=r&&r.off&&r.g==='chat'?r.e||0:0,l=x=>x*x*(3-2*x);return e<.95||e>1.5?0:e<1.06?(e-.95)/.11:e<1.24?1:1-l((e-1.24)/.26);}
  // lampes en fin de vie : une sur huit dans les couloirs, une sur quinze en ville. Calmes quelques secondes, puis une salve de ratés.
  // Rend null (lampe saine), 1 (allumée) ou 0 (éteinte) ; la lumière et le grésillement lisent la même valeur.
  vacille(c){const M=this.M,C=M.style==='couloirs',Q=this.quai;if(Q){const s=this.secDe(c);if(!s||s.sec.an!=='lampe')return null;const u=this.t%2.4;return u<1.3&&alea(Math.floor(u*5),Math.floor(this.t/2.4),7)<.6?0:1;}   // dans le métro, une lampe qui grésille est une anomalie
    if((M.habit||'').startsWith('metro'))return null;      // en exploration, le métro est bien éclairé partout
    if(M.jour||this.noir||!C&&M.style!=='ville'||alea(c.cle,3)>=(C?.13:.067))return null;
    if(!C&&(c.cle===this.cles.maison||this.decor(c).centre))return null;
    const T=4.5+3*alea(c.cle,4),p=this.t/T+alea(c.cle,5),s=Math.floor(p),u=(p-s)*T;return u<.9+1.7*alea(s,c.cle,6)&&alea(Math.floor(u*5),s,c.cle%9973)<.55?0:1;}
  grille(){let b=null;for(const c of this.vus_){if(this.vacille(c)===null)continue;const p=col3(c.rel,2),d=this.loin(p);if(d<(b?b.d:16))b={d,a:direction(this.M.k,this.P,p),on:this.vacille(c),mur:c!==this.ici&&!(this.direct&&this.direct.has(c.cle)),cle:c.cle};}return b;}
  Hde(c){return mul3(inv3(this.M.k,c.rel),this.H);}
  tire(n,[a,b],vide,sauf){const l=[...this.chem.values()].filter(x=>x.n>=a&&x.n<=b&&x.n>0&&!(vide&&this.obst(x.c))&&!(sauf&&sauf.has(x.c.cle))).map(x=>x.c),o=[];while(o.length<n&&l.length){let m=null,mm=-1;for(let i=0;i<4;i++){const c=l[Math.floor(this.al()*l.length)],d=o.length?Math.round(1e6*Math.min(...o.map(x=>dist(this.M.k,col3(x.rel,2),col3(c.rel,2))))):this.al();if(d>mm){mm=d;m=c;}}o.push(m);l.splice(l.indexOf(m),1);}return o;}
  // Sans flèche, une adresse doit se lire sur le plan : deux rues de noms différents et l'une des deux passe près de la Poste (sauf quand un itinéraire y mène).
  lisibles(n,[a,b],sauf){const p=this.M.p,l=[...this.chem.values()].filter(x=>x.n>0&&x.n>=a&&x.n<=b).map(x=>x.c),nom=c=>[...Array(p).keys()].map(e=>this.nomRue(c.a,e)),N=new Set(),voit=r=>{for(const x of this.chem.values())if(x.n<=r)nom(x.c).forEach(s=>N.add(s));};
    const bon=(c,r)=>{const m=nom(c);return m.every((s,e)=>s!==m[(e+1)%p])&&(!r||m.every((s,e)=>N.has(s)||N.has(m[(e+1)%p])));};
    for(const r of this.o.iti?[0]:[1,2,0]){voit(r);const mal=l.filter(c=>!bon(c,r)).map(c=>c.cle);if(l.length-mal.length>=n)return new Set([...(sauf||[]),...mal]);}return sauf;}
  tireBalcons(n,d,sauf){if(this.sansFleche())sauf=this.lisibles(n,d,sauf);return this.tire(n,d,0,sauf).map(c=>this.porte(c,Math.floor(this.al()*this.M.p),Math.floor(this.al()*2),'boite'));}
  labyrinthe(){                                                                            // un réseau de couloirs autour de l'entrée, tiré de nouveau à chaque partie ; toutes les salles sont à moins de 100 m à pied
    if(this.sel)this.rg=(this.rg^Math.imul(this.sel,2654435761))>>>0||7;
    const M=this.M,m=this.passages=new Map(),l=[this.ici],pied=this.pied=new Map([[this.ici.cle,0]]),mx=M.salles?4:Math.floor(100/(2*M.a*M.R)),N=M.salles?M.salles+Math.floor(this.al()*3):22+Math.floor(this.al()*5);let g=0;
    this.vides=new Set();this.impasses=this.coins=this.indice=null;const na=M.habit?0:this.i===4?2:3;
    while(l.length<N&&g++<2500){const c=l[Math.floor(Math.pow(this.al(),.55)*l.length)],n=pied.get(c.cle);if(n>=mx)continue;const e=Math.floor(this.al()*M.p),v=this.voisin(c,e);if(pied.has(v.cle))continue;pied.set(v.cle,n+1);l.push(v);m.set(this.cleBord(c,e),'libre');}
    for(let i=0;i<na;i++)this.creuse(l,pied,m,mx);
    for(const c of l)for(let e=0;e<M.p;e++){const v=this.voisin(c,e),k=this.cleBord(c,e);if(m.has(k))continue;if(pied.has(v.cle)){const r=this.al();m.set(k,M.salles?(r<.3?'libre':'close'):r<.42?'libre':r<.72?'tache':'close');}}
    if(!M.salles)this.perce(l,pied,m,mx);
    this.salles=l;this.reseau=new Map(l.map(c=>[c.cle,c.vois.filter((v,e)=>v&&m.get(this.cleBord(c,e))==='libre').map(v=>v.cle)]));
    const f=[l[0].cle];pied.clear();pied.set(f[0],0);for(const k of f)for(const v of this.reseau.get(k))if(!pied.has(v)){pied.set(v,pied.get(k)+1);f.push(v);}      // distances à pied, raccourcis compris
    const but=Math.min(mx-1,Math.round(65/(2*M.a*M.R))),ch=l.slice(1).sort((a,b)=>Math.abs(pied.get(a.cle)-but)-Math.abs(pied.get(b.cle)-but));if(this.vides.size)this.meuble(l,ch,m);let fait=false;for(const c of ch){for(let e=0;e<M.p&&!fait;e++){const k=this.cleBord(c,e);if(!m.has(k)){m.set(k,'verte');fait=true;const r=mul3(M.P.rot[e],avance(M.k,M.a-.9*M.U));this.verte={a:c.a,cle:c.cle,H:this.Hde(c),p:col3(r,2),genre:'verte',e};}}if(fait)break;}
    this.chem=this.plan(this.ici);}
  // Les atriums servent de repères : cinq coins, une plante ou un fauteuil dans chacun, et jamais le même compte dans deux atriums d'un labyrinthe. La porte verte s'ouvre à côté de l'un d'eux ; l'indice dit lequel (indice).
  // coins : pâté -> (carrefour -> 0, 1 : un fauteuil, tourné d'un côté ou de l'autre ; 2 : une plante)
  meuble(l,ch,m){const M=this.M,P=M.P,js=[...Array(M.p).keys()],A=new Map();this.coins=new Map();for(const c of l)for(const j of js){const b=P.cleBloc(c.a,j);if(this.vides.has(b))A.set(b,[...(A.get(b)||[]),c]);}
    const bat=t=>{for(let i=t.length-1;i>0;i--){const q=Math.floor(this.al()*(i+1));[t[i],t[q]]=[t[q],t[i]];}return t;},N=bat([1,2,3,4]),n=new Map();
    for(const [b,C] of A){const x=N.pop();n.set(b,x);const t=bat(C.map((c,i)=>i<x?2:Math.floor(this.al()*2)));this.coins.set(b,new Map(C.map((c,i)=>[c.cle,t[i]])));}
    const libre=c=>js.some(e=>!m.has(this.cleBord(c,e))),L=bat([...A].filter(([b,C])=>C.some(libre)));if(!L.length)return;const [b,C]=L[0],w=c=>this.pied.get(c.cle)??0;
    this.indice={b,plantes:n.get(b),fauteuils:C.length-n.get(b)};ch.unshift(...C.filter(libre).sort((x,y)=>w(y)-w(x)));}
  // Presque aucun cul-de-sac sans issue (on en garde trois au plus, loin les uns des autres : IMPASSES) : une salle qui n'a qu'une ouverture reçoit un mur de papier. S'il n'y a rien derrière, on y ajoute les salles qui manquent pour faire le tour d'un bloc et rejoindre le reste :
  // on déchire le papier, on ressort ailleurs, et celui qui vous poursuit doit faire le détour.
  perce(l,pied,m,mx){const M=this.M,P=M.P,js=[...Array(M.p).keys()],par=new Map(l.map(c=>[c.cle,c])),
      large=k0=>{const d=new Map([[k0,0]]),f=[k0];for(const k of f){const c=par.get(k);if(c)for(const e of js)if(m.get(this.cleBord(c,e))==='libre'){const v=this.voisin(c,e).cle;if(!d.has(v)){d.set(v,d.get(k)+1);f.push(v);}}}return d;};
    const I=this.impasses=new Set(),cand=l.filter(c=>pied.get(c.cle)>1&&js.filter(e=>m.get(this.cleBord(c,e))==='libre').length===1&&!js.some(e=>m.get(this.cleBord(c,e))==='tache')).map(c=>[this.al(),c]).sort((a,b)=>a[0]-b[0]);
    for(const [,c] of cand){if(I.size>=3)break;const d=large(c.cle);if([...I].every(k=>(d.get(k)??99)>=5&&dist(M.k,col3(c.rel,2),col3(par.get(k).rel,2))>3*M.a))I.add(c.cle);}
    for(let i=0;i<l.length;i++){const c=l[i];if(I.has(c.cle))continue;const t=js.map(e=>m.get(this.cleBord(c,e)));if(t.filter(x=>x==='libre').length!==1||t.includes('tache'))continue;
      const pr=js.filter(e=>t[e]==='close'&&pied.has(this.voisin(c,e).cle));if(pr.length){m.set(this.cleBord(c,pr[Math.floor(this.al()*pr.length)]),'tache');continue;}
      let best=null;for(const j of js){if(this.vides.has(P.cleBloc(c.a,j)))continue;const T=[c],B=[],b=P.cleBloc(c.a,j);let x=c,e=(j+1)%M.p;for(let q=0;q<M.q;q++){const k=this.cleBord(x,e),v=this.voisin(x,e);B.push(k);if(q<M.q-1)T.push(v);const eb=this.bordDe(v,k),jj=js.find(z=>P.cleBloc(v.a,z)===b);e=eb===jj?(jj+1)%M.p:jj;x=v;}
        if(x.cle!==c.cle)continue;const neuf=T.filter(v=>!pied.has(v.cle)).length,n=Math.max(...T.map((v,q)=>pied.get(v.cle)??0)),a=neuf+this.al()*.5+3*Math.max(0,n+neuf/2-mx+1);if(neuf<M.q-1&&(!best||a<best.a))best={a,T,B};}
      if(!best)continue;const {T,B}=best;for(let q=0;q<T.length;q++)if(!pied.has(T[q].cle)){pied.set(T[q].cle,(pied.get(T[(q||1)-1].cle)??0)+1);l.push(T[q]);}
      // le mur de papier est celui de la salle ; le reste du tour est ouvert
      B.forEach((k,q)=>{const bout=q===0||q===B.length-1;if(m.get(k)==='libre'||m.get(k)==='tache')return;m.set(k,bout?'tache':m.has(k)?'tache':'libre');});}
    for(const c of l)for(const e of js){const k=this.cleBord(c,e);if(pied.has(this.voisin(c,e).cle)&&!m.has(k))m.set(k,'close');}}
  // creuser un atrium : un bloc dont on ouvre les cinq côtés ; ses cinq carrefours se rejoignent tous. On essaie tous les blocs et l'on garde l'un de ceux qui rapprochent le plus l'ensemble des salles d'un atrium :
  // ils se répartissent ainsi dans tout le labyrinthe. Jamais au départ, ni à deux salles d'un autre atrium, sauf faute de place.
  creuse(l,pied,m,mx){const M=this.M,P=M.P,js=[...Array(M.p).keys()],vus=new Set(),C=[],par=new Map(l.map(c=>[c.cle,c])),
      large=S=>{const d=new Map(S.map(k=>[k,0])),f=[...S];for(const k of f){const c=par.get(k);if(c)for(const e of js)if(m.get(this.cleBord(c,e))==='libre'){const v=this.voisin(c,e).cle;if(!d.has(v)){d.set(v,d.get(k)+1);f.push(v);}}}return d;};
    const deja=[];for(const c of l)if(js.some(j=>this.vides.has(P.cleBloc(c.a,j))))deja.push(c.cle);const dA=deja.length?large(deja):null;
    for(const c of l)for(const j of js){const b=P.cleBloc(c.a,j);if(vus.has(b))continue;vus.add(b);const T=[c],B=[];let x=c,e=(j+1)%M.p;
      for(let i=0;i<M.q;i++){const k=this.cleBord(x,e),v=this.voisin(x,e);B.push(k);if(i<M.q-1)T.push(v);const eb=this.bordDe(v,k),jj=js.find(q=>P.cleBloc(v.a,q)===b);e=eb===jj?(jj+1)%M.p:jj;x=v;}
      const la=T.filter(v=>pied.has(v.cle)),n=Math.min(...la.map(v=>pied.get(v.cle)));if(x.cle!==c.cle||n<1||n>mx-2||T.some(v=>js.some(q=>this.vides.has(P.cleBloc(v.a,q))))||dA&&la.some(v=>dA.get(v.cle)<2))continue;const gene=(n<2?1.6:1)*(dA&&la.some(v=>dA.get(v.cle)<3)?2.5:1);
      const d=large(la.map(v=>v.cle));let s=0;for(const c of l){const t=Math.min(d.get(c.cle)??9,dA?dA.get(c.cle)??9:9);s+=t*t;}C.push({b,T,B,s:s*gene*(1+.25*this.al())});}
    if(!C.length)return false;const {b,T,B}=C.reduce((a,b)=>b.s<a.s?b:a);this.vides.add(b);let i0=T.findIndex(v=>pied.has(v.cle));
    for(let q=0;q<M.q;q++){const i=(i0+q)%M.q,v=T[i];if(pied.has(v.cle))continue;const g=pied.get(T[(i+M.q-1)%M.q].cle)??mx,h=pied.get(T[(i+1)%M.q].cle)??mx;pied.set(v.cle,Math.min(g,h)+1);l.push(v);}
    for(const k of B)m.set(k,'libre');return true;}
  // prochain carrefour vers un but, par les couloirs ouverts, et nombre de carrefours restants
  prochain(cle,sauf){if(cle===this.ici.cle)return {c:this.ici,n:0};const vu=new Map([[cle,0]]),l=[cle];if(sauf)vu.set(sauf,99);for(const k of l)for(const v of this.reseau.get(k)||[])if(!vu.has(v)){vu.set(v,vu.get(k)+1);if(v===this.ici.cle)return {c:this.vus_.carte.get(k),n:vu.get(v)};l.push(v);}return null;}
  fonds(n,pres,sauf){                                                                           // n salles au hasard dans le labyrinthe, à deux couloirs au moins du départ et si possible les unes des autres
    const w=this.pied,o=[],l=this.salles.filter(c=>w.get(c.cle)>=2&&c.cle!==this.verte.cle&&!(this.impasses&&this.impasses.has(c.cle))&&!(sauf&&sauf.has(c.cle))&&!(pres&&(c.loin||w.get(c.cle)<3))),ec=(a,b)=>{const d=new Map([[a.cle,0]]),f=[a.cle];for(const k of f)for(const v of this.reseau.get(k))if(!d.has(v)){d.set(v,d.get(k)+1);f.push(v);}return d.get(b.cle);};
    while(o.length<n&&l.length){let i=Math.floor(this.al()*l.length);for(let t=0;t<12&&o.some(x=>ec(x,l[i])<3);t++)i=Math.floor(this.al()*l.length);o.push(l.splice(i,1)[0]);}return o;}
  placePage(){const L=this.longe,i=L.pages;if(i>=L.coins.length)return;let c={a:this.home.a};let a=this.home.a,H=I3(),e=0;const P=this.M.P;for(let n=0;n<L.coins[i];n++){a=P.va(a,e);H=mul3(P.pasInv[e],H);e=P.p-1;}this.buts=[{a,cle:P.cle(a),H,p:[0,0,1],genre:'page'}];}
  gagne(){this.fini='gagne';this.ev('gagne');}
  // --- capture --------------------------------------------------------------------------------
  attrape(){
    if(this.vol&&!['pied','pose'].includes(this.vol.et))return;      // il court, dessous
    const c=!!this.passages,o=this.o;this.ev('pris');this.mort++;this.fondu=1.6;
    if(o.rouge||o.inv){this.raison=this.fige?this.vol&&this.vide_?'placeG':'placeP':'place';this.fige=0;this.fini='rate';this.ev('rate');return;}                 // dans l'envers, il ne veut pas d'une lettre : il veut rentrer
    if(this.vies==='joker'&&this.jokers<=0){this.raison='vide';this.fini='rate';this.ev('rate');return;}if(this.vies==='joker')this.jokers--;
    if(this.trouvees&&!this.trouvees.length&&(o.t==='trouve'||o.t==='sortie')&&!this.sansPiege){this.raison='piege';this.fini='rate';this.ev('rate');return;}   // rien à lui donner : on reste dans les couloirs, comme le facteur d'avant
                   // une lettre de rechange remplace celle qu'il a prise ; sans rechange, la nuit est perdue
    if(this.quai){this.ramene_();const o=this.o,r=this.rg;this.entreQuai(o,1);this.rg=r;this.homme=null;this.absent=0;this.dis('prisQ',5);return;}
    if(c){if(this.trouvees&&this.trouvees.length&&(o.t==='trouve'||o.t==='sortie')){const pr=this.trouvees.pop();this.dis(this.tables?'prisT':'prisC',5);if(o.t==='sortie'){this.etape=this.N.o.findIndex(x=>x.t==='trouve');this.o=this.N.o[this.etape];this.buts=[];}this.ramene_();if(this.tables){const l=this.tables.filter(b=>!this.buts.some(x=>x.table===b)),m=l.filter(b=>b!==pr.table),t=m.length?m:l;this.buts.push(this.surTable(t[Math.floor(this.al()*t.length)]));}else{const c=this.fonds(1,0,new Set([pr,...this.trouvees,...this.buts].map(x=>x.cle)))[0];this.buts.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'lettre'});}this.poches--;}   // celle qu'il a prise est perdue ; une autre attend ailleurs
      else if(o.t==='cherche'||o.ramene){this.dis('prisF',5);this.ramene_();this.etape=this.N.o.findIndex(x=>x.t==='cherche');this.o=this.N.o[this.etape];const s=this.fonds(1,1)[0];this.guide=this.etre(s,'facteur');this.guide.attend=1;this.situe(this.guide);this.buts=[{etre:this.guide,genre:'facteur'}];}
      else this.dis('reveil',5);
      this.ramene_();}
    else{let b=this.buts.indexOf(this.but);if(b<0||this.but.genre!=='boite')b=this.buts.findIndex(b=>b.genre==='boite');if(b>=0){const sauf=new Set(this.buts.map(x=>x.cle));this.ramene_();const n=this.tireBalcons(1,o.d,sauf)[0]||this.tireBalcons(1,o.d)[0];this.buts[b]=n;this.dis('pris',5);}else if(o.t==='lampes'){this.ramene_();const l=[...this.allumes].pop();if(l!==undefined){this.allumes.delete(l);const c=this.tire(1,o.d,1,new Set([l,...this.allumes,...this.buts.map(x=>x.cle)]))[0];this.buts.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'lampe'});}this.dis(l!==undefined?'prisL':this.M.gare?'prisRM':'prisR',5);}else{this.dis(this.vies==='joker'?'fouille':this.M.gare?'prisRM':'prisR',5);this.ramene_();}}
    if(c){this.homme=null;this.absent=9+Math.min(3,this.mort-1)*5;}else{this.poseHomme(4);if(this.homme)this.homme.att=9+Math.min(5,this.mort-1)*4;}}
  releve(){                                                                                // « Réessayer », dans l'envers : la poursuite reprend, les lettres livrées le restent
    this.fini=null;this.raison='';this.message=null;this.fondu=1;this.course=1;this.ess=false;if(this.o.t==='deplie'&&this.vol){this.auCentre();this.nouveauPlan();return;}this.ramene_();if(this.quai&&this.passages){const r=this.rg;this.entreQuai(this.o,1);this.rg=r;this.homme=null;return;}this.poseHomme(4);if(this.o.t==='deplie'||this.vol&&this.vol.fin)this.nouveauPlan();if(this.homme)this.homme.att=9+Math.min(9,1.5*this.mort);}      // chaque essai lui laisse un peu plus d'avance, et le facteur rouge court un peu moins vite
  // --- une image de jeu -----------------------------------------------------------------------
  // Carte ouverte, tout s'arrête, sauf l'heure quand on joue contre elle : la porte jaune continue de changer de place, et le chrono du défi de tourner. On lit vite, ou l'on perd sa place.
  compte(dt){if(this.fini||this.roule||this.sors)return;if(this.i==='defi')this.duree+=dt;if(this.delai){this.delai-=dt;if(this.delai<=0){this.fini='rate';this.ev('rate');return;}}
    if(this.o&&this.o.t==='entre'&&this.jaune){this.fJaune(dt);const b=this.jaune;b.pt=this.point(b);b.d=b.pt?this.loin(b.pt):999;this.but=b;}}
  // ce qui se dit, et pour combien de temps
  passeDits(dt){if(this.message&&(this.message.t-=dt)<=0)this.message=null;if(!this.message&&this.file&&this.file.length)this.dis(...this.file.shift());}
  vis(E,dt){
    this.t+=dt;if(this.sombre&&this.fini)this.fondu=1;else if(this.fondu>0)this.fondu=Math.max(0,this.fondu-dt*1.1);else if(!this.sors)this.sombre=0;this.passeDits(dt);if(this.fini)return;this.duree+=dt;if(this.pliage){this.fPliage(dt,E.action);return;}if(this.sors){this.sors+=dt;this.fondu=Math.min(1,this.sors/1.3);if(this.sors>2){this.sors=0;this.suivant();}return;}if(this.roule&&!this.quai)this.roule=null;      // la sortie du métro : fondu au noir sur le bruit de l'escalator
    if(this.roule){this.V=this.visibles(false);this.fRoule(dt);return;}
    if(this.leve>0){if(E.leve||this.pliage)this.leve=0;else{this.leve-=dt;const b=this.leve>1.2?.5:0;this.regard+=(b-this.regard)*Math.min(1,dt*2.6);}}      // lever les yeux vers l'homme, puis rendre la main
    if(this.fige||this.enCombo())E={...E,avant:0,cote:0,court:0};if(this.vol)E=this.fVol(E,dt);this.bouge(E,dt);if(this.nacelle)this.ecarteN();{const h=this.hauteur(this.ici,col3(this.P,2));this.marcheH=(this.marcheH||0)+(h-(this.marcheH||0))*Math.min(1,dt*14);}this.V=this.visibles(this.ballon>.05||this.sansMur);this.nomR=this.vol&&(this.vol.et==='vide'||this.vol.et==='tempete'&&this.vol.tt>4)?'':this.rueIci();if(this.i==='libre')return;
    if(this.delai){this.delai-=dt;if(this.delai<=0){this.fini='rate';this.ev('rate');return;}}
    this.vaTrajet();if(this.quai)this.vaQuai(dt);this.hommeVit(dt);if(this.fini)return;const o=this.o,M=this.M,k=M.k,A=E.action;this.invite=null;const p=col3(this.P,2);
    let best=null,bd=1e9;for(const b of this.buts){if(b.etre){if(!this.situe(b.etre)){b.d=999;b.r=null;continue;}b.pt=col3(b.etre.m,2);}else b.pt=this.point(b);b.d=b.pt?this.loin(b.pt):999;if(b.d<bd){bd=b.d;best=b;}}const av=this.but;if(av&&av!==best&&this.buts.includes(av)&&av.genre===(best&&best.genre)&&bd>6&&av.d<bd+4){best=av;bd=av.d;}this.but=best;      // la flèche ne change de lettre que pour une nettement plus proche
    this.fEgare(dt);
    const agit=(c,f)=>{this.invite=c;if(A)f();};
    if(this.homme&&this.homme.vient){const h=this.homme;if(h.c&&h.d<3.6&&this.voit(h,9)&&this.aEcran(h.m,9))agit('aTendre',()=>{h.offert=1;h.vient=0;this.ev('tendu');this.homme.att=99;this.message=null;this.remise=3.4;});else if(h.c&&h.d<6&&this.voit(h,9)&&!this.aEcran(h.m,9)){if(!this.message||A)this.dis('regarde',3);}else if(A&&h.d<30)this.dis('pasvu',3);}
    if(this.remise>0&&(this.remise-=dt)<=0){this.remise=0;this.suivant();return;}      // le temps qu'il lise
    if(o.t==='tour')this.fTour(p);
    if(o.t==='longe')this.fLonge(best,bd,agit);
    if(o.t==='vol'){this.fVolB(best,bd,dt,agit);if(this.o!==o)return;}
    if(o.t==='entre'){this.fJaune(dt);if(best!==this.jaune)best=null;}
    if(o.t==='rencontre')this.fRencontre(dt,agit);
    this.fRare(dt);
    if(o.t==='plie'&&!(this.vol&&this.vol.tt<12))agit('aPlier',()=>{this.pliage=1e-3;this.plVite=0;this.ev('papier');this.dis('pli1',PLIAGE.ferme);});
    if(this.enPlan())this.fDeplie(E,dt,agit);if(this.fini||this.pliage)return;
    if(this.attend){const g=this.attend;if(!this.situe(g)||o.t==='tour'&&g.d<9||o.t!=='tour'&&o.t!=='dernier'&&o.t!=='deplie')this.attend=null;}   // de près, il n'y a plus personne
    if(best&&o.t!=='longe'){const g=best.genre;
      if(g==='boite'&&bd<2.6)agit('aGlisser',()=>{this.buts.splice(this.buts.indexOf(best),1);this.poches++;this.oteRepere();this.ev('livre');this.dis('livree',2.5);if(!this.buts.length)this.suivant();});
      if(g==='metro'&&bd<3.3)agit('aDescendre',()=>{const n=this.N.o[this.etape+1];if(n&&n.t==='quai'){this.ev('porte');this.suivant();}else this.escalator();});      // vers les quais, on descend pour de bon ; ailleurs, le trajet tient dans un fondu au noir
      if(g==='immeuble'&&bd<2.6)agit('aMonter',()=>{this.ev('porte');this.suivant();});
      if(g==='table'&&bd<1.9)agit('aPoser',()=>{this.posee=1;this.ev('livre');this.suivant();});
      if(g==='destin'&&bd<3)agit('aRecevoir',()=>{this.ev('livre');this.suivant();});
      if(g==='passeur'){if(bd<7&&!this.guide.dit){this.guide.dit=1;this.dis('dialV',6);}if(bd<2.8)agit('aRecevoirP',()=>{this.ev('livre');this.suivant();});}
      if(g==='poste'&&bd<3.2)agit('aPointer',()=>this.suivant());
      if(g==='lampe'&&bd<5.6)agit('aAllumer',()=>{this.allumes.add(best.cle);this.buts.splice(this.buts.indexOf(best),1);this.oteRepere();this.ev('lampe');if(!this.buts.length){this.rallume=this.t;this.suivant();this.dis('rallume',5);}});
      if(g==='lettre'&&bd<1.7){this.buts.splice(this.buts.indexOf(best),1);if(this.passages)this.trouvees.push(best);this.poches++;this.ev('livre');if(!this.buts.length)this.suivant();}
      if(g==='verte'&&this.quai){const s=()=>this.escalator();if(bd<.75)s();else if(bd<2.4)agit('aSortir',s);}
      else if(g==='verte'&&bd<1.9)agit('aSortir',()=>this.suivant());
      if(g==='facteur'&&bd<2.4)agit('aParler',()=>{this.guide.attend=0;this.dis('dial3',6);this.ev('livre');this.suivant();});
      if(g==='jaune'&&bd<2.6&&(o.t!=='suis'||this.chat.arrive))agit('aEntrer',()=>{this.ev('porte');this.suivant();});}
    if(o.t==='station'&&!this.invite&&this.buts.some(b=>b.genre==='metro')&&this.metroIci(o.arret&&M.gare?M.P.cleBloc(this.home.a,this.metros[0].j):null))agit('aDescendre',()=>{const n=this.N.o[this.etape+1];if(n&&n.t==='quai'){this.ev('porte');this.suivant();}else this.escalator();});      // n'importe quelle bouche convient
    if(this.M!==M)return;                                                                   // on vient de changer de monde
    if(this.passages&&!this.papierDit)for(let e=0;e<M.p;e++)if(this.passages.get(this.cleBord(this.ici,e))==='tache'&&asinK(k,forme(M.bords[e],p))*M.R>-1.2){this.papierDit=1;this.dis('papier',5);}
    this.fGuides(dt);}
  lanterneEnVue(){                                                                         // la lanterne rouge (ou la bouche de métro) est-elle à l'écran : assez proche, dans le champ, sans mur devant ?
    const M=this.M,c=this.vus_.carte.get(this.cles.maison);if(!c)return false;const F=M.gare&&this.metros[0].F,m=F?mul3(this.rel(this.metros[0]),F):M.gare?c.rel:mul3(mul3(c.rel,M.P.rot[M.P.calage(this.home.a,c.a)]),this.devant(0,0,1.5)),p=col3(m,2),d=this.loin(p);
    return d<(M.gare?4:3)||d<(F?27:20)&&Math.abs(direction(M.k,this.P,p))<.5&&this.ligneDroite({c,m});}
  fTour(p){const T_=this.tour,M=this.M,P=M.P,c=this.ici.a;let dans=-1;for(let j=0;j<M.p;j++)if(P.cleBloc(c,j)===T_.b)dans=j;
    if(dans<0){if(!T_.faux){T_.faux=true;this.dis('faux',4);}return;}
    if(T_.faux){T_.faux=false;this.message=null;}
    if(T_.c!==this.ici.cle){T_.c=this.ici.cle;if(!T_.vus)T_.vus=[this.ici.cle];const i=T_.vus.indexOf(this.ici.cle);if(i<0)T_.vus.push(this.ici.cle);
      const n=T_.vus.length-1,q=M.q,nom=T.nb[this.langue][n];
      if(i<0){this.ev('coin',n);if(this.nom==='envers'&&n===2)this.dis('coinn',4,nom);else if(n===1)this.dis('coin1',4);else if(this.nom==='ville'&&n===4)this.dis('manque',6);else if(this.nom==='six'&&n===5)this.dis('plusE',5);else if(n===(this.nom==='ville'||this.nom==='six'?3:q-1))this.dis('presque',5,nom);else this.dis('coinn',4,nom);}
      if(i===0&&T_.vus.length>=q)T_.boucle=1;}
    if(T_.boucle&&!T_.fait&&this.lanterneEnVue()){{const q=M.q;this.ev('coin',q);this.dis(this.nom==='envers'?'troisE':M.gare?'revenuM':'revenu',4);T_.fait=1;if(this.N.o.length===1){this.buts=[this.poste()];this.o={t:'rentre',fleche:1};this.fleche=1;}else this.suivant();}}}
  // le numéro de chaque coin du pâté sans fin, compté depuis le départ en tournant toujours à droite
  rangs(n){const P=this.M.P,m=new Map();let a=this.home.a,e=0;for(let i=0;i<=n;i++){m.set(P.cle(a),i);a=P.va(a,e);e=P.p-1;}return m;}
  // la porte jaune est restée en arrière : autour de ce pâté, continuer n'y ramène jamais. On prévient dès le coin suivant, puis tous les trois coins, ou au bout d'un moment
  depasse(L){const n=L.rang.get(this.ici.cle),n0=L.coins[L.coins.length-1];if(n===undefined)return;if(n===n0){if(L.loin){L.loin=0;if(L.tu){L.tu=0;this.apres=1;}}return;}
    if(!L.loin){L.loin=1;L.dit=null;if(this.apres>0){this.apres=0;L.tu=1;}}L.muet=(L.muet||0)-PAS;if(this.message&&L.dit!==null)return;
    if(L.dit===null||n!==L.dit&&Math.abs(n-L.dit)>=3||L.muet<=0){this.dis(T[n<n0?'recule':L.dit===null?'depasse':'depasse2'][this.langue].replace('%n',n).replace('%m',n0),6);L.dit=n;L.muet=30;}}
  fLonge(b,bd,agit){const L=this.longe,M=this.M,P=M.P;let ok=false;for(let j=0;j<M.p;j++)if(P.cleBloc(this.ici.a,j)===L.b)ok=true;if(!ok){if(!L.faux){L.faux=1;this.dis('faux2',4);}}else L.faux=0;
    if(b&&b.genre==='page'&&bd<3.2)agit('aPrendre',()=>{this.ev('livre');this.dis('p'+L.pages,8);L.pages++;this.poches++;if(L.pages<L.coins.length)this.placePage();else{const j=[...Array(M.p).keys()].find(j=>P.cleBloc(b.a,j)===L.b);this.buts=[{...b,genre:'passage',j,c:0,p:col3(this.devant(j,0,.6),2)}];const n=L.coins[4];L.rue=Math.round(2*n*M.a*M.R);L.trav=Math.round(dist(M.k,[0,0,1],col3(b.H,2))*M.R);this.apres=8;L.rang=this.rangs(n+60);}});
    if(b&&b.genre==='passage'){this.depasse(L);if(this.apres>0){this.apres-=PAS;if(this.apres<=0)this.dis(T.passage[this.langue].replace('%a',L.trav).replace('%b',L.rue),7);}if(bd<2.8)agit('aPassage',()=>{this.ev('porte');this.suivant();});}}
  // --- la fin, comme sur la console : le plan se plie en cube puis se referme en globe ; de l'autre côté, le facteur chasse et l'homme attend
  // Le dépliage du plan : six symboles, un par carré. On les voit une seule fois, au début, pendant que le facteur vous fixe ; ensuite, il court. On les refait de mémoire, immobile, quand on veut : tout de suite, ou après l'avoir semé.
  // Une seule faute, et le plan se déchire : on ne peut plus bouger, et il arrive. Rester sans rien faire replie le plan, sans que cela compte.
  // Signes : 0 haut, 1 droite, 2 bas, 3 gauche, 4 agir au clavier et au doigt ; à la manette (faces : son genre), 5 croix, 6 rond, 7 carré, 8 L1. La combinaison est tirée pour l'appareil qu'on a en main ; si on en change, on en voit une autre au moment de déplier.
  // depli : l la suite, f l'appareil, av le temps avant qu'elle apparaisse, vu ce qu'il reste de temps pour la lire, i le rang attendu (-1 : plan plié), t le temps sans rien faire, rouge l'instant d'une faute
  nouveauPlan(){const l=[],f=this.faces||'',b=f?5:0,m=f?4:5,vu=5+Math.min(3,this.mort);while(l.length<6){const x=b+Math.floor(this.al()*m),k=l.length;if(k>1&&l[k-1]===x&&l[k-2]===x)continue;l.push(x);}this.plis=this.fige=0;this.depli={l,f,vu,tot:vu,i:-1,t:0,rouge:0};this.dis('plan0',vu);}
  enPlan(){return !!this.depli&&!!this.o&&this.o.t==='deplie'&&!this.pliage&&!this.fini;}
  enCombo(){return this.enPlan()&&this.depli.i>=0;}
  replie(){this.depli.i=-1;this.plis=0;}
  frappe(x){const q=this.depli;if((x>4)!==!!q.f)return false;q.t=0;
    if(x!==q.l[q.i]){q.rouge=1.6;q.rate=q.i;this.replie();this.fige=1e-3;this.ev('faux');this.dis(this.vol?'volZ5':'planR',9);return true;}
    this.plis=++q.i;this.ev('papier');if(q.i<q.l.length)return false;this.homme=null;this.message=null;this.dis('pli4',4);this.plSens=-1;this.pliage=PLIAGE.fin-.01;this.ev('vient');return true;}
  fDeplie(E,dt,agit){const q=this.depli;q.rouge=Math.max(0,q.rouge-dt);
    if(this.fige&&this.vol&&this.vol.et!=='pose')return;      // le ballon tombe encore
    if(this.fige){this.fige+=dt;let h=this.homme;if(!h||!h.c){if(!h||this.fige>3)this.poseHomme(1);h=this.homme;if(h)h.rouge=1;}if(h&&h.c){h.att=h.repos=h.halte=0;h.et='suit';}if(this.fige>14)this.attrape();return;}      // il vient, d'où qu'il soit
    if(q.av>0){if((q.av-=dt)<=0)this.dis('plan0',q.vu);return;}if(q.vu>0){q.vu-=dt;return;}
    if(q.i<0){agit('aDeplier',()=>{if(!!q.f!==!!this.faces){this.nouveauPlan();return;}q.i=q.t=0;this.ev('papier');});return;}
    q.t+=dt;for(const x of E.combo||[])if(this.frappe(x))return;if(q.t>4){this.replie();this.ev('papier');}}
  fPliage(dt,A){const a=this.pliage;
    if(this.plSens<0&&a<=.6){const v=this.plVerso||0;this.plVerso=v+dt*(A||this.plVite?2.6:1);if(A)this.plVite=5;if(v<.35&&this.plVerso>=.35){this.ev('papier');this.dis('pli5',3.4);}if(this.plVerso>=4.2){this.plVerso=this.pliage=this.plVite=0;this.plSens=1;this.suivant();}return;}      // la feuille est à plat : elle se retourne, et le second côté apparaît
    if(this.plSens<0){this.pliage=Math.max(.6,a-dt*(A||this.plVite?4:1.35));if(A)this.plVite=5;for(const t of [PLIAGE.globe,PLIAGE.plie+1.1,PLIAGE.plie])if(a>=t&&this.pliage<t)this.ev('papier');return;}   // à l'envers : le globe redevient un cube, puis une croix, à plat
    if(A&&a>1)this.plVite=5;this.pliage=Math.min(PLIAGE.fin,a+dt*(this.plVite||1));for(const [t,e] of [[PLIAGE.plie,'papier'],[PLIAGE.plie+1.1,'papier'],[PLIAGE.ferme,'vient']])if(a<t&&this.pliage>=t)this.ev(e);
    if(a<PLIAGE.ferme&&this.pliage>=PLIAGE.ferme)this.dis('pli2',PLIAGE.globe-PLIAGE.ferme);if(a<PLIAGE.globe&&this.pliage>=PLIAGE.globe)this.dis('pli3',4);if(this.pliage>=PLIAGE.fin){this.pliage=this.plVite=0;this.suivant();}}
  // l'homme, au carrefour opposé : sur la sphère, au plus loin, il paraît immense
  guette(){let c=null,d=-1;for(const x of this.vus_){const e=dist(1,col3(this.P,2),col3(x.rel,2));if(e>d&&x.cle!==this.cles.maison){d=e;c=x;}}this.attend=this.etre(c,'homme',avance(this.M.k,.4*this.M.U));this.situe(this.attend);this.leve=5;}
  // sur la sphère : de combien tourner pour regarder le long de la rue i, où que l'on soit dans sa largeur (viser son milieu ferait regarder de côté en y arrivant)
  capRue(i){const F=mul3(inv3(1,this.M.P.rot[i]),this.P),G=mul3(avance(1,-Math.atan2(-F[5],F[8])),F),R=mul3(droite(1,-Math.atan2(G[2],G[8])),G);return Math.atan2(-R[3],R[0]);}
  fRencontre(dt,agit){const D=this.double,M=this.M;if(!D)return;
    if(D.et==='miroir'){let a=0,md=9;for(let i=0;i<M.p;i++){const t=ecart(this.capRue(i));if(Math.abs(t)<md){md=Math.abs(t);a=t;}}
      D.m=mul3(mul3(this.P,tourne(a)),mul3(avance(1,Math.PI-9*M.U),tourne(Math.PI)));D.ph=this.mv/2;D.va=this.va;D.vu+=dt;if(D.vu>9&&!D.d1){D.d1=1;this.dis('memepas',5);}if(D.vu>17&&!D.d2){D.d2=1;this.dis('fuir',6);}
      if(D.vu>17&&Math.floor(D.vu/22)>(D.r||0)){D.r=Math.floor(D.vu/22);this.dis('fuir',6);}
      D.arret=this.va<.15?D.arret+dt:0;if(D.vu>12&&D.arret>3.5){D.et='tourne';D.t=1.5;D.va=0;this.message=null;}}
    else if(D.et==='tourne'){if((D.t-=dt)<=0){D.et='vient';this.dis('ilvient',4);this.ev('vient');const p=col3(D.m,2);let c=null,md=9;for(const x of this.vus_){const d=dist(1,p,col3(x.rel,2));if(d<md){md=d;c=x;}}this.guide=this.etre(c,'double',norme(1,mul3(inv3(1,c.rel),D.m)));this.guide.va=0;this.situe(this.guide);}}
    else{const g=this.guide;if(this.situe(g)&&g.d<16){                                      // de près, il n'a plus rien d'un collègue : la chasse commence, dans l'autre sens
        this.guide=this.double=null;this.suivant();const h=this.homme=this.etre(g.c,'homme',g.P);h.rouge=1;h.et='fixe';h.t=2.4;this.situe(h);this.dis('cloche',3);this.suite(['livrez3',4],['droit',6]);this.ev('vu');}}}
  fGuides(dt){if(!this.o)return;const g=this.guide,c=this.chat,M=this.M;
    if(g){const la=this.situe(g);if(la&&g.genre==='double'){if(g.d>2){this.marche(g,4.6,this.chem,dt,g.d<11&&(g.c===this.ici||this.ligneDroite(g))?app3(inv3(M.k,g.c.rel),col3(this.P,2)):g.c===this.ici?col3(this.P,2):null);}else g.va=0;}
      else if(g.attend){g.va=0;if(la){const d=direction(M.k,g.P,app3(inv3(M.k,g.c.rel),col3(this.P,2)));if(g.d<14)g.P=mul3(g.P,tourne(Math.max(-2*dt,Math.min(2*dt,d))));if(g.d<9&&!g.dit&&this.o.t==='entre'){g.dit=1;this.dis(this.N.o.some(o=>o.t==='trouve')?'dial2':'dial1',6);}}}
      else if(la){if(g.d>2.1)this.marche(g,Math.min(5.6,2.2+g.d*.5),this.chem,dt,g.c===this.ici||(g.d<9&&this.ligneDroite(g))?app3(inv3(M.k,g.c.rel),col3(this.P,2)):null);else g.va=0;}
      else if(this.o.ramene){const x=[...this.chem.values()].find(x=>x.n===2);if(x){g.a=x.c.a;g.P=I3();this.situe(g);}}
      if(g.c){g.m=mul3(g.c.rel,g.P);g.d=this.loin(col3(g.m,2));}}
    if(c&&this.o.t==='suis')this.chatVit(c,dt);}
  // --- le chat noir ---------------------------------------------------------------------------
  // Il guide comme un vrai chat : il file au galop, s'arrête au coin de la rue, s'assoit et se retourne, repart quand on le rejoint. Devant la porte jaune,
  // il saute sur le banc, miaule, tourne une fois sur lui-même, se couche et s'endort.
  devantBanc(c,n){const j=this.jaune,q=this.decor(c).coins,b=this.M.P.cleBloc(j.a,j.j);let i=(j.j+this.M.P.calage(j.a,c.a))%this.M.p;if(q[i].b!==b)i=Math.max(0,q.findIndex(x=>x.b===b));return this.devant(i,0,n,this.D.etal(q[i].s,.9));}
  crie(c){c.cri=0;this.ev('miaou',{d:c.d,a:direction(this.M.k,this.P,col3(c.m||c.c.rel,2))});}
  chatVit(c,dt){const M=this.M,k=M.k,U=M.U;c.T=(c.T||0)+dt;c.cri=(c.cri??9)+dt;c.va=0;if(c.et==='erre')c.et='assis';const etat=e=>{c.et=e;c.T=0;};
    if(!this.situe(c)){const x=[...this.chem.values()].find(x=>x.n===2);if(x){c.a=x.c.a;c.P=I3();this.situe(c);c.plan=c.planC=null;etat('assis');c.v=0;}return;}
    const pj=this.vus_.carte.get(this.jaune.cle);if(!pj||pj.loin)return;
    if(c.et==='banc'){                                                                     // tout le reste se passe sur place, réglé par l'horloge c.T
      const t=c.T,s=Math.max(0,Math.min(1,(t-.5)/.48));c.a=pj.a;c.c=pj;c.P=mul3(this.devantBanc(pj,1.42+(.74-1.42)*s),tourne(-Math.PI/2));c.y=.43*s+1.1*s*(1-s);if(t>2.6&&!c.arrive){c.arrive=1;this.crie(c);this.dis('chatF',5);}}
    else{if(c.planC!==this.ici.cle){c.planC=this.ici.cle;c.plan=this.plan(pj);}
      const A=col3(this.devantBanc(pj,1.42),2),la=c.c===pj,r=la?dist(k,col3(c.P,2),A)*M.R:99,pas=Math.hypot(this.vit,this.lat);
      if(r<.12){c.v=0;if(c.et!=='pied')etat('pied');else if(c.T>.35&&c.d<9)etat('banc');}
      else if(c.et==='pied')etat('va');
      if(c.et==='assis'&&(c.d<6.5&&c.T>.45||c.d<3.5||la&&c.d<16))etat('va');
      if(c.et==='va'){const n=c.plan.get(c.c.cle),dc=dist(k,col3(c.P,2),[0,0,1])*M.R;let but=Math.min(8.6,Math.max(5.2,pas+1.7));
        const coin=!la&&n&&n.e>=0&&dc<(this.obst(c.c)?4.2:2.6)&&c.coin!==c.c.cle&&Math.abs(ecart(direction(k,c.P,col3(mul3(M.P.rot[n.e],avance(k,M.a)),2))))>.6;
        if(la)but=Math.min(but,.7+1.5*r);else if(coin&&c.d>5||c.d>12)but=0;else if(c.d>10)but=2.4;
        c.v=(c.v||0)+Math.max(-11*dt,Math.min(9*dt,but-(c.v||0)));
        if(!but&&c.v<.35){c.v=0;if(coin)c.coin=c.c.cle;etat('assis');}
        else{c.va=0;this.marche(c,Math.max(.4,c.v),c.plan,dt,la?A:null);c.fo=((c.fo||0)+c.va*dt/(c.va>3?1.5+.12*c.va:c.va>1.5?.85:.5))%64;}}
      if((c.et==='assis'||c.et==='pied')&&c.d>8){c.att=(c.att||0)+dt;if(c.att>7){c.att=0;this.dis('chatA',3);this.crie(c);}}}
    if(c.c){c.m=mul3(c.c.rel,c.P);c.d=this.loin(col3(c.m,2));}}
  // l'image du chat : [nom, numéro d'image, vue imposée (sinon d'après sa marche)]
  chatImage(c){const t=c.T||0,cri=c.cri??9,L=this.t%5.3,pose=()=>cri<.8?['miaule',cri<.12?0:cri<.6?1:2]:L>4.6&&L<5?['cligne',L<4.7?0:L<4.88?1:2]:['assis',Math.min(7,Math.floor((this.t%3.4)*5))];
    if(c.et==='banc'){if(t<1.18)return ['saut',t<.5?0:t<.62?1:t<.94?2:3];if(t<1.75)return ['tour',t<1.45?1:2,t*2];if(t<6.4)return pose();
      if(t<8.6){const i=Math.floor((t-6.4)/.55);return ['tour',(3+i)%4,t*2];}if(t<12)return ['couche',t<9.6?0:t<10.6?1:t<11?2:t<11.3?1:3];return ['dort',Math.floor((t-12)/3.3*8)&7];}
    if(!(c.va>.12))return pose();const f=Math.floor((c.fo||0)*8)&7;return [c.va>3?'galop':c.va>1.5?'trot':'pas',f];}

  // La flèche : à la première livraison de l'histoire seulement (sansFleche), ni dans les tournées sans fin, ni dans les défis. Ailleurs, on se guide avec la carte et des indications, et elle ne revient jamais ;
  // ni la lettre ni l'immeuble n'apparaissent sur la carte, même si l'on reste perdu : seul un halo bleu, au bord du plan, dit de quel côté est la rue tant qu'elle n'y est pas écrite (Carte.halo). La porte jaune non plus : à chaque déplacement, elle s'installe un peu plus près.
  // Sur le chemin du retour, quand la lune est dans le ciel, il n'y a jamais de flèche : elle se tient au-dessus de la Poste. Si l'on se perd, il y a la carte : la Poste y est toujours marquée.
  sousLune(){const M=this.M,o=this.o;return !!o&&o.t==='rentre'&&!this.passages&&M.k<=0&&M.style!=='couloirs'&&!M.neige&&!M.pluie&&!M.jour;}
  fEgare(dt){const b=this.but,lune=this.sousLune();if(this.o.t==='vol'){this.guidee=1;return;}if(this.passages&&this.nom==='couloirs')this.fPiste(dt);if(this.sansGuide()){this.guidee=0;if(this.o.t==='cherche')this.fVoix(dt);else this.fAir(dt);return;}const sans=this.sansFleche();if(this.passages||!sans&&!this.o.libre&&!lune){this.guidee=sans?0:1;return;}
    const cle=this.etape+'|'+this.buts.length,x=b&&this.chem.get(b.etre?b.etre.a.cle:b.cle),n=x?x.n:99;if(cle!==this.egC){this.egC=cle;this.egN=n;this.egT=0;}this.guidee=0;
    if(n<this.egN){this.egN=n;this.egT=0;}else this.egT+=dt;}
  // L'appartement : un seul salon, des bureaux et des chambres. Le chemin de l'entrée au salon, puis du salon à l'escalier de service, se dit en pièces (« une chambre, puis un bureau »).
  // On essaie les salons possibles et toutes les distributions, et l'on garde l'une de celles où, à chaque pas, une seule ouverture mène à la pièce annoncée.
  distribue(l,tous){const S=this.salles.map(c=>c.cle),n=S.length,ix=new Map(S.map((k,i)=>[k,i])),V=S.map(k=>(this.reseau.get(k)||[]).map(v=>ix.get(v))),va=(a,b)=>{const p=new Map([[a,-1]]),f=[a];for(const x of f)for(const y of V[x])if(!p.has(y)){p.set(y,x);f.push(y);}const r=[];for(let x=b;x!==undefined&&x!==-1;x=p.get(x))r.unshift(x);return r;};
    let best=null;for(const c of [...l,...tous.filter(c=>!l.includes(c))]){if(best&&best.e<8&&!l.includes(c))break;const t=ix.get(c.cle),r1=va(0,t),r2=va(t,ix.get(this.verte.cle)),pas=[];if(best&&(r1.length<3||r2.length<3))continue;for(const r of [r1,r2])for(let i=0;i<r.length-1;i++)if(r[i+1]!==t)for(const o of V[r[i]])if(o!==r[i+1]&&o!==r[i-1]&&o!==t)pas.push([r[i+1],o]);
      for(let q=0;q<600;q++){const m=Math.floor(this.al()*(1<<n)),d=(a)=>m>>a&1;let f=0;for(const [a,b] of pas)if(d(a)===d(b))f++;const u=[...r1.slice(1,-1),...r2.slice(1)].map(d),e=f*10+(u.every(x=>x===u[0])?2:0)+6*Math.max(0,r2.length-5)+this.al();if(!best||e<best.e)best={e,f,c,t,m,r1,r2};}}
    const T=S.map((k,i)=>i===best.t?0:1+(best.m>>i&1));this.typeP=new Map(S.map((k,i)=>[k,T[i]]));this.flou=best.f;this.route1=best.r1.slice(1,-1).map(i=>T[i]);this.route2=best.r2.slice(1).map(i=>T[i]);return best.c;}
  enfilade(r){const L=this.langue,m=L?['','a study','a bedroom']:['','un bureau','une chambre'],l=r.map(t=>m[t]);return l.length<2?l[0]||'':l.slice(0,-1).join(', ')+(L?', then ':', puis ')+l[l.length-1];}
  // une lettre sur la table basse d'un atrium ; pour y aller, on passe par sa salle la plus proche de l'entrée
  surTable(b){const P=this.M.P,w=c=>this.pied.get(c.cle)??99,C=this.salles.filter(c=>this.coins.get(b).has(c.cle)).sort((x,y)=>w(x)-w(y)),c=C[0],j=[...Array(this.M.p).keys()].find(j=>P.cleBloc(c.a,j)===b);return {a:c.a,cle:c.cle,H:this.Hde(c),p:app3(P.rot[j],this.M.V0),genre:'lettre',table:b};}
  // Dans les couloirs, après PERDU secondes sans atteindre l'objectif du moment (une lettre, le vieux facteur, la porte verte), une lueur bleue au bord de l'écran dit par où passer : elle vise la salle suivante du chemin vers le plus proche,
  // et s'éteint quand on y est. Une lettre trouvée, une étape finie, et le compte repart de zéro. Aucun mot ne l'explique : au joueur de comprendre.
  fPiste(dt){let x=null;for(const b of this.buts){const y=this.prochain(b.etre?(b.etre.c||b.etre.a).cle:b.cle);if(y&&(!x||y.n<x.n))x=y;}const n=x?x.n:0,cle=this.etape+'|'+this.buts.length;if(cle!==this.perduC){this.perduC=cle;this.perdu=0;}
    const M=this.M,W=mul3(inv3(M.k,this.H),this.P),q=this.piste||(this.piste={z:0}),on=(this.perdu+=dt)>PERDU&&!!x&&n>0;if(on){const z=direction(M.k,this.P,col3(x.c.rel,2));q.a=q.z>0&&q.W?glisse(M.k,q.W,W,q.a,z,dt):z;}
    else if(q.z>0&&q.W)q.a=glisse(M.k,q.W,W,q.a,q.a,dt);q.W=W;q.z=Math.max(0,Math.min(1,q.z+(on?dt:-dt)/1.2));}
  // La porte verte se cherche à l'indice, sans flèche. Quand on tourne en rond (SEUL secondes sans s'en rapprocher d'une salle), un courant d'air dit de quel côté elle est.
  sansGuide(){if(this.nom==='appart'&&!!this.typeP&&(this.o.t==='salon'||this.o.t==='sortie'))return true;return !!this.indice&&!this.quai&&(this.o.t==='sortie'||this.o.t==='trouve'&&!!this.tables||this.o.t==='cherche')&&this.nom==='couloirs';}
  indiceDit(){const i=this.indice,L=this.langue,n=(x,a)=>(L?['','one','two','three','four'][x]:['',a?'une':'un','deux','trois','quatre'][x]);return L?`${n(i.plantes)} plant${i.plantes>1?'s':''}, ${n(i.fauteuils)} armchair${i.fauteuils>1?'s':''}`:`${n(i.plantes,1)} plante${i.plantes>1?'s':''}, ${n(i.fauteuils)} fauteuil${i.fauteuils>1?'s':''}`;}
  // le vieux facteur, lui, nous entend marcher : il dit si l'on approche ou si l'on s'éloigne, en nombre de salles. Immobile, on ne fait pas de bruit, et il se tait.
  fVoix(dt){const g=this.guide;if(!g||!g.attend)return;const cle=this.etape+'o'+g.a;let v=this.ouie;if(!v||v.cle!==cle)v=this.ouie={cle,n:null,t:0,pas:0,muet:3};
    const x=this.prochain(this.M.P.cle(g.a));if(!x)return;v.muet-=dt;if(Math.abs(this.vit)+Math.abs(this.lat)>.4){v.t+=dt;v.pas+=dt;}if(v.muet>0||v.t<1.2||this.message)return;
    const dit=(m,d=4)=>{this.dis(m,d);v.n=x.n;v.t=0;v.pas=0;v.muet=d+1.5;this.ev('voix',{d:Math.min(13,1.5+2.2*x.n),a:x.n?direction(this.M.k,this.P,col3(x.c.rel,2)):0});};
    if(v.n===null)dit(x.n<=2?'voix'+Math.max(1,x.n):'voix0',5);else if(x.n<v.n)dit(x.n<=3?'voix'+Math.max(1,x.n):'voixP');else if(x.n>v.n)dit('voixL');else if(v.pas>25&&x.n>1)dit('voixT',5);}
  fAir(dt){const T=this.o.t==='trouve';const S=this.o.t==='salon';let x=null;for(const b of T?this.buts:[S?this.table:this.verte]){const y=this.prochain(b.cle);if(y&&(!x||y.n<x.n))x=y;}const n=x?x.n:0,cle=this.etape+'v'+(T?this.buts.length:'');if(cle!==this.egC){this.egC=cle;this.egN=n;this.egT=0;}if(n<this.egN){this.egN=n;this.egT=0;return;}if(!x||!n)return;
    if((this.egT+=dt)>SEUL&&!this.message&&!(this.piste&&this.piste.z>0)){this.egT=SEUL-25;const a=ecart(direction(this.M.k,this.P,col3(x.c.rel,2)));this.dis((T?'pap':S?'pen':'air')+'FDBG'[(Math.round(a/(Math.PI/2))+4)%4],5);}}
  // direction à suivre vers le but, pour la flèche
  cap(){const b=this.but;if(!b||!b.pt)return null;if(this.passages&&this.reseau&&b.d>4){const x=this.prochain(b.cle||b.etre.a.cle);if(x&&x.n)return {a:direction(this.M.k,this.P,col3(x.c.rel,2)),d:Math.round((2*x.n)*this.M.a*this.M.R)};}return {a:direction(this.M.k,this.P,b.pt),d:b.d};}
}
