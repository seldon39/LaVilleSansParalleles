# Licences

*English summary: the source code is under the MIT License. The artwork (textures, characters, title screen), the story and the music are all rights reserved. You may play and share the unmodified game for free. Third-party files keep their own licenses.*

## Code : MIT
Le code source est sous licence MIT (voir `LICENSE`) : moteur, géométrie, règles, outils, émulateur, page web.

## Dessins, récit et musiques : tous droits réservés
© 2026 seldon39. Ils ne sont pas couverts par la licence MIT, y compris sous leur forme compressée :
- textures, personnages et images de titre : les images de `carte SD/VILLE/*.BMP`, les données de `Ville/Data.h` et `Ville/Sprites.h`, et les dessins décrits dans `tools/art.py` et `tools/sprites.py` ;
- récit et messages : `Ville/Textes.h` ;
- musiques : les partitions de `Ville/Synth.h` et `web/page.html`.

Tu peux jouer au jeu et partager gratuitement le binaire et la page web, sans les modifier. Pour réutiliser ces éléments dans un autre projet, demande d'abord.

## Fichiers d'autres auteurs
| Fichiers | Auteur | Licence |
|---|---|---|
| `variant/` | Arduino LLC | LGPL 2.1 ou plus récente (`variant/LICENSE-LGPL-2.1.txt`) |
| Police 5x7 de `Ville/Police.h`, d'après `glcdfont.c` | Adafruit Industries | BSD (`tools/LICENSE-glcdfont.txt`) |
| Logo de l'image de titre, tracé en Limelight (police non incluse) | Sorkin Type Co | SIL Open Font License 1.1 |
| Bibliothèque Gamebuino META, liée dans `VILLE.BIN` (non incluse ici) | Gamebuino | LGPL 3.0 |
