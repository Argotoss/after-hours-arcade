(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const {icon,pixel,portrait,logo}=window.WakeArt;
  const key='afterhours.wakecache.v1';
  const modes={
    public:{stamp:'star',title:'A stop on every map',cta:'Put us on the timetable',explain:'Publish the route. Future boats must stop here. Anyone can find the landing.',news:'Slip 04 · Public landing',quote:'I can see the new sign from my kitchen. The first morning, nobody wanted to go anywhere. We sat on the bench and watched six boats stop for us.'},
    private:{stamp:'moon',title:'The two-knock ferry',cta:'Keep it between skippers',explain:'Pass the signal from boat to boat. There’s no passenger list and no guaranteed service.',news:'Slip 04 · Night crossing',quote:'Listen. Two knocks from the dark. Somebody always answers. Even the baker’s little tin boat knows the tune now.'},
    home:{stamp:'boat',title:'The room that floats',cta:'Give the booth a hull',explain:'Float the old booth from bank to bank as a waiting room. The pier itself can go.',news:'Slip 04 · Afloat',quote:'The kettle walks a little when we turn. I wrote HOME on the bottom in case it goes overboard. You should see how many people come out to catch us.'}
  };
  const jobs={
    photo:{name:'The photograph',file:'boots.jpg',verb:'Mend the photo',tool:window.WakePhoto,subject:'A boot for each of them',msg:'There are two yellow boots under the bench. Different sizes. Whoever left them tied the pull loops together with a piece of fishing line.'},
    radio:{name:'The recording',file:'rail.wav',verb:'Tune the signal',tool:window.WakeRadio,subject:'Two taps on the rail',msg:'I played your two knocks. A voice came back from the bus road. “Wait a minute!” We’d taken that road off the map.'},
    map:{name:'The crossing',file:'slip04.gif',verb:'Plot a route',tool:window.WakeMap,subject:'A way through the rooftops',msg:'Your old chart got me through. I’ve tied up to a chimney. If you ask the people on shore, it’s still a ticket booth.'}
  };
  const ids=Object.keys(jobs);
  const site='shoalnet.net/~mira/lastboat/';
  const pages={home:'Home',files:'My files',guest:'Guestbook'};
  const colors={gold:'Honey',pink:'Rose',sky:'Ice'};
  const echoes=[
    {x:16,y:55,title:'The ferry',mark:'boat',from:'There’s a hole in the vinyl on the very back seat. We’re still pushing our fingers into it.',reply:'kit made that hole. i always thought they’d mend it. i just went and put my finger in it again.'},
    {x:49,y:40,title:'The lighthouse',mark:'star',from:'The keeper stopped winding the clock in 2051. Every night a kid goes up and moves the minute hand.',reply:'please tell the kid they can borrow the long ladder behind the café. the short one wobbles.'},
    {x:84,y:74,title:'The crate',mark:'moon',from:'Every cat in the basin sits on the same crate. We’ve had to replace the crate eleven times.',reply:'that’s where gran tips out the crumbs from her fish sandwiches. i’ll ask her to leave a recipe.'}
  ];
  const blank=()=>({lit:false,photo:false,map:false,radio:false,order:[],note:'',stop:'',color:'gold',ending:'',seen:[],echoes:[],punched:false,sound:false,paused:false});
  const modal=$('modal'), body=$('modal-body');
  const narrow=window.matchMedia('(max-width: 800px)');
  const still=window.matchMedia('(prefers-reduced-motion: reduce)');
  let s=blank(), writable=true, audio=null, cleanup=null, path=['home'], cursor=0, tid;
  const page=()=>path[cursor];
  const count=()=>s.order.length;
  const complete=()=>count()===3;
  const latest=()=>s.order[count()-1];
  const html=t=>String(t).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
  const button=(act,caption,cls='',attributes='')=>`<button type="button" class="${cls}" data-act="${act}" ${attributes}>${caption}</button>`;
  const ib=(act,symbol,label,disabled=false)=>button(act,icon(symbol),'iconbtn',`title="${label}" aria-label="${label}" ${disabled?'disabled':''}`);
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(!data || typeof data!=='object')return;
      s.lit=data.lit===true;
      s.sound=data.sound===true;
      s.paused=data.paused===true;
      if(s.lit && Array.isArray(data.order))s.order=[...new Set(data.order.filter(id=>ids.includes(id)))];
      if(s.lit && Array.isArray(data.echoes))s.echoes=[...new Set(data.echoes.filter(i=>Number.isInteger(i)&&i>=0&&i<echoes.length))];
      s.punched=s.echoes.length===3&&data.punched===true;
      for(const id of s.order)s[id]=true;
      s.seen=Object.keys(modes).filter(id=>Array.isArray(data.seen)&&data.seen.includes(id));
      if(complete() && Object.keys(modes).includes(data.ending))s.ending=data.ending;
      if(typeof data.note==='string')s.note=data.note.slice(0,90);
      if(typeof data.stop==='string')s.stop=data.stop.slice(0,20);
      if(Object.keys(colors).includes(data.color))s.color=data.color;
    }catch{writable=false}
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(s));writable=true}catch{writable=false}
  }
  function tone(hz,seconds=.1){
    if(!s.sound)return;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      audio ||= new Context();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
      osc.type='sine';osc.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(.1,now+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,now+Math.max(seconds,.06));
      osc.connect(gain);gain.connect(audio.destination);
      osc.start();osc.stop(now+seconds+.04);
    }catch{ /* The visual signal always works. */ }
  }
  function ring(){tone(440,.36);setTimeout(()=>tone(329.63,.43),360)}
  function show(title,content='',size=''){
    if(modal.open) close();
    $('modal-title').textContent=title;
    $('modal-hint').textContent='';
    modal.className=size;
    body.innerHTML=content;
    soundState();
    modal.showModal();
    modal.scrollTop=0;
  }
  function close(){
    if(cleanup){cleanup();cleanup=null}
    if(modal.open)modal.close();
    body.replaceChildren();
  }
  function hint(txt){$('modal-hint').textContent=txt}
  function soundState(){
    const b=$('modal-sound');
    b.innerHTML=icon(s.sound?'sound':'mute')+'<span>Sound '+(s.sound?'on':'off')+'</span>';
    b.title=s.sound?'Mute sound':'Enable sound';
    b.setAttribute('aria-pressed',String(s.sound));
  }
  function announce(txt){
    clearTimeout(tid);$('announce').textContent=txt;
    tid=setTimeout(()=>{$('announce').textContent=''},4400);
  }
  function draw(t=0){
    window.WakeHarbor($('bay'),2004,s,t);
    window.WakeHarbor($('basin'),2087,s,t);
  }
  function next(){
    if(!s.lit)return ['lamp','Switch on the lamp'];
    if(!complete()){const id=ids.find(k=>!s[k]);return [id,jobs[id].verb]}
    return s.ending?['press','Print a keepsake']:['sign','Sign the guestbook'];
  }


  function toolbar(){
    $('tools').innerHTML=button('sound',icon(s.sound?'sound':'mute')+`<span>Sound ${s.sound?'on':'off'}</span>`,'util',`aria-label="Sound" aria-pressed="${s.sound}"`)+button('log',icon('log')+'<span>Logbook</span>','util','aria-label="Logbook"')+button('help',icon('help')+'<span>Help</span>','util','aria-label="Help and settings"');
  }
  function heading(){
    toolbar();
    $('link-state').textContent=s.ending?'Across the bay':s.lit?'Link active':'83 years apart';
    document.body.classList.toggle('linked',s.lit);
    document.body.classList.toggle('paused',s.paused);
    $('old-title').innerHTML=pixel('globe')+'<strong>Last Boat Club <span>– Starling Navigator</span></strong>'+button('source','&lt;/&gt;','view-source','aria-label="Edit page source" title="Edit the lamp and stop name"')+ib('zoom-old','expand','Enlarge the old harbor');
    $('scheme').innerHTML=pixel('home');
    $('url').value=site+(page()==='home'?'':page()+'.htm');
    $('history').innerHTML=ib('back','back','Previous page',cursor===0)+ib('next','next','Next page',cursor>=path.length-1);
    const minute=s.ending?22:complete()?21:16+count()+(s.lit?1:0);
    $('old-label').innerHTML=`<div class="club" aria-label="Last Boat Club">${logo()}</div><span class="cam-date">08.28.04 &nbsp; 07:${minute} PM</span>${s.stop?`<span class="quay-sign">${html(s.stop)}</span>`:''}`;
    $('lamp').setAttribute('aria-label',s.lit?'Change lamp color':'Switch on the landing light');
    $('lamp').title=$('lamp').getAttribute('aria-label');
    $('bay').setAttribute('aria-label','Sunset over Bellwether Bay. The booth lamp on the right is '+(s.lit?colors[s.color]+' colored.':'off.'));
    $('basin').setAttribute('aria-label','The same bay under a crescent moon in 2087. '+(s.lit?'The ticket booth lights up. ':'The old landing is dark. ')+(s.map?'The ferry has returned. ':'')+(s.photo?'The crate cat appears. ':'')+(s.radio?'The antenna broadcasts.':''));
    $('new-title').innerHTML='<div class="orbit"><i></i></div><strong>OS 2087 <span>/</span> Wake Archive</strong>'+button('up','↑ 2004','to-old','aria-label="Return to the 2004 window"')+ib('zoom-new','expand','Enlarge the future harbor');
    $('future-address').innerHTML=icon('radar')+'<b>FERRY NET</b><span>/</span><strong class="stop-name">'+html(s.stop||'SLIP 04')+'</strong><em><i></i>'+(s.lit?'LIVE':'OFFLINE')+'</em>';
    $('new-label').innerHTML=`<div class="scan">CAM 04 &nbsp; // &nbsp; MERROW</div><span class="cam-date">28 AUG 2087 &nbsp; 19:${minute}</span>${s.stop?`<span class="quay-sign">${html(s.stop)}</span>`:''}`;
  }
  function files(){
    return `<div class="files">${ids.map(id=>button(id,`${pixel(id)}<strong>${jobs[id].file}</strong><small>${s[id]?'✓ Restored':jobs[id].verb}</small>`,s[id]?'fixed':'' )).join('')}</div>`;
  }
  function oldPage(){
    $('tabs').innerHTML=Object.entries(pages).map(([id,name])=>button(id,pixel(id)+name,'tab',page()===id?'aria-current="page"':'')).join('');
    const [act,label]=next();
    const start=button('lamp',pixel('lamp')+'Switch on the lamp','primary');
    let copy='';
    if(page()==='guest'){
      const last=s.echoes.length?echoes[s.echoes[s.echoes.length-1]].reply:'i timed it. if you run from the bus you can make the ferry in 1 minute 9 seconds. 2 minutes in boots.';
      copy='<h2>Leave a little proof you came by.</h2><p><strong>'+(s.echoes.length?'mira</strong> &nbsp; 08.28.04':'kit_kat</strong> &nbsp; 08.28.02')+'<br>'+last+'</p>'+button('book','Read all entries »','old-link')+(complete()?button('sign',s.ending?'Change your entry':'Sign the guestbook','primary'):'');
    }else if(page()==='files'){
      copy=`<h2>${!s.lit?'My three favorite files':count()?`${count()} of 3 files restored`:'Oh! The links work again.'}</h2><p>${!s.lit?'They’re asleep. Switch on the lamp in the photo first.':'Open a file to repair it. Each one changes the bay.'}</p>`+files();
    }else if(s.lit&&!complete()){
      const recent=s.echoes.length?echoes[s.echoes[s.echoes.length-1]].reply:'someone turned my little lamp on. is this thing still working? i’m getting visitors from a place called merrow basin.';
      copy=`<div class="entry"><div class="buddy">${portrait('mira')}<b>mira</b><span>17 • back</span></div><div class="post"><h2>Hey, you’re still here!</h2><p>${recent}</p>${button('files',pixel('files')+'Open my files','primary')}</div></div>`;
    }else{
      const msg=!s.lit?['Waiting for the last boat?','Click the lamp in my photo to tell the ferry you’re still here. I made it work both ways.']:s.ending?['Visitor #008418',s.note?`“${html(s.note)}”`:'You left a '+modes[s.ending].stamp+' in my guestbook. I saved your place.']:['My counter just went up.','A stranger’s here. Leave a mark for the people who come looking for this place.'];
      copy=`<div class="entry"><div class="buddy">${portrait('mira')}<b>mira</b><span>17 • ${s.lit?'back':'away'}</span></div><div class="post"><h2>${msg[0]}</h2><p>${msg[1]}</p>${!s.lit?start:button(act,pixel(s.ending?'boat':'guest')+label,'primary')}</div></div>`;
    }
    $('web').innerHTML=`<div class="paper">${copy}</div>`;
    $('past-status').innerHTML=`${pixel('star')}<span>${s.lit?button('source','Edit pier sign & light','edit-link'):'Best viewed at 800 × 600'}</span><b>visitors</b><code>00841${s.lit?'8':'7'}</code>`;
  }
  function incoming(){
    if(s.ending){const m=modes[s.ending];return [m.title,m.quote,'older']}
    if(complete())return ['It’s me. It’s still my page.','I’m a hundred now. One boot each. Kit used to leave his next to mine so the skipper would think we were both coming back. Will you sign before you go?','older'];
    if(latest()){const record=jobs[latest()];return [record.subject,record.msg,'iona']}
    if(s.lit)return ['I can see the light!','Three files just washed up on my screen. Can you repair them? I think someone’s waving from the old landing.','iona'];
    return ['Was there a pier here?','My chart says open water. I swear I saw a woman in yellow boots, waiting for the ferry. Send me a light.','iona'];
  }
  function future(){
    const [title,msg,who]=incoming();
    const replies=s.echoes.length===3?(s.punched?'See replies':'A note from Kit'):'Reply to 2004';
    $('receiver').innerHTML=icon('chat')+`<strong>${who==='older'?'Mira · Passenger 01':'Iona Pell · Night ferry'}</strong>`+(s.lit?button(s.echoes.length===3?'book':'compare',replies+' '+icon('sync'),'loglink'):button('log','Transmission log '+icon('next'),'loglink'));
    $('dispatch').innerHTML=`<div class="entry"><div class="buddy">${portrait(who)}</div><div class="post"><h2>${title}</h2><p>${html(msg)}</p>${s.ending?button('sign',icon('rewind')+'Try another ending','action'):complete()?button('sign',icon('stamp')+'Leave your mark','action'):''}</div></div>`;
    $('future-status').innerHTML=icon('link')+`<span>${s.ending?modes[s.ending].news:s.lit?`${count()} / 3 recovered`:'No beacon found'}</span>`+ids.map(id=>button(id,`${s[id]?icon('check'):''}${{photo:'Image',radio:'Audio',map:'Route'}[id]}`,s[id]?'received':'',`aria-label="${s[id]?'Review '+jobs[id].file:jobs[id].verb}"`)).join('');
  }
  function render(){
    heading();oldPage();future();draw();
    const [act,label]=next();
    $('bridge').innerHTML=`<div class="save-state">${icon('save')}${writable?'Autosaved here':'Session only'}</div><div class="next-step">${!s.lit?'A click in 2004 can change 2087.':s.ending?`${s.seen.length} of 3 endings found`:complete()?'One last entry.':`${3-count()} ${count()===2?'file':'files'} left. Any order.`}${button(act,label+' '+icon('arrow'),'advance')}</div>`;
  }
  function remember(id){
    if(page()!==id){path=path.slice(0,cursor+1);path.push(id);cursor++}
  }
  function visit(id){
    remember(id);
    heading();oldPage();
    $('tabs').querySelector('[aria-current]').focus({preventScroll:true});
  }
  function advance(text){
    save();render();ring();announce(text);
    if(narrow.matches){
      $('bridge').scrollIntoView({block:'nearest',behavior:still.matches||s.paused?'auto':'smooth'});
    }
    if(!s.paused&&!still.matches){
      $('future').animate?.([{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:680});
    }
    $('dispatch').focus({preventScroll:true});
  }
  function lamp(){
    if(s.lit)return source();
    s.lit=true;remember('files');advance('2087 · Iona sees the light. Three files are back online.');
  }
  function source(){
    let chosen=s.color;
    show('Edit page source · index.htm',`
      <div class="editor">
        <div class="edit-view">
          <canvas id="preview-bay" width="480" height="216" aria-hidden="true"></canvas>
          <span class="quay-sign" id="preview-text" dir="auto"></span>
          <span class="scan">2087 &nbsp; / &nbsp; PREVIEW</span>
        </div>
        <form class="editor-fields" id="edit-sign">
          <p>&lt;!-- kit: i left the light switch in the picture. you can put anything on the sign. --&gt;</p>
          <label for="stop-name">&lt;sign&gt;<input type="text" id="stop-name" aria-label="Pier name" maxlength="20" placeholder="Slip 04" value="${html(s.stop)}" autocomplete="off" dir="auto">&lt;/sign&gt;</label>
          <div class="swatches" role="group" aria-label="Lamp color">&lt;lamp
            ${Object.entries(colors).map(([id,label])=>`<button type="button" data-color="${id}"><i></i>${label}</button>`).join('')}
          &gt;</div>
          <div class="edit-send"><button type="submit" class="action">${icon('save')}${s.lit?'Save to both years':'Save & switch on'}</button>
          <button type="button" id="restore-sign">Use defaults</button></div>
        </form>
      </div>`);
    const field=$('stop-name'), choices=Array.from(body.querySelectorAll('[data-color]'));
    function update(){
      $('preview-text').textContent=field.value.trim()||'Slip 04';
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===chosen)));
      window.WakeHarbor($('preview-bay'),2087,{...s,lit:true,color:chosen},0);
    }
    choices.forEach(b=>b.addEventListener('click',()=>{chosen=b.dataset.color;update();tone(392,.09)}));
    $('restore-sign').addEventListener('click',()=>{field.value='';chosen='gold';update()});
    field.addEventListener('input',update);
    $('edit-sign').addEventListener('submit',e=>{
      e.preventDefault();
      s.stop=field.value.trim();
      s.color=chosen;
      close();
      if(!s.lit)return lamp();
      advance(`2087 · ${s.stop||'Slip 04'} has a ${colors[chosen].toLowerCase()} light.`);
    });
    update();
  }
  function play(id){
    if(!s.lit){show('File sleeping',`<div class="story"><p>The camera is off. Switch on the lamp to wake the cache.</p>${button('lamp','Switch on the lamp','action')}</div>`);return}
    const item=jobs[id];
    show(item.name+'  /  '+item.file,'','wide');
    cleanup=item.tool(body,{solved:s[id],tone,hint,done(){
      close();
      if(s[id])return;
      s[id]=true;s.order.push(id);
      remember(complete()?'home':'files');
      advance(complete()?'2087 · Mira is on the line.':`2087 · ${item.subject}`);
    }});
  }
  function compare(start){
    show('HarborCam · Compare years',`
      <div class="lens">
        <div class="lens-frame" id="lens-frame">
          <canvas id="lens-new" width="480" height="216" aria-hidden="true"></canvas>
          <canvas id="lens-old" width="480" height="216" aria-hidden="true"></canvas>
          <div class="seam" aria-hidden="true"></div>
          <input type="range" min="0" max="100" step="1" value="${start}" id="wipe" aria-label="Compare 2004 and 2087. Use the arrow keys to move the divider.">
          ${echoes.map((e,i)=>`<button class="pin" type="button" aria-label="Compare ${e.title.toLowerCase()}" data-pin="${i}" style="left:${e.x}%;top:${e.y}%">${i+1}</button>`).join('')}
        </div>
        <div class="lens-years"><button type="button" id="year-old">All 2004</button><span>Drag the divider</span><button type="button" id="year-new">All 2087</button></div>
        <div class="return-mail" id="return-mail" aria-live="polite"></div>
      </div>`,'wide');
    const range=$('wipe'), found=$('return-mail');
    const pins=Array.from(body.querySelectorAll('.pin'));
    let selected=-2;
    function paint(){
      window.WakeHarbor($('lens-new'),2087,s,0);
      window.WakeHarbor($('lens-old'),2004,s,0);
      pins.forEach((b,i)=>b.classList.toggle('delivered',s.echoes.includes(i)));
    }
    function position(v){
      range.value=String(v);
      $('lens-frame').style.setProperty('--pos',v+'%');
      const which=echoes.findIndex(m=>Math.abs(v-m.x)<=5);
      range.setAttribute('aria-valuetext',`${v}% 2004. ${which<0?'':echoes[which].title}`);
      if(selected===which)return;
      selected=which;
      pins.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
      if(which<0){
        found.innerHTML=`<div><small>RETURN CHANNEL &nbsp; / &nbsp; ${s.echoes.length} OF 3 SENT</small><h3>Some things stayed put.</h3><p>Slide across a number or tap it to find a note from 2087. Send it back to Mira’s guestbook.</p></div>`;
        return;
      }
      const e=echoes[which],sent=s.echoes.includes(which);
      const send=s.lit?`<button type="button" class="action" id="send">${icon('mail')} Send to 2004</button>`:button('lamp',icon('lamp')+'Light the lamp first','action');
      const read=s.echoes.length===3&&!s.punched?'Kit left a note':'Guestbook';
      found.innerHTML=`<div><small>2087 &nbsp; / &nbsp; ${e.title.toUpperCase()}</small><p>${e.from}</p>${sent?`<div class="reply"><small>MIRA &nbsp; / &nbsp; 2004</small><p>${e.reply}</p></div>`:''}</div>${sent?button('book',read+' '+icon('arrow'),'util'):send}`;
      if(s.lit&&!sent){
        $('send').addEventListener('click',()=>{
          s.echoes.push(which);
          save();render();paint();ring();
          selected=-2;
          position(e.x);
          found.querySelector('button').focus({preventScroll:true});
        });
      }
    }
    range.addEventListener('input',()=>position(range.valueAsNumber));
    pins.forEach((b,i)=>b.addEventListener('click',()=>position(echoes[i].x)));
    $('year-old').addEventListener('click',()=>position(100));
    $('year-new').addEventListener('click',()=>position(0));
    paint();position(start);
  }
  function sign(){
    if(!complete())return;
    show('Guestbook · Visitor #008418',`<div class="story"><h3>What should become of Slip 04?</h3><p>Your mark on Mira’s page reaches the next skipper. Try every ending without losing your files.</p><label for="note">Leave a note <small> · optional, stored on this device</small></label><input id="note" maxlength="90" autocomplete="off" placeholder="Wait a minute. I’m coming too." value="${html(s.note)}"><div class="choices">${Object.entries(modes).map(([id,m])=>button('end-'+id,`${pixel(m.stamp)}<span><b>${m.cta}${s.seen.includes(id)?' ✓':''}</b><small>${m.explain}</small></span>${icon('arrow')}`,'choice')).join('')}</div></div>`);
  }
  function finish(id){
    s.note=$('note').value.trim();s.ending=id;
    if(!s.seen.includes(id))s.seen.push(id);
    close();remember('home');advance(modes[id].title);
  }
  function press(){
    if(!s.ending)return;
    show('Slip 04 · Keepsake press','','wide');
    cleanup=window.WakePress(body,{ending:s.ending,note:s.note,stop:s.stop,punched:s.punched,color:s.color,stamp:modes[s.ending].stamp,tone,hint});
  }


  function guestbook(){
    const replies=s.echoes.slice().reverse().map(i=>{
      const e=echoes[i];
      return `<article><small>${pixel(e.mark)} from 2087 · ${e.title}</small><p>${e.from}</p><p><strong>mira replied</strong> &nbsp; ${e.reply}</p></article>`;
    }).join('');
    const signed=s.ending?`<article><small>${pixel(modes[s.ending].stamp)} visitor #008418</small><p>${html(s.note||modes[s.ending].title)}</p></article>`:'';
    const extra=s.echoes.length===3?`<article class="bonus-post"><small>${pixel('mail')} unsent · kit_kat</small><p>m, i cleaned the mouse ball for you. you get a whole museum of desk dirt if you do it over a piece of white paper.</p><p>ps if the counter hits 8418 i owe you an ice cream. print this out so i can’t deny it.</p>${button('coupon',s.punched?'View kiosk receipt »':'Open IOU.GIF »','old-link')}</article>`:'';
    show('The old guestbook',`<div class="story ledger posts">${extra}${signed}${replies}
      <article><small>${pixel('star')} mira · 08.28.04</small><p>the bus is late, the boat is early, my brother’s gone. please leave me something nice.</p></article>
      <article><small>${pixel('boat')} kit_kat · 08.28.02</small><p>i timed it. if you run from the bus you can make the ferry in 1 minute 9 seconds. 2 minutes in boots.</p><p>new club rule. always count the one who’s still running.</p></article>
      <article><small>${pixel('home')} gran · 03.14.01</small><p>IS THIS GOING TO COST ME EVERY TIME I PRESS RETURN</p></article>
      <article>${complete()?button('sign',s.ending?'Edit your entry':'Sign the guestbook','action'):''}
      ${s.lit&&s.echoes.length<3?button('compare','Send a note from 2087 '+icon('arrow'),'util'):''}</article></div>`);
  }
  function coupon(){
    if(s.echoes.length!==3)return;
    show('IOU.GIF · Restored attachment',`
      <div class="kiosk">
        <section id="chit">
          <header><span>Bellwether Bay</span><strong>NO. 008418</strong></header>
          <div class="scoops">
            <svg viewBox="0 0 64 58" shape-rendering="crispEdges" aria-hidden="true">
              <g stroke="#483255" stroke-width="2.5">
                <path d="M37 33 49 9C49-2 64 0 58 11L54 13 42 36Z" fill="#d0edfa"/>
                <path d="M26 33 15 11C17 1 4-2 5 6V12L10 15 22 35Z" fill="#a3d8ef"/>
                <circle cx="40" cy="24" r="13" fill="#8ce5c0"/>
                <circle cx="24" cy="25" r="14" fill="#f5899b"/>
                <path d="M6 28H58L52 39 48 43 40 47H24L15 43 10 38Z" fill="#fd9f5d"/>
                <path d="M5 26H59V31H5ZM26 47H38L40 52H48V56H16V52H23Z" fill="#fff3cf"/>
                <path d="M31 13Q30 8 38 3" fill="none"/>
                <circle cx="31" cy="13" r="4" fill="#ce3651"/>
              </g>
              <path d="M17 18h6v2h-4v3h-3v-4h1zm22-3h4v2h-4zm-19 20h5v2h-5zm9 0h5v2h-5zm9 0h5v2h-5z" fill="#fff2d6"/>
            </svg>
            <div><h3>One ice cream</h3><span>good forever. even winter.</span></div>
          </div>
          <footer><span>TO M. &nbsp; / &nbsp; FROM K.</span><b>★</b></footer>
          <strong class="stamp">PAID · 2087</strong>
        </section>
        <div id="kiosk-copy"></div>
      </div>`);
    const copy=$('kiosk-copy');
    function turn(){
      $('chit').classList.toggle('paid',s.punched);
      if(s.punched){
        copy.innerHTML=`<small>SLIP 04 &nbsp; / &nbsp; KIOSK RECEIPT &nbsp; / &nbsp; 2087</small>
          <p>They honored it.</p><p>The woman in the headphones was halfway down the ramp when the boy at the counter ran out after her.</p>
          <p>“You said two spoons.”</p>${s.ending?button('press',icon('print')+'Print the stamped transfer','action'):button('book','Back to guestbook','util')}`;
        return;
      }
      copy.innerHTML='<p>The kiosk is still there in 2087. The boy at the window turns the paper over twice.</p><button id="punch" class="action" type="button">Punch the voucher</button>';
      $('punch').addEventListener('click',()=>{
        s.punched=true;
        save();render();turn();tone(163,.1);
        setTimeout(()=>tone(494,.19),120);
        copy.querySelector('button').focus({preventScroll:true});
      });
    }
    turn();
  }
  function log(){
    const entries=[['19:16','No such stop','Merrow Basin lists this stretch as open water. No departures.']];
    if(s.lit)entries.push(['19:17','A light in the water','Someone on an abandoned web page turned on the booth light. The skipper is slowing down.']);
    s.order.forEach((id,i)=>entries.push(['19:'+(18+i),jobs[id].subject,jobs[id].msg]));
    if(complete())entries.push(['19:21','Passenger 01','The webmaster is still here. She kept her headphones.']);
    if(s.ending)entries.push(['19:22',modes[s.ending].title,modes[s.ending].quote]);
    if(s.punched)entries.push(['KIOSK','Visitor #008418','One ice cream. Two spoons. Paid in full.']);
    if(s.stop)entries.push(['SIGN','Pier renamed',html(s.stop)+' · The new name appears on both sides of the bay.']);
    show('Transmission log',`<div class="story ledger">${entries.reverse().map(([time,title,body])=>`<article><small>${time} / 28 AUG 2087</small><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`);
  }
  function help(){
    const [act,label]=next();
    show('Wake Cache',`<div class="story"><h3>One landing. Two browser windows.</h3><p>Change Mira’s website in 2004 to bring a ferry back to an erased stop in 2087. Start at the lamp. Restore three files in any order, then sign the guestbook.</p><p>Nothing is timed. Each file has a hint or an assist. All sound clues are visible. The sites and messages stay inside this game.</p>${button(act,label+' '+icon('arrow'),'action')}<details class="how"><summary>More things to try</summary><p>Choose <b>Compare</b> to slide between years. Send all three notes back for a surprise in the guestbook. The <b>&lt;/&gt;</b> button lets you edit the pier sign and the light.</p><p>Type home, files or guestbook in Starling’s address bar. Alt + Left or Right moves through that history. Tab and Enter operate the controls. Press ? for help and Esc to close a window.</p></details><hr><p>${writable?'Progress saves in this browser when local storage is available.':'Storage is unavailable. Progress lasts until you close this tab.'}</p>${button('pause',icon(s.paused?'play':'pause')+(s.paused?'Resume':'Pause')+' harbor motion','util')}${button('reset',icon('rewind')+'Start over','util')}</div>`);
  }
  function act(a){
    if(a==='close')return close();
    if(a==='sound'){
      const inModal=modal.open;
      s.sound=!s.sound;
      if(s.sound)tone(440,.2);
      save();toolbar();soundState();
      if(!inModal)$('tools').querySelector('[data-act="sound"]').focus({preventScroll:true});
      return;
    }
    if(a.startsWith('end-'))return finish(a.slice(4));
    if(modal.open)close();
    if(ids.includes(a))return play(a);
    if(Object.keys(pages).includes(a))return visit(a);
    switch(a){
      case 'lamp':return lamp();
      case 'help':return help();
      case 'log':return log();
      case 'sign':return sign();
      case 'press':return press();
      case 'up':
        $('past').scrollIntoView({block:'start',behavior:still.matches||s.paused?'auto':'smooth'});
        return $('tabs').querySelector('[aria-current]').focus({preventScroll:true});
      case 'back':if(cursor)cursor--;return visit(page());
      case 'next':if(cursor<path.length-1)cursor++;return visit(page());
      case 'pause':s.paused=!s.paused;save();draw();return help();
      case 'zoom-old':return compare(100);
      case 'zoom-new':return compare(0);
      case 'compare':return compare(50);
      case 'source':return source();
      case 'book':return guestbook();
      case 'coupon':return coupon();
      case 'reset':return show('Start over?',`<div class="story"><p>This clears your restored files, guestbook note and endings on this device.</p>${button('close','Keep playing','util')}${button('erase','Clear this game','action')}</div>`);
      case 'erase':s=blank();path=['home'];cursor=0;save();announce('Rewound to 2004.');return render();
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-act]');
    if(b)act(b.dataset.act);
  });
  modal.addEventListener('cancel',e=>{e.preventDefault();close()});
  document.addEventListener('keydown',e=>{
    if(modal.open||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey)return;
    if(e.key==='?')help();
    if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowLeft'?'back':'next')}
  });
  $('url').addEventListener('focus',e=>e.target.select());
  $('location').addEventListener('submit',e=>{
    e.preventDefault();
    let q=$('url').value.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/,'').replace(site,'').replace(/\.html?$/,'');
    if(!q||q==='index')q='home';
    const match=ids.find(id=>jobs[id].file===q);
    if(match||ids.includes(q))play(match||q);
    else if(Object.keys(pages).includes(q))visit(q);
    else if(q==='guestbook')visit('guest');
    else show('404 · Not in the cache',`<div class="story"><p>Try home, files, guestbook or a file name. This browser can only visit Mira’s pages.</p>${button('home','Go home','action')}</div>`);
  });
  load();
  if(s.lit&&!complete()){path=['home','files'];cursor=1}
  save();render();
  setInterval(()=>{if(!document.hidden&&!modal.open&&!s.paused&&!still.matches)draw(performance.now()/1000)},200);
})();
