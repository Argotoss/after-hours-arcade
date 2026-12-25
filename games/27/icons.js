(() => {
  'use strict';
  const lines = {
    city: '<path d="M2 21h20M3 21V10l5 3V7l4-5 4 5v6l5-3v11M8 13v8m8-8v8m-6 0v-4h4v4"/><circle cx="12" cy="10" r="2"/>',
    ledger: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h3m-3 5h3m-3 5h3m6-10h5m-5 4h3"/>',
    sandbox: '<path d="M3 9l9-5 9 5v9l-9 4-9-4zM3 9l9 5 9-5m-9 5v8M7.5 6.5l9 5M17 3v3m-1.5-1.5h3"/>',
    book: '<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 8l4 1m6 0 4-1"/>',
    muted: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
    sound: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
    settings: '<path d="m10 2-.7 2.4-2 .9-2.2-1.2-2 2.8 1.5 2.3-.6 2-2 1.3.8 3.2 2.5.3 1.4 1.8-.2 2.6 3.2 1.3L12 20l2.2 1.7 3.2-1.3-.2-2.6 1.5-1.8 2.5-.3.8-3.2-2.1-1.3-.5-2 1.5-2.3-2-2.8-2.2 1.2-2.1-.9L14 2z"/><circle cx="12" cy="12" r="3.6"/>',
    play: '<path fill="currentColor" d="M6 4v16l14-8z"/>',
    pause: '<g fill="currentColor"><rect x="5" y="4" width="4" height="16" rx=".8"/><rect x="15" y="4" width="4" height="16" rx=".8"/></g>',
    step: '<path d="M5 5v14l11-7z" fill="currentColor"/><path stroke-width="2.8" d="M19 5v14"/>',
    undo: '<path d="M8 5 3 10l5 5M3 10h11q7 0 7 6v3"/>',
    redo: '<path d="m16 5 5 5-5 5m5-5H10q-7 0-7 6v3"/>',
    rewind: '<path d="M4 5v14m16-13v12l-8-6zM12 6v12l-8-6z"/>',
    rotate: '<path d="M20 5v6h-6m6 0a8.3 8.3 0 1 0-1.7 6"/>',
    erase: '<path d="m3 13 9-10q1-1 2 0l7 6q1 1 0 2l-9 10H8l-5-5q-1-1 0-3Zm5-5 9 8m-6 5h11"/>',
    recipe: '<path d="M6 4h13v13H6q-4 0-3 4V7q0-3 3-3Zm-3 16q.3 2 3 2h13M8 9h6m-6 4h8m3 4v5"/>',
    reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 .8 6"/>',
    close: '<path d="m5 5 14 14m0-14L5 19"/>',
    hint: '<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm0 3h6m-5 2h4M9 8q0-2 3-3"/>',
    star: '<path d="m12 2 3 6.4 7 1-5.2 5 1.3 7-6.1-3.5-6.1 3.5 1.3-7L2 9.4l7-1z" fill="currentColor"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    check: '<path stroke-width="2.8" d="M4 13l5 5L20 6"/>',
    arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    drop: '<path d="M4 14q0-4 8-12 8 8 8 12a8 8 0 1 1-16 0Z"/>',
    clear: '<path d="M3 6h18M5 6l1 15h12l1-15m-10 0V3h6v3M10 10v7m4-7v7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 7-4 6 0-.2 2-3 2-3 5m0 3h.01"/>'
  };
  window.icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (lines[name] || '') + '</svg>';
  for (const el of document.querySelectorAll('[data-icon]')) el.outerHTML = window.icon(el.dataset.icon);
})();
