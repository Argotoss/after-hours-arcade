/* Hand-cut marks for the ship's papers, the brass instrument panel and the chart. */
(() => {
  'use strict';
  const lines={
    sail:'M12 2v15M12 3l6 1-6 2M10 6 3 16l7-1zM14 8l6 7h-6zM2 18q10 3 20-1l-4 5H6z',
    shop:'M4 10v11h16V10M2 6l3-4h14l3 4v2a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0zM2 6h20M9 21v-8h6v8',
    house:'M2 9h20L12 2zM5 12v7m5-7v7m4-7v7m5-7v7M2 22h20M3 19h18M11.5 6h1',
    book:'M4 19V5q0-3 3-3h13v16H7q-3 0-3 2t3 2h13M8 3v15M11 7h6m-6 3h4',
    box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5v4',
    hull:'M2 11l10-4 10 4-4 8M6 19l-4-8M6 9V5h12v4M10 5V2h4v3M12 7v10M2 21q2-3 5-1t5 0 5 0 5 0',
    eye:'M2 12q10-15 20 0-10 15-20 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 4V2m-7 4L3 4m16 2 2-2',
    seal:'m8 14-4 8 5-1 2-5m5-2 4 8-5-1-2-5M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
    coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l2 4 3 2-3 2-2 4-2-4-3-2 3-2z',
    anchor:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 8v14M6 11h12M2 14q2 6 10 8 8-2 10-8M2 19v-5l4 2m12 0 4-2v5',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8.8 9a3.3 3.3 0 1 1 5 2.8Q12 13 12 14m0 3v.4',
    settings:'M9.8 2h4.4l.7 2.6 2.1 1 2.4-1.1 2.2 3.9-2 2V13l2 2-2.2 4-2.6-.9-2 1.1-.6 2.8H10l-1-2.8-2-1.1-2.5.9-2.2-4 2-2v-2.6l-2-2 2.2-3.9 2.5 1 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M5 5l14 14m0-14L5 19',arrow:'M3 12h18m-7-7 7 7-7 7',
    down:'M5 9l7 7 7-7',right:'M9 5l7 7-7 7',check:'M4 12l5 5L20 6',back:'M21 12H3m7-7-7 7 7 7',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    wind:'M2 8h12q4 0 4-3a3 3 0 0 0-6-1M2 12h17a3 3 0 1 1-2 5M2 16h6a3 3 0 1 1-3 4',
    storm:'M8 15H6a4 4 0 0 1 0-8A6 6 0 0 1 18 7a4 4 0 0 1 0 8h-2M13 10l-4 7h4l-2 5 6-9h-5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
    hour:'M5 2h14M5 22h14M7 2v5l5 5-5 5v5M17 2v5l-5 5 5 5v5M8 7h8m-8 12h8',
    compass:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M16.5 7.5 14 14l-6.5 2.5L10 10zM10 10l4 4',
    hammer:'M4 7l5-5 5 2 7 7-4 4-6-6-2 1-3-4zM13 11 5 21q-3 2-3-2l9-10',
    mail:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-8m6 0 7 8',
    flag:'M5 22V2m0 2q4-3 8-1t7-1v11q-3 3-7 1t-8 1',
    star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
    save:'M3 3h14l4 4v14H3zM7 3v7h9V3M7 21v-7h10v7',
    reset:'M4 9a9 9 0 1 1 0 7M4 3v6h6',
    map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
    target:'M5 3H3v4m16-4h2v4M3 17v4h4m10 0h4v-4M7 12h10M12 7v10',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
    scales:'M3 6h18M12 2v20M7 22h10M5 6l-4 9h8zm14 0-4 9h8zM1 15q4 6 8 0m6 0q4 6 8 0'
  };
  function icon(id,n=19){
    return '<svg class="icon" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(lines[id]||lines.star)+'"/></svg>';
  }
  const tokens={
    coin:'<g stroke="#784519" stroke-linejoin="round"><path fill="#d78a29" d="M3 22v9c1 6 28 6 29 0v-9"/><path d="M4 26q14 6 27 0M4 29q14 6 27 0" fill="none"/><ellipse fill="#f3bd51" cx="17.5" cy="22" rx="14.5" ry="5"/><path d="M10 8v9c1 6 26 6 27 0V8" fill="#e3962e"/><path d="M11 12q13 6 25 0M11 15q13 6 25 0" fill="none"/><ellipse fill="#ffda74" cx="23.5" cy="8" rx="13.5" ry="5"/><ellipse fill="none" cx="23.5" cy="8" rx="9" ry="3" stroke="#ce872b"/><circle cx="27" cy="26" r="11.5" fill="#dc8821"/><circle cx="28" cy="25" r="10.6" fill="#ffda73"/><circle cx="28" cy="25" r="8" fill="#ecac34"/><path d="M28 18l2 5 4 2-4 2-2 5-2-5-4-2 4-2z" fill="#fff2a1" stroke="#b16718"/></g>',
    seal:'<path d="M12 22 5 38l8-3 4 5 5-15 6 15 3-6 7 2-9-16" fill="#ac4935" stroke="#542f25"/><path d="M13 24 9 34m19-8 4 6" stroke="#ed9e63"/><path d="M21 1l4 2 5 1 2 4 4 4-1 5 1 5-4 3-3 5-5 1-4 2-5-2-5-1-2-5-4-3 1-5-1-5 4-3 3-5 5-1z" fill="#e5b354" stroke="#724427"/><circle cx="20" cy="17" r="12" fill="#b3472d" stroke="#ffe19b"/><circle cx="20" cy="17" r="9" fill="#933629" stroke="#e5a464"/><path d="M20 7l2 7 6-1-4 4 4 4-6-1-2 7-2-7-6 1 4-4-4-4 6 1z" fill="#ffdf92"/>',
    eye:'<g transform="rotate(-34 20 20)" stroke="#654420" stroke-linejoin="round"><path d="M2 16h15v8H2z" fill="#d99c44"/><path d="M8 14h16v12H8z" fill="#317373"/><path d="M16 12h18v16H16z" fill="#d1923a"/><path d="M16 13h18v5H16z" fill="#ffe090" stroke="none"/><path d="M16 24h18v3H16z" fill="#94602b" stroke="none"/><path d="M1 15h4v10H1zm7-2h3v14H8zm7-2h3v18h-3zm16-2h5v22h-5z" fill="#f5c46b"/><ellipse cx="36" cy="20" rx="4" ry="11" fill="#8fb9b1"/><ellipse cx="36" cy="20" rx="2.6" ry="8" fill="#2b5b69"/><path stroke="#bfead5" d="M36 14v4M12 16h3"/></g>',
    hour:'<path d="M10 5q0 11 9 15-9 6-9 15h20q0-10-9-15 9-5 9-15z" fill="#90b5ad" stroke="#75411d"/><path d="M12 11h16l-8 8zM11 34l9-9 9 9z" fill="#ffe79b"/><path stroke="#bb7e35" stroke-width="2" d="M7 5v30M33 5v30M20 17v12"/><path stroke="#78461e" fill="#f8c56d" d="M4 2h32v4H4zM4 34h32v4H4z"/>'
  };
  const token=(id,n=36)=>'<svg aria-hidden="true" class="token" width="'+n+'" height="'+n+'" viewBox="0 0 42 42">'+tokens[id]+'</svg>';
  const storm='<svg viewBox="0 0 108 80" fill="none" aria-hidden="true"><g stroke="#193f49" stroke-linejoin="round"><path stroke-width="1.8" d="M9 39q-1-10 11-12-1-13 13-13 9-18 29-8 9 4 9 12 13-4 17 10 14-1 13 10-2 12-21 8H23Q7 48 9 39Z" fill="#45606a"/><path fill="#71878a" d="M10 38q3-11 11-9 2-10 12-10 8-20 27-12l5 5Q43 8 44 26q-9-5-12 5-13-3-22 7Z"/><path d="M24 24q1-8 10-7Q45-3 63 10M13 34q1-3 8-3" stroke="#c1ccbc" stroke-width="2"/><path stroke="#213f4b" stroke-width="2" d="M25 42q15-9 27 1 13-8 22-4t20 0M41 32q7-8 15-1 13-12 24 1"/><path stroke-linecap="round" d="m18 50-7 10m18-10L17 68m19-17-5 7m11-8L28 72m42-22L58 70m21-20-7 10m18-10L78 69m18-18-6 8M8 71h14m14 4h14m19-1h23"/><path stroke-width="1.5" fill="#ffe099" d="M55 32 38 58h12l-9 20 26-30H55l11-16Z"/></g></svg>';
  window.Ink={icon,token,storm};
})();
