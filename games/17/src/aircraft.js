"use strict";

// Original Twinwing side elevation. The moving parts share the recorder clock.
function airframe(c, prefix='tape') {
  const drawing=`<svg viewBox="0 0 500 215" class="airframe" aria-hidden="true">
  <defs>
    <linearGradient id="body" x2="0" y2="1">
      <stop stop-color="#fff5c8"/><stop offset=".16" stop-color="#fff5dd"/>
      <stop offset=".45" stop-color="#f7e7d8"/><stop offset=".66" stop-color="#cebdc2"/>
      <stop offset=".73" stop-color="#8191a4"/><stop offset="1" stop-color="#27334a"/>
    </linearGradient>
    <linearGradient id="sail" x2=".35" y2="1"><stop stop-color="#ffa671"/><stop offset=".48" stop-color="${c.livery}"/><stop offset="1" stop-color="#913e45"/></linearGradient>
    <linearGradient id="metal" x2=".1" y2="1"><stop stop-color="#ffedcd"/><stop offset=".3" stop-color="#798498"/><stop offset=".65" stop-color="#39485e"/><stop offset="1" stop-color="#16233b"/></linearGradient>
    <linearGradient id="wing" x2="1" y2=".3"><stop stop-color="#35445a"/><stop offset=".25" stop-color="#8291a3"/><stop offset=".65" stop-color="#59667e"/><stop offset="1" stop-color="#29334d"/></linearGradient>
    <linearGradient id="glass" x2=".6" y2="1"><stop stop-color="#617990"/><stop offset=".4" stop-color="#152a42"/><stop offset="1" stop-color="#0e162a"/></linearGradient>
    <radialGradient id="prop"><stop stop-color="#1b2537" stop-opacity=".85"/><stop offset=".35" stop-color="#33445a" stop-opacity=".23"/><stop offset=".88" stop-color="#233041" stop-opacity=".38"/><stop offset="1" stop-color="#e4dbbb" stop-opacity=".28"/></radialGradient>
    <path id="hull" d="M37 87 Q67 82 110 81 L349 79 Q393 79 409 87 L439 106 Q467 111 479 122 Q486 134 452 140 Q405 145 364 144 L199 142 Q169 140 134 130 L45 103 Q22 94 37 87Z"/>
    <clipPath id="clipHull"><use href="#hull"/></clipPath>
  </defs>
  <g stroke="#1b263b" stroke-width="1.5" stroke-linejoin="round">
    <path d="M176 33 L208 33 L327 93 L237 94Z" fill="#8694a7"/>
    <path d="M171 32 L203 32 L332 90 L326 91Z" fill="#ffe7bd"/>
    <path d="M244 77 Q260 62 292 69 L327 72 L328 95 L275 97Z" fill="url(#metal)"/>
    <ellipse class="prop-wash" cx="330" cy="85" rx="8" ry="64" stroke="none" fill="url(#prop)" transform="rotate(-3 330 85)"/>
    <path d="M330 80 L353 86 L330 90Z" fill="url(#metal)"/>
    <path d="M52 93 L25 13 L68 13 Q78 14 82 24 L142 85Z" fill="url(#sail)"/>
    <path d="M26 14 H64 L70 17 L28 18Z" fill="#ffe6bf" stroke="none"/>
    <path d="M61 86 L39 17 M48 59 L96 55" stroke="#833a3b" opacity=".55" fill="none"/>
    <path d="M53 41 L94 35 L74 47 L59 48Z M60 53 L80 51 L67 60Z" fill="#fff5db" stroke="none"/>
    <path d="M80 80 L108 69 L136 80Z" fill="#df612f" stroke="none"/>
    <path d="M59 83 L99 72 L117 72 L101 84" fill="#f3dac5"/>
    <use href="#hull" fill="url(#body)" stroke-width="2.1"/>
    <g clip-path="url(#clipHull)" stroke="none">
      <path d="M36 81 L161 111 L439 115 L493 125 L489 140 L173 158 L31 102Z" fill="#202c43"/>
      <path d="M21 79 L160 106 L433 109 L487 120 L487 126 L431 117 L161 114 L26 88Z" fill="${c.livery}"/>
      <path d="M30 93 L158 120 L436 124 L485 131 L436 127 L156 123Z" fill="#e69e6b"/>
      <path d="M92 83 L373 79 Q399 79 417 92 L384 86 L99 87Z" fill="#fff8d9"/>
      <path d="M394 84 L402 84 L430 103 L421 103 L405 91 L397 91Z" fill="url(#glass)"/>
      <path d="M409 87 L440 105 L460 108 L433 104Z" fill="#122137"/>
      <path d="M385 90 L401 91 L416 103 L388 102Z M367 91 L380 90 L382 102 L368 102Z" fill="url(#glass)"/>
      <path d="M450 108 L486 119 L487 123 L468 119Z" fill="#23334d"/>
      <path d="M171 112 V138 M222 111 V141 M323 111 V143 M402 115 V145 M444 118 V140" stroke="#506079" stroke-width=".85"/>
      <path d="M375 80 L374 89 M361 87 L366 125 Q370 131 385 131 L390 131 L387 88 M136 89 L138 112 L155 117 L154 89Z" fill="none" stroke="#6b6d79" stroke-width=".95"/>
      ${Array.from({length:10},(_,i)=>`<rect x="${167+i*19}" y="91" width="10" height="12" rx="3" fill="url(#glass)"/><path d="M${168+i*19} 93h7" stroke="#42617b"/>`).join('')}
      <rect x="141" y="92" width="8" height="10" rx="2" fill="#28374d"/>
      <path d="M364 110 H374" stroke="#efe7d5" stroke-width="2"/>
      <path d="M26 90 L154 129 L193 140 L19 115Z" fill="#080f24" opacity=".5"/>
    </g>
    <path d="M24 89 L4 77 L30 75 L109 91 L97 96 L38 94Z" fill="url(#metal)"/>
    <path d="M8 77 L31 74 L110 91 L88 90Z" fill="#ffdeb4" stroke="none"/>
    <path d="M69 94 L30 111 L4 108 L34 91Z" fill="url(#wing)"/>
    <path d="M310 80 L306 70 L314 70 L319 80 M134 135 L135 120 L146 125Z" fill="#26324a"/>
    <path d="M246 126 L149 184 L99 180 L205 118 L289 116Z" fill="url(#wing)" stroke-width="2"/>
    <path d="M103 178 L208 117 L232 117 L114 180Z" fill="#ffdcc1" stroke="none"/>
    <path d="M110 174 L118 168 L135 168 L119 178Z" fill="${c.livery}" stroke="none"/>
    <path d="M207 120 L108 178 M132 179 L239 129 M175 149 L194 156 M119 169 L146 174" fill="none" stroke="#27334c"/>
    <path d="M113 178 L233 111 L305 111 L148 188 L95 187 L93 181Z" fill="url(#wing)" stroke-width="1.8"/>
    <path d="M119 179 L237 112 L290 112 L139 183 L96 182Z" fill="#344057" stroke="none"/>
    <path d="M130 182 L257 117 L274 117 L144 182Z" fill="#52617b" stroke="none"/>
    <path d="M93 179 Q126 183 150 184 L304 111 L321 116 L153 190 L96 188Z" fill="url(#metal)"/>
    <path d="M149 185 L307 112" stroke="#ffe0bf" stroke-width="3.3"/>
    <path d="M109 188 H91 L76 173 L95 174 L120 185Z" fill="${c.livery}"/>
    <path d="M76 173 L96 174 L112 180 L93 177Z" fill="#ffdec0" stroke="none"/>
    <path d="M229 121 Q254 106 293 109 L333 116 Q345 121 341 137 L327 148 L270 148 Q247 144 227 131Z" fill="url(#metal)" stroke-width="2"/>
    <path d="M226 122 Q266 100 332 116 L328 124 L247 124Z" fill="#ffebce" stroke="none"/>
    <path d="M237 126 L326 126 L326 132 L248 132Z" fill="${c.livery}" stroke="none"/>
    <path d="M273 148 L313 148 L307 153 L277 153Z" fill="#141e36"/>
    <path d="M251 132 L226 132 L209 138 L237 140Z" fill="#1e2439"/>
    <ellipse cx="331" cy="130" rx="11" ry="16" fill="#101c33"/>
    <ellipse class="prop-wash" cx="341" cy="130" rx="9" ry="76" stroke="none" fill="url(#prop)" transform="rotate(-4 341 130)"/>
    <path d="M337 55 Q345 66 350 131 Q356 194 346 206" fill="none" stroke="#fff1cd" stroke-width="1.8" opacity=".65"/>
    <path d="M334 122 Q353 124 362 133 Q353 140 334 138Z" fill="url(#metal)"/>
    <path d="M337 122 L352 126 L362 133 L338 129Z" fill="#fff2cb" stroke="none"/>
    <path d="M417 138 L421 145 M400 144 L396 151 L392 151 L390 144" stroke-width="2.2"/>
    ${c.id==='ember'? `<g transform="translate(390 160)">
      <path d="M-23-18H19L15-9H-18Z" fill="url(#metal)"/>
      <path d="M-18-11H18L13 8Q0 21-14 8Z" fill="#121c31" stroke="#ffe0ab" stroke-width="2"/>
      <circle r="10.5" stroke="#ff9f5e" fill="#304963" stroke-width="2"/>
      <circle r="6.8" fill="#101426"/><circle cx="-2" cy="-2" r="2.8" fill="#7aceea" stroke="none"/>
      <path class="camera-index" d="M0 -13V-7M-9 0H-5M9 0H5" stroke="#fff9cb" stroke-width="2.8"/>
    </g>`:''}
    <circle cx="89" cy="181" r="3" fill="#ff6239" stroke="#ffe7ba"/>
    <circle class="beacon-lamp" cx="29" cy="12" r="2.8" fill="#ff805a" stroke="none"/>
    <circle cx="460" cy="116" r="3" fill="#ffe7a7" stroke="none"/>
  </g></svg>`;
  return drawing.replaceAll('id="','id="'+prefix+'-')
    .replaceAll('url(#','url(#'+prefix+'-')
    .replaceAll('href="#','href="#'+prefix+'-');
}
