// ---------------------------------------------------------------------------------------------
// L'aéropostale : trois sacs à lâcher depuis un ballon à gaz. On le dirige comme on marche, avec un peu d'inertie ; deux flèches le font monter et descendre.
// À la hauteur h au-dessus d'un plan de courbure k, un pas de longueur d en avance un de d/C(h) sur le sol, avec C = cosh(h/R), 1 ou cos(h/R) : plus haut, on avance moins dans la ville hyperbolique, plus dans la ville sphérique.
// ---------------------------------------------------------------------------------------------
const VOL={tempete:17,v:6.5,sacs:6,monte:[5.6,2.3],descend:[3,5],max:[45,25],g:9,rayon:6.5};      // durée de la tempête (s) ; vitesse (m/s) ; puis, à vide et avec ses six sacs : montée, descente (m/s) et plafond (m) ; chute des sacs, et distance à la balise qui suffit (m)
Object.assign(Jeu.prototype,{
  // le square vide, le plus proche de la Poste : c'est là que le ballon est amarré ; il y en a un dans toute ville qui a des squares
  squareVide(){if(this.sqV!==undefined)return this.sqV;this.sqV=null;const M=this.M,P=M.P,l=P.autour(this.home.a,M.k>0?9:3.6,240).slice().sort((a,b)=>a.n-b.n||(a.cle<b.cle?-1:1));for(const c of l)for(let j=0;j<M.p;j++){const b=P.cleBloc(c.a,j);if(!this.sqB.has(b)&&this.carre(c.a,j))return this.sqV={b,a:c.a,cle:c.cle,H:inv3(M.k,c.rel),j,p:app3(P.rot[j],M.V0),n:c.n};}return null;},
  amarre(){const k=this.M.k,s=this.squareVide();let F;if(s){const V=s.p;F=vise(k,V,[0,0,1]);return {a:s.a,cle:s.cle,H:s.H,p:V,F,genre:'nacelle'};}return {a:this.home.a,cle:this.cles.maison,H:I3(),p:[0,0,1],F:I3(),genre:'nacelle'};},
  prepareVol(o){const plein=o.fin?3:VOL.sacs;this.vol={fin:o.fin,plein,tg:0,tt:0,et:'pied',h:0,vh:0,x:0,y:0,n:o.n,sacs:plein,sable:0,chute:[],poses:[]};this.cibles=[];for(const c of this.tire(o.n,o.d,1))this.cibles.push({a:c.a,cle:c.cle,H:this.Hde(c),p:[0,0,1],genre:'balise'});this.nacelle=this.amarre();this.buts=[{...this.nacelle}];
    if(!o.fin){this.dis('volA',7);return;}
    // le dernier vol : l'homme vient de donner la combinaison ; on la lit une fois, il faudra la refaire tout en haut
    this.ev('lettre');this.nouveauPlan();this.poseHomme(3);if(this.homme){this.homme.rouge=1;this.homme.att=this.depli.vu+9;}},
  enLecture(){const q=this.depli,o=this.o;return !!q&&!!o&&o.t==='vol'&&!!o.fin&&!this.fini&&(q.vu>0||q.av>0);},
  pasVol(h){return 1/Math.max(.2,Ck(this.M.k,h*this.M.U));},
  // la tuile qui contient un point, et le point dans cette tuile
  tuileDe(p){const k=this.M.k;for(const c of [this.ici,...this.vus_]){if(c.d>3&&c!==this.ici&&k<0)break;const q=app3(inv3(k,c.rel),p);if(this.M.bords.every(b=>forme(b,q)<1e-9))return [c,q];}return null;},
  // le ballon est d'autant plus lourd qu'il lui reste de sacs
  poids([vide,plein]){return vide+(plein-vide)*this.vol.sacs/VOL.sacs;},
  // hauteur du toit au-dessus d'un point ; 0 si c'est une rue ou un square
  toitDe(t,marge=0){if(!t)return 0;const [c,q]=t,M=this.M,e=marge*M.U;for(let j=0;j<M.p;j++){if(this.vide(c,j))continue;const [a,b]=M.murs[j];if(forme(a,q)>e&&forme(b,q)>e)return this.decor(c).coins[j].e*HE+MZ+2.35;}return 0;},
  fVol(E,dt){const v=this.vol,M=this.M,k=M.k,U=M.U;if(!v||v.et==='pied')return E;if(v.et==='vide'||v.et==='tempete')return this.fTempete(E,dt);if(v.et!=='air')return this.fFinale(E,dt);
    const X0=this.poids(VOL.max);let c=E.haut>0?this.poids(VOL.monte):E.haut<0?-this.poids(VOL.descend):0;if(v.h>X0-4)c=Math.min(c,(X0-v.h)*.9);if(k>0)c=Math.min(c,(Math.PI*.4*M.R-v.h)*.9);v.elan=(v.elan||0)*Math.exp(-dt*.9);v.vh+=(c+v.elan-v.vh)*Math.min(1,dt*2.6);
    v.sable+=((c>.5?1:0)-v.sable)*Math.min(1,dt*9);if(E.haut&&(v.h>.1||E.haut>0)&&(v.son=(v.son||0)-dt)<=0){v.son=E.haut>0?.32:.45;this.ev(E.haut>0?'lest':'soupape');}
    let h=v.h+v.vh*dt;const q={P:this.P,c:this.ici,joueur:1};
    // l'élan est gardé dans le repère du ciel : tourner la tête ne fait pas tourner le ballon
    {const n=Math.hypot(E.avant||0,E.cote||0),g=n>1?1/n:1,sol=h<.05&&!v.sur,X=sol?0:(E.cote||0)*g*VOL.v,Y=sol?0:(E.avant||0)*g*VOL.v,C=Math.cos(this.cielA),S=Math.sin(this.cielA),f=Math.min(1,dt*(sol?6:1.5));v.x+=(X*C+Y*S-v.x)*f;v.y+=(Y*C-X*S-v.y)*f;
      const w=Math.hypot(v.x,v.y);if(w>1e-3){const a=Math.atan2(v.x,v.y)-this.cielA;q.P=mul3(mul3(mul3(q.P,tourne(a)),avance(k,w*dt*this.pasVol(h)*U)),tourne(-a));}}
    const z=this.toitDe([this.ici,col3(q.P,2)]);
    if(z&&h<z){if(v.sur||h>z-1.2){v.sur=1;h=Math.min(z,Math.max(h,v.h+4*dt));if(v.vh<0)v.vh=0;}else{this.pousse(q,1.1,1);v.sur=0;}}else v.sur=z&&h<z+.05?1:0;
    if(!v.sur&&h<13&&!z){this.pousse(q,1.1,1);if(h<5&&this.M.PL)this.poteau(q);}
    if(h<=0){h=0;v.vh=Math.max(0,v.vh);}v.h=h;this.P=q.P;this.ballon=h;this.vit=this.lat=0;return {...E,avant:0,cote:0,court:0};},
  // Le dernier sac arrivé, le vent se lève et emporte le ballon. Vue de la hauteur h, la ville infinie tient dans un disque de demi-angle atan(1/sinh(h/R)) : elle rétrécit exponentiellement vite, jusqu'à n'être plus qu'un point.
  // Ensuite, l'espace vide : la nacelle, et rien autour.
  fTempete(E,dt){const v=this.vol,M=this.M,k=M.k,T=VOL.tempete;v.tt+=dt;this.vit=this.lat=0;const Z={...E,avant:0,cote:0,court:0,haut:0};if(v.et==='vide'){this.ballon=v.h;return Z;}
    const x=Math.min(1,v.tt/T),q={P:this.P,c:this.ici,joueur:1},a=.6+v.tt*.35-this.cielA;if(v.sacs&&v.tt>2.5+(6-v.sacs)*.35){v.sacs--;this.ev('sacLache');}v.vh+=(2+11*x*x-v.vh)*Math.min(1,dt*.8);v.h+=v.vh*dt;v.sable*=.9;
    q.P=mul3(mul3(mul3(q.P,tourne(a)),avance(k,4*dt*this.pasVol(v.h)*M.U)),tourne(-a));this.P=q.P;this.ballon=v.h;
    if((v.son=(v.son||0)-dt)<=0){v.son=.9;this.ev('tempete',x);}
    if(x>.8)this.fondu=Math.max(this.fondu||0,(x-.8)*5);if(v.tt>=T){this.sombre=1;this.fondu=1;this.ev('silence');this.suivant();}
    // le regard est tiré vers le bas, et la nacelle tourne ; on peut encore résister un peu
    return {...Z,tourne:(E.tourne||0)*.6+.32*x*dt,leve:(E.leve||0)*.6+(-1.25-this.regard)*dt*.7*Math.min(1,v.tt/3)};},
  entreVide(){this.vol={et:'vide',tt:0,h:90,vh:0,x:0,y:0,sacs:0,sable:0,chute:[],poses:[]};this.cibles=[];this.ballon=90;this.regard=0;this.ev('silence');this.dis('vide1',5);this.suite(['vide2',5],['planM',8]);},
  // La fin, sur la sphère. L'espace au-dessus des rues est une boule dont le bord est la ville : à la hauteur πR/2 on est à son centre, et tous les points de la ville sont à la même distance.
  // Le ballon y monte tout seul une fois vide, puis perd son gaz : on a ce temps-là pour déplier le plan. Une faute, ou plus de gaz, et il retombe dans la rue.
  centreVol(){return Math.PI*.5*this.M.R;},
  auCentre(){const v=this.vol,h=this.centreVol();Object.assign(v,{et:'gaz',h,vh:0,tg:0,tt:0,x:0,y:0,sacs:0,duree:26+4*Math.min(4,this.mort)});this.ballon=h;this.homme=null;this.absent=1e9;this.fige=0;this.vide_=0;},
  fFinale(E,dt){const v=this.vol,M=this.M,k=M.k,U=M.U,H=this.centreVol(),Z={...E,avant:0,cote:0,court:0,haut:0};v.tt+=dt;this.vit=this.lat=0;let c=0;
    const siffle=()=>{if((v.son=(v.son||0)-dt)<=0){v.son=.45;this.ev('soupape');}};
    if(v.et==='centre'){c=Math.min(3.4,(H-v.h)*1.1+.2);if(v.h>H-.35){this.suivant();return Z;}}
    else if(v.et==='gaz'){const q=this.depli;if(!(q&&(q.vu>0||q.av>0))){v.tg+=dt;siffle();}const x=Math.min(1,v.tg/v.duree);c=(H*(1-.24*x*x)-v.h)*1.6;
      if(x>=1&&!this.fige){this.replie();this.vide_=1;this.fige=1e-3;this.ev('faux');this.dis('volZ6',6);}if(this.fige){v.et='tombe';v.tt=0;}}
    else if(v.et==='tombe'){siffle();const p=col3(this.P,2),d=dist(k,p,[0,0,1])*M.R,a=direction(k,this.P,[0,0,1]),t=this.toitDe([this.ici,p]);c=t&&v.h<t+1?0:v.h>4?-5.5:-2;
      if(d>.3){this.P=mul3(mul3(mul3(this.P,tourne(a)),avance(k,Math.min(d,6*dt*Math.min(2,this.pasVol(v.h)))*U)),tourne(-a));}
      if(v.h<=.05){v.et='pose';v.h=0;v.vh=0;this.ev('monteN');this.dis('volZ7',9);}}
    else if(v.et==='arrive'){c=-(1.1+.14*v.h);if(v.h<=.05){this.nacelle={a:this.ici.a,cle:this.ici.cle,H:this.Hde(this.ici),p:col3(this.P,2),F:mul3(this.P,tourne(-this.cielA)),genre:'nacelle'};this.P=mul3(this.P,avance(k,1.5*U));this.ballon=0;this.vol=null;this.dmax=undefined;this.ev('monteN');return Z;}
      const f=Math.min(1,v.h/45);Z.leve=(E.leve||0)+(-1.5*f*f*(3-2*f)-.02-this.regard)*dt*1.5;}
    if(v.et==='pose'){v.h=v.vh=0;this.ballon=0;return Z;}
    v.vh+=(c-v.vh)*Math.min(1,dt*2.2);v.h=Math.max(0,v.h+v.vh*dt);this.ballon=v.h;return Z;},
  // le matin : la ville se déplie, et l'on descend sur elle, droit dans son square vide, tourné vers la Poste
  arriveVol(){const s=this.amarre(),k=this.M.k;this.anc=s.a;this.H=s.H;this.rayon();const c=this.vus_.carte.get(this.cles.maison);this.P=mul3(s.F,I3());if(c)this.P=mul3(this.P,tourne(direction(k,this.P,col3(c.rel,2))));if(this.guide)this.situe(this.guide);this.debut=this.sauvePos();
    this.vol={et:'arrive',h:60,vh:-9,x:0,y:0,tt:0,tg:0,sacs:0,sable:0,chute:[],poses:[]};this.cibles=[];this.ballon=60;this.regard=-1.5;this.leve=0;},
  // un sac garde l'élan du ballon : il tombe en avant ; « tombe » le fait avancer d'un instant, « prevoit » dit où il toucherait le sol
  sacNeuf(){const v=this.vol,a=Math.atan2(v.x,v.y)-this.cielA;return {a:this.ici.a,cle:this.ici.cle,H:this.Hde(this.ici),F:mul3(this.P,tourne(a)),y:v.h+.6,vy:0,v:Math.hypot(v.x,v.y)};},
  tombe(s,dt){s.vy+=VOL.g*dt;s.y-=s.vy*dt;s.F=mul3(s.F,avance(this.M.k,s.v*dt*this.pasVol(Math.max(0,s.y))*this.M.U));},
  prevoit(){const s=this.sacNeuf();const r=mul3(this.H,inv3(this.M.k,s.H));for(let i=0;i<200&&s.y>0;i++){this.tombe(s,1/30);if(s.y<18){const t=this.toitDe(this.tuileDe(col3(mul3(r,s.F),2)));if(t>s.y){s.y=s.toit=t;break;}}}return s;},      // un toit sur le chemin l'arrête
  lacheSac(){const v=this.vol;v.chute.push(this.sacNeuf());v.sacs--;v.elan=2.2;this.ev('sacLache');},
  fVolB(best,bd,dt,agit){const v=this.vol,M=this.M,k=M.k;if(!v)return;
    if(this.enLecture()){const q=this.depli;if(q.av>0){if((q.av-=dt)<=0)this.dis('plan0',q.vu);}else if((q.vu-=dt)<=0)this.dis('volZ1',7);return;}
    if(v.et==='pied'){if(best&&best.genre==='nacelle'&&bd<2.7)agit('aMonterN',()=>{const m=this.rel(this.nacelle),a=direction(k,this.P,best.pt);this.P=mul3(mul3(mul3(this.P,tourne(a)),avance(k,dist(k,col3(this.P,2),best.pt))),tourne(-a));v.et='air';v.h=0;this.nacelle=null;this.buts=this.cibles.slice();this.ev('monteN');this.regard=0;if(v.fin)this.dis('volZ2',7);else{this.dis('volB',7);this.suite(['volC',7],['volD',7]);}});return;}
    for(const s of v.chute.slice()){this.tombe(s,dt);const r=this.rel(s),p=r&&col3(mul3(r,s.F),2),t=p&&this.toitDe(this.tuileDe(p),.8);if(r&&s.y>(t||0))continue;v.chute.splice(v.chute.indexOf(s),1);s.y=t||0;v.poses.push(s);
      let b=null,m=1e9;if(p)for(const c of this.cibles){if(c.fait)continue;const q=this.point(c),d=q?dist(k,p,q)*M.R:1e9;if(d<m){m=d;b=c;}}
      if(b&&m<VOL.rayon&&!t){b.fait=1;b.tf=this.t;this.buts=this.buts.filter(x=>x!==b);this.poches++;this.ev('livre');if(!this.buts.length&&v.fin){v.et='centre';v.tt=0;this.homme=null;this.dis('volZ3',6);}else if(!this.buts.length){v.et='tempete';v.tt=0;this.dis('volF',5);this.suite(['volG',5]);}else this.dis('volOui',4);}
      else{this.ev('sacRate');if(this.buts.length&&v.et==='air')this.dis(this.T(t?'volToit':'volNon').replace('%s',v.sacs),4);}}
    if(!v.haut&&v.h>27){v.haut=1;if(!this.message)this.dis(k<0?'volHaut':'volHautS',6);}
    if(v.et!=='air')return;
    if(!v.chute.length&&!v.sacs){this.fondu=1;const s=this.amarre();this.anc=s.a;this.H=s.H;this.P=mul3(s.F,I3());this.cielA=0;this.rayon();Object.assign(v,{h:0,vh:0,x:0,y:0,elan:0,sacs:v.plein,sur:0});this.ballon=0;this.regard=0;this.dis('volVide',6);return;}
    if(v.h>6&&v.sacs>0)agit('aLacher',()=>this.lacheSac());},
  // on ne traverse pas la nacelle posée
  ecarteN(){const n=this.nacelle;if(!n||this.passages)return;const r=this.rel(n);if(!r)return;const p=app3(r,n.p),k=this.M.k,d=this.loin(p);if(d<1.35&&d>1e-4){const a=direction(k,this.P,p);this.P=mul3(mul3(mul3(this.P,tourne(a)),avance(k,(d-1.35)*this.M.U)),tourne(-a));}}
});
