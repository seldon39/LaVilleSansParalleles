// (Dans l'appartement, les encadrements de porte cachent aussi : là, on vérifie seulement qu'il ne voit jamais à travers un mur.)
// La vue de l'homme, comparée à un calcul naïf : 600 points le long du segment, chacun cherché dans son carrefour.
const g=require('./charge')(9,`Jeu,MONDES,peintMurs,peintSols,col3,app3,inv3,mul3,dist,avance,tourne,forme,pointK,asinK,polaire,I3`);
g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let tot=0,faux=0,limite=0,coins=0,rg=1;const al=()=>{rg=Math.imul(rg,1103515245)+12345>>>0;return (rg>>>8)/16777216;};
for(const nom of Object.keys(g.MONDES)){const j=new g.Jeu(()=>{});j.lance('libre',{nom});const M=j.M,k=M.k;if(M.P.q===Infinity)continue;let n=0,vu=0,co=0,f=0;
  for(let s=0;s<400;s++){for(let i=0;i<4;i++){j.P=g.mul3(j.P,g.tourne(al()*6.283));j.bouge({avant:1,court:1},.35);}j.V=j.visibles(false);
    const c=j.vus_[Math.floor(al()*Math.min(k>0?5:22,j.vus_.length))],h=j.etre(c,'homme',g.mul3(g.tourne(al()*6.283),g.avance(k,al()*M.a)));h.c=c;const q={P:h.P,c};j.pousse(q,.36);h.P=q.P;h.m=g.mul3(c.rel,h.P);h.d=j.loin(g.col3(h.m,2));if(h.d>60||k>0&&h.d/M.R>2.9)continue;
    const p=g.col3(j.P,2),b=g.col3(h.m,2);let ok=true,pres=1e9;for(let i=1;i<600&&ok;i++){const t=i/600,x=g.pointK(k,[0,1,2].map(l=>p[l]*(1-t)+b[l]*t));let best=null,bd=1e9;for(const v of j.vus_){const d=g.dist(k,x,g.col3(v.rel,2));if(d<bd){bd=d;best=v;}}
      const y=g.app3(g.inv3(k,best.rel),x);for(const [u,v] of M.murs){const w=Math.min(g.forme(u,y),g.forme(v,y));if(w>0)ok=false;pres=Math.min(pres,Math.abs(w));}}
    if(j.passages)continue;const r=j.voit(h,99);n++;if(r)vu++;if(r!==ok&&!(M.habit==='appart'&&ok)){if(pres<.02)limite++;else f++;}if(!r&&j.aVue(h))co++;}
  if(n)console.log(nom.padEnd(12),'essais',n,'vu',vu,'désaccords',f,'| carrefour visible mais personne cachée',co);tot+=n;faux+=f;coins+=co;}
console.log('total',tot,'désaccords',faux,'cas rasants',limite);process.exit(faux?1:0);
