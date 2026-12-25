/* One reference run and one editable run, sampled with the same clock and lens. */
(function(root){
  'use strict';
  root.createLab=function(a,p){
    const {U,$,action:btn,Store,units}=a;
    const {modal,foot,close}=p;
    const specs=[
      ['emergence','Emergence',100,'Living worlds that can reach radio.'],
      ['hazard','Catastrophe',99,'Risk per 100 Myr while on air.'],
      ['window','Radio lifetime',U.WINDOWS.length-1,'Typical time until radio is retired.'],
      ['travel','Travel speed',20,'Fraction of light speed. Zero grounds all arks.'],
      ['trust','Cooperation',100,'Listeners willing to send a reply.']
    ];
    const presets={
      balanced:{...U.DEFAULTS},
      open:{emergence:90,hazard:2,window:800,travel:14,trust:97},
      isolated:{emergence:90,hazard:2,window:800,travel:14,trust:2},
      flicker:{emergence:75,hazard:10,window:.012,travel:0,trust:90}
    };
    const measures=[['radio','Ever on air'],['active','On air now'],['heard','Heard a voice'],['contacts','Received reply'],['outposts','Outposts'],['disaster','Destroyed'],['window','Radio retired'],['veil','Chose silence']];
    const format=(k,v)=>k==='window'?units(v*U.MY):v+'%'+(k==='travel'?' c':'');
    const config=o=>({seed:o.seed,params:{...o.params}});
    let draft,reference,renderRequest,previewTime,previewReceived,forked=false;
    let firstModel,secondModel;
    const matches=(m,c)=>m&&m.seed===c.seed&&specs.every(([k])=>m.params[k]===c.params[k]);
    const rebuild=(m,c)=>matches(m,c)?m:U.build(c.seed,c.params);
    function open(c,changed){
      forked=!!c;
      const contactRun=forked&&a.data.mode==='contact';
      draft=config(changed||c||a.data.sandbox);
      reference=config(c||a.data.pin||a.data.sandbox);
      previewTime=a.view.now;previewReceived=a.view.received;
      if(c&&!contactRun){previewTime=U.EPOCH;previewReceived=true;}
      if(a.data.mode!=='sandbox'&&!c){previewTime=a.data.sandbox.now;previewReceived=a.data.sandbox.received;}
      const entryYear=previewTime,entryLens=previewReceived;
      const inputs=specs.map(([k,label,max,hint])=>`<div class="parameter">
        <label class="row-between" for="param-${k}">${label}<output id="out-${k}"></output></label>
        <input type="range" min="0" max="${max}" step="1" id="param-${k}" aria-describedby="hint-${k}">
        <div class="fine" id="hint-${k}">${hint}</div>
      </div>`).join('');
      modal('lab',icon('sliders')+' Sandbox','Change the odds',`
        <p class="intro">${contactRun?'A is the radio census from Contact at the same date and perspective. B begins with a much shorter radio lifetime. Your separate correspondence and archives stay in Contact. Applying B pins A as the sandbox reference.':forked?'A is the original case. B changes its bottleneck. Opening B also pins A as your sandbox reference.':'Pin a reference, then change one condition. Matching seeds keep the same worlds and random draws. Your investigations stay separate.'}</p>
        <div class="lab-grid"><section>
          <div class="lab-top">
            <label for="seed" class="input-label">Seed</label>
            <input id="seed" maxlength="18" spellcheck="false" autocomplete="off" value="${draft.seed}" aria-label="Scenario seed">
            ${btn('lab-random',icon('reset'),'icon-button','','aria-label="Generate new seed" title="Generate new seed"')}
            <select id="preset" aria-label="Scenario preset">
              <option value="">Presets</option><option value="balanced">Balanced</option><option value="open">Open sky</option>
              <option value="isolated">Closed sky</option><option value="flicker">Flickers</option>
            </select>
          </div>
          <div id="seed-error" class="fine warning" hidden>Start with a letter or digit. Use up to 18 letters, digits or dashes.</div>
          ${inputs}
          <details class="kiln-rules lab-instrument" id="lab-instrument">
            <summary>Move both clocks and adjust the receiver</summary>
            <label for="lab-year">Observation year <output id="lab-clock"></output></label>
            <input id="lab-year" type="range" min="0" max="${U.END}" value="${previewTime}" step="1">
            <div class="lab-jumps">
              <button type="button" class="text-button" id="lab-earlier">${icon('left')} Earlier</button>
              <button type="button" class="text-button" id="lab-restore-clock">Reset clock</button>
              <button type="button" class="text-button" id="lab-later">Later ${icon('right')}</button>
            </div>
            <label>Lens<select id="lab-lens"><option value="light">Received light</option><option value="actual">Actual events</option></select></label>
            <label>Look back<select id="lab-span"><option value="1000000">1 Myr</option><option value="1000000000" selected>1 Gyr</option><option value="${U.END+1}">All years</option></select></label>
            <label>Listen for<select id="lab-watch-years"><option value="1">1 year</option><option value="100" selected>100 years</option><option value="10000">10 kyr</option><option value="1000000">1 Myr</option></select></label>
            <p class="fine">Earlier and Later jump to changes in either radio census. Opening B uses this year and lens. Listening settings affect the comparison only.</p>
          </details>
        </section><section class="comparison">
          <div class="row-between"><span class="kicker accent">Comparison</span><span class="mono dim" id="lab-age">${units(previewTime)}</span></div>
          <p class="fine" id="lab-perspective">${previewReceived?'Received light':'Actual events'} · 320 systems</p>
          <div class="reference"><span id="seed-a"></span><span id="seed-b"></span></div>
          <div id="compare-values"></div>
          <div id="lab-watch" class="lab-watch"></div>
          <p id="reference-settings" class="fine"></p>
          <div class="button-pair">${btn('pin-run',icon('pin')+' Pin B as A','secondary','','id="pin-run"')+btn('use-ref','Copy A to B','secondary')}</div>
          <span id="pin-status" role="status" class="fine accent"></span>
        </section></div>
        ${foot(btn('case-list',icon('book')+' Investigations','text-button')+
          btn('apply-lab','Open galaxy B '+icon('arrow'),'primary','','id="apply-lab"'))}`,'lab-modal');
      $('seed').oninput=()=>{
        draft.seed=$('seed').value.toUpperCase();
        if($('seed').value!==draft.seed)$('seed').value=draft.seed;
        schedule();
      };
      $('preset').onchange=()=>{
        const v=presets[$('preset').value];
        if(v){draft.params={...v};populate();}
      };
      for(const [k] of specs)$('param-'+k).oninput=e=>{
        const i=Number(e.target.value);
        draft.params[k]=k==='window'?U.WINDOWS[i]:i;
        $('preset').value='';outputs();schedule();
      };
      $('lab-year').oninput=e=>{previewTime=e.target.valueAsNumber;schedule();};
      $('lab-lens').value=previewReceived?'light':'actual';
      $('lab-lens').onchange=e=>{previewReceived=e.target.value==='light';schedule();};
      $('lab-span').onchange=$('lab-watch-years').onchange=schedule;
      $('lab-earlier').onclick=()=>seek(-1);
      $('lab-later').onclick=()=>seek(1);
      $('lab-restore-clock').onclick=()=>{
        previewTime=entryYear;previewReceived=entryLens;
        $('lab-lens').value=entryLens?'light':'actual';schedule();
      };
      populate();
    }
    function edge(dir){
      let result=null;
      for(const model of [firstModel,secondModel])for(const s of model.stars){
        const offset=previewReceived?s.delay:0;
        for(const t of [s.start+offset,s.end+offset]){
          if(t>U.END||(t-previewTime)*dir<=0)continue;
          if(!result||(t-result.at)*dir<0)result={at:t,name:s.name};
        }
      }
      return result;
    }
    function seek(dir){
      if(!Store.seedOK(draft.seed)||!matches(firstModel,reference)||!matches(secondModel,draft))return;
      const event=edge(dir);if(!event)return;
      previewTime=event.at;schedule();
    }
    function displayReceiver(){
      const span=Number($('lab-span').value),length=Number($('lab-watch-years').value);
      const read=m=>Listening.radioWatch(m,previewTime,previewReceived,span,length);
      const x=read(firstModel),y=read(secondModel);
      const row=(sample,label)=>`<div><b>${label}</b>${Listening.strip(sample)}<strong>${a.escape(sample.miss)}</strong></div>`;
      $('lab-watch').innerHTML=`<span class="input-label">Chance of missing all radio</span>${row(x,'A')}${row(y,'B')}
        <p class="fine">Listen for ${units(x.duration)} within the past ${units(x.hi-x.lo)}. Color marks start years with a detection.</p>`;
      for(const [key,dir] of [['lab-earlier',-1],['lab-later',1]]){
        const event=edge(dir);
        $(key).disabled=!event;
        $(key).title=event?event.name+' · '+a.fmt(event.at):'No more changes in this direction';
      }
    }
    function outputs(){
      for(const [k] of specs){
        const text=format(k,draft.params[k]);
        $('out-'+k).textContent=text;
        $('param-'+k).setAttribute('aria-valuetext',text);
      }
    }
    function populate(){
      $('seed').value=draft.seed;
      for(const [k] of specs)$('param-'+k).value=k==='window'?U.WINDOWS.indexOf(draft.params[k]):draft.params[k];
      outputs();schedule();
    }
    function schedule(){
      const ok=Store.seedOK(draft.seed);
      $('seed-error').hidden=ok;$('apply-lab').disabled=!ok;$('pin-run').disabled=!ok;
      $('seed').setAttribute('aria-invalid',!ok);
      if(renderRequest)cancelAnimationFrame(renderRequest);
      $('lab-clock').textContent=a.fmt(previewTime);
      $('lab-year').value=previewTime;
      $('lab-year').setAttribute('aria-valuetext',a.fmt(previewTime)+' years');
      $('lab-age').textContent=units(previewTime);
      $('lab-perspective').textContent=(previewReceived?'Received light':'Actual events')+' · 320 systems';
      if(!ok){
        $('lab-earlier').disabled=$('lab-later').disabled=true;
        $('compare-values').textContent='Enter a valid seed to compare.';
        $('lab-watch').replaceChildren();$('seed-b').textContent='';return;
      }
      renderRequest=requestAnimationFrame(()=>{
        renderRequest=null;if(!$('compare-values')||document.hidden)return;
        firstModel=rebuild(firstModel,reference);
        secondModel=matches(firstModel,draft)?firstModel:rebuild(secondModel,draft);
        const referenceValues=U.tally(firstModel,previewTime,previewReceived);
        const b=U.tally(secondModel,previewTime,previewReceived);
        displayReceiver();
        $('seed-a').textContent='A · '+reference.seed;$('seed-b').textContent='B · '+draft.seed;
        $('reference-settings').textContent='A · '+specs.map(([k,title])=>title.toLowerCase()+' '+format(k,reference.params[k])).join(' · ');
        $('compare-values').innerHTML=measures.map(([k,title])=>{
          const x=referenceValues[k],y=b[k], max=Math.max(1,referenceValues.radio,b.radio);
          return `<div class="comparison-row"><span>${title}</span>
            <div class="duet"><i style="width:${100*x/max}%"></i><i style="width:${100*y/max}%"></i></div>
            <b>${x}</b><b>${y}</b></div>`;
        }).join('');
      });
    }
    function pin(){
      if(!Store.seedOK(draft.seed))return;
      reference=config(draft);a.data.pin=config(draft);a.save(true);
      if(matches(secondModel,reference))firstModel=secondModel;
      schedule();
      $('pin-status').textContent='Reference pinned. Changes now affect B only.';
    }
    function apply(){
      if(!Store.seedOK(draft.seed))return;
      a.data.mode='sandbox';
      if(a.data.sandbox.seed!==draft.seed)a.data.sandbox.pins=[];
      Object.assign(a.data.sandbox,config(draft),{now:previewTime,received:previewReceived});
      if(!a.data.pin||forked)a.data.pin=config(reference);
      close();a.load(a.data,true);a.toast('Sandbox · '+draft.seed+' · paused');
    }
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden&&$('lab-year'))schedule();
    });
    const handlers={
      lab:()=>open(), 'pin-run':pin,'apply-lab':apply,
      'use-ref':()=>{draft=config(reference);$('preset').value='';populate();},
      'lab-random':()=>{draft.seed='SKY-'+Math.floor(Math.random()*9e5+1e5);populate();}
    };
    return {handlers,fork:open};
  };
})(globalThis);
