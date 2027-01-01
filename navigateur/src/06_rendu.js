// ---------------------------------------------------------------------------------------------
// Rendu. Une seule projection sert aux trois géométries : depuis l'oeil (0,0,0,1), les rayons
// lumineux sont des géodésiques, et un point (x,y,z,w) se voit dans la direction (x,y,z).
// La profondeur utilisée est w/(-z), c'est-à-dire coth d, 1/d ou cot d le long d'un rayon : elle est
// strictement décroissante jusqu'au point opposé de l'oeil.
// ---------------------------------------------------------------------------------------------
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aUV;layout(location=3) in vec4 aC;layout(location=4) in uvec4 aM;
layout(location=5) in mat4 iM;layout(location=9) in vec4 iT;layout(location=10) in vec4 iL;
uniform vec4 uF;uniform vec4 uLa[6];
invariant gl_Position;out vec4 vP;out vec4 vN;out vec2 vUV;out vec3 vC;flat out ivec2 vM;flat out vec4 vT;flat out vec4 vL;flat out vec4 vLp[3];out vec4 vMod;out vec2 vTrou;out float vCiel;
void main(){vP=iM*aP;vCiel=aN.y;vN=iM*aN;vUV=aUV;vC=aC.rgb;vM=ivec2(aM.x,aM.y);vT=iT;vL=iL;for(int i=0;i<3;i++)vLp[i]=iM*uLa[iL.y>.5?i+3:i];vMod=aP;vTrou=iL.w>.5?vec2(iT.x*aP.x+iT.y*aP.z,iT.x*aP.z-iT.y*aP.x)/aP.w:vec2(9.);   // chaussée percée par une bouche de métro : position dans la trémie
gl_Position=vec4(vP.x*uF.x,vP.y*uF.y,-vP.z*uF.z+vP.w*uF.w,-vP.z);}`;
// passe de profondeur : décide d'abord quel pixel est visible, pour ne calculer la lumière qu'une fois par pixel
const FP=`#version 300 es
precision mediump float;precision highp int;precision mediump sampler2DArray;in vec2 vUV;in vec4 vMod;in highp vec2 vTrou;flat in ivec2 vM;uniform sampler2DArray uB;uniform float uMiroir;uniform int uTr[8];out vec4 o;
void main(){if(uMiroir>.5&&vMod.y<-1e-4||abs(vTrou.x)<1.&&abs(vTrou.y)<${TREMIE.l/TREMIE.a})discard;int l=vM.x;if(vM.y!=5&&(l==uTr[0]||l==uTr[1]||l==uTr[2]||l==uTr[3]||l==uTr[4]||l==uTr[5]||l==uTr[6]||l==uTr[7])&&texture(uB,vec3(vUV,float(l))).b>.5)discard;o=vec4(0);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2D;
in vec4 vP;in vec4 vN;in vec2 vUV;in vec3 vC;flat in ivec2 vM;flat in vec4 vT;flat in vec4 vL;flat in vec4 vLp[3];in vec4 vMod;in vec2 vTrou;in float vCiel;
uniform sampler2DArray uA,uB,uSA,uSB;uniform sampler2D uPl,uRef,uSp;uniform float uK,uR,uT,uMiroir;uniform vec3 uBrume,uAmb,uLampe,uLune;uniform vec4 uDens;uniform vec2 uTaille;uniform float uStyle,uPortee,uPluie,uBloc;uniform vec4 uRue;
uniform vec4 uJoint;uniform float uLQ[6],uRf[6],uLu,uCi,uNe,uQp;uniform int uHe,uEn;uniform vec4 uLP[6];uniform vec4 uLC[6];uniform int uNL,uNA;uniform float uFo,uDel,uCon,uJau,uDem,uCr,uMet;uniform int uNP,uNZ;uniform vec4 uZP[3],uZC[3];uniform vec3 uTeinte;uniform ivec2 uPav;uniform vec4 uMain;
out vec4 o;
float form(vec4 a,vec4 b){return dot(a.xyz,b.xyz)+uK*a.w*b.w;}
float asinhk(float s,float c){return uK<0.?asinh(s):uK>0.?atan(s,c):s;}
float ha(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
// une lampe : distance courbe d, facteur 1/S(d) ; la corde q donne S(d) sans fonction hyperbolique, et l'on ne calcule rien hors de portée (qm = corde de la portée)
vec3 lampe(vec4 p,vec4 n,vec4 L,vec3 c,float portee,float qm){vec4 D=L-p;float q=max(1e-9,dot(D.xyz,D.xyz)+uK*D.w*D.w);if(q>=qm)return vec3(0);
 float x=sqrt(q)*.5,d=uK<0.?2.*asinh(x):uK>0.?2.*asin(min(1.,x)):2.*x,s=uK==0.?2.*x:2.*x*sqrt(max(0.,1.-uK*x*x));float m=d*uR/portee;if(m>=1.)return vec3(0);float ci=max(0.,form(n,D)/max(s,1e-5));float a=1.-m*m;return c*(.18+.82*ci)*a*a/(1.+m*m*7.);}
float reflet(vec4 p,vec4 n,vec4 R,vec4 L,float portee,float g){float f=form(p,L);vec4 T=uK==0.?L-p:L-uK*p*f;float tl=sqrt(max(1e-9,form(T,T))),m=(uK<0.?asinh(tl):uK>0.?atan(tl,uK*f):tl)*uR/portee;if(m>2.2)return 0.;
 vec4 h=T/tl-R;h/=sqrt(max(1e-9,form(h,h)));float q=clamp(form(h,n)+g,0.,1.);return (pow(q,mix(70.,150.,uPluie))*.85+pow(q,16.)*.16)*(1.+.7*uPluie)/(1.+m*m*1.6);}
// l'éclairage de la console, avec ses propres tables : une façade est sa teinte fois l'une de six lumières (de l'ombre au pied du réverbère), le sol a seize niveaux
const vec3 FL[6]=vec3[6](vec3(.40,.42,.60),vec3(.50,.52,.72),vec3(.62,.58,.68),vec3(.86,.72,.66),vec3(1.12,.90,.70),vec3(1.38,1.08,.76));
const vec3 FE[8]=vec3[8](vec3(.478,.227,.110),vec3(.722,.416,.149),vec3(.851,.541,.188),vec3(.941,.659,.243),vec3(1.,.761,.345),vec3(1.,.839,.486),vec3(1.,.910,.659),vec3(1.,.965,.847));   // fenêtres allumées
const vec3 CY[5]=vec3[5](vec3(.031,.122,.298),vec3(.067,.227,.471),vec3(.165,.384,.643),vec3(.475,.655,.831),vec3(.827,.894,.949));   // l'encre bleue
const vec3 TJ[7]=vec3[7](vec3(.60,.585,.58),vec3(.68,.665,.65),vec3(.77,.755,.73),vec3(.87,.85,.81),vec3(1.,.96,.88),vec3(1.17,1.08,.90),vec3(1.42,1.19,.74));   // couloirs : de la pénombre au pied du plafonnier
// La vue par la fenêtre de l'appartement : on prolonge le regard derrière la vitre jusqu'à des plans de plus en plus lointains (balcon, immeuble d'en face, toits, ville), et la lune à l'infini.
// P : le point de la vitre, en mètres ; g : le regard, en mètres de côté et de haut par mètre de profondeur ; j : de jour.
float ens(float v,float a,float b){return step(a,v)*step(v,b);}
vec3 vue(vec2 P,vec2 g,float j){
 vec3 c=mix(mix(vec3(.30,.24,.42),vec3(.07,.09,.24),smoothstep(-.05,.75,g.y)),mix(vec3(.86,.88,.92),vec3(.46,.64,.86),smoothstep(-.05,.8,g.y)),j);
 if(j<.5){vec2 q=g*34.,i=floor(q);if(ha(i+3.)>.955&&length(fract(q)-.5)<.2)c=vec3(.86,.88,1.);}
 vec2 m=g-(j<.5?vec2(.24,.40):vec2(-.35,.55));float d=length(m);if(d<.085)c=j<.5?mix(vec3(.98,.95,.82),vec3(.82,.78,.70),step(length(m-vec2(-.03,.02)),.026)+step(length(m-vec2(.03,-.03)),.018)):vec3(1.,.98,.88);else c+=(j<.5?vec3(.20,.19,.17):vec3(.0))*exp(-(d-.085)*9.);
 for(int k=0;k<4;k++){float D=k==0?85.:k==1?42.:k==2?19.:8.;vec2 q=P+g*D;float l=k==0?9.:k==1?7.:k==2?8.:11.,i=floor(q.x/l),x=q.x-i*l,r=ha(vec2(i,float(k)*7.+1.)),H=(k==0?9.:k==1?6.:k==2?2.6:-1.)+r*(k==0?9.:k==1?5.:3.2);
  float t=H+1.9*min(1.,min(x,l-x)/1.2),ch=ens(x,l*.2+r,l*.2+r+.9)*step(q.y,t+1.3);if(q.y>=t&&ch<.5)continue;      // un toit à la Mansart et sa cheminée
  vec3 e=q.y>H?(j>.5?vec3(.40,.45,.55):vec3(.085,.10,.20)):j>.5?mix(vec3(.80,.70,.58),vec3(.70,.50,.42),r):mix(vec3(.13,.12,.24),vec3(.20,.14,.24),r);if(ch>.5&&q.y>=H)e=j>.5?vec3(.62,.40,.34):vec3(.17,.09,.14);if(abs(q.y-H)<.12)e=j>.5?vec3(.90,.86,.78):vec3(.27,.25,.38);
  vec2 w=vec2(x/1.55,(q.y-H)/2.7),iw=floor(w),fw=w-iw;if(q.y<H-.2&&ens(fw.x,.27,.73)*ens(fw.y,.24,.82)>.5&&x>.5&&x<l-.5){float o=ha(iw+vec2(i*5.,float(k)*9.));e=j>.5?vec3(.30,.36,.48):o>.62?mix(vec3(1.,.72,.32),vec3(1.,.88,.6),fract(o*9.)):vec3(.06,.07,.16);if(ens(fw.x,.475,.525)>.5)e*=.55;}
  c=mix(e,j>.5?vec3(.80,.82,.84):vec3(.19,.17,.33),k==0?.62:k==1?.40:k==2?.17:0.);}
 {vec2 q=P+g*.34;if(q.y<1.62&&(mod(q.x,.13)<.022||q.y>1.57||abs(q.y-1.36)<.014||abs(length(vec2(mod(q.x,.26)-.13,q.y-1.465))-.075)<.013))c=j>.5?vec3(.13,.15,.18):vec3(.035,.035,.07);}
 return c;}
float bay4(vec2 q){ivec2 p=ivec2(q)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[p.y*4+p.x])+.5)/16.-.5;}
float pres(vec4 p,vec4 L,float portee,float qm){vec4 D=L-p;float q=max(1e-9,dot(D.xyz,D.xyz)+uK*D.w*D.w);if(q>=qm)return 0.;float x=sqrt(q)*.5,m=(uK<0.?2.*asinh(x):uK>0.?2.*asin(min(1.,x)):2.*x)*uR/portee;return m>=1.?0.:(1.-m*m)*(1.-m*m);}
void main(){
 vec4 p=vP;float f=form(p,p);if(uK!=0.)p/=sqrt(max(abs(f),1e-9));vec4 n=vN;n/=sqrt(max(abs(dot(n.xyz,n.xyz)+uK*n.w*n.w),1e-9));
 if(uMiroir>.5&&vMod.y<-1e-4||abs(vTrou.x)<1.&&abs(vTrou.y)<${TREMIE.l/TREMIE.a})discard;
 float d=asinhk(length(p.xyz),p.w)*uR;
 float vu=uK==0.?-dot(n.xyz,p.xyz)/max(1e-6,length(p.xyz)):uK*n.w/max(1e-6,length(p.xyz));if(vu<0.){n=-n;vu=-vu;}   // vu : cosinus de l'angle avec le rayon visuel ; face tournée vers l'oeil
 int kind=vM.y,l=vM.x;vec4 a,b;
 if(kind==${K_PLAQUE}){a=vec4(texture(uPl,vec2(vUV.x,vUV.y)*vec2(.5,1./32.)+vT.xy).rgb,0.);b=vec4(0,.3,0,1);}
 else if(kind==${K_SPRITE}){vec2 k=(floor(gl_FragCoord.xy/uBloc)+.5)*uBloc-gl_FragCoord.xy;a=texture(uSp,vUV+dFdx(vUV)*k.x+dFdy(vUV)*k.y);   // les personnages gardent un grain de 320 x 256
  if(a.a<.3)discard;b=vec4(0,.1,0,a.a<.9?1.:0.);b.a=b.a;}
 else if(l>=${SOLS}){vec3 t=vec3(vUV,float(l-${SOLS}));if(uJoint.w>0.&&(l==int(uJoint.y)||l==int(uJoint.z))){vec2 q=vMod.xz/vMod.w;t.xy=vec2(vT.x*q.x+vT.y*q.y,vT.x*q.y-vT.y*q.x)*uJoint.w;}   // pièces à quatre portes : la texture est posée dans le disque de Klein de la pièce entière
 a=texture(uSA,t);b=texture(uSB,t);}else{vec3 t=vec3(vUV,float(l));a=texture(uA,t);b=texture(uB,t);}
 bool baie=kind==${K_BAIE}&&b.b>.5;if(b.b>.5&&!baie)discard;
 bool encre=kind==${K_SPRITE};
 vec3 c=a.rgb*vC;float glow=0.;
 // carrelage du métro : dans le modèle de Klein (x/w), les géodésiques sont les droites. Trois familles x·u = n·pas, à 120 degrés, se coupent
 // toujours trois par trois et sont invariantes par la rotation de la salle : aucun joint ne se brise d'un tiers de salle à l'autre.
 if(uJoint.x>0.&&(l==int(uJoint.y)||l==int(uJoint.z))){bool so=l==int(uJoint.y);vec2 q=vMod.xz/vMod.w;float pas=so?uJoint.x:uJoint.x/3.,m=1e9,t=0.,nq=sqrt(1.+uK*dot(q,q));
  for(int j=0;j<3;j++){vec2 e=j==0?vec2(0.,-1.):vec2(j==1?.8660254:-.8660254,.5);float x=dot(q,e)/pas,r=floor(x+.5);m=min(m,abs(x-r)*pas/(nq*sqrt(1.+uK*r*r*pas*pas)));t+=ha(vec2(floor(x),so?7.:3.));}   // sh ou sin de la distance au joint
  m*=uR;float la=so?.007:.006,f=max(1e-4,fwidth(m)),li=(1.-smoothstep(la,la+f*.8,m))*min(1.,la*3./f);c*=so?.84+.3*fract(t*1.7):.95+.08*fract(t*1.7);c=mix(c,c*(so?.36:.66),li);}
 if(kind==${K_FACADE}){vec3 te=vT.rgb;float g=dot(te,vec3(.33));te=max(vec3(.02),mix(vec3(g),te,mix(1.22,1.,uDel)))*mix(1.12,1.,uDel);c=mix(c,vec3(dot(c,vec3(.33))*.5+.33),.55*a.a*uDel);c*=mix(vec3(1),te,a.a);}   // délavé : la couleur du bâtiment se devine, et la brique s'efface
 if(kind==${K_FEUILLE})c*=vT.rgb;
 vec3 am=uAmb;if(kind==${K_FACADE}||kind==${K_FEUILLE})am=mix(uAmb,vec3(dot(uAmb,vec3(.33))),mix(.72,.3,uDel))*mix(1.75,1.55,uDel);                 // la nuit bleuit la rue, mais une façade garde sa couleur, même loin d'une lampe
 vec3 L=am*(.72+.28*n.y)*(1.-uCon);L+=(1.-uCon)*uLune*max(0.,dot(n.xyz,normalize(vec3(.35,.8,.3))));
 bool sol=l>=${SOLS}||kind==${K_SOL};if(uCon>.5&&l>=${SOLS})c*=l==uPav.x||l==uPav.y?vec3(.72,.75,.95):vec3(.77,.77,.90);
 // la neige : elle tient sur ce qui regarde le ciel. Des plaques au grain fixe (il ne glisse pas quand on marche), épaisses sur l'herbe, minces sur la chaussée, où deux ornières restent noires.
 // Le repère est celui de la rue la plus proche ; sur la bissectrice et au milieu de la rue, où il change, le motif ne dépend plus que d'une distance, la même des deux côtés : aucune couture.
 float sn=0.;if(uNe>.5&&(sol||vCiel>.42)&&vMod.y>-1e-4&&(sol||kind==${K_FACADE}||kind==${K_UNI}||kind==${K_FEUILLE})){
  vec2 q=vMod.xz,q1=vec2(uRue.x*q.x+uRue.y*q.y,uRue.x*q.y-uRue.y*q.x);float dq=(q.y-q1.y)*uR;if(dq>0.)q=q1;float bo=(-q.y*uRue.z-vMod.w*uRue.w)*uR;q*=uR;vec2 z=floor(q*20.)/20.;float g=vT.w;
  float x=abs(z.x),kt=l>=${SOLS}?smoothstep(2.3,3.3,x):0.,n0=kt<1.?bruit(z*.55+g*61.)*.58+bruit(z*1.9+g*23.)*.42:0.;if(kt>0.)n0=mix(n0,bruit(z*.55+18.3)*.58+bruit(z*1.9+6.9)*.42,kt);      // près des maisons et dans les squares, le même motif d'un morceau de sol à l'autre
  float y=floor(length(q)*20.)/20.;
  n0=mix(n0,bruit(vec2(y*.6,31.))*.58+bruit(vec2(y*1.9,17.))*.42,smoothstep(1.1,.1,abs(dq)));n0=mix(n0,bruit(vec2(x*.6,3.))*.58+bruit(vec2(x*1.9,7.))*.42,smoothstep(-1.5,-.1,bo));
  bool ro=l==uPav.x||l==uPav.y;float th=l==uHe?.36:ro?.56+.12*smoothstep(.45,.1,abs(x-.95)):l>=${SOLS}?.47:.38,m=smoothstep(th-.03,th+.11,n0);
  sn=mix(step(ha(floor(q*20.)+5.),m),m,smoothstep(7.,18.,d));c=mix(c,vec3(.90,.94,1.)*(.94+.06*ha(floor(q*20.)+9.)),sn*(l==uHe?.86:.93));}
 // le métro : la lumière d'une section anormale (éteinte, rouge, rosée) ne s'arrête pas au bord de sa salle, elle se fond sur quelques mètres dans le sas
 vec3 at=vec3(1.);float hl=vL.x;if(uMet>.5&&uNZ>0){for(int i=0;i<3;i++){if(i>=uNZ)break;if((int(vL.y+.5)>>i&1)==0)continue;vec4 D=uZP[i]-p;float x=sqrt(max(1e-9,dot(D.xyz,D.xyz)+uK*D.w*D.w))*.5,m=(uK<0.?2.*asinh(x):uK>0.?2.*asin(min(1.,x)):2.*x)*uR;at*=mix(uZC[i].rgb,vec3(1.),smoothstep(uZC[i].w-2.5,uZC[i].w+4.8,m));}
  float lz=max(at.r,max(at.g,at.b));hl*=lz;at/=lz;}
 float e=hl*(.94+.06*sin(uT*7.+vT.w*50.)*sin(uT*3.1+vT.w*20.));
 if(e>0.&&uCon<.5&&uMet<.5)for(int i=0;i<3;i++){if(i>=uNA)break;L+=lampe(p,n,vLp[i],uLampe*uFo*e,vL.z,uQp);}
 for(int i=0;i<6;i++){if(i>=uNL)break;if(i<uNP&&vL.y>.5&&int(vL.y+.5)!=i+1)continue;L+=lampe(p,n,uLP[i],uLC[i].rgb,uLC[i].w,uLQ[i]);}
 {float q=d/uMain.w;if(q<1.)L+=uMain.rgb*(uMet>.5?.16:uJau>.5&&kind!=${K_PORTE}?.4:mix(1.,.12,uCon))*(1.-q*q)*(1.-q*q)*(.35+.65*max(0.,-dot(n.xyz,normalize(p.xyz))));}
 bool vieux=uJau>.5&&kind==${K_PORTE};float creux=0.;
 if(uDem>0.){vec4 D=vLp[0]-p;float x=sqrt(max(1e-9,dot(D.xyz,D.xyz)+uK*D.w*D.w))*.5,m=(uK<0.?2.*asinh(x):uK>0.?2.*asin(min(1.,x)):2.*x)*uR/uDem;creux=smoothstep(.42,1.03,m);if(l<${SOLS}&&vT.w>.35)creux*=vieux?0.:.45;}   // 0 sous le plafonnier, 1 à mi-chemin de la lampe suivante : les deux moitiés du couloir se rejoignent sur la même ombre. Le mur d'une porte en prend moins, et la porte pas du tout
 if(uJau>.5&&!vieux){   // les couloirs : une pénombre permanente et une nappe chaude sous chaque plafonnier ; quand il lâche, seule la nappe s'éteint. Sept tons, posés par touches (grain peint sur les murs, il ne glisse pas quand on marche)
  float lu=max(0.,dot(L-am*(.72+.28*n.y),vec3(.3,.45,.25))),lo=1.-smoothstep(.5,1.3,d/uR);vec2 z=vUV*vec2(128.,l>=${SOLS}?128.:160.);
  float t=1.3-1.2*creux+5.6*(1.-exp(-(l>=${SOLS}?2.7:2.6)*lu))+(bruit(vUV*vec2(3.1,2.3)+3.)*.65+bruit(vUV*vec2(8.,6.)+11.)*.35-.5)*1.7*lo+((ha(floor(z))-.5)*.85+(ha(floor(z*.5)+7.)-.5)*.35)*lo;
  L=(kind==${K_UNI}||l>=${SOLS}?TJ[int(clamp(t,0.,6.))]:vec3(kind==${K_ENSEIGNE}?1.08:.72+.5*(1.-exp(-lu))));if(kind==${K_UNI}&&l<${SOLS})L*=vT.rgb;
  if(kind==${K_SOL})L=vec3(.90+.06*float(min(int(clamp(t*.8,0.,6.)),4)));}   // la moquette, gris sombre tirant sur le brun, reçoit une nappe discrète
 if(uJau>.5&&kind!=${K_ENSEIGNE}&&kind!=${K_LAMPE}&&kind!=${K_FEU}&&kind!=${K_PLAQUE}){L*=1.-(vieux?.32:.37)*creux;if(kind==${K_UNI}&&l<${SOLS})L*=1.-.24*(1.-smoothstep(.0,.13,vUV.y));}
 if(uCon>.5&&!encre){float s=0.;if(e>0.)for(int i=0;i<3;i++)s=max(s,pres(p,vLp[i],vL.z,uQp));s*=e*(uStyle>1.5?.5:1.);float tr=bay4(gl_FragCoord.xy/uBloc)*.7;
  if(sol){float q=floor((.2+.8*s)*15.+.5+tr)/15.;L=L*.22+(.38+.5*q)*uTeinte+vec3(1.,.765,.416)*max(0.,q-.2)*(l<${SOLS}?.75:1.75);}
  else{float q=step(0.,dot(n.xyz,vec3(.35,.3,.3)))+4.4*s;int i=int(clamp(floor(q+.5+tr),0.,5.));L=L*.22+FL[i]*mix(uTeinte,vec3(1.),float(i)/5.);}}
 if(uMet>.5&&kind!=${K_FEU}&&kind!=${K_LAMPE}&&kind!=${K_PLAQUE}){   // le métro : deux lignes de tubes éclairent d'un bout à l'autre ; les murs sont vifs à hauteur d'homme, plus gris en bas et au-dessus des rampes, le plafond reste dans l'ombre
  float al=min(1.,e),h=(1.-vUV.y)*2.8,x=(h-1.95)/1.05,pr=kind==${K_FACADE}?(.40+.44*exp(-x*x))*(1.-.42*smoothstep(2.42,2.72,h)):kind==${K_SOL}?.72:l>=${SOLS}?.40:mix(.74,.98,smoothstep(0.,.5,-n.y));
  L=(uLampe*al*pr*(1.-.14*creux)+am*(.32+.22*(1.-al)))*at+max(vec3(0.),L-am*(.72+.28*n.y))*.85;if(encre)L*=.9;
  float rz=smoothstep(.3,.6,1.-at.g);if(rz>0.)L*=mix(1.,kind==${K_FACADE}?mix(.82,1.12,smoothstep(.1,2.6,h)):kind==${K_SOL}?1.15:n.y<-.02?mix(.8,1.45,clamp((vC.r-.92)/.08,0.,1.)):1.,rz);}      // lampes rouges : un peu plus de lumière près des tubes ; la matière (joints, biseaux, affiches) reste lisible
 if(uDem>0.&&uJau<.5&&uMet<.5&&kind!=${K_FEU}&&kind!=${K_LAMPE}&&kind!=${K_PLAQUE}){   // métro et appartement : la lumière sature en douceur (on garde les joints du carrelage au pied des lampes), puis se creuse entre deux plafonniers
  float lm=max(L.r,max(L.g,L.b));if(lm>.72)L*=(.72+.36*(1.-exp(-(lm-.72)/.62)))/lm;L*=1.-uCr*creux;
  if(kind==${K_FACADE})L*=(1.-.26*(1.-smoothstep(0.,.13,vUV.y)))*(1.-.22*smoothstep(.84,1.,vUV.y));}
 if(sn>0.&&sol)L=mix(L,mix(vec3(.50,.55,.70),vec3(1.05,1.03,1.),smoothstep(.30,1.45,dot(L,vec3(.33)))),sn);      // la neige renvoie toute la lumière : bleue dans l'ombre, presque blanche sous un réverbère
 if(vieux&&l==uEn){float lm=max(L.r,max(L.g,L.b));if(lm>.55)L*=(.55+.27*(1.-exp(-(lm-.55)/.45)))/lm;}      // le plâtre de l'atrium : la lumière y sature en douceur, sans virer au jaune sous la lampe
 if(encre)L=vL.z<.5?vec3(1.,.985,.96):clamp(L*.95,vec3(.56,.57,.64),vec3(1.06,1.02,.98));
 if(kind==${K_FACADE}&&b.r>.5){vec2 w=floor(vec2(vUV.x,-vUV.y+.0));float h=ha(w+floor(vT.w*913.)+3.);float on=step(h,uDens.x);
  vec3 cl=mix(vec3(1.,.72,.34),vec3(1.,.86,.6),ha(w+vT.w*77.));if(uStyle>1.5)cl=vec3(.8,.9,1.);
  cl=mix(cl,cl*vec3(1.,.95,.86),uDel);float tr=ha(floor(vUV*vec2(3.,2.))+h*9.);float fr=max(0.,1.-vu);
  float lu=dot(a.rgb,vec3(.3,.5,.2));vec3 li=b.r>.8?cl*(.16+mix(2.25,1.55,uDel)*lu+.10*tr)*(.8+.28*fract(vUV.y))+a.rgb*.35:a.rgb*vec3(1.35,1.05,.72)+cl*.05;if(uCon>.5){float z=clamp(.9+4.6*(1.-fract(vUV.y))+(lu-.28)*8.,0.,7.);int i=int(floor(z+bay4(gl_FragCoord.xy/uBloc)*.6+.5));li=b.r>.8?FE[clamp(i,0,7)]:a.rgb*vec3(1.2,1.,.8);c=mix(vec3(.078,.102,.22),vec3(.165,.208,.376),smoothstep(.1,.45,lu))*(.75+.25*L);c=mix(c+vec3(.05,.06,.10)*fr,li,on);}else c=mix(c*L+vec3(.05,.07,.13)*(1.+2.*fr),li,on);glow=on*smoothstep(.1,.3,lu)*.34;}
 else if(kind==${K_LAMPE}){c=mix(c*.18,c*mix(uLampe*1.35,uJau>.5?vec3(1.):vec3(1.,.95,.8),max(uCon,uJau)),min(1.,e))*mix(vec3(1.),at*vec3(1.,.72,.9)+vec3(0.,.08,.09)*(1.-at.g),.95);glow=min(1.,e*mix(1.,1.3,1.-at.g));}
 else if(kind==${K_VIT}){float on=step(ha(vec2(floor(vT.w*913.),floor(vUV.x)+5.)),max(.8,uDens.x));vec3 q=a.rgb*vC;c=mix(q*vec3(.20,.24,.42),q*vec3(1.42,1.20,.90),on);glow=on*(.05+.14*smoothstep(.45,.9,dot(q,vec3(.33))));}      // une boutique : sa lumière est peinte sur les objets ; fermée, il n'en reste que des silhouettes
 else if(baie){vec4 R=(p*p.w-vec4(0,0,0,1))/max(1e-5,length(p.xyz)),dx=dFdx(p),dy=dFdy(p);vec2 ux=dFdx(vUV),uy=dFdy(vUV);float de=ux.x*uy.y-uy.x*ux.y;vec4 Tu=(dx*uy.y-dy*ux.y)/de,Tv=(dy*ux.x-dx*uy.x)/de;Tu/=sqrt(max(1e-12,form(Tu,Tu)));Tv/=sqrt(max(1e-12,form(Tv,Tv)));
  float pr=max(.06,-form(R,n));c=vue(vec2(vUV.x*1.5,(1.-vUV.y)*1.8+.7),vec2(form(R,Tu),-form(R,Tv))/pr,a.r>.4?1.:0.);glow=.13;}
 else if(kind==${K_FEU}){glow=.6;}
 else if(kind==${K_NAPPE}){float on=step(ha(vec2(floor(vT.w*913.),floor(vUV.x)+5.)),max(.8,uDens.x)),x=fract(vUV.x),v=vUV.y,q=on*uCon*smoothstep(0.,.22,x)*smoothstep(1.,.78,x)*(1.-v)*(1.-v)*.62;if(bay4(gl_FragCoord.xy/uBloc)+.5>q)discard;c=mix(vC,vec3(1.,.74,.42),.55)*mix(.8,.5,v);glow=0.;}      // la lumière d'une vitrine sur le trottoir : des pixels chauds, de plus en plus rares
 else if(kind==${K_ENSEIGNE}||kind==${K_PLAQUE})c*=uMet>.5&&kind==${K_PLAQUE}?mix(.3,.98,min(1.,hl))*mix(vec3(1.),at,.85):vec3(clamp(dot(L,vec3(.33)),.62,1.));
 else if(kind==${K_SOL}){
  // flaques : repère de la rue la plus proche (le même pour les deux pâtés qui la bordent) ; rien sur la bissectrice, ni au caniveau, où ce repère change
  vec2 q=vMod.xz,q1=vec2(uRue.x*q.x+uRue.y*q.y,uRue.x*q.y-uRue.y*q.x);float dq=q.y-q1.y;if(dq>0.)q=q1;float bo=(-q.y*uRue.z-vMod.w*uRue.w)*uR;q*=uR;
  c*=L;vec2 u=gl_FragCoord.xy/uTaille;float no=bruit(q*.55+11.+vT.w*61.)*.65+bruit(q*1.7+vT.w*23.)*.35;float fl=smoothstep(.565,.635,no-.3*(1.-smoothstep(.0,1.1,abs(dq)*uR))-.3*(1.-smoothstep(.2,1.3,-bo)))*step(.001,uDens.y)*step(vMod.y*uR,.05);
  float fr=max(0.,1.-vu);float k=mix(uDens.z*(.25+.75*b.g),1.,fl)*(.22+.78*fr*fr);
  vec2 r=vec2(bruit(q*6.)-.5,bruit(q.yx*6.+5.)-.5)*(.012*(1.-fl)+.002);
  if(uPluie>.5){vec2 g=q*1.6;vec2 ic=floor(g);float ph=fract(uT*1.3+ha(ic));float rr=length(fract(g)-.5-(vec2(ha(ic+3.),ha(ic+7.))-.5)*.5);r+=fl*.02*smoothstep(.06,.0,abs(rr-ph*.4))*(1.-ph);}
  vec4 R=texture(uRef,u+r);c=mix(c*(1.-.35*fl),R.rgb*.92,clamp(k*uDens.w,0.,.93));glow=R.a*k*.4*uDens.w;}
 else if(encre&&b.a>.5){c*=1.06;glow=.2;}
 else c*=L;
 // le carrelage du métro, ciré : les tubes, les murs et les passants s'y reflètent, surtout de loin
 if(uCi>.5&&l==int(uJoint.y)){float fr=max(0.,1.-vu);vec2 g=vMod.xz/vMod.w*uR;vec4 R=texture(uRef,gl_FragCoord.xy/uTaille+(vec2(bruit(g*7.),bruit(g.yx*7.+5.))-.5)*.010);c=mix(c,R.rgb,(.07+.42*fr*fr)*(.6+.4*dot(R.rgb,vec3(.33))));glow=R.a*.25*fr*fr;}
 // le reflet des lampes sur les dalles et les pavés, sans lancer de rayon : le regard rebondit sur le sol, et l'on mesure s'il part vers la lampe. Vu de loin, il s'étire vers le joueur ; la pluie l'avive
 if(uLu>.5&&sol&&l!=uHe&&uJau<.5&&d<uR*2.6){vec4 R=(p*p.w-vec4(0,0,0,1))/max(1e-5,length(p.xyz));vec3 z=vec3(0);float g=(ha(floor(vMod.xz/vMod.w*uR*9.))-.5)*.006;
  for(int i=0;i<6;i++){if(i>=uNL)break;if(uRf[i]>0.)z+=uLC[i].rgb/max(uLC[i].r,max(uLC[i].g,uLC[i].b))*uRf[i]*reflet(p,n,R,uLP[i],uLC[i].w,g);}
  if(e>0.)for(int i=0;i<3;i++){if(i>=uNA)break;z+=uLampe*e*(uMet>.5?(uCi>.5?0.:.34):.62)*reflet(p,n,R,vLp[i],6.5,g);}
  c+=z*(.55+.45*dot(a.rgb,vec3(.33)))*(uMet>.5?at:vec3(1.))*(1.-.75*sn);}
 if(encre&&uStyle>1.5){float g=dot(c,vec3(.3,.5,.2));c=vT.x>1.5?mix(vec3(.45,.05,.08),vec3(1.,.42,.36),g*1.5):mix(vec3(.04,.10,.36),vec3(.93,.97,1.),smoothstep(.04,.62,g));}
 float b2=1.-exp(-pow(d/uPortee*2.1,1.35));if(uStyle>1.5||uPortee>300.)b2*=.42;if(kind==${K_FACADE})b2*=mix(.62,.95,uDel);
 if(uCon>.5){b2=clamp(1.-exp(-.95*d/uR)*1.02,0.,.93)*(uK>0.?(uStyle>1.5?.8:.5):1.);b2=floor(b2*24.+.5)/24.;if(glow>.12)b2*=mix(.45,1.,smoothstep(2.1,3.1,d/uR));if(uK<=0.)b2*=mix(1.,.4,smoothstep(300.,700.,uPortee));}
 if(uJau>.5){float bj=floor(clamp(1.-exp(-.82*d/uR)*1.02,0.,.93)*24.+.5)/24.;if(glow>.3)bj*=.45;b2=vieux?max(b2,bj*smoothstep(.45,1.1,d/uR)):bj;}   // de loin, le bois se fond dans la même brume que le papier
 vec3 br=uStyle>1.5&&uCon>.5?vec3(.177,.194,.38):uBrume;if(glow>.3&&uCon<.5)b2*=.75;
 if(uStyle>1.5&&!encre&&uCon<.5){float g=dot(c,vec3(.32,.5,.18));c=mix(vec3(.05,.13,.42),vec3(.80,.90,1.),smoothstep(.06,.85,g));}
 c=mix(c,br,b2);glow*=1.-b2;
 if(uStyle>1.5&&!encre&&uCon>.5){c=clamp(c,0.,1.);float w=clamp((c.r-c.b)*3.27-.7,0.,1.),z=pow(clamp((dot(c,vec3(.298,.555,.147))-.03)/.72,0.,1.),.66)*4.;int i=min(3,int(z));c=mix(mix(CY[i],CY[i+1],z-float(i)),vec3(1.),w);}   // le plan d'architecte : chaque couleur devient un bleu selon sa lumière, ce qui est allumé devient blanc
 o=vec4(c,vieux?2./255.:encre?max(glow,1./255.):glow);}`;
const VQ=`#version 300 es
precision highp float;out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
const FCIEL=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec4 uF;uniform vec4 uCam;uniform vec3 uC0,uC1,uC2;uniform vec4 uLu;uniform float uT,uEt,uMir;uniform vec3 uLcol;
float ha(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vec3((u*2.-1.)/uF.xy,-1.));float c=uCam.x,s=uCam.y;d=vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);if(uMir>.5)d.y=-d.y;
 float h=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
 vec3 col=mix(uC2,uC1,smoothstep(-.05,.28,h));col=mix(col,uC0,smoothstep(.2,1.,h));col=mix(col,uC0*.8,smoothstep(-.12,-.5,h));float g=0.;
 float a2=az+uCam.z;
 if(uEt>0.){vec2 q=vec2(a2*cos(h)*26.,h*26.);vec2 i=floor(q);float r=ha(i+7.);if(r>.86){vec2 f=fract(q)-.5-(vec2(ha(i+1.),ha(i+2.))-.5)*.6;float m=smoothstep(.10,.03,length(f))*(r-.86)*7.*(.7+.3*sin(uT*2.+r*90.));m*=smoothstep(.02,.3,abs(h));col+=m*vec3(.95,.95,1.)*uEt;g+=m*.4*uEt;}
  float n=br(vec2(a2*3.5,h*9.)+uT*.012)*.6+br(vec2(a2*9.,h*24.)-uT*.02)*.4;col=mix(col,mix(uC1,uC2,.6),smoothstep(.55,.8,n)*.45*(1.-smoothstep(.5,1.1,h)));}
 if(uLu.w>0.){float da=mod(az-uLu.x+3.14159,6.28318)-3.14159;if(uLu.w>1.){float cl=pow(max(0.,cos(da*.62)),7.)*exp(-max(0.,h-.05)*1.5);col+=vec3(.30,.36,.44)*cl*(uLu.w-1.);}      // la clarté de la lune : de tous les bouts de rue, le plus clair ramène à la Poste
  vec2 m=vec2(da*cos(uLu.y),h-uLu.y);float r=length(m)/uLu.z;
  if(r<1.){vec2 q=m/uLu.z;float cr=step(length(q-vec2(-.34,.30)),.30)+step(length(q-vec2(.30,-.02)),.22)+step(length(q-vec2(-.06,-.46)),.25)+step(length(q-vec2(.42,.46)),.13)+step(length(q-vec2(-.62,-.18)),.12);col=mix(uLcol,vec3(.86,.76,.62),min(1.,cr)*.85)*(1.-.16*smoothstep(.55,1.,length(q-vec2(-.25,.25))));g=.06;}else{col+=uLcol*(.20*exp(-(r-1.)*1.6)+.05*exp(-(r-1.)*.45));}}
 o=vec4(col,clamp(g,0.,1.));}`;
const VH=`#version 300 es
precision highp float;layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;uniform vec4 uF;out vec2 u;out vec3 c;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID>1&&gl_VertexID!=3?1.:-1.);u=q;c=aC.rgb;vec4 p=aP;p.xy+=q*aC.a;gl_Position=vec4(p.x*uF.x,p.y*uF.y,-p.z*uF.z+p.w*uF.w,-p.z);}`;
const FH=`#version 300 es
precision highp float;in vec2 u;in vec3 c;out vec4 o;void main(){float r=length(u);if(r>1.)discard;float a=floor((1.-r)*7.+.5)/7.;o=vec4(c*(.95*pow(a,1.7)),0.);}`;
const FFLOU=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uS;uniform vec2 uD;uniform float uM;
void main(){if(uM<.5){vec4 s=vec4(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 t=texture(uS,u+(vec2(i,j)-1.5)*uD);s+=vec4(t.rgb*t.a,1.);}o=vec4(s.rgb/16.,1.);return;}
 vec3 s=vec3(0);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)/9.);s+=texture(uS,u+uD*float(i)).rgb*k;w+=k;}o=vec4(s/w,1.);}`;
const FFIN=`#version 300 es
precision highp float;precision highp sampler3D;in vec2 u;out vec4 o;uniform sampler2D uS,uG,uZ;uniform sampler3D uL;uniform vec2 uD;uniform vec4 uFroid;uniform float uCon,uQ,uPal,uT,uPeur,uFondu,uStyle,uGr,uBlanc,uPaup;uniform vec3 uFc,uHalo,uPiste;
float ha(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int x=p.x&3,y=p.y&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.-.5;}
// une lueur floue au bord de l'image, du côté H.xy (haut : devant ; bas : derrière), étirée le long du bord
float lueur(vec3 H,vec2 v){vec2 s=v*2.,q2=H.xy*H.xy,p=H.xy/pow(dot(q2,q2),.25),as=vec2(uD.y,uD.x)/min(uD.x,uD.y),e=(s-p)*as,n=normalize(H.xy/as);
  float x=dot(e,n)-.3,y=dot(e,vec2(-n.y,n.x)),h=H.z*exp(-x*x*2.3-y*y*.62);return clamp(h+bay(ivec2(gl_FragCoord.xy))*.035*step(.02,h),0.,1.);}
void main(){vec2 q=u;if(uPeur>0.)q+=(vec2(ha(vec2(floor(u.y*90.),floor(uT*18.))),0.)-.5)*.012*uPeur*step(.72,ha(vec2(floor(u.y*26.),floor(uT*11.))));
 vec4 src=texture(uS,q);vec3 c=src.rgb;float net=abs(src.a*255.-1.)<.4?0.:1.,vx=abs(src.a*255.-2.)<.4?1.:0.,cn=vx>.5?0.:uCon;c+=texture(uG,q).rgb*mix(1.25,.35,cn);   // vx : une vieille porte, peinte avec la palette ambrée
 if(uStyle>1.5){float z=texture(uZ,q).r;float e=abs(texture(uZ,q+vec2(uD.x,0)).r+texture(uZ,q-vec2(uD.x,0)).r-2.*z)+abs(texture(uZ,q+vec2(0,uD.y)).r+texture(uZ,q-vec2(0,uD.y)).r-2.*z);c=mix(c,vec3(.86,.94,1.),smoothstep(.00012,.0008,e)*mix(.75,.22,uCon));}
 vec2 v=u-.5;c*=1.-dot(v,v)*(mix(.75,.3,cn)+uPeur*1.1);
 if(uPal>.5&&uQ>.5&&vx<.5){vec3 N=vec3(31,63,31);c=floor(clamp(c,0.,1.)*N+.5+bay(ivec2(gl_FragCoord.xy))*.5*net)/N;}   // les 65 536 couleurs de la console
 else if(uPal>.5){ivec2 P=ivec2(gl_FragCoord.xy);c+=bay(P)*.02*net;c=texture(uL,clamp(c,0.,1.)*(31./32.)+.5/32.).rgb;}
 {float g=dot(c,vec3(.3,.55,.15)),a=max(uFroid.w,vx*.55)*mix(.45,1.,net),ch=smoothstep(.12,.3,src.a);c=mix(c,mix(mix(vec3(g),c,.58)*vec3(.94,.96,1.04)*.92,mix(vec3(g),c,.9)*vec3(1.,.95,.84),ch)+uFroid.rgb*(1.-ch),a);}   // délavé et froid, après la palette pour qu'elle garde ses rampes : le monde perd sa couleur et prend un voile dans les noirs, seules les lumières restent ambrées
 if(uHalo.z>.004){float h=lueur(uHalo,v);c=mix(c,vec3(.86,.05,.04)+c*.22,h*.86);}      // rouge : du côté de l'homme
 if(uPiste.z>.004){float h=lueur(uPiste,v);c=mix(c,vec3(.10,.42,1.)+c*.22,h*.86);}      // bleue : du côté de l'objectif
 c+=(ha(gl_FragCoord.xy+fract(uT)*61.)-.5)*uGr;
 // les paupières : un ovale qui se referme ; tramé au bord, un reste de rouge sombre au dedans
 if(uPaup>.001){float X=v.x*2.,h=mix(1.75,-.12,uPaup)*sqrt(max(0.,1.-X*X*.62)),n=smoothstep(h-.16,h+.05,abs(v.y*2.)+bay(ivec2(gl_FragCoord.xy))*.09);c=mix(c,vec3(.035,.018,.022),n);}
 o=vec4(mix(mix(c,uFc,uFondu),vec3(1.,.98,.92),uBlanc),1.);}`;
// palettes : quelques rampes (sombre, moyen, clair) communes, assombries vers la brume du monde
const RAMPES={base:[[[34,4,12],[206,22,26],[255,92,64]],[[72,60,46],[200,182,142],[255,249,230]],[[72,38,30],[214,150,114],[255,226,198]],[[58,38,8],[232,176,34],[255,238,140]],[[14,18,42],[52,74,140],[150,180,236]],[[14,14,24],[96,98,118],[236,236,240]],[[24,10,14],[164,66,50],[248,170,128]],[[30,20,8],[196,138,56],[255,240,176]],[[10,24,18],[76,136,92],[196,232,176]],[[12,24,30],[62,140,146],[180,236,228]],[[24,16,34],[126,92,166],[226,196,240]],[[36,14,24],[196,110,128],[255,214,214]]],
  soir:[[16,18,30],[92,96,120],[206,200,196]],nuit:[[6,8,26],[48,66,140],[168,196,250]],violet:[[18,8,34],[112,56,140],[250,176,206]],vert:[[6,22,26],[44,118,112],[214,240,170]],neige:[[62,72,98],[150,162,184],[250,250,250]],cuivre:[[28,12,16],[166,82,52],[255,214,140]],jaune:[[26,20,6],[156,132,56],[255,246,190]],miel:[[40,22,18],[196,118,46],[255,230,150]],rose:[[46,18,38],[176,92,124],[255,222,226]],midi:[[40,46,78],[146,154,178],[252,247,230]],aube:[[16,32,38],[88,140,140],[250,236,206]],jour:[[24,46,30],[110,166,96],[250,250,232]],foret:[[6,16,20],[40,96,84],[206,232,180]],metro:[[16,24,26],[120,142,138],[248,252,246]],sepia:[[34,22,16],[156,122,86],[252,238,206]],bleu:[[8,20,70],[66,112,206],[236,246,255]]};
function oklab(r,g,b){const f=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);};r=f(r);g=f(g);b=f(b);const l=Math.cbrt(.4122*r+.5363*g+.0515*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return [.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s];}
function paletteDe(nom){const o=[];const R=nom==='bleu'?[RAMPES.bleu,[[60,8,16],[196,50,56],[255,170,150]]]:[RAMPES[nom],...RAMPES.base];R.forEach((r,i)=>{const n=i?(i<6?9:7):nom==='bleu'?16:14;for(let j=0;j<n;j++){const t=j/(n-1),a=t<.5?r[0]:r[1],b=t<.5?r[1]:r[2],u=t<.5?t*2:t*2-1;let c=a.map((v,k)=>v+(b[k]-v)*u);const d=RAMPES[nom][0];const m=i>5?(1-t)*.55:0;c=c.map((v,k)=>v*(1-m)+d[k]*m);o.push(c.map(Math.round));}});o.push([255,240,190],[255,214,120]);if(nom==='metro')o.push([88,40,18],[128,56,20],[166,74,22],[198,92,26],[222,108,32],[238,130,48],[248,164,88],...[...Array(13).keys()].flatMap(i=>{const r=26+i*17;return [[r,r*.40,r*.34],[r*1.02,r*.60,r*.55],[r*1.04,r*.76,r*.72],[r*1.05,r*.89,r*.87]].map(c=>c.map(Math.round));}));return o;}      // le métro : l'orange des sièges coques, et la matière sous une lampe rouge, de l'ombre au clair
// Les ombres portées. Depuis une lampe L, projeter un sommet P sur le sol est une application linéaire dans les trois géométries, car les rayons y sont les droites du même espace à quatre dimensions :
// P' = N(L) P - N(P) L, où N est la forme linéaire nulle sur le sol. On redessine donc les objets avec cette seule matrice, à plat. De jour, L est le pôle du sol : l'ombre tombe à la verticale.
// Un globe n'est pas un point : on l'échantillonne en quelques endroits, chacun retirant sa part de lumière ; près du pied l'ombre est nette, plus loin elle se défait.
// Le pochoir garde un pixel par lampe : là où deux barreaux se croisent, l'ombre n'est pas deux fois plus noire.
const VO_=`#version 300 es
precision highp float;layout(location=0) in vec4 aP;layout(location=2) in vec2 aUV;layout(location=4) in uvec4 aM;layout(location=5) in mat4 iM;uniform vec4 uF,uN,uL;out vec4 vQ;out vec2 vUV;out float vH;flat out ivec2 vM;
void main(){vec4 P=iM*aP;float a=dot(uN,P),b=dot(uN,uL);vec4 Q=P*b-uL*a;vH=a/b;vQ=Q;vUV=aUV;vM=ivec2(aM.x,aM.y);gl_Position=vec4(Q.x*uF.x,Q.y*uF.y,-Q.z*uF.z+Q.w*uF.w,-Q.z);}`;
const FO_=`#version 300 es
precision highp float;precision highp int;precision mediump sampler2DArray;in vec4 vQ;in vec2 vUV;in float vH;flat in ivec2 vM;uniform sampler2DArray uB;uniform sampler2D uSp;uniform int uTr[8];uniform mat4 uTm;uniform float uK,uR,uPo,uBloc,uTro,uH0,uDe,uPu;uniform vec4 uL,uPc;uniform vec3 uTe;out vec4 o;
float bay4(vec2 q){ivec2 p=ivec2(q)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[p.y*4+p.x])+.5)/16.;}
float ec(vec4 D){float x=sqrt(max(1e-9,dot(D.xyz,D.xyz)+uK*D.w*D.w))*.5;return (uK<0.?2.*asinh(x):uK>0.?2.*asin(min(1.,x)):2.*x)*uR;}
void main(){if(vH<uH0||uPo>0.&&vH>.86||vM.y==${K_FEU}||vM.y==${K_NAPPE})discard;      // sous le sol, ou à hauteur de la lampe : pas d'ombre
 if(vM.y==${K_SPRITE}){if(texture(uSp,vUV).a<.3)discard;}else{int l=vM.x;for(int i=0;i<8;i++)if(l==uTr[i]&&texture(uB,vec3(vUV,float(l))).b>.5)discard;}
 vec4 q=vQ;if(uK!=0.)q/=sqrt(max(1e-9,abs(dot(q.xyz,q.xyz)+uK*q.w*q.w)));else q/=q.w;
 if(uTro>0.){vec4 t=uTm*q;if(abs(t.x/t.w)<${TREMIE.a+.17}*uTro&&t.z/t.w<${TREMIE.l+.02}*uTro&&t.z/t.w>-${TREMIE.l+.17}*uTro)discard;}      // la descente du métro est un trou
 if(uPc.x>0.){vec4 t=uTm*q;vec2 z=t.xz/t.w;for(int j=0;j<int(uPc.x);j++){float a=uPc.z+float(j)*6.2831853/uPc.x;if(dot(z,vec2(cos(a),sin(a)))>uPc.y)discard;}}      // une lampe n'éclaire que sa pièce
 float d=uDe*(1.-smoothstep(9.,24.,ec(q-vec4(0.,0.,0.,1.))));if(uPo>0.){float m=ec(uL-q)/uPo;if(m>1.)discard;m*=m;d*=(1.-m*m)*(1.-.45*vH);}
 float g=floor(d*5.+bay4(gl_FragCoord.xy/uBloc))/5.;if(g<=0.)discard;o=vec4(pow(mix(vec3(1.),uTe,g),vec3(uPu)),1.);}`;
function inv4(m){const a=[0,1,2,3].map(i=>[...m.slice(4*i,4*i+4),...[0,1,2,3].map(j=>+(i===j))]);for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];for(let j=0;j<8;j++)a[c][j]/=d;for(let r=0;r<4;r++)if(r!==c){const f=a[r][c];for(let j=0;j<8;j++)a[r][j]-=f*a[c][j];}}return a.flatMap(r=>r.slice(4));}
const lift=m=>[m[0],0,m[1],m[2],0,1,0,0,m[3],0,m[4],m[5],m[6],0,m[7],m[8]];
function mul4(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[4*i+j]=a[4*i]*b[j]+a[4*i+1]*b[4+j]+a[4*i+2]*b[8+j]+a[4*i+3]*b[12+j];return o;}
const app4=(m,v)=>[0,1,2,3].map(i=>m[4*i]*v[0]+m[4*i+1]*v[1]+m[4*i+2]*v[2]+m[4*i+3]*v[3]);
class Rendu{
  constructor(cv,img){
    this.img=img;    const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw new Error('webgl2');
    this.cv=cv;this.perdu=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.perdu=true;});cv.addEventListener('webglcontextrestored',()=>{this.perdu=false;this.init();if(this.M)this.monde(this.M);});
    this.init();}
  // qui projette une ombre, et depuis où : les lampes les plus proches et, pour chacune, ce qui se dresse autour d'elle
  ombres(S,G,dyn,PL,V){const M=this.M,k=M.k,U=M.U,moi=col3(S.P,2),L=[],int=M.style==='couloirs',R0=M.a*M.R,X=[];if(!S.ombres||S.nu)return X;
    if(!M.jour){for(const f of S.feux)if(f.ombre)L.push({p:f.p,h:f.h,r:f.ombre>1?f.ombre:f.r,c:f.piece});
      if(int){const fl=(M.habit||'').startsWith('metro')?2.2:1.3;for(const c of S.vis)if(S.lampe(c)>.3)L.push({p:col3(c.rel,2),h:2.7,r:R0*1.6,c,fl});}
      else if(PL)for(const c of S.vis){const x=S.decor(c);if(c.dv>26*U||x.centre==='metro'||!(S.lampe(c)>.3))continue;for(let j=0;j<M.p;j++)L.push({p:app3(mul3(c.rel,M.P.rot[j]),x.rond?M.PR:PL),h:2.95,r:6.5});}}
    const P=M.jour?[{p:moi,jour:1,r:42}]:L.map(l=>({...l,d:dist(k,moi,l.p)})).filter(l=>l.d<17*U).sort((a,b)=>a.d-b.d).slice(0,S.ombres);
    const ok=int?/^(sas[ABC]|fauteuil\d|plante|tbasse|table|lampad|(canape|buffet|bureau|cartonnier|lit|armoire|commode|chaise|bib|biblio|gueridon|horlo)\w*_[01]|atrm)$/:/^(portique|bouche|objet\d+|lanterner?|kiosque|squm|squ|poste|posteb|horloge|horlogeS|enseigneM)$/;
    P.forEach((l,i)=>{for(const [nom,g] of G){if(!ok.test(nom)||nom==='atrm'&&(l.c||!int))continue;const m=g.filter(([m])=>{const o=[m[3],m[11],m[15]];return dist(k,o,l.p)<(l.c?.02:l.r+(int?R0*1.7:/^(squ|kio)/.test(nom)?44:9))*(l.c?1:U);});if(m.length)X.push({l,i,o:nom,m});}
      if(!l.jour)for(const o of dyn)if(o.sprite){const q=col3(o.m,2);if(dist(k,q,l.p)<Math.min(l.r,int?R0*1.6:99)*U)X.push({l,i,o,m:[[lift(dist(k,q,l.p)>.05*U?vise(k,q,l.p):o.m),[1,1,1,.5],[1,0,1,0]]]});}});      // un personnage est une image plate : pour son ombre, elle fait face à la lampe
    return X;}
  portees(S,W,uF,X,maille,trace){if(!X.length)return;const gl=this.gl,M=this.M,k=M.k,U=M.U,T=this.tm.n,p=this.Po,u=p.u,moi=col3(S.P,2),int=M.style==='couloirs',ha=M.habit||'';
    gl.useProgram(p.p);gl.uniform4fv(u.uF,uF);gl.uniform1i(u.uB,1);gl.uniform1i(u.uSp,6);gl.uniform1iv(u.uTr,[T.grille,T.feuille,T.jaune,T.craie,T.touffe,T.herbe,T.fleurs,T.fleurs]);gl.uniform1f(u.uK,k);gl.uniform1f(u.uR,M.R);gl.uniform1f(u.uBloc,this.bloc||1);
    gl.uniform3fv(u.uTe,M.jour?[.50,.54,.60]:int?(ha==='appart'?[.40,.32,.34]:ha?[.44,.46,.50]:[.42,.40,.36]):[.46,.43,.54]);const de=M.jour?.62:ha.startsWith('metro')?.8:1;
    const iW=inv4(W);let tr=null;for(const o of S.poses)if(o.lot==='bouche'&&(!tr||dist(k,moi,col3(o.m,2))<dist(k,moi,col3(tr.m,2))))tr=o;gl.uniform1f(u.uTro,tr?U:0);if(tr)gl.uniformMatrix4fv(u.uTm,true,inv4(mul4(W,lift(tr.m))));
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-3,-60);gl.depthMask(false);gl.enable(gl.STENCIL_TEST);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);
    const J4=[[.17,.05],[-.05,.17],[-.17,-.05],[.05,-.17]];let der=null,dh=0,no=0;for(let e=0;e<(M.jour?1:4);e++)for(const x of X){const {l,o,i}=x,me=maille(o),gros=me&&me.n>4500,ne=M.jour||gros||S.ombres<3?1:i<2?4:2;if(e>=ne)continue;const h0=int?.015:o==='squ'?TROT+.135:TROT+.012;const cl=l.jour?0:i*20+ne*4+e;if(der!==l||dh!==h0||no!==cl){der=l;dh=h0;no=cl;const g=ne===1?[0,0]:J4[ne===2?e*2:e],pe=(l.fl||1)*U,lp=l.jour?null:col3(mul3(repere(k,l.p),mul3(avance(k,g[0]*pe),droite(k,g[1]*pe))),2);gl.uniform1f(u.uDe,de);gl.uniform1f(u.uPu,1/ne);const b=leve(k,l.p,0),n=k?[0,1,2,3].map(i=>(i===1?1:0)-(k<0?Math.tanh(h0*U):Math.tan(h0*U))*(i===3?b[3]:k*b[i])):[0,1,0,-h0*U];gl.uniform4fv(u.uN,[0,1,2,3].map(j=>n[0]*iW[j]+n[1]*iW[4+j]+n[2]*iW[8+j]+n[3]*iW[12+j]));
        gl.uniform4fv(u.uL,app4(W,l.jour?[0,1,0,0]:leve(k,lp,(l.h+(ne===1?0:e&1?.06:-.06))*U)));gl.uniform1f(u.uPo,l.jour?0:l.r);gl.stencilFunc(gl.NOTEQUAL,cl+1,255);
        if(int){if(l.c){gl.uniformMatrix4fv(u.uTm,true,inv4(mul4(W,lift(l.c.rel))));const e=col3(mul3(M.P.rot[0],avance(k,M.a)),2);gl.uniform4f(u.uPc,M.p,Math.hypot(e[0],e[1])/e[2],Math.atan2(e[1],e[0]),0);}else gl.uniform4f(u.uPc,0,0,0,0);}}
      gl.uniform1f(u.uH0,(o==='squ'?.55:.012)*(l.jour?U:1/l.h));if(me&&me.n)trace(me,x.deb,x.m.length);}
    gl.blendFunc(gl.ONE,gl.ZERO);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.disable(gl.POLYGON_OFFSET_FILL);}
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return {p,u};}
  init(){
    const gl=this.gl;this.P=this.prog(VS,FS);this.Pp=this.prog(VS,FP);this.Po=this.prog(VO_,FO_);this.Pc=this.prog(VQ,FCIEL);this.Pf=this.prog(VQ,FFLOU);this.Pz=this.prog(VQ,FFIN);this.Ph=this.prog(VH,FH);this.vh=gl.createVertexArray();this.bh=gl.createBuffer();gl.bindVertexArray(this.vh);gl.bindBuffer(gl.ARRAY_BUFFER,this.bh);for(const l of [0,1]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,l*16);gl.vertexAttribDivisor(l,1);}gl.bindVertexArray(null);this.vide=gl.createVertexArray();
    const an=gl.getExtension('EXT_texture_filter_anisotropic');
    const arr=(T,c,w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);const d=new Uint8Array(w*h*4*T.L.length);T.L.forEach((x,i)=>d.set(x[c],i*w*h*4));gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,w,h,T.L.length,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;};
    _gr=7;this.tm=this.tm||peintMurs();this.tsol=this.tsol||peintSols();this.tex=[arr(this.tm,'a',128,160),arr(this.tm,'b',128,160),arr(this.tsol,'a',256,256),arr(this.tsol,'b',256,256)];
    this.pl=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.pl);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    this.sp=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.sp);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(this.img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,this.img);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,x,gl.NEAREST);for(const x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);
    this.plaques=new Map();this.plN=0;this.lots={};this.lut={};this.libre=[];this.w=0;this.dyn=null;this.inst=gl.createBuffer();
  }
  monde(M,decor){                                                                          // charge les maillages d'un monde
    const gl=this.gl;for(const l in this.lots){gl.deleteBuffer(this.lots[l].b);gl.deleteVertexArray(this.lots[l].va);}this.lots={};this.M=M;this.D=decor||this.D;
    for(const n in this.D.lots){const l=this.D.lots[n];this.lots[n]=this.tampon(l.v,l.n);}
    if(!this.lut[M.rampe]){const pal=paletteDe(M.rampe).map(c=>[c,oklab(...c)]),d=new Uint8Array(32*32*32*4);for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){const L=oklab(r*8.226,g*8.226,b*8.226);let m=9,k=0;for(let i=0;i<pal.length;i++){const q=pal[i][1],e=(L[0]-q[0])**2+3.4*((L[1]-q[1])**2+(L[2]-q[2])**2);if(e<m){m=e;k=i;}}const i=4*(b*1024+g*32+r);d[i]=pal[k][0][0];d[i+1]=pal[k][0][1];d[i+2]=pal[k][0][2];d[i+3]=255;}
      const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,32,32,32,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,x,gl.NEAREST);for(const x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,x,gl.CLAMP_TO_EDGE);this.lut[M.rampe]=t;}
  }
  tampon(v,n,dyn){const gl=this.gl,b=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    const f=(l,c,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,48,o);};f(0,4,0);f(1,4,16);f(2,2,32);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,48,40);gl.enableVertexAttribArray(4);gl.vertexAttribIPointer(4,4,gl.UNSIGNED_BYTE,48,44);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.inst);for(let l=5;l<11;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,96,(l-5)*16);gl.vertexAttribDivisor(l,1);}gl.bindVertexArray(null);return {b,va,n};}
  taille(w,h){
    if(w===this.w&&h===this.h)return;const gl=this.gl;this.w=w;this.h=h;this.cv.width=w;this.cv.height=h;for(const f of this.fb||[]){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.t);if(f.z)gl.deleteTexture(f.z);}
    const mk=(w,h,z,lin)=>{const f=gl.createFramebuffer(),t=gl.createTexture();const tx=(t,a,b,c,l)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,a,w,h,0,b,c,null);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,l?gl.LINEAR:gl.NEAREST);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);};tx(t,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,lin);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let zt=null;if(z){zt=gl.createTexture();tx(zt,gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL,gl.UNSIGNED_INT_24_8,false);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,zt,0);}return {f,t,z:zt,w,h};};
    const q=Math.ceil(w/4),r=Math.ceil(h/4),a=Math.ceil(w/2),b=Math.ceil(h/2);this.fb=[mk(w,h,1,1),mk(a,b,1,1),mk(q,r,0,1),mk(q,r,0,1)];}
  plaque(txt,genre=0,miroir=0){                                                                     // écrit une plaque de rue ; renvoie sa place dans la planche
    const c=genre+(miroir?'~':'')+txt;let s=this.plaques.get(c);if(s!==undefined)return s;if(genre>4)return this.email(c,txt,genre===6?-1:1,miroir);
    const i=this.plN++%64;for(const [k,v] of this.plaques)if(v.i===i||v.l&&v.l.includes(i))this.plaques.delete(k);
    const cv=this.cvp||(this.cvp=document.createElement('canvas'));cv.width=256;cv.height=32;const x=cv.getContext('2d',{willReadFrequently:true});
    if(genre===1){x.fillStyle='#f6c834';x.fillRect(0,0,256,32);x.fillStyle='#2a2430';x.font='34px "Jersey 15", monospace';}else if(genre===2){x.fillStyle='#dcdcd6';x.fillRect(0,0,256,32);x.fillStyle='#2b2f86';x.fillRect(4,2,248,28);x.fillStyle='#e8e8e0';x.font='29px "Jersey 15", monospace';}else if(genre===3){x.fillStyle='#3a5a64';x.fillRect(0,0,256,32);x.fillStyle='#f6ecd0';x.fillRect(3,3,250,26);x.fillStyle='#a8241e';x.font='700 27px "STIX Two Text", serif';}else if(genre===4){x.fillStyle='#1c3f8c';x.fillRect(0,0,256,32);x.fillStyle='#f4f6fc';x.font='27px "Jersey 15", monospace';}else{x.fillStyle='#e8ecf4';x.fillRect(0,0,256,32);x.fillStyle='#1c3f8c';x.fillRect(2,2,252,28);x.fillStyle='#2f6a4a';x.fillRect(2,2,252,2);x.fillStyle='#f4f6fc';x.font='600 21px "STIX Two Text", serif';}
    x.textAlign='center';x.textBaseline='middle';if(miroir)x.setTransform(-1,0,0,1,256,0);if(genre===2){x.setTransform(miroir?-2:2,0,0,1,miroir?256:0,0);for(const d of [-.3,.3])x.fillText(txt,64+d,16.5,114);}else if(genre===3){x.setTransform(2,0,0,1,0,0);x.strokeStyle=x.fillStyle;x.lineWidth=.7;x.strokeText(txt,64,17.5,116);x.fillText(txt,64,17.5,116);}else x.fillText(txt,128,17,240);x.setTransform(1,0,0,1,0,0);const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.pl);gl.texSubImage2D(gl.TEXTURE_2D,0,(i&1)*256,(i>>1)*32,gl.RGBA,gl.UNSIGNED_BYTE,cv);s={i,x:(i&1)*.5,y:(i>>1)/32};this.plaques.set(c,s);return s;}
  // une plaque émaillée de métro : fond blanc cassé, bord bleu de cobalt, « DIRECTION », le nom, une flèche ; l'émail a sauté aux angles et la rouille a pris. Trois lignes de la planche, tout en bas.
  email(c,txt,sens,miroir){
    const j=(this.plE=(this.plE||0)+1)%6,i=46+(j>>1)*6+(j&1),l=[i,i+2,i+4],W=256,H=96;for(const [k,v] of this.plaques)if(l.includes(v.i)||v.l&&v.l.includes(i))this.plaques.delete(k);
    const cv=this.cve||(this.cve=document.createElement('canvas'));cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true}),B='#2b2f86',F='#dcdcd6';x.fillStyle=B;x.fillRect(0,0,W,H);x.fillStyle=F;x.fillRect(9,8,W-18,H-16);x.fillStyle=B;for(const [a,b] of [[9,8],[W-13,8],[9,H-12],[W-13,H-12]])x.fillRect(a,b,4,4);
    x.textAlign='center';x.textBaseline='middle';if(miroir)x.setTransform(-1,0,0,1,W,0);const gras=(t,X,Y,n,l)=>{for(let i=0;i<n;i++)x.fillText(t,X+i-(n-1)/2,Y,l);};x.font='23px "Jersey 15", monospace';[...'DIRECTION'].forEach((t,n)=>gras(t,W/2+(n-4)*15,21,2));x.font='42px "Jersey 15", monospace';gras(txt,W/2,50,4,W-36);x.setTransform(1,0,0,1,0,0);
    if(sens<0)x.setTransform(-1,0,0,1,W,0);x.fillRect(38,75,176,4);x.beginPath();x.moveTo(234,77);x.lineTo(208,69);x.lineTo(214,77);x.lineTo(208,85);x.fill();x.beginPath();x.moveTo(22,70);x.lineTo(56,70);x.lineTo(62,77);x.lineTo(56,84);x.lineTo(22,84);x.lineTo(29,77);x.fill();x.setTransform(1,0,0,1,0,0);
    let g=7;for(const t of txt)g=g*31+t.charCodeAt(0)>>>0;const al=(a,b)=>hache(g,a,b)%1000/1000,eclat=(a,b,r,n)=>{for(let v=-r-2;v<=r+2;v++)for(let u=-r-2;u<=r+2;u++){const d=Math.hypot(u,v*1.25)+al(n*97+u,v)*1.8-.9;if(d<r+1.3){x.fillStyle=d<r*.62?'#3a2620':d<r?'#6a4028':'#b0a48e';x.fillRect(a+u,b+v,1,1);}}};
    for(const [n,[a,b]] of [[3,3],[W-4,4],[4,H-4],[W-5,H-5]].entries())if(al(n,1)<.8)eclat(a,b,2+al(n,2)*3,n);eclat(W/2+(al(5,5)-.5)*150,al(5,6)<.5?6:H-7,3+al(5,7)*2,9);const d=al(6,1)<.5?0:1;eclat(d?W-22:22,34+al(6,2)*24,4+al(6,3)*2,10);x.fillStyle='rgba(106,64,40,.35)';x.fillRect(d?W-23:21,42+al(6,2)*24,2,18);
    const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.pl);gl.texSubImage2D(gl.TEXTURE_2D,0,(i&1)*256,(i>>1)*32,gl.RGBA,gl.UNSIGNED_BYTE,cv);const s={i,l,x:(i&1)*.5,y:(i>>1)/32};this.plaques.set(c,s);return s;}
  // S : la scène du moment (voir Jeu.scene)
  dessine(S){
    const gl=this.gl,M=this.M;if(this.perdu||!M)return;const k=M.k,U=M.U,D=this.D,w=this.w,h=this.h;
    const asp=w/h,ty=Math.tan((S.fov||66)*Math.PI/360)*(asp<1?Math.min(1.35,1/Math.sqrt(asp)):1),fy=1/ty,fx=fy/asp;const qn=1/(Math.tan?Math.max(1e-6,(k?Sk(k,.1*U)/Ck(k,.1*U):.1*U)):1),qm=k<0?1:k?-60:0,De=qn-qm;
    const uF=[fx,fy,1+2*qm/De,-2/De];
    const e=S.oeil*U,ce=Ck(k,e),se=Sk(k,e),cp=Math.cos(S.regard),sp=Math.sin(S.regard);
    const Vh=k?[1,0,0,0,0,ce,0,-se,0,0,1,0,0,k*se,0,ce]:[1,0,0,0,0,1,0,-e,0,0,1,0,0,0,0,1],Rx=[1,0,0,0,0,cp,sp,0,0,-sp,cp,0,0,0,0,1],Rz=S.roulis?[Math.cos(S.roulis),-Math.sin(S.roulis),0,0,Math.sin(S.roulis),Math.cos(S.roulis),0,0,0,0,1,0,0,0,0,1]:null;
    let V=mul4(mul4(Rx,Vh),lift(inv3(k,S.P)));if(Rz)V=mul4(Rz,V);this.V=V;this.uF=uF;const mir=[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1],Vm=mul4(V,mir);this.Vm=Vm;
    // instances groupées par maillage
    const G=new Map(),aj=(n,m,t,l)=>{let g=G.get(n);if(!g)G.set(n,g=[]);g.push([m,t,l,prx]);};let prx=true;const cire=S.reflets&&(M.habit||'').startsWith('metro'),flaques=cire||S.reflets&&(S.mouille[0]||S.mouille[1]);   // « prx » : assez proche pour compter dans une flaque
    const rot=M.P.rot.map(lift),st=M.style,hl=st==='couloirs'?2.7:3.1,PL=M.PL,porteeL=Math.min(M.a*M.R*1.02,PL?9.9:16)*(M.habit==='appart'?1.75:M.habit?1.18:st==='couloirs'?1.02:1);
    // hors du champ : un carrefour de rayon rv vu à la distance d occupe un angle asin(S(rv)/S(d)) de part et d'autre de sa direction ; le champ s'élargit quand on lève ou baisse les yeux
    const den=cp-ty*Math.abs(sp),az=den>.05?Math.atan(ty*asp/den)+.03:9,Sr=k<=0&&!S.roulis&&M.P.rv<9?Sk(k,M.P.rv):0,hors=c=>{if(!Sr||az>3)return false;const q=Sr/Sk(k,c.dv);return q<1&&Math.abs(direction(k,S.P,col3(c.rel,2)))>az+Math.asin(q);};
    for(const c of S.vis){if(hors(c))continue;prx=c.dv<34*U;const t=lift(c.rel),d=c.dv,on=S.lampe(c),x=S.decor(c),L=[on,S.masque?S.masque(c):x.rond&&PL?1:S.piece&&S.piece.get(c)||0,porteeL,0];
      if(st==='couloirs'){const ty=S.type?S.type(c):'';for(let j=0;j<M.p;j++){const m=mul4(t,rot[j]),vi=S.vide&&S.vide(c,j);if(vi)aj('atr',m,[M.P.rot[j][0],M.P.rot[j][1],1,x.g],L);if(vi)aj('atrm',m,[1,1,1,.3],L);else if(!S.nu)aj('mai'+ty,m,[1,1,1,.3],L);aj(vi?'solv':'sol'+ty,m,[M.P.rot[j][0],M.P.rot[j][1],1,x.g],L);const f=S.ferme(c,j);if(f){const r=f==='tache'&&!M.habit?1-.2*Math.pow(Math.max(0,Math.sin(S.t*2.1+j)),2):1;aj(f+ty,m,[r,r,r,.4],L);}}continue;}
      const pres=d<S.lod;if(!PL&&!x.centre)aj('lanterne',t,[1,1,1,x.g],L);if(x.centre==='metro')aj('portique',t,[1,1,1,.5],[0,0,1,0]);if(x.centre)aj(x.centre==='metro'?'bouche':'horloge',t,[1,1,1,.5],x.centre==='horloge'&&PL?L:[0,0,1,0]);
      for(let j=0;j<M.p;j++){const m=mul4(t,rot[j]),q=x.coins[j];if(PL&&!S.nu&&d<S.lod*2)aj(x.rond?'lanterner':'lanterne',m,[1,1,1,x.g],L);if(S.nu){aj('sol',m,[1,1,1,.5],L);aj('plat',m,[...q.teinte,q.g],L);continue;}const vi=S.vide&&S.vide(c,j);if(vi){aj(pres?'squ':'squ1',m,[1,1,1,.3],L);if(d<S.lod*2&&S.banc(c,j))aj('squm',m,[1,1,1,.3],L);}else {aj(`mai${q.s}${q.e}${pres?0:1}`,m,[...q.teinte,q.g],L);if(pres){let bo=d<S.vitrines;if(bo&&az<3&&!S.roulis){const p=app3(mul3(c.rel,M.P.rot[j]),M.P0),e=dist(k,p,col3(S.P,2)),r=M.panL*1.05;if(e>r&&Math.abs(direction(k,S.P,p))>az+Math.asin(Math.min(1,Sk(k,r)/Sk(k,e))))bo=0;}      // une pièce hors du champ ne se dessine pas
        aj((bo?'bou':'bop')+q.s,m,[...q.teinte,q.g],L);aj('ens'+q.s+S.langue,m,[...q.teinte,q.g],L);}}{const R=M.P.rot[j],e=1/(TREMIE.a*U);if(x.rond&&d<Math.max(S.lod*1.4,45*U))aj(x.centre?'ilot':'dome',m,[1,1,1,.5],L);if(x.centre==='metro'){const pl=PL;if(pl&&d<S.lod*1.6)aj('barrieres',m,[1,1,1,.5],L);aj(pl?'place':pres?'sol':'sol1',m,[R[0]*e,R[1]*e,1,.5],[on,0,porteeL,1]);}else aj(x.rond?pres?'solr':'solr1':pres?'sol':'sol1',m,[1,1,1,x.g],L);}if(pres&&!vi){if(q.obj>=0)aj('objet'+q.obj+q.s,m,[...(M.feuilles?[1.5,.9,.4]:[1,1,1]),q.g],L);}}}
    prx=true;for(const o of S.nu?[]:S.poses)aj(o.lot,mul4(lift(o.m),lift(M.P.rot[o.j||0])),o.t||[1,1,1,.5],[S.noir&&!o.on||o.nuit?0:o.sc?S.lampe(o.sc):1,o.ly||0,porteeL,0]);
    // tampon d'instances : tout pour la vue droite, puis tout pour la vue miroir
    let n=0;for(const g of G.values())n+=g.length;const dyn=S.dyn&&S.dyn.length?S.dyn:[];const om=this.ombres(S,G,dyn,PL,V);let no=0;for(const x of om)no+=x.m.length;const F=new Float32Array(((n+dyn.length)*2+no)*24);let i=0;const met=(m,t,l,V)=>{const q=mul4(V,m);for(let a=0;a<4;a++)for(let b=0;b<4;b++)F[i+a*4+b]=q[b*4+a];for(let a=0;a<4;a++){F[i+16+a]=t[a];F[i+20+a]=l[a];}i+=24;};
    const plan=[];prx=true;for(const W of flaques?[V,Vm]:[V]){for(const [nom,g0] of G){const g=W===Vm?g0.filter(x=>x[3]):g0;if(!g.length)continue;plan.push([W,nom,i/24,g.length]);for(const [m,t,l] of g)met(m,t,l,W);}for(const o of dyn){plan.push([W,o,i/24,1]);met(lift(o.m),o.t||[1,1,1,.5],o.l||[S.noir?0:1,S.zones?7:0,porteeL,0],o.fixe===2?(Rz?mul4(Rz,Rx):Rx):o.fixe?[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]:W);}}
    for(const x of om){x.deb=i/24;for(const [m,t,l] of x.m)met(m,t,l,V);}
    gl.bindBuffer(gl.ARRAY_BUFFER,this.inst);gl.bufferData(gl.ARRAY_BUFFER,F,gl.DYNAMIC_DRAW);
    for(const o of dyn){if(!o.g){o.g=this.reserve(o);}}
    const pg=this.P,u=pg.u,tex=()=>{this.tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);});gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.pl);};
    const halo=(W)=>{const o=[],aj=(p,h,c,r)=>{const v=app4(W,leve(k,p,h*U));if(k<=0&&v[2]>0)return;o.push(...v,...c,r*U);};if(st!=='couloirs'&&!M.jour)for(const c of S.vis){const l=S.lampe(c);if(!(l>0)||S.nu||hors(c))continue;const co=M.lampe.map(v=>v/255*(PL?.72:.62)*l*(M.neige?.6:1));if(!PL){if(!S.decor(c).centre)aj(col3(c.rel,2),3.1,co,2.6);}else if(c.dv<S.lod*2)for(let j=0;j<M.p;j++)aj(app3(mul3(c.rel,M.P.rot[j]),S.decor(c).rond?M.PR:PL),2.93,co,st==='envers'?1.4:1.9);}for(const f of S.halos||[])if(!S.nu)aj(f.p,f.h,f.c,f.r);
      if(!o.length)return;gl.useProgram(this.Ph.p);gl.uniform4fv(this.Ph.u.uF,uF);gl.bindVertexArray(this.vh);gl.bindBuffer(gl.ARRAY_BUFFER,this.bh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLES,0,6,o.length/8);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(pg.p);};
    // les lampes d'un secteur : au centre du carrefour, ou celle de l'angle et ses deux voisines (la somme est la même de part et d'autre du milieu de la rue)
    const con=(st==='ville'||st==='envers'||st==='jardin'&&M.encre)&&!M.jour?1:0,jau=st==='couloirs'&&!M.habit?1:0,LA=new Float32Array(24);for(let i=0;i<6;i++)LA.set(leve(k,PL?app3(M.P.rot[[0,1,M.p-1][i%3]],i>2?M.PR:PL):[0,0,1],(PL?2.93:hl)*U),i*4);
    const scene=(W,fb,mi)=>{
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.viewport(0,0,fb.w,fb.h);gl.clearColor(...M.brume.map(v=>v/255),0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(mi){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,fb.w,this.ciseau);}
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.useProgram(pg.p);tex();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,mi?this.pl:this.fb[1].t);
      gl.uniform1i(u.uA,0);gl.uniform1i(u.uB,1);gl.uniform1i(u.uSA,2);gl.uniform1i(u.uSB,3);gl.uniform1i(u.uPl,4);gl.uniform1i(u.uRef,5);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,this.sp);gl.uniform1i(u.uSp,6);
      gl.uniform4fv(u.uF,uF);gl.uniform4fv(u.uLa,LA);gl.uniform1i(u.uNA,PL?3:1);gl.uniform1f(u.uFo,PL?1.55:(M.habit||'').startsWith('metro')?1.95:M.habit==='appart'?1.75:2.5);gl.uniform1f(u.uDel,PL&&st!=='envers'?1:0);gl.uniform1f(u.uCon,con);gl.uniform1f(u.uJau,jau);gl.uniform1f(u.uDem,st==='couloirs'&&!M.encre?M.a*M.R*1.02:0);gl.uniform1i(u.uNP,S.feuxP||0);gl.uniform1f(u.uCr,.24);gl.uniform1f(u.uMet,(M.habit||'').startsWith('metro')?1:0);gl.uniform2i(u.uPav,SOLS+this.D.ts.paves,SOLS+this.D.ts.rond);{const v=[44,54,98],m=(M.amb[0]+M.amb[1]+M.amb[2])/3,cl=Math.min(1.12,Math.pow(m/65.3,.5))*(S.noir?.62:1);gl.uniform3fv(u.uTeinte,M.amb.map((a,i)=>st==='envers'?1:Math.pow(a/m/(v[i]/65.3),.75)*cl));}gl.uniform1f(u.uK,k);gl.uniform1f(u.uR,M.R);gl.uniform1f(u.uT,S.t%1000);gl.uniform1f(u.uMiroir,mi?1:0);
      gl.uniform3fv(u.uBrume,(S.brume||M.brume).map(v=>v/255));gl.uniform3fv(u.uAmb,M.amb.map(v=>S.nu?.5+.35*v/255:v/255*(S.noir?.62:1)));gl.uniform3fv(u.uLampe,M.lampe.map(v=>v/255));gl.uniform3fv(u.uLune,(M.sol||[.5,.6,.95]).map(v=>v*M.lune));
      const mo=S.reflets?S.mouille:[0,0,0];gl.uniform4f(u.uDens,S.noir?.05:S.fenetres,mo[0],mo[1],mo[2]);gl.uniform2f(u.uTaille,fb.w,fb.h);gl.uniform1f(u.uStyle,st==='envers'||M.encre?2:st==='couloirs'?1:0);gl.uniform1f(u.uPortee,S.portee||M.portee);gl.uniform1f(u.uPluie,S.pluie?1:0);{const x=M.P.rot[1];gl.uniform4f(u.uRue,x[0],x[3],Ck(k,M.a),Sk(k,M.a));}{const h=M.habit||'',me=h.startsWith('metro'),ts=this.D.ts,ta=st==='couloirs'?Sk(k,M.a)/Ck(k,M.a):0,K=ta/U,[so,pl]=me?['quai','voute']:h==='appart'?['parquet','moulure']:['moquette','plafond'];
        gl.uniform4f(u.uJoint,me&&M.p===3?ta/8:0,SOLS+ts[so],SOLS+ts[pl],ta&&M.p===4?Math.max(1,Math.round(K/1.28))*.5/ta:0);}gl.uniform1f(u.uBloc,Math.max(1,Math.round(Math.min(fb.w,fb.h)/256)));
      const nl=Math.min(6,S.feux.length),LP=new Float32Array(24),LC=new Float32Array(24);for(let i=0;i<nl;i++){const f=S.feux[i];LP.set(app4(W,leve(k,f.p,f.h*U)),i*4);LC.set([...f.c,f.r],i*4);}{const ch=p=>{const x=p*U*.5;return k<0?4*Math.sinh(x)**2:k>0?4*Math.sin(Math.min(Math.PI/2,x))**2:4*x*x;},LQ=new Float32Array(6);for(let i=0;i<nl;i++)LQ[i]=ch(S.feux[i].r);gl.uniform1fv(u.uLQ,LQ);{const RF=new Float32Array(6);for(let i=0;i<nl;i++)RF[i]=S.feux[i].reflet||0;gl.uniform1fv(u.uRf,RF);gl.uniform1f(u.uLu,S.lueurs?1:0);gl.uniform1f(u.uNe,M.neige?1:0);gl.uniform1i(u.uHe,SOLS+(this.D.ts.herbe??-9));gl.uniform1i(u.uEn,this.D.tx.enduit);gl.uniform1f(u.uCi,cire&&!mi?1:0);}gl.uniform1f(u.uQp,ch(porteeL));}{const z=S.zones||[],n=Math.min(3,z.length),ZP=new Float32Array(12),ZC=new Float32Array(12);for(let i=0;i<n;i++){ZP.set(app4(W,leve(k,z[i].p,1.5*U)),i*4);ZC.set([...z[i].c,M.a*M.R],i*4);}gl.uniform1i(u.uNZ,n);gl.uniform4fv(u.uZP,ZP);gl.uniform4fv(u.uZC,ZC);}gl.uniform1i(u.uNL,nl);gl.uniform4fv(u.uLP,LP);gl.uniform4fv(u.uLC,LC);gl.uniform4fv(u.uMain,S.main);
      const trace=(l,deb,nb)=>{gl.bindVertexArray(l.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.inst);for(let a=5;a<11;a++)gl.vertexAttribPointer(a,4,gl.FLOAT,false,96,deb*96+(a-5)*16);gl.drawArraysInstanced(gl.TRIANGLES,0,l.n,nb);},
        maille=o=>{if(typeof o!=='string')return o.g;if(mi){if(/^(sol|place|ilot|dome|plaque|objet[34]|bo[up]\d|ens)/.test(o))return null;if(/^mai\d\d0$/.test(o))return this.lots[o.slice(0,-1)+'1'];}return this.lots[o];};          // le reflet, flou et ridé, se contente des maisons simplifiées
      if(st!=='couloirs'&&!S.nu){const pp=this.Pp,v=pp.u,T=this.tm.n;gl.useProgram(pp.p);gl.uniform4fv(v.uF,uF);gl.uniform1i(v.uB,1);gl.uniform1f(v.uMiroir,mi?1:0);gl.uniform1iv(v.uTr,[T.grille,T.feuille,T.jaune,T.craie,T.touffe,T.herbe,T.fleurs,T.fleurs]);gl.colorMask(false,false,false,false);
        for(const [w2,o,deb,nb] of plan){if(w2!==W||typeof o!=='string'||!/^(mai|sol|place|bouche|horloge)/.test(o))continue;const l=maille(o);if(l&&l.n)trace(l,deb,nb);}
        gl.colorMask(true,true,true,true);gl.useProgram(pg.p);}
      const peint=apres=>{for(const [w2,o,deb,nb] of plan){if(w2!==W||!!o.apres!==apres)continue;const l=maille(o);if(!l||!l.n)continue;if(mi&&o.sansReflet)continue;
        if(o.lignes){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-40);}if(o.voile){gl.enable(gl.BLEND);gl.blendColor(0,0,0,o.voile);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.depthMask(false);}trace(l,deb,nb);if(o.voile){gl.disable(gl.BLEND);gl.depthMask(true);}if(o.lignes)gl.disable(gl.POLYGON_OFFSET_FILL);}};peint(false);
      if(!mi)this.portees(S,W,uF,om,maille,trace);
      if(k<=0&&st!=='couloirs')this.ciel(S,uF,cp,sp,mi);gl.useProgram(pg.p);peint(true);      // les fumées, translucides, passent après le ciel
      gl.bindVertexArray(null);halo(W);};
    if(flaques){const hz=k<=0?Math.min(1,.57-.5*fy*Math.tan(Math.max(-1.4,Math.min(1.4,S.regard)))):1;if(hz>0){this.ciseau=Math.ceil(hz*this.fb[1].h);scene(Vm,this.fb[1],true);gl.disable(gl.SCISSOR_TEST);}}   // au-dessus de l'horizon, une flaque ne montre rien : on ne le calcule pas
    else{gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb[1].f);gl.clearColor(...M.brume.map(v=>v/255),0);gl.clear(gl.COLOR_BUFFER_BIT);}
    scene(V,this.fb[0],false);
    // halos, palette, tramage
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.vide);const fl=this.Pf;gl.useProgram(fl.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(fl.u.uS,0);const q=(src,dst,dx,dy,m)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(fl.u.uD,dx,dy);gl.uniform1f(fl.u.uM,m);gl.drawArrays(gl.TRIANGLES,0,3);};
    q(this.fb[0],this.fb[2],1/w,1/h,0);q(this.fb[2],this.fb[3],1/this.fb[2].w,0,1);q(this.fb[3],this.fb[2],0,1/this.fb[2].h,1);
    const z=this.Pz;gl.useProgram(z.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);[[this.fb[0].t,'uS'],[this.fb[2].t,'uG'],[this.fb[0].z,'uZ']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(z.u[n],i);});gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_3D,this.lut[M.rampe]);gl.uniform1i(z.u.uL,3);
    gl.uniform2f(z.u.uD,1/w,1/h);gl.uniform1f(z.u.uPal,S.palette?1:0);{const e=st==='envers'||M.encre,f=e||con||jau?0:st==='couloirs'?.55:1,b=M.brume;gl.uniform1f(z.u.uCon,jau?.3:con);gl.uniform1f(z.u.uQ,con||jau||PL?1:0);gl.uniform4f(z.u.uFroid,b[0]/255*.2,b[1]/255*.2,b[2]/255*.2,f);}gl.uniform1f(z.u.uT,S.t%100);gl.uniform1f(z.u.uPeur,S.peur||0);gl.uniform1f(z.u.uFondu,S.fondu||0);gl.uniform3fv(z.u.uHalo,S.halo||[0,0,0]);gl.uniform3fv(z.u.uPiste,S.piste||[0,0,0]);gl.uniform3fv(z.u.uFc,(S.fonduC||[6,8,20]).map(v=>v/255));gl.uniform1f(z.u.uStyle,st==='envers'||M.encre?2:0);gl.uniform1f(z.u.uGr,S.palette?0:.02);gl.uniform1f(z.u.uBlanc,S.blanc||0);gl.uniform1f(z.u.uPaup,S.paup||0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
    for(const o of dyn)if(!o.garde){this.libre.push(o.g);o.g=null;}
  }
  reserve(o){const gl=this.gl;this.libre=this.libre||[];const v=o.maille.donnees(),l=this.libre.pop()||this.tampon(new Float32Array(12),0,true);gl.bindBuffer(gl.ARRAY_BUFFER,l.b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);l.n=o.maille.n;return l;}
  ciel(S,uF,cp,sp,mi){const gl=this.gl,p=this.Pc,u=p.u,M=this.M;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.useProgram(p.p);gl.bindVertexArray(this.vide);gl.uniform4fv(u.uF,uF);gl.uniform4f(u.uCam,cp,sp,S.cielA,0);gl.uniform3fv(u.uC0,(S.ciel||M.ciel)[0].map(v=>v/255));gl.uniform3fv(u.uC1,(S.ciel||M.ciel)[1].map(v=>v/255));gl.uniform3fv(u.uC2,(S.ciel||M.ciel)[2].map(v=>v/255));gl.uniform4f(u.uLu,S.luneA,S.luneH||.42,.085,S.lune?1+(S.clarte||0):0);gl.uniform3f(u.uLcol,1,.94,.76);gl.uniform1f(u.uT,S.t%1000);gl.uniform1f(u.uEt,M.neige?0:M.jour?.001:M.pluie?.25:1);gl.uniform1f(u.uMir,mi?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.bindVertexArray(null);}
}
