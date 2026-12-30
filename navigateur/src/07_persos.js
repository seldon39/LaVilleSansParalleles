// ---------------------------------------------------------------------------------------------
// Personnages : des images en pixel art, à plat, toujours tournées vers le joueur (face, dos ou profil).
// Le Pantin sert aux gouttes de pluie, aux flocons et aux feuilles.
// ---------------------------------------------------------------------------------------------
class Pantin{
  constructor(M,g=K_ENCRE,blanc=0){this.B=new Maille(M);this.M=M;this.g=g;this.l=blanc;this.T=[[1,0,0,0,1,0,0,0,1],[0,0,0]];}
  pose(rx,ry,rz,t){const c=Math.cos,s=Math.sin,X=[1,0,0,0,c(rx),-s(rx),0,s(rx),c(rx)],Y=[c(ry),0,s(ry),0,1,0,-s(ry),0,c(ry)],Z=[c(rz),-s(rz),0,s(rz),c(rz),0,0,0,1];this.T=[mul3(Y,mul3(X,Z)),t];return this;}
  v(p){const q=app3(this.T[0],p);return [q[0]+this.T[1][0],q[1]+this.T[1][1],q[2]+this.T[1][2]];}
  pt(p){const k=this.M.k,U=this.M.U,q=this.v(p),r=Math.hypot(q[0],q[2]);const f=r<1e-9?U:Sk(k,r*U)/r;return leve(k,[q[0]*f,-q[2]*f,Ck(k,r*U)],q[1]*U);}
  n(d){const q=app3(this.T[0],d);return [q[0],q[1],-q[2],0];}
  quad(P,d,c,g,uv){this.B.mat(this.l,g??this.g,c);this.B.quad(P.map(p=>this.pt(p)),this.n(d),uv||[[0,0],[1,0],[1,1],[0,1]]);}
  // boîte (x0..x1, y0..y1, z0..z1), éventuellement plus étroite en haut (k)
  b(x0,x1,y0,y1,z0,z1,c,g,k=1){const mx=(x0+x1)/2,mz=(z0+z1)/2,X0=mx+(x0-mx)*k,X1=mx+(x1-mx)*k,Z0=mz+(z0-mz)*k,Z1=mz+(z1-mz)*k;
    this.quad([[x0,y0,z1],[x1,y0,z1],[X1,y1,Z1],[X0,y1,Z1]],[0,0,1],c,g);this.quad([[x0,y0,z0],[x1,y0,z0],[X1,y1,Z0],[X0,y1,Z0]],[0,0,-1],c,g);
    this.quad([[x0,y0,z0],[x0,y0,z1],[X0,y1,Z1],[X0,y1,Z0]],[-1,0,0],c,g);this.quad([[x1,y0,z0],[x1,y0,z1],[X1,y1,Z1],[X1,y1,Z0]],[1,0,0],c,g);
    this.quad([[X0,y1,Z0],[X1,y1,Z0],[X1,y1,Z1],[X0,y1,Z1]],[0,1,0],c,g);this.quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],c,g);return this;}
}
function pAiguilles(M,l,D,h,m,g){                                                          // les aiguilles de l'horloge, sur chaque cadran
  const B=new Maille(M),k=M.k,U=M.U,c=D.cadran;for(let e=0;e<c.n;e++){const R=mul3(tourne(2*Math.PI*e/c.n),avance(k,(c.r+.02)*U)),pt=(x,y)=>leve(k,col3(mul3(R,droite(k,x*U)),2),y*U),nn=plat(col3(R,1).map(t=>-t));
    for(const [a,L,w] of [[h,.42,.045],[m,.66,.03]]){const s=Math.sin(-a),q=Math.cos(a),f=(r,d)=>pt((r*s+d*q)*c.ra/.74,c.y+(r*q-d*s)*c.ra/.74);B.mat(l,g||K_UNI,[30,26,36]);B.quad([f(-.1,-w),f(-.1,w),f(L,w*.4),f(L,-w*.4)],nn,[[0,0],[1,0],[1,1],[0,1]]);}}return B;}

const ECH={homme:.0177,valise:.0177,voyageur:.0177,facteur:.0177,chat:.0185,lettre:.0165,lanterne:.0185,page:.0165};                 // mètres par pixel de l'image
function imageDe(M,nom,f,o={}){                                                           // rectangle vertical, pied au point du repère, tourné vers l'avant du repère
  const S=SPRITES,l=S.t[nom],[x,y,w,h]=l[((f%l.length)+l.length)%l.length],e=(o.e||ECH[nom.split('_')[0]]||.01)/1,B=new Maille(M),k=M.k,U=M.U,W=w*e/2,y0=(o.y||0)+(o.sol||0)-(o.pied??.05),y1=y0+h*e,mi=o.miroir;
  B.mat(0,K_SPRITE);const p=(X,Y)=>leve(k,col3(droite(k,X*U),2),Y*U),u0=x/S.w,u1=(x+w)/S.w,v0=y/S.h,v1=(y+h)/S.h,a=mi?u0:u1,b=mi?u1:u0;
  B.quad([p(-W,y0),p(W,y0),p(W,y1),p(-W,y1)],[0,.35,-.93,0],[[a,v1],[b,v1],[b,v0],[a,v0]]);return B;}
function vueDe(M,P,m){                                                                    // quelle vue montrer : d'après l'angle entre la marche du personnage et le regard du joueur
  const d=direction(M.k,m,col3(P,2)),a=Math.abs(d);return a<.87?['face',0]:a>2.27?['dos',0]:['profil',d>0?1:0];}
function ombreDe(M,r,H=0){const S=SPRITES,[x,y,w,h]=S.t.ombre[0],k=M.k,U=M.U,B=new Maille(M);B.mat(0,K_SPRITE);const p=(X,Z)=>leve(k,col3(mul3(avance(k,Z*U),droite(k,X*U)),2),(.03+H)*U);B.quad([p(-r,-r*.7),p(r,-r*.7),p(r,r*.7),p(-r,r*.7)],[0,1,0,0],[[x/S.w,(y+h)/S.h],[(x+w)/S.w,(y+h)/S.h],[(x+w)/S.w,y/S.h],[x/S.w,y/S.h]]);return B;}
