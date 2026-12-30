// ---------------------------------------------------------------------------------------------
// Les instruments de l'exploration. Leurs points sont des repères dans la tuile du joueur (J.traces),
// que Jeu.passe() transporte quand on change de carrefour.
// ---------------------------------------------------------------------------------------------
class Outils{
  constructor(J){this.J=J;this.vide();}
  vide(){this.actif=null;this.sommets=[];this.centre=null;this.droite=null;this.gyro=null;this.rc=12;this.J.dessins=[];this.J.traits=[];this.J.traces=[];}
  pose(){const o={m:this.J.P.slice()};this.J.traces.push(o);return o;}
  change(n){this.actif=this.actif===n?null:n;if(this.actif==='gyro'&&!this.gyro)this.zero();if(this.actif==='paralleles'&&!this.droite)this.rue();if(this.actif==='cercle'&&!this.centre)this.centre=this.pose();this.refait();}
  sommet(){if(this.sommets.length>=3)this.sommets=[];this.sommets.push(this.pose());}
  cercle(){this.centre=this.pose();}
  rue(){const J=this.J,k=J.M.k,ax=J.M.P.rot[J.rueE||0],p=app3(inv3(k,ax),col3(J.P,2)),t=k<0?Math.atanh(-p[1]/p[2]):k>0?Math.atan2(-p[1],p[2]):-p[1];this.droite={m:mul3(ax,avance(k,t))};J.traces.push(this.droite);}
  zero(){const J=this.J;this.gyro=this.pose();this.gyro.ciel=J.cielA;this.gyro.aire=0;this.gyro.par=J.parcouru||0;this.gyro.av=null;}
  refait(){const v=[...this.sommets,this.centre,this.droite,this.gyro,this.gyro&&this.gyro.av].filter(Boolean);this.J.traces=v;}
  ligne(pts,c,w=.16,h=.05){                                                                // ruban lumineux posé au sol
    const J=this.J,M=J.M,k=M.k,U=M.U;J.traits.push({pts,c});if(this.J.passages)h=.03;const co=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),B=this.B;B.mat(this.blanc,K_FEU,co);const pj=col3(J.P,2);
    for(let i=0;i+1<pts.length;i++){const p=pts[i],q=pts[i+1];if(!p||!q||(k<0&&dist(k,pj,p)>6.5))continue;const m=vise(k,p,q),n=vise(k,q,p),l=Math.max(w*U,Math.min(.03,(J.ballon||0)*.007*U));const a=col3(mul3(m,droite(k,-l)),2),b=col3(mul3(m,droite(k,l)),2),c1=col3(mul3(n,droite(k,-l)),2),d=col3(mul3(n,droite(k,l)),2);
      B.quad([leve(k,a,h*U),leve(k,b,h*U),leve(k,c1,h*U),leve(k,d,h*U)],hautVec(k,p,0),[[0,0],[1,0],[1,1],[0,1]]);}}
  segment(a,b,n=24){const k=this.J.M.k,o=[];for(let i=0;i<=n;i++)o.push(pointK(k,[0,1,2].map(j=>a[j]*(1-i/n)+b[j]*i/n)));if(k<0){const d=dist(k,a,b),m=vise(k,a,b);return [...Array(n+1).keys()].map(i=>col3(mul3(m,avance(k,d*i/n)),2));}return o;}
  jalon(m,c,h=2.4){const co=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));this.B.mat(this.blanc,K_FEU,co);this.D.tour(this.B,m,5,0,h,.05,.05,undefined);this.D.tour(this.B,m,4,h,h+.3,.2,.02,undefined);this.D.tour(this.B,m,4,h-.3,h,.02,.2,undefined);}
  // calcule tracés et mesures ; renvoie le texte (HTML avec $...$)
  met(blanc,D,fr){
    const J=this.J,M=J.M,k=M.k,R=M.R,U=M.U,vi=s=>fr?s.replace('.','{,}'):s,m1=x=>vi(x>=1e4?x.toExponential(2).replace(/e\+?(\d+)/,String.raw`\cdot10^{$1}`):x>=100?x.toFixed(0):x.toFixed(1)),dg=a=>vi((a*180/Math.PI).toFixed(1))+'^\\circ',L=(a,b)=>fr?a:b;this.blanc=blanc;this.D=D;this.B=new Maille(M);J.traits=[];J.dessins=[];let t='';
    const pj=col3(J.P,2),vu=this.actif;
    if(vu==='triangle'||this.sommets.length){const s=this.sommets.map(o=>col3(o.m,2));this.sommets.forEach(o=>this.jalon(o.m,'#ff7a5c'));for(let i=0;i<s.length;i++)if(s.length>1&&(i||s.length>2))this.ligne(this.segment(s[i],s[(i+s.length-1)%s.length]),'#ff7a5c');if(s.length&&s.length<3)J.traits.push({pts:this.segment(s[s.length-1],pj),c:'#a05a50'});
      if(vu==='triangle'){if(s.length<3)t=L(`Posez un sommet à trois endroits. Sommets posés : ${s.length}.`,`Place a vertex in three places. Placed so far: ${s.length}.`);
        else{const a=dist(k,s[1],s[2]),b=dist(k,s[2],s[0]),c=dist(k,s[0],s[1]),an=(i,j,l)=>Math.abs(ecart(direction(k,repere(k,s[i]),s[j])-direction(k,repere(k,s[i]),s[l]))),A=an(0,1,2),B=an(1,0,2),C=an(2,0,1),S=A+B+C;
          const aire=k?Math.abs(Math.PI-S)*R*R:.5*a*b*Math.sin(C)*R*R;t=`$$a=${m1(a*R)}\\ \\mathrm m,\\quad b=${m1(b*R)}\\ \\mathrm m,\\quad c=${m1(c*R)}\\ \\mathrm m$$$$\\alpha=${dg(A)},\\quad\\beta=${dg(B)},\\quad\\gamma=${dg(C)}$$$$\\alpha+\\beta+\\gamma=${dg(S)}$$$$A=${k<0?`R^2(\\pi-\\alpha-\\beta-\\gamma)`:k?`R^2(\\alpha+\\beta+\\gamma-\\pi)`:`\\tfrac12ab\\sin\\gamma`}=${m1(aire)}\\ \\mathrm m^2$$`+(k<0?`$$\\frac{A}{\\pi R^2}=${vi((100*aire/(Math.PI*R*R)).toFixed(1))}\\,\\%$$`:'');}}}
    if(vu==='cercle'&&this.centre){const c=this.centre.m,r=this.rc*U,p=[];const N=k<0?Math.min(160,60+r*20|0):72;for(let i=0;i<=N;i++)p.push(col3(mul3(mul3(c,tourne(2*Math.PI*i/N)),avance(k,r)),2));this.ligne(p,'#5fd0ff');this.jalon(c,'#5fd0ff');
      const P=2*Math.PI*R*Math.abs(Sk(k,r)),A=k<0?2*Math.PI*R*R*(Math.cosh(r)-1):k?2*Math.PI*R*R*(1-Math.cos(r)):Math.PI*this.rc**2,e=2*Math.PI*this.rc,f=Math.PI*this.rc**2;
      t=`$$r=${m1(this.rc)}\\ \\mathrm m$$$$L(r)=${k<0?'2\\pi R\\sinh\\tfrac rR':k?'2\\pi R\\sin\\tfrac rR':'2\\pi r'}=${m1(P)}\\ \\mathrm m$$$$A(r)=${m1(A)}\\ \\mathrm m^2$$`+(k?`$$\\frac{L(r)}{2\\pi r}=${vi((P/e).toFixed(2))},\\qquad\\frac{A(r)}{\\pi r^2}=${vi((A/f).toFixed(2))}$$`:'')+(M.P.aire?`$$\\frac{A(r)}{A_0}=${m1(A/(M.P.aire*R*R))}$$${L('où $A_0$ est l\'aire d\'un carrefour.','where $A_0$ is the area of one crossing.')}`:'');}
    if(vu==='paralleles'&&this.droite){const l=this.droite.m,D2=k<0?5:k?Math.PI:9,q=[];for(let i=-60;i<=60;i++)q.push(col3(mul3(l,avance(k,D2*i/60)),2));this.ligne(q,'#f6b25a');const f=formeDe(k,[1,0,0],l),d=asinK(k,forme(f,pj)),ad=Math.abs(d);
      if(ad*R<.6)t=L("Votre rue est tracée en orange. Éloignez-vous-en : tournez à un carrefour et marchez.","Your street is drawn in orange. Walk away from it: turn at a crossing and go on.");
      else{const li=app3(inv3(k,l),pj),s=k<0?Math.atanh(-li[1]/li[2]):k>0?Math.atan2(-li[1],li[2]):-li[1],pied=col3(mul3(l,avance(k,s)),2);this.ligne(this.segment(pj,pied),'#ffffff',.1);const m0=repere(k,pj),az=direction(k,m0,pied);
        if(k<0){const Pi=2*Math.atan(Math.exp(-ad));for(const sg of [1,-1]){const w=[];for(let i=-30;i<=60;i++)w.push(col3(mul3(mul3(m0,tourne(az+sg*Pi)),avance(k,5.5*i/60)),2));this.ligne(w,'#c59bff');}
          t=`$$d=${m1(ad*R)}\\ \\mathrm m,\\qquad \\Pi(d)=2\\arctan e^{-d/R}=${dg(Pi)}$$${L('En violet, les deux parallèles limites. La part des directions qui évitent la rue est','In purple, the two limiting parallels. The share of directions that miss the street is')} $$1-\\frac{\\Pi(d)}{\\pi}=${vi((1-Pi/Math.PI).toFixed(2))}$$`;}
        else if(!k){const w=[];for(let i=-60;i<=60;i++)w.push(col3(mul3(mul3(m0,tourne(az+Math.PI/2)),avance(k,9*i/60)),2));this.ligne(w,'#c59bff');t=`$$d=${m1(ad*R)}\\ \\mathrm m$$${L('Dans le plan euclidien, une seule parallèle passe par vous : $\\Pi(d)=90^\\circ$.','In the Euclidean plane, a single parallel passes through you: $\\Pi(d)=90^\\circ$.')}`;}
        else t=`$$d=${m1(ad*R)}\\ \\mathrm m$$${L('Sur la sphère, toute droite passant par vous coupe la rue. La perpendiculaire est en blanc.','On the sphere, every line through you meets the street. The perpendicular is in white.')}`;}}
    if(this.gyro){const g=this.gyro,o=col3(g.m,2),fl=mul3(J.P,tourne(-(J.cielA-g.ciel)));
      if(g.av){const s=this.aireSignee(o,col3(g.av.m,2),pj);if(isFinite(s))g.aire+=s;g.av.m=J.P.slice();}else{g.av=this.pose();}
      if(vu==='gyro'){const G=J.memeCap(g.m,pj),r=mul3(inv3(k,G),fl),th=Math.atan2(r[3],r[0]);const d=dist(k,o,pj);const A=g.aire*R*R;
        const w=[];for(let i=0;i<=6;i++)w.push(col3(mul3(mul3(J.P,avance(k,3.2*U)),mul3(tourne(-(J.cielA-g.ciel)),avance(k,(i/6*1.4-.7)*U))),2));this.ligne(w,'#7dffb0',.09,.5);const bt=mul3(mul3(J.P,avance(k,3.2*U)),mul3(tourne(-(J.cielA-g.ciel)),avance(k,.7*U)));for(const s of [2.5,-2.5])this.ligne([col3(bt,2),col3(mul3(mul3(bt,tourne(s)),avance(k,.45*U)),2)],'#7dffb0',.09,.5);this.jalon(g.m,'#7dffb0',2.6);
        if(d>.02)J.traits.push({pts:this.segment(o,pj),c:'#7dffb0'});
        t=`${L('Trajet fermé par la ligne droite du retour :','Path closed up by the straight line back:')}$$\\Theta=${dg(th)}\\quad\\text{${L('(mesuré)','(measured)')}}$$$$K A=${k?(k<0?'-':'+'):''}${k?`\\frac{A}{R^2}=${dg(k*g.aire)}`:'0'}${Math.abs(g.aire)>Math.PI?`\\equiv${dg(ecart(k*g.aire))}\\ (360^\\circ)`:''}\\quad\\text{${L('(aire entourée)','(enclosed area)')}}$$$$A=${A<-.05?'-':''}${m1(Math.abs(A))}\\ \\mathrm m^2$$${L('Angles et aires sont comptés positivement quand on tourne à droite.','Angles and areas are counted as positive when turning right.')}<br>${L('Marché','Walked')} $${m1((J.parcouru||0)-g.par)}\\ \\mathrm m$, ${L("à vol d'oiseau",'as the crow flies')} $${m1(d*R)}\\ \\mathrm m$.`;}}
    if(this.B.n)J.dessins=[{maille:this.B,m:I3(),sansReflet:0,lignes:1}];return t;}
  // aire du triangle géodésique (o,a,b), positive si l'on tourne vers la droite
  aireSignee(o,a,b){const k=this.J.M.k,m=repere(k,o),x=app3(inv3(k,m),a),y=app3(inv3(k,m),b),cr=x[0]*-y[1]- -x[1]*y[0];if(!k)return -.5*cr;                      // formule stable : tan(E/2) = det / (1 + somme des produits)
    const f=(u,v)=>k<0?-prod(-1,u,v):prod(1,u,v);const E=2*Math.atan2(-cr,1+x[2]+y[2]+f(x,y));return E;}
}
