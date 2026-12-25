/* Each plate is drawn in the same architectural coordinates. The glass,
   the landscape, and the masonry are separate layers in the arch. */
const Plates = (() => {
  const opening = 'M176 846V423a324 324 0 0 1 648 0V846Z';
  const times = (count, draw) => Array.from({ length: count }, (_, n) => draw(n)).join('');
  const n = value => Math.round(value * 10) / 10;
  const point = (x, y) => n(x) + ' ' + n(y);

  // Repeat the same small irregularities in each impression of a plate.
  function random(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    };
  }

  function gradient(id, colors, direction = 'x2="0" y2="1"') {
    return `<linearGradient id="${id}" ${direction}>${colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  }

  function definitions() {
    const rand = random(9873);
    const across = 'x2="1" y2="0"';
    return `<defs>
      <clipPath id="opening"><path d="${opening}"/></clipPath>
      ${gradient('limestone', ['#f5dfb9','#e2c498','#d8b889'], 'x2=".88" y2=".72"')}
      ${gradient('floor', ['#c5a475','#ebd2a7','#e8c99a'])}
      ${gradient('shaft', ['#b49062','#ebcfa1','#f5e1ba','#ebd1a5','#c6a575'], across)}
      ${gradient('recess', ['#8c704d','#b89c73','#c9ab7f'])}
      ${gradient('metal', ['#86602d','#c59145','#ffe19d','#b07b37','#714423'], across)}
      ${gradient('clay', ['#8e3727','#bd5031','#d57548','#ab4129','#713223'], across)}
      ${gradient('sky', ['#73a8a0','#ecce99','#f7dda4'])}
      ${gradient('oceanSky', ['#609197','#aad0bf','#f2d2a1'])}
      ${gradient('roseSky', ['#b4674a','#f0b77e','#f9dda9'])}
      ${gradient('water', ['#abc8ad','#649991','#2f6d69','#144a4b'])}
      ${gradient('foam', ['#f8f2cc','#7fada6','#cdd9b7'])}
      ${gradient('mist', ['#ffefd0','#fff2c7','#efd2a6'])}
      ${gradient('sunRed', ['#dd6335','#b9341c'])}
      ${gradient('sunBlue', ['#186564','#164744'])}
      <radialGradient id="aureole"><stop stop-color="#fffad2" stop-opacity=".85"/><stop offset="1" stop-color="#ffe499" stop-opacity="0"/></radialGradient>
      <pattern id="grain" patternUnits="userSpaceOnUse" width="147" height="152">
        ${times(270, i => `<circle cx="${n(rand()*147)}" cy="${n(rand()*152)}" r="${n(.25 + rand()*.97)}" fill="${i%3 ? '#674428' : '#fff8d8'}" opacity="${i%4 ? '.11' : '.22'}"/>`)}
        ${times(30, () => `<path fill="none" stroke="#57351e" stroke-width=".75" opacity=".16" d="M${point(rand()*147,rand()*152)}l${point(1+rand()*5,rand()-.5)}"/>`)}
      </pattern>
      <pattern id="shadowHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V9" stroke="#42301c" stroke-width="1" opacity=".17"/>
      </pattern>
      <pattern id="brick" width="135" height="72" patternUnits="userSpaceOnUse">
        <path d="M0 0H135M0 36H135M0 0V36M66 36V72" stroke="#593720" opacity=".13" stroke-width="1.7" fill="none"/>
      </pattern>
    </defs>`;
  }

  function birds(x, y, scale = 1, ink = '#214b46') {
    const single = (dx, dy, size, angle) => `<path transform="translate(${dx} ${dy}) scale(${size}) rotate(${angle})" d="M-21-9Q-6-10 0-1Q9-11 24-8Q8-6 0 4Q-9-5-21-9" />`;
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${ink}"><g class="flying">
      ${single(0,0,.8,-7)}${single(-44,21,.58,9)}${single(35,-25,.49,-11)}${single(61,-12,.34,4)}
    </g></g>`;
  }

  function cypress(x, y, h, light = false) {
    const rand = random(Math.round(x * 13 + y));
    return `<g transform="translate(${x} ${y}) scale(${h/200})">
      <path d="M-3 0L-2-82H2L4 0Z" fill="#584936"/>
      <path d="M0-200C-4-190-8-181-10-164Q-19-144-17-124C-28-104-19-92-25-77C-28-46-21-22-3-18C13-13 22-29 22-44Q30-54 21-81C27-98 17-120 17-131Q10-185 0-200Z" fill="${light ? '#497b69' : '#153f39'}"/>
      <path d="M0-200C-12-168-5-160-17-134C-21-113-13-105-24-80C-25-47-21-31-6-22Q-12-39-5-59L-4-125Q4-149 0-200" fill="${light ? '#709376' : '#2c6050'}"/>
      <path d="${times(55, () => {
        const cy = 27 + rand()*152;
        const cx = (rand()-.54)*(200-cy)*.21;
        return `M${point(cx,-cy)}l${point(cx < 0 ? -1.6 : 1.6,-2-rand()*5)}`;
      })}" stroke="#bad09a" opacity=".32" stroke-linecap="round" fill="none" stroke-width="1.05"/>
    </g>`;
  }

  function orangeTree(x, y, scale) {
    const rand = random(x + y);
    const leaf = (cx, cy, r, color) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse cy="2" rx="40" ry="5" fill="#2b4838" opacity=".3"/>
      <path d="M-5 0Q-1-42-9-72L-32-107-2-81 4-118 6-84 38-105 6-70 5 0Z" fill="#674c31"/>
      ${leaf(-29,-105,39,'#2c6050')}${leaf(24,-103,45,'#194e47')}${leaf(-2,-132,44,'#326d58')}
      ${leaf(-36,-130,27,'#437e5e')}${leaf(9,-98,38,'#255746')}${leaf(40,-127,24,'#245548')}
      <path d="${times(61, () => {
        const angle = rand() * 6.28, r = Math.sqrt(rand());
        return `M${point(56*r*Math.cos(angle),-115+45*r*Math.sin(angle))}l${point(rand()*7-3.5,-4)}`;
      })}" stroke="#9eaf71" stroke-width="2.8" opacity=".55" stroke-linecap="round" fill="none"/>
      ${times(17, i => {
        const a = i * 2.4, r = 17 + rand()*40;
        const cx = n(r*Math.cos(a)), cy = n(-119 + .87*r*Math.sin(a));
        return `<circle cx="${cx}" cy="${cy}" r="${n(3.2 + rand()*2.9)}" fill="${i%3 ? '#ed9c36' : '#de5a28'}"/><circle cx="${cx-1}" cy="${cy-2}" r="1.5" fill="#ffe5a0"/>`;
      })}
    </g>`;
  }

  function water(top) {
    const rand = random(473);
    const ripples = (count, nearSun) => times(count, () => {
      const t = rand();
      const x = nearSun ? 495 + (rand()-.5)*(39+210*t) : 152+rand()*675;
      return `M${point(x, top+t*(858-top))}h${n((nearSun ? 6 : 9)+rand()*(17+t*52))}`;
    });
    return `<rect x="150" y="${top}" width="700" height="${875-top}" fill="url(#water)"/>
      <path d="${ripples(140,false)}" stroke="#e4edcc" opacity=".37" stroke-linecap="round" stroke-width="1.7"/>
      <path d="${ripples(83,false)}" stroke="#143f42" opacity=".27" stroke-width="2.6"/>
      <path d="${ripples(55,true)}" stroke="#ffe2a1" opacity=".75" stroke-linecap="round" stroke-width="2.9"/>`;
  }

  function arcade(x, y, count, width, height, face, back) {
    const row = fill => times(count, i => `<path transform="translate(${i * width} 0)" fill="${fill}"
      d="M0 0H${width}V${height}H${width*.89}V${width*.54}a${width*.39} ${width*.39} 0 0 0 ${-width*.78} 0V${height}H0Z"/>`);
    return `<g transform="translate(${x} ${y})">
      <g transform="translate(7 5)">${row(back)}</g>${row(face)}
      <path d="M-4-3h${width*count+8}" fill="none" stroke="${face}" stroke-width="10"/>
      <path d="M-4-7h${width*count+8}" fill="none" stroke="#fff1bc" stroke-width="2.7"/>
      <path d="M-4 3h${width*count+8}" fill="none" stroke="${back}" stroke-width="2"/>
    </g>`;
  }

  function stairs(x, y, count, run, rise, side, tread, base = 26) {
    const steps = times(count, () => `v${-rise}h${run}`);
    return `<g transform="translate(${x} ${y})">
      <path d="M0 0${steps}v${rise*count+base}H0Z" fill="${side}"/>
      <path d="${times(count, i => `M${point(run*i,-rise*(i+1))}h${run}`)}" stroke="${tread}" stroke-width="3.3" stroke-linecap="square" fill="none"/>
    </g>`;
  }

  function horizon(variant) {
    return `<path d="M126 544Q267 415 347 469T473 458Q532 431 604 448T802 388L878 641H112Z" fill="${variant === 2 ? '#c28e71' : '#84a093'}" />
      <path d="M102 460Q216 464 294 505T440 528Q488 483 543 494Q697 491 779 462L859 645H96Z" fill="${variant === 2 ? '#a0705a' : '#5a847c'}" />
      <path d="M181 560Q302 500 414 535T580 560Q645 523 845 488V698H165Z" fill="${variant === 2 ? '#664d43' : '#366c66'}"/> `;
  }

  function orchard() {
    return `<rect width="1000" height="880" fill="url(#sky)"/>
      <path d="M140 283Q253 260 327 284T586 267T917 231M132 302Q221 280 362 301M553 282Q681 239 873 259" stroke="#fce2a7" stroke-width="3" opacity=".67" fill="none"/>
      ${horizon(0)}
      ${arcade(150,481,11,65,136,'#dbb171','#956043')}
      ${water(605)}
      <path d="M175 605H820V618H175Z" fill="#245b57" opacity=".44"/>
      ${times(6, i => cypress(223 + i*31,572,[99,126,133,106,82,60][i],true))}
      <path d="M142 545H350V582H408V677H137Z" fill="#d39a61"/>
      <path d="M142 545H350L368 554H157M350 582H408L419 590H350" fill="#ffe4a8"/>
      ${stairs(418,688,9,-14,10,'#b26242','#fed793')}
      <path d="M134 681L368 680 472 711 476 738 175 779Z" fill="#955239"/>
      <path d="M124 663H354L476 711H120Z" fill="#f3cf8f"/>
      ${orangeTree(316,660,.79)}${orangeTree(233,677,1.05)}
      <path d="M608 622V502H669V449H718V423H853V646Z" fill="#edc58b"/>
      <path d="M645 621V483H815V635Z" fill="#965334"/>
      <path d="M656 506V410H709V506Z" fill="#f4d396"/>
      <path d="M709 410L731 422V512L708 506Z" fill="#b45632"/>
      <path d="M652 410L683 378 714 410Z" fill="#bc4f29"/>
      <path d="M682 378V352" stroke="#6b4c29" stroke-width="2"/><circle cx="682" cy="351" r="4" fill="#ffdb75"/>
      <path d="M665 461V439a17 17 0 0 1 34 0V461Z" fill="#354d3d"/>
      <path d="M682 424V433M673 449Q677 442 677 438a5 5 0 0 1 10 0Q687 443 691 449Z" fill="#e1a44d" stroke="#f2bc64" stroke-width="1.7"/>
      ${arcade(643,508,4,50,112,'#df9f65','#7c492f')}
      ${stairs(577,696,13,16,11,'#cc7245','#ffdaa0')}
      <path d="M604 644H880V792H559V679H604Z" fill="#b14b2d"/>
      <path d="M588 642H840M563 678H850" stroke="#fbc682" stroke-width="9"/>
      ${cypress(792,628,253)}${cypress(753,635,193)}${cypress(610,660,122)}
      ${orangeTree(734,684,1.01)}${orangeTree(640,703,.82)}
      <path d="M613 698L884 684V868H519V801Z" fill="#df9c64"/>
      <path d="M518 801L604 701 865 677V728L659 735Z" fill="#f9da9b"/>
      ${stairs(510,851,9,23,13,'#b26442','#ffdf9a')}
      <path d="M100 698L337 714 426 858H120Z" fill="#f1c48b"/>
      <path d="M143 722L352 739 394 866H81Z" fill="#b05535"/>
      ${cypress(200,787,293)}${orangeTree(292,780,1.17)}
      ${birds(398,414,.9)}
      <g class="discovery">
        ${times(6, i => {
          const x = [252,304,352,664,729,767][i], y = [405,321,388,274,339,298][i];
          return `<path d="M${x} 60V${y}" stroke="#ffdfa1" stroke-width="1.6"/>
            <circle cx="${x}" cy="${y}" r="10" fill="#da672d" stroke="#f9cb75" stroke-width="2"/>
            <path d="M${x} ${y-11}q-11-15-22-5 10 11 22 5" fill="#286456"/>`;
        })}
        ${birds(592,230,.52)}
      </g>`;
  }

  function sailboat(x, y, s, sailColor) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <g class="sail">
        <path d="M-39 12Q0 17 48 10L32 16H-32Z" fill="#163e40" opacity=".65"/>
        <path d="M-48-5Q-4 0 52-9L38 6H-35Z" fill="#8f3826"/>
        <path d="M-48-5Q-4 0 52-9M4-4V-107" stroke="#563c29" stroke-width="2.8" fill="none"/>
        <path d="M1-95Q-32-53-36-14Q-14-10 1-13Z" fill="${sailColor}"/>
        <path d="M8-84L39-17 8-15Z" fill="#faeac4"/>
        <path d="M5-106Q18-109 29-101L5-98Z" fill="#b63f22"/>
        <path d="M-38 25H19M-16 32H1M23 27H49" stroke="#abd3b6" opacity=".6" stroke-width="3"/>
      </g>
    </g>`;
  }

  function sea() {
    const rand = random(907);
    return `<rect width="1000" height="880" fill="url(#oceanSky)"/>
      <path d="M130 356Q228 309 361 333T576 283T899 231M224 382Q367 331 531 330M455 301Q691 216 834 257" stroke="#eff0c8" stroke-width="2.4" opacity=".72" fill="none"/>
      <path d="M108 539Q270 389 374 480T628 450T827 410V598H100Z" fill="#69938a" opacity=".86"/>
      <path d="M129 450L207 409 253 419 312 497 386 519 456 578H135Z" fill="#295d5a"/>
      ${times(16, i => {
        const x = 172 + i*11, y = 418 + rand()*23 + i*5, h = 22+rand()*39;
        return `<g transform="translate(${n(x)} ${n(y)})">
          <path d="M0 0v${n(-h)}h28v${n(h)}Z" fill="${i%2 ? '#f5d399' : '#f1b683'}"/>
          <path d="M0 ${n(-h)}l14-8 16 8Z" fill="#ab5231"/>
          <path d="M6 ${n(-h+7)}v10m9-10v10" stroke="#314c43" stroke-width="4"/>
        </g>`;
      })}
      <path d="M121 438L265 469 336 516 409 559 421 613H133Z" fill="#416d60"/>
      <path d="M643 513Q726 407 881 449V568H582Z" fill="#537a70"/>
      ${water(540)}
      ${birds(389,300,.65,'#215152')}
      ${sailboat(663,597,.43,'#ffecb4')}
      <path d="M152 522L216 515 233 565 307 581 311 629 392 637 342 652H138Z" fill="#174947"/>
      <path d="M126 521H201L264 592H325V633H125Z" fill="#b95e3e"/>
      ${stairs(342,675,9,-18,14,'#de9362','#ffe1aa')}
      <path d="M689 545H801L888 478V714H657Z" fill="#97593c"/>
      ${arcade(687,526,3,56,123,'#d4925c','#563c30')}
      ${stairs(584,730,13,16,11,'#cc7a4d','#ffdb95',30)}
      <g fill="url(#foam)">
        <path d="M350 468Q348 562 382 704H414Q382 551 384 468Z"/>
        <path d="M448 462Q477 600 455 664H506Q515 562 504 457Z"/>
        <path d="M568 478Q576 579 540 711H563Q590 614 599 457Z"/>
      </g>
      <g fill="none" stroke="#effadc" stroke-width="1.8" opacity=".82">
        <path d="M360 473Q351 513 391 696M366 466Q365 554 399 701M470 481Q488 569 472 656M480 472Q500 588 485 662M585 463Q579 598 550 703"/>
        ${times(3, i => times(3, j => `<ellipse cx="${[399,482,551][i]}" cy="${[704,665,711][i]}" rx="${17+j*15}" ry="${3+j*3}" opacity="${1-j*.25}"/>`))}
      </g>
      <g class="float">
        <path d="M298 440Q331 512 474 518Q601 517 652 440Z" fill="#8f4e36"/>
        <path d="M308 453Q344 496 464 501Q380 480 372 453Z" fill="#c37449"/>
        <path d="M462 511L478 537 496 512" fill="#c08b46"/>
        <path d="M297 441H653L642 463H309Z" fill="#edb274"/>
        <path d="M304 455H648" stroke="#ab5835" stroke-width="3"/>
        <ellipse cx="474" cy="440" rx="180" ry="17" fill="#ffe5ab"/>
        <ellipse cx="474" cy="439" rx="160" ry="11" fill="#4a8f88"/>
        <path d="M362 436H465M486 441H568" stroke="#e9f2cf" stroke-width="2"/>
        <path d="M335 437H376L371 446H340ZM451 443H499L486 454H457ZM562 440H602L594 450H566Z" fill="#b5d5ba"/>
        <path d="M322 443Q474 486 631 443" stroke="#f8dda0" stroke-width="3" fill="none"/>
      </g>
      ${sailboat(289,766,1.05,'#db6638')}${sailboat(624,824,.93,'#f8ce85')}
      <g class="discovery">
        ${times(45, () => {
          const x = 343 + rand()*269, y = 245 + rand()*180;
          return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(.8 + rand()*3.5)}" fill="#fff3c4" opacity=".7"/>`;
        })}
        ${sailboat(395,413,.55,'#c1492b')}${sailboat(689,287,.69,'#f4b665')}
        ${birds(311,212,.73,'#fdf1c8')}
      </g>`;
  }

  function paperBird(x, y, scale, angle, paper = '#ffefc2') {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      <path d="M-51-26L-4 1 36-32 19 3 48 5 4 15-17 13-38 23-26 7Z" fill="${paper}"/>
      <path d="M-51-26L-4 1 4 15-26 7ZM-4 1L36-32 9 2Z" fill="#b25b34" opacity=".53"/>
      <path d="M-4 1L24 0 4 15Z" fill="#994329" opacity=".5"/>
      <circle cx="23" cy="5" r="1.4" fill="#443529"/>
    </g>`;
  }

  function flight(x, y, count, run, rise, side, edge) {
    const length = count*run, height = count*rise;
    return `<g transform="translate(${x} ${y})">
      <path d="M0 0${times(count, () => `v${-rise}h${run}`)}v23L0 28Z" fill="${side}"/>
      <path d="M0 28L${length} ${23-height}l-20 12L-17 36Z" fill="#714233"/>
      <path d="${times(count, i => `M${point(i*run,-(i+1)*rise)}h${run}`)}" stroke="${edge}" stroke-width="3" fill="none"/>
    </g>`;
  }

  function wings() {
    const rand = random(345);
    return `<rect width="1000" height="880" fill="url(#roseSky)"/>
      <path d="M140 230Q501 118 842 323M200 351Q656 50 872 309M180 410Q394 348 831 426" stroke="#fbe8b6" opacity=".42" stroke-width="1.7" fill="none"/>
      ${times(90, () => {
        const x = n(180 + rand()*640), y = n(90+rand()*395);
        return `<circle cx="${x}" cy="${y}" r="${n(.4+rand()*1.7)}" fill="#ffebba" opacity=".82"/>`;
      })}
      ${horizon(2)}
      <path d="M176 520Q389 645 494 590Q610 530 835 584V880H175Z" fill="#38605b"/>
      <path d="M160 588Q339 702 506 659Q674 607 841 705V873H163Z" fill="#234847"/>
      <path d="M139 396H298V844H120Z" fill="#9d5033"/>
      <path d="M239 396H302V824H239Z" fill="#703b2c"/>
      ${arcade(129,369,3,54,76,'#efba80','#6f442d')}
      <path d="M150 390H296V847H124Z" fill="url(#brick)"/>
      <path d="M630 695V452H761V695Z" fill="#ac5030"/>
      <path d="M678 449V696H777V449Z" fill="#78382a"/>
      <path d="M633 451L664 415H770V451Z" fill="#ee9659"/>
      ${arcade(612,391,3,49,71,'#eab372','#8b4e31')}
      <path d="M679 381V233" stroke="#463726" stroke-width="3"/>
      <path d="M679 238Q718 215 762 246L728 256 747 273Q718 253 679 271Z" fill="#ae301e"/>
      ${flight(626,486,12,-21,9,'#b55f39','#ffe2a6')}
      <path d="M335 373H383V411H335Z" fill="#f3c987"/>
      <path d="M335 410L359 434 382 410Z" fill="#824635"/>
      <g class="float">
        ${paperBird(358,350,.76,-5)}
      </g>
      ${flight(385,630,13,19,11,'#dd9b62','#ffda91')}
      ${arcade(608,474,2,61,239,'#c67445','#6f3829')}
      <path d="M427 666L523 654V853H427Z" fill="#86503b"/>
      ${flight(381,629,12,-19,10,'#c56847','#ffe0a2')}
      <path d="M170 524H234V847H170Z" fill="#d68951"/>
      <path d="M163 541L187 556V840H160Z" fill="#622e27"/>
      <path d="M325 622H427V650H325ZM295 636H407V855H295Z" fill="#e1a266"/>
      <path d="M349 656H407V855H349Z" fill="#85412b"/>
      <path d="M358 836V703a20 20 0 0 1 40 0V836Z" fill="#283f38"/>
      ${flight(606,763,13,-16,10,'#cc7541','#ffdc99')}
      ${stairs(525,858,14,23,12,'#b15635','#f8c692')}
      ${stairs(407,858,14,-19,11,'#d1864c','#f8d08f')}
      ${cypress(792,769,293)}${cypress(754,753,206)}${cypress(205,771,200)}
      <g class="flying">
        ${paperBird(489,540,.59,-21)}${paperBird(552,460,.39,-17)}
        ${paperBird(749,617,1.09,-8)}${paperBird(274,649,.7,12)}
      </g>
      ${birds(391,238,.67,'#753522')}
      <g class="discovery">
        <g class="flying">
          ${paperBird(320,278,.9,-14)}${paperBird(424,218,.56,4)}
          ${paperBird(553,197,.45,-15)}${paperBird(625,238,.66,18)}
          ${paperBird(654,363,.82,-24)}${paperBird(445,693,1.02,12)}
        </g>
      </g>`;
  }

  function masonry() {
    const rand = random(852);
    const ashlar = times(9, i => {
      const y = 846 - 113*i;
      return `M-2600 ${y}H3600` + times(15, j => `M${n((j-5)*233 + (i%2 ? 80 : -46) + 35*rand())} ${y}v-113`);
    });
    const surround = `<path d="M-359 824V385a200 200 0 0 1 400 0V824" fill="url(#recess)" stroke="#c1a076" stroke-width="26"/>
      <path d="M-359 824V385a200 200 0 0 1 400 0V824" fill="none" stroke="#f7dfb3" stroke-width="5"/>
      <path d="M-357 387H39M-357 398H39M-357 752H39" stroke="#916941" stroke-width="2.4" opacity=".53"/>
      <path d="M-321 389H-10V755H-321Z" fill="#987044" opacity=".17"/>
      <path d="M-408 823H59V845H-408Z" fill="#e1c497"/>
      <path d="M-420 830H72V847H-420Z" fill="#a88a5e"/>
      <path d="M-16 4V146h-33V4M-260 3V146H-72V3" stroke="#7f5a37" opacity=".29" stroke-width="2" fill="none"/>`;
    return `
      <rect x="-2600" y="-1800" width="6200" height="2660" fill="#ebd5ad"/>
      <rect x="-1300" y="-600" width="3600" height="1448" fill="url(#limestone)"/>
      <path d="${ashlar}" stroke="#986e42" stroke-width="1.3" opacity=".24" fill="none"/>
      <path d="${ashlar}" transform="translate(0 2)" stroke="#fff1cd" stroke-width="1.7" opacity=".48" fill="none"/>
      ${surround}<g transform="translate(1000 0) scale(-1 1)">${surround}</g>
      <path d="M-2100-1200H530L-365 846H-2100ZM-156 846L535-700 660-700-14 846Z" fill="#4a5542" opacity=".17"/>
      <path d="M630 846L1850-900H2800V846Z" fill="#50452d" opacity=".17"/>
      <path d="M-2500 846H3500V2000H-2500Z" fill="url(#floor)"/>
      <path d="M-2500 846H3500M-2500 879H3500M-2500 926H3500M-2500 995H3500M-2500 1100H3500M-2500 1260H3500
        ${times(25, i => `M${500+(i-12)*158} 846L${500+(i-12)*615} 1810`)}" stroke="#885934" stroke-width="1.8" opacity=".32" fill="none"/>
      <path d="M-1700 846H-322L307 1460H-1700ZM-17 846H157L722 1460H415ZM780 846H935L1421 1161H1200Z" fill="#495746" opacity=".23"/>
      <path d="M862 846H3500V1120H1472Z" fill="#664726" opacity=".15"/>
      <path d="M118 863V440a395 395 0 0 1 790 0V863" fill="none" stroke="#5b492d" stroke-width="40" opacity=".26"/>
      <path d="M90 843V423a410 410 0 0 1 820 0V843" stroke="#fcdfb3" stroke-width="5" fill="#ae8859"/>
    `;
  }

  function polar(cx, cy, r, angle) {
    return point(cx + r*Math.cos(angle), cy + r*Math.sin(angle));
  }

  function wedge(inside, outside, start, end) {
    const p = (r, a) => polar(500,423,r,a);
    return `M${p(inside,start)}L${p(outside,start)}A${outside} ${outside} 0 0 1 ${p(outside,end)}
      L${p(inside,end)}A${inside} ${inside} 0 0 0 ${p(inside,start)}Z`;
  }

  function column() {
    return `
      <path d="M92 425H176V833H92Z" fill="url(#shaft)"/>
      <path d="M97 442H163V796H97Z" fill="none" stroke="#a57d4d" stroke-width="2"/>
      <path d="M102 450H157V787H102Z" fill="#efd4a4"/>
      <path d="M108 456H150V781H108Z" stroke="#f9eac7" stroke-width="2.5" fill="none"/>
      <path d="M130 462V772" stroke="#89633b" stroke-width="1.6"/>
      <path d="M130 462L136 488 130 503 124 488ZM130 767L136 740 130 725 124 740Z" fill="#a06e34"/>
      <g transform="translate(130 615)">
        <path d="M-15 0L0-28 15 0 0 28Z" fill="#bc8d4a" stroke="#704927" stroke-width="1.6"/>
        <path d="M-10 0L0-19 10 0 0 19Z" fill="#f3d9a8"/>
        <circle r="5" fill="#af472c"/>
      </g>
      <path d="M164 429H176V837H164Z" fill="#85603c"/>
      <path d="M86 422H178V441H86Z" fill="#8d6948"/>
      <path d="M83 405H177V427H83Z" fill="url(#shaft)"/>
      <path d="M80 402H178V409H80ZM83 425H178V430H83Z" fill="#fde7bc"/>
      <path d="M79 413H178" stroke="#9e7042" stroke-width="3"/>
      <path d="M90 795H178V806H90Z" fill="#b9915c"/>
      <path d="M82 806H177V831H82Z" fill="url(#shaft)"/>
      <path d="M76 830H176V849H76Z" fill="#bd9866"/>
      <path d="M76 830H176M82 805H176" stroke="#f2d9a9" stroke-width="5"/>
      <rect x="168" y="431" width="8" height="405" fill="url(#metal)"/>
    `;
  }

  function stonework() {
    const arc = (r, w, color) => `<path d="M${500-r} 423a${r} ${r} 0 0 1 ${r*2} 0" fill="none" stroke="${color}" stroke-width="${w}"/>`;
    const stone = ['#ebcd99','#f1dcad','#e3c292','#efd29e','#ebcf9f','#e3c291','#efd3a7'];
    return `<g aria-hidden="true">
      ${arc(366,85,'#aa8455')}
      ${arc(404,8,'#f9dfab')}${arc(398,5,'#8e6840')}
      ${times(23, i => {
        const a = Math.PI + Math.PI*i/23;
        const b = Math.PI + Math.PI*(i+1)/23;
        return `<path d="${wedge(351,395,a+.0025,b-.0025)}" fill="${stone[i%7]}"/>
          <path d="${wedge(351,356,a+.0025,b-.0025)}" fill="#b28351" opacity=".44"/>
          <path d="${wedge(356,395,a+.0025,a+.009)}" fill="#f9e7bc"/>
          <path d="${wedge(387,395,a+.004,b-.004)}" fill="#fff2c7" opacity=".36"/>`;
      })}
      <path d="${wedge(351,396,Math.PI,4.35)}" fill="#775634" opacity=".14"/>
      <path d="${wedge(351,396,Math.PI,3.98)}" fill="url(#shadowHatch)"/>
      ${arc(350,4,'#ffe7ba')}${arc(344,8,'#9b7443')}${arc(340,3,'#f8da95')}
      ${arc(333,12,'#765331')}${arc(325.5,4,'#ce9748')}
      <path d="${times(121, i => {
        const a = Math.PI + Math.PI*i/120;
        return `M${polar(500,423,i%5 ? 332 : 328,a)}L${polar(500,423,338,a)}`;
      })}" stroke="#fbe8b6" stroke-width="1.7"/>
      ${times(11, i => `<g transform="translate(${polar(500,423,374,Math.PI+(i+1)*Math.PI/12)})">
        <circle r="3.9" fill="#825c30"/><circle cx="-1" cy="-1" r="2.5" fill="#dba85a"/></g>`)}
      <path d="M467 16H533L523 83 500 95 477 83Z" fill="#bb8a4c" stroke="#815733" stroke-width="1.5"/>
      <path d="M470 18H530L520 77 500 87 480 77Z" fill="#f6db9f"/>
      <circle cx="500" cy="50" r="18" stroke="#b37c34" stroke-width="2" fill="none"/>
      <path d="M500 27L505 45 519 50 505 55 500 74 495 55 481 50 495 45Z" fill="#9b6630"/>
      <circle cx="500" cy="50" r="5.6" fill="#b93f26"/>
      ${column()}<g transform="translate(1000 0) scale(-1 1)">${column()}</g>
      <path d="M170 838H830L862 852H138Z" fill="#f8dfa7"/>
      <path d="M138 852H862V866H138Z" fill="#986b46"/>
      <path d="M138 866H862L898 878H102Z" fill="#efd3a2"/>
      <path d="M102 878H898V894H102Z" fill="#b18c5a"/>
      <path d="M102 878H898M138 852H862" stroke="#ffedc5" stroke-width="3.5"/>
      <path d="M102 894H898L959 916H151Z" fill="#745833" opacity=".27"/>
      <path d="M652 838H830L862 852V866L898 878V894H751Z" fill="#433e2b" opacity=".16"/>
      <g transform="translate(500 931) scale(1 .32)">
        <circle r="102" fill="none" stroke="#936737" stroke-width="3.5"/>
        <circle r="96" fill="none" stroke="#c2924b" stroke-width="6"/>
        ${times(8, i => `<g transform="rotate(${i*45})">
          <path d="M0 0L-14-35 0-${i%2 ? 65 : 97}Z" fill="#f8deb0"/>
          <path d="M0 0L14-35 0-${i%2 ? 65 : 97}Z" fill="${i%2 ? '#9a6d35' : '#9d4c32'}"/>
        </g>`)}
        <circle r="17" fill="#b48847" stroke="#ffda91" stroke-width="4"/>
      </g>
    </g>`;
  }

  function foreground() {
    return `<g>
      <path d="M33 888L127 892 384 970 301 977Z" fill="#4c432f" opacity=".23"/>
      <ellipse cx="93" cy="890" rx="74" ry="15" fill="#5f3b22" opacity=".27"/>
      ${cypress(81,789,310)}
      ${cypress(109,793,196,true)}
      <g transform="translate(89 787)">
        <path d="M-39-8C-94-16-67 52-28 51M39-8C94-16 67 52 28 51" fill="none" stroke="#8c4226" stroke-width="8"/>
        <path d="M-42-10Q-29 5-49 23Q-56 58-19 84L-26 99H26L19 84Q56 58 49 23Q29 5 42-10Z" fill="url(#clay)"/>
        <path d="M-42-10Q0 0 42-10V-18H-42Z" fill="#ca6535"/>
        <ellipse cy="-18" rx="43" ry="6.5" fill="#4d3625" stroke="#f29959" stroke-width="3"/>
        <path d="M-45 19Q0 28 45 19M-49 28Q0 37 49 28M-30 75Q0 81 30 75" stroke="#ec9d59" fill="none" stroke-width="2.5"/>
        <path d="M-38 51L-28 40-17 54-5 41 7 54 19 39 30 51 39 37" stroke="#fbba6d" stroke-width="2.3" fill="none"/>
        <rect x="-30" y="95" width="60" height="8" rx="3" fill="#873721"/>
      </g>
      <g transform="translate(933 0)">
        <path d="M-61 888L192 972H288L60 894Z" fill="#604829" opacity=".25"/>
        <path d="M-60 881H60V898H-60Z" fill="#9f774a"/>
        <path d="M-44 715H45V882H-44Z" fill="url(#shaft)"/>
        <path d="M-44 720H45V742H-44Z" fill="#725333" opacity=".37"/>
        <path d="M-30 751H30V861H-30Z" stroke="#a57b45" stroke-width="2" fill="#efd6ac"/>
        <path d="M-64 706H65V725H-64Z" fill="#ca9e62"/>
        <path d="M-50 694H52L65 706H-64Z" fill="#fae1ab"/>
        <path d="M-65 707H66M-55 880H55" stroke="#f4d395" stroke-width="4"/>
        <path d="M-38 698L-30 689H30L38 698Z" fill="url(#metal)"/>
        <path d="M0 689V655" stroke="#825527" stroke-width="8"/>
        <path d="M0 687L-35 656M0 687L35 656" stroke="#93672e" stroke-width="4.3"/>
        <circle cy="602" r="69" fill="#dbb05b" fill-opacity=".09" stroke="#764924" stroke-width="5"/>
        <circle cy="602" r="65" fill="none" stroke="#f3c371" stroke-width="2.8"/>
        <g transform="translate(0 602) rotate(26)">
          <path d="M0-87V87" stroke="#69451e" stroke-width="3"/>
          <ellipse rx="39" ry="67" fill="none" stroke="url(#metal)" stroke-width="5"/>
          <circle r="21" fill="url(#clay)" stroke="#a76929" stroke-width="3"/>
          <circle cy="-85" r="5" fill="#a2692d"/>
          <ellipse rx="81" ry="25" fill="none" stroke="url(#metal)" stroke-width="6"/>
        </g>
      </g>
    </g>`;
  }

  // Two close spacings make real beats where the transparent bands overlap.
  // Keep the lines broad enough to read when the arch is phone-sized.
  function engraving(room, sheet) {
    const step = sheet ? 15.8 : 15;
    const lines = times(room === 1 ? 80 : 56, i => {
      const r = n((i+1)*step);
      if (room === 0) {
        return `M${-r} 0a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
      }
      if (room === 1) {
        const y = n(i*step - 408);
        return `M-780 ${y}q130-110 260 0t260 0t260 0t260 0t260 0t260 0`;
      }
      const k = n(r * .74);
      return `M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z`;
    });
    const ink = sheet ? '#174d49' : '#864424';
    return `<g id="glass${sheet}" class="engraving" fill="none" stroke-linecap="round">
      <defs><path id="etch${sheet}" d="${lines}"/></defs>
      <use href="#etch${sheet}" stroke="#fff5ce" stroke-width="8.5" stroke-opacity=".44"/>
      <use href="#etch${sheet}" stroke="${ink}" stroke-width="2.8" stroke-opacity=".52"/>
    </g>`;
  }

  function receiver(x, y) {
    const ticks = times(32, i => {
      const a = i * Math.PI / 16;
      return `M${polar(0,0,58,a)}L${polar(0,0,i%4 ? 63 : 70,a)}`;
    });
    return `<g transform="translate(${x} ${y})">
      <g class="halo">
        <circle r="143" fill="url(#aureole)"/>
        <path d="${ticks}" stroke="#fff4b7" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g class="discovery" fill="none" stroke="#ffe494" stroke-width="2.7">
        <circle r="84"/><circle r="89" stroke-width="1.5"/>
        <path d="${times(48, i => {
          const a = i*Math.PI/24;
          return `M${polar(0,0,95,a)}L${polar(0,0,i%3 ? 101 : 120,a)}`;
        })}"/>
      </g>
      <circle r="52" stroke="#69451e" stroke-width="8" fill="#ffefb5" fill-opacity=".29"/>
      <circle r="52" stroke="#fddc83" stroke-width="4" fill="none"/>
      <path d="${ticks}" fill="none" stroke="#714b23" stroke-width="2.3" stroke-linecap="round"/>
      ${times(4, i => `<path transform="rotate(${i*90})" d="M0-82L6-70 0-58-6-70Z" fill="#e1a449" stroke="#77491e" stroke-width="1.7"/>`)}
    </g>`;
  }

  function half(i) {
    const color = i ? '#113f42' : '#9d321d';
    return `<g id="half${i}">
      <g transform="scale(1 ${i ? -1 : 1})">
        <path d="M-46 0A46 46 0 0 1 46 0Z" fill="url(#${i ? 'sunBlue' : 'sunRed'})" stroke="#fff2c3" stroke-width="4.3" stroke-linejoin="round"/>
        <path d="M-44-1A44 44 0 0 1 44-1Z" fill="none" stroke="${color}" stroke-width="2"/>
        <path d="M-36 0a36 36 0 0 1 72 0M-15 0a15 15 0 0 1 30 0" fill="none" stroke="#ffd889" stroke-width="2"/>
        <path d="${times(13, j => {
          const a = Math.PI+(j+1)*Math.PI/14;
          return `M${polar(0,0,j%2 ? 19 : 23,a)}L${polar(0,0,31,a)}`;
        })}" stroke="#f7db97" stroke-width="1.9" fill="none"/>
        <path d="M-10-1a10 10 0 0 1 20 0Z" fill="#fadb8d"/>
        <path d="M-44 0H44" stroke="#ffedb5" stroke-width="2"/>
      </g>
    </g>`;
  }

  function build(room, center) {
    const [x,y] = center;
    const scene = [orchard, sea, wings][room];
    return `${definitions()}${masonry()}
      <g clip-path="url(#opening)">
        ${scene()}
        <path d="${opening}" stroke="#41391e" stroke-width="36" opacity=".2" fill="none"/>
        <rect class="haze" width="1000" height="860" fill="url(#mist)" opacity=".18"/>
        ${engraving(room,0)}${engraving(room,1)}
        <path class="haze" d="M456 73L163 677V809L540 73ZM609 106L202 844H233L637 106Z" fill="#fff7d9" opacity=".13"/>
        ${receiver(x,y)}${half(0)}${half(1)}
        <path class="draggable" d="${opening}" fill="transparent"/>
      </g>
      ${stonework()}${foreground()}
      <rect x="-1100" y="-200" width="3200" height="1500" class="moved" fill="url(#grain)" pointer-events="none"/>
    `;
  }
  return { build };
})();
