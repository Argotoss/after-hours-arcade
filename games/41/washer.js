(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const ink = '#142640';
  const cream = '#fff4cc';
  const sin = Math.sin;
  const cos = Math.cos;
  let shell, rotor;

  function disc(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }

  function arc(c, r, start, end, width, color) {
    c.beginPath();
    c.arc(0, 0, r, start, end);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function enamel(c, radius, stops) {
    const g = c.createLinearGradient(-radius * .55, -radius * .84, radius * .55, radius * .84);
    for (const [at, color] of stops) g.addColorStop(at, color);
    disc(c, 0, 0, radius, g);
  }

  function screw(c, angle, slot) {
    const x = 274 * cos(angle);
    const y = 274 * sin(angle);
    c.save();
    c.translate(x, y);
    disc(c, 0, 1.4, 8.6, '#77ded0');
    disc(c, 0, 0, 8.4, ink);
    disc(c, 0, 0, 6.4, '#7193a0');
    disc(c, -.6, -1.2, 5.2, '#f3e8c1');
    arc(c, 5.3, 3.64, 4.9, 1.4, '#fffdee');
    c.rotate(slot);
    c.beginPath();
    c.moveTo(-4.3, 0);
    c.lineTo(4.3, 0);
    c.lineWidth = 2.4;
    c.strokeStyle = ink;
    c.stroke();
    c.restore();
  }

  function bezel(c) {
    // Rolled outer edge, glazed paint, then the polished retaining ring.
    disc(c, 0, 0, 296, ink);
    enamel(c, 291.5, [
      [0, '#fffef0'], [.36, cream], [.48, '#f1d8a6'],
      [.52, '#fff2ca'], [.8, '#d3b88a'], [1, '#a37c60']
    ]);
    arc(c, 289.8, 3.34, 4.57, 2.5, '#ffffff');
    arc(c, 289.8, 4.62, 4.83, 2.5, '#ffffff');
    arc(c, 288.8, .26, 1.69, 2.5, '#fce4b5');
    disc(c, 0, 0, 286, ink);
    enamel(c, 283, [
      [0, '#83f1d9'], [.17, '#3fdac6'], [.44, '#12b8b2'],
      [.68, '#07979e'], [.88, '#05747e'], [1, '#105569']
    ]);
    arc(c, 281, 3.06, 5.64, 2.4, '#a3f6db');
    arc(c, 280.5, .15, 2.31, 2.8, '#13536b');
    arc(c, 267.5, .05, 2.73, 2.4, '#3fc4ba');
    arc(c, 267.5, 3.28, 5.64, 2.4, '#0f818c');
    arc(c, 277.6, 3.59, 4.25, 3, '#d1ffe6');
    arc(c, 277.6, 4.28, 4.38, 3, '#d1ffe6');
    arc(c, 277.6, 5.4, 5.74, 3, '#89ead4');
    arc(c, 273, .97, 1.43, 2, '#1999a1');

    // Paired diagonal flashes in the enamel.
    for (let i = 0; i < 4; i++) {
      c.save();
      c.rotate(Math.PI / 4 + i * Math.PI / 2);
      c.fillStyle = i === 2 || i === 3 ? '#c1f6da' : '#50c7b9';
      for (const w of [9, 4]) {
        c.beginPath();
        c.moveTo(268, -4);
        c.lineTo(281, -11);
        c.lineTo(281, -11 + w);
        c.lineTo(268, -4 + w);
        c.fill();
        c.translate(0, w + 4);
      }
      c.restore();
    }
    for (let i = 0; i < 8; i++) screw(c, (i + .5) * TAU / 8, i * 1.91 + .45);

    disc(c, 0, 0, 265.5, ink);
    enamel(c, 262.5, [
      [0, '#fff9dc'], [.2, '#c0d8cf'], [.26, '#698fa0'],
      [.36, '#f6f4d8'], [.5, '#aec9c9'], [.54, '#648698'],
      [.73, '#567585'], [.81, '#fff4cc'], [.95, '#a7bbb6'], [1, '#75949d']
    ]);
    arc(c, 261, 3.24, 5.02, 2, '#fffde8');
    arc(c, 257.5, 3.77, 4.09, 4.5, '#ffffff');
    arc(c, 257.5, 4.125, 4.18, 4.5, '#ffffff');
    arc(c, 257.5, 5.43, 5.76, 3.5, '#fffde6');
    arc(c, 257.5, .76, 1.11, 3, '#fffde6');
    arc(c, 257.5, 2.54, 2.75, 3.5, '#e8ffff');
    disc(c, 0, 0, 253.5, ink);
    arc(c, 249.5, .02, 2.69, 3.5, '#456575');
    arc(c, 249.5, 3.12, 5.81, 3.5, '#09192f');
  }

  function drum(c) {
    const depth = c.createRadialGradient(-22, -32, 38, 0, 0, 246);
    depth.addColorStop(0, '#193f60');
    depth.addColorStop(.62, '#163957');
    depth.addColorStop(.88, '#11334e');
    depth.addColorStop(1, '#091f38');
    disc(c, 0, 0, 246, depth);
    arc(c, 224, 0, TAU, 2, '#0c2943');
    arc(c, 222, .27, 2.96, 1.8, '#21465d');
    arc(c, 144, 0, TAU, 1.6, '#163450');

    // Stagger the punched holes and pick out the lower lip of each one.
    for (let row = 0; row < 4; row++) {
      const r = 155 + row * 18;
      const count = 48 + row * 6;
      for (let i = 0; i < count; i++) {
        const a = (i + (row % 2) * .5) * TAU / count;
        const x = r * cos(a);
        const y = r * sin(a);
        const size = 2.8 + row * .33;
        disc(c, x, y + 1.3, size, row < 2 ? '#204563' : '#27516a');
        disc(c, x, y, size, row < 2 ? '#102e4c' : '#0a253f');
      }
    }

    // Swept, stamped ribs leave the central play area open.
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate(-1.77 + i * TAU / 3);
      c.beginPath();
      c.moveTo(220, -38);
      c.bezierCurveTo(195, -34, 170, -10, 161, 21);
      c.bezierCurveTo(158, 33, 166, 38, 176, 30);
      c.quadraticCurveTo(196, 10, 219, 8);
      c.quadraticCurveTo(226, -13, 220, -38);
      c.fillStyle = '#0c273f';
      c.fill();
      c.beginPath();
      c.moveTo(217, -34);
      c.quadraticCurveTo(180, -22, 165, 21);
      c.quadraticCurveTo(163, 30, 172, 23);
      c.quadraticCurveTo(194, -2, 218, -7);
      c.closePath();
      c.fillStyle = '#234c66';
      c.fill();
      c.beginPath();
      c.moveTo(171, 13);
      c.quadraticCurveTo(187, -20, 214, -30);
      c.lineWidth = 3;
      c.strokeStyle = '#34637a';
      c.stroke();
      c.restore();
    }
  }

  function cachePlate(size, paint) {
    const plate = document.createElement('canvas');
    plate.width = plate.height = size * 2;
    const p = plate.getContext('2d');
    p.setTransform(2, 0, 0, 2, size, size);
    p.lineCap = 'round';
    paint(p);
    return plate;
  }

  function water(c, t, speed) {
    const tilt = Math.tanh(speed * .38);
    const swell = 6 + 5 * Math.abs(tilt);
    const phase = t * 1.85;
    function surface(x, rear) {
      return (rear ? 135 : 149) - tilt * x * .095
        + swell * sin(x * .029 + phase + (rear ? 2.3 : 0))
        + 3.4 * sin(x * .067 - t * 2.27) + 1.7 * sin(x * .118 + t * 2.64);
    }
    function pool(rear, color, edge, width) {
      c.beginPath();
      c.moveTo(-250, surface(-250, rear));
      for (let x = -246; x <= 250; x += 4) c.lineTo(x, surface(x, rear));
      c.lineTo(250, 250);
      c.lineTo(-250, 250);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke();
    }
    pool(true, '#13778b', '#44c8c0', 3);
    const lagoon = c.createLinearGradient(0, 127, 0, 245);
    lagoon.addColorStop(0, '#32d3c4');
    lagoon.addColorStop(.48, '#0fadb3');
    lagoon.addColorStop(1, '#076880');
    pool(false, lagoon, '#a5f4dd', 5);

    // Small scalloped rafts of suds ride the same wave as the waterline.
    for (let i = 0; i < 7; i++) {
      const start = -201 + i * 61 + 8 * sin(i * 5 + t * .87);
      for (let j = 0; j < 5; j++) {
        const x = start + j * 7;
        const r = 3 + (3.4 + 2.2 * sin(i * 3.7 + j * 1.2 + t)) * sin((j + 1) * .52);
        const y = surface(x, false) - r * .32;
        disc(c, x, y, r, '#adf6e1');
        disc(c, x - 1, y - 1.3, r * .64, '#efffe9');
      }
    }

    for (let i = 0; i < 22; i++) {
      const u = (t * (.12 + (i % 5) * .016) + i * .618) % 1;
      const x = 185 * sin(i * 2.4) + 4 * sin(phase + i) + 12 * tilt * u;
      const y = surface(x, false) + 92 - 122 * u;
      const r = (2.1 + (i % 4) * 1.22) * sin(Math.PI * u);
      if (r < .65) continue;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.strokeStyle = '#9df8e4';
      c.lineWidth = 1.3;
      c.stroke();
      disc(c, x - r * .33, y - r * .38, r * .28, '#edffed');
    }
    for (let i = 0; i < 9; i++) {
      const x = 152 * cos(i * 2.07) + 7 * sin(phase + i);
      const y = surface(x, false) + 15 + i * 7;
      c.beginPath();
      c.moveTo(x - 15, y);
      c.quadraticCurveTo(x, y + 4 * sin(phase + i), x + 12, y - 1);
      c.strokeStyle = i % 2 ? '#49d6ca' : '#098a9b';
      c.lineWidth = 2.5;
      c.stroke();
    }
  }

  function draw(ctx, t, angle, speed) {
    ctx.save();
    try {
      // The stationary steel lip masks the edge of the rotating punched drum.
      if (!shell) {
        shell = cachePlate(596, bezel);
        rotor = cachePlate(496, drum);
      }
      ctx.drawImage(shell, -298, -298, 596, 596);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 246, 0, TAU);
      ctx.clip();
      ctx.rotate(angle);
      ctx.drawImage(rotor, -248, -248, 496, 496);
      water(ctx, t, speed);
      arc(ctx, 245, 0, TAU, 5, 'rgba(5, 24, 46, .42)');
    } finally {
      ctx.restore();
    }
  }

  window.WasherArt = { draw };
})();
