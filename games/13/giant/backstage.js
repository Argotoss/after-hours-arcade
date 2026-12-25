/* A side elevation of the reconstructed act. One metre = 120 drawing units.
   The silhouette and the card use the same joints as the audience replay. */
window.GiantBackstage=(()=>{
  'use strict';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const x0=107, unit=120, floor=486;
  const rail=x0+unit, screen=x0+6*unit, crown=floor-2.4*unit;
  const gold='#efba6c', pale='#f9e3b2', blue='#86dcff';
  function words(x,y,text,size=18,color=gold,anchor='middle'){
    return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Trebuchet MS, Arial, sans-serif" font-size="${size}" font-weight="bold" letter-spacing="1.25">${text}</text>`;
  }
  function definitions(){
    return `<defs>
      <pattern id="bk-graph" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#90d5bb" opacity=".14" fill="none"/></pattern>
      <linearGradient id="bk-brass" x2="0" y2="1"><stop stop-color="#f8d690"/><stop offset=".36" stop-color="#f2bc64"/><stop offset=".6" stop-color="#ac642c"/><stop offset="1" stop-color="#e0a957"/></linearGradient>
      <linearGradient id="bk-paint" x2=".22" y2="1"><stop stop-color="#ecc173"/><stop offset=".55" stop-color="#fbe8b2"/><stop offset="1" stop-color="#cf8b51"/></linearGradient>
      <linearGradient id="bk-beam"><stop stop-color="#ffdc88" stop-opacity=".85"/><stop offset="1" stop-color="#e8b968" stop-opacity=".12"/></linearGradient>
      <radialGradient id="bk-lamp"><stop stop-color="#fffae7"/><stop offset=".4" stop-color="#ffb138" stop-opacity=".9"/><stop offset="1" stop-color="#fbb751" stop-opacity="0"/></radialGradient>
      <pattern id="bk-water" width="23" height="17" patternUnits="userSpaceOnUse"><path d="M0 1H12M9 10H20M0 14H4" fill="none" stroke="#db954a" stroke-width="2"/></pattern>
      <g id="bk-bracket" stroke="#d7a45e" stroke-width="2" fill="#183c42">
        <path d="M0 0H84L58 12H27L12 27V58L0 84Z"/><circle cx="9" cy="9" r="4" fill="#d9a25b"/>
      </g>
      <g id="bk-drum">
        <circle r="19" fill="#12242a" stroke="#9e612e" stroke-width="4"/>
        <circle r="14" fill="#234750" stroke="#f6c575" stroke-width="4"/>
        <path d="M0-12V12M-12 0H12" stroke="#dda252" stroke-width="6"/>
        <circle r="6" fill="url(#bk-brass)" stroke="#241a16" stroke-width="2"/>
      </g>
      <g id="bk-cloth">
        <rect x="713" y="185" width="228" height="301" fill="url(#bk-paint)" stroke="#dbaf6d" stroke-width="4"/>
        <circle cx="868" cy="297" r="46" fill="#d95530"/>
        <path d="M713 332L751 293L780 319L837 261L923 334L941 310V398H713Z" fill="#bc8148"/>
        ${repeat(9,i=>`<g transform="translate(${715+i*25} 405)"><path d="M0 0V-${35+i*17%44}H23V0" fill="${['#b95d38','#8f5e3a','#386063'][i%3]}"/><path d="M5-29V-18M15-29V-18" stroke="#ffd67a" stroke-width="4"/></g>`)}
        <path d="M713 400H941V486H713Z" fill="#386e72"/>
        <path d="M713 404H941V486H713Z" fill="url(#bk-water)"/>
        <path d="M714 428V386H940V428H932Q898 371 872 428H855Q821 371 795 428H776Q740 371 720 428Z" fill="#24424a" stroke="#f1bb6b" stroke-width="3"/>
        <path d="M714 198H940M714 477H940" stroke="#ffe494" stroke-width="5"/>
      </g>
      <clipPath id="bk-paperL"><rect x="705" y="180" width="122" height="307"/></clipPath>
      <clipPath id="bk-paperR"><rect x="827" y="180" width="121" height="307"/></clipPath>
      <clipPath id="bk-shadow"><path id="md-void" d="M700 185H954V486H700Z"/></clipPath>
      <clipPath id="bk-upstage"><path d="M31 30H970V486H31Z"/></clipPath>
      ${Meridian.figure()}
    </defs>`;
  }
  function surround(){
    return `<rect width="1000" height="650" fill="#10272e"/>
      <rect x="15" y="15" width="970" height="620" fill="#17353b" stroke="#a97746" stroke-width="2"/>
      <rect x="23" y="23" width="954" height="604" fill="url(#bk-graph)" stroke="#734f34" stroke-width="2"/>
      <use href="#bk-bracket" transform="translate(15 15)"/>
      <use href="#bk-bracket" transform="translate(985 15) scale(-1 1)"/>
      <use href="#bk-bracket" transform="translate(15 635) scale(1 -1)"/>
      <use href="#bk-bracket" transform="translate(985 635) scale(-1)"/>
      <g stroke="#cda05e" fill="none">
        <path d="M87 49H307L319 43L307 37H256M913 49H693L681 43L693 37H744" stroke-width="2"/>
        <path d="M35 222H965" stroke-dasharray="3 7" opacity=".5"/>
      </g>
      ${words(500,56,'THE MERIDIAN  /  SECTION',21,pale)}
      ${words(95,254,'BOX C',20)}
      ${words(406,197,'DOUBLE YOKE',16)}
      ${words(556,94,'TO THE STITCH',16,blue)}
      ${words(540,180,'TO THE RAIL',16,pale)}
      ${words(857,165,'SILK',18)}
      ${words(695,278,'240 cm',19,gold,'end')}
      <path d="M704 198V486M690 198H713M690 486H713" fill="none" stroke="${gold}" stroke-width="2"/>
      <path d="M696 214L704 198L712 214M696 469L704 486L712 469" fill="none" stroke="${gold}" stroke-width="2"/>
      <g fill="#13252a" stroke="#98673e" stroke-width="3">
        <rect x="44" y="83" width="210" height="131" rx="8"/>
        <rect x="52" y="91" width="194" height="115" rx="6" fill="#652729"/>
        <path d="M55 92Q159 128 244 92M55 203Q159 159 244 203" fill="none" stroke="#af5740"/>
      </g>
      <g stroke="#f3bd72" stroke-width="3" fill="none"><path d="M158 99Q199 142 175 184M192 162L175 184L168 157"/><path d="M94 110V186" stroke-dasharray="2 7"/></g>
      <path d="M282 128H475" stroke="#091517" stroke-width="19"/><path d="M282 128H475" stroke="#8f704d" stroke-width="9"/>
      <path d="M282 128H475" stroke="#382a1e" stroke-width="3"/>`;
  }
  function machinery(){
    return `<g id="md-handle">
        <path d="M83 171L152 103" stroke="#27170f" stroke-width="21" stroke-linecap="round"/>
        <path d="M83 171L152 103" stroke="url(#bk-brass)" stroke-width="14" stroke-linecap="round"/>
        <path d="M126 127L151 102" stroke="#541529" stroke-width="27" stroke-linecap="round"/>
        <path d="M126 127L151 102" stroke="#d54a31" stroke-width="21" stroke-linecap="round"/>
        <path d="M122 124L147 99" stroke="#ff9662" stroke-width="3" stroke-linecap="round"/>
        <circle cx="104" cy="150" r="15" fill="url(#bk-brass)" stroke="#291719" stroke-width="4"/>
        <circle cx="104" cy="150" r="6" fill="#172b30"/>
      </g>
      <path id="md-drawbar" fill="none" stroke="#ebac5c" stroke-width="5"/>
      <path id="md-seamLine" fill="none" stroke="${blue}" stroke-width="5" stroke-linejoin="round"/>
      <path id="md-railLine" fill="none" stroke="${pale}" stroke-width="4" stroke-linejoin="round"/>
      <g id="md-yoke">
        <path d="M-23 0L5-37Q12-42 17-34L17 34Q12 42 5 37Z" fill="url(#bk-brass)" stroke="#251e1a" stroke-width="4"/>
        <path d="M-9 0L6-18V18Z" fill="#6a512e"/>
        <circle cx="9" cy="-26" r="6" fill="#195c77" stroke="#bce8ff" stroke-width="3"/>
        <circle cx="9" cy="26" r="6" fill="#624221" stroke="#fff1bc" stroke-width="3"/>
        <circle cx="-16" r="7" fill="#563315" stroke="#f6bf66" stroke-width="3"/>
      </g>
      <g id="md-spoolA"><use href="#bk-drum"/></g>
      <g id="md-spoolB"><use href="#bk-drum"/></g>
      <g id="md-spoolC"><use href="#bk-drum"/></g>
      <g id="md-spoolD"><use href="#bk-drum"/></g>`;
  }
  function deck(){
    return `<path d="M40 488H961V505H40Z" fill="#6a402b" stroke="#c09857" stroke-width="2"/>
      <path d="M347 488H827" stroke="#db7954" stroke-width="12"/>
      ${repeat(32,i=>`<path d="M${349+15*i} 499l9-10" stroke="#61261f" stroke-width="3"/>`)}
      <g stroke="#ddb471" stroke-width="2" fill="none">
        ${repeat(7,i=>`<path d="M${x0+i*unit} 507v${i===1||i===2||i===6?32:12}"/>`)}
        ${repeat(24,i=>`<path d="M${x0+i*30} 505v6"/>`)}
      </g>
      ${words(107,553,'0 m',18,pale)}
      ${words(227,569,'1 m',20,pale)}
      ${words(347,569,'2 m',20,pale)}
      ${words(827,569,'6 m',20,pale)}
      ${words(582,569,'UNMARKED VARNISH',18,'#ffb294')}
      ${words(85,404,'LAMP',18)}
      ${words(221,381,'40 cm',21,pale)}
      <path d="M191 391L218 424" stroke="#e5c27c" stroke-width="2"/>
      <path d="M44 455q-2-12 9-12h25l12 15v31H44Z" fill="#0d2127" stroke="#ca8849" stroke-width="4"/>
      <path d="M79 467L105 455V494H79Z" fill="url(#bk-brass)" stroke="#4d341b" stroke-width="3"/>
      <path d="M53 456V481M62 456V481M71 456V481" stroke="#ce9d5d" stroke-width="4"/>
      <circle cx="107" cy="486" r="39" fill="url(#bk-lamp)"/>
      <circle cx="107" cy="486" r="7" fill="#fff5c3"/>
      <rect x="193" y="480" width="69" height="10" rx="3" fill="url(#bk-brass)" stroke="#2b2116" stroke-width="2"/>`;
  }
  function svg(){
    return `<svg class="meridian" viewBox="0 0 1000 650" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="bk-title">
      <title id="bk-title">Stage cutaway. The lever in Box C draws the double yoke. One cord raises the card on the dry rail, the other opens the silk. A floor lamp projects a sixfold shadow.</title>
      ${definitions()}${surround()}
      <path d="M107 486L827 198V486Z" fill="url(#bk-beam)"/>
      ${machinery()}
      <g id="md-clothL" clip-path="url(#bk-paperL)"><use href="#bk-cloth"/></g>
      <g id="md-clothR" clip-path="url(#bk-paperR)"><use href="#bk-cloth"/></g>
      <path id="md-tail" d="M827 185V483" stroke="#1b638d" stroke-width="3" fill="none"/>
      <path id="md-chain" d="M827 187V483" stroke="#1b638d" stroke-dasharray="6 4" stroke-width="5"/>
      <g clip-path="url(#bk-shadow)"><use href="#md-figure" id="md-shadow" opacity=".95"/></g>
      <path d="M107 486L827 198" id="md-ray" fill="none" stroke="#ffe4a8" stroke-dasharray="7 7" stroke-width="2.5"/>
      <g clip-path="url(#bk-upstage)">
        <use href="#md-figure" id="md-card"/>
        <path id="md-spine" fill="none" stroke="${gold}" stroke-width="2.2"/>
      </g>
      ${deck()}
    </svg>`;
  }
  function frame(root,at){
    const {set,lift,strike,open,drop}=Meridian.pose(root,at);
    const pull=(.35*lift+.65*strike)*(1-drop);
    const dx=pull*75, x=437-dx, openWidth=22*open;
    const up=lift-drop;
    // The 404-unit profile is 40 cm high on the rail and 240 cm at the cloth.
    const place=(x,factor)=>`translate(${x} ${floor+factor*48*(1-up)}) scale(${factor*48/404}) translate(-451 -505)`;
    set('card','transform',place(rail,1));
    set('shadow','transform',place(screen,6));
    set('spine','d',`M${rail} 491V${floor-34*up}`);
    set('ray','d',`M${x0} ${floor}L${screen} ${floor-(floor-crown)*up}`);
    const turn=pull*88;
    set('handle','transform',`rotate(${turn} 104 150)`);
    const radians=turn*Math.PI/180;
    const endX=104-21*Math.cos(radians)-21*Math.sin(radians);
    const endY=150-21*Math.sin(radians)+21*Math.cos(radians);
    set('drawbar','d',`M${endX} ${endY}L264 128H${x-16}`);
    set('yoke','transform',`translate(${x} 128)`);
    set('seamLine','d',`M${x+9} 102H808Q827 102 827 121V185`);
    set('railLine','d',`M${x+9} 154H596Q615 154 615 173V511Q615 530 596 530H246Q227 530 227 511V${486-36*up}`);
    for(const [name,cx,cy,dir] of [['A',808,121,-1],['B',596,173,-1],['C',596,511,-1],['D',246,511,1]]){
      set('spool'+name,'transform',`translate(${cx} ${cy}) rotate(${dir*dx*3})`);
    }
    // The free end is at the bottom right of the seam. Once it has
    // unzipped, returning the lever cannot put the silk back together.
    const seamBottom=483-open*296;
    set('tail','d',`M827 185Q${854+drop*25} ${(185+seamBottom)/2+drop*42} 827 ${seamBottom+drop*60}`);
    set('chain','d',`M827 187V${seamBottom}`);
    set('clothL','transform',`translate(${-openWidth} 0)`);
    set('clothR','transform',`translate(${openWidth} 0)`);
    set('void','d',`M685 185H${827-openWidth}V486H685ZM${827+openWidth} 185H967V486H${827+openWidth}Z`);
  }
  return {svg,frame};
})();
