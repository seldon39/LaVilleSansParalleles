#define VILLE_SKETCH 1
#include <Gamebuino-Meta.h>
#include <SPI.h>
#define HOT __attribute__((section(".data.hot"),long_call,noinline,optimize("O2")))
#define PAVAGE_ICI
#include "Moteur.h"
#include "Screen.h"
using namespace Gamebuino_Meta;
extern "C" int __aeabi_atexit(void*,void(*)(void*),void*){return 0;}
static P::Moteur M;static P::Pose q;alignas(4) static uint16_t mem[2*1024];
void setup(){WDT->CTRL.bit.ENABLE=0;pinMode(BTN_CS,OUTPUT);digitalWrite(BTN_CS,HIGH);pinMode(SD_CS,OUTPUT);digitalWrite(SD_CS,HIGH);Screen::init(mem);SD.begin(SD_CS,SPISettings(12000000,MSBFIRST,SPI_MODE0));Screen::dmaInit();
  M.monde=MONDE;M.noir=0;M.A.vide(MONDE?150:0,MONDE?77:1);M.hor=58;q.c.lo=q.c.hi=0;q.p=P::V{1,0,0};q.f=P::V{0,1,0};q.g=P::V{0,0,-1};q.va(-.25f,0);}
void loop(){static int i=0;M.nob=0;M.npo=0;M.debut(q);Screen::open();for(int k=0;k<20;k++){uint16_t*b=mem+(k&1)*1024;M.colonnes(k*8,b);Screen::send(b,1024);}Screen::close();
  if(i%8<5)q.va(.05f,0);else q.tourne(.1f);q.range(M.A);q.fixe();i++;}
