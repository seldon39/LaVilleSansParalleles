#include "../Ville/Synth.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Synth S;int main(int a,char**v){FILE*f=fopen(v[1],"wb");S.init();S.mode=atoi(v[2]);int pe=atoi(v[3]);S.peur=pe;int mx=0;double e=0;int N=12000*atoi(v[4]);for(int i=0;i<N;i++){if(a>5&&i%9000==4000)S.joue((i/9000)%14);int s=S.echant();if(abs(s)>mx)mx=abs(s);e+=s*s;int o=s*4>>2;short q=o*40;fwrite(&q,2,1,f);}printf("mode %s peur %d : max %d efficace %.0f\n",v[2],pe,mx,__builtin_sqrt(e/N));}
