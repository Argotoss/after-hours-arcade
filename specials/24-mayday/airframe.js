/* Lark 72 • all coordinates in Mayday world space. */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const left = 322, top = 274, width = 1680, height = 616;
  let plate;

  function illustrate(g) {
    // All wear on the hull is fixed, even when the scene is restarted.
    let seed = 7246;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const ink = '#092b36', deep = '#041d2a', rim = '#b1e6ce';
    function paint(d, fill, stroke, weight = 1) {
      const p = typeof d === 'string' ? new Path2D(d) : d;
      if (fill) { g.fillStyle = fill; g.fill(p); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(p); }
      return p;
    }
    function line(d, color, weight) { paint(d, null, color, weight); }
    function oval(x, y, rx, ry, fill, stroke, weight, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, TAU);
      return paint(p, fill, stroke, weight);
    }
    function box(x, y, w, h, r, fill, stroke, weight) {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      return paint(p, fill, stroke, weight);
    }
    function gradient(x, y, u, v, ...colors) {
      const grad = g.createLinearGradient(x, y, u, v);
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
      return grad;
    }
    function layer(x, y, a, draw) {
      g.save(); g.translate(x, y); g.rotate(a); draw(); g.restore();
    }
    function within(shape, draw) {
      g.save(); g.clip(shape); draw(); g.restore();
    }
    function bolts(x, y, u, v, n, size = 1) {
      for (let i = 0; i <= n; i++) {
        const a = x + (u - x) * i / n, b = y + (v - y) * i / n;
        oval(a, b + size * .72, size, size, '#d4ffe77a');
        oval(a, b, size, size, '#0c4045b0');
      }
    }
    // Chipped enamel, scratches and streaks that run down from seams.
    function salt(x, y, w, h, count) {
      const colors = ['#e1ffe958', '#112e3c44', '#174a4d66', '#e3b57761', '#11434771'];
      for (let i = 0; i < count; i++) {
        const a = x + noise() * w, b = y + noise() * h;
        const c = colors[Math.floor(noise() * colors.length)];
        const s = .25 + noise() ** 3 * 2.5;
        oval(a, b, s * (noise() > .85 ? 4 : 1.2), s * .55, c, null, 0, -.18 + noise() * .28);
        if (s > 2.3) {
          for (let j = 0; j < 5; j++) {
            oval(a - 6 + noise() * 12, b - 3 + noise() * 6, noise() * 2, .4 + noise(), c);
          }
          paint('M' + a + ' ' + b + 'l' + s + ' -1 -2 ' + (6 + noise() * 27) + 'Z', '#17414324');
        }
      }
    }
    function seam(x, y, length, bow) {
      const d = 'M' + x + ' ' + y + 'q' + bow + ' ' + length / 2 + ' 0 ' + length;
      line(d, '#163b4480', 1.7);
      layer(1.7, 0, 0, () => line(d, '#dcffed66', 1.2));
      for (let i = 4; i < length; i += 9) {
        const f = i / length;
        oval(x + 2 * bow * f * (1 - f) - 3, y + i, .9, .9, '#1b484e91');
      }
    }
    g.lineJoin = 'round';
    g.lineCap = 'round';

    // Far wing, broken wingtip and inner flap tracks.
    const distant = paint('M739 616L1195 433 1262 426 1251 443 1273 449 1218 479 1149 507 1161 514 1038 582 955 621Z',
      gradient(976, 468, 1019, 573, '#7dbdb3', '#3f807e', '#285763', '#113744'), ink, 5);
    within(distant, () => {
      paint('M1108 454L1183 510 1304 444 1241 406Z', '#aa5847');
      line('M1101 475L1155 512M910 557L1229 452', '#afcdb4', 2);
      line('M894 583L1231 462M1069 479L1121 524M1006 500L1057 554', '#1b4854', 2);
      salt(887, 424, 390, 159, 370);
    });
    line('M866 566L1196 433 1260 426', '#afdfc5', 3);
    paint('M1120 516L1176 502 1164 511 1156 510 1118 529Z', '#275766', ink, 2);

    // Dorsal fin and the far horizontal stabilizer.
    paint('M1601 567L1489 458 1519 458 1766 530 1806 556Z',
      gradient(1576, 456, 1547, 540, '#6daba5', '#245866', '#102f40'), ink, 4);
    line('M1495 460L1522 461 1633 495', '#a8d7bb', 2);
    const fin = paint('M1490 555Q1561 525 1616 476L1758 360Q1773 348 1790 348L1821 350 1810 401 1800 405 1807 412 1783 532 1704 589Z',
      gradient(1631, 396, 1732, 539, '#c6e2c7', '#8dbbb1', '#598b88', '#285861'), ink, 5);
    within(fin, () => {
      paint('M1556 492L1850 424 1844 292 1602 316Z', gradient(1729, 347, 1755, 463, '#ffa067', '#db6446', '#a73d32'));
      line('M1550 506L1844 438', '#cf5e41', 8);
      line('M1656 416L1812 391M1585 506L1796 465M1626 535L1790 501', '#29525491', 1.6);
      paint('M1793 341L1757 457 1736 532 1798 523 1832 349Z', '#082e3c45');
      line('M1795 342L1756 462 1742 512', '#1a424a', 2.3);
      bolts(1787, 354, 1743, 493, 20, 1.1);
      // The lark, cut out in the original cream paint.
      paint('M1653 450L1699 426 1709 407 1758 378 1731 414 1767 405 1724 437 1695 439 1674 452 1682 440Z', '#f1e7bf');
      line('M1712 441L1747 424', '#ffedbc', 2.8);
      salt(1540, 350, 290, 190, 700);
    });
    line('M1544 532Q1582 506 1617 476L1758 360Q1773 348 1790 348L1819 350', '#d2f4d0', 3.2);
    line('M1747 376L1764 363 1786 358', '#ffdb99', 2);
    paint('M1810 399L1793 401 1790 412 1807 412 1798 406Z', ink);
    line('M1803 403L1818 395M1797 408L1817 412', '#699991', 2);

    function cabinGlass(x, y, broken) {
      layer(x, y, 0, () => {
        paint('M-8 12L-7 51 -3 26 1 43 2 20 7 28 9 10Z', '#5a47383b');
        box(-11, -16, 22, 34, 10, '#c6e2c6', '#376769', 1.8);
        box(-9, -15, 18, 30, 8, gradient(-6, -10, 4, 15, '#041722', '#0b2f3c', '#21616b'), ink, 2.8);
        line('M-6 4L-6 -6Q-6 -12 1 -12', '#68a6a4', 1.3);
        if (broken) {
          paint('M-8 3L-2 0 -7 -8 3 -5 5 -11 9 -3 8 11 -3 14Z', deep);
          line('M-7 3L-2 0 -6 -7M-2 0L4 -1 8 4', '#7dadac', 1);
        } else {
          paint('M-6 -1L4 -11 7 -6 -6 7Z', '#72c4c440');
          line('M1 12Q7 11 7 5', '#407e83', 1.5);
        }
      });
    }
    function door(x, y) {
      layer(x, y, 0, () => {
        box(-24, -4, 48, 109, 12, '#24434932', '#c4e7ca', 2);
        box(-22, -5, 44, 108, 11, '#8aada333', '#23474d', 2);
        cabinGlass(0, 26, false);
        box(-13, 51, 26, 6, 3, deep, '#abbca1', 1);
        line('M-9 53L3 53', '#f7d290', 2);
        for (const b of [9, 60, 85]) box(19, b, 7, 9, 1, '#51767a', ink);
        bolts(-17, 16, -17, 86, 7, .85);
        line('M-14 92L13 92M-13 96L-1 96', '#24404a', 1.6);
      });
    }
    const skin = (a, b) => gradient(0, a, 0, b, '#79bbb1', '#daebcd', '#bad4bc',
      '#98bdb0', '#789c94', '#477e7c', '#235462', '#133b4d', '#072535');
    // The far engine is mostly hidden beneath the belly.
    layer(800, 747, .07, () => {
      paint('M0 -47L139 -27 137 30 85 43 2 48Z',
        gradient(0, -30, 0, 49, '#274d56', '#235462', '#071d2b'), ink, 4);
      oval(0, 0, 41, 47, '#2b5058', '#061d2a', 5);
      oval(0, 0, 35, 40, '#041722', '#477473', 2);
      for (let i = 0; i < 13; i++) {
        layer(3, 0, i * TAU / 13, () => {
          paint('M0 0Q-10 -18 1 -31L10 -30Q-3 -18 3 0Z', '#163744');
        });
      }
      oval(3, 0, 10, 12, '#244952', '#071f2e', 2);
      line('M-34 25Q-9 57 20 39', '#456e6b', 2);
    });

    // Inside the broken pressure vessel. Space between the two halves stays open.
    paint('M1041 548L1111 561 1130 592 1124 648 1140 665 1119 695 1112 723 1045 741Z', deep, ink, 4);
    paint('M1198 558L1164 573 1155 608 1167 640 1151 683 1186 721 1251 725 1282 595Z', deep, ink, 4);
    for (let i = 0; i < 4; i++) {
      const x = 1190 + 17 * i;
      oval(x, 641, 37, 89 - i, '#082531', '#35646a', 6);
      oval(x, 641, 30, 81 - i, '#061e2a', '#102f3c', 3);
    }
    for (const y of [575, 626, 667, 701]) {
      line('M1167 ' + y + 'l86 -6', '#36616a', 6);
      line('M1167 ' + y + 'l86 -6', '#6d9289', 1.3);
    }
    for (let i = 0; i < 2; i++) {
      layer(1070 + i * 22, 553 + i * 6, 0, () => {
        const rib = 'M0 0C48 14 52 117 20 146L10 157';
        line(rib, '#031b2a', 12);
        line(rib, '#3f7277', 7);
        layer(3, -1, 0, () => line(rib, '#a3c5a8', 2));
        for (const [a, b] of [[19,12],[29,27],[35,43],[39,61],[39,80],[37,99],[34,116],[28,132]]) {
          oval(a, b, 1.6, 1.6, '#092536');
        }
      });
    }
    line('M1067 554C1196 570 1101 656 1191 636S1186 571 1241 566M1111 651Q1141 698 1178 668', '#081e2a', 6);
    line('M1067 554C1196 570 1101 656 1191 636S1186 571 1241 566', '#c1724d', 2.6);
    line('M1071 573Q1173 628 1174 561T1227 581M1080 588Q1147 584 1135 630T1152 647', '#7ca199', 2.5);
    paint('M1061 647L1124 644 1134 651 1172 652 1171 662 1142 658 1116 662 1050 656Z', '#4c7776', ink, 3);
    line('M1084 646L1124 644 1134 651 1170 652', '#bedcc0', 2);
    bolts(1074, 653, 1128, 654, 6);
    for (let i = 0; i < 3; i++) {
      layer(1054 + i * 27, 646, i === 2 ? -.16 : .1, () => {
        paint('M-7 0L-5 -14 -9 -39 -1 -43 3 -19 16 -18 13 -10 1 -10 1 0Z', '#224f59', '#061924', 2);
        line('M-7 -39L-2 -41 1 -29M4 -18L14 -18', '#719c90', 2);
      });
    }
    // Aft section sits at a slight angle to the cabin.
    layer(1215, 551, -.078, () => {
      const fracture = 'M-19 0L-10 14 -33 17 2 30 -9 36 11 48 -3 74 15 79 -5 89 2 104 -25 110 0 118 -16 140 -4 142 -26 161 -14 177';
      const rear = paint(fracture + 'Q230 178 351 146Q467 116 613 71Q649 59 637 42Q628 26 551 19Q345 -5 -19 0Z',
        skin(-12, 184), ink, 5);
      within(rear, () => {
        paint('M-50 86L273 86Q451 84 646 30L655 57Q505 95 306 113L-50 112Z',
          gradient(0, 57, 0, 115, '#f0804d', '#d26344', '#ad4436'));
        line('M-24 118L275 118Q421 113 607 65', '#ed9960', 4);
        line('M-10 83L266 83Q445 81 635 28', '#f6dfae', 3.5);
        paint('M-60 140L202 140Q375 129 600 73L601 190 -60 200Z', '#072f413d');
        for (const x of [36, 112, 203, 294, 404, 471, 537, 600]) seam(x, -6, 191, 23);
        line('M-40 22Q403 15 610 44M-30 128L270 128', '#23525a7d', 1.5);
        for (let i = 0; i < 8; i++) cabinGlass(40 + i * 36, 54, i === 2 || i === 6);
        door(343, 27);
        for (let i = 0; i < 5; i++) line('M' + (390 + i * 6) + ' 45l3 13', '#254a52', 3);
        salt(-20, 2, 632, 183, 1420);
        line(fracture, '#1d5057', 15);
        line(fracture, '#93b3a5', 8);
        line(fracture, '#ebd8a9', 2.4);
        bolts(25, 16, 28, 132, 15, 1.4);
      });
      line('M-19 0Q283 -4 489 14', '#c2f0cb', 3.8);
      paint('M188 -1L200 -24 207 -24 207 -2 217 3 184 3Z', '#588d88', ink, 2.7);
      line('M191 -3L201 -22', '#b6e4be', 2);
      box(173, 2, 49, 5, 2, '#4e8985', ink);
      // Broken longerons and the exposed inner lip.
      paint('M-9 -1L-30 -8 -57 0 -22 3 -6 10Z', '#6e9a90', ink, 2);
      line('M-57 0L-29 -8 -9 -1', rim, 2.2);
      paint('M-18 140L-69 167 -67 175 -32 160 -19 159 -7 143Z', '#285763', ink, 2);
      bolts(-58, 166, -22, 148, 5);
    });

    // Aft inspection hatch below the rudder and swept near stabilizer.
    layer(1749, 507, -.16, () => {
      box(-36, -19, 71, 37, 6, '#2b5057', '#8eb8a4', 2);
      box(-33, -16, 64, 30, 4, deep, ink, 2);
      box(-22, -10, 39, 20, 3, '#d86239', '#f3a75d', 1.5);
      line('M-15 -8V9M9 -8V9', '#583736', 3.5);
      line('M-7 -4H2M-7 0H-1', '#ffdf9a', 1.7);
      bolts(-28, -15, 25, -15, 6);
    });
    const aftWing = paint('M1586 586L1686 551 1922 600 1928 611 1912 617 1742 615 1692 605Z',
      gradient(1769, 553, 1760, 619, '#aadac1', '#649792', '#386369', '#143d4c'), ink, 4);
    within(aftWing, () => {
      paint('M1870 570L1845 626H1948V592Z', '#b44634');
      line('M1612 586L1925 607M1778 566L1756 600 1747 619', '#174450', 2);
      salt(1620, 558, 320, 61, 308);
    });
    line('M1593 584L1687 551 1920 600', '#a6d8bc', 2.8);

    // Forward fuselage and the peeled edges of the break.
    const tear = 'M1081 539L1064 548 1092 555 1075 568 1101 576 1079 590 1086 608 1064 622 1083 626 1078 639 1106 649 1091 657 1103 669 1087 681 1114 699 1108 720 1122 735';
    const hull = paint(tear + 'Q827 756 624 725Q481 704 415 659Q386 637 405 611Q420 594 453 586Q482 551 558 539Q648 522 782 528Z',
      skin(519, 751), ink, 5);
    within(hull, () => {
      paint('M380 622Q468 628 633 626L1126 634 1143 663 644 653Q462 651 385 636Z',
        gradient(0, 625, 0, 663, '#ef7a4e', '#d65b3b', '#a23f32'));
      line('M387 619Q483 626 644 622L1110 630', '#ffe1a3', 3.5);
      line('M397 644Q485 654 635 659L1110 670', '#e7864d', 4.5);
      line('M399 653Q556 690 1113 690', '#8bc5ac80', 2);
      paint('M444 673Q664 716 1137 703L1127 765H602Z', '#041f303b');
      paint('M435 607Q464 626 433 681L382 646 397 607Z', '#17374830');
      for (const x of [443, 521, 585, 661, 765, 874, 955, 1045]) seam(x, 522, 236, x < 600 ? 46 : 14);
      line('M490 562Q588 534 818 546L1074 554M453 614Q546 607 1090 618', '#2d545b73', 1.4);
      bolts(616, 612, 1072, 619, 56);
      paint('M450 587L480 565 565 557 583 563 577 596 467 608 446 601Z', '#486969', '#d4e4c5', 2);
      const glass = gradient(0, 562, 1, 606, '#061f30', '#123846', '#287177');
      for (const d of ['M449 595L479 571 496 570 479 599 455 601Z',
        'M486 599L503 570 533 565 522 595Z', 'M530 594L541 565 565 562 566 590Z']) {
        paint(d, glass, ink, 3);
      }
      paint('M488 596L506 572 524 569 500 595ZM534 591L549 566 556 565 542 591Z', '#67d8d343');
      line('M452 594L480 570 496 570M503 569L533 564M541 564L563 561', '#cffff0', 2);
      line('M514 565L512 578 504 583 515 582 519 593M513 580L525 573M552 588L546 580 555 576', '#83bfb5', 1.2);
      door(622, 552);
      // Hand-lettered airline name, with the original forward slant.
      layer(691, 560, .015, () => {
        g.transform(1, 0, -.18, 1, 0, 0);
        const navy = '#18404b';
        paint('M0 0H9V29H27V36H0Z M30 36L41 0H54L65 36H55L53 29H41L39 36Z M43 22H51L47 7Z', navy);
        paint('M69 0H87Q100 0 100 11Q100 19 93 21L102 36H91L84 23H78V36H69Z M78 7V16H86Q91 16 91 11Q91 7 86 7Z', navy);
        paint('M106 0H115V15L129 0H140L124 17 140 36H128L115 20V36H106Z', navy);
        paint('M150 0H177V7L164 36H155L168 7H150Z M181 11Q182 -1 195 0Q209 0 209 11Q209 17 201 22L191 29H209V36H180V30Q180 24 193 16Q201 11 199 9Q193 3 190 11Z', '#ae4735');
      });
      for (let i = 0; i < 4; i++) cabinGlass(920 + i * 36, 585 + i, i === 3);
      box(498, 660, 61, 20, 5, '#23515b75', '#194652', 1.5);
      bolts(501, 664, 554, 664, 7);
      for (let i = 0; i < 7; i++) line('M' + (511 + i * 6) + ' 670l-1 5', '#102d3a', 3);
      salt(390, 525, 735, 226, 2170);
      line(tear, '#17404b', 15);
      line(tear, '#8cb0a0', 8);
      line(tear, '#f5ddaa', 2);
    });
    line('M406 611Q420 595 453 586Q482 551 558 539Q648 522 782 528L1079 539', '#c4f2d6', 3.8);
    line('M558 544Q709 523 921 539', '#ebf7cf', 2.4);
    paint('M1063 548L1111 538 1132 542 1101 547 1092 555Z', '#9cb7a3', ink, 2);
    line('M1065 547L1111 538 1132 542', '#f3e7be', 2);
    paint('M1081 590L1108 574 1114 581 1098 597 1087 607Z', '#457676', ink, 2);
    bolts(1088, 594, 1108, 580, 3);
    drawDetails();

    function drawDetails() {
      // Collapsed landing gear. The hinge remains caught in its socket.
      layer(689, 709, .065, () => {
        box(-65, -12, 144, 37, 14, '#143645', '#63928a', 2);
        box(-58, -8, 131, 30, 12, '#041a25', '#0b2936', 3);
        for (let i = 0; i < 6; i++) line('M' + (i * 19 - 36) + ' -6v24', '#244851', 3);
        paint('M5 1L30 6 -14 85 -30 80Z', '#517877', ink, 4);
        line('M16 9L-17 73', '#a8c6ae', 7);
        line('M24 13L-4 61', '#15434b', 4);
        line('M-42 6L-16 52 5 54', '#061f30', 14);
        line('M-42 6L-16 52 5 54', '#5a8379', 7);
        for (const [a, b] of [[-16, 51], [16, 12], [-40, 6]]) {
          oval(a, b, 7, 7, '#78988c', ink, 3);
          oval(a, b, 3, 3, '#163c48');
        }
        paint('M36 8L78 11 67 63 26 52Z', gradient(30, 17, 74, 79, '#689993', '#245566', '#113744'), ink, 3);
        line('M42 13L31 49 62 57M47 16L69 18', '#91b2a1', 2);
        line('M37 33L72 40', '#ae5441', 7);
        bolts(41, 47, 62, 51, 4);
        for (const x of [-43, -22]) {
          oval(x, 89, 29, 34, '#061e2a', '#041925', 4);
          oval(x, 89, 24, 30, '#0f303b', '#254652', 2);
          oval(x, 89, 16, 20, '#486762', ink, 3);
          oval(x, 89, 11, 14, '#142f37', '#80a393', 1.8);
          oval(x, 89, 6, 8, '#5d8e86', '#154552', 2);
          for (let i = 0; i < 8; i++) oval(x + 13.5 * Math.cos(i * TAU / 8), 89 + 16 * Math.sin(i * TAU / 8), 1.3, 1.3, deep);
        }
      });

      // Near wing. The lower flap has buckled down into the sand.
      paint('M932 694L1208 810 1405 852 1493 848 1516 835 1452 808 1306 776 1043 685Z',
        gradient(1219, 751, 1196, 838, '#1e4e5a', '#102f3c', '#071e2b'), ink, 4);
      paint('M1034 675L1114 676 1291 740 1434 777 1500 812 1478 831 1139 771Z', '#315b65', ink, 4);
      line('M1175 703L1264 746 1381 777 1463 819', '#68938a', 3);
      for (let i = 0; i < 4; i++) {
        layer(1178 + i * 74, 725 + i * 25, .31, () => {
          paint('M0 0L45 4 73 18 71 25 1 16Z', '#274f5b', ink, 2);
          line('M0 1L45 5 69 17', '#7aa193', 2.5);
        });
      }
      const wing = paint('M791 657Q841 638 930 645L1057 660 1197 725 1356 782 1469 811 1536 836 1532 848 1418 845 1275 823 1034 756 818 682Z',
        gradient(1182, 695, 1143, 813, '#18434e', '#52857e', '#84ada0', '#4b827f', '#183e50'), ink, 4.5);
      within(wing, () => {
        paint('M1377 770L1330 848 1586 869 1549 808Z', gradient(1421, 791, 1400, 856, '#f6864b', '#ae4a37', '#703c36'));
        line('M1358 778L1320 848', '#f0d09a', 6);
        paint('M997 647L1000 742 1170 805 1211 719Z', '#618f8036');
        for (let i = 0; i < 7; i++) {
          layer(1040 + i * 68, 650 + i * 26, .26, () => {
            line('M2 -5L-9 109M-5 5L-14 91', '#285962', 1.6);
            bolts(5, 6, -6, 99, 12);
          });
        }
        line('M869 656L1032 690 1232 765 1425 823 1520 841M948 706L1282 811 1432 838', '#214953', 2.2);
        line('M869 659L1032 693 1232 768 1425 826', '#b6d5bd85', 2);
        paint('M1122 698L1147 738 1183 741 1163 752 1207 783 1144 750 1149 744Z', ink);
        line('M1120 699L1145 740 1172 743M1144 751L1203 783', '#aeceaa', 1.5);
        salt(814, 644, 743, 205, 1320);
      });
      line('M799 655Q842 639 930 645L1057 660 1197 725 1356 782 1469 811 1536 836', '#91b7a5', 3);
      line('M1104 774L1274 822 1418 844 1531 847', '#497d78', 3);
      paint('M1160 804L1212 822 1213 834 1151 824Z', '#2e525a', ink, 2);
      paint('M1117 812L1180 832 1168 841 1106 828 1104 821Z', '#477473', ink, 3);
      bolts(1121, 818, 1169, 833, 6);

      // Pylon, exhaust and engine casing.
      paint('M856 701L851 657Q854 648 875 648L987 659 1044 694 1015 714Z',
        gradient(925, 651, 918, 696, '#9db998', '#386a70', '#0f3342'), ink, 4);
      line('M867 655L953 662 993 678', '#c5dabb', 2);
      paint('M1040 709L1144 746 1156 760 1147 789 1082 798 1028 782Z',
        gradient(0, 702, 0, 803, '#407478', '#507e7b', '#143d4d', '#031c29'), ink, 5);
      line('M1113 735Q1133 763 1107 793M1122 739Q1142 765 1118 794', '#092936', 5);
      line('M1116 737Q1136 762 1112 792', '#5f8d88', 2);
      const cowl = paint('M911 669Q959 662 1066 696Q1113 714 1095 774Q1085 803 1060 805Q998 815 912 813Z',
        gradient(0, 667, -8, 814, '#bbd7b6', '#77b0a7', '#517c7b', '#235462', '#113848', '#051e2d'), ink, 5);
      within(cowl, () => {
        paint('M922 659Q1021 692 954 826L989 827Q1044 704 961 661Z', '#ba5039');
        line('M973 668Q1050 715 998 821', '#e3b276', 4);
        line('M1031 680Q1092 732 1043 818M994 729L1099 741M1007 776L1093 783', '#173c48', 2);
        bolts(1007, 734, 1094, 745, 12);
        for (let i = 0; i < 7; i++) line('M' + (1013 + i * 6) + ' 746l-3 15', '#092a39', 3.5);
        salt(929, 666, 172, 150, 490);
      });
      line('M928 669Q974 666 1065 696', '#b5d7b8', 3.8);
      layer(916, 741, -.055, () => {
        oval(0, 0, 65, 74, gradient(-41, -69, 28, 73, '#d4e5c4', '#91baa8', '#4d7975', '#164452', '#092939'), ink, 5);
        oval(0, 0, 58, 67, null, '#386566', 1.5);
        oval(0, 0, 52, 60, gradient(0, -60, 0, 60, '#041824', '#082938', '#3c716e'), '#143443', 3.5);
        const intake = oval(4, -1, 48, 56, '#041823');
        within(intake, () => {
          layer(8, 1, 0, () => {
            g.scale(.88, 1);
            for (let i = 0; i < 18; i++) {
              if (i === 6 || i === 7 || i === 15) continue;
              layer(0, 0, i * TAU / 18, () => {
                paint('M-3 -8Q-12 -26 0 -57L14 -55Q-7 -30 3 -8Z',
                  gradient(0, -55, 0, -10, '#113845', '#346466', '#143546'), '#051d29', 1.9);
                line('M-4 -14Q-9 -32 1 -54', '#6d9486', 1.35);
              });
            }
          });
        });
        oval(7, 0, 14, 17, gradient(-2, -16, 11, 13, '#8eaaa0', '#315966', '#0a2533'), ink, 3);
        oval(2, 0, 6, 8, '#123844', '#80a59d', 1.3);
        for (let i = 0; i < 32; i++) {
          const a = i * TAU / 32;
          oval(60 * Math.cos(a), 69 * Math.sin(a), 1.35, 1.45, '#112f3a');
        }
        line('M-61 -17Q-50 -63 -10 -72M6 -71Q31 -69 47 -46', '#def5cf', 3);
        paint('M35 60L30 49 43 40 56 48 53 60 43 55Z', '#092331');
        line('M31 49L35 60 43 55 53 60', '#7a9384', 2);
      });
      reef();
    }

    function reef() {
      // Sponges, small corals, shell clusters and mineral deposits.
      function fan(x, y, size, a, copper) {
        layer(x, y, a, () => {
          g.scale(size, size);
          const edge = copper ? '#612f30' : '#0a4046';
          const body = copper ? '#c36548' : '#41857b';
          const tip = copper ? '#ffae70' : '#90c594';
          for (const d of [
            'M0 1Q-5 -14 1 -25T-1 -47',
            'M-2 -10Q-16 -14 -18 -27T-28 -44',
            'M-17 -23L-26 -24 -34 -33M-23 -38L-21 -48',
            'M-1 -18Q13 -21 15 -36L23 -48M15 -36L10 -44',
            'M-1 -6L16 -17 29 -21 34 -30M21 -18L31 -13',
            'M2 -31L-8 -36 -11 -53'
          ]) {
            line(d, edge, 6);
            line(d, body, 4);
            layer(-.8, -.8, 0, () => line(d, tip, 1.15));
          }
          for (const [u, v] of [[-1,-47],[-28,-44],[-34,-33],[-21,-48],[23,-48],[10,-44],[34,-30],[31,-13],[-11,-53]]) {
            oval(u, v, 2, 2.8, tip);
          }
        });
      }
      function shells(x, y, spread, count) {
        for (let i = 0; i < count; i++) {
          const a = x + noise() * spread, b = y + noise() * 10, s = 1.5 + noise() ** 2 * 5;
          oval(a, b, s, s * .8, '#5a8873', '#173d43', 1.25);
          oval(a, b - s * .4, s * .72, s * .49, '#c6c692');
          oval(a, b - s * .45, s * .43, s * .29, '#274d4a');
        }
      }
      function tubes(x, y, size) {
        layer(x, y, 0, () => {
          g.scale(size, size);
          for (let i = 0; i < 6; i++) {
            layer(i * 5, noise() * 6, (i - 2) * .17, () => {
              const h = 9 + noise() * 23;
              paint('M-4 1L-6 -' + h + 'h12L5 0Z',
                gradient(-6, 0, 6, 0, '#884439', '#dc8953', '#804434'), '#563733', 1.4);
              oval(0, -h, 6, 3.2, '#602f2f', '#f7be79', 2);
            });
          }
        });
      }
      fan(570, 541, .58, -.35, false);
      fan(1047, 540, .5, .37, true);
      fan(1258, 554, .73, -.11, false);
      fan(1582, 516, .49, -.62, true);
      fan(1791, 357, .61, .38, false);
      fan(806, 668, .64, -.58, false);
      fan(1067, 709, .74, .55, true);
      fan(1366, 807, .58, -.1, false);
      fan(743, 738, .4, .58, true);
      tubes(531, 546, .61);
      tubes(1226, 552, .66);
      tubes(1637, 576, .56);
      tubes(861, 703, .45);
      tubes(1404, 825, .69);
      for (const cluster of [
        [407,606,28,12],[516,543,32,12],[551,535,41,18],[626,662,36,9],
        [723,525,44,12],[778,661,40,11],[847,701,17,9],[928,797,38,12],
        [1016,701,55,14],[1027,532,46,16],[1080,647,19,6],[1210,547,62,18],
        [1327,803,47,9],[1401,822,37,8],[1492,528,45,9],[1556,513,31,9],
        [1626,573,44,14],[1773,349,32,11],[1792,532,30,7],[678,814,23,9]
      ]) shells(...cluster);
    }
  }

  const fronds = [
    [437, 611, 26, -8], [548, 541, 38, 6], [732, 531, 23, 4],
    [831, 683, 37, -5], [1037, 539, 29, -7], [1131, 542, 34, 3],
    [1221, 552, 47, -8], [1504, 532, 35, 7], [1783, 357, 39, 6],
    [1442, 824, 31, -3], [1650, 574, 26, 5]
  ];
  window.MaydayAirframe = function (ctx, t = 0) {
    if (!plate) {
      const canvas = document.createElement('canvas');
      canvas.width = width * 2;
      canvas.height = height * 2;
      const g = canvas.getContext('2d');
      g.scale(2, 2); g.translate(-left, -top);
      illustrate(g);
      plate = canvas;
    }
    ctx.save();
    ctx.drawImage(plate, left, top, width, height);
    // Only the tips of the kelp move in the current.
    for (const [x, y, h, lean] of fronds) {
      for (let j = -1; j <= 1; j++) {
        const sway = Math.sin(t * 1.08 + x * .02 + j * .45);
        const u = x + lean + j * 10 + sway * 5;
        const v = y - h * (1 - .25 * Math.abs(j));
        const mid = y - h * .38;
        const bend = x + j * 5 + lean * .4 - sway * 4;
        const blade = new Path2D();
        blade.moveTo(x + j * 3, y);
        blade.bezierCurveTo(bend - 7, mid, u + 2, mid - 6, u, v);
        blade.bezierCurveTo(u + 6, mid - 5, bend, mid, x + j * 3, y);
        ctx.fillStyle = j === 0 ? '#669e75' : '#327765';
        ctx.fill(blade);
      }
    }
    ctx.restore();
  };
})();
