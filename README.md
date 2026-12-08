# appinclass

An escape-room web game: every room hides a memory game. Match the cards to reveal a code, enter it in the lock, and move to the next room.

## Play

Open `index.html` in a browser. No server or install needed.

To publish on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Files

- `index.html` – start screen: the player enters their name and sees their points
- `room1.html` + `js/room1.js` – room 1: card-matching game, each pair reveals one digit of the code
- `end.html` – end screen with the total points and the points from each room
- `js/game.js` – shared player name and points, saved in the browser (localStorage)
- `css/style.css` – shared styles

## Points

Each room gives 100 points for a perfect game (one move per pair), minus 10 for each extra move, with at least 20. A room only counts once, so replaying it doesn't add points.

## Adding a room

Copy `room1.html` and `js/room1.js`, change `PAIRS` (symbols and digits), `ROOM_ID` and `NEXT_ROOM` in the new script, then point the previous room's `NEXT_ROOM` at the new room. The last room's `NEXT_ROOM` stays `end.html`.
