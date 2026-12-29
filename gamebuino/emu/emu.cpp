// Émulateur de la Gamebuino META (SAMD21G18A) pour vérifier le binaire réel de VOUIVRE.
// Cortex-M0+ avec comptage de cycles, cache de la flash, SPI, DMA, écran ST7735 (MADCTL selon la
// documentation), boutons, carte SD (SPI), minuteries, convertisseur audio.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <vector>
#include <string>
#include <map>
#include <algorithm>
typedef uint8_t u8;typedef uint16_t u16;typedef uint32_t u32;typedef int32_t s32;typedef uint64_t u64;
static u8 flash[0x40000],ram[0x8000];static u8 per[0x10000*8];
static u32 R[16];static bool N_,Z_,C_,V_;static bool primask=false;static int ipsr=0;
static u64 cyc=0;static u64 idleCyc=0;
static const char*failMsg=0;
[[noreturn]] static void die(const char*m,u32 a=0){printf("\n*** FAUTE: %s (0x%08x) pc=0x%08x lr=0x%08x sp=0x%08x cycle=%llu (%.3f s) ipsr=%d\n",m,a,R[15],R[14],R[13],(unsigned long long)cyc,cyc/48e6,ipsr);exit(3);}
// ---------- options ----------
static bool dmaBroken=false,noSD=false;static FILE*audio=0;static u32 minSP=0x20008000;static u32 stackGuard=0;
// ---------- cache flash : 8 lignes de 8 octets ----------
static u32 cl[8];static u64 cu[8];static u64 ct=0;static u64 miss=0;
static inline void fl(u32 a){u32 t=a>>3;ct++;int o=0;for(int i=0;i<8;i++){if(cl[i]==t){cu[i]=ct;return;}if(cu[i]<cu[o])o=i;}cl[o]=t;cu[o]=ct;cyc+=1;miss++;}
// ---------- écran ----------
static u16 lcd[160][128];static u8 mad=0,cmd=0;static int xs=0,xe=127,ys=0,ye=159,cx=0,cy=0;static std::vector<u8> args;static int hi=-1;static u64 ramwr=0,pixels=0;static int sleepOut=0,dispOn=0;static u64 lcdBad=0;
static void lcdByte(u8 b,bool dc){
  if(!dc){cmd=b;args.clear();hi=-1;if(b==0x2C){cx=xs;cy=ys;ramwr++;}if(b==0x11)sleepOut=1;if(b==0x29)dispOn=1;return;}
  if(cmd==0x2C){if(hi<0){hi=b;return;}u16 p=hi<<8|b;hi=-1;pixels++;
    int col,row;if(!(mad&0x20)){col=cx;row=cy;}else{row=cx;col=cy;}
    int mc=(mad&0x40)?127-col:col,mr=(mad&0x80)?159-row:row;
    if(mc>=0&&mc<128&&mr>=0&&mr<160)lcd[mr][mc]=p;else lcdBad++;
    if(++cx>xe){cx=xs;if(++cy>ye)cy=ys;}return;}
  args.push_back(b);
  if(cmd==0x36&&args.size()==1)mad=b;
  if(cmd==0x2A&&args.size()==4){xs=args[0]<<8|args[1];xe=args[2]<<8|args[3];}
  if(cmd==0x2B&&args.size()==4){ys=args[0]<<8|args[1];ye=args[2]<<8|args[3];}
}
static void ppm(const char*fn){FILE*f=fopen(fn,"wb");fprintf(f,"P6 160 128 255\n");for(int y=0;y<128;y++)for(int x=0;x<160;x++){u16 p=lcd[x][127-y];u8 q[3]={(u8)((p>>11)*255/31),(u8)(((p>>5)&63)*255/63),(u8)((p&31)*255/31)};fwrite(q,1,3,f);}fclose(f);}
// ---------- SD ----------
static std::vector<u8> sd;static std::vector<u8> sdq;static size_t sdqp=0;static u8 sdc[6];static int sdn=0;static bool sdApp=false;static int sdInit=0;static int sdW=0;static u32 sdWA=0;static std::vector<u8> sdwb;static bool sdMulti=false;static u32 sdRA=0;static u64 sdWrites=0,sdReads=0;
static void sdpush(u8 b){sdq.push_back(b);}
static void sdblock(u32 lba){sdpush(0xFF);sdpush(0xFE);for(int i=0;i<512;i++)sdpush((u64)lba*512+i<sd.size()?sd[(size_t)lba*512+i]:0);sdpush(0xFF);sdpush(0xFF);sdReads++;}
static u8 sdByte(u8 o){
  if(noSD)return 0xFF;
  u8 r=0xFF;
  if(sdqp<sdq.size()){r=sdq[sdqp++];if(sdqp==sdq.size()){sdq.clear();sdqp=0;if(sdMulti)sdblock(sdRA++);}}
  if(sdW==1){ // attend le jeton
    if(o==0xFE||o==0xFC){sdW=2;sdwb.clear();return r;}
    if(o==0xFD){sdW=0;sdpush(0xFF);sdpush(0x00);sdpush(0xFF);return r;}
    if(o==0xFF)return r;
  }else if(sdW==2){sdwb.push_back(o);if(sdwb.size()==514){if((size_t)(sdWA+1)*512<=sd.size())memcpy(&sd[(size_t)sdWA*512],sdwb.data(),512);sdWrites++;sdWA++;sdW=sdMulti?1:0;if(!sdMulti)sdW=0;sdpush(0x05);for(int i=0;i<20;i++)sdpush(0);sdpush(0xFF);}return r;}
  if(sdn==0){if((o&0xC0)!=0x40)return r;}
  sdc[sdn++]=o;if(sdn<6)return r;sdn=0;
  int c=sdc[0]&63;u32 a=(u32)sdc[1]<<24|sdc[2]<<16|sdc[3]<<8|sdc[4];bool app=sdApp;sdApp=false;
  if(c==12){sdMulti=false;sdq.clear();sdqp=0;sdpush(0xFF);sdpush(0x00);sdpush(0xFF);return 0xFF;}
  sdq.clear();sdqp=0;sdpush(0xFF);
  if(app&&c==41){sdInit++;sdpush(sdInit>2?0:1);}
  else if(app&&c==23)sdpush(0);
  else if(app&&c==13){sdpush(0);sdpush(0);}
  else switch(c){
    case 0:sdInit=0;sdpush(1);break;
    case 8:sdpush(1);sdpush(0);sdpush(0);sdpush(1);sdpush(sdc[4]);break;
    case 55:sdApp=true;sdpush(sdInit>2?0:1);break;
    case 58:sdpush(0);sdpush(0xC0);sdpush(0xFF);sdpush(0x80);sdpush(0);break;
    case 13:sdpush(0);sdpush(0);break;
    case 17:sdpush(0);sdblock(a);break;
    case 18:sdpush(0);sdRA=a;sdblock(sdRA++);sdMulti=true;break;
    case 24:sdpush(0);sdW=1;sdWA=a;sdMulti=false;break;
    case 25:sdpush(0);sdW=1;sdWA=a;break;
    case 16:case 59:case 32:case 33:case 38:sdpush(0);break;
    case 9:case 10:sdpush(0);sdpush(0xFE);{u8 csd[16]={0x40,0x0E,0,0x32,0x5B,0x59,0,0,0x3F,0xFF,0x7F,0x80,0x0A,0x40,0,1};for(u8 b:csd)sdpush(b);sdpush(0xFF);sdpush(0xFF);}break;
    default:sdpush(4);
  }
  return r;
}
// ---------- GPIO, SPI ----------
static u32 outA=0,outB=0,dirA=0,dirB=0;static u8 buttons=0xFF;
static struct{bool shifting,full,rxc,txc,ovf,rx2;u8 sh,buf,rx,rxb;u64 done;u32 baud;bool en;}spi;
static u64 spiBytes=0;static u64 csErr=0;
static u8 spiSlave(u8 o){u8 r=0xFF;
  bool tft=!(outB&(1u<<22))&&(dirB&(1u<<22)),btn=!(outB&(1u<<3))&&(dirB&8),sdS=!(outA&(1u<<27))&&(dirA&(1u<<27));
  if((dirB&(1u<<22))&&tft&&!sdS&&!btn)lcdByte(o,outB&(1u<<23));
  if((int)tft+(int)(btn&&(dirB&8))+(int)(sdS&&(dirA&(1u<<27)))>1)csErr++;
  if((dirB&8)&&btn)r=buttons;
  if((dirA&(1u<<27))&&sdS)r=sdByte(o);
  spiBytes++;return r;}
static u32 bytecyc(){return 16*(spi.baud+1);}
static void spiStart(u8 b){spi.sh=b;spi.shifting=true;spi.txc=false;spi.done=std::max(cyc,spi.done)+bytecyc();if(spi.done<cyc+bytecyc()&&spi.done<=cyc)spi.done=cyc+bytecyc();}
static void dmaPoll();
static void spiPoll(){while(spi.shifting&&cyc>=spi.done){u8 r=spiSlave(spi.sh);if(spi.rxc){if(spi.rx2)spi.ovf=true;else{spi.rx2=true;spi.rxb=r;}}else{spi.rx=r;spi.rxc=true;}
   if(spi.full){u8 b=spi.buf;spi.full=false;u64 d=spi.done;spi.sh=b;spi.done=d+bytecyc();}else{spi.shifting=false;spi.txc=true;}
   dmaPoll();}}
static void spiWrite(u8 b){if(!spi.en)return;if(!spi.shifting){spiStart(b);}else if(!spi.full){spi.buf=b;spi.full=true;}else die("ecriture SPI alors que DRE=0");}
static bool spiDRE(){return !spi.full;}
// ---------- DMA ----------
static struct Ch{u32 ctrla,ctrlb,intf,inten;bool en,susp,busy,skip;u32 src,dst,cnt,left,next;u16 bt;}ch[12];static u32 dmaCtrl,dmaBase,dmaWrb,chid;static u64 dmaBeats=0;static u64 dmaErr=0;
static u32 rd32(u32 a),rd16_(u32 a);static u8 rd8raw(u32 a);
static u32 mem32(u32 a){if(a>=0x20000000&&a+4<=0x20008000){u32 v;memcpy(&v,ram+(a-0x20000000),4);return v;}if(a+4<=0x40000){u32 v;memcpy(&v,flash+a,4);return v;}die("descripteur DMA hors memoire",a);}
static void loadDesc(int i,u32 a){Ch&c=ch[i];u32 w0=mem32(a);c.bt=w0;c.cnt=c.left=w0>>16;c.src=mem32(a+4);c.dst=mem32(a+8);c.next=mem32(a+12);if(!(c.bt&1)){c.intf|=1;c.en=false;c.busy=false;dmaErr++;return;}c.busy=true;}
static void dmaEnd(Ch&c,int i){int act=(c.bt>>3)&3;if(act&1)c.intf|=2;if(act==0)c.intf|=2;
  if(act&2){if(c.skip)c.skip=false;else{c.susp=true;c.intf|=4;}}
  if(c.next)loadDesc(i,c.next);else{c.busy=false;c.en=false;}}
static void dmaPoll(){if(!(dmaCtrl&2))return;static bool in=false;if(in)return;in=true;
  for(int i=0;i<12;i++){Ch&c=ch[i];if(!c.en||c.susp||!c.busy)continue;int trig=(c.ctrlb>>8)&0x3F;
    if(trig==0x09){while(c.busy&&!c.susp&&spi.rxc){u8 v=spi.rx;if(spi.rx2){spi.rx=spi.rxb;spi.rx2=false;}else spi.rxc=false;
        if(c.src!=0x42001828)die("source DMA RX inattendue",c.src);u32 da=(c.bt&(1<<11))?c.dst-c.left:c.dst;if(da<0x20000000||da>=0x20008000)die("destination DMA RX",da);ram[da-0x20000000]=v;dmaBeats++;cyc+=1;if(!--c.left)dmaEnd(c,i);}continue;}
    if(trig!=0x0A||(dmaBroken&&i==11))continue;
    while(c.busy&&!c.susp&&spiDRE()){
      int bs=(c.bt>>8)&3;if(bs!=0)die("DMA: taille de transfert non geree");
      u32 sa=(c.bt&(1<<10))?c.src-c.left:c.src;u8 b;
      if(sa>=0x20000000&&sa<0x20008000)b=ram[sa-0x20000000];else if(sa<0x40000)b=flash[sa];else die("source DMA invalide",sa);
      if(c.dst!=0x42001828)die("destination DMA inattendue",c.dst);
      if(!spi.en)break;
      spiWrite(b);dmaBeats++;cyc+=1;
      if(!--c.left)dmaEnd(c,i);
    }}in=false;}
// ---------- TC5, SysTick, NVIC ----------
static struct{bool en;u32 cc;u64 next;bool flag,ie;u32 ctrla;}tc5;static struct{u32 ctrl,load;u64 next;}st;static u32 nvicEn=0,nvicPend=0;static bool stPend=false;static u8 prio[32];static u8 stPrio=0;
static u64 dacN=0;static u16 dac=0;static u64 dacLast=0;static u64 maxGap=0;
static u32 pr(u32 a){ // lecture périphérique
  switch(a){
   case 0x4000080C:return 0xFFFFFFFF; // PCLKSR
   case 0x40000C00:return 0;case 0x40000C01:return 0;
   case 0x41004418:case 0x4100441C:return 0x41;
   case 0x41004414:return 1; // NVM INTFLAG READY
   case 0x41004480-0x80+0x20:return ~0u;
  }
  return 0;
}
static u64 stall=0;
static u32 pread(u32 a,int sz){
  u32 b=a&~3u;int sh=(a&3)*8;auto part=[&](u32 v){v>>=sh;return sz==1?v&255:sz==2?v&0xFFFF:v;};
  if((a>>8)==0x410044||(a>=0x60000000&&a<0x60000100)){u32 o=(a&0xFF);bool B=o>=0x80;u32 r=o&0x7C;u32&out=B?outB:outA,&dir=B?dirB:dirA;
    switch(r){case 0:case 4:case 8:case 0xC:return part(dir);case 0x10:case 0x14:case 0x18:case 0x1C:return part(out);case 0x20:return part((out&dir)|~dir);default:return per[(a&0xFFFF)|0x10000];}}
  if((a>>8)==0x420018){spiPoll();u32 o=a&0xFF;switch(o){case 0x00:{u32 v;memcpy(&v,per+0x21800,4);return v&~1u;}case 0x18:return (spiDRE()?1:0)|(spi.txc?2:0)|(spi.rxc?4:0);case 0x1A:return spi.ovf?4:0;case 0x1B:case 0x1C:case 0x1F:return 0;case 0x28:{u8 r=spi.rx;if(spi.rx2){spi.rx=spi.rxb;spi.rx2=false;}else spi.rxc=false;return r;}case 0x0C:return spi.baud;default:{u32 v=0;memcpy(&v,per+0x20000+(a&0xFFFF),sz);return v;}}}
  if((a>>8)==0x410048){spiPoll();dmaPoll();u32 o=a&0xFF;Ch&c=ch[chid%12];switch(o){case 0:return dmaCtrl&~1u;case 0x34:return dmaBase;case 0x38:return dmaWrb;case 0x3F:return chid;case 0x40:return (c.en?2:0);case 0x44:return c.ctrlb;case 0x4D:case 0x4C:return c.inten;case 0x4E:return c.intf;case 0x4F:return (c.busy&&c.en?2:0);case 0x24:{u32 v=0;for(int i=0;i<12;i++)if(ch[i].intf&ch[i].inten)v|=1<<i;return v;}case 0x20:{for(int i=0;i<12;i++)if(ch[i].intf&ch[i].inten)return i|(ch[i].intf<<8);return 0;}}return 0;}
  if((a>>8)==0x420034){u32 o=a&0xFF;if(o==0x0E)return tc5.flag?0x10:0;if(o==0)return tc5.ctrla&~1u;if(o==0x0F)return 0;if(o==0x18)return tc5.cc;if(o==0x0C||o==0x0D)return tc5.ie?0x10:0;return 0;}
  if((a>>8)==0x420040){u32 o=a&0xFF;if(o==0x18)return 1;if(o==0x19)return 0;if(o==0x1A)return 0x5A5+(cyc&63);u32 v=0;memcpy(&v,per+0x20000+(a&0xFFFF),sz);return v&~(o==0?1u:0);}
  if((a>>8)==0x420048){return 0;}
  if(a==0x40000438)return 1; // PM RCAUSE : mise sous tension
  if(b==0x4000080C)return 0xFFFFFFFF;
  if((a>>8)==0x40000C){if(a<=0x40000C01)return 0;}
  if((a>>8)==0x410040){if(a==0x41004014)return 1;}
  if((a>>8)==0x400010||(a>>8)==0x400018){if((a&0xFF)==1||(a&0xFF)==0x07||(a&0xFF)==0x0A)return 0;}
  if(a>=0x42000400&&a<0x42002000){ // autres SERCOM
    u32 o=a&0x3FF;if(o==0)return 0;if(o==0x18)return 7;if(o==0x1C)return 0;}
  if(a>=0x42002000&&a<0x42004000){if((a&0x3FF)==0xF||(a&0x3FF)==8)return 0;}
  u32 v=0;u32 off=((a>>24)==0x40?0:(a>>24)==0x41?0x10000:0x20000)+(a&0xFFFF);memcpy(&v,per+off,sz);return v;
}
static void pwrite(u32 a,u32 v,int sz){
  if((a>>8)==0x410044||(a>=0x60000000&&a<0x60000100)){spiPoll();u32 o=(a&0xFF);bool B=o>=0x80;u32 r=o&0x7C;u32&out=B?outB:outA,&dir=B?dirB:dirA;u32 m=sz==4?~0u:sz==2?0xFFFFu:0xFFu;int sh=(a&3)*8;u32 V=(v&m)<<sh,Mk=m<<sh;
    switch(r){case 0:dir=(dir&~Mk)|V;return;case 4:dir&=~V;return;case 8:dir|=V;return;case 0xC:dir^=V;return;
     case 0x10:{u32 n=(out&~Mk)|V;if(B&&spi.shifting&&((n^out)&((1u<<22)|(1u<<23))))csErr++;out=n;return;}
     case 0x14:if(B&&spi.shifting&&(V&out&((1u<<22)|(1u<<23))))csErr++;out&=~V;return;case 0x18:if(B&&spi.shifting&&(V&~out&((1u<<22)|(1u<<23))))csErr++;out|=V;return;case 0x1C:out^=V;return;}
    return;}
  if((a>>8)==0x420018){spiPoll();u32 o=a&0xFF;memcpy(per+0x20000+(a&0xFFFF),&v,sz);
    if(o==0){if(v&1){memset(&spi,0,sizeof spi);spi.done=0;}spi.en=v&2;dmaPoll();}
    if(o==0x0C)spi.baud=v&255;if(o==0x28){spiWrite(v);dmaPoll();}if(o==0x18){if(v&2)spi.txc=false;}if(o==0x1A&&(v&4))spi.ovf=false;return;}
  if((a>>8)==0x410048){spiPoll();u32 o=a&0xFF;Ch&c=ch[chid%12];switch(o){
     case 0:if(v&1){memset(ch,0,sizeof ch);dmaCtrl=0;}else dmaCtrl=v;break;case 0x34:dmaBase=v;break;case 0x38:dmaWrb=v;break;case 0x3F:chid=v;break;
     case 0x40:if(v&1){memset(&c,0,sizeof c);}else if(v&2){if(!c.en){c.en=true;c.susp=false;loadDesc(chid,dmaBase+16*chid);dmaPoll();}}else{c.en=false;c.busy=false;}break;
     case 0x44:{int cm=(v>>24)&3;c.ctrlb=v&~(3u<<24);if(cm==2){if(c.susp)c.susp=false;else if(c.en)c.skip=true;}if(cm==1)c.susp=true;dmaPoll();break;}
     case 0x4C:c.inten&=~v;break;case 0x4D:c.inten|=v;break;case 0x4E:c.intf&=~v;break;}
    if(0)printf("");return;}
  if((a>>8)==0x420034){u32 o=a&0xFF;if(o==0){if(v&1){memset(&tc5,0,sizeof tc5);}else{tc5.ctrla=v;bool e=v&2;if(e&&!tc5.en)tc5.next=cyc+tc5.cc+1;tc5.en=e;}}
    if(o==0x18){tc5.cc=v&0xFFFF;tc5.next=cyc+tc5.cc+1;}if(o==0x0E&&(v&0x10))tc5.flag=false;if(o==0x0D&&(v&0x10))tc5.ie=true;if(o==0x0C&&(v&0x10))tc5.ie=false;return;}
  if((a>>8)==0x420048){if((a&0xFF)==8){dac=v&0x3FF;if(v>1023)die("valeur DAC hors plage",v);if(dacLast){u64 g=cyc-dacLast;if(g>maxGap)maxGap=g;}dacLast=cyc;dacN++;if(audio){int16_t s=(int)(dac-512)*60;fwrite(&s,2,1,audio);}}return;}
  u32 off=((a>>24)==0x40?0:(a>>24)==0x41?0x10000:0x20000)+(a&0xFFFF);memcpy(per+off,&v,sz);
}
static u32 scs(u32 a){switch(a){case 0xE000E010:{u32 v=st.ctrl;return v;}case 0xE000E014:return st.load;case 0xE000E018:return st.next>cyc?(st.next-cyc)&0xFFFFFF:0;case 0xE000E100:return nvicEn;case 0xE000E200:return nvicPend;case 0xE000ED00:return 0x410CC601;case 0xE000ED04:return (ipsr&0x1FF)|(stPend?1u<<26:0);}
  if(a>=0xE000E400&&a<0xE000E420){u32 v;memcpy(&v,prio+(a-0xE000E400),4);return v;}return 0;}
static bool resetReq=false;
static void scsw(u32 a,u32 v){switch(a){case 0xE000E010:st.ctrl=v;st.next=cyc+st.load+1;return;case 0xE000E014:st.load=v&0xFFFFFF;return;case 0xE000E018:st.next=cyc+st.load+1;return;case 0xE000E100:nvicEn|=v;return;case 0xE000E180:nvicEn&=~v;return;case 0xE000E200:nvicPend|=v;return;case 0xE000E280:nvicPend&=~v;return;case 0xE000ED0C:if(v&4){printf("[reset demande]\n");resetReq=true;}return;case 0xE000ED20:stPrio=v>>24;return;}
  if(a>=0xE000E400&&a<0xE000E420){memcpy(prio+(a-0xE000E400),&v,4);return;}}
static u32 hiHeap=0;
static u32 ld(u32 a,int sz){
  if(a&(sz-1))die("lecture non alignee",a);
  if(a<0x40000){fl(a);u32 v=0;memcpy(&v,flash+a,sz);return v;}
  if(a>=0x20000000&&a<0x20008000){u32 v=0;memcpy(&v,ram+(a-0x20000000),sz);return v;}
  if(a>=0x40000000&&a<0x43000000)return pread(a,sz);
  if(a>=0x60000000&&a<0x60000100)return pread(a,sz);
  if(a>=0xE0000000){return scs(a&~3u)>>((a&3)*8);}
  if(a>=0x00800000&&a<0x00810000){static const u32 id[4]={0x12345678,0x9ABCDEF0,0x0F1E2D3C,0x55667788};return id[(a>>2)&3];} // calibrations, numéro de série
  die("lecture hors memoire",a);
}
static long stopFrame=-1;static bool pink=false;static double heavyMs=0;static std::vector<u16> fid;static std::vector<u64> fcur,fhv;static long nHeavy=0;static long allN=0;static u32 watchLo=0,watchHi=0;
static void stw(u32 a,u32 v,int sz){
  if(a&(sz-1))die("ecriture non alignee",a);
  if(a>=0x20000000&&a<0x20008000){if(stackGuard&&a<stackGuard&&0)die("",a);memcpy(ram+(a-0x20000000),&v,sz);return;}
  if(a>=0x40000000&&a<0x43000000){pwrite(a,v,sz);return;}
  if(a>=0x60000000&&a<0x60000100){pwrite(a,v,sz);return;}
  if(a>=0xE0000000){scsw(a,v);return;}
  die("ecriture hors memoire",a);
}
static void push(u32 v){R[13]-=4;stw(R[13],v,4);}
static u64 irqN=0;
static void enter(int n){u32 sp=R[13];u32 al=(sp&4)?1:0;sp=(sp-32)&~7u;u32 x=(N_<<31)|(Z_<<30)|(C_<<29)|(V_<<28)|(al<<9)|ipsr;R[13]=sp;
  u32 v[8]={R[0],R[1],R[2],R[3],R[12],R[14],R[15],x};for(int i=0;i<8;i++)stw(sp+4*i,v[i],4);if(sp<minSP)minSP=sp;
  R[14]=ipsr?0xFFFFFFF1:0xFFFFFFF9;ipsr=n;u32 vt;memcpy(&vt,flash+0x4000+4*n,4);R[15]=vt&~1u;cyc+=15;irqN++;}
static void leave(){u32 sp=R[13];u32 v[8];for(int i=0;i<8;i++)v[i]=ld(sp+4*i,4);R[0]=v[0];R[1]=v[1];R[2]=v[2];R[3]=v[3];R[12]=v[4];R[14]=v[5];R[15]=v[6]&~1u;u32 x=v[7];N_=x>>31;Z_=(x>>30)&1;C_=(x>>29)&1;V_=(x>>28)&1;ipsr=x&0x1FF;R[13]=sp+32+((x&(1<<9))?4:0);cyc+=11;}
static void bx(u32 a){if((a>>28)==0xF&&ipsr){leave();return;}if(!(a&1))die("saut vers une adresse paire (pas Thumb)",a);R[15]=a&~1u;}
static u32 setnz(u32 r){N_=r>>31;Z_=r==0;return r;}
static u32 adc(u32 a,u32 b,u32 c){u64 u=(u64)a+b+c;u32 r=(u32)u;C_=u>>32;V_=(~(a^b)&(a^r))>>31;return setnz(r);}
static int curPrio(){if(!ipsr)return 99;if(ipsr==15)return stPrio>>6;if(ipsr>=16)return prio[ipsr-16]>>6;return -1;}
static std::vector<u32> prof;static bool profOn=false;
static void run1(){
  u32 pc=R[15];
  if(pc<0x40000){static u32 lw=~0u;u32 w=pc>>2;if(w!=lw){fl(pc);lw=w;}}
  else if(!(pc>=0x20000000&&pc<0x20008000))die("execution hors memoire",pc);
  u16 op;if(pc<0x40000)memcpy(&op,flash+pc,2);else memcpy(&op,ram+(pc-0x20000000),2);
  u32 npc=pc+2;u32 PC=pc+4;u64 c0=cyc;
  cyc+=1;R[15]=npc;
  int d=op&7,s=(op>>3)&7,n=(op>>6)&7;
  switch(op>>11){
   case 0:{int i=(op>>6)&31;u32 v=R[s];if(i){C_=(v>>(32-i))&1;v<<=i;}R[d]=setnz(v);break;}
   case 1:{int i=(op>>6)&31;u32 v=R[s];if(!i){C_=v>>31;v=0;}else{C_=(v>>(i-1))&1;v>>=i;}R[d]=setnz(v);break;}
   case 2:{int i=(op>>6)&31;s32 v=R[s];if(!i)i=32;C_=i==32?(u32)v>>31:((u32)v>>(i-1))&1;v=i==32?v>>31:v>>i;R[d]=setnz(v);break;}
   case 3:{u32 b=(op&0x400)?n:R[n];R[d]=(op&0x200)?adc(R[s],~b,1):adc(R[s],b,0);break;}
   case 4:R[(op>>8)&7]=setnz(op&255);break;
   case 5:adc(R[(op>>8)&7],~(u32)(op&255),1);break;
   case 6:{int r=(op>>8)&7;R[r]=adc(R[r],op&255,0);break;}
   case 7:{int r=(op>>8)&7;R[r]=adc(R[r],~(u32)(op&255),1);break;}
   case 8:
    if(!(op&0x400)){u32 a=R[d],b=R[s];switch((op>>6)&15){
      case 0:R[d]=setnz(a&b);break;case 1:R[d]=setnz(a^b);break;
      case 2:{u32 k=b&255;if(k){C_=k<=32?(k==32?a&1:(a>>(32-k))&1):0;a=k<32?a<<k:0;}R[d]=setnz(a);break;}
      case 3:{u32 k=b&255;if(k){C_=k<=32?(a>>(k-1))&1:0;a=k<32?a>>k:0;}R[d]=setnz(a);break;}
      case 4:{u32 k=b&255;if(k){if(k>=32){C_=a>>31;a=(s32)a>>31;}else{C_=(a>>(k-1))&1;a=(s32)a>>k;}}R[d]=setnz(a);break;}
      case 5:R[d]=adc(a,b,C_);break;case 6:R[d]=adc(a,~b,C_);break;
      case 7:{u32 k=b&255;if(k){k&=31;if(k)a=(a>>k)|(a<<(32-k));C_=a>>31;}R[d]=setnz(a);break;}
      case 8:setnz(a&b);break;case 9:R[d]=adc(0,~b,1);break;case 10:adc(a,~b,1);break;case 11:adc(a,b,0);break;
      case 12:R[d]=setnz(a|b);break;case 13:R[d]=setnz(a*b);break;case 14:R[d]=setnz(a&~b);break;case 15:R[d]=setnz(~b);break;}
    }else{int h=(op>>8)&3;int rd=(op&7)|((op>>4)&8),rm=(op>>3)&15;u32 vm=rm==15?PC:R[rm];
      if(h==0){u32 v=(rd==15?PC:R[rd])+vm;if(rd==15){R[15]=v&~1u;cyc+=1;}else R[rd]=v;}
      else if(h==1){u32 vd=rd==15?PC:R[rd];adc(vd,~vm,1);}
      else if(h==2){if(rd==15){R[15]=vm&~1u;cyc+=1;}else R[rd]=vm;}
      else{if(op&0x80){R[14]=npc|1;}cyc+=1;bx(vm);}
      if(rd==13&&h!=1)R[13]&=~3u;}
    break;
   case 9:R[(op>>8)&7]=ld((PC&~3u)+(op&255)*4,4);cyc+=1;break;
   case 10:case 11:{u32 a=R[s]+R[n];cyc+=(a>>28)==6?0:1;switch((op>>9)&7){case 0:stw(a,R[d],4);break;case 1:stw(a,R[d]&0xFFFF,2);break;case 2:stw(a,R[d]&255,1);break;case 3:R[d]=(s32)(int8_t)ld(a,1);break;case 4:R[d]=ld(a,4);break;case 5:R[d]=ld(a,2);break;case 6:R[d]=ld(a,1);break;case 7:R[d]=(s32)(int16_t)ld(a,2);break;}break;}
   case 12:{u32 a=R[s]+((op>>6)&31)*4;stw(a,R[d],4);cyc+=1;break;}
   case 13:{u32 a=R[s]+((op>>6)&31)*4;R[d]=ld(a,4);cyc+=1;break;}
   case 14:stw(R[s]+((op>>6)&31),R[d]&255,1);cyc+=1;break;
   case 15:R[d]=ld(R[s]+((op>>6)&31),1);cyc+=1;break;
   case 16:stw(R[s]+((op>>6)&31)*2,R[d]&0xFFFF,2);cyc+=1;break;
   case 17:R[d]=ld(R[s]+((op>>6)&31)*2,2);cyc+=1;break;
   case 18:stw(R[13]+(op&255)*4,R[(op>>8)&7],4);cyc+=1;break;
   case 19:R[(op>>8)&7]=ld(R[13]+(op&255)*4,4);cyc+=1;break;
   case 20:R[(op>>8)&7]=(PC&~3u)+(op&255)*4;break;
   case 21:R[(op>>8)&7]=R[13]+(op&255)*4;break;
   case 22:case 23:
    if((op&0xFF00)==0xB000){u32 i=(op&127)*4;R[13]+=(op&128)?-i:i;}
    else if((op&0xFE00)==0xB400){int k=__builtin_popcount(op&0x1FF);u32 a=R[13]-4*k;R[13]=a;for(int i=0;i<8;i++)if(op>>i&1){stw(a,R[i],4);a+=4;}if(op&0x100)stw(a,R[14],4);cyc+=k;}
    else if((op&0xFE00)==0xBC00){u32 a=R[13];int k=__builtin_popcount(op&0x1FF);for(int i=0;i<8;i++)if(op>>i&1){R[i]=ld(a,4);a+=4;}u32 t=0;if(op&0x100){t=ld(a,4);a+=4;}R[13]=a;cyc+=k;if(op&0x100){cyc+=2;bx(t);}}
    else if((op&0xFF00)==0xB200){u32 v=R[s];switch((op>>6)&3){case 0:R[d]=(s32)(int16_t)v;break;case 1:R[d]=(s32)(int8_t)v;break;case 2:R[d]=v&0xFFFF;break;case 3:R[d]=v&255;break;}}
    else if((op&0xFF00)==0xBA00){u32 v=R[s];switch((op>>6)&3){case 0:R[d]=__builtin_bswap32(v);break;case 1:R[d]=((v&0xFF00FF)<<8)|((v>>8)&0xFF00FF);break;case 3:R[d]=(s32)(int16_t)__builtin_bswap16(v);break;default:die("instruction",op);}}
    else if((op&0xFFE8)==0xB660){primask=op&0x10;}
    else if((op&0xFF00)==0xBE00)die("point d'arret BKPT",op);
    else if((op&0xFF0F)==0xBF00){if(op==0xBF30){/*WFI*/u64 t=cyc;(void)t;cyc+=4;}}
    else die("instruction inconnue",op);
    break;
   case 24:{int r=(op>>8)&7;u32 a=R[r];int k=0;for(int i=0;i<8;i++)if(op>>i&1){stw(a,R[i],4);a+=4;k++;}R[r]=a;cyc+=k;break;}
   case 25:{int r=(op>>8)&7;u32 a=R[r];int k=0;bool in=op>>r&1;for(int i=0;i<8;i++)if(op>>i&1){R[i]=ld(a,4);a+=4;k++;}if(!in)R[r]=a;cyc+=k;break;}
   case 26:case 27:{int c=(op>>8)&15;bool t;switch(c){case 0:t=Z_;break;case 1:t=!Z_;break;case 2:t=C_;break;case 3:t=!C_;break;case 4:t=N_;break;case 5:t=!N_;break;case 6:t=V_;break;case 7:t=!V_;break;case 8:t=C_&&!Z_;break;case 9:t=!C_||Z_;break;case 10:t=N_==V_;break;case 11:t=N_!=V_;break;case 12:t=!Z_&&N_==V_;break;case 13:t=Z_||N_!=V_;break;default:die("UDF/SVC",op);}
     if(t){R[15]=PC+(s32)(int8_t)(op&255)*2;cyc+=1;}break;}
   case 28:{s32 o=(s32)((u32)op<<21)>>20;R[15]=PC+o;cyc+=1;break;}
   case 30:case 29:case 31:{u16 o2;if(npc<0x40000)memcpy(&o2,flash+npc,2);else memcpy(&o2,ram+(npc-0x20000000),2);R[15]=pc+4;
     if((op>>11)==30&&(o2&0xD000)==0xD000){u32 S=(op>>10)&1,J1=(o2>>13)&1,J2=(o2>>11)&1;u32 I1=!(J1^S),I2=!(J2^S);s32 o=(S?0xFF000000:0)|I1<<23|I2<<22|(op&0x3FF)<<12|(o2&0x7FF)<<1;R[14]=(pc+4)|1;R[15]=pc+4+o;cyc+=2;}
     else if((op&0xFFE0)==0xF380&&(o2&0xD000)==0x8000){int sy=o2&255;u32 v=R[op&15];if(sy==8||sy==9)R[13]=v&~3u;else if(sy==16)primask=v&1;cyc+=2;}
     else if(op==0xF3EF){int sy=o2&255,rd=(o2>>8)&15;u32 v=0;if(sy==8)v=R[13];else if(sy==16)v=primask;else if(sy==5)v=ipsr;else if(sy<=3)v=(N_<<31)|(Z_<<30)|(C_<<29)|(V_<<28)|ipsr;R[rd]=v;cyc+=2;}
     else if(op==0xF3BF){cyc+=2;}
     else die("instruction 32 bits inconnue",op<<16|o2);break;}
   default:die("instruction inconnue",op);
  }
  if(R[13]<minSP)minSP=R[13];
  if(heavyMs>0){u32 k=pc<0x40000?pc>>1:0x20000+((pc-0x20000000)>>1);fcur[fid[k]]+=cyc-c0;}
  if(profOn){u32 k=pc<0x40000?pc>>1:0x20000+((pc-0x20000000)>>1);prof[k]+=cyc-c0;}
}
int main(int argc,char**argv){
  // usage : emu jeu.bin [options]
  const char*bin=argv[1];double maxs=5;std::string script;std::string shot;double shotEvery=0;const char*sym=0;const char*img=0;const char*wav=0;double pf0=-1;const char*imgOut=0;
  for(int i=2;i<argc;i++){std::string a=argv[i];if(a=="-t")maxs=atof(argv[++i]);else if(a=="-k")script=argv[++i];else if(a=="-shot")shot=argv[++i];else if(a=="-every")shotEvery=atof(argv[++i]);else if(a=="-sym")sym=argv[++i];else if(a=="-sd")img=argv[++i];else if(a=="-sdout")imgOut=argv[++i];else if(a=="-frame")stopFrame=atoi(argv[++i]);else if(a=="-all"){allN=atoi(argv[++i]);}else if(a=="-pink"){pink=true;}else if(a=="-heavy")heavyMs=atof(argv[++i]);else if(a=="-nosd")noSD=true;else if(a=="-nodma")dmaBroken=true;else if(a=="-wav")wav=argv[++i];else if(a=="-prof")pf0=atof(argv[++i]);}
  memset(flash,0xFF,sizeof flash);FILE*f=fopen(bin,"rb");size_t nb=fread(flash+0x4000,1,sizeof flash-0x4000,f);fclose(f);
  for(int i=0;i<0x8000;i++)ram[i]=0xA5^(i*7); // RAM non initialisée, comme à la mise sous tension
  if(img){FILE*g=fopen(img,"rb");fseek(g,0,2);sd.resize(ftell(g));rewind(g);if(fread(sd.data(),1,sd.size(),g)!=sd.size())return 1;fclose(g);}else noSD=true;
  if(wav){audio=fopen(wav,"wb");}
  std::map<std::string,u32> syms;std::vector<std::pair<u32,std::string>> fn;if(sym){FILE*g=fopen(sym,"r");u32 a;char t;char nm[1024];while(fscanf(g,"%x %c %1023[^\n]",&a,&t,nm)==3){syms[nm]=a;if(t=='t'||t=='T'||t=='W'||t=='w'||t=='d'||t=='D')fn.push_back({a&~1u,nm});}fclose(g);std::sort(fn.begin(),fn.end());}
  prof.assign(0x20000+0x4000,0);
  if(heavyMs>0){fid.assign(0x24000,0);fcur.assign(fn.size()+1,0);fhv.assign(fn.size()+1,0);for(size_t i=0;i<fid.size();i++){u32 a=i<0x20000?i*2:0x20000000+(i-0x20000)*2;auto it=std::upper_bound(fn.begin(),fn.end(),std::make_pair(a,std::string("\x7f")));fid[i]=it-fn.begin();}}
  // script : "temps:boutons,..." lettres L R U D A B M H
  std::vector<std::pair<double,u8>> keys;{size_t p=0;while(p<script.size()){size_t c=script.find(':',p),e=script.find(',',p);if(e==std::string::npos)e=script.size();double t=atof(script.substr(p,c-p).c_str());u8 b=0;for(size_t i=c+1;i<e;i++){const char*m="DLRUABMH";const char*q=strchr(m,script[i]);if(q)b|=1<<(q-m);}keys.push_back({t,b});p=e+1;}}
  u32 v;memcpy(&v,flash+0x4000,4);R[13]=v;memcpy(&v,flash+0x4004,4);R[15]=v&~1u;R[14]=0xFFFFFFFF;
  size_t ki=0;u64 end=maxs*48e6;u64 nextShot=shotEvery>0?0:~0ull;int sn=0;u64 lastRam=0,lastT=0;double worst=0,sum=0;int fr=0;u64 firstRam=0;std::vector<double> wf;u64 nextWin=(u64)(20*48e6);std::vector<double> ft;
  u32 sbA=0;for(auto&k:syms)if(k.first=="__sbrk_heap_end"||k.first=="heap_end.0"||k.first.find("heap_end")==0)sbA=k.second;
  while(cyc<end){
    if(ki<keys.size()&&cyc>=keys[ki].first*48e6){buttons=~keys[ki].second;ki++;}
    if(cyc>=nextShot){char nm[300];snprintf(nm,300,"%s_%03d.ppm",shot.c_str(),sn++);ppm(nm);nextShot+=shotEvery*48e6;}
    if(pf0>=0&&!profOn&&cyc>=pf0*48e6)profOn=true;
    if(spi.shifting&&cyc>=spi.done)spiPoll();
    if(tc5.en&&cyc>=tc5.next){tc5.flag=true;tc5.next+=tc5.cc+1;}
    if((st.ctrl&1)&&cyc>=st.next){st.next+=st.load+1;st.ctrl|=1<<16;if(st.ctrl&2)stPend=true;}
    if(!primask){
      int cp=curPrio();
      if(tc5.flag&&tc5.ie&&(nvicEn&(1u<<20))&&(prio[20]>>6)<cp)enter(16+20);
      else if(stPend&&(stPrio>>6)<cp){stPend=false;enter(15);}
      else if(nvicEn&(1u<<6)){bool x=false;for(auto&c:ch)if(c.intf&c.inten)x=true;if(x&&(prio[6]>>6)<cp)enter(16+6);}
    }
    run1();
    if(ramwr!=lastRam){lastRam=ramwr;if(allN&&ramwr>1){char nm[300];snprintf(nm,300,"%s_%04d.ppm",shot.c_str(),(int)ramwr-1);ppm(nm);if((long)ramwr>allN)break;}if(pink){int c=0;for(auto&r:lcd)for(u16 p:r)c+=p==0xFC7E;if(c>1500){printf("rose a %.3f s image %llu (%d px)\n",cyc/48e6,(unsigned long long)ramwr,c);FILE*g=fopen("out/ram.bin","wb");fwrite(ram,1,0x8000,g);fclose(g);break;}}if(lastT){double d=(cyc-lastT)/48000.;if(heavyMs>0){if(d>heavyMs&&d<150){nHeavy++;for(size_t i=0;i<fcur.size();i++)fhv[i]+=fcur[i];}std::fill(fcur.begin(),fcur.end(),0);}if(cyc>1.5*48e6){ft.push_back(d);wf.push_back(d);}if(cyc>=nextWin){std::sort(wf.begin(),wf.end());double s=0;for(double x:wf)s+=x;if(wf.size())printf("  %4.0f s : moy %.1f p95 %.1f max %.1f ms, pile max %u\n",cyc/48e6,s/wf.size(),wf[wf.size()*95/100],wf.back(),0x20008000-minSP);fflush(stdout);wf.clear();nextWin+=(u64)(20*48e6);}}lastT=cyc;fr++;}
    if(resetReq)break;
    if(stopFrame>=0&&(long)ramwr>stopFrame)break;
  }
  if(shot.size())ppm((shot+"_end.ppm").c_str());
  if(audio)fclose(audio);
  if(imgOut){FILE*g=fopen(imgOut,"wb");fwrite(sd.data(),1,sd.size(),g);fclose(g);}
  std::sort(ft.begin(),ft.end());double s=0;for(double x:ft)s+=x;
  u32 heap=sbA?mem32(sbA):0;u32 bss=syms.count("__bss_end__")?syms["__bss_end__"]:0;
  printf("OK %.2f s emulees, %d images, ms/image moy %.2f med %.2f p95 %.2f max %.2f\n",cyc/48e6,fr,ft.size()?s/ft.size():0,ft.size()?ft[ft.size()/2]:0,ft.size()?ft[ft.size()*95/100]:0,ft.size()?ft.back():0);
  printf("flash %zu octets (%.1f%% de 245760) ; RAM statique %u, tas jusqu'a +%d, pile max %u => pic %u octets (%.1f%% de 32768)\n",nb,nb*100./245760,bss?bss-0x20000000:0,heap>bss?heap-bss:0,0x20008000-minSP,(std::max(heap,bss)-0x20000000)+(0x20008000-minSP),((std::max(heap,bss)-0x20000000)+(0x20008000-minSP))*100./32768);
  printf("pixels %llu, SPI %llu octets, DMA %llu, erreurs CS/DC %llu, hors ecran %llu, DMA err %llu, SD lect %llu ecr %llu, audio %llu ech (ecart max %.1f us), irq %llu\n",(unsigned long long)pixels,(unsigned long long)spiBytes,(unsigned long long)dmaBeats,(unsigned long long)csErr,(unsigned long long)lcdBad,(unsigned long long)dmaErr,(unsigned long long)sdReads,(unsigned long long)sdWrites,(unsigned long long)dacN,maxGap/48.,(unsigned long long)irqN);
  if(nHeavy){std::vector<std::pair<u64,std::string>> o;for(size_t i=1;i<fhv.size();i++)if(fhv[i])o.push_back({fhv[i],fn[i-1].second});std::sort(o.rbegin(),o.rend());printf("%ld images lentes, ms par image :\n",nHeavy);for(size_t i=0;i<o.size()&&i<22;i++)printf("%6.2f  %s\n",o[i].first/48000./nHeavy,o[i].second.substr(0,80).c_str());}
  if(profOn&&fn.size()){std::map<std::string,u64> h;u64 tot=0;for(size_t i=0;i<prof.size();i++)if(prof[i]){u32 a=i<0x20000?i*2:0x20000000+(i-0x20000)*2;auto it=std::upper_bound(fn.begin(),fn.end(),std::make_pair(a,std::string("\x7f")));std::string n=it==fn.begin()?"?":(--it)->second;h[n]+=prof[i];tot+=prof[i];}
    std::vector<std::pair<u64,std::string>> o;for(auto&k:h)o.push_back({k.second,k.first});std::sort(o.rbegin(),o.rend());for(size_t i=0;i<o.size()&&i<16;i++)printf("%5.1f%%  %s\n",o[i].first*100./tot,o[i].second.substr(0,90).c_str());
    if(getenv("PROFPC")){FILE*g=fopen(getenv("PROFPC"),"w");for(size_t i=0;i<prof.size();i++)if(prof[i]){u32 a=i<0x20000?i*2:0x20000000+(i-0x20000)*2;fprintf(g,"%x %u\n",a,prof[i]);}fclose(g);}}
}
