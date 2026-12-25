/* Painted tin toys. All coordinates are local to the centre of a 100-unit tile. */
(function () {
  'use strict';
  const ink = '#162d39', cream = '#fff2ce', white = '#fffdf0', gold = '#ffc958',
    brass = '#c48135', coral = '#ed603c', teal = '#38b5a8', deep = '#197572',
    steel = '#557684', shadow = '#304e5c', pink = '#ff9274';
  const shapes = new Map();
  function path(d) {
    if (!shapes.has(d)) shapes.set(d, new Path2D(d));
    return shapes.get(d);
  }

  window.PatentCargo = function (ctx, type, t, mood) {
    const c = ctx, time = Number.isFinite(t) ? t : 0;
    const flying = mood === 'flying', happy = mood === 'happy', sad = mood === 'sad';
    const beat = Math.sin(time * (flying ? 13 : happy ? 9 : 3.4));
    const blink = (time + String(type).length * .29) % 4.1 < .105;
    function paint(p, fill, width = 0, stroke = ink) {
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (width) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p); }
    }
    function draw(d, fill, width, stroke) { paint(path(d), fill, width, stroke); }
    function line(d, w = 2, color = ink) { draw(d, null, w, color); }
    function oval(x, y, rx, ry, fill, width, stroke, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      paint(p, fill, width, stroke);
    }
    function box(x, y, w, h, r, fill, width, stroke) {
      const p = new Path2D();
      p.moveTo(x + r, y);
      p.arcTo(x + w, y, x + w, y + h, r);
      p.arcTo(x + w, y + h, x, y + h, r);
      p.arcTo(x, y + h, x, y, r);
      p.arcTo(x, y, x + w, y, r);
      p.closePath();
      paint(p, fill, width, stroke);
    }
    function at(x, y, angle, scale, fn) {
      c.save();
      try { c.translate(x, y); c.rotate(angle); c.scale(scale, scale); fn(); }
      finally { c.restore(); }
    }
    function screw(x, y, radius = 3) {
      at(x, y, (x + y) * .14, radius / 3, function () {
        oval(0, 0, 3, 3, gold, 1.5);
        line('M-1.6 0H1.6', 1.3);
      });
    }
    function sparkle(x, y, s, color = white) {
      at(x, y, 0, s, function () {
        draw('M0 -7Q1 -1 5 0Q1 1 0 7Q-1 1 -5 0Q-1 -1 0 -7Z', color);
      });
    }
    function face(x, y, size, bill) {
      at(x, y, 0, size, function () {
        for (const side of [-1, 1]) {
          at(side * 11, 0, 0, 1, function () {
            c.scale(side, 1);
            oval(5, 6, 4.8, 2.5, pink);
            if (happy) line('M-4 1Q0 -7 4 1', 3.3);
            else if (blink) line('M-3.5 0Q0 2 3.5 0', 2.8);
            else {
              if (flying) oval(0, 0, 5.3, 6.7, white, 1.6);
              oval(0, sad ? 1 : 0, 3.35, 4.8, ink);
              oval(-side, -1.6, 1.15, 1.45, white);
            }
            if (sad) line('M-4 -8Q-1 -5 4 -5', 2.2);
          });
        }
        if (bill) {
          draw('M-9 5Q-4 0 0 3Q4 0 9 5Q9 13 0 13Q-9 13 -9 5Z', coral, 2.3);
          line(sad ? 'M-7 9Q0 4 7 9' : 'M-8 6Q0 10 8 6', 1.65);
        } else if (sad) line('M-4 10Q0 4 4 10', 2.7);
        else if (flying) oval(0, 7, 3.2, 4, ink);
        else if (happy) {
          draw('M-6 5Q0 7 6 5Q5 14 0 14Q-5 14 -6 5Z', ink, 1.8);
          oval(0, 11, 3, 1.7, pink);
        } else line('M-4 6Q0 12 4 6', 2.6);
        if (sad) draw('M15 4Q21 11 15 13Q10 12 15 4Z', '#8ee2ef', 1.3);
      });
    }
    c.save();
    try {
      c.lineJoin = c.lineCap = 'round';
      c.setLineDash([]);
      if (type === 'block') return crate();
      if (type === 'inlet' || type === 'outlet') return terminal(type === 'outlet');
      c.translate(0, happy ? -2 * Math.abs(beat) : sad ? 1.5 : beat);
      c.rotate(sad ? -.08 : beat * (flying ? .085 : happy ? .06 : .023));
      if (flying) c.scale(.96, .96);
      switch (type) {
        case 'egg': return egg();
        case 'toast': return toast();
        case 'duck': return duck();
        case 'teapot': return teapot();
        case 'fish': return fish();
        case 'shoe': return shoe();
        case 'moon': return moon();
        case 'pickle': return pickle();
      }
    } finally { c.restore(); }

    function egg() {
      const shell = 'M0 -43C18 -43 34 -12 34 8C34 30 20 41 0 41C-21 41 -34 28 -34 8C-34 -12 -18 -43 0 -43Z';
      draw(shell, cream, 4);
      draw('M-29 -2Q-22 -35 0 -41Q18 -41 27 -12Q-2 -26 -29 -2Z', white);
      draw('M-32 10Q-24 34 5 31Q25 30 32 9C31 29 18 39 0 39Q-29 39 -32 10Z', '#e3b986');
      oval(0, 0, 27, 24, '#f4a934', 2.8);
      oval(-2, -3, 24, 20, '#ffda54');
      line('M-18 -12Q-13 -19 -5 -19', 3.2, white);
      face(0, -3, 1);
      draw('M-33 10L-21 18L-12 12L0 22L10 14L21 19L33 10Q31 40 0 41Q-30 41 -33 10Z', cream, 3.2);
      draw('M-29 19Q-20 35 5 33Q24 31 30 19Q24 39 0 39Q-24 39 -29 19Z', '#e0b787');
      line('M-20 24L-16 28M-12 30L-10 31', 3, white);
      oval(15, 26, 2.1, 1.6, brass);
      oval(9, 29, 1.2, 1.1, brass);
      at(0, -23 - (happy ? 1.4 : 1) * (1 + beat), beat * .055, 1, function () {
        draw('M-27 4C-20 -13 -10 -20 0 -20Q17 -20 27 4L15 0L9 6L0 0L-10 6L-16 0Z', cream, 3.5);
        line('M-15 -7Q-9 -15 0 -15', 3, white);
        oval(12, -8, 2, 1.6, brass);
      });
    }

    function toast() {
      const edge = 'M-31 -8C-47 -19 -39 -37 -24 -39Q0 -45 24 -39C41 -36 46 -18 31 -8L33 28Q33 38 24 38H-24Q-33 38 -33 28Z';
      draw(edge, '#ce6d31', 4);
      draw('M-30 -14Q-39 -22 -32 -30Q-26 -38 0 -38Q27 -39 33 -28Q23 -33 5 -33Q-21 -35 -30 -14Z', gold);
      draw('M-25 -11Q-39 -23 -25 -30C-16 -34 16 -34 25 -30Q39 -23 25 -11L26 25Q26 31 21 31H-21Q-26 31 -26 25Z', '#ffdf94', 2.3, '#853f29');
      draw('M-22 -11Q-33 -23 -22 -27Q0 -33 22 -27Q33 -23 22 -11L23 22Q20 29 10 25Q0 22 -10 26Q-20 29 -23 21Z', '#ffedb9');
      for (const [x, y, r] of [[-19,-19,2],[-13,-22,1],[19,-13,1.8],[-18,19,1.6],[15,21,2.1],[20,18,1],[-4,25,1.4]]) {
        oval(x, y, r, r * .8, '#d68b45');
      }
      at(6, -23, .24 + beat * .04, 1, function () {
        draw('M-13 3Q-15 -3 -7 -6H9Q16 -3 13 5Q15 12 10 12Q6 12 6 6Q2 4 -4 7Q-11 9 -13 3Z', '#f7af2c');
        box(-11, -9, 22, 14, 4, '#ffd448', 2.5);
        line('M-7 0V-5H5', 2.7, white);
      });
      face(0, 1, 1.1);
      line('M-25 34H-11M-34 -24Q-33 -30 -26 -32', 2.3, '#f9a24c');
    }

    function duck() {
      draw('M-12 0Q-28 7 -39 -4Q-43 5 -36 12Q-44 10 -44 8Q-43 35 -11 39C16 44 39 32 37 12Q35 1 24 -3Z', '#ffbf32', 4);
      draw('M-38 17Q-24 32 2 32Q28 33 34 16Q30 38 1 38Q-28 38 -38 17Z', '#ee8d31');
      draw('M-19 -3C-24 -18 -17 -31 -7 -34Q-15 -41 -5 -42Q0 -43 6 -37Q7 -46 15 -42Q21 -40 17 -34C39 -29 40 3 23 10Q6 20 -10 9', '#ffda49', 3.8);
      line('M-12 -20Q-9 -28 0 -29', 4, '#fff4a8');
      face(8, -15, 1.15, true);
      at(-7, 11, flying ? beat * .48 : .12 * beat, 1, function () {
        draw('M3 0Q-4 -9 -16 -3Q-23 0 -29 -3Q-27 5 -22 8Q-28 8 -23 13Q-8 22 2 12Q6 8 3 0Z', '#ffda49', 3);
        line('M-22 8Q-17 11 -12 8M-16 -1Q-9 -5 -4 -1', 2.3, '#fff4a8');
      });
      line('M9 29Q22 28 26 21', 3, '#ffeb86');
    }

    function teapot() {
      draw('M-20 -14C-52 -29 -55 14 -22 23L-18 14C-40 9 -44 -12 -25 -5Z', teal, 3.8);
      line('M-39 -9Q-36 -16 -26 -13', 2.4, cream);
      draw('M17 0Q31 1 33 -17L42 -19Q43 10 22 19Z', teal, 3.7);
      at(38, -18, -.22, 1, function () { box(-8, -4, 16, 8, 3, gold, 3); });
      box(-20, 28, 40, 10, 5, gold, 3.5);
      draw('M-17 -20C-41 -4 -33 30 -14 33H14C34 29 40 -4 17 -20Z', teal, 4);
      draw('M-27 13Q-16 27 0 26Q19 27 29 9Q26 28 14 31H-14Q-24 28 -27 13Z', deep);
      draw('M-27 -5Q0 -15 27 -5Q32 5 27 16Q0 26 -27 16Q-31 6 -27 -5Z', cream, 2.4);
      face(0, 1, 1.02);
      line('M-20 -11L-15 -15M-16 26L-11 28', 2.6, white);
      at(0, -20 - (flying ? 2 * (1 + beat) : 0), .025 * beat, 1, function () {
        oval(0, -15, 7, 6, coral, 3);
        oval(-2, -17, 2.5, 1.4, cream);
        draw('M-20 0Q-18 -11 0 -11Q18 -11 20 0Z', teal, 3);
        line('M-13 -4Q-9 -8 -4 -8', 2, white);
        box(-23, -2, 46, 7, 3.5, gold, 3);
      });
      for (let i = 0; i < 2; i++) {
        const u = (time * .72 + i * .5) % 1;
        at(37 + 3 * Math.sin(u * 6), -26 - 12 * u, 0, .45 + u, function () {
          c.globalAlpha *= 1 - u;
          oval(0, 0, 3.4, 3.4, white, 1.5);
        });
      }
    }

    function fish() {
      at(-22, 0, beat * (flying ? .3 : .17), 1, function () {
        draw('M4 0Q-7 -18 -21 -20Q-24 -10 -18 0Q-24 10 -21 20Q-6 18 4 0Z', coral, 3.8);
        line('M-16 -12L-7 -5M-16 12L-7 5', 2.8, '#ffb36b');
      });
      draw('M-16 -14Q-11 -33 7 -36L6 -30Q15 -36 22 -29L19 -15ZM-10 15Q-7 33 12 35L15 19Z', coral, 3.5);
      line('M-7 -23L0 -29M2 -22L7 -26', 2.4, gold);
      const body = 'M-28 0C-9 -36 32 -33 40 -7Q47 15 23 23Q-6 32 -28 0Z';
      draw(body, '#ff8550', 4);
      draw('M-23 4Q1 20 24 13Q36 9 40 0Q38 20 17 22Q-7 26 -23 4Z', gold);
      draw('M-5 -20Q-14 0 -4 22L5 24Q-6 0 5 -24Z', cream, 2.3);
      line('M-19 -3Q-14 0 -19 3M-14 -9Q-9 -6 -14 -3M-14 3Q-9 6 -14 9', 1.8, '#ac432e');
      at(2, 10, beat * .22, 1, function () {
        draw('M0 0Q-7 -6 -20 1Q-16 14 -5 12Q3 10 0 0Z', coral, 2.6);
        line('M-13 3L-6 5', 2, '#ffba6b');
      });
      line('M6 -18Q16 -21 23 -16', 3.2, cream);
      face(18, -4, .94);
      oval(40, -21 + beat * 2, 4, 4, '#a9eae4', 2);
      oval(33, -30 - beat, 2.6, 2.6, white, 1.8);
    }

    function shoe() {
      at(-9, -23, beat * .085, 1, function () {
        draw('M1 0Q-15 -20 -19 -9Q-22 0 1 0Q25 1 18 -10Q11 -18 1 0Z', cream, 3);
        line('M-11 -7L0 0L11 -7', 2.1, brass);
      });
      draw('M-39 19Q-37 3 -39 -22Q-39 -32 -28 -29L-8 -24Q-2 -24 0 -14Q6 -4 24 -4Q43 -5 43 18L41 25H-39Z', coral, 4);
      draw('M-37 -22Q-21 -10 -13 -14L-9 -22Q-24 -25 -32 -27Q-37 -28 -37 -22Z', '#ad392c');
      line('M-37 -24Q-23 -16 -12 -18', 4, cream);
      draw('M20 -4Q41 -6 43 17H28Q30 4 20 -4Z', cream, 3);
      line('M32 1Q36 3 37 7', 2.8, white);
      for (let i = 0; i < 3; i++) {
        at(-11 + i * 6, -16 + i * 5, -.43, 1, function () {
          oval(0, 0, 3.5, 3.5, gold, 1.9);
          line('M0 0H11', 4.8);
          line('M0 0H11', 2.9, white);
        });
      }
      face(-10, 4, .97);
      draw('M-42 17Q-1 22 40 15Q47 15 45 24Q44 32 30 33H-36Q-43 33 -43 26Z', cream, 3.7);
      line('M-41 24Q6 29 43 22', 2.6, teal);
      line('M-32 31L-30 28M-21 31L-19 28M-10 31L-8 28M1 31L3 28M12 31L14 28M23 31L25 28', 2, brass);
    }

    function moon() {
      const crescent = 'M17 -40C-19 -51 -47 -20 -40 10C-33 47 17 55 38 16C9 29 -15 -10 17 -40Z';
      draw(crescent, '#ffda59', 4);
      draw('M-39 1Q-30 30 -1 32Q21 33 34 20Q19 43 -5 40Q-35 37 -39 1Z', '#eda039');
      line('M-33 -12Q-25 -33 -4 -36', 4.2, '#fff3a7');
      for (const [x, y, r] of [[-16,-23,4],[-24,-18,2],[-15,26,3.8],[-6,30,2],[9,27,2.4]]) {
        oval(x, y + 1.3, r, r * .8, '#fff09a');
        oval(x, y, r, r * .8, '#e89937');
      }
      face(-17, 1, .95);
      at(25, -12 + beat * 2, beat * .13, 1, function () {
        draw('M0 -16L5 -6L16 -4L8 4L10 15L0 10L-10 15L-8 4L-16 -4L-5 -6Z', coral, 3.2);
        sparkle(-2, -2, .79, cream);
      });
      sparkle(34, -34, .78 + beat * .13, gold);
      sparkle(7, -25, .48 - beat * .12, teal);
    }

    function pickle() {
      at(0, 0, .35, 1, function () {
        const gherkin = 'M-8 -39Q-3 -46 8 -41Q24 -41 25 -20Q30 -17 26 -10Q30 5 18 24Q19 31 12 32Q3 47 -14 41Q-30 38 -26 22Q-29 17 -23 13Q-16 4 -19 -11Q-24 -15 -20 -21Q-24 -37 -8 -39Z';
        draw(gherkin, '#98c94f', 4);
        draw('M11 -39Q24 -31 23 -14Q30 -3 16 22Q18 28 11 30Q-3 50 -21 34Q-1 36 7 11Q18 -20 11 -39Z', '#4e9a50');
        line('M-13 -23Q-13 -35 -3 -35M-20 23Q-17 19 -16 16', 4.2, '#dbeb80');
        for (const [x, y, r] of [[1,-29,2.6],[13,-24,3],[-8,-18,2.8],[17,9,2.2],[4,19,3.6],[-10,27,3],[0,32,1.9],[-8,16,1.8]]) {
          oval(x, y, r, r, '#34794d');
          oval(x - .8, y - 1.4, r * .9, r * .82, '#c6e574');
        }
        line('M-3 -40Q-6 -44 -4 -46', 4.8);
        face(4, -4, .96);
      });
    }

    function stripes(x, y, w, h) {
      at(x, y, 0, 1, function () {
        box(0, 0, w, h, 0, gold);
        const bounds = new Path2D();
        bounds.rect(0, 0, w, h);
        c.clip(bounds);
        for (let i = -16; i < w; i += 17) {
          at(i, 0, 0, 1, function () { draw('M0 0H8L22 18H14Z', ink); });
        }
        box(0, 0, w, h, 0, null, 2.4);
      });
    }
    function crate() {
      box(-47, -47, 94, 94, 7, shadow, 4);
      box(-44, -44, 88, 85, 5, '#8aabb0', 2);
      box(-38, -40, 76, 80, 3, steel, 3);
      stripes(-37, -39, 74, 12);
      stripes(-37, 27, 74, 12);
      box(-38, -25, 76, 50, 3, shadow, 2);
      for (let i = -15; i <= 15; i += 10) {
        box(-33, i - 2, 66, 4, 2, '#243f4e');
      }
      for (const sign of [-1, 1]) {
        at(0, 0, sign * .55, 1, function () {
          box(-41, -6.5, 82, 13, 2, steel, 2.8);
          line('M-38 -4H38', 2, '#9cbec0');
          line('M-35 4H35', 1.7, shadow);
        });
      }
      draw('M-10 -12H10L15 -7V7L10 12H-10L-15 7V-7Z', '#89a7aa', 3);
      oval(0, 0, 8, 8, shadow, 2);
      draw('M-6 0L-3 -5H3L6 0L3 5H-3Z', gold, 1.8);
      for (const dx of [-1, 1]) {
        for (const dy of [-1, 1]) {
          at(0, 0, 0, 1, function () {
            c.scale(dx, dy);
            draw('M30 46V36L36 30H46V41Q46 46 41 46Z', steel, 2.6);
            screw(39, 39, 3.6);
          });
        }
      }
      line('M-27 -43H20M-43 -27V13', 2, cream);
      screw(-42, 0, 2.7);
      screw(42, 0, 2.7);
    }

    function wheel(x, y, r, angle) {
      at(x, y, angle, r / 16, function () {
        oval(0, 0, 16, 16, ink);
        oval(0, 0, 13, 13, gold, 1.5);
        oval(0, 0, 10, 10, shadow, 1.8);
        line('M-9 0H9M0 -9V9', 3.8, brass);
        screw(0, 0, 4.5);
      });
    }
    function terminal(receive) {
      // Common cast-iron mounting shoe and enamel plinth.
      box(-39, 30, 78, 14, 4, shadow, 3.4);
      box(-44, 38, 88, 9, 3, steel, 3.4);
      line('M-39 40H38', 2, '#9eb6b4');
      box(-35, 18, 70, 19, 4, brass, 3);
      stripes(-31, 25, 62, 9);
      if (receive) {
        box(3, -32, 42, 67, 8, deep, 4);
        box(6, -29, 36, 57, 6, teal, 2);
        line('M39 -19V14M35 -23V-22', 2.6, '#91e7cf');
        for (let i = 0; i < 3; i++) {
          box(24, 4 + 5 * i, 12, 2.8, 1.4, ink);
        }
        screw(33, 22);
        // Flaring mouth, with an inset chamber and rollers along the sill.
        draw('M-39 -32L12 -19Q21 -17 21 -10V12Q21 20 12 22L-39 33Z', teal, 3.8);
        draw('M-33 10L18 4V14Q18 19 9 20L-33 29Z', deep);
        draw('M-39 -25L8 -13Q14 -11 14 -5V7Q14 13 8 14L-39 26Z', shadow, 3);
        draw('M-40 -20L7 -9Q10 -8 10 -5V7L-40 15Z', ink);
        line('M-24 -9L-13 0L-24 9M-9 -6L-2 0L-9 6', 3.6, gold);
        draw('M-42 -34L13 -20Q19 -18 15 -11L-42 -24Z', '#69d3bd', 3.2);
        draw('M-42 34L14 22Q20 19 16 12L-42 24Z', teal, 3.2);
        line('M-35 -30L8 -19M-34 25L9 16', 2.3, cream);
        box(-47, -37, 12, 17, 4, gold, 3.2);
        box(-47, 20, 12, 17, 4, gold, 3.2);
        screw(-41, -28);
        screw(-41, 28);
        for (let i = 0; i < 3; i++) {
          wheel(-26 + i * 14, 24 - i * 3, 5, -time * 1.7);
        }
        // Jewel signal with a raised brass bezel.
        const lamp = sad ? coral : happy ? '#90f778' : '#58dfaa';
        box(9, -36, 30, 15, 4, brass, 3.4);
        oval(24, -31, 16, 16, gold, 3.7);
        oval(24, -31, 12.2, 12.2, sad ? '#a92f2a' : deep, 2.2);
        oval(24, -33, 10.1, 9.2, lamp);
        oval(19, -38, 3.4, 1.7, white, 0, ink, -.48);
        line(sad ? 'M20 -34L28 -26M28 -34L20 -26' : 'M18 -31L22 -27L30 -35', 3, ink);
        if (happy || flying) {
          at(24, -31, 0, .94 + .06 * beat, function () {
            line('M-19 -5L-24 -7M-16 -12L-19 -15M18 -7L23 -9M18 5L23 7', 2.7, gold);
          });
        }
      } else {
        draw('M-38 28L-25 2L8 4L24 28Z', steel, 3.5);
        box(-46, -15, 15, 30, 6, brass, 3.2);
        box(-34, -35, 21, 20, 4, steel, 3.4);
        box(-39, -43, 30, 11, 4, coral, 3.2);
        line('M-34 -40H-18', 2.4, cream);
        box(-30, -30, 13, 5, 1.5, ink);
        // The muzzle recoils independently of the carriage.
        at(flying ? -2.5 * (1 + beat) : 0, 0, 0, 1, function () {
          draw('M-12 -21L37 -17V18L-12 21Z', coral, 3.7);
          draw('M-7 8H36V16L-7 19Z', '#b13e2d');
          line('M0 -15L33 -12', 3, '#ffb36b');
          line('M12 -5L19 0L12 5M21 -5L28 0L21 5', 3.1, cream);
          box(0, -23, 9, 46, 3, gold, 3);
          line('M3 -18V-8', 2, white);
          box(31, -23, 13, 46, 4, gold, 3.3);
          oval(41, 0, 6.5, 21.5, brass, 3);
          oval(42, 0, 3.8, 16.8, ink);
          line('M35 -18V-8', 2, white);
        });
        draw('M-38 -11Q-36 -23 -22 -23H-6V23H-23Q-38 23 -38 8Z', teal, 3.5);
        line('M-33 -11Q-32 -18 -23 -18H-12', 2.6, cream);
        line('M-34 11Q-31 19 -20 19H-10', 3.4, deep);
        oval(-21, -1, 13.5, 13.5, gold, 3);
        oval(-21, -1, 10.2, 10.2, cream, 1.9);
        line('M-28 -3L-26 -2M-21 -9V-7M-14 -3L-16 -2', 1.7);
        at(-21, 1, .48 + .32 * beat, 1, function () { line('M0 0V-8', 2.6, coral); });
        oval(-21, 1, 2.3, 2.3, ink);
        wheel(-23, 30, 16.7, beat * .15);
        wheel(26, 34, 12, -beat * .2);
      }
    }
  };
}());
