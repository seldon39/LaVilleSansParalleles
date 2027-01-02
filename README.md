# La Ville sans parallèles

*The City Without Parallels — in English and French.*

![Écran titre](images/titre.png)

Un jeu à la première personne dans des villes où la géométrie n'est plus celle de l'école. Vous êtes facteur, la nuit. Tournez quatre fois à droite : vous n'êtes pas revenu au départ. Et quelqu'un d'autre marche dans ces rues, avec une enveloppe à la place du visage. Il attend une lettre.

**Jouer dans un navigateur : <https://seldon39.github.io/LaVilleSansParalleles/>**
Ou télécharger [`index.html`](index.html) et l'ouvrir : tout tient dans ce seul fichier, sans connexion.

**Un jeu de seldon39 et Claude.** Idées, direction et essais : seldon39. Code, dessins, textes et sons : Claude (IA d'Anthropic). Décembre 2026.

*English: you are a night postman in cities where geometry is not the one you learned at school. Play in the browser with the link above, or download `index.html` and open it. Pick “English” on the title screen.*

## Deux versions
| | Dossier | Contenu |
|---|---|---|
| **Navigateur** | [`index.html`](index.html), sources dans [`navigateur/`](navigateur) | 16 livraisons, des tournées sans fin, des défis à envoyer par lien et un mode exploration avec un petit cours de géométrie en dix leçons |
| **Gamebuino META** | [`gamebuino/`](gamebuino) | la version d'origine (1.13), pour la console : 11 nuits. Le dossier à copier sur la carte microSD est dans `gamebuino/carte SD/` |

## Version navigateur
| Action | Clavier et souris | Manette |
|---|---|---|
| Marcher, regarder | WASD ou ZQSD selon le clavier, souris | sticks |
| Courir | Maj | clic du stick gauche |
| Agir | E ou Espace | A ou X |
| Carte | M ou B | Y |
| Sur la carte : la déplacer | glisser, avec la main (ou 6) ou n'importe quel outil ; ou les touches pour marcher | stick gauche |
| Sur la carte : la tourner | ← et →, ou glisser avec le clic droit | stick droit |
| Sur la carte : tracer un itinéraire, de point en point | clic | A : le crayon est au centre |
| Sur la carte : choisir un repère | molette, 1 à 5, ou les icônes | croix directionnelle |
| Sur la carte : poser le repère | clic ; un clic droit repose l'outil et reprend la main | A |
| Sur la carte : effacer un point ou un repère | clic dessus, avec ou sans la gomme | A, dessus |
| Sur la carte : tout effacer | appui long sur la gomme, ou sur 5 | la gomme, puis A maintenu |
| Sur la carte : recentrer, ranger | C, M | presser un stick, B |
| Menu | Tab | Menu |

Ouvrir la carte arrête le jeu, sauf les comptes à rebours : on y trace son itinéraire, qui se retrouve au sol, et l'on pose ses repères, visibles de la rue ; recommencer au même endroit enlève. Quand la rue cherchée n'est pas écrite sur la carte, un halo bleu, au bord, dit de quel côté la déplacer ; il s'éteint quand le nom apparaît.

Les commandes se changent dans les réglages. Le jeu marche aussi au doigt, sur téléphone : carte ouverte, on touche les rues l'une après l'autre pour tracer son itinéraire, on glisse pour déplacer le plan, et on le fait tourner avec deux doigts. Un court didacticiel montre tout cela à la troisième livraison, quand la carte sert vraiment. Un casque aide : on entend de quel côté viennent les pas.

| | |
|---|---|
| ![Sortie 5](images/sortie5.png) | ![Sortie 3](images/sortie3.png) |

### La géométrie
Un même moteur dessine les trois géométries de courbure constante : plane, hyperbolique, sphérique.

| Sortie | Pavage | |
|---|---|---|
| Sortie 4 | {4,4}, plan | 4 coins par pâté de maisons |
| Sortie 5 | {4,5}, hyperbolique | 5 coins par pâté, là où est la Poste |
| Sortie 3 | {8,3}, hyperbolique | 3 coins par pâté, 8 rues par carrefour |
| Sortie 6 | {4,6}, hyperbolique | 6 coins par pâté |
| Sortie 7 | {3,7}, hyperbolique | 7 coins par pâté, 3 rues par carrefour |

Il n'y a qu'une ville, « la Ville » : c'est le métro qui la fait changer de géométrie. Le numéro d'une sortie est le nombre de côtés des pâtés de maisons qu'on y trouve. C'est aussi le nombre de couloirs à franchir pour y arriver. Quand deux sorties ont le même numéro, le mode exploration les distingue par un surnom : sortie 3, le Globe ; sortie 5, le Ballon ; sortie 6, la Ruche…

Ici, {p,q} veut dire p rues par carrefour et q coins par pâté. Le mode « Explorer la géométrie » propose une vingtaine de lieux, des leçons avec formules, des instruments de mesure et des exercices.

![Mode exploration](images/exploration.png)

### Compiler
```
cd navigateur
npm install
npm run build     # produit out/index.html, à copier à la racine
npm test          # géométrie, formules du cours, textes, robot joueur
```
`src/` contient le jeu, `page.html` la page, `art/` les personnages. `node test/page.js test/aventure.js` fait jouer l'aventure dans la vraie page (il faut Google Chrome).

## Licence
Code sous licence MIT ; dessins, histoire, textes et musiques réservés. Détails dans [LICENCES.md](LICENCES.md).
