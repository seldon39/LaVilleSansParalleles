// Pilote d'écran de LA VILLE : l'image part vers le ST7735 colonne par colonne, par DMA, un seul
// transfert à la fois. Chaque attente a un délai de garde : si le DMA ne répond pas, le jeu bascule
// définitivement sur un envoi par le processeur au lieu de rester bloqué sur un écran blanc.
#pragma once
#include <Gamebuino-Meta.h>
#include <SPI.h>
namespace Screen {
constexpr uint32_t CS_BIT=1ul<<22, DC_BIT=1ul<<23;           // PB22, PB23
static DmacDescriptor *desc=0,*wrb=0;                         // emplacements du canal CH dans les tables du DMA
constexpr uint8_t CH=11;                                     // dernier canal : la carte SD utilise les premiers
static bool dmaOk=true; static volatile bool busy=false; static bool ready=false;
static const uint8_t* curBuf; static uint16_t curLen; static uint32_t t0;

static inline void drain(){                                  // attend la fin réelle de l'émission
  SercomSpi& s=SERCOM4->SPI;
  while(!(s.INTFLAG.reg&SERCOM_SPI_INTFLAG_TXC));
  while(s.INTFLAG.reg&SERCOM_SPI_INTFLAG_RXC){(void)s.DATA.reg;}
  s.STATUS.reg=SERCOM_SPI_STATUS_BUFOVF;
}
static void polled(const uint8_t* p,uint32_t n){
  SercomSpi& s=SERCOM4->SPI;
  while(n--){while(!(s.INTFLAG.reg&SERCOM_SPI_INTFLAG_DRE));s.DATA.reg=*p++;}
}
// À appeler après SD.begin() : la bibliothèque SD utilise le même contrôleur DMA. S'il est déjà en
// service, on y ajoute un canal sans toucher aux autres ; sinon le jeu reste en envoi direct.
static void dmaInit(){
  if((PM->AHBMASK.reg&PM_AHBMASK_DMAC)&&(PM->APBBMASK.reg&PM_APBBMASK_DMAC)&&(DMAC->CTRL.reg&DMAC_CTRL_DMAENABLE)&&DMAC->BASEADDR.reg&&DMAC->WRBADDR.reg){
    desc=(DmacDescriptor*)DMAC->BASEADDR.reg+CH; wrb=(DmacDescriptor*)DMAC->WRBADDR.reg+CH;
  }else return;                                              // pas de DMA disponible : envoi direct
  DMAC->CHID.reg=CH; DMAC->CHCTRLA.reg=0; DMAC->CHCTRLA.reg=DMAC_CHCTRLA_SWRST;
  while(DMAC->CHCTRLA.reg&DMAC_CHCTRLA_SWRST);
  DMAC->CHINTENCLR.reg=DMAC_CHINTENCLR_MASK;                 // aucune interruption : on surveille l'indicateur de fin
  DMAC->CHCTRLB.reg=DMAC_CHCTRLB_TRIGSRC(SERCOM4_DMAC_ID_TX)|DMAC_CHCTRLB_TRIGACT_BEAT|DMAC_CHCTRLB_LVL(0);
  desc->BTCTRL.reg=DMAC_BTCTRL_VALID|DMAC_BTCTRL_BLOCKACT_NOACT|DMAC_BTCTRL_BEATSIZE_BYTE|DMAC_BTCTRL_SRCINC;
  desc->DSTADDR.reg=(uint32_t)&SERCOM4->SPI.DATA.reg; desc->DESCADDR.reg=0;
  ready=true;
}
static void wait(){
  if(!busy)return;
  DMAC->CHID.reg=CH;
  uint32_t guard=0;
  while(!(DMAC->CHINTFLAG.reg&DMAC_CHINTFLAG_TCMPL)){
    if((DMAC->CHINTFLAG.reg&DMAC_CHINTFLAG_TERR)||((++guard&255)==0&&micros()-t0>30000)){ // 40 fois la durée normale
      uint16_t left=wrb->BTCNT.reg; if(left>curLen||!left)left=curLen;
      DMAC->CHCTRLA.reg=0; dmaOk=false; busy=false;
      polled(curBuf+curLen-left,left);
      return;
    }
  }
  busy=false;
}
static void send(const uint16_t* buf,uint16_t pixels){
  wait();
  curBuf=(const uint8_t*)buf; curLen=pixels*2;
  if(!dmaOk||!ready){polled(curBuf,curLen);return;}
  desc->BTCNT.reg=curLen; desc->SRCADDR.reg=(uint32_t)curBuf+curLen;
  DMAC->CHID.reg=CH; DMAC->CHINTFLAG.reg=DMAC_CHINTFLAG_MASK;
  t0=micros(); busy=true;
  DMAC->CHCTRLA.reg=DMAC_CHCTRLA_ENABLE;
}
static void cmd(uint8_t c,const uint8_t* a,uint8_t n){
  PORT->Group[1].OUTCLR.reg=DC_BIT; polled(&c,1); drain();
  PORT->Group[1].OUTSET.reg=DC_BIT; if(n){polled(a,n);drain();}
}
static void open(){                                          // début d'image : 160 colonnes de 128 pixels
  SPI.beginTransaction(SPISettings(24000000,MSBFIRST,SPI_MODE0));
  // un octet peut rester dans le registre à décalage : vider avant de changer DC
  while(SERCOM4->SPI.INTFLAG.reg&SERCOM_SPI_INTFLAG_RXC)(void)SERCOM4->SPI.DATA.reg;
  PORT->Group[1].OUTCLR.reg=CS_BIT;
  static const uint8_t mad[1]={0x40},ca[4]={0,0,0,127},ra[4]={0,0,0,159}; // MX seul : colonne d'écran = 128 pixels consécutifs
  cmd(0x36,mad,1); cmd(0x2A,ca,4); cmd(0x2B,ra,4); cmd(0x2C,0,0);
}
static void close(){
  wait(); drain();
  static const uint8_t mad[1]={0x60}; cmd(0x36,mad,1);       // orientation attendue par la bibliothèque
  PORT->Group[1].OUTSET.reg=CS_BIT;
  SPI.endTransaction();
}
static void black(uint16_t* z){memset(z,0,2048);open();for(int i=0;i<20;i++)send(z,1024);close();}
// Initialisation du ST7735, même séquence que la bibliothèque.
static void init(uint16_t* tmp){
  PORT->Group[1].OUTSET.reg=CS_BIT; PORT->Group[1].DIRSET.reg=CS_BIT|DC_BIT;
  SPI.begin(); SPI.beginTransaction(SPISettings(12000000,MSBFIRST,SPI_MODE0));
  PORT->Group[1].OUTCLR.reg=CS_BIT;
  if(!PM->RCAUSE.bit.SYST){cmd(0x01,0,0);delay(150);cmd(0x11,0,0);delay(150);} // après une mise sous tension
  static const uint8_t T[]={
    0xB1,3,0x01,0x2C,0x2D, 0xB2,3,0x01,0x2C,0x2D, 0xB3,6,0x01,0x2C,0x2D,0x01,0x2C,0x2D, 0xB4,1,0x07,
    0xC0,3,0xA2,0x02,0x84, 0xC1,1,0xC5, 0xC2,2,0x0A,0x00, 0xC3,2,0x8A,0x2A, 0xC4,2,0x8A,0xEE, 0xC5,1,0x0E,
    0x20,0, 0x3A,1,0x05,
    0xE0,16,0x02,0x1c,0x07,0x12,0x37,0x32,0x29,0x2d,0x29,0x25,0x2B,0x39,0x00,0x01,0x03,0x10,
    0xE1,16,0x03,0x1d,0x07,0x06,0x2E,0x2C,0x29,0x2D,0x2E,0x2E,0x37,0x3F,0x00,0x00,0x02,0x10,
    0x13,0 };
  for(unsigned i=0;i<sizeof T;){uint8_t c=T[i],n=T[i+1];cmd(c,T+i+2,n);i+=2+n;}
  PORT->Group[1].OUTSET.reg=CS_BIT; SPI.endTransaction();
  black(tmp);
  SPI.beginTransaction(SPISettings(12000000,MSBFIRST,SPI_MODE0));
  PORT->Group[1].OUTCLR.reg=CS_BIT; cmd(0x29,0,0);           // allume la dalle une fois l'image noire en place
  PORT->Group[1].OUTSET.reg=CS_BIT; SPI.endTransaction();
}
}
extern "C"{ // points d'entrée utilisés par la bibliothèque (CUSTOM_TFT_FUNCTIONS)
void gamebuino_meta_tft_send_buffer(uint16_t* b,uint16_t n){Screen::send(b,n);}
void gamebuino_meat_tft_wait_for_desc_available(const uint32_t){Screen::wait();}
void gamebuino_meta_tft_wait_for_transfers_done(void){Screen::wait();Screen::drain();}
}
