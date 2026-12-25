/* A hand-cranked reconstruction. A single SVG scene stays mounted as the
   player moves the handle. Only joint angles, light and split masks change. */
window.Meridian = (() => {
  'use strict';
  const rep = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const pt = (r,a)=>[Math.cos(a)*r,Math.sin(a)*r].map(n=>n.toFixed(2)).join(' ');
  function medallion(){
    return `<g id="md-emblem">
      <path d="M-57 0Q-25-40 0-44Q25-40 57 0Q30 24 0 42Q-30 24-57 0Z" fill="#561e23" stroke="#291724" stroke-width="5"/>
      <path d="M-46 0Q-20-32 0-35Q20-32 46 0Q25 23 0 35Q-25 23-46 0Z" fill="#103038" stroke="#edb863" stroke-width="2"/>
      <g fill="#e1a34b" stroke="#793522" stroke-width="1">${rep(16,i=>`<path d="M${pt(10,i*Math.PI/8-.16)}L${pt(i%2?21:30,i*Math.PI/8)}L${pt(10,i*Math.PI/8+.16)}Z"/>`)}</g>
      <circle r="11" fill="url(#md-gold)" stroke="#34131e" stroke-width="2"/><circle r="6" fill="#bc4027"/><circle cx="-2" cy="-2" r="2" fill="#fff3ac"/>
    </g>`;
  }
  function buildings(){
    const shapes=[];
    for(let i=0,x=67;x<975;i++){
      const width=22+(17*i)%37, h=32+(i*59)%88, y=362-h;
      const roof=i%4===0 ? `M0 0L${width*.5} -24L${width} 0Z` : `M-2 0V-6H${width+2}V0Z`;
      shapes.push(`<g transform="translate(${x} ${y})">
        <path d="M0 0h${width}v${h}H0Z" fill="${['#477976','#994d39','#ae7046','#2c595c','#c17b44'][i%5]}" stroke="#523329" stroke-width="1.6"/>
        <path d="${roof}" fill="#243f42"/>
        <path d="M0 0h5v${h}H0Z" fill="#f3bd6c" opacity=".8"/>
        ${rep(Math.floor(width/12),j=>rep(Math.floor(h/16),k=>`<rect x="${j*12+7}" y="${8+k*16}" width="5.8" height="9" fill="${(i+k+j)%4?'#153e43':'#ffd67d'}"/>`))}
      </g>`);
      x+=width+1;
    }
    return shapes.join('');
  }
  function tower(){
    return `<g id="md-tower" stroke="#16383e" stroke-width="3">
      <path d="M-16 0V-126H-21V-136H-15V-172H15V-136H21V-126H16V0" fill="#db914f"/>
      <path d="M-16-173L0-212L16-173ZM-19-136H19V-131H-19Z" fill="#183839"/>
      <path d="M0-212V-222M-6-217H6M7-125V-6M-6-125V-6"/>
      <circle cy="-153" r="10" fill="#f7cf72"/><path d="M-6-153H0V-160" stroke-width="2"/>
    </g>`;
  }
  function boat(){
    return `<g id="md-boat">
      <path d="M-33 0H35L17 11H-17Z" fill="#0f3039" stroke="#e2aa5d" stroke-width="2"/>
      <path d="M-4-1V-45L-29-3ZM1-38V-4H25Z" fill="#f7cb81" stroke="#173c3d" stroke-width="2"/>
      <path d="M-4-47V1M-29 16H31" stroke="#ba8043" stroke-width="2"/>
    </g>`;
  }
  function skyline(){
    return `<g id="md-print">
      <rect x="62" y="58" width="876" height="470" fill="url(#md-sky)"/>
      <circle cx="676" cy="228" r="111" fill="#e04e2a"/>
      <path d="M565 227H787M565 235H788M568 243H786M573 251H781M578 259H775M584 268H769M594 276H761" stroke="#ffd277" stroke-width="3" opacity=".75"/>
      <path d="M64 254L179 193L268 262L371 206L469 276L566 210L679 282L825 216L937 242V383H64Z" fill="#8d8a62"/>
      <path d="M75 310Q211 178 347 290T568 266Q653 321 722 284T948 248V397H75Z" fill="#7e6246"/>
      <g stroke="#ffedaa" stroke-linecap="round" fill="none" opacity=".86">
        <path d="M146 167H285Q264 156 238 160Q211 139 177 164ZM295 179H403M598 183H706Q697 171 670 176Q654 171 644 179H617M717 206H879M735 214H813M223 195H334" stroke-width="4"/>
        <path d="M108 176H229M246 160H330M631 168H742M618 189H696M703 202H795M337 187H406" stroke-width="1.8"/>
      </g>
      <g fill="none" stroke="#59392e" stroke-width="2.4" stroke-linecap="round">
        ${rep(7,i=>`<path d="M${246+i*17} ${223-(i*13)%37}q8-2 11 5q4-8 12-7"/>`)}
      </g>
      <use href="#md-tower" transform="translate(288 365) scale(.82)"/>
      <use href="#md-tower" transform="translate(790 367) scale(1.02)"/>
      ${buildings()}
      <path d="M62 348H938V532H62Z" fill="url(#md-water)"/>
      ${rep(103,i=>`<path d="M${77+i*197%842} ${352+i*31%171}h${6+i*31%50}" stroke="${['#95b0a1','#b58f53','#0f3a43','#d48b4b'][i%4]}" opacity=".58" stroke-width="${1+i%3}"/>`)}
      ${rep(17,i=>`<path d="M${638+(i*23)%40} ${363+i*9}h${27+(i*11)%40}" stroke="${i%2?'#f2b165':'#c06237'}" opacity=".78" stroke-width="4"/>`)}
      <g fill="#1d363a" stroke="#f8c271" stroke-width="2">
        ${rep(9,i=>`<path d="M${59+i*96} 394V334h96v60h-7q-6-45-41-45t-41 45Z"/>`)}
        <path d="M74 333H926V326H74Z"/>
        ${rep(55,i=>`<path d="M${83+15*i} 327v-11" stroke="#202f33" stroke-width="3"/>`)}
        <path d="M81 316H906" stroke="#202f33" stroke-width="2.6"/>
      </g>
      ${[[173,424,.72],[292,481,.92],[386,408,.44],[620,458,1.02],[767,425,.78],[834,488,.52]].map(([x,y,d])=>`<use href="#md-boat" transform="translate(${x} ${y}) scale(${d})"/>`).join('')}
      <rect x="64" y="60" width="872" height="478" fill="url(#md-weave)" opacity=".34"/>
      <rect x="78" y="115" width="844" height="399" fill="none" stroke="#742e26" stroke-width="6"/>
      <path d="M78 127H922M78 504H922" stroke="#ffe096" stroke-width="4"/>
    </g>`;
  }
  function silkDefs(){
    return `
        <linearGradient id="md-sky" x2="0" y2="1"><stop stop-color="#ffdb83"/><stop offset=".54" stop-color="#ffe2a1"/><stop offset="1" stop-color="#cf6b39"/></linearGradient>
        <linearGradient id="md-water" x2=".22" y2="1"><stop stop-color="#729289"/><stop offset=".42" stop-color="#347076"/><stop offset="1" stop-color="#173f4a"/></linearGradient>
        <pattern id="md-weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 0V4" stroke="#511e2a" stroke-width=".58"/></pattern>
        ${tower()}${boat()}${skyline()}`;
  }
  function curtain(){
    const folds=rep(9,i=>{
      const x=-54+i*27;
      return `<path d="M${x} 17Q${x*1.04} 199 ${45+i*9} 343Q${66+i*10} 424 ${55+i*16} 549"
        fill="none" stroke="${['#ef5736','#531425','#ac251e'][i%3]}" stroke-width="${[7,19,12][i%3]}" opacity=".66"/>`;
    });
    return `<g id="md-curtain">
      <path id="md-fabric" d="M0 0H234Q236 153 126 345Q142 450 198 530Q164 557 82 542L0 558Z"/>
      <clipPath id="md-cut"><use href="#md-fabric"/></clipPath>
      <use href="#md-fabric" fill="url(#md-drape)" stroke="#291321" stroke-width="5"/>
      <g clip-path="url(#md-cut)">${folds}</g>
      <path d="M234 0Q236 154 126 345Q141 444 193 530" fill="none" stroke="#cd8545" stroke-width="9"/>
      <path d="M224 4Q224 150 114 343L124 411L136 461L173 530" fill="none" stroke="#ffda77" stroke-width="2.4"/>
      <path d="M0 370Q66 369 132 331L139 355Q74 399 0 399Z" fill="url(#md-gold)" stroke="#231724" stroke-width="3"/>
      <circle cx="122" cy="357" r="23" fill="#592219" stroke="#f3bf5f" stroke-width="4"/>
      <path d="M125 356Q143 370 154 402Q168 413 158 425L184 465L154 471L147 424Q132 414 147 401Q140 375 117 370" fill="url(#md-gold)" stroke="#532119" stroke-width="3"/>
      <use href="#md-emblem" transform="translate(122 357) scale(.55)"/>
      <path d="M0 0H73V585H0Z" fill="url(#md-edge)"/>
      <path d="M17 0V572M53 0V572M61 0V576M5 0V570" stroke="#e8aa58" stroke-width="3" fill="none"/>
      ${rep(8,i=>`<path d="M36 ${45+64*i}l10 26-10 26-10-26Z" fill="#b57538" stroke="#f0bc61" stroke-width="1.5"/>`)}
    </g>`;
  }
  function fringe(){
    return `<g id="md-swag">
      <path d="M38 0H500V43Q351 165 205 125Q129 97 38 31Z" fill="url(#md-velvet)" stroke="#47181f" stroke-width="5"/>
      <g fill="none" stroke-linecap="round">
        <path d="M57 15Q255 237 496 36" stroke="#f8bc60" stroke-width="8"/>
        <path d="M45 3Q240 212 492 28" stroke="#721820" stroke-width="15"/>
        <path d="M112 12Q272 156 443 34M128 10Q263 145 432 27M76 22Q198 142 300 114" stroke="#e95832" stroke-width="6" opacity=".76"/>
        <path d="M155 8Q303 106 426 16M173 11Q280 73 408 14" stroke="#390f1f" stroke-width="11" opacity=".76"/>
      </g>
      ${rep(28,i=>{
        const t=i/27, x=(1-t)*(1-t)*57+2*t*(1-t)*255+t*t*496, y=(1-t)*(1-t)*15+2*t*(1-t)*237+t*t*36;
        return `<path d="M${x.toFixed(1)} ${(y+3).toFixed(1)}v11" stroke="#d79c48" stroke-width="4"/>`;
      })}
    </g>`;
  }
  function audience(){
    return rep(2,row=>`<g transform="translate(0 ${row*45})">
      ${rep(15,i=>{
        const x=i*76+row*21, y=575+(i*17%22);
        return `<g transform="translate(${x} ${y}) scale(${i%2?-1:1} 1)" fill="${row?'#090f16':'#1c1c25'}">
          <path d="M-47 60V32L-25 19L-10 13Q-28-12-19-29Q-5-47 16-33Q33-20 18 2L8 16L35 27L55 60Z"/>
          <path d="M-45 38L-31 25L-12 17L-23-8Q-29-29-7-36" fill="none" stroke="#ad633a" opacity="${row ? .46 : .8}" stroke-width="3"/>
          ${i%3===0?'<path d="M-42-19L-23-25L-19-47L18-48L22-25L42-21L27-16H-32Z"/><path d="M-19-45H16" stroke="#b37b4c" stroke-width="2"/>':i%3===1?'<circle cx="-17" cy="-14" r="18"/><path d="M-28-22L-43-48L-31-45L-20-26Z"/>':''}
        </g>`
      })}
    </g>`);
  }
  function figure(){
    return `<g id="md-figure" fill="#101722">
      <path d="M391 505L411 485L422 386L427 325L414 354L365 416L380 331L378 261L388 235L428 219L441 202L430 189L429 156L480 147L488 176L501 187L488 191L488 207L464 210L462 219L482 227L505 253L514 278L487 304L472 291L476 334L505 404L489 400L507 478L539 494L542 504L484 504L475 487L439 383L441 493L427 505Z"/>
      <path d="M406 170L423 159L412 108L456 101L474 111L479 152L507 152Q519 162 481 167L425 178Q397 181 406 170Z"/>
      <path d="M387 236L371 248L350 302Q346 311 357 317L395 329L407 316L379 298L402 269Z"/>
      <path d="M393 327L404 339L421 332L415 315L403 311Z"/>
      <g id="md-arm">
        <path d="M469 235Q493 233 503 244L544 275L528 298L474 282Z"/>
        <g id="md-wrist">
          <path d="M529 276L566 214L585 225L553 290Q542 311 521 294Z"/>
          <path d="M563 218L566 197L580 188L595 196L596 208L585 226Z"/>
          <path d="M572 196L579 165L585 164L588 201L597 229L578 232Z"/>
          <path d="M561 181L601 176L602 184L560 189Z"/>
          <path d="M570 185L560 116L578 131L588 180Z"/>
        </g>
      </g>
    </g>`;
  }
  function svg(){
    return `<svg class="meridian" viewBox="0 0 1000 650" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="md-desc">
      <title id="md-desc">A reconstructed theatre with a giant in a bent hat against the painted silk of Nine Bridges.</title>
      <defs>
        <linearGradient id="md-velvet" x2="0" y2="1"><stop stop-color="#290d1b"/><stop offset=".35" stop-color="#8e1c21"/><stop offset=".68" stop-color="#cf3426"/><stop offset="1" stop-color="#641524"/></linearGradient>
        <linearGradient id="md-drape"><stop stop-color="#1c1323"/><stop offset=".36" stop-color="#701421"/><stop offset=".83" stop-color="#c53924"/><stop offset="1" stop-color="#46101d"/></linearGradient>
        <linearGradient id="md-edge"><stop stop-color="#241421"/><stop offset=".5" stop-color="#763428"/><stop offset="1" stop-color="#3b1a23"/></linearGradient>
        <linearGradient id="md-gold" x2=".12" y2="1"><stop stop-color="#f8d37a"/><stop offset=".25" stop-color="#e79544"/><stop offset=".48" stop-color="#ffe5a0"/><stop offset="1" stop-color="#a04723"/></linearGradient>
        <radialGradient id="md-light"><stop stop-color="#ffe3a3"/><stop offset=".5" stop-color="#d98048"/><stop offset="1" stop-color="#0b2333"/></radialGradient>
        <radialGradient id="md-falloff"><stop offset=".45" stop-color="#ffe0a6" stop-opacity="0"/><stop offset="1" stop-color="#311622" stop-opacity=".58"/></radialGradient>
        ${medallion()}${silkDefs()}${curtain()}${fringe()}${figure()}
        <clipPath id="md-L"><rect width="570" height="515"/></clipPath>
        <clipPath id="md-R"><rect x="570" width="430" height="515"/></clipPath>
        <clipPath id="md-mask"><path id="md-area" d="M0 0H1000V514H0Z"/></clipPath>
      </defs>
      <rect width="1000" height="650" fill="#151a23"/>
      <rect x="71" y="30" width="854" height="497" fill="url(#md-light)"/>
      <g fill="#27222b" opacity=".75"><path d="M377 511L408 293L460 264L464 400L487 355L511 489L555 476L575 436L603 439L620 482L672 489L684 514Z"/><path d="M468 440L683 467V479L468 451Z"/></g>
      <g id="md-left"><g clip-path="url(#md-L)"><use href="#md-print"/></g><path d="M569 75V511" stroke="#d6b581" stroke-width="2"/></g>
      <g id="md-right"><g clip-path="url(#md-R)"><use href="#md-print"/></g><path d="M571 75V511" stroke="#dbc08e" stroke-width="2"/></g>
      <g clip-path="url(#md-mask)"><use id="md-projection" href="#md-figure" opacity=".96"/></g>
      <rect width="1000" height="536" fill="url(#md-falloff)"/>
      <use href="#md-curtain"/><use href="#md-curtain" transform="translate(1000 0) scale(-1 1)"/>
      <use href="#md-swag"/><use href="#md-swag" transform="translate(1000 0) scale(-1 1)"/>
      <path d="M0 0H1000V26H0Z" fill="#311523"/><path d="M0 7H1000M0 20H1000" stroke="#c4864c" stroke-width="3"/>
      <path d="M260 18H430L500 40L578 18H740L667 37H563L500 70L436 37H335Z" fill="url(#md-gold)" stroke="#471f27" stroke-width="4"/>
      <use href="#md-emblem" transform="translate(500 48) scale(1.3)"/>
      <rect x="69" y="513" width="862" height="51" fill="#402025"/>
      <path d="M62 527H938M50 545H950M45 556H0" stroke="#e4a95c" stroke-width="3"/>
      ${rep(24,i=>`<g transform="translate(${91+i*35.5} 521)"><circle r="13" fill="#df752e" opacity=".25"/><path d="M-9 5Q-10-8 0-9T9 5Z" fill="#ffe698" stroke="#27121b" stroke-width="2"/></g>`)}
      ${audience()}
    </svg>`;
  }
  // Both sides of the reconstruction use the same cue and joint positions.
  function pose(root,at){
    const set=(name,attr,val)=>root.querySelector('#md-'+name).setAttribute(attr,val);
    const ramp=(a,b)=>Math.max(0,Math.min(1,(at-a)/(b-a)));
    const lift=ramp(0,1.6), strike=ramp(2.15,3.8), open=ramp(2.85,4.7);
    const drop=ramp(4.5,6);
    set('arm','transform',`rotate(${(1-lift)*40+strike*40} 480 252)`);
    set('wrist','transform',`rotate(${(1-lift)*44+strike*123} 537 286)`);
    return {set,lift,strike,open,drop};
  }
  function frame(root,at){
    const {set,lift,open,drop}=pose(root,at);
    const off=+(open*89).toFixed(2);
    set('projection','transform',`translate(451 ${505+(1-lift)*390+drop*418}) scale(.93564) translate(-451 -505)`);
    set('left','transform',`translate(${-off} 0)`);
    set('right','transform',`translate(${off} 0)`);
    set('area','d',`M0 0H${570-off}V514H0ZM${570+off} 0H1000V514H${570+off}Z`);
  }
  // Both panels are registered to the same painted skyline. The original
  // carries one small boat made of alternating satin stitches.
  function stitchedBoat(){
    return `<g transform="translate(506 457)" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-39 16H35M-20 21H25M-11 26H5" stroke="#bfd8d5" stroke-width="2" opacity=".8"/>
      <path d="M-33-2H36L20 11H-17Z" fill="#466371" stroke="#fff4e2" stroke-width="2.7"/>
      <g stroke-width="2.4">
        ${rep(14,i=>`<path d="M${-28+4.4*i} 0l${7-Math.floor(i*1.1)} 9" stroke="${i%2?'#bed5d7':'#fbf8de'}"/>`)}
      </g>
      <path d="M0-57V-4L-30-5ZM5-42V-5L28-5Z" fill="#638595" stroke="#e4ffff" stroke-width="2"/>
      ${rep(14,i=>`<path d="M-2 ${-51+3.45*i}l${-2-i*1.8} ${1+i*.25}" stroke="${i%3===0?'#b9d1db':'#fff9e7'}" stroke-width="2.7"/>`)}
      ${rep(10,i=>`<path d="M6 ${-36+3.3*i}l${2+i*2} 1" stroke="${i%2?'#fff':'#aecde0'}" stroke-width="2.5"/>`)}
      <path d="M1 0V-63L15-58L1-56" fill="none" stroke="#fffae1" stroke-width="3" stroke-dasharray="6 2"/>
      <g id="md-glint" fill="#fffbed">
        <path d="M2-84L5-61L21-58L5-55L2-36L-1-55L-19-58L-1-61Z"/>
        <path d="M-29-24L-27-9L-17-7L-27-4L-29 5L-31-5L-43-7L-31-9Z"/>
      </g>
    </g>`;
  }
  function comparison(){
    return `<figure class="evidence-return">
      <figcaption><span>Crate 17</span><em>Nine Bridges</em><span>Stage copy</span></figcaption>
      <svg viewBox="72 110 856 408" class="silk-return" role="img" aria-labelledby="md-aname">
        <title id="md-aname">The original has a small silver sailboat in the middle of the river. In the stage copy there is only water.</title>
        <defs>
          ${silkDefs()}
          <linearGradient id="md-sheen" x1="0" x2="1" y2=".24">
            <stop stop-color="#f8d999" stop-opacity=".12"/>
            <stop offset=".32" stop-color="#fff5c7" stop-opacity=".21"/>
            <stop offset=".55" stop-color="#fff0b0" stop-opacity=".02"/>
            <stop offset="1" stop-color="#b77525" stop-opacity=".25"/>
          </linearGradient>
          <clipPath id="md-original"><rect id="md-reveal" x="72" y="110" width="600" height="408"/></clipPath>
        </defs>
        <use href="#md-print"/>
        <rect x="72" y="110" width="856" height="408" fill="#53271f" opacity=".18"/>
        <path d="M570 116V514" stroke="#172c3c" stroke-width="5"/>
        <path d="M570 116V514" stroke="#8db1df" stroke-width="3" stroke-dasharray="5 3"/>
        <g clip-path="url(#md-original)">
          <use href="#md-print"/>
          <rect x="72" y="110" width="856" height="408" fill="url(#md-sheen)"/>
          ${stitchedBoat()}
        </g>
        <g id="md-divider" transform="translate(672 0)" stroke="#ffe0a6">
          <path d="M0 110V518" stroke="#482619" stroke-width="6"/><path d="M0 110V518" stroke-width="2"/>
          <circle cy="305" r="28" fill="#12323a" stroke-width="3"/>
          <path d="M-6 296L-16 305L-6 314M6 296L16 305L6 314" fill="none" stroke-width="4"/>
        </g>
      </svg>
      <input id="md-compare" type="range" min="0" max="100" step="1" value="70" aria-label="Compare the original and the stage copy" aria-describedby="md-description">
      <div id="md-description">Drag the divider across the river to compare the silks.</div>
    </figure>`;
  }
  function mountComparison(root){
    const slider=root.querySelector('#md-compare');
    const cloth=root.querySelector('.silk-return');
    const divider=root.querySelector('#md-divider');
    const slit=root.querySelector('#md-reveal');
    const glint=root.querySelector('#md-glint');
    function illuminate(){
      const percent=slider.valueAsNumber, amount=8.56*percent;
      divider.setAttribute('transform',`translate(${72+amount} 0)`);
      slit.setAttribute('width',amount);
      glint.setAttribute('opacity',Math.max(.25,1-Math.abs(65-percent)*.042));
      const words=percent<46?'Six boats on the stage copy':percent>55?'The seventh boat catches the light':'The two cloths differ in the middle of the river';
      slider.setAttribute('aria-valuetext',percent+' percent original. '+words+'.');
    }
    function locate(event){
      if(!event.isPrimary)return;
      const box=cloth.getBoundingClientRect();
      slider.value=String(Math.round(100*(event.clientX-box.left)/box.width));
      illuminate();
    }
    cloth.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return;
      cloth.setPointerCapture(event.pointerId);
      locate(event);
    });
    cloth.addEventListener('pointermove',event=>{
      if(cloth.hasPointerCapture(event.pointerId))locate(event);
    });
    slider.addEventListener('input',illuminate);
    illuminate();
  }
  return {svg,figure,pose,frame,comparison,mountComparison};
})();

