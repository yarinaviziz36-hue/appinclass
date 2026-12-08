# appinclass

An escape-room web game: every room hides a memory game. Match the cards to reveal a code, enter it in the lock, and move to the next room.

## Play

Open `index.html` in a browser. No server or install needed.

To publish on GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Files

- `index.html` – start screen
- `room1.html` + `js/room1.js` – room 1: card-matching game, each pair reveals one digit of the code
- `room2.html` – placeholder for the next room
- `css/style.css` – shared styles

## Adding a room

Copy `room1.html` and `js/room1.js`, change `PAIRS` (symbols and digits) and `NEXT_ROOM` in the new script, and point the previous room's `NEXT_ROOM` at it.
