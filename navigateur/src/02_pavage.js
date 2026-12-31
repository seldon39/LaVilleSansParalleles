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
// le groupe modulo P : les réflexions s = [E, V, M], les rotations et les pas
function reduit(p,P,cpv,cqv){const a=[[2,P-1,0],[modp(-cqv,P),2,modp(-cpv,P)],[0,P-1,2]];     // matrice de Cartan (ordre E, V, M)
  const s=[0,1,2].map(i=>{const o=[1,0,0,0,1,0,0,0,1];for(let j=0;j<3;j++)o[3*j+i]=modp(o[3*j+i]-a[i][j],P);return o;}),r=mulP(s[1],s[2],P),rot=[[1,0,0,0,1,0,0,0,1]];for(let i=1;i<p;i++)rot.push(mulP(rot[i-1],r,P));
  const H=mulP(s[0],s[2],P);return {P,s,rot,pas:rot.map(m=>mulP(m,H,P))};}
// les valeurs de 4cos²(pi/n) dans F_P : celles pour qui le produit des deux réflexions est d'ordre n
function racines(n,P){if(n===Infinity)return [4%P];const l=[];for(let v=0;v<P;v++){let a=0,b=1,i=1;while(i<=n&&!(b===0&&a===P-1)){[a,b]=[b,modp((v-2)*b-a,P)];i++;}if(i===n)l.push(v);}return l;}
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
    this.mod=PREMIERS.map((P,i)=>({...reduit(p,P,cos2p(p,P),cos2p(q,P)),g:GRAINE[i]}));      // les mêmes mots, modulo P
    this.aire=k===0?null:Math.abs(2*Math.PI-p*Math.PI*(1-2*Q))*1;                           // aire d'une tuile en R² : |2pi - p(pi - 2pi/q)|
  }
  origine(){const I=[1,0,0,0,1,0,0,0,1];return {m:[I,I],f:I};}
  // le tour d'un pâté, à partir du coin j du carrefour a : les pâtés voisins (un carrefour en commun), chacun avec un carrefour et un coin où le retrouver
  voisinsBloc(a,j){const b=this.cleBloc(a,j),s=new Map();let c=a,e=(j+1)%this.p;for(let i=0;i<this.q;i++){for(let k=0;k<this.p;k++){const d=this.cleBloc(c,k);if(d!==b&&!s.has(d))s.set(d,[c,k]);}c=this.va(c,e);e=1;}return s;}
  va(a,e){const F=this.fini;return {m:a.m.map((x,i)=>mulP(x,this.mod[i].pas[e],this.mod[i].P)),f:F&&mulP(a.f,F.pas[e],F.P)};}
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
  // --- les numéros des rues -------------------------------------------------------------------
  // N noms pour une ville infinie : on réduit aussi l'adresse modulo un petit nombre premier. La ville se replie alors sur une surface finie, chaque rue y prend un numéro, et deux rues de même numéro
  // sont loin l'une de l'autre, vues de n'importe où. On garde le nombre premier qui éloigne le plus les homonymes ; les derniers doublons des environs de la Poste reçoivent les numéros restés libres.
  numerote(N){const n=[this.p,this.q,N].join(),K=Pavage.finis||(Pavage.finis=new Map());if(K.has(n)){this.fini=K.get(n);return;}
    const L=this.portee(this.origine()),R=this.rues(L);let F=null;
    for(const max of [N,1000]){if(!F||F.s[1])for(const P of [3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61])for(const x of racines(this.p,P))for(const y of racines(this.q,P)){const f=reduit(this.p,P,x,y);f.N=N;if(!this.orbite(f,max))continue;
      for(const c of L)c.f=c.par?mulP(c.par.f,f.pas[c.e],P):f.rot[0];const vu=new Set(),s=f.s=new Array(20).fill(0);for(const u of R){const i=this.rang(f,u.c.f,u.e);if(vu.has(i))s[u.c.n]++;vu.add(i);}      // s : doublons à 0, 1, 2… rues
      const i=F?s.findIndex((v,i)=>v!==F.s[i]):0;if(!F||(i<0?f.nb>F.nb:s[i]<F.s[i]))F=f;}}
    this.fini=F;K.set(n,F);F.part=new Map();let l=F.nb;for(const c of L){if(c.n>2||c.n&&l>=N)break;const vu=new Map(),D=[],R=this.rues(this.portee(this.adresse(c)));      // d'abord tout ce qu'on voit de la Poste, puis de ses voisins
      for(const u of R){const i=this.numero(u.c.a,u.e,u.k);if(vu.has(i))D.push(u);else vu.set(i,u.k);}
      for(const u of D)if(l<N)F.part.set(u.k,l++);else if(!c.n&&R.length<=N){const d=new Map(),l=[];for(const w of this.rues(this.portee(this.adresse(u.c)))){const i=this.numero(w.c.a,w.e,w.k);if(!d.has(i))d.set(i,w.c.n);}      // plus de numéro libre : celui qu'on retrouve le plus loin de cette rue
        for(let i=0;i<N;i++)if(!vu.has(i))l.push(i);const i=l.sort((a,b)=>(d.get(b)??99)-(d.get(a)??99)||a-b)[0];vu.set(i,u.k);F.part.set(u.k,i);}}}
  adresse(c){return c.par?this.va(this.adresse(c.par),c.e):this.origine();}
  portee(a){return this.autour(a,this.k>0?9:this.k?4.4:4.6,this.k<0?420:260);}               // ce que montre la carte
  cleR(a,e){return this.p%2?this.cleBord(a,e):this.cleRue(a,e);}                             // une rue : toute la droite, ou le tronçon entre deux carrefours quand le nom y change
  rues(l){const m=new Map();for(const c of l)for(let e=0;e<this.p;e++){const k=this.cleR(c.a,e);if(!m.has(k))m.set(k,{k,c,e});}return [...m.values()];}
  numero(a,e,k){const l=a.num||(a.num=[]);if(l[e]===undefined){const F=this.fini;l[e]=F.part.get(k??this.cleR(a,e))??this.rang(F,a.f,e);}return l[e];}
  // l'orbite d'une rue sous les trois réflexions : le milieu d'un tronçon ou, si la rue est une droite, sa normale au signe près
  orbite(f,max){const {P,s}=f,odd=this.p%2,t=f.rangs=new Int16Array(P*P*P).fill(-1),code=v=>v[0]*P*P+v[1]*P+v[2],met=v=>{t[code(v)]=f.nb;if(!odd)t[code(v.map(x=>x?P-x:0))]=f.nb;f.nb++;},l=[odd?[0,1,0]:[0,0,1]];f.nb=0;met(l[0]);
    for(const v of l)for(const m of s){const w=[0,1,2].map(i=>(odd?m[3*i]*v[0]+m[3*i+1]*v[1]+m[3*i+2]*v[2]:m[i]*v[0]+m[3+i]*v[1]+m[6+i]*v[2])%P);if(t[code(w)]<0){if(f.nb>=max)return false;met(w);l.push(w);}}return true;}
  rang({P,rot,rangs,N},x,e){const r=rot[e],m=[0,3,6].map(i=>(x[i]*r[1]+x[i+1]*r[4]+x[i+2]*r[7])%P),v=this.p%2?m:[x[3]*m[2]-x[6]*m[1],x[6]*m[0]-x[0]*m[2],x[0]*m[1]-x[3]*m[0]].map(t=>modp(t,P));return rangs[v[0]*P*P+v[1]*P+v[2]]%N;}
}
