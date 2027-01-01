// ---------------------------------------------------------------------------------------------
// Le pliage : six carrés en croix, repliés le long des rues en un cube, qui se gonfle en globe.
// C'est exactement le pavage {4,3} de l'envers : un carré par carrefour, trois carrés autour de chaque pâté.
// Les trois rues sont trois grands cercles. Leurs noms sont écrits à cheval sur les bords des carrés : à plat, ceux des bords libres sont coupés en deux ; plié, chaque nom se recompose.
// ---------------------------------------------------------------------------------------------
class Pli{
  constructor(cv){this.cv=cv;this.g=cv.getContext('2d');
    // les douze bords du cube : deux carrés, et la direction de la rue dans chacun ; la rue est donnée par l'axe perpendiculaire aux deux centres
    const F=[(u,v)=>[u,v,-1],(u,v)=>[1,v,u],(u,v)=>[-1,v,u],(u,v)=>[u,1,v],(u,v)=>[u,-1,v],(u,v)=>[-u,v,1]],S=[[1,1],[1,1],[-1,1],[1,1],[1,-1],[1,1]],E=[];
    F.forEach((f,i)=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const m=f(...d).join();F.forEach((h,j)=>{if(j<=i)return;for(const e of [[1,0],[-1,0],[0,1],[0,-1]])if(h(...e).map(x=>x+0).join()===m){const a=f(0,0),b=h(0,0),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]].map(Math.abs);
      let x={i,d,j,e,rue:n[1]?0:n[0]?1:2};const D=[d[0]*S[i][0],d[1]*S[i][1]];if(D[0]+D[1]<0)x={i:j,d:e,j:i,e:d,rue:x.rue};E.push(x);}});}));this.bords=E;this.sens=S;}
  // la lettre à l'abscisse s du nom (de -1, au milieu du premier carré, à 1, au milieu du second) : sa face, sa place, l'avant et le haut
  lettre(b,s){const S=this.sens,un=s<0,i=un?b.i:b.j,c=un?b.d:b.e,k=un?1+s:1-s,a=un?c:[-c[0],-c[1]],D=[a[0]*S[i][0],a[1]*S[i][1]];return {i,p:[c[0]*k,c[1]*k],a,h:[-D[1]*S[i][0],D[0]*S[i][1]]};}
  // Le verso, qu'on ne voit qu'en dépliant dans l'ordre : les six carrefours de la ville plane autour de la Poste. Les noms, de gauche à droite et de bas en haut quand on regarde ce côté-là ; places comptées sur la feuille à plat, côté recto.
  nomsVerso(){const n=this.dos,l=(s,x,y,h,m)=>({s,x,y,h,m});return !n?[]:[l(n.h0,1,0,1,1.5),l(n.h0,-1,0,1,1.5),l(n.h0,3,0,1,1.5),l(n.v0,0,1,0,1.5),l(n.v0,0,-1,0,1.5),l(n.vg,2,.6,0,.72),l(n.vd,-2,.6,0,.72),l(n.vgg,4,.6,0,.72),l(n.hh,.6,2,1,.72),l(n.hh,-.6,2,1,.72),l(n.hb,.6,-2,1,.72),l(n.hb,-.6,-2,1,.72)];}
  // vs : null quand on plie ; en dépliant, les secondes depuis que la feuille est à plat (elle se retourne, puis on plonge vers la Poste)
  dessine(t,larg,haut,vs=null){
    const R=larg/haut,H=R<1?Math.round(320/R):320,W=R<1?320:Math.round(320*R),cv=this.cv,g=this.g;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const dou=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);},{plie,ferme,globe,fin}=PLIAGE;
    const q=dou(plie,ferme-.1),s=dou(ferme,globe),z=dou(globe-.1,fin-.35),th=q*Math.PI/2,c=Math.cos(th),n=Math.sin(th),c2=Math.cos(2*th),n2=Math.sin(2*th);
    g.fillStyle='#0a1a4c';g.fillRect(0,0,W,H);g.fillStyle='#10266a';for(let i=0;i<W;i+=16)g.fillRect(i,0,1,H);for(let i=0;i<H;i+=16)g.fillRect(0,i,W,1);      // la table à dessin
    this.replie=s<.02;const vt=(a,b)=>{const x=Math.max(0,Math.min(1,((vs||0)-a)/(b-a)));return x*x*(3-2*x);},tour=vt(.35,1.75)*Math.PI,plonge=vt(2.7,4.1),cT=Math.cos(tour),sT=Math.sin(tour),deux=vs!==null;
    // les six carrés, de demi-côté 1, attachés par leurs bords ; z s'éloigne de nous
    const F=[(u,v)=>[u,v,0],(u,v)=>[1+(u+1)*c,v,(u+1)*n],(u,v)=>[-1-(u+1)*c,v,(u+1)*n],(u,v)=>[u,1+(v+1)*c,(v+1)*n],(u,v)=>[u,-1-(v+1)*c,(v+1)*n],(u,v)=>[1+2*c+(u+1)*c2,v,2*n+(u+1)*n2]];
    const la=.62*q*(1-z),lb=-.42*q*(1-z),ca=Math.cos(la),sa=Math.sin(la),cb=Math.cos(lb),sb=Math.sin(lb),dec=-(1-q),ray=1.45,B=Math.min(H,W*.92),ech=B*(.108+.082*q+.02*s),D0=9,foc=ech*D0*(1-z)+B*.62*z,D=D0*(1-z)+.02;let ox=W/2,oy=H*.43;
    const pr=p=>{let x=p[0]+dec,y=p[1],w=p[2]-q;if(tour){[x,w]=[x*cT-w*sT,x*sT+w*cT];if(plonge)x-=plonge;}if(s){const r=Math.hypot(x,y,w)||1,k=1-s+s*ray/r;x*=k;y*=k;w*=k;}
      const X=x*ca+w*sa,Z=-x*sa+w*ca,Y=y*cb-Z*sb,Z2=y*sb+Z*cb,f=foc*(1+plonge*plonge*9)/Math.max(.03,D+Z2);return [ox+X*f,oy-Y*f,Z2,D+Z2];};      // l'œil avance jusqu'au centre du globe, et le champ s'ouvre
    oy+=(H/2-oy)*Math.max(z,plonge);
    const N=10,L=[];F.forEach((f,i)=>{const P=[];for(let a=0;a<=N;a++)for(let b=0;b<=N;b++)P.push(pr(f(2*a/N-1,2*b/N-1)));
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){const A=P[a*(N+1)+b],B=P[(a+1)*(N+1)+b],C=P[(a+1)*(N+1)+b+1],E=P[a*(N+1)+b+1];if(Math.min(A[3],B[3],C[3],E[3])<.05)continue;let air=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);if(i===2||i===4)air=-air;
        const u=2*(a+.5)/N-1,v=2*(b+.5)/N-1,pt=this.pates,su=u>0?1:-1,sv=v>0?1:-1,rue=Math.min(Math.abs(u),Math.abs(v))<.2,dos=air>0;let co;
        if(dos&&deux){const C=[[0,0],[2,0],[-2,0],[0,2],[0,-2],[4,0]][i],t=pt?pt.verso.get([-(C[0]+su*this.sens[i][0])+0,C[1]+sv*this.sens[i][1]+0].join())??0:0;co=rue?[246,230,180]:t<0?[156,192,126]:FACADES[t];}else if(dos&&s<.02)co=[28,58,138];else if(rue)co=Math.max(Math.abs(u),Math.abs(v))>.8||Math.abs(u)<.2&&Math.abs(v)<.2?[236,243,255]:[206,222,250];else{const V=[[su,sv,-1],[1,sv,su],[-1,sv,su],[su,1,sv],[su,-1,sv],[-su,sv,1]][i].join(),h=pt?Math.max(0,pt.recto.get(V)??0)%4:0;co=[[58,104,196],[74,122,212],[46,88,176],[92,140,224]][h];}
        const lu=(1-.10*(i%3)*q)*(dos&&deux?1-.2*s*(1-z*.5)-.12*q*(1-s):dos&&s?1-.38*s*(1-z*.6):1)-(dos?0:.12*Math.max(0,(A[2]+C[2])/2)*q);L.push([(A[2]+B[2]+C[2]+E[2])/4,A,B,C,E,`rgb(${co.map(x=>Math.max(0,Math.min(255,x*lu))|0)})`]);}});
    // les noms : chaque lettre est posée sur sa face, juste devant le papier ; par transparence, de l'intérieur, on les lit à l'envers
    if(this.noms){g.textAlign='center';g.textBaseline='middle';g.font='20px "Jersey 15"';for(const b of this.bords){const T=this.noms[b.rue],lg=[...T].map(x=>g.measureText(x).width),tot=lg.reduce((x,y)=>x+y,0),e=Math.min(.0165,1.5/tot);let x=-tot*e/2;
      [...T].forEach((c,n)=>{const s=x+lg[n]*e/2;x+=lg[n]*e;const l=this.lettre(b,s),f=F[l.i],P=pr(f(...l.p)),A=pr(f(l.p[0]+l.a[0]*.05,l.p[1]+l.a[1]*.05)),Hh=pr(f(l.p[0]+l.h[0]*.05,l.p[1]+l.h[1]*.05));if(P[3]<.12||c===' ')return;
        const ax=(A[0]-P[0])*20*e,ay=(A[1]-P[1])*20*e,hx=(Hh[0]-P[0])*20*e,hy=(Hh[1]-P[1])*20*e,dos=ax*hy-ay*hx>0;L.push([P[2]-.24,ax,ay,hx,hy,c,P,dos]);});}}
    if(deux&&this.dos){g.textAlign='center';g.textBaseline='middle';g.font='20px "Jersey 15"';const C=[[0,0],[2,0],[-2,0],[0,2],[0,-2],[4,0]],S=this.sens;for(const m of this.nomsVerso()){const lg=[...m.s].map(x=>g.measureText(x).width),tot=lg.reduce((x,y)=>x+y,0),e=Math.min(.0165,m.m/tot),av=m.h?[-1,0]:[0,1],up=m.h?[0,1]:[1,0];let x=-tot*e/2;
      [...m.s].forEach((c,n)=>{const s=x+lg[n]*e/2;x+=lg[n]*e;const X=m.x+av[0]*s,Y=m.y+av[1]*s;let i=0,b=9;C.forEach(([a,d],j)=>{const r=Math.max(Math.abs(X-a),Math.abs(Y-d));if(r<b){b=r;i=j;}});const q0=[(X-C[i][0])*S[i][0],(Y-C[i][1])*S[i][1]],de=(v,k)=>pr(F[i](q0[0]+v[0]*S[i][0]*k,q0[1]+v[1]*S[i][1]*k)),P=de([0,0],0),A=de(av,.05),U=de(up,.05);if(P[3]<.12||c===' ')return;
        const ax=(A[0]-P[0])*20*e,ay=(A[1]-P[1])*20*e,hx=(U[0]-P[0])*20*e,hy=(U[1]-P[1])*20*e;if(ax*hy-ay*hx<0)L.push([P[2]-.24,ax,ay,hx,hy,c,P,false,1]);});}}
    L.sort((a,b)=>b[0]-a[0]);for(const M of L){if(M.length===9){const [,ax,ay,hx,hy,c,P]=M;g.setTransform(ax,ay,-hx,-hy,P[0],P[1]);g.fillStyle='#2c2430';g.fillText(c,0,0);g.setTransform(1,0,0,1,0,0);continue;}if(M.length===8){const [,ax,ay,hx,hy,c,P,dos]=M;if(dos&&(this.replie||deux))continue;g.setTransform(ax,ay,-hx,-hy,P[0],P[1]);g.fillStyle=dos?'rgba(22,40,96,.55)':'#1c3478';g.fillText(c,0,0);g.setTransform(1,0,0,1,0,0);continue;}const [,A,B,C,E,co]=M;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.lineTo(E[0],E[1]);g.closePath();g.fillStyle=co;g.strokeStyle=co;g.lineWidth=.7;g.fill();g.stroke();}
    // les plis, à l'encre, et la Poste au milieu du carré de face
    if(s<.98){g.strokeStyle=`rgba(10,22,70,${.85*(1-s)})`;g.lineWidth=1;F.forEach((f,i)=>{const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>pr(f(...e))),m=pr(f(0,0));if(q>.6&&m[2]>.2)return;g.beginPath();p.forEach((e,j)=>j?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]));g.closePath();g.stroke();});}
    const m=pr([0,0,0]);g.fillStyle='#e0452f';const r=Math.round(3+z*5+plonge*12);if(m[3]>.1&&z<.6)g.fillRect(Math.round(m[0]-r),Math.round(m[1]-r),2*r,2*r);
    const b=Math.max(dou(fin-.55,fin),vt(3.75,4.2));if(b){g.fillStyle=`rgba(214,228,252,${b})`;g.fillRect(0,0,W,H);}}
}
