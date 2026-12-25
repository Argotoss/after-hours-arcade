'use strict';
// Each connected pair contributes two notes. WAKE can press the current set
// into a flexi-disc for the bus page. New calls won't change an older disc.
(() => {
  const {get,set,phone,refresh}=Court;
  const full=0x3fffffff, flip=64, pickedUp=128;
  const pressing=()=>get('pressing')&get('wires');
  const onB=()=>!!(get('roll')&flip);
  const two=n=>String(n).padStart(2,'0');
  // Twelve pitches shared by all five blocks. Keep both voices audible even
  // if only one pair has been restored. End with the interval from the lift.
  const pitches=[60,64,67,71,69,67,62,64,67,74,72,69];
  const pitch=n=>pitches[(n-1)%12]+(Math.floor((n-1)/12)%2?5:0);
  const colors=['#ffc761','#8ff5d7','#fc9472','#fedda7','#a4bcff'];
  function score(mask,back){
    const pairs=phone.lineup(mask), voices=pairs.flatMap(({n,mate})=>[n,mate]);
    if(back)voices.reverse();
    const stretch=voices.length<10 ? .27 : voices.length<28 ? .18 : .125;
    return {voices,stretch};
  }
  actions.klListen=(v,el)=>{
    if(el.dataset.playing){stopClip();return}
    const live=v==='live',mask=live?get('wires'):pressing(),back=!live&&onB();
    if(!mask||!audioReady())return;
    stopMusic();stopClip();clipBus=bus();
    const {voices,stretch}=score(mask,back),start=context.currentTime+.04;
    voices.forEach((room,i)=>{
      const at=start+i*stretch, tone=pitch(room);
      note(clipBus,tone+(back?-12:0),at,.75,.19,i%2?'sine':'triangle');
      if(i%4===0)note(clipBus,back?40:48,at,1.04,.115);
      if(voices.length<8)note(clipBus,tone+(back?-5:12),at+.11,.64,.06);
    });
    let end=voices.length*stretch;
    if(back){
      // Two very quiet pairs of taps from the other side of the glass.
      for(const dt of [0,.16,.68,.84])note(clipBus,dt>.5?79:72,start+end+dt,.32,.11,'sine',.87);
      end+=.84;
    }
    note(clipBus,55,start+end,.81,.15);note(clipBus,72,start+end+.22,1.15,.095);
    el.dataset.playing=el.textContent;el.textContent='■ Stop';
    clipTimer=setTimeout(stopClip,(end+1.45)*1000);
  };
  actions.klPress=()=>{
    if(!get('wires'))return;
    set('pressing',get('wires'));set('roll',get('roll')&~flip);visit('music');
  };
  actions.klFlip=()=>{
    if(!pressing())return;
    set('roll',get('roll')^flip);refresh('[data-act="klFlip"]');
  };
  actions.klSixtyOne=()=>{
    if(pressing()!==full||!onB())return;
    // Let the player answer, even if a hand was already on the older plate.
    set('roll',(get('roll')|pickedUp)&~32);
    visit(get('stage')?'kcMirror@1':'kcPlate@1');
  };
  // The slot display stays legible when audio and motion are disabled.
  function strip(mask){
    return '<div class="klPunch" aria-hidden="true">'+Array.from({length:30},(_,i)=>
      '<span style="--klInk:'+(mask&1<<i?colors[i%5]:'#514763')+'"></span>').join('')+'</div>';
  }
  function sleeve(mask,back){
    let grooves='',holes='';
    for(let i=0;i<9;i++)grooves+='<circle r="'+(29+i*3)+'" fill="none" stroke="'+(i%2?'#3b3856':'#2e2f45')+'"/>';
    for(let i=0;i<30;i++){
      const c=mask&(1<<i)?colors[i%5]:'#433953';
      holes+='<rect x="-2" y="-54" width="4" height="6" fill="'+c+'" transform="rotate('+(12*i)+')"/>';
    }
    return `<svg class="klDisk" viewBox="0 0 124 124" aria-hidden="true" shape-rendering="geometricPrecision">
      <g transform="translate(62 62)">
        <circle r="59" fill="#191a2b" stroke="#483749" stroke-width="2"/>${grooves}
        <path d="M-50 -30L-30 -50L30 50L50 30Z" fill="#ffffff1f"/>${holes}
        <circle r="26" fill="${back?'#14665a':'#d14e51'}" stroke="#ffe59e" stroke-width="2"/>
        <g fill="#ffe59e" text-anchor="middle" font-family="monospace" font-weight="bold">
          <text y="-8" font-size="9">WAKE</text><text y="17" font-size="12">${back?'B':'A'}</text>
        </g><circle r="4" fill="#fff2cb"/>
      </g></svg>`;
  }
  function setList(mask){
    const pairs=phone.lineup(mask);
    return '<details class="klSet"><summary>On this recording · '+pairs.length*2+' bells</summary>'+
      pairs.map(({n,a,b})=>act('kcDial',esc(a)+' + '+esc(b),n,'klCredit')).join('')+'</details>';
  }
  Court.radio=()=>{
    const mask=get('wires');
    if(!mask)return '';
    const n=phone.total(),frozen=pressing(),next=Array.from({length:30},(_,i)=>i+1).find(i=>!phone.connected(i));
    const message=n===30?'All sixty phones just rang in tune. The needle came back up on the wrong side of the record. Check side B.':
      n===1?'I held a microphone to the switchboard. The second bell came in on the offbeat. Do it again.':
      'I’ve run out of sockets. The woman next door is passing leads through the little hole for the cat.';
    return `<section class="klStudio">
      <b>KITE COURT &nbsp; / &nbsp; PARTY LINE · ${n*2} BELLS</b>
      ${strip(mask)}<p>${message}</p>
      <div>${act('klListen','♫ Play live mix','live','klSpin')}
        ${frozen===mask?L('music','Find your record on the bus page »'):
          act('klPress',frozen?'Add the new bells to the record »':'Cut a record for the bus »','','klSpin')}</div>
      <small>${next?act('kcDial','Next caller · flat '+two(next)+' »',next,'klLink'):L('kcLines','All callers »')}
        &nbsp; / &nbsp; ${L('kcHub@2','Check the 00:01 camera')}</small>
      ${setList(mask)}
    </section>`;
  };
  Court.flexi=()=>{
    const mask=pressing();if(!mask)return '';
    const back=onB(),pairs=phone.lineup(mask),n=pairs.length,all=mask===full;
    const caption=!back?'One bell calls. A second one answers. The driver took the long way round so everyone could hear the end.':
      all?'All sixty bells play in reverse. Two taps. Two taps back. A call comes in from the hole in the middle of the record.':
      mask&(1<<5)?'The bells come back an octave lower. Two taps, twice. A voice says “Keep your hand on the glass. I’m still waving.”':
      'The order reverses. A soft pair of taps answers another pair. A woman in the bath asks for flat 46.';
    const lead=all?act('klSixtyOne',get('roll')&pickedUp?'Answer again »':'Pick up line 61 »','','klLink'):
      mask&(1<<5)?L('kcPlate@1','Look through the moon »'):act('kcDial','Try flat 06 »',6,'klLink');
    return `<section class="klSleeve" data-spoiler>
      <div class="klPressRow">${sleeve(mask,back)}
        <div><b>PARTY LINE &nbsp; / &nbsp; SIDE ${back?'B':'A'}</b>
          <small>WAKE FLEXI • KC–${two(n*2)} • 45 RPM</small>
          <p aria-live="polite">${caption}</p>
          ${act('klListen','♫ Play side '+(back?'B':'A'),'disc','klSpin')}
          ${act('klFlip','Flip it over','','klSpin')}
        </div></div>
      ${back?'<div class="klBLead">'+lead+'</div>':''}
      ${setList(mask)}${L('radio',mask===get('wires')?'Back to the studio »':'New bells on the line. Update the record »')}
    </section>`;
  };
  Court.lastCall=()=>pressing()===full&&!!(get('roll')&pickedUp);
})();
