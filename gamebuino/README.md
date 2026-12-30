# LA VILLE SANS PARALLÈLES — jeu pour Gamebuino META

Version 1.16, décembre 2026. Par seldon39, avec Claude. Code, dessins, textes et musique : Claude ; idées, direction et essais : seldon39.

*English: the whole game is available in English. Pick “English” on the last line of the title menu; the choice is saved.*

## Nouveau dans la version 1.16
- Les réverbères vacillent autour de l'homme : ceux de son carrefour et des carrefours voisins. On peut le deviner avant de le voir.
- Événements rares : plus de téléphone. À la place, il arrive qu'une horloge publique fasse tic-tac quand on s'en approche. Une seule à la fois, et ses aiguilles ne bougent pas.
- La première nuit change un peu pour qui s'est porté volontaire. C'est gardé dans la sauvegarde.

## Nouveau dans la version 1.15
- Des horloges publiques dans toute la ville, comme dans la version navigateur : un carrefour sur dix environ, jamais deux voisins. On les contourne, on les voit de loin (à deux carrefours), et la carte montre les plus proches. Elles sont toujours aux mêmes endroits : elles servent de repères.

## Nouveau dans la version 1.14
Ce qui pouvait venir de la version navigateur :
- Nouvelle fin. Au bout de l'envers, on lit une lettre, puis il faut rouvrir le plan en appuyant vite sur A, avant que le facteur à l'encre rouge arrive. À la dernière page, se porter volontaire fait tout recommencer.
- La porte jaune (nuits 5 et 8) change de rue toutes les trente secondes, sauf si l'on est près d'elle.
- Des événements rares, environ un toutes les deux livraisons : le téléphone d'un appartement, ou un chat qui n'est plus là quand on rouvre les yeux. Jamais quand on est poursuivi.
- Le chat miaule pour de bon.
- Textes relus : le jeu vouvoie, la ville s'appelle Quintiaville, et les lettres n'annoncent plus la suite.
- Restent propres au navigateur, faute de place : le métro, Triaville, les autres mondes de l'exploration, les leçons et les défis.

## Nouveau dans la version 1.13
- L'horloge publique est indiquée sur la carte de la ville et sur celle de l'envers.
- Corrigé : dans l'envers, le facteur à l'encre rouge restait à tourner autour de l'horloge (défaut de la 1.12).
- Nouvelle image de titre pour le menu de la console.

## Nouveau dans la version 1.12
- Chaque monde a sa propre courbure, de plus en plus étrange. La ville garde un rayon de 28 m. Les couloirs passent à 10 m : étroits et hauts, avec un croisement tous les 10,6 m, et le Destinataire y paraît presque trois fois plus grand. L'envers passe à 15 m : le tour du monde ne fait plus que 94 m, et la rue d'en face grimpe presque comme un mur.
- Les distances affichées suivent l'échelle de chaque monde.

## Nouveau dans la version 1.11
- Lever ou baisser les yeux : garde Menu (ou Accueil) appuyé et pousse vers le haut ou le bas. Gauche et droite tournent toujours. Le regard revient seul à l'horizon quand on relâche. Un appui court ouvre la pause, comme avant.
- Dans la pause, le bouton Menu reprend enfin la partie (il rouvrait aussitôt la pause).

## Nouveau dans la version 1.10
- « Promenade » : avant d'entrer dans un monde, deux courtes pages expliquent sa géométrie sans mathématiques, avec un dessin (un pâté de maisons ordinaire a 4 coins ; ici, 5 ou 3). B revient en arrière. L'aventure, elle, n'explique toujours rien.
- Audit complet du code. Défauts corrigés :
  - changer de langue pendant la pause effaçait l'adresse de la lettre à livrer ; elle est maintenant traduite ;
  - recevoir une nouvelle lettre juste après un carrefour pouvait donner un faux nom de rue ;
  - un pas pouvait couper la seconde note de la clochette des carrefours ;
  - la force d'un bruitage pouvait être celle du bruitage précédent.
- Le globe se dessine 10 % plus vite.

## Nouveau dans la version 1.9
- L'envers de la ville a un sol vraiment droit : une grande sphère. La rue passe l'horizon, remonte, et le quartier du point opposé pend au-dessus de ta tête, avec ses passages piétons, ses façades et ses toits. Les marques au sol rapetissent jusqu'à un carrefour de distance, puis grandissent de nouveau. Il n'y a plus de ciel.
- Tout ce qui est loin se tient debout sur cette rue qui remonte : l'horloge, les réverbères, l'homme du début de la nuit 11.

## Nouveau dans la version 1.8.1
- Dans l'envers, la base de l'horloge est cachée par le sol dès qu'elle est à plus d'un carrefour, au lieu de se dessiner par-dessus la rue comme si elle était à côté.
- Près du point opposé, l'horloge s'efface dans la brume au lieu de devenir immense puis de sauter derrière le joueur.

## Nouveau dans la version 1.8
- Une horloge publique se dresse au milieu du rond, au carrefour de la Poste, dans la ville et dans l'envers. C'est un vrai volume, calculé rayon par rayon, avec quatre cadrans arrêtés à dix heures dix : ils tournent quand on tourne autour. On la contourne comme un rond-point. Dans l'envers, elle rapetisse jusqu'au quart de tour, puis grandit de nouveau.

## Nouveau dans la version 1.7
- « Promenade », au menu principal : les trois mondes (la ville, les couloirs, l'envers de la ville) sans ennemi ni mission, ouverts dès le début. B y montre la carte, couloirs compris : les murs y sont tracés en noir, les passages mous en brun.
- La nuit 11 commence dans la ville normale, avec un plan en six carrés. On le plie, ses bords se touchent, et la ville se referme en boule.
- Une carte pour l'envers : un globe vu de dessus, avec l'autre face en transparence. Ce qui est de l'autre côté s'affiche au bord, dans sa direction.
- Le facteur de la nuit 11 a une raison d'être là : c'est toi, avec vingt ans de plus. Sur une sphère, au bout de la rue droite, on trouve son propre dos ; ici, le temps se referme aussi, et le vieux facteur ramené à la nuit 9, c'était déjà toi.
- Textes : « l'homme » au lieu de « l'homme au chapeau ».

## Nouveau dans la version 1.6
- Les nuits 9 et 10 n'en font plus qu'une : tu suis le chat jusqu'à la porte jaune, tu entres, tu retrouves le vieux facteur et tu le ramènes. Le jeu compte donc onze nuits. (Les notes des versions précédentes, plus bas, gardent l'ancienne numérotation.)
- Dans les couloirs, être rattrapé coûte plus cher : tu perds toutes les lettres trouvées (nuit 8), ou le vieux facteur, qui se retrouve ailleurs (nuit 9). En contrepartie, le Destinataire met plus longtemps à revenir à chaque capture.
- Une ancienne `PARTIE.SAV` est convertie toute seule. Si tu en étais à l'ancienne nuit 10, tu reprends à la nouvelle nuit 9.

## Nouveau dans la version 1.5.1
- Nuit 9 : le chat ne s'arrête plus au carrefour, il va s'asseoir à côté de la porte jaune. Un message le dit, et une petite porte jaune te guide à l'écran et sur la carte (aussi aux nuits 5, 8 et 10).
- S'il t'attend parce que tu es trop loin, le jeu le dit. Il est aussi sur la carte.

## Nouveau dans la version 1.5
- Plus de marques à la craie, ni les tiennes (A) ni celles du vieux facteur : dans les couloirs, B suffit. Le jeu le signale dès la première visite, à la nuit 5.
- Dans les couloirs, B donne toujours la direction et la distance. La distance est celle du trajet par les couloirs : elle baisse tant qu'on suit la flèche.
- Sur la carte, la nuit 7 montre tous les réverbères à rallumer, avec leur symbole au lieu de la lettre.

## Nouveau dans la version 1.4
- Dans les couloirs, B (reste appuyé) donne un indice : la direction et la distance de la prochaine lettre, du vieux facteur (sa casquette) ou de la porte verte. La flèche mène au prochain passage ouvert, pas à travers les murs.
- Si tu ne t'en sers pas, le jeu le rappelle au bout de 16 secondes, puis chaque minute.

## Nouveau dans la version 1.3.1
- Nuit 7 : un petit réverbère remplace la lettre, en haut de l'écran et sur les lampes à rallumer. Le chat est cerclé de clair.
- Menu principal et générique : la promenade suit exactement l'axe de la rue, une géodésique. Elle ne finit plus contre une façade.
- « Une porte jaune, qui n'est sur aucun plan » n'est plus coupé.
- Lumières de la console : un éclat rouge à chacun de ses pas, du côté où il est, plus fort de près. Éteintes entre deux pas et quand il s'arrête.

## Nouveau dans la version 1.3
- Une douzième nuit, « L'envers de la ville » : la ville devient une sphère, avec trois coins par pâté au lieu de cinq et six carrefours en tout. Une rue droite ramène à son point de départ, et ce qui est très loin redevient grand.
- Elle se joue en cyanotype (le bleu des plans d'architecte), avec les personnages à l'encre rouge et la mélodie de la ville en miroir.
- Textes relus dans les deux langues : consignes plus claires, récit plus mystérieux. Un conseil faux a été corrigé (nuit 1, quand on se trompe de rue).
- Une ancienne partie `PARTIE.SAV` reste valable : si la nuit 11 est finie, « Jouer » mène à la nuit 12.

## Nouveau dans la version 1.2
- Dans les couloirs, certains murs au papier taché se traversent : avance droit dessus. Le Destinataire, lui, ne peut pas passer.
- Dans les couloirs, il ne te repère plus qu'à 35 m environ (contre 78), et son visage luit au loin. En ville, rien ne change.

## Nouveau dans la version 1.1
- Plus de mur invisible : le bout des couloirs est fermé par un mur et une porte, le bout de la ville par une palissade. Les culs-de-sac, dessinés de travers, se confondaient avec la brume.
- Les couloirs sont plus petits (5 à 7 carrefours depuis l'entrée).
- Une lanterne rouge brûle toujours au-dessus de la porte de la Poste ; c'est elle qui s'affiche en haut de l'écran quand il faut rentrer.
- Quelqu'un invite à entrer dans les couloirs : le vieux facteur (nuits 5 et 8), son chat (nuit 10).

## Installer
1. Copie le dossier `VILLE` (il est dans `carte SD/`) à la racine de la carte microSD.
2. Allume la console et choisis VILLE dans le menu.

Pour jouer dans un navigateur, ouvre `index.html`.

La partie est sauvegardée dans `VILLE/PARTIE.SAV`. Sans carte, le jeu tourne quand même, sans sauvegarde.

## Jouer
| Bouton | Action |
|---|---|
| Croix | marcher, reculer, tourner |
| A | agir (livrer, ouvrir, ramasser...) ; reste appuyé en marchant pour courir |
| B (reste appuyé) | la carte, en ville et à la nuit 11 ; partout en promenade |
| B (reste appuyé), dans les couloirs | un indice : où aller |
| MENU (appui court) | pause, son, lumières, langue, écran titre |
| MENU ou HOME maintenu + haut / bas | lever / baisser les yeux |
| HOME (appui court) | pause ; depuis la pause ou le titre, retour au menu de la console |

Quand le Destinataire approche, les lumières de la console clignotent en rouge au rythme de ses pas, du côté où il se trouve. Il voit loin en ligne droite et entend courir.

## Les onze nuits
1 Cinq coins, 2 Première tournée, 3 Sans boussole, 4 Quelqu'un marche, 5 La porte jaune, 6 Courrier express, 7 Panne de lumière, 8 Le courrier perdu, 9 Le chat noir, 10 La dernière lettre, 11 L'envers de la ville. Après la nuit 10 s'ouvrent aussi les « Tournées sans fin ».

## La géométrie
La ville est le pavage {4,5} du plan hyperbolique : des carrefours carrés, cinq autour de chaque pâté de maisons. Un carrefour est désigné par son chemin depuis la Poste, dans un arbre : la ville est infinie et rien n'est stocké. La vue est exacte : le long d'un mur, l'inverse de la profondeur est une fonction affine de l'abscisse à l'écran, et les tailles décroissent comme 1/sinh(distance). La carte est le disque de Poincaré centré sur le joueur.

La nuit 11 se passe sur la sphère, pavée comme un cube gonflé : {4,3}, trois carrefours autour de chaque pâté. Le plan plié au début de la nuit 11 est un vrai patron de cube. Les tailles y varient comme 1/sin(distance) : elles diminuent jusqu'au quart de tour, puis augmentent jusqu'au point opposé. La même loi vaut pour les façades, les réverbères et les passants (écart moyen mesuré : moins de 0,3 %, `tools/tailles.cpp`).
- Dans l'envers, le sol est lui-même une grande sphère : un point du sol à la distance d se voit à une hauteur proportionnelle à cos(d)/sin(d) sous l'horizon, donc au-dessus dès que d dépasse le quart de tour. Chaque colonne de l'écran traverse au plus quatre pâtés de maisons, peints du plus proche au plus lointain sans jamais repeindre un pixel. Comparé à un calcul indépendant en double précision (`tools/inception.cpp`) : 562 746 sommets d'immeubles, 99,98 % à un pixel près au plus ; les autres sont des arêtes de coin.

## Mesures (binaire livré, sur émulateur)
| | Valeur | Limite demandée |
|---|---|---|
| Flash | 232 792 octets, 94,7 % | 95 % |
| RAM, pile comprise | environ 25 500 octets, 78 % | 85 % |
| Vitesse | 25 images/s dans les couloirs et la ville éteinte, 20 à 23 dans la ville éclairée, 12 sur les cartes, environ 22 à la nuit 11 | |

Le jeu avance toujours de 25 pas par seconde, même quand l'image ralentit.

## Ce qui a été vérifié
- Sur PC, un robot a joué les onze nuits et le mode libre avec 150 tirages différents (1 800 parties, version 1.16) : toutes finies.
- La porte jaune qui change de rue : 40 parties où le facteur flâne plus d'une minute avant d'y aller, toutes finies.
- La fin : à cinq, ou même trois appuis par seconde, le plan se rouvre à temps ; à deux, on se fait prendre, et on recommence aussitôt.
- La nouvelle fin a été jouée de bout en bout sur l'émulateur, avec le vrai programme de la console. Rien n'a encore été essayé sur une vraie console.
- Dans 80 parties, le joueur est pris exprès dans les couloirs : il perd tout, retrouve tout et finit la nuit.
- Les 378 passages mous des trois labyrinthes, essayés dans les deux sens : le joueur passe toujours, le Destinataire jamais.
- Le chat : 600 parties avec des joueurs simulés qui traînent, s'éloignent ou courent ; toutes finies, le chat jamais bloqué.
- Un marcheur qui ne suit que l'indice, sans ennemi, a trouvé la sortie 300 fois sur 300.
- Un marcheur qui s'éloigne exprès, 72 essais : aucune limite invisible. Les passages barrés testés sont tous dessinés.
- Avec 2 tirages sous détecteurs d'erreurs mémoire, et 6 000 images d'appuis au hasard à la nuit 11 : aucune erreur.
- Trois tournants à droite, ou quatre carrefours tout droit, ramènent au départ depuis chacun des six carrefours de la sphère : vérifié en calcul exact.
- Le reste de la ville est dessiné comme en 1.2, à moins d'un pixel sur dix mille près, et à la même vitesse.
- Console (émulée) et PC donnent les mêmes images au pixel près, sur environ 1 670 images de la version 1.3 (dont 870 dans l'envers de la ville).
- Pannes simulées : carte SD absente ; DMA de l'écran muet (le jeu ralentit à environ 14 images/s au lieu de rester bloqué).
- Tous les textes tiennent à l'écran dans les deux langues.

**Le jeu n'a pas encore été essayé sur une vraie console**, seulement sur l'émulateur écrit pour ces projets. La difficulté n'a été réglée qu'avec un robot, et le son n'a été contrôlé que par la mesure.

## Code source
- `Ville/` : le jeu. `Pavage.h`, `Plan.h` (géométrie), `Moteur.h` et `Hot.S` (vue), `Carte.h`, `Jeu.h` (règles), `Synth.h` (son), `Textes.h`.
- `tools/` : textures, personnages, robot joueur, comparaisons. `emu/` : émulateur. `web/` : version navigateur. `variant/`, `build.py` : compilation sans l'IDE Arduino.

## Compiler
- Console : `GB_DEPS=<dossier> python3 build.py` (le dossier attendu est décrit en tête de `build.py`). Le résultat est `out/arm_Ville/VILLE.BIN`.
- Navigateur : `bash web/build.sh`, avec clang. Le résultat est `web/index.html`.
- Tables et dessins (facultatif, les fichiers produits sont déjà là) : `python3 tools/envers.py`, puis `python3 tools/art.py` et `python3 tools/sprites.py`, depuis ce dossier.
- Robot joueur, avec g++ : `bash tools/serie.sh 1 20` après avoir créé le dossier `out`.

## Crédits
Bibliothèque Gamebuino META (LGPL) ; police 5x7 d'Adafruit GFX (BSD) ; logo en Limelight (OFL).

## Licence
Code sous licence MIT ; dessins, récit et musiques réservés. Détails dans [LICENCES.md](LICENCES.md).
