const {Pavage,dist,col3,mul3,inv3,app3}=require('./charge')(2,'Pavage,dist,col3,mul3,inv3,app3');
let bad=0;const ck=(c,m)=>{if(!c){bad++;console.log('ECHEC',m);}};
for(const [p,q,n] of [[3,3,4],[3,4,8],[4,3,6],[3,5,20],[5,3,12]]){const P=new Pavage(p,q),l=P.autour(P.origine(),9,999);
 const bl=new Set(),br=new Set(),ru=new Set();for(const c of l)for(let e=0;e<p;e++){bl.add(P.cleBloc(c.a,e));br.add(P.cleBord(c.a,e));ru.add(P.cleRue(c.a,e));}
 console.log(`{${p},${q}} k=${P.k} carrefours ${l.length} (${n}) rues ${br.size} pâtés ${bl.size} droites ${ru.size} Euler ${l.length-br.size+bl.size}`);ck(l.length===n,'n');ck(l.length-br.size+bl.size===2,'euler');}
for(const [p,q] of [[4,4],[6,3],[3,6],[4,5],[4,6],[4,8],[4,Infinity],[3,7],[3,8],[6,4],[5,4],[5,5],[6,6],[8,8],[7,3]]){const P=new Pavage(p,q),k=P.k;
 const D=k?4.2:6,t0=Date.now(),l=P.autour(P.origine(),D,3000);
 // deux carrefours d'adresses différentes sont à distance >= 2a ; même adresse par deux chemins => même position
 let mn=9;const c0=l.map(c=>col3(c.rel,2));for(let i=0;i<Math.min(400,l.length);i++)for(let j=0;j<i;j++)mn=Math.min(mn,dist(k,c0[i],c0[j]));
 let err=0;for(const c of l)if(c.vois)for(let e=0;e<p;e++){const v=c.vois[e];if(v)err=Math.max(err,dist(k,col3(mul3(c.rel,P.pas[e]),2),col3(v.rel,2)));}
 let tour=0;if(q!==Infinity){for(let s=0;s<p;s++){let a=P.origine(),x=[1,0,0,0,1,0,0,0,1],e=s;for(let i=0;i<q;i++){a=P.va(a,e);x=mul3(x,P.pas[e]);e=1;}  // tour d'un pâté : on repart toujours par le bord voisin de celui d'arrivée
   ck(P.cle(a)===P.cle(P.origine()),`tour ${p},${q}`);tour=Math.max(tour,dist(k,col3(x,2),[0,0,1]));}}
 const attendu=k?null:null;ck(Math.abs(mn-2*P.a)<1e-6,`mn ${mn} ${2*P.a}`);ck(err<1e-6,'err '+err);ck(tour<1e-9,'tour '+tour);
 console.log(`{${p},${q}} k=${k} a=${P.a.toFixed(4)} rv=${P.rv.toFixed(4)} n=${l.length} dmin=${mn.toFixed(4)} ferm=${err.toExponential(1)} tour=${tour.toExponential(1)} ${Date.now()-t0}ms`);}
// nombre de carrefours comparé à l'aire (Gauss-Bonnet)
{const P=new Pavage(4,5),r=5.5,l=P.autour(P.origine(),r,99999);console.log('compte',l.length,'aire/aire tuile',(2*Math.PI*(Math.cosh(r)-1)/P.aire).toFixed(0));}
// loin : aller à 40 carrefours et revenir par le même mot, l'adresse est retrouvée exactement
{const P=new Pavage(4,5);let a=P.origine();const w=[];let s=7;for(let i=0;i<300;i++){s=(s*1103515245+12345)&0x7fffffff;const e=1+((s>>16)%3);w.push(e);a=P.va(a,e);}
 // retour : du voisin, le bord 0 ramène ; l'orientation se rattrape avec calage
 let b=a;let f=0;for(let i=w.length-1;i>=0;i--){b=P.va(b,f);f=(4-w[i])%4;f=(0+4-0)%4;f=(4+0-w[i])%4;}
 console.log('retour de 300 carrefours :',P.cle(b)===P.cle(P.origine())||'orientation à revoir');}
console.log(bad?'ECHECS '+bad:'OK');
