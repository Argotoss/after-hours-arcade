(() => {
  const paths = {
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'm6 6 12 12M6 18 18 6',
    arrow: 'M3 12h17m-7-7 7 7-7 7', right: 'm9 5 7 7-7 7', back: 'm15 5-7 7 7 7',
    check: 'm4 12 5 5L20 6', reset: 'M4 5v6h6M4 11a8 8 0 1 1 1 6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v.2',
    book: 'M3 4Q8 3 12 6q4-3 9-2v15q-5-1-9 2-4-3-9-2ZM12 6v15M6 8l3 1M6 12l3 1m6-4 3-1m-3 5 3-1',
    mute: 'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m-6 0 6-6',
    sound: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    settings: 'M10 2h4l.6 2.5 2.2 1.1 2.5-.9 2.1 3.5-2 1.8v3.8l2 1.9-2.1 3.6-2.5-.9-2.2 1.1L14 22h-4l-.6-2.5-2.2-1.1-2.5.9-2.1-3.6 2-1.9V10l-2-1.8 2.1-3.5 2.5.9 2.2-1.1ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    people: 'M13 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2 20v-1a7.5 5 0 0 1 15 0v1Zm14-15a3.5 3.5 0 0 1 0 7m2 2q4 1 4 6h-2',
    moon: 'M20 15a9.3 9.3 0 0 1-11-12A9.5 9.5 0 1 0 20 15ZM17 2v6m-3-3h6m1 4v3m-1.5-1.5h3',
    time: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    wave: 'M1 9q3-3 6 0t6 0 6 0 4 0M1 14q3-3 6 0t6 0 6 0 4 0',
    warning: 'M12 2 1 21h22ZM12 9v5m0 3v.2',
    down: 'M3 16v5h18v-5M12 3v13m-5-5 5 5 5-5',
    save: 'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8',
    snow: 'M12 1v22M9 4l3 3 3-3M9 20l3-3 3 3M2 6l20 12m-16-12 1 3-4 1m18 4-4 1 1 4M2 18 22 6m-4 0-1 3 4 1M3 14l4 1-1 4',
    fog: 'M4 6h11a2 2 0 1 0-2-2M1 10h19M4 14h13a3 3 0 1 1-3 3M2 18h8',
    storm: 'M7 15H5a4 4 0 0 1 0-8 7 7 0 0 1 13 0 4 4 0 0 1 0 8h-2m-4-4-4 7h5l-1 5 5-8h-5l1-4Z',
    sun: 'M17.5 12a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4m11.2 11.2L20 20M4 20l2.4-2.4M17.6 6.4 20 4'
  };
  const full = {
    food: '<path fill="#a76b43" d="M4 19Q2 12 17 6Q30 0 35 12t-8 21L11 37Q0 37 4 19Z"/><path fill="#e1a34f" d="M3 25Q0 15 14 7 29-1 35 12 24 8 18 20 5 34 3 25Z"/><path stroke="#fff1ba" stroke-width="3" d="M8 12q5-2 9 2m-3-7q6-1 9 3m-1-6q5-1 8 3"/><path fill="#eecb89" d="M16 24Q21 9 31 12 41 16 32 28 20 40 14 34 10 31 16 24Z"/><path d="M19 27l1 1m7-10 1 1m-3 8v1m-7 3h2" opacity=".7"/>',
    wood: '<path fill="#af613b" d="M3 17 18 6l8 3 8-2 4 15-14 14-19-3Z"/><path fill="#c77c48" d="M4 18 23 4l8 3-15 17zm11 8 17-17 5 8-14 16Z"/><g fill="#eeb578"><ellipse cx="9" cy="27" rx="6.6" ry="7.5"/><ellipse cx="22" cy="29" rx="7" ry="8"/><ellipse cx="15" cy="16" rx="7.2" ry="8"/></g><path fill="none" opacity=".65" d="M19 17q-1-6-5-5t0 8q3 0 2-4M7 25q-3 5 2 6t1-6m12 6q-5-5 0-6t1 8m2-18 7-6m-4 12 7-6M21 7l4-2"/>',
    oil: '<path fill="#b9c9bd" d="M15 5h10v9l6 6 3 14q-1 5-14 5T6 34l3-14 6-6Z"/><path fill="#e39a37" d="M10 22q6 2 12 0t8 0l2 11q-2 3-12 3T8 33Z"/><path fill="#fac76a" d="M13 3h14v6H13Zm1 10v-3h12v3Z"/><path stroke="#fff4ca" stroke-width="2.6" d="m14 19 2-2m-3 8-1 5"/><path fill="#8e562b" d="M25 25q7 8-1 8t1-8Z"/>',
    hope: '<path fill="#c64c39" stroke="#f6c797" d="M20 36 5 21C-5 9 11-2 20 10 30-2 44 10 35 21Z"/><path fill="#ea7855" stroke="none" d="M19 31 6 19C0 10 12 2 19 13q7-10 14-4L23 24Z"/><path fill="none" stroke="#ffce9d" stroke-width="2.4" d="M8 16q-1-5 5-6"/>'
  };
  window.icon = (id, cls = '') => '<svg aria-hidden="true" focusable="false" class="ico '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[id]||'')+'"/></svg>';
  window.stockArt = id => '<svg aria-hidden="true" class="stock-art" viewBox="0 0 40 40" stroke="#492f27" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+full[id]+'</svg>';
  window.envelope = '<svg aria-hidden="true" class="envelope" viewBox="0 0 90 72" stroke="#866240" stroke-width="1.3" stroke-linejoin="round"><g transform="rotate(-10 45 37)"><path fill="#8e6344" opacity=".2" d="M4 14h81v52H4Z"/><path fill="#efcf92" d="M4 10h81v52H4Z"/><path fill="#f3d9aa" d="m5 61 39-33 40 33Z"/><path fill="#fff0c8" d="m4 10 37 33q4 3 7 0l37-33Z"/><path stroke="#b8996a" stroke-dasharray="3 2" d="M8 12l37 32 36-32" fill="none"/><path stroke="#863524" fill="#aa3927" d="M33 35q2-9 11-9l7 1 6 6-1 9-6 7-9-1-7-4Z"/><circle cx="45" cy="37" r="8" fill="#c95338" stroke="#8f3022"/><path stroke="#ffbf83" fill="none" d="M45 31v11m-5-6q0 8 10 0m-8-2h6"/></g></svg>';
})();
