// ---------------------------------------------------------------------------------------------
// Le papier des lettres : vieux, taché, plié en quatre, usé au bord. Dessiné une fois, en gros grains, puis étiré à la taille de la lettre.
// ---------------------------------------------------------------------------------------------
function vieuxPapier(){
  const W=330,H=220,h=(x,y,g)=>alea(x+7919*y,g,3),lis=t=>t*t*(3-2*t);
  const bruit=(x,y,g)=>{const i=Math.floor(x),j=Math.floor(y),u=lis(x-i),v=lis(y-j);return (h(i,j,g)*(1-u)+h(i+1,j,g)*u)*(1-v)+(h(i,j+1,g)*(1-u)+h(i+1,j+1,g)*u)*v;};
  const nuage=(x,y,g)=>bruit(x/46,y/46,g)*.5+bruit(x/19,y/19,g+1)*.3+bruit(x/7,y/7,g+2)*.2;
  const T=(w,h_,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h_;const x=c.getContext('2d'),I=x.createImageData(w,h_);for(let j=0;j<h_;j++)for(let i=0;i<w;i++){const p=f(i,j);for(let l=0;l<4;l++)I.data[4*(j*w+i)+l]=p[l];}x.putImageData(I,0,0);return `url(${c.toDataURL()})`;};
  const bord=(i,j)=>Math.min(i,j,W-1-i,H-1-j),TON=[[150,112,62],[178,140,84],[202,168,110],[219,191,136],[230,207,157],[238,220,177],[244,231,196]];
  const taches=[[268,168,23,1],[262,174,21,.6],[38,190,30,.5],[300,30,34,.35]];                             // un rond de tasse, deux auréoles d'humidité
  const fond=T(W,H,(i,j)=>{let v=.63+.42*(nuage(i,j,11)-.5);const b=bord(i,j)+9*(nuage(i,j,31)-.5);v-=.42*Math.exp(-Math.max(0,b)/9);
    for(const [x,y,r,f] of taches){const d=Math.hypot(i-x,(j-y)*1.04)+3*(bruit(i/9,j/9,41)-.5);v-=f*(.17*Math.exp(-(((d-r)/1.6)**2))+(d<r?.045:0));}
    const px=i-W*.5-1.2*(bruit(j/23,2,51)-.5)*3,py=k=>j-H*k-1.2*(bruit(i/23,3,52+k*9)-.5)*3;for(const d of [px,py(.335),py(.668)]){if(Math.abs(d)<.6)v-=.15;else if(d>0&&d<2)v+=.09;v-=.035*Math.exp(-Math.abs(d)/5);}   // les plis
    const a=h(i,j,61);if(a<.0035)v-=.3;else if(a>.93)v-=.05;if(bruit(i/3,j/38,71)>.9)v-=.04;                  // piqûres, fibres
    const n=v*TON.length+(((i&1)*2+(j&1)*3)%4/4-.4)*.55;return [...TON[Math.max(0,Math.min(6,Math.floor(n)))],255];});
  // l'usure : l'encre du liseré part au bord et le long des plis
  const usure=T(W,H,(i,j)=>{const b=bord(i,j),pli=Math.min(Math.abs(i-W*.5),Math.abs(j-H*.335),Math.abs(j-H*.668)),n=nuage(i*2.1,j*2.1,81);let a=0;if(b<7){a=n>.56?.75:n>.5?.35:.1;if(pli<2)a=.8;if(b<1.5)a=Math.max(a,.45);}return [232,212,166,Math.round(a*255)];});
  // le bord mangé : quelques pixels, un coin perdu, une petite déchirure
  const masque=T(W,H,(i,j)=>{const m=(t,g)=>Math.max(0,Math.floor(3.4*bruit(t/5,g,91)-1.5))+(h(Math.floor(t/2),g,92)>.86?1:0);let ok=i>=m(j,1)&&W-1-i>=m(j,2)&&j>=m(i,3)&&H-1-j>=m(i,4);
    if((W-1-i)+(H-1-j)<11+3*bruit(i/2,j/2,93))ok=false;if(i+(H-1-j)<4)ok=false;const d=H-1-j;if(d<9&&Math.abs(i-W*.31-d*.4)<(9-d)*.32)ok=false;return [0,0,0,ok?255:0];});
  const s=document.documentElement.style;s.setProperty('--vieux',fond);s.setProperty('--usure',usure);s.setProperty('--dechire',masque);
}
