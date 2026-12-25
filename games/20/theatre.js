'use strict';
// An after-hours commission uses the same bench, ticket, accessible controls and
// reading light, but has its own persistent position and independent restart.
window.Starling=(()=>{
  const state=window.TheatreState;
  let v=state.load(),stored=true;
  const gears=['Brass','Blue steel'],lenses=['Amber','Sea glass'];
  const windowNote='Gone out on the last boat. Leave the lamp on so I can find my way back.<span>— The repairer</span>';
  const find=id=>document.querySelector('[data-act="'+id+'"]');
  const memories=()=>s.phase==='end'?7:(1<<(s.job+(s.phase==='done'?1:0)))-1;
  const view=()=>{
    const mask=memories();
    return {...v,memories:mask,marks:TicketMarks.snapshot(mask),pass:v.aboard?v.passes[state.slot(v)]:null};
  };
  const sound=(name,i=0)=>{if(on)window.theatreAudio?.cue(name,view(),i)};
  const note=[
    'Two teeth are missing. The wheel catches just as the ferry reaches the pier.',
    'The silver has lifted off the back of the lens. One window stays dark.',
    'Under the crease a child has drawn three little arrows.'
  ];
  function saveTheatre(){
    if(v.aboard)state.stamp(v,TicketMarks.snapshot(memories()));
    stored=state.save(v);
  }
  function guide(){
    const part=v.step==='drive'?'wheel':'lens', chosen=v.picked!==null;
    switch(v.step){
      case 'latch':return ['Turn the brass catches',v.catches.some(Boolean)?'Release the other catch to free both doors.':'Turn each catch to unlock the theatre.','driver','catch'+v.catches.indexOf(false),'Turn the two fasteners on the cabinet.'];
      case 'doors':return ['Open the theatre','Unfold the doors to reach the mechanism.','lift','doors','Pull from the middle of the painted doors.'];
      case 'inspect':return ['Find the two faults','Examine the wheel and the lamp. The folded slip is a clue.','lens',v.inspected&1?'inspect1':'inspect0',v.inspected&1?'Look into the glass on the right.':'Check the teeth of the large wheel on the left.'];
      case 'drive':case 'lens':return [chosen?'Fit the '+part:'Choose a '+part,chosen?'Set it into the empty socket, or choose another.':v.step==='drive'?'Brass takes a slow crossing. Steel runs faster.':'Amber brings dusk. Sea glass brings the northern lights.','lens',chosen?v.step==='drive'?'fitDrive':'fitLens':'choose0',chosen?'Select the empty socket inside the case.':'Choose either part from the tray. Both will fit.'];
      case 'focus':return TheatreOptics.clue(v);
      case 'sync':{
        const i=v.cams.findIndex(n=>n!==0),n=v.cams[i];
        return ['Time the three cams','Align each pointer at the top. Work from left to right.','driver','cam'+i,'Turn the '+['left','middle','right'][i]+' cam '+(4-n)+' click'+(n===3?'':'s')+' clockwise.'];
      }
      case 'trial':return ['Test the movement','Check the motion, then pull the bar down to close.','tick','seal','Tap the brass bar below the mechanism.'];
      case 'wind':return ['Wind the key · '+v.turns+' / 3','Give the spring three quarter turns.','play','wind','Select or rotate the key below the stage.'];
      case 'show':{
        const next=[0,1,2].find(i=>!(v.discoveries&(1<<i)));
        if(v.aboard)return [v.answered?'The shop answers':'A seat by the wheel','Visit the wheelhouse, or wind the key to play again.','tick','bridge'];
        if(next===undefined)return ['A ticket in the lining','Open the envelope to claim your seat.','tick','slip'];
        const detail=['Look into the shop window on the right.','Look at the lamp on the landing.','Follow the stars above the ferry.'][next];
        return [v.kept?'The window stays lit':'A light across the water',detail,'tick','scene'+next];
      }
    }
  }
  function spareWheel(index){
    const object=cog(37,28,index?steel:metal,index?8:6)+C(0,0,9,rim)+C(0,0,5,'#342117');
    return '<svg viewBox="-42 -42 84 84" aria-hidden="true">'+G(0,0,object,0,cast)+'</svg>';
  }
  function tool(id,name,art,selected=false){
    return '<button class="slot night-slot" data-act="'+id+'" '+(id.startsWith('choose')?'aria-pressed="'+selected+'"':'')+'>'+art+'<span>'+name+'</span></button>';
  }
  const paper=()=>'<svg viewBox="0 0 96 73" aria-hidden="true">'+G(48,36,R(-37,-24,74,48,3,'#ecdbad','#6f3b1a',2)+P('M-36 -23L0 5L36 -23M-36 23L-6 2M36 23L6 2','none','#976237',1.5)+C(0,3,10,'#913d29','#763020')+star(0,3,.54,'#ecb36a'),-8,cast)+'</svg>';
  function tray(){
    const choice=['drive','lens'].includes(v.step),live=['trial','show'].includes(v.step);
    document.querySelector('.tray-label').innerHTML='<i></i>'+(choice?'Replacement '+(v.step==='drive'?'wheels':'lenses'):live?'Theatre controls':'Bench notes')+'<i></i>';
    const card=tool('slip',v.step==='show'?(v.discoveries===7?'Ticket':'Letter'):'Paper slip',paper());
    $('slots').innerHTML=choice?[0,1].map(i=>tool('choose'+i,(v.step==='drive'?gears:lenses)[i],theatreSpare(v.step,i),v.picked===i)).join('')+card:
      live?tool('run',v.running?'Pause':'Resume',v.running?'<svg viewBox="0 0 60 60"><path d="M21 13V47M39 13V47" stroke="#f3cf86" stroke-width="10"/></svg>':icon('play'))+
      tool('refit','Refit',spareWheel(v.drive))+card:
      tool('plan','Plan',icon('lens'))+tool('parts','Spare parts',spareWheel(v.drive||0))+card;
  }
  function artwork(){
    const data=view(),outer=['latch','doors','wind','show'].includes(v.step);
    // Pausing is a play-state change on existing elements. Keep their keyframes
    // attached when returning to a saved, paused movement.
    if(['trial','show'].includes(v.step))data.running=true;
    const playing=['wind','show'].includes(v.step);
    const stage=playing?window.theatreShow(data,hot):'';
    const inlays=playing?TicketMarks.inlay(data.memories):'';
    const cabinet=outer?window.theatreCase(data,hot):window.theatreMovement(data,hot);
    const optics=v.step==='focus'?TheatreOptics.draw(v,hot):'';
    return '<svg viewBox="0 0 800 608" xmlns="http://www.w3.org/2000/svg" aria-label="Starling, a mechanical ferry theatre">'+defs+toolsArt(1)+stage+'<g id="theatre-object">'+cabinet+inlays+'</g>'+optics+'</svg>';
  }
  function draw(focus){
    const d=guide();
    document.body.dataset.time='night';document.body.dataset.phase=v.step;
    document.body.classList.toggle('still',!v.running&&['trial','show'].includes(v.step));
    $('day').innerHTML='<span aria-hidden="true">☾</span> 8:10 PM<em></em><b>After hours</b>';
    $('serial').textContent='Nº 044';$('item').textContent='Ferry theatre';
    $('letter').innerHTML=v.answered?windowNote:
      v.kept?'For the window. Please leave the lamp on for the last crossing.<span>— Minnow</span>':'She stops halfway across. Could you get her home? There’s a note inside.<span>— Minnow</span>';
    $('sketch').innerHTML=StarlingPaper.sketch();
    $('stamp').textContent=v.kept?'For the shop':v.step==='show'?'Restored':'After hours';
    $('stamp').classList.toggle('done',v.step==='show');
    $('work').innerHTML=artwork();tray();
    directions(d);
    if(focus&&keyboard){
      const target=find(focus)||find(d[3])||$('hint');
      target.focus({preventScroll:true});
    }
  }
  function directions(d){
    $('action').textContent=d[0];$('detail').textContent=d[1];
    document.querySelector('.guide-icon').innerHTML=icon(d[2]);
    $('hint').innerHTML=v.step==='show'?(v.aboard?'On board':v.discoveries===7?'Ticket':v.kept?'Letter':'Read note'):icon('bulb')+'Hint';
    $('hint').classList.toggle('primary',v.step==='show');
  }
  function shell(){
    document.body.classList.toggle('after-hours',v.active);
    $('night').textContent=v.active?'← Day bench':v.kept?'☾  Starling':'☾  After hours';
    $('night').title=v.active?'Return to the daytime repair':'Open the after-hours ferry theatre commission';
    $('night').setAttribute('aria-pressed',String(v.active));
  }
  function open(){
    $('dialog').close();stopTape(tapeTime());audio?.enable(false);hideTip();
    v.active=true;saveTheatre();shell();draw('catch0');
    if(on){setSound(true);sound(['trial','show'].includes(v.step)?v.step:'doors')}
  }
  function leave(){
    $('dialog').close();hideTip();window.theatreAudio?.enable(false);
    v.active=false;saveTheatre();shell();document.body.classList.remove('still');
    document.querySelector('.tray-label').innerHTML='<i></i>Parts tray<i></i>';
    if(on)setSound(true);
    render();if(keyboard)$('night').focus();
    if(s.phase==='end')journal();
  }
  function hint(){
    hideTip();
    if(v.step==='show')return v.aboard?bridge():letter();
    const d=guide();say(d[4]);sound('hint');
    find(d[3])?.classList.add('lit');
  }
  function parts(){
    modal('Spare drawer','A choice of light','<p><b>Brass</b> gives the ferry a slow, steady crossing. Its neighbor turns against it. <b>Blue steel</b> runs faster and carries the next cam in the same direction.</p><p><b>Amber</b> holds the last orange of the sun. <b>Sea glass</b> lets you see the northern lights.</p><p>Try any combination. You can refit the mechanism during the trial or after the performance.</p>');
  }
  function bridge(){
    if(!v.aboard)return;
    const line=v.answered?'Every time you sound the whistle, the shop winks back.':
      'Minnow gives you a solemn nod. It’s your part. Pull the red handle.';
    modal('Starling · Wheelhouse','Your turn at the horn',
      Wheelhouse.art(view())+'<p class="memory" id="whisper" role="status">'+line+'</p>',
      '<button id="soundWhistle">Pull the whistle</button><button class="alt" id="whSound">'+(on?'Mute':'Sound on')+'</button><button data-dismiss class="alt">Back to the theatre</button>');
    $('dialog').classList.add('wide');
    $('whSound').onclick=()=>{
      setSound(!on);
      $('whSound').textContent=on?'Mute':'Sound on';
      if(on)sound('hint');
    };
    Wheelhouse.connect(()=>{
      if(!state.adjust(v,'signal'))return;
      saveTheatre();sound('signal');
      $('whisper').textContent='Your shop flashes back, twice. For once you get to see it from the water.';
      $('letter').innerHTML=windowNote;
      directions(guide());
    });
  }
  function letter(){
    sound('letter');
    const revealed=v.discoveries===7;
    const action=v.aboard?'wind':revealed?'board':v.kept?'explore':'keep';
    const labels={wind:'Watch again',board:'Take your seat',explore:'Find the glints',keep:'Keep it in the window'};
    modal('Inside the envelope · For the repairer',v.aboard?'Home by water':revealed?'One seat left':'The green apron',
      StarlingPaper.note(view()),'<button id="keepStarling">'+labels[action]+'</button><button class="alt" id="dayReturn">Day bench</button>');
    $('dialog').classList.add('wide');
    $('keepStarling').onclick=()=>{
      $('dialog').close();
      if(action==='explore'){
        const next=find(guide()[3]);
        next?.classList.add('lit');if(keyboard)next?.focus({preventScroll:true});
      }else act(action);
    };
    $('dayReturn').onclick=leave;
  }
  function refit(){
    modal('Parts drawer','Refit the theatre?','<p>Try another crossing. You’ll keep the discoveries in your notebook and choose a new wheel and lens. Your daytime repairs are safe.</p>','<button data-dismiss class="alt">Cancel</button><button id="changeParts">Change parts</button>');
    $('changeParts').onclick=()=>{
      window.theatreAudio?.stop();$('dialog').close();
      v={...state.fresh(),active:true,step:'drive',catches:[true,true],inspected:v.inspected,history:v.history,visits:v.visits,discoveries:v.discoveries,passes:v.passes};
      saveTheatre();draw('choose0');sound('doors');
    };
  }
  function slip(){
    if(v.step==='show')return letter();
    sound('letter');
    modal('Folded paper · 01','Back of a ferry ticket',StarlingPaper.slip(v));
  }
  function act(id,delta=1,from=0){
    hideTip();
    if(id==='inlay'){
      sound('scene',0);
      const what=TicketMarks.marked(memories()).join(' · ');
      modal('Salvaged brass','The little shapes','<div class="punch-strip">'+[0,1,2].filter(j=>memories()&(1<<j)).map(j=>TicketMarks.impression(j)).join('')+'</div><p class="memory">“You left these on the counter. They were too good to sweep up.”</p><p>'+what+'</p>');
      return;
    }
    if(id==='slip')return slip();
    if(id==='bridge')return bridge();
    if(id==='parts')return parts();
    if(id==='plan')return help();
    if(id==='refit')return refit();
    const before=v.step,i=Number(id.slice(-1))||0,signal=state.adjust(v,id,delta);
    if(!signal){
      if(id==='fitDrive'||id==='fitLens'){say('Choose a replacement from the parts tray first.');sound('error')}
      if(before==='focus'&&id.startsWith('focus')){say(guide()[4]);sound('error')}
      return;
    }
    saveTheatre();
    if(signal==='focus'&&v.step==='focus'){
      TheatreOptics.update(v);
      sound('cam',/Up|Down/.test(id)?1:0);
      if(keyboard)find(id)?.focus({preventScroll:true});
      return;
    }
    if(signal==='scene'){
      const art=find(id);
      art?.classList.add('seen');
      art?.setAttribute('aria-pressed','true');
      sound('scene',i);
      say(StarlingPaper.detail(view(),i));
      const d=guide();
      directions(d);tray();
      if(keyboard)find(d[3])?.focus({preventScroll:true});
      return;
    }
    if(id==='run'){
      document.body.classList.toggle('still',!v.running);
      if(!window.theatreAudio?.hold(!v.running)&&v.running)sound(v.step);
      tray();
      if(keyboard)find('run').focus({preventScroll:true});
      return;
    }
    if(id.startsWith('inspect'))say(note[i]);
    if(id.startsWith('choose'))say(v.step==='drive'?['Brass · a slow crossing. Neighboring wheels turn opposite ways.','Steel · a brisk crossing. Neighboring wheels turn together.'][i]:['Amber · hold the town in the last light of day.','Sea glass · let the northern lights in.'][i]);
    if(signal==='focus'&&v.step==='sync')say('One sharp beam. Each of the first two cams turns its neighbor.');
    if(id==='keep')say('You clear a space in the window beside the clock.');
    if(id==='board')say('The little green apron has moved. You’re beside the skipper.');
    if(v.step==='show'&&before==='wind')say('One little shop looks familiar. Look closer.');
    const k=signal==='focus'?(v.step==='sync'?'fitLens':'cam'):
      (id==='board'||id==='wind'&&v.step==='show')?'show':v.step==='trial'?'trial':id.replace(/\d$/,'');
    sound(k==='choose'?'pickup':k,i);
    const old=(id==='doors'||id==='seal'||signal==='focus'||signal==='inspect')?$('work').firstElementChild:null;
    draw(id.startsWith('cam')&&v.cams[i]!==0?id:guide()[3]);
    TheatreMotion.finish(id,old,v.drive,delta,from);
    if(id==='inspect2')slip();
  }
  function help(){
    modal('After hours · Bench notes','Starling','<p>Turn both catches and unfold the cabinet. Inspect the broken parts. Drag replacements from the tray, or select each part and then its socket.</p><p>Match the two towers by dragging the glass or using the arrows. Set all three cam pointers upright from left to right. Each of the first two cams turns its neighbor.</p><p>Close the panel and wind the key. Look for three glints in the harbor, then open the envelope. After boarding, visit the wheelhouse and try the red handle.</p><p><b>Tab</b> finds parts. <b>Space</b> or <b>Enter</b> operates them. <b>↑ ↓</b> turn a cam. <b>H</b> selects the guide button. <b>S</b> switches sound. <b>Day bench</b> returns to your repair.</p>');
  }
  function menu(){
    const list=v.history.map(n=>{
      const pass=v.passes[n],drive=n>>1,lens=n%2;
      const title=['The long sunset','The green crossing','Last boat at dusk','The northern express'][n];
      const card=pass?StarlingPaper.ticket({pass,drive,lens,aboard:true}):'';
      const play=v.step==='show'?'<button class="alt" data-performance="'+n+'">Play this crossing</button>':'';
      return '<details class="performance"><summary class="receipt">'+title+
        '<small>'+(pass?.answered?'ANSWERED':pass?'ABOARD':'PLAYED')+'</small></summary>'+
        '<p>'+gears[drive]+' wheel · '+lenses[lens]+' lens</p>'+card+play+'</details>';
    }).join('');
    const found=['The shop window','The empty chair','The paper swallow'].filter((_,i)=>v.discoveries&(1<<i));
    const notes=found.length?'<p class="postscript">Seen from the landing · '+found.join(' · ')+'</p>':'';
    const intro=v.history.length?'<p>'+v.history.length+' of 4 crossings recorded. '+(v.step==='show'?'Open a page to play it again.':'Finish winding before replaying another crossing.')+'</p>':'';
    modal('Ticket 044 · After hours','Shop notebook',intro+list+notes+'<p>'+(stored?'Both workbenches save independently.':'Storage is unavailable here. Keep this page open to continue.')+'</p>','<button id="nightLeave">Day bench</button><button id="restartNight" class="alt">Restart theatre</button><button data-dismiss class="alt">Resume</button>');
    $('dialog').querySelectorAll('[data-performance]').forEach(button=>{
      button.onclick=()=>{
        if(!state.recall(v,+button.dataset.performance))return;
        $('dialog').close();saveTheatre();draw(guide()[3]);sound('show');
      };
    });
    $('nightLeave').onclick=leave;
    $('restartNight').onclick=()=>{
      modal('Ticket 044','Restart the theatre?','<p>This clears only the theatre and its recorded performances. Your daytime work is safe.</p>','<button data-dismiss class="alt">Cancel</button><button class="danger" id="startNightOver">Restart</button>');
      $('startNightOver').onclick=()=>{
        window.theatreAudio?.stop();v=state.fresh();open();
      };
    };
  }
  function audioChanged(){
    if(on)sound(['trial','show'].includes(v.step)?v.step:'cam');
  }
  function init(){
    $('night').onclick=()=>v.active?leave():open();
    shell();
    TheatreOptics.connect({state:()=>v.active?v:null,act});
    window.connectTheatreTouch?.({state:()=>v.active?v:null,act,notice:say});
    if(v.active)open();
  }
  return {get active(){return v.active},open,leave,init,act,hint,menu,help,audioChanged};
})();
