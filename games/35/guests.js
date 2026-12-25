(function () {
  'use strict';

  const ink = '#17243f';
  const cream = '#fff5d5';
  const white = '#fffef3';
  let serial = 0;

  function path(d, fill, width = 4, color = ink) {
    return `<path d="${d}" fill="${fill}" stroke="${width ? color : 'none'}" stroke-width="${width}"/>`;
  }

  function oval(x, y, rx, ry, fill, width = 0, color = ink) {
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${width ? color : 'none'}" stroke-width="${width}"/>`;
  }

  function line(d, width = 3, color = ink) {
    return path(d, 'none', width, color);
  }

  function group(transform, art) {
    return `<g transform="${transform}">${art}</g>`;
  }

  function pair(art) {
    return art + group('translate(200 0) scale(-1 1)', art);
  }

  function glint(x, y, size, color = white) {
    return group(`translate(${x} ${y}) scale(${size / 10})`,
      path('M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10', color, 0));
  }

  function twinkle(x, y, size, delay) {
    return group(`translate(${x} ${y})`,
      '<g><animateTransform attributeName="transform" type="scale" values=".65;1;.65" ' +
      `begin="${delay}s" dur="1.6s" repeatCount="indefinite"/>` +
      glint(0, 0, size, '#ffdc72') + glint(0, 0, size * 0.6) + '</g>');
  }

  function star(x, y, scale, tilt) {
    return group(`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`,
      path('M-3-7Q0-17 3-7L5-4L10-3Q15-2 10 3L7 5L8 10Q8 15 3 12L0 10L-5 12Q-10 14-8 7L-7 4L-11 0Q-15-5-7-5Z', '#ffcc52', 3.4) +
      line('M-6-2L-2-3L0-7', 2.5, cream));
  }

  function cheeks(x, y, color, size = 10) {
    return pair(oval(x, y, size, size * 0.53, color) +
      line(`M${x - 3} ${y + 1}l1.5-3m3 3l1.5-3`, 1.8, '#ffe2cf'));
  }

  function mitts(skin, shade, shine) {
    return pair(
      path('M12 136Q8 123 17 115L29 107Q42 98 54 108Q65 110 65 123L61 136Z', skin, 4.6) +
      path('M14 126Q21 129 28 125Q36 131 46 126Q57 131 63 121L60 134H14Z', shade, 0) +
      line('M29 130Q27 123 32 118M46 131Q45 124 49 120', 3.2) +
      line('M26 114Q35 106 42 108', 3.5, shine));
  }

  window.drawGuest = function (guestIndex, mood) {
    const number = Math.trunc(Number(guestIndex));
    const index = Number.isFinite(number) ? ((number % 6) + 6) % 6 : 0;
    const happy = mood === 'happy';
    const hungry = mood === 'hungry';
    const prefix = 'mcGuest' + (++serial) + '-';
    let defs = '';

    function paint(name, top, mid, bottom) {
      const id = prefix + name;
      defs += `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
      return `url(#${id})`;
    }

    const iris = paint('iris', '#11182f', ink, '#3c457a');
    const gold = paint('gold', '#fff196', '#ffca50', '#ff913f');
    const coral = paint('coral', '#ffae93', '#ff737b', '#d94769');
    const mint = paint('mint', '#b9ffe1', '#69e3bf', '#30b9ad');
    const lilac = paint('lilac', '#f1cbff', '#c398ef', '#9267cd');

    // Scale each eye about its own center. Eyes on the same guest blink together.
    function eye(x, y, rx, ry, tilt = 0, bean = false, brows = true) {
      const pupilX = x === 100 ? 0 : (x < 100 ? 1 : -1) * rx * 0.105;
      const pupilY = hungry ? ry * 0.14 : happy ? -ry * 0.06 : 0;
      const w = bean ? rx : rx * 0.665;
      const h = bean ? ry : ry * 0.745;
      const rim = rx > 22 ? 4.5 : 3.5;
      const lid = !bean ? oval(0, 0, rx, ry, white, rim) : '';
      const pupil = group(`translate(${pupilX} ${pupilY}) scale(${w / 10} ${h / 12})`,
        oval(0, 0, 10, 12, iris, bean ? 2 : 0) +
        path('M-7 6Q0 10 7 5Q2 14-7 6', '#76cddd', 0) +
        (happy ? glint(-2.6, -3.4, 6.4) : oval(-3.3, -4.7, 3.3, 3.35, white)) +
        oval(4.6, 1, 1.75, 1.8, white));
      const blink = `<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .045;1 1;1 1" keyTimes="0;.859;.892;.929;1" dur="${3.05 + index * 0.21}s" repeatCount="indefinite"/>`;
      const brow = hungry && brows && x !== 100
        ? group(`translate(0 ${-ry - 5}) scale(${x < 100 ? 1 : -1} 1)`, line('M-7 2Q0 2 5-3', 3.2))
        : '';
      return group(`translate(${x} ${y}) rotate(${tilt})`, brow + '<g>' + blink + lid + pupil + '</g>');
    }

    function eyes(x, y, rx, ry, tilt = 0, bean = false, brows = true) {
      return eye(x, y, rx, ry, tilt, bean, brows) + eye(200 - x, y, rx, ry, -tilt, bean, brows);
    }

    function mouth(y, scale = 1, tooth = false) {
      let art;
      if (happy) {
        art = path('M-16-2Q0 3 16-2Q14 15 0 15Q-14 15-16-2Z', '#54213f', 3.5) +
          path('M-10 8Q0 2 10 8Q0 19-10 8', '#ff8695', 0) +
          (tooth ? path('M-9 0L-3 1L-5 6Q-8 6-9 0', white, 1.4) : '');
      } else if (hungry) {
        art = path('M-11 6C-11-6 10-8 11 5Q11 10 5 8Q0 6-5 9Q-11 11-11 6Z', '#512541', 3.4) +
          path('M-8 6Q-5 1 2 5Q-4 5-8 7', '#ff92a4', 0) +
          path('M4 7C7 3 11 5 11 9C10 13 14 17 9 18Q4 19 5 13Z', '#81eafa', 2.1) +
          oval(8, 14, 1.1, 1.6, white);
      } else if (index === 3) {
        art = line('M-12 0Q-7 9 0 1Q7 9 12 0', 3.6);
      } else {
        art = line('M-9 0Q0 9 9 0', 3.6) + (tooth ? path('M-5 4L1 5Q-3 12-5 4', white, 1.7) : '');
      }
      return group(`translate(100 ${y}) scale(${scale})`, art);
    }

    function sprout() {
      const stalks = pair(
        line('M67 42Q68 25 48 16', 12) + line('M67 42Q68 25 48 16', 5, '#58d7b6') +
        oval(45, 15, 13, 12, gold, 4.3) + oval(41, 11, 4, 3, cream));
      return stalks +
        path('M24 136Q24 103 54 88H146Q176 103 176 136Z', coral, 5) +
        path('M42 94Q31 87 30 72C28 42 55 25 88 25Q97 17 111 22C147 25 170 44 170 72Q170 88 158 95Q135 112 100 111Q62 112 42 94Z', mint, 5) +
        path('M34 79Q48 98 72 93Q100 88 128 93Q151 98 166 79Q157 108 100 109Q45 108 34 79', '#46c9aa', 0) +
        line('M52 43Q62 34 80 32', 5, '#d7ffec') +
        oval(90, 30, 3, 2.5, '#d7ffec') +
        pair(oval(41, 63, 3.9, 5, '#35b89e') + oval(47, 55, 2.2, 2.6, '#35b89e')) +
        cheeks(52, 83, '#ff918b', 11) +
        eyes(73, 63, 16, 19, -5) + mouth(82, 1.06, true) +
        path('M41 95Q100 117 159 95L154 110Q100 130 46 110Z', gold, 4) +
        path('M93 112L71 120L76 136L104 117Z', coral, 3.5) +
        star(101, 114, 0.94, 8) +
        mitts(mint, '#32b6a4', '#ceffe4');
    }

    function frills() {
      const petal = path('M52 54C36 56 10 43 12 23C29 20 47 28 52 54Z', coral, 4.5) +
        line('M23 32Q37 39 45 51', 3.4, '#a94468') +
        path('M47 73C31 81 5 69 4 52Q30 42 47 66Z', coral, 4.5) +
        line('M16 57L39 67', 3.4, '#a94468') +
        path('M48 79Q41 103 12 100Q15 76 41 74Z', coral, 4.5) +
        line('M24 91L41 80', 3.4, '#a94468');
      const rose = paint('rose', '#ffd5b5', '#ff9f91', '#ef697d');
      const flower = group('translate(144 24) rotate(13)',
        '<animateTransform attributeName="transform" type="rotate" additive="sum" values="-4;4;-4" dur="4s" repeatCount="indefinite"/>' +
        path('M-4 1Q-30 3-27-16Q-8-16-4 1Z', mint, 3.5) +
        path('M-8-8C-5-24 10-23 9-9C25-12 25 4 12 5C20 19 2 22 0 11C-9 23-22 11-12 3C-27-4-16-17-8-8Z', cream, 3.7) +
        oval(0, 0, 7, 7, gold, 2.8) + oval(-2, -2, 2, 2, white));
      return pair(petal) +
        path('M26 137Q25 93 69 89H131Q175 93 174 137Z', '#536da5', 4.8) +
        path('M34 71C31 34 63 17 100 17C137 17 169 34 166 71Q175 91 146 102Q100 119 54 102Q25 91 34 71Z', rose, 5) +
        path('M37 78Q52 72 69 81Q100 68 131 81Q148 72 163 78Q163 103 100 107Q37 103 37 78', '#ffd0af', 0) +
        line('M57 35Q68 25 88 24', 4.4, '#ffe6d4') +
        pair(oval(84, 37, 3.2, 2.5, '#e6697c')) + oval(100, 33, 4, 3.5, '#e6697c') +
        pair(line('M56 59L48 54M61 52L57 45', 3.7)) +
        cheeks(52, 81, '#ff7983', 10.5) +
        eyes(68, 63, 12.5, 15, -6, true) + mouth(80, 1.08) + flower +
        path('M53 102Q100 117 147 102L134 125L100 114L66 125Z', mint, 4) +
        oval(100, 117, 6, 6, gold, 3) + mitts(rose, '#ed7182', '#ffdebe');
    }

    function comet() {
      const hat = group('translate(92 25) rotate(-11)',
        path('M-33 0Q-28-21 0-21Q24-21 33 0Z', mint, 4.2) +
        oval(0, 0, 51, 10.5, '#428292', 4.5) +
        path('M-48-2Q-8-13 48-2Q9 4-48-2', '#8af6d1', 0) +
        oval(-28, 2, 4, 3, cream) + oval(-1, 4, 4, 3, '#ff9391') + oval(26, 2, 4, 3, cream) +
        line('M-17-12Q-10-17-2-16', 3.2, '#d9ffdd'));
      return pair(path('M48 65Q25 37 8 53Q5 78 38 87Z', gold, 4.6) +
        line('M19 58Q31 61 40 77', 3.4, '#e37a3f')) +
        path('M23 138Q20 96 53 89H147Q180 96 177 138Z', '#3b97a4', 5) +
        path('M30 82Q34 61 48 45Q62 22 97 23C137 19 150 41 159 57L169 77Q177 98 145 105Q99 119 52 105Q24 98 30 82Z', gold, 5) +
        path('M34 88Q53 100 72 99Q100 110 128 99Q151 99 166 87Q163 104 100 110Q39 105 34 88', '#f69643', 0) +
        pair(oval(51, 72, 4, 3, '#ef8544') + oval(58, 65, 2.8, 2.6, '#ef8544')) +
        cheeks(58, 85, '#ff746e', 11) +
        eye(100, 59, 28, 25.5) + mouth(89, 0.85, true) + hat +
        path('M49 103L81 110L96 135H67Z', mint, 3.7) +
        path('M151 103L119 110L104 135H133Z', mint, 3.7) +
        oval(100, 121, 4, 4, cream, 2.6) +
        mitts(gold, '#ed8e40', '#fff5ad');
    }

    function velvet() {
      const ears = pair(
        path('M57 77Q29 88 25 64L14 64L20 50Q2 31 8 11Q46 11 68 46Z', lilac, 5) +
        path('M51 58Q28 52 18 23Q44 25 56 46Z', '#975fad', 2.8) +
        line('M23 29Q37 32 45 42', 3, '#ffb1b8') +
        star(22, 68, 0.63, -11));
      return ears +
        path('M26 136Q24 96 56 88H144Q176 96 174 136Z', '#8164b8', 5) +
        path('M33 70Q32 37 76 25Q75 12 92 6Q90 15 102 18Q112 5 128 10L121 23Q166 33 167 70L176 76L166 84L170 91Q138 111 100 110Q62 111 30 91L34 84L24 76Z', lilac, 5) +
        path('M36 89Q47 68 73 75Q100 84 127 75Q153 68 164 89Q137 107 100 107Q63 107 36 89', '#e9c8fa', 0) +
        line('M58 41Q68 32 81 32', 4.1, '#f9e1ff') +
        glint(100, 34, 8, '#fff1ab') + pair(oval(88, 30, 2.3, 2.3, '#fff1ab')) +
        cheeks(49, 88, '#fa8ea9', 10) +
        eyes(70, 65, 10.8, 13, -4, true, false) +
        pair(line('M38 61L47 63', 6) + oval(70, 65, 22.2, 21.3, 'none', 8) +
          oval(70, 65, 22.2, 21.3, 'none', 4, '#ffcb5c') +
          line('M53 56Q57 49 64 48', 2.4, cream)) +
        line('M93 64Q100 58 107 64', 7) + line('M93 64Q100 58 107 64', 3, '#ffcb5c') +
        mouth(86, 0.9, true) +
        path('M98 112Q68 91 69 113Q66 137 98 123Q132 137 131 113Q132 91 98 112Z', coral, 3.8) +
        line('M85 114L94 117M115 114L106 117', 3, '#ac3d62') +
        oval(100, 117, 8, 8, gold, 3.5) + mitts(lilac, '#945ec7', '#f6d8ff');
    }

    function waves() {
      const lagoon = paint('lagoon', '#a8fff0', '#55dcd9', '#3696bd');
      const headphones = pair(
        path('M32 46Q13 42 11 61L10 77Q10 92 29 92L40 88L41 50Z', gold, 4.5) +
        path('M36 44Q24 41 23 55L22 83Q21 98 36 96Q46 95 43 84L45 53Q44 45 36 44Z', coral, 4.5) +
        line('M31 55L30 71', 3.1, '#ffc7af'));
      const curls = pair(
        path('M78 101Q81 136 40 136H18C0 127 11 101 29 102Q48 102 44 118Q60 117 54 99', lagoon, 4.7) +
        path('M14 124Q25 135 45 124Q61 124 74 111Q70 129 47 133H21Z', '#339fbe', 0) +
        line('M44 118C40 128 21 126 27 115Q29 112 33 115', 3.5) +
        line('M17 115Q20 108 28 108', 3.2, '#b8fff0') +
        oval(61, 119, 3, 2.5, '#ffdc9b') + oval(69, 112, 2.2, 2.2, '#ffdc9b'));
      return line('M25 67C21-10 179-10 175 67', 15) +
        line('M25 67C21-10 179-10 175 67', 6.5, '#ffac57') +
        path('M36 137L39 98H161L164 137Z', '#39759b', 4.8) +
        path('M37 76C37 31 62 17 100 17S163 31 163 76Q168 111 100 114Q32 111 37 76Z', lagoon, 5) +
        path('M41 87Q53 102 77 99Q100 111 123 99Q147 102 159 87Q153 110 100 112Q47 110 41 87', '#37afd0', 0) +
        line('M61 36Q68 29 80 28', 3.7, '#c2fff0') +
        headphones + pair(oval(54, 51, 3, 3, '#209eae')) +
        cheeks(57, 91, '#fc919a', 9.5) +
        eye(100, 44, 14.5, 16.5) + eyes(70, 67, 14.5, 16, -5) +
        mouth(85, 1.06) +
        path('M67 107Q100 123 133 107L119 131H81Z', coral, 4) +
        star(100, 119, 0.76, -6) + curls;
    }

    function morel() {
      const vanilla = paint('vanilla', '#fff5cd', '#ffe4a8', '#ffb584');
      const crown = paint('crown', '#ffb078', '#ff736a', '#db4967');
      const brim = path('M6 57C7 32 58 29 100 30S193 32 194 57Q188 80 100 77Q12 80 6 57Z', '#95517c', 5) +
        pair(line('M14 57L41 69M32 51L54 71M49 50L66 73', 3.2, '#ef8b94'));
      const cap = path('M7 60C0 45 24 31 44 21C70 6 95 1 116 6C147 10 173 24 189 42Q197 51 193 60C170 58 144 47 119 49Q100 57 81 49C56 47 30 58 7 60Z', crown, 5) +
        path('M10 56Q44 39 81 43Q100 50 119 43Q156 38 190 56Q151 48 119 47Q99 54 81 47Q54 46 10 56', '#e14d63', 0) +
        group('rotate(-22 53 32)', oval(53, 32, 16, 9.4, '#ffe6ad')) +
        group('rotate(19 148 31)', oval(148, 31, 12, 8.5, '#ffe6ad')) +
        oval(96, 20, 12.5, 8, cream) + oval(119, 34, 5.2, 4.5, '#ffd89f') +
        oval(27, 45, 5.5, 4, cream) + oval(171, 43, 6, 4, cream) +
        line('M61 19Q70 14 80 13', 3.9, '#ffe3b3');
      return brim +
        path('M32 137Q28 98 72 95H128Q172 98 168 137Z', mint, 4.7) +
        path('M49 47Q48 68 38 81C29 104 66 114 100 114C134 114 171 104 162 81Q152 68 151 47L100 34Z', vanilla, 5) +
        path('M51 53Q50 64 47 69Q73 53 100 61Q127 53 153 69Q150 64 149 53Z', '#f9bf8d', 0) +
        cheeks(57, 91, '#ff8b89', 11) +
        eyes(76, 76, 10, 13, -3, true) +
        mouth(89, 0.88) + cap +
        pair(path('M99 115Q68 101 49 107Q54 130 88 127Z', mint, 3.5) +
          line('M70 115L90 119', 2.6, '#288f8a')) +
        oval(100, 119, 8.3, 8.3, coral, 3.4) + oval(98, 116, 2.7, 2.6, cream) +
        mitts(vanilla, '#f3a880', '#fff7da');
    }

    const guest = [sprout, frills, comet, velvet, waves, morel][index]();
    const sx = index === 3 ? 55 : 16;
    const sy = index === 1 || index === 3 ? 11 : 20;
    const sparks = happy ? twinkle(sx, sy, 9.5, 0) + twinkle(200 - sx, sy + 1, 8, -0.65) : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" overflow="hidden" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${guest}${sparks}</svg>`;
  };
}());
