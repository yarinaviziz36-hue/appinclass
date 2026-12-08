// Shared player state, kept in localStorage so it survives moving between rooms.
var Game = (function () {
  var KEY = 'memoryEscape.player';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function save(player) {
    try { localStorage.setItem(KEY, JSON.stringify(player)); } catch (e) { /* storage may be blocked */ }
  }

  return {
    player: load,
    start: function (name) {
      var player = { name: name, points: 0, rooms: {} };
      save(player);
      return player;
    },
    // Records a room's score once; replaying a room does not add points again.
    finishRoom: function (roomId, points) {
      var player = load() || { name: 'Player', points: 0, rooms: {} };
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
      document.querySelectorAll('[data-player-name]').forEach(function (el) { el.textContent = player.name; });
      document.querySelectorAll('[data-player-points]').forEach(function (el) { el.textContent = player.points; });
      return player;
    }
  };
})();
