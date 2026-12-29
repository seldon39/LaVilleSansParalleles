# Palettes possibles pour l'envers : chaque couleur du décor de nuit passe par une rampe (selon sa lumière), en gardant un peu de sa teinte ; les fenêtres allumées ont leur propre couleur
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFont
def lit(f):
    d=open(f,'rb').read();h=b'P6 160 128 255\n';n=len(h)+61440;return [np.frombuffer(d[i*n+len(h):(i+1)*n],np.uint8).reshape(128,160,3)/255. for i in range(len(d)//n)]
hx=lambda h:np.array([h>>16&255,h>>8&255,h&255])/255.
# rampe (sombre -> clair), couleur des fenêtres, part de teinte d'origine gardée
PAL={'Cyanotype':([0x0A2A5E,0x14407F,0x2F66A8,0x86B0D8,0xF2F6F4],0xFFFFFF,.0),
 'Corail et turquoise':([0xF58A6E,0xF9B08A,0xF6D9B0,0x57B3AE,0x0E5A66],0x083A4A,.0),
 'Carte ancienne':([0xEAD9B0,0xD9BE8C,0xB08A5A,0x6E4A30,0x3A2418],0xB3261E,.0),
 'Aurore':([0x140F33,0x3A1F66,0x8A3F8E,0x5FD0A0,0xD8FFD0],0xF6FF9A,.0),
 'Infrarouge':([0x2A0A2E,0x7A1650,0xD8386A,0xFF9A8A,0xFFF0DC],0x8FF7FF,.0)}
def applique(a,p):
    r,f,k=PAL[p];r=np.array([hx(c) for c in r]);l=a@np.array([.30,.55,.15]);l=np.clip((l-.03)/.62,0,1)**.62*(len(r)-1);i=np.minimum(l.astype(int),len(r)-2);t=(l-i)[...,None];o=r[i]*(1-t)+r[i+1]*t
    ch=np.clip((a[...,0]-a[...,2]-.22)*3.2,0,1)[...,None]       # couleurs chaudes : lampes et fenêtres
    return o*(1-ch)+hx(f)*ch
if __name__=='__main__':
    V=lit(sys.argv[1]);V=[1-v for v in V];sel=[int(x) for x in sys.argv[3].split(',')];Z=2
    im=Image.new('RGB',(len(sel)*160*Z+(len(sel)-1)*8,(128*Z+34)*len(PAL)),(24,24,28));d=ImageDraw.Draw(im);ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
    for j,p in enumerate(PAL):
        d.text((8,j*(128*Z+34)+6),'%d. %s'%(j+1,p),fill=(240,240,240),font=ft)
        for i,k in enumerate(sel):im.paste(Image.fromarray((applique(V[k],p)*255).astype(np.uint8)).resize((160*Z,128*Z),0),(i*(160*Z+8),j*(128*Z+34)+32))
    im.save(sys.argv[2])
