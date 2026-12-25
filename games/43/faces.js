// The station keeps a little portrait beside each phone line.
(() => {
  const ink = '#171a33';
  const face = {
    Kit:   ['#77c0d0', '#cf835b', '#a6543b', '#294a70', '#e3b658'],
    June:  ['#cb6c56', '#f4b783', '#dc735b', '#f2b83c', '#ffdf84'],
    Sol:   ['#e7b14e', '#e89a6f', '#cb5d46', '#fff0d0', '#da5147'],
    Reed:  ['#7abbac', '#955338', '#713c34', '#2f4d65', '#ed614d']
  };
  window.callerArt = function(name, smiling = false) {
    if (!face[name]) return '<span>' + window.callerArt('June',smiling) + '</span><span>' + window.callerArt('Reed',smiling) + '</span>';
    const [ground, skin, blush, coat, trim] = face[name];
    const kit = name === 'Kit', june = name === 'June', sol = name === 'Sol', reed = name === 'Reed';
    const p = (color,d) => '<path fill="'+color+'" d="'+d+'"/>';
    const curve = (d,w=2,c=ink) => '<path fill="none" stroke="'+c+'" stroke-linecap="round" stroke-width="'+w+'" d="'+d+'"/>';
    const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
    const behind = june
      ? p(ink,'M15 68Q22 63 18 42Q16 11 42 10Q70 5 72 39Q71 57 77 63Q60 76 15 68Z')
      : sol
        ? [[28,23],[42,18],[57,22],[64,34],[21,36],[23,47],[65,44]].map(([x,y])=>dot(x,y,12,ink)).join('')
        : p(ink,'M20 50Q11 14 42 13Q75 11 67 52Z');
    let hat = '';
    if (kit) hat = p(ink,'M20 30Q4 18 18 11Q43 1 69 14Q77 23 64 29L60 34L22 35Z')
      + p(coat,'M18 22Q10 14 34 10Q55 7 70 18L63 24Z')
      + curve('M20 27Q47 23 65 28',3,trim)+dot(49,19,4,trim)
      +p(ink,'M28 30L72 27Q70 35 44 34Z');
    if (june) hat = p(ink,'M22 46Q21 12 45 14Q66 13 68 35Q57 33 49 23Q44 32 31 33L29 46Z')
      + curve('M24 28Q31 14 45 15',2,'#674150')+dot(23,54,4,trim)+dot(63,55,3,trim);
    if (reed) hat = p(trim,'M20 32Q18 7 38 7Q63 5 67 32Z')
      + curve('M32 13L29 24M42 10L41 23M51 12L53 24M59 16L61 25',2,'#9b3b3b')
      + p('#ca433f','M18 26Q43 22 68 28L67 37Q45 30 18 35Z')
      + p('#ffd791','M25 26L34 25V33L25 34Z');
    if (sol) hat = [24,36,49,60].map((x,i)=>dot(x,23+(i%2)*2,9,ink)).join('')
      + curve('M23 18L29 16M38 14L45 14M55 16L62 20',2,'#7c3e42');
    const glasses = sol ? '<g fill="none" stroke="'+ink+'" stroke-width="2.4"><circle cx="36" cy="43" r="8"/><circle cx="56" cy="43" r="8"/><path d="M44 42H48M28 41L20 39"/></g>' : '';
    const mouth = smiling ? p(ink,'M39 54Q46 56 54 53Q49 65 39 54Z')+curve('M42 55H51',2,'#fff0c8') : curve('M41 56Q48 58 51 55',2);
    return '<svg viewBox="0 0 86 86" aria-hidden="true" focusable="false">'
      +p(ground,'M0 0H86V86H0Z')+p('#fff5cc40','M0 56L56 0H74L0 74ZM56 86L86 56V70L70 86Z')
      +behind+p(coat,'M5 88Q9 64 38 62H51Q77 66 81 88Z')
      +p(blush,'M35 55L53 54L55 70L45 78L33 69Z')
      +p(trim,'M21 65L32 62L44 77L56 62L69 66L56 73L60 78L45 87L29 77L34 72Z')
      +dot(23,46,7,skin)+dot(63,46,6,skin)
      +p(skin,'M24 31Q25 16 44 16Q65 15 64 39L62 50Q60 64 46 66Q30 64 26 52Z')
      +p(blush,'M26 35L32 50Q35 61 47 66Q29 64 26 52Z')
      +dot(34,50,4,blush)+dot(58,50,3,blush)
      +curve('M33 37L39 36M53 36L59 37',2.4)
      +(smiling ? curve('M34 43Q36 39 39 43M53 43Q56 39 58 43',2.4) : dot(37,43,2.1,ink)+dot(55,43,2.1,ink))
      +curve('M46 43L49 50H45',1.8,blush)+mouth+glasses
      +(kit ? p(ink,'M35 55Q37 49 46 52Q55 49 57 55L48 54L46 53L44 55Z') : '')
      +(reed ? curve('M33 57L36 59M39 61L41 62M48 63L50 62M55 60L57 58',1.4) : '')
      +hat+'</svg>';
  };
})();
