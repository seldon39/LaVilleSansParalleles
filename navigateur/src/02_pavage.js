// ---------------------------------------------------------------------------------------------
// Pavage régulier {p,q} : chaque carré du plan de la ville est un carrefour à p rues, et q carrefours
// entourent chaque pâté de maisons.
// Le groupe est engendré par trois réflexions : E (bord de la tuile), V (droite centre-sommet),
// M (droite centre-milieu du bord), avec les angles pi/q entre E et V, pi/p entre V et M, pi/2 entre E et M.
// L'adresse d'un carrefour est exacte : on calcule aussi l'élément du groupe par des matrices à
// coefficients entiers modulo deux nombres premiers. Deux chemins qui mènent au même carrefour donnent la
// même adresse, et la ville peut être infinie sans rien stocker.
// ---------------------------------------------------------------------------------------------
const PREMIERS=[];                                                                         // deux premiers P = 1 mod 840 : le corps F_P contient les 4cos²(pi/n), n = 3..8
(function(){const pr=n=>{for(let i=3;i*i<=n;i+=2)if(n%i===0)return false;return true;};for(let n=(Math.floor(33554432/840)-3)*840+1;PREMIERS.length<2;n-=840)if(pr(n))PREMIERS.push(n);})();
const modp=(a,P)=>{a%=P;return a<0?a+P:a;};
function puis(b,e,P){let r=1;b%=P;while(e>0){if(e%2)r=r*b%P;b=b*b%P;e=Math.floor(e/2);}return r;}
function cos2p(n,P){                                                                       // 4cos²(pi/n) = 2 + z + 1/z, avec z d'ordre n dans F_P
  if(n===Infinity)return 4;
  for(let g=2;;g++){const z=puis(g,(P-1)/n,P);let ok=true;for(let d=1;d<n;d++)if(n%d===0&&puis(z,d,P)===1)ok=false;if(ok&&z!==1)return modp(2+z+puis(z,P-2,P),P);}
}
const mulP=(a,b,P)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[3*i+j]=(a[3*i]*b[j]+a[3*i+1]*b[3+j]+a[3*i+2]*b[6+j])%P;return o;};
const GRAINE=[[1234577,7654321,2718281],[3141593,1618033,5772156]];
// Les squares reviennent périodiquement. Le groupe des rotations du pavage est <r,H | r^p, H², (rH)^q> : r tourne d'une rue autour du carrefour, H fait passer au carrefour voisin, rH tourne d'un coin autour d'un pâté.
// Pour chaque {p,q}, une action transitive [r,H] sur n points où rH fixe le point 0. À un carrefour g on associe l'état g⁻¹·x0 ; un pâté est un square quand cet état, ramené à son coin, est 0.
// Les squares forment alors une seule orbite d'un sous-groupe d'indice n : un pâté sur n, et tous les squares ont le même voisinage. Actions trouvées par énumération, en gardant celle dont les squares sont le mieux écartés.
const MOTIFS={
  '4,4':[[2,0,6,10,7,3,1,8,9,4,12,11,5],[1,0,5,9,6,2,4,7,12,3,11,10,8]],
  '3,6':[[2,0,1,4,6,5,3],[1,0,6,3,5,4,2]],
  '6,3':[[2,0,5,8,3,6,7,1,11,4,9,10,12],[1,0,4,7,2,5,9,3,10,6,8,12,11]],
  '4,5':[[2,0,7,4,9,8,3,1,5,6,10],[1,0,6,3,8,7,2,5,4,10,9]],
  '4,6':[[2,0,8,5,4,12,9,3,1,10,11,6,7],[1,0,7,4,3,11,8,2,6,9,10,5,12]],
  '3,7':[[2,0,1,5,4,7,6,3],[1,0,7,4,3,6,5,2]],
  '6,4':[[2,0,6,8,10,3,11,4,5,1,7,9,12],[1,0,5,7,9,2,10,3,8,4,6,12,11]],
  '8,3':[[2,0,5,8,3,9,4,1,6,11,7,10,12],[1,0,4,7,2,8,6,3,5,10,9,12,11]],
  '3,3':[[2,0,1,3],[1,0,3,2]],'3,4':[[2,0,1],[1,0,2]],'5,3':[[2,0,3,4,1],[1,0,2,4,3]],'3,5':[[2,0,1,4,5,3],[1,0,5,3,4,2]],'4,3':[[2,0,3,1],[1,0,2,3]]};
class Pavage{
  constructor(p,q){
    this.p=p;this.q=q;const Q=q===Infinity?0:1/q,s=1/p+Q-.5;
    const k=this.k=Math.abs(s)<1e-9?0:s>0?1:-1;
    const cq=q===Infinity?1:Math.cos(Math.PI/q),sq=q===Infinity?0:Math.sin(Math.PI/q),cp=Math.cos(Math.PI/p),sp=Math.sin(Math.PI/p);
    this.a=k<0?Math.acosh(cq/sp):k>0?Math.acos(cq/sp):.5;                                   // demi-rue : du centre au milieu du bord
    this.rv=q===Infinity?Infinity:k<0?Math.acosh(cp*cq/(sp*sq)):k>0?Math.acos(cp*cq/(sp*sq)):this.a/cp;   // du centre au sommet (centre d'un pâté)
    this.b=q===Infinity?Infinity:k<0?Math.acosh(cp/sq):k>0?Math.acos(cp/sq):this.a*Math.tan(Math.PI/p);   // demi-côté de la tuile
    const lE=[0,-Ck(k,this.a),-Sk(k,this.a)],lM=[1,0,0],lV=[Math.cos(Math.PI/p),Math.sin(Math.PI/p),0];
    const E=reflexion(k,lE),M=reflexion(k,lM),V=reflexion(k,lV);
    this.lE=lE;
    this.rot=[I3()];const r=mul3(V,M);for(let i=1;i<p;i++)this.rot.push(mul3(this.rot[i-1],r));
    const H=mul3(E,M);this.pas=this.rot.map(m=>norme(k,mul3(m,H)));this.pasInv=this.pas.map(m=>inv3(k,m));   // pas[e] : coordonnées du voisin e -> coordonnées de la tuile
    // les mêmes mots, modulo P
    this.mod=PREMIERS.map((P,i)=>{const cpv=cos2p(p,P),cqv=cos2p(q,P);
      const a=[[2,P-1,0],[P-cqv,2,P-cpv],[0,P-1,2]];                                        // matrice de Cartan (ordre E, V, M)
      const s=i=>{const o=[1,0,0,0,1,0,0,0,1];for(let j=0;j<3;j++)o[3*j+i]=modp(o[3*j+i]-a[i][j],P);return o;};
      const E=s(0),V=s(1),M=s(2),r=mulP(V,M,P),rot=[[1,0,0,0,1,0,0,0,1]];for(let i=1;i<p;i++)rot.push(mulP(rot[i-1],r,P));
      const H=mulP(E,M,P);return {P,rot,pas:rot.map(m=>mulP(m,H,P)),g:GRAINE[i]};});
    const mo=MOTIFS[p+','+q];if(mo){const [r,h]=mo,n=r.length,id=[...Array(n).keys()],i1=id.map(x=>r.indexOf(x)),ri=[id];for(let i=1;i<p;i++)ri.push(ri[i-1].map(x=>i1[x]));this.mo={n,id,ri,pas:ri.map(l=>l.map(x=>h[x]))};}else this.mo=null;
    this.aire=k===0?null:Math.abs(2*Math.PI-p*Math.PI*(1-2*Q))*1;                           // aire d'une tuile en R² : |2pi - p(pi - 2pi/q)|
  }
  origine(){return {x:this.mo&&this.mo.id,m:[[1,0,0,0,1,0,0,0,1],[1,0,0,0,1,0,0,0,1]]};}
  // le coin j du carrefour a donne-t-il sur un square, si le carrefour de départ est dans l'état x0 ?
  motif(a,j,x0){return !!this.mo&&!!a.x&&this.mo.ri[j%this.p][a.x[x0]]===0;}
  va(a,e){return {x:a.x&&a.x.map(s=>this.mo.pas[e][s]),m:a.m.map((x,i)=>mulP(x,this.mod[i].pas[e],this.mod[i].P))};}
  empreinte(v){let h=[0,0];for(let i=0;i<2;i++){const {P,g}=this.mod[i],x=v[i];h[i]=(x[0]*g[0]%P+x[1]*g[1]%P+x[2]*g[2]%P)%P;}return h[0]*33554432+h[1];}
  _pt(a,e,j){return a.m.map((x,i)=>{const {P,rot}=this.mod[i],r=rot[e];return [0,1,2].map(l=>(x[3*l]*r[j]+x[3*l+1]*r[3+j]+x[3*l+2]*r[6+j])%P);});}
  cle(a){return a.cle??(a.cle=this.empreinte(a.m.map(x=>[x[0],x[3],x[6]])));}
  cleBord(a,e){return this.empreinte(this._pt(a,e,1));}
  cleBloc(a,e){return this.empreinte(this._pt(a,e,2));}                                     // pâté au coin entre les bords e et e+1
  cleRue(a,e){                                                                              // droite qui porte la rue e, au signe près
    const c=a.m.map(x=>[x[0],x[3],x[6]]),m=this._pt(a,e,1),n=c.map((u,i)=>{const v=m[i],P=this.mod[i].P;return [modp(u[1]*v[2]-u[2]*v[1],P),modp(u[2]*v[0]-u[0]*v[2],P),modp(u[0]*v[1]-u[1]*v[0],P)];});
    const o=n.map((u,i)=>u.map(t=>t?this.mod[i].P-t:0)),x=this.empreinte(n),y=this.empreinte(o);return Math.min(x,y);}
  // tous les carrefours autour d'une adresse, du plus proche au plus lointain ; rel : coordonnées de la tuile -> coordonnées de la tuile de départ
  autour(a,dmax,nmax){
    const k=this.k,o=[0,0,1],vu=new Map(),l=[{a,cle:this.cle(a),rel:I3(),n:0,d:0,par:null,e:-1}];vu.set(l[0].cle,l[0]);
    for(let i=0;i<l.length&&l.length<nmax;i++){const c=l[i];c.vois=new Array(this.p);
      for(let e=0;e<this.p;e++){const b=this.va(c.a,e),cl=this.cle(b);let v=vu.get(cl);
        if(!v){let rel=mul3(c.rel,this.pas[e]);const d=dist(k,o,col3(rel,2));if(d>dmax)continue;if(!(c.n&3))rel=norme(k,rel);v={a:b,cle:cl,rel,n:c.n+1,d,par:c,e};vu.set(cl,v);l.push(v);}
        c.vois[e]=v;}}
    l.carte=vu;return l;}
  // rang du bord de l'adresse b (même carrefour) qui correspond au bord 0 de l'adresse a
  calage(a,b){const c=this.cleBord(a,0);for(let e=0;e<this.p;e++)if(this.cleBord(b,e)===c)return e;return -1;}
}
