B='/home/claude/assets/brut/';K=B+'opengameart-kenney-3d-art/';F=K+'food-kit/kenney_food-kit/Models/GLB format/';H=K+'holiday-kit/kenney_holiday-kit/Models/GLB format/'
N=K+'nature-kit/Nature Kit (2.1)/Models/GLTF format/';T=K+'toy-car-kit/kenney_toy-car-kit/Models/GLB format/';P=K+'cube-pets/kenney_cube-pets_1.0_0/Models/GLB format/';M=K+'mini-shop/**/GLB format/';D='/home/claude/assets/brut/opengameart-kenney-3d-art/furniture-kit/kenney_furniturePack/Models/';G=K+'graveyard-kit/**/GLB format/';V=K+'fantasy-town-kit/**/GLB format/';S=K+'survival-kit/**/GLB format/'
R=B+'KayKit-Restaurant-Bits-1.0/**/';Q=B+'KayKit-Furniture-Bits-1.0/**/';PH=B+'polyhaven-models-'
def ph(c,n):return PH+c+'/'+n+'/1k/*.gltf'
O={}
def a(n,f,t,ax,d):O[n]=(f,t,(ax,d))
# boulanger
for n,f,t,d in [('miche','loaf-round',90,.30),('pain','loaf',90,.30),('baguette','loaf-baguette',70,.52),('croissant','croissant',110,.17),('gateau','cake',120,.26),('cupcake','cupcake',90,.10),('tarte','pie',110,.26),('donut','donut-chocolate',110,.13),('anniv','cake-birthday',160,.26)]:a(n,F+f+'.glb',t,'l',d)
# primeur
for n,f,t,d in [('pomme','apple',60,.09),('orange','orange',50,.09),('poire','pear',60,.08),('citron','lemon',50,.08),('banane','banana',50,.2),('raisin','grapes',120,.14),('ananas','pineapple',110,.16),('pasteque','watermelon',90,.3),('citrouille','pumpkin',110,.3),('chou','cabbage',90,.2),('carotte','carrot',60,.2),('tomate','tomato',60,.09),('aubergine','eggplant',60,.2),('paprika','paprika',70,.1),('poireau','leek',60,.32),('fromage','cheese',60,.24),('miel','honey',90,.1),('vinr','wine-red',80,.09),('vinb','wine-white',80,.09),('conserve','can',60,.09),('bocalc','cookie',40,.09)]:a(n,F+f+'.glb',t,'l',d)
for n in ['crate_carrots','crate_tomatoes','crate_lettuce','crate_potatoes','crate_onions','crate_cheese','crate']:a(n,R+n+'.gltf',260,'l',.5)
for n in ['jar_A_medium','jar_B_medium','jar_C_medium','jar_D_medium']:a(n,R+n+'.gltf',90,'h',.2)
# café
for n,f,t,d in [('tasse','cup-coffee',90,.13),('verre','glass-wine',60,.08),('theiere','cup-tea',90,.13)]:a(n,F+f+'.glb',t,'l',d)
for n in ['table_round_A_small','table_round_B','chair_A','chair_B','chair_stool','menu']:a(n,R+n+'.gltf',240,'h',{'chair_A':.9,'chair_B':.9,'chair_stool':.6,'menu':.3}.get(n,.74))
a('chaiseB',ph('furniture','gallinera_chair'),320,'h',.86);a('tableB',ph('furniture','gallinera_table'),260,'h',.74);a('cafetiere',D+'kitchenCoffeeMachine.obj',160,'h',.42)
a('ardoiseT',ph('office-and-stationery','standing_chalkboard_01'),160,'h',1.0)
# caisse, chariots
for n,f,t,d in [('caisseE','cash-register',160,.4),('diable','hand-truck',200,.5),('mannequin','mannequin',200,.5)]:a(n,M+f+'.glb',t,'l',d)
# fleurs, pots
for c in ['purple','red','yellow']:
    for l in 'ABC':a('fl_'+c[0]+l,N+f'flower_{c}{l}.glb',120,'h',.4)
for n,f,t,d in [('pot_g','pot_large',90,.34),('pot_p','pot_small',60,.2),('buisson','plant_bush',150,.45),('fougere','plant_flatTall',90,.4)]:a(n,N+f+'.glb',t,'l',d)
for n,f in [('plante1','plantSmall1'),('plante2','plantSmall2'),('plante3','plantSmall3'),('plantepot','pottedPlant')]:a(n,D+f+'.obj',160,'h',.9 if n=='plantepot' else .34)
for i in (1,2,4):a(f'plantePH{i}',ph('nature-5',f'potted_plant_0{i}'),300,'h',.7)
a('vaseF',B+'opengameart-3d-art-23/vase-with-flowers/**/vase_and_plant.obj',260,'h',.5)
# jouets
for n,f,t,d in [('soldat','nutcracker',200,.17),('loco','train-locomotive',220,.32),('tender','train-tender',120,.2),('wagon','train-wagon',160,.3),('cadeau1','present-a-cube',90,.22),('cadeau2','present-b-rectangle',90,.3),('cadeau3','present-a-round',90,.22),('sapin','tree-decorated',260,.6),('luge','sled',160,.6),('renne','reindeer',200,.36),('couronne','wreath-decorated',200,.42),('lampion','lantern',140,.2),('guirlande','lights-colored',160,.6)]:a(n,H+f+'.glb',t,'l',d)
for n,f in [('voit1','vehicle-vintage-racer'),('voit2','vehicle-truck'),('voit3','vehicle-racer')]:a(n,T+f+'.glb',260,'l',.26)
for n in ['bunny','cat','dog','elephant','giraffe','lion']:a('pe_'+n,P+f'animal-{n}.glb',180,'h',.24)
a('ours',D+'bear.obj',160,'h',.34)
# rue
a('velo',B+'opengameart-3d-art/bike-0/bike/bike.obj',420,'h',1.02)
a('tonneau',S+'barrel.glb',140,'h',.8);a('tonneauPH',ph('containers-and-storage','wine_barrel_01'),220,'h',.85);a('panier',ph('containers-and-storage','wicker_basket_01'),160,'l',.45);a('poubelle',ph('containers-and-storage','metal_trash_can'),200,'h',.8);a('jardiniere',ph('containers-and-storage','planter_box_01'),120,'l',.9)
a('charrette',V+'cart.glb',260,'l',1.4);a('valise',ph('apparel-and-personal-items','vintage_suitcase'),200,'l',.6);a('banc',ph('furniture','painted_wooden_bench'),220,'l',1.5);a('grille',G+'lightpost-single.glb',220,'h',3)
a('caissebois',ph('containers-and-storage','wooden_crate_01'),160,'l',.6);a('caissebois2',ph('containers-and-storage','wooden_crate_02'),160,'l',.6);a('rat',ph('nature-5','street_rat'),200,'l',.3)
a('reverbere1',ph('lighting','street_lamp_01'),420,'h',4);a('reverbere2',ph('lighting','street_lamp_02'),420,'h',4);a('lamphuile',ph('lighting','vintage_oil_lamp'),200,'h',.36)
# intérieurs
for n,f,t,ax,d in [('radio','radio',160,'l',.44),('tele','televisionVintage',160,'l',.7),('lampeT','lampRoundTable',120,'h',.42),('livresK','books',60,'l',.3),('portemanteau','coatRackStanding',160,'h',1.7)]:a(n,D+f+'.obj',t,ax,d)
a('buste',ph('decor-and-art','marble_bust_01'),300,'h',.5);a('vase1',ph('decor-and-art','ceramic_vase_01'),120,'h',.36);a('vase2',ph('decor-and-art','ceramic_vase_02'),120,'h',.3);a('laiton',ph('decor-and-art','brass_vase_01'),140,'h',.34);a('the',ph('food-and-kitchen','tea_set_01'),340,'l',.45)
a('bascule',ph('furniture','Rockingchair_01'),380,'h',1.05);a('comtoise',ph('electronics-and-appliances','vintage_grandfather_clock_01'),420,'h',2.0);a('telTable',B+'opengameart-3d-art-15/red-table-phone/**/*.fbx',200,'l',.24);a('radioB',B+'opengameart-3d-art-27/radio/radio/radio/radio.obj',160,'l',.4);a('radioC',B+'opengameart-3d-art-10/radio-0/radio_0/radio.obj',160,'l',.4)
a('tele2',ph('electronics-and-appliances','Television_01'),260,'l',.55)

# --- le tri : ce que le jeu garde, avec assez de triangles pour rester propre
T_={'pomme':26,'orange':22,'poire':26,'citron':22,'tomate':24,'banane':26,'paprika':34,'aubergine':30,'carotte':30,'chou':60,'raisin':70,'chair_B':430,'loco':420,'tender':200,'wagon':330,'soldat':420,'cadeau1':240,'cadeau2':240,'voit1':420,'crate':132,'radio':432,'renne':330,'table_round_A_small':312,'livresK':62,'anniv':200,'gateau':160}
for c in 'pry':
    for l in 'ABC':T_['fl_'+c+l]=46
GARDE='miche pain baguette croissant gateau cupcake tarte donut anniv pomme orange poire citron banane raisin ananas citrouille chou carotte tomate aubergine paprika poireau miel vinr vinb jar_A_medium jar_B_medium jar_C_medium jar_D_medium crate tasse table_round_A_small chair_B cafetiere ardoiseT fl_pA fl_pB fl_pC fl_rA fl_rB fl_rC fl_yA fl_yB fl_yC pot_p plante1 plante2 plante3 plantepot soldat loco tender wagon cadeau1 cadeau2 voit1 renne luge lampeT portemanteau vase1 vase2 buste comtoise radioB tele2'.split()
VERT=set('chou ananas carotte tomate aubergine paprika poireau poire pomme plante1 plante2 plante3 plantepot'.split())|{n for n in O if n.startswith('fl_')}
GARDE=[n for n in GARDE if n not in 'radioB tele2 vase2 buste voit1 renne luge cafetiere portemanteau'.split()]
O={n:(O[n][0],T_.get(n,O[n][1]),O[n][2]) for n in GARDE}
