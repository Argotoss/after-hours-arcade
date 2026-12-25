(() => {
  const paths={
    graph:'M6 9a3 3 0 1 0 0 .1M19 5a3 3 0 1 0 0 .1M21 18a3 3 0 1 0 0 .1M6 8l7-2M6 11l9 6',
    fork:'M6 8a3 3 0 1 1 .1 0M18 8a3 3 0 1 1 .1 0M6 22a3 3 0 1 1 .1 0M6 8v8M18 8c0 6-12 3-12 8',
    trophy:'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 2v6m-5 1h10',
    check:'M5 18a5 5 0 0 1-1-9 7 7 0 0 1 14 0 4.5 4.5 0 0 1 1 9m-11-3 3 3 5-6',
    help:'M22 12a10 10 0 1 1 0-.1M9 9a3 3 0 1 1 4 2.7Q12 12 12 14m0 3h.01',
    gear:'M10 2h4l.7 2.4 2.2 1.3 2.5-.6 2 3.5-1.8 2v2.8l1.8 2-2 3.5-2.5-.6-2.2 1.3L14 22h-4l-.7-2.4-2.2-1.3-2.5.6-2-3.5 1.8-2v-2.8l-1.8-2 2-3.5 2.5.6 2.2-1.3zM15.5 12a3.5 3.5 0 1 1 0-.1',
    step:'M5 5l10 7-10 7zM19 5v14',play:'M6 4l13 8-13 8z',pause:'M7 5h2v14H7zM15 5h2v14h-2z',
    minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
    dice:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4M7.5 7.5h.3m8.4 0h.3m-4.6 4.5h.3m-4.7 4.5h.3m8.4 0h.3',
    send:'M21 3 3 10l8 3 3 8zM11 13 21 3',pulse:'M2 12h5l3-9 4 18 3-9h5',down:'m6 9 6 6 6-6',
    echo:'m16 2 4 4-4 4M20 6H8q-5 0-5 6m5 10-4-4 4-4m-4 4h12q5 0 5-6',
    remix:'M3 6h2c6 0 7 12 13 12h3m-4-4 4 4-4 4M3 18h2q3 0 5-4m4-6q1-2 4-2h3m-4-4 4 4-4 4',
    misquote:'M4 5h6v7q0 6-6 7l3-7H4zM14 5h6v7q0 6-6 7l3-7h-3z',
    belief:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
    heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z',
    chat:'M21 11a9 9 0 0 1-13 8l-5 2 1-6a9 9 0 1 1 17-4z',
    focus:'M2 12h4m12 0h4M12 2v4m0 12v4M20 12a8 8 0 1 1 0-.1M14 12a2 2 0 1 1 0-.1',
    crown:'M3 6l5 4 4-7 4 7 5-4-2 12H5zM6 21h12',
    close:'M5 5l14 14m0-14L5 19',tick:'m4 12 5 5L20 6',eye:'M2 12Q12-4 22 12 12 28 2 12zM15 12a3 3 0 1 1 0-.1',
    redo:'M4 5v6h6M4 11a8 8 0 1 1 2 7',back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',seed:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z'
  };
  globalThis.icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['crown','pause','play'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='dice'?2.3:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
})();
