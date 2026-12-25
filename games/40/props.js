(function () {
  "use strict";

  // Paper cutouts are 200 units across. The common wooden stand ends at 136.
  const ink = "#183941", pine = "#245356", jade = "#38847a", mint = "#86cbb0";
  const frost = "#c6e4c4", cream = "#fff0c7", butter = "#ffda85", gold = "#e9ab46";
  const oak = "#b66535", chestnut = "#803e31", red = "#dc6347", rust = "#a34132";
  const peach = "#ffab77";
  const stand = "M0 126H200V136H0Z";

  // Each blade has a cut edge, a second piece of colored paper, and a vein.
  // Keep the outside contours clockwise so overlapping pieces form one ink mask.
  const leaves = [
    [
      "M99 62C65 32 68 -19 119 -36C137 2 120 31 99 62Z",
      jade, "M119 -31Q91 0 99 58C69 23 78 -15 119 -31Z", mint,
      "M99 57Q91 4 116 -27M98 25L86 8M101 8L118 -3M106 -6L99 -16"
    ],
    [
      "M92 66C36 64 40 14 15 -14C68 -13 93 16 92 66Z",
      pine, "M21 -10Q62 3 90 61Q91 3 21 -10Z", jade,
      "M89 62Q65 15 26 -6M75 38L72 15M62 23L45 22M50 11L48 3"
    ],
    [
      "M104 67C104 13 147 -20 183 -21C172 22 161 55 104 67Z",
      jade, "M107 62Q125 17 178 -17Q172 41 107 62Z", mint,
      "M107 63Q127 17 176 -15M125 32L125 16M140 15L162 10M117 46L141 38"
    ],
    [
      "M91 68C55 77 19 41 0 28C28 10 69 14 91 68Z",
      jade, "M5 28Q45 13 87 64Q48 35 5 28Z", mint,
      "M8 29Q55 35 87 65M55 46L43 31M37 38L28 40"
    ],
    [
      "M111 67C127 22 179 13 200 34C166 58 148 76 111 67Z",
      pine, "M115 64Q142 24 195 34Q155 37 115 64Z", jade,
      "M114 65Q151 37 192 34M158 41L174 32M139 50L153 54"
    ],
    [
      "M96 68C67 66 40 90 13 103C10 55 57 34 96 68Z",
      jade, "M16 98Q16 49 90 66Q49 59 16 98Z", mint,
      "M18 96Q43 58 88 66M40 73L38 64M51 69L64 72M29 82L26 76"
    ],
    [
      "M107 67C139 28 193 62 186 104C161 93 143 69 107 67Z",
      jade, "M111 65Q160 53 183 99Q184 48 111 65Z", mint,
      "M111 66Q159 55 181 96M154 71L166 69M140 66L149 60"
    ],
    [
      "M100 78C78 60 78 39 99 13C124 34 121 58 100 78Z",
      pine, "M99 18Q118 40 101 73L99 18Z", jade,
      "M100 71L99 22M100 48L90 37M100 57L110 44"
    ]
  ];

  const cuts = {
    dresser: `M4 13H52L58 8H74Q82 0 100 0Q118 0 126 8H142L148 13H196
      V22L188 26V99L194 102V111H181L178 119Q184 124 178 129H156
      Q150 124 156 118L152 111H132Q117 119 100 119Q83 119 68 111H48
      L44 118Q50 124 44 129H22Q16 124 22 119L19 111H6V102L12 99V26L4 22Z`,
    sofa: `M19 48Q13 11 44 11Q53 11 61 14Q76 0 100 0Q124 0 139 14
      Q147 11 156 11Q187 11 181 48C197 48 206 70 194 83L191 102
      Q190 112 177 112L173 129H158L152 112H48L42 129H27L23 112
      Q10 112 9 102L6 83C-6 70 3 48 19 48Z`,
    plant: leaves.map(leaf => leaf[0]).join("") +
      `M47 64H153V81H146L136 116H144V122L138 128H62L56 122V116H64L54 81H47Z`,
    piano: `M5 14H61L60 3Q78 -4 100 5Q122 -4 140 3L139 14H195V23L189 26
      V52H197V63H200V75H190L186 82V113L192 119V129H164V120H36V129H8
      V119L14 113V82L10 75H0V63H3V52H11V26L5 23Z`,
    table: `M3 25C3 9 49 0 100 0S197 9 197 25L200 50
      Q190 66 174 55Q162 70 145 59Q134 70 119 64L115 71
      Q130 82 114 92L116 98C129 97 155 94 160 112Q166 113 166 121
      L163 128H141L137 117Q116 117 100 108Q84 117 63 117L59 128H37
      L34 121Q34 113 40 112C45 94 71 97 84 98L86 92Q70 82 85 71
      L81 64Q66 70 55 59Q38 70 26 55Q10 66 0 50Z`,
    trunk: `M4 45Q6 21 32 18L63 15L66 8Q69 0 81 0H119Q131 0 134 8
      L137 15L168 18Q194 21 196 45H199V62H196V113Q196 123 185 123
      H178V129H153V123H47V129H22V123H15Q4 123 4 113V62H1V45Z
      M122 14Q121 10 116 10H84Q79 10 78 14Z`
  };
  const paths = new Map();
  function path(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }

  function tools(ctx) {
    function paint(d, color, edge, weight = 2) {
      const p = path(d);
      if (color) {
        ctx.fillStyle = color;
        ctx.fill(p);
      }
      if (edge) {
        ctx.lineWidth = weight;
        ctx.strokeStyle = edge;
        ctx.stroke(p);
      }
    }
    function line(d, color = ink, weight = 1.65) {
      paint(d, null, color, weight);
    }
    function box(x, y, w, h, r, color, edge, weight) {
      const a = x + w, b = y + h;
      paint(`M${x+r} ${y}H${a-r}Q${a} ${y} ${a} ${y+r}V${b-r}Q${a} ${b} ${a-r} ${b}
        H${x+r}Q${x} ${b} ${x} ${b-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`, color, edge, weight);
    }
    function oval(x, y, rx, ry, color, edge, weight) {
      paint(`M${x-rx} ${y}a${rx} ${ry} 0 1 1 ${2*rx} 0a${rx} ${ry} 0 1 1 ${-2*rx} 0Z`,
        color, edge, weight);
    }
    function at(x, y, rotation, draw) {
      ctx.save();
      ctx.translate(x, y);
      if (rotation) ctx.rotate(rotation);
      draw();
      ctx.restore();
    }
    function pair(draw) {
      draw();
      ctx.save();
      ctx.translate(200, 0);
      ctx.scale(-1, 1);
      draw();
      ctx.restore();
    }
    return { paint, line, box, oval, at, pair };
  }

  function dresser({ paint, line, box, oval, at, pair }) {
    // Turned bun feet and carved apron.
    pair(() => {
      paint("M22 109H45L40 118Q48 126 39 127H26Q19 125 26 118Z", oak);
      oval(33, 122, 8, 3.8, gold);
      line("M25 117H41M35 123H39", chestnut, 2);
    });
    paint("M15 22H185V104H15Z", oak);
    box(21, 25, 158, 77, 3, chestnut);
    pair(() => {
      box(15, 25, 11, 76, 2, gold, ink);
      line("M18 32V93", butter, 2);
      line("M22 32V93", oak, 2);
      box(14, 26, 13, 6, 1.5, oak, ink, 1.4);
      box(14, 94, 13, 6, 1.5, oak, ink, 1.4);
    });
    for (let row = 0; row < 3; row++) {
      at(0, 27 + 24 * row, 0, () => {
        box(28, 0, 144, 23, 3, oak, ink, 2.2);
        box(30, 1.5, 140, 18, 2, row === 1 ? "#ed9e48" : "#f1ae53");
        line("M33 17V4H162M165 4H167", butter, 1.8);
        line("M36 17H164L166 8M73 9H83M119 14H128", oak, 1.3);
        pair(() => {
          paint("M39 11L44 7L48 11L44 15Z", chestnut);
          oval(63, 10, 7, 5, chestnut);
          oval(63, 9, 5.2, 4, butter, ink, 1.6);
          line("M58 10Q57 19 63 18Q69 18 68 10", ink, 2.4);
          line("M60 14Q62 17 66 15", gold, 1.45);
        });
        if (row === 0) {
          paint("M93 6Q100 2 107 6L105 14L100 17L95 14Z", butter, oak, 1.3);
          oval(100, 8.5, 2.3, 2.3, ink);
          paint("M100 8L103 14H97Z", ink);
        } else {
          pair(() => paint("M98 12Q92 6 85 10Q90 16 98 12Z", rust));
          paint("M100 5L104 10L100 15L96 10Z", cream);
        }
      });
    }
    paint("M9 102H191V108H131Q100 124 69 108H9Z", oak, ink);
    line("M11 104H189", butter, 2);
    paint("M57 15L60 11H76Q83 3 100 3Q117 3 124 11H140L143 15Z", red);
    pair(() => {
      line("M94 12L87 9M78 14H67", butter, 2);
    });
    paint("M100 5L104 10L100 14L96 10Z", butter);
    paint("M7 16H193V21L186 25H14L7 21Z", oak, ink);
    box(7, 16, 186, 5, 1, gold);
    line("M11 17H129M138 17H178", cream, 1.8);
  }

  function sofa({ paint, line, box, oval, at, pair }) {
    pair(() => {
      paint("M26 109H46L39 127H30Z", oak);
      line("M30 116L32 122", gold, 2.5);
    });
    paint(`M23 58Q14 5 62 18Q77 3 100 3Q123 3 138 18Q186 5 177 58L168 90H32Z`,
      jade, ink);
    paint(`M29 65Q20 11 63 25Q100 -5 137 25Q180 11 171 65L165 85H35Z`,
      mint, pine, 2.2);
    line("M26 41Q26 14 63 22Q100 -9 137 22Q174 14 174 41", frost, 2.4);
    // Pinches around the covered buttons give the back its quilted volume.
    for (const [x, y] of [[48,39],[74,34],[100,29],[126,34],[152,39],
      [61,58],[87,53],[113,53],[139,58]]) {
      at(x, y, 0, () => {
        paint("M-12 -9L0 -2L11 -9L3 0L10 9L0 3L-10 9L-3 0Z", "#62ad93");
        line("M-4 3Q0 9 5 3", frost, 1.7);
        oval(0, 0, 3.3, 3.3, jade, pine, 1.4);
        oval(-0.9, -1, 1.1, 1, frost);
      });
    }
    box(13, 79, 174, 30, 9, pine, ink);
    line("M20 102Q99 107 180 102", mint, 2.3);
    pair(() => {
      box(29, 72, 71, 23, 8, jade, ink, 2.4);
      paint("M31 81Q32 72 42 73Q62 70 90 73Q99 73 98 81Q75 86 31 81Z", mint);
      line("M35 82Q69 86 96 82", frost, 1.8);
    });
    function cushion(x, y, tilt, cloth, trim) {
      at(x, y, tilt, () => {
        paint("M-20 -17Q-5 -14 18 -17Q15 1 19 16Q0 12 -19 16Q-15 0 -20 -17Z",
          cloth, ink, 2.1);
        line("M-15 -12L-11 0L-14 11Q0 8 13 11M-8 -11L13 -12L12 -7", trim, 1.5);
        paint("M0 -11Q2 -3 11 0Q3 2 0 10Q-3 2 -11 0Q-2 -2 0 -11Z", cream);
        oval(0, 0, 2.7, 2.7, rust);
      });
    }
    cushion(55, 58, -0.22, red, peach);
    cushion(145, 58, 0.26, gold, cream);
    pair(() => {
      paint("M9 80C-5 63 11 44 28 53Q41 58 39 75L36 100Q34 111 20 108Q12 107 12 98Z",
        jade, ink, 2.8);
      oval(21, 69, 17, 17, mint, pine, 2.2);
      line("M8 68Q11 54 24 56Q38 60 34 74", frost, 2.4);
      line("M12 75Q7 64 19 61C33 59 33 79 21 78Q12 77 17 69Q20 66 23 69", jade, 3);
      line("M16 88L18 99Q20 104 26 102", mint, 2.4);
      oval(29, 95, 2.2, 2.2, butter);
    });
  }

  function plant({ paint, line, box, oval }) {
    for (const [cut, color, fold, reverse, vein] of leaves) {
      paint(cut, color, ink, 5);
      paint(fold, reverse);
      line(vein, color === pine ? mint : frost, 1.65);
      line(cut, ink, 2.7);
    }
    // Broad terracotta lip, a block-printed band and a shallow saucer.
    paint("M56 77H144L133 119H67Z", rust, ink, 2.7);
    paint("M58 81H133L125 114H68Z", red);
    paint("M64 82H74L81 115H71Z", "#ef8054");
    paint("M60 88H140L135 105H65Z", butter, chestnut, 1.7);
    paint("M62 90H138L135 102H65Z", cream);
    for (let i = 0; i < 5; i++) {
      const x = 72 + 14 * i;
      paint(`M${x} 90l6 6 -6 6 -6 -6Z`, i % 2 ? red : jade);
      oval(x, 96, 1.65, 1.65, butter);
    }
    line("M72 109H89M94 109H99", peach, 2.1);
    box(49, 66, 102, 14, 2, rust, ink, 2.7);
    box(51, 67, 87, 9.5, 1, red);
    line("M55 69H78M84 69H131", peach, 2.4);
    line("M55 76H144", chestnut, 1.45);
    paint("M58 118H142V121L136 126H64L58 121Z", red, ink, 2.3);
    line("M62 120H131", peach, 2);
    line("M69 124H135", rust, 2);
  }

  function piano({ paint, line, box, oval, at, pair }) {
    const blue = "#29465b", slate = "#406176", black = "#142f37";
    // Cabinet, recessed kick panel and pedal lyre.
    box(13, 20, 174, 98, 2, blue, ink, 2.5);
    box(33, 75, 134, 40, 2, slate, ink, 2.5);
    box(41, 79, 118, 31, 1, blue, ink, 2.1);
    line("M46 85V105H154V85", jade, 1.6);
    paint("M79 116Q87 112 88 102Q100 92 112 102Q113 112 121 116Z", ink);
    for (let i = -1; i <= 1; i++) {
      at(100 + i * 8, 108, -i * 0.12, () => {
        paint("M-2 0H2L4 13Q4 18 0 18Q-4 18 -4 13Z", gold, ink, 1.8);
        line("M-1 5L-2 13", cream, 1.6);
      });
    }
    pair(() => {
      paint("M13 72H36L33 86L31 112L36 119V126H10V120L17 113V82Z", blue, ink, 2.3);
      box(18, 83, 11, 29, 3, slate);
      line("M20 86V109", mint, 1.65);
      box(13, 77, 21, 6, 2, gold, ink, 2.2);
      box(15, 112, 17, 5, 1, gold, ink, 1.9);
      line("M14 121H29", slate, 2.5);
    });
    // Brass inlay on the two ends of the fallboard.
    box(15, 22, 170, 34, 3, slate, ink, 2.3);
    box(20, 26, 160, 24, 2, blue, ink);
    pair(() => {
      line("M59 29H25V47H59", gold, 1.5);
      paint("M42 29L45 35L54 38L45 41L42 47L39 41L30 38L39 35Z", gold);
      oval(42, 38, 3.8, 3.8, red, chestnut, 1.3);
      oval(41, 37, 1.4, 1.4, cream);
    });
    paint("M7 16H193V21L186 25H14L7 21Z", slate, ink, 2.4);
    line("M10 19H190", butter, 2);
    // Open score. The two staves follow the curved pages at the binding.
    paint("M61 7Q80 1 100 9Q120 1 139 7L136 49H64Z", rust, ink, 2.6);
    pair(() => {
      paint("M63 5Q79 0 100 8V47Q83 40 66 45Z", cream, ink, 2.3);
      paint("M92 7L99 9V45L92 42Z", butter);
      for (let y = 13; y < 36; y += 14) {
        for (let j = 0; j < 3; j++) {
          line(`M69 ${y+j*3}q12 -3 26 1`, "#ad8a61", 1.05);
        }
      }
    });
    for (const [x, y] of [[74,18],[82,15],[90,19],[77,32],[89,30],
      [108,18],[116,16],[126,14],[110,32],[118,29],[126,33]]) {
      oval(x, y, 2.65, 1.9, ink);
      line(`M${x+2} ${y}v-7`, ink, 1.45);
    }
    line("M84 9L92 12M110 12L118 10M112 26L120 23", ink, 1.9);
    box(59, 45, 82, 6, 2, oak, ink, 2);
    line("M63 47H135", butter, 1.7);
    // Repeating groups of two and three black keys.
    box(5, 54, 190, 15, 1, slate, ink, 2.4);
    box(15, 54, 170, 16, 1, cream, ink, 2.3);
    for (let i = 1; i < 21; i++) {
      const x = 16 + i * 8;
      line(`M${x} 55V69`, pine, 1.1);
      if (i % 7 !== 0 && i % 7 !== 3) {
        box(x - 2.65, 54, 5.3, 10, 0.8, black);
        line(`M${x-1} 55V60`, slate, 1.05);
      }
    }
    box(2, 69, 196, 5, 1, gold, ink, 2.1);
    line("M9 71H131M148 71H182", butter, 1.7);
  }

  function table({ paint, line, box, oval, at, pair }) {
    // A swan-neck trestle cut from two colors of wood.
    pair(() => {
      paint("M101 99C85 105 53 89 42 114Q35 117 39 127H57L61 115Q84 115 101 105Z",
        oak, ink, 2.4);
      paint("M45 115Q49 95 94 104Q65 106 60 112Z", gold);
      line("M47 111Q54 102 66 103", butter, 1.9);
      oval(49, 119, 8.5, 6, gold, chestnut, 1.5);
      line("M45 118Q50 114 53 119", cream, 1.65);
    });
    paint("M78 59H122L112 72Q133 81 110 91L116 103Q100 112 84 103L90 91Q67 81 88 72Z",
      oak, ink, 2.4);
    oval(100, 82, 16.8, 10.1, gold, chestnut, 2.2);
    paint("M103 73Q117 80 101 91Q129 83 103 73Z", oak);
    line("M89 83Q89 78 96 77M96 98V100", butter, 3.2);
    box(84, 68, 32, 6, 3, gold, ink, 2);
    box(87, 91, 26, 5, 2, gold, ink, 2);
    line("M89 70H104M91 93H101", cream, 1.6);
    // The hem hangs in shallow scallops between the folds.
    paint(`M6 22H194L197 49Q189 62 174 51Q161 66 145 55Q134 66 118 60
      Q100 73 82 60Q66 66 55 55Q39 66 26 51Q11 62 3 49Z`, red, ink, 2.7);
    pair(() => {
      paint("M8 28Q15 36 33 37L24 52Q14 58 4 48Z", rust);
      paint("M35 35L27 52Q33 57 39 57L46 36Z", "#ef8255");
      paint("M60 39L55 56L67 61L72 40Z", rust);
      paint("M86 42L82 60L90 64L95 42Z", "#f28559");
      line("M31 36L26 49M58 41L55 54M84 45L82 59", chestnut, 1.7);
      line("M6 46Q14 54 26 47Q37 59 55 51Q65 61 82 56Q91 62 100 62", cream, 2.9);
      for (const [x,y] of [[17,42],[41,47],[69,51]]) {
        at(x, y, 0, () => {
          paint("M-5 0L0 -4L5 0L0 4Z", butter);
          oval(0, 0, 1.5, 1.5, rust);
        });
      }
    });
    paint("M93 53L100 48L107 53L100 58Z", cream);
    oval(100, 24, 95.4, 21.8, peach, ink, 2.7);
    oval(100, 23, 88, 17.4, red, cream, 2);
    oval(100, 22, 71, 13.1, "#ed7954", rust, 1.4);
    // A small crocheted doily seen in perspective.
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      oval(100 + 35 * Math.cos(a), 22 + 7 * Math.sin(a), 10, 3.1, cream);
    }
    oval(100, 22, 35, 7.5, butter, cream, 2.1);
    oval(100, 22, 25, 4.8, cream);
    paint("M83 22L96 21L100 18L104 21L117 22L104 23L100 26L96 23Z", red);
  }

  function trunk({ paint, line, box, oval, at, pair }) {
    // Bent leather handle, with a real opening through to the wall.
    paint("M65 19L69 9Q71 3 81 3H119Q129 3 131 9L135 19H124L121 10H79L76 19Z",
      oak, ink, 2.5);
    box(78, 2.5, 44, 6, 3, chestnut);
    line("M81 4H110M114 4H118", peach, 1.65);
    box(6, 44, 188, 77, 9, rust, ink, 2.7);
    box(10, 58, 180, 56, 4, red);
    paint("M8 49Q8 23 32 21Q100 14 168 21Q192 23 192 49Z", red, ink, 2.7);
    paint("M11 40Q14 23 37 23Q103 17 166 23Q184 24 189 40Q101 30 11 40Z",
      "#ee8054");
    line("M19 32Q24 27 35 26M52 24L72 22M77 22L81 22", peach, 2.6);
    line("M14 109H185M15 64H187", rust, 2.5);
    line("M55 114H92M96 114H104M108 114H143", peach, 1.7);
    box(3, 47, 194, 13, 1, chestnut, ink, 2.4);
    box(5, 48, 190, 5, 0, oak);
    line("M6 54H194", ink, 2);
    function rivet(x, y) {
      oval(x, y, 2.55, 2.55, gold, ink, 1.2);
      oval(x - 0.6, y - 0.8, 0.95, 0.95, cream);
    }
    pair(() => {
      // Reinforced corners and stitched green straps.
      box(24, 122, 21, 5, 1.5, oak, ink, 1.7);
      paint("M7 95H17V108H30V120H14Q7 120 7 112Z", gold, ink, 2.3);
      paint("M7 46Q8 28 24 23L28 32Q18 35 18 46Z", gold, ink, 2.1);
      rivet(13, 40);
      rivet(13, 102);
      rivet(23, 114);
      paint("M32 120V40Q32 24 38 20L54 19Q48 25 48 40V120Z", pine, ink, 2.4);
      paint("M35 116V40Q35 26 40 22L47 21Q43 27 43 40V116Z", jade);
      line("M38 27L37 32M36 36V40M36 69V74M36 79V84M36 89V94M36 99V104", mint, 1.55);
      box(29, 43, 22, 23, 4, gold, ink, 2.2);
      box(33, 47, 14, 14, 2, pine, chestnut, 1.5);
      line("M33 45H46M31 49V56", cream, 1.65);
      line("M40 45V54", gold, 3);
      rivet(40, 74);
      rivet(40, 111);
      rivet(17, 54);
    });
    // Brass escutcheon and the heart-shaped bow of the keyhole.
    box(83, 37, 34, 36, 5, oak, ink, 2.2);
    box(85, 38, 30, 32, 4, gold);
    line("M88 51V42H111", butter, 2.4);
    box(91, 33, 18, 19, 3, gold, ink, 2.1);
    line("M95 37H105", cream, 2);
    line("M95 47H105", oak, 2.1);
    oval(100, 60, 7.8, 7.8, butter, chestnut, 1.65);
    oval(100, 58, 3.2, 3.2, ink);
    paint("M100 58L104 65H96Z", ink);
    rivet(88.7, 45);
    rivet(111.3, 45);
    // Pasted-on souvenirs, with a torn corner and a cancellation mark.
    at(73, 89, -0.19, () => {
      paint("M-19 -14H19V9L13 14H-19Z", cream, chestnut, 1.65);
      box(-16, -11, 32, 21, 0, mint);
      oval(8, -5, 4, 4, butter);
      paint("M-16 5L-6 -7L2 2L8 -3L16 6V10H-16Z", pine);
      paint("M-12 0L-6 -7L-1 -1L-6 -3L-8 0Z", cream);
      paint("M-16 6Q-5 2 16 6V10H-16Z", jade);
      paint("M12 14L13 8L19 9Z", butter);
      line("M-11 7H-5M-2 8H5", frost, 1.35);
    });
    at(127, 88, 0.17, () => {
      oval(0, 0, 16, 16, cream, chestnut, 1.65);
      oval(0, 0, 13, 13, gold, red, 1.6);
      paint("M-10 5L-1 -11L3 -1L10 3Z", cream, pine, 1.5);
      line("M-2 -8L0 6M-8 8Q0 5 9 7", pine, 1.7);
      line("M10 -9q6 3 11 0M11 -5q6 3 11 0", chestnut, 1.25);
    });
  }

  const illustrations = { dresser, sofa, plant, piano, table, trunk };

  // The cut edge is also the outer ink line. Fill it once, even for translucent
  // silhouettes, so overlapping blades, legs and rails never darken the shadow.
  window.drawProp = function (ctx, kind, x, y, width, shadow, time) {
    if (!(width > 0) || !Object.prototype.hasOwnProperty.call(cuts, kind)) return;
    const silhouette = path(cuts[kind] + stand);
    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(width / 200, width / 200);
      ctx.translate(-100, -136);
      ctx.fillStyle = shadow || ink;
      ctx.fill(silhouette);
      if (shadow) return;

      ctx.clip(silhouette);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const pen = tools(ctx);
      illustrations[kind](pen);
      pen.paint(stand, ink);
      pen.box(2.5, 128, 195, 5.5, 1, oak);
      pen.box(3, 128, 194, 2.6, 0.8, gold);
      pen.line("M7 129H33M37 129H43M153 129H190", butter, 1.35);
      pen.line("M18 132H29M92 132H105M173 132H182", chestnut, 1.15);
    } finally {
      ctx.restore();
    }
  };
})();
