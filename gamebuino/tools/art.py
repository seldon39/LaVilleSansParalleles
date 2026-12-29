# Dessine les textures de la ville et des couloirs, et calcule les tables du moteur. Produit Ville/Data.h
import numpy as np,math,sys
rng=np.random.RandomState(5)
K=92.;EYE=.052;R0=.5306375;CR,SR,TR=math.cosh(R0),math.sinh(R0),math.tanh(R0);WW=.150
CHAUD=np.array([255,195,106.]);BRUME=np.array([0x2b,0x2f,0x5c],float)
def hx(h):return np.array([h>>16&255,h>>8&255,h&255],float)
def c565(c,swap=True):
    c=np.clip(np.asarray(c,float),0,255);v=(int(round(c[0]*31/255))<<11)|(int(round(c[1]*63/255))<<5)|int(round(c[2]*31/255));return ((v&255)<<8|v>>8) if swap else v
out=['// Généré par tools/art.py : textures dessinées par programme et tables du moteur','#pragma once','#include <stdint.h>']
def tab(n,a,t='uint8_t',dims=None):
    a=np.asarray(a).ravel();d=dims or '[%d]'%len(a);out.append('static const %s %s[%d]={%s};'%(t,n,len(a),','.join(str(int(x)) for x in a)))
# ------------------------------------------------ sol : carré 256x256, moitié x>=y rue, moitié x<y couloirs (moquette bits 0-3, plafond bits 4-7)
N=256;SC=.575
c,s=math.cosh(WW),math.sinh(WW);nx,ny,nt=CR*s,SR*s,c;bx,by,bt=SR*c,0,0
B=(CR*c,SR*c,s);NF=(CR*s,SR*s,c);kk=NF[0]/(NF[1]+NF[2]);nn=1/math.sqrt(1-2*kk*kk);corner=(nn,nn*kk,nn*kk);kl=kk*.86;nl=1/math.sqrt(1-2*kl*kl);lamp=(nl,nl*kl,nl*kl)
HL=math.atanh((SR*corner[1]*-1+CR*corner[0]*0+0)*0+ (lambda:(-(( corner[1]*-CR)-(corner[0]*-SR))/((corner[1]*B[1]+corner[2]*B[2])-corner[0]*B[0])))())
def hs(a,b,k=0):
    h=(a*374761393+b*668265263+k*2246822519)&0xffffffff;h=((h^h>>13)*1274126177)&0xffffffff;return ((h^h>>16)&1023)/1023.
RG=102;sol=np.zeros((2*RG,N),np.uint8)   # le plus petit des deux côtés ne dépasse jamais le coin des trottoirs (rang 100)
fr=lambda v:v-math.floor(v)
for j in range(RG):
  for i in range(N):
    x=(max(i,j)+.5)/N*SC;y=(min(i,j)+.5)/N*SC;t=math.sqrt(1+x*x+y*y)
    if 1:
      d=-(x*NF[1]+y*NF[2]-t*NF[0]);d2=-(y*NF[1]+x*NF[2]-t*NF[0])
      e=-(x*-CR-t*-SR);b=x*B[1]+y*B[2]-t*B[0];al=math.atanh(max(-.99,min(.99,e/b)))
      # matières : 0-2 pavés, 3 joint, 4 trottoir, 5 joint de trottoir, 6 bordure, 7 peinture
      if d<.048:
        m=4
        if fr(al*22)<.06 or fr(d*42)<.08:m=5
        if d>.0405:m=6
        dim=1-.10*hs(int(al*22+99),int(d*42+9))
      else:
        u=al*46;w=d*46;jj=math.floor(w);u+=(jj&1)*.5;r=hs(math.floor(u)+99,jj+9);m=0 if r<.36 else 1 if r<.7 else 2;dim=1
        if fr(u)<.10 or fr(w)<.11:m=3
        if al<.20 and y<.0065 and fr(al*9)<.5:m=7;dim=.62
        if HL-.105<al<HL-.035 and fr(y*26+.25)<.5:m=7;dim=.92
        rr=math.hypot(x,y)
        if rr<.036:
          m=3 if (fr(math.atan2(y,x)*2.5)<.5)^(rr<.02) else 1
          if rr>.031:m=6;dim=.6
      ld=t*lamp[0]-x*lamp[1]-y*lamp[2];g=max(0,1-(ld-1)*17);g=g*g;L=(.17+.03*min(1,max(0,1-d*4))+.83*g)*dim
      sol[j,i]=m*16+int(min(15,max(0,round(L*15))))
    if 1:
      # moquette : motif usé ; plafond : dalles et néons
      h=hs(int(x*445),int(y*445),3);q=.5+.5*math.sin(x*70)*math.sin(y*70);mo=int(4+4*h+3*q);
      if x*x+y*y<.02:mo-=1
      d=-(x*NF[1]+y*NF[2]-t*NF[0])
      if d<.012:mo=max(0,mo-3)
      gx=fr(x*18+.5);gy=fr(y*18+.5);pl=9+int(2*h)
      if gx<.07 or gy<.07:pl=5
      # néon : une dalle longue au milieu de chaque bras, et une au centre
      if y<.0277 and (.0835<x-.17<.0835+.111 or x<.0277):
        pl=15 if y<.022 and (x<.022 or .0895<x-.17<.188) else 12
      if d<.012:pl=6
      sol[RG+j,i]=max(0,min(15,mo))|pl<<4
sole=np.load('out/sole.npy');tab('SOLT',np.vstack([sole,sol]))   # l'envers d'abord : un dépassement d'arrondi tombe dans les rangées de la ville
out.append('enum{SOL_VILLE=%d};'%(len(sole)*256))
# ------------------------------------------------ palettes du sol selon la distance (24 niveaux)
def brume(g):return min(.93,max(0,1-math.exp(-math.asinh(1/g)*.95)*1.02))
MAT=[hx(0x3b3d63),hx(0x44476e),hx(0x4b4e78),hx(0x282a4e),hx(0x6d6a80),hx(0x4f4d66),hx(0x9a97a8),hx(0xe6e2d0)]
NL=24;NIV=[.0+.93*k/(NL-1) for k in range(NL)]
def solpal(noir):
    r=[]
    for f in(NIV[1::2] if noir else NIV):
        lod=min(1,max(0,1.25-f*1.55))
        for m in range(8):
            for l in range(16):
                L=l/15.;base=MAT[m]
                moy=MAT[1] if m<4 else MAT[4]*.94
                if m!=7:base=moy+(base-moy)*lod
                else:base=moy+(base-moy)*(.35+.65*lod)
                if noir:c=base*(.30+.05*min(L,.2))*np.array([.75,.85,1.15])
                else:c=base*(.38+.5*L)+base*CHAUD/255*(max(0,L-.2)*(1.75 if m!=7 else .75))
                fo=BRUME*(1.05 if not noir else .45);r.append(c565(c+(fo-c)*f))
    return r
tab('SOLPAL',solpal(0),'uint16_t');tab('SOLNOIR',solpal(1),'uint16_t')
JAU=hx(0x4a4218)
def coul(kind,etat):
    r=[]
    for f in NIV:
        f2=min(1,f*1.12)
        for l in range(16):
            if kind==0:c=hx(0x6a5a34)*(.55+.055*l)
            else:c=hx(0xb9ae7c)*(.35+.05*l) if l<12 else hx(0xfffbe0)*(.8+.07*(l-12))
            if etat:c=c*(np.array([.30,.28,.30]) if l<12 or kind==0 else np.array([.34,.30,.30]))
            fo=JAU*(1.0 if not etat else .22);r.append(c565(c+(fo-c)*f2))
    return r
q=[]
for e in(0,1):
    a=coul(0,e);b=coul(1,e)
    for k in range(NL):q+=a[k*16:k*16+16]+b[k*16:k*16+16]
tab('COULPAL',q,'uint16_t')
# ------------------------------------------------ tables géométriques
S=[(x-79.5)/K for x in range(160)];tab('SX',[round(v*16384) for v in S],'int16_t')
tab('RX',[round(math.sqrt(1+v*v)*65536) for v in S[80:]],'uint32_t')
H=74;gy=[(j+.5)/(K*EYE) for j in range(H)]
tab('DZ',[min(65535,round((math.sqrt(g*g+1+v*v)-math.sqrt(1+v*v))*4096)) for v in[(k*2+1)/K for k in range(40)] for g in gy],'uint16_t')
tab('FY',[round(16384/g/SC) for g in gy],'uint32_t')
tab('NIVY',[min(NL-1,round(brume(g)/.93*(NL-1))) for g in gy])
# niveau de brume pour g en virgule fixe Q10 : exposant (4 bits) et 3 bits de mantisse
tab('NIVG',[min(NL-1,round(brume((8+m+.5)*2**e/1024.)/.93*(NL-1))) for e in range(13) for m in range(8)])
tab('RAC',[round(math.sqrt((k+.0)/64)*32768) for k in range(64,257)],'uint32_t')
# ------------------------------------------------ façades : tuiles 32x32, rangées par colonnes, trois tailles
# palette de tuile : 0-5 mur, 6-7 pierre claire, 8-15 lumière chaude, 16-19 vitre sombre, 20-23 bois/porte, 24-27 toile du store, 28-31 toit
TEINTE=[0xb8543c,0xd9a35a,0x5a7fa8,0x6f9a70,0xc77f8e,0xd8cdb4,0x8a8fa0,0x8a6aa8,0xcf7a3e,0x4f8f96]
def mur(style,k=0):
    t=np.zeros((32,32),int)
    for y in range(32):
        for x in range(32):
            r=hs(x//(8 if style==0 else 16)+(0 if (y//4)%2 else 50),y//4,k)
            if style==0: # briques
                o=4 if (y//4)%2 else 0;v=3 if r<.6 else 2 if r<.85 else 4
                if y%4==3 or (x+o)%8==7:v=1
            elif style==1:v=4 if hs(x//3,y//3,k+4)<.75 else 3
            else:
                v=3 if hs(x//5,y//5,k+8)<.8 else 4
                if y%8==7:v=2
            t[y,x]=v
    return t
def fen(style,on,k=0):
    t=mur(style,k)
    if style==1: # colombages
        t[:,0:3]=0;t[:,29:32]=0;t[0:3,:]=0
        for q in range(29):
            if q<8:t[31-q,max(0,q-0):q+3]=np.where(t[31-q,q:q+3]>0,0,0)
            if q<8:t[31-q,29-q:32-q]=0
    x0,x1,y0,y1=9,23,6,26
    t[y0-2:y1+2,x0-2:x1+2]=7;t[y0-2,x0-2:x1+2]=6
    t[y1+1:y1+3,x0-4:x1+4]=7;t[y1+3,x0-4:x1+4]=1
    for y in range(y0,y1):
        for x in range(x0,x1):
            if on:
                v=9+int(5.4*(y1-1-y)/(y1-y0)+1.1*hs(x//2,y//3,k));v=min(14,v)
                if on!=3 and (x-x0<3 or x1-1-x<3) and y<y1-3:v=max(9,v-3-(x%2)) # rideaux
                if on==2: # quelqu'un regarde
                    cx=16.4
                    if (x-cx)**2+(y-16)**2<6.5 or (y>=18 and abs(x-cx)<2.2+(y-18)*.42):v=21 if y>17 else 20
                if on==3 and y>y1-6 and 11<x<20:v=20 if hs(x,y,9)<.5 else 10 # plante
            else:v=16+int(min(3,max(0,((x-x0)+(y1-y)*.6)/9+.2+.8*hs(x//3,y//4,k))))
            t[y,x]=v
    t[y0:y1,16]=7;t[y0+7,x0:x1]=7
    if style!=1:
        for x in list(range(3,7))+list(range(25,29)):
            for y in range(y0-1,y1+1):t[y,x]=(1 if y%3 else 0)
    return t
def boutique(k):
    t=mur(2,k)*0+1
    t[29:,:]=0
    for y in range(11,28):
        for x in range(2,30):
            v=11+int(3*(1-(y-11)/17.));t[y,x]=v
    for q in range(4): # objets en vitrine
        x=4+q*6+int(3*hs(q,1,k));w=3+int(2*hs(q,2,k));h=4+int(6*hs(q,3,k));t[27-h:27,x:x+w]=[20,9,22,8][(q+k)%4];t[27-h,x:x+w]=[21,14,23,10][(q+k)%4]
    t[27,2:30]=21;t[11:28,15:17]=20
    for y in range(3,11):
        for x in range(32):
            t[y,x]=(24 if (x//4)%2 else 26)+(1 if y<6 else 0)
    for x in range(32):
        if x%4 in(0,3):t[10,x]=8 if False else 12
    t[2,:]=7;t[0:2,:]=2
    return t
def rez(on,style):
    t=mur(style,7);t=np.maximum(0,t-1);t[28:,:]=0;t[27,:]=1;t[0:2,:]=6;t[2,:]=0
    t[9:22,8:24]=7
    for y in range(10,21):
        for x in range(9,23):t[y,x]=(9+int(4*(20-y)/11.)) if on else 16+((x+y)//6)%3
    t[10:21,16]=7;t[15,9:23]=7
    return t
def porte(k):
    t=np.maximum(0,mur(2,3)-1);t[28:,:]=0;t[0:2,:]=6;t[2,:]=0
    t[4:32,7:25]=7;t[4,7:25]=6;t[5:10,9:23]=np.array([14,14,13,13,12])[:,None];t[5:10,16]=7
    t[11:32,9:23]=21;t[11:32,16]=20
    for a,b in((10,15),(18,22)):
        t[13:20,a:b]=22;t[22:30,a:b]=22;t[13,a:b]=20;t[22,a:b]=20
    t[20:22,20:22]=14
    if k: # fente à lettres et enveloppe
        t[19:23,11:21]=14;t[19,11:21]=8;t[20,12]=8;t[20,19]=8;t[21,13:15]=8;t[21,17:19]=8;t[22,15:17]=8
        t[2:4,5:27]=13
    return t
def toit(k):
    t=np.zeros((32,32),int)
    for y in range(32):
        for x in range(32):t[y,x]=28+(1 if hs((x+4*((y//4)%2))//8,y//4,k)<.5 else 0)+(1 if y<6 else 0)
        if y%4==3:t[y,:]=28
    t[28:,:]=6;t[31,:]=1
    if k:
        t[9:28,9:23]=6;t[7:9,8:24]=31;t[5:7,11:21]=31
        for y in range(12,28):
            for x in range(11,21):t[y,x]=(10+int(4*(27-y)/16.)) if k==2 else 17+((x+y)//5)%2
        t[12:28,16]=6
    return t
# couloirs : papier peint, palette propre (0-15 papier, 16-23 bois, 24-31 panneau)
def papier(k):
    t=np.zeros((32,32),int)
    for y in range(32):
        for x in range(32):
            v=9
            if x%8 in(0,1):v=7
            if (x%8==4 or x%8==5) and (y+4*((x//8)%2))%8<2:v=6
            if hs(x,y,k)<.12:v-=1
            if k==1 and (x-17)**2/60.+(y-14)**2/90.<1+.5*hs(x//3,y//3):v-=2
            if k==1 and y>14 and x in(14,20,21) :v-=1
            t[y,x]=v
    t[0,:]=4;t[1,:]=11;t[28:31,:]=12;t[28,:]=14;t[31,:]=3
    if k==2:t[21:26,13:19]=13;t[22:25,14:18]=11;t[23,15]=2;t[23,17]=2
    return t
def murplein():
    t=papier(0);t[4:29,5:27]=16;t[4:28,6:26]=18
    for a,b in((8,15),(17,24)):
        t[7:15,a:b]=17;t[17:26,a:b]=17;t[7,a:b]=20;t[17,a:b]=20
    t[16:18,23:25]=23;return t
def sortie():
    t=papier(0);t[7:32,7:25]=20;t[8:32,8:24]=1;t[8:32,15:17]=0;t[9:32,9:15]=18;t[9:32,17:23]=18;t[18:20,13:15]=23;t[18:20,17:19]=23
    t[1:6,6:26]=26
    F={'S':['111','100','111','001','111'],'O':['111','101','101','101','111'],'R':['110','101','110','101','101'],'T':['111','010','010','010','010'],'I':['1','1','1','1','1'],'E':['111','100','110','100','111']}
    x=6
    return t
def jaune():
    t=porte(0).copy();return t
def palissade(): # rue barrée, au bout de la ville : planches et bande rouge et blanche
    t=np.zeros((32,32),int)
    for x in range(32):
        k=x//8;h=1+int(3*hs(k,3,5));v=22 if hs(k,1,5)<.5 else 23
        for y in range(32):t[y,x]=0 if y<h and False else (20 if x%8==7 else v if (y+k*5)%13 else 21)
    for y in range(9,16):
        for x in range(32):t[y,x]=24 if ((x+y)//5)%2 else 27
    t[8,:]=20;t[16,:]=20;t[24:26,:]=21;t[26,:]=20;t[0,:]=20;t[31,:]=20
    return t
tiles=[]
def add(t):
    t=np.asarray(t);tiles.append(t);return len(tiles)-1
noms={}
for st in range(3):
    for on in range(4):noms['FE%d%d'%(st,on)]=add(fen(st,on,st*3+on))
noms['BO0']=add(boutique(0));noms['BO1']=add(boutique(1));noms['RZ0']=add(rez(0,2));noms['RZ1']=add(rez(1,2));noms['PO0']=add(porte(0));noms['PO1']=add(porte(1))
noms['TO0']=add(toit(0));noms['TO1']=add(toit(1));noms['TO2']=add(toit(2))
noms['PA0']=add(papier(0));noms['PA1']=add(papier(1));noms['PA2']=add(papier(2));noms['MP']=add(murplein());noms['PL']=add(palissade());noms['SO']=add(sortie())
flat=[];vues={};colt=[]
def mode(b):
    v,c=np.unique(b,return_counts=True);return v[np.argmax(c*1000+v)]
for t in tiles:
    lv=[t];
    for z in(2,4):lv.append(np.array([[mode(t[y*z:y*z+z,x*z:x*z+z]) for x in range(32//z)] for y in range(32//z)]))
    for l in lv:
        for c in l.T:            # colonnes identiques rangées une seule fois : COLT dit où commence chaque colonne
            c=tuple(int(v) for v in c)
            if c not in vues:vues[c]=len(flat);flat+=c
            colt.append(vues[c])
tab('TUILES',flat);tab('COLT',colt,'uint16_t')
out.append('enum{'+','.join('T_%s=%d'%k for k in noms.items())+'};')
# palettes de façade : teinte x lumière (0 côté sombre .. 5 sous le réverbère) x 32, couleurs non inversées
FL=[np.array([.40,.42,.60]),np.array([.50,.52,.72]),np.array([.62,.58,.68]),np.array([.86,.72,.66]),np.array([1.12,.90,.70]),np.array([1.38,1.08,.76])]
def facpal(b,l,bois,toile):
    p=[];b=hx(b);L=FL[l]
    for k in(.42,.62,.80,1.,1.12,1.25):p.append(b*k*L)
    p+=[hx(0xb8ad96)*L,hx(0xefe3c8)*L]
    p+=[hx(v)*(1 if 1 else 1) for v in(0x7a3a1c,0xb86a26,0xd98a30,0xf0a83e,0xffc258,0xffd67c,0xffe8a8,0xfff6d8)]
    p+=[hx(v)*(.75+.25*L) for v in(0x141a38,0x1c2448,0x2a3560,0x46568c)]
    w=hx(bois);p+=[w*.35*L,w*.62*L,w*.85*L,w*1.15*L]
    w=hx(toile);p+=[w*.8*L,w*1.0*L,hx(0xd8d0bc)*L,hx(0xf4ecd8)*L]
    p+=[hx(v)*(L*.55+.4) for v in(0x262c48,0x323a5c,0x424c74,0x5a6690)]
    return [c565(c,False) for c in p]
BOIS=[0x7a4a2c,0x3f6a58,0x3a4f80,0x8a3a34,0x6a5a48];r=[]
for t in range(10):
    for l in range(6):r+=facpal(TEINTE[t],l,BOIS[t%5],TEINTE[(t*3+4)%10])
for sp in(0xe8b820,0xe03a30,0xf8e040): # portes : Poste, adresse, porte jaune
    for l in(4,5):r+=facpal(0x8a8fa0,l,sp,sp)            # une porte est toujours éclairée : deux lumières suffisent
tab('FACPAL',r,'uint16_t')
def papal(l):
    L=[.62,.74,.88,1.0][l];p=[]
    for k in range(16):p.append(hx(0xd9c268)*(.34+.055*k)*L*np.array([1,1,.92]))
    for v in(0x3a2a18,0x5a4226,0x6e5230,0x86683e,0xa88650,0x8c1c14,0xd83a28,0xe8c860):p.append(hx(v)*L)
    for v in(0x083018,0x0c5028,0x20c060,0x9cffb8,0xffffff,0x202020,0x606060,0xa0a0a0):p.append(hx(v))
    return [c565(c,False) for c in p]
tab('PAPPAL',sum([papal(l) for l in range(4)],[]),'uint16_t')
tab('EMIS',[0]*8+[4,8,10,12,13,14,15,16]+[0]*16)       # part de lumière propre (sur 16) qui traverse la brume
# ciel : 64 lignes au-dessus de l'horizon
def ciel(h):
    m=lambda a,b,t:a+(b-a)*min(1,max(0,t));c=m(hx(0x5a4a86),hx(0x232a5e),h*1.8);c=m(c,hx(0x0b0f2a),h*1.25-.2);return c+hx(0xd0705a)*(.28*max(0,1-h*6))
D=[(0.125,.625),(.875,.375)]
def dith(c,d):
    c=np.clip(c,0,255);v=(min(31,int(c[0]*31/255+d))<<11)|(min(63,int(c[1]*63/255+d))<<5)|min(31,int(c[2]*31/255+d));return (v&255)<<8|v>>8
out.append('alignas(4)');tab('CIEL',[dith(ciel((67-y)/70.),D[y&1][x]) for x in range(2) for y in range(68)],'uint16_t')
# cyanotype : l'envers est un plan d'architecte. Chaque couleur du décor de nuit devient un bleu selon sa lumière ; ce qui est allumé devient blanc (même calcul dans Moteur.h)
CY=[0x081F4C,0x113A78,0x2A62A4,0x79A7D4,0xD3E4F2];RAMPE=[]
for i in range(64):
    u=min(1,max(0,(i/63-.03)/.72))**.66*4;k=min(3,int(u));RAMPE.append(c565(hx(CY[k])+(hx(CY[k+1])-hx(CY[k]))*(u-k),False))
def cya(c):
    r,g,b=c>>11,c>>5&63,c&31;v=RAMPE[(r*154+g*141+b*76)>>8];k=min(16,max(0,((r-b)*27-180)>>4))
    return ((v>>11)+(((31-(v>>11))*k)>>4))<<11|((v>>5&63)+(((63-(v>>5&63))*k)>>4))<<5|((v&31)+(((31-(v&31))*k)>>4))
sw=lambda c:(c&255)<<8|c>>8
tab('RAMPE',RAMPE,'uint16_t');tab('SOLCY',[sw(cya(sw(c))) for c in solpal(0)[:15*128]],'uint16_t')
CB=[0x0A2658,0x123F7E,0x2E68A8,0xA9C9E4]
def cielc(h):
    u=(1-min(1,h))**1.7*3;k=min(2,int(u));return hx(CB[k])+(hx(CB[k+1])-hx(CB[k]))*(u-k)
cst=dict(CR=CR,SR=SR,WS=s,WC=c)
q=lambda v:round(v*16384)
out.append('enum{C_CL=%d,C_SL=%d,C_CR=%d,C_SR=%d,C_NX=%d,C_NY=%d,C_NT=%d,C_BX=%d,C_BY=%d,C_BT=%d,C_KT=%d,C_KX=%d};'%(q(1.6180339887),q(1.2720196495),q(CR),q(SR),q(NF[1]),q(NF[2]),q(NF[0]),q(B[1]),q(B[2]),q(B[0]),q(corner[0]),q(corner[1])))
out.append('static const float HL=%.7ff,LAMPT=%.7ff,LAMPX=%.7ff;'%(HL,lamp[0],lamp[1]))
out.append('enum{BRUME565=%d,BRNOIR565=%d,JAU565=%d,JAN565=%d};'%(c565(BRUME*1.05,False),c565(BRUME*.45,False),c565(JAU,False),c565(JAU*.22,False)))
open('Ville/Data.h','w').write(('\n'.join(out)+'\n').replace('alignas(4)\nstatic','alignas(4) static'))
print('hl',HL,'octets',sum(np.asarray(0).nbytes for _ in[0]),len(flat))
if len(sys.argv)>1:
    import cv2
    P=np.array(r).reshape(-1,32);pp=np.array(sum([papal(3)],[]));rows=[]
    for k,t in enumerate(tiles):
        pal=pp if k>=noms['PA0'] else P[(k%10)*6+3]
        c=pal[t];im=np.stack([(c&31)*255//31,(c>>5&63)*255//63,(c>>11)*255//31],-1).astype(np.uint8);rows.append(cv2.resize(im,(160,160),interpolation=0))
    while len(rows)%9:rows.append(rows[0]*0)
    cv2.imwrite('/tmp/tuiles.png',np.vstack([np.hstack(rows[i:i+9]) for i in range(0,len(rows),9)]))
