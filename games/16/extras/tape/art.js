// The landscape, deck and reels are drawn in the same 1000 × 260 space.
(() => {
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  let seed = 1933;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ridge = 'M0 113L18 105 53 131 103 110 131 113 165 89 173 95 181 92 218 120 261 107 310 125 337 103 347 109 373 97 387 110 408 119 415 118 439 136 456 140 481 155 510 148 541 151 559 140 577 132 596 117 609 121 636 95 643 100 650 94 678 119 708 102 742 117 788 72 838 110 856 106 894 130 928 94 939 99 957 83 1000 116V260H0Z';
  const grove = (side, count, base, scale, hue) => {
    let line = '';
    for (let n = 0; n < count; n++) {
      const t = n / count, x = t * 450, y = base + (1 - (1 - t) ** 2) * 55;
      const h = (0.28 + random() * 0.85) * scale * ((1 - t) ** 1.5 + 0.1);
      const w = h * (.12 + random() * .1);
      line += '<path d="M' + x.toFixed(1) + ' ' + (y + 3).toFixed(1) + 'l-' + w.toFixed(1) + ' 0 ' +
        (w*.6).toFixed(1) + ' -' + (h*.4).toFixed(1) + ' -' + (w*.28).toFixed(1) + ' 1 ' +
        (w*.68).toFixed(1) + ' -' + (h*.7).toFixed(1) + ' ' + w.toFixed(1) + ' ' + (h*1.1).toFixed(1) + 'z"/>';
    }
    return '<g fill="' + hue + '" transform="' + (side ? 'translate(1000 0) scale(-1 1)' : '') + '">' +
      '<path d="M0 ' + base + 'q225 55 450 55l-450 24Z"/>' + line + '</g>';
  };
  const art = document.querySelector('#scenery');
  art.innerHTML = `
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#322749"/><stop offset=".22" stop-color="#715076"/>
        <stop offset=".43" stop-color="#bb6f85"/><stop offset=".65" stop-color="#fc957b"/>
        <stop offset=".9" stop-color="#ffc883"/><stop offset="1" stop-color="#ffce96"/>
      </linearGradient>
      <linearGradient id="lake" x2="0" y2="1">
        <stop stop-color="#ffbd89"/><stop offset=".23" stop-color="#e9877c"/>
        <stop offset=".57" stop-color="#905574"/><stop offset="1" stop-color="#432f55"/>
      </linearGradient>
      <linearGradient id="sun" x2="0" y2="1">
        <stop stop-color="#ffeabb"/><stop offset=".65" stop-color="#ffce81"/><stop offset="1" stop-color="#ff9d67"/>
      </linearGradient>
      <radialGradient id="halo">
        <stop stop-color="#ffb05f" stop-opacity=".85"/><stop offset="1" stop-color="#ff8964" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="valley" x2="1" y2=".3">
        <stop stop-color="#483456"/><stop offset=".46" stop-color="#9f5068"/><stop offset=".55" stop-color="#ad5368"/><stop offset="1" stop-color="#63405d"/>
      </linearGradient>
      <radialGradient id="shade" r=".72">
        <stop offset=".35" stop-opacity="0"/><stop offset="1" stop-color="#120c20" stop-opacity=".64"/>
      </radialGradient>
    </defs>
    <path d="M0 0h1000v176H0z" fill="url(#sky)"/>
    <ellipse cx="500" cy="106" rx="206" ry="138" fill="url(#halo)"/>
    <g fill="#ffead2">${repeat(153, i => {
      const x = Math.round(random()*1000), y = Math.round(random()**1.4*90);
      return i%13 ? `<circle cx="${x}" cy="${y}" r="${(random()*.84+.22).toFixed(2)}" opacity="${(.2+random()*.65).toFixed(2)}"/>` :
        `<path opacity=".85" d="M${x} ${y-3.1}l.55 2.55 2.15.55-2.15.55-.55 2.55-.55-2.55-2.15-.55 2.15-.55Z"/>`;
    })}</g>
    <g fill="#ffb08d" opacity=".58">
      <path d="M0 81h91l14-4h97l35-5h71l34 4h47l27 3-81 1-27 4H94l-7 2H0zM1000 59H807l-55 2h-52l-40-3h-51l-35 3-28 1 28 1h80l13 3h333zM0 31h156l29 2H0zM73 40h179l49 2h-87l-7 2h-73zM432 54h-84l18-1h30l6-1zM631 42h114l-29 3H595z"/>
      <path d="M312 94h129l-23-2h-47l-6-3h-27zM551 79h18l24-4h85l-12 5h-77zM527 89h108l-14 3h-87z"/>
    </g>
    <circle cx="500" cy="107" r="44" fill="url(#sun)"/>
    <path d="M385 105h78l12 2h-92zm150 6 76-5v7h-84zm-109 13h68l-29 2h-51zm72 11h81l-17 3h-77z" fill="#ffac7e" opacity=".72"/>
    <path d="M0 120L300 78l109 63 26-9 13-7 24 11 8-2 17 10 14-9 6 3 19-9 8 4 22-11 13-13 30 22L814 67 1000 100V177H0z" fill="#cd6f76"/>
    <path d="${ridge}" fill="url(#valley)"/>
    <path d="M372 98l15 12 21 9 7-1 24 18 17 4 25 15-35-9-24-11-5-7-13 1-10-10-3 3zm264-2-27 25-13-4-19 15-17 8-19 11 38-9 22-14-2-5 12 2zM788 73l-46 44 24-13 8 2zM53 131l50-21-19 17zM337 104l11 6-7 10z" fill="#dc7880" opacity=".72"/>
    <path d="M0 131l99-4 58 22 107-26 69 14 32-6 34 13 10-1 28 9 32 7 15 7-310 58L0 190ZM1000 131l-123 15-67-40-66 37-77-20-32 19-20-3-54 15-18-1-26 11 155 50 328-39Z" fill="#6c405f"/>
    <path d="M0 165h1000v95H0z" fill="url(#lake)"/>
    <g stroke-linecap="round">${repeat(120, () => {
      const y = 166+random()*80, x = 340+random()*320, w = 3+random()*45;
      return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="${random()>.5?'#ffbb96':'#6d4669'}" stroke-width="${(.45+random()*1.25).toFixed(1)}" opacity=".48"/>`;
    })}${repeat(55, () => {
      const t = random(), x = 500 + (random()-.5)*(45+50*t), y = 166 + t*76, w= 4+random()*28;
      return `<path d="M${(x-w/2).toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="#ffdb92" stroke-width="${(.5+random()*2).toFixed(1)}" opacity="${(1-t*.75).toFixed(2)}"/>`;
    })}</g>
    <path d="M0 80l102 61 98-18 134 16 24 10 28-2 26 11 37 4 35 9H0zm1000 11L845 145l-124-6-55 16-33-2-33 9-22-1-42 10h464z" fill="#493458"/>
    ${grove(0,125,133,61,'#38294b')}${grove(1,125,126,60,'#3f2b51')}
    <path d="M0 166l165 20 86-9 123 26 42 13 19 4 15 5-40 6-22 8 32 21H0Zm1000 0-127 36-111-21-132 13-74 25 54 18-31 23h421z" fill="#291e38"/>
    ${grove(0,90,176,112,'#241c32')}${grove(1,90,169,121,'#251d34')}
    <path d="M0 212l105 21 202-8 71 35H0zm1000-1-122 17-92-7-177 39h391z" fill="#1e192a"/>
    <path d="M0 0h1000v260H0Z" fill="url(#shade)"/>
  `;

  const hardware = document.querySelector('#hardware');
  const roller = (x,y,r) => `<g transform="translate(${x} ${y})">
    <circle r="${r+3}" cy="2.1" fill="#100e18" stroke="#120e18" stroke-width="2"/>
    <circle r="${r+1}" fill="url(#rim)" stroke="#d7a992" stroke-width=".6"/>
    <circle r="${r-1}" fill="#231e2b"/><circle r="${r-2.5}" fill="url(#spindle)"/>
    <circle r="${r*.38}" fill="#17131d" stroke="#fddcba" stroke-width=".6"/>
    <circle r="${r*.23}" fill="url(#spindle)"/></g>`;
  const reel = (id,x) => `<g transform="translate(${x} 117)">
    <circle cy="6" r="109" fill="#100b19" opacity=".55"/>
    <circle cy="2" r="107" fill="#241926" stroke="#1b1524" stroke-width="2"/>
    <circle r="105" fill="url(#rim)"/>
    <circle r="102" fill="url(#coil)"/>
    ${repeat(25,i=>`<circle r="${43+i*2.35}" fill="none" stroke="${i%3?'#1e1422':'#cd7368'}" stroke-width="${i%3?'.85':'.55'}" opacity="${i%3?'.7':'.28'}"/>`)}
    <circle r="99" stroke="#200f1c" stroke-width="3" fill="none"/>
    <circle r="98" stroke="#8e4a46" fill="none"/>
    <g id="${id}" transform="rotate(${id==='leftReel' ? 13 : -18})">
      <circle r="107" mask="url(#cutouts)" cy="2.8" fill="#140f18" opacity=".8"/>
      <g mask="url(#cutouts)">
        <circle r="107" fill="url(#steel)" stroke="#ffdbac" stroke-width="1.7"/>
        ${repeat(6,i=>`<path transform="rotate(${i*60})" d="M0 0L-40-99Q0-116 43-98Z" fill="url(#gleam)" opacity="${i%2?.46:.23}"/>`)}
        ${repeat(8,i=>`<circle r="${90+i*1.95}" fill="none" stroke="#6b4b47" opacity=".26" stroke-width=".48"/>`)}
        <circle r="102.8" stroke="#70453a" stroke-width=".8" fill="none"/>
        <circle r="99" stroke="#ffebbc" stroke-width=".75" fill="none"/>
        <circle r="95.5" stroke="#512e33" stroke-width="2.3" opacity=".68" fill="none"/>
        <circle r="95.5" stroke="#fb894f" stroke-width="1.5" fill="none"/>
        <circle r="36" fill="#b68e74" stroke="#825f57" stroke-width=".7"/>
        <circle r="34" fill="url(#rim)" stroke="#ffe8be" stroke-width=".8"/>
        ${repeat(3,i=>`<g transform="rotate(${120*i})">
          <use href="#hole" fill="none" stroke="#674748" stroke-width="3"/>
          <use href="#hole" fill="none" stroke="#fff4d1" stroke-width="1" transform="translate(0 1.2)"/>
          <g transform="rotate(60)">
            <rect x="-3.8" y="-89" width="7.6" height="32" rx="3.8" fill="#463239" stroke="#ecceae" stroke-width="1.4"/>
            <rect x="-2.6" y="-87.7" width="5.2" height="29" rx="2.8" fill="#261b27"/>
            <circle cy="-46.5" r="3.4" fill="#4a3435" stroke="#ffe6bf" stroke-width="1"/>
            <circle cy="-46.5" r="2" fill="url(#spindle)"/>
          </g>
          <path d="M-21 -94l3 5h36l3-5Z" fill="#563938" opacity=".86"/>
          <path d="M-13 -92h26" stroke="#ffab70" stroke-width="1.6"/>
        </g>`)}
      </g>
      <circle r="29" fill="#211a23" stroke="#251a20" stroke-width="1.5"/>
      <circle r="27" stroke="#ba9780" stroke-width="1" fill="none"/>
      <circle r="23" stroke="#56383a" stroke-width="1" fill="url(#hub)"/>
      ${repeat(3,i=>`<g transform="rotate(${120*i+60})"><rect x="-5.5" y="-25" width="11" height="14" rx="3" fill="#13101a"/><rect x="-4.2" y="-23.4" width="8.4" height="12" rx="2.5" fill="url(#spindle)"/></g>`)}
      <circle r="12" stroke="#110f17" stroke-width="2" fill="url(#spindle)"/>
      <circle r="8" stroke="#755446" stroke-width=".8" fill="none"/>
      <circle r="4.3" fill="#291e23" stroke="#fff4d3" stroke-width=".8"/>
    </g>
  </g>`;

  hardware.innerHTML = `
    <defs>
      <linearGradient id="steel" x1=".2" y1="0" x2=".8" y2="1">
        <stop stop-color="#e4b996"/><stop offset=".17" stop-color="#ffe7bd"/>
        <stop offset=".37" stop-color="#c1967e"/><stop offset=".55" stop-color="#f8d3ad"/>
        <stop offset=".75" stop-color="#b58b79"/><stop offset=".94" stop-color="#ecc8a4"/><stop offset="1" stop-color="#ffdfb6"/>
      </linearGradient>
      <linearGradient id="gleam"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff1d2"/><stop offset="1" stop-color="#ffddba" stop-opacity="0"/></linearGradient>
      <linearGradient id="spindle" x2=".8" y2="1">
        <stop stop-color="#ffc693"/><stop offset=".29" stop-color="#ffedc8"/><stop offset=".46" stop-color="#af7b62"/><stop offset=".79" stop-color="#785752"/><stop offset="1" stop-color="#f9c29f"/>
      </linearGradient>
      <linearGradient id="rim" x2="0" y2="1">
        <stop stop-color="#ffe3c3"/><stop offset=".21" stop-color="#cda786"/><stop offset=".57" stop-color="#695154"/>
        <stop offset=".73" stop-color="#e5c4aa"/><stop offset="1" stop-color="#9f7665"/>
      </linearGradient>
      <radialGradient id="hub"><stop stop-color="#231c25"/><stop offset=".74" stop-color="#573f42"/><stop offset="1" stop-color="#29202a"/></radialGradient>
      <radialGradient id="coil">
        <stop offset=".35" stop-color="#251722"/><stop offset=".7" stop-color="#653139"/><stop offset=".78" stop-color="#492833"/><stop offset=".95" stop-color="#703c3c"/><stop offset="1" stop-color="#36212a"/>
      </radialGradient>
      <path id="hole" d="M-59-65Q-70-54-57-43L-33-25Q-26-20-19-24A31 31 0 0 1 19-24Q26-20 33-25L57-43Q70-54 59-65A88 88 0 0 0-59-65Z"/>
      <mask id="cutouts" maskUnits="userSpaceOnUse" x="-112" y="-112" width="224" height="226">
        <circle r="108" fill="white"/>${repeat(3,i=>`<use href="#hole" transform="rotate(${120*i})"/>`)}
      </mask>
      <path id="belt" d="M205 206L362 240Q372 242 380 234L402 215Q408 209 418 212L444 226H556L582 212Q592 209 598 215L620 234Q628 242 638 240L795 206"/>
    </defs>
    <use href="#belt" stroke="#1c131c" stroke-width="8" fill="none"/>
    <use href="#belt" stroke="#b87760" stroke-width="3.8" fill="none"/>
    <use href="#belt" stroke="#583342" stroke-width="2.8" fill="none"/>
    <use id="flux" href="#belt" stroke="#ffb477" stroke-width="2" stroke-dasharray="1 9 2 3 1 2 1 8 1 11 2 2 1 2 1 5" fill="none"/>
    ${reel('leftReel',245)}${reel('rightReel',755)}
    ${roller(369,226,11)}${roller(631,226,11)}${roller(411,224,9)}${roller(589,224,9)}
    <rect x="440" y="214" width="120" height="52" rx="9" fill="#1a1420" stroke="#130e19" stroke-width="3"/>
    <rect x="440" y="213" width="120" height="52" rx="9" fill="#443342" stroke="url(#rim)" stroke-width="2"/>
    <rect x="446" y="219" width="108" height="37" rx="6" fill="#1a141e" stroke="#120e13" stroke-width="2"/>
    <text id="clock" x="500" y="245" text-anchor="middle" fill="#ffa061" font-family="ui-monospace,Menlo,monospace" font-size="21" font-weight="600" letter-spacing="2">00:00</text>
    ${repeat(4,i=>`<g transform="translate(${i%2?981:19} ${i>1?241:19})"><circle r="5.5" fill="#170f1d" stroke="#b47e63" stroke-width=".6"/><path d="M-3 -2 3 2" stroke="#95796e" stroke-width="1.3"/></g>`)}
  `;
  const crop = () => {
    const ratio = art.clientWidth / art.clientHeight;
    const width = Math.min(1000,Math.max(740, ratio*260));
    for (const layer of [art,hardware]) layer.setAttribute('viewBox', `${(1000-width)/2} 0 ${width} 260`);
  };
  new ResizeObserver(crop).observe(art);
  crop();
})();
