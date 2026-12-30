// Le gyroscope de l'exploration : on marche vraiment autour d'un pâté, par le milieu des rues puis en zigzag, et l'angle mesuré doit valoir KA (modulo 2π).
const g=require('./charge')(14,'Jeu,Outils,MONDES,peintMurs,peintSols,PAS,col3,mul3,avance,direction,dist,ecart,repere,inv3,forme,asinK');g.Jeu.tx=g.peintMurs().n;g.Jeu.ts=g.peintSols().n;let ko=0;
for(const [nom,sens] of [['ville',1],['ville',-1],['six',1],['ailleurs',1],['plaine',1],['envers',1],['ballon',-1]])for(const zig of [0,1]){const j=new g.Jeu();j.sansHorloge=1;j.lance('libre',{nom});j.sansHorloge=0;j.decors.clear();j.obst=()=>0;const O=new g.Outils(j),M=j.M,P=M.P,k=M.k;j.P=[1,0,0,0,1,0,0,0,1];O.change('gyro');O.zero();const dep=j.ici.cle;
 let e=0,n=0,i=0;const E={avant:0,cote:0,tourne:0,leve:0,court:0,action:0};let vise=0,cle=P.cle(P.va(j.anc,0));
 while(n<M.q&&i++<60*600){const p=g.col3(j.P,2);let c;if(vise===0){c=g.col3(g.mul3(P.rot[e],g.avance(k,M.a*1.03)),2);}else c=[0,0,1];const d=g.direction(k,j.P,c);j.vis({...E,tourne:Math.max(-.09,Math.min(.09,d))+(zig?.05*Math.sin(i/11):0),avant:Math.abs(d)<.5?1:0},g.PAS);O.met(0,j.D,1);
  if(vise===0&&j.ici.cle===cle){vise=1;let f=0;for(let x=0;x<P.p;x++)if(P.cle(P.va(j.anc,x))===av)f=x;e=(f+(sens>0?P.p-1:1))%P.p;}
  else if(vise===1&&g.dist(k,g.col3(j.P,2),[0,0,1])*M.R<.35){vise=0;n++;cle=P.cle(P.va(j.anc,e));}if(vise===0)var av=j.ici.cle;}
 const t=O.met(0,j.D,1),q=t.replace(/\{,\}/g,'.').match(/Theta=(-?[\d.]+)/),A=O.gyro.aire,ka=g.ecart(k*A)*180/Math.PI,att=k*0+(2*Math.PI-M.q*(Math.PI-2*Math.PI/M.p))*180/Math.PI*sens,ec=Math.abs(g.ecart((+q[1]-ka)*Math.PI/180))*180/Math.PI,ea=Math.abs(g.ecart((ka-att)*Math.PI/180))*180/Math.PI;const ok=n===M.q&&j.ici.cle===dep&&ec<.2&&ea<(zig?12:4);if(!ok)ko++;
 console.log(nom.padEnd(9),`{${M.p},${M.q}}`,sens>0?'droite':'gauche',zig?'zigzag':'milieu','| mesuré',q[1]+'°','KA',ka.toFixed(1)+'°','| au milieu exact',att.toFixed(0)+'°',ok?'ok':'KO');}
console.log(ko?'ECHEC '+ko:'OK');
