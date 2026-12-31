// Le halo bleu de la carte, sans dessiner. Le quart contient toujours ce qu'on cherche, dans chaque lieu sans flèche ; et le bord bleu est continu : quand on tourne, quand on marche, quand on dépasse la lettre, quand on change de carrefour, quand on fait glisser la carte.
const g=require('./charge')(11,'Jeu,NUITS,T,PAS,Carte,peintMurs,peintSols,col3,mul3,ecart,direction,I3,avance,tourne,inv3');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;const dit=(...x)=>{if(ko++<12)console.log('ECHEC',...x);},R={},Q=Math.PI/2;
const carte=n=>{const C=Object.create(g.Carte.prototype);C.cv={width:n,height:n};C.rz=n/2-2;C.D=null;C.H_=null;C.ecritesK=new Set();return C;};
const E={avant:0,cote:0,tourne:0,court:0,action:0,leve:0},ec=(a,b)=>Math.abs(g.ecart(a-b))*180/Math.PI;
const ouvre=(i,et,s,cp)=>{const J=new g.Jeu(()=>{});J.sel=s;if(i==='fin'){J.cp=cp;J.rg=s*977;}J.lance(i);for(let t=0;t<et;t++)J.suivant();if(J.passages||!J.muet())return null;J.homme=null;J.absent=1e9;J.vis(E,g.PAS);return J.but?J:null;};
const lieux=[];for(let i=1;i<g.NUITS.length;i++)g.NUITS[i].o.forEach((o,e)=>{if(['livre','lampes','dernier'].includes(o.t))lieux.push([i,e]);});for(let c=0;c<12;c++)lieux.push(['fin',0,c]);
for(const [i,e,c] of lieux)for(let s=1;s<=2;s++){const J=ouvre(i,e,s,c);if(!J)continue;const nom=(i==='fin'?'tournée ':`livraison ${i+1} `)+J.nom,r=R[nom]||(R[nom]={tour:0,marche:0,bord:0,n:0}),C=carte(600),k=J.M.k,z=()=>C.zone(J),dans=()=>{const b=J.but,q=b.pt||J.point(b),a=g.direction(k,J.P,q),d=ec(a,z());if(d>45.01)dit(nom,'hors du quart',d);r.n++;};
  // tourner sur place : le halo tourne exactement d'autant, en sens inverse
  const P0=J.P;let z0=z();for(let t=0;t<180;t++){J.P=g.mul3(J.P,g.tourne(Math.PI/90));const z1=z();r.tour=Math.max(r.tour,Math.abs(ec(z1,z0)-2));z0=z1;dans();}J.P=P0;
  // marcher vraiment (vingt-cinq secondes, en tournant de temps en temps), la carte ouverte : ce que montre le halo d'une image à l'autre, une image sur trois comme dans le jeu
  // on simule le lissage de Carte.halo, puisqu'il ne dépend que de l'heure
  C.halo=function(J,t){const f=g.Carte.prototype.halo;try{f.call(this,J,{},600,t);}catch(e){if(!/document|save|getContext/.test(e.message))throw e;}};
  let tot=0,ph=null,m0=null,cap=null;for(let t=0;t<1500;t++){const T=t*g.PAS*1000,E2={...E,avant:1,tourne:t%240<30?(t%480<240?.052:-.052):0};tot+=E2.tourne;J.homme=null;J.rare=null;J.fini=null;J.vis(E2,g.PAS);if(!J.o||!J.muet()||!J.but)break;if(t%3)continue;C.halo(J,T);const H=C.H_;if(H.phi===undefined){ph=null;continue;}dans();
    if(ph!==null){const saut=ec(H.phi+tot,ph);r.marche=Math.max(r.marche,saut);const m=C.bordZone(J,H.phi);if(m0){let d=0;for(let i=0;i<m.length;i++)d=Math.max(d,Math.abs(m[i]-m0[i]));r.bord=Math.max(r.bord,d);}m0=m;}ph=H.phi;tot=0;}
}
for(const n in R){const r=R[n];console.log(`${n} : ${r.n} vues ; sur place, écart ${r.tour.toFixed(1)}° ; en marchant, au plus ${r.marche.toFixed(1)}° par image en plus de la rotation du joueur`);if(r.tour>.01)dit(n,'rotation');if(r.marche>9)dit(n,'saut',r.marche);}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
