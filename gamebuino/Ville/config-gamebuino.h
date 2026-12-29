// Réglages de la bibliothèque Gamebuino META pour VILLE.
#define FOLDER_NAME "VILLE"
// Le jeu dessine lui-même en 160x128 : la bibliothèque n'alloue aucune image.
#define DISPLAY_CONSTRUCTOR Image(0, 0, ColorMode::rgb565)
#define CUSTOM_TFT_FUNCTIONS 1
// Le son est produit par le synthétiseur du jeu (Synth.h).
#define SOUND_CHANNELS 0
#define SOUND_ENABLE_FX 0
#define SOUND_BUFFERSIZE 4
#define SOUND_FX_BUFFERSIZE 4
#define AUTOSHOW_TITLESCREEN 0
#define AUTOSHOW_STARTSCREEN 0
#define GUI_ENABLE_POPUP 0
#define SAVEBLOCK_NUM 4
#define SAVECONF_DEFAULT_BLOBSIZE 64
#define USE_PRINTF 0
// Pas d'objet « gb » : le jeu n'utilise que les briques nécessaires (boutons, SD, lumières).
#define AUTOCREATE_OBJECT 0
// Le yield() de la bibliothèque rappelle toute sa boucle de jeu ; on lui donne un autre nom pour
// que l'éditeur de liens écarte ce code inutilisé.
#ifndef VILLE_SKETCH
#ifdef __cplusplus
extern "C" void ville_lib_yield(void);
#endif
#define yield ville_lib_yield
#endif
