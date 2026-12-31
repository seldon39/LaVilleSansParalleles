// ---------------------------------------------------------------------------------------------
// Le pliage : six carrés en croix, repliés le long des rues en un cube, qui se gonfle en globe.
// C'est exactement le pavage {4,3} de l'envers : un carré par carrefour, trois carrés autour de chaque pâté.
// ---------------------------------------------------------------------------------------------
class Pli{
  constructor(cv){this.cv=cv;this.g=cv.getContext('2d');}
  dessine(t,larg,haut){
    const R=larg/haut,H=R<1?Math.round(200/R):200,W=R<1?200:Math.round(200*R),cv=this.cv,g=this.g;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const dou=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);},{plie,ferme,globe,fin}=PLIAGE;
    const q=dou(plie,ferme-.1),s=dou(ferme,globe),z=dou(globe-.1,fin-.35),th=q*Math.PI/2,c=Math.cos(th),n=Math.sin(th),c2=Math.cos(2*th),n2=Math.sin(2*th);
    g.fillStyle='#0a1a4c';g.fillRect(0,0,W,H);g.fillStyle='#10266a';for(let i=0;i<W;i+=10)g.fillRect(i,0,1,H);for(let i=0;i<H;i+=10)g.fillRect(0,i,W,1);      // la table à dessin
    // les six carrés, de demi-côté 1, attachés par leurs bords ; z s'éloigne de nous
    const F=[(u,v)=>[u,v,0],(u,v)=>[1+(u+1)*c,v,(u+1)*n],(u,v)=>[-1-(u+1)*c,v,(u+1)*n],(u,v)=>[u,1+(v+1)*c,(v+1)*n],(u,v)=>[u,-1-(v+1)*c,(v+1)*n],(u,v)=>[1+2*c+(u+1)*c2,v,2*n+(u+1)*n2]];
    const la=.62*q*(1-z),lb=-.42*q*(1-z),ca=Math.cos(la),sa=Math.sin(la),cb=Math.cos(lb),sb=Math.sin(lb),dec=-(1-q),ray=1.45,B=Math.min(H,W*.92),ech=B*(.108+.082*q+.02*s),D0=9,foc=ech*D0*(1-z)+B*.62*z,D=D0*(1-z)+.02;let ox=W/2,oy=H*.43;
    const pr=p=>{let x=p[0]+dec,y=p[1],w=p[2]-q;if(s){const r=Math.hypot(x,y,w)||1,k=1-s+s*ray/r;x*=k;y*=k;w*=k;}
      const X=x*ca+w*sa,Z=-x*sa+w*ca,Y=y*cb-Z*sb,Z2=y*sb+Z*cb,f=foc/Math.max(.03,D+Z2);return [ox+X*f,oy-Y*f,Z2,D+Z2];};      // l'œil avance jusqu'au centre du globe, et le champ s'ouvre
    oy+=(H/2-oy)*z;
    const N=10,L=[];F.forEach((f,i)=>{const P=[];for(let a=0;a<=N;a++)for(let b=0;b<=N;b++)P.push(pr(f(2*a/N-1,2*b/N-1)));
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){const A=P[a*(N+1)+b],B=P[(a+1)*(N+1)+b],C=P[(a+1)*(N+1)+b+1],E=P[a*(N+1)+b+1];if(Math.min(A[3],B[3],C[3],E[3])<.05)continue;let air=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);if(i===2||i===4)air=-air;
        const u=2*(a+.5)/N-1,v=2*(b+.5)/N-1,rue=Math.min(Math.abs(u),Math.abs(v))<.2,dos=air>0;let co;
        if(dos&&s<.02)co=[28,58,138];else if(rue)co=Math.max(Math.abs(u),Math.abs(v))>.8||Math.abs(u)<.2&&Math.abs(v)<.2?[236,243,255]:[206,222,250];else{const h=hache(i*7+(u>0?1:0)*2+(v>0?1:0),5)%4;co=[[58,104,196],[74,122,212],[46,88,176],[92,140,224]][h];}
        const lu=(1-.10*(i%3)*q)*(dos&&s?1-.38*s*(1-z*.6):1)-(dos?0:.12*Math.max(0,(A[2]+C[2])/2)*q);L.push([(A[2]+B[2]+C[2]+E[2])/4,A,B,C,E,`rgb(${co.map(x=>Math.max(0,Math.min(255,x*lu))|0)})`]);}});
    L.sort((a,b)=>b[0]-a[0]);for(const [,A,B,C,E,co] of L){g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.lineTo(E[0],E[1]);g.closePath();g.fillStyle=co;g.strokeStyle=co;g.lineWidth=.7;g.fill();g.stroke();}
    // les plis, à l'encre, et la Poste au milieu du carré de face
    if(s<.98){g.strokeStyle=`rgba(10,22,70,${.85*(1-s)})`;g.lineWidth=1;F.forEach((f,i)=>{const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>pr(f(...e))),m=pr(f(0,0));if(q>.6&&m[2]>.2)return;g.beginPath();p.forEach((e,j)=>j?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]));g.closePath();g.stroke();});}
    const m=pr([0,0,0]);g.fillStyle='#e0452f';const r=Math.round(2+z*3);if(m[3]>.1&&z<.6)g.fillRect(Math.round(m[0]-r),Math.round(m[1]-r),2*r,2*r);
    const b=dou(fin-.55,fin);if(b){g.fillStyle=`rgba(214,228,252,${b})`;g.fillRect(0,0,W,H);}}
}
