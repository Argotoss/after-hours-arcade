/* Heirlooms belong to a founding line, not a town or a particular ruler.
   Only explicit family decisions may change the public simulation. */
(function(root){
  "use strict";
  const {hash,clamp}=Geography;
  const goods=[
    ['key','iron','The Orchard Key','an orchard gate','A leaf is cut through the bow. Rub a thumb over it and the veins can still be felt.'],
    ['seal','bronze','The Double Seal','a folded promise','An impression made beside a mirror yields a second seal, a little bird in flight.'],
    ['bowl','clay','The Sparrow Bowl','a shared meal','One tiny sparrow inside the rim tells the cook when to stop pouring.'],
    ['spindle','wood','The Winter Spindle','a winter blanket','Black knots circle the stem. One turn puts them into a single moving line.'],
    ['compass','silver','The Wayfinder','the road home','A scratch on the glass catches the needle at the same place every time.'],
    ['bell','bronze','The Little Bell','the sound of home','A loose bead in the hollow handle gives the last note an echo.'],
    ['tablet','clay','The Rain Tablet','a count of rainy days','Rain darkens the writing. In the dry season it looks like the print of a bird.'],
    ['lamp','glass','The Dusk Lamp','a lamp left burning','One bubble in the glass scatters a second flame across the wall.']
  ];
  const head=w=>Sim.person(w,w.watch.current);
  const letterNames={haven:'A door left open',craft:'A craft worth teaching',mercy:'A loaf for a stranger',century:'To the hundredth winter'};
  const letterNotes={
    haven:'Leave enough in the purse to find a roof in another town.',
    craft:'Teach the next pair of hands how to mend what time has worn away.',
    mercy:'When grain runs short, empty our cupboards first.',
    century:'I have written down the sounds beneath my window. Tell me which of them you can still hear.'
  };
  const keepsakeVoice={
    key:'The orchard gate rattles in its frame.',
    seal:'Hot wax spits in the stamping room.',
    bowl:'A wooden spoon taps twice on a sparrow’s beak.',
    spindle:'The spinning stops whenever the baby wakes.',
    compass:'The glass clicks once each time the needle swings.',
    bell:'The small bell answers a larger one across the square.',
    tablet:'Rain patters on a row of drying tablets.',
    lamp:'A moth stirs behind the lamp glass.'
  };
  const inheritances={
    Inventive:['The tracing','Before the chest shuts, the new keeper takes a charcoal rubbing of every mark.'],
    Restless:['Room in the pack','The new keeper cuts a strap for the chest. It can ride on one shoulder now.'],
    Devout:['A name spoken aloud','The ceremony ends with the oldest name anyone can still remember.'],
    Generous:['An open chest','The neighbors come in one by one to hold it. No one is asked to leave a coin.'],
    Resolute:['A promise to keep','No one remembers the old words of acceptance. Three new ones will do. “I have it.”'],
    Diplomatic:['Before witnesses','Two witnesses sign the page. One signs in letters, the other with a thumb covered in ash.']
  };
  function inheritanceWords(w,p,elder,item){
    const here=Sim.label(w,p.site),name=item.name.replace(/^The /,'the ');
    const line=p.name+' inherits '+name+' from '+(elder?.name||'the previous keeper')+' in '+here+'. ';
    if(p.seat!==p.site)return ['A ceremony away from home',line+'For the address, the family writes '+Sim.label(w,p.seat)+' first, then crosses it out.'];
    if(item.condition<=3)return ['Even the fragments',line+'The pieces come in a square of cloth. There is still enough here to mend.'];
    const [title,detail]=inheritances[p.trait]||inheritances.Resolute;
    return [title,line+detail];
  }
  function relic(w,p) {
    const seed=w.seed+'|'+p.line+'|handed-down', h=hash(seed);
    const [kind,material,name,sign,detail]=goods[h%goods.length];
    const site=w.sites[p.seat];
    return {id:seed,kind,material,name,sign,detail,seed,color:w.nations[w.towns[p.site].nation].color,
      condition:76+h%21,repairs:0,marks:[],origin:p.seat,originName:site.name,holder:p.id};
  }
  function heirloomFor(w,p){
    if(w.watch?.line===p.line)return w.watch.legacy.heirloom;
    return w.familyBooks?.find(b=>b.line===p.line)?.legacy.heirloom || relic(w,p);
  }
  function memory(w,type,title,text,options={}) {
    const v=w.watch,l=v.legacy,p=head(w);
    const m={id:++l.serial,year:w.year,type,title,text,site:p.site,from:null,person:p.id,
      personName:p.name,generation:p.generation,nation:w.towns[p.site].nation,home:p.site,
      standing:v.standing,faith:p.faith, ...options};
    l.memories.unshift(m);
    l.counts[type]=(l.counts[type]||0)+1;
    if(l.memories.length>64) {
      // Do not lose the start of an unfinished promise or a very recent link
      // even when a crisis produces several records in a single year.
      const keep=new Set([l.flight?.id,l.heirGift?.memory,...l.pledges.map(q=>q.memory),
        ...l.memories.slice(0,8).map(page=>page.cause)]);
      let cut=l.memories.length-1;
      while(keep.has(l.memories[cut].id))cut--;
      l.memories.splice(cut,1);l.earlier++;
    }
    const item=l.heirloom;
    if(!['founding','birth','resume'].includes(type)) {
      item.marks.push({type,year:m.year});
      if(item.marks.length>12) item.marks.shift();
    }
    return m;
  }
  function begin(w) {
    const v=w.watch;
    if(!v || v.legacy) return v?.legacy;
    const p=head(w), t=w.towns[p.site];
    const old=(w.familyBooks||[]).find(e=>e.line===v.line);
    if(old) {
      w.familyBooks=w.familyBooks.filter(e=>e!==old);
      if(old.tallies){
        Object.assign(v,old.tallies);
        if(!v.governments.includes(t.nation))v.governments.push(t.nation);
      }
      v.legacy=old.legacy;
      const l=v.legacy;
      if(w.year!==l.last || p.site!==l.site || t.nation!==l.nation || p.id!==l.heirloom.holder) {
        const missed=w.year-l.last;
        for(const q of l.pledges){
          q.due+=missed;
          const entry=l.memories.find(m=>m.id===q.memory);
          if(entry)entry.due=q.due;
        }
        l.nextOffer=(l.nextOffer||l.last)+missed;
        const gap=missed>1?' The pages between years '+l.last+' and '+w.year+' are blank.':'';
        memory(w,'resume','The book reopens',p.name+' brings the family register back to the table at '+Sim.label(w,p.site)+'.'+gap);
        if(p.seat===p.site)l.flight=null;
        l.offer=null;
      }
      l.last=w.year;l.heirloom.holder=p.id;l.site=p.site;
      l.lastEvent=w.serial;l.nation=t.nation;l.rank=v.standing;l.hungry=!!t.stress;
      if(!l.offer)schedule(w,'quiet');
      return l;
    }
    const item=relic(w,p);
    const l=v.legacy={version:1,line:p.line,serial:0,last:w.year,lastEvent:w.serial,site:t.id,nation:t.nation,
      rank:v.standing,hungry:!!t.stress,heirloom:item,coin:14,ties:30,memories:[],counts:{},
      earlier:0,recent:[],pledges:[],offer:null,heirGift:null,earned:0,yearStarted:w.year};
    const m=memory(w,'founding','The first page',p.name+' opens a small chest in '+Sim.label(w,p.site)+'. Inside lies '+item.name.replace(/^The /,'the ')+'. '+item.detail);
    l.first={...m};
    schedule(w,'founding');
    return l;
  }
  function leave(w,nextLine) {
    const v=w.watch;
    if(!v?.legacy) return;
    const books=w.familyBooks??=[];
    const {since,governments,changes,crowns,hunger,wars,flights,personal}=v;
    const records=v.records.slice(0,12);
    const tallies={since,governments,changes,crowns,hunger,wars,flights,personal,records,
      earlier:v.earlier+v.records.length-records.length,chronology:v.chronology.slice(0,4)};
    books.unshift({line:v.line,legacy:v.legacy,tallies});
    // Keep three complete private books beside the active one. Older lines
    // retain their actual object, resources and unfinished promises. There
    // are at most two lines per site and none are ticked while off the shelf.
    const archived=books.filter(b=>b.line!==nextLine)[3];
    if(archived && !archived.compact) {
      const l=archived.legacy;
      const keep=new Set([l.memories[0]?.id,l.flight?.id,l.heirGift?.memory,...l.pledges.map(q=>q.memory)]);
      const pages=l.memories.filter(m=>keep.has(m.id));
      l.earlier+=l.memories.length-pages.length;
      l.memories=pages;
      if(archived.tallies){
        const t=archived.tallies;
        t.earlier+=t.records.length;t.records=[];t.chronology=[];
      }
      archived.compact=true;
    }
  }
  function inscribe(w,key) {
    const l=begin(w);
    if(!l || l.heirGift) return;
    const p=head(w);
    if(!Object.hasOwn(letterNames,key)) return;
    const m=memory(w,'oath',letterNames[key],p.name+' slips a note under '+l.heirloom.name.replace(/^The /,'the ')+'. “'+letterNotes[key]+'”');
    w.interventions++;
    l.heirGift={key,by:p.name,year:w.year,site:p.site,generation:p.generation,memory:m.id};
    if(key==='century'){
      const t=w.towns[p.site];
      m.due=w.year+100;
      m.text+=' The seal bears a date a century away.';
      Object.assign(l.heirGift,{due:m.due,nation:t.nation,faith:t.faith,pop:t.pop,founded:t.founded,serial:w.serial,
        tech:Sim.level(w,t),repairs:l.heirloom.repairs,knownCube:t.echo>=8});
    }
    return m;
  }
  function readCentury(w,g){
    const l=w.watch.legacy,p=head(w),home=w.towns[p.site],there=w.towns[g.site];
    const since=w.year-g.year,site=Sim.label(w,g.site);
    const lead=p.name+' opens a letter '+since+' years old. '+g.by+' counted '+g.pop+' people in '+site+' and wrote down a sound. “'+keepsakeVoice[l.heirloom.kind]+'” ';
    // The outcome depends on the village that received the letter, even when
    // the corresponding public records have rolled into the century totals.
    let title,detail,changes;
    if(!there.pop || there.founded!==g.founded || there.charter>g.serial){
      title='A sound no street remembers';
      detail=(!there.pop?'The old village is empty.':'The new roofs at '+site+' stand on older foundations.')+
        ' The drawing on the back of the letter gives the family a pattern for a lost part.';
      changes={condition:29,ties:10};
    }else if(!g.knownCube && there.echo>=8){
      title='Before the square';
      detail='No one in the letter speaks of the Cube. At '+site+' the children find it difficult to picture a world without it. The family lends the letter to their teachers.';
      changes=Sim.level(w,home)<Sim.TECH.length?{research:34,ties:12}:{coin:14,ties:12};
    }else if(there.nation!==g.nation || w.nations[g.nation].founded>g.year){
      title='A seal from another country';
      detail='The old seal of '+w.nations[g.nation].name+' is unfamiliar in '+site+'. The clerks of '+w.nations[there.nation].name+' pay for a copy to settle a boundary claim.';
      changes={coin:19,ties:6};
    }else if(there.faith!==g.faith){
      title='The song beneath the song';
      detail='The elders find a forgotten verse in the margin. The singers of '+Sim.BELIEFS[there.faith].name+' borrow its melody for a procession.';
      changes={ties:24,coin:8};
    }else if(l.heirloom.repairs>g.repairs){
      title='A reply written in gold';
      detail='The keeper traces the newer joins. Each repair is a different hand answering the letter. A local apprentice copies the pattern.';
      changes={ties:9,condition:24,coin:8};
    }else if(Sim.level(w,there)>g.tech){
      title='All the new noises';
      detail='There have been '+(Sim.level(w,there)-g.tech)+' discoveries in '+w.nations[there.nation].name+' since the letter was sealed. The family buys a day of quiet to listen.';
      changes={coin:-2,ties:18,condition:15};
    }else{
      title='The hundredth winter';
      detail='There are '+there.pop+' people in '+site+' now. At an outdoor supper the children fall silent. For an instant they can hear it too.';
      changes={ties:12,grain:Math.round(home.pop*.3)};
    }
    const result=apply(w,changes,title);
    const m=memory(w,'callback',title,lead+detail,{...result,from:p.site===g.site?null:g.site,
      cause:g.memory,causeYear:g.year,causeLabel:letterNames[g.key]});
    l.heirGift=null;
    return m;
  }
  function payGift(w,reason) {
    const l=w.watch.legacy,g=l.heirGift;
    if(!g) return;
    if(g.key==='century')return w.year>=g.due?readCentury(w,g):undefined;
    if(!(reason==='succession' || (reason==='exile' && g.key==='haven') || (reason==='famine' && g.key==='mercy')))return;
    const p=head(w);
    const intro=p.name+' finds the note '+g.by+' left in year '+g.year+'. ';
    const title='A message under the lining';
    const changes={haven:{coin:12},craft:{condition:24,ties:5},mercy:{grain:50,ties:12}}[g.key];
    const result=apply(w,changes,title);
    const impact={haven:'A seam opens to reveal the spare purse. It holds enough for a roof and a little firewood.',
      craft:'The neighbors help mend the heirloom using a tracing on the back of the note.',
      mercy:result.effects.grain?'The family brings bread to the village granary.':'The granary is full. The household shares bread from its own table.'}[g.key];
    l.heirGift=null;
    return memory(w,'callback',title,intro+impact,{...result,from:g.site===p.site?null:g.site,cause:g.memory,causeYear:g.year});
  }
  // Preview and commit use the same bounds, including the current village's
  // storage and political neighbors. A late debt can exhaust the purse.
  function apply(w,changes,title,origin) {
    const l=w.watch.legacy,h=l.heirloom;
    const {effects,event,neighbor}=Sim.familyImpact(w,changes,title,origin);
    effects.coin=clamp(changes.coin||0,-l.coin,99-l.coin);
    effects.ties=clamp(changes.ties||0,-l.ties,100-l.ties);
    effects.condition=clamp(changes.condition||0,-h.condition,100-h.condition);
    const affordable=(changes.coin||0)>=-l.coin && (changes.ties||0)>=-l.ties;
    if(title){
      l.coin+=effects.coin;l.ties+=effects.ties;h.condition+=effects.condition;
      if(effects.condition>0)h.repairs++;
      l.earned+=Math.max(0,effects.coin);
    }
    return {effects,event,neighbor,affordable};
  }
  function schedule(w,trigger) {
    const l=w.watch.legacy,p=head(w),t=w.towns[p.site];
    const urgent=['exile','return','succession','cube','famine'].includes(trigger);
    const current=l.offer;
    if(current){
      if(current.until>w.year && current.person===p.id && current.site===p.site && current.nation===t.nation &&
         (!urgent || trigger===current.trigger))return;
      l.offer=null;
      l.nextOffer=w.year+4;
    }
    if(!root.Petitions || l.pledges.length>=5)return;
    if(!urgent && w.year<(l.nextOffer||0)) return;
    if(!trigger)trigger='quiet';
    const offer=root.Petitions.offer(w,trigger);
    if(!offer){l.nextOffer=w.year+3;return;}
    l.offer={...offer,year:w.year,until:w.year+8,person:p.id,site:p.site,nation:t.nation,trigger};
    l.recent.unshift(offer.id);
    if(l.recent.length>5)l.recent.pop();
  }
  function answer(w,index) {
    const l=w.watch?.legacy,o=l?.offer;
    if(!o || o.until<=w.year) return;
    if(index===-1){
      l.offer=null;l.nextOffer=w.year+5;
      return {declined:true};
    }
    const option=o.options[index],p=head(w);
    if(!option || o.person!==p.id || o.site!==p.site || !apply(w,option.effects).affordable)return;
    const result=apply(w,option.effects,o.title);
    const m=memory(w,'oath',o.title,p.name+' chooses “'+option.label+'”. '+option.detail,result);
    if(option.delay>0){
      m.due=w.year+option.delay;
      l.pledges.push({key:option.key,year:w.year,due:m.due,site:p.site,nation:w.towns[p.site].nation,serial:w.serial,
        person:p.id,personName:p.name,generation:p.generation,kind:l.heirloom.kind,
        memory:m.id,label:option.label,origin:m.event});
    }
    l.offer=null;l.nextOffer=w.year+7;
    w.interventions++;
    return m;
  }
  function resolve(w) {
    const l=w.watch.legacy;
    if(!root.Petitions || !l.pledges.length)return;
    const p=head(w),keep=[];
    for (const q of l.pledges){
      if(q.due>w.year){keep.push(q);continue;}
      const ending=root.Petitions.resolve(w,q);
      if(!ending)continue;
      const result=apply(w,ending.effects,ending.title,q.origin);
      memory(w,'callback',ending.title,ending.text,{...result,from:q.site===p.site?null:q.site,
        cause:q.memory,causeYear:q.year,causeLabel:q.label});
    }
    l.pledges=keep;
  }
  function returnHome(w){
    const plan=Sim.homecoming(w,true);
    if(!plan?.event)return;
    const l=w.watch.legacy;
    const page=l.memories.find(m=>m.type==='return' && m.event===plan.event);
    if(page){
      page.effects={...page.effects,coin:-plan.coin,ties:-plan.ties};
      page.title='The road home';
      page.text+=' The household pays for '+plan.migrants+' people to put down roots under the banner of '+w.nations[w.towns[plan.dest].nation].name+'.';
    }
    return page;
  }
  function repair(w,request){
    const plan=root.Workshop.plan(w,request);
    if(!plan)return;
    const l=w.watch.legacy,h=l.heirloom;
    const dedication=l.memories.find(m=>m.id===plan.memory);
    const result=apply(w,plan.changes,plan.title);
    l.lastRepair=w.year;
    w.interventions++;
    const m=memory(w,'repair',plan.title,plan.text,{...result,method:plan.method,
      cause:dedication?.id,causeYear:dedication?.year,from:dedication?.site===l.site?null:dedication?.site});
    h.dedication={title:dedication?.title,year:dedication?.year,method:plan.method,memory:m.id};
    return m;
  }
  // An heir may have children of their own while a grandparent still holds
  // the chest. Remember the birth before a move later in the year.
  function birth(w,parent,baby){
    if(!w.watch?.legacy || parent.line!==w.watch.line)return;
    const abroad=parent.seat!==parent.site;
    const text=abroad?parent.name+' gives '+baby.name+' two places to remember. The birth took place in '+Sim.label(w,parent.site)+'. The family is from '+Sim.label(w,parent.seat)+'.':
      parent.name+' writes '+baby.name+' on the next line. The baby is generation '+baby.generation+'.';
    memory(w,'birth',abroad?'Two places for a child':'A new name in the register',text,
      {site:parent.site,child:baby.id,parent:parent.id,parentName:parent.name});
  }
  function observe(w) {
    const v=w.watch;
    if(!v) return;
    const l=begin(w),p=head(w),t=w.towns[p.site],item=l.heirloom;
    const annual=w.year>l.last, succession=p.id!==item.holder;
    const was=l.site;
    let trigger=null;
    if(annual){
      if((w.year-l.yearStarted)%6===0){
        const rich=t.food>t.pop*.58;
        l.coin=clamp(l.coin+(t.stress?-2:rich?3:1),0,99);
        l.ties=clamp(l.ties+(t.trade?2:1),0,100);
        item.condition=Math.max(0,item.condition-1);
      }
    }
    if(succession) {
      const elder=Sim.person(w,item.holder);
      const [title,text]=inheritanceWords(w,p,elder,item);
      const gift=memory(w,'succession',title,text,
        {previous:elder?.id,effects:{condition:-Math.min(3,item.condition)}});
      l.lastSuccession=gift.id;
      item.condition=Math.max(0,item.condition-3);
      item.holder=p.id;
      trigger='succession';
    }
    if(was!==t.id){
      const fleeing=p.seat!==p.site;
      trigger=fleeing?'exile':'return';
      const name=item.name.replace(/^The /,'the ');
      const text=fleeing?p.name+' takes '+name+' out of '+Sim.label(w,was)+'. The family finds shelter at '+Sim.label(w,p.site)+'.':
        p.name+' brings '+name+' back from '+Sim.label(w,was)+' to '+Sim.label(w,p.site)+'.';
      const wear=Math.min(item.condition,fleeing?11:3);
      item.condition-=wear;
      const record=w.events.find(e=>e.id>l.lastEvent && e.type===(fleeing?'fall':'founding') &&
        e.sites.includes(fleeing?was:t.id));
      const page=memory(w,trigger,fleeing?'What the family carried':'A door opens again',text,
        {from:was,event:record?.id,cause:l.flight?.id,causeYear:l.flight?.year,effects:{condition:-wear}});
      l.flight=fleeing?{id:page.id,year:w.year}:null;
    } else if(t.nation!==l.nation || v.standing!==l.rank) {
      const old=w.nations[l.nation], next=w.nations[t.nation];
      const text=t.nation!==l.nation?'At '+Sim.label(w,p.site)+', '+old.name+' gives way to '+next.name+'. '+p.name+' keeps the family chest.':
        p.name+' now holds a different station in '+next.name+'.';
      memory(w,'government',v.standing,text);
      trigger=trigger||'government';
    }
    if(t.stress && !l.hungry){
      memory(w,'famine','The short measure','The granary at '+Sim.label(w,p.site)+' has run short. '+p.name+' counts smaller portions at the family table.');
      trigger=trigger||'famine'; payGift(w,'famine');
    }
    const fresh=[];
    for(const ev of w.events) {
      if(ev.id<=l.lastEvent)break;
      if(ev.sites.includes(p.site) || (['war','peace'].includes(ev.type)&&ev.nations.includes(t.nation)) ||
         (ev.cause && l.memories.some(m=>m.event===ev.cause && m.effects))) fresh.push(ev);
    }
    const types={tech:'invention',war:'war',trade:'trade',cube:'cube',faith:'cube',peace:'peace'};
    for (const ev of fresh.reverse()){
      const type=types[ev.type];
      if(!type || type==='trade' && w.year-(l.lastTrade||-12)<12) continue;
      const site=ev.type==='trade'?ev.sites.find(i=>i!==p.site)??p.site:ev.sites[0]??p.site;
      const text=ev.text.replace(/\{([ptn])(\d+)\}/g,(_,k,id)=>k==='p'?Sim.person(w,+id)?.name||'a former resident':k==='n'?w.nations[id].name:Sim.label(w,+id));
      const cause=l.memories.find(m=>m.event && m.event===ev.cause);
      const from=type==='trade'&&ev.sites.includes(p.site)?p.site:cause?.site;
      const effects=type==='war'?{condition:-Math.min(3,item.condition)}:undefined;
      memory(w,type,ev.title,text,{site,event:ev.id,from:from!=null && from!==site?from:null,
        cause:cause?.id,causeYear:cause?.year,effects});
      if(type==='trade')l.lastTrade=w.year;
      if(type==='war') item.condition=Math.max(0,item.condition-3);
      trigger=trigger||type;
    }
    if(succession)payGift(w,'succession');
    if(was!==t.id && p.seat!==p.site)payGift(w,'exile');
    l.site=p.site;l.nation=t.nation;l.rank=v.standing;
    if(annual){
      if(l.heirGift?.key==='century')payGift(w,'calendar');
      resolve(w);
    }
    schedule(w,trigger);
    l.last=w.year;l.lastEvent=w.serial;l.hungry=!!t.stress;
    return trigger;
  }
  root.Household={begin,leave,birth,observe,inscribe,answer,returnHome,repair,letterNames,letterNotes,heirloomFor,preview:(w,changes)=>apply(w,changes)};
})(globalThis);
