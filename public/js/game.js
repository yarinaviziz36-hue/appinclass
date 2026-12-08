// Shared player state, kept in localStorage so it survives moving between rooms,
// and copied to Firestore (js/cloud.js) whenever it changes.
var Game = (function () {
  var KEY = 'memoryEscape.player';

  // The rooms in the order they are played. The last room's door leads to end.html.
  var ROOMS = [
    { id: 'room1', page: 'room1.html', name: 'The Library' },
    { id: 'room2', page: 'room2.html', name: 'The Music Room' },
    { id: 'room3', page: 'room3.html', name: 'The Art Room' },
    { id: 'room4', page: 'room4.html', name: 'The Kitchen' },
    { id: 'room5', page: 'room5.html', name: 'The Lab' },
    { id: 'room6', page: 'room6.html', name: "The Principal's Office" }
  ];

  // Points in every room:
  // - passing the room is worth PASS_POINTS, paid as you go: PASS_POINTS / 4 for each digit of the code you find;
  // - opening the lock adds a speed bonus that starts at MAX_BONUS and drops by 1 point
  //   every BONUS_SECONDS_PER_POINT seconds (a room with a longer game can give itself more seconds per point).
  var PASS_POINTS = 100;
  var STEPS = 4;
  var MAX_BONUS = 50;
  var BONUS_SECONDS_PER_POINT = 2;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function save(player) {
    try { localStorage.setItem(KEY, JSON.stringify(player)); } catch (e) { /* storage may be blocked */ }
    if (window.Cloud) Cloud.savePlayer(player);
  }
  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function blank(name) {
    return { id: newId(), name: name || 'Player', points: 0, rooms: {}, steps: {}, done: {} };
  }
  // Older saves only had rooms; a room listed there counts as finished.
  function current() {
    var player = load() || blank();
    if (!player.id) player.id = newId();
    if (!player.steps) player.steps = {};
    if (!player.done) {
      player.done = {};
      Object.keys(player.rooms).forEach(function (r) { player.done[r] = true; player.steps[r] = STEPS; });
    }
    return player;
  }
  function add(player, roomId, points) {
    player.rooms[roomId] = (player.rooms[roomId] || 0) + points;
    player.points += points;
  }

  // Updates every points counter on the page, with a short "+n" pop when points were added.
  function showPoints(player, added) {
    document.querySelectorAll('[data-player-points]').forEach(function (el) {
      el.textContent = player.points;
      if (added > 0) {
        el.classList.remove('bump');
        void el.offsetWidth; // restart the animation
        el.classList.add('bump');
        var pop = document.createElement('span');
        pop.className = 'points-pop';
        pop.textContent = '+' + added;
        el.parentNode.insertBefore(pop, el.nextSibling);
        setTimeout(function () { pop.remove(); }, 1400);
      }
    });
  }

  return {
    ROOMS: ROOMS,
    PASS_POINTS: PASS_POINTS,
    STEP_POINTS: PASS_POINTS / STEPS,
    MAX_BONUS: MAX_BONUS,
    MAX_POINTS: ROOMS.length * (PASS_POINTS + MAX_BONUS),
    speedBonus: function (seconds, secondsPerPoint) {
      return Math.max(0, MAX_BONUS - Math.floor(seconds / (secondsPerPoint || BONUS_SECONDS_PER_POINT)));
    },
    // The page of the first room this player has not finished yet (end.html when all are done).
    nextRoomPage: function (player) {
      for (var i = 0; i < ROOMS.length; i++) {
        if (!player || !player.done || !player.done[ROOMS[i].id]) return ROOMS[i].page;
      }
      return 'end.html';
    },
    player: function () { return load() ? current() : null; },
    start: function (name) {
      var player = blank(name);
      save(player);
      return player;
    },
    // Pays STEP_POINTS for the n-th digit found in a room. Each step pays once,
    // so reloading a room and finding the same digits again adds nothing.
    earnStep: function (roomId, stepsFound) {
      var player = current();
      var added = 0;
      if (!player.done[roomId]) {
        while ((player.steps[roomId] || 0) < Math.min(stepsFound, STEPS)) {
          player.steps[roomId] = (player.steps[roomId] || 0) + 1;
          add(player, roomId, PASS_POINTS / STEPS);
          added += PASS_POINTS / STEPS;
        }
        if (added) save(player);
      }
      showPoints(player, added);
      return added;
    },
    // Opening the lock: makes sure the passing points are paid and adds the speed bonus, once per room.
    // Returns the points added now (0 when the room was already finished).
    finishRoom: function (roomId, bonus) {
      var player = current();
      if (player.done[roomId]) { showPoints(player, 0); return 0; }
      var added = 0;
      while ((player.steps[roomId] || 0) < STEPS) {
        player.steps[roomId] = (player.steps[roomId] || 0) + 1;
        add(player, roomId, PASS_POINTS / STEPS);
        added += PASS_POINTS / STEPS;
      }
      add(player, roomId, bonus);
      added += bonus;
      player.done[roomId] = true;
      save(player);
      showPoints(player, added);
      return added;
    },
    // Fills any element with data-player-name / data-player-points; sends the player to the start screen if there is none.
    showStatus: function () {
      if (!load()) { window.location.href = 'index.html'; return null; }
      var player = current();
      // Make sure the latest score reached Firestore, even if a page was left before its write finished.
      if (window.Cloud) Cloud.savePlayer(player);
      document.querySelectorAll('[data-player-name]').forEach(function (el) { el.textContent = player.name; });
      showPoints(player, 0);
      return player;
    }
  };
})();
