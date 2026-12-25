/* Decorative cuts and symbols, all drawn for the atlas. */
(function(root){
  "use strict";
  const lines={
    down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',right:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
    arrow:'M3 12h17m-6-6 6 6-6 6', plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    close:'M5 5l14 14M19 5 5 19',yes:'M4 12l5 5L20 6',
    step:'M5 5l10 7-10 7zM18 5v14', focus:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6m-3-3v6',
    locate:'M12 1v5m0 12v5M1 12h5m12 0h5M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M10 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
    search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
    help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3h.01',
    layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    save:'M4 3h12l5 5v13H3V3Zm3 0v7h9V3M7 21v-7h10v7',
    book:'M12 6Q8 3 2 5v14Q8 17 12 20Q16 17 22 19V5Q16 3 12 6v14M5 9l4 .3M5 12l4 .3M15 9l4-.3M15 12l4-.3',
    flag:'M5 21V3m0 2q4-3 8-1t7-1v11q-3 2-7 0t-8 1',
    town:'M2 21V6h3v3h3V6h2v7h4V6h2v3h3V6h3v15Zm8 0v-3a2 2 0 0 1 4 0v3M5 13h1m12 0h1',
    people:'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM6 20v-3a6 6 0 0 1 12 0v3Zm12-15a3 3 0 0 1 0 6m2 2q3 1 3 6h-2M6 5a3 3 0 0 0 0 6m-2 2q-3 1-3 6h2',
    globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
    reset:'M4 10a8.6 8.6 0 1 1 1 7M3 4v7h7',
    spark:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z',
    die:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M7 7h.45m9 0H17M7 17h.45m9 0H17m-5-5h.3',
    faith:'M12 1L15 9 23 12 15 15 12 23 9 15 1 12 9 9Z M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    trade:'M3 8h18L16 3M21 16H3l5 5', harvest:'M5 21l13-14m-8 9q-7 0-5-7 5 2 5 7zm2-5q-5-1-3-7 5 2 3 7zm3-3q-1-6 6-6-1 6-6 6zm-2 5q2 5 8 2-2-4-8-2zm-4 5q1 5 8 2-2-4-8-2z',
    war:'M5 21l3-3m-4-4 6 6m-3-3L17 4l4-1-1 4L8 18M19 21l-3-3m4-4-6 6m3-3-4-4m-2-4L7 4 3 3l1 4 5 4',
    life:'M12 5a3 3 0 1 0 .1 0Zm0 6v4M5 18v-3h14v3M3 20h4m10 0h4',
    cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
    move:'M2 16q5-6 10-3t10-3M4 19h16M5 11l1-6 5 3M6 5l5 8M18 10V4h4',
    peace:'M4 20Q15 16 19 5M8 18Q3 18 3 12Q9 12 8 18M13 14Q6 13 8 6Q14 8 13 14M17 9Q13 3 20 2Q21 7 17 9M12 15Q16 10 22 14Q18 19 12 15',
    tech:'M8 17h8m-7 3h6m-5 3h4M8 14C8 11 5 11 5 7a7 6 0 0 1 14 0c0 4-3 4-3 7m-6-6 2 2 2-2m-2 2v4',
    clock:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M12 5v7l5 3',
    eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12A3 3 0 1 0 15 12 3 3 0 1 0 9 12',
    crown:'M3 7l5 4 4-8 4 8 5-4-2 10H5ZM5 20h14',
    menu:'M4 6h16M4 12h16M4 18h16',expand:'M4 4h6M4 4v6m16-6h-6m6 0v6M4 20h6m-6 0v-6m16 6h-6m6 0v-6',
    road:'M7 21C1 12 21 9 15 3M13 21c-6-7 12-10 5-18',
    wave:'M2 7q3-4 7 0t7 0q3-4 6 0M2 12q3-4 7 0t7 0q3-4 6 0M2 17q3-4 7 0t7 0q3-4 6 0',
    mountain:'M2 20L11 4L15 11L17 8L23 20ZM7 11L10 13L12 10L15 12',
    sun:'M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20'
  };
  Object.assign(lines,{power:lines.spark,era:lines.sun,founding:lines.town,fall:lines.flag,terrain:lines.globe,nations:lines.flag,food:lines.harvest,belief:lines.faith});
  const solid={
    play:'M6 3L21 12L6 21Z',pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
    quill:'M1 23L6 14Q9 4 23 1L21 7L17 9H20L16 13L12 14L14 15L10 17L6 17ZM4 21Q10 13 17 7Q10 11 4 21Z',
    person:'M8 6A4 4 0 1 0 16 6A4 4 0 1 0 8 6M4 21V19A8 7 0 1 1 20 19V21Z',
  };
  function icon(name,size=20) {
    return '<svg class="icon i-'+name+'" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(solid[name]?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(solid[name]?.55:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+(solid[name]||lines[name]||lines.spark)+'"/></svg>';
  }
  function sunburst() {
    let rays='';
    for(let i=0;i<32;i++) {
      const l=i%4===0?0:i%2===0?3:6;
      rays+='<path d="M29 14L30 '+l+' 31 14Z" transform="rotate('+i*11.25+' 30 30)"/>';
    }
    return '<svg class="emblem" viewBox="-1 -1 62 62" fill="currentColor" aria-hidden="true">'+rays+
      '<circle cx="30" cy="30" r="15.3" stroke="currentColor" fill="none" stroke-width="1"/><path d="M5 30Q30 5 55 30Q30 55 5 30Z" fill="#192d2e" stroke="currentColor" stroke-width="1.7"/><path d="M10 30Q30 11 50 30Q30 49 10 30Z"/><circle cx="30" cy="30" r="8" fill="#192d2e"/><circle cx="30" cy="30" r="5.6"/><circle cx="30" cy="30" r="3.6" fill="#192d2e"/><circle cx="32.4" cy="27.7" r="1.7" fill="#fff1bc"/></svg>';
  }
  const painting={
    inspect:'<path d="M8 6L20 52L29 37L43 55L50 49L36 31L53 27Z" fill="#e1ae55"/><path d="M8 6L29 31L53 27Z" fill="#fff0b7"/><path d="M9 8L25 35L20 50Z" fill="#fbda8d"/><path d="M33 35L45 50" stroke="#ffe3a2" fill="none"/>',
    cube:'<g stroke="#d4aeff" stroke-width="1.7"><path d="M9 17L31 5L54 17L31 29Z" fill="#9774db"/><path d="M9 17L31 29V55L9 42Z" fill="#483581"/><path d="M54 17L31 29V55L54 42Z" fill="#231c42"/><path d="M17 18L31 11L46 18L31 25Z" fill="#5e45a9"/><path d="M17 33L21 29L25 37L21 41ZM38 36L47 31M42 34V42" stroke="#d8b5ff" fill="none"/><path d="M47 6H57M52 1V11M4 47H12M8 43V51" stroke="#fff1c4"/></g>',
    rain:'<path d="M13 38C-1 37 2 19 14 19C13 6 35 1 40 14C50 10 55 19 53 24C64 26 61 39 52 39Z" fill="#8fb9ca"/><path d="M8 31Q4 19 18 21C17 5 41 8 39 20Q51 13 50 26Q44 23 37 29Q26 23 22 30Q17 25 8 31Z" fill="#e4ede3" stroke="none"/><path d="M15 43L10 52M28 43L21 57M40 43L36 52M53 43L46 56" stroke="#77d7ed" stroke-width="4"/><path d="M22 18Q25 12 33 14" stroke="#fffdf3" fill="none"/>',
    bounty:'<path d="M12 57L46 16M24 43L11 21M35 30L54 27" stroke="#b48f41" stroke-width="4"/><path d="M15 52Q1 40 7 28Q21 33 15 52M18 51Q25 36 41 43Q34 55 18 51Z" fill="#7cac62"/><g fill="#e7ae4a"><path d="M24 42Q11 32 19 19Q30 27 24 42ZM30 34Q18 21 28 12Q38 22 30 34ZM38 25Q29 13 38 5Q47 15 38 25ZM25 42Q36 28 50 35Q39 46 25 42ZM33 33Q41 20 56 26Q51 36 33 33ZM40 23Q44 8 55 8Q55 21 40 23Z"/></g><path d="M20 24L22 32M28 17L30 24M38 10L38 17M45 18L52 11M39 30L50 27M31 39L42 36" stroke="#fff29d" fill="none"/>',
    inspire:'<path d="M3 32Q18 26 31 37Q43 27 59 32L61 52Q47 48 31 56Q16 48 2 52Z" fill="#b77e43"/><path d="M6 28Q19 27 31 34Q43 25 56 28L58 47Q47 44 31 52Q17 44 4 47Z" fill="#f3deb0"/><path d="M31 35V51M10 36L23 38M10 41L24 44M39 38L52 34M39 42L52 39" stroke="#996738"/><path d="M31 2Q33 16 46 17Q33 19 31 34Q29 20 16 17Q29 15 31 2Z" fill="#ffd75e" stroke="#ffedac"/><path d="M14 9L18 12M46 10L49 6M11 20L16 20M47 19H53" stroke="#facc60"/>',
    peace:'<path d="M19 34Q4 27 3 12Q12 20 23 19Q10 10 12 4Q22 10 31 14Q41 18 39 28Q49 21 52 28L60 30L51 33Q43 52 25 45L5 53L8 42Z" fill="#ffefc8"/><path d="M23 33Q9 25 8 16Q18 24 29 24Q17 17 15 10Q23 19 32 19Q42 29 31 34Z" fill="#d0d5c7" stroke="none"/><path d="M19 39Q32 43 44 36" stroke="#ad9d7b" fill="none"/><circle cx="48" cy="29" r="1.3"/><path d="M56 23L53 42M56 25Q47 16 55 14ZM56 28Q61 17 62 23Z" stroke="#87ad60" fill="#a2c478" stroke-width="2.7"/>',
    meteor:'<path d="M57 5Q51 25 38 43Q26 62 9 48Q-5 30 23 16L19 24L48 7L42 17Z" fill="#df5728"/><path d="M48 18Q34 38 33 42Q25 56 11 44Q4 32 24 25L21 33L38 20L35 28Z" fill="#ffae3e" stroke="none"/><path d="M12 32L22 28L31 34L34 44L25 52L14 51L7 42Z" fill="#6f4540" stroke="#ffdd86"/><path d="M9 41L15 33L22 31L29 37L20 35L16 42Z" fill="#a0745b" stroke="none"/><path d="M32 10L20 16M52 33L44 43M56 18L53 26" stroke="#ffc169"/>'
  };
  function tool(name) {
    return '<svg aria-hidden="true" viewBox="0 0 64 60" fill="#342719" stroke="#382b23" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'+painting[name]+'</svg>';
  }
  function crest(n,size=26) {
    return '<svg class="crest" width="'+size+'" height="'+size+'" viewBox="-11 -12 22 25" aria-hidden="true"><path d="M-9 -9Q0 -11 9 -9L8 1Q8 7 0 11Q-8 7 -8 1Z" fill="'+n.color+'" stroke="#594022" stroke-width="1.45"/><path d="M-8 -8Q0 -10 8 -8L7 1Q7 6 0 10Q-7 6 -7 1Z" fill="none" stroke="#f6ce83" stroke-width="1"/><path d="'+Ink.sigils[n.flag]+'" fill="#fff1be"/></svg>';
  }
  root.Art={icon,sunburst,tool,crest};
})(globalThis);
