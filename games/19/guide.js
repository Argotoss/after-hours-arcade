(() => {
  'use strict';
  const rooms={
    A:['01','Echo Court'],B:['02','Little House'],C:['03','The Nave'],D:['04','The Ascent'],E:['05','The Cabinet'],F:['06','Inner Court'],G:['01½','The Interval'],H:['01a','Silver Loggia'],I:['01b','The Reflection']
  };
  function goal(s) {
    if(IP.silver.isHere(s))return IP.silver.goal(s);
    switch(s.room) {
      case 'A':
        if(s.silver)return 'Enter the Silver Loggia.';
        if(s.ended)return s.unfold?'The house fits inside itself.':'A familiar stranger.';
        if(!IP.game.canFold(s))return 'Follow your double.';
        if(!s.unfold)return 'Unfold the court on the plan.';
        return s.detour?'Take the longer way.':'Find the little house.';
      case 'B':return 'Step inside the little house.';
      case 'C':return 'Look up. Then cross the nave.';
      case 'D':return s.risen?'Find the door to the model.':s.y<-.2?'Descend one full turn.':'Climb one full turn.';
      case 'E':return !s.studied?'Approach the model.':IP.atelier.aligned(s)?'Enter the 1 ∶ 8 doorway.':s.model===1?'The sun has its own mark.':'Align the marks on the plan.';
      case 'F':return 'Look up. Walk home.';
      case 'G':return s.notes.includes('G')?'Carry the triangle to the house.':'Look back from the far inlay.';
    }
  }
  function hint(s) {
    if(IP.silver.isHere(s))return IP.silver.hint(s);
    switch(s.room) {
      case 'A':return s.silver?'The front frame leads to a mirror you can cross. Walk toward the painted 01.':!IP.game.canFold(s)?'Walk straight ahead through the red frame. Try stepping sideways as you watch the visitor.':!s.unfold?'Open the plan and connect the red doorway to Little House. Then walk through the door in front of you.':s.ended?'You can keep walking. Use the plan here to tie the first two doors together again, or take the longer route.':'The door marked by the brass rails leads on. Walk past the painted 01.';
      case 'B':return 'The house stands in the middle of the terrace. Walk into its small red doorway. You can also circle it to inspect the back.';
      case 'C':return 'Follow the central stone walk all the way to the red door at the far end. The stairs overhead are easier to see if you look back.';
      case 'D':return s.risen?'At the landing with two doors, walk into the one with the black round table beyond it. Recenter to face it directly.':'Follow the red chevrons uphill and turn right after each ramp. Or walk against them, turning left at each landing. A full lap in either direction changes the doors.';
      case 'E':return !s.studied?'Get close to the round display. Look down at the little court.':IP.atelier.aligned(s)?'Stand between the table and the door you came through. Face the model, then turn right. Walk through the open red frame in that wall.':'On the plan, bring the red triangle to the bottom. Then move the sun to the brass circle at the upper right. While only the triangles match, the two side doors lead to one another.';
      case 'F':return 'You are standing on the table. The other end of the little court opens back into the first room. Look up before crossing.';
      case 'G':return 'Stand on the brass circle and look toward the other door. Walk to the triangle just before that door, turn around and compare the two outlines.';
    }
  }
  const route=()=>IP.buildInversion;
  const svg=inner=>'<svg class="sketch" aria-hidden="true" viewBox="0 0 448 164">'+inner+'</svg>';
  function observer(s,x,y) {
    return '<g transform="translate('+x+' '+y+') rotate('+(s.yaw*180/Math.PI)+')"><circle r="8" fill="#f3ead4" stroke="none"/><path d="M0 -10 L6 6 0 3 -6 6Z" fill="#a23622" stroke="none"/></g>';
  }
  function map(s) {
    if(s.room==='A') {
      const area=(x,y,n)=>'<g transform="translate('+x+' '+y+')"><path d="M-12 0h-32v74h32m24 0h32V0H12"/><path stroke-width="4" d="M-12 0h24m-24 74h24"/><text x="0" y="40" text-anchor="middle">'+n+'</text></g>';
      let path=s.unfold?(s.silver?'M94 42V23H222V40M222 124V141H350V116':s.detour?'M94 42V23H222V61M222 106V141H350V116':'M94 42V23H278V141H350V116'):'M94 42V23H24V141H94V116';
      return svg(area(94,42,'01')+area(350,42,'02')+(s.silver?'<path d="M197 40h50v84h-50Z"/><path d="M190 80h64m-64 4h64" stroke="#a23622"/><circle cx="210" cy="59" r="6"/><circle cx="234" cy="105" r="6"/>':'')+(s.detour?'<path d="M208 61h28v45h-28z"/><text x="222" y="88" text-anchor="middle">½</text>':'')+
        '<path class="accent" d="'+path+'"/><circle cx="94" cy="42" r="4" fill="#ab341e" stroke="none"/>'+observer(s,94+s.x*9,79-s.z*7));
    }
    if(s.room==='E') {
      const a=(s.model-1)*90,b=s.orbit*90;
      const link=IP.atelier.aligned(s)?'1 ∶ 8':s.model===1?'1 ∶ 1':'—';
      return svg('<circle cx="223" cy="80" r="64"/><circle cx="223" cy="80" r="58" stroke-dasharray="1 5"/><path d="M142 80H60m244 0h83M75 65v30m298-30v30"/><text x="78" y="69">WEST</text><text x="331" y="69">EAST</text><text x="343" y="100" text-anchor="middle">'+link+'</text>'+
        '<g transform="rotate('+a+' 223 80)"><path d="M215 48h-18v64h18m16 0h18V48h-18M205 48v64m36 0V48"/><path class="accent" d="M215 48h16m-16 64h16"/><path fill="#ab341e" stroke="none" d="M215 118h16l-8 15z"/></g>'+
        '<circle cx="273" cy="30" r="6" stroke="#996820" stroke-width="3"/><g transform="rotate('+b+' 223 80)"><path d="M223 80l33-33" stroke="#996820" stroke-width="2"/><circle fill="#f3ead4" cx="223" cy="80" r="7"/><circle cx="260" cy="43" r="7" stroke="#fcf1d7" fill="#ad351a"/></g>'+
        '<path fill="#a56c1a" stroke="none" d="M214 158h18l-9-13z"/>');
    }
    if(s.room==='D') {
      const k=IP.clamp(Math.floor(Math.abs(s.y)/1.8+.00001),0,4);
      return svg('<path d="M155 16h130v130H155zM193 54h54v54h-54z"/><path class="accent" d="'+(s.y<0?'M174 127h92V35h-92v92':'M174 127V35h92v92h-92')+'" pathLength="4" stroke-dasharray="'+k+' 5"/><circle cx="220" cy="81" r="9" fill="#aa391d" stroke="none"/><text x="302" y="85">'+k+' / 4</text><text x="25" y="85">'+(s.y>=0?'+':'')+s.y.toFixed(1)+' m</text>'+observer(s,220+7.5*s.x,81-7.5*s.z));
    }
    // The survey switches scale, but north and the visitor's bearing stay
    // fixed. Foreshortened walls are drawn as double lines on tracing paper.
    const border='<path d="M37 33V17H54m340 0h17v16M37 131v16h17m340 0h17v-16" opacity=".55"/>';
    const compass='<path d="M85 44v54m-6-40 6-14 6 14"/><text x="85" y="34" text-anchor="middle">N</text>';
    let trace,marker;
    if(s.room==='B') {
      trace='<path d="M213 150H160V14H288V150H235M205 70V38H243V70H233M205 70H215M208 65V41H240V65"/><path class="accent" d="M213 150h22m-19-80h16"/><circle cx="224" cy="109" r="10"/><path d="M224 97v24m-12-12h24M243 43h38M243 66h38" stroke-width=".75"/><text x="303" y="57">4 m</text>';
      marker=observer(s,224+s.x*8,94-s.z*8);
    } else if(s.room==='C'){
      const piers=[26,54,82,110,138].map(y=>'<path d="M167 '+y+'h18m78 0h18" stroke-width="8"/>').join('');
      trace='<path d="M211 16V148M237 16V148M167 16v132m114-132v132"/>'+piers+'<path class="accent" d="M217 16h14m-12 132h10"/><circle cx="226" cy="96" r="9" stroke-dasharray="3 2"/><text x="310" y="85">30 m</text>';
      marker=observer(s,224+s.x*4.4,82-s.z*4.4);
    } else if(s.room==='G'){
      trace='<path d="M208 15v134m32 0V15"/><path d="M214 15h20m-20 134h20" class="accent"/><circle cx="224" cy="82" r="31"/><path d="M224 51 185 106H263Z" stroke="#ab341e"/><text x="291" y="85">20 m</text>';
      marker=observer(s,224+s.x*6.7,82-s.z*6.7);
    } else {
      trace='<circle cx="224" cy="81" r="69"/><circle cx="224" cy="81" r="62" stroke-dasharray="2 4"/><path d="M204 85H244V129H204Z"/><path class="accent" d="M217 85h14m-14 44h14"/><text x="310" y="85">1 ∶ 8</text>';
      marker=observer(s,224+s.x*36,107-(s.z-IP.atelier.origin)*36);
    }
    return svg(border+compass+trace+marker);
  }
  function plan(s) {
    if(IP.silver.isHere(s))return IP.silver.plan(s);
    const choice=(action,text,selected)=>'<button class="choice" data-do="'+action+'" aria-pressed="'+selected+'">'+text+'<span class="status">'+(selected?'Connected':'Connect ↗')+'</span></button>';
    let body;
    if(s.room==='A'&&!IP.game.canFold(s)){
      body='<p>Follow your double to unfold the court, or take the side passage through the silver.</p>'+choice('loop','Follow the double',!s.unfold)+choice('silver','Silver Loggia · Walk into the mirror',s.silver);
    } else if(s.room==='A') {
      body='<p>Choose what lies beyond the front door.</p>'+choice('loop','Echo Court → Echo Court',!s.unfold)+choice('open','Echo Court → Little House',s.unfold&&!s.detour&&!s.silver);
      body+=choice('silver','Via the Silver Loggia',s.silver);
      if(route())body+=choice('annex','Via the Interval',s.unfold&&s.detour);
      if(s.ended)body+='<button class="choice" data-do="sky" aria-pressed="'+s.crown+'"><span>Upper court</span><span class="status">'+(s.crown?'Release ↑':'Fold into sky ↓')+'</span></button>';
    } else if(s.room==='E'&&s.studied) {
      const sub=IP.atelier.aligned(s)?'Both marks meet. The east doorway now opens onto the display.':s.model===1?'The west and east doors now form a full-size loop. Set the little sun against its brass ring.':'Match triangle to triangle and sun to ring. Each part of the display turns separately.';
      const wheels=(label,key,locked)=>'<div class="wheel"><button aria-label="Turn '+label+' left" data-do="'+key+'left">↶</button><span>'+label+(locked?' <small> · aligned</small>':'')+'</span><button aria-label="Turn '+label+' right" data-do="'+key+'right">↷</button></div>';
      body='<p>'+sub+'</p>'+wheels('Court','',s.model===1)+wheels('Sun','sun-',s.orbit===0);
    } else body='<p>'+hint(s)+'</p>';
    return map(s)+body+'<div class="actions"><button class="main" data-do="resume">Return to the gallery</button></div>';
  }
  IP.guide={rooms,goal,hint,plan};
})();
