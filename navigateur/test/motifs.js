// Le motif des squares : bien défini (il ne dépend ni du chemin ni du coin), un pâté sur n, jamais deux squares au même carrefour, et tous les squares ont leurs voisins aux mêmes distances.
const {Pavage,dist,col3,mul3,app3,MOTIFS}=require('./charge')(2,'Pavage,dist,col3,mul3,app3,MOTIFS');let ko=0;
for(const pq of Object.keys(MOTIFS)){const [p,q]=pq.split(',').map(Number),P=new Pavage(p,q),k=P.k,n=P.mo.n,l=P.autour(P.origine(),k<0?5.4:k?9:9,k?3000:400);
 const R=P.rv,V=[(k<0?Math.sinh(R):k?Math.sin(R):R)*Math.sin(Math.PI/p),-(k<0?Math.sinh(R):k?Math.sin(R):R)*Math.cos(Math.PI/p),k<0?Math.cosh(R):k?Math.cos(R):1];
 let part=0,tot=0;const prof=new Set();for(let x0=0;x0<n;x0++){const B=new Map();for(const c of l){let s=0;for(let j=0;j<p;j++){const b=P.cleBloc(c.a,j),m=P.motif(c.a,j,x0);if(B.has(b)&&B.get(b).m!==m){ko++;}B.set(b,{m,v:app3(mul3(c.rel,P.rot[j]),V)});s+=m;}if(s>1)ko++;
   for(let e=0;e<p;e++){const v=c.vois&&c.vois[e];if(v){const a=P.va(c.a,e),f=P.calage(a,v.a);for(let j=0;j<p;j++)if(P.motif(a,(j+0)%p,x0)!==[...Array(p).keys()].some(i=>P.cleBloc(v.a,i)===P.cleBloc(a,j)&&P.motif(v.a,i,x0)))ko++;}}}
  const S=[...B.values()].filter(b=>b.m);part+=S.length;tot+=B.size;const c=S.sort((a,b)=>dist(k,a.v,[0,0,1])-dist(k,b.v,[0,0,1]))[0];if(c)prof.add(S.map(s=>dist(k,s.v,c.v)).sort((a,b)=>a-b).slice(1,k>0?9:4).map(d=>d.toFixed(3)).join(' '));}
 if(prof.size!==1)ko++;console.log(`{${pq}} un pâté sur ${(tot/part).toFixed(2)} (${n}) ; voisins à ${[...prof].map(s=>s.split(' ').map(d=>(d/P.a/2).toFixed(1)).join(' ')).join(' | ')}`);}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
