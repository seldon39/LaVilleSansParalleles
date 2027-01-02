// Explorer la géométrie, onglet Espace : on change de décor, de largeur de rue, de rayon ou de pavage, dans tous les lieux. À chaque fois, les bâtiments affichés doivent être ceux du monde courant, et la page doit dessiner sans erreur.
[{n:'espace',w:480,h:320,ls:{langue:0,v:9,nuit:16,aide:1,carte:1,crayon:5},f:async(p,ph,a)=>{const r=await p.evaluate(()=>{const u=jeu,BO=u.constructor.prototype.boucle,out=[];let T=1e6,n=0,ko=0;u.boucle=()=>{};Object.defineProperty(u,'q',{configurable:true,get:()=>3,set(){}});
  const taille=D=>D.M.style+D.M.s+Object.keys(D.lots).sort().map(n=>n+D.lots[n].n).join();
  const va=(l,d)=>{try{u.explore(l,d);return 1;}catch(e){n++;ko++;if(out.length<12)out.push('ÉCHEC on ne peut pas entrer : '+[l,d&&d.style,d&&d.s,d&&d.R].join(' ')+' : '+e.message+(e.stack||'').split('\n').slice(1,5).join(' ').replace(/file:\S+html/g,''));return 0;}};
  const voir=nom=>{n++;const J=u.J,neuf=new Decor(J.M,Jeu.tx,Jeu.ts);if(taille(J.D)!==taille(neuf)){ko++;if(out.length<12)out.push('ÉCHEC décor périmé : '+nom);}try{if(u.neuf)u.charge();T+=16;u.t0=T-16;BO.call(u,T);}catch(e){ko++;if(out.length<12)out.push('ÉCHEC '+nom+' : '+e.message);}};
  for(const l of ['ville','plaine','ballon','infini','couloirs','metro','envers','jardin']){u.a_lieu(l);voir(l);const d=u.def(l);
   for(const style of ['couloirs','ville','envers','couloirs','ville'])for(const s of style==='couloirs'?[1.5,2.2]:[4,3]){va(l,{...d,nom:l,style,s})&&voir([l,style,s].join(' '));}
   va(l,{...d,nom:l,style:'ville',s:4,R:d.R*1.3})&&voir(l+' rayon');va(l)&&voir(l+' d’origine');}
  // les curseurs p et q, comme dans l'onglet : tous les pavages, dans les trois décors
  for(const l of ['ville','couloirs','ballon'])for(let p=3;p<=8;p++)for(const q of l==='ballon'?[3,5,Infinity]:[3,4,5,6,7,8,Infinity])for(const style of ['ville','couloirs','envers']){const r={...u.def(l),nom:l,p,q,style,s:style==='couloirs'?1.5:4};u.ech(r);va(l,r)&&voir([l,'{'+p+','+q+'}',style].join(' '));}
  return [n+' changements, '+(ko?ko+' ÉCHECS':'OK'),...out].join('\n');});console.log(r);}}]
