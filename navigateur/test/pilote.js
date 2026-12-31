// Un pilote simple : il monte à 22 m, vole vers la balise en freinant, lâche quand le point de chute est dessus.
module.exports=g=>j=>{const E={avant:0,cote:0,haut:0,tourne:0,court:0,action:0,leve:0},v=j.vol,M=j.M,k=M.k,p=g.col3(j.P,2),b=j.but&&j.but.pt,m=j.pil||(j.pil={});if(!b)return E;
  const d=g.dist(k,p,b)*M.R,a=g.direction(k,j.P,b),f=Math.min(1,d/9);
  if(!v.chute.length&&v.sacs>0&&v.h>15){const s=j.prevoit(),r=j.rel(s);if(r&&g.dist(k,g.col3(g.mul3(r,s.F),2),b)*M.R<4&&!s.toit){E.action=1;return E;}}
  E.haut=v.h<18?1:v.h>24?-1:0;E.avant=f*Math.cos(a);E.cote=f*Math.sin(a);return E;};
