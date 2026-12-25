(function () {
  'use strict';

  // An extra strip of sky and decking above and below the visible print lets
  // the torn pieces travel without wrapping the bottom into the sky.
  var W = 360, H = 192, EXTRA = 36, STEP = 11, SLICE = W / 6;

  function negative() {
    var film = document.createElement('canvas');
    film.width = W;
    film.height = H + 2 * EXTRA;
    var c = film.getContext('2d');
    c.translate(0, EXTRA);
    function rect(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(x, y, endX, endY, color, weight) {
      var dx = endX - x, dy = endY - y;
      var n = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (var k = 0; k <= n; k++) {
        rect(x + k * dx / n, y + k * dy / n, weight || 1, weight || 1, color);
      }
    }
    function disc(x, y, r, color) {
      for (var i = -r; i <= r; i++) {
        var half = Math.floor(Math.sqrt(r * r - i * i));
        rect(x - half, y + i, 2 * half + 1, 1, color);
      }
    }
    var seed = 2087;
    function rand(n) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * n);
    }
    function wash(y, height, colors) {
      var gradient = c.createLinearGradient(0, y, 0, y + height);
      colors.forEach(function (color, i) {
        gradient.addColorStop(i / (colors.length - 1), color);
      });
      rect(0, y, W, height, gradient);
    }

    var ink = '#21213e', plum = '#452d4a', apricot = '#ffbd79';
    wash(-EXTRA, EXTRA + 90, ['#252553', '#6557a0', '#b989c6', '#f89796', '#ffbc77', '#ffe597']);
    var glow = c.createRadialGradient(82, 68, 20, 82, 68, 109);
    glow.addColorStop(0, '#ffde78dc');
    glow.addColorStop(1, '#ffa75a00');
    rect(0, -EXTRA, W, 90 + EXTRA, glow);
    for (var k = 0; k < 82; k++) {
      var sx = rand(W), sy = rand(47) - EXTRA;
      rect(sx, sy, 1, 1, '#ffe2e69c');
    }
    function cloud(x, y, size, shadow, light) {
      for (var j = 0; j < size; j++) {
        var h = 2 + rand(4) + Math.round(7 * Math.sin(j * Math.PI / size));
        var px = x + j * 6;
        rect(px, y - h, 8, h, shadow);
        rect(px - 3, y - h + 3, 10, h - 2, shadow);
        rect(px - 4, y, 14, 1 + rand(3), light);
      }
      rect(x - 12, y + 1, size * 6 + 30, 1, light);
      rect(x + 10, y + 5, size * 4, 1, light);
    }
    cloud(-15, 21, 12, '#a278b3', '#f1a8b8');
    cloud(193, 13, 14, '#9070af', '#ed9bb3');
    cloud(277, 27, 16, '#9d77af', '#fbb5ab');
    cloud(142, 41, 12, '#e58f9e', '#ffc49e');
    cloud(9, 54, 6, '#fda57a', '#ffdf98');
    for (k = 0; k < 48; k++) {
      rect(rand(W), 35 + rand(46), 4 + rand(31), 1, '#ffe2aa55');
    }
    disc(82, 67, 23, '#ffdd86');
    disc(82, 67, 21, '#fff0a5');
    disc(82, 67, 20, '#fff8c8');
    rect(49, 73, 21, 1, '#ffce80');
    rect(89, 77, 29, 1, '#ffda8b');
    rect(49, 81, 57, 2, '#ffdd8d');

    function gull(x, y, n) {
      line(x - n, y - 2, x - 2, y - 2, plum);
      line(x - 2, y - 2, x, y, plum);
      line(x, y, x + 3, y - 3, plum);
      line(x + 3, y - 3, x + n, y - 4, plum);
    }
    gull(121, 34, 6); gull(137, 27, 4); gull(147, 32, 4); gull(61, 43, 4);
    function island(points, color, trees) {
      for (var j = 1; j < points.length; j++) {
        var prev = points[j - 1], end = points[j];
        for (var x = prev[0]; x < end[0]; x++) {
          var y = Math.round(prev[1] + (end[1] - prev[1]) * (x - prev[0]) / (end[0] - prev[0]));
          rect(x, y, 1, 92 - y, color);
          if (trees && rand(5) === 0) {
            var h = rand(trees) + 2;
            rect(x, y - h, 1, h, color);
            rect(x - 1, y - h * 0.6, 3, h, color);
          }
        }
      }
    }
    island([[0,61],[19,70],[36,68],[65,87],[90,90],[124,78],[137,80],[184,60],[223,75],[281,49],[339,67],[360,56]], '#b46f88');
    island([[101,91],[143,83],[165,72],[184,74],[201,68],[232,78],[271,71],[312,52],[360,66]], '#785584', 4);
    island([[0,65],[14,72],[29,78],[46,79],[58,85],[65,89],[74,91]], '#493c69', 5);
    island([[229,90],[259,80],[287,77],[320,61],[360,48]], '#473a64', 7);
    // Bellwether light, with its beam grazing the bay.
    for (k = 0; k < 22; k++) {
      var half = 3 + Math.floor(k / 8);
      rect(35 - half, 56 + k, half * 2 + 1, 1, plum);
      rect(35 - half + 1, 56 + k, half * 2 - 1, 1, k > 7 && k < 13 ? '#c35152' : '#dc9a82');
      rect(36, 56 + k, half - 1, 1, k > 7 && k < 13 ? '#fb845e' : '#ffe4ac');
    }
    rect(29, 55, 13, 2, ink);
    rect(31, 49, 9, 6, plum);
    rect(33, 50, 6, 4, '#fffda7');
    rect(35, 44, 1, 5, plum);
    for (k = 0; k < 4; k++) rect(34 - k, 46 + k, 3 + k * 2, 1, ink);
    rect(34, 69, 2, 4, ink);
    rect(23, 72, 10, 6, '#b76665');
    rect(21, 71, 11, 2, plum);
    rect(26, 74, 3, 2, '#ffd285');
    for (k = 0; k < 31; k++) rect(144 + rand(180), 81 + rand(7), 2, 1, '#ffcc83');
    wash(91, 62, ['#ffb16e', '#ce7281', '#866296', '#505083', '#323669']);
    for (k = 0; k < 560; k++) {
      var wy = 91 + rand(63);
      rect(rand(W), wy, 1 + rand(5 + Math.floor((wy - 91) / 5)), 1,
        ['#4c467e66','#633d7166','#ffa09777','#ffdb9a66'][rand(4)]);
    }
    for (k = 0; k < 125; k++) {
      var ry = 91 + rand(59), spread = 12 + Math.floor((ry - 91) / 3);
      rect(79 + rand(spread) - rand(spread), ry, 2 + rand(14), 1,
        ['#fff0aa','#ffa967','#ffce7e','#ffd887'][rand(4)]);
    }
    // A small ferry, set back across the water.
    rect(118, 85, 34, 8, '#67405e');
    rect(126, 80, 18, 5, '#85526a');
    rect(125, 79, 20, 1, '#ffda93');
    rect(129, 74, 4, 5, plum);
    rect(138, 72, 1, 8, plum);
    rect(139, 73, 5, 2, '#eb7059');
    for (k = 0; k < 7; k++) rect(120 + k * 4, 87, 2, 2, '#ffe89c');
    rect(116, 84, 37, 1, '#ffdb91');
    rect(113, 92, 45, 2, plum);
    rect(116, 94, 39, 2, plum);
    rect(111, 96, 52, 1, '#ffe29b');

    // The amber edge light on the rail is also a registration line.
    for (k = 14; k < W; k += 66) {
      rect(k, 103, 5, 54, ink);
      rect(k + 4, 106, 1, 37, '#ad6d73');
    }
    rect(0, 105, W, 4, '#302747');
    rect(0, 104, W, 1, '#ffc58c');
    rect(0, 108, W, 1, '#564364');
    rect(0, 132, W, 2, '#322f54');
    rect(0, 148, W, 5, plum);
    rect(0, 148, W, 1, '#ad7279');

    // Deck boards, reflections and long shadows.
    wash(152, H + EXTRA - 152, ['#91617b', '#775074', '#443657', '#302945']);
    for (k = 0; k < 410; k++) {
      rect(rand(W), 153 + rand(75), rand(14) + 1, 1, rand(2) ? '#f49a802e' : '#211d432e');
    }
    for (k = 0; k < 94; k++) rect(57 + rand(47) - rand(47), 152 + rand(63), 3 + rand(18), 1, '#ffaf7366');
    for (k = -8; k <= 8; k++) line(180 + k * 31, 152, 180 + k * 78, 227, '#3e2e4f');
    [158, 168, 182, 201, 224].forEach(function (y) {
      rect(0, y, W, 2, '#372b4b');
      rect(0, y + 2, W, 1, '#eb96797d');
    });
    for (k = 0; k < 30; k++) rect(116 + k * 2, 152 + k, 211 + k, 1, '#221f409c');
    for (k = 0; k < 46; k++) rect(13 - k, 151 + k, 7, 1, '#3023438f');

    // A curved support and a life ring at the edge of the deck.
    rect(339, -EXTRA, 21, 199, ink);
    rect(339, -EXTRA, 3, 188, '#9b5b69');
    rect(342, -EXTRA, 5, 187, '#543950');
    for (k = 0; k < 43; k++) {
      rect(292 + k, -EXTRA, 1, EXTRA + 2 + Math.floor(k * k / 51), ink);
      rect(292 + k, 2 + Math.floor(k * k / 51), 1, 2, '#995664');
    }
    rect(335, -EXTRA, 5, 75, ink);
    for (k = 0; k < 161; k += 22) rect(344, k, 2, 2, '#c4877e');
    for (k = 0; k < 320; k++) {
      var angle = k * Math.PI / 160;
      for (var r = 13; r < 22; r++) {
        var band = (k + 14) % 80 < 26;
        rect(343 + Math.cos(angle) * r, 109 + Math.sin(angle) * r, 2, 2,
          r === 13 || r === 21 ? ink : band ? (r > 16 ? '#ffe4ad' : '#ba8788') : (r > 16 ? '#ed664e' : '#963850'));
      }
    }

    // Bench with uneven, sun-worn wooden slats.
    function board(x, y, w, h, face, edge) {
      rect(x - 1, y - 1, w + 2, h + 3, ink);
      rect(x, y, w, h, face);
      rect(x, y, w, 2, edge);
      rect(x, y + h - 2, w, 2, '#422943');
      for (var j = 0; j < w / 4; j++) {
        rect(x + rand(w - 18), y + 2 + rand(h - 4), rand(15) + 2, 1, rand(2) ? '#ffc38240' : '#421e4345');
      }
    }
    [116,294].forEach(function (x) {
      rect(x - 5, 170, 23, 5, ink);
      rect(x, 82, 11, 91, ink);
      rect(x, 85, 2, 85, '#ac6a65');
      rect(x + 3, 86, 2, 83, '#56405e');
      line(x + 8, 151, x + 20, 134, ink, 4);
    });
    board(104, 85, 213, 15, '#995254', '#ffa668');
    board(104, 103, 213, 14, '#7b4151', '#d57860');
    for (k = 0; k < 7; k++) rect(104 - k, 123 + k, 213 + k * 2, 1, k % 3 ? '#c6735b' : '#773c4c');
    board(97, 130, 227, 9, '#794151', apricot);
    [121,299].forEach(function (x) {
      [92, 109, 134].forEach(function (y) {
        disc(x, y, 2, plum);
        rect(x - 1, y - 1, 2, 1, '#f7af81');
      });
    });

    // A painted plank. Letterforms stay legible even with no fonts installed.
    var letters = {
      W:['10001','10001','10001','10101','10101','11011','10001'],
      A:['01110','10001','10001','11111','10001','10001','10001'],
      I:['111','010','010','010','010','010','111'],
      T:['11111','00100','00100','00100','00100','00100','00100'],
      F:['11111','10000','10000','11110','10000','10000','10000'],
      O:['01110','10001','10001','10001','10001','10001','01110'],
      R:['11110','10001','10001','11110','10100','10010','10001']
    };
    rect(137, 90, 148, 25, plum);
    rect(136, 88, 147, 24, '#fdce86');
    rect(137, 89, 145, 21, '#ffe4a5');
    for (k = 0; k < 30; k++) rect(137 + rand(130), 89 + rand(21), 3 + rand(10), 1, '#efb17870');
    rect(139, 99, 2, 2, plum);
    rect(278, 99, 2, 2, plum);
    var pen = 145;
    'WAIT FOR TWO'.split('').forEach(function (ch, idx) {
      if (ch === ' ') { pen += 7; return; }
      var glyph = letters[ch];
      glyph.forEach(function (row, j) {
        for (var n = 0; n < row.length; n++) {
          if (row[n] === '1') rect(pen + n * 2, 93 + j * 2 - (idx % 4 === 2 ? 1 : 0), 2, 2, '#3e334c');
        }
      });
      pen += glyph[0].length * 2 + 2;
    });

    // Two wellies left under the seat, toes facing away from each other.
    function boot(x, y, scale, facing) {
      c.save();
      c.translate(x, y);
      c.scale(facing * scale, scale);
      rect(-6, -1, 46, 4, '#201d3f');
      rect(-1, -32, 19, 31, ink);
      rect(0, -30, 17, 26, '#e69314');
      rect(3, -29, 13, 23, '#ffc21c');
      rect(5, -29, 8, 20, '#ffdb3a');
      rect(7, -25, 2, 12, '#fff394');
      rect(-2, -33, 21, 7, ink);
      rect(-1, -32, 19, 5, '#ffbd15');
      rect(0, -32, 17, 2, '#fff288');
      rect(2, -32, 13, 1, '#aa5925');
      rect(0, -28, 17, 1, '#d4701a');
      rect(1, -12, 21, 11, ink);
      rect(20, -11, 6, 10, ink);
      rect(25, -9, 4, 8, ink);
      rect(28, -6, 3, 5, ink);
      rect(0, -12, 17, 9, '#e78e11');
      rect(3, -14, 14, 10, '#ffc31c');
      rect(4, -11, 16, 7, '#ffd528');
      rect(8, -10, 17, 6, '#ffd528');
      rect(18, -8, 10, 5, '#ffbc16');
      rect(26, -6, 3, 3, '#ffa91f');
      rect(16, -10, 8, 2, '#fff594');
      rect(24, -8, 3, 1, '#fff594');
      rect(0, -4, 29, 2, '#bd591f');
      rect(-1, -2, 31, 3, ink);
      rect(1, 0, 6, 2, ink);
      rect(13, 0, 15, 2, ink);
      c.restore();
    }
    boot(186, 176, 1, -1);
    boot(208, 176, 0.74, 1);
    for (k = 0; k < 24; k++) rect(156 + rand(78), 180 + rand(10), 2 + rand(6), 1, '#ffd77431');
    // Fine, deterministic scan grain; never changes while a piece moves.
    for (k = 0; k < 5300; k++) {
      rect(rand(W), rand(film.height) - EXTRA, 1, 1, rand(2) ? '#fff0bf10' : '#2522410b');
    }
    return film;
  }

  window.WakePhoto = function (root, api) {
    var panel = document.createElement('div');
    panel.className = 'wc-photo';
    panel.innerHTML =
      '<div class="wcp-meta"><span><i aria-hidden="true"></i> BOOTS.JPG</span>' +
        '<span class="wcp-status" role="status"></span></div>' +
      '<div class="wcp-frame"><div class="wcp-rail wcp-north"></div>' +
        '<div class="wcp-print"><canvas width="360" height="192" role="img"></canvas>' +
        '<div class="wcp-pieces"></div></div><div class="wcp-rail wcp-south"></div></div>' +
      '<div class="wcp-foot"><div class="wcp-copy"></div>' +
        '<button type="button" class="wcp-action"></button></div>';
    root.appendChild(panel);
    function get(cls) { return panel.querySelector(cls); }
    var canvas = get('canvas'), context = canvas.getContext('2d');
    var photo = negative(), status = get('.wcp-status'), copy = get('.wcp-copy');
    var action = get('.wcp-action'), pieces = get('.wcp-pieces');
    var rails = [get('.wcp-north'), get('.wcp-south')];
    var offsets = api.solved ? [0, 0, 0, 0, 0, 0] : [0, -2, 2, -1, 3, 0];
    var buttons = [[], []], strips = [], active = null, complete = false, disposed = false;
    var arrows = ['&#9650;', '&#9660;'];
    context.imageSmoothingEnabled = false;
    canvas.setAttribute('aria-label', 'A striped sunset photograph of the ferry at Bellwether Bay.');
    copy.textContent = 'Match the horizon. Drag a strip or use the arrows.';
    action.textContent = 'Align one';

    function draw(index, shift) {
      var x = index * SLICE;
      context.drawImage(photo, x, EXTRA - shift, SLICE, H, x, 0, SLICE, H);
    }
    function next(index, delta) {
      for (var n = 1; n <= 4; n++) {
        var j = 1 + ((index - 1 + delta * n + 4) % 4);
        if (offsets[j] !== 0) return j;
      }
    }
    function highlight(index) {
      if (active && index !== active.index) return;
      strips.forEach(function (strip, i) {
        var lit = i === index && !!offsets[i];
        strip.classList.toggle('wcp-lit', lit);
        buttons.forEach(function (row) { row[i].classList.toggle('wcp-lit', lit); });
      });
    }
    function update() {
      var fixed = 0;
      strips.forEach(function (strip, i) {
        var pinned = i === 0 || i === 5, locked = !offsets[i];
        if (!pinned && locked) fixed++;
        strip.classList.toggle('wcp-fixed', locked);
        buttons.forEach(function (row, r) {
          if (pinned) return;
          var button = row[i];
          button.disabled = locked || offsets[i] === (r ? 3 : -3);
          button.classList.toggle('wcp-fixed', locked);
          button.innerHTML = locked ? '&#10003;' : arrows[r];
          var position = Math.abs(offsets[i]) + (offsets[i] > 0 ? ' below' : ' above') + ' the horizon';
          button.setAttribute('aria-label', 'Strip ' + i + (locked ? ' aligned' : (r ? ' down, ' : ' up, ') + position));
        });
      });
      complete = fixed === 4;
      status.textContent = complete ? '2004  /  RESTORED' : '2087  /  ' + fixed + ' of 4 aligned';
      if (!complete) return;
      api.hint('');
      panel.classList.add('wcp-revealed');
      canvas.setAttribute('aria-label', 'A big and a little yellow rain boot under the ferry bench at sunset. The hand-painted sign reads WAIT FOR TWO.');
      copy.innerHTML = '<strong>Bellwether Bay, 2004</strong><br>“Kit’s on the left. Mine on the right. Wait for two.” — Mira';
      if (api.solved) action.hidden = true;
      else {
        panel.classList.add('wcp-fresh');
        action.textContent = 'Keep photo';
        action.focus({preventScroll: true});
      }
    }
    function place(i, value, focusRow) {
      if (disposed || complete || !offsets[i]) return;
      var before = offsets[i];
      offsets[i] = Math.max(-3, Math.min(3, value));
      draw(i, STEP * offsets[i]);
      if (before === offsets[i]) return;
      update();
      if (!offsets[i]) {
        highlight(-1);
        api.tone(complete ? 880 : 523 + 44 * i, 0.18);
      } else api.tone(240 + offsets[i] * 16, 0.045);
      if (focusRow != null && !complete && buttons[focusRow][i].disabled) {
        var target = offsets[i] ? i : next(i, 1);
        var row = buttons[focusRow][target].disabled ? 1 - focusRow : focusRow;
        buttons[row][target].focus({preventScroll: true});
      }
    }
    function addStrip(i) {
      var pinned = i === 0 || i === 5;
      var strip = document.createElement('div');
      strip.className = 'wcp-piece';
      strip.setAttribute('aria-hidden', 'true');
      pieces.appendChild(strip);
      strips.push(strip);
      draw(i, STEP * offsets[i]);
      rails.forEach(function (rail, row) {
        var button = document.createElement(pinned ? 'span' : 'button');
        rail.appendChild(button);
        buttons[row].push(button);
        if (pinned) {
          button.className = 'wcp-pin';
          button.setAttribute('aria-hidden', 'true');
          return;
        }
        button.type = 'button';
        button.addEventListener('focus', function () { highlight(i); });
        button.addEventListener('blur', function () { highlight(-1); });
        button.addEventListener('pointerenter', function () { highlight(i); });
        button.addEventListener('pointerleave', function () { highlight(-1); });
        button.addEventListener('click', function () {
          if (!active) place(i, offsets[i] + (row ? 1 : -1), row);
        });
        button.addEventListener('keydown', function (e) {
          if (active || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            place(i, offsets[i] + (e.key === 'ArrowUp' ? -1 : 1), row);
          } else {
            var j = next(i, e.key === 'ArrowLeft' ? -1 : 1);
            buttons[buttons[row][j].disabled ? 1 - row : row][j].focus();
          }
        });
      });
      if (pinned) return;
      strip.addEventListener('pointerenter', function () { highlight(i); });
      strip.addEventListener('pointerleave', function () { highlight(-1); });
      strip.addEventListener('pointerdown', function (e) {
        if (!offsets[i] || active || e.button !== 0 || disposed) return;
        e.preventDefault();
        var box = strip.getBoundingClientRect();
        active = {index:i, id:e.pointerId, y:e.clientY, unit:box.height / H, half:box.top + box.height / 2};
        strip.setPointerCapture(e.pointerId);
        highlight(i);
      });
      strip.addEventListener('pointermove', function (e) {
        if (!active || active.id !== e.pointerId || active.index !== i) return;
        var dy = (e.clientY - active.y) / active.unit;
        draw(i, Math.max(-3 * STEP, Math.min(3 * STEP, Math.round(STEP * offsets[i] + dy))));
      });
      function release(e) {
        if (!active || active.id !== e.pointerId || active.index !== i) return;
        var drag = active;
        active = null;
        var distance = e.clientY - drag.y;
        var delta = Math.abs(distance) < 4 ? (drag.y < drag.half ? -1 : 1) : Math.round(distance / (drag.unit * STEP));
        highlight(-1);
        place(i, offsets[i] + (e.type === 'pointerup' ? delta : 0));
      }
      strip.addEventListener('pointerup', release);
      strip.addEventListener('pointercancel', release);
      strip.addEventListener('lostpointercapture', release);
    }
    for (var i = 0; i < 6; i++) addStrip(i);
    action.addEventListener('click', function () {
      if (disposed || active || api.solved) return;
      if (complete) {
        action.disabled = true;
        return api.done();
      }
      var target = next(0, 1);
      place(target, 0);
      if (!complete) api.hint('One strip is fixed. Follow the edge of the bench across the photo.');
    });
    update();
    return function () {
      disposed = true;
      active = null;
      panel.remove();
    };
  };
})();
