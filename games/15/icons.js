'use strict';
function icon(name,size=19){
 const paths={
  ball:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="m12 7 5 4-2 5H9l-2-5z"/><path d="M12 7V3M7 11 3 9m14 2 4-2M9 16l-3 4m9-4 3 4"/>',
  photo:'<path d="M4 6h4l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/><path d="M17 9h2"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 3.8q0-2 2-1l13 8.3q1.4 1 0 2L8 21.3q-2 1-2-1z"/>',
  shirt:'<path d="M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3c0 5-8 5-8 0Z"/>',
  coin:'<ellipse cx="9.5" cy="6" rx="7.5" ry="3"/><path d="M2 6v11c0 3 7 4 11 3M2 11c0 2 5 3 8 3M17 6v4"/><circle cx="16" cy="16" r="6"/>',
  fans:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6"/>',
  heart:'<path d="M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6z"/><path d="m5 12 4 0 2-3 2 6 2-3h4"/>',
  home:'<path d="m2 11 10-9 10 9M5 10v11h5v-6h4v6h5V10"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.1"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  silent:'<path d="M3 9h4l5-5v16l-5-5H3zM17 10l5 5m-5 0 5-5"/>',
  settings:'<circle cx="12" cy="12" r="3.3"/><path d="m10 2h4l.7 2.5 2 .9 2.4-1 2 3.3-1.6 2 .2 2 .1 1.8 1.6 2.2-2 3.6-2.7-.7-2 1-.7 2.4h-4l-.7-2.4-2-1-2.7.7-2-3.6 1.6-2.2.1-1.8.2-2-1.6-2 2-3.3 2.4 1 2-.9z"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  rain:'<path d="M5 14a5 5 0 1 1 1-10 7 7 0 0 1 12 3 4 4 0 1 1 1 8M9 13l-2 6m6-4-2 6m6-8-2 6"/>',
  stand:'<path d="M2 17h20v4H2zM4 17v-5h16v5M6 12V8h12v4M2 3h20v4H2z"/>',
  wand:'<path d="m3 20 1 1 14-14-2-2L2 19zM7 3v6M4 6h6m8 7v7m-3-4h6"/>',
  trophy:'<path d="M6 3h12v5c0 9-12 9-12 0V3zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v4m-5 1h10"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
 };
 return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}
