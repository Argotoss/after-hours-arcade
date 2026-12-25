/* Full-bleed companion prints for the passport. */
window.passportIllustration = function (id) {
  if ((typeof id !== 'string' && typeof id !== 'number') || !/^\d+$/.test(id)) return '';

  const ink = '#12272d', cream = '#fff1cd', red = '#ef6741', gold = '#ffc84b';
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const cut = (d, c = ink) => `<path fill="${c}" d="${d}"/>`;
  const line = (d, c = ink, w = 3) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const oval = (x, y, rx, ry, c = cream) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const dot = (x, y, r, c) => oval(x, y, r, r, c);
  const box = (x, y, w, h, c = ink, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const at = (x, y, s, body) => group(`translate(${x} ${y}) scale(${s})`, body);
  const turn = (a, x, y, body) => group(`rotate(${a} ${x} ${y})`, body);
  const spark = (x, y, r, c = cream) => at(x, y, r / 10, cut('M0-10L2-2 10 0 2 2 0 10-2 2-10 0-2-2Z', c));
  const stars = () => repeat(41, i => {
    const x = (19 + i * 139) % 369, y = (17 + i * i * 19 + i * 7) % 164;
    return i % 7 ? dot(x, y, i % 3 ? 1 : 1.6) : spark(x, y, 4 + i % 4);
  });
  const scene = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" class="cover" viewBox="0 0 370 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${box(0, 0, 370, 200, bg)}${body}</svg>`;

  switch (Number(id)) {
    case 1: { // Internet 2004
      const blue = '#285a80', aqua = '#71d3c3';
      const globe = dot(161, 98, 56, ink) + dot(161, 98, 52, blue) +
        line('M109 98h104M161 46v104M119 68q42 20 84 0M119 128q42-20 84 0M161 46c-42 23-42 81 0 104M161 46c42 23 42 81 0 104', aqua, 2.5) +
        cut('M118 70l14-13 16-6 7 11-12 9 10 6-7 11-12-2-4 12-10-6zM137 99l19 2 9 12-13 14-1 13-9-9-2-15-9-9zM171 75l9-13 15 1 11 15-11 6-7-5-2 11-10 3-9-7z', cream);
      const envelope = turn(-16, 69, 119, box(32, 96, 78, 51, ink, 4) + box(29, 92, 76, 50, gold, 3) +
        cut('M29 92h76l-38 30z', cream) + line('M30 94l37 28 37-28M31 140l25-26m22 0 25 26', '#bc6239', 2.5) + dot(67, 121, 6, red));
      return scene('#ed8966',
        repeat(13, i => line(`M${i * 34 - 44} 0l-67 200`, '#ffba825c', 13)) +
        line('M-3 72C56 10 27 185 144 177S355 20 382 93', ink, 4) +
        box(80, 31, 210, 144, ink, 8) + box(73, 24, 210, 144, cream, 7) +
        box(79, 30, 198, 132, aqua, 3) + box(79, 30, 198, 17, blue) +
        repeat(3, i => dot(90 + i * 11, 38, 3.3, [red, gold, cream][i])) +
        box(251, 35, 18, 6, cream, 1) + at(0, 6, 1, globe) + envelope +
        cut('M197 81l87 50-37 7 22 39-23 13-21-40-26 27z') +
        cut('M204 93l63 36-29 5 23 41-12 6-22-42-21 22z', cream) +
        spark(306, 74, 15) + spark(333, 49, 7, gold) + spark(46, 41, 11));
    }
    case 2: { // Godsim
      const grove = '#21534c', clay = '#bf4930';
      const house = (x, y, s) => at(x, y, s,
        box(-15, -20, 30, 20, cream) + box(4, -20, 11, 20, '#e1a154') +
        cut('M-20-20l12-14H8l12 14Z', clay) + cut('M-8-34L4-20h16L8-34Z', '#8e392a') +
        box(-10, -12, 6, 12) + box(-1, -14, 4, 5));
      const tree = (x, y, h) => box(x - 1.5, y - h, 3, h) + oval(x, y - h * .65, h * .16, h * .55, grove);
      return scene('#f5bb63',
        repeat(21, i => turn(i * 360 / 21, 182, 56, cut('M182 56L169-135h27z', '#ffdc87'))) +
        dot(182, 56, 49, red) + cut('M124 55q58-59 116 0-58 58-116 0Z', cream) +
        dot(182, 55, 25, grove) + dot(182, 55, 15, ink) + spark(176, 49, 9) +
        cut('M0 111L52 76l55 30 33-16 51 24 68-43 37 21 41-35 33 16v127H0Z', '#c57a46') +
        cut('M0 99q64-9 141 35L370 87v113H0Z', '#8a924c') +
        cut('M0 170Q188 77 370 135v65H0Z', '#d2ab4d') +
        tree(86, 145, 44) + tree(103, 140, 32) + tree(246, 122, 42) + tree(258, 124, 32) +
        box(124, 84, 24, 42, cream) + cut('M119 86l17-24 17 24z', clay) +
        box(132, 90, 8, 13, ink, 4) + house(145, 134, 1) + house(207, 129, .9) +
        house(232, 150, 1.1) + house(174, 151, 1.2) + house(117, 153, .76) +
        cut('M190 145C268 150 114 163 186 172Q242 182 246 200H178C195 184 97 176 172 160Q219 150 190 145Z', cream) +
        cut('M0 135q83 9 146 65H0ZM370 112q-86 27-124 88h124Z', grove) +
        repeat(6, i => line(`M${262 + i * 21} 205q24-52 120-73`, '#80a260', 3)) +
        tree(47, 177, 64) + tree(64, 183, 41));
    }
    case 3: { // Ghost Signal
      const mint = '#80ded0', blue = '#18364b';
      const dish = at(148, 105, 1, turn(32, 0, 0,
        cut('M-86-27Q0 96 86-27Z') + oval(0, -27, 86, 17, cream) +
        oval(0, -27, 76, 11, '#79b5ac') +
        line('M-70-27L0-85 70-27M0-27v-58', cream, 3.5) +
        line('M-62 0Q0 52 62 0M-32-3Q0 69 32-3', mint, 2) +
        box(-7, -93, 14, 18, ink, 4) + dot(0, -92, 5, red)));
      return scene(blue, stars() +
        dot(296, 51, 36, gold) + dot(306, 45, 32, red) +
        turn(-19, 296, 51, line('M237 46c-24 22 134 22 119 0', cream, 4)) +
        repeat(3, i => line(`M${212 + i * 12} ${12 - i * 7}q25 12 27 41`, mint, 3)) +
        cut('M0 141l47-33 42 15 42-16 60 39 61-30 30 8 44-33 44 14v95H0Z', '#34707c') +
        cut('M0 161l76-28 85 34 71-22 46 12 92-36v79H0Z', '#21515d') +
        cut('M95 177l32-67 21 7 25 60Z') + line('M113 167l18-39 24 39Z', mint, 3) +
        dot(135, 120, 17, ink) + dish +
        cut('M0 179l85-10 105 3 35 14 92-25 53 6v33H0Z') +
        box(186, 152, 44, 27) + box(193, 159, 10, 7, gold) + box(208, 159, 10, 7, gold) +
        line('M217 153v-31M208 135h18', ink, 3) + dot(217, 122, 3, red) +
        line('M251 141h18l6-11 7 23 8-42 7 30h25', mint, 2.5));
    }
    case 5: { // The Great Filter
      const voidInk = '#211b32', wine = '#823648';
      const orbit = turn(-17, 185, 98,
        oval(185, 98, 181, 35, wine) + oval(185, 98, 167, 29, red) +
        oval(185, 98, 145, 24, gold) + oval(185, 98, 133, 18, voidInk) +
        dot(185, 98, 72, red) + dot(185, 98, 66, gold) + dot(185, 98, 61, cream) +
        dot(185, 101, 59, '#110f21') +
        cut('M13 100Q180 140 357 100Q185 165 13 100Z', red) +
        cut('M35 100Q185 121 335 100Q185 144 35 100Z', cream) +
        line('M63 117Q198 152 310 116', gold, 2.5) +
        repeat(13, i => dot(57 + i * 11, 99 + i * 1.18, 3.8 - i * .23, gold)));
      return scene(voidInk,
        repeat(8, i => turn(-17, 185, 98,
          line(`M-45 ${68 - 11 * i}C36 ${18 - 12 * i} 243 ${31 - 17 * i} 419 82`, '#76354e', 1.5))) +
        stars() + orbit +
        dot(63, 48, 23, '#e78c64') + dot(56, 44, 20, wine) +
        dot(48, 37, 6, '#582840') + dot(61, 50, 4, '#582840') +
        cut('M0 166l33-6 39 15 54 25H0ZM244 200l64-38 25 4 37-30v64Z', '#110f21') +
        cut('M292 172l12-48 12 41-11 13z', gold) + cut('M304 124l18 42-17 12Z', red) +
        spark(304, 123, 8) + spark(92, 24, 6) + spark(341, 98, 5));
    }
    case 6: { // OS 2087
      const plum = '#302344', lilac = '#9b82c4', mint = '#85efca', peach = '#ff9b80';
      const skyline = repeat(23, i => {
        const h = 21 + i * 37 % 77;
        return box(i * 17, 160 - h, 16, h, '#50396b') +
          repeat(4, j => box(i * 17 + 3, 165 - h + j * 7, 7, 2, j === i % 4 ? peach : lilac));
      });
      const portrait = box(114, 28, 135, 137, plum, 8) + box(109, 23, 135, 137, mint, 7) +
        box(113, 37, 127, 119, '#315968', 4) + repeat(3, i => dot(119 + 8 * i, 30, 2.4, plum)) +
        dot(176, 93, 49, lilac) +
        cut('M122 156q2-18 25-26l12-8-1-12q-19-20-10-40 8-20 34-17 26 3 25 29l8 13-9 4-2 15-17 2 1 11q29 8 38 29Z', plum) +
        cut('M148 70q21-29 54-3l-15-6-21 7-14 23z', peach) +
        repeat(11, i => box(114, 45 + i * 10, 125, 1.5, '#aaffdc42')) +
        box(131, 96, 45, 5, '#315968') + box(187, 83, 45, 4, mint) +
        repeat(8, i => box(122 + i * 6, 105 + i * 13 % 25, 6, 5, i % 2 ? lilac : mint));
      const folder = turn(9, 258, 133,
        cut('M217 104h33l9 10h38v48h-80Z', plum) + box(222, 119, 70, 32, cream, 2) +
        cut('M215 126h87l-7 36h-78Z', gold) + box(232, 136, 18, 4, red, 2));
      return scene('#765787', dot(286, 75, 58, peach) +
        repeat(5, i => box(223, 81 + i * 9, 124, 2 + i, '#765787')) + skyline +
        box(0, 157, 370, 43, plum) +
        repeat(13, i => line(`M${i * 29 + 11} 157L${i * 65 - 205} 200`, '#895a9f', 1.5)) +
        line('M0 159h370M0 169h370M0 184h370', lilac, 1.5) +
        box(59, 65, 110, 75, plum, 6) + box(63, 69, 102, 67, lilac, 4) +
        line('M65 80h64M70 115h7l5-13 6 22 7-29 6 20h18', plum, 3) +
        portrait + folder + spark(76, 43, 10, mint) + spark(311, 54, 8));
    }
    case 11: { // The Ninth Thief
      const navy = '#18223e', ice = '#8ed7d5';
      const thief = (x, y, s, c) => at(x, y, s,
        line('M-3-99v61l-19 20 9 23M-3-38l18 15-7 19', c, 7) +
        cut('M-17-12h29l8 39-30 6Z', c) +
        line('M-5 25l-21 14-9 23M13 21l22 4 9 18', c, 7) +
        dot(5, 28, 16, c) + box(-6, 29, 24, 8, cream, 4) +
        dot(2, 33, 2.3, navy) + dot(12, 33, 2.3, navy) +
        line('M-11 15l25-5', red, 4));
      return scene('#435681',
        repeat(3, i => at(20 + 120 * i, 0, 1,
          cut('M0 173V68a45 45 0 0 1 90 0v105Z', navy) +
          line('M45 25v145M1 71h88', '#6576a2', 3))) +
        dot(298, 57, 27, cream) + dot(307, 50, 24, navy) +
        repeat(23, i => box(i * 17, 160 - i * 37 % 44, 19, 51, '#26365a')) +
        box(0, 166, 370, 34, navy) +
        line('M0 102l370 89M0 190l370-76', '#f98175', 2) +
        thief(78, 40, .78, '#687caf') + thief(123, 51, .92, '#72abbf') +
        thief(175, 56, 1.13, '#101629') +
        cut('M188 200l11-45h43l12 45z', '#8295ac') +
        cut('M224 200l2-45h16l12 45z', '#364a6c') +
        box(185, 151, 70, 9, gold, 2) + box(189, 147, 62, 5, cream) +
        cut('M189 119l13-14h36l13 14-31 28Z', ice) +
        cut('M189 119h62l-31 28Z', '#2c8798') +
        cut('M206 119l14-14 14 14-14 28Z', cream) +
        cut('M206 119h28l-14 28Z', ice) +
        spark(242, 106, 12) + spark(265, 124, 5) + spark(49, 67, 6, gold));
    }
    case 16: { // Sound Garden
      const leaf = '#276856', mint = '#a4d5ae', jade = '#529e76';
      const shoot = (x, y, s, tilt, color) => at(x, y, s, turn(tilt, 0, 0,
        line('M0 0Q-10-47 0-84', leaf, 5) +
        cut('M-3-21q-32-3-37-35 33 4 37 35Z', leaf) +
        cut('M-4-41q4-30 30-36-2 32-30 36Z', jade) +
        repeat(7, i => turn(i * 360 / 7, 0, -89, oval(0, -105, 8, 15, color))) +
        dot(0, -89, 11, ink) + dot(0, -89, 5, gold)));
      const notes = (x, y, s) => at(x, y, s, turn(-9, 0, 0,
        oval(0, 0, 8, 5.5, ink) + oval(24, -4, 8, 5.5, ink) +
        line('M6 0v-27l24-4v27', ink, 3.5) + cut('M6-27l24-4v7L6-20Z')));
      const horn = turn(-22, 185, 87,
        cut('M159 69q34 51 9 81l25 6q-8-45 53-87Z', '#d46935') +
        cut('M181 74q23 44-1 75l9 1q-3-38 39-77Z', gold) +
        oval(201, 63, 55, 33, gold) + oval(201, 63, 48, 27, '#b94f31') +
        repeat(12, i => group(`translate(201 63) scale(1 .56) rotate(${30 * i})`,
          oval(0, -24, 10, 22, i % 2 ? red : '#ffae43'))) +
        oval(201, 63, 18, 12, ink) + oval(204, 67, 8, 4, '#633c37'));
      return scene(mint, dot(165, 84, 76, '#ffe599') +
        repeat(5, i => line(`M-8 ${55 + 7 * i}Q79 ${111 + 7 * i} 192 ${51 + 7 * i}T380 ${59 + 7 * i}`, '#468672', 1.6)) +
        cut('M0 139Q62 98 180 154T370 115V200H0Z', jade) +
        cut('M0 161Q67 132 159 168T370 139V200H0Z', leaf) +
        shoot(64, 183, .8, -15, cream) + shoot(94, 182, 1, 8, red) +
        shoot(302, 171, .83, 16, gold) + shoot(269, 184, .65, -12, cream) +
        notes(53, 56, .9) + notes(265, 55, .8) + spark(134, 32, 9) +
        cut('M149 163q-48 4-50-42 45 4 50 42ZM184 152q12-43 54-41-10 42-54 41Z', ink) +
        horn + box(111, 148, 143, 42, ink, 5) + box(105, 146, 155, 8, '#b94f31', 3) +
        repeat(12, i => box(117 + 11 * i, 158, 10, 25, cream, 1)) +
        repeat(11, i => [2, 6, 9].includes(i) ? '' : box(124 + 11 * i, 157, 7, 15, ink, 1)) +
        repeat(16, i => dot((17 + i * 73) % 370, 190 + i * 23 % 11, 2.2, gold)));
    }
    case 17: { // Black Box
      const sky = '#5489a0', shade = '#26465a', coral = '#f28a56';
      const cloud = (x, y, s) => at(x, y, s,
        cut('M-69 0q1-12 21-12 7-20 27-12 15-38 44-13 9 6 9 16 31-4 35 21Z', '#f9dfb6') +
        box(-47, 5, 95, 3, '#f9dfb6', 1.5));
      const plane = turn(-19, 184, 96,
        repeat(2, i => group(`translate(0 96) scale(1 ${i ? -.84 : .84})`,
          box(173, -41, 32, 13, ink, 6) + box(197, -41, 7, 13, red, 2) +
          cut('M217-7L151-83l-19-2 41 80Z', i ? '#9eb6b8' : cream) +
          cut('M151-83l-19-2 6 13 24 2Z', red) +
          cut('M112-5L78-37H67l14 36Z', i ? shade : cream) +
          cut('M78-37H67l4 10h18Z', red))) +
        cut('M63 96Q87 83 126 83h135q32 0 43 13-11 13-43 13H126q-39 0-63-13Z', cream) +
        cut('M63 96h241q-11 13-43 13H126q-39 0-63-13Z', '#b8c5c0') +
        cut('M66 96l47-5 17 5-17 5Z', red) +
        cut('M274 86q12 2 15 10-3 8-15 10l5-10Z') +
        repeat(13, i => box(139 + i * 10, 86, 5, 3, shade, 1.5) + box(139 + i * 10, 103, 5, 3, shade, 1.5)));
      return scene(sky, dot(270, 69, 58, coral) +
        repeat(6, i => box(199, 81 + i * 8, 146, 1 + .6 * i, sky)) +
        cloud(36, 75, 1.2) + cloud(343, 93, .69) + cloud(239, 30, .44) +
        cut('M0 166l66-55 38 24 40-28 43 31 51-20 23 14 66-39 43 35v72H0Z', '#386983') +
        cut('M0 184l49-34 46 20 57-28 42 21 86-47 23 17 19-9 48 30v46H0Z', shade) +
        cut('M239 138l41-22 23 17-17-4-3 6-10-7Z', cream) +
        line('M-16 149l116-40M-9 162l116-40', '#fff1cd9e', 3) + plane +
        cut('M0 171l71 11 63-14 40 14 72-17 41 7 83-24v52H0Z') +
        line('M4 183h47l6-6 7 12 7-6h32l5-3 5 3h47l6-9 8 18 7-9h27l6-4 6 4h22l7-21 7 31 7-10h19l7-8 7 8h69', gold, 2.2) +
        dot(249, 162, 5, red) + dot(249, 162, 2));
    }
    case 19: { // Impossible Property
      const ochre = '#dd9957', rust = '#ad4935', teal = '#326764';
      const door = (x, y, c) => at(x, y, 1,
        cut('M-13 0v-29a13 13 0 0 1 26 0V0Z', c) +
        cut('M-8 0v-27a8 8 0 0 1 16 0V0Z') + dot(4, -14, 1.6, gold));
      const stairs = (x, y) => at(x, y, 1,
        cut('M0 0h12v-8h12v-8h12v-8h12v-8h12v-8h12v-8h12v-8h12V0Z', rust) +
        repeat(8, i => at(12 * i, -8 * i, 1,
          cut('M0 0l-18-9h12l18 9Z', cream) + cut('M12 0l-18-9v-8l18 9Z', ochre))));
      return scene('#85b7ab', dot(259, 66, 50, red) +
        line('M0 58h64m-36 8h69M286 80h90m-71 8h35M79 27h39', cream, 3) +
        cut('M0 162l56-45 52 11 53-33 53 24 41-6 33 16 43-34 39 15v90H0Z', '#538d82') +
        cut('M0 176l87-28 59 13 94-17 40 17 90-36v75H0Z', teal) +
        cut('M43 166l139-52 151 42-129 44H138Z', ink) +
        cut('M93 151V62l52 24v88Z', ochre) +
        cut('M145 174V86l50-22v87Z', cream) +
        cut('M93 62l49-23 53 25-50 22Z', '#f9ce87') +
        door(169, 141, rust) + turn(180, 118, 100, door(118, 116, cream)) +
        cut('M194 106l48-21 50 21-48 24Z', cream) +
        cut('M244 130l48-24v47l-48 23Z', rust) +
        cut('M194 106l50 24v46l-50-25Z', ochre) +
        stairs(131, 175) +
        cut('M211 115V47l36 16v68Z', rust) +
        cut('M247 131V63l28-13v67Z', ochre) +
        cut('M211 47l27-13 37 16-28 13Z', cream) +
        door(229, 108, cream) +
        group('translate(352 165) rotate(180)', stairs(102, 120)) +
        cut('M84 60l56-27 53 25-19 9-34-16-37 18Z', cream) +
        cut('M84 60l19 9v49l-19-9Z', rust) +
        line('M140 36V10', ink, 2.5) + cut('M141 10l30 7-30 8Z', red) +
        dot(152, 136, 5, red) + cut('M149 141l-5 14h16l-5-14Z', red) +
        repeat(4, i => oval([63, 78, 312, 326][i], [146, 154, 138, 146][i], 6, [29, 19, 22, 36][i], ink)));
    }
    default: return '';
  }
};
