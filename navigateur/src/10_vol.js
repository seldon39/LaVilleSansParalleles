// Ce que l'on dessine de l'aéropostale : le ballon (posé, ou autour du joueur), ceux qui attendent, les sacs qui tombent, le point de chute, et les fumées des cheminées.
function sceneVol(J,R,S){const M=J.M,k=M.k,U=M.U,l=R.tm.n.blanc,v=J.vol,n=J.nacelle,C=R.volC&&R.volC.M===M?R.volC:R.volC={M},no=[0,0,1,0],fige=(c,f)=>{if(!C[c]){if(c[0]==='N')for(const x in C)if(x[0]==='N'&&C[x].g){R.libre.push(C[x].g);delete C[x];}C[c]={maille:f(),garde:1};}return C[c];};
  const cq=M.style!=='envers'&&!M.jour,gree=(y,s,z)=>new Greement(M,l,y).nacelle(s,z,cq).ballon().B,dyn=(o,x)=>S.dyn.push(Object.assign(o,{sansReflet:1,l:no},x)),lampe=(p,h)=>{if(M.jour){S.feux.push({p,h:h+1.5,c:[1.5,1.42,1.28],r:15,ombre:0});return;}S.feux.push({p,h,c:[2.3,1.5,.72],r:9,ombre:0});(S.halos||(S.halos=[])).push({p,h,c:[.42,.27,.1],r:.8});};
  if(v&&v.et==='vide'){S.vis=[];S.poses=[];S.feux=[];S.halos=[];S.dyn=[];S.lune=false;S.clarte=0;S.portee=900;S.reflets=false;S.ciel=[[3,4,10],[3,4,10],[3,4,10]];const pe=Math.max(0,Math.min(1,(-J.regard-.18)/.55));dyn(fige('Nvide',()=>new Greement(M,l,-1.62).nacelle(0,1).B),{m:mul3(avance(k,-1.12*pe*U),tourne(-J.cielA)),fixe:2});lampe(col3(J.P,2),S.oeil+.75);return;}      // l'espace vide : la nacelle, sa lanterne, rien d'autre
  if(n){const r=J.rel(n);if(r){const m=mul3(r,n.F),p=col3(m,2);if(dist(k,col3(J.P,2),p)<90*U||k>0){const h=J.hauteurDe(p)||TROT;dyn(fige('N'+(v?v.sacs:0)+'_0',()=>gree(h,v?v.sacs:0,1)),{m,fixe:0});lampe(col3(mul3(m,avance(k,.6*U)),2),h+2.1);}}}
  if(!v)return;
  // les carrefours à livrer sont éteints. Au milieu, quelqu'un attend, une lanterne à ses pieds ; le sac arrivé, il n'y a plus personne, et les réverbères se rallument en hésitant
  {const T=new Map(J.cibles.map(c=>[c.cle,c])),l0=S.lampe;S.lampe=c=>{const b=T.get(c.cle);if(!b)return l0(c);if(!b.fait)return 0;const t=J.t-b.tf;return t>2.2?l0(c):t<.7?0:Math.sin(t*31)+Math.sin(t*17)>.2?.8:.08;};}
  for(const c of J.cibles)if(!c.fait){const r=J.rel(c);if(!r)continue;const p=col3(r,2),h=J.hauteurDe(p)||.3,m=vise(k,p,col3(J.P,2)),q=mul3(m,mul3(avance(k,.25*U),droite(k,.55*U)));S.dyn.push({maille:imageDe(M,'voyageur_face',0,{sol:h}),m,sprite:1},{maille:imageDe(M,'lanterne',0,{sol:h}),m:q,sprite:1});
    const z=col3(q,2),b=.86+.14*Math.sin(J.t*5.3+c.cle%7)*Math.sin(J.t*2.1);S.feux.push({p:z,h:h+.9,c:[4.2*b,2.5*b,1.05*b],r:7.5,ombre:0});(S.halos||(S.halos=[])).push({p:z,h:h+.35,c:[.46*b,.27*b,.1*b],r:.9+.04*v.h});}
  const sac=(m,y,t)=>{const p=new Greement(M,l,y);if(y>.05)p.g=K_FEU;p.objet('sac',0,0,0,1.5,t,y>.05?[.8,.78,.74]:null);S.dyn.push({maille:p.B,m,sansReflet:1,l:no});};
  for(const s of [...v.chute,...v.poses]){const r=J.rel(s);if(r)sac(mul3(r,s.F),Math.max(s.y,.05),s.y>0&&v.chute.includes(s)?s.y*.5:1);}
  if(v.et==='pied')return;
  if(v.h>9)S.reflets=false;      // de là-haut, les flaques ne reflètent plus rien
  {const x=Math.max(0,Math.min(1,(v.h-3)/16)),f=x*x*(3-2*x);S.portee=v.h>1?M.portee+(900-M.portee)*f:0;if(v.et==='arrive')S.portee=v.h>1?M.portee+(620-M.portee)*f:0;}
  S.clarte*=Math.max(0,1-v.h/8);const te=v.et==='tempete'?Math.min(1,v.tt/VOL.tempete):0;
  if(te){const l1=S.lampe,z=Math.max(0,1-1.6*te);S.lampe=c=>v.tt>2+hache(c.cle,77)%97/97*8?0:l1(c);S.fenetres*=Math.max(.12,z);S.ciel=M.ciel.map(c=>c.map((q,i)=>q*z+[3,4,10][i]*(1-z)));if(!R.doux)S.roulis=.11*Math.sin(v.tt*1.25)*Math.min(1,v.tt/4);}      // les lumières s'éteignent une à une
  if(k<0)S.vis=S.vis.filter(c=>c.dv<2.7*M.R*U);      // en géométrie hyperbolique, au-delà, les toits voisins cachent tout
  // la nacelle autour du joueur : elle garde le cap du ciel ; quand on baisse les yeux, on se penche par-dessus bord
  const pe=Math.max(0,Math.min(1,(-J.regard-.18)/.55)),m=mul3(avance(k,-(1.12+.5*te)*pe*U),tourne(-J.cielA));dyn(fige('N'+v.sacs+'_1',()=>gree(-1.62,v.sacs,1)),{m,fixe:2});
  lampe(col3(J.P,2),S.oeil+.75);
  if(v.sable>.06){const p=new Greement(M,l,0);for(let i=0;i<22;i++){const t=(alea(i,3)+J.t*1.3)%1,y=S.oeil-1-t*t*7,a=alea(i,5)*6.3,r=.1+.35*t,w=.035;p.b(1.0+Math.sin(a)*r-w,1.0+Math.sin(a)*r+w,y,y+.12,Math.cos(a)*r-w,Math.cos(a)*r+w,[206,180,128]);}S.dyn.push({maille:p.B,m:mul3(J.P,tourne(-J.cielA)),sansReflet:1,l:no});}
  // le point de chute : un pointillé pâle au sol ; il se ferme quand le sac tomberait au bon endroit
  if(v.et==='air'&&v.h>6&&v.sacs>0){const s=J.prevoit(),p=new Greement(M,l,0),N=24,r=.9+v.h*.012,w=.05+v.h*.0028,q=(a,r)=>[Math.sin(a)*r,.4,Math.cos(a)*r],r0=J.rel(s);if(r0){const z=col3(mul3(r0,s.F),2),h=s.toit||0;let ok=0;for(const c of J.cibles)if(!c.fait){const t=J.point(c);if(!s.toit&&t&&dist(k,z,t)*M.R<VOL.rayon)ok=1;}
    for(let i=0;i<N;i++){if(!ok&&i%3)continue;const a=2*Math.PI*i/N,b=2*Math.PI*(i+1)/N;p.quad([q(a,r-w),q(b,r-w),q(b,r+w),q(a,r+w)].map(e=>[e[0],e[1]+h,e[2]]),[0,1,0],[150,144,128],K_FEU);}S.dyn.push({maille:p.B,m:mul3(r0,s.F),sansReflet:1,l:no,lignes:1,voile:ok?.85:.55,apres:1});}}
  // les fumées, couchées par un peu de vent
  if(M.jour||k>0&&v.h>.55*Math.PI*.5*M.R)return;
  const p=new Greement(M,l,0),o=[0,S.oeil,0];let nb=0;for(const c of S.vis){if(nb>13||c.dv>(k>0?9:70)*U)break;if(hache(c.cle,41)%3)continue;const j=hache(c.cle,43)%M.p;if(J.vide(c,j)||!M.V0)continue;nb++;const e=J.decor(c).coins[j].e*HE+MZ+3.8,b=col3(mul3(vise(k,M.P0,M.V0),avance(k,2.9*U)),2);let F=null;const p0=app3(mul3(c.rel,M.P.rot[j]),b),a0=direction(k,J.P,p0),d0=dist(k,col3(J.P,2),p0);F=mul3(mul3(mul3(J.P,tourne(a0)),avance(k,d0)),tourne(-a0));
    const f=(J.t*.42+alea(c.cle,9))%1;for(let i=0;i<15;i++){const y=e+(i+f)*2,a=.9-J.cielA,s=.2+.05*(i+f);if(i||1){F=mul3(mul3(mul3(F,tourne(a)),avance(k,(i?1:f)*1.1*U)),tourne(-a));}
      const z=col3(F,2),az=direction(k,J.P,z),r=dist(k,col3(J.P,2),z)*M.R,X=[Math.sin(az)*r,y,Math.cos(az)*r],D=X.map((t,i)=>t-o[i]),L=Math.hypot(...D)||1,g=[D[2]/(Math.hypot(D[0],D[2])||1),0,-D[0]/(Math.hypot(D[0],D[2])||1)],u=[(D[1]*g[2])/L,(D[2]*g[0]-D[0]*g[2])/L,(-D[1]*g[0])/L],t=Math.sign(u[1])||1,q=(x,y)=>X.map((t0,i)=>t0+g[i]*x*s+u[i]*y*s*t),v0=255-6*i;
      if(L<8)continue;for(const [x0,x1,y0,y1] of [[-1,1,-.55,.55],[-.6,.6,-1,1]])p.quad([q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)],[0,1,0],[v0*.9|0,v0*.92|0,v0],K_UNI);}}
  if(p.B.n)S.dyn.push({maille:p.B,m:J.P,sansReflet:1,l:no,voile:.55,apres:1});}
