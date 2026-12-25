'use strict';
window.Icons=(()=>{
  const glyphs={
    expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5M15 3h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5M15 21h5a1 1 0 0 0 1-1v-5"/>',
    prev:'<path d="M6 5v14M19 5 9 12l10 7Z"/>',
    next:'<path d="M18 5v14M5 5l10 7-10 7Z"/>',
    sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    play:'<path fill="currentColor" stroke="none" d="M6.5 4c0-1.6 1.4-2.2 2.8-1.4l12 7.7q2.3 1.6 0 3.3l-12 7.7c-1.4.9-2.8.2-2.8-1.4Z"/>',
    pause:'<rect x="5" y="3" width="5" height="18" rx="1.5" stroke="none" fill="currentColor"/><rect x="14" y="3" width="5" height="18" rx="1.5" stroke="none" fill="currentColor"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    undo:'<path d="M4 10h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)"/><path d="m9 2-5 5 5 5"/>',
    redo:'<path d="M20 7H10a6 6 0 0 0 0 12h2M15 2l5 5-5 5"/>',
    landscape:'<path d="M2 19h20M2 17l6-9 4.4 6 2.9-3.6L22 17M11 16l2-2.5"/><circle cx="16.5" cy="5.8" r="2.1"/>',
    folder:'<path d="M2 8V5a1.8 1.8 0 0 1 1.8-1.8h5L11.5 6H20c1.2 0 2 .8 2 2v10c0 1.3-.7 2-2 2H4c-1.3 0-2-.7-2-2V8zm0 1.5h20"/>',
    download:'<path d="M12 2.5v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
    help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 0 1 6 0c0 2.5-3 2.7-3 4.7"/><path d="M12 17h0" stroke-width="2.6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
    tempo:'<path d="m3 20 5-17h6l6 17H3Zm0-4h16m-8 0L20 4M9 7h3m-3 3h3"/><path d="m17.5 5.2 2.5 2" stroke-width="2.6"/>',
    notes:'<path d="M9 17V6l12-3v11M9 9l12-3"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="18" cy="14.5" rx="3" ry="2.5"/>',
    mixer:'<path d="M4 3v3m0 5v10M12 3v10m0 5v3M20 3v5m0 5v8"/><circle cx="4" cy="8.5" r="2.35"/><circle cx="12" cy="15.5" r="2.35"/><circle cx="20" cy="10.5" r="2.35"/>',
    lantern:'<path d="M12 1v3m-5 0h10m-9 15h8M7 4C1 7 1 16 8 19m9-15c6 3 6 12-1 15M10 4q-5 8 0 15m4-15q5 8 0 15m-2 0v4M3 11h18"/>',
    weather:'<path d="M14.2 3.4a7 7 0 0 0 6 9.1A7.4 7.4 0 0 1 15 16M5 20h9a3.1 3.1 0 0 0 0-6.2 4.6 4.6 0 0 0-8.8-.5C.6 13 .6 20 5 20ZM14 3.4a7 7 0 0 0-7 5"/><path d="M19.5 3.2v4.6M17.2 5.5h4.6M4 6h0"/>',
    Clear:'<path d="M14.5 2.5A9.5 9.5 0 1 0 21.5 15a9.5 9.5 0 0 1-7-12.5ZM20 3v5m-2.5-2.5h5"/>',
    Breeze:'<path d="M2 8h13a3 3 0 1 0-3-3M4 12h15a2.5 2.5 0 1 0 0-5M2 16h10a3 3 0 1 1-3 3"/>',
    Rain:'<path d="M5 15a4.25 4.25 0 1 1 1.2-8.3 6 6 0 0 1 11.6 1.2A3.6 3.6 0 1 1 18 15ZM8 18l-1 2m6-2-2 4m7-4-1 2"/>',
    reset:'<path d="M5 8a8.6 8.6 0 1 1-.2 8M4 3v6h6"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    upload:'<path d="M12 16V3l-5 5m5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
    save:'<path d="M4 3h12l5 5v13H3V3Zm3 0v7h9V3M7 21v-7h10v7"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 5v5m4-5v5"/>',
    speaker:'<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    wave:'<path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4"/>',
    file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6"/>',
    right:'<path d="M4 12h16l-6-6m6 6-6 6"/>',
    invert:'<path d="M12 3v18m-5-5 5 5 5-5M7 8l5-5 5 5"/>',
    left:'<path d="M20 12H4l6-6m-6 6 6 6"/>'
  };
  const art={
    firefly:`<defs><radialGradient id="halo"><stop stop-color="#fff5a2" stop-opacity=".85"/><stop offset="1" stop-color="#edb638" stop-opacity="0"/></radialGradient></defs>
      <circle cx="26" cy="28" r="23" fill="url(#halo)"/>
      <g transform="rotate(32 28 24)">
      <path d="M26 14Q20 5 16 11m14 4q6-10 10-4" fill="none" stroke="#dc9850" stroke-width="1.6"/>
      <path d="M25 21C9 1 0 12 7 19q5 5 18 4C6 22 7 39 15 35q4-1 10-12M31 21C45 3 55 10 50 18q-4 5-19 5c20-1 17 15 11 12q-6-2-11-12" fill="#ecf1ce" stroke="#fff9cd" stroke-width="1.2"/>
      <ellipse cx="28" cy="29" rx="5.8" ry="10" fill="#ffe456" stroke="#ffe890" stroke-width="1.5"/>
      <path d="M22 28h12m-12-5h12" stroke="#b36126" stroke-width="2"/>
      <ellipse cx="28" cy="18" rx="5.5" ry="5.8" fill="#6a4125"/>
      <ellipse cx="28" cy="33" rx="3.5" ry="4" fill="#fffdd5"/>
      <circle cx="30" cy="16" r="1.6" fill="#fff7c0"/></g>
      <path d="M10 28q0 7 5 7-5 0-5 6 0-6-4-6 4 0 4-7M47 24l1 4 4 1-4 1-1 4-1-4-4-1 4-1" fill="#fff199"/>`,
    flower:`<path d="M28 42Q28 29 24 20" fill="none" stroke="#7abc83" stroke-width="3"/>
      <path d="M27 42C12 42 13 34 8 30c12 0 18 4 19 12m1-3c11 1 15-6 19-11-13-1-16 5-19 11" fill="#75c695"/>
      <path d="M28 40Q19 35 14 33m15 5q8-6 13-7" stroke="#326e69" fill="none"/>
      <g transform="translate(26 18) rotate(-14)">
      ${Array.from({length:7},(_,i)=>'<ellipse rx="6.9" ry="9.6" cy="-7.1" transform="rotate('+i*51.4+')" fill="'+['#ff939c','#f87588','#fa6281','#e9577f','#ef7089','#fb92a5','#ffabba'][i]+'" stroke="#fea597" stroke-width=".7"/>').join('')}
      <circle r="7" fill="#ce4767"/><circle r="5.9" fill="#ffc15f"/><circle cy="-1" r="3.8" fill="#ffe189"/></g>
      <path d="m46 4 1 4 4 1-4 1-1 4-1-4-4-1 4-1" fill="#ffe49e"/>`,
    glass:`<path d="M6 30 9 17l11-6 4 22-11 5ZM35 37l-4-9 8-11 10 6-6 14Z" fill="#3989be" stroke="#93dffc" stroke-width="1.3"/>
      <path d="m9 18 7 5-3 14m3-14 3-10m23 24-2-10 8-4m-9-5 1 9" stroke="#a9eeff" fill="none"/>
      <path d="M16 14 26 2l11 12-3 24-9 4-8-4Z" fill="#63c7ec" stroke="#bbfaff" stroke-width="1.7"/>
      <path d="m26 3-2 15-7-4Zm-2 15 1 23-8-4 7-19" fill="#d0f9fc"/>
      <path d="m24 18 12-4-3 23-8 4Z" fill="#448ccd"/>
      <path d="m26 3-2 15 12-4m-12 4 1 23M17 14l7 4" stroke="#dbfcff" fill="none"/>
      <path d="M41 3q0 8 6 8-6 0-6 6 0-6-5-6 5 0 5-8M11 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1" fill="#f3ffff"/>`,
    train:`<path d="M5 29V11h19v18h18v5H5" fill="#bd5450" stroke="#f59a63"/>
      <rect x="17" y="18" width="27" height="14" rx="5" fill="#638e97" stroke="#f9bb70"/><path d="M21 19h18v6H21" fill="#365674"/>
      <path d="M5 7h17q5 0 5 5H1q0-5 4-5M7 26h12v8H7" fill="#ea6952" stroke="#fcac6b"/>
      <path d="M34 10h6v9h-6zM32 7h10v4H32z" fill="#fa9a55"/>
      <path d="M9 14h9v8H9z" fill="#ffdf92"/><path d="M14 14v8" stroke="#9e5533"/>
      <path d="M3 32h42l7 6H3Z" fill="#ed7452" stroke="#febf72"/>
      <circle cx="44" cy="24" r="4" fill="#fff1a3"/>
      <g stroke="#ffce87" stroke-width="2" fill="#344561"><circle cx="12" cy="35" r="6"/><circle cx="27" cy="35" r="6"/><circle cx="40" cy="36" r="4"/></g>
      <path d="M12 35h15" stroke="#ffe699" stroke-width="2.5"/>
      <path d="M37 5Q35 1 30 3Q27 0 24 4" stroke="#ccbdb8" fill="none" stroke-width="3" stroke-linecap="round"/>`,
    hill:`<path d="M5 24 13 9l9 15h-4l6 8H5l4-8Zm30 2L41 6l8 20h-3l5 6H30z" fill="#258279"/>
      <path d="M4 30Q17 5 32 19L52 33 4 39Z" fill="#9ad391"/>
      <path d="M3 35Q21 20 28 25L50 37Q27 44 3 36Z" fill="#54a788"/>
      <path d="M9 38Q38 9 53 31 43 46 9 38" fill="#439e89"/>
      <path d="M12 38Q35 19 50 28Q33 26 25 40" fill="#79c48f"/>
      <path d="M18 37q12-9 24-11-10 5-15 14" fill="#ebcf81"/>
      <circle cx="29" cy="9" r="5" fill="#ffe294"/>`,
    erase:`<g transform="rotate(39 28 22)"><rect x="17" y="3" width="21" height="37" rx="4" fill="#c6bfd0" stroke="#f2ddee" stroke-width="1.5"/><path d="M17 26V7q0-4 4-4h13q4 0 4 4v19Z" fill="#957ea3" stroke="#dec4de"/><path d="M21 22V9q0-2 3-2h10" stroke="#c3a6cd" stroke-width="2.6" fill="none"/><path d="M17 25h21v4H17" fill="#eddfef"/></g><path d="M35 37h15m-12-4h4" stroke="#cfbedb" stroke-width="2" stroke-linecap="round"/>`
  };
  const icon=id=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[id]+'</svg>';
  const picture=id=>'<svg class="art '+id+'" viewBox="0 0 56 46" aria-hidden="true">'+art[id]+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
  return {icon,picture};
})();
