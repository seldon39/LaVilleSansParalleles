// ---------------------------------------------------------------------------------------------
// Géométrie à courbure constante k = -1 (hyperbolique), 0 (plate), +1 (sphérique).
// Un point du sol est un vecteur (x, z, w) :
//   k = -1 : x² + z² - w² = -1, w > 0 ;   k = 0 : w = 1 ;   k = +1 : x² + z² + w² = 1.
// Une isométrie est une matrice 3x3 rangée par lignes. « Devant » est la direction -z, « à droite » +x.
// Toutes les longueurs sont en rayons de courbure ; on multiplie par R pour avoir des mètres.
// ---------------------------------------------------------------------------------------------
const Ck=(k,r)=>k<0?Math.cosh(r):k>0?Math.cos(r):1;
const Sk=(k,r)=>k<0?Math.sinh(r):k>0?Math.sin(r):r;
const I3=()=>[1,0,0,0,1,0,0,0,1];
function mul3(a,b){const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[3*i+j]=a[3*i]*b[j]+a[3*i+1]*b[3+j]+a[3*i+2]*b[6+j];return o;}
const app3=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const col3=(m,j)=>[m[j],m[3+j],m[6+j]];
// inverse d'une isométrie : J Mᵀ J pour k = ±1, avec J = diag(1,1,k) ; formule directe pour k = 0
function inv3(k,m){
  if(!k){const x=m[2],z=m[5];return [m[0],m[3],-(m[0]*x+m[3]*z),m[1],m[4],-(m[1]*x+m[4]*z),0,0,1];}
  return [m[0],m[3],k*m[6],m[1],m[4],k*m[7],k*m[2],k*m[5],m[8]];
}
const avance=(k,d)=>{const c=Ck(k,d),s=Sk(k,d);return [1,0,0,0,c,-s,0,k*s,c];};           // translation de d vers l'avant (-z)
const tourne=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,-s,0,s,c,0,0,0,1];};          // rotation d'angle a vers la droite
const droite=(k,d)=>{const c=Ck(k,d),s=Sk(k,d);return [c,0,s,0,1,0,-k*s,0,c];};           // translation de d vers la droite
const prod=(k,a,b)=>a[0]*b[0]+a[1]*b[1]+k*a[2]*b[2];                                       // forme invariante (k = ±1)
function norme(k,m){                                                                       // Gram-Schmidt : efface les erreurs d'arrondi
  let p=col3(m,2),x=col3(m,0),z=col3(m,1);
  if(!k){const n=Math.hypot(x[0],x[1]);x=[x[0]/n,x[1]/n,0];z=[-x[1],x[0],0];return [x[0],z[0],p[0]/p[2],x[1],z[1],p[1]/p[2],0,0,1];}
  if(k<0)p[2]=Math.sqrt(1+p[0]*p[0]+p[1]*p[1]);else{const n=Math.hypot(...p);p=p.map(t=>t/n);}
  const ote=(v,u,e)=>{const c=prod(k,v,u)*e;return [v[0]-c*u[0],v[1]-c*u[1],v[2]-c*u[2]];},unit=v=>{const n=Math.sqrt(Math.abs(prod(k,v,v)));return v.map(t=>t/n);};
  x=unit(ote(x,p,k));z=unit(ote(ote(z,p,k),x,1));
  return [x[0],z[0],p[0],x[1],z[1],p[1],x[2],z[2],p[2]];
}
function dist(k,a,b){                                                                      // distance de deux points, stable de près comme de loin
  const dx=a[0]-b[0],dz=a[1]-b[1],dw=a[2]-b[2];
  if(!k)return Math.hypot(dx,dz);
  if(k<0){const q=Math.max(0,dx*dx+dz*dz-dw*dw);return 2*Math.asinh(Math.sqrt(q)/2);}
  return 2*Math.asin(Math.min(1,Math.sqrt(dx*dx+dz*dz+dw*dw)/2));
}
const polaire=(k,a,r)=>{const s=Sk(k,r);return [s*Math.sin(a),-s*Math.cos(a),Ck(k,r)];};   // point à la distance r dans la direction a (vers la droite)
const direction=(k,m,p)=>{const v=app3(inv3(k,m),p);return Math.atan2(v[0],-v[1]);};       // direction de p vue du repère m
const ecart=(a)=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
// un halo au bord : il tourne exactement de l'angle dont le joueur a tourné entre les positions W0 et W1 ; pour le reste, il glisse vers z à 170° par seconde au plus, sans jamais sauter
const glisse=(k,W0,W1,phi,z,dt)=>{const A=mul3(inv3(k,W0),W1),la=phi-Math.atan2(A[3]-A[1],A[0]+A[4]),v=3*dt;return ecart(la+Math.max(-v,Math.min(v,ecart(z-la)*(1-Math.exp(-dt/.09)))));};
// Une droite (géodésique) est donnée par une forme l avec l·p = S_k(distance signée de p à la droite).
const forme=(l,p)=>l[0]*p[0]+l[1]*p[1]+l[2]*p[2];
const asinK=(k,s)=>k<0?Math.asinh(s):k>0?Math.asin(Math.max(-1,Math.min(1,s))):s;
const formeDe=(k,l,m)=>{const i=inv3(k,m);return [l[0]*i[0]+l[1]*i[3]+l[2]*i[6],l[0]*i[1]+l[1]*i[4]+l[2]*i[7],l[0]*i[2]+l[1]*i[5]+l[2]*i[8]];};   // forme transportée par m
const croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function pointK(k,v){                                                                      // vecteur ramené sur le modèle ; null s'il ne représente aucun point
  if(!k)return Math.abs(v[2])<1e-12?null:[v[0]/v[2],v[1]/v[2],1];
  const n=k*prod(k,v,v);if(n<=1e-14)return null;const s=1/Math.sqrt(n)*(k<0&&v[2]<0?-1:1);return [v[0]*s,v[1]*s,v[2]*s];
}
const reflexion=(k,l)=>{const n=[l[0],l[1],k*l[2]],o=I3();for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[3*i+j]-=2*n[i]*l[j];return o;};
// repère au point p, tourné vers le point q
function vise(k,p,q){let m=repere(k,p);return mul3(m,tourne(direction(k,m,q)));}
function repere(k,p){const r=dist(k,[0,0,1],p),a=Math.atan2(p[0],-p[1]);return mul3(mul3(tourne(a),avance(k,r)),tourne(-a));}
// hasard reproductible
function hache(a,b=0,c=0){let h=(Math.imul((a%4294967296)>>>0,0x9E3779B1)^Math.imul(Math.floor(a/4294967296)>>>0,0x85EBCA6B)^Math.imul((b%4294967296)>>>0,0xC2B2AE35)^Math.imul(Math.floor(b/4294967296)>>>0,0x27D4EB2F)^Math.imul(c+1|0,0x165667B1))>>>0;
  h^=h>>>15;h=Math.imul(h,0x2C1B3C6D)>>>0;h^=h>>>12;h=Math.imul(h,0x297A2D39)>>>0;h^=h>>>15;return h>>>0;}
const alea=(a,b,c)=>hache(a,b,c)/4294967296;
