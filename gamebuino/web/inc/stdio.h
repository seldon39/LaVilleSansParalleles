#pragma once
#include <stdarg.h>
#include <string.h>
// juste ce qu'il faut : %d %s %%
static int vsnp(char*o,int n,const char*f,va_list a){int k=0;auto m=[&](char c){if(k<n-1)o[k]=c;k++;};for(;*f;f++){if(*f!='%'){m(*f);continue;}f++;if(*f=='d'){int v=va_arg(a,int);if(v<0){m('-');v=-v;}char t[12];int i=0;do t[i++]='0'+v%10;while(v/=10);while(i)m(t[--i]);}else if(*f=='s'){const char*s=va_arg(a,const char*);while(*s)m(*s++);}else m(*f);}
  int e=k<n-1?k:n-1;while(e>0&&k>n-1&&(o[e]&0xC0)==0x80)e--;o[e]=0;return k;}
static int snprintf(char*o,int n,const char*f,...){va_list a;va_start(a,f);int r=vsnp(o,n,f,a);va_end(a);return r;}
static int sprintf(char*o,const char*f,...){va_list a;va_start(a,f);int r=vsnp(o,1<<20,f,a);va_end(a);return r;}
