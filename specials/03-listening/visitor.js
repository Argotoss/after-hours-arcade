(() => {
  'use strict';

  const { PI, sin, cos, max, min, pow } = Math;
  const tau = 2 * PI;
  const colors = ['#ffd69a', '#ff9984', '#bfa2ff'];
  const notes = ['#9ce7a4', '#ffd479', '#ff9879', '#c1a8ff'];
  const milk = '#fff9dc';
  const paths = new Map();
  function shape(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }

  // Each nacre chamber shares its inner boundary with the previous whorl.
  const chambers = [];
  const turns = 2.55;
  function coil(u, bend = 0, inset = 0) {
    const a = .72 + tau * (u - turns) + bend;
    const r = 3 + 81 * pow(max(0, (u - inset) / turns), 1.36);
    return [r * cos(a), r * sin(a)];
  }
  function septum(path, u, inward) {
    const mid = coil(u - .5, -.18);
    path.quadraticCurveTo(...mid, ...coil(inward ? u - 1 : u));
  }
  for (let i = 0; i < 36; i++) {
    const u = turns * i / 36, v = turns * (i + 1) / 36;
    const p = new Path2D();
    p.moveTo(...coil(u));
    for (let j = 1; j <= 6; j++) p.lineTo(...coil(u + (v - u) * j / 6));
    septum(p, v, true);
    for (let j = 1; j <= 6; j++) p.lineTo(...coil(v - 1 - (v - u) * j / 6));
    septum(p, u, false);
    p.closePath();
    chambers.push(p);
  }
  const seam = new Path2D();
  seam.moveTo(...coil(0));
  for (let i = 1; i <= 192; i++) seam.lineTo(...coil(turns * i / 192));

  window.GardenVisitor = function (ctx, {
    x, y, r, guest = 0, t = 0, pulse = 0, motion = true, win = false, seen = false, note = -1
  }) {
    if (!(r > 0) || !colors[guest]) return;
    const time = motion ? t : 0;
    const beat = min(1, max(0, pulse));
    const jump = motion ? beat : 0;
    const hue = colors[guest], voice = notes[note] || hue;
    const pitch = note < 0 ? 0 : note - 1.5;
    const hair = max(.62, 42 / r);
    const gaze = (seen ? sin(time * .82) * .17 : -.15) + pitch * jump * .16;
    const blink = motion ? 1 - .93 * pow(max(0, cos(time * 1.16 + 2.1)), 350) : 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r / 100, r / 100);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.setLineDash([]);

    function paint(p, fill, line, width = hair) {
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (line) {
        ctx.lineWidth = width;
        ctx.strokeStyle = line;
        ctx.stroke(p);
      }
    }
    function draw(d, fill, line, width) {
      paint(shape(d), fill, line, width);
    }
    function oval(a, b, w, h, fill, line, width = hair, tilt = 0) {
      ctx.beginPath();
      ctx.ellipse(a, b, w, h, tilt, 0, tau);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (line) {
        ctx.lineWidth = width;
        ctx.strokeStyle = line;
        ctx.stroke();
      }
    }
    function bead(a, b, size, ink = milk) {
      oval(a, b, size, size, ink);
    }
    function wash(a, b, size, ink, opacity) {
      const g = ctx.createRadialGradient(a, b, 0, a, b, size);
      g.addColorStop(0, ink);
      g.addColorStop(1, ink + '00');
      ctx.save();
      ctx.globalAlpha *= opacity;
      ctx.fillStyle = g;
      ctx.fillRect(a - size, b - size, 2 * size, 2 * size);
      ctx.restore();
    }
    function fade(x1, y1, x2, y2, ...stops) {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
      return g;
    }
    function star(a, b, size, ink = milk) {
      ctx.save();
      ctx.translate(a, b);
      ctx.scale(size, size);
      draw('M0 -1.25 Q.09 -.13 .8 0 Q.09 .13 0 1.25 Q-.09 .13 -.8 0 Q-.09 -.13 0 -1.25Z', ink);
      ctx.restore();
    }
    function mirror(fn) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        fn(side);
        ctx.restore();
      }
    }
    function eye(a, b, size, iris, lean = 0) {
      ctx.save();
      ctx.translate(a, b);
      ctx.rotate(lean);
      ctx.scale(size, size * blink);
      oval(0, 0, 1.02, 1.22, '#24172f', '#fff2ca', .13);
      oval(gaze, .07, .76, .93, iris);
      oval(gaze, -.09, .66, .78, '#101629');
      bead(gaze - .24, -.43, .26, '#fffefa');
      bead(gaze + .32, .3, .11);
      ctx.restore();
    }
    function jewel(a, b, size) {
      wash(a, b, size * 3.8, voice, .48 + .5 * beat);
      star(a, b, size * (1 + beat * .46), voice);
      star(a, b, size * .63);
    }
    function sing(index, a, b) {
      if (note !== index || beat <= 0) return;
      ctx.save();
      ctx.globalAlpha *= beat;
      wash(a, b, 25, voice, .87);
      star(a, b, 8 + jump * 3, voice);
      star(a, b, 5 + jump * 2);
      ctx.restore();
    }

    // Morrow's hindwings taper into two flexible, lantern-tipped trains.
    function morrow() {
      const gold = '#ffdb91';
      mirror(side => {
        ctx.rotate(.042 * sin(time * 1.8) - .095 * jump + .018 * side * sin(time));
        const silk = fade(6, 9, 49, 63, '#ffe29fbf', '#bf603db5', '#68405ccc', '#f4a54ab5');
        draw('M4 1 C28 -10 63 -7 74 9 Q77 20 65 23 Q66 37 53 38 C47 52 60 66 44 82 Q36 91 29 85 C50 70 28 53 20 44 Q6 35 4 1Z', silk, gold, 1.3);
        draw('M7 4 Q43 2 72 12 M8 5 Q42 10 65 23 M7 4 Q33 14 53 38 M6 6 C17 28 42 46 43 64 Q43 78 31 85 M22 13 Q40 19 46 40 M39 9 L45 15 L49 25 M15 23 Q32 35 35 50', null, '#ffe0a49c');
        draw('M64 22 Q55 19 52 30 Q43 30 43 43 C40 58 51 71 39 80', null, '#ffcb79', 1.5);
        oval(30, 30, 8, 13, '#462e4f', gold, 1.4, -.53);
        oval(30, 30, 4.3, 8, '#b7744b', '#f4b77a', hair, -.53);
        star(30, 30, 5);
        sing(side < 0 ? 1 : 2, 30, 30);
        bead(40, 79, 2.1, gold);
        bead(33, 89, 1.2);
        // Forewing stained glass and a waning moon in each eyespot.
        ctx.rotate(-.05 * sin(time * 2.37) - .065 * jump);
        ctx.scale(.976 + .024 * cos(time * 2.37), 1);
        const wing = fade(9, 1, 86, -49, '#fff0abab', '#e49742bd', '#8c485ca6', '#e49b57df', '#fff1be');
        draw('M3 -6 C15 -36 38 -55 67 -60 Q85 -64 91 -62 Q90 -49 97 -39 Q96 -26 87 -22 Q93 -10 78 -6 Q74 7 59 5 Q51 15 34 8 Q22 10 3 -6Z', wing, '#ffe1a0', 1.55);
        draw('M5 -7 Q33 -51 88 -60 Q49 -47 39 -24 Q24 -12 5 -7Z', '#ffda8548', '#fff1c1ae');
        draw('M5 -6 Q39 -32 88 -59 M5 -6 Q29 -25 65 -26 L96 -39 M7 -5 Q40 -19 87 -22 M6 -5 Q46 -5 78 -6 M6 -5 Q39 4 59 5 M26 -15 L34 -29 L45 -48 M48 -34 L59 -49 L71 -60 M37 -20 L46 -14 L50 -6 L43 9 M68 -27 L74 -22 L68 -7 L60 3 M22 -4 L31 6', null, '#ffe9b9ba');
        draw('M10 -15 Q38 -59 87 -61 M95 -39 Q87 -34 81 -24 Q80 -13 70 -11 Q63 -2 55 -2 Q45 6 36 2', null, gold, 1.7);
        oval(54, -29, 15, 11.6, '#5b3846', '#ffcd80', 1.6, -.57);
        oval(54, -29, 11.5, 8.6, '#27263d', '#dd9556', hair, -.57);
        draw('M54 -37 C43 -32 44 -21 54 -22 Q61 -23 63 -31 C57 -24 47 -27 54 -37Z', '#ffe8a6');
        star(57, -32, 3.5);
        for (const [a,b,z] of [[85,-45,3],[79,-37,1.7],[73,-32,1],[76,-16,2.4],[67,-12,1.4],[57,-8,2.1],[48,-4,1.3],[32,-35,1.8],[39,-43,1],[53,-50,1.3],[58,18,1.8],[51,24,1.2]]) bead(a,b,z);
        star(28, -22, 4.6);
        sing(side < 0 ? 0 : 3, 54, -29);
      });
      draw('M-9 2 Q-15 32 0 60 Q15 32 9 2Z', fade(0, 2, 0, 60, '#67384a', '#c47642', '#ffda83'), '#ffdfa2', 1.4);
      draw('M-10 15 Q0 23 10 15 M-9 25 Q0 33 9 25 M-7 35 Q0 42 7 35 M-5 44 Q0 50 5 44', null, gold, 1.6);
      mirror(() => {
        ctx.rotate(.043 * sin(time * 1.6) + jump * .05);
        draw('M6 -24 Q9 -53 29 -68 C41 -76 45 -61 36 -60', null, gold, 1.5);
        draw('M12 -46 Q12 -58 23 -65 Q17 -54 12 -46 M19 -58 Q27 -60 34 -66 Q25 -64 19 -58', '#ffc87c');
        bead(36, -60, 2.1);
        star(30, -69, 4.3);
      });
      draw('M-15 -13 L-20 -6 L-14 -7 L-18 2 L-10 0 L-11 10 L-5 7 L0 15 L5 7 L11 10 L10 0 L18 2 L14 -7 L20 -6 L15 -13Z', '#e39a51', milk, 1.1);
      draw('M-16 -17 L-16 -31 L-9 -27 Q0 -33 9 -27 L16 -31 L16 -17 Q18 -4 0 0 Q-18 -4 -16 -17Z', fade(0,-29,0,0,'#976047','#432739','#713f39'), gold, 1.4);
      eye(-7.8, -15.7, 5.2, '#ffc869', -.13);
      eye(7.8, -15.7, 5.2, '#ffc869', .13);
      draw(win ? 'M-3 -8 Q0 -4 3 -8' : 'M-2 -7 Q0 -9 2 -7', null, milk, 1.2);
      jewel(0, -26, 4.7);
      jewel(0, 7, 6);
      star(0, 59, 4.5);
    }

    // Flexible ribbons with a bright edge and a narrowing, curled tip.
    function ribbon(a,b,c,d,e,f,g,h,i,j,k,l,m,n,thick,ink,light) {
      const curve = new Path2D();
      curve.moveTo(a,b);
      curve.bezierCurveTo(c,d,e,f,g,h);
      curve.bezierCurveTo(i,j,k,l,m,n);
      paint(curve, null, ink, thick);
      paint(curve, null, light, max(hair, thick * .29));
      bead(m, n, thick * .48 + .65, light);
    }

    function pip() {
      const drift = sin(time * 2.2);
      const coral = '#ff9984', pink = '#ffcfad';
      const jelly = fade(0,-8,0,85,'#842553','#f96373','#fc9c77','#98546b');
      oval(0, -6, 70, 19, '#74244dbd', coral, 1.8);
      mirror(side => {
        const s = sin(time * 1.9 + side * 1.3) * 7 + jump * side * 5;
        const u = sin(time * 2.3 + side * 2) * 5;
        ribbon(47,-9, 40,22,82+s,23,71+s,44, 64+s,57,51+s,40,63+s,38, 2.2,coral,pink);
        ribbon(28,-6, 7,28,58+u,38,39+u,59, 27+u,73,55+u,85,54+u,66, 3.1,'#da577c',pink);
        ribbon(4,-3, 37,25,-9+s,44,10+s,66, 22+s,77,6+s,98,1+s,89, 2.5,'#ff7789',pink);
        ctx.save();
        ctx.rotate(s * .011);
        draw('M28 -9 C24 20 57 16 45 39 C40 50 16 50 25 68 C31 81 20 91 15 84 C24 84 19 75 13 67 C0 45 36 36 32 30 C32 22 5 19 12 -9Z', jelly, coral, 1.35);
        draw('M21 0 C19 21 51 20 38 38 C29 48 10 51 19 66 Q29 82 18 85', null, '#ffc594', 1.9);
        draw('M23 15 Q42 12 41 22 Q49 23 45 33 Q47 43 39 44 Q37 51 30 51 Q30 59 23 61 Q23 69 26 71', null, '#ffb990', 2);
        bead(30, 43, 2.3);
        bead(22, 50, 1.2);
        star(21, 73, 4.1);
        ctx.restore();
        ribbon(55,-6, 55,16,30+s,22,52+s,37, 77+s,56,52+s,69,50+s,55, 5.4,jelly,'#ffb18d');
        star(71+s, 44, 4);
        bead(69+s, 52, 1.2);
        bead(55+u, 70, 1.4);
      });
      const squash = 1 + .035 * drift - .068 * jump;
      ctx.save();
      ctx.scale(squash, 1 / squash);
      const bell = 'M-72 -7 C-72 -45 -45 -78 -10 -80 Q0 -88 10 -80 C45 -78 72 -45 72 -7 Q63 6 50 -1 Q38 14 25 4 Q10 15 0 7 Q-10 15 -25 4 Q-38 14 -50 -1 Q-63 6 -72 -7Z';
      draw(bell, fade(0,-82,0,10,'#fff0c4','#ffae82','#f86b70','#ae375f','#60284c'), '#ffcb9d', 1.8);
      wash(-12,-47,53,'#ff9b55',.53);
      mirror(() => {
        draw('M8 -79 Q56 -61 50 -1 Q69 -37 36 -67 Q23 -78 8 -79Z', '#ffc49440', '#ffcfab95');
        draw('M6 -78 Q30 -56 25 4 M25 -75 Q62 -53 61 -21 M15 -76 Q39 -64 42 -49', null, '#ffdfa76b', 1.35);
        draw('M3 -80 Q34 -82 54 -51 Q33 -69 12 -66Z', '#ffefbc73');
        draw('M9 -76 Q18 -76 24 -71', null, milk, 2.6);
        for (const [a,b,z] of [[37,-53,2.1],[43,-47,1.3],[54,-33,2],[60,-23,1.25],[32,-41,1.4],[9,-61,1.3],[33,-15,2],[36,-11,1]]) bead(a,b,z,'#ffd9a1');
        draw('M0 5 Q15 0 18 -10 Q22 -2 25 2 Q40 3 46 -11 Q48 -5 51 -3 Q65 0 71 -11', null, '#ffb286', 2.5);
        bead(25,4,3.3,pink);
        bead(50,0,2.2,pink);
        oval(30,-19,6,2.4,'#ff8065',null,hair,-.25);
      });
      draw('M-16 -46 Q0 -66 16 -46 Q0 -31 -16 -46Z', '#af3857', '#ffe8ad', 1.2);
      eye(0,-47,6.6,'#89e8cd');
      eye(-44,-27,5.3,'#ffcb71',-.28);
      eye(44,-27,5.3,'#ffcb71',.28);
      eye(-17,-28,9.5,'#80e3dd',-.12);
      eye(17,-28,9.5,'#80e3dd',.12);
      if (beat > .18 && note >= 0) {
        oval(0,-14,3 + beat * 2,3 + beat * 3,'#471c39',pink,1);
      } else {
        draw('M-6 -15 Q0 -6 6 -15 Q1 -12 -6 -15Z', '#5a2342', '#ffd6ac', 1.25);
      }
      jewel(0,-70,6.5);
      jewel(0,7,5.6);
      sing(0,-50,0);
      sing(1,-25,4);
      sing(2,25,4);
      sing(3,50,0);
      ctx.restore();
    }

    function vela() {
      const lilac = '#ddc5ff', pearl = '#fff2db';
      const wave = sin(time * 1.63) * 5;
      const shell = fade(-60,-48,42,44,'#eff0ff','#be9efa','#7458b4','#433368','#d59ee9');
      const skin = fade(24,7,40,71,'#635496','#ac92ea','#7a62bc','#493e83');
      // Plumes on the far side of the shell.
      ctx.save();
      ctx.translate(-52,-1);
      ctx.rotate(.07 * sin(time * 1.8));
      draw('M0 -23 C-24 -28 -27 -14 -46 -24 Q-40 -5 -20 1 Q-27 4 -44 4 Q-40 22 -13 21 Q-24 30 -31 31 C-10 46 3 24 14 21Z', fade(-40,0,0,0,'#e5c4ff','#835dbcc9','#3a3473'), lilac, 1.3);
      draw('M-45 -23 Q-21 -6 3 -8 M-41 5 Q-20 16 4 9 M-30 31 Q-7 32 2 14', null, lilac);
      ctx.restore();
      ribbon(12,26, -16,62,-41,45,-54,60+wave, -67,76+wave,-43,81+wave,-46,67+wave, 2.3,'#9672dd',lilac);
      ribbon(23,33, 2,72,-31,47,-35,72+wave, -39,90+wave,-15,91+wave,-19,78+wave, 4.4,'#9278d1',lilac);
      draw('M-54 21 C-29 63 17 74 40 56 C62 43 57 6 35 -3Z', skin, lilac, 1.5);
      ctx.save();
      ctx.translate(-16,-9);
      ctx.rotate(.035 * sin(time * 1.25) + .045 * jump);
      // The changing nacre highlights travel along the chamber walls.
      const opacity = ctx.globalAlpha;
      for (let i = 0; i < chambers.length; i++) {
        const cell = chambers[i];
        paint(cell, shell, '#e1c8ff', hair);
        const sheen = .18 + .16 * sin(i * 2.54 + time * .8);
        ctx.globalAlpha = opacity * sheen;
        paint(cell, i % 3 === 0 ? '#2b205a' : '#fedaec');
        ctx.globalAlpha = opacity;
      }
      paint(seam, null, '#463475', 4.6);
      paint(seam, null, '#ede2ff', 2);
      for (let i = 16; i < 36; i++) {
        const u = turns * (i + .51) / 36;
        const [px,py] = coil(u, -.049, .19);
        bead(px,py,i % 3 === 0 ? 2 : 1.2,pearl);
        if (i % 3 === 0) {
          const [sx,sy] = coil(u, -.071, .43);
          star(sx,sy,4.2);
          if (i >= 24) sing((i - 24) / 3, sx, sy);
        }
      }
      wash(0,0,27,'#f1cafa',.63);
      bead(0,0,8,'#503575');
      jewel(0,0,8.7);
      ctx.restore();

      const reach = 6 * sin(time * 1.8 + .6) + jump * 7;
      ribbon(42,26, 78,6,54,-38,75,-47+wave, 91,-55+wave,93,-32+wave,81,-36+wave, 2.6,'#ad8df4',lilac);
      ribbon(36,15, 54,-12,44,-49,55,-61+wave, 62,-69+wave,73,-61+wave,67,-55+wave, 1.7,'#ad8df4',pearl);
      star(75,-47+wave,5.6);
      bead(55,-61+wave,2.5);
      ribbon(37,34, 43,56,73,53,79,32+wave, 84,17+wave,96,23+wave,92,32+wave, 5.5,'#8769c5',lilac);
      ribbon(41,36, 40,63,59,86,71,63-reach, 80,46-reach,57,42-reach,61,55-reach, 7.3,'#8e6ccd',lilac);
      ribbon(25,44, 10,66,37,80,24,90, 14,99,-2,89+wave,8,79+wave, 5.2,'#9475d3',lilac);
      draw('M-2 42 Q21 32 25 5 C29 -22 55 -24 67 -8 Q77 3 73 18 Q75 25 83 21 Q80 34 66 34 Q44 67 19 55 Q5 53 -2 42Z', skin, lilac, 1.7);
      draw('M21 16 C3 25 -4 5 -19 13 Q-13 31 16 34 Q4 34 0 40 Q20 50 31 26Z', '#9070c2', lilac, 1.4);
      draw('M-17 13 Q3 27 21 23 M2 40 Q12 41 23 32 M31 0 Q38 -13 52 -12', null, lilac, 1.4);
      oval(47,10,16.3,17.4,'#5e498e','#e7c4f8',1.3);
      eye(48,9,12.5,'#84eeda',.18);
      eye(67,7,4.6,'#ffa690',.04);
      draw('M54 29 Q59 33 65 26', null, pearl, 1.8);
      bead(32,26,1.7);
      bead(36,30,1.25);
      bead(41,32,1);
      jewel(45,-11,4.6);
      star(21,55,4);
    }

    wash(0,-4,105,hue,.16 + .14 * beat);
    if (beat > 0) wash(0,0,85,voice,.36 * beat);
    ctx.translate(0, 2.3 * sin(time * 1.54) - jump * (3 + pitch));
    ctx.rotate(.025 * sin(time * .92) + .026 * pitch * jump);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + time * .045;
      const distance = 79 + 15 * sin(i * 3.6 + time * .5);
      const size = (i % 3 === 0 ? 3.6 : 1.45) * (.8 + .36 * sin(i + time * 2));
      star(distance * cos(a), distance * sin(a), size, i % 2 ? hue : milk);
    }
    if (guest === 0) morrow();
    else if (guest === 1) pip();
    else vela();
    if (win) {
      for (let i = -2; i <= 2; i++) {
        const a = i * .229;
        const px = 92 * sin(a), py = -92 * cos(a);
        wash(px, py, 11, hue, .6);
        star(px, py, 6 - 1.35 * Math.abs(i), milk);
      }
    }
    ctx.restore();
  };
})();
