/* The atlas is a single printed plate. Room engravings move independently above it. */
(() => {
  'use strict';
  const points = [[500,629],[229,548],[128,356],[229,159],[500,97],[771,159],[872,356],[771,548],[500,356]];
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const marks = {
    feather: '<path d="M3 21 17 7M7 17C6 9 10 2 21 3c0 3-1 6-3 8l-4 .5 2 1.5c-2 2-5 4-9 4ZM4 21h7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.6 1-2 1.4-2 3M12 17h.01" stroke-width="2"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    quiet: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
    settings: '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    book: '<path d="M12 6Q8 3 2 4.5V19q6-1.5 10 1.5Q16 17.5 22 19V4.5Q16 3 12 6v14.5M5 8q2-.3 4 1m6 0q2-1.3 4-1"/>',
    arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    back: '<path d="M21 12H4m6-6-6 6 6 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
    key: '<circle cx="7" cy="8" r="4.5"/><path d="m10 11 10 10m-3-3 3-3m-6 0 2-2"/>',
    swap: '<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
    sparkle: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
    pin: '<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2.5"/>',
    page: '<path d="M5 2h10l4 4v16H5ZM14 2v5h5M8 11h8m-8 4h6"/>',
    check: '<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
    lens: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    link: '<path d="m10 8 3-3a4.25 4.25 0 0 1 6 6l-3 3m-2 2-3 3a4.25 4.25 0 0 1-6-6l3-3m1 5 6-6"/>',
    walk: '<path d="m2 17 5-13 10 10 5-8M2 17h20"/><circle cx="7" cy="4" r="2"/><circle cx="17" cy="14" r="2"/>',
    reset: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
    leaf: '<path d="M5 19C0 10 9 4 21 3c-2 4 2 19-16 16ZM3 22 16 9m-6 7v-5m1 4h5"/>'
  };
  function icon(name) {
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`;
  }
  const corner = `<svg viewBox="0 0 126 100" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M1 100V1h125M6 66V6h86M2 38q18-1 19-17 1-15 17-15m-17 15q-15 1-15 17"/>
    <path d="M9 57q3-16 16-21 11-3 11-14-1-8-7-5-5 4 1 6m5 5q9-19 31-19M10 10q5 14 10 10t-10-10Z"/>
    <path fill="currentColor" d="M25 29q4-6-2-6t-5 10l5-7q1 7-6 12l-6 2 4-3 3-8Zm15-11q5-6 10-4l-3-3q-8 1-7 7Zm28-12 5-3 5 3-5 3Z"/>
    <circle cx="6" cy="6" r="2"/><circle cx="35" cy="35" r="2"/><path d="m6 55 3 5-3 6-3-6Z"/>
    </svg>`;
  const corners = repeat(4, () => corner);
  const flourish = `<svg aria-hidden="true" class="flourish" viewBox="0 0 202 20" fill="none" stroke="currentColor">
    <path d="M0 10h63q17 0 23-5 6-5 10 0-5 5-14 3-15-2-10 5 4 5 10 1M202 10h-63q-17 0-23-5-6-5-10 0 5 5 14 3 15-2 10 5-4 5-10 1"/>
    <path fill="currentColor" d="m101 2 2.5 5.5L109 10l-5.5 2.5L101 18l-2.5-5.5L93 10l5.5-2.5Z"/></svg>`;
  const moth = `<svg viewBox="0 0 68 52" fill="#ffe5a0" stroke="#613723" stroke-width="1.2" aria-hidden="true">
    <g id="wingL"><path d="M32 20Q5-3 2 6q0 17 15 23-13 8 1 17 10 5 15-14Z"/>
    <path fill="#c17e35" d="M29 22 6 9l8 13 12 4-11 9 4 7 9-9Z"/>
    <path fill="none" d="M9 16q10 3 19 13l-9 9M6 10l18 11"/><circle cx="16" cy="17" r="4"/></g>
    <use href="#wingL" transform="translate(68 0) scale(-1 1)"/>
    <path d="M34 14q-7 2 0 28 7-26 0-28Zm0 1q-3-12-9-11m9 11q3-12 9-11"/></svg>`;
  function star(x,y,r,alpha) {
    return `<path opacity="${alpha}" transform="translate(${x} ${y}) scale(${r / 10})" d="M0-12 2-2 10 0 2 2 0 12-2 2-10 0-2-2Z" fill="#ffe8af"/>`;
  }
  function heavens() {
    // A repeatable night sky keeps the stars still when a wing moves.
    let seed = 52421;
    function roll(n) {
      seed = seed * 16807 % 2147483647;
      return Math.floor((seed / 2147483647) * n);
    }
    return repeat(310, i => {
      const x = roll(992)+4, y = roll(752)+4, a = (roll(6)+2)/10;
      return i % 9 === 0 ? star(x,y,roll(5)+2,a) :
        `<circle cx="${x}" cy="${y}" r="${(roll(12)+4)/10}" fill="${i%3 ? '#f6da9a':'#a0e9e2'}" opacity="${a}"/>`;
    });
  }
  function compass() {
    return `<g transform="translate(904 87)" stroke="#d8ae68" fill="none" opacity=".92">
      <circle r="44"/><circle r="39" stroke-dasharray="1 3"/><circle r="31"/>
      ${repeat(8, i => `<g transform="rotate(${i*45}) scale(${i%2 ? .56:1})"><path d="M0-54 8 0H-8Z" fill="#163744"/><path d="M0-54 8 0H0Z" fill="#ddb672"/></g>`)}
      <circle r="7" fill="#1b3641"/><circle r="3" fill="#dcaf67"/>
      <path d="M-4-59v-10l8 10v-10" stroke-width="1.5"/>
    </g>`;
  }
  function moon() {
    return `<g transform="translate(94 88)" stroke="#e1be79" fill="none" opacity=".93">
      ${repeat(40, i => `<path transform="rotate(${i*9})" d="M0-39v-${i%5 ? (i%2 ? 5:10):19}" opacity=".72"/>`)}
      <circle r="35" stroke-dasharray="1 3"/><circle r="32" opacity=".5"/>
      <path d="M6-29a30 30 0 1 0 21 41Q-5 29-8-4q-1-16 14-25" fill="url(#luna)"/>
      <path d="M-7-24Q-36 4-5 25M-15-20Q-38 4-13 20M-3-20Q-24 7 4 23" stroke="#60492d" opacity=".65"/>
      ${star(12,-5,9,1)}${star(24,-19,4,1)}${star(1,7,3,1)}
    </g>`;
  }
  function rose() {
    return `<g transform="translate(500 366)" stroke="#d9b479" fill="none">
      <ellipse rx="376" ry="263" stroke-dasharray="2 7" opacity=".48"/>
      <ellipse rx="348" ry="237" opacity=".14"/>
      <circle r="178" stroke-dasharray="1 7" opacity=".5"/>
      <circle r="159" opacity=".47"/><circle r="153" opacity=".35"/>
      <circle r="148" stroke-width="5" stroke-dasharray="1 7" opacity=".46"/>
      <circle r="130" opacity=".35"/><circle r="127" opacity=".35"/>
      ${repeat(16, i=>`<g transform="rotate(${i*22.5})">
        <path d="M0-167 8-144 0-125-8-144Z" opacity=".5" fill="#142f3a"/>
        <path d="M0-162 4-144 0-129-4-144Z" opacity=".57" fill="#e1ba76"/>
        <path d="M0-156Q12-135 52-125Q34-111 0-82Q-34-111-52-125Q-12-135 0-156" opacity=".26"/>
        </g>`)}
      ${repeat(8, i=>`<g transform="rotate(${i*45})"><path d="M0-196v48m-6-24 6-13 6 13-6 12Z" opacity=".65" fill="#c89c58"/></g>`)}
    </g>`;
  }
  function bridge(i) {
    const [x,y]=points[i], [u,v]=points[(i+1)%8];
    const len=Math.hypot(u-x,v-y), angle=Math.atan2(v-y,u-x)*180/Math.PI;
    const steps=Math.round(len/11);
    return `<g id="bridge${i}" class="bridge" transform="translate(${x} ${y+24}) rotate(${angle})">
      <path d="M0 0H${len}" stroke="#03151f" stroke-width="31" opacity=".85"/>
      <path d="M0 0H${len}" stroke="#b89960" stroke-width="23"/>
      <path d="M0 0H${len}" stroke="#102c39" stroke-width="20"/>
      <path class="stone" d="M0 0H${len}" stroke-width="14" stroke-dasharray="${len/steps-1.8} 1.8"/>
      <path d="M0 0H${len}" stroke="#d0af72" stroke-width="1.5" stroke-dasharray="2 5"/>
      <g transform="translate(${len/2} 0)">
        ${[-1,1].map(s=>`<path d="M-9 ${s*10}l9 ${s*6} 9 ${-s*6}" stroke="#caab71" fill="#113341"/>`).join('')}
        <path d="M-11 0 0-12 11 0 0 12Z" stroke="#edd09b" fill="#193948"/>
        <path class="jewel" d="M-5 0 0-6 5 0 0 6Z"/>
      </g></g>`;
  }
  function cloud(x,y,scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="#a4c7ba" opacity=".29">
      <path d="M0 31h133m-114-5q1-12 16-11 6-9 14-6 12-21 28 1 17-9 23 10 12-5 19 6H5m26-5h32m13 0h14M48 15h28M30 35h66M9 39h52M112 35h13M58 6q5-4 11 1"/>
      </g>`;
  }
  function chart() {
    return `<svg viewBox="0 0 1000 760" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="luna" x2="0" y2="1"><stop stop-color="#fff0b5"/><stop offset="1" stop-color="#c99453"/></linearGradient>
        <pattern id="grid" width="45" height="45" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H45V45" fill="none" stroke="#92bbba" opacity=".12"/>
          <path d="M0 0h3v3H0Z" fill="#9ccccc" opacity=".23"/>
        </pattern>
        <radialGradient id="ink"><stop stop-color="#357578" stop-opacity=".55"/><stop offset="1" stop-color="#0d2f3c" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="500" cy="366" rx="493" ry="368" fill="url(#ink)"/>
      <path d="M500 21 805 101 963 369 802 633 500 728 198 633 37 369 195 101Z" fill="url(#grid)" />
      <g fill="none" stroke="#89c4c6">
        ${repeat(8,i=>`<ellipse cx="500" cy="370" rx="${415+i*5}" ry="${287+i*6}" opacity="${i%3 ? '.09':'.25'}" stroke-dasharray="${i%2 ? '3 6':'none'}"/>`)}
        ${points.slice(0,8).map(([x,y])=>`<path d="M500 365L${x} ${y}" opacity=".28" stroke-dasharray="4 7"/>`).join('')}
      </g>
      ${heavens()}${moon()}${compass()}${rose()}
      ${cloud(49,208,.72)}${cloud(845,215,.82)}${cloud(46,492,.65)}${cloud(843,485,.81)}
      ${cloud(250,665,.76)}${cloud(648,680,.7)}${cloud(290,49,.55)}${cloud(622,42,.61)}
      ${repeat(8,bridge)}
      <g id="threads" fill="none"></g>
      <g id="trail" fill="none"></g>
    </svg>`;
  }
  window.ATLAS = {points,chart,corners,flourish,icon,moth};
})();
