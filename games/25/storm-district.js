/* Breakwater • static night scenery beneath the junction. */
(() => {
  'use strict';

  const ink = '#102339';
  const repeat = (count, draw) => Array.from({length:count}, (_, i) => draw(i)).join('');
  const place = (x, y, body, scale=1, angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const use = (id, x, y, size=1, angle=0) => place(x, y, `<use href="#bw-${id}"/>`, size, angle);
  const line = (d, color, width=1, extra='') =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`;
  const oval = (x, y, rx, ry, fill, opacity=1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
  const glow = (x, y, rx, ry=rx, opacity=1) => oval(x, y, rx, ry, 'url(#bw-glow)', opacity);
  const reflection = (x, y, scale=1) => place(x, y,
    glow(0, 25, 28, 54, .42) +
    line('M-8 0h19M-16 5H-4m4 0h6M-5 10H8m5 0h4M-11 17H2M-8 24H8M1 30h5M-9 37h8M3 47h3',
      '#ffc075', 2, 'opacity=".64"') + line('M-4 3H6M-4 14H2M2 21H8M-5 31h5', '#ffedb7', 1.5), scale);

  function definitions() {
    return `<defs>
      <linearGradient id="bw-sea" x2="0" y1="-210" y2="1060" gradientUnits="userSpaceOnUse">
        <stop stop-color="#081b38"/><stop offset=".29" stop-color="#17466a"/>
        <stop offset=".54" stop-color="#133957"/><stop offset=".71" stop-color="#164269"/><stop offset="1" stop-color="#091d3c"/>
      </linearGradient>
      <linearGradient id="bw-sward" x2=".28" y2="1">
        <stop stop-color="#2b5b67"/><stop offset=".42" stop-color="#315660"/>
        <stop offset="1" stop-color="#1b4255"/>
      </linearGradient>
      <linearGradient id="bw-beam">
        <stop stop-color="#fff5c3" stop-opacity="0"/><stop offset=".68" stop-color="#ffecac" stop-opacity=".13"/>
        <stop offset="1" stop-color="#fff2b0" stop-opacity=".52"/>
      </linearGradient>
      <linearGradient id="bw-chalk">
        <stop stop-color="#ffe2ad"/><stop offset=".35" stop-color="#e4d7b4"/>
        <stop offset=".72" stop-color="#8ca1a5"/><stop offset="1" stop-color="#59738a"/>
      </linearGradient>
      <linearGradient id="bw-tile" x2="0" y2="1">
        <stop stop-color="#d36a49"/><stop offset=".45" stop-color="#a7493d"/><stop offset="1" stop-color="#783445"/>
      </linearGradient>
      <radialGradient id="bw-glow">
        <stop stop-color="#fff2ab" stop-opacity=".87"/><stop offset=".27" stop-color="#ffb747" stop-opacity=".47"/>
        <stop offset=".63" stop-color="#ff9e38" stop-opacity=".14"/><stop offset="1" stop-color="#ff983b" stop-opacity="0"/>
      </radialGradient>
      <pattern id="bw-swell" width="211" height="143" patternUnits="userSpaceOnUse">
        <path d="M7 25q17-5 33-1l-9 2-17 1ZM91 108l26-4 22 3-17 3ZM47 77l21-4 18 2-22 4ZM149 41l32-2 17 2-31 3Z" fill="#071d3c" opacity=".29"/>
        ${line('M20 14l9-2 13 1 11-2M87 35l12-2 7 1m5-1 8-1M7 94l12-1m5 0 4-1M156 73l11-2 15 1 9-2M53 127l10-2m4 0 4-1M121 91l7-1 8 1M166 123l21-3', '#6cb4c4', 1.5, 'opacity=".29"')}
        ${line('M29 56q6 2 12-2l9 1M109 15l7-1m4 0h3M149 63l9-1 4 1M72 99h6m4-1h4M193 93l4-1', '#a2d4d7', 1.4, 'opacity=".36"')}
      </pattern>
      <pattern id="bw-heather" width="157" height="105" patternUnits="userSpaceOnUse">
        <path d="M7 11l20-4 16 6-24 2ZM59 74l18-3 9 2-14 3ZM110 40l23-7 12 3-20 8Z" fill="#163a49" opacity=".42"/>
        ${line('M18 45l3 3m1-5 1 4m5 0 3-4M108 88l4 4m1-6 2 5m2 0 4-4M64 20l5-1m5 2h2M38 85l7-1M96 62h4', '#78a091', 1.7, 'opacity=".44"')}
      </pattern>
      <pattern id="bw-timber" width="9" height="30" patternUnits="userSpaceOnUse">
        <rect width="9" height="30" fill="#805950"/>
        ${line('M0 0V30','#3a3845',1.8)}${line('M2 0V30M6 4v7m0 7v5','#bc8967',1.1)}
      </pattern>
      <g id="bw-rock">
        ${oval(4,4,22,6,'#081b33',.55)}
        <path d="M-19 2l6-12 12-4 12 3 8 10-7 6-19 2Z" fill="#1d3349" stroke="#14283f" stroke-width="1.5"/>
        <path d="M-18 1l5-11 12-4 10 3-6 6-13 3-2 6Z" fill="#46647a"/>
        <path d="M-10-10l10-4 10 3-8 3Z" fill="#7595a2"/>
        <path d="M7-5l4-5 5 7-5 4Z" fill="#304e63"/>
      </g>
      <g id="bw-spruce">
        ${oval(6,1,18,6,'#0e293a',.56)}
        ${line('M0-19V0','#152334',5)}
        <path d="M-2-64l-12 30 6-1-11 17 8-2-10 10Q-4-4 18-11L9-22l7 2-10-17 5 1Z" fill="#102f3c" stroke="#112c3a" stroke-width="1.8"/>
        <path d="M-2-64l-12 30 9-3-14 19 10-4-11 12 12-3 6 3 3-11-3-8 4 1Z" fill="#225150"/>
        <path d="M-2-64l-12 30 9-5 5 2-2-15 6 7Zm-3 30-10 12 10-4 5 1Z" fill="#367271"/>
        ${line('M-4-54l-5 13 4-2m-5 26-4 4 7-2','#65948d',1.4)}
      </g>
      <g id="bw-lamp">
        ${oval(0,0,32,14,'url(#bw-glow)',.72)}
        ${line('M0 0v-30M-3 0H3',ink,4)}${line('M-1-3v-24','#be9271',1)}
        <path d="M-5-36h10l-2 10h-6Z" fill="#ffcf63" stroke="${ink}" stroke-width="2"/>
        <path d="M-7-36l7-6 7 6Z" fill="#1d3648" stroke="${ink}" stroke-width="1.5"/>
        ${glow(0,-31,30)}${oval(0,-31,2,4,'#fffada')}
      </g>
      <g id="bw-bollard">
        ${oval(2,1,6,2,ink,.5)}
        <path d="M-3 0v-7h6v7Z" fill="#243746" stroke="${ink}"/>
        ${oval(0,-7,4.4,2,'#ac9774')}${line('M-2-5v4','#dfb471',1)}
      </g>
      <g id="bw-ring">
        <circle r="8" fill="#293d4b" stroke="${ink}" stroke-width="6"/>
        <circle r="8" fill="none" stroke="#fd7544" stroke-width="4.3"/>
        <circle r="8" fill="none" stroke="#ffedbf" stroke-width="4.4" stroke-dasharray="4.56 8" stroke-dashoffset="2.28"/>
      </g>
      <g id="bw-window">
        <rect x="-7" y="-9" width="14" height="18" rx="1" fill="#ffb74f" stroke="${ink}" stroke-width="2.4"/>
        <path d="M-5-7H5L-5 5Z" fill="#ffe29a"/>
        ${line('M0-8V8M-6-2H6','#734331',1.3)}${line('M-8 9H8','#d49769',2)}
        ${glow(0,0,23,21,.42)}
      </g>
      <g id="bw-keeper">
        ${oval(3,0,8,2.4,ink,.62)}
        ${line('M-3-9l-1 8h-2M2-9l2 8h2',ink,3.8)}
        <path d="M-6-8l2-11h7l4 11Q1-6-6-8Z" fill="#f2a32e" stroke="${ink}" stroke-width="1.5"/>
        ${line('M-4-16l-3 6m10-6 5 4 2-2','#ffc451',2.4)}
        ${oval(0,-22,4.5,5,'#c58157')}${oval(2,-21,3.2,3.6,'#fec694')}
        <path d="M-6-22q1-9 8-6l3 3 2 1-1 2-7-1-3 5Z" fill="#ffbe40" stroke="${ink}" stroke-width="1.2"/>
      </g>
      <g id="bw-box">
        <path d="M-10-13l6-5h18v14l-6 5h-18Z" fill="#60423c" stroke="${ink}" stroke-width="1.5"/>
        <path d="M-10-13l6-5h18l-6 5Z" fill="#ca9661"/>
        <path d="M-10-13H8V1h-18Z" fill="#875948" stroke="#d39559" stroke-width="1.4"/>
        ${line('M-9-12L7 0M-9 0L7-12','#c18b5d',1.5)}
      </g>
    </defs>`;
  }

  // Keep the banks inside the bridge abutments, opening into two wider bays.
  const west = 'M-1100-87L-560-48-404 27-209 72-145 105-13 68 42 79 77 65 134 74 169 53 239 49 258 72 318 84 370 71 418 97 474 107H579V154H644L673 174 668 200 686 224 694 281 714 341 708 363 729 407 722 446 702 484 696 526 644 548 619 589 581 600 565 632H455V653H251L182 671 103 665 41 692-22 680-80 711-132 689-311 767-488 716-1100 901Z';
  const east = 'M2300-90L1640 42 1493 102 1392 59 1291 75 1248 98 1183 88 1140 104 1077 95 1028 116 961 105 932 122 888 114 843 144 837 190 809 212 818 268 831 315 829 353 842 396 837 436 816 478 812 524 781 548V601H895V658H1160V635L1214 661 1291 649 1405 698 1482 675 1585 738 1801 787 2300 730Z';
  function shore(d) {
    return `
      ${line(d,'#206284',84,'opacity=".44"')}
      ${line(d,'#26758a',57,'opacity=".59"')}
      ${line(d,'#51a0a9',36,'transform="translate(0 7)"')}
      ${line(d,'#a5d6d0',3,'transform="translate(0 24)" stroke-dasharray="31 7 4 9 13 3"')}
      <path d="${d}" transform="translate(0 16)" fill="#11253c" stroke="#132f46" stroke-width="8"/>
      <path d="${d}" transform="translate(0 8)" fill="#344960" stroke="#4b6676" stroke-width="7" stroke-dasharray="17 3 12 3 25 4"/>
      <path d="${d}" fill="url(#bw-sward)" stroke="#668888" stroke-width="3"/>
      <path d="${d}" fill="url(#bw-heather)"/>`;
  }
  function outcrop(x,y,size=1) {
    return place(x,y,
      oval(0,2,43,11,'#32798a',.65) +
      use('rock',-19,-7,.76) + use('rock',8,-9,1.14) + use('rock',-9,1,.93) +
      use('rock',24,2,.61) + use('rock',-32,3,.43) +
      line('M-42 5q9 7 26 6m6 3h8m7-3 15-1 12-4M-25 16h10m35-2 10-1','#8fc8c8',1.8),size);
  }
  function copse(x,y,count,size=1) {
    return place(x,y,repeat(count, i =>
      use('spruce', i*17, [2,-4,8,-2,4,0][i%6], [.71,.91,.67,1.14,.86,.61,.94][i%7])),size);
  }
  function lane(d,w=21) {
    return line(d,'#173648',w+7)+line(d,'#607376',w+3)+line(d,'#405768',w)+
      line(d,'#80928b',1.7,'stroke-dasharray="9 14" opacity=".57"');
  }
  function terrain() {
    return `
      <rect x="-1000" y="-1000" width="3200" height="2760" fill="url(#bw-sea)"/>
      <rect x="-1000" y="-1000" width="3200" height="2760" fill="url(#bw-swell)"/>
      ${shore(west)}${shore(east)}
      <path fill="#173844" opacity=".57" d="M-17 281L82 307 181 298 259 346 160 374 85 368-37 407-311 352ZM332 112L426 145 376 186 212 148ZM360 350L427 313 514 361 476 428 372 409ZM928 301L1235 299 1332 431 1084 389 976 406ZM-120 561L29 582 180 559 260 568 32 635-117 622Z"/>
      <path fill="#436776" opacity=".45" d="M389 219L533 185 622 192 658 217 490 230ZM451 519L528 473 657 478 671 522 591 575 484 595ZM885 449L1056 411 1173 440 1181 486 924 494Z"/>
      ${lane('M-1040 314Q-308 277-110 350T173 400L272 393')}
      ${lane('M963 389Q1064 385 1168 358T1481 394L2350 312')}
      ${lane('M-1010 63L-320 157Q-175 183 31 130T354 149Q373 162 391 193H524',20)}
      ${lane('M890 184Q987 198 1072 155T1324 146L1842 186',15)}
      ${lane('M-1080 601L-328 555Q-71 629 160 605T420 592Q500 604 555 605',22)}
      ${lane('M818 576L930 577Q957 576 995 607T1255 587L2230 604',19)}
      ${[[-328,82,1.6],[-151,110,1.2],[-29,78,.75],[60,57,.58],[154,53,.77],[284,64,.82],[344,82,.6],
        [626,139,.6],[676,190,.48],[711,381,.48],[727,410,.39],[711,464,.42],[605,602,.63],[569,650,.48],
        [147,683,.88],[71,707,1.15],[-53,716,.95],[-280,773,1.35],[835,141,.5],[834,179,.37],[818,373,.4],
        [836,417,.43],[779,553,.41],[1225,684,.83],[1325,698,1.24],[1285,65,1.2],[1498,84,.81],
        [341,-87,1.4],[433,-61,.62],[1070,-140,1.45],[237,820,1.3],[178,851,.61],[1084,895,1.22],
        [1211,857,.9],[1496,968,1.25],[-130,199,.58]].map(a=>outcrop(...a)).join('')}
      ${[[-282,180,13,1.25],[-36,118,6,.83],[136,108,7,.8],[262,139,8,.95],[306,199,3,.92],[592,194,5,.79],
        [964,161,4,.72],[1123,156,10,.91],[1251,194,13,.83],[-315,318,13,1.08],[-57,345,8,1.01],
        [191,361,3,.69],[363,396,4,.68],[405,418,3,.64],[628,222,4,.57],[998,363,4,.7],[1164,346,10,.82],
        [1278,455,14,1.1],[-227,471,11,.94],[-3,458,6,.87],[146,457,5,.9],[471,583,6,.63],
        [535,591,4,.76],[-229,675,14,1.2],[-27,660,8,.89],[198,648,4,.71],[1163,645,10,.81],
        [1265,629,12,.92],[1494,671,9,1.24]].map(a=>copse(...a)).join('')}`;
  }

  function dock(x,y,boards,angle=0) {
    const w=boards*9, gaps=Math.max(1,Math.floor(boards/4));
    return place(x,y,`
      <rect x="3" y="-5" width="${w+4}" height="31" rx="3" fill="#071d35" opacity=".6"/>
      <rect y="-9" width="${w}" height="28" fill="#382e39" stroke="${ink}" stroke-width="2"/>
      <rect y="-14" width="${w}" height="28" fill="url(#bw-timber)" stroke="${ink}" stroke-width="1.8"/>
      ${line('M0-13h'+w+'M0 13h'+w,'#c89465',2.4)}
      ${repeat(gaps+1,i=>use('bollard',5+i*(w-10)/gaps,11,.85))}
    `,1,angle);
  }

  function quay(x,y,w) {
    return place(x,y,`
      <rect y="-27" width="${w}" height="45" fill="#20354b" stroke="${ink}" stroke-width="2"/>
      <rect y="-32" width="${w}" height="36" fill="#4a6371"/>
      ${line('M0 3h'+w,'#9b9f91',4)}
      ${line('M0-3h'+w,'#c6a463',2.7,'stroke-dasharray="11 6"')}
      ${repeat(Math.floor(w/31),i=>place(15+31*i,0,use('bollard',0,1,.94)+
        '<ellipse cy="12" rx="5.3" ry="7" fill="none" stroke="#0e2334" stroke-width="4"/>'))}
    `);
  }

  function beacon() {
    return place(899,205,`
      ${oval(12,1,55,14,'#0b2137',.51)}
      <path d="M-51-4l14-10h65L46 0 29 8h-62Z" fill="#627985" stroke="${ink}" stroke-width="2"/>
      <path d="M-34-4l12-87h44L34-4Q0 6-34-4Z" fill="url(#bw-chalk)" stroke="${ink}" stroke-width="2.8"/>
      <path d="M-30-31l3-24q27 6 54 0l3 24q-30 7-60 0" fill="#c65543"/>
      <path d="M-24-54l8 1-3 24-8-2Z" fill="#f27f4b"/>
      <path d="M12-88h10L34-4l-20 3Z" fill="#1c354e" opacity=".33"/>
      ${line('M-28-29q28 6 56 0M-22-71l6 1m27 48h8M-31-9q29 8 63 0','#28435a',1.5,'opacity=".58"')}
      <path d="M-10 0v-17q8-11 16 0V0Z" fill="#203849" stroke="${ink}" stroke-width="2"/>
      ${line('M-7-15q5-7 10 0v6H-7Z','#fdbc5c',2)}
      ${use('window',-6,-43,.67)}${use('window',-3,-72,.6)}
      <path d="M-31-95h62l-8 12q-23 4-46 0Z" fill="#2d4356" stroke="${ink}" stroke-width="2.4"/>
      <path id="bw-lantern" d="M-16-95v-27h32v27" fill="#ffc052" stroke="${ink}" stroke-width="3"/>
      ${line('M-8-121v25m16-25v25M-16-105h32','#734736',2)}
      <path d="M-22-121l5-6 14-9 3-10 3 10 14 9 5 6Z" fill="#b64638" stroke="${ink}" stroke-width="2.4"/>
      ${line('M-16-126l13-8-5 8M-20-121h40','#f08d54',2)}
      ${line('M-30-95v-13h12m36 0h12v13M-24-95v-13m48 0v13M-33-94h66',ink,2.4)}
      ${line('M-32-95h63','#99afaf',1.7)}
      <g id="bw-light">
        <path d="M-4-115L-422-222-421-82-2-102Z" fill="url(#bw-beam)"/>
        ${glow(0,-109,80,74,.77)}${glow(0,-109,35,34)}
        ${oval(0,-109,6,9,'#fffee0')}
      </g>
      ${line('M-5-4v-10m-5 5h10','#efbb75',1.1)}
      ${use('lamp',-43,2,.77)}${use('keeper',33,4,.79)}
    `);
  }

  function cottage(x,y,size=1,blue=false) {
    return place(x,y,`
      ${oval(7,1,46,9,ink,.5)}
      <path d="M-34-34h69V0h-69Z" fill="${blue?'#49778a':'#ae8061'}" stroke="${ink}" stroke-width="2"/>
      <path d="M10-31l12-20 14 20V0H10Z" fill="${blue?'#33526a':'#78534b'}"/>
      ${line('M-34-26H9M-34-18H9M-34-10H9M-34-3H9','#273b4d',1,'opacity=".5"')}
      <path d="M-28-44v-19h10v19" fill="#865142" stroke="${ink}" stroke-width="2"/>
      ${line('M-29-63h12','#c38a63',3)}
      <path d="M-41-30l15-24h50l15 24H30L21-46 12-30Z" fill="${blue?'#295266':'url(#bw-tile)'}" stroke="${ink}" stroke-width="2.5"/>
      ${line('M-38-32H10L23-53 37-31M-25-53H21',blue?'#6994a0':'#ee975f',2)}
      ${repeat(5,i=>line('M'+(-20+i*8)+'-51l-10 17','#1a2636',1.5,'opacity=".38"'))}
      ${use('window',-22,-16,.84)}${use('window',-2,-16,.84)}
      <path d="M16 0v-22h13V0Z" fill="#1c344b" stroke="${ink}" stroke-width="1.8"/>
      ${use('window',22,-15,.52)}${line('M13 0h19','#8d887a',3)}
    `,size);
  }

  function lifeboatHouse() {
    return place(485,201,`
      ${oval(9,2,114,15,ink,.5)}
      <path d="M-86-52H78V0H-86Z" fill="#a74438" stroke="${ink}" stroke-width="2"/>
      ${repeat(7,i=>line('M-85 '+(-46+i*7)+'H78','#6b3640',1.5))}
      <path d="M-78-63v-22h13v22" fill="#763f38" stroke="${ink}" stroke-width="2"/>
      ${line('M-81-85h19','#e0a276',3.5)}
      <path d="M-95-47l19-30H70L89-47Z" fill="#25495f" stroke="${ink}" stroke-width="3"/>
      ${repeat(15,i=>line('M'+(-73+i*9)+'-74l-14 25','#507788',1.6))}
      ${line('M-75-77H69M-93-47H86','#99abb0',3)}
      ${[-69,-45,47,68].map(x=>use('window',x,-25,1.12)).join('')}
      <path d="M-36 0v-58l35-33 35 33V0Z" fill="#d87547" stroke="${ink}" stroke-width="2.5"/>
      <path d="M-33-59l32-29 32 29Z" fill="#853f3b"/>
      ${line('M-41-54L-1-93 40-54',ink,9)}${line('M-41-55L-1-94 40-55','#d8c998',5)}
      ${line('M-33-56V0M31-56V0M-32-49H31','#f1cd94',3)}
      <rect x="-25" y="-42" width="48" height="42" fill="#1b364a" stroke="${ink}" stroke-width="2"/>
      ${line('M-23-24H21M-1-40V0M-23-3l20-18M21-3L1-21','#63818a',2)}
      ${repeat(4,i=>use('window',-17.5+i*11,-33,.62))}
      ${use('ring',-1,-65,1.13)}
      ${line('M62-77v-28M57-95h10',ink,2.5)}
      <path d="M63-104l25 5-25 6Z" fill="#e9723a" stroke="${ink}" stroke-width="1.3"/>
      ${glow(-1,-18,36,47,.23)}
      ${use('box',-77,9,.86)}${use('box',-57,11,.77)}${use('keeper',37,12)}
    `);
  }

  function boat(x,y,size=1,angle=0,rescue=false) {
    return place(x,y,`
      ${oval(0,7,56,11,'#081d36',.62)}
      ${line('M-63 7l12 3 9-1m60 6 22-4 12-7M-32 19l17 1 11-2m8 0h9','#77b6c3',1.8)}
      ${line('M-36-14v-14h68v15M-25-27v14M24-27v12',ink,2)}
      <path d="M-21-19l4-22H9l12 24Z" fill="#d2cdad" stroke="${ink}" stroke-width="2.2"/>
      <path d="M-13-41v-25m-9 11H-3M-13-61l-23 32m23-32 34 31" fill="none" stroke="#1b3549" stroke-width="1.5"/>
      ${line('M-13-41v-23M-21-55H-6','#b7ab8a',1.5)}
      <path d="M-13-64l-16 4 16 4Z" fill="#f9873d"/>
      ${line('M-21-41h34','#b95238',4)}
      <path d="M-14-36H8l5 11h-29Z" fill="#ffcc72" stroke="${ink}" stroke-width="2"/>
      ${line('M-5-36v11M3-36l2 11',ink,1.9)}
      <path d="M-48-18l62-1 35-7Q45-7 28 5H-35Z" fill="${rescue?'#eb642f':'#32778a'}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M-42-9q40 5 82-2L28 5H-35Z" fill="#18324a"/>
      ${line('M-47-17l61-1 33-7M-38-2H28','#f8db9e',2.4)}
      ${use('ring',-23,-13,.63)}${oval(24,-14,3,3,ink)}${oval(34,-16,3,3,ink)}
      ${glow(-3,-29,27,24,.57)}${glow(-13,-65,12)}${oval(-13,-65,2.3,2.3,'#ffedab')}
    `,size,angle);
  }

  function buoy(x,y,size=1) {
    return place(x,y,`
      ${reflection(0,7,.48)}
      ${oval(0,2,16,4,'#0e2c47',.8)}
      <path d="M-11-3l6-3 3-12h4L5-6l6 3-3 5H-8Z" fill="#cf523d" stroke="${ink}" stroke-width="1.5"/>
      ${line('M-9-3H9M-3-10h6','#f3d09a',2.2)}
      ${glow(0,-18,16)}${oval(0,-18,2.4,2.9,'#fff6b8')}
      ${line('M-16 3l8 3m17-1 9-3','#8fc6c9',1.7)}
    `,size);
  }

  function crane() {
    return place(333,643,`
      ${oval(8,3,61,9,ink,.53)}
      ${line('M-28 0L-8-44H11L30 0M-22-9l41-24M21-9l-39-24',ink,9)}
      ${line('M-28 0L-8-44H11L30 0M-22-9l41-24M21-9l-39-24','#ad743c',5)}
      ${line('M-31-1L-10-44H10M27-1L10-39','#edb852',2)}
      <path d="M-39-43H33v7h-72Z" fill="#6c5650" stroke="${ink}" stroke-width="2"/>
      ${line('M-34-55L-5-99 102-94M-5-99L14-57M100-93v58M104-93v58',ink,2)}
      ${line('M-33-55L-5-99 5-57','#c78841',4)}
      <path d="M-43-67h21v22h-21Z" fill="#435365" stroke="${ink}" stroke-width="2"/>
      ${line('M-40-60h16m-16 7h16','#86909a',2)}
      <path d="M4-69L105-99l2 9L11-50Z" fill="#273c48" stroke="${ink}" stroke-width="2.5"/>
      ${line('M9-66l17 8 5-17 16 8 6-15 13 7 6-13 12 6 8-11 9 2','#bc783b',3)}
      ${line('M8-68L105-98M10-51l96-39','#f2af49',3.3)}
      <path d="M-19-43v-34h32l8 24v10Z" fill="#d78a37" stroke="${ink}" stroke-width="2.3"/>
      <path d="M-13-72H9l4 14h-26Z" fill="#ffce73" stroke="${ink}" stroke-width="2"/>
      ${line('M0-72v14M-23-77h38M-14-50H-4',ink,2.4)}
      ${glow(0,-65,28,21,.58)}${oval(102,-94,4,4,ink)}
      <path d="M96-38h12l-3 9h-6Z" fill="#e4a241" stroke="${ink}" stroke-width="1.7"/>
      ${line('M102-28v3c8 7-5 11-5 3',ink,2.7)}
      ${line('M-30-4H-18M21-4H33',ink,6)}
      ${glow(-5,-99,17,17,.75)}${oval(-5,-99,2.5,2.5,'#ffb762')}
    `);
  }

  function northBay() {
    return `
      ${boat(222,-48,.71,-6)}${boat(1151,-92,.85,4)}
      ${buoy(360,32,.8)}${buoy(1018,49,.71)}${buoy(756,187,.79)}
      ${dock(559,143,12,-90)}${dock(548,53,9)}
      ${use('lamp',563,60,.75)}${use('keeper',588,55,.7)}
      ${reflection(629,119,.84)}${boat(629,113,.94,-4,true)}
      ${line('M587 97L566 86M658 96L617 65','#a39777',1.25)}
      ${use('ring',561,89,.78)}${use('box',555,120,.72)}
      ${cottage(90,118,.77,true)}${use('lamp',219,118,.78)}
      <rect x="371" y="185" width="247" height="44" rx="6" fill="#172f45" opacity=".58"/>
      <rect x="366" y="180" width="247" height="44" rx="6" fill="#65737a" stroke="#394a5d" stroke-width="2"/>
      ${line('M371 220H608','#f5ce84',3.5,'stroke-dasharray="14 5"')}
      ${lifeboatHouse()}${use('lamp',380,211,.95)}${use('lamp',595,211,1.08)}
      ${use('keeper',546,208,.88)}${use('ring',570,197,.8)}
      ${use('box',329,207)}${use('box',352,214,.91)}${use('box',336,192,.78)}
      ${cottage(1216,145,.88)}${use('lamp',1179,200,.91)}
      ${outcrop(949,107,.68)}${beacon()}
      ${line('M761 144q8-3 13 4 5-9 13-7m8 18q5-2 9 2 3-6 10-5m-77-34q6-2 10 3 3-6 10-5','#a0c8d0',2.2)}
    `;
  }

  function southBay() {
    return `
      ${quay(252,652,203)}${quay(455,632,110)}
      ${dock(285,651,11,90)}${dock(555,632,12,90)}
      ${dock(538,720,8)}${use('lamp',280,699,.93)}${reflection(284,750,.93)}
      ${use('lamp',550,710,.96)}${reflection(551,742,.95)}
      ${use('box',577,721,.8)}${use('keeper',596,725,.75)}
      ${use('box',378,641,.97)}${use('box',401,645)}${use('box',388,629,.87)}
      ${use('box',472,624)}${use('box',493,625,.8)}${use('keeper',511,624,.89)}
      ${crane()}${use('lamp',262,639,.96)}
      ${reflection(433,704,1.1)}${boat(433,708,1.26,-3)}
      ${line('M374 692l-25-46M490 680l58-12','#b29572',1.45)}
      ${buoy(664,668,.95)}${buoy(158,759,.94)}
      ${quay(781,601,114)}${quay(895,658,265)}
      ${dock(817,599,16,90)}${dock(714,680,12)}
      ${use('lamp',797,597,.85)}${use('keeper',837,595,.83)}
      ${use('box',871,595,.94)}${use('box',852,595,.71)}
      ${reflection(745,641,.7)}${boat(749,646,.82,4,true)}
      ${use('ring',821,640,.8)}${use('keeper',778,685,.86)}
      ${use('lamp',723,683,.88)}${reflection(723,697,.91)}
      ${use('box',818,721,.85)}${use('box',813,734,.8)}
      ${cottage(917,649,.98,true)}${cottage(994,660,.67)}
      ${cottage(1051,661,.68,true)}${cottage(1110,660,.71)}
      ${use('lamp',963,658,.82)}${use('lamp',1148,653,.92)}
      ${reflection(963,683,.88)}${reflection(1054,683,.79)}${reflection(1148,683,.99)}
      ${boat(1028,749,.81,4)}${buoy(1260,765,.8)}
      ${boat(124,913,.87,-5)}${boat(828,877,.88,6,true)}
      ${buoy(538,865,.96)}${buoy(1176,981,.9)}
    `;
  }

  function trackside() {
    return `
      ${cottage(-102,328,.93)}${cottage(121,360,1.14,true)}
      ${use('lamp',72,374)}${use('keeper',149,380,.87)}
      ${use('box',165,359,.86)}${use('ring',103,349,.69)}
      ${line('M43 366v-76m-13 16h26M31 309l-16 54m39-54 16 56',ink,2.5)}
      ${line('M43 362v-70m-11 14h23','#a6b0a1',1.4)}
      <path d="M44 292l28 6-28 6Z" fill="#e57842" stroke="${ink}" stroke-width="1.4"/>
      ${glow(43,289,16)}${oval(43,289,2,2,'#ffd680')}
      ${cottage(1092,352,1.04)}${use('lamp',1139,368)}
      ${use('keeper',1059,376,.85)}${use('box',1118,380,.85)}
      ${use('box',1132,388,.73)}${use('ring',1078,346,.61)}
      ${cottage(1308,340,.96,true)}
      ${line('M1008 436h131M1019 423q25 12 52 0t55 0','#75928f',2)}
      ${repeat(6,i=>line('M'+(1010+25*i)+' 443v-17','#193343',4))}
      ${use('lamp',648,550,.79)}${use('lamp',859,549,.84)}
      ${use('rock',470,400,.8)}${use('rock',453,408,.56)}
    `;
  }

  window.BreakwaterDistrict = () => `
    ${definitions()}
    <g pointer-events="none" stroke-linejoin="round" stroke-linecap="round">
      ${terrain()}${northBay()}${trackside()}${southBay()}
    </g>`;
})();
