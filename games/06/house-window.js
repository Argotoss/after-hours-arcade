'use strict';
// A direct sight line from the desk. No voiceprint, no outgoing call.
const KitchenLine=(()=>{
 const art={
  marble:`<circle cy="3" r="15" fill="#286884" stroke="#103552" stroke-width="2"/><path d="M-14 3Q-7-10 4 2T14 4Q6 17-2 8T-14 3" fill="#91ebd0"/><path d="M-10-4Q-4-12 6-8M-10 11q5 5 10 5" stroke="#fff1ba" stroke-width="2" fill="none"/><circle cx="-6" cy="-4" r="3" fill="#ffefd7"/>`,
  carbon:`<g transform="rotate(-8)"><rect x="-14" y="-17" width="28" height="34" rx="1" fill="#2b5678"/><path d="M-8-10h17M-8-6H5M-8 0h17M-8 4h15M-7 11h4m4 0h4m3 0h2" stroke="#fdd79c" stroke-width="1.8"/><path d="M-14-17l6 1-6 7Z" fill="#efb16b"/></g>`,
  wheel:`<rect x="-18" y="-12" width="36" height="24" rx="2" fill="#fff1be" stroke="#b28857"/><g stroke="#325b76" stroke-width="1.7" fill="none"><circle cx="-10" cy="3" r="6"/><circle cx="10" cy="3" r="6"/><path d="M-10 3-4-5H6L0 3H-10M-5-8h-4M-5-8 0 3M10 3 6-9h5"/></g>`,
  print:`<rect x="-18" y="-15" width="36" height="30" rx="1" fill="#fff7d4"/><rect x="-15" y="-12" width="30" height="22" fill="#314975"/><circle cx="6" cy="-4" r="6" fill="#ffbb74"/><path d="M-15 0h30v10h-30Z" fill="#557689"/><path d="M-8-5h1V9h-1Zm-5 5h25m-2 3H5M4 6h7" stroke="#ffdd9e" stroke-width="1.2"/>`
 };
 const packets={
  marble:{label:'The glass marble',recipient:'For Milo',record:'bellBook',
   ferry:'Milo found the marble in the toe of a boot at the tram hall. He held it up to the water. “See? Same colour.”',
   public:'He used the marble to teach the new children on the stair a game. Nobody could agree where the sea went when it rolled over.',
   seal:'Milo set it in the door of his shop. There’s a tiny blue view of the street if Nell puts an eye to it.',
   watch:'At the change of hands Milo passed it to Nell. It was warm. She thought he’d kept it in his pocket for twenty years.'},
  carbon:{label:'The punched edge',recipient:'For the tenants’ archive',record:'bellSeal',
   ferry:'The street’s underwater. There’s a little blue slip drying on a piece of string in the tram hall. They pinned it up by the punched end.',
   public:'The Office says it never cut the line. I’ve got the original holes. Nobody had to go on the air a second time.',
   seal:'The clerk got an empty envelope with a row of holes punched through it. The tenants kept the actual slip. They’re learning.',
   watch:'The tenants passed the slip down the queue. By the time the clerk got to the door everyone knew the minute the Office cut the line.'},
  wheel:{label:'The bicycle slip',recipient:'For the delivery rider',record:'bellBread',
   ferry:'The boy’s going round the tram hall with a hot pan on his handlebars. No delivery fee for a lost street.',
   public:'They’ve put a bike rack downstairs. There’s a saucepan on a chain beside it where you’d expect the air pump to be.',
   seal:'He rang the bell at the courthouse with breakfast for the clerk. Apparently it’s difficult to be officious with yolk on your tie.',
   watch:'The rider brought eggs at seven. Forty-three for the washhouse. Four more for the people who’d held the key, in case anyone wanted seconds.'},
  print:{label:'A view from the counter',recipient:'For Nell',record:'sill',
   ferry:'She sat in the wheelhouse running her thumb across Pip’s print. She knew which of those lights was the bedroom before I told her.',
   public:'Nell stuck it on the fridge. I asked why she wanted two views of the same window. “I’ve never seen it from down there.”',
   seal:'The print’s taped up at the shop, the exact height of the old sill. That little assistant can draw.',
   watch:'First thing she said when I gave her the print was “Look. He can see the boats now.”'}
 };
 const read=()=>S.views.house?.kitchen;
 const ready=()=>!!read()?.answered;
 function available(key){
  return key==='marble'?HouseHook.taken():key==='print'?houseMemory('lamp'):seen(packets[key].record);
 }
 function item(key=read()?.parcel){
  return key&&Object.hasOwn(packets,key)&&ready()?packets[key]:null;
 }
 function icon(key){
  return `<svg aria-hidden="true" width="42" height="42" viewBox="-22 -22 44 44">${art[key]}</svg>`;
 }
 function summary(){
  const packet=item();
  return packet?packet.label+' · '+packet.recipient:'';
 }
 function mail(){
  const p=item();
  return p&&S.signal.ending?p[S.signal.ending]:'';
 }
 function caption(){
  if(!ready())return '';
  const key=read().parcel,p=item();
  return `<div class="hv-dispatch">${p?icon(key):ico('house',23)}
   <div><small>Kitchen window   /   Iona</small><p>${esc(p?summary():'The boat can carry one small packet.')}</p></div>
   ${button('house-window','',p?'Change':'Choose','micro')}</div>`;
 }
 function parcels(w){
  const options=Object.keys(packets).filter(available);
  const links=[];
  if(!HouseHook.taken())links.push('bellBook');
  if(!seen('bellSeal')&&byId('bellSeal'))links.push('bellSeal');
  if(!seen('bellBread')&&byId('bellBread'))links.push('bellBread');
  if(!houseMemory('lamp'))links.push(...['sill','landing'].filter(id=>!seen(id)));
  return `<section class="hv-delivery"><header>${avatar('iona',38)}<p><b>Iona · North pier</b><br>“I can take one envelope on the pilot boat. Tell Milo what goes in it.”</p></header>
   <div class="hv-packets">${options.map(key=>{
    const p=packets[key];
    return button('hv-pack',key,icon(key)+`<span><b>${p.label}</b><small>${p.recipient}</small></span>${ico(w.parcel===key?'check':'right',16)}`,'hv-packet',`aria-pressed="${w.parcel===key}"`);
   }).join('')}</div>
   <div class="hv-note" role="status">${w.parcel?'Tucked inside · '+summary():'The envelope is empty.'} You can change it until the last call.</div>
   ${links.length?`<p class="hv-more">${!HouseHook.taken()?'Milo thinks something’s hidden behind the lower hook.':'Open these to find other things you could send.'}</p><div class="ref-links">${links.map(id=>fileLink(id)).join('')}</div>`:''}
   <div class="hv-commands">${button('house-back','','Return to the line','primary')}${w.parcel?button('hv-pack','','Empty envelope','soft'):''}${S.signal.route?button('channel','choose','Review the calls','soft'):''}</div></section>`;
 }
 function instructions(w){
  const known=houseMemory('lamp');
  let words,prompt='',links=[];
  if(!houseAnswered('door')){
   words='That’s my view. The whole enormous tin. Milo can move it if you let him in.';
   prompt=button('house-next','','Answer the front door','primary');
  }else if(!w.moved){
   words=seen('sill')?'Nell once lay flat on this counter to see who was blocking the boats. It was the flour. Again.':'From down here the world is a list of baking directions. Milo’s just arrived. He can reach the tin.';
   prompt=button('hv-move','','Slide the flour tin','primary');
   if(!seen('sill'))links=['sill'];
  }else{
   const count=w.count||0;
   words=w.error||(known?'Two flashes meant “I’m home.” Iona would answer from the wheelhouse. I still have the setting.':
    w.hint?'She’d blink the kitchen light twice. Once for each of the people sitting here.':'There she is. Iona needs our old signal. How many times did Nell ask me to blink the kitchen light?');
   prompt=`<div class="hv-sequence" role="status" aria-label="${count} of 3 flashes set">${[1,2,3].map(i=>`<i class="${count>=i?'lit':''}"></i>`).join('')}<span>${count} ${count===1?'flash':'flashes'}</span></div>`+
    button('hv-pull','','Pull cord','soft',count>=3?'disabled':'')+
    button('hv-send','','Signal the boat','primary',count?'':'disabled')+
    (count?button('hv-clear','','Clear','soft'):'')+
    (known&&count!==2?button('hv-recall','','Use Pip’s setting','soft'):!known&&!w.hint?button('hv-hint','','Ask Pip','soft'):'');
   if(!known)links=['sill','landing'].filter(id=>!seen(id));
  }
  return `<div class="hv-pip">${obj('pip',40)}<p aria-live="polite">${esc(words)}</p></div>
   <div class="hv-commands">${prompt}</div>${links.length?'<div class="ref-links">'+links.map(id=>fileLink(id)).join('')+'</div>':''}`;
 }
 function render(){
  const w=houseState().kitchen;
  const canMove=!w.moved&&houseAnswered('door');
  const cord=w.moved&&!w.answered&&(w.count||0)<3;
  return `<section class="hv-screen">
   <div class="hv-head"><div><div class="eyebrow">4C   /   Lamp extension</div><h2>The kitchen window</h2></div>${button('house-back','','Back to the line','soft')}</div>
   <div class="hv-frame ${w.answered?'hv-small':''}">${HouseView.draw({moved:!!w.moved,lit:!!w.count,answered:!!w.answered})}
    ${canMove?button('hv-move','','','hv-hot hv-tin-button','aria-label="Move the flour tin" title="Move the flour tin"'):''}
    ${cord?button('hv-pull','','','hv-hot hv-cord-button','aria-label="Pull the brass lamp cord" title="Pull the brass lamp cord"'):''}
   </div>
   ${w.answered?parcels(w):instructions(w)}
  </section>`;
 }
 function update(changes,focus='',reset=false){
  if(S.signal.ending)return;
  const w=houseState().kitchen;
  Object.assign(w,{error:''},changes);
  houseRedraw(!reset,focus);
  if('parcel' in changes||changes.answered){
   refresh('signal');refresh('messages');refresh('pip');
  }
 }
 function beam(){
  const el=$('.hv-art .hv-bulb');
  if(document.hidden||S.settings.reduce||!el?.animate)return;
  el.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:540,easing:'ease-out'});
 }
 Object.assign(actions,{
  'house-window'(){stopHouseChime();openApp('house',{page:'window'})},
  'hv-move'(){
   if(!houseAnswered('door'))return;
   update({moved:true},'hv-pull');
   const el=$('.hv-art .hv-tin');
   if(!document.hidden&&!S.settings.reduce&&el?.animate)el.animate([{transform:'translate(501px,257px)'},{transform:'translate(105px,257px)'}],{duration:560,easing:'cubic-bezier(.33,.86,.27,1)'});
   if(engine())hiss(0,.35,.08,374);
  },
  'hv-pull'(){
   const w=read();if(!w?.moved||w.answered||w.count>=3)return;
   update({count:(w.count||0)+1},w.count===2?'hv-send':'');
   beam();soundCue('click');
  },
  'hv-hint'(){update({hint:true},'hv-pull')},
  'hv-recall'(){if(houseMemory('lamp')){update({count:2},'hv-send');beam();soundCue('send')}},
  'hv-clear'(){update({count:0},'hv-pull')},
  'hv-send'(){
   const w=read();if(!w?.count||w.answered)return;
   if(w.count===2){
    brassPost('flash');update({answered:true},'hv-pack',true);soundCue('found');
   }else{
    update({count:0,error:w.count===1?'One light. The ferry waits. I think she’s expecting another.':'Three. That’s the old call for a tug. Try one fewer.'},'hv-pull');
    soundCue('tune');
   }
  },
  'hv-pack'(key){
   if(!ready()||(key&&(!Object.hasOwn(packets,key)||!available(key))))return;
   update({parcel:key&&read().parcel===key?'':key});soundCue('click');
  }
 });
 return {render,ready,caption,summary,mail};
})();
