# La Ville sans parallèles

*The City Without Parallels — playable in English and French.*

![Title screen](images/titre.png)

A first-person game set in a city where geometry is not the one you learned at school. You are a postman, at night. Turn right four times: you are not back where you started. And someone else is walking these streets, with an envelope where his face should be. He is waiting for a letter.

**Play in your browser: <https://seldon39.github.io/LaVilleSansParalleles/>** (pick “English” on the title screen)
Or download [`index.html`](index.html) and open it: the whole game is in that single file, and it works offline.

**A game by seldon39 and Claude.** Ideas, direction and playtesting: seldon39. Code, artwork, writing and sound: Claude (Anthropic's AI). December 2026.

*En français : le jeu est entièrement jouable en français, langue à choisir sur l'écran titre.*

## Two versions
| | Folder | Contents |
|---|---|---|
| **Browser** | [`index.html`](index.html), sources in [`navigateur/`](navigateur) | 16 deliveries, endless rounds, challenges to send as a link, and an exploration mode with a short geometry course in ten lessons |
| **Gamebuino META** | [`gamebuino/`](gamebuino) | the original version (1.13), for the handheld console: 11 nights. The folder to copy to the microSD card is in `gamebuino/carte SD/` |

## Browser version
| Action | Keyboard and mouse | Gamepad |
|---|---|---|
| Walk, look around | WASD or ZQSD depending on the keyboard, mouse | sticks |
| Run | Shift | press the left stick |
| Act | E or Space | A or X |
| Map | M or B | Y |
| On the map: move it | drag, with the hand (or 6) or any other tool; or the walking keys | left stick |
| On the map: rotate it | ← and →, or drag with the right button | right stick |
| On the map: plot a route, point by point | click | A: the pencil is at the center |
| On the map: choose a marker | mouse wheel, 1 to 5, or the icons | D-pad |
| On the map: place the marker | click; a right click puts the tool down and goes back to the hand | A |
| On the map: erase a point or a marker | click on it, with or without the eraser | A, on it |
| On the map: erase everything | long press on the eraser, or on 5 | the eraser, then hold A |
| On the map: recenter, put away | C, M | press a stick, B |
| Menu | Tab | Menu |

Opening the map pauses the game, except for countdowns. You plot your route on it, and the route then shows on the ground; you also place markers that can be seen from the street. Doing the same thing again in the same place removes them. When the street you are looking for is not written on the map, a blue halo at the edge shows which way to move it; the halo goes out when the name appears.

Controls can be changed in the settings. The game also works by touch, on a phone: with the map open, tap the streets one after the other to plot your route, drag to move the map, and rotate it with two fingers. A short tutorial shows all this at the third delivery, when the map really becomes useful. Headphones help: you can hear which side the footsteps are coming from.

| | |
|---|---|
| ![Exit 5](images/sortie5.png) | ![Exit 3](images/sortie3.png) |

### The geometry
A single engine draws the three geometries of constant curvature: flat, hyperbolic and spherical.

| Exit | Tiling | |
|---|---|---|
| Exit 4 | {4,4}, flat | 4 corners per block |
| Exit 5 | {4,5}, hyperbolic | 5 corners per block, where the Post Office is |
| Exit 3 | {8,3}, hyperbolic | 3 corners per block, 8 streets per crossing |
| Exit 6 | {4,6}, hyperbolic | 6 corners per block |
| Exit 7 | {3,7}, hyperbolic | 7 corners per block, 3 streets per crossing |

There is only one city, “the City”: it is the metro that changes its geometry. The number of an exit is the number of sides of the blocks you find there. It is also the number of corridors to get through to reach it. When two exits have the same number, the exploration mode tells them apart with a nickname: exit 3, the Globe; exit 5, the Ball; exit 6, the Hive…

Here, {p,q} means p streets per crossing and q corners per block. The “Explore the geometry” mode offers about twenty places, lessons with formulas, measuring instruments and exercises.

![Exploration mode](images/exploration.png)

### Building
```
cd navigateur
npm install
npm run build     # produces out/index.html, to be copied to the root
npm test          # geometry, course formulas, texts, robot player
```
`src/` contains the game, `page.html` the page, `art/` the characters. `node test/page.js test/aventure.js` plays the story in the real page (Google Chrome is required). Comments in the code are in French.

## License
Code under the MIT License; artwork, story, texts and music are all rights reserved. Details in [LICENCES.md](LICENCES.md) (in French, with an English summary).
