/* Each glass strip is a crop of one drawing. Its edges meet exactly when
   the three brass carriers are in order. All dimensions are plate units. */
(() => {
  'use strict';
  const plates=[
    {
      action:'Turn the crank', name:'The bare poles', clue:'Look for a little organ that plays in pennies.',
      find:'The last note shakes a thin parcel out of the pipe rack. Under the paper is a piece of painted glass.',
      scene:'The carousel on the pier, all lit up. Every horse is missing. In the margin, a date and a time. 12 December, 6.05 pm.',
      alt:'Dusk above the harbour. The lights are on, but the carousel poles are bare.'
    },
    {
      action:'Focus the lenses', name:'The flying horses', clue:'Look for two views of the same sea.',
      find:'The views click into one. A brass carrier slides out behind the right lens.',
      scene:'Three wooden horses are galloping past a hospital window. One has a chipped gold ear. There isn’t a pole in sight.',
      alt:'Three painted carousel horses with golden manes float past the window of a ward.'
    },
    {
      action:'Wind the swan', name:'A makeshift stitch', clue:'Look for a silver bird on wheels.',
      find:'With a nod of her neck, the swan drops a strip of glass into the felt tray.',
      scene:'Boots on a snowy path. Someone has stitched a split toe together with copper wire. Gus puts his coin away. “I did that. Dad kept breaking the laces.”',
      alt:'Pairs of boots in the snow. One boot has a split toe held shut with wire.'
    }
  ];
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const gradient=(id,colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.split(' ').map((color,i,all)=>`<stop offset="${i/(all.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
  function skyline() {
    return `<rect width="800" height="450" fill="url(#dusk)"/>
      <circle cx="602" cy="57" r="52" fill="url(#halo)"/><circle cx="602" cy="57" r="28" fill="#fff1ba"/>
      <path d="M0 126Q88 83 178 122Q279 66 431 125Q617 91 800 119V312H0Z" fill="#35465b"/>
      <path d="M0 161H800V303H0Z" fill="#436370"/>
      ${repeat(48,i=>`<path d="M${(i*129)%790} ${165+(i*37)%120}h${9+i%9*3}" stroke="#c3d6c6" stroke-width="2" opacity=".34"/>`)}
      ${repeat(20,i=>`<g transform="translate(${i*43-5} ${116+(i*11)%17})"><path d="M0 35V0L20 -17L41 0V35Z" fill="${i%2?'#203344':'#364051'}"/><path d="M-2 0L20-17L43 0" fill="none" stroke="#bbc2b3" stroke-width="4"/><path d="M7 6h7v10H7ZM25 6h7v10h-7Z" fill="${i%3?'#ffc579':'#f3ae63'}"/></g>`)}
      <g transform="translate(200 0)">
        <path d="M0 22V2L49 10L0 17" stroke="#493124" stroke-width="3" fill="#b54639"/>
        <path d="M-118 75Q-31 50 0 18Q44 53 118 75V87H-118Z" fill="#e1ae65" stroke="#492831" stroke-width="4"/>
        ${repeat(6,i=>`<path d="M0 20L${-115+i*40} 76h20Z" fill="#af4337"/>`)}
        <path d="M-116 76H116V91H-116Z" fill="#823e37" stroke="#4f2c2d" stroke-width="3"/>
        ${repeat(14,i=>`<circle cx="${i*17-110}" cy="83" r="4" fill="#ffe59a"/>`)}
        ${repeat(6,i=>`<path d="M${-102+i*41} 91v50" stroke="#cc8b4e" stroke-width="5"/><path d="M${-103+i*41} 91v50" stroke="#fdd880" stroke-width="2"/>`)}
        <path d="M-119 139H119V148H-119Z" fill="#af6237" stroke="#4c3030" stroke-width="4"/>
      </g>
      <path d="M327 134L371 131L389 112L430 110L448 131L472 133V144H327Z" fill="#1e303c"/>
      <path d="M398 110V88H410V110" fill="#813d35"/><path d="M399 89Q372 88 353 74" fill="none" stroke="#b8b9b8" stroke-width="7" opacity=".5"/>
      <path d="M0 245L800 215V315H0Z" fill="#242f37"/>
      ${repeat(18,i=>`<path d="M${i*48} ${242-i*1.7}v-24" stroke="#312b31" stroke-width="6"/>`)}
      <path d="M0 219L800 189" stroke="#dbd6bc" stroke-width="4"/>
      <path d="M0 310Q105 258 370 292T800 268V450H0Z" fill="url(#snow)"/>
      ${repeat(9,i=>`<path d="M${(i*117)%700-10} ${320+(i*43)%116}q24 -7 99 -1" stroke="#ede2c6" stroke-width="3" fill="none" opacity=".7"/>`)}`;
  }

  function horse(x,y,scale,body,blanket) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#43282a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-40 0Q-63-25-87-6T-116-19Q-113 17-92 18T-68 5Q-71 28-97 27Q-74 49-49 14Z" fill="#d78a3c"/>
      <path d="M-53 4Q-75-22-99 4M-55 11Q-78 35-84 30" stroke="#ffda78" fill="none"/>
      <path d="M-24 13Q-56 49-78 44L-102 59L-93 66L-64 58Q-34 60-7 32M27 8L51 31L82 26L90 41L98 38L93 12L55 7L48-10" fill="${body}"/>
      <path d="M-59 8Q-66-25-25-22Q5-19 18-22Q33-63 63-65L69-77L74-63L86-73L85-54L108-32Q115-16 99-14L73-22L60-33Q61-15 51 9L86 0L102 19L95 27L78 15L50 30L23 24Q7 34-28 25L-44 44L-53 69L-65 68L-62 38L-54 21Z" fill="${body}"/>
      <path d="M-53 69L-65 68L-64 61L-52 62ZM-102 59L-93 66L-85 63L-94 54ZM96 12L103 19L95 28L88 20ZM88 34L97 31L98 38L90 41Z" fill="#735047"/>
      <path d="M63-65Q18-75 7-39L-9-24L12-25L4-12Q32-12 44-44L55-51Z" fill="#d9893c"/>
      <path d="M55-61Q32-60 25-41L15-31M46-47Q35-22 24-19" fill="none" stroke="#ffdf82" stroke-width="4"/>
      <path d="M-37-22L21-23L15 9L-16 18L-40 5Z" fill="${blanket}"/>
      <path d="M-32-14L-32 1L-14 10L7 3L12-18M-14-10L-6-4L-14 3L-22-4Z" fill="none" stroke="#ffce72" stroke-width="3"/>
      <path d="M-40-26Q-11-18 17-31L24-22Q-4-10-43-18Z" fill="#644136"/>
      <path d="M64-57L76-27L96-41M74-29Q43 1 11-22" fill="none" stroke="${blanket}" stroke-width="5"/>
      <circle cx="78" cy="-47" r="4" fill="#201d25"/><circle cx="79" cy="-48" r="1.5" fill="#ffefbe" stroke="none"/>
      <circle cx="101" cy="-29" r="2" fill="#302031"/><circle cx="73" cy="-27" r="5" fill="#edb75d"/>
    </g>`;
  }

  function bearer(x,y,scale,coat,cap,wire=false) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="-5" cy="117" rx="88" ry="11" fill="#2a3d48" opacity=".48"/>
      <g stroke="#292332" stroke-width="4">
        <path d="M-25 43L-36 88L-70 109L-57 118L-19 103L5 76L36 114L60 112L25 44Z" fill="#273547"/>
        <path d="M-74 105L-60 99L-47 113L-38 118Q-46 127-63 119L-79 111ZM32 107L54 102L61 110Q84 108 78 120L37 120Z" fill="#583c30"/>
        <path d="M-28-19L-65-5L-81-40L-68-47L-49-25L-19-40L6-23L22-33L58-26L66-51L80-43L75-11Q64-3 33-4L43 63Q0 77-48 59L-36-5Z" fill="${coat}"/>
        <path d="M-78-47L-68-42L-68-57L-84-60L-89-54L-84-43ZM65-55L78-61L85-56L80-45L65-44Z" fill="#db975d"/>
        <path d="M-22-37L-21-19L-5-7L14-14L19-24L27-26L19-36L20-48L-7-55Z" fill="#d9976f"/>
        <path d="M-27-33L-35-52Q-16-75 11-55L40-47Q30-37 14-38L-3-41L-12-33Z" fill="${cap}"/>
        <path d="M-32-13L-23-23Q-6-9 13-21L25-10L9-4L-4 38L-21 27L-11-1Z" fill="#be4f3d"/>
      </g>
      <path d="M-26-52Q-11-61 7-50M-30-10L-10-4L7-12M-38 54Q0 69 36 56" fill="none" stroke="#f7bb6e" stroke-width="3"/>
      <circle cx="10" cy="-32" r="2.6" fill="#2e2634"/>
      <path d="M9-20Q14-17 18-23" fill="none" stroke="#722d28" stroke-width="2.5"/>
      ${repeat(3,i=>`<circle cx="8" cy="${10+i*16}" r="3" fill="#f3bf68"/>`)}
      ${wire?'<path d="M61 113l4 6m2-7l4 7m2-7l3 5" stroke="#ffc46f" stroke-width="3.5"/>':''}
    </g>`;
  }

  function windowSeat() {
    return `<path d="M0 0H44V450H0ZM785 0H800V450H785ZM0 432H800V450H0Z" fill="#432b30"/>
      <path d="M41 0V435H800M785 0V435" fill="none" stroke="#bc7945" stroke-width="6"/>
      <path d="M0 0H98Q78 139 33 174Q64 205 78 450H0Z" fill="url(#curtain)" stroke="#382031" stroke-width="4"/>
      <path d="M68 0Q57 116 22 169M40 0Q40 72 13 145M19 169Q42 212 46 297" stroke="#eb9557" opacity=".58" stroke-width="6" fill="none"/>
      <path d="M0 166L41 158L45 175L0 186Z" fill="#d89444" stroke="#442331" stroke-width="4"/>
      <g transform="translate(52 278)" stroke-linejoin="round" stroke="#322635" stroke-width="4">
        <path d="M-65 32Q-35 8-7 33L14 76L74 177H-71Z" fill="#d5d9c4"/>
        <path d="M40 8L60 57L114 19L133 37L73 100Q55 112 26 90L72 154H-55L-26 48Z" fill="#588090"/>
        <path d="M113 20L131-3L148-18Q154-19 155-11L147 0L163-2Q174 1 159 14L131 36Z" fill="#ecac74"/>
        <path d="M-15-21Q0-60 39-41Q59-36 60-7L69 1L58 5Q58 27 25 29L22 51L-10 42L-5 8Z" fill="#e9a973"/>
        <path d="M-12 17Q-44 4-24-36Q-33-63 2-59Q27-77 44-53Q66-58 67-35L50-23L42-35L30-19L7-13L-3 15Z" fill="#57332e"/>
        <path d="M-18 25L25 39L38 27L51 44L24 59L-30 47Z" fill="#d5d9c4"/>
        <path d="M48-9h2M39 11Q46 20 57 12" fill="none" stroke-linecap="round"/>
        <path d="M-18-38Q-4-55 21-49M-11-24Q-2-36 28-37" fill="none" stroke="#c47442"/>
        <path d="M48 53L64 80L116 36M19 63L42 116M-11 60L1 109" fill="none" stroke="#abc8be" stroke-width="6"/>
      </g>
      <path d="M-8 393Q42 360 133 406Q176 420 203 450H0Z" fill="#528584" stroke="#262f39" stroke-width="5"/>
      <path d="M0 407Q115 382 164 450M21 387L59 450M72 387L113 450" fill="none" stroke="#88ac9d" stroke-width="6"/>
      <path d="M-5 227Q85 175 239 174M548 262Q635 202 786 211" fill="none" stroke="#fff4cc" stroke-width="11" opacity=".07"/>`;
  }

  function drawing() {
    const figures=[
      [671,293,.84,'#34535b','#57413c','#a95439','#5f9487'],
      [217,294,.86,'#605045','#383240','#c97c46','#235969'],
      [436,308,1,'#24565c','#614537','#f7ddad','#b84538']
    ];
    return `<defs>
      ${gradient('dusk','172d49 4f6378 dc9371 f6be73')}
      ${gradient('snow','a8c6c3 91aeb4 486576')}
      ${gradient('curtain','772e35 b24839 5d303b')}
      <radialGradient id="halo"><stop stop-color="#fff5a2" stop-opacity=".85"/><stop offset="1" stop-color="#ffe493" stop-opacity="0"/></radialGradient>
      </defs>
      ${skyline()}
      ${figures.map(([x,y,scale,coat,cap,body,saddle],i)=>`
        ${bearer(x,y,scale,coat,cap,i===2)}
        <g transform="translate(${x} ${y}) scale(${scale})">
        <path d="M-91-55H91M-25-55V-96M33-55V-89" fill="none" stroke="#442c2d" stroke-width="13"/>
        <path d="M-91-57H91M-27-55V-96M31-55V-89" fill="none" stroke="#d6914e" stroke-width="5"/></g>
        ${horse(x,y-108*scale,scale,body,saddle)}`).join('')}
      <path d="M0 5Q211 123 423 25Q613 147 800 2" stroke="#241d27" stroke-width="4" fill="none"/>
      ${repeat(24,i=>{
        const t=(i%12+.5)/12, a=1-t;
        const x=i<12?t*423:423+t*377;
        const y=i<12?5*a*a+246*a*t+25*t*t:25*a*a+294*a*t+2*t*t;
        return `<path d="M${x} ${y}v9" stroke="#241d27" stroke-width="3"/><circle cx="${x}" cy="${y+12}" r="16" fill="url(#halo)"/><circle cx="${x}" cy="${y+12}" r="4" fill="#ffe59e"/>`;
      })}
      ${repeat(134,i=>`<circle cx="${(163*i+41)%800}" cy="${(i*i*31+29*i+37)%450}" r="${.7+(i%7)*.28}" fill="#f3e7d2" opacity="${.36+(i%5)*.11}"/>`)}
      ${windowSeat()}
      <rect x="3" y="3" width="794" height="444" rx="4" fill="none" stroke="#2b2124" stroke-width="8"/>`;
  }

  // Distinct fragment IDs allow the whole picture and a detail to coexist.
  let serial=0, illustration;
  function picture(part) {
    const single=Number.isInteger(part);
    const prefix='plate'+(++serial)+'-';
    const alt=single?plates[part].alt:'From a bed by a window, a boy watches three people carry the missing carousel horses past him through the snow. The man under the white horse has a copper stitch in his boot.';
    illustration??=drawing();
    const paint=illustration.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
    return `<svg class="glass-art" viewBox="0 ${single?part*150:0} 800 ${single?150:450}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${paint}</svg>`;
  }
  window.PierGlass={plates,picture};
})();
