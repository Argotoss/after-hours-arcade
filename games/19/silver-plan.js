(() => {
  'use strict';
  const bearings=['000° · UP','090° · RIGHT','180° · DOWN','270° · LEFT'];
  const directions=['up','right','down','left'];
  const ticks=Array.from({length:24},(_,i)=>
    `<path transform="rotate(${i*15})" d="M0 -44v${i%6?3:6}" stroke-width="${i%6?1:2}"/>`
  ).join('');

  function dial(x,name,hand,active) {
    const ink=active?'#a23622':'#344b47';
    const sweep=name==='WEST'?1:-1;
    return `<g transform="translate(${x} 88)">
      <text y="-69" color="${ink}">${name}</text>
      <circle r="47"/><circle r="38" stroke-width=".7" opacity=".55"/>${ticks}
      <path d="M-32 0H32M0 32V-28" stroke-width=".8" stroke-dasharray="1 4"/>
      <g transform="translate(0 -32)" stroke="#91601e">
        <circle r="6" fill="${hand===0?'#dca347':'#f8f2e5'}" stroke-width="2"/>
        <path d="M-10 0h1m18 0h1M0 9v1M-7 7l1-1m12 0 1 1"/>
      </g>
      <g transform="rotate(${hand*90})">
        <path d="M0 -33L4 -11 2 9H-2L-4 -11Z" fill="#a23622" stroke="none"/>
        <circle r="5" fill="#f8f2e5"/><circle r="2" fill="#344b47" stroke="none"/>
      </g>
      ${active?`<g transform="scale(${sweep} 1)" stroke="#a23622" stroke-width="2">
        <path d="M38 -38A54 54 0 0 1 38 38l2 -9m-2 9 9 -2"/>
      </g>`:''}
      <text y="74">${bearings[hand]}</text>
    </g>`;
  }

  function survey(s,front) {
    // Keep the front view fixed across the mirror. One metre spans 5.6 units.
    const x=Number.isFinite(s.x)?s.x*5.6:0;
    const y=Number.isFinite(s.z)?-s.z*5.6:front?32:-32;
    const yaw=Number.isFinite(s.yaw)?s.yaw*180/Math.PI:front?0:180;
    const station=(x,y)=>`<g transform="translate(${x} ${y})">
      <circle r="6" fill="#f8f2e5"/><path d="M0 0v-3h3" stroke-width="2"/>
    </g>`;
    return `<g transform="translate(224 88)">
      <text y="-74" color="${front?'#344b47':'#a23622'}">REFLECTION</text>
      <text y="82" color="${front?'#a23622':'#344b47'}">FRONT</text>
      <rect x="-42" y="${front?0:-67.2}" width="84" height="67.2" fill="#a23622" fill-opacity=".08" stroke="none"/>
      <path d="M-42 -67.2H42V67.2H-42ZM-42 0H-18M18 0H42"/>
      <path d="M-18 -2H18M-18 2H18" stroke="#996820" stroke-width="2"/>
      <path d="M-16 2l4 -4m4 4 4 -4m4 4 4 -4m4 4 4 -4" stroke="#996820" stroke-width="1"/>
      <path d="M-35 32.48H-92M35 -32.48H92" stroke-dasharray="2 4" stroke-width="1"/>
      <g opacity=".55" stroke-dasharray="2 3"><circle cx="-28.84" cy="-32.48" r="6"/><circle cx="28.84" cy="32.48" r="6"/></g>
      ${station(-28.84,32.48)}${station(28.84,-32.48)}
      <g transform="translate(${x} ${y}) rotate(${yaw})">
        <path d="M0 -9L6 6 0 3 -6 6Z" fill="#a23622" stroke="#f8f2e5" stroke-width="1.5"/>
      </g>
    </g>`;
  }

  IP.silverPlan=function(s) {
    const front=s.room==='H',side=front?'Front':'Reflection';
    const aligned=Number(s.west===0)+Number(s.east===0),solved=aligned===2;
    const crank=front?'west':'east',turn=front?'clockwise':'counterclockwise';
    const reading=`West points ${directions[s.west]}. East points ${directions[s.east]}.`;
    const clue=solved?'Look up between the dials inside the reflection. Its red door now opens to Little House. Walk back through the silver to return to Echo Court.':
      `Point both hands up. ${front?'The west crank turns both hands.':'The east crank turns only the east hand.'} Walk through the mirror to reach the ${front?'east':'west'} crank.`;
    return `<svg class="sketch" viewBox="0 0 448 176" role="img" id="silver-dials" aria-label="${reading}" text-anchor="middle">
      ${survey(s,front)}${dial(83,'WEST',s.west,front)}${dial(365,'EAST',s.east,!front)}
    </svg>
    <p class="small" role="status" id="silver-reading"><strong>${side}</strong> · ${aligned} of 2 aligned · ${solved?'Unlocked':'Dials read from the front'}</p>
    <p>${clue}</p>
    <div class="actions">
      <button type="button" data-do="silver-turn"${solved?'':' class="main"'} aria-label="Turn ${crank} crank 90 degrees ${turn}" aria-describedby="silver-reading silver-dials">Turn ${crank} crank <span aria-hidden="true">${front?'↻':'↺'} 90°</span></button>
      <button type="button" data-do="silver-reset" aria-describedby="silver-reading silver-dials">Reset dials</button>
      <button type="button" data-do="resume"${solved?' class="main"':''}>Return to the gallery</button>
    </div>`;
  };
})();
