// ---------------------------------------------------------------------------------------------
// Musique et bruitages, synthétisés. La mesure a autant de temps que le pâté de maisons a de coins ;
// là où le pâté n'a pas de fin, trois boucles de longueurs premières entre elles ne retombent jamais ensemble.
// La musique est celle de la Gamebuino, jouée par la même puce (gamebuino/Ville/Synth.h), puis mixée comme aujourd'hui : chaque voix a sa place, sa douceur et son espace.
// Les pas de l'homme sont placés dans l'espace ; leur force suit 1/S(d)², la loi de la géométrie du lieu.
// ---------------------------------------------------------------------------------------------
// Un miaulement : des cordes vocales (toutes les harmoniques d'une note qui monte puis retombe), une gueule qui s'ouvre et se referme
// (« m-i-a-ou » : des résonances qui glissent), un peu de souffle et de tremblement. Durée et hauteur varient d'une fois à l'autre.
// Réglé hors du jeu avec un réseau qui reconnaît les bruits (YAMNet) : il n'y entendait pas un chat dans l'ancienne version, il en reconnaît un dans celle-ci.
function miaule(sr,al=Math.random){
  const D=0.761*(.88+.26*al()),N=Math.ceil((D+.03)*sr),o=new Float32Array(N),h=650.0*(.92+.17*al()),PI2=2*Math.PI;
  const lit=(K,u)=>{let i=1;while(i<K.length-1&&u>K[i][0])i++;const a=K[i-1],b=K[i],x=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0]))),y=x*x*(3-2*x);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*y);};
  const NOTE=[[0,0.683],[0.16,0.928],[0.38,0.99],[0.62,0.96],[0.85,0.876],[1,0.551]],                      // hauteur
    //        temps, F1, F2, F3, ouverture, force
    BOUCHE=[[0,480,1500,3000,.05,0],[.07,520,1700,3100,.08,.22],[.17,800,2700,3900,.45,.62],[.36,1350,2750,4100,1,1],[.58,1300,2250,3900,.9,.92],[.80,900,1450,3500,.4,.5],[1,600,1100,3200,.12,0]];
  const M=Math.floor(Math.min(9500,sr*.45)/(h*.6)),ph=new Float64Array(M+1),am=new Float32Array(M+1),ci=new Float32Array(M+1);let j1=0,j2=0,s1=0,s2=0,F=null,f0=0,force=0,ouv=0;const pas=64,fv=6+2*al(),pv=al()*PI2;
  for(let n=0;n<N;n++){const t=n/sr,u=Math.min(1,t/D);
    if(n%pas===0){j1+=(al()-.5)*.5-j1*.12;j2+=(al()-.5)*.9-j2*.35;const v=u>.3?Math.min(1,(u-.3)*3):0;f0=h*lit(NOTE,u)[0]*(1+0.024*j1+0.008*v*Math.sin(PI2*fv*t+pv));
      F=lit(BOUCHE,u);ouv=F[3];force=F[4]*(1+0.205*j2);const fc=1009.404+3341.15*ouv,L=[[F[0]*1.3,(130+90*ouv)*0.6,1],[F[1]*1.181,220*0.6,0.971],[F[2],380*0.6,0.162],[5600,700,.16],[7600,1000,.08]];
      for(let k=1;k<=M;k++){const f=k*f0;if(f>9500||f>sr*.46){ci[k]=0;continue;}let e=0.005;for(const [c,b,g] of L){const x=(f-c)/b;e+=g/Math.sqrt(1+x*x);}const r=f/fc;ci[k]=e*Math.pow(k,-0.319)/(1+r*r*r);}}
    let s=0;for(let k=1;k<=M;k++){am[k]+=(ci[k]-am[k])*.02;const p=ph[k]+=PI2*k*f0/sr;if(am[k]>1e-4)s+=am[k]*Math.sin(p+k*k*0.07);if(p>1e4)ph[k]-=PI2*1591;}
    const br=al()*2-1,w=PI2*F[1]/sr;s1+=w*(br-s2-s1*.55);s2+=w*s1;const rau=1-0.02*Math.max(0,u-.72)*3.5*(.5+.5*Math.sin(ph[1]/2));        // la voix se casse un peu à la fin
    o[n]=(s*rau+s1*0.321*(.4+u))*force;}
  let m=0;for(const v of o)m=Math.max(m,Math.abs(v));const fi=Math.floor(.012*sr);for(let i=0;i<N;i++){o[i]/=m;if(i<fi)o[i]*=i/fi;if(N-i<fi*2)o[i]*=(N-i)/(fi*2);}return o;}
// La sonnette d'un vieux téléphone : un marteau qui bat entre deux timbres de laiton, 25 allers et retours par seconde ; chaque timbre a ses partiels, non harmoniques, qui s'éteignent d'autant plus vite qu'ils sont aigus.
function sonnette(sr){
  const D=1.15,N=Math.ceil((D+.75)*sr),o=new Float32Array(N),V=25.26,T=[1181,1660],M=[[1,1,.42],[1.006,.6,.36],[2.71,0.69,.22],[5.15,0.54,.10],[8.2,0.37,.05]];
  let x=7;const al=()=>(x=Math.imul(x,1103515245)+12345>>>0)/4294967296;const c=T.map(()=>M.map(()=>[0,0]));let pro=0,qui=0;let cl=0,b1=0;
  const rot=T.map(f=>M.map(([r,,d])=>{const w=2*Math.PI*f*r/sr,e=Math.exp(-1/(d*1.36*sr));return f*r<sr*.47?[e*Math.cos(w),e*Math.sin(w)]:null;}));
  for(let n=0;n<N;n++){const t=n/sr;if(t<D&&t>=pro){const force=(.8+.4*al())*Math.min(1,.5+t*8);M.forEach(([,a],i)=>{const z=c[qui][i],p=al()*6.283*.15;z[0]+=a*force*Math.sin(p);z[1]+=a*force*Math.cos(p);});cl=force;qui=1-qui;pro+=1/(2*V)*(.94+.12*al());}
    let s=0;for(let g=0;g<2;g++)for(let i=0;i<M.length;i++){const r=rot[g][i];if(!r)continue;const z=c[g][i],a=z[0]*r[0]-z[1]*r[1],b=z[0]*r[1]+z[1]*r[0];z[0]=a;z[1]=b;s+=b;}
    cl*=.9965;const br=(al()*2-1)*cl;b1+=(br-b1)*.35;o[n]=s+(br-b1)*.08;}
  let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<N;i++)o[i]*=1/m*Math.min(1,(N-i)/(.05*sr));return o;}
// Du papier qu'on froisse : beaucoup de petits craquements secs, très inégaux, serrés en deux ou trois gestes de la main, sur un léger frottement. ouvre : plus long, et plus ample.
function froisse(sr,ouvre){const D=ouvre?.85:.42,N=sr*D|0,o=new Float32Array(N),G=ouvre?[[.09,.06,1],[.33,.1,.75],[.6,.08,.5]]:[[.07,.05,1],[.24,.07,.55]],env=t=>G.reduce((s,[m,l,a])=>s+a*Math.exp(-Math.pow((t-m)/l,2)),0);
  for(let k=0,n=ouvre?230:110;k<n;k++){const [m,l]=G[Math.random()*G.length|0],t=m+l*(Math.random()+Math.random()+Math.random()-1.5)*1.5,i0=t*sr|0;if(i0<0||i0>=N)continue;const a=Math.pow(Math.random(),3.2)*env(t),d=sr*(.0006+.0042*Math.random()**2),f=2*Math.PI*(1500+5200*Math.random())/sr,p=Math.random()*6.28;let b=0;
    for(let i=0;i<d*6&&i0+i<N;i++){b+=((Math.random()*2-1)-b)*.6;o[i0+i]+=a*Math.exp(-i/d)*(.6*b+.55*Math.sin(f*i+p));}}
  let l=0,m=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;l+=(w-l)*.35;o[i]+=(w-l)*.045*env(i/sr);o[i]*=Math.min(1,i/(sr*.004),(N-i)/(sr*.03));m=Math.max(m,Math.abs(o[i]));}
  for(let i=0;i<N;i++)o[i]/=m;return o;}
// La puce de la console, recopiée au nombre près : 12 000 échantillons par seconde, 75 tics, trois voix (un triangle qui chante, un créneau qui accompagne, un triangle grave),
// chacune n'a qu'une note à la fois ; une frappe coupe la précédente. Chaque voix est ramenée à la fréquence de l'appareil, à part des autres.
class Puce{
  constructor(){this.v=[0,1,2].map(()=>({ph:0,inc:0,vol:0,dec:0}));this.att=[];this.cnt=1;this.p=1;this.a=[0,0,0];this.b=[0,0,0];this.reste=0;}
  static inc(n){const N=[2247346494,2380980670,2522561148,2672560440,2831479154,2999847666,3178227890,3367215155,3567440188,3779571220,4004316221,4242425254],v=N[n%12]>>>(10-(n/12|0));return v+Math.floor(v/3);}
  frappe(...f){this.att.push(f);}                                        // jouée au tic qui vient, une fois les voix un peu éteintes
  tic(){for(const q of this.v){q.vol-=(q.vol*q.dec)>>12;q.vol-=2;if(q.vol<0)q.vol=0;}for(const [i,n,vol,dec] of this.att.splice(0)){const q=this.v[i];q.inc=Puce.inc(n);q.vol=vol<<6;q.dec=dec;}}
  voix(o){if(--this.cnt<=0){this.cnt=160;this.tic();}for(let i=0;i<3;i++){const q=this.v[i];o[i]=0;if(!q.vol)continue;q.ph=(q.ph+q.inc)>>>0;if(i===1){const a=q.vol>>1;o[i]=q.ph>>>30?-(a>>1):a;}else{const t=q.ph&0x80000000?~q.ph:q.ph;o[i]=(((t>>>23)-128)*q.vol)>>7;}}return o;}
  echant(){const o=this.voix(this.a);return (o[0]+o[1]+o[2])>>5;}                          // ce que la console envoie à son haut-parleur
  // n tics de musique, à sr échantillons par seconde ; ce qui dépasse d'un échantillon entier est reporté sur la suite
  rend(n,sr){this.reste+=n*sr/75;const N=Math.floor(this.reste),d=[0,1,2].map(()=>new Float32Array(N)),h=12000/sr;this.reste-=N;for(let i=0;i<N;i++){while(this.p>=1){this.p--;const x=this.a;this.a=this.b;this.b=this.voix(x);}for(let j=0;j<3;j++)d[j][i]=(this.a[j]+(this.b[j]-this.a[j])*this.p)/16384;this.p+=h;}return d;}
}
class Son{
  constructor(){this.ac=null;this.vol=.8;this.mus=.7;this.mode=null;this.temps=0;this.peur=0;this.efface=0;this.puce=new Puce();this.chasse=0;}
  // En arrière-plan, le moteur de son est fermé (sinon le vent et la pluie continuent sans le jeu). Au retour, il est rouvert ;
  // sur iPhone un contexte interrompu ne se relance pas toujours, ou se dit en marche sans rien émettre : le premier appui en ouvre donc un neuf.
  endort(){if(!this.ac)return;const a=this.ac;this.ac=this.gz=null;this.coeur=0;this.peur=0;this.efface=0;this.dort=1;try{a.close().catch(()=>{});}catch(e){}}
  reveille(){if(!this.dort||document.hidden)return;this.dort=0;this.allume();this.horsGeste=1;}
  geste(doigt){if(document.hidden||!this.ac)return;if(this.horsGeste&&(doigt||this.ac.state!=='running')){this.endort();this.allume();}this.horsGeste=0;this.allume();}
  allume(){if(document.hidden)return;if(this.ac){if(this.ac.state==='running'){this.relance=0;return;}const t=performance.now();if(!this.relance)this.relance=t;
      if(t-this.relance<600){this.ac.resume().catch(()=>{});return;}this.endort();}                        // toujours muet malgré la relance : on repart d'un moteur neuf
    this.dort=0;this.relance=0;
    try{const A=window.AudioContext||window.webkitAudioContext;const a=this.ac=new A();const cp=a.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;this.sortie=a.createGain();this.sortie.gain.value=this.vol;this.voile=a.createBiquadFilter();this.voile.type='lowpass';this.voile.frequency.value=20000;this.voile.Q.value=.3;this.sourd=a.createGain();this.sortie.connect(this.voile);this.voile.connect(this.sourd);this.sourd.connect(cp);this.net=a.createGain();this.net.gain.value=this.vol;this.net.connect(cp);this.etouf=0;cp.connect(a.destination);
      const n=a.sampleRate*2.6|0,b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}const cv=a.createConvolver();cv.buffer=b;this.rev=a.createGain();this.rev.gain.value=.5;this.rev.connect(cv);cv.connect(this.sortie);
      this.gm=a.createGain();this.gm.gain.value=this.mus;this.gm.connect(this.sortie);this.gmr=a.createGain();this.gmr.gain.value=.3;this.gm.connect(this.gmr);this.gmr.connect(this.rev);this.mixe();
      const m=a.sampleRate*2,w=a.createBuffer(1,m,a.sampleRate),d=w.getChannelData(0);for(let i=0;i<m;i++)d[i]=Math.random()*2-1;this.blanc=w;
      const s=a.createBufferSource();s.buffer=w;s.loop=true;this.vf=a.createBiquadFilter();this.vf.type='bandpass';this.vf.frequency.value=320;this.vf.Q.value=.7;this.vg=a.createGain();this.vg.gain.value=0;s.connect(this.vf);this.vf.connect(this.vg);this.vg.connect(this.sortie);s.start();
      this.ng=a.createGain();this.ng.gain.value=0;const nf=a.createBiquadFilter();nf.type='lowpass';nf.frequency.value=900;for(const [f,g] of [[100,.5],[200,.25],[50,.3]]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;const q=a.createGain();q.gain.value=g;o.connect(q);q.connect(nf);o.start();}nf.connect(this.ng);this.ng.connect(this.sortie);
      this.prochain=a.currentTime+.2;this.i=this.i||0;if(a.state!=='running')a.resume().catch(()=>{});if(this.ou)this.ambiance();}catch(e){this.ac=null;}}
  // carte ouverte : la musique et la rue s'éloignent, comme derrière une porte ; le papier, lui, reste tout près (net)
  etouffe(oui){if(!this.ac||!!this.etouf===!!oui)return;this.etouf=oui?1:0;const t=this.ac.currentTime;this.sourd.gain.setTargetAtTime(oui?.3:1,t,oui?.1:.22);this.voile.frequency.setTargetAtTime(oui?750:20000,t,oui?.1:.16);}
  regle(v,m){this.vol=v;this.mus=m;if(this.ac){this.sortie.gain.value=this.net.gain.value=v;this.gm.gain.value=m;}}
  note(m,t,d,v,type,out){const a=this.ac,f=440*Math.pow(2,(m-69)/12),g=a.createGain();g.connect(out||this.gm);
    if(type==='vibra'||type==='cloche'){const o=a.createOscillator();if(type==='vibra')o.type='triangle';else{if(this.creneauA!==a){const n=12,im=new Float32Array(n),re=new Float32Array(n);for(let k=1;k<n;k++)re[k]=2/(k*Math.PI)*Math.sin(k*Math.PI/4);this.creneau=a.createPeriodicWave(re,im);this.creneauA=a;}o.setPeriodicWave(this.creneau);v*=.6;}o.frequency.value=f;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;o.connect(lp);lp.connect(g);o.start(t);o.stop(t+d+.1);
      const h=a.createOscillator(),q=a.createGain();h.frequency.value=f*4;q.gain.setValueAtTime(.1,t);q.gain.exponentialRampToValueAtTime(.001,t+.25);h.connect(q);q.connect(g);h.start(t);h.stop(t+.3);if(out===this.sortie){const r=a.createGain();r.gain.value=.25;g.connect(r);r.connect(this.rev);}}      // les deux timbres de la console, triangle et créneau au quart, avec l'attaque claire d'un vibraphone
    else{const o=a.createOscillator(),l=a.createBiquadFilter();o.type=type==='basse'?'triangle':type==='nappe'?'sawtooth':type;o.frequency.value=f;l.type='lowpass';l.frequency.value=type==='nappe'?620:type==='basse'?700:2400;o.connect(l);l.connect(g);o.start(t);o.stop(t+d+.3);if(type==='nappe'){const p=a.createOscillator();p.type='sawtooth';p.frequency.value=f*1.006;p.connect(l);p.start(t);p.stop(t+d+.3);}}
    if(type==='nappe'){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d+.25);}else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);}}
  bruit(t,d,v,f,q,out,type='bandpass',f2){const a=this.ac,s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=this.blanc;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out||this.sortie);s.start(t,Math.random());s.stop(t+d+.02);}
  // partition : cinq accords, cinq mesures ; chaque lieu en prend le nombre de temps de ses pâtés
  joue(){
    const a=this.ac;if(!a||a.state!=='running')return;if(this.prochain<a.currentTime-.5)this.prochain=a.currentTime+.05;
    // le cœur : seulement dehors (dans les couloirs, on n'entend que ses pas), et d'autant plus vite que l'homme est près
    const pe=this.peur;if(pe>.3&&!this.cour){if(!(this.coeur>a.currentTime-.3))this.coeur=a.currentTime+.05;while(this.coeur<a.currentTime+.2){const t=this.coeur;this.note(33,t,.16,.24*pe,'sine',this.sortie);this.note(31,t+.13,.18,.17*pe,'sine',this.sortie);this.coeur+=1.02-.52*pe;}}
    while(this.prochain<a.currentTime+.25){const n=this.battement(this.prochain),sr=a.sampleRate;if(!n){this.prochain+=.4;continue;}
      const t=Math.ceil(this.prochain*sr-.01)/sr,D=this.puce.rend(n,sr);D.forEach((d,j)=>{const b=a.createBuffer(1,d.length,sr),x=a.createBufferSource();b.getChannelData(0).set(d);x.buffer=b;x.connect(this.pistes[j]);x.start(t);});this.prochain=t+D[0].length/sr;}}      // bout à bout, sans un échantillon d'écart
  // La table de mixage : une piste par voix de la console. Le chant est adouci, doublé par deux copies qui ondulent à gauche et à droite (une bande un peu usée), et répété un temps et demi plus tard, d'une oreille à l'autre ;
  // le créneau, plus sourd, se tient à droite ; la basse est arrondie, et reste au centre.
  mixe(){const a=this.ac,G=(v,...o)=>{const g=a.createGain();g.gain.value=v;for(const x of o)g.connect(x);return g;},F=(f,q,o,type='lowpass')=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(o);return b;},
      cote=(x,o)=>{const m=a.createChannelMerger(2),g=G(1);for(const [i,v] of [[0,Math.cos((x+1)*Math.PI/4)],[1,Math.sin((x+1)*Math.PI/4)]]){const q=G(v*1.414);g.connect(q);q.connect(m,0,i);}m.connect(o);return g;},S=this.gm;
    const ondule=G(1);for(const [x,d,f] of [[-.85,.013,.31],[.85,.019,.23]]){const r=a.createDelay(.05),l=a.createOscillator(),q=G(.0024);r.delayTime.value=d;l.frequency.value=f;l.connect(q);q.connect(r.delayTime);l.start();ondule.connect(r);r.connect(cote(x,S));}
    const T=34/75*1.5,e1=a.createDelay(2),e2=a.createDelay(2),sombre=F(1700,.4,e1),grave=F(260,.5,sombre,'highpass');e1.delayTime.value=e2.delayTime.value=T;e1.connect(cote(-.6,S));e1.connect(e2);e2.connect(cote(.6,S));e2.connect(G(.34,sombre));
    const chant=F(3400,.6,G(.66,S,G(.42,ondule),G(.3,grave))),creneau=F(1500,.5,G(.95,cote(.4,S),G(.5,ondule),G(.25,grave))),basse=F(700,.5,G(.54,S));
    this.pistes=[chant,creneau,basse];}
  // un temps de musique : frappe les notes, et rend sa durée en tics (75 par seconde)
  battement(t){
    const A=[[50,57,65],[46,53,62],[53,60,69],[48,55,64],[45,52,61]],ME=[[74,0,77,76,72],[74,70,0,69,65],[72,0,69,77,76],[79,76,0,72,74],[73,0,76,81,0]],MI=[[74,0,70,72,76],[74,77,0,79,82],[76,0,79,70,72],[69,72,0,76,74],[76,0,73,69,0]];
    const n=this.mode,pe=this.peur,P=this.puce;if(n===null)return 0;
    // il court après vous, et il vous voit : un motif grave et serré, et deux notes qui frottent. Dans les couloirs, non : on n'y entend que ses pas.
    if(this.chasse&&!this.cour){const c=this.ic=(this.ic??-1)+1,b=[26,0,26,27,0,26,32,0][c&7];if(b)P.frappe(2,b+12,84,120);if((c&15)===0)P.frappe(0,75,30,24);if((c&15)===8)P.frappe(1,76,26,24);return 13;}
    this.ic=-1;const i=this.i++;
    if(n===-1){const r=Math.random();if(r<.19)P.frappe(0,49+(Math.random()*4|0)*3,14,16);else if(r<.22)P.frappe(1,86+(Math.random()*2|0),8,60);else if(r<.26)this.bruit(t,.5,.05,300,6,this.rev);return 61;}
    if(n===0){const g=[62,65,69,72,74,77,81];if(i%5===0)P.frappe(0,g[(i/5|0)*3%7],44,50);if(i%7===3)P.frappe(1,g[(i/7|0)*2%7]+12,22,50);if(i%11===0&&pe<.25)P.frappe(2,[38,41,36,43][(i/11|0)%4],90,24);if(i%13===0)this.note([50,53,57,48][(i/13|0)%4],t,5,.026,'nappe');return 28;}
    const b=i%n,m=(i/n|0)%60,ac=A[m%5],mel=(this.miroir?MI:ME)[m%5],IDX={3:[0,2,4],4:[0,2,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,2],7:[0,1,2,3,4,3,1],8:[0,1,2,3,4,3,2,1]}[n]||[0,1,2,3,4],tr=m/5|0,h=n>>1;
    if(b===0&&m%2===0)for(const x of ac)this.note(x,t,34/75*n*1.8,.017,'nappe');      // une nappe, très bas, une mesure sur deux
    if(b===0)P.frappe(2,ac[0]-12,90,30);else if(b===h||b===h+1)P.frappe(1,ac[b-h+1],26,70);
    const v=mel[(IDX[b]+(n===5?tr:0))%5];if(v&&pe<.55&&(tr%3!==2||!(b&1)))P.frappe(0,v+(tr%4===3?12:0),46,90);
    return n===7?26:34;}
  lieu(M,nom){this.mode=M.mus===Infinity?0:M.mus;this.miroir=M.style==='envers';this.i=0;this.cour=M.style==='couloirs';this.ou=M;if(this.ac)this.ambiance();}
  ambiance(){const M=this.ou,c=this.cour,t=this.ac.currentTime;for(const p of [this.ng.gain,this.vg.gain,this.vf.frequency])p.setValueAtTime(p.value,t);this.ng.gain.linearRampToValueAtTime(c?.035:0,t+1);this.vg.gain.linearRampToValueAtTime(c?0:M.pluie?.09:.035,t+1);this.vf.frequency.linearRampToValueAtTime(M.pluie?2600:M.neige?700:320,t+1);this.vf.Q.value=M.pluie?.3:.7;}
  // Deux oreilles : la plus éloignée reçoit moins fort, un peu plus tard et plus sourd ; dans le dos, tout s'assourdit.
  // regle(az,e,T) oriente la source (e : de 0, au-dessus de soi, à 1), en glissant sur T secondes si T est donné.
  oreilles(){const a=this.ac,g=a.createGain(),lp=()=>{const b=a.createBiquadFilter();b.type='lowpass';b.Q.value=.5;return b;},dos=lp(),mg=a.createChannelMerger(2),O=[0,1].map(o=>{const f=lp(),r=a.createDelay(.01),q=a.createGain();dos.connect(f);f.connect(r);r.connect(q);q.connect(mg,0,o);return {f,r,q};});g.connect(dos);
    const met=(p,v,T)=>{if(T)p.setTargetAtTime(v,a.currentTime,T);else p.value=v;};
    return {g,mg,met,regle:(az,e=1,T=0)=>{const x=Math.sin(az)*e,b=Math.max(0,-Math.cos(az))*e;met(dos.frequency,14000*Math.pow(.048,b),T);O.forEach((c,o)=>{const y=o?x:-x,l=Math.max(0,-y);met(c.f.frequency,14000*Math.pow(.13,l),T);met(c.r.delayTime,.00065*l,T);met(c.q.gain,Math.sin((y*.8+1)*Math.PI/4)*(1+.45*b),T);});}};}
  place(k,R,d,az,v,d0=4){                                                                       // source à d mètres dans la direction az ; force en 1/S(d)², bornée de près
    const s=Math.max(.04,Math.abs(Sk(k,d/R)))*R,o=this.oreilles();o.g.gain.value=Math.min(1,Math.pow(d0/s,k?1.25:1.4))*v;o.regle(az);o.mg.connect(this.sortie);o.mg.connect(this.rev);return o.g;}
  // La lampe malade la plus proche : ronflement à 100 Hz riche en aigus, plus fort dans les ratés, un claquement d'amorçage à chaque rallumage.
  gresille(l){const a=this.ac;if(!a||a.state!=='running')return;let G=this.gz;if(!l&&!G)return;
    if(!G){G=this.gz=this.oreilles();G.mg.connect(this.sortie);G.on=1;G.nerf=0;const h=a.createBiquadFilter(),pk=a.createBiquadFilter();h.type='highpass';h.frequency.value=1100;pk.type='peaking';pk.frequency.value=3300;pk.Q.value=1.2;pk.gain.value=11;h.connect(pk);
      for(const [f,v] of [[100,.5],[100.7,.32],[200,.2]]){const o=a.createOscillator(),q=a.createGain();o.type='sawtooth';o.frequency.value=f;q.gain.value=v;o.connect(q);q.connect(h);o.start();}
      const n=a.createBufferSource(),nq=a.createGain(),bq=a.createGain();n.buffer=this.blanc;n.loop=true;nq.gain.value=.1;n.connect(nq);nq.connect(h);n.start();G.b=a.createGain();G.b.gain.value=0;pk.connect(G.b);G.b.connect(G.g);
      const o=a.createOscillator();o.frequency.value=100;bq.gain.value=.12;o.connect(bq);bq.connect(G.b);o.start();}
    if(!l){G.met(G.b.gain,0,.08);G.cle=null;return;}
    const f=.38*Math.pow(Math.max(0,1-l.d/16),1.7)*(l.mur?.4:1)*(a.currentTime<this.efface?.3:1);   // s'efface à chaque pas de l'homme, qu'il ne doit pas couvrir
    G.regle(l.a,Math.min(1,l.d/2.5),.05);
    if(G.cle!==l.cle){G.cle=l.cle;G.on=l.on;}
    if(l.on!==G.on){G.on=l.on;G.nerf=a.currentTime;const t=a.currentTime;if(l.on){this.bruit(t,.03,.55*f,4200,2,G.g);this.bruit(t,.012,.6*f,1900,3,G.g);this.note(98,t,.09,.05*f,'sine',G.g);}else this.bruit(t,.018,.3*f,2600,3,G.g);}
    const n=Math.max(0,1-(a.currentTime-G.nerf)/.8);G.met(G.b.gain,(l.on?.075+.11*n:.012)*f,l.on?.012:.02);}
  ev(e,d,M){
    if(!this.ac)return;const t=this.ac.currentTime,s=this.etouf?this.net:this.sortie;
    if(e==='pas'){const c=d.c,v=d.court?.16:.08;this.bruit(t,.07,v,c?240:900+Math.random()*300,1.2);this.bruit(t,.03,v*.6,c?500:2600,1);if(!c)this.bruit(t,.16,v*.35,1500,.6,this.rev);}
    else if(e==='pasH'){this.efface=t+.28;const c=this.cour,g=this.place(M.k,M.R,d.d,d.a,(c?1.5:1.2)*(d.suit?1.3:1),c?6:4);this.bruit(t,.10,.6,190,1.1,g);this.bruit(t,.035,.5,c?820:1300,1.3,g);this.bruit(t+.045,.03,.22,c?1300:2100,1.5,g);}
    else if(e==='tempete'){const x=d||0;this.vg.gain.linearRampToValueAtTime(.09+.2*x,t+.9);this.vf.frequency.linearRampToValueAtTime(2600-2000*x,t+.9);this.bruit(t,1.7,.05+.13*x,260+Math.random()*160,.8,undefined,'bandpass',620);}else if(e==='silence'){for(const p of [this.vg.gain,this.ng.gain]){p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(0,t+1.5);}}
    else if(e==='lest')this.bruit(t,.34,.05,3600,.9);else if(e==='soupape')this.bruit(t,.5,.045,900,2.2,undefined,'bandpass',500);else if(e==='sacLache')this.bruit(t,.45,.09,1400,1.1,undefined,'bandpass',300);else if(e==='sacRate'){this.bruit(t,.14,.16,170,1.2);}else if(e==='monteN'){this.bruit(t,.22,.1,420,1.6);this.bruit(t+.16,.2,.08,300,1.6);}
    else if(e==='livre'){[74,78,81,86].forEach((n,i)=>this.note(n,t+i*.07,.9,.12,'vibra',s));this.bruit(t,.1,.1,2200,.8);}
    else if(e==='coin'){this.note(81,t,1.2,.14,'cloche',s);this.note(86,t+.12,1.2,.1,'cloche',s);}
    else if(e==='lampe'){this.bruit(t,.35,.14,700,.8,s,'bandpass',2600);[69,76,81].forEach((n,i)=>this.note(n,t+.1+i*.06,1.1,.09,'vibra',s));}
    else if(e==='porte'){this.bruit(t,.7,.16,260,6,s,'bandpass',420);this.bruit(t+.75,.16,.4,120,1);}
    else if(e==='miaou'){const l=this.chats||(this.chats=[]);if(l.length<4)l.push(miaule(24000));const x=l.length<4?l[l.length-1]:l[Math.random()*4|0],b=this.ac.createBuffer(1,x.length,24000),s=this.ac.createBufferSource(),q=this.ac.createGain(),g=this.place(M.k,M.R,Math.min(9,d?.d??3),d?.a??0,1,9);b.getChannelData(0).set(x);s.buffer=b;s.playbackRate.value=.96+.08*Math.random();q.gain.value=.5;s.connect(q);q.connect(g);s.start(t);}   // il vient d'où se trouve le chat
    else if(e==='vu'){this.note(51,t,1.4,.09,'nappe',s);this.note(57,t,1.4,.09,'nappe',s);this.note(63,t,1.6,.08,'nappe',s);this.bruit(t,.9,.12,400,2,this.rev,'bandpass',1800);}
    else if(e==='entendu'){this.note(45,t,1.1,.13,'nappe',s);this.note(46,t+.05,1.1,.09,'nappe',s);this.bruit(t,.5,.07,240,3,this.rev);}                                    // il a tourné la tête : un frottement sourd
    else if(e==='perdu'){[57,52,45].forEach((n,i)=>this.note(n,t+i*.34,1.9,.05,'nappe',s));this.bruit(t+.2,1.6,.05,900,.7,this.rev,'bandpass',220);}                       // il renonce : trois notes qui descendent, un souffle
    else if(e==='escal'){                                                                    // un escalator : le ronflement du moteur, et les marches qui claquent en passant le peigne
      const D=d.D||2.6,n=Math.round(D/.36);for(let i=0;i<n;i++){const x=t+i*.36,v=Math.min(1,(i+1)/2,(n-i)/3);this.bruit(x,.62,.3*v,92,1.1,s,'bandpass',84);this.bruit(x,.5,.05*v,310,2.4,s);this.bruit(x+.02,.03,.13*v,1500+Math.random()*500,2.6,s);this.bruit(x+.14,.05,.1*v,560,4,s);this.bruit(x+.2,.02,.05*v,2900,3,this.rev);if(i%4===2)this.bruit(x+.08,.2,.03*v,2500,16,s,'bandpass',2250);}}
    else if(e==='pris'){this.note(33,t,1.4,.4,'basse',s);this.bruit(t,.8,.3,2600,.6,s,'lowpass',90);}
    else if(e==='gagne'){[62,69,74,77,81,86].forEach((n,i)=>this.note(n,t+i*.11,2,.11,'vibra',s));}
    else if(e==='rate'){[62,58,53].forEach((n,i)=>this.note(n,t+i*.22,1.2,.12,'vibra',s));}
    else if(e==='vient'||e==='tendu'){[50,57,62,65,69].forEach((n,i)=>this.note(n,t+i*.16,3,.09,'cloche',s));}
    else if(e==='clic'){this.note(84,t,.12,.06,'vibra',s);}
    else if(e==='volet'){for(let i=0;i<7;i++)this.bruit(t+.12+i*.045,.022,.22-.02*i,2600+Math.random()*900,2.4,s);if(d.n)[74,81].forEach((n,i)=>this.note(n+(d.n%5),t+.5+i*.09,1,.06,'cloche',s));else if(!d.ok)[58,52].forEach((n,i)=>this.note(n,t+.5+i*.18,1.1,.1,'vibra',s));}
    else if(e==='pasV'){const g=this.place(M.k,M.R,d.d,d.a,.9,5);this.bruit(t,.06,.4,420,1.2,g);this.bruit(t,.025,.5,1900,1.4,g);}
    // la porte vagabonde : trois coups frappés, puis elle claque ; portée ramenée à 14 m au plus, sinon la géométrie du lieu les rendrait inaudibles
    else if(e==='voix'){const g=this.place(M.k,M.R,d.d,d.a,1.2,6);for(let i=0;i<5;i++)this.bruit(t+i*.17+.03*Math.random(),.12,.42,[430,560,390,610,350][i],5,g);}      // un vieux monsieur marmonne, de son côté
    else if(e==='toc'){const g=this.place(M.k,M.R,Math.min(14,d.d),d.a,1.6,6);for(let i=0;i<3;i++){this.bruit(t+i*.24,.09,.6,330,3,g);this.bruit(t+i*.24,.02,.4,1500,1.2,g);}}
    else if(e==='tel'){const x=this.sn||(this.sn=sonnette(24000)),b=this.ac.createBuffer(1,x.length,24000),n=this.ac.createBufferSource(),q=this.ac.createGain(),g=this.place(M.k,M.R,Math.min(11,d.d),d.a,1,8);b.getChannelData(0).set(x);n.buffer=b;q.gain.value=.28;n.connect(q);q.connect(g);n.start(t);}   // derrière une fenêtre, quelque part
    else if(e==='relais'){const g=this.place(M.k,M.R,Math.min(14,d.d),d.a,1,6);this.bruit(t,.02,.5,2600,3,g);this.note(98,t,.08,.05,'sine',g);}
    else if(e==='claque'){const g=this.place(M.k,M.R,Math.min(14,d.d),d.a,1.8,6);this.bruit(t,.3,.8,130,1,g);this.bruit(t,.05,.6,900,1,g);this.bruit(t+.09,.05,.3,2100,2,g);}
    else if(e==='traverse'){                                                                // à travers le papier peint : la feuille se tend, se déchire par à-coups, retombe
      const D=d.court?.34:.5,v=.5;this.bruit(t,.09,v*.5,420,1.2,s,'bandpass',900);this.bruit(t+.03,D,v*.55,2600,.8,s,'bandpass',5200);
      for(let i=0,x=t+.04;i<13;i++){x+=D/14*(.5+Math.random());this.bruit(x,.022+Math.random()*.03,v*(.45+Math.random()*.6),2200+Math.random()*3800,2.2,s);}
      this.bruit(t+D,.3,v*.22,1700,.7,s,'bandpass',700);this.bruit(t+D*.6,.5,v*.12,3000,.6,this.rev);}
    else if(e==='faux'){this.bruit(t,.14,.32,190,1.2,s);this.bruit(t+.02,.2,.12,1100,.8,s,'bandpass',320);}
    else if(e==='froisse'){this.bruit(t,.07,.1,2600+Math.random()*1600,1.1,s,'bandpass',1400);}
    else if(e==='jalon'){(d&&d.fin?[64,71,76]:[64,71]).forEach((n,i)=>this.note(n,t+i*.11,.35,.05,'sine',s));}
    else if(e==='froisse'){const x=froisse(this.ac.sampleRate,d),b=this.ac.createBuffer(1,x.length,this.ac.sampleRate),n=this.ac.createBufferSource(),q=this.ac.createGain();b.getChannelData(0).set(x);n.buffer=b;n.playbackRate.value=.94+.12*Math.random();q.gain.value=d?.34:.2;n.connect(q);q.connect(this.net);n.start(t);}      // le plan qu'on déplie, puis qu'on range
    else if(e==='papier'){this.bruit(t,.22,.12,3400,.7,s,'bandpass',1500);}
  }
}
