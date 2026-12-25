/* Recovered fittings, drawn in 520 by 270 field-book coordinates. */
(function () {
  'use strict';

  const ink = '#183737', dark = '#102d30', teal = '#417b76', mint = '#a4bca7';
  const brass = '#c69950', gold = '#f6d88e', red = '#bf4930', paper = '#f3e5bf';
  const white = '#fff6db', tau = Math.PI * 2;

  window.MaydayExhibit = function (ctx, id) {
    let seed = 724;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function draw(shape, fill, stroke = ink, width = 2) {
      const p = typeof shape === 'string' ? new Path2D(shape) : shape;
      if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
      return p;
    }
    function line(p, color = ink, width = 1.4) { draw(p, null, color, width); }
    function oval(x, y, rx, ry, fill, stroke, width) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, 0, 0, tau);
      return draw(p, fill, stroke, width);
    }
    function disc(x, y, r, ...args) { return oval(x, y, r, r, ...args); }
    function rect(x, y, w, h, r, ...args) {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      return draw(p, ...args);
    }
    function gradient(x, y, w, h, ...colors) {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
      return g;
    }
    function metal(x, w) { return gradient(x, 0, w, 0, '#735436', brass, gold, brass, '#795131'); }
    function enamel(y, h) { return gradient(0, y, 0, h, mint, teal, '#255352'); }
    function local(x, y, rotation, fn) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      fn();
      ctx.restore();
    }
    function stamp(s, x, y, size, color = ink, align = 'center') {
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px "Courier New",monospace';
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(s, x, y);
    }
    // Uneven pen strokes, dry stipple and small chips stay fixed on redraw.
    function hatch(p, x, y, w, h, gap = 5, color = '#102c3060') {
      ctx.save();
      ctx.clip(p);
      const lines = new Path2D();
      for (let i = 0; i < w + h; i += gap) {
        lines.moveTo(x + i, y);
        lines.lineTo(x + i - h * .72 + random() * 2, y + h);
      }
      line(lines, color, .85);
      ctx.restore();
    }
    function wear(p, x, y, w, h, count = 110) {
      ctx.save();
      ctx.clip(p);
      for (let i = 0; i < count; i++) {
        const a = x + w * random(), b = y + h * random(), k = random();
        const c = i % 3 === 0 ? '#fff1be96' : '#102e3059';
        oval(a, b, .45 + k * k * 1.7, .35 + k * .65, c, null);
        if (k > .89) line('M' + a + ' ' + b + 'l' + (random() * 10 + 3) + ' -2', c, .8);
      }
      ctx.restore();
    }
    function screw(x, y, r = 4) {
      disc(x, y + 1, r + 1, dark, null);
      disc(x, y, r, gold, ink, 1);
      local(x, y, random() * Math.PI, () => line('M-' + r * .8 + ' 0h' + r * 1.6, ink, 1.3));
    }
    function shadow(x, y, w, h) {
      const p = oval(x, y, w, h, '#28433d16', null);
      hatch(p, x - w, y - h, w * 2, h * 2, 4, '#243f3d54');
      oval(x, y - 2, w * .78, h * .58, '#243f3d23', null);
    }
    function register(x, y, time) {
      local(x, y, 0, () => {
        rect(0, 0, 111, 29, 4, enamel(0, 29), ink, 2.2);
        rect(10, 4, 91, 20, 2, dark, brass, 1.2);
        for (const pos of [6, 105]) screw(pos, 14, 2.7);
        for (let i = 0; i < time.length; i++) {
          const pos = 20.5 + i * 10;
          if (time[i] !== ':') rect(pos - 4.5, 6, 9, 16, 1, '#3a4840', null);
          stamp(time[i], pos, 15, 15, white);
        }
      });
    }
    function grid(x, y, w, h, step = 12) {
      const p = new Path2D();
      for (let i = 0; i <= w; i += step) { p.moveTo(x + i, y); p.lineTo(x + i, y + h); }
      for (let j = 0; j <= h; j += step) { p.moveTo(x, y + j); p.lineTo(x + w, y + j); }
      line(p, '#46655d50', .75);
    }
    function glass() {
      shadow(263, 225, 203, 17);
      local(-4, 11, -.043, () => {
        const bed = rect(59, 49, 407, 173, 15, enamel(49, 173), ink, 3);
        hatch(bed, 52, 164, 425, 66);
        wear(bed, 59, 49, 407, 173, 260);
        rect(75, 58, 376, 150, 8, dark);
        rect(92, 48, 343, 164, 3, gradient(90, 0, 350, 0, '#ba9b69', white, paper, '#ddc796'));
        grid(111, 65, 295, 132);
        for (let i = 0; i < 21; i++) {
          const x = 119 + i * 14;
          for (const y of [53, 201]) rect(x, y, 6, 5, 1.3, '#4d5647', null);
        }
        line('M112 173H409', teal, 2.4);
        stamp('0', 128, 164, 17);
        stamp('FT', 128, 101, 12);
        stamp('04:17:12', 287, 188, 14, red);
        for (const x of [81, 415]) {
          rect(x, 40, 27, 180, 7, metal(x, 27));
          for (const y of [35, 205]) {
            rect(x - 5, y, 37, 19, 4, enamel(y, 19));
            screw(x + 13, y + 9);
          }
          for (let y = 61; y < 201; y += 6) line('M' + x + ' ' + y + 'h5', ink, .9);
        }
        const scratch = 'M108 74L132 78 145 82 151 83 179 93 204 101 226 112 239 114 260 126 281 134 303 147 321 156 344 173Q355 181 355 194L357 211';
        line(scratch, white, 6);
        line(scratch, '#773b29', 3.8);
        line(scratch, red, 2);
        draw('M387 72L407 83 351 175 344 173 346 163Z', brass);
        line('M388 81L348 164', gold, 3);
        disc(398, 71, 22, dark);
        disc(398, 68, 18, metal(380, 36));
        screw(398, 68, 8);
        disc(344, 173, 4, red, ink, 1);
        line('M336 163Q326 182 346 184M355 180Q361 165 346 162', red, 1.6);
        for (const x of [67, 457]) for (const y of [63, 206]) screw(x, y, 3);
      });
    }

    function gear() {
      shadow(255, 222, 209, 15);
      const shell = draw('M28 117L70 68Q97 42 150 42L386 42 456 70 486 113 468 195 422 214 103 217 50 193Z', enamel(40, 175), ink, 3);
      hatch(shell, 24, 126, 470, 95);
      wear(shell, 30, 42, 455, 178, 290);
      draw('M59 125L93 78Q101 65 139 62L388 62 435 84 455 126 444 185H77Z', dark);
      for (let x = 119; x <= 399; x += 35) {
        line('M' + x + ' 64l-16 118', '#3b5f58', 8);
        line('M' + x + ' 64l-16 118', '#71918a', 1);
      }
      for (let x = 130; x < 387; x += 18) screw(x, 51, 2.6);
      line('M41 118L82 71Q97 53 119 52M393 52L449 76 475 114', paper, 2);
      draw('M172 113L372 84 407 96 392 117 172 142Z', '#aaad93');
      draw('M254 111L389 91 371 106 255 125Z', dark, ink, 1);
      draw('M299 106L353 151 365 149 322 98Z', brass);
      disc(389, 100, 19, metal(370, 38));
      screw(389, 100, 9);
      disc(181, 124, 66, '#374c48', dark, 3);
      disc(174, 123, 65, gradient(0, 60, 0, 126, '#51645a', '#203537', '#17282a'), dark, 3);
      for (let i = 0; i < 56; i++) {
        local(174, 123, i * tau / 56, () => {
          line('M-3 -64L2 -58 2 -55', '#0c2529', 2);
          line('M-1 -64L4 -59', '#75887a', .8);
        });
      }
      disc(174, 123, 49, null, '#93a38c', 1);
      disc(174, 123, 37, mint, dark, 4);
      disc(174, 123, 31, teal, ink, 1);
      for (let i = 0; i < 8; i++) {
        local(174, 123, i * tau / 8, () => oval(0, -23, 5, 6, dark, paper, .9));
      }
      disc(174, 123, 14, brass);
      screw(174, 123, 7);
      // Closed doors seen edge-on through the cutaway.
      draw('M51 177L111 184H387L470 173 467 199 409 217 119 221 52 199Z', enamel(179, 39));
      line('M56 181L110 188H390L464 177', white, 2.5);
      for (const x of [105, 388]) {
        local(x, 0, 0, () => {
          line('M0 185L-3 215', dark, 2.5);
          draw('M-20 142H-4V165Q-4 174 7 172L8 161H19L21 173Q20 184 4 184H-6Q-20 183 -20 167Z', brass);
          line('M-16 154V167Q-16 179 -5 179H5', gold, 2.4);
          disc(-12, 144, 10, mint);
          screw(-12, 144, 4);
          screw(12, 167, 4);
          draw('M-16 191L15 192 14 204 -15 203Z', red, ink, 1);
          line('M-13 195L12 196', '#f8ae73', 1.4);
        });
      }
      draw('M138 213L241 202 286 208 351 199 368 206 435 204 387 213 291 222 225 217Z', '#e3d6af', ink, 1.6);
      draw('M153 214L241 209 285 215 381 205 424 205 292 224 224 218Z', ink, null);
      for (let i = 0; i < 25; i++) {
        local(227 + random() * 110, 214 + random() * 7, random(), () => {
          const r = 1.5 + random() * 2.7;
          rect(-r, -r, 2 * r, 2 * r, .4, white, teal, .65);
        });
      }
    }

    function engine() {
      shadow(263, 226, 205, 14);
      // Bent, stationary fan behind the common pipe.
      disc(371, 130, 102, enamel(28, 207), ink, 3);
      disc(371, 130, 94, dark, paper, 1.6);
      for (let i = 0; i < 13; i++) {
        local(371, 130, i * tau / 13, () => {
          const vane = draw('M-8 -15Q-22 -49 -13 -84L12 -90 19 -79 8 -68Q-2 -49 7 -16Z',
            gradient(-15, 0, 32, 0, '#284e4f', '#91afa0', '#507469'), ink, 1.3);
          hatch(vane, -20, -83, 40, 52, 4);
          line('M-12 -83L8 -68 18 -79', paper, 1);
          screw(0, -98, 2.7);
        });
      }
      disc(371, 130, 30, teal);
      disc(371, 130, 20, metal(351, 40));
      screw(371, 130, 9);
      const bracket = draw('M115 53H197L191 203H113Z', enamel(53, 153), ink, 2.6);
      hatch(bracket, 115, 59, 86, 145);
      for (const y of [71, 185]) screw(151, y, 9);
      const pipes = 'M50 128H218Q240 128 250 103L263 73Q269 57 290 57H333M218 128Q240 128 250 153L263 183Q269 199 290 199H333';
      for (const [dy, color, width] of [[0, ink, 38], [0, '#885634', 32], [-3, brass, 25], [-8, gold, 8], [-9, white, 2]]) {
        local(0, dy, 0, () => line(pipes, color, width));
      }
      for (const [x, y] of [[49, 128], [88, 128], [214, 128], [293, 57], [293, 199]]) {
        rect(x - 10, y - 23, 20, 46, 3, enamel(y - 23, 46));
        line('M' + (x - 6) + ' ' + (y - 19) + 'v37', paper, 1.5);
        screw(x, y, 3.4);
      }
      for (const y of [57, 199]) {
        disc(334, y, 33, brass, ink, 3);
        disc(334, y, 27, paper);
        for (let i = -5; i <= 5; i++) local(334, y, i * .41, () => line('M0 -22v5'));
        line('M334 ' + y + 'l-19 10', red, 3);
        disc(334, y, 4, dark);
        stamp('0', 333, y + 15, 12);
      }
      draw('M114 94H136V162H114Q104 128 114 94Z', metal(109, 29));
      screw(124, 101);
      screw(124, 155);
      for (let i = 0; i < 15; i++) {
        const x = 136 + random() * 33, y = 115 + random() * 27;
        line('M' + x + ' ' + y + 'l' + (5 + random() * 19) + ' -3', i % 2 ? white : '#795537', 1);
      }
      draw('M135 120L152 126 166 121 161 128 184 133 159 131 147 136 151 130 135 126Z', dark, red, 1.9);
      line('M134 110Q157 98 184 113Q202 135 178 146Q155 157 136 143', red, 1.8);
      register(97, 197, '04:16:42');
    }

    function cabin() {
      shadow(245, 231, 207, 15);
      local(-4, 10, -.047, () => {
        rect(64, 51, 293, 180, 17, dark, ink, 3);
        const deck = rect(58, 42, 293, 177, 14, enamel(42, 178), ink, 3);
        hatch(deck, 58, 157, 295, 64);
        wear(deck, 59, 43, 290, 173, 260);
        for (const x of [72, 336]) for (const y of [56, 205]) screw(x, y);
        rect(245, 65, 81, 72, 6, '#2e5856');
        for (let i = 0; i < 7; i++) {
          const x = 253 + i * 10;
          line('M' + x + ' 76v50', mint, 4);
          line('M' + x + ' 75v50', dark, 3);
        }
        // Wire passes around the capstan and through the reading head.
        line('M154 63L263 147Q291 168 259 192L164 199', dark, 3.2);
        line('M154 63L263 147Q291 168 259 192L164 199', gold, 1.3);
        disc(256, 169, 21, dark);
        disc(256, 169, 16, metal(240, 32));
        screw(256, 169, 6);
        rect(197, 181, 37, 28, 4, brass);
        rect(201, 188, 29, 13, 2, ink);
        line('M201 197L231 195', gold, 1.8);
        disc(157, 131, 80, dark);
        disc(154, 127, 78, metal(76, 156));
        disc(154, 127, 71, '#533f2c');
        for (let r = 28; r <= 70; r += 1.7)
          disc(154, 127, r, null, r % 4 < 2 ? '#eeae65' : '#bf7944', 1);
        for (let i = 0; i < 6; i++) {
          local(154, 127, i * tau / 6 + .2, () => {
            draw('M-16 -15L-11 -64 -19 -72 19 -72 11 -64 16 -15Z', '#d2c399', ink, 1.5);
            line('M-9 -63L-13 -21', white, 2);
            rect(-4, -59, 8, 24, 4, '#715634', ink, 1.2);
          });
        }
        disc(154, 127, 73, null, gold, 4);
        disc(154, 127, 28, enamel(99, 56));
        disc(154, 127, 17, metal(137, 34));
        screw(154, 127, 9);
        rect(282, 146, 46, 26, 3, paper, ink, 1.4);
        stamp('INT', 305, 159, 16);
        register(234, 188, '04:17:04');
      });
      const cord = 'M453 188C497 214 449 253 397 242L346 231Q332 225 352 199';
      line(cord, dark, 8);
      line(cord, teal, 3);
      disc(352, 199, 7, brass);
      disc(352, 199, 4, dark);
      for (let i = 0; i < 16; i++) {
        local(342 + i * 6, 229 + i * 1.2, .22, () => {
          oval(0, 0, 4.7, 9.5, '#254546', dark, 1.6);
          line('M-2 -6Q2 -9 3 -2', mint, 1);
        });
      }
      local(374, 122, .91, () => {
        const phone = draw('M-115 18L-112 -10Q-109 -33 -78 -35Q0 -47 78 -35Q109 -33 112 -10L115 18 67 18 58 -3Q0 -14 -58 -3L-67 18Z',
          gradient(0, -40, 0, 55, '#527976', '#243f3d', dark), dark, 3);
        hatch(phone, -116, -20, 232, 44, 4, '#071e2399');
        wear(phone, -110, -39, 220, 49, 90);
        line('M-103 -10Q-99 -27 -73 -29Q0 -40 73 -29Q96 -27 102 -12', mint, 2);
        line('M-52 -16Q0 -26 52 -16', '#789088', 1);
        rect(-26, -32, 52, 16, 5, dark, mint, 1);
        rect(-20, -30, 40, 11, 3, red, null);
        for (const x of [-91, 91]) {
          rect(x - 25, 0, 50, 16, 6, metal(x - 25, 50));
          rect(x - 31, 10, 62, 22, 8, enamel(10, 22), dark, 2.7);
          for (let i = -24; i <= 24; i += 4) line('M' + (x + i) + ' 14v10', dark, 1.3);
          oval(x, 29, 29, 9, dark);
          oval(x, 29, 21, 5, '#58736a', ink, 1);
          for (let i = -14; i <= 14; i += 7) disc(x + i, 29, 1.7, dark, null);
        }
      });
    }

    function aerial() {
      shadow(252, 227, 197, 15);
      // Foil aerial and its feed-through, behind the removed buffer cover.
      draw('M74 144L126 102 180 24Q187 14 219 19L238 118 274 144Z', dark);
      const fin = draw('M66 141L119 101 175 23Q182 15 211 17L230 115 267 141Z',
        gradient(100, 50, 135, 80, '#eee1b9', '#93b4a1', teal), ink, 2.8);
      hatch(fin, 160, 21, 88, 123, 5);
      wear(fin, 68, 18, 196, 120, 110);
      draw('M162 41L175 23Q182 15 211 17L215 39Z', red, ink, 1.3);
      line('M82 136L128 105 165 49', white, 2.4);
      line('M150 91L192 51 203 112', teal, 1);
      rect(49, 134, 209, 24, 9, metal(49, 209));
      for (let x = 63; x < 207; x += 22) screw(x, 146, 3);
      rect(102, 158, 36, 27, 4, teal);
      for (let y = 161; y < 185; y += 5) line('M103 ' + y + 'h33', dark, 2);
      const lead = 'M119 185C116 250 183 228 198 201';
      line(lead, ink, 13);
      line(lead, brass, 8);
      line(lead, gold, 2);
      local(1, 19, -.049, () => {
        rect(185, 71, 273, 166, 15, dark, ink, 3);
        const body = rect(178, 62, 272, 164, 13, enamel(62, 164), ink, 3);
        hatch(body, 179, 146, 270, 83);
        wear(body, 178, 62, 272, 164, 290);
        for (const x of [191, 437]) for (const y of [75, 213]) screw(x, y);
        rect(201, 77, 226, 75, 7, brass);
        rect(207, 83, 214, 63, 4, dark);
        stamp('TX', 235, 105, 18, gold);
        stamp('LAND', 307, 105, 24, '#c6e7ad');
        stamp('7C', 388, 105, 28, white);
        for (let i = 0; i < 8; i++) {
          rect(218 + i * 24.5, 125, 19, 9, 1, '#92b694', null);
          line('M' + (219 + i * 24.5) + ' 126h16', '#e3eac5', 1);
        }
        rect(211, 165, 205, 43, 8, '#244846');
        rect(239, 174, 151, 24, 9, gradient(0, 174, 0, 24, '#c9e2cb', '#729690', '#476765'));
        for (const x of [245, 384]) {
          rect(x - 14, 169, 28, 34, 4, metal(x - 14, 28));
          screw(x, 186, 5);
        }
        line('M260 186H296L302 182 307 190M322 181L330 187 339 186H369', ink, 3.6);
        line('M260 185H296L302 181 307 189M322 180L330 186 339 185H369', gold, 1.6);
        line('M266 178H302M329 178H357', white, 1.7);
        disc(308, 189, 2.6, red, null);
        disc(322, 181, 2.6, red, null);
        line('M298 171Q324 157 335 179Q342 201 317 204Q290 204 294 178', red, 1.9);
        for (let i = 0; i < 29; i++) {
          local(367 + random() * 47, 192 + random() * 22, random(), () =>
            rect(0, 0, 2 + random() * 4, 2 + random() * 4, .4, paper, teal, .6));
        }
      });
    }

    // Both media carry the same measured acceleration, at 18 units per g.
    function impact(x, y, color) {
      local(x, y, 0, () => {
        grid(0, 0, 198, 72, 9);
        line('M0 72H198', '#745f47', 1);
        let trace = 'M0 71L8 72 12 70 17 73 23 71';
        for (const [at, g, half] of [[43, 1.8, 10], [98, 3.2, 20], [155, 2.1, 11]]) {
          const top = 72 - g * 18;
          trace += ' L' + (at - half) + ' 72L' + (at - half * .5) + ' ' + (top + 8)
            + 'L' + at + ' ' + top + 'L' + (at + half * .4) + ' ' + (top + 6)
            + 'L' + (at + half) + ' 72l4 4 5 -6 6 2';
          stamp(g.toFixed(1), at, top - 9, 14, color);
        }
        line(trace + 'L185 71 189 73 194 71 198 72', color, 2.7);
        stamp('g', 188, 10, 14);
      });
    }

    function box() {
      shadow(253, 229, 220, 18);
      // Riveted crash housing, lifting bail and tubular locator.
      draw('M43 73L114 31H297L323 54 253 100Z', '#e88a4e', ink, 3);
      draw('M246 76L301 34 323 54 323 173 253 220 227 197Z', '#853d29', ink, 3);
      for (const x of [72, 191]) {
        draw('M' + x + ' 77l67 -46h24l-66 46Z', paper, ink, 1.3);
      }
      draw('M133 57V34Q133 18 150 18H215Q230 18 230 35V55H217V37Q217 30 210 30H155Q147 30 147 37V57Z', enamel(18, 38), ink, 2.7);
      line('M138 42V32Q138 23 150 22H215', paper, 1.8);
      for (const x of [140, 223]) {
        rect(x - 15, 49, 30, 11, 3, brass);
        screw(x, 54, 3);
      }
      const face = rect(40, 69, 216, 152, 15, gradient(0, 69, 0, 151, '#f1884a', '#cb5030', '#903d2b'), ink, 3.5);
      draw('M69 70H95V220H69ZM190 70H216V220H190Z', '#e6d9ac', ink, 1.4);
      hatch(face, 36, 185, 222, 40, 4);
      wear(face, 40, 69, 216, 152, 310);
      line('M49 103V86Q49 77 58 77H239', '#ffd198', 2);
      for (const x of [56, 240]) for (const y of [86, 204]) screw(x, y, 5);
      rect(80, 93, 125, 57, 5, dark, ink, 2.2);
      rect(85, 98, 115, 47, 2, null, brass, 1);
      stamp('LARK 72', 143, 114, 18, white);
      stamp('F D R', 143, 134, 13, gold);
      for (const x of [90, 195]) screw(x, 121, 2.4);
      rect(69, 166, 142, 30, 12, gradient(0, 166, 0, 30, '#738c7e', '#e4dab3', '#64837a', '#224748'));
      for (const x of [84, 175]) {
        rect(x, 160, 19, 42, 4, metal(x, 19));
        screw(x + 9.5, 166, 3);
        screw(x + 9.5, 196, 3);
      }
      oval(73, 181, 7, 14, dark);
      for (let y = 174; y < 191; y += 5) line('M70 ' + y + 'h6', mint, 1);
      // Tape unwinds from its spindle over the edge of the housing.
      local(230, 71, .052, () => {
        draw('M15 5H236Q260 5 254 26L248 68 251 102 244 141 238 135 229 144 223 139 216 145H15Z',
          gradient(0, 0, 251, 0, '#9d7044', '#eee0b7', white, paper, '#d6ba85'), ink, 2.3);
        rect(0, 4, 26, 142, 6, metal(0, 26));
        oval(13, 5, 13, 5, gold);
        oval(13, 5, 6, 2.4, dark, null);
        for (let y = 12; y <= 141; y += 9) line('M1 ' + y + 'h5', ink, .9);
        for (let i = 0; i < 17; i++) {
          for (const y of [11, 132]) rect(36 + i * 12, y, 6, 4, 1, '#826849', null);
        }
        stamp('7C', 54, 31, 21, red);
        stamp('04:17:12', 169, 31, 17);
        impact(36, 47, red);
      });
    }

    function relay() {
      shadow(247, 235, 219, 16);
      // The buoy's pressure case, with a caged beacon and a glass oil sight.
      line('M83 99L105 37Q113 17 135 17H183Q204 17 211 37L231 98', ink, 9);
      line('M82 98L104 37Q112 17 134 16H182Q203 16 210 37L230 98', brass, 4);
      rect(120, 35, 78, 66, 22, gradient(119, 0, 80, 0, '#963a25', '#e97c40', '#ffcd71', '#c34b29', '#813421'));
      for (let y = 52; y < 88; y += 7) line('M122 ' + y + 'q38 8 74 0', ink, 1.4);
      line('M142 41Q133 48 134 74', white, 3);
      oval(159, 38, 40, 11, enamel(27, 21));
      screw(159, 34, 4);
      rect(107, 81, 103, 23, 8, metal(107, 103));
      draw('M68 126L83 100Q93 86 158 86Q232 86 246 100L269 132Z', enamel(86, 45));
      const tank = draw('M49 127H280L264 207Q255 236 161 236Q69 235 62 209Z',
        gradient(49, 0, 224, 0, '#1d4747', '#62988a', '#3c716d', '#18403e'), ink, 3);
      hatch(tank, 53, 180, 214, 60, 4);
      wear(tank, 49, 129, 231, 110, 235);
      draw('M50 113Q159 92 276 114L288 131Q294 151 163 154Q31 153 38 131Z', metal(38, 250), ink, 2.6);
      oval(163, 118, 116, 17, '#719483', ink, 2);
      line('M42 130Q146 156 284 130', gold, 2.4);
      for (let i = 0; i < 9; i++) {
        const x = 56 + i * 26;
        screw(x, 140 - (x - 160) ** 2 * .001, 3.7);
      }
      stamp('K-6', 140, 185, 36, paper);
      line('M86 207Q133 219 197 212', mint, 1.8);
      disc(201, 185, 22, brass);
      disc(201, 185, 18, dark);
      draw('M186 182Q198 178 216 183A15 15 0 1 1 186 182Z', '#cd9043', null);
      line('M190 179Q193 173 201 172', white, 2.5);
      // A folded carbon strip feeds out of the oil-tight enclosure.
      rect(225, 83, 65, 138, 11, enamel(83, 138));
      rect(235, 91, 44, 122, 7, dark);
      draw('M251 103Q250 54 280 51L452 51Q492 51 480 91L466 164Q460 191 468 201Q477 218 448 218H283L259 201Z', '#678681', ink, 2);
      local(238, 70, -.07, () => {
        draw('M8 34Q8 4 32 4H230Q256 4 247 34L234 125Q232 147 245 156L36 156Q11 155 17 126L28 39Q32 17 18 21Q11 23 8 34Z',
          gradient(0, 3, 0, 153, '#c6ab77', white, paper, '#eedfb9', '#b69b6b'), ink, 2.2);
        line('M25 14Q37 27 32 45L21 123', white, 1.3);
        stamp('K-6', 64, 27, 17);
        stamp('04:23:12', 159, 27, 18, red);
        line('M42 42H229', teal, 1.2);
        stamp('LAND  7C', 91, 56, 17, '#315a60');
        stamp('CARBON', 197, 56, 12, teal);
        impact(30, 67, '#315a60');
        draw('M35 156Q15 155 18 135Q20 148 44 148H235Q252 148 252 137L252 153Q247 164 226 164H47Z', '#d2bc8e', ink, 1.6);
        line('M42 151H236', white, 1.5);
      });
    }

    const exhibits = { glass, gear, engine, cabin, aerial, box, relay };
    ctx.save();
    try {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (Object.prototype.hasOwnProperty.call(exhibits, id)) exhibits[id]();
    } finally { ctx.restore(); }
  };
})();
