// ---------------------------------------------------------------------------------------------
// Le ballon de l'aéropostale : une sphère à fuseaux rouges et crème sous son filet, un cercle de charge, une nacelle d'osier.
// C'est un ballon à gaz, sans brûleur : on monte en jetant du lest, on descend en ouvrant la soupape.
// Le maillage est fait autour d'un point : le pied de la nacelle quand elle est posée, l'œil du joueur quand il est dedans (y0 : hauteur du plancher).
// ---------------------------------------------------------------------------------------------
const NAC={l:.68,h:1.05,cercle:2.35,r:3.5,yc:8.9};                                        // demi-côté et hauteur de la nacelle ; hauteur du cercle ; rayon et hauteur du ballon
const CHAT=['...........','.nn.....nn.','.nnn...nnn.','.nnnnnnnnn.','.nyynnnyyn.','.nyonnnoyn.','.nnnnpnnnn.','..nnnnnnn..','...rrrrr...','.....g.....'],CHATC={n:[34,32,48],y:[238,186,40],o:[20,20,30],r:[206,52,44],p:[216,138,144],g:[214,160,52]};
class Greement extends Pantin{
  constructor(M,l,y0=0){super(M,K_UNI,l);this.y0=y0;this.pose(0,0,0,[0,y0,0]);}
  q4(P,d,c,g){this.quad(P,d,c,g);}
  corde(a,b,w,c=[222,196,140]){const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d)||1,u=d.map(v=>v/L),x=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],p=[u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]],n=Math.hypot(...p),e=p.map(v=>v/n*w),f=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];
    for(const q of [e,f])this.quad([a.map((v,i)=>v-q[i]),a.map((v,i)=>v+q[i]),b.map((v,i)=>v+q[i]),b.map((v,i)=>v-q[i])],[0,1,0],c);}
  objet(nom,x,y,z,e=1,t=0,te){const o=OBJETS[nom],c=Math.cos(t),s=Math.sin(t),V=[];for(let i=0;i<o.v.length;i+=3){const a=o.v[i]*e/1000,b=o.v[i+1]*e/1000,d=o.v[i+2]*e/1000;V.push([x+a*c+d*s,y+b,z-a*s+d*c]);}
    for(let i=0;i<o.c.length;i++){const P=[0,1,2].map(j=>V[o.f[3*i+j]]),a=P[1].map((v,j)=>v-P[0][j]),b=P[2].map((v,j)=>v-P[0][j]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1,k=[0,1,2].map(j=>Math.min(255,o.p[3*o.c[i]+j]*(te?te[j]:1))|0);
      this.quad([...P,P[2]],n.map(v=>v/l),k);}}
  nacelle(sacs,lest){const {l,h,cercle}=NAC,O=[[156,112,66],[132,92,52],[112,76,44]],B=[92,60,38],n=12,m=11;
    // l'osier : un damier de brins, plus sombre à l'intérieur
    for(let f=0;f<4;f++){const c=[1,0,-1,0][f],s=[0,1,0,-1][f],P=(u,y,d)=>[u*c+d*s,y,-u*s+d*c];
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=-l+2*l*i/n,b=-l+2*l*(i+1)/n,y=.04+(h-.1)*j/m,z=.04+(h-.1)*(j+1)/m,k=O[((i>>1)+j)%2];this.quad([P(a,y,l),P(b,y,l),P(b,z,l),P(a,z,l)],[s,0,c],k);this.quad([P(a,y,l-.05),P(b,y,l-.05),P(b,z,l-.05),P(a,z,l-.05)],[-s,0,-c],k.map(v=>v*.66|0));}
      const bo=(u0,u1,y0,y1,d0,d1,co)=>{const e=[P(u0,y0,d0),P(u1,y0,d1),P(u0,y0,d1),P(u1,y0,d0)],x=e.map(v=>v[0]),z=e.map(v=>v[2]);this.b(Math.min(...x),Math.max(...x),y0,y1,Math.min(...z),Math.max(...z),co);};
      bo(-l-.04,l+.04,h-.07,h+.05,l-.09,l+.05,B);bo(-l-.02,l+.02,0,.09,l-.06,l+.03,B);bo(l-.07,l+.03,.05,h,l-.07,l+.03,O[2]);}
    this.quad([[-l,.05,-l],[l,.05,-l],[l,.05,l],[-l,.05,l]],[0,1,0],[88,62,40]);this.quad([[-l,0,-l],[l,0,-l],[l,0,l],[-l,0,l]],[0,-1,0],[60,42,28]);
    // le cercle de charge, et les huit cordes qui portent la nacelle
    const N=12,rc=.52,C=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];for(let i=0;i<N;i++){const a=2*Math.PI*i/N,b=2*Math.PI*(i+1)/N,m=(a+b)/2,W=[104,70,44];this.quad([C(a,rc+.05,cercle-.05),C(b,rc+.05,cercle-.05),C(b,rc+.05,cercle+.05),C(a,rc+.05,cercle+.05)],[Math.sin(m),0,Math.cos(m)],W);this.quad([C(a,rc-.05,cercle-.05),C(b,rc-.05,cercle-.05),C(b,rc-.05,cercle+.05),C(a,rc-.05,cercle+.05)],[-Math.sin(m),0,-Math.cos(m)],W);
      this.quad([C(a,rc-.05,cercle-.05),C(b,rc-.05,cercle-.05),C(b,rc+.05,cercle-.05),C(a,rc+.05,cercle-.05)],[0,-1,0],[74,48,32]);this.quad([C(a,rc-.05,cercle+.05),C(b,rc-.05,cercle+.05),C(b,rc+.05,cercle+.05),C(a,rc+.05,cercle+.05)],[0,1,0],[126,88,56]);}
    for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,x=Math.max(-l,Math.min(l,1.5*l*Math.sin(a))),z=Math.max(-l,Math.min(l,1.5*l*Math.cos(a)));this.corde([x,h,z],C(a,rc,cercle),.014);}
    // ce qui pend aux bords : les sacs postaux encore à livrer ; dedans, le lest, une corde lovée, la lanterne et la casquette
    const Q=[[.36,l+.16,0],[-.36,l+.16,0],[.36,l+.16,1],[-.36,l+.16,1],[.36,l+.16,2],[-.36,l+.16,2]];for(let i=0;i<Math.min(sacs,6);i++){const [u,d,f]=Q[i],c=[1,0,-1,0][f+1],s=[0,1,0,-1][f+1],x=u*c+d*s,z=-u*s+d*c;this.objet('sac',x,h-.72,z,.95,i);this.corde([x,h-.16,z],[x*.86,h+.04,z*.86],.014);}
    for(let i=0;i<Math.ceil(lest*4);i++)this.objet('lest',[-.42,.42,-.4,.4][i],.06+(i>1?.16:0),-.42,.3,i*1.7);
    this.objet('corde',.4,.06,.36,.8,.4);
    {const x=.3,z=l-.02;this.b(x-.13,x+.13,h+.05,h+.14,z-.13,z+.11,[44,62,128]);this.b(x-.12,x+.12,h+.13,h+.19,z-.12,z+.09,[58,80,158]);this.b(x-.12,x+.12,h+.05,h+.075,z-.23,z-.1,[22,24,40]);this.b(x-.02,x+.02,h+.09,h+.13,z-.145,z-.13,[232,188,80]);}
    this.objet('lampion',0,cercle-.5,rc,.95,0);return this;}
  ballon(){const {cercle,r,yc}=NAC,n=12,m=10,pt=(a,b,e=0)=>[Math.sin(a)*Math.cos(b)*(r+e),yc+Math.sin(b)*(r+e),Math.cos(a)*Math.cos(b)*(r+e)],R=[222,60,46],W=[252,238,204],CO=[226,200,142],p=Math.PI;
    const lat=j=>-p/2+p*j/m;for(let i=0;i<n;i++)for(let s=0;s<2;s++){const a=2*p*(i+s/2)/n,b=2*p*(i+(s+1)/2)/n;for(let j=0;j<m;j++){const u=lat(j),v=lat(j+1),c=(a+b)/2,d=(u+v)/2;this.quad([pt(a,u),pt(b,u),pt(b,v),pt(a,v)],[Math.sin(c)*Math.cos(d),Math.sin(d),Math.cos(c)*Math.cos(d)],i%2?W:R);}}
    // le filet : des losanges du haut du ballon jusqu'aux pattes-d'oie, puis des cordes jusqu'au cercle
    const N=16,Y=[1.32,1.0,.68,.36,.04,-.28,-.6],na=(i,j)=>pt(2*p*(i+(j&1)/2)/N,Y[j],.05);for(let i=0;i<N;i++){for(let j=0;j+1<Y.length;j++){const o=j&1;this.fil(na(i,j),na(i,j+1),yc);this.fil(na(i,j),na(i+(o?1:-1),j+1),yc);}}
    for(let i=0;i<8;i++){const a=2*p*(i+.25)/8,A=[Math.sin(a)*.52,cercle,Math.cos(a)*.52],g=pt(a,-.86,.05),h=g;this.fil(na(2*i,6),h,yc);this.fil(na(2*i+1,6),h,yc);this.corde(h,A,.018,CO);}
    for(let i=0;i<8;i++){const a=2*p*i/8,b=2*p*(i+1)/8,t=.2,y0=yc-r-1.3,P=(q,y)=>[Math.sin(q)*t,y,Math.cos(q)*t];this.quad([P(a,y0),P(b,y0),P(b,yc-r+.05),P(a,yc-r+.05)],[Math.sin((a+b)/2),0,Math.cos((a+b)/2)],[232,220,190]);}
    this.corde([0,yc-r-1.3,0],[.1,cercle+.2,.1],.012,[196,60,50]);this.fanion();return this;}
  fil(a,b,yc){const c=a.map((v,i)=>(v+b[i])/2),n=[c[0],c[1]-yc,c[2]],l=Math.hypot(...n),u=b.map((v,i)=>v-a[i]),w=.034,x=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]],m=Math.hypot(...x)||1,e=x.map(v=>v/m*w),k=n.map(v=>v/l*.06),A=a.map((v,i)=>v+k[i]*.4),B=b.map((v,i)=>v+k[i]*.4),M=c.map((v,i)=>v+k[i]);
    this.quad([A.map((v,i)=>v-e[i]),A.map((v,i)=>v+e[i]),M.map((v,i)=>v+e[i]),M.map((v,i)=>v-e[i])],n.map(v=>v/l),[226,200,142]);this.quad([M.map((v,i)=>v-e[i]),M.map((v,i)=>v+e[i]),B.map((v,i)=>v+e[i]),B.map((v,i)=>v-e[i])],n.map(v=>v/l),[226,200,142]);}
  // le fanion blanc à tête de chat, pendu au filet : on le voit des deux côtés
  fanion(){const {r,yc}=NAC,x=r*.98,p=.085,w=13,h=17,y1=yc-r-.15,z=0,X=i=>(i-w/2)*p,Y=j=>y1-j*p;this.corde([x,yc-.3,z],[x,y1+.05,z],.016);this.b(x+X(-.4),x+X(w+.4),y1,y1+.05,-.03,.03,[104,70,44]);
    for(const s of [1,-1]){const q=(i0,j0,i1,j1,c,e)=>this.quad([[x+X(i0),Y(j1),s*e],[x+X(i1),Y(j1),s*e],[x+X(i1),Y(j0),s*e],[x+X(i0),Y(j0),s*e]],[0,0,s],c);q(0,0,w,13,[240,238,232],.012);for(let j=0;j<4;j++){const t=(j+1)*1.4;q(0,13+j,w/2-t+.6,14+j,[240,238,232],.012);q(w/2+t-.6,13+j,w,14+j,[240,238,232],.012);}
      CHAT.forEach((l,j)=>[...l].forEach((c,i)=>CHATC[c]&&q(i+1,j+1.5,i+2,j+2.5,CHATC[c],.02)));}}
}
// la balise : un anneau de toile rouge et blanc sur la chaussée, et une colonne de lumière qu'on voit par-dessus les toits
function baliseDe(M,l,t){const p=new Greement(M,l,0),n=16,pt=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;p.quad([pt(a,2.5,.3),pt(b,2.5,.3),pt(b,3.5,.12),pt(a,3.5,.12)],[0,1,0],i%2?[240,232,214]:[232,58,44],K_FEU);}
  return p.B;}
function colonneDe(M,l,h){const p=new Greement(M,l,0);for(let i=0;i<10;i++){const y=1+i*h/10,z=1+(i+1)*h/10,w=.13*(1-i/14);p.b(-w,w,y,z,-w,w,[255,96-4*i,72-2*i],K_FEU);}return p.B;}
