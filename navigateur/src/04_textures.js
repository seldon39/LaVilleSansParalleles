// ---------------------------------------------------------------------------------------------
// Textures en pixel art, peintes au chargement. Deux planches par calque :
//   a : couleur ; son canal alpha dit combien la teinte de la façade s'applique
//   b : R = vitre (peut s'allumer), G = brillance, B = trou (pixel transparent)
// ---------------------------------------------------------------------------------------------
let _gr=1;const rnd=()=>{_gr=Math.imul(_gr,1664525)+1013904223>>>0;return (_gr>>>8)/16777216;};
class Toile{
  constructor(w,h){this.w=w;this.h=h;this.a=new Uint8ClampedArray(w*h*4);this.b=new Uint8ClampedArray(w*h*4);this.m=new Uint8Array(w*h);}   // m : matière à redessiner finement (1 + style du mur), 0 sinon
  p(x,y,c,t=0,v=0,g=0,o=0){x=((x|0)%this.w+this.w)%this.w;y|=0;if(y<0||y>=this.h)return this;const i=4*(y*this.w+x);this.a[i]=c[0];this.a[i+1]=c[1];this.a[i+2]=c[2];this.a[i+3]=t;this.b[i]=v;this.b[i+1]=g;this.b[i+2]=o;this.b[i+3]=255;this.m[i>>2]=0;return this;}
  r(x,y,w,h,c,t=0,v=0,g=0,o=0){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c,t,v,g,o);return this;}
  f(fn){for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const o=fn(i,j);if(o)this.p(i,j,...o);}return this;}
}
const gris=v=>[v,v,v],ton=(c,m)=>c.map(v=>Math.max(0,Math.min(255,v*m|0)));
const NOIR=[22,20,26],BOIS=[84,56,40],PIERRE=[214,204,184],FER=[34,36,46],VERRE=[60,74,104];
const RECT=[   // vitres de chaque style, en pixels (x0,y0,x1,y1), sur un module de 64 x 80
  [21,17,43,70],[18,20,46,58],[17,24,47,58],[13,18,51,60]];
const PORTE=[19,16,45,80],VITRINE=[4,20,60,68];
// Doublement des planches : les contours obliques sont adoucis (règle « Scale2x »), puis chaque matière est redessinée au pixel fin.
function double(T,fin){
  const w=T.w,h=T.h,o=new Toile(w*2,h*2),A=new Uint32Array(T.a.buffer),B=new Uint32Array(T.b.buffer),OA=new Uint32Array(o.a.buffer),OB=new Uint32Array(o.b.buffer),id=(x,y)=>((y<0?0:y>=h?h-1:y)*w+((x+w)%w));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=id(x,y),n=id(x,y-1),s=id(x,y+1),g=id(x-1,y),d=id(x+1,y),q=(a,b)=>A[a]===A[b]&&B[a]===B[b];let k=[e,e,e,e];
    const v=T.b[4*e];if(!T.m[e]&&!(v>110&&v<200)&&!q(n,s)&&!q(g,d))k=[q(g,n)?g:e,q(n,d)?d:e,q(g,s)?g:e,q(s,d)?d:e];
    for(let i=0;i<4;i++){const p=(2*y+(i>>1))*w*2+2*x+(i&1);OA[p]=A[k[i]];OB[p]=B[k[i]];o.m[p]=T.m[e];}}
  if(fin)for(let y=0;y<h*2;y++)for(let x=0;x<w*2;x++){const p=y*w*2+x,c=[o.a[4*p],o.a[4*p+1],o.a[4*p+2]],n=fin(x,y,c,o.m[p],o.b[4*p]);if(n!==undefined&&n!==1)for(let j=0;j<3;j++)o.a[4*p+j]=n.length?n[j]:c[j]*n;}
  return o;}
const grain=(x,y,s)=>(hache(x,y,s)%1000)/1000;
function finMur(x,y,c,m,vitre){                                                            // x, y au pixel fin (128 x 160 par module)
  if(vitre)return 1;
  if(m===1){const l=y>>5,X=(x+(l&1)*32)%64,Y=y&31,t=hache((x+(l&1)*32)>>6,l,51)%5;if(Y===31||X===63)return .74;if(Y===0||X===0)return 1.07;if(Y===30||X===62)return .9;return .94+t*.018+(grain(x,y,52)<.05?-.09:0)+((x+y*3)%11===0&&grain(x>>2,y>>2,53)<.4?-.05:0);}           // pierre de taille
  if(m===2){const l=y>>3,X=(x+(l&1)*8)&15,Y=y&7,b=hache(l,(x+(l&1)*8)>>4,54);if(Y===7||X===15)return gris(138);const v=196+(b%6)*9+(Y===0||X===0?14:0)-(Y===6||X===14?22:0)-(grain(x,y,55)<.08?26:0);return gris(v);}                                                        // brique
  if(m===3){const bois=c[0]<120;if(!bois)return .97+grain(x,y,56)*.05-(grain(x>>1,y>>1,57)<.03?.08:0);return .82+.3*grain(x>>3,y,58)*(grain(x,y,59)<.8?1:.6);}                                                                                                                 // colombage
  if(m===4)return (y%54===53?.8:1)*(.97+grain(x,y,60)*.05)*(x%128===16||x%128===111?.85:1);
  return c[0]+c[1]+c[2]>90?.955+grain(x,y,61)*.09:1;}
function finPignon(x,y){const l=y>>3,X=(x+(l&1)*8)&15,Y=y&7,b=hache(l,(x+(l&1)*8)>>4,62);if(Y===7||X===15)return [74,64,62];return ton([132,92,78],.8+(b%6)*.06+(Y===0||X===0?.08:0)-(Y===6?.1:0)-(grain(x,y,63)<.07?.12:0));}
function finArdoise(x,y){const l=y>>3,X=(x+(l&1)*6)%12,Y=y&7,b=hache(l,(x+(l&1)*6)/12|0,64);return Y===7||X===11?[34,38,54]:ton([82,90,116],.78+(b%7)*.06+(Y===0?.14:0)-(Y===6?.1:0));}
// Le papier peint des couloirs, d'après la version console (tuile de 32 x 32, ici quatre fois plus fine) : 0xd9c268 à la clarté .34 + .055 n.
const PAP=(n,m=1)=>[217*(.34+.055*n)*m,194*(.34+.055*n)*m,95.7*(.34+.055*n)*m].map(v=>Math.min(255,v)|0);
function finPapier(x,y){const X=(x&127)/4,Y=y/5,q=X&7;
  if(y<4)return PAP(y===3?3:4);if(y<10)return PAP(y===4?12.5:y===9?8:11);                                                         // la baguette du haut
  if(y>=140)return y<143?PAP(14):y<145?PAP(13):y<154?PAP(y===148?10.5:y===149?13:12):y===154?PAP(9):PAP(y>157?2:3);                // la plinthe : une arête claire, une rainure, l'ombre au ras du sol
  let n=9;const f=x&31;if(f<8)n=f===0||f===7?7.6:7;else if(f===9||f===31)n=9.5;                                                    // les rayures, avec leur filet clair
  const cx=(f-20)+.5,cy=((y+((x>>5)&1)*20)%40)-5.5,a=Math.abs(cx),b=Math.abs(cy);if(cy>-9&&cy<13){if(a+b*.8<3.2)n=a<1&&b<1?10.5:5.6;else if(Math.abs(a-3)<.9&&Math.abs(b-2.5)<1.4)n=6.6;else if(a<.8&&cy>3&&cy<10)n=7.4;else if(Math.abs(a-2.2)<.8&&Math.abs(cy-7)<1.1)n=7.6;}   // un fleuron là où la console met un point
  if(hache(x>>2,y/5|0,1)%100<12)n-=.8;return PAP(n+(grain(x,y,66)-.5)*.5);}
// Le papier qu'on traverse : la même auréole d'humidité que sur la console, ses coulures, et le papier qui cloque.
function finTache(x,y){const X=(x&127)/4,Y=y/5,c=finPapier(x,y);if(y>=140){const g=hache(x>>2,3)%5===0&&X>10&&X<24&&y<154?.86:1;return ton(c,g);}if(y<10)return c;
  const ta=(u,v,a,b,s)=>{const an=Math.atan2(Y-v,X-u);return Math.sqrt((X-u)**2/a+(Y-v)**2/b)-.09*Math.sin(an*2+s)-.07*Math.sin(an*3+s*2)-.05*Math.sin(an*7+s*3)-.035*Math.sin(an*13+s)-.05*(grain(x>>1,y>>1,67)-.5);},r=Math.min(ta(17,14,58,96,1),ta(4.6,20.5,9,12,2.6),ta(28.6,9,7,11,4.1));let m=1,b=1;
  if(r<1.08){m=.83;if(r>1)m=.7;else if(r>.93)m=.78;else if(r<.62)m=r>.56?.72:.88;b=.86;if(grain(x>>1,y>>1,68)<.12)m*=.93;}else if(r<1.2)m=.95;                   // deux lignes de marée, un cœur plus clair
  for(const [u,h,l] of [[14,25.5,1.1],[20.4,27.6,1.4],[11.6,21.5,.8],[23,24,.8]]){const d=Math.abs(X-u-.25*Math.sin(Y*1.3+u));if(Y>14&&Y<h&&d<l*.5&&r>.9){m*=.8;b*=.92;}if(Math.hypot((X-u)*1.2,Y-h)<l*.75){m*=.72;b*=.9;}}   // les coulures et leur goutte
  // le papier se décolle le long d'un joint : une langue retroussée, claire au bord, le plâtre dessous
  const v=(Y-4.5)/7,w=4.2*(1-v)*(v>0&&v<1?1:0),e=24-X;if(v>0&&v<1&&e>0&&e<w){if(e>w-.5)return PAP(4,.9);if(e<.6)return PAP(13.5);return e>w*.55?[176,168,146].map(t=>t*(.9+grain(x,y,69)*.16)|0):PAP(11,.96);}
  return [c[0]*m,c[1]*m*(.98+.02*b),c[2]*m*b].map(t=>t|0);}
// Le bloc lumineux d'une issue de secours : flèche, silhouette qui court, porte ouverte. Le plastique a jauni, le tube éclaire mal les bords.
function finIssue(x,y){const u=(x+.5)/128*2.5,v=(y+.5)/160,seg=(a,b,c,d,w)=>{const p=c-a,q=d-b,t=Math.max(0,Math.min(1,((u-a)*p+(v-b)*q)/(p*p+q*q)));return Math.hypot(u-a-p*t,v-b-q*t)-w;},H=[-.36,0];
  const homme=Math.min(Math.hypot(u-1.36,v-.235)-.088,seg(1.27,.38,1.15,.58,.07),seg(1.29,.37,1.45,.5,.032),seg(1.45,.5,1.57,.43,.03),seg(1.24,.37,1.06,.4,.032),seg(1.06,.4,.96,.53,.03),seg(1.16,.6,1.36,.67,.045),seg(1.36,.67,1.35,.86,.038),seg(1.13,.6,1.03,.76,.045),seg(1.03,.76,.82,.8,.038)),
    porte=Math.max(Math.abs(u-1.93)-.24,Math.abs(v-.51)-.37),seuil=Math.max(Math.abs(u-1.93)-.31,Math.abs(v-.51)-.42),fl=Math.min(seg(.4,.2,.4,.66,.05),seg(.4,.76,.22,.55,.05),seg(.4,.76,.58,.55,.05)),bord=Math.min(u,2.5-u,v,1-v);
  const blanc=homme<0||porte<0||fl<0,k=(1.06-.22*Math.abs(v-.5)*2-.16*Math.abs(u-1.25)/1.25)*(.95+.1*flou(x/16,y/22,97))*(flou(x/7,y/7,98)>.86?.9:1);
  if(bord<.035)return [58,60,54];if(bord<.06)return ton([18,74,44],k);if(!blanc&&seuil<0)return ton([18,84,50],k);return ton(blanc?[232,234,198]:[30,122,72],k);}
// Les portes condamnées : bois de la console (0x3a2a18, 0x5a4226, 0x6e5230, 0x86683e, 0xa88650), panneaux moulurés, la plinthe de part et d'autre.
const flou=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),g=(p,q)=>grain(p,q,s);return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;};
function finPorte(x,y,sortie){const c=porteNeuve(x,y,sortie),X=x&127,h=32;
  if(X<28||X>99||y<h)return c;
  // l'usure d'un vieil immeuble : la peinture s'écaille sur les arêtes, en bas et près de la poignée ; la crasse monte du sol
  const d=Math.min(X-28,99-X,y-h),po=Math.hypot((X-92)*.8,(y-h-63)*.55),n=.55*flou(X/6,y/9,93)+.3*flou(X/2.3,y/3.4,94)+.15*grain(X,y,95),bas=Math.max(0,(y-118)/42),lu=c[0]+c[1]+c[2],
    s=.76-.13*bas-(d<4?.13:0)-(po<9?.12:0)-(lu>250?.06:0)+(sortie?0:.05);
  let m=.9+.16*flou(X/14,y/34,96)-.2*bas*bas-(po<13?.1*(1-po/13):0);if(Math.abs(X-52-.09*(y-90))<.6&&y>84&&y<112||Math.abs(X-41+.2*(y-120))<.6&&y>112&&y<128)m*=1.18;     // deux rayures
  if(po>4&&n>s)return n>s+.05?ton([112,86,54],m*(.8+.3*grain(X,y>>2,99))):ton(c,.62);
  return ton(c,m);}
function porteNeuve(x,y,sortie){const X=x&127,W=[[58,42,24],[90,66,38],[110,82,48],[134,104,62],[168,134,80]],V=[[30,40,24],[54,76,46],[70,98,58],[90,118,72],[126,146,96]],P=sortie?V:W;
  const h=32;if(X<28||X>99||y<h)return finPapier(x,y);const bx=Math.min(X-28,99-X),by=y-h;if(bx<1||by<1)return W[0];if(bx<6||by<6)return bx===5||by===5?W[0]:bx<2||by<2?W[4]:ton(bx===4||by===4?W[2]:W[3],.94+.12*grain(X>>1,y>>4,88));if(y>157)return P[0];
  const g=.95+.1*grain(X>>1,y>>4,88)+(grain(X,y>>3,91)-.5)*.06,cx=X<64?0:1,x0=cx?67:36,pn=[[h+11,h+53],[h+63,h+116]];
  for(const [a,b] of pn)if(X>=x0&&X<x0+25&&y>=a&&y<b){const d=Math.min(X-x0,x0+24-X,y-a,b-1-y);if(d===0)return y-a===0||X===x0?P[0]:P[4];if(d<3)return ton(P[y-a<3||X-x0<3?1:3],g);if(d===3)return P[0];return ton(P[1],g*(d===4?1.12:1));}
  if(Math.hypot(X-94,y-(h+58))<3)return y<h+57?[196,166,92]:[150,122,62];if(X===94&&y>h+63&&y<h+68)return P[0];return ton(P[2],g);}
function finHaie(x,y,c){const a=hache((x+((y>>2)&1)*2)>>2,y>>2,67)%8,b=hache(x>>1,y>>1,68)%5,d=(x+((y>>2)&1)*2)&3,e=y&3;if(c[0]>c[1]+12||c[2]>c[1]+12)return 1;return (.72+a*.05+b*.03)*(e===0&&d<3?1.16:e===3||d===3?.78:1);}
function finCarreau(x,y,c){if(c[0]<200)return .96+grain(x,y,69)*.07;const l=y>>3,X=(x+(l&1)*8)&15,Y=y&7,t=hache(l,(x+(l&1)*8)>>4,70)%5;if(Y===7||X===15)return [158,168,162];return Y===0||X===0?[252,254,250]:Y===6||X===14?[204,214,208]:[226+t*3,234+t*2,228+t*3];}
function finCarreau2(x,y,c,m,v){if(Math.min(c[0],c[1],c[2])<150)return finCarreau(x,y,[0,0,0]);const n=finCarreau(x,y,c,m,v);return n.length?[n[0],n[1]*.955|0,n[2]*.84|0]:n;}
function mur(T,s){                                                                         // appareil du mur
  if(s===0)T.f((x,y)=>{const l=y/16|0,j=y%16===15||(x+(l&1)*16)%32===31;return [gris(j?186:228+rnd()*18-((x*7+l*13)%5)*3),255,0,20];});
  if(s===1)T.f((x,y)=>{const l=y>>2,j=y%4===3||(x+(l&1)*4)%8===7;return [gris(j?150:206+((hache(l,(x+(l&1)*4)>>3,3)%5)-2)*13),j?150:255,0,10];});
  if(s===2){T.f((x,y)=>[gris(236+rnd()*14),220,0,8]);const b=[70,46,34];T.r(0,0,64,4,b).r(0,76,64,4,b).r(0,0,4,80,b).r(60,0,4,80,b).r(9,0,3,80,b).r(52,0,3,80,b).r(0,38,14,3,b).r(50,38,14,3,b);for(let i=0;i<20;i++){T.r(12+i*.25|0,62+i,2,1,b).r(50-i*.25|0,62+i,2,1,b);}}
  if(s===3)T.f((x,y)=>{const c=x%64,m=c<5||c>58?250:c<8||c>55?176:226;return [gris(m+rnd()*8-(y%27===26?40:0)),255,0,26];});
  T.m.fill(1+s);T.f((x,y)=>y>74?[gris(170+rnd()*12),s===2?60:200,0,14]:0);
}
function vitre(T,[x0,y0,x1,y1],s){
  const w=x1-x0,h=y1-y0,c=s===0||s===3?PIERRE:s===1?[196,186,170]:BOIS;
  T.r(x0-3,y0-4,w+6,4,c,s===2?0:60).r(x0-3,y0-1,w+6,1,ton(c,.72)).r(x0-3,y0,3,h,ton(c,.94),s===2?0:60).r(x1,y0,3,h,ton(c,.84),s===2?0:60).r(x0-4,y1,w+8,3,c).r(x0-4,y1+3,w+8,1,ton(c,.55));
  if(s===0)T.r((x0+x1>>1)-3,y0-8,6,7,c).r((x0+x1>>1)-2,y0-7,4,2,ton(c,1.12));
  T.r(x0,y0,w,h,NOIR);                                                                      // dormant
  const cad=s===2?[232,226,210]:s===1?[238,234,222]:[222,222,214],nx=s===3?3:2,ny=s===0?3:s===1?2:s===3?2:3;
  T.r(x0+1,y0+1,w-2,h-1,cad);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=x0+2+Math.round(i*(w-3)/nx),b=x0+2+Math.round((i+1)*(w-3)/nx)-2,e=y0+2+Math.round(j*(h-3)/ny),f=y0+2+Math.round((j+1)*(h-3)/ny)-2;
    T.r(a,e,b-a+1,f-e+1,VERRE,0,255,230);for(let u=0;u<(b-a);u++)for(let v=0;v<(f-e);v++)if((u-v+40)%17<2)T.p(a+u,e+v,ton(VERRE,1.5),0,255,230);}
  if(s!==3){for(let y=y0+2;y<y1-2;y++){const e=Math.max(2,6-(y-y0)*.12|0);for(let i=0;i<e;i++)for(const x of [x0+2+i,x1-3-i]){const o=4*(y*64+x);if(T.b[o])T.p(x,y,i%2?[150,132,120]:[176,156,140],0,150,40);}}}   // rideaux
  if(s===2)for(const X of [x0-11,x1+3])T.r(X,y0,8,h,[64,104,96],0,0,30).f((x,y)=>x>=X+1&&x<X+7&&y>y0+1&&y<y1-2&&(y-y0)%3===0?[[44,78,74],0,0,20]:0);
}
// ce qu'on devine derrière la vitre : une plante, quelqu'un, un chat ou une lampe
function habite(T,[x0,y0,x1,y1],v){const o=(x,y,c,l=150)=>{if(x>x0+1&&x<x1-2&&y>y0+1&&y<y1-2){const i=4*(y*64+x);if(T.b[i]===255)T.p(x,y,c,0,l,60);}},m=x0+x1>>1,D=[24,20,30];
  if(v==='b')for(let y=0;y<18;y++)for(let x=-9;x<10;x++){const f=Math.abs(Math.sin(x*1.3+y*.5));if(y>11?Math.abs(x)<4:Math.hypot(x,(y-5)*1.2)<8&&f>.42)o(m+6+x>x1-3?m+x:m+5+x,y1-20+y,y>11?[120,62,40]:[30,64,44]);}
  if(v==='c')for(let y=0;y<34;y++)for(let x=-9;x<10;x++)if(y<10?Math.hypot(x,y-6)<4.6:Math.abs(x)<4+Math.min(4,(y-10)*.9))o(m-1+x,y1-34+y,D);
  if(v==='d'){for(let y=0;y<14;y++)for(let x=-6;x<9;x++)if(y<6?(Math.hypot(x+2,y-4)<3.2||(y<2&&(x===-4||x===0))):Math.hypot((x+1)*.8,(y-11))<4.6||(x>4&&y>8&&Math.abs(x-6)<1))o(m+x,y1-15+y,D);}}
const RAYON=[   // quatre devantures : libraire, boulanger, chapelier, horloger
 (T,x0,y1)=>{for(const Y of [y1-24,y1-4]){let x=x0+2;for(let i=0;x<x0+50;i++){const w=2+hache(Y,i,1)%3,h=8+hache(Y,i,2)%7,k=FACADES[hache(Y,i,3)%10];T.r(x,Y-h,w,h,ton(k,.62),0,130,50).r(x,Y-h+2,w,1,[220,190,110],0,130,50);x+=w+(hache(Y,i,5)%6?0:3);}T.r(x0+1,Y,54,2,BOIS,0,0,30);}},
 (T,x0,y1)=>{for(const Y of [y1-22,y1-4]){for(let i=0;i<6;i++){const x=x0+3+i*9,k=[176,110,52];if((i+Y)%3){T.r(x,Y-5,8,5,k,0,150,40).r(x+1,Y-6,6,1,ton(k,1.3),0,150,40);for(let j=0;j<3;j++)T.r(x+1+j*2,Y-5,1,2,ton(k,1.5),0,150,40);}else{T.r(x+2,Y-13,2,13,k,0,150,40).r(x+5,Y-15,2,15,ton(k,.85),0,150,40);}}T.r(x0+1,Y,54,2,[222,206,170],0,0,30);}},
 (T,x0,y1)=>{for(let i=0;i<4;i++){const x=x0+4+i*13,h=[14,22,11,18][i],k=[[60,40,44],[96,40,46],[50,60,96],[70,64,54]][i];T.r(x+4,y1-4-h,2,h,BOIS,0,120,30).r(x-1,y1-6-h,12,2,k,0,120,30).r(x+2,y1-13-h,6,7,k,0,120,30).r(x+2,y1-8-h,6,1,[200,60,50],0,120,30).r(x+1,y1-5,8,1,BOIS,0,120,30);}},
 (T,x0,y1)=>{for(const [X,Y,r] of [[9,-30,7],[27,-34,5],[45,-28,8],[16,-11,5],[33,-13,7],[49,-9,4]]){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d<=r)T.p(x0+X+x,y1+Y+y,d>r-1.4?[150,100,40]:[236,226,196],0,170,60);}for(let j=0;j<r-2;j++){T.p(x0+X,y1+Y-j,D_,0,170,60);T.p(x0+X+(j*.7|0),y1+Y+(j*.4|0),D_,0,170,60);}}T.r(x0+1,y1-5,54,1,BOIS,0,0,30);}];
const D_=[40,34,40];
function peintMurs(){
  const L=[];const n={};const add=(nom,f)=>{const T=new Toile(64,80);f(T);n[nom]=L.length;L.push(T);};
  for(let s=0;s<4;s++){
    for(const v of ['','b','c','d'])add('fen'+s+v,T=>{mur(T,s);vitre(T,RECT[s],s);habite(T,RECT[s],v);});
    add('porte'+s,T=>{mur(T,s);const [x0,y0,x1]=PORTE,c=[[52,74,64],[96,34,34],[90,62,40],[40,48,84]][s],w=x1-x0;T.r(x0-4,y0-5,w+8,5,PIERRE,60).r(x0-4,y0,4,64,ton(PIERRE,.92),60).r(x1,y0,4,64,ton(PIERRE,.8),60).r(x0,y0,w,64,NOIR);
      T.r(x0+2,y0+2,w-4,10,VERRE,0,255,220).r(x0+12,y0+2,2,10,FER);T.r(x0+2,y0+14,w-4,50,c,0,0,60);for(const X of [x0+4,x0+14])for(const [Y,H] of [[18,16],[38,20]])T.r(X,y0+Y,8,H,ton(c,.62)).r(X+1,y0+Y+1,7,H-1,ton(c,1.25)).r(X+2,y0+Y+2,5,H-4,ton(c,.95));T.r(x1-6,y0+36,2,3,[232,196,96],0,0,255).r(x0+12,y0+14,2,50,ton(c,.5));});
    add('vit'+s,T=>{mur(T,s);const [x0,y0,x1,y1]=VITRINE,c=[[44,58,86],[108,38,40],[56,86,66],[76,50,84]][s];T.r(0,4,64,14,c,0,0,60).r(0,4,64,1,ton(c,1.6)).r(0,17,64,1,ton(c,.5));
      for(let i=0;i<9;i++){const h=3+hache(s,i,7)%4;T.r(12+i*5,12-h+2,3,h,[230,200,120],0,0,120);}                                                                      // une enseigne illisible
      T.r(0,18,64,62,c,0,0,40).r(x0,y0,x1-x0,y1-y0,NOIR);for(const [a,b] of [[x0+1,31],[33,x1-1]])T.r(a,y0+1,b-a,y1-y0-2,ton(VERRE,1.1),0,220,240);
      RAYON[s](T,x0,y1);T.r(31,y0,2,y1-y0,c,0,0,40);T.r(x0,y1-3,x1-x0,2,BOIS).r(4,71,56,7,ton(c,.6)).r(5,72,54,5,ton(c,1.25));});
    add('attique'+s,T=>{mur(T,s);T.r(0,0,64,6,PIERRE,90).r(0,6,64,2,ton(PIERRE,.6),60).r(0,8,64,3,ton(PIERRE,.88),80);for(let x=0;x<64;x+=8)T.r(x+2,11,4,4,ton(PIERRE,.8),70).r(x+2,15,4,1,ton(PIERRE,.45),40);});
  }
  add('pignon',T=>T.f((x,y)=>{const l=y>>2,j=y%4===3||(x+(l&1)*4)%8===7;return [j?[74,64,62]:ton([132,92,78],.82+hache(l,(x+(l&1)*4)>>3,9)%5*.07),40,0,6];}));
  add('ardoise',T=>T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*3)%6,j=y%4===3||X===5;return [j?[36,40,56]:ton([82,90,116],.8+hache(l,(x+(l&1)*3)/6|0,4)%6*.07),0,0,110];}));
  add('grille',T=>{T.f((x,y)=>[NOIR,0,0,0,255]);T.r(0,0,64,3,FER,0,0,80).r(0,72,64,4,FER,0,0,80);for(let x=0;x<64;x+=8){T.r(x+3,0,2,76,FER,0,0,80);for(let a=0;a<40;a++){const t=a/40*6.283;T.p(x+4+3.4*Math.cos(t),24+10*Math.sin(t),FER,0,0,80);T.p(x+4+3.4*Math.cos(t),52+10*Math.sin(t),FER,0,0,80);}}});
  add('store',T=>T.f((x,y)=>[(x>>3)&1?[236,228,208]:[238,238,238],(x>>3)&1?0:255,0,10]));
  add('blanc',T=>T.f(()=>[[255,255,255],0,0,40]));
  add('papier',T=>{T.f((x,y)=>{const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);const c=f<3?[196,166,72]:f===4?[214,186,92]:(x&7)===0?[204,178,84]:[222,198,106];return [ton(c,.96+rnd()*.06),0,0,8];});
    T.r(0,54,64,2,[120,92,44]).r(0,56,64,24,[168,136,70]).r(0,76,64,4,[96,74,40]);for(let x=0;x<64;x+=16)T.r(x+2,59,12,14,[136,108,54]).r(x+3,60,11,13,[186,154,84]);T.r(0,0,64,2,[150,122,60]);});
  add('tache',T=>{T.f((x,y)=>{const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);let c=f<3?[196,166,72]:(x&7)===0?[204,178,84]:[222,198,106];const d=Math.hypot(x-32,(y-44)*.8)+4*Math.sin(x*.4)+3*Math.sin(y*.3);const o=d<14?.44:d<20?.58:d<22?.4:d<27?.82:1;c=[c[0]*o,c[1]*o*.94,c[2]*o*.8];return [c.map(v=>v|0),0,0,d<20?120:8];});for(let i=0;i<7;i++)T.r(20+i*4,56,1,6+hache(i,3)%16,[92,70,34],0,0,140);});
  add('issue',T=>T.f(()=>[[30,122,72],0,0,40]));
  add('close',T=>{T.f((x,y)=>[ton([214,190,100],.96+rnd()*.06),0,0,8]);T.r(12,10,40,70,[92,70,40]).r(15,13,34,67,[142,110,62]);for(const [Y,H] of [[17,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[104,80,44]).r(X+1,Y+1,11,H-1,[164,130,76]).r(X+3,Y+3,7,H-5,[146,114,64]);T.r(45,45,2,4,[220,190,100],0,0,255);T.r(0,0,64,2,[150,122,60]);});
  add('verte',T=>{T.f((x,y)=>[ton([214,190,100],.96+rnd()*.06),0,0,8]);T.r(12,10,40,70,[30,64,44]).r(15,13,34,67,[52,140,88],0,0,80);for(const [Y,H] of [[17,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[34,96,62]).r(X+1,Y+1,11,H-1,[70,172,112]).r(X+3,Y+3,7,H-5,[56,150,94]);T.r(45,45,2,4,[250,230,140],0,0,255).r(16,2,32,7,[20,60,40],0,255,0).r(18,4,28,3,[180,255,200],0,255,0);});
  add('jaune',T=>{T.f((x,y)=>[NOIR,0,0,0,255]);const [x0,y0,x1]=PORTE,w=x1-x0;T.r(x0-3,y0-3,w+6,67,[120,84,20]).r(x0,y0,w,64,[244,196,44],0,60,90);for(const X of [x0+3,x0+14])for(const [Y,H] of [[5,22],[32,27]])T.r(X,y0+Y,9,H,[176,130,24],0,20).r(X+1,y0+Y+1,8,H-1,[255,222,96],0,80).r(X+2,y0+Y+2,6,H-4,[240,188,40],0,50);T.r(x1-5,y0+34,2,3,[90,60,16]);});
  add('feuille',T=>T.f((x,y)=>{const h=hache(x>>1,y>>1,5)%16;return h<5?[NOIR,0,0,0,255]:[ton([70,120,62],.6+h*.05),0,0,10];}));
  add('morris',T=>{T.f((x,y)=>[[44,84,64],0,0,60]);for(let i=0;i<3;i++){const X=i*21+2,k=FACADES[(i*3+1)%10];T.r(X,10,18,30,[236,226,200],0,30).r(X+2,13,14,12,k,0,30).r(X+3,28,12,2,NOIR).r(X+3,32,9,2,NOIR);T.r(X,43,18,30,ton(k,1.1),0,30).r(X+4,47,10,10,[240,230,200]).r(X+3,61,12,2,[250,240,220]).r(X+5,65,8,2,[250,240,220]);}});
  // haies du jardin, carrelage du métro
  const haie=T=>T.f((x,y)=>{const c=hache((x+(y>>2&1)*2)>>2,y>>2,31)%8,d=hache(x>>1,y>>1,32)%6;return [gris(Math.min(255,118+c*11+d*9-(y>70?(y-70)*5:0)+(y<3?30:0))),0,0,14];});
  add('haie',haie);add('haief',T=>{haie(T);for(let i=0;i<26;i++){const x=hache(i,33)%62,y=6+hache(i,34)%62,k=[[250,220,232],[246,170,196],[255,246,214]][i%3];T.r(x,y,3,3,k,0,0,20).p(x+1,y+1,[240,196,80]);}});
  let B_=[[44,104,82],[230,214,150]];const carr=T=>{T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*4)&7,j=X===7||(y&3)===3;const c=hache(l,(x+(l&1)*4)>>3,35)%5;return [j?[164,172,166]:X===0||(y&3)===0?[250,252,246]:[222+c*4,230+c*3,224+c*3],255,0,j?40:170];});T.r(0,0,64,2,[60,84,76]).r(0,13,64,6,B_[0],0,0,150).r(0,15,64,2,B_[1],0,0,120).r(0,72,64,8,[52,64,64],0,0,90);};
  add('carreaux',carr);add('carraff',T=>{carr(T);T.r(10,22,44,44,[60,50,40]).r(12,24,40,40,[236,224,190],0,0,30);T.r(14,26,36,22,[70,98,140],0,0,30);for(let y=0;y<16;y++)for(let x=-14;x<15;x++)if(Math.abs(x)<4+y*.75)T.p(32+x,31+y,y<3?[250,240,210]:[186,64,54],0,0,30);T.r(16,51,32,3,[60,50,46]).r(20,56,24,2,[130,116,96]).r(24,60,16,2,[130,116,96]);});
  add('mclose',T=>{carr(T);T.r(6,6,52,74,[36,44,46]);for(let y=8;y<80;y+=3)T.r(8,y,48,2,[112,122,124],0,0,130).r(8,y,48,1,[156,166,166],0,0,130);T.r(28,60,8,4,[36,44,46]);});
  add('mtache',T=>{carr(T);T.r(8,8,48,72,[70,56,44]).f((x,y)=>{if(x<10||x>53||y<10||y>78)return 0;const d=(x-10)*.8+(y-10)*.5+5*Math.sin(x*.5)+4*Math.sin(y*.7);return d<34?[[214,196,150],0,0,20]:d<37?[[250,240,210],0,0,20]:[[40,52,58],0,0,90];});T.r(14,14,20,3,[150,60,50]).r(14,20,12,2,[120,100,80]);});
  // --- la nuit du métro : portes battantes, porte jaune, affiches (normales, puis changées), portraits de l'appartement
  const lig=(nom,b,f)=>{const v=B_;B_=b;add(nom,f);B_=v;},L2=[[150,52,44],[242,226,190]];
  const battant=T=>{carr(T);T.r(3,8,58,72,[40,48,52]);for(const X of [5,33]){T.r(X,10,26,70,[70,112,104],0,0,60).r(X,10,26,1,[116,160,150]).r(X,10,1,70,[104,148,138]).r(X+3,62,20,14,[150,156,154],0,0,150).r(X+3,62,20,1,[196,202,198],0,0,150);for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const d=Math.hypot(x,y);if(d<8.4)T.p(X+13+x,27+y,d>6.4?[178,184,180]:d>5.6?[40,48,52]:x+y<-3?[96,120,124]:[52,66,74],0,0,d>6.4?170:210);}}T.r(29,44,2,12,[214,206,170],0,0,170).r(34,44,2,12,[214,206,170],0,0,170).r(31,8,2,72,[26,32,36]);};
  add('mbat',battant);lig('mbat2',L2,battant);lig('carreaux2',L2,carr);
  lig('mclose2',L2,T=>{carr(T);T.r(6,6,52,74,[44,38,40]);for(let y=8;y<80;y+=3)T.r(8,y,48,2,[126,116,112],0,0,130).r(8,y,48,1,[172,160,152],0,0,130);T.r(28,60,8,4,[44,38,40]);});
  const mjau=T=>{carr(T);T.r(16,14,32,66,[120,84,20]).r(19,17,26,63,[244,196,44],0,0,90);for(const X of [22,33])for(const [Y,H] of [[5,22],[32,27]])T.r(X,17+Y,9,H,[176,130,24]).r(X+1,18+Y,8,H-1,[255,222,96],0,0,80).r(X+2,19+Y,6,H-4,[240,188,40],0,0,50);T.r(40,51,2,3,[90,60,16]);};add('mjaune',mjau);lig('mjaune2',L2,mjau);
  const msor=T=>{carr(T);T.r(10,8,44,72,[24,54,40]).r(13,12,38,68,[46,150,92],0,0,90).r(31,12,2,68,[24,84,54]);for(const X of [16,35])T.r(X,20,12,24,VERRE,0,0,220);T.r(28,48,2,6,[250,230,140],0,0,255).r(34,48,2,6,[250,230,140],0,0,255);};add('mverte',msor);lig('mverte2',L2,msor);
  const cadre=(T,c,b=[60,50,40])=>T.f(()=>[b,0,0,40]).r(3,3,58,74,[236,226,200],0,0,30).r(6,6,52,68,c,0,0,30),dis=(T,X,Y,R,c,g=30)=>{for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)if(Math.hypot(x,y)<=R+.2)T.p(X+x,Y+y,c,0,0,g);},lin=(T,Y,l=3)=>{for(let i=0;i<l;i++)T.r(12+i*3,Y+i*4,40-i*6,2,[250,240,214]);};
  const A={
    0:(T,x)=>{cadre(T,[196,120,60]);T.r(6,54,52,20,[60,40,46]);T.r(20,48,24,26,[30,34,56]).r(29,46,6,16,[230,224,204]).r(31,48,2,14,[150,36,44]);if(x){T.r(20,28,24,18,[246,238,214]).r(20,28,24,1,[180,166,130]);for(let i=0;i<12;i++)T.p(20+i,28+i*.7,[170,156,120]).p(43-i,28+i*.7,[170,156,120]);dis(T,32,37,3,[196,30,40]);}else{T.r(23,28,18,18,[232,182,144]).r(25,46,14,2,[232,182,144]).r(26,35,3,3,[30,28,36]).r(35,35,3,3,[30,28,36]).r(25,32,5,1,[90,62,46]).r(34,32,5,1,[90,62,46]).r(26,41,12,2,[90,62,46]).r(31,37,2,3,[196,140,106]);}T.r(14,25,36,3,[24,22,34]).r(20,12,24,13,[34,32,48]).r(20,21,24,3,[140,30,40]);},     // le voyageur
    1:(T,x)=>{cadre(T,[26,40,86]);dis(T,x?22:32,24,9,[248,236,190]);dis(T,x?25:35,22,2,[222,204,150]);if(x)dis(T,44,30,7,[248,236,190]);for(let y=46;y<74;y++)for(let i=6;i<58;i++)if((i+y*3)%7<3)T.p(i,y,y%3?[44,74,140]:[70,110,180]);for(let y=46;y<70;y+=3)T.r(32-((y*5)%9),y,10+((y*7)%8),1,[248,236,190]);for(const [a,b] of [[12,14],[50,12],[16,32],[53,44]])T.p(a,b,[240,240,250]);},                                                                    // la lune sur la mer
    2:(T,x,e)=>{cadre(T,e?[214,218,226]:[190,44,40]);T.r(18,60,28,4,[120,24,26]).r(20,64,3,10,[120,24,26]).r(41,64,3,10,[120,24,26]);if(!x){const N=[22,20,30];dis(T,32,30,8,N);T.r(24,18,4,8,N).r(36,18,4,8,N);for(let y=36;y<60;y++)T.r(32-6-((y-36)>>2),y,12+((y-36)>>1),1,N);T.r(27,28,4,4,[190,230,70]).r(34,28,4,4,[190,230,70]).r(29,28,1,4,N).r(36,28,1,4,N);T.r(43,50,3,12,N).r(45,46,3,6,N);}T.r(14,10,36,3,e?[60,60,74]:[250,226,170]);},                                                // le chat (ou la chaise vide)
    3:(T,x)=>{cadre(T,[232,190,90]);dis(T,32,32,18,[70,46,30]);dis(T,32,32,16,[250,244,226]);for(let i=0;i<12;i++){const a=i*Math.PI/6;dis(T,Math.round(32+13*Math.sin(a)),Math.round(32-13*Math.cos(a)),i%3?0:1,[50,36,30]);}if(!x){for(let i=0;i<11;i++)T.p(Math.round(32+i*.86),Math.round(32-i*.5),[40,28,26]).p(Math.round(32+i*.86),Math.round(33-i*.5),[40,28,26]);for(let i=0;i<8;i++)T.p(Math.round(32-i*.86),Math.round(32-i*.5),[40,28,26]).p(Math.round(32-i*.86),Math.round(33-i*.5),[40,28,26]);dis(T,32,32,1,[180,40,40]);}lin(T,56);},                 // l'heure (ou plus d'aiguilles)
    4:(T,x,e)=>{cadre(T,e?[206,214,226]:[70,98,140]);const f=y=>x?63-y:y;for(let y=0;y<34;y++)for(let i=-24;i<25;i++)if(Math.abs(i)<3+y*.66)T.p(32+i,f(18+y),y<8?(e?[250,250,250]:[250,244,226]):e?(i>0?[20,20,32]:[52,52,70]):i>0?[156,44,40]:[196,72,56]);T.r(6,x?6:58,52,16,[56,96,72]);T.r(12,x?10:62,40,3,[250,240,214]).r(18,x?15:67,28,2,[250,240,214]);},                                                                              // la montagne (ou à l'envers)
    5:(T,x,e)=>{cadre(T,e?[120,130,150]:[118,176,168]);const c=e?(x?[252,252,250]:[34,34,46]):x?[60,60,74]:[214,62,50],d=e?(x?[222,226,232]:[14,14,24]):x?[40,40,52]:[164,38,34];for(let y=0;y<17;y++){const w=Math.round(Math.sqrt(Math.max(0,1-Math.pow((17-y)/17,2)))*22);for(let i=-w;i<=w;i++)T.p(32+i,16+y,((i+66)/11|0)%2?c:d);}T.r(31,33,2,24,[70,50,36]).r(33,55,5,2,[70,50,36]).r(37,51,2,5,[70,50,36]);for(let i=0;i<22;i++)T.r(9+hache(i,81)%46,38+hache(i,82)%28,1,3,[232,244,244]);T.r(14,68,36,2,[250,240,214]);}};                     // le parapluie
  for(const i in A){add('aff'+i,T=>A[i](T,0));add('affx'+i,T=>A[i](T,1));}
  for(const i of [2,4,5]){add(`aff${i}e`,T=>A[i](T,0,1));add(`affx${i}e`,T=>A[i](T,1,1));}   // dans l'envers, tout est à l'encre bleue : seuls comptent le clair et le foncé
  for(let g=0;g<4;g++)add('por'+g,T=>{const cv=[[78,52,34],[118,116,120],[176,176,180],[232,232,234]][g],pe=[[236,188,150],[226,178,142],[214,168,136],[204,160,132]][g];T.f((x,y)=>{const e=Math.min(x,y,63-x,79-y);return [e<2?[96,64,24]:e<5?[206,160,70]:e<6?[120,84,34]:[[58,72,60],[72,58,48],[48,56,76],[50,44,52]][g].map(v=>v*(.8+.3*(1-Math.hypot(x-32,y-34)/44))|0),0,0,e<6?120:20];});
    T.r(12,62,40,12,[62,68,104]).r(16,60,32,3,[62,68,104]).r(28,55,8,8,pe).r(26,61,12,3,[226,220,202]).r(29,64,6,3,[226,220,202]).r(31,64,2,10,[150,38,46]).r(22,26,20,28,pe).r(24,54,16,4,pe).r(37,26,5,28,ton(pe,.86)).r(20,20,24,8,cv).r(20,26,3,12,cv).r(41,26,3,12,cv).r(27,37,3,3,[30,28,36]).r(35,37,3,3,[30,28,36]).r(25,33,6,1,cv).r(34,33,6,1,cv).r(31,41,2,5,ton(pe,.76)).r(25,48,14,g>1?5:3,cv);if(g>0)T.r(24,43,3,1,ton(pe,.72)).r(37,43,3,1,ton(pe,.72));if(g>1)T.r(25,29,14,1,ton(pe,.74)).r(26,31,12,1,ton(pe,.78)).r(20,20,24,3,ton(cv,.8));if(g>2)T.r(26,20,12,6,pe).r(24,52,16,6,cv).r(27,57,10,5,cv);});
  add('craie',T=>{T.f(()=>[NOIR,0,0,0,255]);const B=[244,244,236],l=(...P)=>{for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,d]=P[i+1],n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let j=0;j<=n;j++){const x=Math.round(a+(c-a)*j/n),y=Math.round(b+(d-b)*j/n);if(hache(x,y,97)%7)T.p(x,y,B);if(hache(x,y,98)%3)T.p(x+1,y,B);}}};
    l([20,26],[18,12],[26,18],[36,18],[44,12],[42,26],[40,32],[32,36],[23,32],[20,26]);l([23,34],[17,48],[16,64],[22,70],[42,70],[47,62],[45,48],[39,34]);l([44,68],[54,66],[57,54],[52,46]);l([26,25],[27,25]);l([36,25],[37,25]);l([30,29],[32,30],[34,29]);l([22,29],[10,27]);l([22,31],[11,33]);l([41,29],[53,27]);l([41,31],[52,33]);l([28,70],[28,60]);l([36,70],[36,60]);});
  // l'appartement
  const sal=T=>T.f((x,y)=>{if(y>=54){const X=x&31,b=y<57||y>76||X<2;return [b?[132,88,54]:X<4||y<59||y>74?[88,56,36]:[110,72,46],0,0,60];}if(y<3)return [[206,190,156],0,0,30];const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);return [f<3?[96,130,104]:f===4?[52,84,70]:(x&15)===0?[50,80,66]:[62,96,80],255,0,10];});add('salon',sal);
  add('sclose',T=>{sal(T);T.r(12,8,40,72,[70,44,28]).r(15,11,34,69,[128,82,50],0,0,60);for(const [Y,H] of [[16,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[84,52,32]).r(X+1,Y+1,11,H-1,[152,100,62]).r(X+3,Y+3,7,H-5,[134,86,52]);T.r(45,45,2,4,[236,206,110],0,0,255);});
  add('sverte',T=>{sal(T);T.r(12,8,40,72,[24,44,34]).r(15,11,34,69,[44,128,84],0,0,80);for(const [Y,H] of [[16,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[28,84,56]).r(X+1,Y+1,11,H-1,[62,158,106]).r(X+3,Y+3,7,H-5,[50,138,90]);T.r(45,45,2,4,[250,230,140],0,0,255);});
  add('livres',T=>{T.f((x,y)=>[[70,46,32],0,0,30]);for(let e=0;e<5;e++){const Y=3+e*15;T.r(3,Y,58,13,[36,24,20]);let x=4;for(let i=0;x<58;i++){const w=2+hache(e,i,91)%4,h=8+hache(e,i,92)%5,k=FACADES[hache(e,i,93)%10];if(hache(e,i,95)%9===0){x+=3;continue;}T.r(x,Y+13-h,Math.min(w,60-x),h,ton(k,.7),0,130,50).r(x,Y+15-h,Math.min(w,60-x),1,[226,196,120],0,130,50);x+=w;}}});
  const fen=j=>T=>{T.f((x,y)=>[[226,216,194],0,0,40]);T.r(6,5,52,70,j?[140,186,226]:[18,26,58],0,0,220);for(let i=0;i<8;i++){const x=6+i*7,h=14+hache(i,96)%24;T.r(x,75-h,6,h,j?[[196,150,110],[206,186,150],[176,110,90]][i%3]:[30,38,74],0,0,60);for(let q=0;q<h-3;q+=5)for(const d of [1,3])if(hache(i,q,d)%3===0)T.r(x+d,77-h+q,1,2,j?[70,84,120]:[255,214,120],0,0,60);}dis(T,44,16,5,j?[255,250,226]:[246,240,214]);if(j)T.r(12,14,14,3,[236,242,248]).r(16,12,7,2,[236,242,248]);T.r(30,5,4,70,[226,216,194]).r(6,36,52,3,[226,216,194]);for(const X of [0,50])T.r(X,0,14,80,[140,40,46],0,0,20).r(X+3,0,2,80,[104,26,34]).r(X+9,0,2,80,[104,26,34]).r(X+6,0,1,80,[176,66,66]);T.r(0,0,64,5,[196,156,70]);};add('fenetre',fen(0));add('fenetrej',fen(1));
  const FINS={pignon:finPignon,ardoise:finArdoise,papier:finPapier,tache:finTache,close:(x,y)=>finPorte(x,y,0),verte:(x,y,c,m,v)=>finPorte(x,y,1),issue:finIssue,haie:finHaie,haief:finHaie,carreaux:finCarreau,carraff:finCarreau,carreaux2:finCarreau2,mbat2:finCarreau2,mclose2:finCarreau2,mverte2:finCarreau2,mjaune2:(x,y,c,m,v)=>c[2]<150?.96+grain(x,y,86)*.07:finCarreau2(x,y,c,m,v),mbat:finCarreau,mclose:finCarreau,mverte:finCarreau,mjaune:(x,y,c)=>c[2]<150?.96+grain(x,y,86)*.07:finCarreau(x,y,c),livres:(x,y)=>.95+grain(x,y,90)*.08,craie:null,fenetre:null,fenetrej:null,salon:(x,y)=>.96+grain(x,y,89)*.07,sclose:(x,y)=>.95+grain(x>>3,y,88)*.1,sverte:(x,y)=>.95+grain(x>>3,y,88)*.1,blanc:null,store:(x,y)=>.95+(x&1)*.05,grille:null,feuille:(x,y,c)=>.85+grain(x,y,71)*.3,morris:(x,y)=>.95+grain(x,y,72)*.08};
  add('mverte',T=>{carr(T);T.r(10,8,44,72,[24,54,40]).r(13,12,38,68,[46,150,92],0,0,90).r(31,12,2,68,[24,84,54]);for(const X of [16,35])T.r(X,20,12,24,VERRE,0,0,220);T.r(28,48,2,6,[250,230,140],0,0,255).r(34,48,2,6,[250,230,140],0,0,255).r(14,1,36,8,[16,54,34],0,255,0).r(17,3,30,4,[190,255,210],0,255,0);});
  for(const k in n)if(/^(aff|por)/.test(k))FINS[k]=(x,y)=>.97+grain(x,y,87)*.05;
  for(const k in n)L[n[k]]=double(L[n[k]],k in FINS?FINS[k]:finMur);
  return {L,n};
}
function peintSols(){
  const L=[],n={};const add=(nom,f)=>{const T=new Toile(128,128);f(T);n[nom]=L.length;L.push(T);};
  add('paves',T=>T.f((x,y)=>{const l=y>>3,X=(x+(l&1)*5+((l*7)%3))%10,Y=y%8,j=X===9||Y===7,c=hache(l,((x+(l&1)*5+((l*7)%3))/10|0)%12,6)%7,b=X===0||Y===0;return [j?[38,40,54]:ton([104,106,128],.72+c*.06+(b?.14:0)),0,0,j?40:150];}));
  add('dalles',T=>T.f((x,y)=>{const l=y>>5,X=(x+(l&1)*16)%32,Y=y%32,j=X===31||Y===31;return [j?[74,72,82]:ton([148,144,150],.86+hache(l,(x+(l&1)*16)>>5,8)%5*.05+rnd()*.05+(X===0||Y===0?.08:0)),0,0,j?20:80];}));
  add('rond',T=>T.f((x,y)=>{const l=y>>3,X=(x+(l&1)*4)%8,j=X===7||y%8===7;return [j?[38,40,54]:ton([104,106,128],.72+hache(l,(x+(l&1)*4)>>3,2)%7*.06),0,0,j?40:150];}));
  add('gravier',T=>T.f((x,y)=>[ton([88,88,104],.7+rnd()*.5),0,0,20]));
  add('moquette',T=>T.f((x,y)=>{const w=Math.PI/32,q=.5+.5*Math.sin(x*w*2)*Math.sin(y*w*2),o=.5+.5*Math.sin(x*w+2)*Math.sin(y*w+1);return [ton([106,90,52],.55+.055*(4+4*rnd()+2.2*q+1.3*o)),0,0,14];}));
  add('plafond',T=>T.f((x,y)=>{const X=x%32,Y=y%32,j=X===31||Y===31;return [ton([185,174,124],j?.6:X===0||Y===0?.93:.8+.1*rnd()-(hache(x,y,3)%17===0?.12:0)),0,0,10];}));
  add('allee',T=>T.f((x,y)=>{const c=hache(x>>1,y>>1,41)%9;return [ton([188,164,124],.76+c*.035+rnd()*.07),0,0,16];}));
  add('herbe',T=>T.f((x,y)=>{const c=hache(x>>1,y>>2,42)%7,b=hache(x,y>>1,43)%5;return [ton([96,146,70],.66+c*.05+b*.03),0,0,10];}));
  add('quai',T=>T.f((x,y)=>{const c=hache(x,y,44)%7;return [ton([112,116,118],.74+c*.05),0,0,130];}));
  add('voute',T=>T.f((x,y)=>{const c=hache(x>>1,y>>1,45)%5;return [[218+c*3,222+c*2,217+c*2],0,0,40];}));
  add('tache',T=>T.f((x,y)=>[ton([60,64,78],.8+rnd()*.3),0,0,60]));
  add('parquet',T=>T.f((x,y)=>{const u=(x+y)&31,v=(x-y+128)&31,h=((x+y>>5)+(x-y+128>>5))&1,a=h?u:v,b=h?(x-y+128)>>2:(x+y)>>2,j=(h?(x-y+128)&3:(x+y)&3)===0||a===0;return [j?[70,44,30]:ton([150,98,60],.8+hache(b,h,(x>>5)*7+(y>>5),46)%6*.06),0,0,j?40:140];}));
  add('moulure',T=>T.f((x,y)=>{const X=x&63,Y=y&63,e=Math.min(X,Y,63-X,63-Y);return [e===0?[166,154,132]:e===8||e===11?[186,174,150]:e===9?[236,228,208]:[220,210,188],0,0,20];}));
  const pave=(x,y)=>{const l=y>>4,D=((l&1)*5+((l*7)%3))*2,X=(x+D)%20,Y=y&15,b=hache(l,((x+D)/20|0)%12,6),u=Math.min(X,18-X),v=Math.min(Y,14-Y);if(X>=19||Y===15||(u<=0&&v<=0))return [34,36,50];const r=u<=1||v<=1;return ton([104,106,128],.70+(b%7)*.06+(Y<=1||X<=1?.16:0)-(Y>=13||X>=17?.14:0)+(r?0:.03)+(grain(x,y,73)-.5)*.10);},
    dalle=(x,y)=>{const l=y>>6,X=(x+(l&1)*32)%64,Y=y&63,b=hache(l,(x+(l&1)*32)>>6,8);if(X===63||Y===63)return [70,68,78];return ton([148,144,150],.85+(b%5)*.05+(Y===0||X===0?.11:0)-(Y===62||X===62?.1:0)+(grain(x,y,74)-.5)*.07-(grain(x>>1,y>>1,75)<.02?.12:0));},
    rond=(x,y)=>{const l=y>>4,X=(x+(l&1)*8)&15,Y=y&15,b=hache(l,(x+(l&1)*8)>>4,2);if(X===15||Y===15)return [34,36,50];return ton([104,106,128],.72+(b%7)*.06+(Y<=1||X<=1?.15:0)-(Y>=13?.14:0)+(grain(x,y,76)-.5)*.10);},
    F={paves:pave,dalles:dalle,rond:rond,herbe:(x,y)=>.86+(hache(x,y>>2,77)%9)*.03,allee:(x,y)=>.88+grain(x,y,78)*.22-(grain(x>>1,y>>1,79)<.05?.16:0)};
  for(const k in n)L[n[k]]=double(L[n[k]],F[k]||((x,y)=>.95+grain(x,y,80)*.09));
  return {L,n};
}
