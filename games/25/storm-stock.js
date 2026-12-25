/* Signal Yard · Breakwater rescue train and night running lights. */
(() => {
  'use strict';

  // Match the yard stock's rail height, wheelbase and coupling pins.
  const wheel = x => `
    <g transform="translate(${x} 9.3)" stroke-width=".7">
      <circle r="3.9" fill="#1c3536" stroke-width="1.1"/>
      <circle r="2.9" fill="#355552" stroke="#91a59a"/>
      <circle r="1.3" fill="#f6dfad"/>
    </g>`;
  const chassis = (half, axle) => `
    <path d="M${-half-2} 8h${half*2+3}l2.4 5-6 2h${7-half*2}Z" fill="#112735" opacity=".3" stroke="none"/>
    <rect x="${-half-2.85}" y="5" width="${half*2+5.7}" height="3.2" rx="1" fill="#355552"/>
    <rect x="${1-half}" y="4" width="${half*2-2}" height="6" rx="1" fill="#1c3536"/>
    <rect x="-8" y="8" width="16" height="3.8" rx=".9" fill="#355552"/>
    <path d="M-5 10H4" stroke="#86a699" stroke-width=".8"/>
    ${[-axle, axle].map(x => `
      <g transform="translate(${x} 0)">
        ${wheel(-4.1)}${wheel(4.1)}
        <rect x="-4.7" y="8.5" width="9.4" height="1.8" rx=".75" fill="#5c7470" stroke-width=".7"/>
      </g>`).join('')}
    <rect x="${-half}" y="5.5" width="${half*2}" height="2.4" rx=".7" fill="#304e59"/>`;

  const lifebuoy = `
    <circle r="4.65" fill="#25495a" stroke-width=".9"/>
    <circle r="3.15" fill="none" stroke="#fff5d5" stroke-width="2.35"/>
    <path d="M0-4.3v2.3M0 2v2.3M-4.3 0H-2M2 0h2.3" stroke="#e64b23" stroke-width="1.9" stroke-linecap="butt"/>`;

  const engine = `
    <g stroke="#203c40" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
      ${chassis(34.3, 21.5)}
      <path d="M-34 7V-4L-29-11H6L10-14H22L31-6 35 0V6L30 8H-33Z" fill="#ff7622" stroke-width="1.45"/>
      <path d="M-34-4L-29-11H7L3-4Z" fill="#ffae4d"/>
      <path d="M-31-5.7H1M-27-9.6H4" stroke="#ffe0a0" stroke-width=".85"/>
      <ellipse cx="-21" cy="-7.6" rx="5.4" ry="2.4" fill="#355552" stroke-width=".9"/>
      <ellipse cx="-21" cy="-7.6" rx="3.1" ry="1.1" fill="#829c95" stroke="none"/>
      <path d="M-33.3 4H3V7.2H-33.3Z" fill="#cf481e" stroke="none"/>
      <rect x="-31" y="-2.6" width="12.2" height="5.4" rx=".9" fill="#274550" stroke-width=".8"/>
      <path d="M-28.7-1.5l-1 3.2m3.4-3.2-1 3.2m3.4-3.2-1 3.2m3.4-3.2-1 3.2" stroke="#81a59f" stroke-width="1.2"/>
      <path d="M-18 4l4.8-7.3h3.8L-14.2 4ZM-11.7 4l4.8-7.3h3.8L-7.9 4Z" fill="#fff3cd" stroke="none"/>
      <path d="M-32 5.2H19L26 3H34" fill="none" stroke="#ffdf91" stroke-width="1.45"/>

      <path d="M2 4V-7L7-14H22L30-7 32-2 26 4Z" fill="#fff2ce" stroke-width="1.25"/>
      <path d="M20-7L26-11 30-7 33-1 21 3Z" fill="#d55a21"/>
      <path d="M0-7L5-14Q6-15 9-15H21Q25-15 27-11L21-7Z" fill="#fff5d5" stroke-width="1.3"/>
      <path d="M3-8.5H20L24-11.1" stroke="#d7bb8b" fill="none"/>
      <path d="M7-11.6h8" stroke="#25495a" stroke-width="2.3"/>
      <path d="M8.2-12v-3.1q0-2.8 2.8-2.8t2.8 2.8v3.1Z" fill="#38bade"/>
      <path d="M10-14.2v-1.4l1-.6" stroke="#d3ffff" fill="none"/>
      <path d="M17-12h2l3-1.5v3L19-11h-2Z" fill="#ffc85a" stroke-width=".8"/>

      <rect x="4" y="-5.5" width="6" height="5.7" rx=".9" fill="#ffd46a"/>
      <rect x="11.6" y="-5.5" width="7" height="5.7" rx=".9" fill="#ffdf85"/>
      <path d="M21-5.5l5-3.8 3.5 4.1 1.6 3.8L21 .1Z" fill="#ffcf60" stroke-width="1.2"/>
      <path d="M5.2-1.6l2.2-2.6m5.5 2.6 2.3-2.6m7.2 2.4 3.3-4.8" stroke="#fffce1" stroke-width="1.35"/>
      <path d="M4 2h14" stroke="#e5692a" stroke-width="1.6"/>
      <path d="M20 2L30-1.5Q35-2 35 1V6L30 8H20Z" fill="#e85720"/>
      <path d="M21 2L30-1.5Q34-2 35 .6L29 3Z" fill="#ffac46" stroke-width=".85"/>
      <path d="M23 7l2-2.8m3 2.8 2-2.8" stroke="#ffedbc" stroke-width="1.7"/>
      <circle cx="33" cy="1.4" r="2.35" fill="#ffbe45"/>
      <circle cx="33.2" cy="1.2" r="1.4" fill="#fffde1" stroke="none"/>
      <g transform="translate(-1.3 .4) rotate(45)">${lifebuoy}</g>
    </g>`;

  // A launch in a pair of cradles on a low flat wagon.
  const coach = `
    <g stroke="#203c40" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
      ${chassis(26.5, 16.9)}
      <path d="M-27 3l4-6h49l1 6v4.5h-54Z" fill="#e85720" stroke-width="1.3"/>
      <path d="M-27 3l4-6h49l1 6Z" fill="#935135"/>
      <path d="M-24.8 5.2h49.6" stroke="#ffedbc" stroke-width="1.6"/>
      <path d="M-17 3l-2-5h4l2 5ZM10 3l2-5h4l-2 5Z" fill="#ffb448"/>
      <rect x="-26.6" y="3.5" width="2.7" height="3.2" rx=".7" fill="#ff7951" stroke-width=".8"/>
      <path d="M-21-5v-4h5l2 4M13-6v-4l8-1v3" fill="none" stroke="#ffe0a0"/>
      <path d="M-5-11v-7m-2.5 2h5" fill="none" stroke-width="1.35"/>
      <path d="M-5-18l-7 .6 7 2.8Z" fill="#fd6229" stroke-width=".75"/>
      <path d="M-11-5l2-7H6l5 7Z" fill="#fff2ce"/>
      <path d="M-10.5-12l2-2H5l2 2Z" fill="#ff7622"/>
      <path d="M-7.9-10.6h5.3v4h-6ZM-.9-10.6h5.5l2.7 4H-.9Z" fill="#ffd46a" stroke-width=".95"/>
      <path d="M-7.2-7.6l1.5-2M.7-7.6l1.5-2" stroke="#fffce1"/>
      <path d="M-24-6H6Q17-6 25-10L20-2Q17 1.5 11 1.5H-17Q-21 1.5-24-6Z" fill="#ff7622" stroke-width="1.35"/>
      <path d="M-21.7-3H9Q16-3 21.3-5.8L19-2Q16 1 11 1H-17Q-20 1-21.7-3Z" fill="#244e65" stroke="none"/>
      <path d="M-21-2.8H8Q16-2.8 21.5-6" fill="none" stroke="#fff2ce" stroke-width="1.55"/>
      <path d="M-23-5.3H6Q17-5.3 23.6-8.8" fill="none" stroke="#ffbd60" stroke-width=".9"/>
      <g transform="translate(-13.7 -4.1) scale(.8)">${lifebuoy}</g>
    </g>`;

  const beam = `
    <defs>
      <linearGradient id="stock-beam">
        <stop stop-color="#fff5be" stop-opacity=".42"/>
        <stop offset=".38" stop-color="#ffdc87" stop-opacity=".2"/>
        <stop offset="1" stop-color="#ffd378" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="stock-halo">
        <stop stop-color="#fff8d5" stop-opacity=".75"/>
        <stop offset="1" stop-color="#ffca55" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g pointer-events="none" stroke="none">
      <path d="M31-.8L96-13V16L31 3.6Z" fill="url(#stock-beam)"/>
      <ellipse cx="34" cy="1.4" rx="10" ry="7" fill="url(#stock-halo)"/>
    </g>`;

  window.BreakwaterStock = { engine, coach, beam };
})();
