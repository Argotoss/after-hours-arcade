'use strict';
// An extra folder lives outside Finch's index. Its actual clues are HTML
// comments in the archived documents, one exposure per neighbor.
(() => {
  const {people,clocks,time,won,set,get}=Court;
  const scraps=[
    [0,4,'E','Before we light anything. Hide the envelope behind the frame.'],
    [1,5,'R','Blank button, half floor. Copy the frame while the doors are open.'],
    [2,2,'A','The last hotcake lands on the sundae. Check the paper under the plate.'],
    [1,1,'L','During the missing broadcast. Cut to the camera nobody’s watching.'],
    [2,3,'T','Send it early from the far side of the parade. Keep one feather.']
  ];
  const copied=i=>!!(get('src')&(1<<i));
  const progress=()=>scraps.filter((_,i)=>copied(i)).length;
  const fragment=id=>people.findIndex(([,person])=>person===id);
  function note(id,minute){
    const i=fragment(id);
    if(i>=0){
      const [at,slot,letter,lead]=scraps[i];
      if(minute===at)return 'LOST DIRECTORY / tile 0'+slot+' = '+letter+' / save this line';
      return 'Wrong minute. '+lead+(won(people[i][0])?' Try '+clocks[at]+'.':'');
    }
    const notes={
      kcHub:'Only the five neighbors hold letters. Check the source at different minutes. Assemble a folder name.',
      kcPlate:'The moon is screwed to the glass. It opens at 00:00. Never file the watcher with the rest.',
      kcMirror:'QC defect: the last occupant hears the deletion command. Shut the speaker off before the next test.',
      kcProof:'Do NOT lend them our printer. They have all the vantage points we left out.',
      kcCarbon:'To whoever gets copy 61: we made a folder for the next reunion. Five letters. Check the neighbors’ source.',
      kcLines:'Line 06 wants 46. Line 30 wants the person with the window seat. Leave the exchange on overnight.',
      kcLater:'We made this page in 2004 for whoever gets here in 2024. Did the pictures load?'
    };
    return notes[id]||'Kite Court / hand-coded for dial-up';
  }
  Court.comment=id=>'<!-- '+note(id,time())+' -->';
  function sourceLine(n,html,cls=''){
    return `<div class="kcCodeRow ${cls}"><span aria-hidden="true">${String(n).padStart(2,'0')}</span><code>${html}</code></div>`;
  }
  function showSource(focus=''){
    const id=here();
    if(!clockPage(id))return;
    const i=fragment(id),minute=time(),ready=i>=0&&scraps[i][0]===minute;
    const title=titleOf(entry()),path=urlOf(entry()),complete=progress()===5;
    const pieces=Array.from({length:5},(_,k)=>{
      const index=scraps.findIndex(([,slot])=>slot===k+1);
      return copied(index)?scraps[index][2]:'_';
    }).join('');
    const comment=esc(Court.comment(id));
    const label=ready&&!copied(i)?act('kcCopyCode',comment,i,'kcCodePick'):comment;
    const code=sourceLine(1,'&lt;html&gt;')+
      sourceLine(2,'&lt;head&gt;&lt;title&gt;<b>'+esc(title)+'</b>&lt;/title&gt;')+
      sourceLine(3,'&lt;meta name="generator" content="Notepad"&gt;')+
      sourceLine(4,'&lt;/head&gt;')+sourceLine(5,'&lt;body&gt;')+
      sourceLine(6,label,'kcCodeComment')+
      sourceLine(7,'&lt;a href="'+L('kcHub','http://www.kitecourt.bay/')+'"&gt;home&lt;/a&gt;');
    show('View Source · Starling Navigator',`
      <div class="kcSource">
        <b>${esc(path)}</b>
        <div class="kcCodeTimes">Cached copies &nbsp; ${clocks.map((stamp,t)=>`<button data-act="kcSourceTime" data-val="${t}" aria-pressed="${t===minute}">${stamp}</button>`).join('')}</div>
        <div class="kcCodePaper">${code}
          <details id="kcBody"><summary>Rendered body of this page</summary><pre></pre></details>
          ${sourceLine(8,'&lt;/body&gt;&lt;/html&gt;')}
        </div>
        <div id="kcCodeStatus" tabindex="-1" role="status">${ready?(copied(i)?'Line 06 saved to your folder.':'Line 06 contains a letter. Click the green comment to keep it.'):i>=0?'Change the cached minute above to find the letter.':'Check each neighbor’s HTML comments. Each hides a letter for just one minute.'}</div>
        <div class="kcCodeFolder"><b>www.kitecourt.bay/<span>${pieces.toLowerCase()}</span>/</b> &nbsp; ${progress()}/5</div>
        <div class="kcCodeLinks">${people.map(([,p,name],j)=>`<button type="button" class="bevel" data-act="kcInspect" data-val="${p}" aria-pressed="${p===id}">${copied(j)?'✓ ':''}${name}</button>`).join('')}</div>
        ${complete?L('kcLater','Open the recovered folder »','kcCodeOpen'):'<small>Click a neighbor to inspect their page. You can also type the folder address in the browser.</small>'}
        <div class="dialogue">${act('close','Return to this page')}${act('kcSourceHelp','Source hints')}</div>
      </div>`,'kcSource');
    const body=$('#kcBody');
    body.addEventListener('toggle',()=>{
      if(body.open&&!body.querySelector('pre').textContent)body.querySelector('pre').textContent=screenEl.innerHTML;
    });
    if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
  }
  actions.kcView=()=>showSource();
  actions.kcCopyCode=v=>{
    const i=Number(v);
    if(i!==fragment(here())||!scraps[i]||scraps[i][0]!==time())return;
    set('src',get('src')|(1<<i));
    showSource('#kcCodeStatus');
  };
  actions.kcInspect=id=>{
    if(fragment(id)<0)return;
    visit(id);showSource('[data-act="kcInspect"][aria-pressed=true]');
  };
  actions.kcSourceTime=v=>{
    Court.turn(v,'.courtBar button[aria-pressed="true"]');
    showSource('.kcCodeTimes [aria-pressed="true"]');
  };
  actions.kcSourceHelp=()=>show('Source hints',`<div class="paper">
    Look for the green comment on each of the five sites. Each cached minute has its own HTML.
    <details><summary>Which minutes?</summary>Lanterns before the launch. Lift and television at midnight. The diner and the birds after it.</details>
    <details><summary>Show the folder</summary>Read the five numbered tiles in order. The missing address is ${L('kcLater','www.kitecourt.bay/later/')}.</details></div>
    <div class="dialogue">${act('kcView','Back to source')}${act('close','Close')}</div>`,'kcSourceHelp');
  document.addEventListener('keydown',e=>{
    if(!e.altKey||e.ctrlKey||e.metaKey||e.key.toLowerCase()!=='u'||!clockPage(here()))return;
    e.preventDefault();
    if(activePanel==='kcSource')closePanel();
    else if(!panel.open)showSource();
  });
})();
