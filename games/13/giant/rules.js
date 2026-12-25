/* Case II. Court findings are separate from physical demonstrations.
   Examining a model preserves the result. Entering it in court changes testimony. */
window.GiantRules = (() => {
  'use strict';
  const { people, file, lines, studies, follow, privateBuyer } = GIANT;
  const examinations = Object.keys(studies);
  const witnessIds = Object.keys(people);
  const line = id => lines.find(x => x.id === id);
  const push = (list, id) => { if (!list.includes(id)) list.push(id); };
  const filed = (s, id) => s.findings.includes(id);
  const measured = (s, code) => s.proof.includes(code);
  const canRecall = s => ['giant','seam','control','seat','owner','sale'].every(i=>filed(s,i));
  const recordedRecall = s => GIANT.recall.find(q=>q.id===s.recall);
  const unlocked = (s, x) => !!x && (!x.after || filed(s, x.after));
  const roster = (s, w) => lines.filter(x => x.w === w && unlocked(s, x));
  const canModel = (s, k) => examinations.includes(k) &&
    (k !== 'rig' || (measured(s, 'silk') && measured(s, 'shadow')));
  const documents = s => Object.keys(file).filter(k => {
    if (k === 'F') return filed(s, 'owner');
    if (k === 'G') return filed(s, 'buyer');
    if (k === 'H') return filed(s, 'giant');
    return k.length === 1 || measured(s, k);
  });
  const reply = (s, id) => id === 'buyer' && s.discretion ? privateBuyer : line(id);
  const prompts = (s, id) => {
    const x = line(id), p = follow[id];
    return [
      {label:p.first, text:x.press},
      {label:p.second, text:filed(s,p.ifKnown) ? p.changed : p.aside}
    ];
  };
  const updated = (s,id) => !filed(s,id) && s.transcript[id+'-2']===follow[id].aside && filed(s,follow[id].ifKnown);
  const initial = () => ({
    version:2, id:'giant', page:'replay', back:'court', tab:'bench', position:2, reverse:false,
    proof:[], findings:[], asked:[], miss:[], seen:[], visits:['giant'], work:{},
    trust:4, detail:0, pin:false, discretion:false, closing:[], ending:'',
    bench:'', evidence:{}, transcript:{}, amended:[], answered:[], plies:{}, recall:'', edit:0
  });

  // Saves may come from the early preview or a storage-limited local browser.
  // Never trust a saved string as HTML or as a new document identifier.
  function restore(raw){
    if (!raw || typeof raw!=='object' || !line(raw.id)) return null;
    const s = initial();
    const extract=(k,valid)=>Array.isArray(raw[k]) ? [...new Set(raw[k].filter(valid))] : [];
    s.proof=extract('proof',k=>examinations.includes(k));
    if(!canModel(s,'rig'))s.proof=s.proof.filter(k=>k!=='rig');
    s.reverse=raw.reverse===true && measured(s,'rig');
    s.miss=extract('miss',v=>typeof v==='string' && lines.some(x=>
      [...Object.keys(file),'bluff'].some(k=>v===x.id+'|'+k)));
    s.trust=Number.isInteger(raw.trust) ? Math.min(6,Math.max(0,raw.trust)) : 4;
    s.visits=extract('visits',id=>!!line(id));
    s.asked=extract('asked',v=>lines.some(x=>v===x.id+'-1'||v===x.id+'-2'));
    for (const id of extract('findings',v=>!!line(v))){
      const x=line(id);
      if(!unlocked(s,x)) continue;
      if(x.proof!=='bluff'&&!documents(s).includes(x.proof))continue;
      push(s.findings,id);
      const used=raw.evidence?.[id];
      if(id==='buyer'&&raw.discretion===true)s.evidence[id]='private';
      else if(id==='floor'&&used==='bluff')s.evidence[id]='bluff';
      else s.evidence[id]=x.proof;
    }
    GiantJury.restore(s,raw);
    if(canRecall(s)&&GIANT.recall.some(q=>q.id===raw.recall))s.recall=raw.recall;
    for (const id of s.asked){
      const index=Number(id.slice(-1))-1, parent=id.slice(0,-2);
      const p=follow[parent], prior=raw.transcript?.[id];
      // Retain which version was heard even if a later admission opens another.
      s.transcript[id]=index===1 && [p.aside,p.changed].includes(prior) ? prior : prompts(s,parent)[index].text;
    }
    s.amended=extract('amended',id=>!!line(id)&&s.transcript[id+'-2']===follow[id].changed);
    s.discretion=raw.discretion===true && filed(s,'buyer');
    s.seen=extract('seen',v=>documents(s).includes(v));
    s.id=unlocked(s,line(raw.id)) ? raw.id : 'giant';
    push(s.visits,s.id);
    s.pin=raw.pin===true && !filed(s,s.id);
    s.detail=[1,2].includes(raw.detail)&&s.asked.includes(s.id+'-'+raw.detail)?raw.detail:0;
    for(const k of examinations){
      const v=raw.work?.[k];
      if(v&&typeof v==='object'&&!Array.isArray(v)){
        // A browser could close between a final model change and filing it.
        // Keep the solved positions and allow the result to be recorded again.
        s.work[k]={...v,proved:measured(s,k)&&v.proved===true};
      }
    }
    if(['bench','file','notes'].includes(raw.tab)) s.tab=raw.tab;
    s.page=['replay','court','record','workshop','closing','study','verdict'].includes(raw.page)?raw.page:'court';
    s.back=['court','workshop','record','replay'].includes(raw.back)?raw.back:'court';
    if(canModel(s,raw.bench))s.bench=raw.bench;
    if(s.page==='study'&&!s.bench)s.page='workshop';
    if(Number.isFinite(raw.position))s.position=Math.min(6,Math.max(0,raw.position));
    if(Array.isArray(raw.closing)){
      for(const [i,n] of raw.closing.entries()){
        if(!closing[i]?.options[n]||!Number.isInteger(n))break;
        s.closing.push(n);
      }
    }
    s.edit=Number.isInteger(raw.edit)&&raw.edit>=0&&raw.edit<=s.closing.length?raw.edit:s.closing.length;
    if(raw.ending && s.closing.length===closing.length) {
      s.ending=verdict(s);
      s.page='verdict';
    } else if(s.page==='verdict')s.page='closing';
    return s;
  }

  function select(s,id) {
    if(!unlocked(s,line(id)))return;
    if(s.id!==id){s.detail=0;s.pin=false}
    s.id=id;
    s.page='court';
    push(s.visits,id);
  }
  function ask(s,index) {
    if(![1,2].includes(index)||filed(s,s.id))return;
    const key=s.id+'-'+index;
    const text=prompts(s,s.id)[index-1].text;
    if(index===2&&updated(s,s.id))push(s.amended,s.id);
    s.detail=index;
    s.transcript[key]=text;
    push(s.asked,key);
  }
  function canBluff(s,x=line(s.id)) {
    if(x.id==='buyer')return s.asked.includes('buyer-1');
    return s.asked.some(a=>a.startsWith(x.id+'-'));
  }
  const offeredPrivate = s => s.id==='buyer' && s.asked.includes('buyer-2') && !filed(s,'buyer');
  function submit(s,key) {
    const x=line(s.id);
    if(filed(s,x.id))return null;
    if(key==='private'&&!offeredPrivate(s))return null;
    if(key==='bluff'&&!canBluff(s))return null;
    if(!['private','bluff'].includes(key)&&!documents(s).includes(key))return null;
    const before=s.trust;
    const conflict=key==='bluff' && x.id==='floor' && s.asked.includes('floor-2');
    if(x.proof===key || key==='private'|| conflict){
      if(key==='private')s.discretion=true;
      push(s.findings,x.id);
      s.evidence[x.id]=key;
      s.trust=Math.min(6,s.trust+1);
      s.detail=0;
      s.pin=false;
      return {accepted:true,delta:s.trust-before};
    }
    const token=x.id+'|'+key;
    const again=s.miss.includes(token);
    if(!again){
      s.miss.push(token);
      s.trust=Math.max(GiantJury.secured(s),s.trust-(key==='bluff'?2:1));
    }
    return {accepted:false,delta:s.trust-before,again};
  }
  function recommendation(s){
    // Follow evidence back into the courtroom instead of sending the player
    // through all three benches before talking to anyone.
    for(const k of examinations){
      const id=studies[k].topic;
      if(measured(s,k)&&unlocked(s,line(id))&&!filed(s,id)){
        return ['use:'+k,'Bring the '+file[k][0].toLowerCase()+' to '+studies[k].witness];
      }
    }
    if(!measured(s,'shadow'))return ['study:shadow','Match the 240 cm shadow'];
    if(!measured(s,'silk'))return ['study:silk','Compare the edges of the silk'];
    if(!measured(s,'rig'))return ['study:rig','Trace the blue line'];
    if(canRecall(s)&&!s.recall)return ['recall','Ask Rue one last question'];
    const ids=['seat','painter','buyer','owner','sale','knife','threat','floor','cue'];
    const id=ids.find(i=>unlocked(s,line(i))&&!filed(s,i));
    if(!id && s.trust<3 && GiantJury.pending(s).length)return ['trust','Answer a note from the jury'];
    if(!id)return ['page:closing','Prepare your closing'];
    return ['topic:'+id,people[line(id).w][0]+' · '+line(id).name];
  }
  const unlocks = {
    giant:['cue','Ada’s cue correction enters as exhibit H.'],
    painter:['buyer','Fenn is prepared to talk about his customer.'],
    buyer:['owner','Exhibit G follows the old silk out of the building.'],
    owner:['sale','The auctioneer releases the marked catalogue, exhibit F.'],
    seam:['control','Ask Rue who could work the line.']
  };
  const closing=[
    {label:'The figure',question:'Whose silhouette did the audience see?',options:[
      ['Leo in his stage hat','The witness recognised Leo by his hat.',['giant']],
      ['A little jointed double','The figure stood on the dry puppet rail.',['giant']],
      ['A stand-in from the paint loft','The painter copied Leo’s costume and wore it on stage.',['painter','giant']]
    ]},
    {label:'The split',question:'What parted the silk?',options:[
      ['A removable stitch','A pull on the free end opened two finished edges.',['seam']],
      ['The knife from the act','The blade from the front row cut the fabric.',['knife','seam']],
      ['An accidental tear','The old weave simply gave way under its weight.',['seam']]
    ]},
    {label:'The cloth',question:'What became of the promised gift?',options:[
      ['It was ruined on stage','The two panels were the remains of the original.',['owner']],
      ['Its fate is outside my case','I make no claim about where the old silk went.',[]],
      ['It was sold and sent away','Lot 17 left by rail before the audience arrived.',['owner','sale']]
    ]},
    {label:'Responsibility',question:'What will you ask the jury to find?',options:[
      ['Name the owner','Rue Voss operated the private lever to stage the loss.',['control','seat']],
      ['Name the painter','Fenn built the figure and pulled the line from his loft.',['painter','control']],
      ['Defend Leo alone','Decide whether Leo wielded a knife. Leave the operator unnamed.',[]]
    ]}
  ];
  const ended = {
    whole:['Not guilty','The seventh boat',
      'The forewoman lays the marked catalogue beside the freight copy. “There’s your seventh boat,” she says. “It was already on a train.”',
      'The court orders an inquiry into the sale. In Northport a porter opens crate 17. Under the tissue, untouched, a silver stitch catches the morning light.'],
    lever:['Not guilty','One hand on the lever',
      'The jury asks for the yoke to be worked again. This time everyone watches the box. Rue’s thumb rubs a little crescent into the velvet rail.',
      'Leo is cleared. The theatre must account for the hidden mechanism. No finding is made about the original painting.'],
    doubt:['Not guilty','A narrow defense',
      '“Did this man cut that cloth?” The forewoman gives the jury’s only answer. “No.” Leo takes off his hat and studies the dent as though it had appeared overnight.',
      'The public record stops there. Tomorrow there will still be a blank wall at City Hall.'],
    painter:['Not guilty','The wrong man waits',
      'The jury lets Leo go. A second chair is brought in for the painter. The clerk reads the note about cutting Pike twice, slower the second time.',
      'Fenn puts his brushes in a row on the bench. No one has shown how a man in the loft could pull that line.'],
    split:['No verdict','A second hearing',
      'The jury asks for the little figure and then, an hour later, for the knife. When they come back the forewoman is still shaking her head.',
      'The hearing must start again. On the courthouse steps Leo puts a hand up to shield his face from the flashbulbs.'],
    guilty:['Guilty','The familiar hat',
      'The clerk reads the charge again. The jury accepts the sighting. The dent in a hat has done what a dozen years of service could not.',
      'Someone wraps the stage knife in brown paper. It disappears into a drawer marked with Leo’s name.']
  };
  // The warnings in counsel’s draft and the jury’s actual reasoning share
  // the same rules. Missing support leaves room for reasonable doubt. A
  // statement disproved by counsel's own record can break the argument.
  function weigh(s){
    const [figure,split,cloth,blame]=s.closing;
    const has=(...ids)=>ids.every(id=>filed(s,id));
    const issues=[];
    let conflict=false;
    const need=(id,text)=>{if(!has(id))issues.push(text)};
    const contradict=text=>{conflict=true;issues.push(text)};
    if(figure===1)need('giant','Put the projection to Ada.');
    if(figure===0&&has('giant'))contradict('Your projection rules out Leo.');
    if(figure===2){
      if(has('giant'))contradict('A stand-in would have left prints on the same wet boards.');
      else issues.push('No witness saw anyone else wearing Leo’s costume.');
    }
    if(split===0)need('seam','Put the silk study to Fenn.');
    if(split===1&&(has('knife')||has('seam')))contradict('The blade theory conflicts with your evidence.');
    if(split===2&&has('seam'))contradict('An accidental tear cannot leave two finished edges.');
    if(cloth===0&&has('owner'))contradict('The marked painting was on a train.');
    if(cloth===2){
      need('owner','Establish the shipment.');
      need('sale','A shipment alone does not establish a sale.');
    }
    if(blame===0){
      need('seat','Put the owner in the box.');
      need('control','Prove which lever operated the figure.');
    }
    if(blame===1){
      if(s.discretion)issues.push('You promised Fenn you would leave his name out.');
      if(has('control'))contradict('The loft was disconnected from the mechanism.');
      else if(measured(s,'rig'))issues.push('You have kept the result of the cue study out of court. It rules out the loft.');
      else issues.push('Making the figure is different from operating it.');
    }
    if(s.trust<3)issues.push(GiantJury.pending(s).length?'The jury is wary. You can earn trust by answering questions from the box.':'The jury is wary. More admissions could win them back.');
    const shadow=figure===1 && has('giant');
    const seam=split===0 && has('seam');
    const chain=blame===0 && has('control','seat');
    const sale=cloth===2 && has('owner','sale');
    const grounds=[shadow,seam,has('knife'),has('floor','threat'),sale].filter(Boolean).length;
    return {issues,conflict,shadow,seam,chain,sale,grounds};
  }
  function verdict(s){
    const {shadow,seam,chain,sale,grounds,conflict}=weigh(s);
    const blame=s.closing[3];
    if(shadow&&seam&&chain&&sale&&s.trust>=3)return 'whole';
    if(shadow&&seam&&chain&&!conflict&&s.trust>=2)return 'lever';
    if(grounds>=2 && s.trust>=2 && !conflict){
      if(blame===1 && filed(s,'painter'))return 'painter';
      if(blame===2 || (shadow&&seam))return 'doubt';
    }
    // A narrower defense can establish that the charged object was already
    // far away, without claiming to know how the stage trick worked.
    if(blame===2&&sale&&s.trust>=2&&!conflict)return 'doubt';
    if(grounds>0 || ['giant','seam','owner'].some(id=>filed(s,id)))return 'split';
    return 'guilty';
  }
  function epilogue(s){
    const result=ended[s.ending];
    if(!result)return '';
    if(s.ending==='painter' && s.discretion) return 'You promised to leave Fenn’s name out. He looks at you once, then turns his chair toward the wall.';
    if(s.ending==='whole'&&s.recall)return recordedRecall(s).echo;
    if(s.ending==='whole' && s.discretion) return 'The freight copy tells its story without a name. The next playbill credits Fenn with the scenery. There is no mention of a witness.';
    if(s.ending==='whole'&&filed(s,'cue')&&filed(s,'threat'))return 'On opening night Ada turns the poster round. For the first time both their names are the same size.';
    if(s.ending==='whole')return 'Leo asks if he may have the little figure. “It got the bow exactly right,” he says.';
    if(s.ending==='doubt'&&filed(s,'sale'))return 'The clerk keeps the catalogue beside the freight copy. The jury has agreed on Leo alone.';
    return '';
  }
  return {initial,restore,line,filed,measured,canModel,unlocked,roster,documents,reply,prompts,select,ask,
    canBluff,offeredPrivate,submit,updated,recommendation,unlocks,closing,ended,verdict,epilogue,push,
    examinations,witnessIds,canRecall,recordedRecall,weigh};
})();

