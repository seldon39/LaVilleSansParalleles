# L'envers de la ville : la sphère pavée par les six carrés du cube. Tables et texture du sol, écrites dans Ville/Envers.h
import numpy as np,math,sys
R0=math.pi/4;WW=.17;SC=.715;RES=int(sys.argv[1]) if len(sys.argv)>1 else 256
rot=lambda v,q:{0:v,1:(v[0],-v[2],v[1]),2:(v[0],-v[1],-v[2]),3:(v[0],v[2],-v[1])}[q&3]
def passe(v,i,j):
    v=rot(v,-i);return rot((v[1],-v[0],v[2]),j-2)
# un repère par carrefour : images des trois axes du monde
M=[None]*6;M[0]=[(1,0,0),(0,1,0),(0,0,1)];n=1;h=0;f=[0]
while h<n:
    for i in range(4):
        m=[passe(v,i,0) for v in M[h]]
        c=[v[0] for v in m]            # position du centre dans le monde
        if not any([v[0] for v in M[k]]==c for k in range(n)):M[n]=m;n+=1
    h+=1
assert n==6
nb=[];co=[]
for a in range(6):
    for i in range(4):
        ok=[(b,j) for b in range(6) for j in range(4) if [passe(v,i,j) for v in M[a]]==M[b]];assert len(ok)==1,ok;nb.append(ok[0][0]);co.append(ok[0][1])
# trois coins : tourner autour d'un sommet trois fois ramène au départ ; tout droit, quatre fois
for a in range(6):
    for v in range(4):
        c,k=a,v
        for _ in range(3):b,j=nb[c*4+k],co[c*4+k];c,k=b,(j+3)&3
        assert (c,k)==(a,v)
        c,k=a,v
        for _ in range(4):b,j=nb[c*4+k],co[c*4+k];c,k=b,(j+2)&3
        assert (c,k)==(a,v)
# rue (grand cercle) de chaque carrefour et de chaque axe
rue=[]
for a in range(6):
    for x in(0,1):
        nrm=tuple(abs(M[a][w][2-x]) for w in range(3));rue.append(nrm.index(1))
out=['// Généré par tools/envers.py','#pragma once','#include <stdint.h>']
def tab(n_,a,t='uint8_t'):out.append('static const %s %s[%d]={%s};'%(t,n_,len(a),','.join(str(int(x)) for x in a)))
tab('EVOIS',nb);tab('ECOTE',co);tab('ERUE',rue)
# pâté (0..7) devant la façade de droite de chaque coin de chaque carrefour : chaque pâté a trois façades
def octant(a,v):
    p=rot((1,1,1),v);w=[sum(M[a][j][k]*p[k] for k in range(3)) for j in range(3)];return sum((w[j]>0)<<j for j in range(3))
pat=[octant(a,v) for a in range(6) for v in range(4)];assert all(pat.count(b)==3 for b in range(8));tab('EPATE',pat)
s,c=math.sin(WW),math.cos(WW);S=math.sin(R0)
N=(-s*S,-s*S,c);B=(c*S,c*S,s);E=(S,-S,0)
k=-N[0]/(N[1]+N[2]);nn=1/math.sqrt(1+2*k*k);C=(nn,nn*k,nn*k);kl=k*.86;nl=1/math.sqrt(1+2*kl*kl);L=(nl,nl*kl,nl*kl)
dot=lambda a,b:sum(p*q for p,q in zip(a,b));HL=math.atan(dot(C,E)/dot(C,B))
q=lambda v:round(v*16384)
out.append('enum{E_NT=%d,E_NX=%d,E_NY=%d,E_BT=%d,E_BX=%d,E_BY=%d,E_KT=%d,E_KX=%d,E_R=%d,E_TAN=%d,E_ECH=%d,E_RANGS=%%d};'%(q(-N[0]),q(-N[1]),q(N[2]),q(B[0]),q(B[1]),q(B[2]),q(C[0]),q(C[1]),q(S),round(math.tan(HL)*32768),round(.575/SC*16384)))
out.append('static const float ELT=%.7ff,ELX=%.7ff;'%(L[0],L[1]))
fr=lambda v:v-math.floor(v)
def hs(a,b,k=0):
    h=(a*374761393+b*668265263+k*2246822519)&0xffffffff;h=((h^h>>13)*1274126177)&0xffffffff;return ((h^h>>16)&1023)/1023.
rg=int(math.ceil(max(math.sin(WW),C[1])/SC*RES))+1;sol=np.zeros((rg,RES),int)
for j in range(rg):
    for i in range(RES):
        x=(max(i,j)+.5)/RES*SC;y=(min(i,j)+.5)/RES*SC;t=math.sqrt(max(.01,1-x*x-y*y));P=(t,x,y);d=-dot(P,N);al=math.atan2(dot(P,E),dot(P,B))
        if d<.042:
            m=5 if fr(al*16)<.055 or fr(d*36)<.07 else 4;dim=1-.1*hs(int(al*16+99),int(d*36+9))
            if d>.036:m=6
        else:
            u=al*26;w=d*26;jj=math.floor(w);u+=(jj&1)*.5;r=hs(math.floor(u)+99,jj+9,2);m=0 if r<.36 else 1 if r<.7 else 2;dim=1
            if fr(u)<.06 or fr(w)<.07:m=3
            if al<.42 and y<.0075 and fr(al*7)<.5:m=7;dim=.62
            if HL-.10<al<HL-.03 and fr(y*24+.25)<.5:m=7;dim=.92
            rr=math.hypot(x,y)
            if rr<.05:m=6 if rr>.044 else 3 if (fr(math.atan2(y,x)*1.5/math.pi*2)<.5)^(rr<.028) else 1;dim=.8
        g=max(0,1-(1-dot(P,L))*17);g*=g;sol[j,i]=m*16+int(min(15,max(0,round((.2+.8*g)*dim*15))))
np.save('out/sole.npy',sol)
t='\n'.join(out)+'\n';t=t.replace('E_RANGS=%d','E_RANGS=%d'%rg)
open('Ville/Envers.h','w').write(t);print('hl',HL,'coin',C,'rangees',rg,'octets',rg*RES)
