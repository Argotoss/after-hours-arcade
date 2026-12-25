(function () {
  'use strict';

  var stocks = {
    gold: { name: 'Apricot', paper: '#ffedca', stub: '#ffc286', ink: '#163048', seal: '#a83829', sky: ['#30375d', '#a3708b', '#ffbc80'], sun: '#ffeaab', sea: '#27516a', wave: '#8ad4c3', flag: '#f57452' },
    sky:  { name: 'Sea glass', paper: '#f3f2d9', stub: '#a0dfcd', ink: '#10364a', seal: '#095c64', sky: ['#112e56', '#4989a1', '#f7c4a0'], sun: '#ffdf9c', sea: '#1e5266', wave: '#8ee2cb', flag: '#f58a60' },
    pink: { name: 'Wisteria', paper: '#ffebdf', stub: '#e5c1e6', ink: '#302749', seal: '#7e3564', sky: ['#242452', '#8869a2', '#fca591'], sun: '#ffd4ad', sea: '#423e71', wave: '#c4b8ef', flag: '#fe8a9b' }
  };
  var routes = {
    public:  { label: 'PUBLIC FERRY', caption: 'The ferry stops here again. All aboard.' },
    private: { label: 'NIGHT FERRY', caption: 'After dark, look for a light at Slip 04.' },
    home:    { label: 'WAITING ROOM', caption: 'The light stays on. There’s room for everyone.' }
  };
  var icons = {
    star: '<path d="m12 2 2.9 6.5 7.1.8-5.3 4.9 1.6 7-6.3-3.6-6.3 3.6 1.6-7L2 9.3l7.1-.8Z"/>',
    boat: '<path d="M3 13h18l-3 5H6Zm3 0V8h11v5m-8-5V4h5v4M2 21q2.5-2 5 0 2.5-2 5 0 2.5-2 5 0 2.5-2 5 0"/>',
    moon: '<path d="M20.9 14.5A9.2 9.2 0 0 1 9.5 3.1a9.3 9.3 0 1 0 11.4 11.4Z"/><path d="M17 3v6m-3-3h6"/>',
    save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    zoom: '<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    fit: '<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"/>'
  };
  function icon(key) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' + icons[key] + '</svg>';
  }

  window.WakePress = function (root, api) {
    var ending = api.ending === 'private' || api.ending === 'home' ? api.ending : 'public';
    var route = routes[ending];
    var stock = api.color === 'pink' || api.color === 'sky' ? api.color : 'gold';
    var stamp = api.stamp === 'moon' || api.stamp === 'boat' ? api.stamp : 'star';
    var note = String(api.note || '').replace(/\s+/g, ' ').trim();
    var stop = api.stop || 'Merrow Basin';
    var withNote = !!note, enlarged = false, disposed = false;
    var el = document.createElement('section');
    el.className = 'wc-press';
    el.setAttribute('aria-label', 'Ferry ticket printer');
    el.innerHTML =
      '<div class="wcp-bar"><span class="wcp-light"></span><span>Transfer preview</span>' +
        '<button type="button" class="wcp-size" aria-pressed="false">' + icon('zoom') + 'Enlarge</button></div>' +
      '<div class="wcp-bed"><div class="wcp-slot"></div>' +
        '<div class="wcp-scroll" role="region" aria-label="Ticket preview"><canvas width="1920" height="960" role="img"></canvas></div></div>' +
      '<div class="wcp-controls">' +
        '<div class="wcp-group" role="group" aria-label="Paper color"><span>Paper</span></div>' +
        '<div class="wcp-group" role="group" aria-label="Ink stamp"><span>Stamp</span></div>' +
        '<button class="wcp-save" type="button">' + icon('save') + 'Save PNG</button></div>' +
      '<div class="wcp-foot"><label><input type="checkbox" checked> Include my note</label>' +
        '<span class="wcp-status" role="status" aria-live="polite"></span></div>';
    root.appendChild(el);
    var canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d');
    var groups = el.querySelectorAll('.wcp-group'), scroll = el.querySelector('.wcp-scroll');
    var status = el.querySelector('.wcp-status'), check = el.querySelector('input');
    var size = el.querySelector('.wcp-size'), save = el.querySelector('.wcp-save');
    if (!note) check.parentElement.remove();
    var effects = [], timers = [];
    function ping(hz, seconds) {
      if (typeof api.tone === 'function') api.tone(hz, seconds);
    }
    function later(fn, ms) {
      timers.push(window.setTimeout(function () { if (!disposed) fn(); }, ms));
    }
    function move(frames, duration) {
      if (!canvas.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      effects.forEach(function (a) { a.cancel(); });
      effects = [canvas.animate(frames, { duration: duration, easing: 'ease-out' })];
    }
    function feed() {
      move([{ transform: 'translateY(-13px)', opacity: 0.6 }, { transform: 'translateY(3px)', opacity: 1, offset: 0.76 }, { transform: 'translateY(0)' }], 280);
    }
    function render() {
      var message = withNote ? note : route.caption;
      var paper = stocks[stock];
      drawTicket(ctx, paper, stamp, ending, route.label, message, stop, api.punched);
      canvas.textContent = 'Bay transfer. ' + route.label + '. Bellwether Bay, 2004 to ' + stop + ', 2087. Slip 04. ' + message;
      canvas.setAttribute('aria-label', canvas.textContent);
      groups.forEach(function (group, i) {
        group.querySelectorAll('button').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.value === (i ? stamp : stock)));
        });
      });
      status.textContent = paper.name + ' · ' + stamp + ' stamp';
    }
    function choice(i, id, label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.value = id;
      b.title = label;
      b.setAttribute('aria-label', label);
      if (i) b.innerHTML = icon(id);
      else {
        var chip = document.createElement('span');
        chip.style.backgroundColor = stocks[id].stub;
        b.appendChild(chip);
      }
      b.addEventListener('click', function () {
        if (i) stamp = id;
        else stock = id;
        render();
        if (i) {
          move([{ transform: 'scale(1)' }, { transform: 'scale(.982)', offset: 0.24 }, { transform: 'scale(1)' }], 170);
          ping(126, 0.07);
          later(function () { ping(184, 0.035); }, 75);
        } else {
          feed();
          ping(320 + 46 * Object.keys(stocks).indexOf(id), 0.06);
        }
      });
      groups[i].appendChild(b);
    }
    Object.keys(stocks).forEach(function (key) { choice(0, key, stocks[key].name); });
    ['star', 'boat', 'moon'].forEach(function (key) { choice(1, key, key[0].toUpperCase() + key.slice(1)); });
    check.addEventListener('change', function () { withNote = check.checked; render(); ping(490, 0.055); });
    size.addEventListener('click', function () {
      enlarged = !enlarged;
      size.setAttribute('aria-pressed', String(enlarged));
      size.innerHTML = enlarged ? icon('fit') + 'Fit ticket' : icon('zoom') + 'Enlarge';
      scroll.classList.toggle('wcp-large', enlarged);
      scroll.tabIndex = enlarged ? 0 : -1;
      scroll.scrollLeft = scroll.scrollTop = 0;
      if (enlarged) scroll.focus({ preventScroll: true });
    });
    save.addEventListener('click', function () {
      var a = document.createElement('a');
      a.download = 'wake-cache-slip-04-' + ending + '-' + stock + '-' + stamp + '.png';
      a.href = canvas.toDataURL('image/png');
      el.appendChild(a);
      a.click();
      a.remove();
      status.textContent = 'PNG ready · 1920 × 960';
      ping(523, 0.08);
      later(function () { ping(784, 0.12); }, 85);
      feed();
      if (typeof api.hint === 'function') api.hint('Slip 04 transfer printed. Keep it for the crossing.');
    });
    ctx.scale(2, 2);
    render();
    feed();
    return function () {
      disposed = true;
      timers.forEach(function (id) { window.clearTimeout(id); });
      effects.forEach(function (a) { a.cancel(); });
      el.remove();
    };
  };

  function drawTicket(c, p, stamp, ending, service, message, stop, punched) {
    var ink = p.ink, cream = p.paper, tau = Math.PI * 2;
    var sans = 'Arial, Helvetica, sans-serif', mono = '"Courier New", monospace';
    var seed = 41;
    function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function box(x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
    function circle(x, y, r, color, width) {
      c.beginPath(); c.arc(x, y, r, 0, tau);
      if (width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
      else { c.fillStyle = color; c.fill(); }
    }
    function path(points, color, width) {
      c.beginPath(); c.moveTo(points[0], points[1]);
      for (var k = 2; k < points.length; k += 2) c.lineTo(points[k], points[k + 1]);
      if (width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
      else { c.closePath(); c.fillStyle = color; c.fill(); }
    }
    function type(str, x, y, size, color, align, family, weight, max) {
      c.fillStyle = color;
      c.font = (weight || 'bold') + ' ' + size + 'px ' + (family || sans);
      c.textAlign = align || 'left';
      c.fillText(str, x, y, max || 960);
    }
    function spark(x, y, r, color, n) {
      var pts = [];
      for (var k = 0; k < n * 2; k++) {
        var a = Math.PI * k / n - Math.PI / 2, d = k % 2 ? r * (n === 5 ? .46 : .24) : r;
        pts.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      path(pts, color);
    }
    function waves(x, y, w, color, size) {
      c.beginPath(); c.moveTo(x, y);
      for (var k = 0; k < 3; k++) c.bezierCurveTo(x + w * (k + .3) / 3, y - size, x + w * (k + .7) / 3, y + size, x + w * (k + 1) / 3, y);
      c.strokeStyle = color; c.lineWidth = 2.7; c.stroke();
    }
    function illustration() {
      c.save();
      c.translate(32, 80);
      c.beginPath(); c.rect(0, 0, 684, 206); c.clip();
      var dark = '#12273f', lamp = '#ffdb91', night = ending === 'private';
      var sky = c.createLinearGradient(0, 0, 0, 146);
      sky.addColorStop(0, night ? '#101e41' : p.sky[0]);
      sky.addColorStop(.64, night ? p.sky[0] : p.sky[1]);
      sky.addColorStop(1, night ? p.sky[1] : p.sky[2]);
      box(0, 0, 684, 206, sky);
      for (var k = 0; k < 70; k++) {
        circle(random() * 684, random() * 99, .3 + random() * .85, '#fff3ce');
      }
      [[49, 26], [159, 61], [273, 25], [360, 45], [573, 27], [651, 54]].forEach(function (v, i) {
        spark(v[0], v[1], i % 2 ? 4 : 6, cream, 4);
      });
      c.globalAlpha = .12;
      circle(464, 84, 67, p.sun); circle(464, 84, 56, p.sun);
      c.globalAlpha = 1;
      circle(464, 84, 48, night ? '#feebcd' : p.sun);
      for (k = 0; k < 5; k++) box(408, 92 + k * 7, 111, 1.2 + k * .65, night ? p.sky[0] : p.sky[1]);
      c.globalAlpha = .43;
      for (k = 0; k < 15; k++) {
        var px = random() * 684, py = 63 + random() * 56;
        box(px, py, 18 + random() * 72, 1.7, p.sky[2]);
        box(px + 13, py - 4, 9 + random() * 26, 1, p.sky[2]);
      }
      c.globalAlpha = 1;
      path([0, 88, 42, 97, 96, 82, 147, 106, 192, 87, 255, 119, 300, 103, 385, 135, 512, 109, 588, 97, 628, 69, 684, 93, 684, 160, 0, 160], p.sea);
      path([0, 112, 80, 104, 151, 129, 219, 118, 298, 142, 415, 143, 515, 129, 576, 115, 640, 105, 684, 119, 684, 154, 0, 154], ink);
      for (k = 0; k < 30; k++) {
        var x = 482 + k * 7, y = 124 - random() * (x > 545 ? 33 : 10);
        box(x, y, 9, 149 - y, ink);
        for (var j = 0; j < 3; j++) if (random() > .38) box(x + 2, y + 4 + j * 7, 3, 2, p.sun);
      }
      // The beacon on the old shore and the bridge on the new one.
      c.globalAlpha = .21;
      path([86, 61, 249, 40, 260, 74, 86, 66], lamp);
      c.globalAlpha = 1;
      path([0, 115, 37, 119, 65, 107, 100, 110, 142, 140, 180, 145, 0, 150], dark);
      path([69, 112, 78, 70, 93, 70, 101, 112], cream);
      path([73, 96, 75, 85, 95, 85, 98, 96], p.flag);
      box(82, 101, 6, 11, dark); box(84, 74, 4, 7, dark);
      box(72, 67, 26, 4, dark); box(75, 56, 20, 11, dark); box(78, 57, 14, 10, lamp);
      path([71, 56, 85, 46, 99, 56], p.flag);
      path([85, 49, 85, 40], dark, 2);
      circle(85, 61, 4, '#fff9db');
      box(42, 100, 27, 15, p.paper); path([39, 101, 53, 91, 71, 101], p.flag);
      box(49, 104, 7, 11, ink); box(61, 104, 5, 6, lamp);
      [554, 638].forEach(function (a) {
        path([a - 5, 146, a - 2, 68, a + 2, 68, a + 5, 146], dark);
        circle(a, 67, 2, p.flag);
      });
      c.beginPath(); c.moveTo(474, 120); c.quadraticCurveTo(512, 123, 554, 72);
      c.quadraticCurveTo(596, 150, 638, 72); c.quadraticCurveTo(662, 109, 694, 110);
      c.strokeStyle = dark; c.lineWidth = 2; c.stroke();
      for (k = 1; k < 12; k++) {
        var t = k / 12;
        path([554 + t * 84, 72 + 156 * t * (1 - t), 554 + t * 84, 120], dark, 1);
      }
      box(490, 118, 202, 5, dark);
      for (k = 0; k < 18; k++) box(498 + 11 * k, 119, 2.4, 1.6, lamp);
      box(0, 145, 684, 61, p.sea);
      for (k = 0; k < 145; k++) {
        x = random() * 684; y = 146 + random() * 62;
        c.globalAlpha = .18 + random() * .52;
        box(x, y, 3 + random() * 32, random() * 1.7 + .6, x > 417 && x < 495 ? p.sun : k % 3 ? p.wave : dark);
      }
      c.globalAlpha = 1;
      for (k = 0; k < 13; k++) box(440 + random() * 49, 147 + k * 4.8, 8 + random() * 21, 1.7, p.sun);
      for (k = 0; k < 4; k++) {
        x = 193 + k * 20; y = 55 - Math.sin(k) * 13;
        path([x - 7, y - 3, x, y + 1, x + 7, y - 4], dark, 2);
      }
      var home = ending === 'home';
      path([62, 177, 253, 161, 456, 161, 406, 180, 172, 180, 104, 185, 162, 176], p.wave);
      path([200, 185, 338, 182, 422, 185, 330, 189, 282, 188, 240, 191], ink);
      if (home) {
        box(245, 111, 169, 44, cream);
        path([226, 114, 264, 88, 391, 88, 432, 114], p.flag);
        for (k = 0; k < 10; k++) path([266 + k * 13, 90, 237 + k * 20, 113], ink, 1);
        box(225, 112, 208, 5, dark);
        for (k = 0; k < 7; k++) {
          box(253 + k * 22, 120, 17, 26, ink); box(256 + k * 22, 123, 11, 18, lamp);
        }
        box(312, 118, 28, 35, dark); box(317, 123, 18, 30, lamp);
        for (k = 0; k < 2; k++) {
          x = 234 + k * 191;
          circle(x, 135, 9, p.wave); circle(x + 4, 129, 6, p.wave);
          box(x - 1, 135, 2, 15, ink); box(x - 6, 145, 12, 9, p.flag);
        }
        path([236, 110, 236, 81, 265, 100], ink, 2);
        path([236, 81, 208, 86, 236, 92], p.flag);
      } else {
        box(286, 88, 26, 32, p.flag); box(283, 85, 32, 7, dark);
        box(296, 94, 6, 17, cream);
        path([356, 109, 356, 60], dark, 3);
        path([355, 63, 317, 68, 355, 76], p.flag);
        path([353, 75, 265, 117, 244, 117], dark, 1.5);
        for (k = 1; k < 7; k++) circle(353 - k * 13, 76 + k * 6.2, 2.1, lamp);
        path([252, 143, 252, 118, 323, 118, 323, 95, 380, 95, 397, 118, 414, 118, 430, 153], cream);
        box(314, 92, 75, 6, dark);
        path([330, 102, 377, 102, 384, 115, 330, 115], ink);
        box(345, 101, 3, 15, cream); box(362, 101, 3, 15, cream);
        box(242, 116, 178, 6, p.flag);
        box(236, 122, 188, 3, dark);
        for (k = 0; k < 10; k++) {
          x = 257 + k * 16;
          box(x, 130, 12, 14, ink);
          box(x + 2, 132, 8, 9, lamp);
        }
        box(247, 145, 181, 4, p.flag);
      }
      path([202, 152, 380, 152, 407, 146, 472, 146, 448, 172, 225, 172], dark);
      path([221, 167, 451, 167, 446, 174, 231, 174], p.flag);
      for (k = 0; k < 6; k++) circle(244 + k * 17, 160, 2.4, lamp);
      type('04', 426, 162, 15, cream, 'center', mono);
      circle(240, 145, 7, p.flag, 4); circle(240, 145, 5, cream, 1.5);
      path([185, 175, 270, 174, 315, 176, 449, 173, 470, 165, 490, 171, 458, 171, 432, 178, 258, 178], cream);
      [31, 57, 623, 651].forEach(function (a, i) {
        var h = i % 2 ? 183 : 170;
        box(a, h, 11, 46, dark); box(a - 1, h, 13, 4, p.sun);
        box(a + 2, h + 5, 2, 24, p.sea);
      });
      c.restore();
    }
    function seal() {
      var red = p.seal;
      c.save(); c.translate(854, 260); c.rotate(-.16);
      circle(0, 0, 77, red, 4);
      circle(0, 0, 71, red, 1.5);
      circle(0, 0, 48, red, 2.5);
      function arcText(text, start, step, radius) {
        for (var k = 0; k < text.length; k++) {
          c.save(); c.rotate(start + k * step);
          type(text[k], 0, -radius, 15, red, 'center', mono); c.restore();
        }
      }
      arcText('MERROW BASIN', -1.1, .2, 54);
      arcText('2 0 8 7', .54, -.18, -64);
      [-60, 60].forEach(function (x) { spark(x, 8, 7, red, 5); });
      if (stamp === 'star') {
        spark(0, -5, 33, red, 5); spark(0, -5, 19, p.stub, 5);
      } else if (stamp === 'moon') {
        circle(-3, -6, 27, red); circle(9, -15, 23, p.stub);
        spark(14, -11, 12, red, 4); spark(3, -24, 5, red, 4);
      } else {
        path([-33, 2, 33, 2, 24, 16, -24, 16], red);
        box(-21, -16, 42, 17, red); box(-25, -19, 50, 4, red);
        box(-12, -30, 12, 11, red);
        for (var j = 0; j < 3; j++) box(-16 + j * 12, -12, 8, 9, p.stub);
      }
      waves(-23, 26, 46, red, 7); c.restore();
    }
    function noteLines() {
      c.save();
      var font = 'Georgia, "Times New Roman", serif', size = 25, lines;
      var chars = typeof Intl !== 'undefined' && Intl.Segmenter
        ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(message), function (item) { return item.segment; })
        : Array.from(message);
      for (; size >= 14; size--) {
        c.font = 'italic ' + size + 'px ' + font;
        lines = [];
        var line = '';
        for (var k = 0; k < chars.length; k++) {
          var next = line + chars[k];
          if (line && c.measureText(next).width > 609) {
            var cut = line.lastIndexOf(' ');
            if (cut > line.length * .55) {
              lines.push(line.slice(0, cut));
              line = line.slice(cut + 1) + chars[k];
            } else {
              lines.push(line);
              line = chars[k].trimStart();
            }
          } else line = next;
        }
        if (line) lines.push(line);
        if (lines.length <= 2 || (lines.length <= 3 && size <= 19)) break;
      }
      var gap = Math.min(28, 64 / lines.length);
      lines.forEach(function (line, i) {
        type(line, 98, 420 + size * .32 + (i - (lines.length - 1) / 2) * gap, Math.max(14, size), ink, 'left', font, 'italic', 610);
      });
      c.restore();
    }
    c.clearRect(0, 0, 960, 480);
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(12, 0); c.lineTo(733, 0); c.arc(748, 0, 15, Math.PI, 0, true);
    c.lineTo(948, 0); c.quadraticCurveTo(960, 0, 960, 12);
    for (var i = 0; i < 19; i++) c.arc(960, 24 + i * 24, 4, -Math.PI / 2, Math.PI / 2, true);
    c.lineTo(960, 468); c.quadraticCurveTo(960, 480, 948, 480);
    c.lineTo(763, 480); c.arc(748, 480, 15, 0, Math.PI, true);
    c.lineTo(12, 480); c.quadraticCurveTo(0, 480, 0, 468);
    for (i = 18; i >= 0; i--) c.arc(0, 24 + i * 24, 4, Math.PI / 2, -Math.PI / 2, true);
    c.lineTo(0, 12); c.quadraticCurveTo(0, 0, 12, 0); c.closePath(); c.clip();
    box(0, 0, 960, 480, cream); box(748, 0, 212, 480, p.stub);
    c.globalAlpha = .12;
    for (i = -5; i < 66; i++) {
      var sy = i * 8;
      c.beginPath(); c.moveTo(748, sy);
      c.bezierCurveTo(838, sy + 55 * Math.cos(i * .15), 852, sy - 41, 965, sy + 24);
      c.lineWidth = 1; c.strokeStyle = ink; c.stroke();
    }
    c.globalAlpha = 1;
    c.setLineDash([4, 7]); path([748, 20, 748, 460], ink, 1.6); c.setLineDash([]);
    circle(54, 41, 22, ink); spark(54, 33, 9, p.stub, 4);
    waves(39, 46, 30, cream, 6); waves(42, 51, 24, cream, 6);
    type('BAY TRANSFER', 88, 54, 34, ink, 'left', sans, '900', 360);
    box(517, 23, 199, 38, ink);
    type(service, 616, 48, 20, cream, 'center', mono);
    illustration();
    type('2 0 0 4', 33, 315, 18, p.seal, 'left', mono);
    type('2 0 8 7', 714, 315, 18, p.seal, 'right', mono);
    type('Bellwether Bay', 31, 354, 33, ink, 'left', sans, 'bold', 242);
    type(stop, 717, 354, 33, ink, 'right', sans, 'bold', 228);
    circle(301, 343, 5, ink, 2.8);
    path([308, 343, 454, 343], ink, 2.5); path([444, 335, 455, 343, 444, 351], ink, 3);
    circle(375, 343, 17, cream); spark(375, 343, 14, p.seal, 4);
    box(32, 375, 684, 1.6, ink);
    path([38, 407, 77, 407, 77, 433, 38, 433, 38, 407, 57.5, 421, 77, 407], p.seal, 2.5);
    path([38, 433, 51, 419], p.seal, 2); path([77, 433, 64, 419], p.seal, 2);
    noteLines();
    type('S L I P', 854, 48, 24, ink, 'center', mono);
    type('04', 854, 154, 126, ink, 'center', sans, '900', 163);
    seal();
    var serial = 4;
    var content = ending + stamp + p.name;
    for (i = 0; i < content.length; i++) serial = (serial * 31 + content.charCodeAt(i)) % 10000;
    seed = serial + 1;
    for (var bx = 779; bx < 925;) {
      var width = 1 + Math.floor(random() * 5);
      box(bx, 367, width, 43, ink); bx += width + 1 + Math.floor(random() * 4);
    }
    type('04·87·' + String(serial).padStart(4, '0'), 854, 438, 20, ink, 'center', mono);
    if (punched) type('TWO SPOONS · PAID', 854, 460, 13, p.seal, 'center', mono);
    // Seeded grain preserves the same impression when a ticket is reprinted.
    c.globalAlpha = .074;
    for (i = 0; i < 11000; i++) box(random() * 960, random() * 480, .5 + random() * 1.5, .5 + random(), i % 2 ? '#000' : '#fff');
    c.restore();
  }
}());
