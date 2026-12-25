'use strict';
(() => {
 const style = `<style>
 .hb-work{width:100%;max-width:480px;margin:auto;padding:4px 12px;color:var(--text);line-height:1.4;container-type:inline-size}
 .hb-work .hb-shop{color:#ffd3a0;font:600 11px/1.5 var(--mono);letter-spacing:.11em;text-transform:uppercase}
 .hb-work h2{font:normal 1.65em/1.2 Georgia,serif;color:#fff4db;margin:2px 0 6px}
 .hb-work .hb-hint{margin:0 0 11px;min-height:2.8em;color:#ede8df}
 .hb-work .hb-desk{position:relative;isolation:isolate;border-radius:13px;overflow:hidden;
 background:repeating-linear-gradient(165deg,#36170b0f,transparent 1px,transparent 4px,#faac5320 5px,transparent 6px,transparent 11px),
 radial-gradient(ellipse at 32% 10%,#b77a43 0%,transparent 68%),linear-gradient(112deg,#69442e,#47291f);
 box-shadow:inset 0 0 24px #24110680,inset 0 1px 0 #fff0c04a,0 1px 0 #ffffff22}
 .hb-work .hb-art{display:block;width:100%;height:auto;pointer-events:none}
 .hb-work .hb-bags{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr}
 .hb-work .hb-bag{display:flex;align-items:flex-end;justify-content:center;padding:0 2px 8px;border-radius:12px}
 .hb-work .hb-bag span{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 10px;background:#ffe5b6;color:#352015;font-size:.95em;font-weight:600;
 border:1px solid #fff3d4;border-radius:7px;box-shadow:0 2px 0 #8e532e,0 3px 6px #33100380}
 .hb-work .hb-assist span{color:#fffbec;background:#1f4c71;border-color:#fff1b7;box-shadow:0 0 0 2px #1f4c71,0 3px 6px #33100380}
 .hb-work .hb-bag:is(:hover,:focus-visible) span{color:#352015;background:#fff5da}
 .hb-work .hb-bag:focus-visible{outline:3px solid #ffebac;outline-offset:-4px}
 .hb-work .hb-line{position:absolute;left:5.4%;width:89%;height:26.92%;border-radius:8px;
 display:flex;align-items:center;padding-left:2%;color:#214e77}
 .hb-work .hb-line span{display:grid;place-items:center;width:clamp(25px,8cqi,34px);aspect-ratio:1;border:1.5px solid;
 background:#fff3d8;border-radius:50%;font:700 1em var(--mono);box-shadow:0 2px 2px #53391338}
 .hb-work .hb-line:is(:hover,:focus-visible,[aria-pressed=true]) span{background:#1b4870;color:#fffbef}
 .hb-work .hb-line:hover{box-shadow:inset 0 0 0 2px #1b487078}
 .hb-work .hb-line:focus-visible{outline:3px solid #114674;outline-offset:-3px}
 .hb-work .hb-foot{margin-top:10px;display:flex;flex-wrap:wrap;justify-content:center;gap:7px}
 .hb-work .hb-foot button{min-height:42px}
 .hb-work .hb-key{display:flex;align-items:center;flex-wrap:wrap;gap:.6em;margin-bottom:8px;color:#ffefcf}
 .hb-work .hb-key strong{font:700 1.5em/1.35 var(--mono);letter-spacing:.09em;color:#ffcc90}
 .hb-work .hb-note{margin-top:9px;color:#ffe9c9}
 .hb-work .hb-note em{color:#ffd39e}
 .hb-work .hb-loaf,.hb-work .hb-heel{transition:transform .16s ease-out}
 .hb-work .hb-turn,.hb-work .hb-note-fold{transform-box:fill-box;transform-origin:center}
 .hb-work .hb-note-fold{transform-origin:bottom}
 @media(hover:hover) and (prefers-reduced-motion:no-preference){
  .hb-work .hb-desk:has([data-arg="loaf"]:hover) .hb-loaf,
  .hb-work .hb-desk:has([data-arg="heel"]:hover) .hb-heel{transform:translateY(-4px)}
 }
 body.quiet .hb-work .hb-loaf,body.quiet .hb-work .hb-heel{transform:none!important}
 @container(max-width:350px){
  .hb-work .hb-bag span{font-size:.88em;padding:6px;gap:4px}
  .hb-work .hb-foot button{padding-inline:10px}
 }
 @container(max-width:280px){.hb-work .hb-desk{margin-inline:-10px}}
 </style>`;

 const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
 const defs = `<defs>
  <linearGradient id="hb-paper" x2=".85" y2="1">
   <stop stop-color="#fff5cd"/><stop offset=".45" stop-color="#f7dfb0"/><stop offset="1" stop-color="#ce975a"/>
  </linearGradient>
  <linearGradient id="hb-slip" x2=".95" y2=".16">
   <stop stop-color="#e2c998"/><stop offset=".3" stop-color="#fff4cc"/><stop offset=".58" stop-color="#f5e3b8"/><stop offset="1" stop-color="#e6c591"/>
  </linearGradient>
  <linearGradient id="hb-fold" x2="0" y2="1">
   <stop stop-color="#fff6d8"/><stop offset=".12" stop-color="#ebc68b"/><stop offset=".84" stop-color="#f8dda6"/><stop offset="1" stop-color="#ca975a"/>
  </linearGradient>
  <radialGradient id="hb-egg" cx=".35" cy=".29" r=".72">
   <stop stop-color="#fff7ac"/><stop offset=".36" stop-color="#ffce3c"/><stop offset=".8" stop-color="#f89a1f"/><stop offset="1" stop-color="#ce6617"/>
  </radialGradient>
  <radialGradient id="hb-grease">
   <stop stop-color="#cc7b1d" stop-opacity=".38"/><stop offset=".8" stop-color="#bb6e13" stop-opacity=".14"/>
   <stop offset="1" stop-color="#b4651e" stop-opacity=".31"/>
  </radialGradient>
  <pattern id="hb-flax" width="31" height="27" patternUnits="userSpaceOnUse">
   <path d="M0 10l5 -1m18 13 3 2M8 3l2 1m5 7 3 1M9 20l5 2" stroke="#8f5e26" opacity=".19" stroke-width=".7"/>
   <path d="M14 5l5 1M6 17l-3 1m25-6-4 1" stroke="#fffde1" opacity=".45"/>
  </pattern>
 </defs>`;
 function paper(shape, fill='paper'){
  return `<path d="${shape}" transform="translate(2 5)" fill="#2f170c" opacity=".32"/>
   <path d="${shape}" fill="url(#hb-${fill})" stroke="#fff0c4" stroke-width=".8"/>
   <path d="${shape}" fill="url(#hb-flax)"/>`;
 }
 const wheat = `<g stroke="#935728" stroke-linecap="round" fill="#af6b30" stroke-width="1.2">
  <path d="M0 19V-19"/>${repeat(4,i=>`<path transform="translate(0 ${10-i*7})" d="M0 0Q-8 0 -9 -9Q0 -7 0 0Q8 0 9 -9Q0 -7 0 0"/>`)}
  <path d="M0 -16q-5 -6 0 -10q5 5 0 10"/>
 </g>`;
 // A woodcut of the mill loaf with its cut face showing.
 const stamp=`<g fill="#83451e" transform="rotate(-2)">
  <ellipse rx="57" ry="51" cy="3" stroke="#985e32" stroke-width="1.7" fill="none"/>
  <ellipse rx="53" ry="47" cy="3" stroke="#985e32" stroke-width=".9" fill="none" stroke-dasharray="2 2.5"/>
  <g transform="translate(-36 -9) rotate(-23) scale(.6)">${wheat}</g>
  <g transform="translate(36 -9) rotate(23) scale(.6)">${wheat}</g>
  <g transform="translate(-2 -11)" stroke="#83451e" stroke-linejoin="round" stroke-width="1.6">
   <path d="M-23 10V-2C-22 -15 -3 -20 11 -16Q25 -14 25 -2V9L-4 16Z" fill="#ba773b"/>
   <path d="M-23 10V-2C-23 -17 1 -11 1 1V15Z" fill="#f3d09a"/>
   <path d="M-14 -12L-7 -16M-6 -9L5 -16M1 -5L16 -13M5 1L21 -8" stroke="#ffe0a2" stroke-width="2.1"/>
   <path d="M5 9L22 4M5 5L22 0M-17 1l2 -1M-10 5h1M-6 2l1 1M-14 7l1 1" stroke-linecap="round"/>
  </g>
  <text y="23" font-size="16" font-family="Georgia,serif" font-weight="bold">Cinder Mill</text>
  <text y="36" font-size="8.5" letter-spacing="2">BAKERY</text>
 </g>`;
 const stain=`<g fill="url(#hb-grease)">
  <path d="M-33 -5Q-36 -21 -16 -22Q-3 -35 14 -19C35 -22 44 2 28 14Q23 31 5 24Q-17 31 -21 19Q-38 15 -33 -5Z"/>
  <circle cx="27" cy="-25" r="4"/><circle cx="31" cy="-33" r="2"/><circle cx="-24" cy="26" r="3"/>
 </g>`;
 function bag(heel, back){
  const shape='M-81 -82L-76 -89L-23 -87L17 -90L78 -87L82 -45L80 34L83 84L15 86L-77 85L-82 57L-80 6Z';
  return `<g class="${heel?'hb-heel':'hb-loaf'}"><g class="hb-turn"><g transform="${heel?'translate(321 124) rotate(7) scale(.8 .77)':'translate(116 112) rotate(-6)'}">
   ${paper(shape)}
   <path d="M-81 -82L-67 -62L-65 63L-77 85L-82 57M78 -87L67 -65L64 68L83 84Z" fill="#a76b30" opacity=".19"/>
   <path d="M-73 -55L-66 16L-70 47L-80 60M68 -59L72 11L67 65M-69 45L-50 37L-21 62M66 2L58 -3L61 -23" stroke="#bd894e" opacity=".46" fill="none"/>
   <path d="M-73 -50L-68 -12L-77 -25M69 66L62 30L80 6M-42 70L-19 64L-49 57" fill="#fffbed" opacity=".36"/>
   <path d="M-80 -61L80 -65L82 -57L-80 -53Z" fill="#804715" opacity=".19"/>
   <path d="M-78 -85L78 -87L81 -62L-79 -59Z" fill="url(#hb-fold)" stroke="#c79860"/>
   <path d="M-77 -81L52 -84M-80 -59L-4 -61L81 -62M-77 84L-65 66L64 68L82 83" fill="none" stroke="#fff4ce" stroke-width="1.5"/>
   <path d="M-78 83L-64 67L64 69L83 84" fill="#b87936" opacity=".26"/>
   <g transform="translate(-41 -75) rotate(-7)">
    <path d="M-9 0H9" stroke="#905a30" stroke-width="3.3" stroke-linecap="round"/>
    <path d="M-9 0H9" stroke="#fffae3" stroke-width="1.6"/>
   </g>
   ${back?`<path d="M-10 -59L-9 68H11L9 -60" fill="#ac7543" opacity=".26"/>
    <path d="M-42 30Q-3 25 39 29M-35 33L16 31" fill="none" stroke="#204a71" stroke-linecap="round"/>
    <text y="-8" font-size="21" font-family="Georgia,serif" font-style="italic">sliced like</text><text y="20" font-size="23" font-family="Georgia,serif" font-style="italic">a book</text>`:
   `${stamp}${heel?`<g transform="translate(34 33)">${stain}</g>`:''}
    <text x="25" y="-68" font-size="15" font-style="italic" font-family="Georgia,serif">${heel?'heel · 4C':'½ brown'}</text>`}
  </g></g></g>`;
 }
 function bags(back, known){
  const arrow=`<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M6 4L2 8L6 12M2 8H12A5 5 0 0 1 12 18H9"/></svg>`;
  const turn = (id,name) => button('hb-bag',id,`<span>${arrow}${name}</span>`,
   'hb-bag'+(known&&id==='heel'?' hb-assist':''),`aria-describedby="hb-guide" aria-label="Turn over the ${id==='heel'?'end piece':'half loaf'} bag"`);
  return `<div class="hb-desk">
   <svg class="hb-art" viewBox="0 0 440 260" aria-hidden="true" fill="#204a71" text-anchor="middle" font-family="monospace">
    ${defs}<g transform="translate(220 75) rotate(-2)">
     <path d="M-141 -50L136 -60L150 50L-140 65Z" fill="#264562" stroke="#708092"/>
     ${paper('M-144 -56H141V53L-42 55L-145 52Z','slip')}
     <text y="-33" font-size="13" letter-spacing="1.3">CINDER MILL · RIDER’S COPY</text>
     <path d="M-130 -23H130M-130 1H130M-130 25H130" fill="none" stroke="#447296" opacity=".6"/>
     <path d="M-140 36H140V54H-140Z" fill="url(#hb-fold)"/>
     <text y="19" font-size="13">4C · CABLE HOUSE</text>
    </g>
    ${repeat(15,i=>`<circle cx="${208+i*17%67}" cy="${144+i*29%66}" r="${.6+(i%3)*.65}" fill="#f7c77f" opacity=".8"/>`)}
    ${bag(false,back)}${bag(true,false)}
   </svg>
   <div class="hb-bags">${turn('loaf',back?'Turn it back':'Half loaf')}${turn('heel','End piece')}</div>
  </div>`;
 }

 const wheel = x => `<g transform="translate(${x} 7)">
  <circle r="16"/><circle r="2" fill="#214d77"/>
  ${repeat(6,i=>`<path transform="rotate(${i*30})" d="M-15 0H15" stroke-width=".7"/>`)}
 </g>`;
 const rear = `<g fill="none" stroke="#214d77" stroke-linecap="round" stroke-width="2.5">
  ${wheel(-27)}<path d="M-27 7L-10 -13L0 7H-27M-10 -13H1M-10 -13L-14 -20H-22M-23 -20H-9M-47 -12H-24"/>
 </g>`;
 const front = `<g fill="none" stroke="#214d77" stroke-linecap="round" stroke-width="2.5">
  ${wheel(27)}<path d="M0 7L17 -13H0M27 7L14 -21H24Q30 -21 27 -16"/><circle cy="7" r="4"/>
 </g>`;
 const marks = [wheat,`<g fill="none" stroke="#214d77" stroke-width="2">
  <path d="M-18 -9H11V2Q10 14 -5 14T-18 2ZM11 -6Q29 -9 22 2Q19 7 11 5M-22 17H20M0 -14Q-5 -17 0 -22M-8 -14Q-13 -17 -8 -22"/></g>`,rear];
 const rows = ['ear of wheat','cup of tea','back wheel of the bicycle'];
 const level = n => 60 + (n-1)*70;
 // Each sheet carries only part of each letter. The bicycle and the carbon
 // strokes use the same registration point, at the crank of the bicycle.
 const offsets=[75,136,197];
 const carbon=[
  ['M-13 9L-4 3M5 -12H13','M-12 -6H4M-5 13L9 7','M-13 9L-4 6M2 -14H11'],
  ['M-11 0H-1M6 -11L13 -10','M1 -10H10M-4 9H2','M-10 -12L-7 -4M1 5H10'],
  ['M-10 -14V-5M-10 6V14M-10 3L-2 -4M3 5L10 14',
   'M-10 -14H0Q10 -14 10 -7M-10 0H0M10 7Q10 14 0 14H-10',
   'M-10 -14V-4M-10 7V14M0 -14Q10 -14 10 -7T0 0M0 14Q10 14 10 7']
 ];
 const wax=['M-10 -5V6M-2 -4L9 -14M-3 -3L3 5',
  'M-10 -14V14M10 -7Q10 0 0 0Q10 0 10 7','M-10 -4V7M-10 -14H0M-10 0H0Q10 0 10 7M-10 14H0'];
 const strokes = (parts,ink) => `<g stroke="${ink}" stroke-width="4.6" stroke-linecap="round" fill="none">
  ${parts.map((d,i)=>`<path transform="translate(${offsets[i]} 0)" d="${d}"/>`).join('')}
 </g>`;
 function sleeve(){
  const windows=offsets.map(x=>`M${x-21} -22h42v44h-42z`).join(' ');
  const outline='M0 -32L92 -34L131 -32L251 -33L248 32L184 31L94 34L1 32Z';
  return `<path d="${outline}" transform="translate(2 3)" fill="#6c3e1a" opacity=".16"/>
   <path d="${outline} ${windows}" fill="url(#hb-paper)" fill-rule="evenodd" stroke="#bc935f"/>
   <path d="${outline}" fill="url(#hb-flax)"/>
   <path d="M1 -31L130 -31L249 -32M4 31L176 29L246 30" stroke="#fffae4" fill="none" stroke-width="2"/>
   <path d="M246 31L233 23L234 -29L249 -32Z" fill="#9f632a" opacity=".23"/>
   ${offsets.map(x=>`<g transform="translate(${x} 0)">
    <path d="M-21 22V-22H21" stroke="#80512c" opacity=".7" fill="none" stroke-width="2.1"/>
    <path d="M-21 23H22V-22" stroke="#fff9db" fill="none" stroke-width="2"/>
    <path d="M-20 1L0 -21H12L-20 12ZM-9 22L20 -10V-4L-3 22Z" fill="#fffdf3" opacity=".32"/>
   </g>`).join('')}
   <g transform="translate(24 -6) scale(.71)">${stain}</g>
   ${front}${strokes(wax,'#123e69')}`;
 }
 // When the two halves meet, the top folds fall back to show the rider’s note.
 const breakfast=`<g class="hb-note-fold">
  <path d="M25 29L409 31L415 163L31 167Z" fill="#795532" opacity=".22"/>
  <path d="M22 30L413 28L417 157L407 162L285 161L107 163L24 161Z" fill="url(#hb-slip)"/>
  <path d="M22 30L413 28L417 157L407 162L285 161L107 163L24 161Z" fill="url(#hb-flax)"/>
  <path d="M24 33H413M26 160L412 158" stroke="#fff9dc" stroke-width="2"/>
  <path d="M26 94L415 91V96H26Z" fill="#a07441" opacity=".18"/>
  <path d="M26 96L415 95M173 82L390 81M173 117L390 116" stroke="#6b8da2" opacity=".42"/>
  <g transform="translate(98 95) rotate(-13)">
   <circle r="53" fill="#fffae2" stroke="#54718a" stroke-width="2"/>
   <circle r="47" fill="none" stroke="#54718a" stroke-width="1.5" stroke-dasharray="3 4"/>
   <path d="M-31 -8C-47 -40 26 -49 33 -21Q35 -14 30 -9L32 27L-30 30Z" fill="#c47b36" stroke="#853f1a" stroke-width="2"/>
   <path d="M-27 -9C-41 -33 20 -43 29 -21Q31 -14 26 -9L27 23L-26 26Z" fill="#ffda91" stroke="#9e6126"/>
   <path d="M-25 -5C-29 -14 -11 -25 0 -21Q21 -26 22 -6Q34 7 15 14Q6 23 -6 15Q-27 21 -22 5Z" fill="#fffdf3" stroke="#b87730" stroke-width="1.4"/>
   <ellipse rx="12" ry="11" cy="-3" fill="url(#hb-egg)"/>
   <path d="M-7 -6Q-5 -10 -1 -10" stroke="#fff8b6" stroke-width="2.6" stroke-linecap="round" fill="none"/>
   <path d="M-18 9l2 -1M15 5l1 1M-18 -9l2 1M-5 12l2 -1M16 -13h2" stroke="#9e6126" stroke-linecap="round" stroke-width="1.7"/>
  </g>
  <g transform="translate(278 92) rotate(-3)" font-family="Bradley Hand,Segoe Print,Georgia,serif" font-size="22" font-style="italic">
   <text y="-15">I keep salt in</text><text y="17">my saddlebag now.</text>
   <path d="M-42 28Q2 24 75 29M8 31Q56 28 68 32" stroke="#214d77" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(52 200) rotate(-8)">
   <circle r="17" stroke="#214d77" stroke-width="1.8" fill="none"/>
   <text y="6" font-size="17" font-weight="bold">4C</text>
  </g>
 </g>`;
 function slip(line, solved){
  const y=level(line||2);
  return `<div class="hb-desk">
   <svg class="hb-art" viewBox="0 0 440 260" aria-hidden="true" font-family="monospace" text-anchor="middle" fill="#214d77">
    ${defs}
    <path d="M19 11L399 7L410 19L423 249L34 251L15 242Z" fill="#253b52" stroke="#6684a0"/>
    ${paper('M20 11L209 9L409 12L419 19L417 243L330 249L23 246L20 192L23 155Z','slip')}
    <text x="216" y="24" font-size="11" letter-spacing="2">CINDER MILL  /  RIDER’S COPY  /  4C</text>
    <path d="M73 30V234M31 95H406M31 165H406M31 235H406" fill="none" stroke="#487394" opacity=".55"/>
    <path d="M26 94L416 91V96H26ZM25 165L417 161V166H25Z" fill="#674119" opacity=".12"/>
    <path d="M24 96H416M24 166H416" stroke="#fff9d9" stroke-width="1.5"/>
    <path d="M150 31V233M194 31V233M255 31V233M316 31V233M377 31V233" stroke="#396586" opacity=".27" stroke-dasharray="3 3"/>
    ${marks.map((mark,i)=>`<g transform="translate(150 ${level(i+1)})">
     <g transform="translate(${i===2?0:-35} 0)">${mark}</g>${strokes(carbon[i],'#265579')}
    </g>`).join('')}
    ${solved?breakfast:''}
    <g class="hb-sleeve" transform="translate(${line?150:161} ${y}) rotate(${line?0:-4})">${sleeve()}</g>
   </svg>
   ${solved?'':rows.map((name,i)=>button('hb-align',i+1,`<span>${i+1}</span>`,'hb-line',
    `style="top:${(level(i+1)-35)/2.6}%" aria-label="Line ${i+1}, ${name}" aria-describedby="hb-guide" aria-pressed="${line===i+1}"`)).join('')}
  </div>`;
 }
 function instruction(back,heel,line,known){
  if(heel){
   if(line===1)return 'The wheat and the wheel don’t join. Try the line with the back half of a bicycle.';
   if(line===2)return 'The front wheel’s in the tea. Look for its back wheel on the line below.';
   return 'A front wheel in blue ink. Pick a line on the old carbon slip to join the two halves of the bicycle.';
  }
  if(back)return 'Just flour and “sliced like a book”. Try the little bag Nell asked them to wrap separately.';
  return known?'Pip remembers the fried egg went on the heel. Turn over the end-piece bag.':
   'Half a brown loaf. One end piece wrapped separately. Turn over the bag Nell took back down to the cyclist.';
 }
 function render({state,known,solved}){
  const heel=solved||state.bag==='heel', back=state.bag==='loaf';
  const line=solved?3:[1,2].includes(state.line)?state.line:0;
  return `<section class="hb-work" aria-label="Cinder Mill delivery slip">${style}
   <div class="hb-shop">Cinder Mill Bakery · 4C</div>
   <h2>The second bag</h2>
   <div id="hb-guide" class="${solved?'hb-key':'hb-hint'}" role="status">${solved?
    '<strong>KBB</strong> Knock · Ring · Ring':instruction(back,heel,line,known)}</div>
   ${heel?slip(line,solved):bags(back,known)}
   ${solved?`<p class="hb-note">Nell would fry an egg, slip it onto the heel and run it down to the cyclist. Under the fold, in the rider’s hand, <em>“I keep salt in my saddlebag now.”</em></p>`:''}
   <div class="hb-foot" role="group" aria-labelledby="hb-guide">
    ${solved?button('house-use','bakery','Put on the line','primary'):heel?button('hb-bag','','Both bags','soft'):''}
    ${button('house-back','','Back to housephone','soft')}
   </div>
  </section>`;
 }
 // Motion is purely decorative. The new state and its controls are already live.
 function settle(root,previous,change){
  if(root.closest('.quiet,.asleep')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const place = line => line?`translate(150px,${level(line)}px)`:'translate(161px,130px) rotate(-4deg)';
  const glide = (selector,from,to) => root.querySelector(selector)?.animate?.(
   [{transform:from},{transform:to}],{duration:225,easing:'cubic-bezier(.17,.72,.28,1)'});
  if(change.line){
   glide('.hb-sleeve',place(previous),place(change.line));
   if(change.line===3)glide('.hb-note-fold','scaleY(.08)','scaleY(1)');
  }else if(change.bag==='heel'){
   glide('.hb-sleeve','translate(226px,100px) rotate(9deg)',place(0));
  }else{
   glide('.hb-loaf .hb-turn','scaleX(.18) rotate(-4deg)','scaleX(1)');
  }
 }
 // Housephone replaces the entire window after a move. Keep keyboard focus on the paper.
 function move(change,won,el){
  const keyboard=el?.matches?.(':focus-visible'), bread=view('house').bread;
  const previous=[1,2].includes(bread.line)?bread.line:0;
  Object.assign(bread,change);
  window.housePart('bread',won);
  if(!el)return;
  const root=document.querySelector('.hb-work');
  if(!root)return;
  if(keyboard){
   const next=won?'[data-do="house-use"]':change.line?'.hb-line[aria-pressed="true"]':
    change.bag==='heel'?'.hb-line':change.bag==='loaf'?'[data-arg="heel"]':'.hb-bag';
   root.querySelector(next)?.focus();
  }
  settle(root,previous,change);
 }
 Object.assign(actions,{
  'hb-bag'(bag,el){
   if(!['loaf','heel',''].includes(bag))return;
   move({bag:bag==='loaf'&&view('house').bread.bag==='loaf'?'':bag,line:0},false,el);
  },
  'hb-align'(id,el){
   const line=Number(id);
   if(view('house').bread.bag!=='heel'||![1,2,3].includes(line))return;
   move({line},line===3,el);
  }
 });
 window.HouseBread={render};
})();
