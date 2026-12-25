(() => {
  'use strict';

  const ink = '#142941';
  const deep = '#334e76';
  const slate = '#6085ac';
  const lake = '#85b3cd';
  const pearl = '#fff6db';
  const red = '#ec4139';
  const claret = '#a52638';
  const gold = '#ffbd48';
  const clamp = n => Math.max(0, Math.min(1, n));

  // The drawing grid has its baseline at 66. Keep the caller's origin on the toes.
  window.drawPigeon = function drawPigeon(ctx, t, mode, isAiming, vy, gliding, squash) {
    const flying = mode === 'flying';
    const won = mode === 'won';
    const aim = !flying && !won && isAiming;
    const sail = flying && gliding;
    const hit = clamp(squash || 0);
    const rise = flying ? clamp(-vy / 440) : 0;
    const fall = flying ? clamp(vy / 480) : 0;
    const breath = Math.sin(t * 3.6);
    const beat = sail ? 0.48 * Math.sin(t * 4.1 - 0.75) : Math.sin(t * 25);
    const hop = won ? Math.max(0, Math.sin(t * 7.6)) ** 2 : 0;
    const wind = flying ? 1 : aim ? 0.52 : 0;
    const pitch = flying ? 0.31 * fall - 0.24 * rise - (sail ? 0.07 : 0) : 0;

    function begin(x, y) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    function line(x, y) { ctx.lineTo(x, y); }
    function q(x, y, u, v) { ctx.quadraticCurveTo(x, y, u, v); }
    function c(x, y, u, v, a, b) { ctx.bezierCurveTo(x, y, u, v, a, b); }
    function paint(fill, width = 0, edge = ink) {
      if (fill) {
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (width) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }
    function oval(x, y, rx, ry, fill, width = 0, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      paint(fill, width);
    }
    function pivot(x, y, angle) {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.translate(-x, -y);
    }

    function foot(x, far) {
      ctx.save();
      ctx.translate(x, 55);
      if (flying) ctx.rotate((far ? 1.35 : 1.02) - 0.83 * fall + 0.09 * beat);
      if (won) ctx.rotate(hop * (far ? 0.85 : -0.72));
      begin(-2.2, 0);
      line(1.7, 0);
      line(1.9, 6);
      c(5.2, 5.4, 8.3, 7.2, 7.8, 9.5);
      q(7.5, 10.7, 5.7, 10);
      q(3.2, 9, 2.1, 9.9);
      q(-0.2, 10.8, -1.5, 9.4);
      q(-5.6, 10.9, -5.3, 8.2);
      q(-5, 6.8, -2.2, 6.2);
      paint(far ? '#db6943' : '#ff9148', 1.9);
      begin(0.6, 7.3);
      q(2.6, 7.7, 2.9, 9.5);
      paint(null, 1.15);
      ctx.restore();
    }

    function tail() {
      ctx.save();
      pivot(-13, 47, flying ? -0.24 - 0.1 * fall : aim ? 0.22 : breath * 0.045);
      begin(-12, 40);
      q(-23, 41, -33.4, 35.4);
      q(-37.1, 35.9, -32.9, 42.8);
      q(-36.2, 44.2, -31.4, 47.8);
      q(-24.4, 53.1, -12, 54.2);
      paint(deep, 2.2);
      begin(-32.8, 42.7);
      q(-27.6, 46, -21.2, 46.5);
      paint(null, 1.45);
      begin(-28, 39.2);
      q(-23, 41.7, -15.5, 42);
      line(-16, 51.8);
      q(-23.6, 51.3, -26.6, 49.2);
      q(-23.8, 44, -28, 39.2);
      paint(slate);
      ctx.restore();
    }

    function ribbons() {
      const ripple = Math.sin(t * (7 + 7 * wind));
      const tip = Math.sin(t * (7 + 7 * wind) - 1.5);
      ctx.save();
      ctx.translate(-5, 31.7);
      ctx.rotate(0.21 * fall - 0.23 * rise + 0.04 * breath);
      ctx.scale(1 + 0.47 * wind, 1);
      begin(1, 0);
      q(-8, -1.2, -19, 3.1 + tip * 1.6);
      line(-15, 8.1 + tip * 1.6);
      q(-8.2, 3.4, 1, 4);
      paint(claret, 1.8);
      const y = -8.7 + tip * (1.7 + wind * 1.8) + wind * 4;
      begin(1, -1.5);
      c(-9, -1, -10, -12 + ripple * 2, -26, y);
      line(-22.8, y + 3.2);
      line(-26.8, y + 6.8);
      c(-13, y + 3, -11.2, 5 + ripple * 2, 1, 3.5);
      paint(red, 1.85);
      begin(-20.3, y + 1.4);
      q(-14, -8.5 + ripple * 1.8, -9.2, -3);
      paint(null, 1.35, '#ff9970');
      ctx.restore();
    }

    function body() {
      begin(-6.3, 28);
      c(-8.7, 35.1, -17.9, 34.6, -22.6, 43.1);
      c(-28.2, 54.2, -11.9, 59.9, 0.1, 59.8);
      c(15.8, 60.3, 24.9, 53.5, 24.1, 42.2);
      q(23.6, 35.7, 17.3, 28);
      paint(slate, 2.3);
      begin(-17.7, 53.4);
      q(0, 60.2, 6.5, 34.3);
      line(17.2, 30.5);
      c(30, 43.4, 22.2, 58.2, 1, 58.6);
      q(-10, 58.9, -17.7, 53.4);
      paint('#abcada');
      begin(16.2, 35.7);
      c(25.5, 40.8, 22.2, 51.8, 12.3, 54.5);
      q(18, 45.4, 16.2, 35.7);
      paint('#dfebdf');
      begin(-20, 50.7);
      q(-11.8, 55.8, -2.6, 53.6);
      q(5.1, 56.9, 11.6, 55.8);
      q(-5.5, 62.9, -20, 50.7);
      paint('#48678d');
    }

    function foldedWing() {
      ctx.save();
      pivot(-5, 39, aim ? 0.31 : breath * 0.038 - hit * 0.15);
      begin(-1, 39);
      c(-5, 32.7, -15.5, 35.8, -20, 41.9);
      q(-22.2, 44.9, -27.6, 46.6);
      q(-28.7, 48.8, -22.6, 49.7);
      q(-24.7, 52.3, -18.4, 52.6);
      c(-10.2, 54.3, 3.6, 50.2, -1, 39);
      paint(deep, 2.1);
      begin(-24.5, 47.2);
      q(-18.2, 44.2, -15.5, 40.1);
      line(-10.8, 49.4);
      q(-17, 52, -21.3, 50.9);
      q(-18.8, 50.1, -18.1, 48.5);
      q(-21.8, 48.9, -24.5, 47.2);
      paint('#789cc0');
      begin(-19.1, 43.1);
      c(-13.8, 34.7, -4.4, 34.9, -1.8, 40.5);
      q(1, 48.6, -9.3, 49.7);
      q(-15.4, 49.5, -19.1, 43.1);
      paint(slate);
      begin(-18.3, 43.1);
      q(-17.4, 47.3, -12.9, 50.3);
      line(-10.2, 49.8);
      q(-15.3, 46.5, -16.3, 41.6);
      paint(ink);
      begin(-13.8, 39.5);
      q(-13, 45.4, -7, 48.3);
      line(-5.1, 46.8);
      q(-10.3, 43.8, -11.1, 38.3);
      paint(deep);
      begin(-15.4, 40.1);
      q(-8.1, 33.6, -3.1, 40.2);
      q(-8.2, 37.7, -15.4, 40.1);
      paint('#a8cee1');
      ctx.restore();
    }

    function openWing(far) {
      const angle = sail ? 0.42 + 0.093 * Math.sin(t * 4.1)
        : won ? 0.52 + 0.55 * Math.sin(t * 17) : 0.13 + 0.91 * beat;
      ctx.save();
      ctx.translate(far ? -0.8 : -5.2, far ? 39.5 : 39);
      ctx.rotate(angle + (far ? 0.35 : 0));
      const span = (far ? 0.84 : 1) * (won ? 0.82 : sail ? 1.12 : 1 + 0.07 * rise);
      ctx.scale(span, far ? 0.83 : sail ? 0.74 : 1);
      begin(3.6, 4.2);
      c(5.7, -5.4, -3.7, -10.6, -15, -8.6);
      q(-25, -6.7, -34.8, -9.4);
      c(-36.7, -7.5, -33, -2.6, -26, -1.6);
      q(-30.8, -1.5, -33, -2.4);
      c(-35, 1, -28.1, 5.2, -21.2, 4.7);
      q(-24.1, 6.2, -27, 6.1);
      c(-26.6, 10.6, -18.2, 11.8, -13.1, 9.5);
      q(-14.6, 11.4, -17.2, 12);
      q(-4.2, 15.1, 3.6, 4.2);
      paint(far ? deep : '#496b95', 2.15);
      if (!far) {
        begin(-32.6, -7.6);
        q(-23, -5, -12, -8.1);
        q(-6.4, 1.6, -8.1, 9.6);
        q(-16.5, 9, -21, 6.8);
        line(-15.4, 4);
        q(-24.8, 4.6, -30.4, -0.7);
        line(-19.8, -0.6);
        q(-29.5, -2.3, -32.6, -7.6);
        paint('#84accd');
        begin(-21.2, -6.8);
        q(-18, 1.7, -13.3, 7.9);
        line(-10.6, 8.9);
        q(-15.7, -0.3, -17.8, -7.1);
        paint(ink);
        begin(-14.7, -7.7);
        q(-11, 6.5, -5.4, 8.6);
        line(-2.7, 6.6);
        line(-11.3, -8.1);
        paint(deep);
        begin(-12, -8.1);
        c(1.1, -9.3, 7.9, 3.1, -2.6, 7.5);
        q(-2, 4.9, -3.3, 3.9);
        q(-6.2, 6.7, -9.4, 5);
        q(-6.4, 2, -8.5, 1);
        q(-13.7, 2.6, -15.3, -1.8);
        q(-10.4, -2.2, -12, -8.1);
        paint(slate);
        begin(-15.4, -7.4);
        q(-5.3, -10.3, 0, -3.3);
        q(-5.1, -5.9, -15.4, -7.4);
        paint('#b3d8e5');
      }
      ctx.restore();
    }

    function mail() {
      begin(13.3, 34);
      q(11.9, 41, 5.3, 48.5);
      paint(null, 5.4);
      paint(null, 2.45, '#be7135');
      ctx.save();
      ctx.translate(2.2, 49.7);
      ctx.rotate(0.13 + (flying ? 0.08 * beat - pitch * 0.5 : 0.04 * breath));
      begin(-8.5, -4.8);
      q(-8.5, -6.3, -6.5, -6.3);
      line(6.6, -6.3);
      q(8.5, -6.3, 8.5, -4.5);
      line(8.5, 4);
      q(8.5, 7, 5.6, 7);
      line(-5.7, 7);
      q(-8.5, 7, -8.5, 4.3);
      paint('#b35d30', 1.95);
      begin(-7.3, -5.2);
      line(7.3, -5.2);
      line(7.3, 3.7);
      line(-7.3, 3.7);
      paint('#f4d493');
      begin(-7.3, -4.8);
      line(0, 0.9);
      line(7.3, -4.8);
      paint(pearl, 1.25, '#7f432e');
      oval(0, 0.6, 2.05, 2.05, red, 0.9);
      ctx.restore();
    }

    function cap() {
      ctx.save();
      pivot(7, 10, -0.048 + (aim ? 0.11 : -0.05 * rise) + 0.055 * hit);
      begin(-4, 12.7);
      c(-11.6, 8.9, -5.3, 2.4, 3.2, 1.5);
      c(11.8, -0.1, 21, 2, 22.1, 7.2);
      line(21.3, 10.5);
      q(5, 10.2, -4, 12.7);
      paint(red, 2.15);
      begin(-4.6, 10.9);
      q(3.2, 5.6, 20.7, 7.4);
      line(19.8, 9.9);
      line(-3.2, 12.6);
      paint(claret);
      begin(-3.6, 7.4);
      q(0.7, 2.5, 9.1, 3);
      paint(null, 1.7, '#ff9770');
      begin(-3.8, 11.5);
      q(5.6, 7.1, 21.3, 8.3);
      q(27.5, 8.2, 30, 11.1);
      q(30, 13.4, 20.5, 12.1);
      q(6.2, 10.1, -3.6, 14.7);
      paint(deep, 1.9);
      begin(-1.6, 11.9);
      q(5.3, 9.4, 13.5, 9.4);
      paint(null, 1.4, gold);
      oval(14.7, 7.5, 3.05, 3.15, gold, 1.4);
      oval(14, 6.7, 1.05, 1, pearl);
      ctx.restore();
    }

    function face() {
      ctx.save();
      const nod = aim ? 0.115 : won ? -0.15 - hop * 0.1 : -0.42 * pitch + 0.023 * breath;
      const look = aim ? 2.3 : flying ? 0.9 : 0.55 * Math.sin(t * 3.6 - 0.6);
      ctx.translate(look, aim ? 0.6 : flying ? 0 : -0.55 * breath);
      pivot(9, 30, nod);
      begin(-4.8, 32.7);
      c(-4, 27.1, -7.8, 23.2, -5.6, 15.9);
      c(-3.5, 8.5, 6.6, 5.2, 15.4, 7.3);
      c(23, 8.6, 27.5, 14.8, 26.1, 22.7);
      q(25.1, 29.1, 17, 33.7);
      q(7.7, 37, -4.8, 32.7);
      paint(slate, 2.25);
      begin(2.5, 14.4);
      q(8.7, 8.4, 20.3, 11.4);
      q(27.2, 16.6, 24.1, 24.5);
      q(20.3, 29.5, 10.2, 27.8);
      q(2, 25.8, 2.5, 14.4);
      paint(lake);
      begin(-5, 19.8);
      q(-0.5, 25.1, 6.3, 25.5);
      q(14.8, 30.7, 22.6, 26.6);
      q(18.5, 34.3, 10.7, 34.3);
      line(-3.6, 32.5);
      q(-3.2, 27.5, -5, 19.8);
      paint('#15566b');
      begin(-3.4, 21.5);
      q(1, 24.5, 6.7, 24.5);
      q(11.7, 28.7, 18.1, 28.4);
      q(14.5, 31.5, 9.3, 29.3);
      q(10.2, 30.7, 11.3, 31.2);
      q(0.8, 31.6, -3.4, 21.5);
      paint('#20b7a5');
      begin(-1.1, 22);
      q(1.9, 23.8, 6.7, 23.8);
      q(5.8, 27.5, -1.1, 22);
      paint('#8cebd1');
      oval(6, 20.6, 2.3, 1.1, '#c2dfe1', 0, -0.23);

      // Lower mandible opens independently so the smile keeps its hinge.
      ctx.save();
      pivot(24.2, 24.2, won ? 0.38 + 0.1 * breath : rise * 0.12);
      begin(23.1, 23.1);
      q(25.5, 32.2, 33.2, 24.2);
      paint('#f27a37', 1.85);
      ctx.restore();
      begin(23.2, 23.6);
      q(25.2, 16.7, 32.4, 21.4);
      q(34.8, 22.9, 35.1, 24.6);
      q(30.2, 23.5, 26.6, 24.8);
      q(24.3, 25.1, 23.2, 23.6);
      paint(gold, 1.9);
      oval(26.5, 21.1, 1.9, 1.25, pearl, 0, -0.35);

      const blink = Math.max(0, 1 - Math.abs(t % 4.4 - 3.62) / 0.095);
      const happy = won && hop > 0.24;
      ctx.save();
      ctx.translate(16, 20.3);
      if (happy || blink > 0.78) {
        begin(-5.1, 0.6);
        q(0, happy ? -6.7 : -1.5, 5.1, 0.6);
        paint(null, 2.6);
      } else {
        ctx.scale(1, (1 - blink) * (aim ? 0.83 : 1));
        oval(0, 0, 6.7, 7.05, pearl, 1.95);
        const px = aim ? 2.3 : 1.65;
        const py = 0.25 + 1.1 * fall - 0.95 * rise - (aim ? 0.65 : 0);
        oval(px, py, 4.25, 4.9, ink);
        oval(px - 1.3, py - 1.9, 1.48, 1.5, '#ffffff');
        oval(px + 1.8, py + 1.5, 0.75, 0.75, '#9de3eb');
      }
      ctx.restore();
      cap();
      if (aim) {
        begin(10.8, 13.6);
        q(15.7, 13.1, 21.7, 16.9);
        paint(null, 2.5);
      }
      ctx.restore();
    }

    function collar() {
      begin(-5.5, 27.8);
      q(7.3, 34.4, 19, 29.5);
      c(22.8, 28.5, 23.3, 34.8, 19.8, 35.8);
      q(7.1, 40.9, -6.4, 33.4);
      paint(red, 2.05);
      begin(-3.8, 32.1);
      q(8.7, 38.3, 20.8, 33.4);
      q(13.4, 40.5, -3.8, 32.1);
      paint(claret);
      begin(3.2, 32);
      q(10, 34.1, 16.8, 31.8);
      paint(null, 1.4, '#ff9261');
      oval(-5.6, 31.3, 4.55, 4.3, red, 1.9, -0.25);
      begin(-8, 30.5);
      q(-7.5, 29, -5.4, 29);
      paint(null, 1.25, '#ffb17a');
    }

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.translate(0, -5.5 * hop);
    ctx.scale(1 + 0.22 * hit + (aim ? 0.055 : 0),
      (1 - 0.29 * hit) * (aim ? 0.89 : flying ? 1 : 1 + breath * 0.011));
    ctx.translate(0, -66);
    pivot(0, 41, pitch);
    if (flying || won) openWing(true);
    foot(6.7, true);
    foot(-7, false);
    tail();
    ribbons();
    body();
    if (flying || won) openWing(false);
    else foldedWing();
    mail();
    face();
    collar();
    ctx.restore();
  };
})();
