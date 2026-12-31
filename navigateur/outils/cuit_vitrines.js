// Cuit l'image de chaque boutique, vue de la rue, pour les devantures lointaines : écrit src/04_vplats.js.
// À relancer après toute retouche de src/05_vitrines.js :  node outils/cuit_vitrines.js
const fs=require('fs'),path=require('path'),F=path.join(__dirname,'../src/04_vplats.js');if(fs.existsSync(F))fs.unlinkSync(F);
const g=require('../test/charge')(9,'Decor,Mur,VITRINE,HE,peintMurs,K_VIT,DEVANT');
const {L,n}=g.peintMurs(),[x0,y0,x1,y1]=g.VITRINE,W=x1-x0,H=y1-y0,E=3,lm=2.6,oeil=[0,5,1.6],out=[],R=[];
for(let t=0;t<8;t++){
  const D=Object.create(g.Decor.prototype);D.tx=n;D.M={q:5};D.L=12;const a=6+x0/64*lm,b=6+x1/64*lm,Y=v=>g.HE*(1-v/80),h0=Y(y1),h1=Y(y0);oeil[0]=(a+b)/2;
  const w0=W*E,h_=H*E,im=new Float32Array(w0*h_*3),zb=new Float32Array(w0*h_).fill(1e9);let kind=0,tex=0,col=[255,255,255],nt=0,pile=[];
  const proj=p=>{const d=oeil[1]-p[1],k=(oeil[1]+.12)/d;return [(oeil[0]+(p[0]-oeil[0])*k-a)/(b-a)*w0,(h1-(oeil[2]+(p[2]-oeil[2])*k))/(h1-h0)*h_,d];};
  const tri=(P,U,c)=>{nt++;const [A,B,C]=P.map(proj),q=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(q)<1e-9)return;
    for(let y=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));y<=Math.min(h_-1,Math.max(A[1],B[1],C[1]));y++)for(let x=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])));x<=Math.min(w0-1,Math.max(A[0],B[0],C[0]));x++){const X=x+.5,Z=y+.5,u=((X-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Z-A[1]))/q,v=((B[0]-A[0])*(Z-A[1])-(X-A[0])*(B[1]-A[1]))/q;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;
      const z=1/((1-u-v)/A[2]+u/B[2]+v/C[2]),i=y*w0+x;if(z>=zb[i])continue;let r=c;if(tex!==n.blanc){const uu=(1-u-v)*U[0][0]+u*U[1][0]+v*U[2][0],vv=(1-u-v)*U[0][1]+u*U[1][1]+v*U[2][1],T=L[tex],ix=4*(Math.min(79,Math.floor((vv-Math.floor(vv))*80))*64+Math.floor((uu-Math.floor(uu))*64));if(T.b[ix+2]>127)continue;r=[0,1,2].map(j=>T.a[ix+j]*c[j]/255);}
      zb[i]=z;for(let j=0;j<3;j++)im[3*i+j]=r[j];}};
  const B={mat(t,k,c){tex=t;kind=k;col=c||[255,255,255];},sommet(p,nn,u,v,c){pile.push([p,[u,v],c||col]);if(pile.length===3){tri(pile.map(x=>x[0]),pile.map(x=>x[1]),pile[0][2]);pile=[];}},
    quad(P,N,U,c){const f=Array.isArray(c&&c[0])?[0,1,2].map(j=>(c[0][j]+c[1][j]+c[2][j]+c[3][j])/4):c||col;const k=kind===g.K_VIT?1:.62;const e=f.map(v=>v*k);tri([P[0],P[1],P[2]],[U[0],U[1],U[2]],e);tri([P[0],P[2],P[3]],[U[0],U[2],U[3]],e);}};
  const w=Object.create(g.Mur.prototype);w.B=B;w.U=1;w.k=0;w.pt=(u,nn,h)=>[u,nn,h];w.norm=()=>[0,0,1,0];
  D.boutique(B,w,t,a,b,h0,h1,3,false);
  const px=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=[0,0,0];for(let j=0;j<E;j++)for(let i=0;i<E;i++)for(let c=0;c<3;c++)s[c]+=im[3*((y*E+j)*w0+x*E+i)+c];px.push(s.map(v=>v/E/E));}
  // palette de 64 couleurs, par coupes médianes
  let bo=[px.map((_,i)=>i)];while(bo.length<64){let m=-1,q=0,ax=0;bo.forEach((o,i)=>{for(let c=0;c<3;c++){let a=1e9,z=-1;for(const j of o){a=Math.min(a,px[j][c]);z=Math.max(z,px[j][c]);}if((z-a)*Math.sqrt(o.length)>m){m=(z-a)*Math.sqrt(o.length);q=i;ax=c;}}});const o=bo[q].sort((i,j)=>px[i][ax]-px[j][ax]);if(o.length<2)break;bo.splice(q,1,o.slice(0,o.length>>1),o.slice(o.length>>1));}
  const pal=[],d=new Array(px.length);bo.forEach((o,i)=>{const c=[0,1,2].map(c=>Math.round(o.reduce((a,j)=>a+px[j][c],0)/o.length));pal.push(...c);for(const j of o)d[j]=String.fromCharCode(40+i);});R.push({p:pal,d:d.join('')});out.push(t+':'+nt);
}
fs.writeFileSync(F,"// L'image de chaque boutique vue de la rue, 56 x 48 pixels et 64 couleurs, pour les devantures lointaines. Cuite par outils/cuit_vitrines.js : ne pas modifier à la main.\nconst VPLATS="+JSON.stringify(R)+";\n");
console.log('triangles',out.join(' '),(fs.statSync(F).size/1024|0)+' Ko');
