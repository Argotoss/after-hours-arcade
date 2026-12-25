(function wakeArt(){
  'use strict';
  function svg(view, body, cls) {
    return `<svg viewBox="${view}" focusable="false" aria-hidden="true" class="${cls}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  const paths = {
    back: 'M20 12H4m7-7-7 7 7 7',
    next: 'M4 12h16m-7-7 7 7-7 7',
    expand: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
    sound: 'M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5',
    help: 'M9 9a3 3 0 1 1 5 2c-1.6 1-2 1.4-2 3m0 3h.01M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0',
    log: 'M6 4h15v16H6zM3 7h5M3 12h5m-5 5h5m3-9h6m-6 4h4',
    record:'M5 5h14v14H5zM9 8v8m3-6v4m3-6v8',
    globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
    radar:'M12 3a9 9 0 1 0 9 9m-9-5a5 5 0 1 0 5 5m-5 0 9-9',
    rewind:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    arrow:'M4 12h16m-6-6 6 6-6 6',
    check:'M4 12l5 5 11-11',
    sync:'M3 8h17l-4-4M21 16H4l4 4',
    file:'M4 4h6l2 3h9v13H3V4z',
    chat:'M3 4h18v13H10l-5 4v-4H3zm5 6h.01m4 0h.01m4 0h.01',
    mail:'M3 5h18v14H3zM3 6l9 7 9-7',
    lamp:'M7 17h10M9 21h6m-7-7a7 7 0 1 1 8 0',
    eye:'M2 12q10-15 20 0-10 15-20 0m13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z',
    pause:'M8 5v14m8-14v14',
    play:'M6 4v16l14-8z',
    stamp:'M4 18h16m-14 3h12M5 15v-3h4q2-1 0-5a3 3 0 1 1 6 0q-2 4 0 5h4v3z',
    link:'M8 9l-3 3a5 5 0 0 0 7 7l3-3m1-1 3-3a5 5 0 0 0-7-7L9 8m-1 8 8-8',
    save:'M4 3h12l4 4v14H4zM8 3v6h7V3M8 21v-8h8v8'
  };
  function icon(name){
    return svg('0 0 24 24',`<path d="${paths[name]||paths.arrow}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,'symbol');
  }

  const pixelPaths={
    globe:['M5 1h6v1h2v2h2v7h-1v2h-2v2H4v-1H2v-2H1V5h1V3h2V2h1z','M5 2h6v1h2v2h1v6h-2v2H5v-1H3v-2H2V5h2V3h1z','M7 2h4v2h-1v2H7v2h2v2H7v3H5v-3H3V6h2V4h2zm5 5h2v3h-2z','M4 4h2v1H4v2H3V5h1z'],
    home:['M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H3V9H1z','M4 8h8v6H4z','M2 7h2V5h2V3h4v2h2v2h2v1H2zM7 10h3v4H7z','M4 9h2v3H4z'],
    files:['M1 2h6v1h2v1h6v10H1z','M2 3h4v1h2v1h6v2H2z','M2 7h12v6H2z','M2 6h12v1H2zm1 2h1v3H3z'],
    photo:['M1 2h14v12H1z','M2 3h12v8H2z','M2 9h2V7h2V5h2v2h2v2h1V8h3v3H2z','M10 4h2v2h-2zM2 11h12v2H2z'],
    radio:['M1 3h14v10H1z','M2 4h12v8H2z','M3 5h10v4H3zM4 10h8v2H4z','M4 6h2v2H4zm6 0h2v2h-2zM5 11h6v1H5z'],
    map:['M1 3h2V2h2V1h2v1h2v1h2V2h2V1h2v12h-2v1h-2v1H9v-1H7v-1H5v1H3v1H1z','M2 4h2V3h2v9H4v1H2zm8 0h2V3h2v9h-2v1h-2z','M6 3h2v1h2v9H8v-1H6z','M3 7h2v1H3zm3 1h2v1H6zm4-3h2v1h-2v3h-1V6h1z'],
    guest:['M1 2h12v2h2v10H1z','M2 3h10v10H2z','M3 3h2v10H3zM9 8h1V6h1V5h2V3h2v3h-1v1h-1v1h-1v1h-1v1H8v-1h1z','M6 4h4v1H6zm0 2h3v1H6zm0 5h5v1H6z'],
    star:['M7 1h2v3h1v1h5v3h-2v1h-1v1h-1v2h1v3H9v-2H7v1H5v1H3v-3h1v-2H3V9H2V8H1V5h5V4h1z','M7 4h2v2h4v1h-2v2h-1v2h1v2H9v-1H7v1H5v-3H4V8H3V6h4z','M7 7h3v2H7z','M7 5h1v2H6V6h1z'],
    boat:['M1 9h2V5h3V2h4v3h3v4h2v3h-2v2H3v-2H1z','M4 6h8v3H4zM7 3h2v2H7z','M2 10h12v1h-2v2H4v-2H2z','M5 7h2v2H5zm4 0h2v2H9z'],
    moon:['M6 1h4v2H9v4h1v1h1v1h4v3h-2v2h-2v1H5v-1H3v-2H1V5h2V3h2V2h1z','M6 2h2v6h1v1h1v1h4v1h-2v2H5v-1H4v-1H3V5h2V4h1z','M11 2h2v2h2v1h-2v2h-1V5h-2V4h1z','M5 4h1v2H5v3H4V5h1z'],
    lamp:['M6 1h4v2h2v2h2v2h-2v6h1v2H3v-2h1V7H2V5h2V3h2z','M5 7h6v5H5z','M5 4h6v2H5zm1 8h4v2H6z','M6 7h2v4H6z'],
    mail:['M1 3h14v11H1z','M2 4h12v9H2z','M2 5h2v1h2v1h4V6h2V5h2v2h-2v1h-2v1H6V8H4V7H2z','M4 4h8v1H4zm1 1h6v1H5z']
  };
  const fills={globe:['#509ced','#7bda78'],home:['#ffd880','#ef6f64'],files:['#f5ab45','#ffdb71'],photo:['#86daff','#6475bf'],radio:['#c9b0ee','#514183'],map:['#97df9f','#70a9de'],guest:['#f7f0d7','#ec708a'],boat:['#ffeab8','#e65952'],mail:['#ffebc5','#f09d5b']};
  function pixel(name) {
    const palette=['#27315c',...(fills[name]||['#ffd361','#fa9558']),'#fffceb'];
    return svg('0 0 16 16',(pixelPaths[name]||pixelPaths.star).map((d,i)=>`<path fill="${palette[i]}" d="${d}"/>`).join(''),'pix');
  }

  const glyphs={
    A:'01110/11011/11011/11111/11011/11011/11011',B:'11110/11011/11011/11110/11011/11011/11110',
    C:'01111/11000/11000/11000/11000/11000/01111', L:'11000/11000/11000/11000/11000/11000/11111',
    O:'01110/11011/11011/11011/11011/11011/01110',S:'01111/11000/11000/01110/00011/00011/11110',
    T:'111111/011110/001100/001100/001100/001100/001100', U:'11011/11011/11011/11011/11011/11011/01110'
  };
  function logo(){
    let x=2, path='';
    for(const letter of 'LAST BOAT CLUB'){
      if(letter===' '){x+=3;continue}
      const rows=glyphs[letter].split('/');
      rows.forEach((row,y)=>[...row].forEach((v,i)=>{if(v==='1')path+=`M${x+i} ${y+2}h1v1h-1z`}));
      x+=rows[0].length+1;
    }
    return svg(`0 0 ${x+2} 12`,`<path d="${path}" fill="#372454" stroke="#372454" stroke-width="2" transform="translate(0 1)"/><path d="${path}" fill="#372454" stroke="#372454" stroke-width="1.7"/><path d="${path}" fill="#fff3cd"/>`,'wordmark');
  }

  function portrait(who){
    const future=who==='iona', older=who==='older';
    const hair=older?'#d7dcff':future?'#593852':'#55438a', light=older?'#fffbdc':future?'#83515b':'#9d84ed';
    const base=future?'#175565':older?'#3c4168':'#eec7ef',skin=future?'#bf7653':'#ec9878', cheek=future?'#eda66e':'#ffce99';
    const ink='#282248',coat=future?'#f5b657':older?'#b7b9ff':'#fa7184';
    const part=(d,c)=>`<path d="${d}" fill="${c}"/>`;
    return svg('0 0 32 32',[
      part('M0 0h32v32H0z',base),
      part('M2 6h2V4h1v2h2v1H5v2H4V7H2zm23 11h2v-2h1v2h2v1h-2v2h-1v-2h-2z',future?'#55cfd0':'#fff7dd'),
      part('M4 32v-4h3v-2h3v-3H5V12h1V8h2V6h2V4h3V3h8v1h3v2h2v4h1v13h-4v3h3v2h2v4z',ink),
      part('M12 21h9v6h-9z',skin),
      part('M5 32v-3h3v-2h4v-1h2v2h5v-2h3v1h3v2h2v3z',coat),
      part('M10 12h14v8h-2v3h-3v2h-5v-2h-3v-2H9v-3H8v-4h2z',skin),
      part('M11 13h12v7h-2v2h-2v1h-5v-2h-2v-2h-1z',cheek),
      part('M13 15h2v3h-2zm7 0h2v3h-2zm-4 5h3v1h-3z',ink),
      part('M12 18h2v1h-2zm9 0h2v1h-2z',future?'#c96648':'#f29175'),
      part('M6 22V11h1V8h2V6h2V5h3V4h6v1h3v2h2v3h1v12h-2V12h-3v-2h-2v2h-3v1h-5v4H9v5z',hair),
      part('M8 11V9h2V7h3V6h5v1h-4v1h-3v2H9v1zm5 0h2v-1h2V9h1v2z',light),
      future?part('M6 9h1V6h3V4h3V3h8v1h3v2h2v3h3v3H7z',ink)+part('M8 8V6h4V5h3V4h5v1h3v2h2v2H8zm2 2h18v1H10z',coat)+part('M17 6h3v2h-3z','#fffbcf')
        :part('M5 14V9h2V6h2V4h3V3h8v1h3v2h2v3h2v5h1v6h-4v-7h2V9h-2V7h-2V5h-3V4h-6v1h-3v2H8v3H7v3h2v7H5v-1H4v-5z',ink)+part('M5 15h2v4H5zm20-1h2v5h-2zM8 6h2V4h3V3h6v1h3v1H12v1h-2v1H8z','#ff9583'),
      part('M7 30h5v1H7zm14 0h4v1h-4z','#fff5d4')
    ].join(''),'portrait');
  }
  window.WakeArt={icon,pixel,portrait,logo};
})();
