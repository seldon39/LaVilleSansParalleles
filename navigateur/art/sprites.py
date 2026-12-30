# Personnages en pixel art 2D, dessinés en formes suréchantillonnées puis réduits à une petite palette.
# Mêmes silhouettes que la version pour console, deux fois plus fines, avec trois vues (face, dos, profil).
# alpha 255 : pixel éclairé par la scène ; alpha 200 : pixel lumineux ; 0 : vide.
import numpy as np,cv2,math,json
from PIL import Image
Z=8
def hx(h):return (h>>16&255,h>>8&255,h&255)
class Im:
    def __init__(s,w,h,k=2):s.k=k;s.w,s.h=int(w*k),int(h*k);s.c=np.zeros((s.h*Z,s.w*Z,3),np.uint8);s.a=np.zeros((s.h*Z,s.w*Z),np.uint8);s.g=np.zeros((s.h*Z,s.w*Z),np.uint8);s.pal=set();s.lum=0
    def q(s,v):return int(round(v*Z*s.k))
    def pose(s,col):s.pal.add(col);return ((s.c,hx(col)),(s.a,255),(s.g,255 if s.lum else 0))
    def poly(s,pts,col):
        p=[np.array([[s.q(x),s.q(y)] for x,y in pts],np.int32)]
        for im,c in s.pose(col):cv2.fillPoly(im,p,c)
    def ell(s,x,y,a,b,col,r=0):
        for im,c in s.pose(col):cv2.ellipse(im,(s.q(x),s.q(y)),(max(1,s.q(a)),max(1,s.q(b))),r,0,360,c,-1)
    def trait(s,pts,l,col):
        for im,c in s.pose(col):
            for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
                A,B=(s.q(x0),s.q(y0)),(s.q(x1),s.q(y1));cv2.line(im,A,B,c,max(1,s.q(l)));r=max(1,s.q(l)//2);cv2.circle(im,A,r,c,-1);cv2.circle(im,B,r,c,-1)
    def fin(s,bord=None,halo=None):
        R=lambda x:x.reshape(s.h,Z,s.w,Z)
        a=R(s.a.astype(float)).mean((1,3));m=(s.a>0);c=(s.c.astype(float)*m[...,None]).reshape(s.h,Z,s.w,Z,3).sum((1,3))/np.maximum(1,R(m).sum((1,3)))[...,None]
        P=np.array([hx(v) for v in sorted(s.pal)],float);d=((c[:,:,None]-P[None,None])**2*np.array([1.,1.2,.6])).sum(-1);o=np.zeros((s.h,s.w,4),np.uint8);o[...,:3]=P[d.argmin(-1)];on=a>=118;g=R(s.g.astype(float)).mean((1,3))>140
        o[...,3]=np.where(on,np.where(g,200,255),0)
        if bord is not None: # liseré d'un pixel, clair en haut à gauche : la silhouette se lit dans le noir
            v=np.pad(on,1);h=on&(~v[1:-1,:-2]|~v[:-2,1:-1])&~g;o[h,:3]=(o[h,:3]*.45+np.array(hx(bord))*.55).astype(np.uint8)
        if halo is not None: # liseré lumineux tout autour : une bête noire reste visible sur un pavé noir
            v=np.pad(on,1);h=~on&(v[1:-1,:-2]|v[1:-1,2:]|v[:-2,1:-1]|v[2:,1:-1]);o[h,:3]=hx(halo);o[h,3]=200
        return o
N,N1,N2,N3,N4=0x0b0c16,0x151827,0x222842,0x333c5e,0x465180
E0,E1,E2,E3=0xf4ecd2,0xe2d8b8,0xc4b890,0x8a8068
PEAU,OS=0xd2c8a8,0xb8b09a
def valise(m,x,y):   # la valise, au bout du bras
    m.trait([(x-1.6,y+5.4),(x-1.2,y+3.8),(x+1.2,y+3.8),(x+1.6,y+5.4)],.7,CU);m.poly([(x-4.8,y+5.2),(x+4.8,y+5.2),(x+4.8,y+12.6),(x-4.8,y+12.6)],CU);m.poly([(x-4.2,y+5.8),(x+4.2,y+5.8),(x+4.2,y+12),(x-4.2,y+12)],CU2)
    for d in(-2.6,2.6):m.trait([(x+d,y+5.4),(x+d,y+12.4)],.7,CU)
    m.trait([(x-4,y+6.2),(x+4,y+6.2)],.4,CU3);m.poly([(x-.8,y+7),(x+.8,y+7),(x+.8,y+8.4),(x-.8,y+8.4)],0xe0c060)
def homme(f,vue,val=0,hum=0):
    m=Im(36,76);ph=f/8*2*math.pi;s=math.sin(ph);c=math.cos(ph);b=abs(s)*.8;X=18;Y=3
    if vue=='profil':
        for sg,co in((-1,N),(1,N1)):
            g=s*sg;h=(X,42+Y-b);k=(X+g*3.6+1,55+Y-b-max(0,c*sg)*1.2);p=(X+g*7.2-(1.6 if c*sg>0 else 0),70+Y-max(0,c*sg)*3.2);m.trait([h,k,p],3.3,co);m.poly([(p[0]-1.6,p[1]-1),(p[0]+4.4,p[1]+.4),(p[0]+4.8,p[1]+2.4),(p[0]-1.8,p[1]+2.4)],N)
        g=-s;m.trait([(X-.4,21+Y-b),(X+g*-2.6,34+Y-b),(X+g*-5+1,46+Y-b)],2.4,N)
        m.poly([(X-4.4,19+Y-b),(X+3.6,19+Y-b),(X+4.4,31+Y-b),(X+4.6+s*1.2,49+Y-b),(X-6-abs(s)*1.4,50+Y-b),(X-4.6,31+Y-b)],N1);m.poly([(X-4.4,19+Y-b),(X-2.4,18.6+Y-b),(X-2.8,31+Y-b),(X-3.6,49.6+Y-b),(X-6-abs(s)*1.4,50+Y-b),(X-4.6,31+Y-b)],N2)
        m.trait([(X+1,31+Y-b),(X+1.6,48+Y-b)],.4,N);m.trait([(X-1.4,33+Y-b),(X-2.4,49+Y-b)],.4,N)
        m.trait([(X,21+Y-b),(X+g*2.6,34.6+Y-b),(X+g*5+1.6,47+Y-b)],2.7,N2);m.trait([(X-.6,22+Y-b),(X+g*2.4-.7,34+Y-b)],.6,N3);x,y=X+g*5+1.8,48.4+Y-b
        for q in(-.8,.2,1.1):m.trait([(x,y),(x+q*1.2+.6,y+5.2-abs(q))],.7,OS)
        m.trait([(X+.6,19+Y-b),(X+.8,16+Y-b)],2.3,OS);m.poly([(X+1.6,19+Y-b),(X+3.8,20+Y-b),(X+3.4,25+Y-b),(X+2.4,24+Y-b)],0x7a1620)
        if hum:
            m.poly([(X-3,8+Y-b),(X+3,8+Y-b),(X+3.4,12+Y-b),(X+4.4,13.4+Y-b),(X+3.2,14+Y-b),(X+2.8,17+Y-b),(X-1,17.4+Y-b),(X-3,14+Y-b)],P0);m.poly([(X-3.4,8+Y-b),(X-.6,8+Y-b),(X-1,13+Y-b),(X-3,15+Y-b)],0x4a3628);m.ell(X-.6,12.4+Y-b,.8,1.2,P1);m.ell(X+2.1,11.6+Y-b,.5,.6,0x1a1a24);m.trait([(X+1.6,15+Y-b),(X+3.4,15+Y-b)],.9,0x4a3628)
        else:
            m.lum=1;m.poly([(X+.2,8+Y-b),(X+3,8+Y-b),(X+3,17.4+Y-b),(X+.2,17.4+Y-b)],E0);m.poly([(X+.2,8+Y-b),(X+1,8+Y-b),(X+1,17.4+Y-b),(X+.2,17.4+Y-b)],E2);m.ell(X+3.1,13.4+Y-b,.7,1.7,0xc01c28);m.lum=0
        if val:valise(m,x,y-1)
        m.poly([(X-8,8.8+Y-b),(X+9.4,8.8+Y-b),(X+8.6,7+Y-b),(X-7,7+Y-b)],N);m.poly([(X-5,7.4+Y-b),(X+5.6,7.4+Y-b),(X+5,Y+.4-b),(X-3.6,Y-b)],N1);m.poly([(X-5,7.4+Y-b),(X+5.6,7.4+Y-b),(X+5.4,5.7+Y-b),(X-4.8,5.7+Y-b)],0x5a1018);m.poly([(X-3.6,Y-b),(X-2,Y-b),(X-3,5.6+Y-b),(X-4.7,5.6+Y-b)],N2)
        return m.fin(N4)
    dos=vue=='dos'
    for sg in(-1,1): # jambes
        g=s*sg;h=(X+sg*1.8,42+Y-b);k=(X+sg*2.1+g*1.4,55+Y-b);y=70.6+Y-max(0,g)*3.4;x=X+sg*2.4+g*1.8;m.trait([h,k,(x,y)],3.3,N if g<0 else N1);m.trait([(h[0]-1,h[1]+4),(k[0]-1,k[1]),(x-.9,y-3)],.5,N2);m.poly([(x-1.9,y-.4),(x+1.9,y-.4),(x+2.5,y+2.2),(x-2.5,y+2.2)],N);m.trait([(x-1.6,y+.9),(x+1.4,y+.9)],.35,N3)
    for sg in(-1,1): # bras, très longs
        g=-s*sg;m.trait([(X+sg*5.3,20.6+Y-b),(X+sg*7.7+g*.5,34+Y-b),(X+sg*7.3+g*1.8,47+Y-b)],2.5,N1);m.trait([(X+sg*5.3-.8,21+Y-b),(X+sg*7.7+g*.5-.8,34+Y-b),(X+sg*7.3+g*1.8-.8,46+Y-b)],.6,N3);x,y=X+sg*7.3+g*1.8,48+Y-b;m.trait([(x-1.1,y-1.1),(x+1.1,y-1.1)],.7,E2)
        for q in(-1.2,-.4,.4,1.2):m.trait([(x,y),(x+q*1.0+sg*.2,y+5.8-abs(q)*.8)],.55,OS)
    m.poly([(X-6.2,19.4+Y-b),(X+6.2,19.4+Y-b),(X+5.6,31+Y-b),(X+7.4+s*.5,49+Y-b),(X-7.4+s*.5,49+Y-b),(X-5.6,31+Y-b)],N1)
    m.poly([(X-6.2,19.4+Y-b),(X-3,18.2+Y-b),(X-3.5,31+Y-b),(X-3.8,49+Y-b),(X-7.4+s*.5,49+Y-b),(X-5.6,31+Y-b)],N2);m.trait([(X-5.9,20+Y-b),(X-5.2,31+Y-b),(X-6.9+s*.5,48.4+Y-b)],.45,N3)
    for x in(-5.4,-1.6,2.6,5.2):m.trait([(X+x*.75,34+Y-b),(X+x+s*.4,48.6+Y-b)],.35,N)
    if dos:
        m.trait([(X,20+Y-b),(X,48+Y-b)],.4,N);m.poly([(X-3.4,31+Y-b),(X+3.4,31+Y-b),(X+3.4,32.6+Y-b),(X-3.4,32.6+Y-b)],N2);m.ell(X-2.6,31.8+Y-b,.4,.4,0xc4a050);m.ell(X+2.6,31.8+Y-b,.4,.4,0xc4a050);m.poly([(X-4,18.2+Y-b),(X+4,18.2+Y-b),(X+3,20.6+Y-b),(X-3,20.6+Y-b)],N3)
    else:
        m.poly([(X-2,18.2+Y-b),(X+2,18.2+Y-b),(X,29+Y-b)],0xd8d2be);m.poly([(X-.8,18.8+Y-b),(X+.8,18.8+Y-b),(X+1.2,25.6+Y-b),(X,28.6+Y-b),(X-1.2,25.6+Y-b)],0x8a1a24);m.trait([(X-.3,20.6+Y-b),(X-.4,26+Y-b)],.35,0xc03038)
        m.poly([(X-4.4,18.4+Y-b),(X-1.8,18.2+Y-b),(X-.1,29.4+Y-b),(X-2.6,25+Y-b)],N3);m.poly([(X+4.4,18.4+Y-b),(X+1.8,18.2+Y-b),(X+.1,29.4+Y-b),(X+2.6,25+Y-b)],N2);m.trait([(X,29+Y-b),(X+.3,48.4+Y-b)],.45,N)
        for i in range(3):
            for sg in(-1,1):m.ell(X+sg*1.5,32+i*4.2+Y-b,.5,.5,0xc4a050)
        m.trait([(X+2.8,37.6+Y-b),(X+5.2,37+Y-b)],.5,N3);m.trait([(X-5.2,37+Y-b),(X-2.8,37.6+Y-b)],.5,N)
    m.trait([(X,19+Y-b),(X,16.4+Y-b)],2.6,OS)
    t=.45*s;x0,x1,y0,y1=X-7.2+t,X+7.2+t,8.3+Y-b,17.8+Y-b
    if hum:                          # un simple voyageur : un visage
        t*=.6
        if dos:m.poly([(X-4.6+t,8+Y-b),(X+4.6+t,8+Y-b),(X+4.4+t,14.4+Y-b),(X+2.6+t,17+Y-b),(X-2.6+t,17+Y-b),(X-4.4+t,14.4+Y-b)],0x4a3628);m.poly([(X-2.2+t,15.6+Y-b),(X+2.2+t,15.6+Y-b),(X+2+t,18+Y-b),(X-2+t,18+Y-b)],P1)
        else:
            m.poly([(X-4.6+t,8+Y-b),(X+4.6+t,8+Y-b),(X+4.6+t,13+Y-b),(X+2.6+t,17.4+Y-b),(X-2.6+t,17.4+Y-b),(X-4.6+t,13+Y-b)],P0);m.poly([(X+2.4+t,8+Y-b),(X+4.6+t,8+Y-b),(X+4.6+t,13+Y-b),(X+2.6+t,17.4+Y-b),(X+1.6+t,17+Y-b)],P1)
            for d in(-4.6,4.6):m.poly([(X+d-.5+t,8+Y-b),(X+d+.5+t,8+Y-b),(X+d+.4+t,12+Y-b),(X+d-.4+t,12+Y-b)],0x4a3628)
            for d in(-1.9,1.9):m.ell(X+d+t,11.8+Y-b,.6,.7,0x1a1a24);m.trait([(X+d-.9+t,10.4+Y-b),(X+d+.9+t,10.4+Y-b)],.45,0x4a3628)
            m.trait([(X+t,12+Y-b),(X+.3+t,13.6+Y-b)],.5,P2);m.trait([(X-1.9+t,15+Y-b),(X+1.9+t,15+Y-b)],1.1,0x4a3628)
        t/=.6
    else:
        m.lum=1;m.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],E0) # visage : une enveloppe
        if dos: # au dos, l'adresse et le timbre
            for i,l in enumerate((6.2,7.6,5)):m.trait([(x0+1.4,y0+3.8+i*1.7),(x0+1.4+l,y0+3.8+i*1.7)],.5,E3)
            m.poly([(x1-4,y0+1),(x1-1,y0+1),(x1-1,y0+4.6),(x1-4,y0+4.6)],0xc01c28);m.poly([(x1-3.4,y0+1.6),(x1-1.6,y0+1.6),(x1-1.6,y0+4),(x1-3.4,y0+4)],0xf08a78)
            for i in range(3):m.trait([(x1-7.4,y0+1.8+i*.9),(x1-4.6,y0+2.2+i*.9)],.3,E3)
        else:
            m.poly([(x0,y1),(x1,y1),(X+t,y0+4.4)],E1);m.poly([(x0,y0),(x1,y0),(X+t,y0+5.6)],0xfffae8);m.trait([(x0+.2,y0+.3),(X+t,y0+5.6),(x1-.2,y0+.3)],.55,E3);m.trait([(x0+.3,y1-.3),(X-2+t,y0+4.8)],.35,E2);m.trait([(x1-.3,y1-.3),(X+2+t,y0+4.8)],.35,E2)
            m.ell(X+t,y0+5.4,2,2,0x8a1018);m.ell(X+t,y0+5.3,1.7,1.7,0xc01c28);m.ell(X-.5+t,y0+4.8,.55,.55,0xff8a78);m.trait([(X-.6+t,y0+6),(X+.7+t,y0+5.4)],.35,0x8a1018)
        m.trait([(x0,y1),(x1,y1)],.35,E3);m.lum=0
    if val:sg=1 if dos else -1;g=-s*sg;valise(m,X+sg*7.3+g*1.8,47+Y-b)
    m.poly([(X-10.4+t,8.9+Y-b),(X+10.4+t,8.9+Y-b),(X+9.6+t,7.1+Y-b),(X-9.6+t,7.1+Y-b)],N);m.trait([(X-9.4+t,7.5+Y-b),(X+9.2+t,7.5+Y-b)],.4,N3)
    m.poly([(X-6+t,7.3+Y-b),(X+6+t,7.3+Y-b),(X+5.3+t,.6+Y-b),(X+1+t,1.3+Y-b),(X-5.3+t,.4+Y-b)],N1);m.poly([(X-6+t,7.3+Y-b),(X-3.8+t,7.3+Y-b),(X-3.4+t,.8+Y-b),(X-5.3+t,.4+Y-b)],N2);m.poly([(X-6+t,7.3+Y-b),(X+6+t,7.3+Y-b),(X+5.8+t,5.5+Y-b),(X-5.8+t,5.5+Y-b)],0x5a1018);m.trait([(X-5.6+t,5.9+Y-b),(X+5.6+t,5.9+Y-b)],.35,0x8a1a24)
    return m.fin(N4)
B0,B1,B2,B3=0x1c2444,0x2c3c70,0x4460a0,0x6c8cd0
P0,P1,P2=0xf0bc94,0xd89a74,0xb07450
BL,BL2=0xf0eef2,0xc4c0cc
CU,CU2,CU3=0x6c4420,0x94602c,0xb88040
OR=0xf0c040
def facteur(f,vue,tend=0):
    m=Im(30,54);ph=f/8*2*math.pi;s=math.sin(ph);c=math.cos(ph);b=abs(s)*.6;X=14 if vue!='profil' else 14
    if vue=='profil':
        for sg,co in((-1,B0),(1,B1)):
            g=s*sg;k=(X+g*2.4+.8,41-b);p=(X+g*5-(1.2 if c*sg>0 else 0),50-max(0,c*sg)*2.6);m.trait([(X,34-b),k,p],3.3,co);m.poly([(p[0]-1.6,p[1]-.4),(p[0]+3.4,p[1]+.6),(p[0]+3.6,p[1]+2.6),(p[0]-1.8,p[1]+2.6)],0x2a1c14)
        m.trait([(X,20-b),(X+s*3.6,32-b)],2.8,B1)
        m.poly([(X-4,17-b),(X+3.6,17-b),(X+4.8,30-b),(X+4.2,36-b),(X-4.6,36-b),(X-4.6,26-b)],B1);m.poly([(X-4,17-b),(X-1.8,17-b),(X-2.4,36-b),(X-4.6,36-b),(X-4.6,26-b)],B2);m.trait([(X-4.4,33.8-b),(X+4.2,33.8-b)],.6,CU)
        m.poly([(X-7,27-b),(X+.4,27-b),(X+.6,36-b),(X-7,36-b)],CU2);m.poly([(X-7.2,26.4-b),(X+.6,26.4-b),(X+.4,30.6-b),(X-3.2,31.6-b),(X-7,30.6-b)],CU3);m.ell(X-3.2,31-b,.6,.6,OR);m.trait([(X-3.4,27-b),(X+2.6,18-b)],1.0,CU);m.poly([(X-5.4,25.2-b),(X-1.6,24.8-b),(X-1.4,26.6-b),(X-5.4,26.8-b)],BL)
        m.trait([(X+.2,20-b),(X-s*3.8,31.4-b)],3,B2);m.ell(X-s*3.8+.2,33-b,1.7,1.7,P0)
        m.ell(X+.6,11-b,4.6,5.2,P0);m.ell(X+5.2,11.4-b,1.3,1.1,P1);m.ell(X-1.8,12.4-b,2.4,3.4,BL2);m.ell(X-.4,11.6-b,.9,1.3,P1);m.ell(X+3.6,10-b,.55,.75,0x1a1c2c);m.trait([(X+2.8,8.7-b),(X+4.6,8.5-b)],.6,BL);m.ell(X+4.2,13.6-b,2.2,1.2,BL)
        m.poly([(X-4.6,7.6-b),(X+5,7.6-b),(X+5.6,3.2-b),(X-4.2,2.8-b)],B1);m.poly([(X-4.6,7.8-b),(X+5,7.8-b),(X+5.1,6-b),(X-4.5,6-b)],B0);m.poly([(X+4,7.8-b),(X+8.6,8.6-b),(X+8.2,7.4-b),(X+4.6,6.6-b)],0x141a30);m.ell(X+4.6,5-b,.8,1,OR)
        return m.fin(B3)
    dos=vue=='dos'
    for sg in(-1,1):
        g=s*sg;x=X+sg*2.5+g*1.2;y=49.6-max(0,g)*2.4;m.trait([(X+sg*2.3,33-b),(X+sg*2.5+g*.6,41-b),(x,y)],3.4,B0 if g<0 else B1);m.trait([(X+sg*2.3-1,35-b),(x-1,y-2)],.4,B2);m.poly([(x-2.1,y),(x+2.1,y),(x+2.6,y+2.8),(x-2.6,y+2.8)],0x2a1c14);m.trait([(x-1.8,y+1.4),(x+1.2,y+1.4)],.4,CU)
    for sg in(-1,1):
        if tend and sg==1:continue
        g=-s*sg;x=X+sg*7.3+g*.7;m.trait([(X+sg*5.6,19.4-b),(X+sg*7+g*.3,26-b),(x,31.4-b)],3,B1 if sg>0 else B2);m.trait([(x-1.5,30.6-b),(x+1.5,30.6-b)],.6,OR);m.ell(x,33-b,1.75,1.8,P0);m.trait([(x+.3,33-b),(x+.5,34.2-b)],.4,P1)
    m.poly([(X-6,16.8-b),(X+6,16.8-b),(X+6.3,26-b),(X+7,36-b),(X-7,36-b),(X-6.3,26-b)],B1);m.poly([(X-6,16.8-b),(X-3,16.8-b),(X-3.4,36-b),(X-7,36-b),(X-6.3,26-b)],B2);m.trait([(X-6.6,34-b),(X+6.6,34-b)],.7,CU)
    if dos:
        m.trait([(X,18-b),(X,35.6-b)],.4,B0);m.trait([(X+5,17-b),(X-5.4,31-b)],1.3,CU2)
        m.poly([(X-11,28-b),(X-3.6,28-b),(X-3.4,36.6-b),(X-11,36.6-b)],CU2);m.poly([(X-11.2,27.6-b),(X-3.4,27.6-b),(X-3.8,31.4-b),(X-7.2,32.4-b),(X-11,31.4-b)],CU3)
    else:
        m.poly([(X-1.8,16.8-b),(X+1.8,16.8-b),(X,20.6-b)],BL);m.poly([(X-.6,18-b),(X+.6,18-b),(X+.4,21-b),(X-.4,21-b)],0x8a1a24);m.trait([(X,21-b),(X,35.4-b)],.4,B0)
        for i in range(4):m.ell(X+1.2,22.4+i*3.1-b,.6,.6,OR)
        m.poly([(X-5,21.6-b),(X-2,21.6-b),(X-2,24.4-b),(X-5,24.4-b)],B1);m.trait([(X-5,21.8-b),(X-2,21.8-b)],.5,B3)
        m.trait([(X-5,17.2-b),(X+6.4,30-b)],1.4,CU2);m.trait([(X-5,16.8-b),(X+6.4,29.6-b)],.4,CU3)
        m.poly([(X+3.4,28-b),(X+11,28-b),(X+11,37-b),(X+3.4,37-b)],CU2);m.poly([(X+5,25.8-b),(X+8.4,25.4-b),(X+8.8,28.4-b),(X+5,28.6-b)],BL);m.poly([(X+3.2,27.6-b),(X+11.2,27.6-b),(X+10.8,32-b),(X+7.2,33-b),(X+3.6,32-b)],CU3);m.ell(X+7.2,32.2-b,.7,.7,OR);m.trait([(X+3.8,36.4-b),(X+10.6,36.4-b)],.4,CU)
    if tend:
        m.trait([(X+5.6,19.6-b),(X+8,23-b),(X+8.4,21.4-b)],3,B1);m.ell(X+8.6,20.2-b,1.7,1.7,P0);m.lum=1;m.poly([(X+5,12.6-b),(X+14,12.6-b),(X+14,18.8-b),(X+5,18.8-b)],E0);m.trait([(X+5.2,12.8-b),(X+9.5,16.2-b),(X+13.8,12.8-b)],.45,E3);m.ell(X+9.5,16-b,1,1,0xc01c28);m.lum=0
    m.trait([(X,17-b),(X,14-b)],3,P1)
    if dos:m.ell(X,11-b,4.8,5.4,P1);m.ell(X,11.6-b,4.9,4.6,BL2);m.ell(X-.6,10.8-b,3.6,3.4,BL);m.ell(X-5,11.4-b,.9,1.4,P0);m.ell(X+5,11.4-b,.9,1.4,P0)
    else:
        m.ell(X-5,11.2-b,1,1.4,P1);m.ell(X+5,11.2-b,1,1.4,P1);m.ell(X,11-b,4.8,5.6,P0);m.ell(X+2.6,12-b,2,3.6,P1);m.ell(X+1.4,11.4-b,2.6,4,P0);m.ell(X-4.4,12-b,.9,2,BL2);m.ell(X+4.4,12-b,.9,2,BL2)
        for sg in(-1,1):m.ell(X+sg*2,10.4-b,1,.85,0xfffaf0);m.ell(X+sg*2+.1,10.5-b,.55,.75,0x1a1c2c);m.trait([(X+sg*1.1,9.1-b),(X+sg*3,8.9-b)],.6,BL);m.trait([(X+sg*1.3,11.8-b),(X+sg*2.7,11.9-b)],.3,P2)
        m.ell(X,12-b,1.1,1.0,P1);m.ell(X-.3,11.7-b,.5,.4,0xf8d0b0);m.ell(X-1.6,13.7-b,2.2,1,BL);m.ell(X+1.6,13.7-b,2.2,1,BL);m.trait([(X-3.4,14.3-b),(X-1,13.9-b)],.35,BL2);m.trait([(X+3.4,14.3-b),(X+1,13.9-b)],.35,BL2);m.trait([(X-.9,15.1-b),(X+.9,15.1-b)],.4,P2)
    m.poly([(X-5.6,7.6-b),(X+5.6,7.6-b),(X+6.4,3-b),(X,2-b),(X-6.4,3-b)],B1);m.poly([(X-6.4,3-b),(X-3,2.4-b),(X-3.4,7.4-b),(X-5.6,7.6-b)],B2);m.poly([(X-5.6,7.8-b),(X+5.6,7.8-b),(X+5.7,5.8-b),(X-5.7,5.8-b)],B0);m.trait([(X-5.4,6-b),(X+5.4,6-b)],.3,OR)
    if not dos:m.poly([(X-5.8,9-b),(X+5.8,9-b),(X+5.2,7.2-b),(X-5.2,7.2-b)],0x141a30);m.trait([(X-4.6,7.8-b),(X+4.4,7.8-b)],.35,B3);m.ell(X,4.6-b,1.3,1.5,OR);m.ell(X-.2,4.4-b,.6,.8,0xfff0b0)
    return m.fin(B3)
C0,C1,C2,C3=0x07060c,0x100e18,0x1e1b2c,0x55507a
# --- le chat -------------------------------------------------------------------------------------
# Allures d'un vrai chat. Au pas, quatre temps : arrière gauche, avant gauche, arrière droite, avant droite. Au trot, les pattes vont par diagonales.
# Au galop, le dos se ramasse puis se détend, et les deux pattes de derrière poussent presque ensemble.
def patte(m,x,y,px,py,l,col,pli):   # hanche ou épaule (x,y), pied (px,py) ; « pli » : sens et force de la flexion du genou
    mx,my=(x+px)/2,(y+py)/2;d=math.hypot(px-x,py-y);g=pli*max(0.,1-d/9.2)*3.2+pli*.5;m.trait([(x,y),(mx+g,my),(px-.2*pli,py-1.1),(px,py)],l,col);m.ell(px+.6,py+.2,1.15,.7,C2 if col==C1 else C1)
def pied(ph,av,ar,leve,appui):       # trajet d'un pied : posé, il recule avec le sol ; levé, il revient vers l'avant en arc de cercle
    ph%=1
    if ph<appui:return av+(ar-av)*ph/appui,0
    t=(ph-appui)/(1-appui);return ar+(av-ar)*(t*t*(3-2*t)),math.sin(t*math.pi)*leve
def tete(m,x,y,yeux=1,oreilles=0,collier=1):   # tête de profil, légèrement tournée vers nous
    # le collier fait le tour du cou : un anneau en travers, de la nuque à la gorge, bombé vers l'épaule ; la tête en cache le haut
    m.poly([(x-3.4,y+.4),(x+2,y+2.6),(x+.6,y+5),(x-4.6,y+4.2)],C1)
    if collier:m.trait([(x-4.1,y-.7),(x-4.3,y+1),(x-3.6,y+2.7),(x-2,y+4),(x+.2,y+4.5)],1.25,0xd83a30);m.trait([(x-4.5,y+.6),(x-4,y+2.4),(x-2.4,y+4)],.35,0x8c1e20)
    m.ell(x,y,3.9,3.5,C1);m.ell(x-.6,y-1.2,2.6,1.7,C2)
    o=oreilles;m.poly([(x-3.2,y-1.8),(x-2.8-o*2,y-6.6+o*2.2),(x-.2,y-3.4)],C0);m.poly([(x+3.4,y-1.8),(x+3.2-o*2,y-6.6+o*2.2),(x+.6,y-3.6)],C1);m.poly([(x+2.8,y-2.8),(x+2.7-o*1.6,y-5.3+o*1.8),(x+1.4,y-3.6)],0x8a5a68)
    if yeux:
        m.lum=1;m.ell(x-.6,y-.2,.95,1.05,0xffd84a);m.ell(x+2.3,y-.2,.85,1.0,0xffd84a);m.lum=0;m.ell(x-.4,y-.1,.32,.85,C0);m.ell(x+2.4,y-.1,.3,.8,C0)
    m.ell(x+1.2,y+1.5,.55,.4,0xd88a90)
    for z in(1.6,2.4):m.trait([(x+2.6,y+z),(x+5.4,y+z-.5)],.2,C3)
    if collier:m.ell(x+.5,y+5.5,.95,.95,0xffe08a)
def face(m,X,y,yeux='ouverts',bouche=0,dy=0):  # tête de face
    y+=dy;m.ell(X,y,4.6,3.8,C1);m.ell(X-1,y-1.2,3,1.8,C2);m.poly([(X-4.2,y-1.4),(X-4.1,y-6.6),(X-.9,y-3)],C1);m.poly([(X+4.2,y-1.4),(X+4.1,y-6.6),(X+.9,y-3)],C1);m.poly([(X-3.6,y-2.4),(X-3.6,y-5),(X-1.8,y-3)],0x8a5a68);m.poly([(X+3.6,y-2.4),(X+3.6,y-5),(X+1.8,y-3)],0x8a5a68)
    if yeux=='ouverts':
        m.lum=1
        for sg in(-1,1):m.ell(X+sg*1.9,y-.1,1.1,1.15,0xffd84a)
        m.lum=0
        for sg in(-1,1):m.ell(X+sg*1.9,y,.35,.95,C0)
    elif yeux=='mi':
        m.lum=1
        for sg in(-1,1):m.ell(X+sg*1.9,y+.3,1.1,.45,0xffd84a)
        m.lum=0
    else:
        for sg in(-1,1):m.trait([(X+sg*.9,y),(X+sg*1.9,y+.5),(X+sg*2.9,y)],.5,0x9a96b8)
    for sg in(-1,1):[m.trait([(X+sg*1.6,y+1.6+j*.6),(X+sg*5.2,y+1.2+j*.9)],.2,C3) for j in(0,1)]
    m.ell(X,y+1.5-.3*(bouche>0),.6,.45,0xd88a90)
    if bouche:m.ell(X,y+2.5+.2*bouche,.7+.45*bouche,.3+.85*bouche,0x6a1c2c);m.ell(X,y+2.8+.6*bouche,.4+.3*bouche,.2+.35*bouche,0xe08088)
def chat(f,vue):
    ph=f/8*2*math.pi;s=math.sin(ph);u=f/8
    if vue in('profil','trot'):
        m=Im(28,22);tr=vue=='trot';F=dict(ag=0,vg=.5,ad=.5,vd=0) if tr else dict(ag=0,vg=.25,ad=.5,vd=.75);ap=.5 if tr else .64;av,ar,lv=(4.2,-3.8,2.6) if tr else (3.2,-3.2,1.7)
        b=(-.55*abs(math.sin(ph)) if tr else -.2*math.sin(2*ph));Q=(1.5 if tr else 0)
        m.trait([(5.6,11.2+b),(2.8,8.8+Q*.8-.4*s),(1.9,5.4+Q+.5*s),(3.4+.6*s,2.8+Q*.8+.4*s)],1.5,C1)
        x,l=pied(u-F['ad'],av,ar,lv,ap);patte(m,8.8,12.6+b,8.4+x,20-l,1.8,C0,-1)
        x,l=pied(u-F['vd'],av,ar,lv,ap);patte(m,17.4,12.6+b,17.4+x,20-l,1.7,C0,.6)
        m.ell(8.6,11.6+b,4,3.5,C1);m.ell(12.6,11.7+b,6.8,3.1,C1);m.ell(17,11.4+b,3.5,3.4,C1);m.ell(12,10+b,6.4,1.5,C2);m.trait([(6.6,9.2+b),(12,9.5+b),(16.6,8.8+b)],.5,C3)
        x,l=pied(u-F['ag'],av,ar,lv,ap);patte(m,8,12.8+b,7.6+x,20.2-l,2,C1,-1)
        x,l=pied(u-F['vg'],av,ar,lv,ap);patte(m,16.8,12.8+b,16.8+x,20.2-l,1.8,C1,.6)
        tete(m,21,8.2+(b*.5 if tr else .25*math.sin(2*ph+1)));return m.fin(None,0xe4e6ff)
    if vue=='galop':                 # une foulée : poussée des pattes arrière, extension, réception sur l'avant, dos ramassé
        m=Im(38,22);e=math.cos(2*math.pi*(u-.34));y=10.8-1.1*max(0,math.sin(2*math.pi*(u-.16)))-.7*max(0,-e);hx=11.6-1.5*e;sx=22.6+1.3*e;dos=1.5*max(0,-e)
        m.trait([(hx-3,y+.2),(hx-6.4,y-1.6+.8*s),(hx-9.6,y-1.8-1.2*s)],1.5,C1)
        for dec,col,l in((.07,C0,1.8),(0,C1,2)):
            x,h=pied(u-.98-dec,4.6,-5.6,3.2,.34);patte(m,hx,y+1.4,hx+x,20.2-h,l,col,-1.1)
        x,h=pied(u-.5,5.8,-4.6,3.4,.32);patte(m,sx,y+1.4,sx+x,20.2-h,1.7,C0,.7)
        m.ell(hx,y+.6,4.1,3.4,C1);m.ell((hx+sx)/2,y+.3-dos,(sx-hx)/2+2,2.9,C1);m.ell(sx,y+.5,3.5,3.2,C1);m.ell((hx+sx)/2,y-1.1-dos,(sx-hx)/2+1,1.4,C2);m.trait([(hx-2,y-1.8),((hx+sx)/2,y-2.1-dos*1.1),(sx,y-2)],.5,C3)
        x,h=pied(u-.43,5.8,-4.6,3.4,.32);patte(m,sx-.4,y+1.6,sx-.4+x,20.2-h,1.8,C1,.7)
        tete(m,sx+4.9,y-1.6,oreilles=.45);return m.fin(None,0xe4e6ff)
    if vue=='saut':                  # 0 ramassé, regard levé ; 1 détente ; 2 en vol ; 3 réception sur les pattes avant
        m=Im(38,30);k=f%4
        if k==0:
            m.trait([(8,26.4),(4,27.2),(1.6,26)],1.5,C1);patte(m,11.6,23,10.6,28,2,C0,-1.6);patte(m,20,23,20.4,28,1.8,C0,.8);m.ell(12,22.6,4.8,3.9,C1);m.ell(16.4,22.6,5.6,3.2,C1);m.ell(20.4,21.8,3.6,3.5,C1);m.ell(15.4,20.8,6,1.5,C2);patte(m,11,23.4,9.6,28.2,2.2,C1,-1.6);patte(m,20,23.4,19.6,28.2,1.9,C1,.8);tete(m,24.6,17)
        if k==1:
            m.trait([(9,22),(5,23),(2.6,20.6)],1.5,C1);patte(m,11,20.4,6.6,28,1.9,C0,-.4);m.poly([(8.6,22),(13,17.4),(23.4,9.6),(25.2,14.4),(15,23.4)],C1);m.ell(11.6,20.6,3.9,3.6,C1);m.ell(22.8,12.4,3.4,3.3,C1);m.trait([(11,17.6),(21.6,9.8)],1.1,C2);patte(m,11.6,21,7.6,28.2,2,C1,-.4);patte(m,23.6,13.4,28,16,1.7,C0,.8);patte(m,23,13.8,27,17.4,1.8,C1,.8);tete(m,26.4,7.8,oreilles=.2)
        if k==2:
            m.trait([(8.6,14),(4.4,11.6),(2.6,8.4)],1.5,C1);patte(m,11,16,7.4,20.6,1.8,C0,-.8);m.ell(11.6,14.6,4,3.5,C1);m.ell(16.6,13.4,6.4,3.1,C1);m.ell(22,12.6,3.5,3.3,C1);m.ell(16,11.8,6,1.4,C2);patte(m,11.8,16.4,9,21.2,2,C1,-.8);patte(m,23,14.6,27.4,18.2,1.7,C0,.8);patte(m,22.4,15,26.4,19,1.8,C1,.8);tete(m,26.4,9.4,oreilles=.2)
        if k==3:
            m.trait([(9,17),(5.6,13),(5.4,9)],1.5,C1);patte(m,12,20,10.6,26.6,1.8,C0,-1.2);patte(m,22,22.6,24.4,28,1.7,C0,.4);m.ell(12.2,18.6,4,3.6,C1);m.ell(16.8,19.8,6,3.1,C1);m.ell(21.6,20.8,3.5,3.4,C1);m.trait([(10.6,15.8),(20,18.2)],1.1,C2);patte(m,12.6,20.4,11.8,27.6,2,C1,-1.2);patte(m,21.4,23,23.4,28.2,1.8,C1,.4);tete(m,25.6,17.4)
        return m.fin(None,0xe4e6ff)
    if vue=='sautdos':               # le même saut, vu de derrière
        m=Im(28,30);X=14;k=f%4;ty,cy,hy,rx,ry={0:(17,23,18,4.9,4.4),1:(9,16.4,10,3.8,7.4),2:(9,15,10,4.1,5.6),3:(15,20.6,16.6,4.4,5.2)}[k];sol={0:28.2,1:27.4,2:20.6,3:28.2}[k]
        for sg in(-1,1):m.trait([(X+sg*2.4,cy+2),(X+sg*(3.4 if k==0 else 2.5),sol-1)],1.9,C1 if sg<0 else C0);m.ell(X+sg*(3.4 if k==0 else 2.5),sol,1.3,.7,C2)
        if k in(1,2):
            for sg in(-1,1):m.trait([(X+sg*2.6,hy+3),(X+sg*3.8,hy-2.4)],1.5,C1 if sg<0 else C0)
        m.ell(X,hy-.6,3.4,3,C1);m.poly([(X-3.2,hy-2),(X-3,hy-6.2),(X-.4,hy-3.4)],C1);m.poly([(X+3.2,hy-2),(X+3,hy-6.2),(X+.4,hy-3.4)],C0)
        m.ell(X,cy,rx,ry,C1);m.ell(X-1.2,cy-.8,rx*.58,ry*.74,C2);m.trait([(X-3.1,hy+1.4),(X-1.4,hy+1.9),(X+1.4,hy+1.9),(X+3.1,hy+1.4)],.8,0xd83a30);m.trait([(X,cy+ry*.6),(X+2.6,cy+ry*.9),(X+5,cy+ry*.6),(X+6.4,cy+ry*.1)],1.4,C2);return m.fin(None,0xe4e6ff)
    X=14
    if vue in('dos','galopdos'):
        g=vue=='galopdos';m=Im(28,22);b=(-1.6*max(0,math.sin(ph)) if g else -.25*math.sin(2*ph));W=0 if g else .5*s
        for sg,d in((-1,0),(1,.5)):
            l=max(0,math.sin(ph+(.35*sg)))*3.2 if g else pied(u-d,1,-1,1.8,.64)[1];m.trait([(X+sg*2.4+W,14+b),(X+sg*2.7,19.8-l)],1.9,C1 if sg<0 else C0);m.ell(X+sg*2.7,20.4-l,1.2,.75,C2)
        hy=8.4+b+(1.2 if g else 0);m.ell(X,hy,3.4,3,C1);m.poly([(X-3.2,hy-1.4),(X-3,hy-5.6),(X-.4,hy-2.8)],C1);m.poly([(X+3.2,hy-1.4),(X+3,hy-5.6),(X+.4,hy-2.8)],C0)
        m.ell(X+W,13+b,4.4,4.8-(.5*max(0,-s) if g else 0),C1);m.ell(X-1.2+W,12+b,2.6,3.6,C2);m.trait([(X-3.1,hy+1.7),(X-1.4,hy+2.2),(X+1.4,hy+2.2),(X+3.1,hy+1.7)],.8,0xd83a30)
        if g:m.trait([(X,15+b),(X+2*s,14.2+b),(X+4.4*s,13.6+b)],1.4,C2)
        else:m.trait([(X+W,13.6),(X+.7+W+s*.3,9),(X+.5+s*.9,4.6),(X+1.7+s*1.3,1.8)],1.5,C2);m.trait([(X-.3+W,13.2),(X+.4+W+s*.3,9)],.4,C3)
        return m.fin(None,0xe4e6ff)
    if vue in('face','galopface'):
        g=vue=='galopface';m=Im(28,22);b=(-1.6*max(0,math.sin(ph)) if g else -.25*math.sin(2*ph));W=0 if g else -.4*s
        if not g:m.trait([(X+1.6+W,11),(X+4.6+.4*s,7),(X+5+.9*s,2.6)],1.3,C1)
        for sg,d in((-1,0),(1,.5)):l=max(0,math.sin(ph+1+.35*sg))*3.2 if g else pied(u-d,1,-1,1.8,.64)[1];m.trait([(X+sg*2.2,13+b),(X+sg*2.4,19.8-l)],1.8,C1);m.ell(X+sg*2.4,20.4-l,1.2,.7,C2)
        m.ell(X+W,13+b,4,4.2,C1);face(m,X,8.2+b+(1.4 if g else 0));y=8.2+b+(1.4 if g else 0);m.trait([(X-3.3,y+3.2),(X-1.6,y+3.9),(X+1.6,y+3.9),(X+3.3,y+3.2)],1.1,0xd83a30);m.ell(X,y+4.7,1,1,0xffe08a);return m.fin(None,0xe4e6ff)
    if vue in('assis','miaule','cligne'):   # assis, la queue enroulée dont seul le bout bouge ; 'miaule' : 0 et 2 bouche entrouverte, 1 bouche ouverte, tête levée
        m=Im(28,22);q=max(0,math.sin(ph))*1.5;m.trait([(X+3.6,19.6),(X+7.6,19.6),(X+9.6,18.4-q*.35),(X+9.8+q*.25,16.6-q)],1.5,C1)
        m.ell(X,16,4.8,5,C1);m.ell(X-1.6,15,2.2,3.6,C2);m.trait([(X-1.6,14),(X-1.7,20)],1.8,C2);m.trait([(X+1.6,14),(X+1.7,20)],1.8,C1);m.ell(X-1.8,20.6,1.4,.8,C3);m.ell(X+1.8,20.6,1.4,.8,C2)
        o={0:.45,1:1,2:.45}[f%3] if vue=='miaule' else 0;y=8;m.trait([(X-3.3,y+3.2),(X-1.6,y+3.9),(X+1.6,y+3.9),(X+3.3,y+3.2)],1.1,0xd83a30);m.ell(X,y+4.7,1,1,0xffe08a);face(m,X,y,'mi' if vue=='miaule' and f%3==1 or vue=='cligne' and f%3!=1 else 'fermes' if vue=='cligne' else 'ouverts',o,-.5*o);return m.fin(None,0xe4e6ff)
    if vue=='couche':                # couché, les pattes repliées sous lui, la tête encore haute ; les yeux se ferment
        m=Im(34,22);X=15;m.ell(X+1,17,9.2,4.2,C1);m.ell(X+5.4,16.4,5.4,4.6,C1);m.ell(X+1,15.2,7.6,2.3,C2);m.trait([(X+4,12.4),(X+8,12.8),(X+10.4,15)],.5,C3);m.trait([(X+9.6,18.6),(X+7,20.6),(X,20.8),(X-4,20.4)],1.6,C1);m.trait([(X+6.6,20),(X,20.2)],.4,C3)
        y=11.4+.8*min(1,f/2);m.trait([(X-7.5,y+3.2),(X-6,y+3.9),(X-2.8,y+3.9),(X-1.3,y+3.2)],1.1,0xd83a30);m.ell(X-4.4,y+4.7,1,1,0xffe08a);m.ell(X-5.6,20.4,1.6,.8,C3);m.ell(X-2.6,20.4,1.6,.8,C2);face(m,X-4.4,y,['ouverts','mi','fermes','fermes'][f%4]);return m.fin(None,0xe4e6ff)
    if vue=='dort':                  # en boule, le menton sur la queue ; seul le flanc se soulève
        m=Im(34,22);X=17;r=.5-.5*math.cos(ph);h=.75*r
        m.ell(X+1,16.4-h*.5,9.8,4.9+h*.5,C1);m.ell(X+4.6,15-h*.6,5.6,4.6+h*.5,C1);m.ell(X+1.4,13.8-h,7.2,2.2,C2);m.trait([(X-3,11.8-h*.8),(X+2,10.8-h),(X+7,11.8-h*.9),(X+9.8,15)],.55,C3);m.trait([(X+3.6,15.6),(X+6.8,17.2),(X+6.2,19.6)],.5,C2)
        x=X-6;y=16.6;m.ell(x,y,4.3,3.5,C1);m.ell(x-.6,y-1.1,2.9,1.6,C2);m.poly([(x-4,y-1),(x-4.4,y-5.4),(x-1,y-2.8)],C1);m.poly([(x+3.4,y-1.4),(x+3,y-6),(x+.2,y-3)],C1);m.poly([(x-3.4,y-2),(x-3.7,y-4.2),(x-1.8,y-2.8)],0x8a5a68);m.poly([(x+2.8,y-2.4),(x+2.6,y-4.7),(x+1.1,y-3)],0x8a5a68)
        for sg in(-1,1):m.trait([(x-.4+sg*.9,y+.2),(x-.4+sg*1.9,y+.8),(x-.4+sg*2.9,y+.3)],.5,0x9a96b8)
        m.ell(x-.4,y+1.8,.6,.4,0xd88a90);m.trait([(X+9.8,17.6),(X+7.4,20),(X,20.7),(X-6,20.4),(X-9.4,19.2)],2,C1);m.trait([(X+7,19.4),(X,20.1),(X-6,19.8)],.45,C3);m.ell(X-1.4,18.6,.95,.95,0xffe08a);return m.fin(None,0xe4e6ff)
def lettre(f,co=0):
    m=Im(26,20);m.lum=1;w=10.5*abs(math.cos(f/8*math.pi));w=max(w,.8);X=13;h=6.6;d=f>4
    A,B,C_=(E0,E1,0xfffae8) if not co else (0xffd890,0xf0b860,0xffe8b0)
    m.poly([(X-w,10-h),(X+w,10-h),(X+w,10+h),(X-w,10+h)],A)
    if not d:m.poly([(X-w,10+h),(X+w,10+h),(X,10-.8)],B);m.poly([(X-w,10-h),(X+w,10-h),(X,10+.8)],C_);m.trait([(X-w,10-h),(X,10+.8),(X+w,10-h)],.6,E3);m.ell(X,10.6,min(2,w*.2+.2),2,0xc01c28);m.ell(X-.15*w*.3,10,.4,.5,0xff8a78)
    else:
        for i,l in enumerate((1.1,1.3,.8)):m.trait([(X-w*.75,9+i*1.8),(X-w*.75+l*w*.7,9+i*1.8)],.5,E3)
        m.poly([(X+w*.45,4.6),(X+w*.85,4.6),(X+w*.85,8.4),(X+w*.45,8.4)],0xc01c28)
    m.trait([(X-w,10-h),(X+w,10-h),(X+w,10+h),(X-w,10+h),(X-w,10-h)],.55,E3)
    return m.fin()
def lanterne(f):   # le but des nuits sans lumière : une lanterne de rue, sa flamme qui danse
    m=Im(24,30);m.lum=1;X=12;t=f/8*2*math.pi;a=math.sin(t)*.7;b=math.sin(2*t+.8)*.8;K,K1,V=0x5c6894,0xb4c0e6,0x7a5236
    m.trait([(X-1.6,3),(X,1.4),(X+1.6,3)],.9,K1);m.poly([(X-1.6,3),(X+1.6,3),(X+2.4,5),(X-2.4,5)],K);m.poly([(X-2.6,5),(X+2.6,5),(X+8.6,9.6),(X-8.6,9.6)],K);m.trait([(X-2.4,5.3),(X-8,9.4)],.7,K1)
    m.poly([(X-7.2,9.6),(X+7.2,9.6),(X+4.6,24),(X-4.6,24)],V)
    m.poly([(X-3.4,20),(X-3,16.4),(X-1+a,14.4),(X+a*1.6,10.8-b*.8),(X+1.5+a,14.8),(X+3.2,17),(X+3.2,20.4),(X+1.6,23),(X-1.6,23)],0xff9a2c);m.poly([(X-2,20.6),(X-1.4+a*.5,17),(X+a,14.4-b*.6),(X+1.7+a*.4,17.6),(X+1.9,20.8),(X,23)],0xffd45a);m.ell(X+a*.2,20.6,1.1,2,0xfff6d8)
    for g in(-1,1):m.trait([(X+g*7.4,9.8),(X+g*4.8,24)],1,K)
    m.poly([(X-5.6,23.8),(X+5.6,23.8),(X+4.4,26.2),(X-4.4,26.2)],K);m.trait([(X-5,24.2),(X+5,24.2)],.6,K1);m.poly([(X-1.6,26),(X+1.6,26),(X,28.4)],K)
    return m.fin()
def page(f):       # une page arrachée au carnet : réglure, marge, un croquis de rues
    m=Im(26,26);m.lum=1;w=max(.8,8.6*abs(math.cos(f/8*math.pi)));X=13;d=f>4;P_=lambda u,v:(X+u*w,v)
    m.poly([P_(-1,2.6),P_(.55,2.6),P_(1,6.4),P_(1,22.6),P_(.6,23.6),P_(.2,22.4),P_(-.3,23.6),P_(-.7,22.4),P_(-1,23.4)],E0 if not d else E1)
    m.poly([P_(.55,2.6),P_(1,6.4),P_(.55,6.4)],E2);m.trait([P_(-.62,3),P_(-.62,22.4)],.5,0xd05a50)
    for i in range(7):m.trait([P_(-.9,6.2+i*2.3),P_(.9,6.2+i*2.3)],.35,0xd9d8cc)
    if not d:
        for i,l in enumerate((.9,.6,1,.4)):m.trait([P_(-.45,7.6+i*2.3),P_(-.45+l*1.1,7.4+i*2.3)],.6,0x33406e)
        q=[P_(.1+.42*math.cos(a*2*math.pi/5-1.57),19+2.9*math.sin(a*2*math.pi/5-1.57)) for a in range(6)];m.trait(q,.6,0x33406e)
    m.trait([P_(-1,2.6),P_(.55,2.6),P_(1,6.4),P_(1,22.6)],.5,E3);m.trait([P_(-1,2.6),P_(-1,23.4)],.5,E3)
    return m.fin()
def ombre():
    m=Im(48,16,1);m.ell(24,8,23,7,0x06070f);o=m.fin();h,w=o.shape[:2]
    for y in range(h):
        for x in range(w):
            r=((x-23.5)/23)**2+((y-7.5)/7)**2
            if (x+y)%2 or r>.62 and x%2:o[y,x,3]=0
    return o
F={}
for v in('face','dos','profil'):
    F['homme_'+v]=[homme(f,v) for f in range(8)];F['facteur_'+v]=[facteur(f,v) for f in range(8)]
for v in('face','dos','profil'):F['valise_'+v]=[homme(f,v,1) for f in range(8)];F['voyageur_'+v]=[homme(f,v,1,1) for f in range(8)]
F['facteur_tend']=[facteur(0,'face',1)]
for v,n in dict(profil=8,trot=8,dos=8,face=8,galop=8,galopdos=8,galopface=8,saut=4,sautdos=4,assis=8,miaule=3,cligne=3,couche=4,dort=8).items():F['chat_'+v]=[chat(f,v) for f in range(n)]
F['lettre']=[lettre(f) for f in range(8)];F['lanterne']=[lanterne(f) for f in range(8)];F['page']=[page(f) for f in range(8)];F['ombre']=[ombre()]
W=1024;x=y=h=0;T={};P=[]
for n,L in sorted(F.items(),key=lambda t:-t[1][0].shape[0]):
    T[n]=[]
    for im in L:
        H,w=im.shape[:2]
        if x+w+1>W:x=0;y+=h+1;h=0
        P.append((x,y,im));T[n].append([x,y,w,H]);x+=w+1;h=max(h,H)
H=y+h+1;o=np.zeros((H,W,4),np.uint8)
for x,y,im in P:o[y:y+im.shape[0],x:x+im.shape[1]]=im
Image.fromarray(o).save('sprites.png',optimize=True);json.dump({'w':W,'h':H,'t':T},open('sprites.json','w'),separators=(',',':'))
bg=Image.new('RGBA',(W,H),(70,74,104,255));op=o.copy();op[...,3]=np.where(op[...,3]>0,255,0);bg.alpha_composite(Image.fromarray(op));bg.save('/tmp/v.png');print(W,H)
