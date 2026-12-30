// Le son quand la page passe en arrière-plan puis revient : node test/arriere_plan.js [page.html]
// Mesure le signal réellement envoyé aux haut-parleurs. Trois téléphones simulés :
//  android : le contexte audio continue de tourner si on ne l'arrête pas ;
//  iphone  : le système interrompt le contexte, resume() seulement dans un geste ;
//  muet    : défaut connu d'iOS, un contexte interrompu se dit « running » au retour mais son horloge ne sort plus rien.
const pp=require('puppeteer-core'),path=require('path');const F=path.resolve(process.argv[2]||path.join(__dirname,'../out/index.html'));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});let rate=0;
for(const tel of ['android','iphone','muet']){const pg=await b.newPage();let er=0;pg.on('pageerror',e=>{er++;console.log('ERR',e.message);});await pg.setViewport({width:800,height:400,isMobile:true,hasTouch:true});
 await pg.evaluateOnNewDocument(tel=>{
  const V=window.AudioContext,co=AudioNode.prototype.connect;window.CTX=[];window.cache=false;
  Object.defineProperty(document,'hidden',{get:()=>window.cache});Object.defineProperty(document,'visibilityState',{get:()=>window.cache?'hidden':'visible'});
  window.AudioContext=class extends V{constructor(){super();CTX.push(this);const an=this.an=this.createAnalyser();an.fftSize=8192;this.faux=null;this.coupe=false;}
   get state(){return this.faux||super.state;}
   resume(){if(this.faux==='interrupted')return new Promise(()=>{});return super.resume();}};
  AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode)co.call(this,this.context.an);return co.call(this,d,...r);};
  window.niveau=async()=>{let m=0;for(let k=0;k<12;k++){for(const c of CTX){if(c.coupe||c.state!=='running'||!c.an)continue;const f=new Float32Array(8192);c.an.getFloatTimeDomainData(f);let s=0;for(const x of f)s+=x*x;m=Math.max(m,Math.sqrt(s/8192));}await new Promise(r=>setTimeout(r,120));}return +m.toFixed(5);};
  window.fond=()=>{cache=true;document.dispatchEvent(new Event('visibilitychange'));if(tel!=='android')for(const c of CTX)if(c.state!=='closed'){c.faux='interrupted';}};
  window.retour=()=>{cache=false;if(tel==='muet')for(const c of CTX)if(c.faux){c.faux=null;c.coupe=true;}document.dispatchEvent(new Event('visibilitychange'));};},tel);
 await pg.goto('file://'+F);await new Promise(r=>setTimeout(r,2500));const att=ms=>new Promise(r=>setTimeout(r,ms));
 const tape=async()=>{const p=await pg.evaluate(()=>{const x=document.querySelector('#ecran:not([hidden]) button.un')||document.querySelector('#vue');const r=x.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});await pg.touchscreen.tap(...p);await att(700);};
 const dit=(n,v,ok)=>{if(!ok)rate++;console.log(tel.padEnd(8),n.padEnd(34),v,ok?'ok':'ÉCHEC');};
 await tape();await tape();await att(1500);let v=await pg.evaluate('niveau()');dit('en jeu : on entend',v,v>.001);
 for(let k=1;k<=2;k++){await pg.evaluate('fond()');await att(1500);v=await pg.evaluate('niveau()');dit(`${k}. arrière-plan : silence`,v,v===0);
  await pg.evaluate('retour()');await att(500);await tape();await tape();await att(1500);v=await pg.evaluate('niveau()');dit(`${k}. retour, après un appui : on entend`,v,v>.001);}
 v=await pg.evaluate(()=>CTX.filter(c=>AudioContext.prototype.__proto__&&c.state==='running').length);dit('un seul moteur de son ouvert',v,v===1);
 if(er)rate++;await pg.close();}
await b.close();console.log(rate?rate+' ÉCHECS':'tout est bon');process.exit(rate?1:0);})();
