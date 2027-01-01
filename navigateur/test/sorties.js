// Aucune ville n'a de nom. Le numéro d'une sortie de métro est le nombre de côtés des pâtés là où l'on remonte ; l'épreuve compte autant de sections, et les panneaux annoncent ce numéro.
const fs=require('fs'),g=require('./charge')(9,'MONDES,NUITS,T');let ko=0;const ok=(c,...m)=>{if(!c){ko++;console.log('ÉCHEC',...m);}};
const src=fs.readdirSync(__dirname+'/../src').map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+fs.readFileSync(__dirname+'/../page.html','utf8')+fs.readFileSync(__dirname+'/../../README.md','utf8');
ok(!/(Quintia|Quadria|Sextia|Septia|Infinia|Triaville|(?<!\w)Tria (City|Plain|Rock|Globe))/i.test(src),'un nom de ville est resté');
g.NUITS.forEach((N,i)=>N.o.forEach((o,j)=>{if(o.t!=='quai')return;const s=N.o.slice(j+1).find(x=>x.m),m=s?s.m:g.NUITS[i+1].m,q=g.MONDES[m].q;ok(o.n===q,'livraison',i,'→',m,': sections',o.n,'côtés',q);
  if(!o.inv)for(const L of [0,1])ok(g.T[o.vers||'dirA'][L]===['SORTIE ','EXIT '][L]+q,'panneau',i,g.T[o.vers||'dirA'][L]);console.log(i,N.t[0],'→',m,o.n);}));
for(const m in g.MONDES){const t=g.T.mondes[m][0].match(/^Sortie (\d+|∞)/);if(t)ok(t[1]===(g.MONDES[m].q===Infinity?'∞':''+g.MONDES[m].q),'galerie',m,t[1]);}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
