// Les boutiques : derrière la vitre, une vraie pièce, éclairée par ses lampes. La lumière est calculée une fois et peinte sur les sommets ;
// le reste du rendu (tramage, palette, brume) est celui de la rue. t : 0 libraire, 1 boulanger, 2 chapelier, 3 horloger, 4 primeur, 5 fleuriste, 6 jouets, 7 café.
Object.assign(Decor.prototype,{
  // de près, la pièce (plein) ; de loin, l'image plate de la même devanture
  devantures(B,m,s,plein){
    const N=this.nm,lm=this.lm,[vx,vy,vX,vY]=VITRINE,Y=v=>HE*(1-v/80);
    for(let c=0;c<2;c++){const w=m(c);for(let i=0;i<N;i++){
      const t=this.metier(s,c,i);if(t<0)continue;const X=x=>(i+x/64)*lm,k=i+c*N,[x0,y0,x1,y1]=t===8?BAIE:VITRINE;
      B.mat(this.tx.blanc,K_NAPPE,[[150,176,196],[255,220,160],[176,206,150],[214,170,210],[236,220,150],[255,200,190],[255,206,130],[255,214,150],[255,214,150]][t]);w.libre([[X(x0-5),.03,TROT+.007],[X(x1+5),.03,TROT+.007],[X(x1+9),1.42,TROT+.007],[X(x0-9),1.42,TROT+.007]],'h',[[k+.002,0],[k+.998,0],[k+.998,1],[k+.002,1]]);
      if(plein){this.boutique(B,w,t,X(x0),X(x1),Y(y1),Y(y0),k,i===N-1);continue;}
      B.mat(this.tx['vit'+t],K_VIT,[255,255,255]);w.face(X(x0),X(x1),Y(y1),Y(y0),-.12,[[k+vx/64,-1+vY/80],[k+vX/64,-1+vY/80],[k+vX/64,-1+vy/80],[k+vx/64,-1+vy/80]]);}}
  },
  // l'enseigne, sur le bandeau : une planche peinte à la couleur de la devanture
  enseignes(B,m,s,l){
    for(let c=0;c<2;c++){const w=m(c);for(let i=0;i<this.nm;i++){const t=this.metier(s,c,i);if(t<0)continue;const u0=(i+.06)*this.lm,u1=(i+.94)*this.lm,h0=HE+.55,h1=h0+(u1-u0)*10/64*1.12,q=c?[1,0]:[0,1];
      B.mat(this.tx.blanc,K_UNI,DEVANT[t].map(v=>v*.6|0));w.boite(u0-.04,u1+.04,0,.07,h0-.04,h1+.04,undefined,'b');B.mat(this.tx['ens'+l],K_ENSEIGNE);w.face(u0,u1,h0,h1,.075,[[q[0],(t+1)/8],[q[1],(t+1)/8],[q[1],t/8],[q[0],t/8]]);}}
  },
  // a, b : la vitre le long du mur ; h0, h1 : son bas et son haut ; g : de quoi varier ; coin : dernière boutique avant l'angle de la rue
  boutique(B,w,s,a,b,h0,h1,g,coin){
    const T=this.tx,G=T.blanc,al=(...q)=>hache(g*31+s,...q)%1000/1000,ton_=(c,k)=>c.map(v=>v*k),couv=(...q)=>FACADES[hache(g,...q)%FACADES.length].map(v=>v*.92+14);
    // la profondeur : à l'angle, deux boutiques se partagent le coin et chacune s'arrête à la bissectrice ; ailleurs, la pièce s'enfonce autant que l'angle de la maison le permet
    const tq=Math.tan(Math.min(1.5,this.demi||Math.PI/this.M.q)),D=coin?.95:Math.max(.95,Math.min(2.3,(this.L-b-.15)*tq*.9)),a1=a-(a>.5?.3:.05),mur=coin?Math.min(b,this.L-D/tq):b+.3,um=(a+b)/2,e0=D>1.3?.13:h0,De=D>1.3?.68:D;      // e0 : le plancher ; De : la profondeur de l'étal, derrière la vitre
    const lams=D>1.3?[[um,-.5,h1-.1],[um,-D+.75,h1-.05]]:[[um,-D*.55,h1-.1]];
    const lueur=(P,n)=>{let l=.36;for(const lam of lams){const d=[0,1,2].map(j=>lam[j]-P[j]),r=Math.hypot(...d)||1,q=Math.max(0,(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/r);l+=(lams.length>1?.95:1.25)*(.25+.75*q)/(.75+.62*r*r);}return Math.min(1.14,l);};
    const face=(P,n,c)=>B.quad(P.map(q=>w.pt(...q)),P.map(q=>w.norm(q[0],q[1],q[2],'n')),[[g+.1,0],[g+.9,0],[g+.9,1],[g+.1,1]],P.map(q=>{const l=lueur(q,n);return c.map(v=>Math.min(255,Math.max(0,v*l))|0);}));
    const boite=(u0,u1,n0,n1,z0,z1,c,f='nhuv')=>{
      if(f.includes('n'))face([[u0,n1,z0],[u1,n1,z0],[u1,n1,z1],[u0,n1,z1]],[0,1,0],c);
      if(f.includes('h'))face([[u0,n0,z1],[u1,n0,z1],[u1,n1,z1],[u0,n1,z1]],[0,0,1],c);
      if(f.includes('b'))face([[u0,n0,z0],[u1,n0,z0],[u1,n1,z0],[u0,n1,z0]],[0,0,-1],c);
      if(f.includes('u'))face([[u1,n0,z0],[u1,n1,z0],[u1,n1,z1],[u1,n0,z1]],[1,0,0],c);
      if(f.includes('v'))face([[u0,n0,z0],[u0,n1,z0],[u0,n1,z1],[u0,n0,z1]],[-1,0,0],c);};
    // un objet de la liste, posé en (u, n, h), tourné de t, à l'échelle e
    const objet=(nom,u,n,h,t=0,e=1,te=null)=>{const o=OBJETS[nom],ct=Math.cos(t)*e/1000,st=Math.sin(t)*e/1000,V=[];
      for(let i=0;i<o.v.length;i+=3)V.push([u+o.v[i]*ct+o.v[i+2]*st,n-o.v[i]*st+o.v[i+2]*ct,h+o.v[i+1]*e/1000]);const mi=V.reduce((x,p)=>x+p[2],0)/V.length;
      for(let i=0;i<o.c.length;i++){const P=[0,1,2].map(j=>V[o.f[3*i+j]]),x=P[1].map((v,j)=>v-P[0][j]),y=P[2].map((v,j)=>v-P[0][j]),C=[0,1,2].map(j=>(P[0][j]+P[1][j]+P[2][j])/3);
        let q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=(Math.hypot(...q)||1)*((C[0]-u)*q[0]+(C[1]-n)*q[1]+(C[2]-mi)*q[2]<0?-1:1);q=q.map(v=>v/l);
        const k=lueur(C,q)*1.08,c=[0,1,2].map(j=>Math.min(255,o.p[3*o.c[i]+j]*k*(te?te[j]:1))|0);for(const p of P)B.sommet(w.pt(...p),w.norm(p[0],p[1],p[2],'n'),g+.5,.5,c);}};
    // une forme tournée : profil de [rayon, hauteur, couleur]
    const tour=(u,n,h,P,nb=9)=>{for(let i=0;i+1<P.length;i++){const [r0,z0]=P[i],[r1,z1,c]=P[i+1],dz=z1-z0,dr=r1-r0,l=Math.hypot(dz,dr)||1;
      for(let j=0;j<nb;j++){const t0=j*2*Math.PI/nb,t1=(j+1)*2*Math.PI/nb,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1),cm=(c0+c1)/2,sm=(s0+s1)/2;if(sm<-.6&&dz)continue;
        face([[u+r0*c0,n+r0*s0,h+z0],[u+r0*c1,n+r0*s1,h+z0],[u+r1*c1,n+r1*s1,h+z1],[u+r1*c0,n+r1*s0,h+z1]],[cm*dz/l,sm*dz/l,-dr/l],c);}}};
    // un cadran, tourné vers la rue : k choisit l'heure
    const cadran=(u,n,h,r,k)=>{const l=Math.min(1,Math.max(.82,lueur([u,n,h],[0,1,0])))*255|0,x=(k&1)*.5,y=(k>>1&1)*.5;B.mat(T.cadranV,K_VIT);w.face(u-r,u+r,h-r,h+r,n,[[g+x,y+.5],[g+x+.5,y+.5],[g+x+.5,y],[g+x,y]],[l,l,l]);B.mat(G,K_VIT);};
    const murs=[[92,104,112],[214,180,132],[112,132,104],[118,92,120],[186,176,132],[176,150,156],[196,160,104],[196,180,140],[190,176,140]][s],bois=[[96,62,40],[150,98,56],[84,56,40],[88,54,38],[112,76,46],[120,92,70],[132,82,50],[84,50,36],[104,66,42]][s],sol=[[120,84,56],[176,150,118],[110,88,66],[104,76,60],[150,138,118],[146,132,124],[140,100,64],[150,140,124],[160,152,138]][s],bv=coin?b:mur;
    B.mat(G,K_VIT);
    const bout=n=>coin?b-(b-mur)*(-n-.13)/(D-.13):b;      // jusqu'où va la pièce, à la profondeur n
    // la pièce : fond, côtés, sol, plafond, lambris, plinthe ; devant, l'étal
    face([[a1,-D,e0],[mur,-D,e0],[mur,-D,h1+.1],[a1,-D,h1+.1]],[0,1,0],murs);face([[a1,-D,e0],[a1,-.13,e0],[a1,-.13,h1+.1],[a1,-D,h1+.1]],[1,0,0],murs);face([[mur,-D,e0],[bv,-.13,e0],[bv,-.13,h1+.1],[mur,-D,h1+.1]],[-1,0,0],murs);
    face([[a1,-D,e0],[mur,-D,e0],[bv,-.13,e0],[a1,-.13,e0]],[0,0,1],sol);face([[a1,-D,h1+.1],[mur,-D,h1+.1],[bv,-.13,h1+.1],[a1,-.13,h1+.1]],[0,0,-1],ton_(murs,.8));boite(a1,mur,-D,-D+.02,e0,e0+.1,bois,'nh');
    if(D>1.3&&s!==7)face([[a1,-De,h0],[b+.3,-De,h0],[b+.3,-.13,h0],[a1,-.13,h0]],[0,0,1],ton_(bois,1.25));
    // les lampes, au bout de leur fil
    for(const L of lams){boite(um-.008,um+.008,L[1]-.008,L[1]+.008,L[2],h1+.1,[60,50,50],'n');boite(um-.15,um+.15,L[1]-.02,L[1]+.012,L[2]-.02,L[2]+.03,[70,96,80],'n');B.mat(G,K_VIT,[255,255,255]);w.face(um-.07,um+.07,L[2]-.1,L[2]-.02,L[1],[[g+.1,0],[g+.9,0],[g+.9,1],[g+.1,1]],[255,240,190]);}
    const etagere=(u0,u1,H,p,z1)=>{for(const z of H)boite(u0,u1,-D,-D+p,z-.03,z,bois,'nhb');for(const u of [u0,u1-.04])boite(u,u+.04,-D,-D+p,e0,z1,bois,'nuv');};
    // le comptoir et sa caisse, au fond des boutiques assez profondes : cv = 1 à droite, 0 à gauche
    const cv=(g+s)&1,co0=cv?um+.1:a1+.12,co1=cv?mur-.12:um-.1,cn=-D+1.02,comptoir=(c=bois,haut=ton_(bois,1.35))=>{if(D<1.6)return 0;boite(co0,co1,cn-.42,cn,e0,.98,c,'nuv');for(let u=co0+.08;u<co1-.2;u+=.34)boite(u,Math.min(co1-.06,u+.28),cn,cn+.012,e0+.14,.86,ton_(c,1.16),'nh');boite(co0-.04,co1+.04,cn-.46,cn+.04,.98,1.02,haut);return 1;},
      caisse=u=>{const l=[176,138,70],n=cn-.2;boite(u-.17,u+.17,n-.15,n+.13,1.02,1.08,[96,60,42]);boite(u-.15,u+.15,n-.15,n+.05,1.08,1.24,l);boite(u-.12,u+.12,n-.14,n-.02,1.24,1.36,ton_(l,.86));boite(u-.09,u+.09,n-.02,n-.016,1.28,1.34,[238,232,206],'n');for(let j=0;j<4;j++)for(let q=0;q<2;q++)boite(u-.11+j*.065,u-.075+j*.065,n+.05,n+.07,1.11+q*.06,1.145+q*.06,[238,226,196],'nh');};
    // à l'angle, le mur de biais porte un cadre : un miroir, ou l'affiche de la maison
    if(coin&&b-mur>.3){const P=(t,z,e=.02)=>{const l=Math.hypot(b-mur,D-.13),x=b-mur,y=D-.13;return [mur+x*t-y/l*e,-D+y*t+x/l*e,z];},nn=[-(D-.13)/Math.hypot(b-mur,D-.13),(b-mur)/Math.hypot(b-mur,D-.13),0],pan=(t0,t1,z0,z1,c,e)=>face([P(t0,z0,e),P(t1,z0,e),P(t1,z1,e),P(t0,z1,e)],nn,c),c=DEVANT[s];
      pan(0,1,h0,h0+.1,bois,.01);pan(0,1,h1-.32,h1-.28,bois,.01);pan(.2,.78,h0+.42,h0+1.36,[176,138,78],.02);pan(.24,.74,h0+.47,h0+1.31,ton_(c,1.5),.026);pan(.24,.74,h0+.47,h0+.78,ton_(c,.9),.03);
      for(let j=0;j<12;j++){const t0=j*Math.PI/6,t1=t0+Math.PI/6,f=(t,q)=>P(.49+.17*q*Math.cos(t),h0+.92+.19*q*Math.sin(t),.034);face([f(0,0),f(t0,1),f(t1,1),f(0,0)],nn,[236,214,160]);}pan(.31,.67,h0+.56,h0+.6,[236,214,160],.034);pan(.36,.62,h0+.65,h0+.68,[236,214,160],.034);}
    if(s===0){      // le libraire : un mur de livres, et les nouveautés devant, penchées contre leur support
      const H=D>1.3?[.62,1.02,1.42,1.82]:[h0+.36,h0+.78,h0+1.2],u0=a1+.08,u1=mur-.08;etagere(u0,u1,H,.24,2.24);boite(u0,u1,-D,-D+.24,2.21,2.24,bois,'nb');
      [e0,...H].forEach((z,e)=>{let u=u0+.05;for(let k=0;u<u1-.12;k++){const t=al(e,k,4);if(t<.07){u+=.12;continue;}
        if(t<.12&&u<u1-.4){for(let j=0;j<3;j++)boite(u,u+.24-.02*j,-D+.03,-D+.19,z+j*.04,z+j*.04+.036,couv(e,k,j));u+=.27;continue;}
        const l=.028+al(e,k,1)*.035,hl=.2+al(e,k,2)*.11,p=-D+.17+al(e,k,6)*.03;boite(u,u+l,-D+.03,p,z,z+hl,couv(e,k,3),'nhv');if(l>.042)boite(u,u+l,p,p+.002,z+hl*.72,z+hl*.8,[226,196,120],'n');u+=l+.003;}});
      const nb=Math.floor((bout(-.52)-a-.2)/.3);for(let k=0;k<nb;k++){const u=a+.24+k*.3,c=couv(k,9);
        if(k%3===2){for(let j=0;j<4;j++){const d=al(k,j)*.03;boite(u-.11+d,u+.1+d,-.52,-.34,h0+j*.045,h0+j*.045+.04,couv(k,j,8));}continue;}
        const q=(x,y,e=0)=>[u+x,-.42-y*.3+e,h0+y],pl=(x0,x1,y0,y1,c,e=.004)=>face([q(x0,y0,e),q(x1,y0,e),q(x1,y1,e),q(x0,y1,e)],[0,.95,.3],c);
        pl(-.1,.1,0,.3,c,0);pl(-.075,.075,.2,.25,[240,228,196]);pl(-.05,.05,.07,.15,[c[2]*.7+60,c[0]*.6+60,c[1]*.6+40]);face([q(.1,0),q(.1,0,-.04),q(.1,.3,-.04),q(.1,.3)],[1,0,0],[232,222,196]);}
      if(comptoir()){caisse(cv?co1-.3:co0+.3);for(let j=0;j<5;j++)boite(um-.12+(cv?.4:-.4),um+.1+(cv?.4:-.4),cn-.3,cn-.12,1.02+j*.045,1.06+j*.045,couv(j,17));}}
    else if(s===1){      // le boulanger : les pains au fond, les gâteaux devant, les baguettes dans leur panier
      const H=D>1.3?[1.06,1.44,1.82]:[h0+.42,h0+.86,h0+1.28],u0=a1+.08,u1=mur-.08;etagere(u0,u1,H,.34,2.2);
      (D>1.3?H:[h0,...H]).forEach((z,e)=>{let u=u0+.22;for(let k=0;u<u1-.18;k++,u+=.34){const t=(e+k+g)%3;objet(['miche','pain','miche'][t],u,-D+.18,z,(al(e,k)-.5)*.7,.95+al(e,k,1)*.15);}});
      {const u=a+.3,n=-.5;tour(u,n,h0,[[.13,0],[.17,.34,[168,120,70]]],8);for(let k=0;k<6;k++){const x=u+Math.cos(k*1.1)*.08,y=n+Math.sin(k*1.1)*.07,l=.62+al(k)*.12;boite(x-.032,x+.032,y-.03,y+.03,h0+.2,h0+.2+l,[206,140,70]);for(let j=0;j<4;j++)boite(x-.022,x+.026,y+.03,y+.034,h0+.36+j*.1,h0+.385+j*.1,[244,200,130],'n');}}
      const n=-.42,pied=(u,z,r)=>tour(u,n,h0,[[.07,0],[.02,.02,[226,226,220]],[.02,z-.02,[226,226,220]],[r,z-.01,[210,210,206]],[r,z,[240,240,234]],[.01,z,[240,240,234]]],8),P=['gateau','croissant','tarte','cupcake','donut'],nb=Math.floor((bout(-.54)-a-.7)/.34);
      for(let k=0;k<nb;k++){const u=a+.72+k*.34,q=P[(k+g)%5];if(q==='gateau'||q==='tarte'){const z=q==='gateau'?.16:.1;pied(u,z,.16);objet(q,u,n,h0+z,al(k)*3);continue;}
        boite(u-.15,u+.15,n-.12,n+.12,h0,h0+.02,[214,214,208],'nh');for(let j=0;j<(q==='croissant'?4:5);j++)objet(q,u-.09+(j%3)*.09,n-.05+(j/3|0)*.1,h0+.02,q==='croissant'?.4:al(k,j)*3,q==='croissant'?.72:.95);}
      if(comptoir([206,190,160],[226,216,196])){caisse(cv?co1-.28:co0+.28);const u=cv?co0+.3:co1-.3;boite(u-.24,u+.24,cn-.34,cn-.06,1.02,1.04,[214,214,208],'nh');for(let j=0;j<5;j++)objet('croissant',u-.16+(j%3)*.15,cn-.27+(j/3|0)*.13,1.04,.4+j,.9);}}
    else if(s===2){      // le chapelier : des têtes de bois de hauteurs différentes ; haut-de-forme, melon, feutre, casquette, capeline
      const F=[(u,n,z,c,r)=>tour(u,n,z,[[.165,0],[.17,.012,c],[.105,.02,c],[.1,.05,r],[.115,.2,c],[0,.2,ton_(c,1.2)]],10),
        (u,n,z,c,r)=>tour(u,n,z,[[.15,.012],[.155,0,c],[.105,.015,c],[.103,.045,r],[.1,.09,c],[.075,.13,c],[0,.145,c]],10),
        (u,n,z,c,r)=>tour(u,n,z,[[.17,0],[.175,.008,c],[.1,.02,c],[.098,.05,r],[.09,.1,c],[.045,.12,c],[0,.095,c]],10),
        (u,n,z,c,r)=>{tour(u,n,z,[[.1,0],[.105,.03,r],[.135,.055,c],[.12,.085,c],[0,.095,c]],10);boite(u-.07,u+.07,n+.06,n+.16,z+.004,z+.016,[34,30,36]);},
        (u,n,z,c,r)=>tour(u,n,z,[[.21,0],[.215,.01,c],[.1,.03,c],[.1,.055,r],[.08,.11,c],[0,.12,c]],10)];
      const Q=[[[62,54,66],[160,48,56]],[[122,78,52],[50,42,46]],[[66,82,114],[214,196,150]],[[50,66,122],[206,164,80]],[[160,66,72],[240,220,180]],[[106,114,92],[70,52,46]],[[202,182,146],[130,56,56]]];
      const fin=bout(-.52)-a-.5,nb=Math.max(3,Math.floor(fin/.44)+1);for(let k=0;k<nb;k++){const u=a+.26+k*fin/(nb-1),n=-.42-(k%2)*.1,z=.3+[.12,.42,0,.52,.24][(k+g)%5],[c,r]=Q[(k+g)%7];
        tour(u,n,h0,[[.09,0],[.025,.03,bois],[.018,z-.17,bois],[.05,z-.15,[190,150,104]],[.082,z-.07,[206,166,116]],[.08,z,[206,166,116]]],8);F[(k*2+g)%5](u,n,h0+z-.035,c,r);}
      const H=D>1.3?[1.5,1.94]:[h0+.95,h0+1.42],u0=a1+.1,u1=mur-.1;H.forEach((z,e)=>{boite(u0,u1,-D,-D+.32,z-.03,z,bois,'nhb');for(let u=u0+.24,k=0;u<u1-.18;u+=.44,k++){const [c,r]=Q[(k*3+g+e*2)%7];F[(k+e*3+g)%5](u,-D+.18,z,c,r);}});
      const um_=cv?u0+.1:Math.max(u0+.1,u1-.62);boite(um_,um_+.46,-D,-D+.03,h0-.1,h0+.9,[150,110,60],'nuv');boite(um_+.04,um_+.42,-D+.03,-D+.034,h0-.06,h0+.86,[156,176,184],'n');boite(um_+.08,um_+.16,-D+.034,-D+.038,h0+.2,h0+.82,[196,212,214],'n');
      // les cartons à chapeaux, rayés, au pied du mur et sur le comptoir
      const carton=(u,n,z,r,h,c)=>tour(u,n,z,[[r,0],[r,h*.3,c],[r,h*.4,[232,220,190]],[r,h*.78,c],[r*1.05,h*.78,c],[r*1.05,h,ton_(c,1.15)],[0,h,ton_(c,1.2)]],12);
      if(comptoir()){caisse(cv?co1-.28:co0+.28);const u=cv?co0+.3:co1-.3;carton(u,cn-.22,1.02,.18,.2,[150,72,78]);carton(u+.02,cn-.22,1.22,.15,.17,[92,112,140]);}
      if(D>1.3)for(let k=0;k<2;k++){const u=cv?u0+.8+k*.4:u1-.9-k*.4;if(u<u0+.2||u>u1-.2)continue;carton(u,-D+.26,e0,.19,.24,[[104,120,92],[146,92,64]][k]);carton(u+.03,-D+.26,e0+.24,.17,.2,[[176,142,84],[96,78,110]][k]);carton(u,-D+.26,e0+.44,.14,.17,[[150,72,78],[214,196,160]][k]);}}
    else if(s===3){      // l'horloger : la comtoise dans son coin, les cadrans au mur, les pendules sur les gradins
      const uc=a1+.42;const zc=D>1.3?e0:h0,ec=D>1.3?1:.88;objet('comtoise',uc,-D+.24,zc,.0,ec);cadran(uc,-D+.24+.18*ec/.88,zc+1.45*ec/.88,.135*ec/.88,g);
      const rond=(u,z,r,c)=>{for(let j=0;j<10;j++){const f=q=>[u+r*Math.cos(q*Math.PI/5),z+r*Math.sin(q*Math.PI/5)],[x0,z0]=f(j),[x1,z1]=f(j+1);face([[u,-D+.058,z],[x0,-D+.058,z0],[x1,-D+.058,z1],[u,-D+.058,z]],[0,1,0],c);face([[x0,-D,z0],[x1,-D,z1],[x1,-D+.058,z1],[x0,-D+.058,z0]],[((x0+x1)/2-u)/r,0,((z0+z1)/2-z)/r],ton_(c,.8));}};
      let k=0;for(const [x,z,r] of [[.12,1.35,.15],[.5,1.52,.11],[.86,1.28,.17],[.34,.96,.12],[.68,.82,.1],[1.12,.86,.14],[1.2,1.5,.12]]){const u=a1+.85+x;if(u+r>mur-.12)continue;rond(u,h0+z,r+.025,[[120,76,44],[70,44,34],[176,140,66]][k%3]);cadran(u,-D+.062,h0+z,r,k+++g);}
      const ub=bout(-.62);boite(a+.1,ub-.1,-.62,-.42,h0,h0+.16,[108,40,48]);const nb=Math.floor((ub-a-.2)/.34);
      for(let k=0;k<nb;k++){const u=a+.27+k*.34,av=k%2,n=av?-.3:-.52,z=h0+(av?0:.16),c=[[126,80,46],[80,50,40],[150,112,58],[66,80,74]][(k+g)%4];
        if((k+g)%3===0){tour(u,n,z,[[.075,0],[.08,.02,c],[.012,.035,c]],8);boite(u-.055,u+.055,n-.03,n+.03,z+.03,z+.145,[186,150,70]);for(const d of [-.05,.02])boite(u+d,u+d+.03,n-.012,n+.012,z+.145,z+.17,[210,190,130]);cadran(u,n+.034,z+.088,.056,k+g);}
        else{boite(u-.13,u+.13,n-.06,n+.06,z,z+.035,ton_(c,.8));boite(u-.09,u+.09,n-.05,n+.05,z+.035,z+.24,c);boite(u-.11,u+.11,n-.06,n+.06,z+.24,z+.262,ton_(c,1.15));boite(u-.05,u+.05,n-.04,n+.04,z+.262,z+.3,c);cadran(u,n+.054,z+.145,.075,k+g);}}
      if(comptoir()){caisse(cv?co1-.28:co0+.28);const u=cv?co0+.28:co1-.28;tour(u,cn-.2,1.02,[[.11,0],[.12,.02,[80,50,40]],[.02,.03,[186,150,70]]],9);boite(u-.09,u+.09,cn-.25,cn-.15,1.05,1.3,[186,150,70]);boite(u-.06,u+.06,cn-.23,cn-.17,1.3,1.35,[210,190,130]);cadran(u,cn-.144,1.19,.08,g+1);}}
    else if(s===4){      // le primeur : des cageots penchés vers la rue, l'épicerie au mur, la balance sur le comptoir
      const PR=[['pomme',.95],['orange',1],['poire',1],['citron',1.05],['tomate',.95],['paprika',.9]],fin=bout(-.6)-a-.14,nb=Math.max(2,Math.floor(fin/.44)),pas=fin/nb;
      for(let e=0;e<2;e++)for(let k=0;k<nb;k++){const u=a+.1+(k+.5)*pas,n0=-.42-e*.24,n=n0,z=h0+.02+e*.17,q=(k+e*2+g)%8;if(e&&D<1.3)continue;
        if(!e&&q===6){for(const [x,o,t,y] of [[-.1,'citrouille',.3,.9],[.12,'citrouille',2,.66]])objet(o,u+x,n+.06,h0,t,y);continue;}if(q===7){for(let j=0;j<3;j++)objet('ananas',u-.13+j*.13,n+.04+(j&1)*.05,z,j,.85);continue;}
        boite(u-pas/2+.01,u+pas/2-.01,n-.12,n+.14,h0,z,[104,72,46],'nuv');      // le gradin
        const l=pas/2-.02;for(const [u0,u1,m0,m1] of [[-l,l,.1,.12],[-l,l,-.12,-.1],[-l,-l+.015,-.12,.12],[l-.015,l,-.12,.12]])boite(u+u0,u+u1,n+m0,n+m1,z,z+.075,[172,124,76]);boite(u-l,u+l,n-.1,n+.1,z,z+.02,[96,66,42],'h');
        if(q===6){for(let j=0;j<4;j++)objet('chou',u-l+.09+j*(2*l-.18)/3,n+(j&1?.03:-.03),z+.02,j,.72);continue;}
        const [o,y]=PR[q],c=Math.floor((2*l-.03)/.088);for(let i=0;i<2;i++)for(let j=0;j<c;j++)objet(o,u-l+.06+j*(2*l-.12)/(c-1),n-.045+i*.09,z+.02+(1-i)*.02,al(k,e,i,j)*6,y);
        boite(u-.05,u+.05,n+.12,n+.125,z-.01,z+.055,[242,234,206],'n');boite(u-.03,u+.03,n+.125,n+.127,z+.015,z+.03,[90,60,60],'n');}      // l'étiquette du prix
      const H=D>1.3?[1.06,1.46,1.86]:[h0+.62,h0+1.05,h0+1.44],u0=a1+.08,u1=mur-.08;etagere(u0,u1,H,.26,2.24);
      H.forEach((z,e)=>{let u=u0+.14;for(let k=0;u<u1-.1;k++){const o=e===2?(k%5===4?'miel':k&1?'vinb':'vinr'):['bocalA','bocalD','bocalC','miel','bocalB'][(k+e*2+g)%5];if(al(e,k)<.08){u+=.16;continue;}objet(o,u,-D+.13,z,al(e,k,1),e===2&&o!=='miel'?.92:o==='miel'?1.3:1);u+=e===2&&o!=='miel'?.115:.175;}});
      if(comptoir([112,122,84])){caisse(cv?co1-.28:co0+.28);const u=cv?co0+.32:co1-.32,l=[186,150,70];tour(u,cn-.2,1.02,[[.1,0],[.1,.03,[60,54,56]],[.015,.05,l],[.015,.24,l]],8);boite(u-.2,u+.2,cn-.21,cn-.19,1.24,1.26,l);for(const d of [-.18,.18]){tour(u+d,cn-.2,1.12,[[.02,0],[.09,.03,l],[.085,.032,ton_(l,.6)],[0,.02,ton_(l,.6)]],8);for(const q of [-.06,.06])boite(u+d+q-.003,u+d+q+.003,cn-.2,cn-.195,1.15,1.25,l,'n');}objet('pomme',u-.18,cn-.2,1.14,1,.8);}}
    else if(s===5){      // la fleuriste : des seaux de fleurs, des plantes en pot, et des paniers suspendus
      const F=[['tulipeR','tulipeJ'],['anemoneV','tulipeV'],['tulipeR','anemoneR'],['tulipeJ','anemoneJ'],['tulipeV','anemoneR'],['anemoneR','tulipeJ']],zc=[[126,140,150],[96,118,104],[150,132,96]],fin=bout(-.56)-a-.1,nb=Math.max(2,Math.floor(fin/.36)),pas=fin/nb;
      const seau=(u,n,z,q,e=1)=>{const c=zc[q%3];tour(u,n,z,[[.085*e,0],[.115*e,.2*e,c],[.12*e,.21*e,ton_(c,1.25)],[.1*e,.2*e,ton_(c,.5)],[0,.19*e,[52,72,48]]],8);for(let j=0;j<6;j++){const t=j*1.05+q,rr=j?.062*e:0;objet(F[q%6][j%2],u+Math.cos(t)*rr,n+Math.sin(t)*rr,z+.13*e+(j?0:.05),t,.8*e*(.9+al(q,j)*.25));}};
      for(let k=0;k<nb;k++){const u=a+.08+(k+.5)*pas,q=(k*5+g)%6;if((k+g)%4===3){objet('plante'+(1+(k+g)%3),u,-.36,h0,k,.95);objet('plante'+(1+(k+g+1)%3),u+.03,-.56,h0,k,1.15);continue;}seau(u,(k&1)?-.36:-.48,h0,q);}
      const H=D>1.3?[.7,1.2,1.7]:[h0+.75,h0+1.25],u0=a1+.08,u1=mur-.08;etagere(u0,u1,H,.3,D>1.3?1.9:h0+1.3);
      H.forEach((z,e)=>{let k=0;for(let u=u0+.2;u<u1-.14;u+=.3,k++){const q=(k*2+e+g)%5;if(q<3)objet('plante'+(q+1),u,-D+.16,z,k,1);else if(q===3)objet('vase1',u,-D+.16,z,0,.8);else{objet('pot_p',u,-D+.16,z,0,.8);for(let j=0;j<4;j++)objet(F[(k+e)%6][j&1],u+Math.cos(j*1.6)*.045,-D+.16+Math.sin(j*1.6)*.045,z+.09,j,.5);}}});
      if(comptoir([150,132,120])){caisse(cv?co1-.28:co0+.28);seau(cv?co0+.28:co1-.28,cn-.22,1.02,(g+3)%6,.8);}
      for(const x of [.24,.76]){const u=a+(b-a)*x,n=-.66,z=h1-.42;if(coin&&u>bout(n)-.2)continue;boite(u-.004,u+.004,n,n+.006,z+.1,h1+.1,[70,60,50],'n');tour(u,n,z,[[.05,0],[.12,.07,[122,84,54]],[.125,.1,[146,102,66]],[0,.1,[52,72,48]]],8);for(let j=0;j<7;j++){const t=j*.9,x=Math.cos(t),y=Math.sin(t),v=[[88,140,80],[112,160,92],[72,120,72]][j%3];face([[u,n,z+.1],[u+x*.12-y*.03,n+y*.12+x*.03,z+.17],[u+x*.2,n+y*.2,z+.02-(j&1)*.08],[u+x*.12+y*.03,n+y*.12-x*.03,z+.17]],[x*.5,y*.5,.7],v);}if(1)for(let j=0;j<3;j++)objet(['anemoneR','anemoneJ','anemoneV'][(j+g)%3],u+(j-1)*.05,n+.03,z+.08,j,.4);}}
    else if(s===6){      // les jouets : un train sur ses rails, des soldats, un cerf-volant, des paquets
      const fin=bout(-.6),n=-.4,u0=a+.12,u1=fin-.08;for(const d of [-.035,.035])boite(u0,u1,n+d-.005,n+d+.005,h0+.012,h0+.024,[136,140,146]);for(let u=u0;u<u1-.02;u+=.07)boite(u,u+.025,n-.06,n+.06,h0,h0+.012,[104,72,46],'nh');
      let u=u0+.24;objet('loco',u,n,h0+.024,Math.PI*0,.98);u+=.3;objet('tender',u,n,h0+.024,0,1);for(u+=.27;u<u1-.12;u+=.33)objet('wagon',u,n,h0+.024,0,1);
      let k=0;for(let v=a+.2;v<bout(-.66)-.12;v+=.27,k++){const q=(k+g)%5;if(q<2){objet('soldat',v,-.6,h0,.1-al(k)*.2,.9);continue;}
        if(q===2){const c=[[168,62,58],[70,104,142],[206,164,76],[92,132,92]];for(const [x,z,j] of [[-.075,0,0],[.02,0,1],[-.03,.085,2]])boite(v+x-.02,v+x+.065,-.64,-.555,h0+z,h0+z+.082,c[(j+k)%4]);continue;}
        if(q===3){tour(v,-.6,h0,[[0,0],[.06,.015,[176,66,60]],[.095,.06,[176,66,60]],[.1,.1,[232,216,176]],[.095,.14,[70,104,142]],[.06,.185,[70,104,142]],[0,.2,[70,104,142]]],10);continue;}
        tour(v,-.6,h0,[[.1,0],[.1,.02,[206,164,76]],[.095,.02,[168,62,58]],[.095,.13,[168,62,58]],[.1,.13,[206,164,76]],[.1,.15,[206,164,76]],[0,.15,[238,226,196]]],11);}
      const H=D>1.3?[.68,1.12,1.56,1.96]:[h0+.6,h0+1.02],w0=a1+.08,w1=mur-.08;etagere(w0,w1,H,.3,D>1.3?2.0:h0+1.05);
      H.forEach((z,e)=>{if(z>1.9)return;let k=0;for(let v=w0+.2;v<w1-.16;v+=.31,k++){const q=(k*3+e*2+g)%6;if(q===0)objet('cadeau1',v,-D+.16,z,.2,.95);else if(q===1)objet('cadeau2',v,-D+.16,z,0,.9);else if(q===2)objet('soldat',v,-D+.16,z,0,.95);
        else if(q===3){const c=couv(k,e);boite(v-.12,v+.12,-D+.04,-D+.24,z,z+.1,c);boite(v-.1,v+.1,-D+.05,-D+.23,z+.1,z+.18,couv(k,e,2));boite(v-.05,v+.05,-D+.24,-D+.242,z+.03,z+.08,[238,226,196],'n');}
        else if(q===4)tour(v,-D+.16,z,[[0,0],[.055,.012,[92,132,92]],[.09,.06,[92,132,92]],[.09,.11,[232,216,176]],[.055,.165,[206,164,76]],[0,.18,[206,164,76]]],9);
        else{for(let j=0;j<5;j++)tour(v,-D+.16,z+j*.045,[[.1-j*.017,0],[.1-j*.017,.042,[[168,62,58],[206,164,76],[92,132,92],[70,104,142],[132,86,140]][j]],[0,.042,[[168,62,58],[206,164,76],[92,132,92],[70,104,142],[132,86,140]][j]]],9);}}});
      if(comptoir([150,72,60])){caisse(cv?co1-.28:co0+.28);objet('cadeau2',cv?co0+.3:co1-.3,cn-.2,1.02,.2,1.1);}
      {const x=a+(b-a)*.76,y=h1-.4,z=-.5;if(!coin||x<bout(z)-.2){for(const [p,q,c] of [[[-.14,0],[0,-.24],[70,104,142]],[[0,-.24],[.14,0],[206,164,76]],[[.14,0],[0,.16],[70,104,142]],[[0,.16],[-.14,0],[168,62,58]]])face([[x,z,y],[x+p[0],z,y+p[1]],[x+q[0],z,y+q[1]],[x,z,y]],[0,1,0],c);for(let j=0;j<4;j++)boite(x-.03+(j&1)*.02,x+.02+(j&1)*.02,z,z+.004,y-.3-j*.07,y-.27-j*.07,[[168,62,58],[232,216,176]][j&1],'n');}}}
    else if(s===7){      // le café : deux guéridons derrière la vitre ; au fond le comptoir, son dessus de zinc, ses tabourets et sa barre de cuivre ; derrière, les bouteilles devant un miroir, sous la pendule
      const zi=[186,194,192],cu=[196,140,78],ac=[84,50,38],pan=[126,80,52],noir=[52,46,50];
      boite(a1,mur,-D,-D+.03,e0,1.1,ac,'nh');face([[a1+.03,-D,e0],[a1+.03,-.2,e0],[a1+.03,-.2,1.1],[a1+.03,-D,1.1]],[1,0,0],ac);if(!coin)face([[mur-.03,-D,e0],[mur-.03,-.2,e0],[mur-.03,-.2,1.1],[mur-.03,-D,1.1]],[-1,0,0],ac);
      for(let x=0;x<9;x++)for(let y=0;y<6;y++)if((x+y)&1){const u0=a1+(mur-a1)*x/9,u1=a1+(mur-a1)*(x+1)/9,n0=-D+(D-.2)*y/6,n1=n0+(D-.2)/6;face([[u0,n0,e0+.004],[u1,n0,e0+.004],[u1,n1,e0+.004],[u0,n1,e0+.004]],[0,0,1],[92,72,68]);}      // le carrelage en damier
      const gueridon=(u,n)=>{tour(u,n,e0,[[.17,0],[.17,.02,noir],[.025,.05,noir],[.025,.6,noir],[.28,.6,noir],[.29,.63,cu],[0,.632,[222,214,196]]],12);objet('tasse',u-.1,n+.08,e0+.63,1,.95);objet('tasse',u+.12,n-.06,e0+.63,4,.95);},ch=[.62,.58,.62];
      for(const x of [.22,.8]){const u=a+(b-a)*x;if(coin&&u>bout(-.55)-.35)continue;gueridon(u,-.52);objet('chaise',u-.42,-.55,e0,Math.PI/2,.9,ch);objet('chaise',u+.42,-.5,e0,-Math.PI/2,.9,ch);}
      if(D>1.6){const u0=a1+.25,u1=mur-.5,n1=-D+.98,z1=1.13;
        boite(u0,u1,n1-.5,n1,e0,z1-.05,ac,'nuv');for(let u=u0+.05;u<u1-.12;u+=.3){const x1=Math.min(u1-.05,u+.25);boite(u,x1,n1,n1+.015,e0+.14,z1-.12,pan,'nhbuv');boite(u+.04,x1-.04,n1+.015,n1+.02,e0+.2,z1-.18,ton_(pan,1.25),'n');}
        boite(u0-.05,u1+.05,n1-.55,n1+.07,z1-.05,z1,zi);boite(u0-.05,u1+.05,n1+.07,n1+.074,z1-.042,z1-.008,ton_(zi,1.2),'n');boite(u0,u1,n1+.1,n1+.125,e0+.16,e0+.185,cu,'nh');      // la barre où l'on pose le pied
        for(let u=u0+.25;u<u1-.1;u+=.52)tour(u,n1+.27,e0,[[.13,0],[.13,.02,noir],[.02,.04,noir],[.02,.62,noir],[.13,.63,[146,54,50]],[.14,.68,[146,54,50]],[0,.7,[170,70,60]]],9);
        // les tireuses : une arcade de cuivre et trois becs
        const ut=(u0+u1)/2;for(const d of [-.17,.17])boite(ut+d-.018,ut+d+.018,n1-.24,n1-.2,z1,z1+.26,cu);boite(ut-.2,ut+.2,n1-.25,n1-.19,z1+.25,z1+.3,ton_(cu,1.15));for(const d of [-.1,0,.1]){boite(ut+d-.012,ut+d+.012,n1-.19,n1-.15,z1+.2,z1+.25,cu);boite(ut+d-.014,ut+d+.014,n1-.23,n1-.21,z1+.3,z1+.4,[[70,100,84],[146,54,50],[60,72,110]][Math.round(d*10)+1]);}
        // le percolateur, les verres retournés et les tasses
        const up=cv?u1-.22:u0+.22;tour(up,n1-.27,z1,[[.15,0],[.15,.04,ton_(cu,.7)],[.13,.05,cu],[.13,.34,cu],[.1,.41,ton_(cu,1.15)],[.03,.46,cu],[.02,.52,[230,200,120]],[0,.53,[230,200,120]]],10);
        const uv=cv?u0+.2:u1-.2;for(let j=0;j<4;j++)tour(uv+(j-1.5)*.085,n1-.12-(j&1)*.09,z1,[[.028,0],[.034,.1,[190,214,214]],[0,.1,[214,230,226]]],6);}
      const H=D>1.3?[1.36,1.74]:[h0+.9,h0+1.26],w0=a1+.2,w1=mur-.2;boite(w0-.04,w1+.04,-D,-D+.03,H[0]-.14,H[1]+.42,ac,'nhuv');boite(w0,w1,-D+.03,-D+.034,H[0]-.1,H[1]+.38,[146,164,166],'n');for(let j=0;j<4;j++){const x=w0+(w1-w0)*(j+.15)/4;face([[x,-D+.036,H[0]-.1],[x+.1,-D+.036,H[0]-.1],[x+.28,-D+.036,H[1]+.38],[x+.18,-D+.036,H[1]+.38]],[0,1,0],[172,188,188]);}
      const mi=(w0+w1)/2;for(const z of H){boite(w0,w1,-D,-D+.18,z-.03,z,pan,'nhb');let k=0;for(let u=w0+.1;u<w1-.06;u+=.105,k++){if(al(k,z*9|0)<.1||z===H[1]&&Math.abs(u-mi)<.2)continue;objet(k%3?'vinr':'vinb',u,-D+.1,z,k,.95);}}
      tour(mi,-D+.05,H[1],[[.05,0],[.05,.03,pan]],6);for(let j=0;j<12;j++){const f=t=>[mi+.17*Math.cos(t),-D+.06,H[1]+.19+.17*Math.sin(t)],t0=j*Math.PI/6;face([f(t0),f(t0),f(t0+Math.PI/6),[mi,-D+.06,H[1]+.19]],[0,1,0],cu);}cadran(mi,-D+.066,H[1]+.19,.14,g);}
    else if(s===8){      // le bureau de poste : au fond le tri, un casier plein de lettres ; devant, le guichet et ses grilles de laiton ; à la vitre, des colis
      const la=[206,168,84],pa=[[196,156,104],[178,136,88],[212,176,124]],let_=[[238,232,214],[228,214,184],[206,216,232],[240,226,196]],u0=a1+.1,u1=mur-.1,z0=D>1.3?1.12:h0+.5,nz=5,pz=.2,nu=Math.max(4,Math.round((u1-u0)/.19)),pu=(u1-u0)/nu;
      boite(u0,u1,-D,-D+.03,z0,z0+nz*pz,[70,48,34],'n');for(let i=0;i<=nu;i++)boite(u0+i*pu-.009,u0+i*pu+.009,-D+.03,-D+.2,z0,z0+nz*pz,bois,'nuv');for(let j=0;j<=nz;j++)boite(u0,u1,-D+.03,-D+.21,z0+j*pz-.012,z0+j*pz+.012,ton_(bois,1.2),'nhb');
      for(let i=0;i<nu;i++)for(let j=0;j<nz;j++){const q=al(i,j,3);if(q<.22)continue;const n=1+(q*3|0);for(let k=0;k<n;k++){const x=u0+i*pu+.025+k*.034;boite(x,x+.026,-D+.05,-D+.17-.012*k,z0+j*pz+.012,z0+j*pz+.13+al(i,j,k)*.035,let_[hache(g,i,j,k)%4],'nhv');}}
      boite(u0-.03,u1+.03,-D,-D+.24,z0+nz*pz+.01,z0+nz*pz+.07,ton_(bois,1.3),'nb');cadran(um,-D+.03,Math.min(h1-.24,z0+nz*pz+.27),.16,g+1);
      if(D>1.6){const n=-D+1.05,A=a1+.1,Z=mur-.1;boite(A,Z,n-.4,n,e0,1.04,bois,'nuv');for(let u=A+.08;u<Z-.2;u+=.42)boite(u,Math.min(Z-.06,u+.34),n,n+.014,e0+.16,.9,ton_(bois,1.2),'nh');boite(A-.03,Z+.03,n-.44,n+.05,1.04,1.09,ton_(bois,1.4));
        const nb=Math.max(1,Math.round((Z-A)/.95)),l=(Z-A)/nb;for(let i=0;i<=nb;i++)boite(A+i*l-.02,A+i*l+.02,n-.06,n-.02,1.09,1.92,la,'nuv');boite(A,Z,n-.07,n-.01,1.88,1.95,la,'nhb');for(let i=0;i<nb;i++){const v=A+i*l;boite(v,v+l,n-.055,n-.03,1.44,1.465,la,'nh');for(let u=v+.09;u<v+l-.04;u+=.09)boite(u-.006,u+.006,n-.05,n-.036,1.465,1.88,la,'n');}      // sous la grille, le passage de la main
        const x=A+l*.5;boite(x-.13,x+.13,n-.3,n-.08,1.09,1.12,[70,56,48]);boite(x-.02,x+.02,n-.21,n-.17,1.12,1.3,la);boite(x-.1,x+.1,n-.27,n-.11,1.3,1.315,la);}
      const P=[[a+.3,-.46,.34,.24,.24,0],[a+.26,-.44,.24,.18,.16,.24],[um+.02,-.42,.26,.2,.18,0],[b-.36,-.46,.4,.26,.2,0],[b-.42,-.46,.28,.2,.15,.2]];P.forEach(([u,n,l,p,z,y],k)=>{if(coin&&u+l/2>bout(n-p/2)-.05)return;const c=pa[(k+g)%3],h=h0+y;boite(u-l/2,u+l/2,n-p/2,n+p/2,h,h+z,c);boite(u-.012,u+.012,n+p/2,n+p/2+.004,h,h+z,[236,226,200],'n');boite(u-l/2,u+l/2,n+p/2,n+p/2+.005,h+z*.5-.01,h+z*.5+.01,[236,226,200],'n');boite(u-.012,u+.012,n-p/2,n+p/2,h+z,h+z+.004,[236,226,200],'h');boite(u+l*.2,u+l*.42,n+p/2,n+p/2+.006,h+z*.62,h+z*.88,[196,60,52],'n');});}
    // les montants de la vitre
    B.mat(G,K_UNI,DEVANT[s]);for(const [p,q] of s===8?[]:[[a,a+.05],[um-.035,um+.035],[b-.05,b]])w.boite(p,q,-.14,-.07,h0,h1,undefined,'hb');
    w.boite(a,b,-.14,-.07,h0,h0+.06,undefined,'b');w.boite(a,b,-.14,-.07,h1-.42,h1-.38);w.boite(a,b,-.14,-.07,h1-.05,h1,undefined,'h');
  }
});
