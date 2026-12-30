// Le robot joue toute l'aventure dans la vraie page, images comprises : node test/page.js test/aventure.js
const rb=fs.readFileSync(__dirname+'/robot_page.js','utf8');
[{n:'nuits',ls:{langue:0,nuit:14,v:5,carte:1},f:async(p,ph,a)=>{await p.evaluate(rb);
 for(let n=0;n<16;n++){const r=await p.evaluate(async n=>{const u=jeu,J=u.J;u.boucle=()=>{};if(n<15)u.prepare(n);else{J.cp=5;u.prepare('fin');}u.a_commence();const et=[],t0=performance.now();let i=0,mx=0;const S0=()=>{if(u.neuf)u.charge();const S=scene(J,u.R,{fov:68,reflets:1,palette:1,lod:52,main:1,asp:1.6});u.R.dessine(S);u.hud(.03);const e=u.R.gl.getError();if(e)et.push('gl'+e);};
   while((!J.fini||J.raison==='place'&&(J.releve(),u.etat='jeu',u.ferme(),1))&&i<60*400){J.vis(robotDe(J,n,0),PAS*2);i+=2;if(J.o&&et.at(-1)!==J.o.t)et.push(J.o.t);if(i%90===0){S0();if(performance.now()-t0>25000)break;}}S0();return [J.fini||'en cours',Math.round(i/60)+' s',et.join('>'),Math.round(performance.now()-t0)];},n);console.log(n+1,JSON.stringify(r));if(0)await ph('n'+n);await a(1600);if(0)await ph('fin');}
}}]
