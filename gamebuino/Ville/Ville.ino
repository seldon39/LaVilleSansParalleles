// LA VILLE SANS PARALLELES - une ville hyperbolique à la première personne, pour Gamebuino META
// Écrit par Claude. Règles : Jeu.h ; vue : Moteur.h et Hot.S ; géométrie : Pavage.h et Plan.h ; carte : Carte.h.
#define VILLE_SKETCH 1
#include <Gamebuino-Meta.h>
#include <SPI.h>
#define HOT __attribute__((section(".data.hot"),long_call,noinline,optimize("O2")))
#define PAVAGE_ICI
#include "Jeu.h"
#include "Screen.h"

using namespace Gamebuino_Meta;
static P::Jeu jeu;
static P::Synth synth;
alignas(4) static uint16_t mem[2*8*128];        // deux bandes de 8 colonnes : l'une part à l'écran pendant que l'autre se dessine
static bool sdOk=false;

// Le programme ne se termine jamais : rien à enregistrer pour sa sortie (1 Ko de RAM gagné).
extern "C" int __aeabi_atexit(void*,void(*)(void*),void*){return 0;}
extern "C" int __cxa_atexit(void(*)(void*),void*,void*){return 0;}

// ---------- son : 12000 Hz, calculé dans l'interruption du minuteur TC5 ----------
extern "C" void __attribute__((section(".data.hot"),optimize("O2"))) TC5_Handler(void){
  TC5->COUNT16.INTFLAG.reg=TC_INTFLAG_MC0;
  int v=synth.volume;
  int s=(synth.echant()*v)>>2;
  s+=512; if(s<0)s=0; if(s>1023)s=1023;
  DAC->DATA.reg=(uint16_t)s;
}
static void audioBegin(){
  for(int i=0;i<=512;i+=2){                       // montée douce : pas de claquement (mêmes gestes que analogWrite, 500 octets de moins)
    while(DAC->STATUS.bit.SYNCBUSY); DAC->DATA.reg=(uint16_t)i;
    while(DAC->STATUS.bit.SYNCBUSY); DAC->CTRLA.bit.ENABLE=1;
    while(DAC->STATUS.bit.SYNCBUSY); delayMicroseconds(40);
  }
  GCLK->CLKCTRL.reg=(uint16_t)(GCLK_CLKCTRL_CLKEN|GCLK_CLKCTRL_GEN_GCLK0|GCLK_CLKCTRL_ID(GCM_TC4_TC5));
  while(GCLK->STATUS.bit.SYNCBUSY);
  TC5->COUNT16.CTRLA.reg=TC_CTRLA_SWRST;
  while(TC5->COUNT16.STATUS.reg&TC_STATUS_SYNCBUSY);
  while(TC5->COUNT16.CTRLA.bit.SWRST);
  TC5->COUNT16.CTRLA.reg=TC_CTRLA_MODE_COUNT16|TC_CTRLA_WAVEGEN_MFRQ|TC_CTRLA_PRESCALER_DIV1;
  TC5->COUNT16.CC[0].reg=(uint16_t)(SystemCoreClock/12000-1);
  while(TC5->COUNT16.STATUS.reg&TC_STATUS_SYNCBUSY);
  NVIC_ClearPendingIRQ(TC5_IRQn); NVIC_SetPriority(TC5_IRQn,0); NVIC_EnableIRQ(TC5_IRQn);
  TC5->COUNT16.INTENSET.reg=TC_INTENSET_MC0;
  TC5->COUNT16.CTRLA.reg|=TC_CTRLA_ENABLE;
  while(TC5->COUNT16.STATUS.reg&TC_STATUS_SYNCBUSY);
}

// ---------- boutons : registre à décalage sur le bus SPI ----------
static uint8_t readButtons(){
  SPI.beginTransaction(SPISettings(12000000,MSBFIRST,SPI_MODE0));
  digitalWrite(BTN_CS,LOW); delayMicroseconds(1);
  uint8_t b=SPI.transfer(1);
  digitalWrite(BTN_CS,HIGH); SPI.endTransaction();
  return ~b;                                      // bas, gauche, droite, haut, A, B, menu, home
}

// ---------- sauvegarde ----------
static bool loadSave(P::Sauve& d){
  if(!sdOk)return false;
  File f=SD.open("/VILLE/PARTIE.SAV",O_READ);
  if(!f)return false;
  bool ok=f.read(&d,sizeof d)==(int)sizeof d; f.close(); return ok;
}
static void writeSave(const P::Sauve& d){
  if(!sdOk)return;                                // sans carte, le jeu continue simplement sans sauvegarder
  if(!SD.exists("/VILLE"))SD.mkdir("/VILLE");
  File f=SD.open("/VILLE/PARTIE.SAV",O_RDWR|O_CREAT);
  if(!f)return;
  f.rewind(); f.write((const uint8_t*)&d,sizeof d); f.close();
}

// ---------- lumières : huit LED WS2812 en chaîne sur PA13, les quatre de droite puis les quatre de gauche ----------
// L'envoi (0,25 ms) ne doit jamais être interrompu : après une pause de quelques microsecondes, les LED croient l'image finie,
// et les dernières de la chaîne gardent leur ancienne couleur. Il est donc fait en RAM, au cycle près, interruptions fermées.
// Un « 0 » dure 0,29 us, un « 1 » 0,75 us, un bit 1,25 us. c : vert, rouge, bleu dans les 24 bits du haut.
static void __attribute__((section(".data.hot"),long_call,noinline,optimize("O2"))) ledSend(uint32_t c,uint32_t c2){  // c : les quatre lumières de droite, c2 : celles de gauche
  uint32_t n=8,b,d,z; const uint32_t m=1ul<<13; volatile uint32_t* p=(volatile uint32_t*)0x60000014;   // accès rapide au port A : +0 éteint, +4 allume
  __disable_irq();
  __asm__ volatile(".syntax unified\n"
    "1: movs %[b],#24\n mov %[d],%[c]\n"
    "2: str %[m],[%[p],#4]\n lsls %[d],%[d],#1\n sbcs %[z],%[z]\n ands %[z],%[m]\n"          // z : masque si le bit vaut 0, sinon rien
    ".rept 5\n b .+2\n .endr\n str %[z],[%[p]]\n"                                           // 10 cycles, deux par saut
    " movs %[z],#6\n3: subs %[z],#1\n bne 3b\n nop\n nop\n str %[m],[%[p]]\n"                 // 20 cycles
    " movs %[z],#6\n4: subs %[z],#1\n bne 4b\n nop\n"                                       // 19 cycles
    " subs %[b],#1\n bne 2b\n cmp %[n],#5\n bne 5f\n mov %[c],%[c2]\n5: subs %[n],#1\n bne 1b\n"
    ".syntax divided\n"
    :[n]"+l"(n),[c]"+l"(c),[b]"=&l"(b),[d]"=&l"(d),[z]"=&l"(z):[c2]"h"(c2),[m]"l"(m),[p]"l"(p):"cc","memory");
  __enable_irq();
}
// Envoyées quand la couleur change, puis une fois par sécurité.
static void showLeds(const uint8_t* c){          // c : rouge, vert, bleu à gauche, puis à droite
  static uint32_t cg=1,cd=1; static uint8_t rep=0; uint32_t w[2];
  for(int i=0;i<2;i++){const uint8_t* q=c+i*3;w[i]=((uint32_t)(q[1]/4)<<24)|((uint32_t)(q[0]/4)<<16)|((uint32_t)(q[2]/4)<<8);}
  if(w[0]==cg&&w[1]==cd){if(!rep||--rep)return;}
  else{cg=w[0];cd=w[1];rep=20;}
  ledSend(cd,cg);
}

static void renderFrame(){
  jeu.prepare();
  Screen::open();
  for(int k=0;k<20;k++){
    uint16_t* b=mem+(k&1)*(8*128);
    jeu.bande(k,b);
    Screen::send(b,8*128);
  }
  Screen::close();
}

void setup(){
  WDT->CTRL.bit.ENABLE=0;                         // le chargeur surveille le démarrage : tout va bien
  pinMode(BTN_CS,OUTPUT); digitalWrite(BTN_CS,HIGH);
  pinMode(SD_CS,OUTPUT); digitalWrite(SD_CS,HIGH);
  pinMode(NEOPIX_PIN,OUTPUT); digitalWrite(NEOPIX_PIN,LOW); delay(1); ledSend(0,0);
  Screen::init(mem);
  sdOk=SD.begin(SD_CS,SPISettings(12000000,MSBFIRST,SPI_MODE0));
  Screen::dmaInit();                              // après la carte SD, qui partage le contrôleur DMA
  P::Sauve d; bool ok=loadSave(d);
  synth.init();
  #ifdef ESSAI
  jeu.boot(&synth,0,ESSAI);
#else
  jeu.boot(&synth,ok?&d:0,micros()^(analogRead(A1)<<12)^(analogRead(A2)<<20));
#endif
  audioBegin();
#ifdef NUIT_
  jeu.sv.nuit=11;if(NUIT_>19)jeu.balade(NUIT_-20);else{jeu.lance(NUIT_);jeu.e=P::E_JEU;}jeu.te=0;  // 20, 21, 22 : promenade
#endif
}

void loop(){
#ifdef ESSAI                                      // comparaison avec la version PC : touches tirées au sort, une image par pas
  static uint32_t h=ESSAI,kk=0,nn=0; if(nn++%16==0){h^=h<<13;h^=h>>17;h^=h<<5;kk=h>>9&0x3F;if(h&3)kk=(kk&~1)|8;}
  jeu.image(kk);
  #ifdef REGARD
  jeu.regard=(int)(nn*3%83)-36;
  #endif
  renderFrame();return;
#endif
  // le jeu avance de 25 pas par seconde, quelle que soit la durée du dessin
  static uint32_t next=0;
  uint32_t now=millis();
  if((int32_t)(next-now)>0)return;
  uint8_t k=readButtons();
  int n=0; do{jeu.image(k);next+=40;n++;}while(n<3&&(int32_t)(millis()-next)>=0);
  if((int32_t)(millis()-next)>80)next=millis();
  renderFrame();
  showLeds(jeu.led);
  if(jeu.aSauver){jeu.aSauver=false;writeSave(jeu.sv);}
  if(jeu.quitter){                               // retour au menu de la console
    NVIC_DisableIRQ(TC5_IRQn); ledSend(0,0); delay(1); ledSend(0,0);
    Screen::black(mem);
    ((void(*)(void))(*((uint32_t*)0x3FF4)))();    // même appel que Bootloader::loader() de la bibliothèque
    jeu.quitter=false;
  }
}
