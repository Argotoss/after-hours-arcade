'use strict';
// Kite Court is a second, independent story. The clock moves only on request.
const Court = (() => {
  const people = [
    ['lantern','kcLantern','Balcony lanterns','Print a lantern'],
    ['lift','kcLift','Up & Down','Call the lift'],
    ['diner','kcDiner','Second Helping','Take an order'],
    ['pirate','kcPirate','Roof TV','Tune the aerial'],
    ['pigeon','kcPigeon','Pigeon club','Send a bird']
  ];
  const clocks=['23:59','00:00','00:01'];
  const limits={time:2,lights:31,roll:255,reply:255,trail:99999999,echo:99999999,
    seam:101,order:55555,knobs:65535,negative:31,stage:3,
    door:60,hold:60,block:4,clue:2,wires:0x3fffffff,pressing:0x3fffffff,
    src:31,gift:4,mailed:31,letter:5};
  for(const [key] of people)limits[key]=2147483647;
  const get=key=>S.sections['court_'+key]||0;
  function set(key,n){
    if(!Object.hasOwn(limits,key)||!Number.isInteger(n)||n<0||n>limits[key])return;
    S.sections['court_'+key]=n;
    persist();
  }
  const time=()=>get('time');
  const bit=key=>1<<people.findIndex(([k])=>k===key);
  const won=key=>!!(get('lights')&bit(key));
  const count=()=>people.filter(([k])=>won(k)).length;
  const record=event=>set('trail',get('trail')%10000000*10+event);
  let newLight='';
  function win(key){
    if(won(key)||!people.some(([k])=>k===key))return;
    const index=people.findIndex(([k])=>k===key);
    set('order',get('order')%10000*10+index+1);
    record(index+1);
    set('lights',get('lights')|bit(key));
    newLight=people[index][2];
  }
  function refresh(selector){
    redraw();
    const el=selector&&screenEl.querySelector(selector);
    if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
    if(newLight){
      toast('✦ '+newLight+' · '+count()+'/5 lit'+(count()===2?' · Two witnesses! Open the survey.':''));
      newLight='';
    }
  }
  function bar(){
    return `<nav class="courtBar" aria-label="Kite Court time machine">${L('kcHub','◀ Kite Court')}<span>27 / 28 AUG</span>
      <div role="group" aria-label="Change the archive time">${clocks.map((stamp,i)=>`<button data-act="courtTime" data-val="${i}" aria-pressed="${time()===i}">${stamp}</button>`).join('')}</div>
      ${L('kcHub','✦ '+count()+' / 5 lights','courtCount')}
      ${L('kcPlate','Survey 61 »')} ${get('stage')>=2?L('kcProof','Print room') : ''}
      <button type="button" class="courtSource" data-act="kcView" title="View page source (Alt + U)">View Source</button>
      ${L('home','Mira’s home ↗')}</nav>`;
  }
  function turn(v,selector){
    if(!['0','1','2'].includes(v)||!clockPage(here()))return;
    record(6+Number(v));
    visit(here()+'@'+v,'push',true);
    const el=screenEl.querySelector(selector);
    if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  }
  actions.courtTime=v=>turn(v,'.courtBar button[aria-pressed="true"]');
  return {people,clocks,limits,get,set,time,won,win,count,bar,refresh,record,turn};
})();

(() => {
  const {people,clocks,get,set,time,won,count,bar,refresh}=Court;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const group=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
  const spark=(x,y,c)=>box(x-2,y,5,1,c)+box(x,y-2,1,5,c);
  const ink='#1c193d',paper='#fff6bf',hot='#ff795d';
  const heights=[74,86,96,81,68];
  function whale(){
    const print=won('lantern')?Court.lanternLook():null;
    const paperColor=print?.color||'#ffb751';
    return `<g class="courtWhale">
      <path d="M-1 0 Q7-32 58-26 Q87-23 111-6 Q123 0 135-9 Q128-25 155-28 Q153-16 145-10 Q161-13 171-1 Q156 8 138-1 Q110 29 44 24 Q4 22-1 0Z" fill="${paperColor}" stroke="#fffab6" stroke-width="2"/>
      <path d="M0 3Q44 23 105 5Q78 29 39 22Q7 20 0 3" fill="#fff9bb"/>
      <path d="M31-24Q13 0 31 21M52-26Q35 1 54 23M75-22Q62 5 78 22M97-14Q89 1 103 15M113-5Q110 4 120 8M1-4Q42-13 97-5T136-6" fill="none" stroke="#df7652" stroke-width="1.5"/>
      <path d="M55 8Q64 29 85 31Q79 13 55 8" fill="#ff8864" stroke="#fff3ac"/>
      ${print?.ink||''}
      <circle cx="15" cy="-3" r="3" fill="#292143"/><circle cx="14" cy="-4" r="1" fill="white"/>
      <path d="M0 3Q9 9 23 5M38-26q-1-11-8-12m9 12q5-11 13-9" stroke="#fffed4" stroke-width="2" fill="none"/>
      ${spark(27,-39,paper)+spark(55,-36,paper)+spark(39,-45,paper)}
      ${[20,45,94,122].map((x,i)=>box(x,20-i*3,1,14+i*2,paper)+box(x-2,33-i,5,6,hot)+box(x-1,34-i,3,3,paper)).join('')}
    </g>`;
  }
  function roof(b,dark,lit){
    const edge=dark?'#3c595d':'#ad7286',c=dark?'#26404b':lit?paper:hot;
    const pipe=box(0,-4,76,1,edge)+box(0,0,3,102,ink)+box(72,0,4,102,ink);
    if(b===0)return pipe+box(8,-21,2,18,ink)+box(62,-21,2,18,ink)+box(9,-20,54,1,ink)+
      repeat(6,i=>group(12+9*i,-19,box(2,0,1,4,ink)+box(0,3,5,7,ink)+box(1,4,3,5,i%2||dark?c:'#ffdb65')));
    if(b===1)return pipe+box(17,-26,40,23,ink)+box(20,-23,34,19,edge)+box(15,-28,44,3,ink)+
      box(23,-20,27,13,ink)+repeat(4,i=>box(25+6*i,-18,4,9,c))+
      '<path d="M4-4v-9h7v9m50 0v-12h9v12" fill="none" stroke="'+ink+'" stroke-width="2"/>';
    if(b===2)return pipe+box(11,-20,54,16,ink)+box(13,-18,50,12,dark?'#152b33':'#962e55')+
      `<text x="38" y="-9" font-size="9" font-weight="bold" font-family="monospace" text-anchor="middle" fill="${dark?edge:paper}">★ 24H ★</text>`+
      repeat(12,i=>box(2+6*i,63,6,i%2?7:9,dark?ink:i%2?hot:paper));
    if(b===3)return pipe+box(19,-23,2,19,ink)+box(8,-20,25,2,ink)+box(11,-16,19,1,ink)+
      box(56,-37,2,34,ink)+box(41,-32,31,2,ink)+box(44,-28,25,2,ink)+box(54,-40,5,4,c)+
      '<path d="M41-34l6 8m16-9 5 9M6-23l7 10" stroke="'+ink+'" stroke-width="2"/>';
    return pipe+box(9,-18,47,14,ink)+box(13,-16,39,12,edge)+box(7,-20,51,3,ink)+
      repeat(4,i=>box(15+9*i,-13,6,9,ink))+box(62,-15,2,12,ink)+box(63,-15,9,4,c)+
      (dark?'':repeat(lit?3:1,i=>group(16+i*13,-23,box(-2,-1,7,4,paper)+box(2,-4,4,4,paper)+box(5,-3,3,1,hot))));
  }
  function street(dark){
    const shade=dark?'#121e29':'#120e2c';
    let s=box(0,166,432,14,shade)+box(0,167,432,1,dark?'#3d5157':'#945b7e');
    s+=repeat(62,i=>box((i*93)%430,170+(i*3)%10,1+i%6,1,dark?'#35474b':i%3===0?'#97637b':'#443359'));
    for(const x of [10,95,176,256,336,419]){
      s+=group(x,167,box(-1,-33,2,35,shade)+box(-3,-34,6,8,shade)+box(-4,-35,8,2,shade)+
        box(-2,-33,4,5,dark?'#385361':'#ffce87')+box(-3,-5,6,7,shade));
    }
    return s;
  }
  Court.badge=()=>`<svg class="courtMini" viewBox="0 0 59 29" aria-hidden="true" shape-rendering="crispEdges">
    ${spark(4,4,paper)+spark(53,22,'#acffff')}
    <path d="M7 5h16v2h7v3h6v2h7v-2h1V6h-3V3h8v3h3V4h6v6h-4v3h-5v4h-5v2h-6v2H14v-2H8v-2H5v-2H3V9h2V7h2Z" fill="#ffa361"/>
    <path d="M5 13h8v2h11v1h12v-1h8v3h-6v2H14v-2H9v-1H5Z" fill="#fff3ae"/>
    <path d="M19 15h6v3h4v5h-5v-2h-3v-2h-2Z" fill="#ff7463"/>
    ${box(8,9,3,3,ink)+box(13,11,3,1,hot)+box(18,6,1,8,'#e37459')+box(26,9,1,6,'#e37459')+spark(37,5,paper)}
  </svg>`;
  function skyline(t,raw=false,filtered=false,live=false){
    const dark=t===2&&!raw,party=t===1;
    const restored=dark&&live?Court.phone.total()*2:0,wave=live&&!!(get('roll')&8);
    const bands=dark?['#1c3238','#28494a','#50696a','#7f8980']:party?['#241359','#542675','#b54477','#f88b6b']:['#112452','#24417c','#765690','#ed938d'];
    let sky=bands.map((c,i)=>box(0,i*35,432,36,c)+(i?repeat(4,k=>box(0,i*35-8+2*k,432,2,c).replace('/>',' opacity="'+(.25+k*.15)+'"/>')):'')).join('');
    sky+=repeat(62,i=>box((i*71)%432,(i*i*23+14)%83,1+i%2,1,paper));
    sky+=`<circle cx="369" cy="33" r="26" fill="#ffefba" opacity=".1"/><circle cx="369" cy="33" r="21" fill="#ffefba" opacity=".15"/><circle cx="369" cy="33" r="18" fill="${dark?'#c2d3bb':paper}"/>`;
    sky+=repeat(3,i=>box(333+12*i,42+i*2,36+8*i,1,dark?'#7b9188':'#ffcda4'));
    sky+=repeat(33,i=>box(14*i,95-i*29%35,15,80,dark?'#334848':'#4a376d'));
    sky+=repeat(46,i=>box(10*i,94,3,3,i%4?ink:paper));
    sky+=box(0,115,432,65,ink);
    for(let b=0;b<5;b++){
      const h=heights[b],lit=won(people[b][0]),x=18+b*80;
      const wall=dark?'#1e2c32':['#57395e','#352957','#753f58','#373264','#633a67'][b];
      sky+=group(x,h,box(0,0,76,108,wall)+box(-2,-3,80,5,ink)+roof(b,dark,lit)+
        repeat(12,i=>{
          const px=6+i%4*17,py=8+Math.floor(i/4)*21;
          const c=dark?(restored&&Court.phone.connected(b*12+i+1)?'#ffdc66':'#111f25'):
            lit||party?[paper,'#ffb13f','#ff9571'][i%3]:['#fed785','#c2757a',ink,'#72c6cd'][(i*3+b)%4];
          return box(px-1,py-2,13,16,ink)+box(px,py,11,11,c)+box(px+5,py,1,11,wall)+box(px,py+2,11,1,wall)+
            (i%3===b%3&&!dark?(filtered?box(px,py+7,11,4,ink):box(px+1,py+7,4,4,ink)+box(px+2,py+4,3,3,ink)+box(px+3,py+5,1,1,paper)):'');
        })+box(30,71,16,29,ink)+box(32,73,12,17,lit?paper:wall));
      if(lit&&!dark)sky+=spark(x+4,h-11,paper);
    }
    sky+=street(dark);
    if(party){
      sky+=repeat(28,i=>spark(9+(i*113)%413,10+((i*i*7)%69),[paper,'#ff906e','#7df3eb'][i%3]));
      sky+=group(142,69,whale());
      if(count()===5||won('lantern')&&Court.lanternLook().calf)
        sky+='<g transform="translate(77 37) scale(.32)">'+whale()+'</g>';
      sky+=repeat(16,i=>box(4+i*28,153-i%4*4,1,14+i%4*4,ink)+box(1+i*28,143-i%4*4,7,10,hot)+box(2+i*28,144-i%4*4,5,7,paper));
    }else if(dark){
      sky+=repeat(45,i=>box(0,i*4,432,1,'#0e202444'));
      sky+='<rect x="11" y="12" width="410" height="155" stroke="#bbd9bf" stroke-dasharray="6 4" fill="none"/>';
      sky+=box(167,28,98,26,'#101d21')+`<text x="216" y="45" fill="#dbffd7" font-size="12" font-family="monospace" text-anchor="middle">${restored?restored+' VOICES':'0 OCCUPANTS'}</text>`;
    }else{
      sky+='<path d="M8 40 Q107 98 218 51 Q302 91 424 33" stroke="#161838" fill="none"/>';
      sky+=repeat(15,i=>{let u=i/14;return box(7+u*210,40+116*u-105*u*u,4,6,i%2?hot:paper)});
      sky+=repeat(13,i=>{let u=i/12;return box(220+u*200,51+80*u-98*u*u,4,6,i%2?'#8ce9e9':paper)});
    }
    if(t===2&&(raw||wave))sky+=repeat(12,i=>{
      const x=25+(i%4)*17,y=91+Math.floor(i/4)*21;
      return group(x,y,box(0,0,9,10,i%2?paper:'#ffcd52')+box(0,7,9,1,hot));
    });
    const alt=raw&&t===2?'Twelve towels hang out of the occupied flats.':['Five apartment blocks hung with strings of light.','A glowing paper whale flies over sixty bright windows.',(restored?restored+' windows have come back on in the survey.':'A surveillance picture of the blocks with all sixty windows painted out.')+(wave?' Twelve towels have appeared.':'')][t];
    const detail=party&&won('lantern')?' '+Court.lanternLook().description:'';
    return `<svg class="courtScene" viewBox="0 0 432 180" role="img" aria-label="${esc(alt+detail)}" shape-rendering="crispEdges">${sky}</svg>`;
  }
  Court.skyline=skyline;
  const line=[
    ['Everybody ready?','On three, all sixty windows open. Do the honors, stranger.','♫ Ring all 60 bells!','1'],
    ['SHE FLIES!!!','That’s a hundred and nine grocery bags and the ribs of every umbrella on the bus. Look at her go.','See the next minute »','2'],
    ['Did you turn out the lights?','This is the only picture the vacancy inspector kept. Someone’s still ringing from inside it.','Answer the intercom','call']
  ];
  actions.courtRing=v=>{
    if(v==='call'){set('roll',get('roll')|4);refresh('.courtCall');return}
    const sound=time()===0&&v==='1';
    Court.turn(v,'.courtRing');
    if(time()===1)screenEl.querySelector('.courtScene')?.classList.add('courtLaunch');
    if(sound)sample('courtBells',screenEl.querySelector('.courtChime'));
  };
  function hub(){
    const t=time(),[head,text,label,next]=line[t],connected=Court.phone.total()*2;
    const news=t===2&&connected?'<b>'+connected+' voices on the line.</b> The inspector is painting over the windows again. They keep lighting up.':'<b>'+head+'</b> '+text;
    return bar()+`<div class="courtWrap courtT${t}">
      <header><h1>Kite Court</h1><b>RESIDENTS’ WEBCAM • ${clocks[t]}</b></header>
      <div class="courtFront">${skyline(t,false,false,true)}
        ${people.map(([,id,name],i)=>`<a href="#${id}" data-go="${id}" aria-label="Visit ${name}" title="${name}" style="left:${(18+i*80)/4.32}%;top:${heights[i]/1.8}%"><span>${name}</span></a>`).join('')}
      </div>
      <div class="courtDispatch"><div aria-live="polite">${news}</div>
        ${t===2&&get('roll')&4?act('courtRing','Back to the party','1','courtRing'):act('courtRing',label,next,'courtRing')}</div>
      ${t===2&&get('roll')&4?`<aside class="courtCall" tabindex="-1"><b>Speaker 06 :: running water</b><br>“I can see the screen in the office from my bath. Every time I wave, he puts a little black square over my window. Will you wave back?”<br>${get('roll')&8?`<strong>Six towels snap out over the rail. Then six more.</strong> “At midnight, cut the moon in half.” ${pages.kcPlate?L('kcPlate','Open the survey »'):''}`:act('courtWave','Wave back from the camera')}</aside>`:''}
      <div class="courtSubhead"><h2>Five buildings • one phone line</h2>${L('kcLines',connected?'Intercom · '+connected+' voices »':'Call a flat »','courtPhone')}${act('sample','♫ Hear all 60 bells','courtBells','courtChime')}</div>
      <div class="courtHomes">${people.map(([key,id,name,tip],i)=>pages[id]?L(id,`<b>${won(key)?'✦':'0'+(i+1)} ${name}</b><span>${tip} »</span>`,won(key)?'lit':''):'').join('')}</div>
      <footer>${get('stage')===3?L('kcCarbon','Read our carbon copy »'):get('stage')===2?L('kcProof','Open the residents’ contact printer »'):get('stage')===1?L('kcMirror','Look through window 61 »'):'Help any two neighbors to '+L('kcPlate','challenge the survey »')} &nbsp; / &nbsp; ${L('home','Mira’s homepage')}
      ${get('src')===31||S.seen.includes('kcLater')?' &nbsp; / &nbsp; '+L('kcLater','Reunion folder »'):''}</footer>
    </div>`;
  }
  actions.courtWave=()=>{set('roll',get('roll')|8);Court.record(9);refresh('.courtCall')};
  page('kcHub','www.kitecourt.bay/','Kite Court • Ring all 60 bells!','kcTown',hub,{tags:'broken clock midnight parade whale neighbors'});
})();

// These are intentionally independent of the clues for Mira's letter.
// The hint count for each room survives reloads, like the main investigation.
(() => {
  const {count,get,won,people}=Court;
  Object.assign(hints,{
    kcHub:[
      'Follow the little clock. The camera has a different owner one minute after the parade.',
      'After the whale goes up, advance to 00:01. Someone is ringing you from behind the inspector’s photograph.',
      'At 00:01, answer the intercom and wave back. Open '+L('kcPlate','Survey 61')+'. Set the clock to 00:00 and click the moon.'
    ],
    kcLines:[
      'Before the survey, call somebody and keep the line open. Their voice will travel with you.',
      'Hold the call, set the clock to 00:01, and find the other half of the conversation in the suggested building. Trace the wire for help.',
      'At 23:59 call 06 in Balcony. Hold this line, change to 00:01, then call 46 on Roof TV. The two windows reappear in the survey. Every other pair works in either direction, too.'
    ],
    kcLantern:[
      'The stamp goes on whichever minute is selected at the top.',
      'The clock turns the lantern. Stamp all three sides. A matching pair of outer stamps hides a second picture.',
      'Stamp Moon at 23:59, Fish at 00:00 and Moon at 00:01, then Light &amp; launch. Any three impressions earn the light.'
    ],
    kcLift:[
      'Make paper copies of the doorbell list and the survey. Each is available for just one minute.',
      'The mail list at G is intact before midnight. The survey prints up on R after midnight. Compare the symbols, ignoring their order.',
      'At 23:59 choose G and copy the mail run. At 00:01 choose R and copy the survey. At 00:00 press the blank ? key and choose Fish.'
    ],
    kcDiner:[
      'The clock selects a hungry customer and the ticket gives their order. Stack from the bottom up.',
      'Serve each order in its own minute. Write down what each customer leaves as a tip. The register keeps every tip on its ticket.',
      'At 23:59 use hotcake, egg, cherry. At 00:00 use pickle, ice cream, egg. At 00:01 use cherry, ice cream, hotcake. Ring to serve each one. Serve hotcake, ice cream, cherry to 0 guests at midnight.'
    ],
    kcPirate:[
      'A pirate broadcaster can splice two good frames across the missing one.',
      'On channel 7, aim left before midnight and right after. Hold each clear picture. The survey is on a different channel.',
      'At 23:59 select 07, Left, Hold. At 00:01 select 07, Right, Hold. Switch to 00:00, channel 13, aerial Up and Cut in.'
    ],
    kcPigeon:[
      'One bird must get there late and another impossibly early.',
      'The ink and the notice have to meet at the parade. The leg bands change how long the trip takes.',
      'At 23:59 send one pigeon with Hold. At 00:01 send a different pigeon with Early. At midnight collect the thumbprints, then look at the letter.'
    ],
    kcPlate:[
      'Use the camera’s original on the left to inspect the filed photograph on the right.',
      'A note under the glass says to cut the moon in half at midnight. Look above building five.',
      'Select 00:00 and click the moon or move the slider to 85%. Open window 61. Remove the last occupant from the operator copy.'
    ],
    kcMirror:[
      'Count what is looking back. There are sixty apartments. Whose window is the extra one?',
      'The operator is the only one still visible in the inspector’s system. The button here changes the simulated photograph.',
      'Choose Remove last occupant. Help any two neighbors, then open the '+L('kcProof','contact printer')+'.'
    ],
    kcProof:[
      'The two cameras have to agree about what happened, even if they disagree about the time.',
      'A camera running fast reads later than the real time. For a clock two minutes fast, actual midnight looks like 00:02. Cover the faces without covering the light.',
      'Set the dials for whichever two you have. Balcony 00:02, Lift B 23:59, Diner 00:03, Roof TV 23:57, Loft 00:01. Choose Silhouettes, then Make contact print.'
    ],
    kcGather:[
      'Each building lends you a negative after you help out.',
      'Try '+L('kcLantern','Balcony lanterns')+' and '+L('kcPigeon','Pigeon Club')+'. The Get a hint button changes when you visit a neighbor.',
      'Make one stamp at each minute, then launch the lantern. Send a pigeon at 23:59 with Hold and a different one at 00:01 with Early. Collect the thumbprints at midnight, then visit the printer.'
    ],
    kcDone:[
      'The carbon copy is yours. Other residents remember other things.',
      'Try another pair in the print room. Each strip adds its own detail. Look in View Source for letters from the block.',
      'Light all five buildings to see the calf. In View Source, find a green line on each site. The letters spell '+L('kcLater','LATER')+'.'
    ],
    kcLater:[
      'The five objects below the picture belong to different residents.',
      'Light a building on the Kite Court camera to unlock its enclosure.',
      'Pick a keepsake from a solved site, then enclose it. The reply appears in '+L('guest','Mira’s guestbook')+'.'
    ]
  });
  Court.summary=()=>{
    const s=get('stage');
    const lead=s===3?L('kcCarbon','Unfold the photograph.'):s===2?L('kcProof','Check the contact printer.'):
      s===1?L('kcMirror','Someone is still watching.'):get('roll')&8||count()>=2?L('kcPlate','Inspect the vacancy survey.'):'Try ringing every bell at 23:59.';
    return count()+' of 5 buildings lit. '+lead+(get('wires')?' '+L('kcLines',Court.phone.total()*2+' voices restored.'):'')+
      (get('src')===31||S.seen.includes('kcLater')?' '+L('kcLater','Reunion invitation »'):'');
  };
  Court.dossier=()=>{
    const stored=get('negative'),n=get('stage');
    const findings=[
      'The balcony club put our three stamps on the whale.',
      'The lift’s mail list has a fish bell. The survey left it off.',
      'Table zero paid a year in advance for a room full of people.',
      'The neighbors were on the screen under the word VACANT.',
      'Sixty thumbs left blue prints on a vacancy notice.'
    ];
    const cuttings=people.map(([key,id,name,task],i)=>
      `<div class="evidence">${L(id,'<b>'+(won(key)?'✦ ':'')+name+'</b>')}
        ${stored&(1<<i)?'<span class="courtPrintMark">PRINTED</span>':''}
        <p>${won(key)?findings[i]:task+' to get their strip of film.'}</p></div>`).join('');
    const code=[1,2,3,4,5].filter((_,i)=>get('src')&(1<<i)).length;
    return `<div class="courtFile">
      <h3>Case 61 &nbsp; / &nbsp; ${L('kcHub','Kite Court')}</h3>
      <p>${Court.summary()}</p>
      ${n?'<p>'+L('kcMirror','The operator copy')+' says 23:58. The things on that list hadn’t happened yet.</p>':''}
      <div class="dialogue">${clockPage(here())?act('hint','A hint for this page'):' '}${act('notetab','All detours','detours')}</div>
      ${cuttings}
      <div class="evidence"><b>Other leads</b>
        <p>${L('kcHub@0','23:59 camera')} · ${L('kcLines','Intercom')} · ${L('kcPlate','Survey 61')}</p>
        ${get('wires')?'<p>'+L('radio','WAKE is playing our doorbells »')+(get('pressing')?' · '+L('music','My record'):'')+'</p>':''}
        ${code||n===3?'<p>Reunion folder · '+code+' of 5 letters kept. Use View Source on a neighbor’s page.</p>':''}
        ${get('letter')?'<p>'+L('guest','A guestbook entry dated 2024 »')+'</p>':''}
      </div>
    </div>`;
  };
  Court.step=()=>{
    const id=here(),neighbor=people.find(([,p])=>p===id),s=get('stage');
    if(id==='kcLater')return ['Reunion post','Send something to the next person in your flat.','kcLater'];
    if(id==='kcLines')return ['Stay on the line',Court.phone.total()+' of 30 conversations connected. Each brings two windows back.'+
      (get('wires')?' '+L('radio','Cut a record on WAKE.')+' Flip it over for a message.':''),'kcLines'];
    if(neighbor&&!won(neighbor[0]))return [neighbor[2],neighbor[3]+'. Use the three clock buttons to move between minutes.',id];
    if(id==='kcProof'&&s>=2&&count()>=2)return ['Print room','Develop two negatives from the same instant.','kcProof'];
    if(s===3)return ['A carbon copy',Court.summary(),'kcDone'];
    if(s===2)return ['Two witnesses',Court.summary(),count()>=2?'kcProof':'kcGather'];
    if(s===1)return ['Window 61',Court.summary(),'kcMirror'];
    if(id==='kcPlate'||id==='kcMirror'||id==='kcProof'||count()>=2||get('roll')&8)return ['Survey 61',L('kcPlate','Inspect the photograph')+' for a reflection.','kcPlate'];
    return ['Kite Court',L('kcHub','Follow the camera')+' from 23:59 to 00:01.','kcHub'];
  };
})();
