/* A retrospective light-cone experiment. Both ends of the recorded interval
   have to be in the observer's archive, even in the actual-events view. */
(function(root){
  'use strict';
  function ready(s,now) {return s.end+s.delay<=now;}
  function opportunity(s){return s.end-s.start-2*s.delay;}
  function create(a,p){
    const {$,action:btn,fmt}=a;
    let target, current, other;
    function open(){
      target=a.system();
      if(!ready(target,a.view.now))return;
      const s=target, duration=s.end-s.start;
      const archive=a.model.stars.filter(x=>ready(x,a.view.now));
      const possible=archive.filter(x=>opportunity(x)>0);
      other=archive.filter(x=>(opportunity(s)>0)!==(opportunity(x)>0))
        .sort((x,y)=>Math.abs(opportunity(x))-Math.abs(opportunity(y)))[0];
      p.modal('reply-window',icon('route')+' '+s.name+'  /  Light cone','Could we have answered?',`
        <p class="intro">${s.name} broadcast for ${fmt(duration)} years. Our first chance to reply came ${fmt(s.delay)} years after it went on air. Would anyone still have been listening?</p>
        <div class="reply-plate">
          <div class="row-between"><span class="kicker amber">${s.name}</span><small>Original radio era</small></div>
          <div id="reply-figure"></div>
          <div class="row-between"><span class="kicker accent">Observer</span><small>Received radio era</small></div>
          <div class="reply-input row-between"><label for="reply-wait">Wait before sending</label><output id="wait-label" class="mono"></output></div>
          <input type="range" min="0" max="${duration-1}" step="1" value="0" id="reply-wait">
          <div class="row-between">${btn('reply-at','First light','text-button',0)}
            ${opportunity(s)>0?btn('reply-at','Last opening','text-button',opportunity(s)-1):''}
            ${btn('reply-at','Final pulse','text-button',duration-1)}</div>
        </div>
        <section class="reply-conclusion" aria-live="polite">
          <div id="reply-result"></div>
          <p class="fine" id="reply-date"></p>
        </section>
        <p class="fine">${possible.length} of ${archive.length} fully received radio eras left enough time to answer. This experiment assumes a listener was present only while broadcasting. It cannot change the archive.</p>
        ${p.foot(btn('history','Back to timeline','secondary')+(other?btn('compare-reply','Contrast '+other.name+' '+icon('arrow'),'primary'):btn('return-map','Visit send date','primary')))}`);
      $('reply-wait').oninput=draw;
      draw();
    }
    function draw(){
      const s=target,wait=Number($('reply-wait').value);
      const duration=s.end-s.start, d=s.delay;
      const t=wait+d, slack=opportunity(s)-wait;
      current=s.start+t;
      const x=dt=>(12+456*dt/(duration+2*d)).toFixed(2);
      const c=slack>0?'#99efd9':'#ff9b83';
      const sourceEnd=x(duration), reach=x(t+d), send=x(t);
      const delayed=x(d),final=x(duration+d);
      $('wait-label').textContent=fmt(wait)+' yr';
      $('reply-wait').setAttribute('aria-valuetext',fmt(wait)+' years after first reception');
      $('reply-figure').innerHTML=`<svg viewBox="0 0 480 125" role="img" aria-label="First light reaches the observer, then a reply travels back to ${s.name}.">
        <defs><pattern id="time-grid" width="38" height="23" patternUnits="userSpaceOnUse"><path d="M38 0H0V23" fill="none" stroke="#90cbe522"/></pattern></defs>
        <rect x="12" y="12" width="456" height="101" fill="url(#time-grid)"/>
        <path d="M12 12H${sourceEnd}L${final} 113H${delayed}Z" fill="#b3eeed0d"/>
        <path d="M12 12  ${delayed} 113 M${sourceEnd} 12 ${final} 113" stroke="#b3d5eb85" stroke-dasharray="4 4"/>
        <path d="M12 12H${sourceEnd}" stroke="#ffcb80" stroke-linecap="round" stroke-width="5"/>
        <path d="M${delayed} 113H${final}" stroke="#90eed9" stroke-linecap="round" stroke-width="5"/>
        <path d="M${send} 113L${reach} 12" stroke="${c}" stroke-width="2.3"/>
        <circle cx="${send}" cy="113" r="5" fill="#fff"/><circle cx="${reach}" cy="12" r="6" stroke="${c}" stroke-width="2.3" fill="#061321"/>
      </svg>`;
      const verdict=slack>0?'Inside the window by '+fmt(slack)+' years.':slack===0?'Too late. Their carrier ends in the year of arrival.':
        'Too late by '+fmt(-slack)+' years.';
      $('reply-result').textContent=verdict;
      $('reply-result').style.color=c;
      $('reply-date').textContent='Sent in year '+fmt(current)+'. Reaches '+s.name+' in '+fmt(current+d)+'. Their carrier ends in '+fmt(s.end)+'.';
    }
    return {
      'reply-window':open,
      'reply-at':value=>{$('reply-wait').value=value;draw();},
      'compare-reply':()=>{if(other){a.select(other.id,true);open();}},
      'return-map':()=>{p.close();a.go(current,true,true);}
    };
  }
  root.ReplyWindow={ready,create};
})(globalThis);
