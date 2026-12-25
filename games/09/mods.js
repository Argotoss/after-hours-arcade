// Expansion hardware. Draw at the same foot position and scale as drawHardware.
(function () {
  'use strict';

  const ink = '#20192c', black = '#131528', rubber = '#383145', steel = '#706779';
  const silver = '#bdb8b2', ivory = '#fff2cb', copper = '#b05a3e', gold = '#ffbc55';
  const coral = '#ff7047', mint = '#85efbc', jade = '#377365', aqua = '#66cdd0';
  const finishes = [
    ['#fff8d8', '#f7dfb4', '#b68a72'], ['#ffda88', '#f37741', '#9d3b36'],
    ['#d4f4cf', '#5ba5ac', '#3b5f75'], ['#faf1b5', '#a0bb82', '#527263'],
    ['#ffe2de', '#a592c0', '#66547f'], ['#b2a1a0', '#4d5061', '#343247']
  ];
  const lights = ['#70ffad', '#ffb53d', '#62ebeb', '#ff93b9', '#82ffff'];

  globalThis.drawMods = function drawMods(ctx, spec) {
    const { chassis = 1, power = 1, card = 0 } = spec?.board || {};
    if (chassis === 1 && power === 1 && card === 0) return;

    const { type = 'pc', year = 1975, color = 0, parts = [], frame = 0 } = spec;
    const [shine, enamel, shade] = finishes[color] || finishes[0];
    const light = lights[parts[2]] || lights[0];
    const vintage = year < 2000, future = year >= 2020;
    const trim = vintage ? '#d9a577' : future ? '#99d6d3' : silver;
    let paint;
    function r(x, y, w, h, c) {
      if (paint !== c) { ctx.fillStyle = c; paint = c; }
      ctx.fillRect(x, y, w, h);
    }

    function cut(x, y, w, h, n, c) {
      r(x, y + n, w, h - 2 * n, c);
      for (let i = 1; i <= n; i++) {
        r(x + i, y + n - i, w - i * 2, 1, c);
        r(x + i, y + h - n + i - 1, w - i * 2, 1, c);
      }
    }

    function wire(points, c) {
      for (let pass = 0; pass <= 1; pass++) {
        const w = pass ? 1 : 3;
        for (let i = 1; i < points.length; i++) {
          const [x, y] = points[i - 1], [u, v] = points[i];
          const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
          for (let j = 0; j <= steps; j++) {
            r(x + Math.round((u - x) * j / steps) - 1 + pass,
              y + Math.round((v - y) * j / steps) - 1 + pass, w, w, pass ? c : ink);
          }
        }
      }
    }

    function screw(x, y) {
      r(x, y, 3, 3, ink);
      r(x, y, 2, 1, ivory);
      r(x + 1, y + 1, 2, 1, steel);
    }

    function fan(x, y) {
      cut(x - 7, y - 7, 15, 15, 4, ink);
      cut(x - 6, y - 6, 13, 13, 4, steel);
      cut(x - 5, y - 5, 11, 11, 3, black);
      // Swept blades, in two positions a half blade pitch apart.
      for (const d of [-1, 1]) {
        if (frame % 2) {
          r(x + d * 2 - 1, y - d * 3, 3, 2, trim);
          r(x - d * 3, y - d * 2 - 1, 2, 3, trim);
          r(x + d - 1, y - d * 2, 2, 2, steel);
          r(x - d * 2, y - d - 1, 2, 2, steel);
        } else {
          r(x - d - 1, y - d * 4, 3, 2, trim);
          r(x - d * 4, y + d - 1, 2, 3, trim);
          r(x - 1, y - d * 2, 2, 2, steel);
          r(x - d * 2, y - 1, 2, 2, steel);
        }
      }
      cut(x - 2, y - 2, 5, 5, 1, ink);
      cut(x - 1, y - 1, 3, 3, 1, coral);
      r(x, y - 1, 1, 1, ivory);
    }

    // The inside rail bites into the case rim. The outer edge is free to
    // change shape without covering a screen, drive, keypad or controller.
    function enclosure(x, y, h, right = false) {
      if (chassis === 1) return;
      const edge = right ? x : x + 13, outside = right ? x + 13 : x;
      const end = y + h;
      cut(edge, y, 4, h, 1, ink);
      r(edge + 1, y + 1, 2, h - 2, shade);
      if (chassis === 0) {
        // Bare board between two metal crosspieces, with loose jumper leads.
        const pcb = right ? x + 2 : x + 5;
        cut(pcb, y + 3, 10, h - 6, 1, ink);
        r(pcb + 1, y + 4, 8, h - 8, jade);
        r(pcb + 2, y + 5, 1, h - 10, '#9cc575');
        for (let j = y + 9; j < end - 14; j += 14) {
          for (let k = 0; k < 4; k++) r(pcb + 1, j + k * 2, 8, 1, gold);
          r(pcb + 2, j - 1, 6, 9, ink);
          r(pcb + 3, j, 4, 1, steel);
          r(pcb + 3, j + 2, 1, 1, ivory);
          r(pcb + 5, j + 10, 3, 2, coral);
        }
        const a = outside + 1, b = pcb + 4, mid = y + Math.floor(h / 2);
        wire([[b, y + 5], [a, y + 11], [a, mid - 5], [b, mid + 1]], coral);
        wire([[b, mid - 2], [a, mid + 5], [a, end - 10], [b, end - 5]], aqua);
        for (const j of [y, end - 6]) {
          cut(x + 1, j, 16, 6, 1, ink);
          r(x + 2, j + 1, 13, 3, trim);
          r(x + 2, j + 1, 8, 1, ivory);
          screw(edge, j + 1);
        }
      } else if (chassis === 2) {
        // A continuous rubber seal and soft, quilted acoustic insert.
        cut(x, y, 17, h, 4, ink);
        cut(x + 1, y + 1, 15, h - 3, 4, shade);
        cut(x + 1, y + 1, 13, h - 5, 4, enamel);
        r(x + 2, y + 5, 1, h - 13, shine);
        r(x + 4, y + 2, 7, 1, shine);
        cut(x + 4, y + 7, 9, h - 14, 3, ink);
        cut(x + 5, y + 8, 7, h - 17, 2, '#4b4b60');
        for (let j = y + 11; j < end - 12; j += 5) {
          r(x + 6, j, 2, 2, rubber);
          r(x + 9, j + 2, 2, 2, rubber);
          r(x + 6, j + 2, 2, 1, steel);
        }
        r(x + 6, end - 6, 5, 2, ink);
        r(x + 7, end - 6, 3, 1, mint);
      } else if (chassis === 3) {
        // The copper spreader shows through the gaps between cooling fins.
        cut(x + 2, y + 1, 13, h - 2, 2, ink);
        r(x + 5, y + 3, 7, h - 6, copper);
        r(x + 6, y + 3, 2, h - 6, gold);
        for (let j = y + 1; j <= end - 4; j += 4) {
          r(x, j, 17, 3, ink);
          r(x + 1, j, 14, 2, steel);
          r(x + 1, j, 11, 1, silver);
          r(x + 1, j, 3, 1, ivory);
        }
        fan(x + 8, y + 11);
        fan(x + 8, end - 12);
      }
    }

    // A second view of the same construction along an unused lip of the
    // original housing. Keep the four rows clear of glass and controls.
    function seam(x, y, w) {
      if (chassis === 1) return;
      cut(x, y, w, 4, 1, ink);
      if (chassis === 0) {
        r(x + 2, y + 1, w - 4, 2, jade);
        r(x + 2, y + 1, 7, 1, coral);
        r(x + w - 9, y + 2, 7, 1, aqua);
        for (let i = 9; i < w - 9; i += 3) r(x + i, y + 1, 2, 2, gold);
      } else if (chassis === 2) {
        r(x + 1, y + 1, w - 2, 2, rubber);
        r(x + 2, y + 1, w - 4, 1, steel);
        r(x + w - 8, y + 1, 4, 1, mint);
      } else if (chassis === 3) {
        for (let i = 2; i < w - 2; i += 4) {
          r(x + i, y, 2, 4, steel);
          r(x + i, y, 1, 3, silver);
          r(x + i, y, 2, 1, ivory);
        }
      }
    }

    // x is the attachment point. Small cells sit flush against that point.
    function supply(x, y, left = false) {
      if (power === 1) return;
      const w = power === 0 ? 12 : power === 2 ? 18 : 15;
      if (left) x -= w - 1;
      const lug = left ? x + w - 4 : x;
      r(lug, y + 3, 4, 14, ink);
      for (const j of [5, 9, 13]) r(lug, y + j, 4, 2, gold);
      if (!left) x += 2;
      if (power === 0) {
        // A short, replaceable cell with a brass terminal and a pull strap.
        r(x + 2, y + 2, 6, 4, ink);
        r(x + 3, y + 3, 4, 2, gold);
        cut(x, y + 5, 10, 13, 2, ink);
        r(x + 1, y + 7, 8, 9, shade);
        r(x + 1, y + 6, 7, 8, enamel);
        r(x + 2, y + 6, 4, 1, shine);
        r(x + 1, y + 10, 8, 4, rubber);
        r(x + 3, y + 11, 4, 2, gold);
      } else if (power === 2) {
        cut(x, y, 16, 19, 2, ink);
        r(x + 2, y + 1, 12, 2, steel);
        r(x + 2, y + 2, 6, 15, copper);
        for (let i = 0; i < 5; i++) {
          r(x + 1, y + 3 + i * 3, 8, 2, coral);
          r(x + 2, y + 3 + i * 3, 3, 1, ivory);
        }
        for (const j of [3, 11]) {
          r(x + 10, y + j, 4, 6, rubber);
          r(x + 10, y + j, 4, 2, silver);
          r(x + 11, y + j + 3, 2, 1, gold);
        }
      } else if (power === 3) {
        cut(x, y + 1, 13, 17, 3, ink);
        cut(x + 1, y + 2, 11, 14, 2, jade);
        r(x + 3, y + 2, 6, 1, mint);
        for (let i = 0; i < 3; i++) {
          r(x + 3 + i * 3, y + 5, 2, 6, ink);
          r(x + 3 + i * 3, y + 6, 1, 5, aqua);
        }
        r(x + 3, y + 13, 7, 2, mint);
        r(x + 3, y + 13, 3, 1, ivory);
      }
    }

    function synth(x, y) {
      // Two patch sockets, an eight-channel level meter and one octave of keys.
      for (const i of [4, 11]) {
        r(x + i, y, 5, 5, ink);
        r(x + i + 1, y + 1, 3, 2, gold);
      }
      cut(x, y + 3, 27, 22, 3, ink);
      cut(x + 1, y + 4, 25, 19, 2, vintage ? copper : '#67527d');
      r(x + 2, y + 5, 1, 15, vintage ? gold : '#cda3d2');
      r(x + 3, y + 5, 21, 17, black);
      const levels = [2, 4, 6, 3, 5, 2, 4, 3];
      for (let i = 0; i < 8; i++) {
        const h = levels[(i + frame) % 8];
        r(x + 4 + 2 * i, y + 12 - h, 1, h, vintage ? gold : mint);
        if (h > 4) r(x + 4 + 2 * i, y + 12 - h, 1, 2, coral);
      }
      r(x + 20, y + 7, 3, 4, steel);
      r(x + 21, y + 6, 1, 3, ivory);
      for (let i = 0; i < 7; i++) {
        r(x + 3 + 3 * i, y + 14, 2, 7, silver);
        r(x + 3 + 3 * i, y + 14, 2, 6, ivory);
      }
      for (const i of [5, 8, 14, 17, 20]) r(x + i, y + 14, 2, 4, ink);
    }

    function mathChip(x, y) {
      cut(x, y, 27, 25, 2, ink);
      cut(x + 1, y + 1, 25, 22, 1, jade);
      for (let i = 0; i < 7; i++) {
        r(x + 4 + 3 * i, y + 2, 1, 20, gold);
        r(x + 2, y + 3 + 3 * i, 23, 1, gold);
      }
      cut(x + 4, y + 3, 19, 18, 2, ink);
      cut(x + 5, y + 4, 17, 15, 1, vintage ? ivory : steel);
      r(x + 6, y + 5, 2, 2, copper);
      r(x + 8, y + 6, 11, 11, ink);
      if (vintage) {
        r(x + 9, y + 7, 9, 9, copper);
        r(x + 9, y + 7, 8, 7, gold);
        r(x + 10, y + 7, 5, 2, ivory);
        r(x + 10, y + 9, 2, 2, ivory);
      } else {
        for (const i of [9, 14]) for (const j of [7, 12]) {
          r(x + i, y + j, 4, 4, future ? aqua : gold);
          r(x + i, y + j, 3, 1, ivory);
        }
      }
    }

    function modem(x, y) {
      // On a tall tower the aerial folds flat against its swivel.
      const mast = Math.min(vintage ? 21 : 15, y + 145);
      if (mast < 8) {
        wire([[x + 19, y + 6], [x + 19, y - 2], [x + 15, y - 4], [x + 4, y - 4]], trim);
        cut(x + 2, y - 6, 12, 5, 1, ink);
        r(x + 4, y - 5, 8, 2, aqua);
      } else {
        wire([[x + 19, y + 6], [x + 19, y], [x + 24, y - mast]], silver);
        cut(x + 22, y - mast - 2, 5, vintage ? 5 : 10, 2, ink);
        r(x + 23, y - mast - 1, 3, 3, vintage ? coral : aqua);
      }
      cut(x + 15, y + 1, 9, 8, 2, ink);
      r(x + 17, y + 2, 5, 3, trim);
      cut(x, y + 5, 27, 20, 3, ink);
      cut(x + 1, y + 6, 25, 17, 2, vintage ? '#83504a' : steel);
      r(x + 3, y + 7, 21, 7, black);
      r(x + 4, y + 8, 19, 4, vintage ? gold : aqua);
      for (let i = 0; i < 6; i++) r(x + 5 + i * 3, y + 8, 1, i % 2 + 1, ink);
      r(x + 17, y + 7, 1, 6, '#d73e37');
      for (let i = 0; i < 3; i++) r(x + 4, y + 16 + i * 2, 10, 1, ink);
      cut(x + 16, y + 14, 8, 8, 2, ink);
      cut(x + 17, y + 15, 6, 5, 1, trim);
      r(x + 20, y + 15, 1, 3, ink);
    }

    function video(x, y) {
      // Copper heat pipes, two banks of VRAM and a faceted silicon cube.
      for (const i of [4, 13]) {
        cut(x + i, y, 8, 8, 2, ink);
        cut(x + i + 1, y + 1, 6, 6, 1, gold);
        r(x + i + 2, y + 1, 3, 1, ivory);
        r(x + i + 3, y + 2, 2, 3, copper);
      }
      cut(x, y + 3, 27, 20, 2, ink);
      r(x + 1, y + 4, 25, 17, '#52477f');
      cut(x + 2, y + 5, 16, 15, 2, black);
      for (let j = 0; j < 3; j++) {
        r(x + 9 - j * 2, y + 6 + j, 2 + j * 4, 1, ivory);
        const w = j === 2 ? 1 : 2;
        r(x + 5 + j * 2, y + 9 + j, w, 7, aqua);
        r(x + 15 - j * 2 - w, y + 9 + j, w, 7, '#c887f1');
      }
      r(x + 7, y + 9, 6, 1, ivory);
      r(x + 9, y + 10, 2, 1, ivory);
      for (const j of [6, 14]) {
        for (let i = 0; i < 3; i++) r(x + 19, y + j + i * 2, 6, 1, silver);
        r(x + 20, y + j - 1, 4, 7, ink);
        r(x + 21, y + j, 2, 1, steel);
      }
      [coral, mint, '#72b7ff'].forEach((c, i) => {
        cut(x + 3 + 7 * i, y + 20, 6, 5, 1, ink);
        r(x + 4 + 7 * i, y + 21, 4, 3, c);
        r(x + 5 + 7 * i, y + 22, 2, 1, black);
      });
    }

    function switches(x, y) {
      // Differently shaped switches can be distinguished by touch.
      cut(x + 3, y + 1, 21, 10, 2, ink);
      r(x + 5, y + 2, 17, 6, steel);
      for (let i = 0; i < 4; i++) r(x + 6 + 2 * i, y + 3, 1, 4, ink);
      r(x + 16, y + 3, 5, 2, light);
      cut(x, y + 6, 27, 19, 4, ink);
      cut(x + 1, y + 7, 25, 16, 3, copper);
      cut(x + 1, y + 7, 24, 14, 3, gold);
      cut(x + 2, y + 8, 12, 13, 4, ink);
      cut(x + 3, y + 9, 10, 10, 3, '#ad3740');
      cut(x + 3, y + 8, 10, 9, 3, '#fa5944');
      r(x + 5, y + 10, 5, 2, ivory);
      cut(x + 15, y + 9, 10, 11, 2, ink);
      r(x + 16, y + 10, 8, 8, jade);
      r(x + 16, y + 9, 8, 7, aqua);
      for (const i of [17, 20]) for (const j of [10, 13]) r(x + i, y + j, 2, 2, ivory);
    }

    // Upright cards seat in a top socket. Side modules clip onto two lugs
    // with an exposed row of gold fingers between the housing and the card.
    function expansion(x, y, upright = false) {
      if (!card) return;
      if (upright) {
        cut(x + 1, y + 22, 25, 6, 2, ink);
        r(x + 3, y + 24, 21, 3, shade);
        r(x + 4, y + 24, 18, 1, shine);
        for (let i = 0; i < 6; i++) r(x + 5 + 3 * i, y + 25, 2, 2, gold);
      } else {
        r(x - 7, y + 7, 9, 15, ink);
        r(x - 6, y + 8, 3, 13, enamel);
        for (let i = 0; i < 4; i++) r(x - 3, y + 9 + i * 3, 4, 2, gold);
        r(x - 6, y + 8, 2, 3, shine);
        r(x - 6, y + 18, 3, 3, shade);
      }
      if (card === 1) synth(x, y);
      else if (card === 2) mathChip(x, y);
      else if (card === 3) modem(x, y);
      else if (card === 4) video(x, y);
      else if (card === 5) switches(x, y);
    }

    ctx.save();
    try {
      if (type === 'console') {
        if (year < 2000) {
          enclosure(-109, -76, 40);
          seam(-31, -78, 42);
          supply(92, -76);
          expansion(60, -124, true);
        } else {
          enclosure(-91, -123, 86);
          seam(-72, -19, 42);
          supply(42, -81);
          expansion(49, year < 2020 ? -111 : -119);
        }
      } else if (type === 'phone') {
        if (year < 2007) {
          const early = year < 1994;
          enclosure(early ? -59 : -63, early ? -111 : -126, early ? 70 : 85);
          seam(-49, -6, 34);
          supply(early ? 49 : 43, -72);
          expansion(early ? 55 : 49, early ? -108 : -114);
        } else {
          const fold = year >= 2026;
          enclosure(fold ? -99 : -77, -82, 63);
          seam(fold ? -74 : -53, -11, fold ? 38 : 24);
          supply(fold ? -83 : -61, -134, true);
          expansion(fold ? 76 : 36, fold ? -84 : -101);
        }
      } else if (type === 'wearable') {
        if (year >= 2015) {
          // Short stepped lugs follow the round case back to its bezel.
          if (chassis !== 1) for (const y of [-94, -57]) {
            cut(-70, y, 11, 7, 1, ink);
            r(-68, y + 1, 7, 4, shade);
            r(-67, y + 1, 6, 1, shine);
          }
          enclosure(-81, -96, 46);
        } else {
          enclosure(-85, -108, 72);
          seam(-52, -35, 30);
        }
        supply(-40, -24, true);
        expansion(83, -87);
      } else if (type === 'neural') {
        enclosure(-109, -84, 54);
        for (const x of [-55, 11]) seam(x, -92, 30);
        supply(-76, -112, true);
        expansion(76, -121, true);
      } else if (year >= 1999) {
        // The wide monitor leaves exactly one card's width above the tower.
        enclosure(93, -108, 55, true);
        seam(-56, -31, 38);
        supply(53, -49, true);
        expansion(year >= 2025 ? 83 : 68, -141, true);
      } else {
        enclosure(-95, -128, 65);
        seam(-68, -52, 46);
        supply(-92, -52, true);
        if (card) wire([[76, -95], [83, -95], [87, -91], [87, -82]], steel);
        expansion(80, -87, true);
      }
    } finally {
      ctx.restore();
    }
  };
})();
