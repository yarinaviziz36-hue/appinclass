// Shared parts of every room: the lock with its 4 code slots, the timer and speed bonus,
// and the points for passing the room. Each room's own script runs the memory game and
// calls room.reveal(i) every time the player wins a step, which shows digit i of the code.
var Room = (function () {
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  // options: { id: 'room1', code: '7391', labels: ['📚', ...] (one per digit, optional),
  //           secondsPerPoint: 2 (optional, how fast the speed bonus drops) }
  function create(options) {
    var player = Game.showStatus();
    if (!player) return null;

    var index = -1;
    Game.ROOMS.forEach(function (r, i) { if (r.id === options.id) index = i; });
    var info = Game.ROOMS[index];
    var nextPage = index + 1 < Game.ROOMS.length ? Game.ROOMS[index + 1].page : 'end.html';

    // No skipping: a room only opens after every room before it was passed.
    var expected = Game.nextRoomPage(player);
    var expectedIndex = Game.ROOMS.map(function (r) { return r.page; }).indexOf(expected);
    if (expectedIndex !== -1 && expectedIndex < index) {
      window.location.href = expected;
      return null;
    }

    var code = options.code;
    var labels = options.labels || [];
    var slots = document.getElementById('code-slots');
    var form = document.getElementById('lock-form');
    var input = document.getElementById('code-input');
    var message = document.getElementById('lock-message');
    var timerEl = document.getElementById('timer');
    var bonusEl = document.getElementById('bonus');
    var revealed = [];
    var startedAt = Date.now();
    var done = false;

    function seconds() { return Math.floor((Date.now() - startedAt) / 1000); }

    function tick() {
      if (done) return;
      var s = seconds();
      if (timerEl) timerEl.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
      if (bonusEl) bonusEl.textContent = Game.speedBonus(s, options.secondsPerPoint);
    }
    tick();
    var timer = setInterval(tick, 250);

    slots.innerHTML = '';
    code.split('').forEach(function (digit, i) {
      var s = document.createElement('span');
      s.className = 'slot';
      s.innerHTML = '<small></small><b>?</b>';
      s.querySelector('small').textContent = labels[i] || (i + 1);
      slots.appendChild(s);
    });

    function allRevealed() {
      return revealed.filter(Boolean).length === code.length;
    }

    function reveal(i) {
      if (revealed[i]) return;
      revealed[i] = true;
      var slot = slots.children[i];
      slot.querySelector('b').textContent = code[i];
      slot.classList.add('found');
      Game.earnStep(info.id, revealed.filter(Boolean).length);
      if (allRevealed()) {
        message.className = 'lock-message';
        message.textContent = 'You found the whole code! Enter it in the lock.';
        input.focus();
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (done) return;
      if (!allRevealed()) {
        message.className = 'lock-message error';
        message.textContent = 'The lock needs all 4 digits. Keep playing to find them.';
        return;
      }
      if (input.value.trim() !== code) {
        message.className = 'lock-message error';
        message.textContent = 'Wrong code. Try again.';
        input.select();
        return;
      }
      done = true;
      clearInterval(timer);
      var bonus = Game.speedBonus(seconds(), options.secondsPerPoint);
      var added = Game.finishRoom(info.id, bonus);
      message.className = 'lock-message success';
      message.textContent = added
        ? 'Click! The door opens. +' + bonus + ' speed bonus!'
        : 'Click! The door opens. (You already got the points for this room.)';
      setTimeout(function () { window.location.href = nextPage; }, 1800);
    });

    return {
      reveal: reveal,
      revealedCount: function () { return revealed.filter(Boolean).length; },
      isDone: function () { return done; },
      say: function (text, kind) {
        message.className = 'lock-message' + (kind ? ' ' + kind : '');
        message.textContent = text;
      }
    };
  }

  return { create: create, shuffle: shuffle };
})();
