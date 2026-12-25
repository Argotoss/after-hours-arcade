'use strict';
window.SunhousePanels=(()=>{
  const S=SunhouseScore,{icon}=Icons,{picture,act,range}=SunhouseUI;
  const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const flag=(action,name,on)=>`<button class="action sun-choice" data-sun-act="${action}" aria-pressed="${on}">${name}</button>`;
  const grid=(...items)=>`<div class="grid">${items.join('')}</div>`;
  const sub=(action,label)=>`<button data-sun-act="${action}" class="sun-sub">${label}${icon('right')}</button>`;
  const line=(symbol,head,text)=>`<div class="sun-entry">${picture(symbol)}<p><strong>${head}</strong> ${text}</p></div>`;
  const prompt=(title,body,action,label,back,warning=false)=>[title,`<p>${body}</p>${grid(act(back,'Cancel'),act(action,label,'',warning?'danger':'primary'))}`];
  function art(s){
    const tones=[['#d37963','#f8b953'],['#785281','#f7a699'],['#267578','#f4e390'],['#a05069','#ffbd5e']];
    const [sky,sun]=tones[s.style];
    return `<svg aria-hidden="true" class="sun-cover" viewBox="0 0 84 58">
      <rect width="84" height="58" rx="8" fill="${sky}"/><circle cx="42" cy="24" r="13" fill="${sun}"/>
      <path d="M0 25L19 19L27 27L53 33L73 21L84 29V53H0Z" fill="#284951"/>
      <path d="M0 58V42Q9 33 32 41T84 35V58" fill="#103332"/>
      <path d="M10 44Q12 6 42 0Q72 6 74 44M27 44Q27 8 42 0Q57 8 57 44" fill="none" stroke="#291f32" stroke-opacity=".63" stroke-width="1.5"/>
      ${s.call.map((d,i)=>d===null?'':`<circle cx="${4+5*i}" cy="${46-d*2.15}" r="2.4" fill="#ff906c"/>`).join('')}
      ${s.answer.map((d,i)=>d===null?'':`<circle cx="${6+5*i}" cy="${53-d*1.76}" r="2.2" fill="#63dfcd"/>`).join('')}</svg>`;
  }
  function pairTable(s){
    function cell(type,i){
      const degree=s[type][i],note=degree===null?'·':S.note(s,degree,false);
      if(type==='call'){
        const label='Play trumpet '+(i+1)+(s.reply==='free'?'':' and its answer');
        return `<button title="${label}" aria-label="${label}" data-sun-act="pair:${i}" ${degree===null?'disabled':''}>${note}</button>`;
      }
      const held=s.pinned[i],label=(held?'Release':'Hold')+' bell '+(i+1);
      return `<button title="${label}" aria-label="${label}" aria-pressed="${held}" data-sun-act="pin:${i}">${note}</button>`;
    }
    const row=(type,g)=>`<span>${[0,1,2,3].map(i=>cell(type,g*4+i)).join('')}</span>`;
    return `<div class="sun-pairs" role="group" aria-label="Four two-bar conversations">${[0,1,2,3].map(g=>`<div>${row('call',g)}${row('answer',g)}</div>`).join('')}</div>`;
  }
  function savedRows(library){
    if(!library.length)return '<p class="sun-muted">Your named copies will appear here.</p>';
    return `<div class="list">${library.map((score,i)=>`<div class="row"><button data-sun-act="load:${i}">${art(score)}<span>${esc(score.name)}<small>${score.bpm} BPM · ${S.key(score)}</small></span></button><button aria-label="Delete ${esc(score.name)}" data-sun-act="delete:${i}">${icon('trash')}</button></div>`).join('')}</div>`;
  }
  function render(kind,model,option){
    const {s,library,storage,printing,overdub,pass,valley,cutting}=model;
    const k=Number(option),locks=s.pinned.filter(Boolean).length;
    switch(kind){
      case 'songs':return ['Compositions',`<p>Four scores for the palm court. Choose one to play from the beginning. Undo brings back your previous planting.</p>
        <div class="list">${S.phrases.map((p,i)=>`<button data-sun-act="preset:${i}">${art(p)}<span><strong>${p.name} · ${p.bpm} BPM</strong><small>${p.about}</small></span></button>`).join('')}</div>
        ${valley?act('cutting','Grow from the Valley','landscape','sun-choice'):''}
        ${grid(act('new','Empty bed','plus'),act('reset','Restore','reset'))}
        ${sub('library','Saved copies and files')}`];
      case 'cutting':{
        const {score,calls,bells,anchors,roots,seeds,turns,empty}=cutting;
        if(empty)return ['Grow from the Valley',`<p>No active notes came through from <strong>${esc(valley.name)}</strong>. Try planting in the valley or turning on one of its voices.</p>${grid(act('songs','Back'),act('valley','Visit Valley','left'))}`];
        return ['Grow from the Valley',`<div class="sun-cutting">${art(score)}<div><strong>${esc(score.name)}</strong><p>${S.key(score)} · ${score.bpm} BPM</p></div></div>
          <p>Fireflies become trumpets. Glass notes hold places in the reply. Each two-bar phrase fits into four notes per voice, keeping their order.</p>
          <p class="sun-muted">${calls} trumpets · ${bells} bells · ${anchors} held replies<br>${roots} roots · ${seeds} seeds · ${turns} flight points</p>
          <p>Train stops and low flower notes set the bass. The hills shape the beat. Flowers trace a flight for the butterfly.</p>
          <h3>Choose a rhythm</h3>
          ${grid(...S.styles.map((name,i)=>flag('cut-style:'+i,name,score.style===i)))}
          <p class="sun-muted">Only active voices come across. The valley stays intact. Undo restores the previous Sunhouse score.</p>
          ${grid(act('songs','Back'),act('grow','Grow & play','play','primary'))}`];
      }
      case 'tune':return ['Tempo & groove',`<div class="sun-tempo">${range('bpm','Tempo',64,128)}${act('tap','Tap','tempo')}</div>
        <div class="sun-key"><label>Key<select data-sun-key aria-label="Key">${Array.from({length:12},(_,i)=>`<option value="${i+55}" ${i+55===s.root?'selected':''}>${S.names[(i+55)%12]}</option>`).join('')}</select></label>
        ${flag('minor','Minor',s.minor)}${flag('major','Major',!s.minor)}</div>
        <h3>Rhythm</h3>${grid(...S.styles.map((name,i)=>flag('style:'+i,name,s.style===i)))}
        ${range('energy','Pulse')}
        <p>Pulse brings in extra strokes between the seeds. A new rhythm also changes where the flowers land.</p>
        ${sub('arrange',s.evolve?'Evolving over eight passes':'Holding '+S.movements[s.variation])}${sub('replies','How the bells answer')}`];
      case 'arrange':return ['Eight passes',`<p>The bass bounces through two builds and two quieter turns. Hold one pass to repeat it, or let the garden move on.</p>
        ${grid(flag('evolve','Evolve',s.evolve),flag('hold','Hold this pass',!s.evolve))}
        ${grid(...S.movements.map((name,i)=>flag('section:'+i,(i+1)+' · '+name,i===pass)))}
        <p class="sun-muted">Choosing a pass returns to its first bar. Each pass lasts ${(64*30/s.bpm).toFixed(1)} seconds.</p>
        ${act('rewind','Rewind','prev') }`];
      case 'replies':return ['Call & response',`<p>Four coral trumpets sing a bar. Four bells answer in the next. Try a new relationship for the voices.</p>
        ${grid(...Object.entries(S.modes).map(([v,name])=>flag('reply:'+v,name,v===s.reply)))}
        <p>${{follow:'Bells move with the trumpets, opening a little above and settling below.',mirror:'A high trumpet earns a low answer. A low one sends its bell up.',round:'Each note comes back one flower later. The fourth winds around to the first.',free:'The two lines are independent. Changing a trumpet leaves every bell in place.'}[s.reply]}</p>
        ${pairTable(s)}
        <p>Tap coral to hear ${s.reply==='free'?'a trumpet':'a pair'}. Tap blue to hold or release a bell. Gold dots mark held places, including rests. ${locks} of 16 held.</p>
        ${s.reply==='free'?'':act('relink','Regrow every reply','reset')}
        ${grid(act('brush:call','Plant trumpets'),act('brush:answer','Plant bells'))}`];
      case 'flight':return ['Butterfly flight',`<p>Trace a loop across the glass. Height brightens the sound and distance to the right turns up the echo. A turn in the path can play a soft bell.</p>
        ${grid(flag('draw','Draw a loop',!overdub),flag('overdub','Live overdub',overdub))}
        <p class="sun-muted">${overdub?'While playing, hold and steer to replace only this moment of the flight. While paused you draw a whole loop.':'One stroke becomes an eight-bar loop. Tap once to let the butterfly hover.'}</p>
        ${range('flightDepth','Effect depth') }${flag('flight-notes','Butterfly plays bells · '+(s.flightNotes?'On':'Off'),s.flightNotes)}
        <h3>Flight shapes</h3>
        ${grid(...['bow','eight','arc','swell'].map((shape,i)=>act('route:'+shape,['Palm bow','Figure eight','Long arc','Three tides'][i])))}
        ${grid(act('route:none','Clear path','trash'),act('brush:flight','Draw flight','','primary'))}`];
      case 'mixer':return ['Mix & effects',`<p class="sun-muted">M mutes a voice. S isolates one or more. Roots and strings share the same eight bulbs.</p>
        <div class="sun-channels">${Object.entries(S.parts).map(([v,name])=>`<div class="sun-strip">
          <span>${name}</span><input type="range" min="0" max="100" aria-label="${name} volume" data-sun-range="levels.${v}">
          <button class="toggle" aria-label="Mute ${name}" aria-pressed="${s.muted.includes(v)}" data-sun-act="muted:${v}">M</button>
          <button class="toggle solo" aria-label="Solo ${name}" aria-pressed="${s.solo.includes(v)}" data-sun-act="solo:${v}">S</button></div>`).join('')}</div>
        ${range('volume','Master')}<hr>
        ${range('light','Sun · filter') }${range('dew','Dew · echo') }${range('flutter','Flutter') }${range('energy','Pulse')}
        ${grid(act('full-mix','Clear M & S','speaker'),act('flight','Flight path','sun'))}${sub('arrange','Arrange the loop')}`];
      case 'library':return ['My Sunhouse',`<p>${storage?'This score saves here as you play. Keep named copies separately.':'Browser storage is unavailable or contains unreadable data. Use a score file to keep these edits.'}</p>
        <div class="row"><input id="sun-name" type="text" maxlength="52" aria-label="Composition name" value="${esc(s.name)}">${act('save','Save copy','save','primary')}</div>
        ${savedRows(library)}
        ${grid(act('import','Open file','upload'),act('export','Export','download'))}
        ${sub('songs','Starting compositions')}`];
      case 'export':return ['Take the music with you',`<p><strong>${esc(s.name)}</strong> · ${S.key(s)} · ${s.bpm} BPM</p>
        <div class="list">
          <button data-sun-act="json">${icon('file')}<span>Editable score<small>Sunhouse JSON with both melodies, rhythms, mix and flight.</small></span></button>
          <button data-sun-act="wav" ${printing?'disabled':''}>${icon('wave')}<span>${printing?'Preparing audio…':'Stereo audio loop'}<small>One current pass · ${(1920/s.bpm).toFixed(1)} s · 44.1 kHz WAV</small></span></button>
        </div><p class="sun-muted">The file includes the current mix and butterfly motion. Live audition notes stay out of the recording.</p>
        ${act('import','Open a Sunhouse file','upload')}`];
      case 'clear':return ['Clear a layer',`<p>Choose the layer to clear. Undo restores the previous version.</p>
        ${grid(act('clearpart:call','Trumpets'),act('clearpart:answer','Bells'),act('clearpart:bass','Bass & strings'),act('clearpart:drum','Seeds'))}
        ${act('route:none','Clear the flight') }${act('new','Empty the whole bed','trash','danger')}`];
      case 'reset':return prompt('Restore the original?','Return to the first planting of '+esc(S.phrases[s.source].name)+'. Named copies stay here. You can undo this.','restore','Restore','songs');
      case 'new':return prompt('Start in silence?','Clear all flowers, roots, seeds and the flight. Keep your key, groove and tempo. You can undo this.','blank','Start empty','songs');
      case 'delete':return prompt('Delete this copy?','The saved copy of “'+esc(library[k].name)+'” will be deleted permanently. The open garden stays as it is.','remove:'+k,'Delete copy','library',true);
      case 'replace':return prompt('Replace this copy?','The saved copy of “'+esc(library[k].name)+'” will be replaced by the current score.','overwrite:'+k,'Replace','library',true);
      case 'help':return ['Play the Sunhouse',`<p>Press Play to hear a full score. Tap a trumpet to hear its answer immediately, even when paused.</p>
        <p><strong>Hold the sun or the B key.</strong> The bells gather the notes from this phrase into a rising figure. The rhythm recedes, light pours in and the echo blooms. Let go to return to the mix. This live effect stays out of saves and audio files.</p>
        ${line('call','Trumpets','Each group of four sings a bar. Start in open air to paint a tune, or drag an existing head to move it. Higher means higher pitch.')}
        ${line('answer','Bells','Edit a blue flower to keep its answer. Use Replies to change how the two lines fit together.')}
        ${line('bass','Roots','Each amber bulb shapes one bar of bass and strings. Tap to cycle through five notes, or draw with Roots above the bulbs.')}
        ${line('drum','Seeds','The red seed pairs repeat every two bars. Tap to change an accent or draw their loudness with Seeds.')}
        ${line('flight','Flight','Steer brightness and echo. Choose a shape or draw your own looping path.')}
        ${line('erase','Erase','Right-click or use this brush. Drag a note onto a neighbour of its kind to swap the two.')}
        <hr><p><kbd>Space</kbd> Play or pause · <kbd>Home</kbd> Rewind · <kbd>1–6</kbd> Brush · <kbd>M</kbd> Mixer · <kbd>R</kbd> Replies · <kbd>F</kbd> Flight · <kbd>L</kbd> Listen · <kbd>?</kbd> Help · <kbd>Esc</kbd> Cancel or return</p>
        <p>Use arrows to aim and <kbd>Enter</kbd> to plant. Shift with arrows moves a flower. Delete clears the current place. With Flight, each Enter sets the next of 16 points. Delete clears the flight.</p>
        <p>Use ⌘/Ctrl with Z to undo, Shift Z to redo or S for saves. Sunhouse and Valley keep separate scores. Playback pauses when the page is hidden.</p>
        ${grid(act('replies','Replies'),act('flight','Flight path'),act('listen','Listen','expand'),act('export','Export','download'))}
        ${valley?sub('cutting','Grow a score from the Valley'):''}`];
    }
  }
  return {render};
})();
