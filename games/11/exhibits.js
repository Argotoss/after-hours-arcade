/* Catalogue order follows the seven galleries, then the two after-hours jobs.
   Everything in a plate is local geometry so copies can sit side by side. */
(function(root) {
  'use strict';

  const ink='#160f2c', plum='#4c2041', copper='#a74329', bronze='#da6b22';
  const amber='#ffab26', gold='#ffda54', light='#fff398', white='#ffffe4';
  const rose='#ff6761', mint='#83fff0', lilac='#cca2ff';
  const path=(color,d)=>`<path fill="${color}" d="${d}"/>`;
  const at=(x,y,art)=>`<g transform="translate(${x} ${y})">${art}</g>`;
  const pair=half=>half+`<g transform="translate(64 0) scale(-1 1)">${half}</g>`;
  const spark=(x,y,color=white)=>at(x,y,path(color,'M-1 -5H1V-2H2V-1H4V1H2V2H1V5H-1V2H-2V1H-4V-1H-2V-2H-1Z'));
  const fleck=(x,y,color)=>at(x,y,path(color,'M-1 -1H1V1H-1Z'));
  const plate=(glow,art)=>`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true">
    <g fill="${glow}" opacity=".08"><path d="M22 4H42V8H50V14H56V22H60V42H56V50H50V56H42V60H22V56H14V50H8V42H4V22H8V14H14V8H22Z"/></g>
    <g fill="${glow}" opacity=".12"><path d="M22 10H42V14H50V20H54V26H56V38H54V44H50V50H42V54H22V50H14V44H10V38H8V26H10V20H14V14H22Z"/></g>
    ${art}</svg>`;

  // A crescent suspended between the two faces of the cut.
  const moonstone=plate(amber,
    path(copper,'M19 11H45L60 26V29L34 57H30L4 29V26Z')+
    path(gold,'M19 11H45L60 26H4Z')+
    path(light,'M19 11H45L41 15H23L13 26H4Z')+
    path(white,'M19 11H29V13H21L10 24H6Z')+
    path(amber,'M23 15H41L47 26H17Z')+
    path(bronze,'M32 15H41L47 26Z M45 12L58 25H48Z')+
    path(gold,'M32 15L41 25H23Z M45 14L47 24H42Z')+
    path('#ff8c17','M6 28H58L32 55Z')+
    path(copper,'M48 28H58L32 55Z')+
    path(bronze,'M6 28H18L32 55Z M32 28H47L32 55Z')+
    path(amber,'M17 28H32V54Z')+
    path(gold,'M17 28H22L32 54Z M42 28H47L32 54Z')+
    path(light,'M5 26H57V28H5Z M8 29H12L24 44Z')+
    path(white,'M12 25H29V28H12Z M20 15H23L17 24H13Z')+
    path('#ff8615','M28 20H39V23H34V26H32V31H34V33H39V31H42V35H39V38H35V40H28V38H25V35H23V26H25V23H28Z')+
    path(light,'M28 19H36V21H32V23H29V26H27V31H29V34H32V36H37V34H40V32H42V35H40V37H37V39H28V37H25V34H23V25H25V22H28Z')+
    path(white,'M28 19H36V21H29V23H26V26H25V31H23V25H25V22H28Z')+
    spark(39,26,white)+spark(13,13)+spark(53,42,gold)+fleck(52,12,light)+fleck(15,46,amber)+fleck(20,51,white)
  );

  // The observatory dial and the Treasury clock share the same bronze casting.
  const bezel=
    path(copper,'M24 11H40V13H45V16H49V20H52V25H54V41H52V46H49V50H45V53H40V55H24V53H19V50H15V46H12V41H10V25H12V20H15V16H19V13H24Z')+
    path(amber,'M24 10H40V12H45V15H49V19H52V24H54V40H52V45H49V49H45V52H40V54H24V52H19V49H15V45H12V40H10V24H12V19H15V15H19V12H24Z')+
    path(gold,'M24 10H40V12H45V15H49V19H52V24H54V30H10V24H12V19H15V15H19V12H24Z M21 48H43V51H39V53H25V51H21Z')+
    path(light,'M24 10H39V12H24V15H19V19H15V24H12V33H10V24H12V19H15V15H19V12H24Z')+
    path(copper,'M25 14H39V16H44V19H47V23H49V26H50V38H49V41H47V45H44V48H39V50H25V48H20V45H17V41H15V38H14V26H15V23H17V19H20V16H25Z');
  const face=color=>path(color,'M26 16H38V18H43V20H46V24H48V40H46V44H43V46H38V48H26V46H21V44H18V40H16V24H18V20H21V18H26Z');
  const ticks=pair(path(light,'M31 17H32V22H31Z M17 31H22V33H17Z M31 42H32V47H31Z M21 21H24V24H21Z M21 40H24V43H21Z')+
    path(amber,'M25 19H27V21H25Z M18 25H20V27H18Z M18 37H20V39H18Z M25 43H27V45H25Z'));
  const hands=path(bronze,'M30 33L24 21H27L33 31L42 25V29L33 35Z')+
    path(gold,'M30 32L24 20H27L33 31Z')+
    path(white,'M31 31L42 24V27L33 34Z');

  const sunDial=plate('#ff6d36',
    pair(path(bronze,'M31 2H32V17H28V10H30V6H31Z M10 10L24 16L17 23Z M2 31H6V30H10V28H16V36H10V34H6V33H2Z M10 54L17 41L24 48Z M31 62H32V47H28V54H30V58H31Z')+
      path(gold,'M31 2H32V12H30V6H31Z M10 10L22 16L18 18Z M2 31H6V30H11V32H2Z M10 54L16 43L18 46Z M31 60H32V51H29V54H31Z')+
      path(rose,'M20 6H22V10H20Z M6 20H10V22H6Z M6 42H10V44H6Z M20 54H22V58H20Z'))+
    bezel+face('#69203f')+
    path('#9e2f42','M18 33H46V39H43V43H38V45H26V43H21V39H18Z')+
    path('#d64c32','M22 32L27 29L25 25L30 27L32 22L34 27L39 25L37 29L42 32L37 35L39 39L34 37L32 42L30 37L25 39L27 35Z')+
    ticks+hands+path(copper,'M32 27L37 32L32 37L27 32Z')+path(gold,'M32 28L36 32L32 36L28 32Z')+
    fleck(32,32,white)+spark(16,16)+spark(50,45,light)+fleck(53,7,white)+fleck(8,47,amber)
  );

  const nightingale=plate('#ffb32c',
    // Winding key, jointed feet and a perch.
    path(bronze,'M35 28V18H30V15H28V10H30V8H35V10H38V8H43V10H45V15H43V18H39V28Z')+
    path(gold,'M35 22V16H30V14H28V10H30V8H35V10H38V8H43V10H45V14H43V16H38V22Z')+
    path(plum,'M31 11H34V14H31Z M39 11H42V14H39Z')+
    path(copper,'M24 43H28V50H26V53H19V50H24Z M34 43H37V50H41V53H33V50H34Z M12 52H51V56H12Z')+
    path(gold,'M12 52H51V54H12Z M23 46H26V50H23Z M35 46H37V50H35Z')+
    path(light,'M15 52H27V53H15Z M20 50H24V52H20Z M34 50H39V52H34Z')+
    // Three fluted tail feathers.
    path(copper,'M35 32L57 23H61V28L54 35H58V39H53V43H38Z')+
    path(amber,'M35 31L57 22H61V26L50 35L57 33V37L48 40H39Z')+
    path(light,'M40 30L57 22H61V24L42 33Z')+
    path(bronze,'M42 35L56 28L49 35L42 38Z')+
    // Chest and cheek.
    path(copper,'M14 13H24V15H28V20H30V24H38V27H44V31H47V38H44V42H40V45H35V48H23V46H18V43H15V39H12V31H10V27H8V18H10V15H14Z')+
    path(amber,'M14 12H24V14H28V19H30V24H38V27H43V31H45V38H41V42H36V45H23V43H18V40H15V36H13V29H10V26H8V18H10V15H14Z')+
    path(gold,'M14 12H24V14H27V18H29V24H25V28H21V32H18V38H15V35H13V29H10V26H8V18H10V15H14Z')+
    path(light,'M14 12H24V14H16V16H12V20H8V18H10V15H14Z M13 26H22V28H19V31H17V35H15V30H13Z')+
    path(copper,'M9 19V26H2V24H5V22H2V20Z M15 20H20V25H15Z')+
    path(light,'M2 20H10V23H2Z M5 24H10V25H5Z')+
    path(ink,'M14 17H20V23H14Z')+fleck(16,19,white)+fleck(23,24,bronze)+
    // Hinged wing.
    path(copper,'M19 33L42 18H48V24H46V29H44V34H41V38H37V41H24V39H19Z')+
    path(gold,'M19 32L42 17H48V21H46V25H43V30H40V34H36V37H31V39H23V37H19Z')+
    path(light,'M19 32L42 17H48V19L23 35H19Z')+
    path(bronze,'M29 33L46 22L43 27L32 34Z M32 36L42 30L39 35L35 37Z')+
    path(copper,'M22 31H29V38H22Z')+path(mint,'M23 32H27V36H23Z')+fleck(24,33,white)+
    path(mint,'M49 8H57V11H52V18H47V14H49Z')+
    spark(8,39,light)+spark(51,49)+fleck(12,8,gold)+fleck(58,15,amber)
  );

  const eye=plate('#24e6c6',
    pair(path(bronze,'M32 4V20L28 16V10H30V6H31V4Z M13 12H17V15H20V18H23V23H18V20H16V17H13Z M14 50H17V47H20V44H23V41H18V43H16V46H14Z M32 60V44L28 48V54H30V58H31V60Z')+
      path(light,'M31 5H32V14H30V8H31Z M14 13H16V16H14Z M31 51H32V59H31Z'))+
    path(copper,'M2 31L32 13L62 31V35L32 53L2 35Z')+
    path(gold,'M2 31L32 13L62 31L32 50Z')+
    path(amber,'M2 31H62L32 50Z')+
    path(light,'M2 31L32 13V16L7 31Z M32 47L57 31H62L32 50Z')+
    path(plum,'M8 31L32 17L56 31L32 46Z')+
    path(ink,'M11 31L32 20L53 31L32 42Z')+
    pair(path('#704988','M11 31L22 25V28L17 31L22 34V36Z'))+
    path('#10717a','M27 19H37V21H41V25H44V38H41V42H37V44H27V42H23V38H20V25H23V21H27Z')+
    path('#20ccb1','M27 19H37V21H41V25H43V37H40V40H36V42H28V40H24V37H21V25H23V21H27Z')+
    path(mint,'M27 19H37V21H40V25H37V23H28V26H25V35H22V25H24V21H27Z M27 38H37V36H40V39H36V41H28Z')+
    pair(path('#106870','M23 29H27V31H23Z M25 23H27V25H25Z M25 35H27V37H25Z'))+
    path(ink,'M31 19H33V22H35V26H37V36H35V40H33V43H31V40H29V36H27V26H29V22H31Z')+
    path(white,'M25 23H31V28H25Z M32 28H34V30H32Z')+
    spark(47,20)+spark(11,41,mint)+fleck(6,23,light)+fleck(51,50,mint)+fleck(41,9,gold)
  );

  // Opposite points in one orbit. Each fragment trails a different flame.
  function comet(flame,core) {
    return path(flame,'M6 41H4V29H6V23H8V19H11V15H15V12H20V9H26V7H34V9H28V11H23V14H19V18H16V23H14V29H19V38Z')+
      path(light,'M7 36V26H9V21H12V17H15V15H18V17H16V20H14V23H12V29H10V36Z')+
      path(flame,'M17 29V25H19V21H22V18H25V16H30V18H27V20H25V22H23V26H21V29Z M4 17H6V20H4Z M18 5H21V7H18Z')+
      path(copper,'M14 28H24V30H28V33H31V37H33V47H31V51H28V54H24V56H14V54H10V51H7V47H5V37H7V33H10V30H14Z')+
      path(gold,'M14 27H24V29H28V32H31V36H33V46H31V50H28V53H24V55H14V53H10V50H7V46H5V36H7V32H10V29H14Z')+
      path(amber,'M5 41H33V46H31V50H28V53H24V55H14V53H10V50H7V46H5Z')+
      path(light,'M14 27H23V29H14V31H10V34H8V39H5V36H7V32H10V29H14Z')+
      path(plum,'M15 30H23V32H27V35H29V38H30V45H28V48H25V50H22V52H16V50H13V48H10V45H8V37H10V34H12V32H15Z')+
      path(core,'M15 33H23V35H26V38H28V44H25V47H22V49H16V47H13V44H10V38H12V35H15Z')+
      path(flame,'M13 35L19 38L25 35L22 41L25 47L19 44L13 47L16 41Z')+
      path(white,'M19 31L22 38L29 41L22 44L19 51L16 44L9 41L16 38Z')+
      fleck(19,41,light);
  }
  const twinComets=plate('#fb6ac3',
    comet('#ff88bc','#c3376b')+
    `<g transform="translate(64 64) scale(-1 -1)">${comet(lilac,'#824dd4')}</g>`+
    spark(31,32,light)+spark(34,12)+spark(50,49,light)+fleck(8,10,gold)+fleck(56,54,white)
  );

  const ruby=path(copper,'M32 6L41 15L32 26L23 15Z')+
    path(gold,'M32 5L41 14L32 24L23 14Z')+
    path('#ae2147','M32 8L38 14L32 21L26 14Z')+
    path(rose,'M32 8L38 14H26Z')+
    path('#ff974a','M26 14H32V20Z')+
    path(white,'M31 10H33V12H31V14H29V12H31Z');

  const gildedMask=plate('#ff923b',
    // Vermilion silk ties, folded back behind the temples.
    pair(path('#a3284c','M12 19H5V22H3V29H6V37H4V44L12 39V31H10V25H15Z')+
      path(rose,'M5 20H11V23H6V28H8V35H6V29H3V23H5Z'))+
    path(copper,'M6 10L32 18L58 10V20L54 37L35 56H29L10 37L6 20Z')+
    path(amber,'M6 9L32 17L58 9V17L53 36L35 54H29L11 36L6 17Z')+
    path(gold,'M6 9L32 17V54H29L11 36L6 17Z')+
    path(light,'M6 9L32 17L58 9V13L32 21L9 14L13 31L11 35L6 17Z')+
    path(white,'M6 9L22 14V16L8 12V18H6Z')+
    pair(path(bronze,'M10 16L26 21L31 28V34L24 40L14 36L12 33L17 35L24 36L28 32L24 25L14 21Z')+
      path(copper,'M12 22L23 24L29 31L24 36L16 33Z')+
      path(ink,'M13 24L22 26L28 31L23 34L17 32Z')+
      path(light,'M15 33L24 36L28 33L25 38H21Z M17 38L25 41L30 49Z')+
      path(bronze,'M19 40L26 44L30 51Z')+
      path(white,'M12 18H15V20H12Z M17 20H20V22H17Z'))+
    path(light,'M28 34L32 24V44L26 40Z')+
    path(bronze,'M32 24L36 34L38 40L32 44Z')+
    path(copper,'M26 40L32 42L38 40L32 46Z')+
    path(light,'M29 48H35L32 53Z')+ruby+
    spark(51,13)+spark(16,45,gold)+fleck(9,49,white)+fleck(49,44,rose)+fleck(23,7,amber)
  );

  const stolenHour=plate('#9e68ff',
    // Eight glints in the order of the recorded thieves.
    spark(32,5,'#7cf2dc')+spark(51,13,'#bcafff')+spark(59,32,'#ff99be')+spark(51,51,'#80bcff')+
    spark(32,59,'#f2d47a')+spark(13,51,'#a5ef89')+spark(5,32,'#f494ef')+spark(13,13,'#f2a684')+
    pair(path('#a66aeb','M19 9H22V11H19Z M9 19H11V22H9Z M9 42H11V45H9Z M19 53H22V55H19Z'))+
    bezel+face('#351862')+
    path('#60329a','M16 32L26 30L23 22L32 27L41 22L38 30L48 32L38 34L41 42L32 37L23 42L26 34Z')+
    ticks+path(light,'M30 33L22 23H25L32 29L43 21V24L33 35Z')+
    path('#6f376e','M32 13L46 32L32 51L18 32Z')+
    path(gold,'M32 13L45 32L32 50L19 32Z')+
    path(white,'M32 13V18L23 32H19Z')+
    path(amber,'M19 32H45L32 50Z')+
    path('#7631cf','M32 18L42 32L32 46L22 32Z')+
    path(lilac,'M32 18V32H22Z')+
    path('#e977ff','M32 18L42 32L35 30Z M22 32L30 33L32 46Z')+
    path('#421c88','M42 32L32 46L35 34Z')+
    path('#9655fb','M32 22L38 32L32 42L26 32Z')+
    path(white,'M31 23H33V28H35V30H37V31H40V33H37V34H35V36H33V41H31V36H29V34H27V33H24V31H27V30H29V28H31Z')+
    fleck(32,32,'#effcfc')+fleck(18,18,white)+fleck(46,45,light)
  );

  // Small watches have a ridged crown, a swivel bow and a coloured glass face.
  function watch(glass,reflection,hands) {
    return path(copper,'M-4 -24H4V-22H6V-16H4V-13H-4V-16H-6V-22H-4Z')+
      path(gold,'M-4 -25H4V-23H6V-18H4V-16H-4V-18H-6V-23H-4Z')+
      path(ink,'M-3 -22H3V-18H-3Z')+
      path(amber,'M-5 -17H5V-13H-5Z')+
      path(light,'M-4 -25H2V-24H-4Z M-4 -17H-2V-14H-4Z M0 -17H2V-14H0Z')+
      path(copper,'M-6 -15H6V-13H10V-10H13V-6H15V8H13V12H10V15H6V17H-6V15H-10V12H-13V8H-15V-6H-13V-10H-10V-13H-6Z')+
      path(amber,'M-6 -15H6V-13H10V-10H13V-6H15V6H13V10H10V13H6V15H-6V13H-10V10H-13V6H-15V-6H-13V-10H-10V-13H-6Z')+
      path(gold,'M-6 -15H6V-13H10V-10H13V-6H15V0H-15V-6H-13V-10H-10V-13H-6Z M-5 12H5V14H-5Z')+
      path(light,'M-6 -15H0V-13H-6V-11H-10V-8H-12V-5H-13V2H-15V-6H-13V-10H-10V-13H-6Z')+
      path(plum,'M-5 -12H5V-10H9V-7H11V-4H12V5H10V9H7V11H4V12H-4V11H-7V9H-10V5H-12V-5H-10V-8H-8V-10H-5Z')+
      path(glass,'M-4 -10H4V-8H8V-5H10V5H8V8H4V10H-4V8H-8V5H-10V-5H-8V-8H-4Z')+
      path(reflection,'M-4 -10H4L-9 3H-10V-4H-8V-7H-6V-8H-4Z M7 -8L9 -6L-5 8H-8Z')+
      path(light,'M-1 -11H1V-8H-1Z M-1 8H1V11H-1Z M-11 -1H-8V1H-11Z M8 -1H11V1H8Z')+
      path(white,hands)+path(amber,'M0 -3L3 0L0 3L-3 0Z')+fleck(0,0,white);
  }
  const twinMinutes=plate('#879bff',
    path(bronze,'M17 17V11H19V8H22V6H30V8H34V12H39V10H42V14H36V12H32V10H29V8H23V10H21V12H19V17Z')+
    fleck(23,7,light)+fleck(32,9,gold)+
    at(42,28,watch('#802451','#ad3869','M-1 0V-8H1V-1L7 -5V-2L1 2Z'))+
    at(21,41,watch('#263770','#3663a4','M0 -1V-8H2V1H-1L-7 -4L-5 -6Z'))+
    spark(10,30)+spark(50,47,light)+spark(28,15,mint)+fleck(10,14,gold)+fleck(39,53,lilac)+fleck(55,10,white)
  );

  const lastLaugh=plate('#ff627a',
    // Two curled velvet points tipped with bells.
    pair(path('#992248','M32 16L25 9H11V11H8V14H5V20H3V29H9V24H11V20H15L20 26L32 24Z')+
      path('#ed3652','M32 16L25 9H11V11H8V14H5V20H3V25H6V20H8V17H11V15H19L25 20Z')+
      path('#ff9575','M11 10H20V12H12V14H9V17H7V14H9V12H11Z')+
      path(copper,'M4 25H8V27H10V33H8V35H4V33H2V27H4Z')+
      path(gold,'M4 25H8V27H10V31H8V33H4V31H2V27H4Z')+
      fleck(5,28,white)+fleck(6,33,bronze))+
    path(copper,'M10 17L32 21L54 17V32H52V39H48V44H44V49H40V53H36V56H28V53H24V49H20V44H16V39H12V32H10Z')+
    path(amber,'M10 16L32 20L54 16V31H52V38H48V43H44V48H40V51H36V54H28V51H24V48H20V43H16V38H12V31H10Z')+
    path(gold,'M10 16L32 20V54H28V51H24V48H20V43H16V38H12V31H10Z')+
    path(light,'M10 16L32 20L54 16V19L32 24L14 20V30H12V26H10Z')+
    pair(path(bronze,'M14 22L22 21L29 26L21 23Z M16 33H22V38H18V36H16Z')+
      path(ink,'M15 31L21 25H24L29 32L22 29Z')+
      path(rose,'M15 32H21V36H17V35H15Z')+
      path(light,'M22 30L28 33L24 34Z M19 39L25 44L27 48Z'))+
    path(white,'M31 26H32V35H28Z')+path(bronze,'M32 26L36 35H32Z')+
    path(copper,'M20 35L27 38H37L44 35V39L36 48H28L20 39Z')+
    path(plum,'M21 36L27 39H37L43 36L39 43L35 46H29L25 43Z')+
    path(white,'M23 37L28 39H36L41 37L38 41H26Z')+
    path(rose,'M28 44H36L34 46H30Z')+
    path(light,'M29 50H35V52H29Z')+ruby+
    spark(11,44,light)+spark(51,13)+fleck(50,49,rose)+fleck(15,6,white)+fleck(43,54,gold)
  );

  root.Exhibits=[
    {
      art:moonstone,
      note:'The west window was bricked up to keep moonlight off this sensitive specimen. On clear nights a square of sky still falls across the carpet, complete with pigeons.',
      find:'We held the gold seal up to the stone. Eight tiny shadows waved from a rooftop, and we waved back.'
    },
    {
      art:sunDial,
      note:'At eleven each night the hand springs straight to midnight. The city pays the Observatory a modest annual sum for the resulting savings in lamp oil.',
      find:'The seal fitted a slot under the dial. We turned it and heard an hour of ticking beneath our feet, all at once.'
    },
    {
      art:nightingale,
      note:'Brass, silk bellows and a remarkable ear for the mating call of the woolly mammoth. The dent in the gallery doors was made by an interested party.',
      find:'We fed it the seal. In eight small voices it asked for the time, then coughed up a red theatre ticket.'
    },
    {
      art:eye,
      note:'Carved from volcanic glass to discourage theft by staff. Its pupil has watched the same empty corridor since eight stagehands vanished there on their way home from the opera.',
      find:'We held the seal to its pupil. In the gold we saw the missing eight, still moving scenery at a quarter past eleven.'
    },
    {
      art:twinComets,
      note:'Each fragment was sold to a different collector. Both received the same parcel, in person, three hundred miles apart. The post office has asked that this never happen again.',
      find:'The seal brought both reflections into focus. Those eight stagehands were our old recordings, still at work long after each getaway.'
    },
    {
      art:gildedMask,
      note:'The auctioneer swears eight hands went up at once for this mask. All eight wore the same black glove, down to a darn in the thumb.',
      find:'We prised up the lining with the seal. Eight routes into the Treasury were stitched inside, with a loose thread for the ninth.'
    },
    {
      art:stolenHour,
      note:'Every clock in the city donated its last hour before midnight to this crystal. The vote was unanimous. The residents were asleep when the clocks held the meeting.',
      find:'We cracked the crystal with the seal. Eight shadows stepped off their marks, and for once all nine of us got out.'
    },
    {
      art:twinMinutes,
      note:'These watches belonged to the opera prompter. By borrowing a minute from the interval, she could supply a forgotten line before the singer knew it was missing.',
      find:'We wound both watches with the seal. Our red ticket unfolded into nine, each admitting one thief through the stage door.'
    },
    {
      art:lastLaugh,
      note:'At the opera’s one unadvertised performance each year, the bells on this mask supply the entire score. The scenery consists of a painted roof and a square of moonlight.',
      find:'We dropped the last seal into the footlights. Eight of us waved from a painted roof, and a tiny thief in the West Gallery waved back.'
    }
  ];
})(globalThis);
