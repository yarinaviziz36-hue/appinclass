# CLAUDE.md

Guidelines for working on this project (Memory Escape, an escape-room game built in class).

## The game
- Plain HTML, CSS and JavaScript, no build step and no frameworks.
- **All game files live in `public/`.** The root `index.html` only redirects to `public/index.html`, and the root `404.html` sends old or wrong addresses (like `/room1.html`) to the game, so GitHub Pages stays on "Deploy from branch → `main` / root" and the live link keeps working. Don't put game files at the root.
- To play locally, open `public/index.html` (or the root `index.html`).
- After changing any file in `public/js` or `public/css`, raise the `?v=` number on every `<script>`/`<link>` in `public/*.html` and in the root `index.html` redirect, so browsers load the new version instead of an old cached copy.
- 6 rooms played in order, room 1 to room 6. **Every room is the same memory card game with 15 pairs (30 cards)**, with its own theme, and each room is a harder stage:
  | Room | Theme | Look at all cards at the start | Wrong cards stay open | Code |
  |------|-------|------|------|------|
  | 1 | The Library | 5 s | 1.2 s | 7391 |
  | 2 | The Music Room | 4 s | 1.0 s | 2846 |
  | 3 | The Art Room | 3 s | 0.9 s | 5017 |
  | 4 | The Kitchen | 2 s | 0.8 s | 6382 |
  | 5 | The Lab | 1 s | 0.7 s | 9154 |
  | 6 | The Principal's Office (exit door) | none | 0.6 s | 4720 |
- The 4 digits of the room's lock code appear after 4, 8, 12 and 15 pairs. The right code opens the door to the next room.
- Opening screen (`public/index.html`): the player types their name and sees their points status (0 at the start).
- End screen (`public/end.html`): shows the total points earned, the points from each room and the high-score table.

## Points
- Points for passing each room: 100, paid live as 25 for each digit found.
- Speed bonus when the lock opens: starts at 50 and drops by 1 point every 4 seconds.
- Each room pays only once. Maximum: 900 points.
- The points shown on screen update live every time points are added.

## Code layout (inside `public/`)
- `js/game.js`: player state, room list and point rules (localStorage + Firestore).
- `js/room.js`: shared lock, code slots, timer and speed bonus for every room.
- `js/cards.js`: the card game (15 pairs) used by every room.
- `roomN.html` + `js/roomN.js`: each room's page and its settings (symbols, code, preview seconds, flip-back time).
- `js/cloud.js`: saves players to the Firestore collection `players` and reads the high scores. Keep `firestore.rules` (at the repo root) in step with what is saved (points ≤ 1000).

## Working with the user
- The user writes in Hebrew and is female: reply in Hebrew, addressing her in the feminine.
- The game's on-screen text is in English.
- Tell the user what you are building at each step, so a misunderstanding is caught early.
