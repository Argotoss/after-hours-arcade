/* Salt & Silk · Pirate insurance marks for the ship's papers. */
(() => {
  'use strict';

  const raider = `
    <g stroke="#432e24" stroke-width="1.5">
      <path d="M28 2v36M12 5l33 27" stroke-width="2.2"/>
      <path d="M28 4l16 31M13 7 6 35" stroke-width=".9"/>
      <path fill="#ad402b" d="M28 3c6-3 10 3 19 0l-6 4 4 2c-7 2-11-3-17 1Z"/>
      <path stroke="#f59b5c" stroke-width=".9" d="M30 4.5q3-.8 8 1"/>
      <path fill="#192d36" d="M14 7Q16 19 7 33q14-5 35-3Z"/>
      <path stroke="none" fill="#344952" d="M15 10q1 10-5 20l5-1q4-8 0-19M18 13q10 9 11 15l9 .5Z"/>
      <path stroke="#849084" stroke-width=".85" d="M15 14q0 7-4 14m16-9 10 8m-7-3 2 3m-6-4 2 4M9 32q12-4 27-3"/>
      <path stroke="#f7dfaa" stroke-width="1.4" d="m15 26 9 2m-9 .5 9-3"/>
      <path fill="#ffeac1" stroke="none" d="M17 23c-3-1-2-6 2.5-6s5.5 5 2.5 6l-.6 1.7h-3.8Z"/>
      <path stroke="#192d36" stroke-width="1.9" d="m17.7 20.7.4.3m3.3-.3-.4.3"/>
      <path fill="#653422" d="M4 33q17 6 44-2l-9 11-27 1Z"/>
      <path stroke="#edb45b" stroke-width="1.7" d="M7 35q17 5 37-1"/>
      <path stroke="#301f1d" stroke-width="2" d="M14 39h1m5 .4h1m5-.1h1m5-.6h1m5-1h1"/>
    </g>
    <path fill="#47837e" stroke="#1b4750" stroke-width="1.3" d="M2 42q5 1 9-2 5 5 11 1 6 4 12-1 6 4 12-1l4 1q-4 6-10 5-7 4-13 0-7 4-13 0-7 2-12-3Z"/>
    <path stroke="#fff1c8" stroke-width="1.25" d="M8 42.6l3-1q5 4 11 1 6 4 12-1 5 4 12-1"/>
    <path stroke="#22515a" stroke-width="1.35" d="M10 48h4m4 0q5 2 10 0 5 2 9 0m4-1h3"/>`;

  const underwriter = `
    <circle cx="26" cy="26" r="23.5" fill="#ba7733" stroke="#603b21" stroke-width="1.6"/>
    <circle cx="26" cy="25.5" r="22.2" fill="#efbc60" stroke="#ffebaa"/>
    <circle cx="26" cy="26" r="20.7" stroke="#925423" stroke-width="2.6" stroke-dasharray="1 3.06" stroke-linecap="butt"/>
    <circle cx="26" cy="26" r="18.7" fill="#123f40" stroke="#6b4021" stroke-width="1.3"/>
    <circle cx="26" cy="26" r="17.7" stroke="#ffe29a"/>
    <path fill="#2c7665" d="M9 26q17-7 34 0a17 17 0 0 1-34 0Z"/>
    <path stroke="#a2d8b7" stroke-width="1.1" d="M10 30q3-3 6 0t6 0m8 0q3-3 6 0t6 0M12 34q3-3 6 0t6 0m4 0q3-3 6 0t6 0M15 38q3-3 6 0t5 0 5 0 6 0"/>
    <path fill="#ffdb80" stroke="#58361e" stroke-width="1.2" d="M26 10q5 4 13 5l-1 10q-1 10-12 16Q15 35 14 25l-1-10q8-1 13-5Z"/>
    <path fill="#115447" stroke="#7b4d25" d="M26 13q5 3 10.5 4l-.8 8Q35 33 26 38q-9-5-9.7-13l-.8-8Q21 16 26 13Z"/>
    <path fill="#22836a" d="M26 14v22.7Q18 32 17.3 25l-.7-7.3Q22 16.7 26 14Z"/>
    <path stroke="#082f30" stroke-width="5.2" d="m20 25 4.4 4.5L33 20"/>
    <path stroke="#fff2b7" stroke-width="3.6" d="m20 24 4.4 4.5L33 19"/>
    <path stroke="#67401f" stroke-width=".9" fill="#fff1ad" d="m26 1 1.4 4L31 6l-3.6 1-1.4 4-1.4-4L21 6l3.6-1ZM1 26l5-2.6 4 2.6-4 2.6Zm50 0-5-2.6-4 2.6 4 2.6ZM26 42l2.5 4-2.5 5-2.5-5Z"/>`;

  // Both plates use solid inks, so repeated instances need no SVG fragment IDs.
  window.MonsoonSeal = function (insured, uid) {
    return `<svg xmlns="http://www.w3.org/2000/svg" role="presentation" aria-hidden="true" width="52" height="52" viewBox="0 0 52 52" fill="none" stroke-linecap="round" stroke-linejoin="round">${insured ? underwriter : raider}</svg>`;
  };
})();
