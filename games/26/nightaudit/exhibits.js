(() => {
  'use strict';
  const night = window.ReturningTide;
  // Each object is drawn on the same small patch of green baize under the desk lamp.
  const metal = 'url(#tide-metal)';
  const leather = 'url(#tide-leather)';
  const linen = 'url(#tide-linen)';
  const light = 'url(#tide-light)';
  const glass = 'url(#tide-glass)';
  const ink = '#34577a';
  const thread = '#94562d';

  const tin = `
    <g transform="rotate(-9 96 87)">
      <path d="M37 78v17c1 31 107 31 108 0V78" fill="${metal}" stroke="#422623" stroke-width="3"/>
      <ellipse cx="91" cy="78" rx="54" ry="25" fill="#604230" stroke="${metal}" stroke-width="6"/>
      <ellipse cx="91" cy="82" rx="47" ry="18" fill="#2f4142" stroke="#ad8054" stroke-width="2"/>
      <path d="M41 88q48 38 101 0" fill="none" stroke="#fff1bc" stroke-width="2"/>
    </g>
    <g transform="rotate(19 147 61)">
      <ellipse cx="147" cy="65" rx="46" ry="38" fill="#432b29" stroke="#1e1a20" stroke-width="4"/>
      <ellipse cx="147" cy="60" rx="46" ry="38" fill="#825047" stroke="${metal}" stroke-width="6"/>
      <ellipse cx="147" cy="60" rx="39" ry="31" fill="#194b49" stroke="#ffce80" stroke-dasharray="2 4" stroke-width="2"/>
      <path d="m117 80 20-20q6-19 18-21 8 0 9 8l13 3-13 3c-3 15-12 22-27 17Z" fill="#102535" stroke="#ddb774" stroke-width="2"/>
      <path d="M132 64q10-8 22-9l-13 9Z" fill="#bc9658"/><circle cx="158" cy="46" r="2" fill="#fff9b2"/>
    </g>`;
  const sequin = `
    <circle cx="117" cy="73" r="91" fill="${light}"/>
    <path d="M31 120C10 58 100 19 131 68S225 103 209 18" fill="none" stroke="#ffda86" stroke-width="1.5"/>
    <g transform="rotate(-12 118 72)" stroke="#784125" stroke-width="1.5">
      <path d="m118 19 37 15 16 38-16 37-37 16-38-16-15-37 15-38Z" fill="${metal}"/>
      <path d="m118 20 1 36 36-22-20 38 36 1-37 10 21 26-37-19v35l-13-34-25 18 21-37-36 1 35-11-20-28 37 21Z" fill="#ffe991" opacity=".8"/>
      <circle cx="118" cy="72" r="19" fill="${metal}"/>
      <circle cx="118" cy="72" r="9" fill="#1c3433"/>
    </g>
    <path d="m152 13 3 19 17 2-17 3-3 17-3-17-18-3 19-2Z" fill="#fffdd5"/>`;
  function cloth(isNapkin) {
    const marks = isNapkin ? `<path d="M70 66q10-12 8-2t5 2l8-5 5 5 9-6 14 4 9-6 8 7 11-2 9-5 8 5m-88 12h70" stroke="${ink}" stroke-width="2"/>`
      : `<path d="M72 54q8-11 5-2t16-2l8 3 8-5 7 5 9-3 7 3 12-4 9 4m-83 9 12-2 7 4 14-5 8 3 8-5 5 4 16-3 7 3m-77 12q14-9 12-2t10-2l6 3 12-4 7 4 11-5 14 3m-74 13 12-4 6 3 8-4 5 4 19-5 8 6 9-2 17 1" stroke="${ink}" stroke-width="2.1"/>`;
    return `<g transform="rotate(${isNapkin ? 7 : -9} 120 74)">
      <path d="M41 30q12 4 38-2l97-5 21 95-98 8-51-6Z" fill="#ad936c" stroke="#342a25" stroke-width="3"/>
      <path d="m41 24 55-2 87 2 6 87-48 5-93-2Z" fill="${linen}" stroke="#f9dda0" stroke-width="2"/>
      <path d="m51 33 124-1 6 71-121 2Z" fill="none" stroke="${isNapkin ? '#a65b42' : '#467978'}" stroke-width="3" stroke-dasharray="1 3"/>
      <path d="m103 24 8 90m-3-90 9 90" stroke="#8c764e" opacity=".27" stroke-width="3"/>
      <g fill="none">${marks}</g>
      ${isNapkin ? '<path d="m185 71-29 34 31 5Z" fill="#cfb684" stroke="#f5e6bf" stroke-width="2"/>' : ''}
    </g>`;
  }
  const helmet = `
    <g transform="rotate(7 120 77)" stroke="#301e1e" stroke-width="3">
      <path d="M48 98Q43 40 77 25t72 0q42 14 39 70l-27 22-9-33-68 1-8 31Z" fill="${leather}"/>
      <path d="M56 77q-1-37 25-48 39-17 70 3M103 20Q91 32 91 51m41-31q12 8 10 31" fill="none" stroke="#d69d60" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M48 62q65-32 140 0l1 21-62-12H97L48 86Z" fill="#322327"/>
      <path d="M53 79q-4 45 13 45t20-34l-12-17Zm102-5q1 48 17 48t12-42Z" fill="${leather}"/>
      <ellipse cx="87" cy="67" rx="29" ry="22" fill="${glass}" stroke="${metal}" stroke-width="7"/>
      <ellipse cx="149" cy="67" rx="29" ry="22" fill="${glass}" stroke="${metal}" stroke-width="7"/>
      <path d="m73 71 18-16m45 16 18-16" stroke="#faf3c6" stroke-width="5"/>
      <path d="M66 107q15 24 56 19t53-20" stroke="#916444" stroke-width="7" fill="none"/>
      <rect x="114" y="119" width="17" height="13" rx="3" fill="${metal}"/>
    </g>`;
  const leaf = `
    <circle cx="120" cy="73" r="79" fill="${light}" opacity=".57"/>
    <g transform="rotate(-20 120 71)">
      <path d="M120 111Q66 123 61 85q9 7 23-1Q56 74 53 36q29 1 46 20Q97 32 119 9q20 16 23 48 25-20 47-16-4 28-29 43l18 1q-12 35-58 26Z"
        fill="#3c7855" stroke="#efda72" stroke-width="2"/>
      <path d="M123 134q-6-40-4-115m1 88Q95 76 63 48m56 55q17-28 61-55m-61 61L72 94m47 14 47-15m-47-21-12-31m12 26 11-22M96 80l-7-21m10 24-19-9m63 3 12-19m-16 26 22-11"
       fill="none" stroke="#efd47c" stroke-width="2"/>
      <path d="m121 131-2-29" stroke="#ffd99b" stroke-width="4"/>
    </g>`;
  const glove = `
    <g transform="rotate(24 118 79)">
      <path d="M93 130q4-18-10-33L56 80q-9-9 1-15 6-4 31 11L69 33q-6-15 6-16 6-1 12 11l14 28-5-42q-1-12 9-11 9 0 10 13l5 39 6-37q2-12 11-11 9 1 7 14l-6 39 13-27q5-10 12-5t1 16l-10 31q-1 21-12 36l3 23Z" fill="${leather}" stroke="#39211f" stroke-width="3"/>
      <path d="M78 32 98 72m8-53 9 46m20-44-5 45m28-27-13 35M84 83q20 5 22 22m-14 3 46 6" fill="none" stroke="#deb26c" stroke-dasharray="2 4" stroke-width="1.8"/>
      <path d="m91 126 55 6" stroke="#321e23" stroke-width="7"/><path d="m94 127 49 6" stroke="${metal}" stroke-width="2"/>
      <path d="m103 76 10 2 8-3 9 5 7-1m-28 8 5-2 6 4 5-2 8 3m-22 8 8-2 15 5" stroke="#19314e" stroke-width="3" fill="none"/>
    </g>`;
  const chain = `<path d="M47-20Q49 22 114 44T191-15" stroke="#57311e" stroke-width="8" fill="none"/>
    <path d="M47-20Q49 22 114 44T191-15" stroke="#d39047" stroke-width="6" stroke-dasharray="3 4" fill="none"/>
    <path d="M47-20Q49 22 114 44T191-15" stroke="#ffe199" stroke-width="2" fill="none"/>`;
  const ring = chain + `<g transform="rotate(-24 117 82)">
      <ellipse cx="117" cy="82" rx="40" ry="33" stroke="#502f27" stroke-width="21" fill="none"/>
      <ellipse cx="117" cy="82" rx="40" ry="33" stroke="${metal}" stroke-width="17" fill="none"/>
      <ellipse cx="117" cy="77" rx="40" ry="33" stroke="#ffe49a" stroke-width="3" fill="none"/>
      <path d="M104 120q30 10 51-15" stroke="#fddc8d" stroke-width="4" fill="none"/>
    </g>
    <path d="M122 42q-10 4-5 14" stroke="#edb852" stroke-width="5"/>`;
  const locket = chain + `
    <ellipse cx="119" cy="43" rx="7" ry="11" fill="none" stroke="${metal}" stroke-width="5"/>
    <ellipse cx="119" cy="86" rx="35" ry="44" fill="${metal}" stroke="#512d25" stroke-width="4"/>
    <ellipse cx="119" cy="85" rx="27" ry="35" fill="#ed9674" stroke="#ffe7ae" stroke-width="3"/>
    <circle cx="119" cy="83" r="52" fill="${light}"/>
    <circle cx="118" cy="88" r="16" fill="#fff5c3"/>
    <path d="M98 103h43m-36 0V73l13 6m14 22V72l-12 5" stroke="#994b3c" stroke-width="2.5" fill="none"/>
    <ellipse cx="174" cy="85" rx="21" ry="42" fill="${metal}" stroke="#45291e" stroke-width="3"/>
    <ellipse cx="173" cy="85" rx="15" ry="36" fill="#1e5b57" stroke="#ffda8b" stroke-width="2"/>
    <path d="M173 60q1 23 12 25-11 0-12 25-1-25-11-25 10-1 11-25" fill="#e0b15f"/>`;
  const slip = `<g transform="rotate(-11 119 73)">
    <path d="M44 21h152v105l-9-5-8 5-9-5-10 5-10-5-9 5-8-4-10 5-10-6-9 6-10-6-8 5-9-5-9 6-8-6-9 4Z" fill="${linen}" stroke="#b48b58" stroke-width="2"/>
    <g stroke="${thread}" fill="none"><path d="M54 33h131M54 56h131M54 60h131m-129 43h129M153 56v47"/>
      <path d="M74 43h42m7 0h35" stroke-width="5" stroke-dasharray="3 2"/></g>
    <path d="m63 75 4-8 1 11 8-7 6 3 10-6 7 4 11-3 5 5 8-7 11 3m-70 17 10-6 5 7 12-5 7 5 22-4" stroke="${ink}" stroke-width="2" fill="none"/>
    <circle cx="162" cy="87" r="19" stroke="#9e3828" stroke-width="3" fill="none"/>
    <path d="m143 91 37-9" stroke="#9e3828" stroke-width="7" stroke-dasharray="4 2"/>
  </g>`;
  const cap = `<g transform="rotate(8 120 78)">
    <path d="M49 85q-18-32 19-43l40-18q20-9 42 3l39 20q26 17-3 36l-65 12Z" fill="#345667" stroke="#101c29" stroke-width="4"/>
    <path d="M69 66Q85 38 116 27m38 41q1-23-23-41M53 62l69 8 68-10" fill="none" stroke="#789192" stroke-width="2"/>
    <path d="M51 71q60-22 136-2l-5 26q-65-17-124 0Z" fill="#16293a" stroke="#101728" stroke-width="3"/>
    <path d="M58 93q57 29 106 23 36-4 18-21-66-22-124-2Z" fill="${leather}" stroke="#101b29" stroke-width="3"/>
    <path d="M60 86q48-17 120-1" stroke="${metal}" stroke-width="5" fill="none"/>
    <path d="m108 60 17-3 17 5-1 17-33-2Z" fill="#edc273" stroke="#a27545" stroke-width="2"/>
    <path d="m109 62 16 11 16-10" fill="none" stroke="#86532d" stroke-width="2"/>
    <path d="M108 101q30 11 56 10" stroke="#edd496" fill="none" stroke-width="2"/>
  </g>`;
  const caseLid = `<g transform="rotate(-9 115 77)">
    <rect x="34" y="23" width="172" height="106" rx="12" fill="${glass}" stroke="#152336" stroke-width="4"/>
    <rect x="41" y="30" width="74" height="90" rx="6" fill="#294452" stroke="#f0daad" stroke-width="3"/>
    <rect x="125" y="30" width="74" height="90" rx="6" fill="${linen}" stroke="#e0cd9d" stroke-width="3"/>
    <path d="M135 37v74m12-74v74m12-74v74m12-74v74m12-74v74" stroke="#a58d66" stroke-width="2"/>
    <path d="M126 85h72" stroke="#95704a" stroke-width="12"/><path d="M128 85h68" stroke="${metal}" stroke-width="7"/>
    <path d="M120 43v14m0 32v14" stroke="${metal}" stroke-width="7"/>
    <path d="m53 55 18 2 15-15 6-1-9 17 21 5-2 4-23-1-14 17h-6l7-18-14-3-4 6-3-1 2-14Z" fill="#e0dbbb"/>
    <path d="M53 66q-8 35 26 23t22 17h-14m-18 2h30" fill="none" stroke="#d5ddc2" stroke-width="1.5" stroke-dasharray="2 3"/>
  </g>`;

  const objects = [[tin, sequin, cloth(false)], [helmet, leaf, glove], [ring, locket, cloth(true)]];
  const later = [slip, cap, caseLid];
  night.exhibit = (book, i) => {
    const object = i < 3 ? objects[i][night.required(book, i)] : later[i - 3];
    return `<figure class="tide-exhibit" aria-hidden="true">
      <svg viewBox="0 0 240 144" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="tide-metal" x2=".95" y2=".38">
            <stop stop-color="#71432e"/><stop offset=".2" stop-color="#dc9951"/><stop offset=".41" stop-color="#ffeab0"/>
            <stop offset=".67" stop-color="#c7803e"/><stop offset=".84" stop-color="#f2bc62"/><stop offset="1" stop-color="#70412b"/>
          </linearGradient>
          <linearGradient id="tide-linen" x2=".84" y2="1">
            <stop stop-color="#d1ac78"/><stop offset=".43" stop-color="#fff3cd"/><stop offset="1" stop-color="#d4b481"/>
          </linearGradient>
          <linearGradient id="tide-leather" x2=".27" y2="1">
            <stop stop-color="#cc8953"/><stop offset=".42" stop-color="#885032"/><stop offset=".74" stop-color="#693728"/><stop offset="1" stop-color="#331c20"/>
          </linearGradient>
          <linearGradient id="tide-glass" x2=".56" y2="1">
            <stop stop-color="#365462"/><stop offset=".3" stop-color="#e2ebcb"/><stop offset=".55" stop-color="#66a39b"/><stop offset="1" stop-color="#274353"/>
          </linearGradient>
          <radialGradient id="tide-light">
            <stop stop-color="#fff3a7"/><stop offset=".48" stop-color="#fbc160" stop-opacity=".5"/><stop offset="1" stop-color="#f8a750" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="119" cy="120" rx="77" ry="10" fill="#071919" opacity=".53"/>
        ${object}
      </svg>
    </figure>`;
  };
})();
