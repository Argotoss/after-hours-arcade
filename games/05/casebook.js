/* The investigation and receiver use only the reached survey epoch. */
(function(root){
  'use strict';
  root.createCasebook=function(a,p){
    const {U,S,$,action:btn,fmt,pad,units}=a;
    const {modal,close,foot}=p;
    const current=()=>U.CASES[a.data.caseId];
    const count=()=>a.view.read.length;
    const ic=()=>a.data.caseId;
    const metric=(label,v,total)=>`<div class="measure"><div class="row-between"><span>${label}</span><b>${v} / ${total}</b></div><div class="meter"><i style="width:${100*v/Math.max(1,total)}%"></i></div></div>`;
    let receiver;
    function catalogue(){
      const plates=Witness.plates({stars:U.landmarks},a.data.contact);
      const rows=U.CASES.map((c,id)=>{
        const run=a.data.cases[id];
        const stamp=run.solved?'Solved':run.read.length?run.read.length+' traces':'Unopened';
        return btn('open-case',`<span class="case-index">${pad(id+1)}</span><span class="list-copy"><strong>${c.title}</strong><small>${c.seed} · ${stamp}</small></span>${icon(run.solved?'check':'right')}`,'list-row',id);
      }).join('');
      modal('case-list','Casebook','Choose an investigation',`
        <p class="intro">Each investigation uses a different set of hidden conditions. You can switch at any time. Each case keeps its own clock and notes.</p>
        <div class="list">${rows}
          ${btn('lacuna',`<span class="case-index">${icon('wave')}</span><span class="list-copy"><strong>The missing pulse</strong><small>Special investigation · ${a.data.lacuna?'Solved':'Echo puzzle'}</small></span>${icon(a.data.lacuna?'check':'right')}`,'list-row')}
          ${plates.length?btn('contact',`<span class="case-index">${icon('true')}</span><span class="list-copy"><strong>The wrong sky</strong><small>Contact · ${plates.filter(p=>p.solved).length} of ${plates.length} plates read</small></span>${icon('right')}`,'list-row','witness'):''}
        </div>
        ${foot(btn('close','Back to galaxy','secondary'))}`);
    }
    function openCase(id) {
      a.data.mode='case';a.data.caseId=Number(id);a.load(a.data,true);close();
      a.toast('Investigation '+pad(ic()+1)+' · '+current().title);
    }
    function casebook(){
      if(!a.isCase()){catalogue();return;}
      const read=a.view.read;
      const n=count(), solved=a.view.solved;
      const rows=a.model.stars.slice(0,5).map((s,id)=>{
        const known=read.includes(id), visible=a.traces.includes(id);
        const title=known?S.traces[ic()][id][0]:visible?'Encoded trace':'Return to the survey date';
        return btn(known?'record':'locate',`
          <span class="site-icon ${known?'accent':'amber'}">${icon(known?'check':'trace')}</span>
          <span class="list-copy"><strong>${s.name}</strong><small>${title}</small></span><span class="row-hint">${known?'Read':'Locate'}</span>${icon('right')}`,'list-row',id);
      }).join('');
      const next=solved?btn('solved','Read conclusion '+icon('arrow'),'primary'):n>=3?
        btn('deduct','Make a deduction '+icon('arrow'),'primary'):btn('locate-next',icon('target')+' Locate next trace','primary');
      modal('casebook','Investigation '+pad(ic()+1)+'  /  Casebook',current().title,`
        <p class="intro">${solved?'You identified the filter. The remaining sites are still open for study.':
          'Why is the galaxy quiet? Decode any three gold traces, then use the survey to identify the strongest bottleneck.'}</p>
        <div class="row-between section-heading"><span class="kicker">Field notes</span><span class="mono accent">${solved?'Solved':n>=3?'Deduction ready':n+' of 3 decoded'}</span></div>
        <div class="list compact">${rows}</div>
        <div class="subnav">${btn('case-list',icon('book')+' All cases','text-button')}${btn('stats',icon('bars')+' Survey statistics','text-button')}</div>
        ${foot(next)}`);
    }
    function locate(id){
      close();
      if(!a.traces.includes(id)){
        a.go(U.EPOCH,true);
        a.toast('Returned to 8.420 Gyr to receive this trace.');
      }
      a.select(id,true);
    }
    function record(id,fresh=false){
      if(!a.isCase()||!a.view.read.includes(id)){casebook();return;}
      const s=a.model.stars[id], tr=S.traces[ic()][id];
      const radio=s.start<=s.trace;
      const species=radio?s.civ:'Planetary spectrum';
      let detail;
      if(!radio)detail='4.6 billion years of biological activity. No radio epoch in this record.';
      else if(s.reason==='veil')detail=fmt(s.end-s.heard.at)+' years from first reception to cutoff. The incoming voice came from '+a.model.stars[s.heard.other].name+'.';
      else if(s.reason==='disaster')detail='The carrier and industrial heat disappear together after '+units(s.end-s.start)+' on air.';
      else detail=fmt(s.end-s.start)+' years on air. Neither a destructive event nor a foreign carrier preceded the shutdown.';
      const n=count(), next=n>=3?
        btn(a.view.solved?'solved':'deduct',(a.view.solved?'Read conclusion':'Make a deduction')+' '+icon('arrow'),'primary'):
        btn('locate-next','Next trace '+icon('arrow'),'primary');
      modal('record',s.name+'  /  '+(fresh?'Trace decoded':'Field note'),tr[0],`
        <div class="artifact">
          <div class="kicker">${icon('wave')} ${species}</div>
          ${sitePlate(s.id)}
          <blockquote>${tr[2]}</blockquote>
          <div class="mono dim">Received in year ${fmt(s.trace)} · ${fmt(s.delay)} ly</div>
        </div>
        <div class="section-heading kicker accent">Reading the evidence</div>
        <p>${tr[3]} ${detail}</p>
        <div class="row-between linked"><span class="muted">${n} of 5 sites recorded</span>${btn('site-history',icon('history')+' Timeline','text-button',id)}</div>
        ${foot(btn('casebook',icon('book')+' Casebook','secondary')+next)}`);
    }
    function evidence(v) {
      return `<div class="measurements">
        ${metric('Old biospheres that reached radio',v.evolved,v.mature)}
        ${metric('Final pulses with a heat spike',v.disaster,v.ended)}
        ${metric('Networks replaced on schedule',v.window,v.ended)}
        ${metric('Shutoffs wired to a first reception',v.veil,v.ended)}
      </div>`;
    }
    function deduction(){
      if(!a.isCase()||count()<3){casebook();return;}
      if(a.view.solved){solved();return;}
      const v=a.baseline;
      const options=Object.entries(S.answers).map(([key,o])=>`
        <label class="theory"><input type="radio" name="theory" value="${key}"><span><strong>${o.name}</strong><small>${o.summary}</small></span></label>`).join('');
      modal('deduct','Investigation '+pad(ic()+1)+'  /  Deduction','What keeps the sky quiet?',`
        <p class="intro">Use the received census at 8.420 Gyr. If fewer than one in five old biospheres reached radio, choose rare intelligence. Otherwise, find the most common reason a carrier ended.</p>
        ${evidence(v)}
        <fieldset class="theories"><legend class="sr-only">Your hypothesis</legend>${options}</fieldset>
        <div class="response" id="feedback" role="status" hidden></div>
        ${foot(btn('casebook','Review notes','secondary')+btn('submit-theory','Test deduction '+icon('arrow'),'primary','','id="submit-theory" disabled'))}`,'wide');
      document.querySelectorAll('input[name=theory]').forEach(x=>x.onchange=()=>{
        $('submit-theory').disabled=false;$('feedback').hidden=true;
      });
    }
    const experiments={
      rare:['All living worlds reach technology',{emergence:100}],
      disaster:['Remove the catastrophe risk',{hazard:0}],
      window:['Extend radio lifetime to 800 Myr',{window:800}],
      veil:['All listeners agree to reply',{trust:100}]
    };
    function experiment(guess) {
      const [label,params]=experiments[guess];
      const other={seed:current().seed,params:{...current().params,...params}};
      const run=U.build(other.seed,other.params);
      const old=U.airtime(a.model,U.EPOCH),next=U.airtime(run,U.EPOCH);
      const miss=model=>a.escape(Listening.radioWatch(model,U.EPOCH).miss);
      const scale=Math.max(old,next,1);
      const duration=t=>t>=U.GY?(t/U.GY).toFixed(2)+' Gyr':(t/U.MY).toFixed(2)+' Myr';
      const ratio=next/Math.max(1,old);
      const result=Math.abs(ratio-1)<.005?'No change at this precision':ratio.toFixed(ratio>=10?1:2)+'× the original airtime';
      const chart=`<section class="experiment">
        <div class="kicker accent">${icon('sliders')} Change one condition</div><strong>${label}</strong>
        <div class="counter-row"><span>Original</span><div class="meter"><i style="width:${100*old/scale}%"></i></div><b>${duration(old)}</b></div>
        <div class="counter-row"><span>Altered</span><div class="meter"><i style="width:${100*next/scale}%"></i></div><b>${duration(next)}</b></div>
        <p class="fine">${result}. Airtime adds up all years of radio received from each world by 8.420 Gyr, including overlapping broadcasts.</p>
        <p class="fine">Chance of hearing nothing in a 100-year watch during the preceding billion years · ${miss(a.model)} original → ${miss(run)} altered.</p></section>`;
      return {chart,other};
    }
    function submit(){
      const guess=document.querySelector('input[name=theory]:checked')?.value;
      if(!guess||count()<3)return;
      const v=a.baseline;
      if(guess===a.solution()){
        a.view.solved=true;a.render();a.save(true);a.cue('solve');solved(true);
      } else {
        const critical=v.evolved/v.mature<.2;
        const feedback=critical||guess==='rare'?
          `${v.evolved} of ${v.mature} old biospheres reached radio. That’s ${Math.round(v.evolved/v.mature*100)}%, ${critical?'below':'at or above'} the 20% threshold.${critical?' The bottleneck comes before a carrier exists.':' Look at the causes of the lost carriers.'}`:
          `That accounts for ${v[guess]} of ${v.ended} ended transmissions. Another cause accounts for ${Math.max(v.disaster,v.veil,v.window)}. Which observation distinguishes them?`;
        $('feedback').innerHTML=feedback+experiment(guess).chart;$('feedback').hidden=false;
        $('feedback').scrollIntoView({block:'nearest'});
      }
    }
    function solved(fresh=false){
      const sol=a.solution(), v=a.baseline, c=current(), ans=S.answers[sol];
      const proof=sol==='rare'?`Only ${v.evolved} of ${v.mature} old biospheres reached radio.`:
        `${v[sol]} of ${v.ended} ended broadcasts fit this explanation. ${v.evolved} of ${v.mature} old biospheres reached radio.`;
      const id=U.CASES.findIndex((c,id)=>!a.data.cases[id].solved);
      modal('solved',icon('check')+' Investigation '+pad(ic()+1)+' solved',ans.name,`
        <div class="artifact conclusion"><blockquote>${ans.end}</blockquote></div>
        <p>${proof}</p>
        ${experiment(sol).chart}
        <div class="section-heading kicker accent">Conditions revealed · ${c.seed}</div>
        <p class="muted">${c.params.emergence}% emergence · ${c.params.hazard}% hazard per 100 Myr · ${units(c.params.window*U.MY)} radio window · travel at ${c.params.travel}% of light speed · ${c.params.trust}% cooperation.</p>
        <p class="fine">${fresh?'Conclusion filed. ':''}${a.data.cases.filter(r=>r.solved).length} of 4 cases solved. These are fictional conditions, not estimates of our universe.</p>
        ${Contact.afterCase(a,sol)}
        ${foot(btn('fork-case',icon('sliders')+' Test in sandbox','secondary')+(id>=0?btn('open-case','Next case '+icon('arrow'),'primary',id):btn('case-list','All cases '+icon('arrow'),'primary')))}`);
    }
    function decode(){
      const s=a.system();
      if(!a.isCase()||!a.traces.includes(s.id)){
        a.toast(a.isCase()?'Select a gold trace, or open the casebook to locate one.':'Trace decoding is available in investigations.');return;
      }
      if(a.view.read.includes(s.id)){record(s.id);return;}
      const kind=(s.id+ic())%3, rng=U.random(s.texture+'/carrier');
      let target=12+Math.floor(rng()*77);
      if(Math.abs(target-50)<17)target=target<50?27:74;
      receiver={id:s.id,kind,target,offset:rng()*8,locked:false};
      const mode=['Phase','Pulse spacing','Pitch'][kind];
      modal('decode','Signal receiver  /  '+s.name,'Decode the trace',`
        <p class="intro">Adjust the ${mode.toLowerCase()} until the gold signal matches the dotted reference. The receiver locks at 98% or better.</p>
        <div class="scope">
          <div class="row-between"><span class="kicker amber">${icon('wave')} ${s.name}</span><span class="mono" id="match"></span></div>
          <canvas id="scope" role="img" aria-label="Trace alignment"></canvas>
          <div class="row-between"><span class="keyline amber">Signal</span><span class="keyline accent">Reference</span></div>
        </div>
        <div class="row-between tune-status"><label for="tune">${mode}</label><span id="direction" aria-live="polite"></span></div>
        <div class="tuner">
          ${btn('nudge',icon('minus'),'icon-button',-1,'aria-label="Decrease '+mode.toLowerCase()+'"')}
          <input type="range" min="0" max="100" step="1" value="50" id="tune">
          ${btn('nudge',icon('plus'),'icon-button',1,'aria-label="Increase '+mode.toLowerCase()+'"')}
        </div>
        ${foot(btn('assist','Auto-align','text-button')+btn('read-trace',icon('lock')+' Read trace','primary','','id="read-trace" disabled'))}`);
      $('tune').addEventListener('input',()=>tune(true));
      $('tune').focus({preventScroll:true});tune(false);
    }
    function tune(sound){
      const {kind,target,offset}=receiver, value=Number($('tune').value);
      const delta=value-target, score=100-Math.abs(delta), locked=score>=98;
      if(sound)a.cue(locked&&!receiver.locked?'lock':'tune',score/100);
      receiver.locked=locked;
      const direction=locked?'Signal locked':delta>0?'Shift left':'Shift right';
      $('direction').textContent=direction;
      $('match').textContent=score+'% match';
      $('tune').setAttribute('aria-valuetext',score+'% match. '+direction);
      $('read-trace').disabled=!locked;
      $('read-trace').innerHTML=icon(locked?'book':'lock')+' Read trace';
      $('scope').parentElement.classList.toggle('locked',locked);
      $('scope').setAttribute('aria-label',score+'% match. '+direction);
      const c=$('scope'), g=c.getContext('2d'), w=c.clientWidth,h=c.clientHeight;
      const ratio=Math.min(2,window.devicePixelRatio||1);
      c.width=w*ratio;c.height=h*ratio;g.scale(ratio,ratio);
      function wave(t,k){
        if(kind===0)t+=k*.0035;
        if(kind===1)t=(t-.5)*(1+k*.007)+.5;
        const freq=kind===2?1+k*.007:1;
        const amp=.19+.6*Math.sin(9*t+offset)**4+.25*Math.sin(t*23+offset)**2;
        return (.77*Math.sin(t*55*freq+offset)+.22*Math.cos(t*103*freq))*amp;
      }
      for(const ref of [false,true]) {
        g.strokeStyle=ref?'#94f3db':'#ffc87d';g.lineWidth=ref?2.15:1.75;
        g.setLineDash(ref?[3.5,4]:[]);
        g.beginPath();
        for(let x=0;x<=w;x++){
          const y=h*.5+wave(x/w,ref?0:delta)*h*.43;
          if(x===0)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.stroke();
      }
    }
    function read(){
      if(!receiver?.locked||receiver.id!==a.view.selected||!a.traces.includes(receiver.id))return;
      const id=receiver.id;
      if(!a.view.read.includes(id))a.view.read.push(id);
      receiver=null;
      a.cue('read');a.save(true);a.render();record(id,true);
    }
    const handlers={
      casebook,'case-list':catalogue,lacuna:()=>{
        const c=U.CASES[0];
        root.Lacuna.open({model:U.build(c.seed,c.params),solved:a.data.lacuna,
          solve(){a.data.lacuna=true;a.save(true);a.cue('solve');},modal,back:catalogue,close});
      },'open-case':openCase,record:v=>record(Number(v)),decode,
      'locate-next':()=>{close();a.revealNext();},locate:v=>locate(Number(v)),
      'site-history':v=>{a.select(Number(v));p.open('history');},
      deduct:deduction,solved:()=>solved(),'submit-theory':submit,
      nudge:v=>{$('tune').value=Number($('tune').value)+Number(v);tune(true);},
      assist:()=>{$('tune').value=receiver.target;tune(true);$('read-trace').focus();},
      'read-trace':read,
      'fork-case':()=>{if(a.view.solved)p.fork(current(),experiment(a.solution()).other);}
    };
    return {handlers,redraw(){if($('tune'))tune(false);},enter:read};
  };
})(globalThis);
