// Joue avec un script. joue sortie.ppm "image:touches,..." nImages pas graine nuit
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <string>
#include <vector>
using namespace P;static Jeu J;static Synth Sy;
static void img(FILE*f){J.prepare();static u16 im[SW*SH];for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);if(!f)return;fprintf(f,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,f);}}
int main(int a,char**v){FILE*f=fopen(v[1],"wb");std::string s=v[2];int N=atoi(v[3]),pas=atoi(v[4]);Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.son=4;d.lum=2;d.nuit=11;if(a>7)d.langue=1;Sy.init();J.boot(&Sy,&d,atoi(v[5]));if(a>6&&atoi(v[6])>=0){J.lance(atoi(v[6]));J.e=E_CARTON;J.te=0;}
  std::vector<std::pair<int,u8>>k;size_t p=0;while(p<s.size()){size_t c=s.find(':',p),e=s.find(',',p);if(e==std::string::npos)e=s.size();u8 b=0;for(size_t i=c+1;i<e;i++){const char*m="DLRUABM",*q=strchr(m,s[i]);if(q)b|=1<<(q-m);}k.push_back({atoi(s.substr(p,c-p).c_str()),b});p=e+1;}
  size_t i=0;u8 h=0;for(int t=0;t<N;t++){while(i<k.size()&&k[i].first<=t)h=k[i++].second;J.image(h);if(t%pas==0)img(f);}fclose(f);printf("etat %d nuit %d fait %d lui %d d %.2f ; Jeu %d octets, Synth %d, visites %d obj %d\n",J.e,J.nuit,J.fait,J.lui.on,J.luiD,(int)sizeof(Jeu),(int)sizeof(Synth),J.M.nv,J.M.nob);}
