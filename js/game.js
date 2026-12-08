// Shared player state, kept in localStorage so it survives moving between rooms,
// and copied to Firestore (js/cloud.js) whenever it changes.
var Game = (function () {
  var KEY = 'memoryEscape.player';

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

  return {
    player: load,
    start: function (name) {
      var player = { id: newId(), name: name, points: 0, rooms: {} };
      save(player);
      return player;
    },
    // Records a room's score once; replaying a room does not add points again.
    finishRoom: function (roomId, points) {
      var player = load() || { id: newId(), name: 'Player', points: 0, rooms: {} };
      if (!player.id) player.id = newId();
      if (!(roomId in player.rooms)) {
        player.rooms[roomId] = points;
        player.points += points;
        save(player);
      }
      return player;
    },
    // Fills any element with data-player-name / data-player-points; sends the player to the start screen if there is none.
    showStatus: function () {
      var player = load();
      if (!player) { window.location.href = 'index.html'; return null; }
      // Make sure the latest score reached Firestore, even if a page was left before its write finished.
      if (window.Cloud) Cloud.savePlayer(player);
      document.querySelectorAll('[data-player-name]').forEach(function (el) { el.textContent = player.name; });
      document.querySelectorAll('[data-player-points]').forEach(function (el) { el.textContent = player.points; });
      return player;
    }
  };
})();
