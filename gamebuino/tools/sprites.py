# Personnages et objets, dessinés en formes suréchantillonnées puis réduits à 15 couleurs. Produit Ville/Sprites.h (4 bits par pixel, par colonnes)
import numpy as np,cv2,math,sys
Z=8
def hx(h):return (h&255,h>>8&255,h>>16&255)
class Im:
    def __init__(s,w,h):s.w,s.h=w,h;s.c=np.zeros((h*Z,w*Z,3),np.uint8);s.a=np.zeros((h*Z,w*Z),np.uint8)
    def P(s,pts):return [np.array([[int(x*Z),int(y*Z)] for x,y in pts],np.int32)]
    def poly(s,pts,col):cv2.fillPoly(s.c,s.P(pts),hx(col));cv2.fillPoly(s.a,s.P(pts),255)
    def ell(s,x,y,a,b,col,r=0):
        for im,c in((s.c,hx(col)),(s.a,255)):cv2.ellipse(im,(int(x*Z),int(y*Z)),(int(a*Z),int(b*Z)),r,0,360,c,-1)
    def trait(s,pts,l,col):
        for im,c in((s.c,hx(col)),(s.a,255)):
            for (x0,y0),(x1,y1) in zip(pts,pts[1:]):cv2.line(im,(int(x0*Z),int(y0*Z)),(int(x1*Z),int(y1*Z)),c,max(1,int(l*Z)));cv2.circle(im,(int(x1*Z),int(y1*Z)),int(l*Z/2),c,-1);cv2.circle(im,(int(x0*Z),int(y0*Z)),int(l*Z/2),c,-1)
    def fin(s,pal):
        a=s.a.reshape(s.h,Z,s.w,Z).mean((1,3));c=(s.c.astype(float)*(s.a[...,None]>0)).reshape(s.h,Z,s.w,Z,3).sum((1,3))/np.maximum(1,(s.a>0).reshape(s.h,Z,s.w,Z).sum((1,3)))[...,None]
        P=np.array([hx(v) for v in pal],float);d=((c[:,:,None]-P[None,None])**2*np.array([.6,1.2,1.])).sum(-1);i=d.argmin(-1)+1;i[a<118]=0;return i
def destinataire(f):
    m=Im(32,72);ph=f*math.pi/2;s=math.sin(ph);k=math.cos(ph);N,N1,N2,N3=0x0b0c16,0x151827,0x222842,0x333c5e
    b=abs(s)*.8
    for sg in(-1,1): # jambes
        g=s*sg;hx_,hy=16+sg*1.7,41-b;kx=16+sg*2.0+g*1.8;ky=54-b;fy=69.5-max(0,g)*3.0;fx=16+sg*2.2+g*2.6
        m.trait([(hx_,hy),(kx,ky),(fx,fy)],3.0,N if sg*s<0 else N1);m.poly([(fx-1.6,fy),(fx+2.6*1,fy),(fx+3.0,fy+2),(fx-1.7,fy+2)],N)
    for sg in(-1,1): # bras, très longs
        g=-s*sg;m.trait([(16+sg*5.0,20-b),(16+sg*7.4+g*.6,34-b),(16+sg*7.0+g*2.2,47-b)],2.3,N1);x,y=16+sg*7.0+g*2.2,48-b
        for q in(-1,0,1):m.trait([(x,y),(x+q*1.2+sg*.2,y+5.5-abs(q))],.75,0xb8b09a)
    m.poly([(10,19-b),(22,19-b),(21.4,30-b),(23,46-b),(9,46-b),(10.6,30-b)],N1)       # veste
    m.poly([(10,19-b),(13,18-b),(12.4,45-b),(9,46-b),(10.6,30-b)],N2)
    m.poly([(14.2,18-b),(17.8,18-b),(16,27-b)],0xc9c2ae);m.poly([(15.4,18.6-b),(16.6,18.6-b),(17,25-b),(16,27-b),(15,25-b)],0x7a1620)
    m.trait([(16,28-b),(16,45-b)],.5,N);m.trait([(12.6,19-b),(15.8,28-b)],.7,N3);m.trait([(19.4,19-b),(16.2,28-b)],.7,N3)
    m.trait([(16,19-b),(16,16-b)],2.4,0xb8b09a)
    t=.5*s
    m.poly([(9.4+t,8.4-b),(22.6+t,8.4-b),(22.6+t,17-b),(9.4+t,17-b)],0xe9e0c4)        # visage : une enveloppe
    m.poly([(9.4+t,17-b),(22.6+t,17-b),(16+t,12-b)],0xd2c8a8)
    m.trait([(9.6+t,8.8-b),(16+t,13.6-b),(22.4+t,8.8-b)],.6,0x8a8068);m.ell(16+t,13.4-b,1.7,1.7,0xc01c28);m.ell(15.6+t,13-b,.6,.6,0xff6a5a)
    m.poly([(6.5+t,8.6-b),(25.5+t,8.6-b),(24.5+t,7-b),(7.5+t,7-b)],N);m.poly([(10.4+t,7.2-b),(21.6+t,7.2-b),(21+t,1-b if b<1 else 0),(11+t,1-b if b<1 else 0)],N1);m.poly([(10.4+t,7.2-b),(21.6+t,7.2-b),(21.5+t,5.8-b),(10.5+t,5.8-b)],0x7a1620);m.poly([(11+t,1.2-b),(13+t,1.2-b),(12.6+t,5.6-b),(10.6+t,5.6-b)],N2)
    return m.fin([0x0b0c16,0x151827,0x222842,0x333c5e,0xe9e0c4,0xd2c8a8,0xb8b09a,0x8a8068,0xc01c28,0xff6a5a,0x7a1620,0xc9c2ae,0x4a1018,0x5a5444,0x9a9280])
def ancien(f): # le facteur d'avant
    m=Im(24,52);s=math.sin(f*math.pi/2)
    for sg in(-1,1):
        g=s*sg;m.trait([(12+sg*2.2,33),(12+sg*2.4+g*1.6,48-max(0,g)*1.6)],3.2,0x232c4a);m.poly([(12+sg*2.4+g*1.6-2,48.5-max(0,g)*1.6),(12+sg*2.4+g*1.6+2.8,48.5-max(0,g)*1.6),(12+sg*2.4+g*1.6+2.8,51-max(0,g)*1.6),(12+sg*2.4+g*1.6-2,51-max(0,g)*1.6)],0x2a1c14)
    m.poly([(6.4,17),(17.6,17),(18.6,35),(5.4,35)],0x3a5088);m.poly([(6.4,17),(9.4,17),(9,35),(5.4,35)],0x5472b0)
    for sg in(-1,1):m.trait([(12+sg*5.6,19),(12+sg*7+(-s*sg)*1.,31)],2.9,0x3a5088 if sg>0 else 0x5472b0);m.ell(12+sg*7+(-s*sg)*1.,32.6,1.6,1.6,0xe0a880)
    m.trait([(7,18),(17,31)],1.3,0x8a5a2c);m.poly([(14.4,29),(20.6,29),(20.6,36),(14.4,36)],0xa8703a);m.poly([(14.4,29),(20.6,29),(20.2,32),(14.8,32)],0x8a5a2c)
    m.ell(12,11,4.6,5.4,0xe0a880);m.ell(12,15.4,4.4,3.4,0xe8e6ea);m.poly([(8,12.6),(16,12.6),(16.2,16),(7.8,16)],0xe8e6ea);m.ell(12,14.0,1.5,.6,0x9a5a50)
    m.ell(10.2,10.4,.7,.8,0x1a1c2c);m.ell(13.8,10.4,.7,.8,0x1a1c2c);m.ell(12,12,1,.9,0xc88a68)
    m.poly([(6.8,7.4),(17.2,7.4),(17.6,3.6),(6.4,3.6)],0x232c4a);m.poly([(6,8.8),(18,8.8),(17.4,7.2),(6.6,7.2)],0x141a30);m.poly([(10.6,3.9),(13.4,3.9),(13.4,6.6),(10.6,6.6)],0xf0c040)
    return m.fin([0x232c4a,0x2a1c14,0x3a5088,0x5472b0,0xe0a880,0x8a5a2c,0xa8703a,0xe8e6ea,0x9a5a50,0x1a1c2c,0xc88a68,0x141a30,0xf0c040,0xc4c0cc,0x6c4420])
def chat(f):
    m=Im(26,20);s=math.sin(f*math.pi/2);N,G,C=0x15131c,0x2c2836,0x443e54
    for i,(x,ph) in enumerate(((7,0),(9.4,2),(16,2),(18.4,0))):
        g=math.sin((f+ph)*math.pi/2);m.trait([(x,12),(x+g*1.8,18-max(0,g)*1.0)],1.9,N if i%2 else G)
    m.trait([(5.5,10),(2.6,7-.6*s),(2.6,3+.8*s)],1.5,N)
    m.ell(12,10.4,7.4,3.6,G);m.ell(11.6,9.2,6.4,1.8,C)
    m.ell(20.4,7,3.7,3.3,G);m.poly([(17.4,5.4),(17.7,.8),(20,3.8)],N);m.poly([(23.6,5.4),(23.4,.8),(21,3.8)],N)
    m.ell(19.6,6.8,.8,.9,0xffd84a);m.ell(22.4,6.8,.8,.9,0xffd84a);m.ell(21.2,8.4,.5,.4,0xd88a90)
    m.poly([(17.2,9.6),(23,9.8),(22.8,11),(17.4,11)],0xd83a30);m.ell(20.4,11.4,.8,.8,0xffe08a)
    return m.fin([N,G,C,0xffd84a,0xd88a90,0xd83a30,0xffe08a,0x5a5468,0x8a2420,0x0c0a10,0x383244,0x201c28,0xb89030,0x000000,0xffffff])
def lampe(on):
    m=Im(16,84);F,F1,F2=0x14182c,0x262c48,0x40486c
    m.trait([(8,18),(8,80)],1.5,F1);m.trait([(7.6,18),(7.6,80)],.5,F2);m.poly([(5.4,84),(10.6,84),(9.6,74),(6.4,74)],F);m.poly([(5.8,75),(10.2,75),(10,73),(6,73)],F2);m.poly([(6.4,38),(9.6,38),(9.6,40),(6.4,40)],F2);m.trait([(4,21),(12,21)],.9,F)
    g=(0xffe9a8,0xfff8dc,0xffc860) if on else(0x232a44,0x2e3858,0x1c2238)
    m.poly([(4,6),(12,6),(10.6,18),(5.4,18)],g[0]);m.poly([(6.2,7),(9.8,7),(9.4,17),(6.8,17)],g[1]);m.poly([(5.0,14.6),(11,14.6),(10.6,18),(5.4,18)],g[2])
    m.trait([(4,6),(5.4,18)],.7,F);m.trait([(12,6),(10.6,18)],.7,F);m.trait([(8,6),(8,18)],.5,F1);m.poly([(2.8,6.4),(13.2,6.4),(10,2.4),(6,2.4)],F);m.ell(8,1.8,1.1,1.1,F2)
    return m.fin([F,F1,F2,0xffe9a8,0xfff8dc,0xffc860,0x232a44,0x2e3858,0x1c2238,0xd89a48,0x6a5a50,0x0c1020,0x505a80,0xa08050,0xffffff])
def lanterne():
    m=Im(12,18);m.trait([(3,5),(6,1),(9,5)],.9,0x4a3020);m.poly([(2,6),(10,6),(9,4),(3,4)],0x5a1c18);m.poly([(2.4,6),(9.6,6),(9.6,15),(2.4,15)],0xe83828);m.poly([(4,7),(8,7),(8,14),(4,14)],0xffa060);m.poly([(5,8),(7,8),(7,13),(5,13)],0xfff0b0);m.poly([(1.6,15),(10.4,15),(10.4,18),(1.6,18)],0x5a1c18)
    return m.fin([0x4a3020,0x5a1c18,0xe83828,0xffa060,0xfff0b0,0xb02820,0xff7040]+[0]*8)
def lettre():
    m=Im(18,14);m.poly([(1,1),(17,1),(17,12.4),(1,12.4)],0xf6eed8);m.poly([(1,12.4),(17,12.4),(9,6)],0xdcd2b4);m.trait([(1.3,1.5),(9,7.6),(16.7,1.5)],.8,0x9a8a66);m.trait([(1.2,1.2),(16.8,1.2),(16.8,12.2),(1.2,12.2),(1.2,1.2)],.6,0x7a6a4c);m.ell(9,7.4,1.8,1.8,0xc82a30)
    return m.fin([0xf6eed8,0xdcd2b4,0x9a8a66,0x7a6a4c,0xc82a30,0xe8dec4,0xb8a880]+[0]*8)
def reverb(): # petit réverbère allumé : l'icône de la panne de lumière
    m=Im(14,18);m.poly([(6,8),(8,8),(8,17),(6,17)],0xb4bad4);m.poly([(3.4,16),(10.6,16),(10.6,18),(3.4,18)],0xb4bad4);m.poly([(3,2.6),(11,2.6),(9.6,10),(4.4,10)],0xffc040);m.poly([(5,3.6),(9,3.6),(8.4,9),(5.6,9)],0xfff4c0);m.poly([(2,3),(12,3),(9,.4),(5,.4)],0x8088b0);m.poly([(4,9.6),(10,9.6),(10,10.8),(4,10.8)],0x8088b0)
    return m.fin([0xb4bad4,0xffc040,0xfff4c0,0x8088b0]+[0]*11)
def portev(): # la porte verte des couloirs
    m=Im(12,18);m.poly([(0,0),(12,0),(12,18),(0,18)],0x9cffb8);m.poly([(1.6,1.6),(10.4,1.6),(10.4,18),(1.6,18)],0x20a050);m.poly([(3,3.4),(9,3.4),(9,8.4),(3,8.4)],0x0c5028);m.poly([(3,10.4),(9,10.4),(9,16),(3,16)],0x0c5028);m.ell(9.4,9.6,.9,.9,0xffffff)
    return m.fin([0x9cffb8,0x20a050,0x0c5028,0xffffff]+[0]*11)
def casquette(): # celle du facteur d'avant
    m=Im(20,12);m.poly([(2,1.4),(18,1.4),(16.4,6.6),(3.6,6.6)],0x5472b0);m.poly([(3.6,6),(16.4,6),(16.4,8.4),(3.6,8.4)],0xb4bad4);m.poly([(3.2,8.2),(16.8,8.2),(18.4,11.4),(1.6,11.4)],0x3a5088);m.ell(10,4.6,2,2.2,0xf0c040)
    return m.fin([0x5472b0,0xb4bad4,0x3a5088,0xf0c040]+[0]*11)
def cadran(): # l'horloge du rond, sur les cartes : un petit cadran à dix heures dix, posé pixel par pixel
    f=np.zeros((13,13),np.uint8)
    for y in range(13):
        for x in range(13):r=(x-6)**2+(y-6)**2;f[y,x]=3 if r<=18 else 2 if r<=30 else 1 if r<=42 else 0
    for x,y in((6,6),(5,5),(4,4),(7,5),(8,4),(9,3)):f[y,x]=4
    return f
def horloge(): # l'horloge du rond est un vrai volume (Moteur::horloge) : ici, seulement ses couleurs, celles des réverbères, et son encombrement
    return np.ones((88,24),int)
S=[('DEST',[destinataire(f) for f in range(4)],[0x0b0c16,0x151827,0x222842,0x333c5e,0xe9e0c4,0xd2c8a8,0xb8b09a,0x8a8068,0xc01c28,0xff6a5a,0x7a1620,0xc9c2ae,0x4a1018,0x5a5444,0x9a9280],.100),
 ('ANCIEN',[ancien(f) for f in(0,1,3)],[0x232c4a,0x2a1c14,0x3a5088,0x5472b0,0xe0a880,0x8a5a2c,0xa8703a,0xe8e6ea,0x9a5a50,0x1a1c2c,0xc88a68,0x141a30,0xf0c040,0xc4c0cc,0x6c4420],.062),
 ('CHAT',[chat(f) for f in range(4)],[0x1c1a28,0x3a3450,0x5c5478,0xffd84a,0xd88a90,0xd83a30,0xffe08a,0x5a5468,0x8a2420,0x0c0a10,0x383244,0x201c28,0xb89030,0,0xffffff],.030),
 ('LAMPE',[lampe(1),lampe(0)],[0x14182c,0x262c48,0x40486c,0xffe9a8,0xfff8dc,0xffc860,0x232a44,0x2e3858,0x1c2238,0xd89a48,0x6a5a50,0x0c1020,0x505a80,0xa08050,0xffffff],.118),
 ('LANTERNE',[lanterne()],[0x4a3020,0x5a1c18,0xe83828,0xffa060,0xfff0b0,0xb02820,0xff7040]+[0]*8,.022),
 ('LETTRE',[lettre()],[0xf6eed8,0xdcd2b4,0x9a8a66,0x7a6a4c,0xc82a30,0xe8dec4,0xb8a880]+[0]*8,.013),
 ('REVERB',[reverb()],[0xb4bad4,0xffc040,0xfff4c0,0x8088b0]+[0]*11,.022),
 ('PORTEV',[portev()],[0x9cffb8,0x20a050,0x0c5028,0xffffff]+[0]*11,.022),
 ('PORTEJ',[portev()],[0xfff0a0,0xf0c030,0x8a5a10,0xffffff]+[0]*11,.022),
 ('HORLOGE',[horloge()],[0x10142a,0x1c2240,0x2c345a,0x465080,0xffe9a8,0xfff8dc,0xb08a48,0x10142a]+[0]*7,.44),
 ('CASQ',[casquette()],[0x5472b0,0xb4bad4,0x3a5088,0xf0c040]+[0]*11,.014),
 ('CADRAN',[cadran()],[0x10142c,0xffc040,0xfff4d0,0x10142c]+[0]*11,.014)]
def c565(v):return (v>>16&255)*31//255<<11|(v>>8&255)*63//255<<5|(v&255)*31//255
o=['// Généré par tools/sprites.py','#pragma once','#include <stdint.h>'];off=0;data=[];pal=[];tb=[];nm=[]
vues=[];vus_={};colo=[]
for n,F,p,h in S:                                      # colonnes identiques rangées une seule fois : SPRC dit où commence chacune
    H_,W=F[0].shape;tb.append((len(colo),W,H_,len(F),round(h*1024*4)));nm.append('S_'+n);pal+=[0]+[c565(v) for v in p]
    for f in F:
        for x in range(W):
            c=list(f[:,x])+[0]*(H_&1);c=bytes(int(c[y])|int(c[y+1])<<4 for y in range(0,len(c),2));o_=vus_.get(c)
            if o_ is None:
                o_=bytes(data).find(c)                  # peut-être déjà là, à l'intérieur d'une autre
                if o_<0:o_=len(data);data+=c
                vus_[c]=o_
            colo.append(o_)
        vues.append((f,p))
o.append('static const uint8_t SPRD[%d]={%s};'%(len(data),','.join(map(str,data))))
o.append('static const uint16_t SPRC[%d]={%s};'%(len(colo),','.join(map(str,colo))))
o.append('static const uint16_t SPRP[%d]={%s};'%(len(pal),','.join(map(str,pal))))
o.append('enum{%s};struct SprT{uint16_t off;uint8_t w,h,n;uint16_t haut;};static const SprT SPR[%d]={%s};'%(','.join(nm),len(tb),','.join('{%d,%d,%d,%d,%d}'%t for t in tb)))
import re as _r
F_=list(map(int,_r.search(r'FONT\[535\]=\{([^}]*)\}',open('Ville/Police.h').read()).group(1).split(',')))
B_=[]
for g in range(107):
    c=[i for i in range(5) if F_[g*5+i]];B_.append((c[0]|c[-1]<<4) if c else 0x20)
o.append('static const uint8_t BORNE[107]={%s};'%','.join(map(str,B_)))
open('Ville/Sprites.h','w').write('\n'.join(o)+'\n');print('sprites',len(data),'octets')
L=[]
for f,p in vues:
    P=np.array([(120,90,80)]+[hx(v) for v in p],np.uint8);i=P[f];i=cv2.resize(i,None,fx=5,fy=5,interpolation=0);i=cv2.copyMakeBorder(i,500-i.shape[0],0,4,4,0,value=(120,90,80));L.append(i)
cv2.imwrite('/tmp/spr.png',np.hstack(L))
