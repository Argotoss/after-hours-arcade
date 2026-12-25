(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const initials = [
    {id:'crumb', name:'Crumb', species:'Toast kitten', intro:'Purrs like a toaster. Smells faintly of Sundays.', stats:[4,3,2],
      hello:'Crumb kneads the dock. A little square of butter falls out.',
      reacts:['The seeds come back out as tiny, perfect slices of toast.','Crumb wins a staring contest with the ball. The ball blinks first.','A small purr comes out of every radio in town.']},
    {id:'bloop', name:'Bloop', species:'Star newt', intro:'Picks up radio stations that don’t exist yet.', stats:[2,4,3],
      hello:'Bloop tunes in to your heartbeat. Apparently it’s a hit.',
      reacts:['Bloop swallows a strawberry. The radio starts playing jam.','The ball goes into orbit. The moon requests a turn.','A tiny station signs on. It’s broadcasting your next dream.']},
    {id:'velvet', name:'Velvet', species:'Pocket bat', intro:'Sleeps upside down in your bookmarks.', stats:[3,2,4],
      hello:'Velvet opens a wing. There’s a tiny, folded-up night inside.',
      reacts:['A single pink fang comes in. It’s shaped like a heart.','Velvet teaches the ball to fly. Now it won’t come down.','Velvet snores in Morse code. It spells “FIVE MORE MINUTES.”']}
  ];
  const acts=['snack','play','dream'];
  const labels=['Snack','Play','Dream'];
  const forms={
    rex:{key:'00',name:'Sundae Rex',description:'A tiny roar. Then a cherry lands on top. The ice age starts all over again.',hint:'Two helpings of the same fruit.',trick:'Sneezes rainbow sprinkles. One lands in your shoe.'},
    gumball:{key:'01',name:'Gumball Kid',description:'The ball pops open. Inside are 300 smaller, considerably stickier balls.',hint:'Something sweet and something round.',trick:'A little knob turns. Out rolls last Tuesday.'},
    whale:{key:'02',name:'Pillow Whale',description:'The tide yawns and lifts a whole island of blankets off the water.',hint:'A midnight snack, then lights out.',trick:'Blows a cloud in the exact shape of your favorite pillow.'},
    skate:{key:'11',name:'Rocket Skate',description:'A sonic boom shakes the bait shop. The wheels haven’t even touched the pier.',hint:'Two rounds of catch.',trick:'Leaves two perfect skid marks on the moon.'},
    jelly:{key:'12',name:'Disco Jelly',description:'Someone plugs in the ocean. Every fish in the bay starts dancing in time.',hint:'One last game before bed.',trick:'Turns the lighthouse into a disco ball. Sorry, ships.'},
    moth:{key:'22',name:'Moon Moth',description:'A silver cocoon splits open. There’s a second moon in the sky for a moment.',hint:'A dream inside a dream.',trick:'The stars rearrange themselves into a very bad portrait of you.'}
  };
  const formIds=Object.keys(forms);
  const looks={
    crumb:'An orange kitten with toast ears, a striped tail and a pat of butter on its head.',
    bloop:'A turquoise newt with six pink gills and a little gold antenna.',
    velvet:'A lavender bat in a pink bow, with a tiny crescent on its forehead.',
    rex:'A pink dinosaur with a cherry and whipped cream on its head.',
    gumball:'A red gumball machine with a glass belly full of candy.',
    whale:'A lilac whale blowing a cloud from its spout.',
    skate:'A blue ray in a racing helmet with wheels and a rocket.',
    jelly:'A jellyfish in a mirror-ball cap with pink and turquoise tentacles.',
    moth:'A purple moth with moon markings and starry mint wings.'
  };
  const crossing={
    rex:['A little bridge of ice stretches out behind us.','The last scoop melts just as we step off.'],
    gumball:['Each gumball marks a turn in the fog.','A tiny coin drops out. It’s a bus token for campus.'],
    whale:['The night-light curls up in a soft fold of cloud.','A sleepy tail flick sends us over the rooftops.'],
    skate:['Two warm tire tracks cross the cold water.','The wheels squeak to a stop on the windowsill.'],
    jelly:['The tentacles light up one by one.','The dorm windows blink to the beat.'],
    moth:['The wings catch a little of the moon.','A silver shadow slips under the door.']
  };
  const members=[
    {handle:'soda_pop',id:'rex',name:'Sherbet',stamp:'06.18.02',stats:[6,3,2],event:'Crunch',post:'mine ate the high score table. i still have the receipt.',tip:'Two snacks will do it. Even the bat likes berries.'},
    {handle:'kickflip88',id:'skate',name:'Skid',stamp:'07.31.02',stats:[3,6,3],event:'Bounce',post:'found a shortcut between screens. only grown pets fit through. go figure.',tip:'Play twice for the biggest bounce.'},
    {handle:'soft_static',id:'moth',name:'Lullaby',stamp:'08.28.02',stats:[2,4,6],event:'Dream',post:'last night before the club closes. porchlight, leave a light on for the ones nobody picked?',tip:'Try a double dream. You can’t oversleep here.'}
  ];
  const base=()=>({starter:-1,care:[],album:{},ribbons:[],stage:0,steps:0,ending:'',carrier:null,hits:34862,style:'',visit:0});
  const saveKey='bellwether.dialup-pets.2004.v1';
  let saves=true;
  function recover(){
    try{
      const cached=localStorage.getItem(saveKey);
      if(!cached)return base();
      const p=JSON.parse(cached);
      const validIndex=v=>Number.isInteger(v)&&v>=0&&v<3;
      if(!(p.starter===-1||validIndex(p.starter))||!Array.isArray(p.care)||p.care.length>2||!p.care.every(validIndex)
        ||!Array.isArray(p.ribbons)||!p.ribbons.every(validIndex)||!p.album||!Object.entries(p.album).every(([k,v])=>formIds.includes(k)&&validIndex(v))
        ||![0,1,2,3,4].includes(p.stage)||![0,1,2,3].includes(p.steps)
        ||!['','stars','lamp'].includes(p.ending)||!Number.isSafeInteger(p.hits)||!Number.isSafeInteger(p.visit)
        ||!['','comet','hearts','bubbles'].includes(p.style)
        ||(p.stage>0&&(!validIndex(p.carrier?.starter)||!formIds.includes(p.carrier?.id))))return base();
      return {...base(),...p};
    }catch{ saves=false;return base(); }
  }
  let state=recover();
  function save() {
    try{localStorage.setItem(saveKey,JSON.stringify(state));}catch{saves=false;}
  }
  let view='dock', reaction='',fresh=false,wrong='',sound=false,audio,timer,blinkEnd;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const current=()=>initials[state.starter];
  const which=care=>formIds.find(id=>forms[id].key===care.slice().sort().join(''));
  const grown=()=>which(state.care);
  const artId=()=>grown()||current()?.id;
  const species=()=>forms[grown()]?.name||current()?.species;
  const stats=()=>current().stats.map((s,i)=>s+state.care.filter(n=>n===i).length*2);
  const slots=()=>Object.keys(state.album).length;
  const escape=txt=>String(txt).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function canvas(art,type,w,h,cls='',alt='',data=''){
    return `<canvas width="${w}" height="${h}" data-art="${art}" data-type="${type}" class="${cls}" ${alt?`role="img" aria-label="${escape(alt)}"`:'aria-hidden="true"'} ${data}></canvas>`;
  }
  const ic=(type)=>canvas('icon',type,18,18,'icon');
  const sprite=(id,cls='sprite',alt='',item='')=>canvas('pet',id,56,56,cls,alt,`data-item="${item}"`);
  const btn=(go,label,cls='button',more='')=>`<button class="${cls}" data-go="${go}" ${more}>${label}</button>`;
  const panel=(type,title,contents,tail='',cls='')=>`<section class="pane ${cls}"><div class="bar">${ic(type)}<h2>${title}</h2>${tail}</div>${contents}</section>`;
  const chip=txt=>`<span class="chip">${txt}</span>`;
  const stamp=()=>`<span class="stamp">${slots()} / 6 forms</span>`;
  const line=(from,msg)=>`<div class="chat"><b>${from}</b> ${msg}</div>`;
  const contactLabel=()=>state.stage===0?'View profile':state.stage===4?'Read postcard':state.stage===1?'Read new mail':'Resume delivery';
  const badges=()=>state.ribbons.map(i=>`<span class="ribbon r${i}">${ic('club')} ${members[i].event}</span>`).join('');
  const carrier=()=>initials[state.carrier.starter];
  const path=()=>{
    if(!state.carrier)return [];
    const key=forms[state.carrier.id].key;
    const first=(Number(key[0])+state.carrier.starter)%3, shift=key[0]===key[1]?1:2;
    return [first,(first+shift)%3,(first+shift*2)%3].map(i=>acts[i]);
  };
  const route=()=>path().map(id=>labels[acts.indexOf(id)]).join(', then ');
  function nav(){
    $('nav').innerHTML=[['dock',current()?'My pet':'Adopt'],['club','Fan club'],['book','Album'],['mail','Inbox']].map(([id,title])=>
      btn(id,`${ic(id)}<span>${title}</span>${id==='mail'&&state.stage===1?'<b class="ping">1</b>':''}`,'tab',view===id||(view==='adopt'&&id==='dock')?'aria-current="page"':'')).join('')+
      btn('audio',`${ic(sound?'sound':'mute')}<span>Sound ${sound?'on':'off'}</span>`,'tab audio',`aria-label="Sound ${sound?'on':'off'}" aria-pressed="${sound}"`);
  }
  function sidebar() {
    const found=state.stage===4;
    const upper=`<div class="online">
      <div class="number"><i class="led"></i><b>${found?'2':'1'} online</b> <span>/ 2,048 members</span></div>
      <button class="contact" data-go="profile">
        <span class="avatar">${sprite('wick')}</span>
        <span><strong>porchlight</strong><small>${['“is anybody here?”','“you have mail!”','“room 314, please”','“we made it!”','“ten more minutes”'][state.stage]}</small></span>
      </button>
      ${found?btn('roomie','<span class="led"></span> room314 &nbsp; <small>JUST JOINED</small>','link joined'):''}
      ${btn(state.stage?'mail':'profile',contactLabel()+' »','link')}
      </div>`;
    let lower;
    if(state.stage>0&&state.stage<4&&view!=='mail'){
      lower=panel('mail','Special delivery',`<div class="weekly alert">
        ${sprite('wick','mascot')}<b>To Room 314</b><p>One little light needs a lift across the bay.</p>
        ${btn('mail',contactLabel()+' »','button gold')}</div>`,'','peach');
    }else if(view==='mail'||view==='club'||view==='book'){
      lower=panel('heart',current()?'Your pet':'Empty dock',`<div class="weekly">
        ${current()?`${sprite(artId(),'mascot')}<b>${current().name}</b><small>${species()}</small>${btn('dock','Back to the dock »','link')}`:
          `${sprite('bloop','mascot')}<b>Guest pass</b><small>Adoptions still work!</small>${btn('dock','Meet the pets »','link')}`}
      </div>`,'','peach');
    }else{
      const m=members[2];
      lower=panel('club','Pet of the week',`<div class="weekly">
        <div class="winner">${sprite(m.id,'mascot drift','A turquoise moth with stars on its wings')}${ic('star')}${ic('star')}</div>
        <b>${m.name}</b><small>Moon Moth • @${m.handle}</small>
        ${btn('club',current()?'Compare your pet »':'Visit the fan club »','link')}
        </div>`,'','peach');
    }
    $('side').innerHTML=panel('bubble','Who’s online?',upper,'','mint')+lower;
  }
  function adoption(){
    const cards=initials.map((s,i)=>`<button class="card c${i}" data-go="pick:${i}" aria-label="Adopt ${s.name}, ${s.species}. ${looks[s.id]} ${s.intro}">
      <span class="art">${canvas('sky',i,96,72,'panorama')}${sprite(s.id,'starter drift')}</span>
      <strong>${s.name}</strong><span class="breed">${s.species}</span><span class="intro">${s.intro}</span>
      <span class="pick">Adopt ${s.name} <i>»</i></span>
      </button>`).join('');
    return panel('heart','Adoption dock',`<div class="adopt">
      <h3>Who’s coming home with you?</h3>
      <p>Pick a pal. Two care choices will reveal a surprise evolution!</p>
      <div class="cards">${cards}</div>
      <div class="notice">${current()?btn('dock','‹ Keep playing with '+current().name,'link'):'<b>Site notice</b> The club closed in 2002. One member never logged off.'}</div>
    </div>`,stamp(),'primary');
  }
  const actionButtons=(mode)=>`<div class="actions">${acts.map((id,i)=>btn(mode+':'+i,`${ic(id)}<span>${labels[i]}</span><kbd>${i+1}</kbd>`,'button action a'+i)).join('')}</div>`;
  function dock(){
    if(!current())return adoption();
    const id=grown(),form=forms[id],s=current();
    const item=id?'':acts[state.care[0]]||'';
    const care=state.care.map(i=>ic(acts[i])).join('');
    const msg=reaction||form?.description||(state.care.length?s.reacts[state.care[0]]:s.hello);
    const stage=`<div class="habitat ${state.style}">
      ${canvas('dock','',288,92,'panorama','A lantern-lit pier at sunset')}
      <span class="tagname">${ic('heart')}${species()}</span>
      ${state.stage===4?sprite('wick','visitor drift','Porchlight is visiting')+'<span class="keepsake">'+ic(state.ending==='stars'?'star':'lamp')+'</span>':''}
      ${state.style?'<i class="fx"></i>':''}
      ${btn('pat',sprite(artId(),'heroPet drift','',item),'petTarget '+(fresh?'pop':''),`aria-label="Pet ${s.name}. ${looks[artId()]}" title="Pet ${s.name}"`)}
      ${fresh?'<i class="confetti"></i>':''}
      <span class="progress" aria-label="${state.care.length} out of two care choices">${care}${[0,1].slice(state.care.length).map(()=>'<i>?</i>').join('')}</span>
      </div>`;
    const next=state.stage===0?null:btn('mail',ic('mail')+(state.stage===1?'Open new mail':state.stage===4?'Postcard':'Keep going'),'button gold');
    const strip=id?
      `<div class="actions grown">${next}${btn('club',ic('club')+'Compare','button cool')}${btn('retry','Grow again','button')}</div>
      <div class="notice">${btn('adopt','Adopt another','link')} <span>•</span> ${btn('book',slots()+' of 6 forms found','link')}</div>`:
      `${actionButtons('care')}<div class="notice">${state.care.length?'Pick one more! Repeats count.':'Pick any two activities. Repeats count.'} &nbsp; ${btn('adopt','Switch pet','link')}</div>`;
    return panel('dock',s.name+'’s dock',`<div class="content play">
      ${stage}
      <div class="speech" role="status">${id&&!reaction?'<b>'+s.name+' evolved into a '+form.name+'!</b> ':''}${msg}</div>
      ${strip}
    </div>`,chip(id?'Fully grown':'Care '+state.care.length+' / 2'),'primary');
  }
  function club(){
    const mine=current(), mineStats=mine?stats():[];
    const rows=members.map((m,i)=>{
      const won=state.ribbons.includes(i);
      return `<div class="member">
        ${sprite(m.id,'mini',m.name+', '+forms[m.id].name)}
        <div class="byline"><b>${m.name}</b> <span>@${m.handle}</span><p>“${m.post}”</p></div>
        <div class="score"><strong>${m.event} &nbsp; ${m.stats[i]}</strong>${btn(mine?'vs:'+i:'dock',won?ic('club')+' Rematch':mine?'Compare »':'Adopt first','button small '+(won?'gold':''))}</div>
      </div>`;
    }).join('');
    return panel('club','Fan club',`<div class="content community">
      <div class="info">${mine?`<b>${mine.name}’s scores</b> ${mineStats.map((n,i)=>'<span>'+members[i].event+' <b>'+n+'</b></span>').join('')}`:'<b>Final standings</b> Adopt a pal to challenge a record.'}</div>
      ${rows}
      <div class="notice">${state.ribbons.length===3?btn('prize','★ All three ribbons! Pick a dock effect »','link'):'Tie or beat each record to earn a ribbon. Scores are from 2002.'}</div>
    </div>`,chip(state.ribbons.length+' / 3 ribbons'),'primary');
  }
  function album(){
    const cards=formIds.map((id,i)=>{
      const f=forms[id],found=id in state.album;
      return btn('entry:'+id,`<span class="folioN">0${i+1}</span>${sprite(id,found?'folioPet':'folioPet secret')}
        <strong>${found?f.name:'?????'}</strong><span>${found?'Read entry':'Get a clue'}</span>`,'folio '+(found?'found':'locked'));
    }).join('');
    return panel('book','Evolution album',`<div class="content album">
      <div class="info">${slots()===6?'<b>Full set!</b> Pick any form to bring it back to the dock.': '<b>Six shapes, three activities.</b> Order doesn’t matter. Repeats count!'}</div>
      <div class="folios">${cards}</div>
      <div class="notice">${btn(current()?'retry':'dock',current()?'Try a new pair with '+current().name+' »':'Pick a pal »','link')} <span>•</span> ${btn('adopt','See all starters','link')}</div>
      </div>`,stamp(),'primary');
  }
  function mail(){
    switch(state.stage) {
      case 0:
        return panel('mail','Guest inbox',`<div class="content note">
          <div class="letterhead">${ic('mail')} <b>Welcome to Bellwether Bay!</b></div>
          <div class="paper">
            <h3>We’ve left the dock open.</h3>
            <p>The club has closed. Our pets still need good homes.</p>
            <p>Give yours two treats, two games, two naps, or a mix. Grown pets can carry mail between computers.</p>
            <p class="from">— The old dock office, August 2002</p>
          </div>${btn('dock',current()?'Back to '+current().name+' »':'Adopt a pet »','button gold')}
          </div>`,chip('1 saved'),'primary');
      case 1:return letter();
      case 2:return mapView();
      case 3:return arrival();
      case 4:return ending();
    }
  }
  const carrierStamp=()=>`<div class="letterhead">${sprite('wick','mailAvatar')}<b>porchlight</b><i class="led"></i><small>Aug 28, 2004</small></div>`;
  function letter(){
    return panel('mail','One new message',`<div class="content note">
      ${carrierStamp()}
      <div class="paper">
        <h3>can i hitch a ride?</h3>
        <p>i’m the night-light my human adopted in 1997. when the club closed, i promised to keep the dock lit.</p>
        <p>she took the good computer to college this morning. i’m still in the old one in the hall.</p>
        <p>can ${carrier().name} carry a copy of my light? she taped this to my screen.</p>
      </div>
      ${btn('open',ic('mail')+'Open room314.gif »','button gold')}
      </div>`,chip('9:14 PM'),'primary');
  }
  function mapView(){
    const track=state.steps===0?carrier().name+' the '+forms[state.carrier.id].name+' • Follow left to right':crossing[state.carrier.id][state.steps-1];
    const texts=[
      'she drew the path in our old code. start at the computer and follow the pictures to her dorm.',
      'her feet didn’t touch the floor when we met. she had 23 glow stars over her bed. she left the lamp on “so you won’t be scared.”',
      'when i said i was fine in the dark, she’d whisper, “just five more minutes?”'
    ];
    return panel('mail','room314.gif',`<div class="content trail">
      ${canvas('map','',232,62,'route','Paper map from the old computer to the dorm. Follow '+route()+'.')}
      <div class="talk">${sprite('wick','speaker')}<p><b>porchlight</b> ${texts[state.steps]}</p></div>
      <div class="clue ${wrong?'oops':''}">${wrong||track+' • '+state.steps+' / 3 stops'}</div>
      ${actionButtons('step')}
      <div class="notice">${btn('hint','Read the pictures','link')} <span>•</span> ${btn('letter','Reread note','link')}</div>
      </div>`,chip('To Room 314'),'primary');
  }
  function roomPicture(on){
    return canvas('room','',228,88,'roompic '+(on&&state.ending==='stars'?'starry':''),on?
      'The two pets glow on a dorm-room computer beside the '+(state.ending==='stars'?'stars on the wall.':'warm light of a bedside lamp.'):'A half-unpacked dorm room. A blank computer and a little lamp on a desk.');
  }
  function arrival(){
    return panel('mail','Room 314',`<div class="content last">
      ${roomPicture(false)}
      <div class="talk">${sprite('wick','speaker')}<p><b>porchlight</b> there’s her key in the door. quick, ${carrier().name}. the lamp from home or the glow stars from her ceiling?</p></div>
      <div class="actions finalpick">${btn('finish:lamp',ic('lamp')+'Light the lamp','button gold')}${btn('finish:stars',ic('star')+'Put up the stars','button cool')}</div>
      </div>`,chip('Connected'),'primary');
  }
  function ending(){
    const lamp=state.ending==='lamp';
    const reply=lamp?'there you are. i’ve been telling everyone all day that i’m fine in the dark.':'my old ceiling! all 23. you even put the crooked one back.';
    return panel('heart','A light in Room 314',`<div class="content last">
      ${roomPicture(true)}
      <div class="transcript">${line('room314',reply)}${line('porchlight','five more minutes?')}${line('room314','maybe ten.')}</div>
      <div class="postlinks">${btn('dock',ic('heart')+'Back to '+(current()?.name||'the dock'),'button gold')}${btn('again','Try the other ending','link')}</div>
      </div>`,chip('2 online'),'primary');
  }
  function render(focus=true,announcement=''){
    const main=$('main');
    nav();
    main.innerHTML=({dock,adopt:adoption,club,book:album,mail})[view]();
    sidebar();
    $('digits').textContent=String(state.hits).padStart(6,'0').slice(-6);
    Art.render(document.body,{steps:state.steps,path:path(),on:state.stage===4,form:state.carrier?.id,stars:state.ending==='stars'});
    const heading=main.querySelector('h2');
    heading.id='scene-title';
    main.setAttribute('aria-labelledby','scene-title');
    const caption=heading.textContent;
    document.title=caption+' · Dial-Up Pets!';
    fresh=false;
    if(focus){
      main.focus({preventScroll:true});
      const b=main.getBoundingClientRect();
      if(b.top<0||b.top>window.innerHeight*.55) $('nav').scrollIntoView({block:'start'});
    }
    const latest=main.querySelector('.talk p, .transcript, .speech, .paper')?.textContent.trim();
    const clue=main.querySelector('.clue')?.textContent;
    $('announcement').textContent=announcement||[caption,latest,clue].filter(Boolean).join('. ');
    save();
  }
  function show(title,contents,ico='star'){
    const d=$('modal');
    d.innerHTML=`<div class="bar">${ic(ico)}<h2 id="modal-heading">${title}</h2>${btn('close','×','x','aria-label="Close dialog"')}</div>
      <div class="dialogBody">${contents}</div>`;
    Art.render(d);
    if(!d.open)d.showModal();
  }
  function close(){if($('modal').open)$('modal').close();}
  function profile(){
    const early=state.stage===0;
    const desc=[
      'i promised i’d stay till the last little one found a home. tonight i could use a grown pet with room for one small passenger.',
      'i sent you a note! it should be under the little envelope.',
      'we’re somewhere over the water. the map is holding up.',
      'she brought the lamp. i knew she would.',
      'one light here, one there. nobody gets left in the dark.'
    ][state.stage];
    show('@porchlight',`<div class="bio">${sprite('wick','profilePet')}<div><b><i class="led"></i> Online</b><p>Member #0001<br>Joined Aug 28, 1997<br>${early?'Last seen • right now':'Type • virtual night-light'}</p></div></div>
      <p class="quote">“${desc}”</p>
      ${btn(early?'dock':'mail',early?(current()?'Help '+current().name+' grow »':'Find a pet »'):contactLabel()+' »','button gold')}`,'bubble');
  }
  function statsBlock(name,data,idx){
    return `<div class="meter"><b>${name}</b>${data.map((n,i)=>`<div class="stat ${idx===i?'focusStat':''}"><span>${members[i].event}</span><b>${n}</b><i style="--pct:${n*12.5}%"></i></div>`).join('')}</div>`;
  }
  function compare(i){
    const m=members[i],my=stats(),win=my[i]>=m.stats[i],tie=my[i]===m.stats[i],earned=state.ribbons.includes(i);
    if(win&&!earned){
      state.ribbons.push(i);
      render(false);
      document.querySelector('[data-go="vs:'+i+'"]')?.focus({preventScroll:true});
      jingle('win');
    }
    const result=win?tie?'It’s a tie! Share the ribbon.':current().name+' wins the '+m.event+' ribbon!':m.name+' leads by '+(m.stats[i]-my[i])+'.';
    show(m.event+' record',`<div class="versus">${sprite(artId(),'profilePet')}<b>VS.</b>${sprite(m.id,'profilePet')}</div>
      <div class="versusStats">${statsBlock(current().name,my,i)}${statsBlock(m.name,m.stats,i)}</div>
      <div class="quote"><b>${result}</b> ${win?('Your ribbon case holds '+state.ribbons.length+' of 3.') : m.tip}</div>
      ${state.ribbons.length===3?btn('prize','Choose a dock effect »','button gold'):btn(win?'close':grown()?'retry':'dock',win?'See other records':'Train '+current().name+' »','button cool')}`,'club');
  }
  function entry(id){
    const f=forms[id],seen=id in state.album;
    const recipe=f.key.split('').map(i=>ic(acts[i])+labels[i]).join(' + ');
    show(seen?f.name:'Missing form #0'+(formIds.indexOf(id)+1),`
      <div class="bio">${sprite(id,seen?'profilePet':'profilePet secret')}
        <div>${seen?'<b>First raised from '+initials[state.album[id]].name+'</b><p class="recipe">'+recipe+'</p>':'<b>Recipe clue</b><p>'+f.hint+'</p>'}</div>
      </div>
      <p class="quote">${seen?f.trick:'Any starter can grow into this form. You can pick the same activity twice.'}</p>
      ${btn(seen?'recall:'+id:current()?'retry':'dock',seen?'Bring to my dock »':current()?'Try this pair »':'Pick a pal »','button gold')}`,'book');
  }
  function help(){
    show('How to play',`<p><b>Adopt one pet.</b> Give it two activities. Repeats count. Try different pairs to fill six album slots.</p>
      <p><b>Look for mail.</b> A grown pet can carry a passenger. Follow the pictures in the attachment. There’s no timer.</p>
      <p><b>Fan club.</b> Snack boosts Crunch, Play boosts Bounce, and Dream boosts Dream. Each adds two points. Tie or beat the three records to earn a prize.</p>
      <p><b>Keys</b> • Tab and Enter to choose. 1–3 for pets and activities. M for sound, ? for help, Esc to close.</p>
      <small>${saves?'Progress saves in this browser when local storage is available.':'Storage is unavailable here. Progress lasts until you close this page.'} All accounts and messages are fictional.</small>
      ${btn('close','Got it','button gold')}`,'book');
  }
  function prize(){
    show('Club champion!',`<div class="badges">${badges()}</div><p>You matched all three records. Give your dock a little extra magic.</p>
      <div class="stack">${['comet','hearts','bubbles',''].map((fx,i)=>btn('fx:'+fx,['Shooting stars','Floating hearts','Sea bubbles','Clear skies'][i]+(state.style===fx?' ✓':''),'button cool')).join('')}</div>`,'club');
  }
  function pat(){
    const s=current(),f=forms[grown()];
    const lines=[
      f?f.trick:'A little heart floats up. It has your fingerprints on it.',
      'You scratch behind one ear. Somewhere a printer starts purring.',
      s.name+' brings you a perfectly round pebble. It’s still warm.',
      'A tiny paw taps the other side of the glass. Tap tap.',
      'Your cursor gets a hug. It’s a little sticky now.'
    ];
    reaction=lines[state.visit%lines.length];state.visit++;
    const active=document.querySelector('.petTarget');
    if(!reduce.matches)active.animate([{transform:'translateY(0)'},{transform:'translateY(-13px) rotate(5deg)'},{transform:'translateY(0)'}],{duration:280});
    document.querySelector('.speech').textContent=reaction;
    jingle('pat');save();
  }
  function care(i){
    if(!current()||grown())return;
    state.care.push(i);reaction='';
    let say=current().reacts[i];
    if(grown()){
      const id=grown();
      if(!(id in state.album)){
        state.album[id]=state.starter;
        if(slots()===6&&!state.style)state.style='comet';
      }
      fresh=true;
      if(state.stage===0)state.stage=1;
      if(state.stage===1)state.carrier={starter:state.starter,id};
      say=current().name+' evolved into a '+forms[id].name+'! '+forms[id].description+(state.stage===1?' New mail!':'');
      jingle('win');
    }else jingle(acts[i]);
    render(true,say);
  }
  function step(i){
    if(state.stage!==2)return;
    const target=path()[state.steps];
    if(acts[i]===target) {
      state.steps++;
      wrong='';
      if(state.steps===3){state.stage=3;jingle('win');}
      else jingle(acts[i]);
    } else {
      wrong=['Berry detour!','The ball rolls back.','We’re still awake.'][i]+' Next stop is '+labels[acts.indexOf(target)]+'.';
      jingle('pat');
    }
    render(true,wrong);
  }
  function dispatch(go){
    const [cmd,arg]=go.split(':'),i=Number(arg);
    if(cmd==='close'){close();return;}
    if(cmd==='audio'){toggleSound();return;}
    if(cmd==='help'){help();return;}
    if(cmd==='profile'){profile();return;}
    if(cmd==='roomie'){
      show('room314 is online',`<p class="quote">“i packed everything in the car except the one thing i couldn’t fit. thanks for bringing it, ${carrier().name}.”</p><p><b>New profile</b> • Room 314<br>Keeper of one very old night-light</p>
        ${btn('mail','Open postcard »','button gold')}`,'heart');return;
    }
    if(cmd==='vs'){compare(i);return;}
    if(cmd==='entry'){entry(arg);return;}
    if(cmd==='prize'){prize();return;}
    if(cmd==='pat'){pat();return;}
    if(cmd==='care'){care(i);return;}
    if(cmd==='step'){step(i);return;}
    if(cmd==='letter'){show('Original note',letter().replace('Open room314.gif »','Back to the map'),'mail');return;}
    if(cmd==='hint'){
      show('The picture code',`<p>Start at the old monitor. Follow the dotted line to the building.</p>
        <p class="quote">${route()}.</p><p><b>Next stop</b> • ${labels[acts.indexOf(path()[state.steps])]}</p>${btn('close','Back to the map','button cool')}`,'book');return;
    }
    if(cmd==='visits'){
      state.hits++;
      $('digits').textContent=String(state.hits).padStart(6,'0').slice(-6);
      save();
      show('Visitor #'+state.hits,`<div class="bio">${sprite('bloop','profilePet')}<p><b>The counter still works!</b><br>Somebody’s been clicking it every night at 9:14. Even when the front page was gone.</p></div>
        <p class="quote">Last visitor before you • @porchlight</p>${btn('profile','See who it was »','button cool')}`,'bubble');return;
    }
    if(cmd==='modem'){
      show('56k friendly',`<p class="quote">“please get off the internet. i need the phone.”</p>
        <p>The last message pinned to the family computer. This copy of the club is completely offline.</p>${btn('close','Hang up','button gold')}`,'bubble');return;
    }
    if(cmd==='webring'){
      show('Bellwether Bay web ring',`<p><b>1 of 34 sites left.</b> The ring goes all the way around and lands back on your pet.</p>
        <p class="quote">You found a stray shooting star. It’ll follow you to the dock.</p>${btn('fx:comet','Catch the star »','button gold')}`);return;
    }
    if(cmd==='reset'){
      show('Start over?',`<p>Erase your pets, album, ribbons and messages in this browser?</p>
        <p>To try another pet and keep everything you’ve found, use the adoption dock.</p>
        <div class="stack">${btn('close','Keep playing','button cool')}${btn('adopt','Adoption dock','button')}${btn('wipe','Erase and restart','link danger')}</div>`,'heart');return;
    }
    close();
    reaction='';wrong='';
    switch(cmd){
      case 'dock':case 'book':case 'adopt':case 'club':case 'mail':
        view=cmd;jingle('tap');break;
      case 'pick':
        state.starter=i;state.care=[];view='dock';jingle('adopt');break;
      case 'retry':
        state.care=[];view='dock';jingle('adopt');break;
      case 'recall':
        state.starter=state.album[arg];state.care=Array.from(forms[arg].key,Number);
        view='dock';jingle('adopt');break;
      case 'fx':
        state.style=arg;view='dock';jingle('dream');break;
      case 'open':
        if(state.stage===1)state.stage=2;
        view='mail';jingle('adopt');break;
      case 'finish':
        state.ending=arg;state.stage=4;view='mail';jingle('end');break;
      case 'again':
        state.stage=3;state.ending='';view='mail';break;
      case 'wipe':
        state=base();view='dock';break;
      default:return;
    }
    render();
  }
  // All sounds are short synthesizer notes. Nothing initializes before opt-in.
  const songs={
    tap:[494], snack:[392,659],play:[330,523,784],dream:[659,587,392],adopt:[523,659,784],
    win:[523,659,784,1047],end:[392,523,659,587,523,784,659],pat:[740,880]
  };
  const notes=new Set();
  function hush(){
    for(const n of notes){try{n.stop();}catch{}}
    notes.clear();
  }
  function jingle(type) {
    if(!sound||!audio||document.hidden)return;
    hush();
    const at=audio.currentTime;
    songs[type].forEach((hz,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),start=at+i*(type==='end'?.19:.09);
      osc.type='triangle';osc.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.055,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.18);
      osc.connect(gain);gain.connect(audio.destination);
      notes.add(osc);
      osc.onended=()=>{notes.delete(osc);osc.disconnect();gain.disconnect();};
      osc.start(start);osc.stop(start+.2);
    });
  }
  async function toggleSound() {
    try{
      if(sound){hush();sound=false;await audio.suspend();}
      else{
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!audio)audio=new Audio();
        await audio.resume();sound=true;jingle('adopt');
      }
    }catch{sound=false;show('Quiet mode','<p>Sound isn’t available in this browser. You can play every part in silence.</p>');}
    nav();Art.render($('nav'));
    if(!$('modal').open)document.querySelector('[data-go="audio"]').focus({preventScroll:true});
  }
  function blink(closed) {
    document.querySelectorAll('canvas.drift').forEach(c=>Art.pet(c,c.dataset.type,c.dataset.item,closed));
  }
  function motion(){
    clearInterval(timer);clearTimeout(blinkEnd);
    document.documentElement.classList.toggle('paused',document.hidden);
    blink(false);
    if(document.hidden||reduce.matches)return;
    timer=setInterval(()=>{blink(true);blinkEnd=setTimeout(()=>blink(false),135);},4400);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      hush();if(audio&&sound)audio.suspend().catch(()=>{});
    }else if(sound&&audio)audio.resume().catch(()=>{});
    motion();
  });
  reduce.addEventListener?.('change',motion);
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-go]');
    if(button)dispatch(button.dataset.go);
    else if(e.target===$('modal')){
      const b=e.target.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('modal').open||document.hidden)return;
    if(e.key.toLowerCase()==='m')return dispatch('audio');
    if(e.key==='?')return dispatch('help');
    if(e.key==='Escape'&&view!=='dock')return dispatch('dock');
    if(!['1','2','3'].includes(e.key))return;
    const i=Number(e.key)-1;
    const target=$('main').querySelector('[data-go="pick:'+i+'"], [data-go="care:'+i+'"], [data-go="step:'+i+'"]');
    if(target){e.preventDefault();target.click();}
  });
  Art.bay($('bay'));render(false);motion();
})();
