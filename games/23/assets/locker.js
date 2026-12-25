/* Painted scenery. Only the furnishings change between units. All coordinates
   are in the same 1000 x 800 room as the three interactive still lifes. */
(() => {
  const many = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const gradient = (id, stops, horizontal=false) =>
    '<linearGradient id="'+id+'" x2="'+(horizontal?1:0)+'" y2="'+(horizontal?0:1)+'">'+
    stops.split(' ').map((color,i,all)=>'<stop offset="'+i/(all.length-1)+'" stop-color="#'+color+'"/>').join('')+'</linearGradient>';
  const studs = (x,y,n,gap,r=3) => many(n,i=>`<circle cx="${x+gap*i}" cy="${y}" r="${r}" fill="#372a1e"/><circle cx="${x+gap*i-.7}" cy="${y-1}" r="${r*.65}" fill="#ddb676"/>`);
  function caseBox(x,y,w,h,body,tilt=0) {
    return `<g transform="translate(${x} ${y}) rotate(${tilt})" stroke="#1b1916" stroke-width="3" stroke-linejoin="round">
      <path d="M2 5L31 -20H${w-34}L${w-1} 4Z" fill="#94613e"/>
      <rect width="${w}" height="${h}" rx="14" fill="${body}"/>
      <rect width="${w}" height="${h}" rx="14" fill="url(#scuff)" stroke="#d9a95d" stroke-width="2" opacity=".45"/>
      <path d="M6 6H${w-7}M6 ${h-8}H${w-8}" stroke-dasharray="4 4" stroke-width="1.5" stroke="#e6bf89" opacity=".66"/>
      <path d="M1 22H${w-1}" stroke-width="6"/><path d="M3 19H${w-4}" stroke="#c08b55" stroke-width="2"/>
      ${[20,w-37].map(a=>`<path d="M${a} 0v${h}h19V0" fill="#422a1f"/><path d="M${a+4} 0v${h}" stroke="#a36b40" stroke-width="2"/>
      <rect x="${a-2}" y="12" width="23" height="28" rx="3" fill="url(#metal)"/><path d="M${a+4} 18v12h8V18Z" fill="#d2a35a" stroke-width="2"/>`).join('')}
      <path d="M${w/2-32} 28q0 26 20 26h24q20 0 20 -26" fill="none" stroke="#221715" stroke-width="13"/>
      <path d="M${w/2-32} 28q0 23 20 23h24q20 0 20 -23" fill="none" stroke="#99603b" stroke-width="5"/>
      ${studs(w/2-32,29,2,64,7)}
    </g>`;
  }
  function crate(x,y,w,h,sign='') {
    return `<g transform="translate(${x} ${y})" stroke="#261d18" stroke-linejoin="round" stroke-width="3">
      <path d="M0 0L32 -37H${w-45}L${w} 0Z" fill="#b48650"/>
      <path d="M0 0L32 -37H${w-45}L${w} 0Z" fill="url(#wood)"/>
      <rect width="${w}" height="${h}" fill="url(#planks)"/>
      <rect width="${w}" height="${h}" fill="url(#wood)"/>
      <path d="M0 0H${w}V${h}H0ZM21 20V${h-21}H${w-21}V20Z" fill="#90613a" fill-rule="evenodd"/>
      <path d="M0 1H${w}M21 21V${h-22}H${w-22}" stroke="#d19754" fill="none"/>
      <path d="M23 ${h-24}v-22L${w-48} 21h25v18L49 ${h-23}Z" fill="#805235"/>
      ${studs(10,11,4,(w-20)/3)}${studs(10,h-10,4,(w-20)/3)}
      ${sign?`<g transform="translate(${w*.24} ${h*.32}) rotate(-4)" stroke="none"><path d="M0 0h83v53L5 51 0 44Z" fill="#cfad78"/><path d="M6 7h71v37H6Z" fill="none" stroke="#7e4f32" stroke-width="2"/><text x="42" y="24" font-size="12" font-weight="bold" letter-spacing="2" fill="#57392a" text-anchor="middle">${sign}</text><path d="M18 31h52m-43 5h33" stroke="#75543c" stroke-width="2"/></g>`:''}
    </g>`;
  }
  function books(x,y,n) {
    return `<g transform="translate(${x} ${y})">${many(n,i=>{
      const h=65+i*47%36;
      return `<g transform="translate(${i*19} 0) rotate(${i===n-1?10:0})"><rect y="-${h}" width="19" height="${h}" rx="3" fill="${['#59311f','#355254','#794331','#744024','#9b6e3f'][i%5]}" stroke="#1b1815" stroke-width="3"/><path d="M3 -${h-8}h13M3 -${h-13}h13M3 -10h13M3 -14h13" stroke="#b48b55" stroke-width="2"/><path d="M6 -${h-26}h7v22H6Z" fill="#211e1a"/></g>`;
    })}</g>`;
  }
  function bottle(x,y,scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-21 0V-56Q-21-66-8-74V-108H8V-74Q21-65 21-56V0Z" fill="#203936" stroke="#151b17" stroke-width="4"/><path d="M-13-9V-53Q-13-60-6-64M-4-78V-101" stroke="#938e62" stroke-width="3" fill="none"/><path d="M-18-43h36v30h-36Z" fill="#ad8c59"/><path d="M-11-34h22M-6-29H5M-11-23H9" stroke="#522f21" stroke-width="2"/><path d="M-10-109H10" stroke="#7f5034" stroke-width="9"/></g>`;
  }
  const ropes = `<g transform="translate(176 210) rotate(-12)" fill="none">
    ${many(6,i=>`<ellipse cy="${i*3}" cx="${i*2}" rx="${42-i*2}" ry="${90-i}" stroke="#39281e" stroke-width="14"/><ellipse cy="${i*3}" cx="${i*2}" rx="${42-i*2}" ry="${90-i}" stroke="#ad8053" stroke-width="10"/><ellipse cy="${i*3}" cx="${i*2}" rx="${42-i*2}" ry="${90-i}" stroke="#533720" stroke-width="10" stroke-dasharray="2 7"/>`)}
    <path d="M-22-81L25-76M-24-74L24-69M-21-66L23-62" stroke="#654124" stroke-width="7"/></g>`;
  const wheel = `<g transform="translate(774 230) rotate(12)" stroke="#201b15"><circle r="77" fill="none" stroke-width="27"/><circle r="77" stroke="#905a30" stroke-width="18" fill="none"/>${many(8,i=>`<g transform="rotate(${i*45})"><path d="M-4-8L-7-48Q-12-55-6-60L-5-86Q-13-107-6-115Q0-121 6-115Q12-107 5-86L6-60Q12-55 7-48L4-8Z" fill="#91522b" stroke-width="3"/><path d="M-2-111V-94M-2-57V-25" stroke="#dda15b" stroke-width="3"/></g>`)}<circle r="21" fill="url(#metal)" stroke-width="5"/><circle r="8" fill="#28241e"/></g>`;
  window.lockerArt = (no,lot) => {
    const tone=['#285456','#8d4730','#486662','#705132','#476572','#784236','#963d2a','#2e6965','#3a496c'][lot];
    const label=['EAST','OPAL','DOCK','P.A.','GLASS','REEL','RIDE','LENS','WINTER'][lot];
    return `<svg class="room" aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${gradient('wall','161d20 4e4640 78563a 2b2c26')}
      ${gradient('planks','a06e44 63442c 91613a 503420')}
      ${gradient('metal','ffe3a2 b47835 69421f d89d50 644328')}
      ${gradient('latch','eec070 a97738 e3a74d 53331b',true)}
      ${gradient('steel','5d7977 263e41 435d5e 1b2c32 1d2525')}
      ${gradient('floor','281d16 76583f a8794b 5c4030')}
      ${gradient('case','994f2e 68301c 48251b')}
      ${gradient('edge','101a1d 294349 364f4f 182a30 547572 182327',true)}
      <radialGradient id="light"><stop stop-color="#fff5bb" stop-opacity=".85"/><stop offset=".24" stop-color="#ffc064" stop-opacity=".44"/><stop offset="1" stop-color="#ffad46" stop-opacity="0"/></radialGradient>
      <radialGradient id="shade" r=".69"><stop offset=".38" stop-color="#0b1518" stop-opacity="0"/><stop offset="1" stop-color="#071219" stop-opacity=".79"/></radialGradient>
      <pattern id="wood" width="177" height="47" patternUnits="userSpaceOnUse">
        <path d="M0 1H177M0 44H177" stroke="#211814" stroke-width="3" opacity=".6"/><path d="M0 4H177" stroke="#ecb679" stroke-width="1.5" opacity=".65"/>
        <path d="M0 18Q38 11 67 21T125 22L177 18M0 23L40 20Q53 19 76 25T127 25L177 23M5 11h81M116 36l41-2M0 31h45M89 12h42L168 9" stroke="#4b2f1e" fill="none" opacity=".48" stroke-width="1.8"/>
        <ellipse cx="93" cy="21" rx="12" ry="3" fill="#3c2b21" opacity=".6"/>
      </pattern>
      <pattern id="scuff" width="73" height="98" patternUnits="userSpaceOnUse">
       <path d="M3 83l19-9-6 5M52 33l5-3-7 12M35 21l8-5M52 82l-2 5M15 5h3M3 96l18-6M41 54l2 5 1-4" fill="none" stroke="#f6ce83" opacity=".38" stroke-width="1.5"/>
       <path d="M3 61l16-3-9 4m15-22 8-3-15 9M63 28l-3 3" fill="#1b1916"/>
      </pattern>
      <pattern id="slats" width="95" height="35" patternUnits="userSpaceOnUse"><rect width="95" height="35" fill="url(#steel)"/><path d="M0 3H95M0 28H95" stroke="#8b9b84" opacity=".42" stroke-width="2"/></pattern>
      <pattern id="rib" width="51" height="110" patternUnits="userSpaceOnUse"><path d="M0 0V110M11 0V110M42 0V110" stroke="#12181b" stroke-width="7" opacity=".55"/><path d="M15 0V110M46 0V110" stroke="#987654" opacity=".45" stroke-width="2"/></pattern>
      <pattern id="brick" width="108" height="56" patternUnits="userSpaceOnUse"><rect width="108" height="56" fill="#443431"/><path d="M1 3H105V26H1ZM-54 31H52V54H-54ZM55 31H157V54H55Z" fill="#844d38"/><path d="M2 6H99M57 33H108M0 33H48" stroke="#af7453" opacity=".6" stroke-width="2"/></pattern>
    </defs>
    <rect width="1000" height="800" fill="url(#wall)"/>
    <rect width="1000" height="620" fill="url(#rib)"/>
    <path d="M77 36L278 144V560L65 722ZM924 34L740 144V558L943 730Z" fill="#1b2526"/>
    <path d="M97 101L254 165V557L97 705ZM899 106L751 158V558L899 686Z" fill="url(#rib)"/>
    <path d="M0 573H1000V800H0Z" fill="url(#floor)"/>
    ${many(15,i=>`<path d="M${i*140-450} 800L${i*54+119} 573" stroke="#1f1b18" stroke-width="5" opacity=".77"/>`)}
    <path d="M0 635H1000M0 702H1000M0 789H1000" stroke="#352920" stroke-width="4"/>
    <path d="M0 637H1000M0 704H1000M0 791H1000" stroke="#b38959" stroke-width="2"/>
    <g transform="translate(295 140) rotate(-7)"><path d="M0 0h116v141H0Z" fill="#976438" stroke="#322216" stroke-width="7"/><path d="M9 10h98v121H9Z" fill="#c6a575"/><path d="M19 21h78v87H19Z" fill="#51615b"/><path d="M19 82l41-19 37 19v26H19Z" fill="#2c3c39"/><path d="M46 76l5-40 7-3 4 43Z" fill="#f3c586"/><path d="M45 37l10-9 10 9Z" fill="#803e28"/><path d="M22 117h70" stroke="#4c3824" stroke-width="3"/></g>
    ${lot%2===0?ropes:wheel}
    <path d="M264 286H679V303H264ZM277 448H846V465H277Z" fill="#6c482d" stroke="#201c18" stroke-width="5"/>
    ${books(425,285,7)}${bottle(620,284,.92)}${bottle(581,284,.68)}
    ${caseBox(257,351,231,96,'#68422d',-1)}${crate(528,347,171,122)}
    ${books(690,450,9)}
    ${lot%2===0?wheel:ropes}
    ${crate(76,362,202,210,label)}${crate(765,379,190,219)}
    ${caseBox(705,334,213,94,'url(#case)',5)}
    <g transform="translate(205 378) rotate(9)">
      <path d="M0 0h110v59H0Z" fill="#6c4430" stroke="#35261d" stroke-width="4"/><path d="M5 6h98v42H5Z" fill="#ceb782"/>
      <path d="M12 11h61M12 21h40M12 31h73" stroke="#765533" stroke-width="2"/>
    </g>
    <path d="M75 2H930V557H75Z" fill="#101819" opacity=".27"/>
    <path d="M0 0H1000V90H0Z" fill="url(#slats)" stroke="#182427" stroke-width="9"/>
    <path d="M0 90H1000V110H0Z" fill="url(#steel)" stroke="#172326" stroke-width="4"/>
    ${studs(104,98,12,72,3)}
    <path d="M0 0H56V800H0ZM945 0H1000V800H945Z" fill="url(#brick)"/>
    ${[44,901].map(x=>`<g transform="translate(${x})"><rect width="52" height="800" fill="url(#edge)" stroke="#101c1f" stroke-width="6"/><rect width="52" height="800" fill="url(#scuff)" opacity=".32"/>${many(6,i=>studs(23,i*127+32,1,0,6))}</g>`).join('')}
    <path d="M63 96Q228 184 373 91Q506 181 670 84Q796 154 945 57" fill="none" stroke="#191d1b" stroke-width="8"/>
    <path d="M0 0H1000V800H0Z" fill="url(#shade)"/>
    <g transform="translate(27 43) rotate(-3 60 40)">
      <rect x="3" y="6" width="130" height="88" rx="8" fill="#101b1f"/>
      <rect width="130" height="88" rx="7" fill="#254047" stroke="#cfb887" stroke-width="3"/>
      <rect x="6" y="6" width="118" height="76" rx="4" fill="none" stroke="#c9b487" stroke-width="1.4"/>
      <text x="65" y="67" text-anchor="middle" fill="#ebd6a5" font-size="68" letter-spacing="1" font-family="Georgia, serif" font-weight="bold">${no}</text>
      ${studs(13,44,2,104,4)}<rect width="130" height="88" fill="url(#scuff)" opacity=".47"/>
    </g>
    <path d="M515-3V147" stroke="#161c19" stroke-width="9"/><path d="M512 0V141" stroke="#7e6843" stroke-width="2"/>
    <ellipse cx="515" cy="275" rx="338" ry="300" fill="url(#light)" opacity=".73"/>
    <path d="M470 174L129 659Q500 739 868 657L559 174Z" fill="#ffc15e" opacity=".09"/>
    <ellipse cx="512" cy="669" rx="446" ry="56" fill="#110f0d" opacity=".79"/>
    <g transform="translate(515 164)">
      <path d="M-19-3V-32Q0-50 19-32V-3" fill="#293735" stroke="#1b1c17" stroke-width="5"/>
      <path d="M-84 14Q-41-10-36-16Q-33-29-18-29H18Q33-29 36-16Q47-6 84 14Z" fill="#365652" stroke="#1d211c" stroke-width="5"/>
      <path d="M-71 11Q-36-4-27-19L-10-23M-24-34H19" fill="none" stroke="#b59b57" stroke-width="3"/>
      <ellipse cy="15" rx="86" ry="13" fill="#ffd47a" stroke="#44301c" stroke-width="5"/>
      <circle cy="20" r="20" fill="#fffadc"/><ellipse cy="31" rx="135" ry="105" fill="url(#light)"/>
    </g>
    <!-- The three object plinths -->
    <g transform="translate(297 484)" stroke-linejoin="round">
      <path d="M0 4L43-46H367L411 4Z" fill="#92704b" stroke="#311f17" stroke-width="5"/>
      <path d="M0 4L43-46H367L411 4Z" fill="url(#wood)"/>
      <path d="M2 4H409V198H2Z" fill="${tone}" stroke="#231c16" stroke-width="6"/>
      <rect x="5" y="8" width="401" height="185" fill="url(#scuff)" opacity=".51"/>
      <path d="M2 55H409M0 187H410" stroke="#201e19" stroke-width="18"/>
      <path d="M2 50H409M0 183H410" stroke="#a16b3a" stroke-width="5"/>
      <path d="M2 7H409" stroke="#dda762" stroke-width="7"/>
      ${[13,77,312,376].map(x=>`<rect x="${x}" y="3" width="22" height="193" fill="#412c20" stroke="#231810" stroke-width="3"/><path d="M${x+4} 6V193" stroke="#ac7d42" stroke-width="2"/>${many(6,i=>studs(x+11,16+i*33,1,0,4))}`).join('')}
      ${[70,304].map(x=>`<rect x="${x}" y="31" width="36" height="51" rx="4" fill="url(#metal)" stroke="#21170f" stroke-width="4"/><path d="M${x+9} 39h18v27h-18Z" fill="url(#latch)" stroke="#432716" stroke-width="3"/>`).join('')}
      <path d="M169 23h70v55l-11 13h-48l-11-13Z" fill="url(#metal)" stroke="#2b2116" stroke-width="4"/>
      <path d="M185 29h38V65H185Z" fill="url(#latch)" stroke="#673e22" stroke-width="3"/><path d="M201 49a6 6 0 1 1 7 0l2 10H199Z" fill="#271c13"/>
      ${studs(27,51,13,30)}${studs(27,186,13,30)}
      <path d="M152 121Q196 156 255 121" fill="none" stroke="#191b17" stroke-width="21"/><path d="M152 118Q196 151 255 118" fill="none" stroke="#75472d" stroke-width="12"/>${studs(150,117,2,106,12)}
    </g>
    ${caseBox(78,620,291,91,'#513424',-4)}
    ${caseBox(82,546,268,88,'url(#case)',-2)}
    ${crate(661,558,255,170,label)}
    <path d="M665 559H912M83 544L348 536" stroke="#e3ac63" stroke-width="4" opacity=".66"/>
    <g opacity=".95">${books(38,740,4)}${bottle(930,733,1.43)}${bottle(882,751,.81)}</g>
    <path d="M0 691Q96 670 134 697T287 732L323 800H0Z" fill="#1a2627"/>
    <path d="M0 703Q97 679 151 716T294 748M57 687Q131 747 223 767" stroke="#41524a" fill="none" stroke-width="8"/>
    <path d="M0 0H1000V800H0Z" fill="url(#shade)" opacity=".7"/>
    <ellipse cx="511" cy="425" rx="435" ry="283" fill="url(#light)" opacity=".18"/>
    ${many(84,i=>`<circle cx="${148+(i*383)%703}" cy="${130+(i*107*i+i*61)%469}" r="${.6+(i%6)*.25}" fill="#ffdd91" opacity="${.12+(i%6)*.083}"/>`)}
    </svg>`;
  };
})();
