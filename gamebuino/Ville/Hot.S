// Boucles du sol, en assembleur Thumb (Cortex-M0+), exécutées depuis la RAM. Même calcul que les versions C++ de Moteur.h.
#if defined(__arm__)
    .syntax unified
    .cpu cortex-m0plus
    .thumb
    .section .data.hotasm,"awx",%progbits
    .align 2
// r0 : pixel, r1 : rangées {échelle, palette}, r2 : table DZ moins r0, r3 : {px, cx, py, cy, texture, fin, somme des adresses sol+plafond}
.macro ENTREE
    push {r4-r7,lr}
    mov r4,r8
    mov r5,r9
    mov r6,r10
    mov r7,r11
    push {r4-r7}
    sub sp,#4
    ldr r4,[r3,#0]
    mov r8,r4
    ldr r4,[r3,#4]
    mov r9,r4
    ldr r4,[r3,#8]
    mov r10,r4
    ldr r4,[r3,#12]
    mov r11,r4
    ldr r4,[r3,#16]
    mov r12,r4
    ldr r4,[r3,#24]
    str r4,[sp]
    ldr r4,[r3,#20]
    mov lr,r4
.endm
.macro SORTIE
    add sp,#4
    pop {r4-r7}
    mov r8,r4
    mov r9,r5
    mov r10,r6
    mov r11,r7
    pop {r4-r7,pc}
.endm
.macro POINT                    // r3, r4 : coordonnées repliées 0..255 ; r6 : palette de la rangée
    ldrh r7,[r0,r2]
    mov r3,r8
    muls r3,r7
    asrs r3,r3,#10
    add r3,r9
    mov r4,r10
    muls r4,r7
    asrs r4,r4,#10
    add r4,r11
    ldmia r1!,{r5,r6}
    muls r3,r5
    muls r4,r5
    asrs r5,r3,#31
    eors r3,r5
    lsrs r3,r3,#23
    asrs r5,r4,#31
    eors r4,r5
    lsrs r4,r4,#23
.endm
.macro COIN r                   // la texture n'a que 102 rangées
    cmp \r,#101
    bls 9f
    movs \r,#101
9:
.endm
.macro FIN boucle
    adds r0,r0,#2
    cmp r0,lr
    bne \boucle
    SORTIE
.endm
    .global planVille
    .thumb_func
planVille:
    ENTREE
1:  POINT
    cmp r3,r4
    bcc 2f
    COIN r4
    lsls r4,r4,#8
    orrs r4,r3
3:  add r4,r12
    ldrb r4,[r4]
    lsls r4,r4,#1
    ldrh r4,[r6,r4]
    strh r4,[r0]
    FIN 1b
2:  COIN r3
    lsls r3,r3,#8
    orrs r4,r3
    b 3b
    .global planDouble          // couloirs : moquette et plafond d'un même calcul
    .thumb_func
planDouble:
    ENTREE
1:  POINT
    cmp r3,r4
    bcc 2f
    COIN r4
    lsls r4,r4,#8
    orrs r4,r3
3:  add r4,r12
    ldrb r4,[r4]
    lsls r5,r4,#28
    lsrs r5,r5,#27
    ldrh r5,[r6,r5]
    strh r5,[r0]
    lsrs r4,r4,#4
    adds r4,#16
    lsls r4,r4,#1
    ldrh r4,[r6,r4]
    ldr r3,[sp]
    subs r3,r3,r0
    strh r4,[r3]
    FIN 1b
2:  COIN r3
    lsls r3,r3,#8
    orrs r4,r3
    b 3b
    .global planMoquette
    .thumb_func
planMoquette:
    ENTREE
1:  POINT
    cmp r3,r4
    bcc 2f
    COIN r4
    lsls r4,r4,#8
    orrs r4,r3
3:  add r4,r12
    ldrb r4,[r4]
    lsls r4,r4,#28
    lsrs r4,r4,#27
    ldrh r4,[r6,r4]
    strh r4,[r0]
    FIN 1b
2:  COIN r3
    lsls r3,r3,#8
    orrs r4,r3
    b 3b
    .global planEnvers          // l'envers : numérateurs {pas, départ} avancés par additions, r1 : palettes des rangées, r2 : table F moins r0
    .thumb_func
planEnvers:
    ENTREE
1:  ldrh r7,[r0,r2]
    mov r3,r9
    add r9,r8
    muls r3,r7
    mov r4,r11
    add r11,r10
    muls r4,r7
    ldmia r1!,{r6}
    asrs r5,r3,#31
    eors r3,r5
    lsrs r3,r3,#23
    asrs r5,r4,#31
    eors r4,r5
    lsrs r4,r4,#23
    cmp r3,r4
    bcc 2f
    COIN r4
    lsls r4,r4,#8
    orrs r4,r3
3:  add r4,r12
    ldrb r4,[r4]
    lsls r4,r4,#1
    ldrh r4,[r6,r4]
    strh r4,[r0]
    FIN 1b
2:  COIN r3
    lsls r3,r3,#8
    orrs r4,r3
    b 3b
    .global tuile               // r0 : pixel, r1 : texels, r2 : position Q16, r3 : pas ; pile : nombre, palette
    .thumb_func
tuile:
    push {r4-r7}
    ldr r4,[sp,#16]
    ldr r5,[sp,#20]
    lsls r4,r4,#1
    beq 9f
    adds r4,r4,r0
1:  lsrs r6,r2,#16
    ldrb r6,[r1,r6]
    lsls r6,r6,#1
    ldrh r6,[r5,r6]
    strh r6,[r0]
    adds r2,r2,r3
    adds r0,r0,#2
    cmp r0,r4
    bne 1b
9:  pop {r4-r7}
    bx lr
    .end
#endif
