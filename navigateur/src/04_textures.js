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
  [21,15,43,72],[18,17,46,69],[17,22,47,61],[14,16,50,69]];
const PORTE=[19,16,45,80],VITRINE=[4,20,60,68],ATTIQUE=[[21,24,43,66],[19,25,45,65],[17,22,47,61],[15,25,49,65]];
const DEVANT=[[44,58,86],[108,38,40],[56,86,66],[76,50,84],[74,84,46],[104,70,88],[134,88,48],[70,50,44],[46,54,72]];      // la couleur de chaque devanture : libraire, boulanger, chapelier, horloger, primeur, fleuriste, jouets, café ; puis le bureau de poste
const BAIE=[6,5,58,64];      // les grandes baies de la Poste, sur un module de 64 x 80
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
  let n=9;const f=x&31;if(f<8)n=f===0||f===7?7.6:7;else if(f===9||f===31)n=9.5;                                                    // les rayures, avec leur filet clair
  const cx=(f-20)+.5,cy=((y+((x>>5)&1)*20)%40)-5.5,a=Math.abs(cx),b=Math.abs(cy);if(cy>-9&&cy<13){if(a+b*.8<3.2)n=a<1&&b<1?10.5:5.6;else if(Math.abs(a-3)<.9&&Math.abs(b-2.5)<1.4)n=6.6;else if(a<.8&&cy>3&&cy<10)n=7.4;else if(Math.abs(a-2.2)<.8&&Math.abs(cy-7)<1.1)n=7.6;}   // un fleuron là où la console met un point
  if(hache(x>>2,y/5|0,1)%100<12)n-=.8;return PAP(n+(grain(x,y,66)-.5)*.5);}
// Le papier qu'on traverse : la même auréole d'humidité que sur la console, ses coulures, et le papier qui cloque.
function finTache(x,y){const X=(x&127)/4,Y=y*.258-.8,c=finPapier(x,y);if(y<10)return c;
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
const flou=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),g=(p,q)=>grain(p,q,s);return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;};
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
// ce qu'on devine derrière la vitre, à contre-jour, en bruns chauds : b une plante, c une femme qui écarte le rideau, d un chat et sa lampe, e quelqu'un qui lit une lettre, f une suspension devant des livres
const SCENES={
  c:['......hhhh.......','.hh..hhhhhh......','hhhhhhhhhhhh.....','hhhhhhhhssss.....','.hh.hhhhsssss....','....hhhssssss....','....hhhsssss.....','.....hhssss......','......bsss.......','.....obssbo......','...bbbbbbbbbo....','..bbbbbbbbbbbo...','..bbbbbbbbbbbbo..','..bbbbbbbbbbbbbo.','..bbbbbbbbbbbbbbo','..bbbbbbbbbb.bbbb','..bbbbbbbbbb..bbs','..bbbbbbbbbo..sss','..bbbbbbbbbo...s.','..obbbbbbbbo.....','...bbbbbbbbo.....','..bbbbbbbbbbo....'],
  d:['h....h............','hh..hh............','hhhhhh............','hyhhyh............','hhhhhh............','.hhhho............','..hhhho...........','.hhhhhhho.........','.hhhhhhhho........','hhhhhhhhhho...hh..','hhhhhhhhhho..hho..','hhhhhhhhhhhhhho...','.hhhhhhhhhhhho....'],
  e:['......hhhh............','.....hhhhhh...........','.....hhhsss...........','.....hhhssss..........','.....hhsssss..........','.aa...hsss............','aaaa..bbsb............','aaaabbbbbbbo..........','aaaabbbbbbbbo..pppp...','aaaabbbbbbbbbo.pppppp.','aaaabbbbbbbbbsspppppp.','aaaabbbbbbbbbssspppp..','aaaabbbbbbbbo..pp.....','aaaabbbbbbbbbbbo......','aaaabbbbbbbbbbbbbo....','aaaaaaaaaaaaaaaaaao...','aaaaaaaaaaaaaaaaaao...','aaaaaaaaaaaaaaaaaao...']};
function habite(T,[x0,y0,x1,y1],v){const C={h:[74,40,30],b:[112,60,42],o:[186,112,58],s:[164,98,60],a:[104,46,38],p:[236,204,146],y:[244,206,110],l:[255,236,182],m:[214,146,74]},o=(x,y,c,l=150)=>{if(x>x0+1&&x<x1-2&&y>y0+1&&y<y1-2){const i=4*(y*64+x);if(T.b[i]===255||T.b[i]===l)T.p(x,y,c,0,l,60);}},m=x0+x1>>1,w=x1-x0,
    pose=(S,X,bas,suite)=>S.forEach((q,j)=>{for(let i=0;i<q.length;i++)if(q[i]!=='.')o(X+i,bas-S.length+j,C[q[i]]);}),abat=(X,Y,r)=>{for(let j=0;j<6;j++)for(let i=-r-(j>>1);i<=r+(j>>1);i++)o(X+i,Y+j,j===5?C.m:C.l,200);};
  if(v==='b'){const X=w<26?m:m+4;for(let k=0;k<9;k++){const a=-1.35+k*.34,l=9+k%3*2;for(let t=0;t<l;t++){const x=X+Math.round(Math.sin(a)*t),y=y1-13-Math.round(Math.cos(a)*t*(1.15-.03*t));for(const e of t>3&&t<l-1?[0,1]:[0])o(x+e,y,e?[70,92,48]:[46,66,42]);}}for(let j=0;j<8;j++)for(let i=-4+(j>>2);i<=4-(j>>2);i++)o(X+i,y1-10+j,j<2?[176,92,52]:i>1?[156,80,46]:[122,58,40]);}
  if(v==='c'){pose(SCENES.c,m-8,y1-11);for(let j=0;j<12;j++)for(let i=-6;i<=4;i++)o(m+i-(j>6?1:0),y1-11+j,i>2?C.o:C.b);}
  if(v==='d'){pose(SCENES.d,m-(w<26?8:10),y1-2);const X=m+(w<26?4:8);abat(X,y1-22,3);for(let j=0;j<11;j++)o(X,y1-16+j,C.h);for(let i=-2;i<3;i++)o(X+i,y1-4,C.h);}
  if(v==='e'){const X=w<26?m-9:m-11,b=y1-8;pose(SCENES.e,X,b);for(let j=0;j<8;j++)for(let i=0;i<18;i++)o(X+i,b+j,i>16?C.o:C.a);const q=X-(w<30?0:2)+2;abat(q,b-32,3);for(let j=0;j<12;j++)o(q,b-26+j,C.h);}
  if(v==='f'){for(let j=0;j<(y1-y0>45?12:6);j++)o(m,y0+2+j,C.h);const Y=y0+(y1-y0>45?13:8);for(let j=0;j<4;j++)for(let i=-2-j;i<=2+j;i++)o(m+i,Y+j,[96,112,82]);for(let i=-3;i<4;i++)o(m+i,Y+4,C.l,200);
    for(let r=0;r<2;r++){const Z=y1-6-r*13;for(let x=x0;x<x1;x++)o(x,Z,C.h);let x=x0+3;for(let k=0;x<x1-3;k++){const h=7+hache(k,r,x0,5)%4,c=[[136,70,46],[96,80,52],[168,104,56],[110,52,44],[150,122,72]][hache(k,r,x1,6)%5],l=1+hache(k,r,8)%2;if(hache(k,r,y0,7)%7===0){x+=3;continue;}for(let i=0;i<l;i++)for(let j=1;j<=h;j++)o(x+i,Z-j,c);x+=l+(k%4===3?1:0);}}}}
const D_=[40,34,40];
const METIERS=[['LIBRAIRIE','BOULANGERIE','CHAPELLERIE','HORLOGERIE','PRIMEURS','FLEURISTE','JOUETS','CAFÉ'],['BOOKSHOP','BAKERY','HATTER','CLOCKMAKER','GREENGROCER','FLORIST','TOYS','CAFÉ']];
const LETTRES=Object.fromEntries([["A",".##.|#..#|####|#..#|#..#|#..#"],["B","###.|#..#|###.|#..#|#..#|###."],["C",".###|#...|#...|#...|#...|.###"],["E","####|#...|###.|#...|#...|####"],["F","####|#...|###.|#...|#...|#..."],["G",".###|#...|#.##|#..#|#..#|.###"],["H","#..#|#..#|####|#..#|#..#|#..#"],["I","#|#|#|#|#|#"],["J","..##|...#|...#|...#|#..#|.##."],["K","#..#|#.#.|##..|#.#.|#..#|#..#"],["L","#...|#...|#...|#...|#...|####"],["M","#...#|##.##|#.#.#|#...#|#...#|#...#"],["N","#..#|##.#|##.#|#.##|#.##|#..#"],["O",".##.|#..#|#..#|#..#|#..#|.##."],["P","###.|#..#|#..#|###.|#...|#..."],["R","###.|#..#|#..#|###.|#.#.|#..#"],["S",".###|#...|.##.|...#|...#|###."],["T","#####|..#..|..#..|..#..|..#..|..#.."],["U","#..#|#..#|#..#|#..#|#..#|.##."],["Y","#...#|.#.#.|..#..|..#..|..#..|..#.."],["É","..#.|####|#...|###.|#...|#...|####"]].map(([a,b])=>[a,b.split('|')]));      // de petites capitales de six pixels de haut
function peintMurs(){
  const L=[];const n={};const add=(nom,f)=>{const T=new Toile(64,80);f(T);n[nom]=L.length;L.push(T);};
  for(let s=0;s<4;s++){
    for(const v of ['','b','c','d','e','f'])add('fen'+s+v,T=>{mur(T,s);vitre(T,RECT[s],s);habite(T,RECT[s],v);});
    add('porte'+s,T=>{mur(T,s);const [x0,y0,x1]=PORTE,c=[[52,74,64],[96,34,34],[90,62,40],[40,48,84]][s],w=x1-x0;T.r(x0-4,y0-5,w+8,5,PIERRE,60).r(x0-4,y0,4,64,ton(PIERRE,.92),60).r(x1,y0,4,64,ton(PIERRE,.8),60).r(x0,y0,w,64,NOIR);
      T.r(x0+2,y0+2,w-4,10,VERRE,0,255,220).r(x0+12,y0+2,2,10,FER);T.r(x0+2,y0+14,w-4,50,c,0,0,60);for(const X of [x0+4,x0+14])for(const [Y,H] of [[18,16],[38,20]])T.r(X,y0+Y,8,H,ton(c,.62)).r(X+1,y0+Y+1,7,H-1,ton(c,1.25)).r(X+2,y0+Y+2,5,H-4,ton(c,.95));T.r(x1-6,y0+36,2,3,[232,196,96],0,0,255).r(x0+12,y0+14,2,50,ton(c,.5));});
    add('attique'+s,T=>{mur(T,s);T.r(0,0,64,6,PIERRE,90).r(0,6,64,2,ton(PIERRE,.6),60).r(0,8,64,3,ton(PIERRE,.88),80);for(let x=0;x<64;x+=8)T.r(x+2,11,4,4,ton(PIERRE,.8),70).r(x+2,15,4,1,ton(PIERRE,.45),40);vitre(T,ATTIQUE[s],s);});
    add('mur'+s,T=>mur(T,s));
  }
  // les devantures vues de loin : le cadre peint, et l'image de la pièce cuite d'avance (outils/cuit_vitrines.js)
  for(let t=0;t<9;t++)add('vit'+t,T=>{const [x0,y0,x1,y1]=VITRINE,c=DEVANT[t];T.r(0,0,64,80,c,0,0,40).r(0,4,64,1,ton(c,1.6)).r(0,17,64,1,ton(c,.5)).r(x0,y0,x1-x0,y1-y0,NOIR);
    const v=typeof VPLATS==='undefined'?null:VPLATS[t];if(v)for(let y=0;y<y1-y0;y++)for(let x=0;x<x1-x0;x++){const k=v.d.charCodeAt(y*(x1-x0)+x)-40;T.p(x0+x,y0+y,[v.p[3*k],v.p[3*k+1],v.p[3*k+2]],0,150,40);}
    T.r(x0,y1-3,x1-x0,2,BOIS).r(4,71,56,7,ton(c,.6)).r(5,72,54,5,ton(c,1.25));});
  // les enseignes, huit par planche, en français puis en anglais
  for(const l of [0,1])add('ens'+l,T=>{T.f(()=>[NOIR,0,0,40]);for(let t=0;t<8;t++){const c=DEVANT[t],m=METIERS[l][t],w=[...m].reduce((a,x)=>a+LETTRES[x][0].length+1,-1);T.r(0,t*10,64,10,ton(c,.72),0,0,60).r(0,t*10,64,1,ton(c,1.5)).r(0,t*10+9,64,1,ton(c,.4));let x=32-(w>>1);for(const a of m){LETTRES[a].forEach((q,j)=>[...q].forEach((b,i)=>{if(b==='#')T.p(x+i,t*10+2+j-(LETTRES[a].length-6),[244,214,140],0,0,120);}));x+=LETTRES[a][0].length+1;}}});
  add('pignon',T=>T.f((x,y)=>{const l=y>>2,j=y%4===3||(x+(l&1)*4)%8===7;return [j?[74,64,62]:ton([132,92,78],.82+hache(l,(x+(l&1)*4)>>3,9)%5*.07),40,0,6];}));
  add('ardoise',T=>T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*3)%6,j=y%4===3||X===5;return [j?[36,40,56]:ton([82,90,116],.8+hache(l,(x+(l&1)*3)/6|0,4)%6*.07),0,0,110];}));
  // une frise peinte : des tiges qui ondulent, des fleurs et des feuilles (lignes 40 à 79)
  add('frise',T=>{T.f((x,y)=>[y<42||y>77?[150,120,78]:[204,190,154],0,0,30]);for(let x=0;x<64;x++){const y=Math.round(60+8*Math.sin(x*Math.PI/16));T.r(x,y,1,2,[70,104,78],0,0,30);T.p(x,Math.round(60-8*Math.sin(x*Math.PI/16)),[96,132,98],0,0,30);}
    for(let i=0;i<4;i++){const X=8+i*16,Y=i&1?52:68,k=[[176,84,78],[204,150,70]][i&1];for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const d=Math.hypot(x,y),t=Math.atan2(y,x);if(d<3.4+1.5*Math.cos(5*t))T.p(X+x,Y+y,d<1.6?[238,214,140]:k,0,0,30);}for(const e of [-1,1])for(let j=0;j<5;j++)T.r(X+e*(6+j),(i&1?66:54)-(j>>1)*(i&1?-1:1),1,2,[84,122,86],0,0,30);}});
  add('grille',T=>{T.f((x,y)=>[NOIR,0,0,0,255]);T.r(0,0,64,3,FER,0,0,80).r(0,72,64,4,FER,0,0,80);for(let x=0;x<64;x+=8){T.r(x+3,0,2,76,FER,0,0,80);for(let a=0;a<40;a++){const t=a/40*6.283;T.p(x+4+3.4*Math.cos(t),24+10*Math.sin(t),FER,0,0,80);T.p(x+4+3.4*Math.cos(t),52+10*Math.sin(t),FER,0,0,80);}}});
  add('store',T=>T.f((x,y)=>[(x>>3)&1?[236,228,208]:[238,238,238],(x>>3)&1?0:255,0,10]));
  add('blanc',T=>T.f(()=>[[255,255,255],0,0,40]));
  add('papier',T=>{T.f((x,y)=>{const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);const c=f<3?[196,166,72]:f===4?[214,186,92]:(x&7)===0?[204,178,84]:[222,198,106];return [ton(c,.96+rnd()*.06),0,0,8];});
    T.r(0,54,64,2,[120,92,44]).r(0,56,64,24,[168,136,70]).r(0,76,64,4,[96,74,40]);for(let x=0;x<64;x+=16)T.r(x+2,59,12,14,[136,108,54]).r(x+3,60,11,13,[186,154,84]);T.r(0,0,64,2,[150,122,60]);});
  add('tache',T=>{T.f((x,y)=>{const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);let c=f<3?[196,166,72]:(x&7)===0?[204,178,84]:[222,198,106];const d=Math.hypot(x-32,(y-44)*.8)+4*Math.sin(x*.4)+3*Math.sin(y*.3);const o=d<14?.44:d<20?.58:d<22?.4:d<27?.82:1;c=[c[0]*o,c[1]*o*.94,c[2]*o*.8];return [c.map(v=>v|0),0,0,d<20?120:8];});for(let i=0;i<7;i++)T.r(20+i*4,56,1,6+hache(i,3)%16,[92,70,34],0,0,140);});
  // le lambris au bas des murs : cimaise, panneaux moulurés, base sombre (seules les lignes 54 à 79 servent)
  add('lambris',T=>{T.f(()=>[[168,136,70],0,0,8]);T.r(0,54,64,2,[120,92,44]).r(0,76,64,4,[96,74,40]);for(let x=0;x<64;x+=16)T.r(x+2,59,12,14,[136,108,54]).r(x+3,60,11,13,[186,154,84]);});
  add('issue',T=>T.f(()=>[[30,122,72],0,0,40]));
  add('close',T=>{T.f((x,y)=>[ton([214,190,100],.96+rnd()*.06),0,0,8]);T.r(12,10,40,70,[92,70,40]).r(15,13,34,67,[142,110,62]);for(const [Y,H] of [[17,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[104,80,44]).r(X+1,Y+1,11,H-1,[164,130,76]).r(X+3,Y+3,7,H-5,[146,114,64]);T.r(45,45,2,4,[220,190,100],0,0,255);T.r(0,0,64,2,[150,122,60]);});
  add('verte',T=>{T.f((x,y)=>[ton([214,190,100],.96+rnd()*.06),0,0,8]);T.r(12,10,40,70,[30,64,44]).r(15,13,34,67,[52,140,88],0,0,80);for(const [Y,H] of [[17,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[34,96,62]).r(X+1,Y+1,11,H-1,[70,172,112]).r(X+3,Y+3,7,H-5,[56,150,94]);T.r(45,45,2,4,[250,230,140],0,0,255).r(16,2,32,7,[20,60,40],0,255,0).r(18,4,28,3,[180,255,200],0,255,0);});
  add('jaune',T=>{T.f((x,y)=>[NOIR,0,0,0,255]);const [x0,y0,x1]=PORTE,w=x1-x0;T.r(x0-3,y0-3,w+6,67,[120,84,20]).r(x0,y0,w,64,[244,196,44],0,60,90);for(const X of [x0+3,x0+14])for(const [Y,H] of [[5,22],[32,27]])T.r(X,y0+Y,9,H,[176,130,24],0,20).r(X+1,y0+Y+1,8,H-1,[255,222,96],0,80).r(X+2,y0+Y+2,6,H-4,[240,188,40],0,50);T.r(x1-5,y0+34,2,3,[90,60,16]);});
  add('feuille',T=>T.f((x,y)=>{const h=hache(x>>1,y>>1,5)%16;return h<5?[NOIR,0,0,0,255]:[ton([70,120,62],.6+h*.05),0,0,10];}));
  // une touffe de feuilles découpée, un carré d'herbe haute
  add('touffe',T=>{T.f(()=>[NOIR,0,0,0,255]);for(let i=0;i<34;i++){const a=i*2.4,r=i<3?i*3:4+24*Math.sqrt(i/34),X=32+r*Math.cos(a),Y=40+r*1.25*Math.sin(a),t=a+hache(i,51)%7*.4,l=5+hache(i,52)%4,k=ton([78,126,70],[.62,.8,.95,1.12,.72][hache(i,53)%5]),c=Math.cos(t),s=Math.sin(t);
    for(let y=-l-1;y<=l+1;y++)for(let x=-l-1;x<=l+1;x++){const u=(x*c+y*.8*s)/l,v=(y*.8*c-x*s)/(l*.52),q=u*u+v*v;if(q<1)T.p(Math.round(X)+x,Math.max(0,Math.min(79,Math.round(Y)+y)),q>.62&&v>0?ton(k,.78):Math.abs(v)<.16?ton(k,1.16):k,0,0,10);}}for(let i=0;i<64;i++)T.p(i,0,NOIR,0,0,0,255).p(i,79,NOIR,0,0,0,255);for(let j=0;j<80;j++)T.p(0,j,NOIR,0,0,0,255).p(63,j,NOIR,0,0,0,255);});
  add('fleurs',T=>{T.f((x,y)=>{const h=hache(x>>1,y>>1,5)%16;return h<4?[NOIR,0,0,0,255]:[ton([92,132,96],.6+h*.05),0,0,10];});for(let i=0;i<150;i++){const x=hache(i,61)%63,y=hache(i,62)%79,k=gris(205+hache(i,63)%50);T.r(x,y,3,2,k).p(x+1,y-1,k).p(x+1,y+2,ton(k,.8));}});
  add('herbe',T=>{T.f(()=>[NOIR,0,0,0,255]);for(let i=0;i<26;i++){const x=4+hache(i,54)%56,h=16+hache(i,55)%30,d=(hache(i,56)%9-4)/h*2.2,k=ton([92,132,74],.66+.12*(hache(i,57)%5));for(let j=0;j<h;j++){const X=x+d*j*j/h|0;T.p(X,79-j,ton(k,.7+.5*j/h));if(j<h*.55)T.p(X+1,79-j,ton(k,.6+.4*j/h));}}});
  add('morris',T=>{T.f((x,y)=>[[44,84,64],0,0,60]);for(let i=0;i<3;i++){const X=i*21+2,k=FACADES[(i*3+1)%10];T.r(X,10,18,30,[236,226,200],0,30).r(X+2,13,14,12,k,0,30).r(X+3,28,12,2,NOIR).r(X+3,32,9,2,NOIR);T.r(X,43,18,30,ton(k,1.1),0,30).r(X+4,47,10,10,[240,230,200]).r(X+3,61,12,2,[250,240,220]).r(X+5,65,8,2,[250,240,220]);}});
  // haies du jardin, carrelage du métro
  const haie=T=>T.f((x,y)=>{const c=hache((x+(y>>2&1)*2)>>2,y>>2,31)%8,d=hache(x>>1,y>>1,32)%6;return [gris(Math.min(255,118+c*11+d*9-(y>70?(y-70)*5:0)+(y<3?30:0))),0,0,14];});
  add('haie',haie);add('haief',T=>{haie(T);for(let i=0;i<26;i++){const x=hache(i,33)%62,y=6+hache(i,34)%62,k=[[250,220,232],[246,170,196],[255,246,214]][i%3];T.r(x,y,3,3,k,0,0,20).p(x+1,y+1,[240,196,80]);}});
  let B_=[[44,104,82],[230,214,150]];const carr=T=>{T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*4)&7,j=X===7||(y&3)===3;const c=hache(l,(x+(l&1)*4)>>3,35)%5;return [j?[164,172,166]:X===0||(y&3)===0?[250,252,246]:[222+c*4,230+c*3,224+c*3],255,0,j?40:170];});T.r(0,0,64,2,[60,84,76]).r(0,72,64,8,ton(B_[0],.62),0,0,120);
    // la frise : une vague entre deux filets, à la couleur de la ligne
    const br=ton(B_[0],.62);T.r(0,3,64,13,[226,224,212],0,0,150).r(0,3,64,2,B_[0],0,0,150).r(0,14,64,2,B_[0],0,0,150);for(let x=0;x<64;x++){const y=Math.round(8.2+1.9*Math.sin((x+.5)*Math.PI/16));T.r(x,y-1,1,3,B_[0],0,0,150).p(x,y+1,br,0,0,120);}};
  add('carreaux',carr);add('carraff',T=>{carr(T);T.r(10,22,44,44,[60,50,40]).r(12,24,40,40,[236,224,190],0,0,30);T.r(14,26,36,22,[70,98,140],0,0,30);for(let y=0;y<16;y++)for(let x=-14;x<15;x++)if(Math.abs(x)<4+y*.75)T.p(32+x,31+y,y<3?[250,240,210]:[186,64,54],0,0,30);T.r(16,51,32,3,[60,50,46]).r(20,56,24,2,[130,116,96]).r(24,60,16,2,[130,116,96]);});
  // les murs de l'escalier : des carreaux unis, et des bandes droites
  add('escalier',T=>{T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*4)&7,j=X===7||(y&3)===3,c=hache(l,(x+(l&1)*4)>>3,35)%5;return [j?[164,172,166]:[222+c*4,230+c*3,224+c*3],255,0,j?40:170];});T.r(0,8,64,4,[70,104,112],0,0,120).r(0,14,64,1,[70,104,112],0,0,120);});
  // le rideau de fer du métro : mailles en losange, et le noir derrière ; l'avis scotché dessus
  add('mgrille',T=>T.f((x,y)=>{const a=Math.abs((x&15)+.5-8)/8,b=Math.abs(y%10+.5-5)/5,d=Math.abs(a+b-1);return [d<.17?[156,164,163]:d<.3?[84,92,94]:[13,15,18],0,0,d<.17?170:10];}));
  // la plaque de palier d'un escalator : aluminium strié dans le sens de la marche, cadre et vis ; et le peigne jaune
  add('mpalier',T=>{T.f((x,y)=>{const e=Math.min(x,63-x,y,79-y);return e<1?[[58,64,66],0,0,60]:e<4?[ton([176,182,180],.95+rnd()*.08),0,0,170]:e===4?[[86,92,94],0,0,60]:[(x&1)?ton([112,120,120],.92+rnd()*.12):ton([158,165,163],.92+rnd()*.12),0,0,(x&1)?60:180];});for(const [X,Y] of [[2,2],[61,2],[2,77],[61,77],[2,39],[61,39]])T.p(X,Y,[70,76,78]).p(X-1,Y,[204,208,204]);T.r(20,34,24,12,[150,157,155],0,0,150).r(20,34,24,1,[98,104,106]).r(20,45,24,1,[98,104,106]).r(20,34,1,12,[98,104,106]).r(43,34,1,12,[98,104,106]);});
  add('mpeigne',T=>T.f((x,y)=>y<30&&(x&3)<2?[[30,33,36],0,0,20]:[ton([206,170,58],.92+rnd()*.12),0,0,60]));
  add('mavis',T=>{T.f((x,y)=>[[226,226,218],0,0,20]);T.r(0,0,64,2,[170,170,164]).r(4,4,56,12,[58,96,152]).r(8,8,30,4,[220,228,236]).r(4,18,56,4,[206,168,60]);for(let i=0;i<9;i++)T.r(6,27+i*5,34+hache(i,3)%18,2,[104,108,116]);T.r(6,73,20,3,[58,96,152]);});
  add('mtache',T=>{carr(T);T.r(8,8,48,72,[70,56,44]).f((x,y)=>{if(x<10||x>53||y<10||y>78)return 0;const d=(x-10)*.8+(y-10)*.5+5*Math.sin(x*.5)+4*Math.sin(y*.7);return d<34?[[214,196,150],0,0,20]:d<37?[[250,240,210],0,0,20]:[[40,52,58],0,0,90];});T.r(14,14,20,3,[150,60,50]).r(14,20,12,2,[120,100,80]);});
  // --- la nuit du métro : porte jaune, petites plaques, affiches (normales, puis changées), portraits de l'appartement
  const lig=(nom,b,f)=>{const v=B_;B_=b;add(nom,f);B_=v;},L2=[[44,104,82],[242,226,190]];
  lig('carreaux2',L2,carr);
  const voute=T=>{T.f((x,y)=>{const l=y>>2,X=(x+(l&1)*4)&7,j=X===7||(y&3)===3,c=hache(l,(x+(l&1)*4)>>3,35)%5;return [j?[164,172,166]:X===0||(y&3)===0?[250,252,246]:[222+c*4,230+c*3,224+c*3],255,0,j?40:170];});};add('cvoute',voute);lig('cvoute2',L2,voute);      // la voûte : exactement le carrelage des murs, sans frise ni plinthe
  // les petites plaques du sas : défense de fumer, extincteur
  add('mfumer',T=>{T.f((x,y)=>{const d=Math.hypot(x-31.5,(y-31)*1.0),e=Math.min(x,63-x,y,79-y);if(e<2)return [[150,152,146],0,0,60];const n=Math.abs((x-31.5)-(y-31))<4;return [d<27&&(d>20||n&&d<=20)?[166,44,38]:[222,218,204],0,0,70];});T.f((x,y)=>{const n=Math.abs((x-31.5)-(y-31))<4;return !n&&y>=29&&y<34&&x>=15&&x<48&&Math.hypot(x-31.5,y-31)<20?[x>43?[196,110,50]:[60,60,62],0,0,70]:null;});for(const [X,W] of [[12,16],[31,6],[40,13]])T.r(X,66,W,4,[70,72,74]);});
  add('mextinct',T=>{T.f((x,y)=>[Math.min(x,63-x,y,79-y)<3?[214,206,190]:[160,42,36],0,0,70]);T.r(25,26,14,36,[224,216,200]).r(28,18,8,8,[224,216,200]).r(20,16,16,4,[224,216,200]).r(18,18,4,16,[224,216,200]).r(29,34,6,10,[160,42,36]);});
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
  add('aff0e',T=>A[0](T,1));add('affx0e',T=>A[0](T,0));      // dans l'envers, le portrait normal est celui de l'homme à l'enveloppe ; c'est un visage humain qui est étrange
  for(const i of [2,4,5]){add(`aff${i}e`,T=>A[i](T,0,1));add(`affx${i}e`,T=>A[i](T,1,1));}   // dans l'envers, tout est à l'encre bleue : seuls comptent le clair et le foncé
  for(let g=0;g<4;g++)add('por'+g,T=>{const cv=[[78,52,34],[118,116,120],[176,176,180],[232,232,234]][g],pe=[[236,188,150],[226,178,142],[214,168,136],[204,160,132]][g];T.f((x,y)=>{const e=Math.min(x,y,63-x,79-y);return [e<2?[96,64,24]:e<5?[206,160,70]:e<6?[120,84,34]:[[58,72,60],[72,58,48],[48,56,76],[50,44,52]][g].map(v=>v*(.8+.3*(1-Math.hypot(x-32,y-34)/44))|0),0,0,e<6?120:20];});
    T.r(12,62,40,12,[62,68,104]).r(16,60,32,3,[62,68,104]).r(28,55,8,8,pe).r(26,61,12,3,[226,220,202]).r(29,64,6,3,[226,220,202]).r(31,64,2,10,[150,38,46]).r(22,26,20,28,pe).r(24,54,16,4,pe).r(37,26,5,28,ton(pe,.86)).r(20,20,24,8,cv).r(20,26,3,12,cv).r(41,26,3,12,cv).r(27,37,3,3,[30,28,36]).r(35,37,3,3,[30,28,36]).r(25,33,6,1,cv).r(34,33,6,1,cv).r(31,41,2,5,ton(pe,.76)).r(25,48,14,g>1?5:3,cv);if(g>0)T.r(24,43,3,1,ton(pe,.72)).r(37,43,3,1,ton(pe,.72));if(g>1)T.r(25,29,14,1,ton(pe,.74)).r(26,31,12,1,ton(pe,.78)).r(20,20,24,3,ton(cv,.8));if(g>2)T.r(26,20,12,6,pe).r(24,52,16,6,cv).r(27,57,10,5,cv);});
  add('craie',T=>{T.f(()=>[NOIR,0,0,0,255]);const B=[244,244,236],l=(...P)=>{for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,d]=P[i+1],n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let j=0;j<=n;j++){const x=Math.round(a+(c-a)*j/n),y=Math.round(b+(d-b)*j/n);if(hache(x,y,97)%7)T.p(x,y,B);if(hache(x,y,98)%3)T.p(x+1,y,B);}}};
    l([20,26],[18,12],[26,18],[36,18],[44,12],[42,26],[40,32],[32,36],[23,32],[20,26]);l([23,34],[17,48],[16,64],[22,70],[42,70],[47,62],[45,48],[39,34]);l([44,68],[54,66],[57,54],[52,46]);l([26,25],[27,25]);l([36,25],[37,25]);l([30,29],[32,30],[34,29]);l([22,29],[10,27]);l([22,31],[11,33]);l([41,29],[53,27]);l([41,31],[52,33]);l([28,70],[28,60]);l([36,70],[36,60]);});
  // l'appartement
  // les papiers peints de l'appartement : le salon (vert à losanges), le bureau (bleu nuit à rayures et filets d'or), la chambre (vieux rose à bouquets) ; chacun a son lambris
  const PP=[{f:(x,y)=>{const m=((x&15)+((y>>4)&1)*8)&15,f=Math.abs(m-7)+Math.abs((y&15)-7);return f<3?[96,130,104]:f===4?[52,84,70]:(x&15)===0?[50,80,66]:[62,96,80];},b:[[132,88,54],[88,56,36],[110,72,46]],h:[206,190,156]},
    {f:(x,y)=>{const m=x&15,Y=(y+((x>>4)&1)*10)%20,a=Math.abs(m-11),d=Math.abs(Y-9);return m===0||m===6?[142,118,70]:m<6?[46,54,82]:a+d<2?[176,146,86]:a+d===3?[84,86,104]:[58,68,98];},b:[[92,58,38],[54,34,26],[72,46,32]],h:[176,150,96]},
    {f:(x,y)=>{const Y=(y+((x>>4)&1)*9)%18,X=(x&15)-7,d=Math.hypot(X,Y-7);return d<1.2?[214,176,120]:d<3.1?((X+Y)&1?[158,84,84]:[176,104,100]):Y>9&&Y<14&&(X===0||X===(Y&1?1:-1)*2)?[112,122,92]:(x&15)===15?[176,142,130]:[190,158,144];},b:[[206,194,168],[150,138,116],[186,174,148]],h:[214,204,182]}];
  const sal=k=>T=>T.f((x,y)=>{const q=PP[k];if(y>=54){const X=x&31,b=y<57||y>76||X<2;return [b?q.b[0]:X<4||y<59||y>74?q.b[1]:q.b[2],0,0,60];}if(y<3)return [q.h,0,0,30];return [q.f(x,y),255,0,10];});
  for(const k of [0,1,2]){const z=k||'';add('salon'+z,sal(k));add('sclose'+z,T=>{sal(k)(T);T.r(12,8,40,72,[70,44,28]).r(15,11,34,69,[128,82,50],0,0,60);for(const [Y,H] of [[16,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[84,52,32]).r(X+1,Y+1,11,H-1,[152,100,62]).r(X+3,Y+3,7,H-5,[134,86,52]);T.r(45,45,2,4,[236,206,110],0,0,255);});
    add('sverte'+z,T=>{sal(k)(T);T.r(12,8,40,72,[24,44,34]).r(15,11,34,69,[44,128,84],0,0,80);for(const [Y,H] of [[16,26],[47,28]])for(const X of [18,34])T.r(X,Y,12,H,[28,84,56]).r(X+1,Y+1,11,H-1,[62,158,106]).r(X+3,Y+3,7,H-5,[50,138,90]);T.r(45,45,2,4,[250,230,140],0,0,255);});}
  // les meubles de l'appartement : façades de buffet, d'armoire, de bureau et de commode, velours élimé, courtepointe, bois nu
  const veine=(c,x,y,g)=>ton(c,.9+.06*Math.sin(x*1.3+Math.sin(y*.13+g)*1.7+g)+.03*Math.sin(x*.4+y*.05+g)+rnd()*.05);
  const cadre2=(T,X,Y,W,H,c)=>T.r(X,Y,W,H,ton(c,.55)).r(X+1,Y+1,W-1,H-1,ton(c,1.18)).f((x,y)=>x>X+1&&x<X+W-2&&y>Y+1&&y<Y+H-2?[veine(ton(c,.96),x,y,X),0,0,60]:null);
  add('mbois',T=>T.f((x,y)=>[veine([112,74,48],x,y,1),0,0,50]));
  add('mbuffet',T=>{const c=[118,76,48];T.f((x,y)=>[veine(ton(c,.8),x,y,2),0,0,60]);for(const X of [2,33])cadre2(T,X,4,29,18,c);for(const X of [2,33])cadre2(T,X,25,29,46,c);T.r(0,74,64,6,[44,28,20]);for(const X of [15,46])T.r(X,12,4,2,[206,170,96],0,0,200);T.r(28,46,2,5,[206,170,96],0,0,200).r(34,46,2,5,[206,170,96],0,0,200);});
  add('marmoire',T=>{const c=[104,68,46];T.f((x,y)=>[veine(ton(c,.78),x,y,3),0,0,60]);T.r(0,0,64,3,ton(c,1.2));cadre2(T,2,6,20,60,c);cadre2(T,42,6,20,60,c);T.r(23,6,18,60,ton(c,.5));T.f((x,y)=>x>24&&x<39&&y>7&&y<64?[[92,104,110].map(v=>v+Math.max(0,24-Math.abs(x+y*.6-52))*1.6+(y<26?18:0)|0),0,0,200]:null);T.r(2,69,60,7,ton(c,.6)).r(3,70,58,5,ton(c,.95));T.r(30,72,4,2,[200,166,96],0,0,200).r(20,36,2,5,[200,166,96],0,0,200).r(43,36,2,5,[200,166,96],0,0,200);});
  add('mbureau',T=>{const c=[92,58,38];T.f((x,y)=>[veine(ton(c,.8),x,y,4),0,0,60]);for(let i=0;i<4;i++){cadre2(T,3,3+i*18,58,16,c);T.r(28,10+i*18,8,2,[196,160,90],0,0,200);}T.r(0,75,64,5,[40,26,20]);});
  add('mcommode',T=>{const c=[176,164,140];T.f((x,y)=>[veine(ton(c,.86),x,y,5),0,0,50]);for(let i=0;i<3;i++){cadre2(T,3,3+i*24,58,21,c);for(const X of [14,46])T.r(X,13+i*24,4,3,[120,96,60],0,0,180);}T.r(0,75,64,5,[110,100,84]);});
  add('mtissu',T=>T.f((x,y)=>{const u=((x>>1)+(y>>1))&3,w=Math.max(0,1-Math.hypot((x-32)/30,(y-34)/26));return [ton(u===0?[104,52,46]:[118,60,52],.9+rnd()*.12+w*.2),0,0,8];}));
  add('mlit',T=>T.f((x,y)=>{const X=(x>>3)&7,Y=(y>>3)%10,b=(x&7)===0||(y&7)===0,c=(X+Y)&1?[158,152,138]:hache(X,Y,97)%3===0?[122,98,104]:[112,122,130];return [ton(b?ton(c,.82):c,.94+rnd()*.1),0,0,8];}));
  // une gravure encadrée : le pavage {4,6} de l'appartement lui-même, dans le disque de Poincaré (on replie chaque point dans le triangle de base par des réflexions)
  add('gravure',T=>{const p=Math.PI/4,q=Math.PI/6,d=Math.sqrt(Math.cos(p)**2+Math.cos(q)**2-1),cx=Math.cos(q)/d,cy=0,R=Math.sin(p)/d;
    T.f((x,y)=>{const e=Math.min(x,63-x,y,79-y);if(e<2)return [[54,34,22]];if(e<5)return [e===3?[186,146,76]:[122,86,44],0,0,120];const X=(x-31.5)/24,Y=(y-38)/24,r=Math.hypot(X,Y);if(r>1.04)return [y===70&&x>20&&x<44&&x%3?[120,104,80]:[226,214,184]];if(r>.97)return [[70,56,44]];
      let a=X,b=Y,n=0;for(let i=0;i<40;i++){let t=0;if(b<0){b=-b;n++;t=1;}const c=Math.cos(p),s=Math.sin(p),k=b*c-a*s;if(k>1e-9){a+=2*k*s;b-=2*k*c;n++;t=1;}const D=(a-cx)**2+(b-cy)**2;if(D<R*R-1e-9){const f=R*R/D;a=cx+(a-cx)*f;b=cy+(b-cy)*f;n++;t=1;}if(!t)break;}return [n&1?[96,60,46]:[214,196,158]];});});
  add('livres',T=>{T.f((x,y)=>[[70,46,32],0,0,30]);for(let e=0;e<5;e++){const Y=3+e*15;T.r(3,Y,58,13,[36,24,20]);let x=4;for(let i=0;x<58;i++){const w=2+hache(e,i,91)%4,h=8+hache(e,i,92)%5,k=FACADES[hache(e,i,93)%10];if(hache(e,i,95)%9===0){x+=3;continue;}T.r(x,Y+13-h,Math.min(w,60-x),h,ton(k,.7),0,130,50).r(x,Y+15-h,Math.min(w,60-x),1,[226,196,120],0,130,50);x+=w;}}});
  // quatre cadrans par planche, à quatre heures différentes ; le tour est découpé
  add('cadranV',T=>{T.f((x,y)=>{const X=(x%32)-15.5,Y=((y%40)-19.5)*.8,d=Math.hypot(X,Y),k=(x>>5)+2*(y/40|0);if(d>15.6)return [NOIR,0,0,0,255];if(d>13.6)return [[186,148,72],0,0,40];const a=Math.atan2(X,-Y),h=[[10,10],[2,45],[7,20],[4,0]][k],m=(t,l,e)=>{const s=X*Math.sin(t)-Y*Math.cos(t),v=Math.abs(X*Math.cos(t)+Y*Math.sin(t));return s>-1.5&&s<l&&v<e;};
      if(m((h[0]+h[1]/60)*Math.PI/6,7.5,1.25)||m(h[1]*Math.PI/30,11.5,.85)||d<1.8)return [[40,32,40],0,0,40];const q=a*6/Math.PI,z=Math.abs(q-Math.round(q));return [z<.17&&d>10.2&&d<12.8?[70,52,48]:d>12.6?[214,198,160]:[242,232,204],0,0,40];});});
  const fen=j=>T=>{T.f((x,y)=>[[226,216,194],0,0,40]);T.r(6,5,52,70,[j?200:10,0,0],0,0,0,255);T.r(30,5,4,70,[226,216,194]).r(6,36,52,3,[226,216,194]);for(const X of [0,50])T.r(X,0,14,80,[140,40,46],0,0,20).r(X+3,0,2,80,[104,26,34]).r(X+9,0,2,80,[104,26,34]).r(X+6,0,1,80,[176,66,66]);T.r(0,0,64,5,[196,156,70]);};add('fenetre',fen(0));add('fenetrej',fen(1));
  const FINS={pignon:finPignon,ardoise:finArdoise,papier:finPapier,tache:finTache,lambris:(x,y)=>.95+grain(x>>4,y,65)*.08,issue:finIssue,haie:finHaie,haief:finHaie,carreaux:finCarreau,mpalier:(x,y)=>.95+grain(x,y>>3,94)*.08,mpeigne:(x,y)=>.97+grain(x,y,86)*.05,mgrille:(x,y)=>.95+grain(x>>1,y,92)*.08,mavis:(x,y)=>.97+grain(x,y,86)*.05,cvoute:finCarreau,cvoute2:finCarreau2,carraff:finCarreau,carreaux2:finCarreau2,mverte2:finCarreau2,mjaune2:(x,y,c,m,v)=>c[2]<150?.96+grain(x,y,86)*.07:finCarreau2(x,y,c,m,v),mfumer:(x,y)=>.96+grain(x,y,86)*.07,mextinct:(x,y)=>.96+grain(x,y,86)*.07,mverte:finCarreau,mjaune:(x,y,c)=>c[2]<150?.96+grain(x,y,86)*.07:finCarreau(x,y,c),livres:(x,y)=>.95+grain(x,y,90)*.08,craie:null,fenetre:null,fenetrej:null,salon:(x,y)=>.96+grain(x,y,89)*.07,salon1:(x,y)=>.96+grain(x,y,89)*.07,salon2:(x,y)=>.96+grain(x,y,89)*.07,sclose:(x,y)=>.95+grain(x>>3,y,88)*.1,sclose1:(x,y)=>.95+grain(x>>3,y,88)*.1,sclose2:(x,y)=>.95+grain(x>>3,y,88)*.1,sverte:(x,y)=>.95+grain(x>>3,y,88)*.1,sverte1:(x,y)=>.95+grain(x>>3,y,88)*.1,sverte2:(x,y)=>.95+grain(x>>3,y,88)*.1,mbois:(x,y)=>.97+grain(x,y,91)*.05,mbuffet:(x,y)=>.97+grain(x,y,91)*.05,marmoire:(x,y)=>.97+grain(x,y,91)*.05,mbureau:(x,y)=>.97+grain(x,y,91)*.05,mcommode:(x,y)=>.97+grain(x,y,91)*.05,mtissu:(x,y)=>.97+grain(x,y,91)*.05,mlit:(x,y)=>.97+grain(x,y,91)*.05,gravure:(x,y)=>.97+grain(x,y,91)*.05,blanc:null,store:(x,y)=>.95+(x&1)*.05,grille:null,feuille:(x,y,c)=>.85+grain(x,y,71)*.3,morris:(x,y)=>.95+grain(x,y,72)*.08};
  add('mverte',T=>{carr(T);T.r(10,8,44,72,[24,54,40]).r(13,12,38,68,[46,150,92],0,0,90).r(31,12,2,68,[24,84,54]);for(const X of [16,35])T.r(X,20,12,24,VERRE,0,0,220);T.r(28,48,2,6,[250,230,140],0,0,255).r(34,48,2,6,[250,230,140],0,0,255).r(14,1,36,8,[16,54,34],0,255,0).r(17,3,30,4,[190,255,210],0,255,0);});
  for(const k in n)if(/^(aff|por)/.test(k))FINS[k]=(x,y)=>.97+grain(x,y,87)*.05;
  for(const k in n)L[n[k]]=double(L[n[k]],k in FINS?FINS[k]:finMur);
  if(L.length>SOLS)throw new Error('trop de textures de murs : '+L.length);
  return {L,n};
}
function peintSols(){
  const L=[],n={};const add=(nom,f)=>{const T=new Toile(128,128);f(T);n[nom]=L.length;L.push(T);};
  add('paves',T=>T.f((x,y)=>{const l=y>>3,X=(x+(l&1)*5+((l*7)%3))%10,Y=y%8,j=X===9||Y===7,c=hache(l,((x+(l&1)*5+((l*7)%3))/10|0)%12,6)%7,b=X===0||Y===0;return [j?[38,40,54]:ton([104,106,128],.72+c*.06+(b?.14:0)),0,0,j?40:150];}));
  add('dalles',T=>T.f((x,y)=>{const l=y>>5,X=(x+(l&1)*16)%32,Y=y%32,j=X===31||Y===31;return [j?[74,72,82]:ton([148,144,150],.86+hache(l,(x+(l&1)*16)>>5,8)%5*.05+rnd()*.05+(X===0||Y===0?.08:0)),0,0,j?20:80];}));
  add('rond',T=>T.f((x,y)=>{const l=y>>3,X=(x+(l&1)*4)%8,j=X===7||y%8===7;return [j?[38,40,54]:ton([104,106,128],.72+hache(l,(x+(l&1)*4)>>3,2)%7*.06),0,0,j?40:150];}));
  add('gravier',T=>T.f((x,y)=>[ton([88,88,104],.7+rnd()*.5),0,0,20]));
  add('moquette',T=>T.f((x,y)=>{const w=Math.PI/32,q=.5+.5*Math.sin(x*w*2)*Math.sin(y*w*2),o=.5+.5*Math.sin(x*w+2)*Math.sin(y*w+1);return [ton([71,61,46],.55+.055*(4+4*rnd()+2.2*q+1.3*o)),0,0,14];}));
  add('plafond',T=>T.f((x,y)=>{const X=x%32,Y=y%32,j=X===31||Y===31;return [ton([185,174,124],j?.6:X===0||Y===0?.93:.8+.1*rnd()-(hache(x,y,3)%17===0?.12:0)),0,0,10];}));
  add('allee',T=>T.f((x,y)=>{const c=hache(x>>1,y>>1,41)%9;return [ton([188,164,124],.76+c*.035+rnd()*.07),0,0,16];}));
  add('herbe',T=>T.f((x,y)=>{const c=hache(x>>1,y>>2,42)%7,b=hache(x,y>>1,43)%5;return [ton([96,146,70],.66+c*.05+b*.03),0,0,10];}));
  add('quai',T=>T.f((x,y)=>{const c=hache(x,y,44)%7;return [ton([112,116,118],.74+c*.05),0,0,130];}));
  add('voute',T=>T.f((x,y)=>{const c=hache(x>>1,y>>1,45)%5;return [[218+c*3,222+c*2,217+c*2],0,0,40];}));
  add('tache',T=>T.f((x,y)=>[ton([60,64,78],.8+rnd()*.3),0,0,60]));
  add('parquet',T=>T.f((x,y)=>{const u=(x+y)&31,v=(x-y+128)&31,h=((x+y>>5)+(x-y+128>>5))&1,a=h?u:v,b=h?(x-y+128)>>2:(x+y)>>2,j=(h?(x-y+128)&3:(x+y)&3)===0||a===0;return [j?[70,44,30]:ton([150,98,60],.8+hache(b,h,(x>>5)*7+(y>>5),46)%6*.06),0,0,j?40:140];}));
  add('parquet1',T=>T.f((x,y)=>{const l=y>>4,X=(x+(l*37)%64)&63,j=(y&15)===15||X===63;return [j?[38,26,20]:ton([104,70,46],.78+(hache(l,(x+(l*37)%64)>>6,47)%6)*.07+((x*3+y*7)%17===0?-.08:0)),0,0,j?40:150];}));   // le bureau : longues lames sombres
  add('parquet2',T=>T.f((x,y)=>{const a=Math.sin(x*.2)*Math.sin(y*.2),f=((x&31)-15)**2+((y&31)-15)**2;return [ton(f<8?[132,120,120]:f<18?[88,88,104]:[104,102,114],.86+rnd()*.2+.05*a),0,0,10];}));                                             // la chambre : moquette gris bleuté
  add('moulure',T=>T.f((x,y)=>{const X=x&63,Y=y&63,e=Math.min(X,Y,63-X,63-Y);return [e===0?[166,154,132]:e===8||e===11?[186,174,150]:e===9?[236,228,208]:[220,210,188],0,0,20];}));
  const pave=(x,y)=>{const l=y>>4,D=((l&1)*5+((l*7)%3))*2,X=(x+D)%20,Y=y&15,b=hache(l,((x+D)/20|0)%12,6),u=Math.min(X,18-X),v=Math.min(Y,14-Y);if(X>=19||Y===15||(u<=0&&v<=0))return [34,36,50];const r=u<=1||v<=1;return ton([104,106,128],.70+(b%7)*.06+(Y<=1||X<=1?.16:0)-(Y>=13||X>=17?.14:0)+(r?0:.03)+(grain(x,y,73)-.5)*.10);},
    dalle=(x,y)=>{const l=y>>6,X=(x+(l&1)*32)%64,Y=y&63,b=hache(l,(x+(l&1)*32)>>6,8);if(X===63||Y===63)return [70,68,78];return ton([148,144,150],.85+(b%5)*.05+(Y===0||X===0?.11:0)-(Y===62||X===62?.1:0)+(grain(x,y,74)-.5)*.07-(grain(x>>1,y>>1,75)<.02?.12:0));},
    rond=(x,y)=>{const l=y>>4,X=(x+(l&1)*8)&15,Y=y&15,b=hache(l,(x+(l&1)*8)>>4,2);if(X===15||Y===15)return [34,36,50];return ton([104,106,128],.72+(b%7)*.06+(Y<=1||X<=1?.15:0)-(Y>=13?.14:0)+(grain(x,y,76)-.5)*.10);},
    F={paves:pave,dalles:dalle,rond:rond,herbe:(x,y)=>.86+(hache(x,y>>2,77)%9)*.03,allee:(x,y)=>.88+grain(x,y,78)*.22-(grain(x>>1,y>>1,79)<.05?.16:0)};
  for(const k in n)L[n[k]]=double(L[n[k]],F[k]||((x,y)=>.95+grain(x,y,80)*.09));
  if(L.length>255-SOLS)throw new Error('trop de textures de sols : '+L.length);
  return {L,n};
}
