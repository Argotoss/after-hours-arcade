"use strict";

// Measurements from the original negative at the film gate. The angle of the
// pier horizon is available even when both external clocks are misaligned.
// The interpolated optical measurements and the two onboard sensors are
// independent inputs to the three predictions below.
const EmberTheory=(()=>{
  const negative=[[48,3],[52,1],[58,-1],[62,0],[64,0],[66,6],[69,21],[72,41],[75,66],[77,82],[79,97],[82,112]];
  const tests=[
    {subject:'Wings',claim:'If a shell rolled the aircraft, the wings would tilt as far as the local picture.',key:'e2',
      estimate:(film)=>film,observed:(_,wings)=>wings},
    {subject:'Film',claim:'If the head slipped, the wing and pod angles together should reproduce the local picture.',key:'e5',
      estimate:(_,wings,pod)=>wings+pod,observed:film=>film},
    {subject:'Film',claim:'If the relay invented the turn, the original film aboard the aircraft should stay level with the wings.',key:'e8',
      estimate:(_,wings)=>wings,observed:film=>film}
  ];
  function measurement(file,index,time){
    const t=clamp(Math.round(time),48,82);
    const [,wings,pod]=reading(file,t),[optical]=interpolate(negative,t);
    const test=tests[index],values=[optical,wings,pod];
    const expected=test.estimate(...values),actual=test.observed(...values);
    const gap=Math.abs(expected-actual);
    // Before the pod moves, all three explanations give the same picture.
    // Avoid accepting a non-discriminating frame as a test of the whole event.
    const distinct=Math.abs(optical-wings)>1;
    const fits=distinct?gap<=1:null;
    return {t,wings,pod,optical,expected,actual,gap,fits,...test};
  }
  function verdict(m,choice){
    if(m.fits===null)return {title:'Too early to tell',body:'All three predictions agree within 1° here. Choose a moment after the dry click at 01:04.'};
    const right=m.fits===choice;
    const comparison=m.fits?'The prediction holds.':'The prediction fails.';
    const subject=m.subject==='Wings'?'wing sensor':'local negative';
    const reason='At '+stamp(m.t)+' the '+subject+' reads '+num(m.actual)+'°. The theory predicts '+num(m.expected)+'°. ';
    const explanation=m.fits?
      'The two sensors account for the entire picture. The shaft marks provide the physical link.':
      'A difference of '+num(m.gap)+'° exceeds the 1° measuring tolerance.';
    return {title:(right?'Good reading. ':'')+comparison,body:reason+explanation,right};
  }
  // The same optical test used at the desk also examines a submitted cause.
  // Use the largest tilt in the recovered negative, never the player's mutable
  // probe position. A later adjustment must not rewrite a filed finding.
  function examine(file,picks){
    const [t]=negative.reduce((peak,row)=>Math.abs(row[1])>Math.abs(peak[1])?row:peak);
    const m=measurement(file,picks[0],t);
    const predictedMotion=[0,2,1][picks[0]];
    const mismatch=predictedMotion!==picks[1];
    const needs=['the wings to roll with the lens','the camera to move inside the mount','the relay alone to introduce the turn'][picks[0]];
    const selected=['the entire aircraft','only the relayed image','only the camera mount'][picks[1]];
    const chain=mismatch?'The proposed trigger needs '+needs+'. Your second finding identifies '+selected+'.':'';
    const summary=stamp(m.t)+' · '+m.subject+' · Predicted '+num(m.expected)+'° · Measured '+num(m.actual)+'° · Gap '+num(m.gap)+'°';
    return {t,chain,summary,fits:m.fits};
  }
  function render(){
    const i=p.theory;
    const picker='<div class="choice-stack">'+c.questions[0][1].map((title,j)=>choiceButton('test',j,title,p.theory===j)).join('')+'</div>';
    const help=i<0?'Pick a trigger. The comparison will show what that theory predicts beside what the recorder actually captured.':'';
    const section=i>=0?
      '<div class="prediction"><span class="eyebrow">Prediction · '+tests[i].subject+'</span><h3>'+tests[i].claim+'</h3></div>'+
      '<section class="film-probe"><div class="sim-scene two-films">'+
      '<canvas id="probe-film" aria-hidden="true"></canvas>'+
      '<div class="gate-labels"><b>Predicted</b><b>Measured</b></div>'+
      '<div class="gate-captions"><span id="probe-left"></span><span id="probe-right"></span></div></div>'+
      '<div class="probe-row"><time></time><input type="range" min="48" max="82" step="1" value="'+p.probes[i]+'" aria-label="Comparison frame"><output></output></div>'+
      '<div class="film-jumps">'+[48,64,74,82].map((t,j)=>'<button data-probe="'+t+'">'+stamp(t)+' '+['Burst','Click','Turn','Stop'][j]+'</button>').join('')+'</div>'+
      '<div class="probe-info"></div></section>'+
      '<div class="verdict-buttons"><button class="btn border" data-judge="yes">Fits the tape</button>'+
      '<button class="btn border" data-judge="no">Conflicts with the tape</button></div>'+
      '<div id="probe-ruling" role="status" hidden></div>':'';
    return wrapModal(modalTitle(caseLabel(),'Test a theory'),'<h3>'+c.hook+'</h3>'+(help?'<p>'+help+'</p>':'')+picker+section,
      actionBtn('close','Return to tape')+actionBtn('draft','Use in report','arrow','primary',i>=0?'':'disabled'));
  }
  function paint(resize=false){
    const root=$('.film-probe');
    if(!root||p.theory<0)return;
    const i=p.theory,m=measurement(c,i,p.probes[i]),choice=p.tests[i];
    const frame=angle=>({feed:'pod',at:m.t,tilt:angle});
    EmberCamera.drawPair($('#probe-film'),m.t,frame(m.expected),frame(m.actual),resize);
    $('#probe-left').textContent=m.subject+' · '+num(m.expected)+'°';
    $('#probe-right').textContent=m.subject+' · '+num(m.actual)+'°';
    root.querySelector('time').textContent=stamp(m.t);
    root.querySelector('input').setAttribute('aria-valuetext',stamp(m.t)+' on cockpit tape');
    root.querySelector('output').textContent='Gap '+num(m.gap)+'°';
    root.querySelector('.probe-info').textContent='Wings '+num(m.wings)+'° · Pod '+num(m.pod)+'° · Original film '+num(m.optical)+'° · Tolerance 1°';
    for(const btn of $$('[data-probe]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.probe)===m.t));
    for(const btn of $$('[data-judge]'))btn.setAttribute('aria-pressed',String(choice===(btn.dataset.judge==='yes')));
    const result=$('#probe-ruling');
    result.hidden=choice===null;
    if(choice!==null){
      const assessment=verdict(m,choice);
      result.className='result-note'+(assessment.right?' positive':'');
      result.innerHTML='<h3>'+assessment.title+'</h3><p>'+assessment.body+'</p>'+
        '<div class="probe-links">'+linkRecord(m.key)+' '+actionBtn('syncAt','Compare all tapes','clock','border','data-value="'+m.t+'"')+'</div>';
    }
  }
  function bind(){
    if(p.theory<0)return;
    const slider=$('.film-probe input');
    const move=value=>{
      if(value===p.probes[p.theory])return;
      p.probes[p.theory]=value;
      p.tests[p.theory]=null;
      slider.value=value;
      paint();
    };
    slider.addEventListener('input',()=>move(slider.valueAsNumber));
    slider.addEventListener('change',save);
    for(const button of $$('[data-probe]'))button.addEventListener('click',()=>{move(Number(button.dataset.probe));save();});
    for(const button of $$('[data-judge]'))button.addEventListener('click',()=>{
      p.tests[p.theory]=button.dataset.judge==='yes';save();paint();
      $('#probe-ruling').scrollIntoView({block:'nearest'});
    });
  }
  return {render,bind,paint,measurement,verdict,examine};
})();
