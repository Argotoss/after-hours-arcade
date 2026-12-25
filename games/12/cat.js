// The two poses share their cushion, face markings and front paws.
(() => {
  'use strict';
  const ink = '#192f3b', honey = '#ffc449', ginger = '#f58836', cream = '#fff5d9';
  const coral = '#f15b42', russet = '#c84a26';

  const tassel = `
    <path d="M66 10q8-2 10 5" stroke-width="2.4"/>
    <path fill="${honey}" d="M75 17q-7 6-5 15 6 3 11.5-2l-2-3 2-1q-2-7-6.5-9Z" stroke-width="2.4"/>
    <path d="M75 22q-2 4-1 8m3-7 1 5" stroke-width="1.5"/>
    <circle cx="75" cy="17" r="4" fill="${honey}" stroke-width="2.4"/>
    <path d="M73.6 16.8l1-1" stroke="${cream}" stroke-width="1.7"/>`;
  const cushion = `
    <ellipse cx="0" cy="35.5" rx="76" ry="5.2" stroke="none" fill="${ink}" opacity=".16"/>
    <path fill="${coral}" d="M-67 17C-78 3-66-1-51 8Q0-1 51 8C67-2 78 3 67 17
      C71 28 59 34 39 35Q-2 38-41 35C-61 34-72 27-67 17Z"/>
    <path fill="#cb392c" stroke="none" d="M-66 20Q-2 32 66 20C66 31 50 32 37 33Q0 36-39 33C-55 32-66 29-66 20Z"/>
    <path d="M-67 17C-29 26 33 26 67 17" stroke-width="4"/>
    <path d="M-67 17C-29 26 33 26 67 17" stroke="${honey}" stroke-width="2"/>
    <path d="M-62 11l7 3m110 0 7-3M-57 28l4-3m103 0 4 3" stroke-width="2"/>
    <path fill="${honey}" stroke="none" d="M-42 28l4-2 4 3-4 2ZM-4 30l4-2.5L4 30 0 33ZM34 29l4-3 4 2-4 3Z"/>
    <path d="M-29 29l6 1m6 0 6 .5m22 0 6-.5m6 0 6-1" stroke="${coral}" stroke-width="2"/>
    ${tassel}<g transform="scale(-1 1)">${tassel}</g>`;

  const curl = `
    <path fill="${ginger}" d="M-26-12C-18-38 8-49 34-41 54-35 65-19 60 2Q54 18 2 13L-24 8Z"/>
    <path fill="${honey}" stroke="none" d="M-15-26C5-49 40-45 54-22Q21-41-15-19Z"/>
    <path fill="${russet}" stroke="none" d="M4-39q5 10 15 13-6-10-5-16ZM22-42q-1 15 9 21-3-11 0-19ZM40-37q-6 10-1 19 2-10 9-13Z"/>
    <path d="M26-9q6-9 16-8m-20-2 2 2m3-4 1 1" stroke-width="2"/>
    <path fill="${ginger}" d="M50-18C62-22 72-9 65 4 58 18 37 21 18 17 7 15 0 8 4 1Q8-6 18-3C34 4 55 2 51-10"/>
    <path fill="${honey}" stroke="none" d="M53-16Q63-18 65-7L61-9Q60-14 53-16Z"/>
    <path fill="${russet}" stroke="none" d="M29 1q-4 8-1 16h9q-4-7-1-15ZM43 1q2 6 8 12l7-4q-7-3-9-11ZM52-6q7-1 14 3l-1-7q-6-2-13 0Z"/>
    <path fill="${cream}" stroke="none" d="M20 0l-4 3 6 2-5 4 3 7C10 14 2 8 6 1Q9-4 20 0Z"/>
    <path d="M10 4q2-2 5 0" stroke-width="1.8"/>`;

  const bristle = `
    <path fill="${ginger}" d="M33 8Q47-1 48-15L43-12 47-23 42-22 46-33 42-31 45-45 41-44
      Q41-58 52-63L52-67 59-63 63-66Q71-59 70-49L74-51 71-35 76-37 71-20 75-22 68-7 72-8Q65 15 38 16Z"/>
    <path fill="${cream}" stroke="none" d="M44-46Q42-57 54-62L54-64 59-61 63-64Q69-59 68-49L63-46 60-50 55-44 51-49Z"/>
    <path fill="${russet}" stroke="none" d="M46-37Q58-33 70-40L68-30Q60-25 46-29ZM47-18Q57-15 70-23L67-14Q58-7 45-10Z"/>
    <path fill="${ginger}" d="M-26-10L-12-42-7-39 0-53 4-47 15-57 17-50 28-55 28-48 40-49 38-42
      47-39 44-35 53-27 49-26Q59-13 53 4C51 11 48 15 39 15H-30Z"/>
    <path fill="${honey}" stroke="none" d="M3-43 14-54 16-47 26-52 26-46 37-47 35-41 43-38Q20-42 2-28Z"/>
    <path fill="${russet}" stroke="none" d="M7-45q5 16 15 17-8-10-5-20ZM26-46q-2 13 9 22-4-12 1-21ZM43-35q-5 6-2 13l8-5Z"/>
    <path d="M23 9C20-7 31-18 42-14M28-3q4-5 9-4" stroke-width="2.5"/>
    <path fill="${cream}" d="M43 10Q42 16 35 16H24C17 16 18 9 22 5Q28-1 37 4Q43 6 43 10Z"/>
    <path d="M26 14q0-4 2-5m5 5q0-3 2-4" stroke-width="2"/>
    <path fill="${ginger}" d="M-55 10Q-56-2-51-11L-8-7Q-2-4 0 11H-17L-28 14-37 11Z"/>
    <path fill="${cream}" stroke="none" d="M-43-4H-18L-21 7-25 6-29 12-33 6-37 8Z"/>`;

  const ears = `
    <path fill="${cream}" stroke="none" d="M-31-12Q-35-22-31-35Q-24-33-16-24ZM16-24Q24-33 31-35Q35-22 31-12Z"/>
    <path fill="${coral}" stroke="none" d="M-29-14Q-31-21-30-31L-19-23ZM29-14Q31-21 30-31L19-23Z"/>
    <path d="M-32-13q5-8 15-11m34 0q10 3 15 11" stroke-width="2.3"/>`;
  const markings = `
    ${ears}
    <path fill="${honey}" stroke="none" d="M-26-12C-22-20-10-25 0-25Q19-25 26-12Q0-23-26-12Z"/>
    <path fill="${russet}" stroke="none" d="M-16-23q4 10 10 12l-3-14ZM-4-25Q-4-16 0-9 4-16 4-25ZM9-25l-3 14q6-2 10-12Z
      M-31-8q7 1 9 6l-10-1ZM-33 2l9 4-10 2ZM31-8q-7 1-9 6l10-1ZM33 2 24 6l10 2Z"/>
    <path fill="${cream}" stroke="none" d="M-30 15Q-22 14-17 10C-10 4-6 9 0 1 6 9 10 4 17 10Q22 14 30 15C22 30-21 30-30 15Z"/>
    <g fill="${coral}" stroke="none">
      <ellipse cx="-21" cy="10" rx="5.8" ry="3.3"/><ellipse cx="21" cy="10" rx="5.8" ry="3.3"/>
    </g>`;
  const nose = `
    <path fill="${ink}" stroke="none" d="M-4 7Q-5 4 0 4.5 5 4 4 7L1 10Q0 11-1 10Z"/>`;
  const asleep = `
    <g transform="translate(-29 -17) rotate(-5)">
      <path fill="${ginger}" d="M-33-8Q-38-21-34-36Q-33-41-28-38Q-18-34-11-25Q0-29 11-25Q18-34 28-38Q33-41 34-36
        Q38-21 33-8L36 5 39 9 34 10 36 14 31 15C22 32-21 32-31 15L-36 14-34 10-39 9-36 5Z"/>
      ${markings}
      <path d="M-21 0q6 8 13 1M8 1q7 7 13-1" stroke-width="3.4"/>
      <path d="M-18-7q3-2 6-1m24 0q3-1 6 1" stroke-width="2"/>
      ${nose}
      <path d="M0 9v3m-8 0q4 5 8 0 4 5 8 0" stroke-width="2.3"/>
      <path d="M-26 8q-11-4-20-3m21 8q-11 0-17 5M26 7q11-5 19-4m-19 8q10-2 18 1" stroke-width="2"/>
      <path d="M-14 13h.1m3-2h.1M14 13h.1m-3-2h.1" stroke-width="1.6"/>
    </g>`;
  const awake = `
    <g transform="translate(-28 -24) rotate(4)">
      <path fill="${ginger}" d="M-33-8Q-38-21-34-36Q-33-41-28-38Q-18-34-11-25L-5-27-6-31 1-27 5-31 6-26 11-25
        Q18-34 28-38Q33-41 34-36Q38-21 33-8L42-10 36 1 44 3 36 10 42 17 33 17 35 23 25 21
        Q0 37-25 21L-35 23-33 17-42 17-36 10-44 3-36 1-42-10Z"/>
      ${markings}
      <g fill="${cream}" stroke-width="2.6">
        <circle cx="-15" cy="-3" r="11.8"/><circle cx="15" cy="-3" r="11.8"/>
      </g>
      <path d="M-18-18q4-5 9-2m18 0q5-3 9 2" stroke-width="2.6"/>
      <g fill="${ink}" stroke="none">
        <circle cx="-12" cy="-5" r="3.7"/><circle cx="12" cy="-5" r="3.7"/>
        <ellipse cy="18" rx="6" ry="6.7"/>
      </g>
      <path fill="${coral}" stroke="none" d="M-4 21q4-5 8 0-4 5-8 0Z"/>
      <path d="M-13-6h.1M11-6h.1" stroke="${cream}" stroke-width="2"/>
      ${nose}
      <path d="M-26 6l-23-12m23 18-24 1M26 6 49-6M26 12l24 1" stroke-width="2"/>
    </g>`;

  const paw = `
    <path fill="${cream}" d="M-12 1C-12-9 10-10 12 0Q14 8 4 8H-4Q-13 8-12 1Z"/>
    <path d="M-5 7q-1-3 1-5m6 5q-1-3 1-5" stroke-width="1.9"/>`;
  const paws = (left, right) => `
    <g transform="translate(${left} 10) rotate(4)">${paw}</g>
    <g transform="translate(${right} 10) rotate(-3)">${paw}</g>`;
  const snores = `
    <style>
      @keyframes bpoTabbyBreath { 50% { transform: scaleY(1.035) } }
      @keyframes bpoTabbyDream { 50% { transform: translate(2px,-4px) } }
      @media (prefers-reduced-motion: no-preference) {
        .bpo-tabby-back { transform-box: fill-box; transform-origin: center bottom; animation: bpoTabbyBreath 3.6s ease-in-out infinite }
        .bpo-tabby-z { animation: bpoTabbyDream 3.6s ease-in-out infinite }
        .hidden-tab .bpo-tabby-back, .hidden-tab .bpo-tabby-z { animation: none }
      }
    </style>
    <g class="bpo-tabby-z" stroke-width="3">
      <path d="M11-58l6 1-7 6 7 1"/>
      <path d="M23-68l9-1-8 11 10-1"/>
      <path d="M41-79l13 2-15 11 14 2" stroke-width="3.8"/>
    </g>`;
  const alarm = `
    <path fill="${coral}" d="M10-78 7-92Q6-98 14-97 20-97 18-91L15-78Z"/>
    <circle cx="12" cy="-70" r="3.8" fill="${coral}"/>
    <path d="M1-78l-8-6m30 7 9-6M-69-50l-8-7m4 15-10-1" stroke-width="3"/>`;

  const sleeping = `<g>${cushion}<g class="bpo-tabby-back">${curl}</g>${asleep}${paws(-45, -18)}${snores}</g>`;
  const startled = `<g>${cushion}${bristle}${awake}${paws(-47, -11)}${alarm}</g>`;
  globalThis.catArt = (awake = false) => awake ? startled : sleeping;
})();
