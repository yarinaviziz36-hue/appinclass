# appinclass

An escape-room web game with 6 rooms, played from room 1 to room 6. Every room is a memory card game with 15 pairs; finding the pairs reveals the 4-digit code of the room's lock, and the right code opens the door to the next room. Each room is a harder stage.

## Play

Open `public/index.html` (or the root `index.html`, which redirects there) in a browser. No server or install needed.

To publish on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root. The root `index.html` sends visitors to the game in `public/`.

## Rooms

Every room: 15 pairs (30 cards). A digit of the code appears after 4, 8, 12 and 15 pairs.

| Room | Theme | Look at all cards at the start | Wrong cards stay open | Code |
|------|-------|------|------|------|
| 1 | The Library | 5 s | 1.2 s | 7391 |
| 2 | The Music Room | 4 s | 1.0 s | 2846 |
| 3 | The Art Room | 3 s | 0.9 s | 5017 |
| 4 | The Kitchen | 2 s | 0.8 s | 6382 |
| 5 | The Lab | 1 s | 0.7 s | 9154 |
| 6 | The Principal's Office | none | 0.6 s | 4720 (exit door) |

## Files

- `index.html` – redirects to `public/index.html`
- `404.html` – GitHub Pages shows it for addresses with no file (like old links to `room1.html`) and it sends visitors to the game in `public/`
- `public/index.html` – start screen: the player enters their name and sees their points
- `public/js/cards.js` – the card game (15 pairs) used in every room
- `public/roomN.html` + `public/js/roomN.js` – each room's page and its settings (symbols, code, difficulty)
- `public/js/room.js` – shared lock, code slots, timer and speed bonus for every room
- `public/end.html` – end screen with the total points, the points from each room and the high scores
- `public/js/game.js` – room list, point rules, player name and points, saved in the browser (localStorage) and in Firestore
- `public/js/cloud.js` – Firebase setup: saves each player to the Firestore collection `players` and reads the high scores
- `public/css/style.css` – shared styles
- `firestore.rules` – Firestore security rules to paste in the Firebase console

## Firebase (Cloud Firestore)

Every player is saved to the `players` collection in the Firebase project `appinclass-2eb48`: name, total points, points per room and the time of the last save. The end screen shows the top 10 players.

To allow the game to read and write scores, open the Firebase console → Firestore Database → Rules, replace the rules with the content of `firestore.rules`, and click Publish.

If Firebase can't be reached, the game still works and keeps the points in the browser only.

## Points

In every room:
- **Passing the room: 100 points**, paid live as +25 for each digit of the code you find.
- **Speed bonus: up to 50 points** when you open the lock. It starts at 50 and drops by 1 point every 4 seconds. The room's page shows the timer and the bonus counting down.

The points at the top of the screen update every time points are added. A room only pays once, so replaying it adds nothing. Maximum for the whole game: 900 points.

## Adding or changing a room

Rooms are listed in order in `ROOMS` in `public/js/game.js`. Each room page loads `js/room.js`, `js/cards.js` and its own `js/roomN.js`, which calls `Cards.play({ id, code, symbols, previewSeconds, flipBackMs })` with 15 symbols.
