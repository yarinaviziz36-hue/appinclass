// Room 1: match all pairs to reveal the 4-digit code, then open the lock.
(function () {
  // Each symbol is one pair. Matching a pair reveals its digit in its slot.
  var PAIRS = [
    { symbol: '📚', digit: '7' },
    { symbol: '🕯️', digit: '3' },
    { symbol: '🗝️', digit: '9' },
    { symbol: '🦉', digit: '1' }
  ];
  var CODE = PAIRS.map(function (p) { return p.digit; }).join('');
  var NEXT_ROOM = 'end.html';
  var ROOM_ID = 'room1';

  // 100 points for a perfect game (one move per pair), minus 10 for each extra move, at least 20.
  function roomPoints(moves) {
    return Math.max(20, 100 - (moves - PAIRS.length) * 10);
  }

  if (!Game.showStatus()) return;

  var board = document.getElementById('board');
  var slots = document.getElementById('code-slots');
  var movesEl = document.getElementById('moves');
  var pairsEl = document.getElementById('pairs');
  var form = document.getElementById('lock-form');
  var input = document.getElementById('code-input');
  var message = document.getElementById('lock-message');

  var first = null, second = null, busy = false, moves = 0, matched = 0;

  document.getElementById('total-pairs').textContent = PAIRS.length;

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  function buildSlots() {
    slots.innerHTML = '';
    PAIRS.forEach(function (p) {
      var s = document.createElement('span');
      s.className = 'slot';
      s.dataset.symbol = p.symbol;
      s.innerHTML = '<small>' + p.symbol + '</small><b>?</b>';
      slots.appendChild(s);
    });
  }

  function buildBoard() {
    var cards = [];
    PAIRS.forEach(function (p, i) { cards.push(i, i); });
    shuffle(cards);
    board.innerHTML = '';
    cards.forEach(function (pairIndex) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card';
      btn.dataset.pair = pairIndex;
      btn.setAttribute('aria-label', 'Hidden card');
      btn.innerHTML = '<span class="face back">?</span><span class="face front">' + PAIRS[pairIndex].symbol + '</span>';
      btn.addEventListener('click', function () { flip(btn); });
      board.appendChild(btn);
    });
  }

  function flip(card) {
    if (busy || card === first || card.classList.contains('matched')) return;
    card.classList.add('flipped');
    card.setAttribute('aria-label', PAIRS[card.dataset.pair].symbol);
    if (!first) { first = card; return; }
    second = card;
    moves++;
    movesEl.textContent = moves;
    if (first.dataset.pair === second.dataset.pair) {
      first.classList.add('matched');
      second.classList.add('matched');
      revealDigit(Number(first.dataset.pair));
      first = second = null;
    } else {
      busy = true;
      setTimeout(function () {
        [first, second].forEach(function (c) {
          c.classList.remove('flipped');
          c.setAttribute('aria-label', 'Hidden card');
        });
        first = second = null;
        busy = false;
      }, 800);
    }
  }

  function revealDigit(pairIndex) {
    matched++;
    pairsEl.textContent = matched;
    var slot = slots.children[pairIndex];
    slot.querySelector('b').textContent = PAIRS[pairIndex].digit;
    slot.classList.add('found');
    if (matched === PAIRS.length) {
      message.className = 'lock-message';
      message.textContent = 'All pairs found! Read the code and open the lock.';
      input.focus();
    }
  }

  function reset() {
    first = second = null; busy = false; moves = 0; matched = 0;
    movesEl.textContent = '0';
    pairsEl.textContent = '0';
    message.textContent = '';
    input.value = '';
    buildSlots();
    buildBoard();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (matched === PAIRS.length && input.value.trim() === CODE) {
      message.className = 'lock-message success';
      var earned = roomPoints(moves);
      Game.finishRoom(ROOM_ID, earned);
      Game.showStatus();
      message.textContent = 'Click! The door opens... +' + earned + ' points';
      setTimeout(function () { window.location.href = NEXT_ROOM; }, 1200);
    } else {
      message.className = 'lock-message error';
      message.textContent = 'Wrong code. Keep matching cards.';
      input.select();
    }
  });

  document.getElementById('restart').addEventListener('click', reset);
  reset();
})();
