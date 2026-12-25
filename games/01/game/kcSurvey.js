'use strict';
// The survey knows only choices within Kite Court. No network, camera, typed
// input, machine clock, browser history or personal data enters this sequence.
(() => {
  const {people,clocks,get,set,time,won,count,bar,refresh,skyline}=Court;
  const site='files.crownwater.com/kite/';
  const opened=()=>get('stage')>=1;
  const awake=()=>get('stage')>=2;
  const fixed=()=>get('stage')>=3;
  const residents=()=>people.map(([key],i)=>won(key)?i:-1).filter(i=>i>=0);
  const witnessLinks=()=>people.map(([key,id,name])=>L(id,(won(key)?'✦ ':'')+name)).join(' • ');
  const goBack=()=>`<footer>${L('kcHub','« Kite Court camera')} &nbsp; / &nbsp; ${L('original','Earlier work · plate 11')} &nbsp; / &nbsp; ${L('home','Low Tide')}</footer>`;
  const header=(name,meta)=>`<header class="ksMast"><b>≋ &nbsp; Crownwater</b> <span>Survey services &nbsp; / &nbsp; ${meta}</span></header>
    <div class="ksLine"><h1>${name}</h1><span>KC–61 &nbsp; | &nbsp; 28.08.04</span></div>`;
  layouts.kcSurvey=(_,html)=>bar()+'<section class="ksDesk">'+html+goBack()+'</section>';
  function stage(n){set('stage',Math.max(get('stage'),n))}
  const position=()=>get('seam')?get('seam')-1:32;
  const centered=x=>Math.abs(x-85)<=3;
  const linedUp=x=>time()===1&&centered(x);
  function guide(x){
    if(linedUp(x))return 'The two halves click together. The moon has a window in it.';
    if(centered(x))return 'Good position. Hold it there and switch to midnight above.';
    if(time()!==1)return 'The writing under the glass says “cut the moon in half at midnight.”';
    if(x<82)return 'Slide right. Watch the bright circle above the pigeon loft.';
    return 'Back a little. Run the edge through the middle of the moon.';
  }
  function updateSeam(x){
    const picture=$('#ksFilm');
    if(!picture)return;
    picture.style.setProperty('--ksCut',x+'%');
    picture.classList.toggle('ksLock',linedUp(x));
    $('#ksMeter').value=x+'%';
    $('#ksRead').textContent=guide(x);
    $('#ksOpen').disabled=!linedUp(x)&&!opened();
    $('#ksOpen').textContent=opened()?'Reopen window 61 »':linedUp(x)?'Open window 61 »':'Find window 61';
  }
  // Dragging just changes the cut. The scene itself isn't rendered on each pixel.
  document.addEventListener('input',e=>{
    if(e.target.id!=='ksCut')return;
    const x=Number(e.target.value);
    S.sections.court_seam=x+1;
    updateSeam(x);
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='ksCut')set('seam',Number(e.target.value)+1);
  });
  actions.ksAim=()=>{
    set('seam',86);
    $('#ksCut').value='85';
    updateSeam(85);
    (time()===1?$('#ksOpen'):$('#ksCut')).focus({preventScroll:true});
  };
  actions.ksOpen=()=>{
    if(!opened()&&!linedUp(position()))return;
    if(!opened()){
      // Preserve the actual last eight clock presses, waves and lights in order.
      set('echo',get('trail'));
      stage(1);
    }
    visit('kcMirror');
  };
  page('kcPlate',site+'contact.htm','KC-61 • A vacancy survey','kcSurvey',()=>{
    const x=position(),lock=linedUp(x);
    return header('Vacancy survey','image desk')+`
      <div class="ksLabels"><b>◀ &nbsp; Camera original · ${clocks[time()]}</b><b>Filed copy · 00:01 &nbsp; ▶</b></div>
      <div class="ksFilm ${lock?'ksLock':''}" id="ksFilm" style="--ksCut:${x}%">
        <div class="ksFiled">${skyline(2)}</div>
        <div class="ksOriginal">${skyline(time(),true)}</div>
        <span class="ksEdge"></span>
        <button type="button" class="ksMoon" data-act="ksAim" aria-label="Center the split on the moon" title="Center on the moon"><i></i></button>
      </div>
      <div class="ksSlider"><label for="ksCut">Slide to compare</label><input id="ksCut" type="range" min="0" max="100" step="1" value="${x}" aria-describedby="ksRead"><output id="ksMeter" for="ksCut">${x}%</output></div>
      <div class="ksHelp"><span id="ksRead" role="status">${guide(x)}</span>
        <button type="button" id="ksOpen" class="ksKey" data-act="ksOpen" ${lock||opened()?'':'disabled'}>${opened()?'Reopen window 61 »':lock?'Open window 61 »':'Find window 61'}</button>
      </div>
      <div class="ksBottom"><b>Processing slip · 60 flats</b> &nbsp; Strip all movement. Retain the operator for billing.
        ${Court.lastCall()?'<p><b>61 / INCOMING</b> “We can hear you breathing on the record. Cut the moon in half at midnight. Put your hand on the glass.”</p>':''}
        <details><summary>Technician’s note</summary>Use the top clock for midnight. Click the moon on the right, or move the slider to 85%. Check the reflection before saving.</details>
        ${awake()?fixed()?L('kcCarbon','Read the correction »'):L('kcProof','Neighbors’ contact printer »'):''}
        <details><summary>Related files</summary>${L('kcMirror','Operator copy')} · ${L('kcProof','Contact printer')} · ${L('kcCarbon','Carbon tray')}</details></div>`;
  },{tags:'Kite Court negative photograph clock slide moon inspection occupancy Crownwater'});
  const events=['','Balcony lamp lit','Lift half-stop found','Paid the zero bill','Television interrupted','Carbon copy signed',
    'Rewound to 23:59','Selected midnight','Advanced to 00:01','Waved back'];
  function log(){
    const items=[...String(get('echo'))].map(v=>events[Number(v)]).filter(Boolean);
    return items.length?items:['Looked through the moon'];
  }
  const pixels=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  function tunnel(depth,removed){
    const plum='#110f21', pale='#b2e0c3';
    if(depth>3)return box(0,0,320,184,pale);
    const casing=box(0,0,320,184,'#0d191e')+box(11,10,298,162,'#586866')+box(15,14,290,154,'#a5ad91')+
      box(20,19,246,141,'#131d25')+box(27,25,232,128,plum)+box(28,26,230,10,'#325265')+
      pixels(3,i=>box(232+i*8,28,5,5,'#c7d7b8'))+
      pixels(7,i=>box(272,27+i*5,25,2,'#30424b'))+box(272,135,25,17,'#48524d')+box(276,139,17,8,removed?'#b84040':pale);
    const reflection=removed?'':`<g transform="translate(46 37) scale(.60)">${tunnel(depth+1,false)}</g>
      <path d="M92 153v-9l7-9 24-9 2-9-6-4-3-7v-15l6-9 13-5 15 3 6 8 2 14-4 12-6 4v7l20 9 10 10v9" fill="#060d15" />
      ${box(119,94,5,5,'#22353b')+box(148,95,5,5,'#22353b')}`;
    return casing+reflection+pixels(32,i=>box(27,26+4*i,232,1,'#0e242d55'))+
      `<path fill="#d0ffe31b" d="M35 37H83L43 150H27Z"/>`;
  }
  function callers(){
    return box(27,25,232,128,'#0c182b')+pixels(60,i=>{
      const x=29+(i%10)*23,y=26+Math.floor(i/10)*21;
      const shade=['#975163','#6f628b','#347272','#926259','#385d89'][Math.floor(i/12)];
      const lamp=['#ffd487','#fb9f70','#ffedb9'][i%3];
      return `<g class="ksAnswering" style="--arrive:${i*18}ms">
        ${box(x,y,21,19,shade)+box(x+1,y+1,19,16,lamp)+box(x+10,y,1,18,shade)}
        ${box(x+3,y+6,6,6,'#161a32')+box(x+2,y+12,9,5,'#161a32')+box(x+10,y+11,5,3,'#161a32')+
          box(x+13,y+6,3,7,'#161a32')+box(x+12,y+4,5,4,'#161a32')+box(x+12,y+2,1,3,'#161a32')+
          box(x+14,y+1,1,4,'#161a32')+box(x+16,y+2,1,3,'#161a32')+box(x+12,y+8,5,2,i===5?'#ffeb21':shade)}
      </g>`;
    });
  }
  function camera(removed,touched){
    const answering=Court.lastCall()&&touched;
    const alt=answering?'Sixty people, each at a different window, raise a hand in reply.':removed?'The silhouette has vanished. There is a thumbprint on the glass.':'A monitor showing a seated reader watching the same monitor, over and over.';
    return `<svg viewBox="0 0 320 184" shape-rendering="crispEdges" role="img" aria-label="${alt}">
      ${tunnel(0,removed)}
      ${answering?callers():touched?`<g class="ksHand" transform="translate(181 55)">
        <path d="M7 39V10h7v19h3V2h7v26h3V6h7v25h3V15h6v32l-7 11v9H18v-8L2 44l-5-13h6Z" fill="#dbedaf" fill-opacity=".72"/>
        <path d="M9 35l12 10m-9-11 20 4M20 53q6-10 15-12" fill="none" stroke="#3b584c" stroke-width="2"/>
        ${box(16,60,21,5,'#c7ab46')}</g>`:''}
      ${answering?'':removed?`<g transform="translate(138 88) rotate(21)" fill="none" stroke="#799787" stroke-width="1.5">${pixels(11,i=>`<path d="M${-1-i*2.7} 11c0 ${-32-i*2} ${3+i*5} ${-32-i*2} ${3+i*5} ${-1+i*.7}"/>`)}</g>
       <text x="142" y="136" fill="#cdf2ba" font-family="monospace" font-size="9" text-anchor="middle">NOW NOBODY SAW IT.</text>`:
       '<text x="34" y="34" fill="#d4e9d8" font-family="monospace" font-size="8">Starling Navigator / 61</text>'}
    </svg>`;
  }
  actions.ksErase=()=>{
    if(!opened())return;
    stage(2);refresh('#ksWho');
  };
  actions.ksReplay=()=>{
    if(!awake())return;
    set('roll',(get('roll')^16)&~32);refresh('#ksWho');
  };
  // The hand is just a drawing on the simulated glass. An answer can arrive
  // before the occupant has even put a hand there.
  actions.ksTouch=()=>{set('roll',get('roll')^32);refresh('#ksWho')};
  const noEntry=()=>`<div class="ksBottom"><h1>Contact sheet missing</h1>Find the extra window on ${L('kcPlate','plate 61')}. The moon is a good place to start.</div>`;
  page('kcMirror',site+'glass/61.htm','Window 61 • Operator copy','kcSurvey',()=>{
    if(!opened())return noEntry();
    const removed=awake()&&!(get('roll')&16),touched=!!(get('roll')&32);
    return `<div class="ksWitness" data-spoiler>
      <h1>WINDOW 61 &nbsp; / &nbsp; ${Court.lastCall()&&touched?'PARTY LINE':removed?'EMPTY':'1 OCCUPANT'}</h1>
      <div class="ksRecord">
        <button id="ksWho" type="button" data-act="ksTouch" aria-pressed="${touched}" aria-describedby="ksTap">${camera(removed,touched)}
          <span>${touched?'Take your hand away':'Put a hand on the glass'}</span>
        </button>
        <div class="ksLog"><b>OPERATOR REHEARSAL</b><br>27 AUG 2004 23:58<br>Recorded before the bells
          <ol>${log().map(event=>'<li>'+event+'</li>').join('')}</ol>
          <b>Window type</b> · Browser<br><b>Operator</b> · YOU
        </div>
      </div>
      <div id="ksTap" role="status">${Court.lastCall()?touched?`<b>00:02:00 · SIXTY REPLIES</b>
        <br>Sixty hands go up. One yellow wristband. “We took it in turns watching you back. We didn’t want you to have to sit there on your own.”
        <br>${act('klListen','♫ All sixty bells','live','bevel')} &nbsp; ${L('music','Back to the record »','ksDial')}`:
        '<b>61 / INCOMING</b> &nbsp; “It’s all of us. Pick up by putting your hand on the glass.”':
        touched?`<b>23:58:04 · REPLY</b> &nbsp; ${removed?'A hand meets yours from the empty chair.':'A hand presses back.'} There’s a yellow band round the wrist.
        <br>23:58:05 · FIRST CONTACT &nbsp; ${act('sample','♫ Play the knocks','knock','bevel')}
        <br><small>Two knocks from inside the glass. One second later, your answer. ${act('kcDial','Call 06 about the yellow band »','6','ksDial')}</small>`:'The return signal is one second ahead.'}</div>
      <div class="ksCommand">
        <div aria-live="polite">${removed?'A voice comes out of the empty chair. “Good. Now who took the picture?”':'“Sixty flats plus whoever’s watching. Take out the last one before you print.”'}</div>
        ${awake()?act('ksReplay',removed?'Put me back':'Remove me again','','ksKey'):act('ksErase','Remove last occupant','','ksKey')}
      </div>
      <div class="ksFootnote">A fictional replay of actions on the Kite Court sites. No camera access.</div>
    </div>
    <div class="ksBottom">${awake()?`<b>Answer from flat 06</b> &nbsp; “Let them count the lights. They don’t get to keep our faces.”<br>
      ${count()<2?'Help any two neighbors. They’ll lend you their negatives.':'Two witnesses are enough. Their cameras disagree about the time.'}
      <p>${witnessLinks()}</p>${L('kcProof','Open the residents’ contact printer »','ksNext')}`:
      'This plate still has one more occupant than the report allows.'}</div>`;
  },{unlisted:true});
  // Each camera is out by a different number of minutes. The labels on the strip
  // are local times. Nothing in the visitor's operating system supplies a time.
  const lenses=[
    ['Balcony', 2,'Wax on the lens', 'A match flares. Someone holds a piece of scarlet paper between two palms.'],
    ['Lift B',-1,'Brass safety mirror','One bare foot keeps the doors open. The other one is dancing.'],
    ['Diner',3,'Above till 2','There are spoons in all the sugar bowls. A baby has both fists in the air.'],
    ['Roof TV',-3,'Channel seven','A pair of hands passes the kite string from one roof to the next.'],
    ['Loft',1,'Ring camera','The pigeon on the film is looking directly at the pigeon operating the camera.']
  ];
  const stamp=minute=>{
    const n=(minute+1440)%1440;
    return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  };
  function reels(){
    const n=get('knobs'), list=residents();
    const priority=[...String(get('order'))].map(v=>Number(v)-1).filter(i=>list.includes(i));
    const ordered=unique([...priority,...list]);
    const pick=(shift,skip)=>{
      const i=((n>>shift)&7)-1;
      return list.includes(i)&&i!==skip?i:ordered.find(j=>j!==skip);
    };
    const a=pick(0),b=pick(3,a);
    return {
      sources:[a,b],
      // Positive winding always advances one minute, including through midnight.
      local:n?[(n>>6&7)%7-3,(n>>9&7)%7-3]:[0,0],
      filter:(n>>12&3)%3,
      message:(n>>14)&3
    };
  }
  function saveReels(s,selector){
    set('knobs',s.sources[0]+1|((s.sources[1]+1)<<3)|((s.local[0]+3)<<6)|((s.local[1]+3)<<9)|(s.filter<<12)|(s.message<<14));
    refresh(selector);
  }
  const instant=(s,i)=>s.local[i]-lenses[s.sources[i]][1];
  function problems(s){
    if(instant(s,0)!==0||instant(s,1)!==0){
      const i=instant(s,0)!==0?0:1,delta=instant(s,i);
      return (i?'Lower':'Upper')+' camera is '+Math.abs(delta)+' min '+(delta<0?'before':'after')+' the launch. Wind '+(delta<0?'forward ›':'back ‹')+'.';
    }
    if(!s.filter)return 'The times agree, but you can still see into the rooms. The neighbors want their faces left out.';
    if(s.filter===2)return 'Total blackout. This looks just like the inspector’s copy. Leave the lamps in.';
    return '';
  }
  function reel(s,i){
    const lens=s.sources[i],[name,offset,location]=lenses[lens];
    const fast=offset>0,clock=stamp(s.local[i]);
    return `<div class="ksStrip">
       <label>${i?'Lower':'Upper'} <select id="ksLens${i}" data-ks-lens="${i}">${residents().map(j=>`<option value="${j}" ${lens===j?'selected':''}>${lenses[j][0]}</option>`).join('')}</select></label>
       <small>${location} · clock <b>${Math.abs(offset)} min ${fast?'fast':'slow'}</b></small>
       <div class="ksReel"><button data-act="ksWind" data-val="${i}-" aria-label="Wind ${name} one minute back">◀</button>
       <output aria-label="${name} camera time">${clock}</output>
       <button data-act="ksWind" data-val="${i}+" aria-label="Wind ${name} one minute forward">▶</button></div></div>`;
  }
  function exposure(s,i){
    const minute=instant(s,i);
    const t=Math.sign(minute)+1;
    const art=skyline(t,true,s.filter===1);
    // The early and late exposures have their own shutters. Only synchronised
    // negatives bring the two halves of the flying whale together.
    const dim=s.filter===2?0:Math.max(.35,1-Math.abs(minute)*.13);
    return `<div class="ksHalf" style="opacity:${dim}">${art}</div>`;
  }
  function proof(){
    if(!opened())return noEntry();
    if(!awake())return `<div class="ksBottom">${L('kcMirror','One occupant remains on the operator copy »')}</div>`;
    if(count()<2)return `<div class="ksMissing"><h1>Two cameras needed</h1>
      <p>We need the same whale in two different photographs. Each time you help a neighbor their light comes on and they lend you a strip of film.</p>
      ${people.map(([key,id,name,task])=>`<p>${won(key)?'✦ Film ready':'○ '+task} &nbsp; ${L(id,name+' »')}</p>`).join('')}
      ${L('kcHub','Return to the camera')}</div>`;
    const s=reels(),aligned=[0,1].every(i=>!instant(s,i));
    const desc=s.filter===2?'Both halves of the image are black.':aligned?'One paper whale, perfectly framed at the midnight launch.':
      [0,1].map(i=>['Before the bells','Whale in flight','Towels on the rail'][Math.sign(instant(s,i))+1]).join(' / ');
    const report=problems(s),printed=fixed()&&!report&&get('reply')===s.sources[0]*8+s.sources[1]+1;
    const response=printed?'The residents kept a carbon copy.':s.message?report:'Two photographs taken at midnight. Keep the lights. Leave the faces out.';
    return `<div class="ksPrinter">
      <div class="ksMast"><h1>The residents’ contact printer</h1><span>✦ ${count()} / 5 strips</span></div>
      <div class="ksPrintBody">
        <div class="ksPreview">
          <div class="ksPreviewLabel"><b>TARGET 00:00</b><span>28 AUG 04</span></div>
          <div class="ksPrintImage" role="img" aria-label="${desc}">${exposure(s,0)}${exposure(s,1)}</div>
          <div class="ksCaption" role="status">${desc}</div>
          <span class="ksLabel">Exposure • ${['all details','lamp outlines only','whole building covered'][s.filter]}</span>
          <div class="ksModes">${['Clear','Silhouettes','Blackout'].map((m,i)=>`<button data-act="ksFilter" data-val="${i}" aria-pressed="${s.filter===i}">${m}</button>`).join('')}</div>
        </div>
        <div class="ksPrintPanel">${reel(s,0)}${reel(s,1)}</div>
      </div>
      <div class="ksCommand"><span role="status" id="ksAnswer" tabindex="-1">${response}</span>
       ${printed?L('kcCarbon','Read carbon copy »','ksNext'):act('ksPrint','Make contact print','','ksKey')}</div>
      <div class="ksBottom">Use the two camera dials here. The clock at the top changes the websites.
      <details><summary>How do I set the cameras?</summary>For midnight on a clock that runs two minutes fast, choose 00:02. A clock one minute slow reads 23:59.
      <details><summary>Exact settings for this pair</summary>Upper ${stamp(lenses[s.sources[0]][1])}, lower ${stamp(lenses[s.sources[1]][1])}. Use Silhouettes, then make the print.</details></details>
      ${witnessLinks()}${fixed()?'<p>'+L('kcCarbon','View the last print »')+'</p>':''}</div>
    </div>`;
  }
  const canPrint=()=>awake()&&count()>=2;
  document.addEventListener('change',e=>{
    if(!e.target.matches('select[data-ks-lens]')||!canPrint())return;
    const s=reels(),i=Number(e.target.dataset.ksLens),lens=Number(e.target.value);
    if(!residents().includes(lens))return;
    if(s.sources[1-i]===lens)s.sources[1-i]=s.sources[i];
    s.sources[i]=lens;s.message=0;
    saveReels(s,'#ksLens'+i);
  });
  actions.ksWind=v=>{
    if(!canPrint())return;
    const s=reels(),i=Number(v[0]);
    s.local[i]=(s.local[i]+3+(v[1]==='+'?1:6))%7-3;
    s.message=0;
    saveReels(s,'[data-act="ksWind"][data-val="'+v+'"]');
  };
  actions.ksFilter=v=>{
    if(!canPrint())return;
    const s=reels();s.filter=Number(v);s.message=0;
    saveReels(s,'[data-act="ksFilter"][data-val="'+v+'"]');
  };
  actions.ksPrint=()=>{
    if(!canPrint())return;
    const s=reels();
    if(problems(s)){s.message=1;saveReels(s,'#ksAnswer');return}
    set('reply',s.sources[0]*8+s.sources[1]+1);
    set('negative',get('negative')|(1<<s.sources[0])|(1<<s.sources[1]));
    stage(3);visit('kcCarbon');
  };
  page('kcProof','www.kitecourt.bay/printroom/','Residents’ contact printer • compare negatives','kcSurvey',proof,{unlisted:true});
  page('kcCarbon','www.kitecourt.bay/printroom/carbon.htm','A carbon copy • Kite Court','kcSurvey',()=>{
    if(!fixed()||!canPrint())return `<div class="ksBottom">The tray is empty. ${L('kcProof','Go to the printer »')}</div>`;
    const id=get('reply')-1, pair=[id>>3,id&7].filter(i=>lenses[i]&&won(people[i][0]));
    return `<article class="ksFinal" data-spoiler>
      <h2>“Look. Nobody has to stand still.”</h2>
      ${skyline(1,true,true)}
      <p class="ksSign">KITE COURT • 28 AUG 2004 / 00:00<br>60 lit windows · names withheld · copy 1 of 61</p>
      ${pair.map(i=>`<p><b>${lenses[i][0]}.</b> ${lenses[i][3]}</p>`).join('')}
      <p>The clerk presses the stamp down so hard the ink comes through on her desk. Every business letter she writes for the next week has a small blue <b>OCCUPIED</b> on the back.</p>
      <p>Sixty copies go under sixty doors. The last one is folded twice, very small, and put through the window of your browser.</p>
      <p>${get('src')===31||S.seen.includes('kcLater')?L('kcLater','The reunion invitation »'):'In the fold, five words in green ink. “Check the neighbors’ page source.”'}</p>
      ${count()===5?'<p><b>P.S.</b> All five buildings stayed up. Near the tail, a small fold opens. Somebody has been making a baby whale out of the negatives.</p>':'<p>Somebody’s folding the scraps. Get all five lights for the last part of the photograph.</p>'}
      <p>${L('kcHub','Back to the windows')} &nbsp; • &nbsp; ${L('kcProof','Try another pair')} &nbsp; • &nbsp; ${L('home','Mira’s update')}</p>
    </article>`;
  },{unlisted:true});
})();
