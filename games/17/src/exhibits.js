"use strict";

const EXHIBITS={
  echo:{
    key:'e0', title:'Alder station card', file:'Radio desk · Reference sheet',
    caption:'The station card shows Alder to the east with three bells. The quarry relay sits to the north with two.',
    point:[554,153], question:'The receiver still says ALDER. What could expose a switch?',
    options:['Count the bells in the cockpit','Check the town speaker','Read the destination again'],right:0,
    notes:['Two chimes on the aircraft identify the quarry, even while the display says Alder.','The hut speaker only checks what the town sends out. It cannot say which signal the crew hears.','The display remembers the destination name. The small bell marks on the card identify the signal itself.'],
    link:'r6'
  },
  frost:{
    key:'e1',title:'Nursery dispatch slip',file:'Greyhaven · Outbound freight',
    caption:'One heated case is listed at 12 kW. The second is labeled plain, yet its drawing shows an electrical fitting.',
    point:[511,207],question:'If that spare draws as much as the listed case, what should the recorder show?',
    options:['A 12 kW rise','A 24 kW rise','A 40 kW rise'],right:1,
    notes:['That would account for the listed bed alone. Look again at the fitting on the spare.','Two 12 kW beds would take a 33 kW load to 57 kW. Compare that prediction with the contactor log.','Forty is the generators’ combined supply. Add the ratings of the two beds to predict the change in demand.'],
    link:'e3'
  },
  swell:{
    key:'e1',title:'The dock photograph',file:'Brass Island · Loading bay',
    caption:'The red flag on the cradle latch reads closed. A fine crack runs through the metal immediately beneath it.',
    point:[344,172],question:'What does the photograph actually establish?',
    options:['The latch was left open','The gust created the first crack','The flag read closed on a damaged latch'],right:2,
    notes:['The flag is already in its closed position. Look at the surface beneath it.','This image was taken at the dock. There is a fracture line even before the squall.','The fitter can be right about the flag and wrong about the latch. Listen for the moment the cracked metal gives way.'],
    link:'r4'
  }
};
let exhibitZoom=false;
function modalExhibit() {
  const item=EXHIBITS[c.id],answer=p.exhibit;
  const marked=p.pins.includes(item.key);
  return wrapModal(modalTitle(item.file,item.title),`
    <div class="exhibit-image">
      <button class="inspect ${exhibitZoom?'zoomed':''}" data-do="magnify" aria-label="Toggle detail zoom" aria-pressed="${exhibitZoom}">
        <img src="assets/exhibits/${c.id}.svg" alt="${item.caption}" style="transform-origin:${item.point[0]/7}% ${item.point[1]/3.5}%">
        <span>${icon('search')}${exhibitZoom?'Full view':'Inspect detail'}</span>
      </button>
    </div>
    <details class="description"><summary>Image description</summary><p>${item.caption}</p></details>
    ${c.id==='ember'?actionBtn('drive','Test the drive collar','sliders'):''}
    <h3>${item.question}</h3>
    <div class="options">${item.options.map((title,i)=>choiceButton('inspectAnswer',i,title,answer===i)).join('')}</div>
    ${answer>=0?`<div class="result-note ${answer===item.right?'positive':''}" role="status"><h3>${answer===item.right?'That fits.':'Check the detail again.'}</h3><p>${item.notes[answer]}</p><div>${linkRecord(item.link)}</div></div>`:''}`,
    actionBtn('brief','Case brief','file','quiet')+actionBtn('pinExhibit',marked?'Remove from evidence':'Mark exhibit',marked?'pinned':'bookmarkPlus','primary'));
}
function exhibitCard(){
  const item=EXHIBITS[c.id];
  return `<button class="attachment-card" data-do="exhibit">
    <img alt="" src="assets/exhibits/${c.id}.svg"><span><small class="eyebrow">Exhibit ${c.number} · Inspect</small><b>${item.title}</b></span>${icon('search')}</button>`;
}
function isClosed(i){
  const best=state.cases[i].best;
  return best&&gradeReport(CASES[i],best).closed;
}
function memento(file){
  const story=INTERVIEWS[file.id];
  return `<section class="keepsake"><img src="assets/keepsakes/${file.id}.svg" alt="${story.artifact}"><div>
    <span class="eyebrow">Case ${file.number} · ${file.flight}</span><h3>${story.artifact}</h3><p>${story.dispatch}</p></div></section>`;
}
function modalKeepsakes() {
  return wrapModal(modalTitle('Private collection','After the flights'),`
    <p>Small things sent back by the people who were there. Close a case to open its envelope.</p>
    ${CASES.map((file,i)=>isClosed(i)?memento(file):`<button class="choice envelope" data-do="case" data-i="${i}">${icon('folder')}<span>${file.title} · Sealed</span>${icon('right')}</button>`).join('')}`,
    actionBtn('cases','Case files','folder')+actionBtn('close','Back to tape','arrow','primary'));
}

// A notebook spread compares marked sources using independent recorder readings.
function modalCompare(){
  const marks=p.pins.map(key=>findRecord(c,key)).sort((a,b)=>a.t-b.t);
  const start=marks[0].t,end=marks.at(-1).t;
  const before=reading(c,start),after=reading(c,end);
  const differences=after.map((v,i)=>Math.round(v-before[i]));
  const delta=v=>(v>0?'+':'')+num(v);
  return wrapModal(modalTitle(caseLabel(),'Compare your evidence'),`
    <p>These are the instrument readings at each marked time. Follow any timestamp back to its source.</p>
    <div class="marked-grid ${marks.length===3?'triple':''}">${marks.map(row=>`<section class="sample"><div class="mark-reference">${linkRecord(row.key)}</div>
      <div>${reading(c,row.t).map((value,i)=>`<span>${c.channels[i][0]}<b style="color:${inks[i]}">${displayValue(c,i,value)} ${c.channels[i][1]}</b></span>`).join('')}</div>
      <p>${row.text}</p></section>`).join('')}</div>
    <div class="memo"><div class="eyebrow">${start===end?'Same instant':'Change over '+stamp(end-start)}</div>
      <div class="change-summary">${differences.map((v,i)=>`<span>${c.channels[i][0]} <b style="color:${inks[i]}">${delta(v)} ${c.channels[i][1]}</b></span>`).join('')}</div>
      <p>${start===end?'These sources describe the same second. Mark an earlier or later moment to measure a change.':c.id==='echo'?'Watch how the heading changes around the chimes. A smaller number means a turn toward the north.':c.id==='frost'?'Compare power demand with the 40 kW supply. The reserve records the cost of the gap.':c.id==='ember'?'The wings and the camera have separate sensors. Compare 01:04 with 01:22, then check the pod after the wide picture returns.':'Compare the first movement of the cradle with the first movement of the wings. Positive readings point right.'}</p>
    </div>`,
    actionBtn('close','Back to evidence','','quiet')+actionBtn('report','Draft report','arrow','primary'));
}
