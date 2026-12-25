// Housephone's bell board. All artwork and switch positions use the same 264 × 440 grid.
(() => {
  const stations = [
    { id:'door', name:'4C · Front door', detail:'Milo in the hallway', y:92, side:'east' },
    { id:'four', name:'4B · Neighbour', detail:'Cable House', y:174, side:'west' },
    { id:'bakery', name:'Cinder Mill', detail:'Bakery', y:269, side:'east' },
    { id:'wash', name:'Washhouse Six', detail:'By the water', y:361, side:'west' }
  ];
  const runs = [
    ['door','four','M88 92 C88 144 176 115 176 174'],
    ['door','bakery','M88 92 C88 158 155 131 155 174 S88 220 88 269'],
    ['four','wash','M176 174 C176 223 109 221 109 269 S176 301 176 361'],
    ['bakery','wash','M88 269 C88 338 176 311 176 361']
  ];

  const css = `<style>
    .house-map {
      position:relative; isolation:isolate; overflow:hidden; min-width:0;
      flex:none; width:100%; max-width:285px; aspect-ratio:3/5; min-height:360px; max-height:475px;
      margin-inline:auto; border-radius:12px; background:#142943; container-type:inline-size;
      box-shadow:0 0 0 1px #e6ecff26;
    }
    .house-map .hm-scene {position:absolute; inset:0; width:100%; height:100%; pointer-events:none}
    .house-map .hm-stop {
      position:absolute; width:75%; min-height:46px; transform:translateY(-50%);
      display:flex; align-items:center; padding:0; margin:0; background:none; border:none;
      text-align:left; color:#f4f4ed; font:500 13px/1.2 var(--sans,system-ui);
      --hm-trim:#ffcf80; --hm-ink:#492f20; --hm-sub:#ffd190;
    }
    .house-map .hm-east {right:0}
    .house-map .hm-west {left:0; flex-direction:row-reverse}
    .house-map .hm-stop::before {content:""; position:absolute; inset:0 -18px}
    .house-map .hm-locked {--hm-trim:#8099b1; --hm-ink:#e0e9f4; --hm-sub:#bccce0}
    .house-map .hm-answered {--hm-trim:#8fe0cc; --hm-ink:#113d40; --hm-sub:#9ae5d4}
    /* Center each cap one ninth of the way into its button, at x=88 or x=176. */
    .house-map .hm-post {width:calc(200% / 9); flex:none; display:grid; place-items:center}
    .house-map .hm-cap {
      display:grid; place-items:center; width:24px; height:24px; border-radius:50%;
      background:linear-gradient(155deg,#fff6,transparent 55%,#3c260925),var(--hm-trim);
      color:var(--hm-ink); border:1px solid #fff6;
      box-shadow:0 0 0 2px #172338,0 2px 0 2px #091528,inset 0 -2px #21152435;
    }
    .house-map .hm-locked .hm-cap {background:#223754; border-color:var(--hm-trim)}
    .house-map .hm-name {
      display:flex; flex:1; min-width:0; flex-direction:column; gap:2px; margin:0 9px;
      border:1px solid var(--hm-trim); border-radius:8px; padding:5px 9px 6px;
      background:linear-gradient(165deg,#213756fa,#101e34fa);
      box-shadow:0 2px 0 #081324,0 4px 8px #08112255,inset 0 1px #ffffff18;
    }
    .house-map .hm-title {font-weight:650; letter-spacing:-.01em}
    .house-map .hm-detail {color:var(--hm-sub); font-size:11.5px}
    .house-map .hm-current .hm-cap {outline:2px solid #ffeabd; outline-offset:3px}
    .house-map .hm-current .hm-name {
      color:#352317; background:linear-gradient(160deg,#fff1c8,#ffbd72);
      border-color:#fff1cc; box-shadow:0 2px 0 #834e35,0 4px 10px #0f172966;
    }
    .house-map .hm-current .hm-detail {color:#624126}
    .house-map .hm-stop:focus-visible {outline:none}
    .house-map .hm-stop:focus-visible .hm-name {outline:2px solid white; outline-offset:3px}
    .house-map .hm-stop:hover .hm-name {border-color:#fff6d7; transform:translateY(-1px)}
    .house-map .hm-stop:is(:hover,:focus-visible) .hm-cap {outline:2px solid #fff6d7; outline-offset:2px}
    .house-map .hm-stop:active .hm-name {transform:translateY(1px)}
    @container (max-width:245px) {
      .house-map .hm-name {padding-inline:6px; margin-inline:6px}
      .house-map .hm-title {font-size:12px}
      .house-map .hm-detail {font-size:11px}
    }
    @container (max-width:205px) {
      .house-map .hm-detail {display:none}
      .house-map .hm-name {justify-content:center; min-height:41px; overflow-wrap:anywhere}
      .house-map .hm-cap {width:20px; height:20px}
    }
  </style>`;

  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
  const gradient = (id, colors) => `<linearGradient id="hm87-${id}" x2="0" y2="1">
    ${colors.map((c,i) => `<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}
  </linearGradient>`;
  const defs = `<defs>
    ${gradient('sky',['112749','555989','b3718f','ffad7c','ffdb92'])}
    ${gradient('moon',['ffffe2','ffe8ad','ffbc82'])}
    ${gradient('walls',['455884','293d62','172c49'])}
    ${gradient('pane',['fff3bd','ffbf6a','c26849'])}
    ${gradient('slate',['5a698b','344e72','25344f'])}
    ${gradient('hall',['573744','a5604c','de965c'])}
    ${gradient('cloth',['fff1c8','d6ac93','97808c'])}
    ${gradient('bay',['477992','214c6b','102743'])}
    <radialGradient id="hm87-lamp">
      <stop stop-color="#ffdd80" stop-opacity=".85"/>
      <stop offset=".45" stop-color="#ff9a4f" stop-opacity=".33"/>
      <stop offset="1" stop-color="#e87b41" stop-opacity="0"/>
    </radialGradient>
    <pattern id="hm87-tile" width="7" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 0H7V6H0Z" fill="#d4c2a2"/><path d="M0 6V0H7" fill="none" stroke="#847571" stroke-opacity=".5"/>
    </pattern>
    <pattern id="hm87-brush" width="53" height="41" patternUnits="userSpaceOnUse">
      <path d="${repeat(37,i => `M${i*29%53} ${i*i*7%41}l${i%7+1} -.6-.8 1.2Z`)}" fill="#ffefc0" opacity=".12"/>
      <path d="${repeat(31,i => `M${i*17%53} ${i*31%41}l${i%9+1} .5-2 1Z`)}" fill="#061334" opacity=".15"/>
    </pattern>
    <g id="hm87-window">
      <circle cx="8" cy="11" r="22" fill="url(#hm87-lamp)" opacity=".55"/>
      <path d="M-2-2H18V24H-2Z" fill="#13243e"/>
      <path d="M0 0H16V21H0Z" fill="url(#hm87-pane)"/>
      <path d="M0 0Q5 7 1 17L5 21H0ZM16 0Q11 9 15 14L12 21H16Z" fill="#b45342" opacity=".65"/>
      <path d="M8 0V22M0 7H16" stroke="#563b46" stroke-width="1.5"/>
      <path d="M-3 23H19" stroke="#948092" stroke-width="2"/>
    </g>
    <g id="hm87-light">
      <circle r="16" fill="url(#hm87-lamp)"/>
      <path d="M-5 0H5" stroke="#ffd799" opacity=".8"/><circle r="1.7" fill="#fff6c1"/>
    </g>
  </defs>`;

  // Merrow's two orbital tracks, the launch tower and a lone night heron.
  const sky = `<path fill="url(#hm87-sky)" d="M0 0H264V85H0Z"/>
    <path d="M16 12h1m19 3h.5m18-6h1m6 11h.5m30-13h1m7 16h1m8-13h.5m14 4h1m9 10h1m11-17h1m10 11h.5m15-13h1m17 10h.6m18-8h1m8 16h.8m29-14h.6m9 15h1"
      stroke="#ffe8cb" stroke-linecap="round"/>
    <path d="M0 61Q94 1 267 -2M0 64Q94 4 267 1" stroke="#fddac4" stroke-width=".6" opacity=".5" fill="none"/>
    <use href="#hm87-light" transform="translate(145 11) scale(.7)"/>
    <circle cx="181" cy="38" r="52" fill="url(#hm87-lamp)" opacity=".55"/>
    <circle cx="181" cy="38" r="16" fill="url(#hm87-moon)"/>
    <path d="M5 31L53 25 36 29 60 29 21 34ZM114 43Q129 38 138 40T170 45L122 46M158 50L194 43Q207 40 242 47L201 46Z" fill="#ffb394" opacity=".7"/>
    <path d="M131 48l19-2 28 1-15 2ZM180 55l31-5 36 1-15 2-17-1Z" fill="#ffd198" opacity=".75"/>
    <path d="M0 72L43 54 62 61 82 54 130 79 168 66 192 73 219 59 264 74V126H0Z" fill="#71567a"/>
    <path d="M216 76L230 25 239 22 248 76ZM102 76V58H107V75L111 73V64H115V75H131V69H147V77H154V73H164V88H102Z" fill="#534770"/>
    <path d="M233 21V10M236 21V15M223 30L244 27M220 35L243 32M234 24L231 65" fill="none" stroke="#3b3c60" stroke-width="1.4"/>
    <path d="M232 30L229 65M236 29L239 62" fill="none" stroke="#fdad7a" stroke-dasharray="2 3"/>
    <use href="#hm87-light" transform="translate(233 10) scale(.62)"/>
    <path d="M0 67L62 62 84 78 122 73 169 99 185 85 210 83 255 57 264 61V120H0Z" fill="#3c4369"/>
    <path d="M0 15Q75 75 119 35Q207 109 268 27M0 19Q75 80 119 37Q211 112 268 35" fill="none" stroke="#182941"/>
    <path d="M119 25V91M110 33H128M113 28H125M112 30V36M126 30V37" fill="none" stroke="#1b2b48" stroke-width="2"/>
    <use href="#hm87-light" transform="translate(119 24) scale(.8)"/>
    <path d="M18 19C3 8 38 15 44-1L70-2Q60 5 41 6T26 20Z" fill="#ebafaa" opacity=".23"/>
    <path d="M66 27L72 22Q76 18 80 22Q74 14 82 14L90 16 82 17C78 18 88 24 78 26Z" fill="#122039"/>
    <path d="M76 25L75 32M79 25L78 32" stroke="#16223c"/><circle cx="82" cy="15.4" r=".7" fill="#ffd589"/>`;

  function flight(x,y,dir,steps) {
    return `<g transform="translate(${x} ${y}) scale(${dir} 1)">
      <path d="${repeat(steps,i => `M${i*6} ${i*7}h41v8h-41Z`)}" fill="#2c4868" stroke="#182d49"/>
      <path d="${repeat(steps,i => `M${i*6} ${i*7}h41l-6-4h-41Z`)}" fill="#61819d"/>
      <path d="${repeat(steps,i => `M${i*6} ${i*7}h${14+i%4*4}m4 0h${8-i%3}`)}" stroke="#b4bbc3" stroke-opacity=".72"/>
      <path d="M0 0L${steps*6} ${steps*7}" stroke="#122740" stroke-width="4"/>
      <path d="M0 0L${steps*6} ${steps*7}" stroke="#8ca8b8" stroke-width="1.5"/>
    </g>`;
  }
  const street = `<path d="M0 109L115 84 153 126 264 91V400H0Z" fill="url(#hm87-walls)"/>
    <path d="M-10 116L116 119 183 182 47 282 166 383H-10Z" fill="#162844"/>
    <path d="M264 192L169 198 88 267 174 376 264 356Z" fill="#233957"/>
    <path d="M122 196H197V204H122ZM66 291H128V303H66Z" fill="#526788"/>
    ${flight(77,122,1,11)}${flight(187,203,-1,13)}${flight(79,302,1,13)}
    <path d="M0 122H82V223H0ZM195 197H264V324H195Z" fill="url(#hm87-walls)"/>
    <path d="M0 116H82V142L56 126H0ZM195 196H264V204L195 218ZM0 295H94V332L60 315H0Z" fill="#0c1932" opacity=".58"/>
    <path d="M70 116V205M73 122V203M203 201V297M254 146V293" stroke="#14263d" stroke-width="3"/>
    <path d="M69 118V205M202 201V297M253 146V293" stroke="#76809b"/>
    ${[7,37,206,237].map((x,i) => `<use href="#hm87-window" x="${x}" y="${i<2?127:210}"/>`).join('')}
    <path d="M0 198H88V204H0ZM182 295H264V302H182Z" fill="#101e38"/>
    <path d="M0 199H88M182 295H264" stroke="#8da2b4" stroke-width="2"/>
    <path d="M0 306H77L98 334H0Z" fill="#435e7c"/>
    <path d="M0 329L98 336 110 351H0ZM0 309H72V312H0Z" fill="#1e3755"/>
    <path d="M0 320L84 325M0 333L97 339" stroke="#8c96a0"/>
    <path d="M0 343V321H90M3 336V320M29 339V320M55 340V320M81 341V320" fill="none" stroke="#10213a" stroke-width="2.5"/>
    <path d="M0 319H90" stroke="#f6af75" stroke-width="1.2"/>`;

  const homes = `<path d="M0 68L29 32 84 31 116 68Z" fill="#16253f"/>
    <path d="M0 67L29 32 82 32 59 66Z" fill="url(#hm87-slate)"/>
    <path d="M6 62L31 32H84L113 63M8 57H65M15 49H70M22 41H76" fill="none" stroke="#74869c"/>
    <path d="M32 32L9 63M48 32L25 63M64 32L41 63" stroke="#1b314f" stroke-width="2"/>
    <path d="M15 42V20H27V37L24 42ZM12 19H30V24H12Z" fill="#182945"/>
    <path d="M12 19H30M16 27H22M21 32H27M31 31H85L108 54" fill="none" stroke="#e5a078" stroke-width="1.2"/>
    <path d="M70 60L71 49 82 39 94 49 94 60Z" fill="#344660"/>
    <use href="#hm87-window" transform="translate(78 46) scale(.58)"/>
    <path d="M65 52L82 39 98 52" stroke="#132038" fill="none" stroke-width="3"/>
    <path d="M0 64H112V120H0ZM150 139H264V200H150Z" fill="#162138"/>
    <path d="M0 69H105V114H0Z" fill="url(#hm87-hall)"/>
    <path d="M157 145H264V194H157Z" fill="url(#hm87-hall)"/>
    <path d="M0 91H105V114H0ZM157 172H264V194H157Z" fill="#3d3b4a"/>
    <path d="M0 93H105M157 174H264" stroke="#e28c53" stroke-width="1.5"/>
    <path d="M0 108L105 110V114H0ZM157 189L264 188V194H157Z" fill="#b77148"/>
    <path d="M0 114H107M157 194H264" stroke="#d89a68" stroke-width="2"/>
    <path d="M0 63H114M148 140H264" stroke="#7f91ac" stroke-width="3"/>
    <path d="M150 138L184 105H274V138Z" fill="url(#hm87-slate)"/>
    ${[172,203,234].map(x => `<path d="M${x} 135l25-28" stroke="#425777" stroke-width="2"/>`).join('')}
    <path d="M159 130H264M168 121H264M181 111H264" stroke="#192f4c" stroke-width="2"/>
    <path d="M158 129H194M201 129H238M171 120H181M182 111H259" stroke="#8292a8"/>
    <path d="M214 135L227 118H249L237 135Z" fill="#172944"/>
    <path d="M218 133L228 120H245L236 133Z" fill="url(#hm87-pane)"/>
    <path d="M227 133L237 119M223 127H241" stroke="#603e40"/>
    <path d="M-3 116Q74 153 156 119M55 116Q92 132 147 114" fill="none" stroke="#16223a" stroke-width="1.4"/>
    <use href="#hm87-window" x="9" y="77"/><use href="#hm87-window" x="231" y="154"/>
    <path d="M0 247L28 215H83L112 247Z" fill="url(#hm87-slate)"/>
    <path d="M-3 234L24 212H85L110 235H105L82 216H26L6 234Z" fill="#192d49"/>
    <path d="M30 214L14 233M40 214L28 233M51 214L45 233M62 214V233M76 214L85 233" stroke="#7894a6" stroke-width="1.5"/>
    <path d="M0 239H109V301H0Z" fill="#543443"/>
    <path d="M0 251H48V290H0Z" fill="url(#hm87-pane)"/>
    <path d="M0 277H48M22 251V291M0 290H49" stroke="#6e3933" stroke-width="3"/>
    ${repeat(10,i => `<path d="M${i*11} 233h11v14q-5 7-11 0Z" fill="${i%2?'#b74b42':'#f1c698'}"/>`)}
    <path d="M0 233H110M0 245H110" stroke="#723b42" stroke-width="2"/>
    <path d="M0 234H110M0 244H110" stroke="#ffdfa1" opacity=".65"/>
    <path d="M0 297H111" stroke="#c68e67" stroke-width="3"/>
    <path d="M147 330L177 305H260L277 330Z" fill="#1a354e"/>
    <path d="M150 329H264V391H150Z" fill="url(#hm87-tile)"/>
    <path d="M148 325H264V339H148Z" fill="#175064"/>
    <path d="M226 325H247V339H226Z" fill="#b4533b"/>
    <text x="236.5" y="336" fill="#fff2ce" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="11">06</text>
    <path d="M155 327H221M155 336H221M251 327H264M251 336H264" stroke="#7ca8a3"/>
    <use href="#hm87-window" x="228" y="345"/><path d="M149 388H264" stroke="#203c51" stroke-width="6"/>`;

  const shore = `<path d="M0 391H264V440H0Z" fill="url(#hm87-bay)"/>
    <path d="M0 389H264V396H0Z" fill="#101f38"/>
    <path d="M0 388H264" stroke="#a1acac" stroke-width="2"/>
    <path d="M9 406h41m-22 8h26m-59 12h38m77 2h48m-87-21h48m23 6h13m33 18h23m20-18h40" stroke="#70b4c6" stroke-opacity=".6"/>
    <path d="M226 398h21m-24 3h31m-25 4h13m-9 5h17m-24 5h21m-22 7h8m7 4h9m-19 9h11" stroke="#ffca7b" stroke-width="2" opacity=".8"/>`;

  // The cutaways keep the two callers just outside the edges of the brass switches.
  const tenants = `<path d="M37 69V77M223 145V154" stroke="#432d34" stroke-width="1.5"/>
    <path d="M31 78Q37 69 43 78ZM217 155Q223 146 229 155Z" fill="#273346"/>
    <use href="#hm87-light" x="37" y="79"/><use href="#hm87-light" x="223" y="156"/>
    <path d="M7 111L5 104H17L15 111ZM249 190L247 183H260L258 190Z" fill="#c36b43"/>
    <path d="M11 105Q0 101 2 96Q9 96 11 103Q9 88 14 92L13 101Q16 94 22 96Q22 100 11 105ZM254 184Q244 178 248 174Q253 176 254 182Q250 166 257 169L255 181Q259 172 264 174Q263 179 254 184Z" fill="#254642"/>
    <g transform="translate(36 113)">
      <ellipse cx="0" rx="13" ry="1.6" fill="#432c36" opacity=".8"/>
      <path d="M-5-14L4-13 6-2 10 0H2L0-10-4-2-2 0H-10L-7-3Z" fill="#121d32"/>
      <path d="M-4-23Q1-27 4-23L7-12-7-10Z" fill="#264562"/>
      <path d="M-4-23L-6-12-10-15-7-22ZM2-24L6-23 9-16 5-15Z" fill="#18324a"/>
      <path d="M-2-27Q-3-32 4-30L6-27 5-25 2-24 2-22-2-23Z" fill="#f3b373"/>
      <path d="M-3-25Q-8-30-3-32T5-31L4-29 1-29 0-26Z" fill="#281e28"/>
      <path d="M-5-24L3-25 4-22-3-21-9-18Z" fill="#da6848"/>
      <path d="M3-20L13-21 11-11 5-10Z" fill="#de8f51"/>
      <path d="M5-20L4-24 7-22 8-27 10-22 13-23 11-20Z" fill="#f9d487"/>
      <path d="M-5-19L-2-15 8-14" stroke="#426681" stroke-width="3" fill="none"/>
      <circle cx="9" cy="-14" r="1.6" fill="#f8b874"/>
    </g>
    <g transform="translate(235 193)">
      <path d="M-9-17Q-5-22 9-19L11-4H-9Z" fill="#783b3e"/>
      <path d="M-6-5V1M8-5V1" stroke="#342e39" stroke-width="2.7"/>
      <path d="M-1-20Q-5-24 0-27Q5-28 4-22L3-19Z" fill="#e69f68"/>
      <path d="M-4-24Q-2-30 3-27T4-20L1-24Z" fill="#efe0b3"/>
      <path d="M0-20Q8-18 6-8H-4L-6 0H-12L-9-3-9-11-3-13Z" fill="#233949"/>
      <path d="M-10-4H11V-12Q7-14 5-9H-10Z" fill="#a24a3f"/>
      <path d="M-17 1L-14-14Q-14-16-11-15M-13 1L-10-14Q-10-16-7-15" stroke="#efbc7c" stroke-width="1.6" fill="none"/>
    </g>`;

  const bread = `<circle cx="25" cy="271" r="35" fill="url(#hm87-lamp)" opacity=".55"/>
    <path d="M10 250V258M35 250V258" stroke="#492734" stroke-width="1.6"/>
    <path d="M5 260Q10 251 15 260ZM30 260Q35 251 40 260Z" fill="#743832"/>
    <use href="#hm87-light" x="10" y="261"/><use href="#hm87-light" x="35" y="261"/>
    <path d="M1 275Q1 265 11 267Q19 268 19 275ZM26 275Q24 265 35 267Q44 267 45 275Z" fill="#b55b33"/>
    <path d="M3 272Q6 266 13 268M28 271Q32 267 40 269M8 268L6 271M14 269L12 272M34 268L32 271M39 269L37 272" fill="none" stroke="#ffda7f" stroke-width="1.4"/>
    <path d="M2 288q1-12 8-6 7-6 9 6ZM25 288q0-12 8-6 9-7 12 6Z" fill="#b15630"/>
    <path d="M0 276H48M0 289H48" stroke="#5a3031" stroke-width="2"/>
    <path d="M24 252L23 274M40 251L26 264M16 251L3 265" stroke="#fff9cd" stroke-width="2" opacity=".46"/>
    <path d="M3 293H41M6 301H31M39 294H66" stroke="#fdd895" opacity=".7"/>`;

  // Sheets in the cross-street breeze, a twin-bell hoist and two washer portholes.
  const linen = `<path d="M136 193Q195 232 267 194M145 299Q197 321 269 294" stroke="#111d32" stroke-width="1.7" fill="none"/>
    <path d="M172 211L179 212Q181 218 185 212L192 213 195 221 190 222 189 232 172 229 175 219 169 219Z" fill="#efb16e"/>
    <path d="M194 213L215 211Q211 229 217 239Q206 236 191 238Q194 225 194 213Z" fill="url(#hm87-cloth)"/>
    <path d="M197 213Q199 226 195 235M211 212Q207 225 211 234" stroke="#885962" opacity=".35" stroke-width="1.6" fill="none"/>
    <path d="M219 210L225 210 223 222Q215 230 215 223L218 220ZM228 209L233 208 232 219Q224 227 224 220L227 217Z" fill="#cd634e"/>
    <path d="M238 207L254 202Q252 212 256 225L238 228Q241 219 238 207Z" fill="#91bfc1"/>
    <path d="M239 224L255 221M238 226L256 223" stroke="#3b637b" stroke-width="1.2"/>
    <path d="M175 207v6m14-3v5m8-5v5m15-6v5m9-7v5m9-6v5m11-7v5m10-8v5" stroke="#f8df97" stroke-width="1.5"/>
    <path d="M173 324V300H207V324M169 298H211M183 299V307M196 299V309" stroke="#162b40" stroke-width="2.6" fill="none"/>
    <path d="M177 315Q180 313 180 309Q183 303 186 309Q186 313 189 315ZM191 317Q193 315 193 311Q196 305 199 311Q199 315 202 317Z" fill="#f1bb6b"/>
    <path d="M179 314H187M193 316H201" stroke="#ffe0a2" stroke-width="1.5"/>
    <path d="M182 317h2M195 319h2" stroke="#db8e50" stroke-width="2"/>
    ${[232,252].map(x => `<g transform="translate(${x} 377)">
      <rect x="-9" y="-12" width="18" height="21" rx="2" fill="#377680" stroke="#1b374a"/>
      <path d="M-6-9H1M4-9H7" stroke="#e0cf97" stroke-width="1.5"/>
      <circle r="6.2" fill="#20354b" stroke="#cdccae" stroke-width="2"/>
      <path d="M-4 0Q-1-2 1 0T4 0Q2 8-4 2Z" fill="#7cacba"/><path d="M-3-2L0-4" stroke="#eeeacc"/>
    </g>`).join('')}`;

  const landing = `<g transform="translate(22 330)" fill="none" stroke="#0f2239" stroke-width="2">
      <circle r="8"/><circle cx="27" r="8"/>
      <path d="M0 0L9-13 13 0ZM13 0L23-11 10-10M27 0L22-16H29M5-14H12" stroke="#e9a364" stroke-width="1.6"/>
      <path d="M5-14H12M24-16H30M13 0L17 4H20"/>
    </g>
    <path d="M72 334V309Q72 302 81 306V310" fill="none" stroke="#14233a" stroke-width="2.7"/>
    <path d="M76 312L80 308H83L87 312Z" fill="#23354e"/>
    <use href="#hm87-light" transform="translate(81 313) scale(1.4)"/>`;

  const marigold = `<path d="M21 406Q11 391 17 386M6 408Q30 413 52 405" fill="none" stroke="#172c41" stroke-width="1.5"/>
    <path d="M13 399V382H21V399M11 381H23V384H11ZM141 402V385H148V402M139 383H150V386H139ZM157 403V386H163V403Z" fill="#16293b"/>
    <path d="M11 381H23M139 383H150M157 386H163" stroke="#dd9c65" stroke-width="1.5"/>
    <path d="M29 423Q62 417 103 420L99 426 59 429 20 427Z" fill="#0c1e39" opacity=".7"/>
    <path d="M31 427h22m5-2h27m-41 5h25m-18 4h27m3-4h13" stroke="#ed9854" stroke-width="2" opacity=".66"/>
    <path d="M18 405Q52 414 105 404L95 419Q48 428 31 419Z" fill="#d18435" stroke="#16293b" stroke-width="1.3"/>
    <path d="M18 405Q52 396 105 404Q70 418 18 405Z" fill="#383342" stroke="#ffcf68" stroke-width="2"/>
    <path d="M39 402L45 409M61 402L66 409M84 403L88 407" stroke="#97532d" stroke-width="5"/>
    <path d="M25 409Q58 418 101 408L99 412 80 415 38 416Z" fill="#ffd265"/>
    <path d="M34 416Q65 422 95 416" fill="none" stroke="#9e4727" stroke-width="1.3"/>
    <path d="M43 398L84 412 97 420" fill="none" stroke="#d2a274" stroke-width="2"/>
    <path d="M95 417L110 423 109 427 92 420Z" fill="#d5aa80"/>
    <path d="M7 421H22M82 423H109M121 425H134M67 434H91M161 419H198" stroke="#88bfca" opacity=".8"/>`;

  const scene = defs + sky + street + homes + shore;
  const foreground = tenants + bread + linen + landing + marigold +
    '<path d="M0 0H264V440H0Z" fill="url(#hm87-brush)"/>';

  function entrance({y,side}, state, current) {
    const color = current ? '#ffdc89' : state==='locked' ? '#7086a1' : state==='answered' ? '#95e3c9' : '#f7be71';
    const light = current || state!=='locked';
    return `<g transform="translate(${side==='east'?88:176} ${y}) scale(${side==='east'?1:-1} 1)">
      ${light ? '<circle r="49" cx="-19" cy="-2" fill="url(#hm87-lamp)"/>' : ''}
      <path d="M-38 21V-17H-12V21Z" fill="#13273c" stroke="${color}" stroke-width="${current?2:1.2}"/>
      <path d="M-35-14H-15V18H-35Z" fill="${light?'#804e3e':'#25425b'}"/>
      <path d="M-33-12H-17V-3H-33Z" fill="${light?'url(#hm87-pane)':'#49657d'}"/>
      <path d="M-25-13V-2M-33 2H-17V15H-33Z" fill="none" stroke="#1d2a3c" stroke-width="1.5"/>
      <circle cx="-18" cy="4" r="1.7" fill="#ffcd75"/>
      <path d="M-42 22H-9" stroke="${color}" stroke-width="2"/>
    </g>`;
  }

  function route([from,to,d], answered, unlocked, current) {
    const live = answered.includes(from) && (unlocked.includes(to) || answered.includes(to));
    const complete = live && answered.includes(to);
    const picked = live && (from===current || to===current);
    const color = complete ? '#90e8d1' : live ? '#ffc168' : '#8ca1b9';
    return `<g fill="none" stroke-linecap="round">
      <path d="${d}" stroke="#0d1930" stroke-width="${picked?5:4}"/>
      <path d="${d}" stroke="${color}" stroke-width="${picked?3:1.8}" ${live?'':'stroke-dasharray="2 5"'}/>
    </g>`;
  }

  const lock = `<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="4" y="9" width="12" height="9" rx="2"/><path d="M6 9V6a4 4 0 1 1 8 0V9M10 12v3"/></svg>`;
  const bell = `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 2V4M3 14Q5 12 5 9a5 5 0 0 1 10 0q0 3 2 5ZM8 17Q10 19 12 17"/></svg>`;
  function stationButton({id,name,detail,y,side}, state, current) {
    const glyph = state==='locked' ? lock : state==='answered' ? ico('check',15) : bell;
    const status = state==='locked' ? 'locked, select for a hint' : state==='answered' ? 'answered' : 'available';
    const label = `${name} · ${detail}, ${status}`;
    return button('house-station', id,
      `<span class="hm-post"><span class="hm-cap">${glyph}</span></span>
       <span class="hm-name"><span class="hm-title">${esc(name)}</span><span class="hm-detail">${esc(detail)}</span></span>`,
      `hm-stop hm-${side} hm-${state}${current?' hm-current':''}`,
      `style="top:${y/440*100}%" aria-label="${esc(label)}" ${current?'aria-current="location"':''}
       ${state==='locked'?'title="Select for a hint"':''}`);
  }

  function render({current='door', unlocked=['door'], answered=[]} = {}) {
    const state = id => answered.includes(id) ? 'answered' : unlocked.includes(id) ? 'open' : 'locked';
    return `<nav class="house-map" aria-label="Merrow Basin house bells">
      ${css}<svg class="hm-scene" viewBox="0 0 264 440" preserveAspectRatio="none" aria-hidden="true">
        ${scene}
        ${stations.map(s => entrance(s,state(s.id),s.id===current)).join('')}
        ${foreground}
        ${runs.map(run => route(run,answered,unlocked,current)).join('')}
      </svg>
      ${stations.map(s => stationButton(s,state(s.id),s.id===current)).join('')}
    </nav>`;
  }

  window.HouseMap = {render};
})();
