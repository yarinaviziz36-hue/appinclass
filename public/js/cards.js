// The card-matching game played in every room: 15 pairs (30 cards).
// The 4 digits of the room's code appear after 4, 8, 12 and all 15 pairs.
// Each room is a harder stage: a shorter look at all the cards at the start,
// and less time to see two wrong cards before they flip back.
var Cards = (function () {
  var DIGIT_AFTER = [4, 8, 12, 15]; // pairs needed for each digit

  // options: { id, code, symbols (15), previewSeconds, flipBackMs }
  function play(options) {
    var room = Room.create({
      id: options.id,
      code: options.code,
      labels: DIGIT_AFTER.map(function (n) { return n + '🃏'; }),
      secondsPerPoint: 4 // 15 pairs take a while, so the speed bonus drops 1 point every 4 seconds
    });
    if (!room) return;

    var symbols = options.symbols;
    var game = document.getElementById('game');
    var gameMessage = document.getElementById('game-message');
    var first = null, busy = true, moves = 0, matched = 0;

    var board = document.createElement('div');
    board.className = 'board cards-30';
    game.appendChild(board);

    var deck = [];
    symbols.forEach(function (s, i) { deck.push(i, i); });
    var cards = Room.shuffle(deck).map(function (pair) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card';
      btn.dataset.pair = pair;
      btn.setAttribute('aria-label', 'Hidden card');
      btn.innerHTML = '<span class="face back">?</span><span class="face front">' + symbols[pair] + '</span>';
      btn.addEventListener('click', function () { flip(btn); });
      board.appendChild(btn);
      return btn;
    });

    function status() {
      gameMessage.textContent = 'Moves: ' + moves + ' · Pairs: ' + matched + '/' + symbols.length;
    }

    function hide(c) {
      c.classList.remove('flipped');
      c.setAttribute('aria-label', 'Hidden card');
    }

    // Stage start: show every card for a few seconds (none in the last room).
    function begin() {
      busy = false;
      status();
    }
    if (options.previewSeconds > 0) {
      cards.forEach(function (c) { c.classList.add('flipped'); });
      var left = options.previewSeconds;
      gameMessage.textContent = 'Memorize the cards! ' + left;
      var t = setInterval(function () {
        left--;
        if (left > 0) { gameMessage.textContent = 'Memorize the cards! ' + left; return; }
        clearInterval(t);
        cards.forEach(hide);
        begin();
      }, 1000);
    } else {
      begin();
    }

    function flip(card) {
      if (busy || card === first || card.classList.contains('flipped')) return;
      card.classList.add('flipped');
      card.setAttribute('aria-label', symbols[card.dataset.pair]);
      if (!first) { first = card; return; }
      var a = first, b = card;
      first = null;
      moves++;
      if (a.dataset.pair === b.dataset.pair) {
        a.classList.add('matched');
        b.classList.add('matched');
        matched++;
        DIGIT_AFTER.forEach(function (n, i) { if (matched === n) room.reveal(i); });
        status();
        if (matched === symbols.length) gameMessage.textContent = 'All ' + symbols.length + ' pairs found in ' + moves + ' moves!';
      } else {
        busy = true;
        status();
        setTimeout(function () {
          hide(a);
          hide(b);
          busy = false;
        }, options.flipBackMs);
      }
    }
  }

  return { play: play };
})();
