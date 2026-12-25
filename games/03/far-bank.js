'use strict';

// The auxiliary winding shares the front panel but has its own mechanical presets.
const FarBank=(()=>{
  const stages=['hunt','phase','answer','search','patch','choice','tune','send','end'];
  const routes=['hold','carry','cut'];
  const names={hold:'Keep watch',carry:'Take the rope',cut:'Cut the line'};
  const titles={hold:'Light work',carry:'The shape of a hand',cut:'A day of her own'};
  const active=s=>!!s.far?.active;
  const seed=s=>s.cadence.reduce((a,b)=>(a*31+b)&65535,8191+parseInt(s.call,2)*257+(s.erased==='1'?73:s.erased==='0'?29:0));
  const other=bit=>bit==='1'?'0':'1';
  const code=s=>s.call.split('').map(other).join('')+other(s.erased||s.brush||s.call[3]);
  const slot=s=>({field:s.field,freq:s.freq,gain:s.gain,filter:s.filter});
  const ready=s=>['phase','answer','patch','choice','send','end'].includes(s.far.stage);
  const fate=s=>s.far?.seen.at(-1)||'';
  const finalCode=s=>{
    const f=s.far;
    if(f.choice==='cut')return '';
    const [visitor,sable]=['010'+f.mark,'100'+other(f.mark)];
    return f.choice==='hold'?[...visitor].map(other).join(''):Station.reverse(sable);
  };
  function toggle(s){
    if(!s.call)return false;
    if(!s.far)s.far={stage:'hunt',active:false,standby:{field:'Wren',freq:684,gain:52,filter:'wide'},
      mark:'',choice:'',seen:[],scratch:null,hint:0,tapes:[],probes:'',pauses:[],draft:'',echoes:[],returns:[],last:'',mainTape:''};
    const preset=s.far.standby;
    s.far.standby=slot(s);Object.assign(s,preset);
    s.far.active=!s.far.active;
    return true;
  }
  function change(s,stage){
    const f=s.far;
    f.stage=stage;f.scratch=null;f.hint=0;f.draft='';
  }
  function target(s,stage=s.far.stage,choice=s.far.choice){
    const f=s.far;
    const dx=40+(parseInt(s.call,2)+1)*8;
    let field='Wren',at=684,min=38,max=64,filter='narrow',pulses='010';
    if(['search','patch','choice'].includes(stage)){
      const north=f.mark==='0';
      field=north?'Lark':'Heron';at=684+(north?-dx:dx);
      min=north?69:17;max=north?88:36;filter=north?'narrow':'wide';
      pulses=FarPatch.loop(seed(s),s.call,f.mark);
    }
    if(['tune','send','end'].includes(stage)){
      const n=seed(s)%17;
      if(choice==='hold'){field='Rook';at=478-n;min=41;max=54;filter='narrow';pulses='010'+f.mark;}
      if(choice==='carry'){field='Kite';at=229+n;min=21;max=37;filter='wide';pulses='100'+other(f.mark);}
      if(choice==='cut'){field='Wren';at=684;min=6;max=15;filter='narrow';pulses='001'+f.mark;}
    }
    return {id:'far-live',field,at,min,max,filter,code:pulses,name:'The other shore'};
  }
  function band(s){
    const t=target(s),side=Station.names.indexOf(s.field),near=s.field===t.field;
    const twin=near&&['search','patch','choice'].includes(s.far.stage);
    const mirror={id:'far-mirror',field:s.field,at:twin?1368-t.at:near?1000-t.at:147+((side*167+seed(s))%710),
      min:twin?t.min:10,max:twin?t.max:90,filter:twin?t.filter:'either',code:s.call,name:'Reflection',note:'Reflection',twin};
    const low={...mirror,id:'far-static',at:mirror.at<500?853:147};
    return near?[t,mirror]:[mirror,low];
  }
  // A decision on the auxiliary winding physically changes the main band.
  // The spare ridge between the old field tapes stays clear of all four patrols.
  function returnSignal(s,id=fate(s)){
    if(!id)return null;
    const f=s.far,n=parseInt(s.call,2)*2+(f.mark==='1'?1:0);
    const heard=f.probes||s.call.slice(0,3)+s.call.slice(1);
    const [at,min,max,filter,pulses]={
      hold:[409+n,45,65,'narrow',heard.slice(0,3)+'010'],
      carry:[611-n,18,40,'wide',heard.slice(3)+'100'],
      cut:[218+n,62,81,'narrow','001'+heard.slice(0,3)]
    }[id];
    return {id:'sable-'+id,returnOf:id,field:'Wren',at,min,max,filter,code:pulses,name:'The fourth lamp',note:'Spill from the other winding'};
  }
  const pending=s=>s.far?s.far.seen.filter(id=>!s.far.returns.includes(id)).reverse():[];
  function waiting(s,r){
    return !!r.p.returnOf&&r.locked&&!s.far.returns.includes(r.p.returnOf);
  }
  const reflection=(s,r)=>r.locked&&!!r.p.note&&!s.far.echoes.includes(s.field);
  const action=(s,r)=>reflection(s,r)?'Record':({phase:'Null',answer:'Reply',patch:'Patch',choice:'Review',send:s.far.choice==='cut'?'Cut link':'Key',end:'Read'})[s.far.stage]||'Record';
  function capture(s,r) {
    if(!active(s)||ready(s)||!r.locked||r.p.id!=='far-live')return false;
    const f=s.far;
    f.tapes.push(slot(s));
    f.last='t'+(f.tapes.length-1);
    if(f.stage==='hunt')change(s,'phase');
    else if(f.stage==='search')change(s,'patch');
    else change(s,'send');
    s.unread=true;
    return true;
  }
  function finish(s){
    const f=s.far;
    if(!active(s)||f.stage!=='send'||f.draft!==finalCode(s)||f.choice==='cut'&&s.gain!==0)return false;
    change(s,'end');
    f.seen=f.seen.filter(id=>id!==f.choice).concat(f.choice);
    s.unread=true;
    return true;
  }
  function letter(s){
    const f=s.far,t=target(s),north=f.mark==='0';
    const offset=Math.abs(t.at-684);
    return {
      hunt:'Wren has two shadows. Leave the dish on the three knocks. Close the filter until you can see the thread between them.',
      phase:'Two copies of the knock. Slip one against the other. What survives the silence belongs to somebody else.',
      answer:'I have been keeping the lamp lit with the light from your window. Will you stand where I can see you?',
      search:'Your '+(north?'short':'long')+' pulse fell '+offset+' kHz '+(north?'below':'above')+' Wren’s 684. Look '+(north?'northwest. I am very faint.':'southeast. I am very close.'),
      patch:'I held the rope. He never saw me. Put our voices on separate wires and I can show you what your first knock meant.',
      choice:'There is more tape on either side of the three knocks. Wind it through slowly. Watch what happens to the ferry.',
      tune:({hold:'Tie the light to the centre star.',carry:'Catch the bell in the southwest.',cut:'Go back to the very first knock.'})[f.choice]+' '+t.filter.toUpperCase()+' · '+Station.frequency(t.at)+' · Gain '+t.min+'–'+t.max+'.',
      send:({hold:'I used to answer him in the gaps. Give every short note a long one. Let him hear your hand in place of mine.',
        carry:'I am on the pier facing the boat. Turn my four notes around. Then we will be facing the same way.',
        cut:'There is no word for letting go. Turn the gain down until the rope goes slack. I’ll do the rest.'})[f.choice],
      end:({hold:'You remembered to turn the light off in the morning. I had forgotten that was allowed.',carry:'I can let go now. How strange to see the back of my hand.',cut:'It took me all afternoon to learn to be late for something.'})[f.choice]
    }[f.stage];
  }
  function objective(s){
    const f=s.far,t=target(s),r=Station.receive(s);
    if(reflection(s,r))return 'A copy of your call. Record this reflection or keep tuning.';
    if(ready(s))return {phase:'Press Null to separate the two copies of Wren.',answer:'Press Reply to speak to the other shore.',patch:'Press Patch to separate the two voices.',choice:'Press Review to examine the ferry tape.',
      send:f.choice==='cut'?s.gain?'Turn Gain down to zero, then press Cut link.':'Press Cut link to let Sable go.':'Press Key to finish your answer to Sable.',
      end:'Read the last message or return to your shift.'}[f.stage];
    if(s.field!==t.field)return f.stage==='search'?'Follow the compass clue on the slip. Select a star.':'Point the dish at '+t.field+'.';
    if(r.on&&r.p.note)return 'A reflection of your own signal. Try the other peak.';
    if(r.locked)return f.stage==='tune'?'Record to arm the line. You can still change your mind.':'Record the thread on '+s.field+'.';
    if(r.on)return r.text+'.';
    return f.stage==='search'?'Use the offset from 1420.684 to find the return.':'Tune to '+Station.frequency(t.at)+' on '+t.field+'.';
  }
  function hints(s) {
    const f=s.far,t=target(s);
    return [f.stage==='hunt'?'The thread is in the very same three knocks. Try changing the filter.':
      f.stage==='search'?'Look at the compass on the star chart. The mark you chose moved the carrier away from Wren.':
      'Each ending has its own transmitter. Read the setting on the slip before you commit.',
      'Choose '+t.field+'. '+(f.stage==='search'?'Start at 684 kHz and '+(f.mark==='0'?'subtract ':'add ')+Math.abs(t.at-684)+'. ':'')+'Set the filter to '+t.filter+'.',
      t.field+' · '+Station.frequency(t.at)+' MHz · '+t.filter+' · gain '+Math.round((t.min+t.max)/2)+'. Press Record.'];
  }
  function restore(v,s,fail){
    if(!v)return null;
    const one=(x,list)=>list.includes(x)?x:fail();
    const num=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi?x:fail();
    const bits=(x,max)=>typeof x==='string'&&x.length<=max&&/^[01]*$/.test(x)?x:fail();
    const read=p=>({field:one(p.field,Station.names),freq:num(p.freq,0,1000),gain:num(p.gain,0,100),filter:one(p.filter,['wide','narrow'])});
    if(!s.call||typeof v!=='object')fail();
    const f={active:one(v.active,[true,false]),stage:one(v.stage,stages),standby:read(v.standby),
      mark:one(v.mark,['','0','1']),choice:one(v.choice,['',...routes]),hint:num(v.hint,0,3),
      probes:bits(v.probes,6),draft:bits(v.draft,4),scratch:null};
    const n=stages.indexOf(f.stage);
    if((n>=3)!==!!f.mark||(n>=6)!==!!f.choice)fail();
    if(!Array.isArray(v.seen)||v.seen.length>3||new Set(v.seen).size!==v.seen.length)fail();
    f.seen=v.seen.map(k=>one(k,routes));
    if((n===8&&f.seen.at(-1)!==f.choice)||(n<6&&f.seen.length))fail();
    const heard=v.returns??[];
    if(!Array.isArray(heard)||heard.length>3||new Set(heard).size!==heard.length)fail();
    f.returns=heard.map(id=>one(id,f.seen));
    if(f.draft&&(f.stage!=='send'||f.choice==='cut'))fail();
    if(f.probes&&(n<3||f.probes.length!==6||f.probes.slice(0,3)===f.probes.slice(3)))fail();
    const pauses=v.pauses??[];
    if(!Array.isArray(pauses)||(pauses.length&&(!f.probes||pauses.length!==4)))fail();
    f.pauses=pauses.map(t=>num(t,0,60000));
    if(!Array.isArray(v.tapes)||v.tapes.length!==(n>=7?3:n>=4?2:n>=1?1:0))fail();
    f.tapes=v.tapes.map((p,i)=>{
      const item=read(p),q=target({...s,far:f},['hunt','search','tune'][i]);
      if(q.field!==item.field||item.filter!==q.filter||Math.abs(q.at-item.freq)>(q.filter==='wide'?3:2)||item.gain<q.min||item.gain>q.max)fail();
      return item;
    });
    if(!Array.isArray(v.echoes)||v.echoes.length>5||new Set(v.echoes).size!==v.echoes.length)fail();
    f.echoes=v.echoes.map(k=>one(k,Station.names));
    f.last=one(v.last??'',['',...f.echoes,...f.tapes.map((_,i)=>'t'+i)]);
    f.mainTape=one(v.mainTape??'',['',...f.returns]);
    // Keep only controls appropriate to this drawer. Each instrument normalises
    // their ranges again when mounted and can recover from a damaged scratch pad.
    const fields={
      phase:['delay','phase','hint'],
      answer:['v','channel','stage','first','second','reply','lamp','gaps','later','hint'],
      patch:['key','frame','undo'],
      choice:['t','muted','seen','hint','solved']
    }[f.stage];
    if(fields&&v.scratch&&typeof v.scratch==='object'&&!Array.isArray(v.scratch)&&JSON.stringify(v.scratch).length<=1536)
      f.scratch=Object.fromEntries(fields.filter(k=>Object.hasOwn(v.scratch,k)).map(k=>[k,v.scratch[k]]));
    return f;
  }
  return {active,seed,code,slot,other,ready,fate,finalCode,toggle,change,target,band,returnSignal,pending,waiting,reflection,action,capture,finish,letter,objective,hints,restore,routes,names,titles};
})();
