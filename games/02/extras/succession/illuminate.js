'use strict';

// The miniature paintings, heraldry and map are built from the same pen strokes.
const Art = (() => {
  const paths = {
    crown:'M3 7l5 4 4-7 4 7 5-4-2 11H5z M5 15h14 M11 11l1-1 1 1-1 1z M6 21h12',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15 M5 9q2-1 4 0M5 13q2-1 4 0M15 9q2-1 4 0M15 13q2-1 4 0',
    restart:'M4 10a8.6 8.6 0 1 1 .8 7M4 4v6h6 M12 7v5l3 2',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.3',
    close:'M5 5l14 14M19 5L5 19',
    rings:'M15 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M22 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0',
    unity:'M7 12a3.1 3.1 0 1 0 0-6.2A3.1 3.1 0 0 0 7 12ZM17 12a3.1 3.1 0 1 0 0-6.2A3.1 3.1 0 0 0 17 12ZM2 20v-1a5 5 0 0 1 10-1v2M12 20v-1a5 5 0 0 1 10 0v1M2 20h20',
    tower:'M5 3v6l2 2-1 8H4v2h16v-2h-2l-1-8 2-2V3h-3v3h-2V3h-4v3H8V3z M7 11h10M10 19v-3a2 2 0 0 1 4 0v3M6 19h12',
    coin:'M14 13c0 3-12 3-12 0s12-3 12 0v6c0 3-12 3-12 0v-6M2 16q6 4 12 0M9 8a6.5 6.5 0 1 1 8 7M15 5l2 3-2 3-2-3z',
    sword:'M9 16L20 5l1-3-4 1L6 14M4 11l9 9M7 17l-4 4M2 19l3 3',
    star:'M12 1l2.2 7.7L21 5l-4 6 6 1-7 2 4 6-6-4-2 7-2-7-6 4 4-6-7-2 7-2-4-6 6 4z',
    leaf:'M12 21V5 M12 18Q3 18 2 11q9 0 10 7M12 18q9 0 10-7-9 0-10 7M12 12Q5 11 5 5q6 1 7 7M12 12q7-1 7-7-6 1-7 7M12 8Q8 5 12 1q4 4 0 7',
    scale:'M12 3v17M6 21h12M3 7h18M6 7l-4 8h8zM18 7l-4 8h8z',
    ship:'M3 15h18l-4 5H7zM11 3L4 13h7zM14 5q4 2 5 8h-5zM11 2v13M3 22h18',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    bird:'M12 20l-3 2 1-5-6 2 4-5-6 1 4-4-5-4 6 1 3 3V6l-2-2 5-1 1 2-1 6 4-3 6-1-5 4 4 4-6-1 4 5-6-2 1 5z',
    quill:'M3 21L19 5M7 17Q4 6 21 2q0 7-4 10l-4 1 1 2q-3 3-7 2',
    arrow:'M4 12H20M14 6l6 6-6 6',
    skull:'M7 17C0 13 3 3 12 3s12 10 5 14v4H7zM10 21v-3m4 0v3M8 11a1 1 0 1 1 0 .1M16 11a1 1 0 1 1 0 .1'
  };
  function icon(name,size=22) {
    return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const phoenix=`<path d="M47 48Q26 26 5 19q5 14 23 25L9 38q3 10 26 17L15 51q8 11 27 11L24 75l20-7-8 17 13-9 2 15 3-15 13 9-9-17 20 7-18-13q20 0 27-11l-20 4q23-7 26-17L74 44q18-11 23-25Q76 26 55 48l-2-11 5-4 9 2-5-7-9-1-10 5 3 5z"/>
    <path d="M41 24l-4-13 10 6 4-12 5 12 10-6-4 13z"/><path d="M50 55l-5 7 6 7 6-7z" fill="#822b21"/>`;
  function mark() {
    return `<svg viewBox="0 0 76 72" aria-hidden="true"><g fill="url(#gold)" stroke="#452610" stroke-width=".8" stroke-linejoin="round">
      <path d="M12 22L27 36l11-22 11 22 15-14-6 30H18z"/><path d="M15 47h46v8H15z"/>
      <path d="M38 5l6 7-6 7-6-7zM8 15l7 3-1 8-7-3zM68 15l-7 3 1 8 7-3zM13 57q25 4 50 0l-4 5q-21 4-42 0z"/>
      <path fill="#183335" d="M23 39q15-16 30 0-15 14-30 0z"/><circle cx="38" cy="38" r="6"/><circle fill="#173133" cx="38" cy="38" r="2.6"/>
      <path fill="#9e3b2b" d="M38 47l5 4-5 4-5-4z"/></g></svg>`;
  }
  function flourish() {
    const sprig=`<path d="M0 16Q44 27 80 11M22 20q-13-1-17-10 9 2 17 10M32 20Q20 11 22 6q9 3 10 14M43 20q-2-10-9-12 0 7 9 12M53 19q0-9-6-14-3 8 6 14M64 16Q60 8 65 4q3 10-1 12M15 20Q7 20 2 25q8 2 13-5M31 21q-12-1-14 7 9 0 14-7M47 20q-11 1-15 8 7 2 15-8M62 17q-11 3-13 9 9-1 13-9M75 13q-4 5-11 9 9 0 11-9" fill="currentColor" stroke="currentColor"/>`;
    return `<svg class="sprig" viewBox="0 0 84 32" aria-hidden="true">${sprig}</svg>`;
  }
  function banner(house) {
    const h=Dynasty.houses[house];
    const shape='M12 9h94v139L59 184 12 148z';
    return `<svg class="banner" aria-hidden="true" viewBox="0 0 118 196">
      <path d="M6 9h106" stroke="#57361b" stroke-width="6"/><path d="M6 8h106" stroke="#c49a45" stroke-width="2"/>
      <g fill="url(#gold)" stroke="#563315"><circle cx="6" cy="9" r="5"/><circle cx="112" cy="9" r="5"/>
      <path d="${shape}" fill="${h.color}" stroke-width="2.5"/><path d="${shape}" fill="url(#silk)"/></g>
      <g stroke="#edc06a" fill="none"><path d="M16 12v134l43 33 43-33V12" stroke-width="2.4"/><path d="M20 13v131l39 29 39-29V13" stroke-dasharray="3 2"/>
      <path d="M21 36q38 8 76 0M21 40q38 8 76 0M21 126q38-8 76 0M21 130q38-8 76 0M39 144l20 16 20-16-20-10z"/></g>
      <g fill="url(#gold)">${many(5,i=>`<path d="M${24+i*17.5} 20l4 5-4 5-4-5z"/>`)}<path d="M59 137l6 8-6 8-6-8z"/></g>
      ${house===4?`<g transform="translate(19 44) scale(.79)" fill="url(#gold)">${phoenix}</g>`:
        `<g transform="translate(26 49) scale(2.75)" stroke="#f6da8a" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.55"><path d="${paths[h.mark]}"/></g>`}
      <path d="M12 14h94" stroke="#301718" stroke-width="4" opacity=".6"/>
      ${many(5,i=>`<path d="M${14+20*i} 13v-10h10v10" fill="${h.color}" stroke="#66462b" stroke-width="1"/>`)}
      <g stroke="#876336" fill="#f3bd55"><path d="M59 182v10"/><circle cx="59" cy="191" r="3"/></g>
    </svg>`;
  }
  const skins=[['#f5c99a','#d49069','#a35845'],['#e5ad7f','#c07d5a','#8e4f42'],['#cc895c','#a55e46','#753a36'],['#a56448','#834532','#5a2c2b'],['#edb68d','#c78265','#945042']];
  const hairs=[['#392926','#70503a'],['#913c22','#d27739'],['#492620','#95543c'],['#b97d32','#f3c269'],['#dbd2b6','#fff5d5'],['#766054','#c5ad8f']];
  function miniature(p,role='',hue=null) {
    const empty=!p;
    const trait=empty?null:Dynasty.traits[p.trait];
    const elder=p?.age>=48;
    const royal=role==='ruler', consort=role==='consort';
    const look=royal?'crown':consort?'veil':trait?.look;
    const male=!!p?.sex;
    const col=hue||(royal?'#933224':consort?'#275f58':trait?.cloak)||'#79613e';
    const [skin,shade,deep]=skins[p?.skin??0];
    const [hair,glint]=hairs[elder?(p.hair===4?4:5):p?.hair??0];
    const curl=p?.cut%2===0;
    const beard=male&&(elder||p.cut===1||p.cut===3);
    const armor=look==='mail';
    const back=royal?'#395d60':consort?'#994b39':(p?.trait%3===0?'#ab522e':p?.trait%3===1?'#315968':'#37685e');
    const ink='#392420';
    const stroke=(d,color=ink,width=1,opacity=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`;
    const path=(d,color,width=1.5)=>`<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="${width}"/>`;
    const gem=(x,y,r=3,fill='#16706b')=>`<circle cx="${x}" cy="${y}" r="${r+1}" fill="url(#gold)" stroke="#512e1a"/><circle cx="${x}" cy="${y}" r="${r*.7}" fill="${fill}"/><circle cx="${x-r*.2}" cy="${y-r*.3}" r="${r*.2}" fill="#f9f0c2"/>`;
    const frontHair = male ?
      `M44 76Q30 25 78 22Q129 20 118 80l-9-3-1-13-9-12-4 6-9-11Q67 59 51 58z`:
      `M43 82Q33 40 56 33q18-19 42-7 30 14 20 54l-9-6q-8-4-10-13-13-3-24-16Q66 57 50 61l-2 19z`;
    const bust=empty?
      `${path('M18 154Q28 116 59 111L65 100Q43 88 50 62Q50 29 80 29T110 62Q117 87 95 100L101 111Q135 117 142 154z','#8b704e')}<text font-family="Georgia,serif" font-size="54" fill="#fff1ba" x="80" y="92" text-anchor="middle">?</text>`:
      `<g stroke-linejoin="round" stroke-linecap="round">
        ${path(male?'M41 99q-5-19-2-41 4-35 42-36 42 1 44 43l-8 42-12 11-55-3z':'M31 125q13-25 7-52-4-47 40-51 49-4 49 58 2 30 12 42l-16 6-79 4z',hair)}
        ${!male?many(7,i=>stroke(`M${44+i*2} 60q${-7+i} 17 0 32t-8 28M${110+i*2} 58q-3 24 0 38l7 22`,glint,1,.6)):''}
        ${look==='veil'&&!male?path('M28 117Q15 36 58 23q41-19 63 17l16 81-18 6-9-60-6-20-37-8-19 16-6 43 2 27z','#efe0b3'):''}
        ${path('M65 91l-4 21-22 8 38 25 40-24-19-12-1-19z',skin)}
        <path d="M64 96L99 89l-1 16-32 19-5-12z" fill="${shade}"/>
        ${path('M12 157q3-30 23-38l21-10 23 22 26-23 27 11q15 6 18 38z',armor?'url(#steel)':col,2)}
        ${armor?`<path d="M25 121l29-8 25 18 24-19 32 10-16 38H41z" fill="#5e7479" stroke="#442e2a" stroke-width="2"/>${many(6,i=>stroke(`M32 ${127+i*5}q46 25 98 0`,'#d7e2d2',2,.8))}`:
          `${many(6,i=>stroke(`M${31+4*i} ${122-i*1.6}l${i*1.3-7} 34M${126-4*i} ${121-i*1.5}l${6-i} 34`,'#1a1720',1,.55))}`}
        ${path('M27 120l26-11 27 22 26-23 26 13-12 5-37 18-11-3-31-16z',royal?'#fff1c8':'url(#gold)')}
        ${many(10,i=>`<circle cx="${40+i*9}" cy="${119+Math.min(i,9-i)*3.9}" r="${royal?2:1.55}" fill="${royal?'#2a2520':'#77462b'}"/>`)}
        ${gem(80,137,6,'#ac2d21')}
        ${path('M48 51Q65 28 93 39l17 18-3 22-4 15-17 15q-6 6-16 2-13-7-19-19l-4-9-1-15z',skin)}
        <path d="M48 59Q60 61 74 50q17 13 27 14l-2 25-8 12-15 10q8 2 17-8l9-8 7-21-3-21-34-12-20 6z" fill="${shade}" opacity=".79"/>
        ${path('M104 79q6-13 11-7 4 10-6 17l-5-1',skin,1.25)}
        ${stroke('M109 80q6-10 3 0l-4 5',deep,1.2)}
        ${!male?gem(110,90,3.8):''}
        <g fill="${deep}" opacity=".29"><ellipse cx="57" cy="82" rx="8" ry="4"/><ellipse cx="91" cy="81" rx="10" ry="4"/></g>
        ${stroke('M51 67q6-4 14 0M79 66q10-6 19-2',hair,male?3.5:2.5)}
        ${many(2,i=>`<g transform="translate(${i?80:51} ${i?71:72}) scale(${i?1.1:.87} 1)">
          ${path('M0 1Q7-6 15 0 8 6 0 1','#fff2d6',.85)}<circle cx="6" cy=".2" r="3.1" fill="#372b24"/><circle cx="5" cy="-.7" r=".95" fill="#ffefcd"/>${stroke('M0 0q7-5 16-1',ink,1.55)}${stroke('M3 5q5 2 9 0',deep,.75)}
        </g>`)}
        <path d="M70 70l-6 15 10 3 5-3-6-1z" fill="${shade}"/>
        ${stroke('M70 69l-5 15 5 2m4 0q4-3 6-1',deep,1.35)}
        ${beard?`${path('M48 78L57 91l10 4 9-3 8 2 10-4 11-14-1 14 6-2-7 15-15 13-1 4-10-2-5 3-14-12-8-13z',hair)}${many(8,i=>stroke(`M${56+i*5.5} ${96+(i<4?i:7-i)*1.75}l${5-i} ${6+Math.min(i,7-i)*2}`,glint,1.15,.85))}${path('M55 93q5-7 17-5 12-4 21 5l-9 1-10-3-7 2z',hair,.95)}`:''}
        ${path('M64 94l7-1 3 1 3-1 9 1q-10 9-22 0',male?'#ae624c':'#a64336',.65)}
        ${stroke('M63 94q12 2 22 0',ink,1)}
        ${elder?stroke('M50 75l-2 2m43 0 8-2M58 62q9-2 12 0M61 58q10 2 21-1M59 88l-3 6m29-7 6 7',deep,.85):''}
        ${path(frontHair,hair)}
        ${many(6,i=>stroke(male?`M${47+10*i} 31q9 6 ${9-i} ${20-i}`:`M${73-i*2.7} 32Q${75-i*4} 51 ${47-i*.4} ${58-i*2}M${77+i*3} 33q3 ${15-i} ${23+i} ${24-i}`,glint,1.25,.78))}
        ${curl&&look!=='veil'&&!armor?many(4,i=>`<g transform="translate(${i<2?45-i*2:110+i*2} ${i%2*13+62})">${path('M-3-9q-12 11 0 17 10 0 7-9l-3-6',hair,.95)}${stroke('M-2-5q-6 9 2 9l2-3',glint,1.3)}</g>`):''}
        ${royal?`${path('M39 28l16 10 7-18 13 14 10-21 10 20 14-15 2 18 12-9-8 24q-34-8-70 2z','url(#gold)',2)}
        ${stroke('M44 47q33-11 73-3M44 43q34-11 74-3','#72451f',1.25)}
        ${gem(82,39,4.5,'#af302a')}${gem(56,43,3)}${gem(107,41,3)}
        ${gem(85,15,2.4,'#962d29')}`:''}
        ${armor?`${path('M37 78Q26 28 71 19l9-7 9 6q39 5 41 59l-14 5-7-25q-23-9-61 1l-4 21z','url(#steel)',2)}
        ${path('M74 18Q66 28 69 53l12-1 2-36z','url(#gold)')}
        ${path('M35 55q42-19 92-4l2 10q-47-17-94 4z','url(#gold)')}
        ${many(8,i=>`<circle cx="${41+i*11}" cy="${58-7*Math.sin(i/7*Math.PI)-i*.4}" r="1.7" fill="#65432c"/>`)}
        ${path('M109 56l10 1 4 38-14 18-9-3 8-22z','url(#steel)')}${gem(114,66,2.8)}`:''}
        ${look==='cap'?`${path('M38 56Q24 38 40 29q24-18 50-8 42 0 41 25l-16 13-22-9z',col,2)}
        ${path('M36 54Q73 35 120 48l-3 10Q75 45 39 64z','url(#gold)')}
        ${path('M100 48q17-31 31-31-12 20-18 19l4 2-15 12z','#f8e6b6')}${gem(101,50,5,'#942e27')}`:''}
        ${['circlet','veil','band'].includes(look)?`${path('M38 46q43-8 81-4l-1 8q-40-3-79 5z',look==='band'?col:'url(#gold)')}
          ${many(7,i=>gem(45+i*11,49-3*Math.sin(i/6*Math.PI)-i*.5,i===3?5:1.9,i%2?'#9c2827':'#137161'))}
          ${consort?path('M41 45l-4-13 16 7 4-9 12 6 10-15 9 15 11-7 4 9 16-10-2 13z','url(#gold)'):''}`:''}
      </g>`;
    return `<svg class="portrait" viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r="78.3" fill="url(#gold)" stroke="#48301c" stroke-width="2.5"/>
      <g clip-path="url(#medal)">
        <rect width="160" height="160" fill="${empty?'#cbb587':back}"/>
        ${many(40,i=>`<path d="M80 80L77 0h5z" fill="#f5d378" opacity=".17" transform="rotate(${i*9} 80 80)"/>`)}
        <circle cx="80" cy="80" r="60" fill="none" stroke="#ffe8a6" stroke-dasharray="1 5" stroke-width="2" opacity=".76"/>
        ${many(12,i=>`<path d="M80 20l1.5 5 4 1-4 1.5L80 32l-1.5-4.5L74 26l4.5-1z" fill="#ffe395" transform="rotate(${i*30} 80 80)"/>`)}
        <g transform="${p?.id%2===0?'translate(160 0) scale(-1 1)':''}">${bust}</g>
        <circle cx="80" cy="80" r="70" fill="url(#gloss)"/>
      </g>
      <circle cx="80" cy="80" r="70.5" stroke="#492918" stroke-width="2" fill="none"/>
      <circle cx="80" cy="80" r="74.5" stroke="#7b4b1f" stroke-width="1.6" stroke-dasharray="2 3" fill="none"/>
      <circle cx="80" cy="80" r="76.5" stroke="#ffeea2" stroke-width=".95" fill="none"/>
    </svg>`;
  }
  return {paths,icon,many,phoenix,mark,flourish,banner,miniature};
})();
// A continuous landscape under the vellum. Short hatch marks are seeded once per page.
function landscape() {
  let seed=287;
  const rand=limit=>{seed=seed*16807%2147483647; return seed/2147483647*limit;};
  const many=Art.many;
  const stroke=(d,color='#765137',w=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const shape=(d,c,w=1.3,ink='#67442c')=>`<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  function tower(x,y,w,h,roof,flag=false) {
    return `<g transform="translate(${x} ${y})">
      ${flag?`${stroke('M0 0v-48','#4d3222',2)}${shape('M0-46q-11-6-21-2t-22 0l11 9-10 5q16 4 25-2t17 2Z','#a14732')}`:''}
      ${shape(`M${-w/2} 0H${w/2}v${h}h${-w}z`,'#e1ba76')}
      <path d="M1 1L${w/2} 0v${h}H1z" fill="#94664b"/>
      ${many(Math.floor(h/8),i=>stroke(`M${-w/2+rand(w*.5)} ${i*8}h${2+rand(w*.28)}M${w/2-2} ${i*8}l${-rand(w*.3)} 6`,'#755436',.6))}
      ${many(3,i=>`<path d="M-8 ${11+i*h/4}q3-6 6 0v8h-6zM5 ${11+i*h/4}q2-6 4 0v8H5z" fill="#47382d"/>`)}
      ${roof?`${shape(`M${-w*.67} 1L0 ${-w*1.1} ${w*.67} 1z`,'#48635c',1.8)}${many(4,i=>stroke(`M0 ${-w}L${w*.13*(i-1)} 0`,'#283f3a',1.1))}`:
      shape(`M${-w*.57} 1v-11h${w*.22}v5h${w*.23}v-5h${w*.22}v5h${w*.23}v-5h${w*.24}V1z`,'#ce9e60')}
      ${stroke(`M${-w*.56} 2h${w*1.12}M${-w*.56} 5h${w*1.12}`,'#664328',1.5)}
    </g>`;
  }
  function castle(x,y,scale,flip=false) {
    return `<g transform="translate(${x} ${y}) scale(${flip?-scale:scale} ${scale})">
      ${tower(-44,-88,23,85,true)}${tower(36,-114,21,115,true)}
      ${tower(-5,-130,36,101,false,true)}${tower(-39,-45,72,65,false)}
      ${tower(18,-63,43,82,true)}${tower(-67,-64,24,80,true)}${tower(54,-49,21,69,false)}
      ${shape('M-80 8l19-17 13 3 26-9 23 10 18-5 41 13 28 31-154 12z','#99714b')}
      ${many(15,i=>stroke(`M${i*10-67} ${rand(10)+4}l${-rand(12)} ${rand(18)+12}`))}
    </g>`;
  }
  function pine(x,y,w) {
    return `<g transform="translate(${x} ${y}) scale(${w})">
      ${stroke('M0 0v-48','#625038',2)}${shape('M0-52l-8 17 4-2-8 14 6-2-9 14 5-2-8 10 18-4 17 4-9-13 6 3-9-14 6 2-8-14 4 3z',rand(2)>1?'#667352':'#7f885b',1.2,'#514e34')}
      ${stroke('M0-48v40m0-4-10 4m10-11-9 5m9-14-6 5m6-11-5 4M1-12l10 4M1-19l7 5M1-30l6 7','#4c5136',1.2)}
    </g>`;
  }
  function ridge(y,amp,fill,shade) {
    let path='M-10 550',shadows='';
    for(let i=0;i<19;i++){
      const x=-12+i*59,py=y+rand(amp), crest=y-20-rand(amp);
      path+=`L${x} ${py}l12-15 5 1L${x+31} ${crest}l6 7 3-2 6 12 4 2`;
      shadows+=`<path d="M${x+31} ${crest}l6 7 3-2 6 12 4 2 11 ${py-crest}H${x+22}l13-20-10 4z" fill="${shade}"/>`;
    }
    return `${shape(path+'V565z',fill,1.1,'#755536')}${shadows}`;
  }
  const sky=many(25,i=> {
    const x=rand(1000),y=rand(180)+10;
    return stroke(`M${x} ${y}h${rand(130)+20}m-19 4h${rand(45)}`,'#bd8a4d',.9);
  });
  const forest=(side)=>many(34,i=>pine(side?1000-rand(209):rand(209),383+i*4.85,.5+rand(1.35)));
  return `<svg viewBox="0 0 1000 550" preserveAspectRatio="none" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <g opacity=".6">${sky}
    ${many(12,i=>`<g transform="translate(${i<6?50+rand(190):760+rand(195)} ${rand(120)+37}) scale(${rand(.7)+.4})">${stroke('M-10-2q7-2 10 4 6-8 13-7','#64422e',2.2)}</g>`)}</g>
    <g opacity=".52">${ridge(228,68,'#cfb482','#b99767')}${ridge(265,53,'#bfaa79','#937d58')}</g>
    ${shape('M-5 294q65-46 182-8t170 11q98-21 227 24t221-21q81-58 218-29v289H-4z','#b5b178',1.2)}
    ${castle(905,269,.85,true)}${castle(69,224,.92)}
    ${shape('M-9 240q65-29 116-9l46 46 21 3 27 36 35 6 51 24-302 63z','#9a9465')}
    ${shape('M1008 274l-59-14-35 2-54 15-27 21-55 13-71 41 308 71z','#a5a371')}
    ${many(44,i=>stroke(`M${i<22?i*6:1000-(i-22)*6} ${i<22?259+rand(49):290+rand(30)}l-11 16`,'#6e6443',.9))}
    ${shape('M0 383q124-54 318-21t365 12q162-32 317 0v177H0z','#999b68')}
    ${shape('M451 346q209 15 64 36t-10 42q315 16 132 62l-52 66H308q-31-45 157-64t-28-39q-203-35-9-64t23-39z','#83a49a',1.5)}
    ${many(34,i=>stroke(`M${390+rand(157)} ${448+rand(94)}h${rand(72)+15}`,'#eddba0',1.3))}
    ${forest(0)}${forest(1)}
    ${shape('M-10 421Q86 382 245 466l160 85H-10zM1010 430q-140-8-259 55l-129 66h388z','#647453')}
    ${many(25,i=>pine(i<13?rand(200):1000-rand(214),475+rand(108),.85+rand(1.85)))}
  </svg>`;
}

function paperGrain() {
  const tile=document.createElement('canvas');
  tile.width=tile.height=160;
  const pen=tile.getContext('2d');
  if(!pen) return;
  const grain=pen.createImageData(160,160);
  let seed=1021;
  for(let i=0;i<grain.data.length;i+=4) {
    seed=seed*48271%2147483647;
    const light=seed%2===0;
    grain.data[i]=light?255:74;
    grain.data[i+1]=light?239:51;
    grain.data[i+2]=light?204:28;
    grain.data[i+3]=seed%31;
  }
  pen.putImageData(grain,0,0);
  document.documentElement.style.setProperty('--grain',`url(${tile.toDataURL()})`);
}
