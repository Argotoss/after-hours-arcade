'use strict';
// A switch on this end of the circuit. The outbound transmission is already spent.
// Its setting belongs to the ending and is discarded only when that call is rewound.
const HouseAfter=(()=>{
 const codas={
  ferry:{
   prompt:'They’ve put everyone to bed in the tram hall. Milo wants me to bring a sound from home for breakfast. What shall I wake them with?',
   K:{label:'The kitchen table',preview:'Two soft knocks, the way Nell used to ask if I was awake.',phrase:'KK',
    pip:'I knocked twice for breakfast. Someone at the far end of the hall knocked back. My table is much longer here.',
   message:'Pip tried the breakfast knock before we got the beds made up. We tried to teach him about time zones. It’s only half a mile.',
    note:'Breakfast at the tram hall. Two knocks on the nearest table.'},
   B:{label:'The linen hoist',preview:'Two falling notes. The old call for warm towels.',phrase:'hoist',
    pip:'The hoist bells are set. Iona found a whole basket of towels to warm on the engine cover. I think she wanted the sound to be telling the truth.',
    message:'We tried the bells. Three people held out their arms before anyone said a word about towels.',
    note:'Tram hall wake-up. Bring the towels up from the boat.'}
  },
  public:{
   prompt:'The city gave everyone a new voice address. Here at the door we can still ask a different question. What should I say when somebody knocks?',
   K:{label:'How many bowls?',preview:'Ask about supper. Leave names out of it.',phrase:'KKB',
    pip:'“How many bowls?” The first person said, “One, please.” Then his shoes went away and came back. “Actually, four.”',
    message:'I’m going back out for noodles. Your new question is rather effective.',
    note:'Leave four bowls out. Someone may be coming back.'},
   B:{label:'Tea or coffee?',preview:'Offer the two things Nell always had, even in an empty kitchen.',phrase:'BK',
    pip:'The first answer was “Neither.” I tried “Would you like to sit down?” That one worked.',
    message:'She’s brought out the blue pot for company. One more pot than we have chairs, somehow.',
    note:'Leave the chairs on the landing. The kettle can come too.'}
  },
  seal:{
   prompt:'The clerk’s box has two lines for a forwarding address. Milo’s shop is certain. This flat might be ours again in nine months. What should my label say?',
   K:{label:'Care of Milo',preview:'A temporary address at the instrument shop.',phrase:'K',
    pip:'I’m to stand between the cellos. The low notes make my feet itch. If Nell should need me I’ll be very easy to find.',
    message:'Pip has a bench of his own. He’s already priced the cost of a new bridge in plums.',
    note:'Collect Pip from the counter. Deliver to the instrument shop.'},
   B:{label:'Return to 4C',preview:'Keep the old address. The court will hold Pip for the hearing.',phrase:'BB',
    pip:'The clerk wrote “Return to 4C” on my lid. He’s cut a little square in the side so I can tell Nell about the sky when we get back.',
    message:'I’ll visit Pip every day. He asked me to bring the flour tin. He says it feels odd seeing so far.',
    note:'Visit the court store. Take the flour tin.'}
  },
  watch:{
   prompt:'Milo wants to know whether to let her sleep. She wrote “Do absolutely nothing” in her diary for nine o’clock. Do I still ring?',
   K:{label:'Let Nell sleep',preview:'Take the clapper out. Nobody needs to wake up just to be told to rest.',phrase:'K',
    pip:'I put the little hammer in my pocket. This is the first appointment I’ve kept by doing absolutely nothing.',
    message:'She’s still asleep. I’ve learnt where every loose floorboard is between here and the kettle.',
    note:'Alarm cancelled. Everyone has agreed to tiptoe.'},
   B:{label:'Keep her promise',preview:'A very soft reminder at nine, with a cup of tea.',phrase:'B',
    pip:'Nine o’clock. The quietest bell. I wrote “bring tea” on the end. I understand this may require a volunteer.',
    message:'I’ll bring the tea. I’m going to leave the spoon in so she can tell it’s me.',
    note:'Quiet bell at nine. Tea for two, one spoon left in.'}
  }
 };
 const available=()=>!!S.signal.ending&&houseAnswered('door');
 const result=()=>available()?codas[S.signal.ending][S.signal.afterKey]:null;
 function link(css='soft'){
  if(!available())return '';
  return button('open','house',ico('house',16)+(result()?'At the kitchen window':'Pip has one question'),css);
 }
 function hear(key){
  const c=codas[S.signal.ending]?.[key];if(!c)return;
  if(c.phrase!=='hoist'){houseChime(c.phrase);return}
  stopHouseChime();HousePlate.flash('B');
  if(!engine())return;
  houseAudio=context.createGain();houseAudio.connect(master);
  [740,554.36].forEach((f,i)=>{
   tone(f,i*.67,2.1,.14,'sine',houseAudio);
   tone(f*2.013,i*.67,1.2,.049,'sine',houseAudio);
  });
 }
 function render(){
  const s=S.signal,e=ENDINGS[s.ending],h=houseState();
  const c=available()?codas[s.ending]:null,selected=result(),candidate=s.afterPreview;
  const draft=c?.[candidate];
  const art=HouseView.draw({ending:s.ending,answered:KitchenLine.ready(),lit:s.ending==='public'||s.ending==='watch'&&s.afterKey==='B',slot:'after'});
  const setting=!c?'':selected?`<div class="ha-result">
   <div class="hv-pip">${obj('pip',40)}<p><b>Pip</b><br>${esc(selected.pip)}</p></div>
   <div class="hp-choices">${button('ha-listen','',ico('wave',16)+' Hear the setting','soft')}${fileLink('dayoff')}${fileLink('kit')}</div>
   <div class="hp-notice" role="status"></div></div>`:
   `<div class="ha-setting"><div class="hv-pip">${obj('pip',43)}<p><b>Pip</b><br>${esc(c.prompt)}</p></div>
   ${HousePlate.switches(c,candidate)}
   <div class="ha-preview" aria-live="polite">${draft?esc(draft.preview):'Try a key to hear it. This switch only changes a local setting.'}</div>
   <div class="hp-choices">${draft?button('ha-save',candidate,'Keep this setting','primary'):''}${fileLink('kit')}</div></div>`;
  return `<div class="hp-app"><header class="hp-nav"><div class="eyebrow">4C   /   Local only</div>${button('open','signal','Last call '+ico('next',14),'micro')}</header>
   <div class="scroll hp-scroll" data-scroll><div class="hp-book ha-book">
   <h2>${esc(e.name)}</h2>
   <div class="hv-frame">${art}</div>${setting}
   ${KitchenLine.mail()?'<p class="ha-post"><b>Iona</b> · '+esc(KitchenLine.mail())+'</p>':''}
   <p>Revisit the choice in Signal to reopen the circuit. Everything you found will stay here.</p>
   <div class="hp-choices">${fileLink('signal')}${fileLink('pip')}</div>
   <div class="hp-records">${h.answers.map(brassRecordLink).join('')}</div>
   </div></div></div>`;
 }
 Object.assign(actions,{
  'ha-try'(key){
   if(!available()||result()||!['K','B'].includes(key))return;
   S.signal.afterPreview=key;
   houseRedraw(true,'ha-save');hear(key);
   $('.ha-setting .hp-choices',winEl('house'))?.scrollIntoView({block:'nearest'});
  },
  'ha-save'(key){
   if(!available()||result()||!['K','B'].includes(key)||S.signal.afterPreview!==key)return;
   S.signal.afterKey=key;delete S.signal.afterPreview;
   stopHouseChime();soundCue('send');
   houseRedraw(false);
   for(const app of ['signal','pip','calendar','messages'])refresh(app);
  },
  'ha-listen'(){
   if(!result())return;
   hear(S.signal.afterKey);
   $('.ha-result .hp-notice',winEl('house')).textContent=result().preview;
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||overlay||front()?.id!=='house'||!available()||result()||e.repeat||
   e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;
  const k=e.key.toUpperCase();
  if(k==='K'||k==='B'){e.preventDefault();actions['ha-try'](k)}
 });
 return {available,result,link,render};
})();
