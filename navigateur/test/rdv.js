// À chaque aller en métro, l'homme-lettre apparaît une fois exactement ; un joueur attend 4 s dans chaque salle, se trompe parfois, et peut être rattrapé.
const g=require('./charge')(9,`Jeu,NUITS,peintMurs,peintSols,PAS`);g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;
for(const [n,ets] of [[7,[1,5]]])for(const et of ets){const K={},S={};let cap=0;for(let s=1;s<=60;s++){const J=new g.Jeu(()=>{});J.sel=s;J.lance(n);while(J.etape<et)J.suivant();const P=J.M.P,al=J.quai.o.n,ou=J.nom;let x=0,i=0,pris=s%5===0;
  while(!J.quai.fin&&i++<400){const q=J.quai;const h0=J.homme;for(let t=0;t<4&&!J.homme;t+=.05){J.t+=.05;J.vaQuai(.05);}if(J.homme&&J.homme!==h0){x++;S[q.n]=(S[q.n]||0)+1;if(pris){pris=false;cap++;J.jokers=9;J.attrape();continue;}}
   const b=q.sec.an!==null&&!q.premier;let av=!b;if((i*13+s)%17===0)av=!av;J.homme=null;for(let r=0;r<2;r++){J.anc=P.va(J.anc,J.versQuai(av));J.rayon();J.vaQuai(g.PAS);}}
  K[x]=(K[x]||0)+1;if(!J.quai.fin||ou==='metro'&&x!==1)ko++;var nom=ou;}
 console.log('livraison',n+1,'étape',et,nom,'rencontres par trajet :',JSON.stringify(K),'| au compteur :',JSON.stringify(S),'| captures',cap);}
console.log(ko?ko+' échecs':'OK');
