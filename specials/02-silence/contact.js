(() => {
  'use strict';

  const art = {
    Foam: '<path d="M3 27q6-7 12-1t14-1q4-3 8-1M6 32q5-4 10-1t12-1"/><circle cx="11" cy="16" r="5"/><circle cx="25" cy="13" r="8"/><circle cx="23" cy="10" r="2"/>',
    Rain: '<path d="M6 10 14 4M19 11l9-7m0 12 7-5M4 23l7-6m17 14 8-8M19 12C16 20 10 23 10 28a9 9 0 0 0 18 0c0-5-7-10-9-16Z"/><path d="M15 27q0 5 5 5"/>',
    Shell: '<path d="M23 36C7 36 0 20 9 10 17 1 32 4 35 17c3 15-17 20-21 8-4-10 10-15 13-7 2 6-7 9-7 3"/><path d="m8 12 6 4m3-10 2 7m8-6-3 6m10 1-5 3M5 22l6-1"/>',
    Reef: '<path d="M6 35q14-5 28 0M18 32V7m5 25V18l7-6V6M18 24l-9-6V9m0 5-5-3m19 14 10-3 3-6M18 16l-4-4M23 10l2-5"/><circle cx="9" cy="6" r="2"/><circle cx="34" cy="30" r="2"/>',
    Ring: '<path d="M1 20h8l5-8 6 20 6-24 5 12h8"/><circle cx="20" cy="20" r="17" stroke-dasharray="18 8.7"/>',
    Rest: '<path d="M7 20h26"/><circle cx="20" cy="20" r="15" stroke-dasharray="1 5.28" opacity=".6"/>',
    Lit: '<path d="M19 35C1 33 4 17 11 12c-1 6 4 6 4 6C20 11 17 6 16 3c13 3 12 18 12 18l5-7c6 15-4 21-14 21Z"/><path fill="currentColor" d="M20 33q-8-4 0-14 9 12 0 14Z"/>',
    Cold: '<path d="M4 25q16 12 32 0M10 33h20M6 20h28M20 4v12m-5-9 10 6M15 13l10-6"/>',
    Knot: '<path d="M20 11C7-5-5 16 12 20 31 25 27 37 20 37 11 37 11 24 28 20 45 16 32-5 20 11 8 26-4 28 6 35 16 42 21 5 20 4c0 3 2 35 13 31 10-4-2-12-13-24Z"/>',
    Bell: '<path d="M3 29h34C25 25 34 8 20 8S15 25 3 29Zm8-5h18M20 3v5m-4 24q4 8 8 0M5 9l-3 8m33-8 3 8"/>',
    Reed: '<path d="M20 37V16M7 30Q19 27 20 37m13-7q-12-3-13 7M7 27 4 16m29 11 3-11M20 3q-8 8 0 15 8-7 0-15ZM4 8l5 8-6 2Zm32 0-5 8 6 2Z"/>',
    Cup: '<path d="M4 12h32q-2 14-16 14T4 12Zm6 4q10 10 20 0M20 26v8m-9 2 9-3 9 3M20 2l3 4-3 4-3-4Z"/>'
  };
  const glyph = name => '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">'+art[name]+'</svg>';
  const count = (n, noun) => n+' '+noun+(n===1?'':'s');
  const choose = (list, i) => list.includes(i) ? list.filter(n=>n!==i) : list.concat(i);

  // The shard shows a different silhouette for each mind looking back.
  function seal(starIndex) {
    const figures = [
      '',
      '<path d="M16 38Q19 17 40 14q21 3 24 24Q51 49 40 39 29 49 16 38ZM19 36q21-13 42 0M26 32q1-12 14-18 13 6 14 18M40 14v16M24 43c9 7-9 12 4 17m3-17c10 6-9 17 5 22m20-22c-9 7 9 12-4 17m-3-17c-10 6 9 17-5 22M40 39v19"/><circle cx="40" cy="35" r="2" fill="currentColor"/>',
      '<path d="M40 37C34 22 17 28 14 15 11 33 21 51 36 44L25 61Q41 58 40 37ZM40 37c6-15 23-9 26-22 3 18-7 36-22 29l11 17Q39 58 40 37ZM19 26l15 13-13-5m40-8L46 39l13-5M33 14l7 10 7-10M40 23v42"/><circle cx="29" cy="36" r="3"/><circle cx="51" cy="36" r="3"/>',
      '<path d="M16 45Q40-11 64 45 40 73 16 45ZM16 35Q40 91 64 35 40 7 16 35ZM13 40h54M40 14v52"/><ellipse cx="40" cy="40" rx="8" ry="19"/><circle cx="40" cy="40" r="4" fill="currentColor"/>',
      '<path d="M40 65Q9 59 20 27l9 12Q26 23 43 12q-4 17 9 20l5-8q12 33-17 41ZM40 65Q21 55 38 32q0 11 10 10 6 13-8 23ZM20 55l20 7 20-7M26 62l14 5 14-5"/><path d="M40 46l4 7-4 6-4-6Z" fill="currentColor"/>',
      '<path d="M40 14Q18 32 40 66 62 32 40 14ZM34 23Q23 19 17 24q-2 23 23 42M46 23q11-4 17 1 2 23-23 42M18 34q-6 4-6 8 7 17 28 24 21-7 28-24 0-5-6-8M40 45v21"/><ellipse cx="40" cy="35" rx="4" ry="9"/><ellipse cx="26" cy="35" rx="3" ry="6" transform="rotate(-25 26 35)"/><ellipse cx="54" cy="35" rx="3" ry="6" transform="rotate(25 54 35)"/>'
    ];
    return '<svg class="sc-seal" viewBox="0 0 80 80" aria-hidden="true" focusable="false">'+
      '<g stroke="var(--jade)" stroke-width=".8"><circle cx="40" cy="40" r="37" stroke-dasharray="1 3.15"/>'+
      '<circle cx="40" cy="40" r="33" fill="#081e26"/><path d="M40 0v11M0 40h10M40 69v11M70 40h10"/></g>'+
      '<g stroke-width="1.45">'+figures[starIndex]+'</g></svg>';
  }

  function shallows() {
    const names = ['Shell','Foam','Reef','Rain'];
    let order = [];
    return {
      vision: 'At low tide the sea is one person. At high tide it is a million. Before it breaks apart, it asks you to say its name.',
      rule: 'Choose all four signs in order. Shell comes immediately after Rain. Foam comes before Reef, but the two never touch.',
      label: 'Signs of the sea',
      tiles: () => names.map((name,i)=>({
        name, mark:glyph(name), on:order.includes(i), badge:order.indexOf(i)+1
      })),
      press(i) { order=choose(order,i); },
      reset() { order=[]; },
      read: () => order.length ? order.map(i=>names[i]).join(' → ') : 'Choose a sign again to remove it.',
      ready: () => order.length===4,
      reply() {
        if(order.indexOf(0)!==order.indexOf(3)+1) return 'The shell stays shut. Put Shell directly after Rain.';
        if(order.indexOf(2)-order.indexOf(1)<2) return 'The sea pulls back. Put Foam first and leave a gap before Reef.';
      },
      help() {
        order=[1,3,0,2];
        return 'Rain and Shell must take the middle, keeping Foam and Reef apart.';
      },
      result: {title:'The name of a sea', text:'A million mouths finish the name together. From then on, the river tastes faintly of salt at every birth.', changes:{kin:4,bond:5,noise:3}}
    };
  }

  function tern() {
    const donors = [['Veil',2,1],['Moth',1,3],['Fan',2,3],['Kite',1,2]];
    let pair=[];
    const sum = k => pair.reduce((n,i)=>n+donors[i][k],0);
    return {
      vision: 'On Tern a child hatches as a shadow. Two elders lend it pieces of their bodies until it can fly.',
      rule: 'Choose two elders to give the child exactly three eyes and five wings in all.',
      label: 'Elders', layout:'elders',
      tiles: () => donors.map(([name,eyes,wings],i)=>({
        name, mark:winged(eyes,wings), note:count(eyes,'eye')+' · '+count(wings,'wing'), on:pair.includes(i)
      })),
      press(i) {
        if(pair.length===2 && !pair.includes(i)) pair.shift();
        pair=choose(pair,i);
      },
      reset() { pair=[]; },
      read: () => count(pair.length,'elder')+' · '+count(sum(1),'eye')+' · '+count(sum(2),'wing'),
      ready: () => pair.length===2,
      reply() {
        if(sum(1)!==3) return 'The horizon doubles. Pair a one-eyed elder with a two-eyed elder.';
        if(sum(2)!==5) return 'The child spins in the air. Try a pair with two wings on one elder and three on the other.';
      },
      help() {
        pair=[2,3];
        return 'Only Kite has two wings. Fan supplies the three wings and two eyes still needed.';
      },
      result: {title:'The borrowed sky', text:'The child circles once and lends you its third eye. For a moment every current of air has a color.', changes:{bond:5,craft:5,noise:3}}
    };
  }

  function wake(seed) {
    const voices = [[1,1,0,1,0,1],[0,1,1,1,0,0]];
    const beats = voices[0].map((_,i)=>(i+(seed>>>0)%6)%6);
    const song = beats.map(i=>voices[0][i]!==voices[1][i]);
    let notes = song.map(()=>false);
    return {
      vision: 'The Wake buries its dead in the space between two songs. You have been asked to sing the difference.',
      rule: 'A spike rings. A dash rests. In the bottom row, switch to Ring wherever the two marks above differ. Let matching pairs rest.',
      label: 'Your reply', layout:'beats',
      score:voices.map(voice=>'<div class="sc-voice" aria-hidden="true">'+beats.map(i=>
        '<span class="'+(voice[i]?'sc-sound':'')+'">'+glyph(voice[i]?'Ring':'Rest')+'</span>'
      ).join('')+'</div>').join(''),
      tiles: () => notes.map((on,i)=>({
        name:on?'Ring':'Rest', mark:glyph(on?'Ring':'Rest'), on,
        description:'Beat '+(i+1)+'. Voices above: '+voices.map(v=>v[beats[i]]?'ring':'rest').join(' and ')+'. Your reply: '+(on?'ring':'rest')
      })),
      press(i) { notes[i]=!notes[i]; },
      reset() { notes.fill(false); },
      read: () => count(notes.filter(Boolean).length,'ring')+' · '+count(notes.filter(n=>!n).length,'rest'),
      ready: () => true,
      reply() {
        const i=notes.findIndex((v,i)=>v!==song[i]);
        if(i!==-1) return 'An echo catches on beat '+(i+1)+'. '+(song[i]?'One voice rings there. Ring with it.':'The voices match. Let them pass in silence.');
      },
      help() {
        notes=song.slice();
        return 'Only beats '+song.flatMap((on,i)=>on?[i+1]:[]).join(', ')+' have a single ringing voice.';
      },
      result: {title:'A song for the absent', text:'A third voice hums in the gaps you left. Someone on a shore without a sun has just remembered the sound of rain.', changes:{bond:6,kin:3,noise:3}}
    };
  }

  function cinder() {
    let fires=[true,true,false,false];
    return {
      vision: 'The people of Cinder are ancestral fires. For two fires to marry, a winter must pass between them.',
      rule: 'Leave only the two outer fires lit. Touching a fire switches it and its immediate neighbors between lit and cold.',
      label: 'Four ancestral fires',
      tiles: () => fires.map((on,i)=>({
        name:on?'Lit':'Cold', mark:glyph(on?'Lit':'Cold'), on, description:'Fire '+(i+1)+', '+(on?'lit':'cold')
      })),
      press(i) { fires=fires.map((on,j)=>Math.abs(i-j)<=1?!on:on); },
      reset() { fires=[true,true,false,false]; },
      read: () => count(fires.filter(Boolean).length,'fire')+' lit · '+count(fires.filter(n=>!n).length,'fire')+' cold',
      ready: () => true,
      reply() {
        if(fires[1]||fires[2]) return 'The winter melts. Both middle fires must be cold at the same time.';
        if(!fires[0]||!fires[3]) return 'The winter holds, but the couple is incomplete. Keep both ends lit.';
      },
      help() {
        fires=[true,false,false,true];
        return 'From the start, touch fires 1, 2 and 3. Each outer fire is then lit and the middle goes cold.';
      },
      result: {title:'A winter between flames', text:'The two fires exchange a single coal across the frost. Your family learns to carry a spark through a night of snow.', changes:{bond:4,craft:6,kin:3}}
    };
  }

  function choir() {
    const voices=[
      ['Knot','Bell will forget.',[1]],
      ['Bell','Reed or Cup will forget.',[2,3]],
      ['Reed','Knot will remember.',[1,2,3]],
      ['Cup','Knot or Bell will forget.',[0,1]]
    ];
    let pick=-1;
    return {
      vision: 'Choir has four throats and one mind. To make room for a guest, one throat must forget a whole lifetime.',
      rule: 'Exactly one prediction is true. Choose the throat that will forget.',
      label: 'Predictions', layout:'voices',
      tiles: () => voices.map(([name,note],i)=>({name, note:'“'+note+'”', mark:glyph(name), on:pick===i})),
      press(i) { pick=pick===i?-1:i; },
      reset() { pick=-1; },
      read: () => pick<0?'Who will forget?':voices[pick][0]+' will forget.',
      ready: () => pick>=0,
      reply() {
        const trueNames=voices.filter(v=>v[2].includes(pick)).map(v=>v[0]);
        if(trueNames.length!==1) return 'Too many voices agree. '+trueNames.slice(0,-1).join(', ')+' and '+trueNames[trueNames.length-1]+' would speak truly.';
      },
      help() {
        pick=0;
        return 'If Knot forgets, only Cup is right. Every other choice makes at least two predictions true.';
      },
      result: {title:'The empty throat', text:'Knot gives up the memory of an ocean. In the space it leaves, the first word of your language takes root.', changes:{bond:8,noise:4,kin:3}}
    };
  }

  function winged(eyes,wings) {
    const feathers = ['M20 22Q9 18 3 4q19 1 17 18ZM8 8l12 14','M21 22Q31 18 37 4 21 5 21 22Zm0 0L32 8','M17 23Q11 23 3 32q10 3 13-4ZM8 30l7-3'];
    return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="'+feathers.slice(0,wings).join('')+
      'M20 18q-8 8 0 19 8-11 0-19Z"/><circle cx="20" cy="25" r="1.5" fill="currentColor"/>'+
      (eyes===2?'<circle cx="20" cy="31" r="1.5" fill="currentColor"/>':'')+'</svg>';
  }

  const css = `
    .sil-contact{--jade:#9ee3c9;--gold:#ffcf8c;--rule:#517472;container-type:inline-size;color:#dfebdd;font-size:15px;line-height:1.45}
    .sil-contact *{box-sizing:border-box}
    .sil-contact .sc-story{display:flow-root;font:19px/1.4 var(--serif,serif);color:#f2e8cc}
    .sil-contact .sc-story .sc-seal{float:left;width:82px;height:82px;margin:2px 16px 3px 0;color:var(--gold)}
    .sil-contact .sc-echo{display:block;color:var(--jade);font:500 11px/1.5 var(--mono,monospace);letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px}
    .sil-contact .sc-rule{margin:16px 0 13px;border-left:2px solid var(--jade);padding-left:12px;color:#c5e5d6;font-size:14px}
    .sil-contact .sc-grid,.sil-contact .sc-voice{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
    .sil-contact .sc-elders,.sil-contact .sc-voices{grid-template-columns:repeat(2,minmax(0,1fr))}
    .sil-contact .sc-beats,.sil-contact .sc-voice{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
    .sil-contact button{font:inherit;position:relative;cursor:pointer;background:transparent;color:inherit;border:1px solid transparent;min-height:44px;border-radius:3px;line-height:1.3}
    .sil-contact button:focus-visible{outline:2px solid #ffdc97;outline-offset:2px;z-index:1}
    .sil-contact .sc-tile{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:12px 3px;color:var(--gold);background:#091f27;border-color:var(--rule);font-size:14px}
    .sil-contact svg{display:block;width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
    .sil-contact .sc-note{font-size:13px;color:#d9e3d6}
    .sil-contact .sc-tile[aria-pressed=true]{color:var(--jade);background:#183e3c;border-color:var(--jade);box-shadow:inset 0 -3px var(--jade)}
    .sil-contact :is(.sc-elders,.sc-voices) .sc-tile[aria-pressed=true]::after{content:"";position:absolute;right:9px;top:7px;width:5px;height:10px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
    .sil-contact .sc-badge{position:absolute;top:3px;right:4px;font:600 12px/1.4 var(--mono,monospace);background:var(--jade);color:#09212a;width:17px;border-radius:50%}
    .sil-contact .sc-voice span{display:grid;place-items:center;min-height:38px;color:#9eb9b0;border-bottom:1px solid #47646580}
    .sil-contact .sc-voice .sc-sound{color:var(--gold)}
    .sil-contact .sc-beats{margin-top:7px}
    .sil-contact .sc-beats button{font-size:12px;padding:8px 0}
    .sil-contact .sc-voice svg,.sil-contact .sc-beats svg{width:30px;height:30px}
    .sil-contact .sc-read{margin:12px 0;color:var(--jade);font-size:14px;text-align:center;min-height:1.5em}
    .sil-contact .sc-reaction{margin:8px 0 14px;font-size:14px;color:var(--gold)}
    .sil-contact .sc-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-top:1px solid var(--rule);padding-top:12px}
    .sil-contact .sc-tools button{font-size:13px;padding:6px;color:#c4dace}
    .sil-contact .sc-tools .sc-send{margin-left:auto;background:var(--gold);color:#0a272c;font-weight:600;padding:8px 16px}
    .sil-contact .sc-tools button:disabled{opacity:.55;cursor:default}
    @media(hover:hover){
      .sil-contact button:enabled:hover{border-color:var(--gold)}
      .sil-contact .sc-send:enabled:hover{background:#ffe5ba}
    }
    @container(max-width:355px){
      .sil-contact .sc-story{font-size:17px}
      .sil-contact .sc-story .sc-seal{width:61px;height:61px;margin-right:10px}
      .sil-contact .sc-echo{font-size:10px;letter-spacing:.06em}
      .sil-contact .sc-signs button{padding-top:18px}
      .sil-contact .sc-tools{gap:4px}
      .sil-contact .sc-tools button{padding:6px 4px}
      .sil-contact .sc-tools .sc-send{padding:8px 10px}
      .sil-contact .sc-voices{grid-template-columns:1fr}
      .sil-contact .sc-voices button{display:grid;grid-template-columns:36px 1fr;gap:0 10px;text-align:left;padding:7px 17px 7px 10px}
      .sil-contact .sc-voices svg{grid-row:span 2;width:32px}
    }
  `;

  window.SilenceContact = function(root, starIndex, state, onComplete) {
    const puzzle=[null,shallows,tern,wake,cinder,choir][starIndex](state.seed);
    let complete=false;
    root.innerHTML='<style>'+css+'</style><div class="sil-contact">'+
      '<div class="sc-story">'+seal(starIndex)+'<span class="sc-echo">Through the fallen star</span>'+puzzle.vision+
      '</div><div class="sc-rule">'+puzzle.rule+'</div>'+
      (puzzle.score||'')+'<div role="group" aria-label="'+puzzle.label+'" class="sc-grid sc-'+(puzzle.layout||'signs')+'"></div>'+
      '<div role="status" aria-atomic="true"><div class="sc-read"></div><div class="sc-reaction" hidden></div></div>'+
      '<div class="sc-tools"><button type="button" class="sc-reset">Reset</button><button type="button" class="sc-help">Show answer</button>'+
      '<button type="button" class="sc-send">Send reply</button></div></div>';
    const find = name => root.querySelector('.sc-'+name);
    const grid=find('grid'), send=find('send'), reaction=find('reaction');
    // Keep the focusable nodes in place as the reply changes.
    const controls=puzzle.tiles().map((_,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='sc-tile';
      button.onclick=()=>{ puzzle.press(i); paint(); };
      grid.appendChild(button);
      return button;
    });
    function paint(message='') {
      puzzle.tiles().forEach(({name,mark,note,on,badge,description},i)=>{
        const button=controls[i];
        button.setAttribute('aria-pressed',String(on));
        button.setAttribute('aria-label',description||name+(note?', '+note:'')+(badge?', position '+badge:''));
        button.innerHTML=mark+'<span>'+name+'</span>'+(note?'<span class="sc-note">'+note+'</span>':'')+
          (badge?'<span class="sc-badge">'+badge+'</span>':'');
      });
      find('read').textContent=puzzle.read();
      reaction.hidden=!message;
      reaction.textContent=message;
      send.disabled=complete||!puzzle.ready();
    }
    find('reset').onclick=()=>{puzzle.reset();paint();};
    find('help').onclick=()=>paint(puzzle.help());
    send.onclick=()=>{
      if(complete||!puzzle.ready()) return;
      const message=puzzle.reply();
      if(message) { paint(message); return; }
      complete=true;
      send.disabled=true;
      onComplete(puzzle.result);
    };
    paint();
  };
})();
