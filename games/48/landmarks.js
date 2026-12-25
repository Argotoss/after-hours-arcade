(function () {
  'use strict';

  const ink = '#163d43', deep = '#203b48', cream = '#fff2c8', butter = '#ffd578';
  const vermilion = '#ed5940', wine = '#983a39', sea = '#217267';
  const tau = Math.PI * 2;
  const paths = new Map();

  // The drawing grid has 100 units to a tile radius. Only static contours are cached.
  function pen(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 100, s / 100);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function paint(d, fill, stroke = ink, w = 3) {
      let p = paths.get(d);
      if (!p) {
        p = new Path2D(d);
        paths.set(d, p);
      }
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = w;
        ctx.stroke(p);
      }
    }
    function oval(cx, cy, rx, ry, fill, stroke, w = 3, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, angle, 0, tau);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    }
    function place(px, py, size, angle, draw) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(size, size);
      draw();
      ctx.restore();
    }
    function glow(px, py, r, color) {
      const gradient = ctx.createRadialGradient(px, py, 0, px, py, r);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, 'rgba(255,91,21,0)');
      oval(px, py, r, r, gradient);
    }
    return {
      ctx, paint, oval, place, glow,
      flat: (d, color) => paint(d, color, null),
      line: (d, color, w) => paint(d, null, color, w),
      done: () => ctx.restore()
    };
  }

  function foliage(b, x, y, scale, tilt = 0) {
    b.place(x, y, scale, tilt, () => {
      b.paint('M-16 0Q-25-10-24-16Q-12-16-6-8Q-9-19-2-26Q5-20 5-10Q10-18 20-18Q20-9 12-4Q20-6 25-2Q7 7-16 0Z', '#22836a', ink, 2.7);
      b.flat('M-17-2L-22-13Q-12-11-6 0L-3-22Q3-14 1 1Q11-13 18-15Q13-4 6 1Z', '#83bd57');
      b.line('M-3-17L-3-5M-18-11L-12-6', '#d2dc72', 2);
    });
  }

  function tree(b, x, y, scale, lean, time) {
    const {paint, line, flat, oval, place} = b;
    place(x, y, scale, lean, () => {
      paint('M-9 2Q5-20-4-55L5-58Q17-24 6 2Q0 6-9 2Z', '#aa6543', ink, 3.5);
      flat('M-6 1Q6-23-2-54L2-54Q10-25-1 0Z', '#ffbc68');
      line('M-2-11L8-10M1-23L10-24M1-36L8-39M-1-47L6-49', '#844438', 2.5);
      place(0, -55, 1, Math.sin(time * 1.7 + lean) * .045, () => {
        for (const [a, size, color, light] of [
          [-2.75, .86, '#258a70', '#6ec86b'], [-2.05, .83, '#3da45f', '#b6d960'],
          [-1.12, .87, '#4ead5c', '#c6e16b'], [-.48, .98, '#258b67', '#a0d95c'],
          [2.67, 1.04, '#187561', '#83c955'], [.33, .95, '#107162', '#75bd55'],
          [1.32, .78, '#24875d', '#a3cf54']
        ]) {
          place(0, 0, size, a, () => {
            paint('M-2 0Q17-24 38-9Q45-4 48 7L34-1L32-6L31-2L22-4L18-10L18-4L5 2Z', color, ink, 3.3);
            flat('M1-1Q27-24 45 3Q27-12 1-1Z', light);
          });
        }
        oval(-5, 2, 5, 5.4, '#a15635', ink, 2.4);
        oval(4, 5, 5.2, 5.7, '#c77836', ink, 2.4);
        oval(2, 3, 2, 1.7, butter);
      });
    });
  }

  function palm(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    const phase = t + (n || 0) * 2.31;
    b.oval(3, 27, 49, 13, 'rgba(15,76,64,.28)', null, 0, -.09);
    b.oval(0, 23, 38, 9, '#579953');
    tree(b, 10, 23, .71, .39, phase + 1);
    tree(b, -6, 27, .99, -.17, phase);
    foliage(b, -18, 30, .67, -.16);
    foliage(b, 13, 30, .53, .24);
    b.oval(25, 30, 4, 2.5, '#f4cd74');
    b.done();
  }

  function rock(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    const {paint, flat, oval, line} = b;
    oval(4, 30, 64, 18, 'rgba(15,60,58,.32)');
    b.place(0, 0, 1, Math.sin((n || 0) * 7.3) * .055, () => {
      paint('M-61 24L-49-20L-35-31L-26-26L-13-72L4-83L17-77L30-22L43-31L55-17L63 28L42 39L-15 44L-49 37Z', '#354c59', ink, 4.5);
      flat('M-59 24L-48-19L-36-28L-33-4L-42 23Z', '#879597');
      flat('M-45 26L-29-7L-12-70L4-80L-5-26L-25 23Z', '#6d7f88');
      flat('M-14-67L4-80L15-75L4-68L-4-41L-8-51L-28-9Z', '#c7baa4');
      flat('M5-67L15-74L30-19L20 16L7-12Z', '#273c4d');
      flat('M-22 26L-3-20L-1-43L7-16L-6 13L4 34Z', '#536575');
      flat('M24 24L30-19L43-28L48-12L40-12L37 5Z', '#82949a');
      flat('M-55 28L-21 22L-7 32L12 21L29 24L51 6L60 27L39 37L-14 42Z', '#243c49');
      line('M-47-16L-36-26L-31-23M-8-59L-14-41M32-18L42-26', '#e3ceb1', 2.8);
      paint('M-17 42L-10 23L6 15L20 20L30 39L12 46Z', '#51616a');
      flat('M-13 39L-8 24L6 17L15 21L0 25Z', '#94a1a0');
      flat('M1 27L17 23L27 38L11 43Z', deep);
      foliage(b, -37, 35, .68, -.17);
      foliage(b, 42, 34, .48, .18);
      oval(-23, 43, 6, 3.7, '#768487', ink, 2);
    });
    b.done();
  }

  function walker(b, x, y, k, t, variant, walking) {
    const {oval, paint, line, place} = b;
    const i = Math.abs(Math.floor(variant || 0)) % 4;
    const skin = ['#b86847', '#edaa6c', '#975337', '#d78555'][i];
    const shirt = [vermilion, '#41b9b1', '#ffb942', '#ed8462'][i];
    const step = walking ? Math.sin(t * 11 + i) : 0;
    place(x, y, k, 0, () => {
      oval(1, 18, 11, 3.7, 'rgba(15,49,47,.33)');
      place(-4, 9, 1, step * .69, () => line('M0 0L0 7L2 8', deep, 5));
      place(4, 9, 1, -step * .69, () => line('M0 0L0 7L2 8', deep, 5));
      place(0, -Math.abs(step) * 2, 1, step * .06, () => {
        oval(-8, 5 + step * 4, 3.3, 4, skin, ink, 2.3);
        oval(8, 5 - step * 4, 3.3, 4, skin, ink, 2.3);
        paint('M-8 11L-7 0Q0-6 7 0L8 11Q1 14-8 11Z', shirt, ink, 2.7);
        line('M-4 1L0 4L4 1', cream, 2.2);
        oval(0, -8, 9.7, 9.6, skin, ink, 2.8);
        if (i % 2) {
          oval(-6, -17, 5, 5, deep, ink, 1.8);
          paint('M-10-6Q-15-20 0-20Q12-20 10-7Q5-10 2-14Q-2-9-10-6Z', '#453236', ink, 2.4);
          oval(-8, -13, 3.1, 3, butter);
        } else {
          paint('M-9-12Q-8-21-1-21Q8-21 9-12Z', butter, ink, 2.4);
          line('M-7-15L7-15', vermilion, 2.8);
          oval(0, -12, 12.5, 3.4, '#ffdc88', ink, 2.2);
        }
        oval(-3, -6, 1.35, 1.8, deep);
        oval(4, -6, 1.35, 1.8, deep);
      });
    });
  }

  function person(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    walker(b, 0, 0, 1, t, n, true);
    b.done();
  }

  function pennant(b, x, y, k, time, color) {
    b.place(x, y, k, 0, () => {
      b.line('M0 0V-45', ink, 5);
      b.line('M-1 0V-45', '#ffe6a2', 1.8);
      b.place(0, -43, 1, Math.sin(time * 3.6) * .095, () => {
        b.paint('M0 0Q11-4 18 0L33 2Q18 7 11 13L0 14Z', color, ink, 3);
        b.flat('M2 1Q12-2 19 2L25 3L13 5L2 4Z', '#fff1aa');
      });
      b.oval(0, -46, 3.2, 3.2, butter, ink, 1.8);
    });
  }

  function hut(b, x, y, k, roof) {
    const {oval, flat, paint, line} = b;
    b.place(x, y, k, 0, () => {
      oval(3, 1, 33, 8, 'rgba(24,62,54,.36)');
      paint('M-26-29H26V-3Q21 5-2 4Q-23 4-26-3Z', cream, ink, 3.6);
      flat('M12-28H24V-3L14 0L10 1Z', '#de9960');
      flat('M-24-29H23V-19Q-1-11-24-19Z', '#edbb76');
      paint('M-10 2V-10Q-9-21 0-21Q9-20 9-10V3Z', '#724137', ink, 2.6);
      flat('M-6 2V-11Q-6-16 0-17L0 2Z', '#392f36');
      line('M-19-13V-7M17-13V-7', sea, 5);
      paint('M-34-27Q-18-39-8-51L-1-59L7-53Q16-42 34-28Q30-19 20-23Q15-18 7-21Q-1-16-9-21Q-15-18-22-23Q-32-20-34-27Z', roof, ink, 3.8);
      flat('M0-55Q12-42 31-27L22-26L17-29L11-25L7-29L3-24Q6-38 0-55Z', wine);
      flat('M-28-28L-4-52L-13-35L-8-37L-14-27L-20-28L-23-25Z', '#ff9960');
      line('M-3-43L-7-32M7-38L11-30M-23-26L-20-30M-3-26L-2-30M21-27L18-31', '#ffbf72', 2.4);
      line('M-6-55L0-59L6-55', wine, 4);
      line('M-4-57L0-59', butter, 2.3);
    });
  }

  function village(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    b.oval(0, 21, 78, 35, 'rgba(29,82,61,.28)');
    b.paint('M-75 20Q-63-8-33-12Q13-30 61-7Q86 7 73 30Q52 55 18 53Q-35 63-65 41Z', '#98b860', '#437f54', 2.4);
    b.flat('M-56 13Q-9-18 44 2Q63 9 61 24L41 31L24 48L4 51L14 32L-27 36Z', '#efd084');
    b.oval(14, 43, 4.5, 2.2, '#fff0ad');
    b.oval(20, 36, 3.2, 1.8, '#d7a563');
    b.oval(-17, 44, 3, 1.6, '#fad476');
    tree(b, -43, 6, .77, -.18, t);
    pennant(b, 47, -11, 1, t, vermilion);
    hut(b, -4, -1, .95, '#da4936');
    foliage(b, 58, 7, .79);
    hut(b, 41, 25, .97, '#f66a42');
    hut(b, -28, 35, 1.1, '#ef513d');
    foliage(b, -62, 33, .74, -.33);
    foliage(b, 57, 39, .62, .2);
    b.oval(-58, 25, 3.1, 3, '#ff9261', wine, 1.4);
    b.oval(-63, 29, 2.2, 2.3, butter);
    b.oval(59, 34, 2.5, 2.6, butter);
    const spots = [[4, 34], [27, 42], [-31, 48], [-9, 51]];
    for (let i = 0; i < Math.min(n, 4); ++i) {
      walker(b, spots[i][0], spots[i][1], .73, t, i, false);
    }
    b.done();
  }

  function harbor(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    const {oval, flat, line, paint, place} = b;
    const phase = t * 2.1 + (n || 0) * 3.2;
    oval(35, 7, 53, 23, 'rgba(12,82,82,.35)');
    line('M-86 25Q-68 32-51 26M-80 32L-68 34M-6 45Q14 50 42 39M59 27Q81 24 90 17', '#b9f4dc', 3);
    paint('M8-7L21-21L59-23L77-15L88 2L76 15L43 22L11 13L1 4Z', '#4b6570', ink, 4);
    flat('M4 1L24-19L60-21L75-13L83-3L59 6L29 9Z', '#9caa98');
    flat('M45 10L63 5L77 4L83 1L74 13L46 19Z', '#263e50');
    line('M63 17L76 14L86 6M77 19L84 15', '#f0f8da', 2.5);
    foliage(b, 70, -5, .6, .4);
    pennant(b, 46, -76, .78, t, '#ffbe28');
    paint('M23-4L32-63H56L65-4Q49 7 23-4Z', '#fff1c8', ink, 4);
    flat('M28-31Q43-25 60-31L57-47Q42-42 31-47Z', vermilion);
    flat('M51-61L55-61L63-5L51-2Z', 'rgba(119,54,51,.34)');
    paint('M37 0V-11Q42-20 48-11V0Z', deep, ink, 2.6);
    oval(42, -38, 3.5, 4, deep);
    paint('M27-60V-79H61V-60Z', '#ffca45', ink, 3.3);
    flat('M31-76H46L36-63H31Z', '#fff6b8');
    line('M36-78V-63M52-78V-63', ink, 2.8);
    paint('M20-62H68L62-55H26Z', '#40646a', ink, 3);
    paint('M21-79Q29-91 44-94Q59-91 67-79Z', vermilion, ink, 3.6);
    flat('M28-81Q33-88 44-91L39-81Z', '#ffaf64');
    b.glow(43, -69, 16 + Math.sin(phase) * 2, 'rgba(255,248,157,.85)');
    // Board ends, shaded stringer and salt-bleached bollards.
    place(15, 29, 1, -.29, () => {
      paint('M-68-10H64V15H-68Z', '#7b4739', ink, 4);
      for (let i = 0; i < 11; i++) {
        place(-62 + i * 12, 0, 1, Math.sin(i * 5) * .025, () => {
          paint('M-6-13H6V9L-5 10Z', i % 3 === 1 ? '#d48a4d' : '#f0b968', '#814d3a', 2.1);
          line('M-3-10H3M-2-6V3', '#ffdb8d', 1.6);
        });
      }
      for (const px of [-62, -5, 54]) {
        for (const py of [-10, 10]) {
          place(px, py, 1, .29, () => {
            paint('M-4 1V-9H4V1Q0 5-4 1Z', '#7d503b', ink, 2.3);
            oval(0, -9, 4.7, 3, '#ffd38a', ink, 2.2);
          });
        }
      }
      place(31, 1, 1, .14, () => {
        oval(1, 2, 11, 8, '#95563a');
        oval(0, 0, 10, 7.6, '#fff4cd', ink, 2.4);
        line('M-7-3L-5-5M6-4L7-2M-7 3L-5 5M6 4L7 2', vermilion, 4.1);
        oval(0, 0, 4.4, 3.1, '#a46042', ink, 1.8);
      });
    });
    oval(-44, 17, 43, 9, 'rgba(12,69,76,.32)');
    line('M-12 11Q-14 30 7 11M-72 15Q-69 41-47 28', ink, 3.6);
    line('M-12 11Q-14 30 7 11M-72 15Q-69 41-47 28', '#ffdb91', 1.6);
    place(-45, 10 + Math.sin(phase) * 1.7, 1, Math.sin(phase + .3) * .041, () => {
      paint('M-43-4Q-2 4 41-4L25 10Q-18 20-34 9Z', '#af5738', ink, 4);
      flat('M-38-1Q0 6 35-1L27 5Q-4 11-33 4Z', '#ffcc75');
      line('M-4-3V-69', ink, 4);
      paint('M-8-64Q-35-43-42-10L-8-8Z', cream, ink, 3.5);
      flat('M-10-54Q-20-46-27-35L-10-32ZM-10-24L-33-27L-38-17L-10-14Z', vermilion);
      paint('M0-55Q25-40 34-12L0-8Z', '#ffedb9', ink, 3.5);
      flat('M2-51L4-14L26-15Q9-18 2-51Z', '#f4bd6f');
      paint('M-4-68L15-64L-4-58Z', '#ffba2e', ink, 2.6);
    });
    line('M-86 20Q-76 25-66 23M-34 25Q-23 26-14 21', '#e5fff2', 2.6);
    b.done();
  }

  function volcano(ctx, x, y, s, t, n) {
    const b = pen(ctx, x, y, s);
    const {oval, paint, line, flat, place, glow} = b;
    const phase = (n || 0) * 4.713;
    const pulse = .5 + .5 * Math.sin(t * 3.8 + phase);
    oval(2, 41, 158, 47, 'rgba(15,66,59,.29)');
    oval(1, 34, 146, 44, 'rgba(12,60,55,.38)');
    paint('M-155 34L-139 3L-119-10L-107-38L-92-51L-72-101L-55-116L-46-142Q-1-156 44-141L59-110L80-88L96-46L114-38L126-11L145 1L157 34L146 48L112 55L95 69L59 73L39 83L-17 81L-35 74L-79 74L-97 61L-128 59Z', '#445461', ink, 5.5);
    // Splintered sunlit ridges and the cooler seaward face.
    flat('M-152 34L-137 5L-117-8L-105-36L-90-48L-70-99L-53-114L-44-138L-18-132L-47-78L-63-70L-98-9L-132 23Z', '#869397');
    flat('M-130 21L-100-12L-70-49L-53-90L-31-124L-42-78L-57-52L-68-11L-99 31Z', '#576c78');
    flat('M-118-6L-104-35L-89-46L-69-98L-55-111L-70-74L-77-43L-92-27L-101-25Z', '#c2b59d');
    flat('M-68 37L-37-59L-30-80L-11-118L-14-70L-8-48L-34 0L-41 38Z', '#78848a');
    flat('M-55 15L-37-50L-15-97L-16-77L-33-32L-28-34Z', '#b5ada0');
    flat('M8-128L43-138L57-109L78-86L93-44L112-36L124-9L143 3L154 33L143 46L111 52L91 66L61 70L38 80L-13 78L8 52L-1-8L10-52L-2-88Z', '#293d50');
    flat('M30-124L54-103L70-84L84-49L91-17L113 2L118 27L83 6L60-38L55-68Z', '#516076');
    flat('M47-112L76-85L92-42L80-48L64-80Z', '#8e8990');
    flat('M-2-73L16-106L35-61L32-21L54 21L33 16L11-20Z', '#434b60');
    flat('M-17 63L1 13L6-30L16 4L11 47Z', '#6b6e79');
    flat('M-147 39L-105 27L-83 28L-59 43L-33 29L-20 58L-4 54L14 27L57 43L70 30L101 26L125 35L152 29L142 46L110 52L93 65L58 70L38 80L-16 78L-37 71L-78 71L-96 58L-127 56Z', deep);
    line('M-83-37L-68-53L-61-75M-121 13L-108 4M-42-24L-36-42M-12-73L-15-53M74-29L91-5M109-27L116-10L130 0', '#263e4d', 3);
    flat('M-79-27L-63-51L-68-32L-75-18ZM-50-47L-43-67L-42-59ZM-3-7L-10 15L-12 5ZM45-29L56-19L61 1L49-12Z', '#374753');
    line('M-66-82L-59-98M-96-31L-99-25M-48-18L-51-10M-21-66L-22-70M-125 2L-130 6', '#d2bd9f', 2.5);
    paint('M-153 36L-146 17Q-141 11-131 13Q-129 1-117 4Q-102-11-82 0L-68-12L-59-5L-73 16L-96 35L-116 32L-134 44Z', '#357c62', ink, 3.6);
    flat('M-146 23L-132 15L-128 7L-115 8L-105 1L-82 4L-75-3L-83 11L-101 10L-119 23L-131 20Z', '#96bb52');
    paint('M54 46L72 25L91 24L98 8L113 6L116-3L131 4L144 9L153 31L138 38L112 36L95 49Z', '#27695b', ink, 3.6);
    flat('M77 28L94 26L101 12L116 10L119 3L139 12L145 22L128 15L121 23L106 21L96 34Z', '#70a64f');
    // A dark cooled crust, orange liquid and a thin yellow core share each channel.
    const flows = [
      ['M-31-133L-38-107L-58-86L-65-61L-84-43L-93-19L-116 1', 9],
      ['M-61-70L-80-61L-88-45L-105-36', 4],
      ['M23-127L35-108L38-92L56-72L61-44L82-25L91-3L108 8', 8],
      ['M54-73L71-65L83-42', 4],
      ['M-6-129L-9-103L-20-83L-13-59L-24-38L-27-12L-42 4L-51 28L-72 41', 13],
      ['M-15-60L2-43L0-22L19 2L23 22L39 35L44 52', 7],
      ['M-39 1L-59 3L-72 16L-86 18', 5]
    ];
    for (const [d, w] of flows) line(d, '#562e3c', w + 5);
    for (const [d, w] of flows) line(d, '#e63729', w + 1);
    for (const [d, w] of flows) line(d, '#ff8028', w * .73);
    for (const [d, w] of flows) line(d, '#ffe45c', w * (.23 + pulse * .13));
    ctx.save();
    ctx.setLineDash([6, 24, 2, 38]);
    ctx.lineDashOffset = -(t * 21 + phase);
    for (const [d, w] of flows) {
      if (w >= 7) line(d, '#fff5a8', w * .22);
    }
    ctx.restore();
    glow(-15, -75, 35, 'rgba(255,101,17,.32)');
    glow(-48, 23, 27, 'rgba(255,103,23,.34)');
    paint('M-57-131L-47-148L-23-157L-4-154L13-160L40-151L54-138L51-126L36-116L22-119L9-109L-8-116L-24-112L-42-118Z', '#794049', ink, 4.5);
    flat('M-55-131L-46-146L-23-155L-4-152L13-158L38-149L50-137L33-141L15-149L-25-142L-39-130L-43-119Z', '#c16a53');
    paint('M-44-135Q-34-148-4-146Q30-151 44-136Q44-121 8-121Q-37-118-44-135Z', '#8d2a35', '#442f3b', 3.5);
    oval(0, -132, 38, 10.1 + pulse * 1.8, '#ff6022');
    oval(-2, -131, 30, 6.4 + pulse * 1.7, '#ffcf36');
    oval(-6, -132, 16 + pulse * 4, 3.1, '#fff5a2');
    line('M-34-130L-36-117L-39-108M-6-127L-5-115L-9-101M20-127L27-116L34-109', '#ff6b22', 7);
    line('M-33-131L-36-117M-6-130L-5-115L-9-103M20-128L27-116', '#ffdc49', 3.1);
    glow(0, -132, 64 + pulse * 9, 'rgba(255,131,18,.48)');
    // Outcrops around the foot break up the silhouette.
    paint('M-104 53L-89 27L-71 21L-64 38L-49 46L-44 66L-79 71Z', '#50636b', ink, 3.7);
    flat('M-98 51L-87 30L-72 25L-82 44Z', '#98a09a');
    flat('M-70 31L-67 42L-51 48L-48 62L-73 58Z', deep);
    paint('M15 66L28 39L48 31L61 45L77 52L68 69L38 80Z', '#405769', ink, 3.7);
    flat('M22 60L30 41L47 34L40 50Z', '#8b9090');
    flat('M49 36L59 47L73 53L66 66L47 66Z', '#283d4f');
    paint('M-60 65Q-61 55-47 50Q-38 34-21 42Q-11 29 1 41L19 48L11 63L27 72L13 79L-17 78L-31 70Z', '#347f5c', ink, 3.3);
    flat('M-51 58L-46 53L-35 53L-30 44L-19 46L-11 39L-2 42L9 51L-8 49L-17 56L-33 54Z', '#8eb84e');
    foliage(b, -117, 48, .91, -.32);
    foliage(b, -79, 62, .66, .16);
    foliage(b, -23, 72, .89, -.17);
    foliage(b, 68, 61, .83, .21);
    foliage(b, 122, 42, .94, .31);
    for (let i = 0; i < 5; i++) {
      const a = (t * .34 + i * .2 + phase) % 1;
      const u = a < 0 ? a + 1 : a;
      const px = -6 + 43 * u * u + Math.sin(i * 8 + u * 4) * 9;
      const py = -144 - 78 * u;
      ctx.save();
      ctx.globalAlpha *= Math.sin(u * Math.PI) * .56;
      place(px, py, .48 + u * .9, .15 * Math.sin(i), () => {
        flat('M-16 6Q-22-3-12-7Q-12-17 0-15Q7-19 12-8Q22-6 18 2Q18 10 5 9Q-6 15-16 6Z', '#a69291');
        flat('M-17 1Q-19-5-10-6Q-9-15 0-13Q8-16 11-6Q17-6 17 1Q6-4 2 2Q-8-4-17 1Z', '#f9dfbe');
      });
      ctx.restore();
    }
    for (let i = 0; i < 12; ++i) {
      const u = ((t * (.66 + i % 3 * .11) + i * .618 + phase) % 1 + 1) % 1;
      const drift = Math.sin(i * 5.7 + phase);
      const px = drift * (9 + u * 46);
      const py = -133 - Math.sin(Math.PI * u) * (23 + (i % 5) * 7) + u * 8;
      const r = Math.sin(Math.PI * u) * (1.7 + i % 3 * .55);
      oval(px, py, r, r * 1.48, '#ffdf50', '#ef4c24', r * .8, drift * .55);
    }
    b.done();
  }

  window.PocketArt = {volcano, village, harbor, palm, rock, person};
})();
