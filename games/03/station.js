'use strict';

// All tuning arithmetic uses integer kHz above the bottom of the dial.
const Station = (() => {
  const fields = {
    Wren:  { x: .42, y: -.34, ra: '05ʰ 14ᵐ', dec: '+32° 08′' },
    Heron: { x: .44, y:  .54, ra: '07ʰ 28ᵐ', dec: '−18° 42′' },
    Kite:  { x:-.49, y:  .44, ra: '19ʰ 06ᵐ', dec: '−12° 19′' },
    Lark:  { x:-.44, y: -.47, ra: '20ʰ 43ᵐ', dec: '+43° 35′' },
    Rook:  { x:-.04, y:  .03, ra: '23ʰ 12ᵐ', dec: '+04° 51′' }
  };
  const names = Object.keys(fields);
  const contacts = {
    mara: { name: 'Mara Venn', job: 'Station engineer' },
    ivo: { name: 'Ivo Bell', job: 'Sound archivist' },
    auto: { name: 'Morrow Ridge', job: 'Automatic log' }
  };
  const nights = ['First light', 'The answer', 'Two bearings', 'Last crossing'];
  const times = ['23:16', '00:42', '02:08', '04:36'];
  const letters = {
    first: ['mara', 'The ridge is yours. I left coffee in the red flask. Wren’s been knocking in threes since the sun went down.'],
    second: ['ivo', 'Mara took the transmit fuse home in her pocket. So who’s on Heron? Try a narrow filter and bring up the gain.'],
    bothM: ['mara', 'New fuse is in. That’s my father’s ferry bell. I used to sit on the counterweight. Try Lark and Kite.'],
    bothI: ['ivo', 'Mara put the fuse back. Found that bell on a spool marked LAST CROSSING. Get bearings from Lark and Kite.'],
    kite: ['mara', 'The Kite relay is right over our heads. Open the filter wide and go easy on the gain. It’s loud.'],
    lark: ['ivo', 'Lark is barely a pencil line on the tape. A narrow filter and plenty of gain should bring it out.'],
    cross: ['auto', 'Both carriers lost at the instant of recording. Bearings retained. Trace the broken lines to their crossing.'],
    lastM: ['mara', 'Wren is playing me the night I met you. I can’t remember it now. Watch my name when you tune in.'],
    lastI: ['ivo', 'Every spool I touched is blank. Wren has my voice now. Take a good look at the name on this slip.'],
    keepM: ['mara','I left you a key by the second door. Please tell the woman on the other side to stop using my cup.'],
    keepI: ['ivo','Someone has corrected my ledger in my own hand. I used to be right-handed, didn’t I?'],
    passM: ['mara','There’s a man in this photograph with his arm around me. I know I loved him. Can you tell me his name?'],
    passI: ['ivo','You can stop ringing. The phone works. It’s my voice that won’t come down the wire. I’ll write.'],
    homeM: ['mara','Welcome to the ridge. You must be the new operator. I’ve put a clean cup out for you.'],
    homeI: ['ivo','Welcome. I’m usually very good with names. Would you mind filling out a visitor slip?'],
    silentM: ['mara','Leave it off for a while. I want to sit by the window with you. We can talk about the weather.'],
    silentI: ['ivo','I’ve remembered the first note. Bring a teaspoon and the heavy mug with the chip in it.'],
    end: ['auto', 'Day shift has the keys. All four nights are filed in the notebook. The receiver is yours as long as you like.']
  };
  const channels = {
    first: { field:'Wren', at:684, min:31, max:79, filter:'either', code:'010', name:'Three knocks', night:1 },
    echo: { field:'Heron', at:267, min:64, max:88, filter:'narrow', name:'A familiar hand', night:2 },
    lark: { field:'Lark', at:219, min:68, max:90, filter:'narrow', code:'010', name:'North baseline', night:3 },
    kite: { field:'Kite', at:827, min:16, max:39, filter:'wide', code:'100', name:'South baseline', night:3 },
    center: { field:'Rook', at:463, min:42, max:61, filter:'narrow', code:'01', name:'The missing valley', night:3 },
    last: { field:'Wren', at:746, min:24, max:48, filter:'wide', code:'010100001', name:'One seat left', night:4 },
    flask: { field:'Wren', at:151, min:18, max:72, filter:'either', code:'1011', name:'Expansion joint', note:'The red flask cooling. A dent in its side pops out, then in again. The receiver can pick it up from across the room.' },
    lamp: { field:'Heron', at:793, min:32, max:86, filter:'either', code:'0001', name:'Night watch', note:'A lamp cycling on the service road. Its autumn timer still gives the children an extra eleven minutes to get home.' },
    gate: { field:'Kite', at:346, min:20, max:77, filter:'either', code:'10101', name:'Cattle grid', note:'The thump of the milk truck on a steel grate. A second truck follows exactly six seconds behind. It always has.' },
    fox: { field:'Lark', at:614, min:36, max:92, filter:'either', code:'00100', name:'Visitor', note:'A tracking collar in the wood behind the dormitory. Three winters ago, that fox slept in the dish motor for warmth.' },
    pier: { field:'Rook', at:902, min:19, max:82, filter:'either', code:'100', name:'Low water', note:'One long, two short. The old ferry call. In a dry year the top of the ticket booth breaks the surface of the lake.' }
  };
  const endings = {
    keep: {
      choice:'Keep it here', word:'HERE', code:'010', title:'A room on the ridge',
      prompt:'Give the valley a permanent address in this room. Use the first three knocks from Wren.',
      prose:['The dish goes still. When you take off the headphones you can hear plates being cleared in the next room. There was never a next room.',
        'By spring the observatory has two doors. One leads out onto the ridge. Behind the other, every evening, the same small town is laying the table.'],
      mara:'Both Maras leave a red flask between the doors. Neither one will drink from the other’s.',
      ivo:'You find two copies of Ivo’s ledger. In both, under VISITORS, he has written your name.'
    },
    pass: {
      choice:'Let it travel', word:'CROSS', code:'100', title:'A passenger in the dark',
      prompt:'Let the visitor carry the sounds onward. Give it the ferry’s original departure call.',
      prose:['A flare of green crosses the whole band. The last thing to leave is the sound of somebody running down a wooden pier, afraid of missing the boat.',
        'Years later, an outpost in the cold beyond the near stars picks up your four pulses. Behind them, very faintly, a town is waking up.'],
      mara:'They hear a ferryman asking his daughter to get off the counterweight. On the ridge, Mara no longer remembers his voice.',
      ivo:'There is the sound of Ivo turning a page. Back home he has stopped speaking. He writes to you every day.'
    },
    home: {
      choice:'Send it home', word:'RETURN', code:'001', title:'The water remembers',
      prompt:'Return the sounds to the lake. Apply the visitor’s turning rule to the ferry call.',
      prose:['For a second the receiver draws a perfect line. Then, far below the window, the black lake fills with the light of a hundred kitchens.',
        'The lights go out at dawn. The sound stays. In summer, swimmers float on their backs and follow old streets by ear.'],
      mara:'Mara remembers every gate in town. Only one thing is missing. She offers you the red flask and asks if this is your first night.',
      ivo:'Ivo remembers the year of every crossing. He shakes your hand across the desk and asks your name.'
    },
    silent: {
      choice:'Break contact', word:'SILENCE', code:'', title:'An ordinary morning',
      prose:['The last light goes out. For a while the empty band holds the exact shape of your four notes. Then even that is gone.',
        'Nothing in the valley comes back. You sit with the terrible smallness of what you saved until somebody opens the door.'],
      mara:'Mara sets two cups down. “I was hoping you’d still be here.” You know the sound of that dent in the flask before it happens.',
      ivo:'Ivo has left his recorder downstairs. You spend an hour trying to get the ferry bell right, with a teaspoon and two different mugs.'
    }
  };
  const fresh = () => ({
    version:1, night:1, field:'Wren', freq:380, gain:52, filter:'wide', volume:32,
    elapsed:0, archive:[], call:'', partner:'', draft:'', report:false, decision:'',
    ending:'', crossings:[], notes:'', hints:{}, lastTape:'', unread:false,
    cup:false, cadence:[], erased:'', brush:'', contact:0, survey:0, route:0, surveyOn:false, found:[0,0,0,0], listen:-1,far:null
  });
  const primary = s => ['first','echo','center','last'][s.night-1];
  const has = (s,id) => s.archive.some(t => t.id === id);
  const bearings = s => has(s,'lark') && has(s,'kite');
  const ready = s => has(s,primary(s));
  const pending = s => s.ending ? [] : s.night === 3 && !bearings(s)
    ? ['lark','kite'].filter(id => !has(s,id)) : [primary(s)];
  const targets = s => pending(s).map(id => channels[id].field);
  const sideCount = s => s.archive.filter(t => t.id!=='spare' && channels[t.id].note).length;
  const frequency = value => (1420+value/1000).toFixed(3);
  const reverse = code => [...code].reverse().join('');
  const question = s => ['00101','10010','11010','10110'][parseInt(s.call.slice(0,2)||'0',2)];
  const codes = (s,id) => id.startsWith('sable-')?FarBank.returnSignal(s,id.slice(6)).code:id.startsWith('far-') ? FarBank.band(s).find(p=>p.id===id).code :
    id==='afterlight'?Afterlight.channel(s).code:id === 'echo' ? s.call + question(s) : channels[id].code;
  const solution = s => ['', reverse(question(s)), '011000', endings[s.decision]?.code || ''][s.night-1];
  const length = s => [4,5,6,3][s.night-1];
  const symbol = code => [...code].map(c=>c==='1'?'━':c==='0'?'●':'_').join(' ');
  const getLetter = s => {
    if(s.ending) return s.ending+(s.partner==='mara'?'M':'I');
    if(s.night===1) return 'first';
    if(s.night===2) return 'second';
    if(s.night===4) return s.partner==='mara'?'lastM':'lastI';
    if(bearings(s)) return 'cross';
    if(has(s,'lark')) return 'kite';
    if(has(s,'kite')) return 'lark';
    return s.partner==='mara'?'bothM':'bothI';
  };
  const lost = (s,field=s.field) => {
    if(s.far?.active || s.ending || s.night<3)return null;
    const id=['lark','kite','center'].find(k=>has(s,k)&&channels[k].field===field);
    return id?channels[id]:null;
  };
  function band(s) {
    if(s.far?.active)return FarBank.band(s);
    const peaks=Object.entries(channels)
    .filter(([id,c])=> (id!=='spare' || Shortwave.visible(s)) && c.field===s.field && (c.note || !s.ending && c.night===s.night && !lost(s)) && (c!==channels.center || bearings(s)))
    .map(([id,c])=>({id, ...c}));
    if(s.surveyOn){
      const extra=Afterlight.channel(s);
      if(extra.field===s.field)peaks.push({id:'afterlight', ...extra});
    }
    if(s.far?.seen.length&&s.field==='Wren'&&!s.surveyOn){
      for(const id of FarBank.pending(s))peaks.push(FarBank.returnSignal(s,id));
    }
    return peaks;
  }
  function receive(s) {
    const peaks = band(s);
    const dist = p => Math.abs(p.at - s.freq);
    const lead = peaks.find(p=>!p.note) || peaks[0];
    const nearest = peaks.reduce((a,b)=> dist(a) <= dist(b) ? a : b);
    const p = s.far?.active || dist(nearest)<=32 || nearest===lead ? nearest : lead;
    const delta = p.at - s.freq;
    const tooHigh = s.gain > p.max;
    const low = s.gain < p.min;
    const wrong = p.filter!=='either' && p.filter!==s.filter;
    const tolerance = s.night===1 && p.id==='first' ? 5 : s.filter==='wide' ? 3 : 2;
    const on = Math.abs(delta)<=tolerance;
    let label = 'Searching', text = 'Tune to a peak', color = '';
    if (on) {
      if (wrong) { label='Interference'; text=p.filter==='wide'?'Pulse cut · use wide':'Crosstalk · use narrow'; color='warn'; }
      else if(low) { label='Weak'; text='Too faint · raise gain'; color='warn'; }
      else if(tooHigh) { label='Clipping'; text='Clipping · lower gain'; color='warn'; }
      else { label='Locked'; text='Signal locked · record'; color='ok'; }
    } else if (Math.abs(delta)<36) {
      label='Tuning'; text=delta>0?'Fine tune right →':'← Fine tune left';
    } else if(s.far?.active&&s.far.stage==='search')text='Δ to nearest peak';
    else if (!lead.note) text='Peak '+frequency(lead.at)+' MHz';
    else text='Local carrier';
    const strength = Math.max(0, ...peaks.map(q => Math.exp(-Math.abs(q.at-s.freq)/(s.filter==='wide'?18:7)) * (q.note&&!q.twin ? .6 : 1)));
    const db = Math.max(-99,Math.min(-3,Math.round(-103 + .37*s.gain + strength*60 + (s.filter==='narrow'?-3:0))));
    const gap=lost(s),empty=gap && dist(gap)<25;
    if(!s.gain){
      label='Muted';text=!s.far?.active&&s.decision==='silent'&&!s.ending?'Circuit open · cut link':'Gain at zero · raise gain';color='gone';
    }
    if(s.far?.active&&color==='ok'&&p.note)text='Reflection · record';
    if(p.returnOf&&color==='ok')text='Fourth lamp · record';
    if(empty&&s.gain){label='Silence';text='Carrier lost · tape saved';color='gone';}
    return {peaks,p,lead,delta:empty?0:delta,label,text,color,on,strength:empty||!s.gain?0:strength,db:empty||!s.gain?-99:db,locked:color==='ok',wrong,low,tooHigh,tolerance,gap,empty};
  }
  function objective(s) {
    if(s.far?.active)return FarBank.objective(s);
    if(s.far?.seen.length&&s.field==='Wren'&&!s.surveyOn){
      const ret=receive(s);
      if(ret.p.returnOf&&ret.on)return ret.locked?'Record the reply that crossed onto this winding.':ret.text+'.';
    }
    if(s.surveyOn){
      const r=receive(s);
      if(r.on && r.p.id==='afterlight')return r.locked?'Record the Afterlight signal on '+s.field+'.':r.text+'.';
      return Afterlight.brief(s).objective;
    }
    if(s.ending)return 'Revisit the crossing or open Afterlight in your notebook.';
    if(s.decision==='silent')return s.gain?'Turn gain down to zero to break contact. Reply lets you change your mind.':'Press Cut link to let the signal go. Raise gain to reconsider.';
    if(s.night===2 && ready(s) && s.contact<2)return 'Examine the return signal in Reply.';
    if(s.report) return s.night===2?'Choose whose desk to connect to the receiver.':'Read the overnight report and continue.';
    if(ready(s)) return ['Compose a four-pulse call sign.','Answer the visitor using the two examples.','Weave the two bearings into one reply.','Choose the valley’s destination and reply.'][s.night-1];
    const r = receive(s);
    if(r.locked && r.p.note && !has(s,r.p.id))return 'Optional local sound. Record it here or continue to '+targets(s).join(' and ')+'.';
    if(!r.lead.note && r.on && !r.p.note) {
      if(r.locked) return 'Record the locked signal from '+s.field+'.';
      if(r.wrong) return 'Switch the filter to '+r.p.filter+' to isolate the signal.';
      if(r.low) return 'Raise the gain until the signal locks.';
      if(r.tooHigh) return 'Lower the gain until the signal locks.';
    }
    if(s.night===3 && bearings(s) && s.field!=='Rook') return 'Select the star at the crossing of the two bearings.';
    if(s.night===3 && !bearings(s)) return 'Record '+(targets(s).length===2?'both bearings, Lark and Kite.':'the remaining bearing on '+targets(s)[0]+'.');
    if(r.lead.note) return 'Select '+targets(s)[0]+' on the sky chart and find its strongest peak.';
    return 'Tune to '+s.field+'’s strongest peak and record the signal.';
  }
  function guidance(s) {
    if(s.surveyOn)return [Afterlight.hint(s,1),Afterlight.brief(s).clue,Afterlight.hint(s,3)];
    if(!s.ending && s.decision==='silent')return ['Your gain dial can close the line.','Drag Gain down or hold the down arrow.','Set gain to zero and press Cut link.'];
    if(s.ending && sideCount(s)===5)return ['The walk home is in the Tapes tab.','Count the short pulses on the lamp, fox and flask tapes, in that order.','Wren · 1420.341 MHz · narrow filter · gain 50.'];
    if(s.ending) return ['Each sky field has a smaller, local carrier. Record all five to complete the sound collection.','Local peaks are fainter. Select a different field and tap a small peak, then follow the receiver’s gain instructions.','Look at 1420.151 on Wren, .793 on Heron, .346 on Kite, .614 on Lark and .902 on Rook. Set gain to 50.'];
    if(s.report) return ['Open the report. Nothing you do will erase your tapes.','The night report advances the calendar. Your notebook comes with you.','Use the lit Report key and choose how to proceed.'];
    if(ready(s)) {
      if(s.night===1) return ['There is no correct melody yet. This is your signature.','Use any combination of four short and long pulses.','Try short, long, long, short. Press Transmit.'];
      if(s.night===2) return ['Ignore the signature at the top. Compare the two pairs of examples.','Each answer reads the incoming phrase backwards. Keep each pulse the same length.','Respond with '+symbol(solution(s))+'.'];
      if(s.night===3) return ['The bearings hold different halves of one phrase. Watch the blank slots.','Alternate one pulse from Lark, then one from Kite. Read left to right.','The complete sequence is '+symbol(solution(s))+'.'];
      return ['Choose where the sounds should go. Your four-pulse signature will be added automatically.','HERE is the opening knock. CROSS is the ferry bell. RETURN is the ferry bell read backwards.',s.decision?'Send '+symbol(solution(s))+' for '+endings[s.decision].word+'.':'HERE = ● ━ ●  /  CROSS = ━ ● ●  /  RETURN = ● ● ━.'];
    }
    const ids = pending(s);
    const id = ids.find(i=>channels[i].field===s.field)||ids[0];
    const c = channels[id];
    let first = s.night===1?'Wren is marked with a gold ring when selected. The brightest vertical streak leads up to the strongest peak.':'Follow the station message. The taller peak on the requested field carries the visitor.';
    if(s.night===3) first=bearings(s)?'Two dashed lines cross on the sky chart. Select the star at their intersection.':'Catch the two relays in either order. Their traces will appear on the sky chart.';
    return [first,'Choose '+c.field+'. Click the tallest peak, then follow the receiver message. Drag either dial up or to the right to increase it.',
      'Select '+c.field+' · '+frequency(c.at)+' MHz · '+(c.filter==='either'?'wide':c.filter)+' filter · gain '+Math.round((c.min+c.max)/2)+'. Press Record.'];
  }
  const hintId = s => s.surveyOn?'survey-'+s.route+'-'+s.survey:s.ending?'end':s.decision==='silent'?'silent':s.night+'-'+(s.report?'report':ready(s)?'code':pending(s).join('-'));
  function capture(s, id) {
    if(s.far)s.far.mainTape='';
    const previous=s.archive.find(t=>t.id===id);
    const tape={id,night:s.night,freq:s.freq,filter:s.filter,gain:s.gain};
    if(previous) Object.assign(previous,tape);
    else s.archive.push(tape);
    s.lastTape=id;s.listen=-1;
    s.unread=true;
  }
  function conclude(s,ending){
    s.ending=ending;
    if(!s.crossings.includes(ending))s.crossings.push(ending);
    s.unread=true;
  }
  function transmit(s) {
    if(!ready(s) || s.report || s.ending || s.draft.length!==length(s) || (s.night!==1 && s.draft!==solution(s))) return false;
    if(s.night===1) s.call=s.draft;
    if(s.night===4) conclude(s,s.decision);
    else s.report=true;
    s.unread=true;
    return true;
  }
  function advance(s,partner) {
    if(!s.report || s.night>=4 || (s.night===2 && !['mara','ivo'].includes(partner))) return false;
    if(s.night===2) s.partner=partner;
    s.night++; s.draft=''; s.report=false; s.elapsed=0; s.unread=true;
    return true;
  }
  // Accept only reachable progress and a whitelist of scalar values from a save file.
  function restore(input) {
    const fail=()=>{throw new Error('This is not a valid Ghost Signal save.');};
    const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:fail();
    const one=(v,options)=>options.includes(v)?v:fail();
    const bits=(v,max)=>typeof v==='string' && v.length<=max && /^[01]*$/.test(v)?v:fail();
    const flag=v=>one(v,[true,false]);
    if(!input || input.version!==1 || !Array.isArray(input.archive) || input.archive.length>Object.keys(channels).length) fail();
    const s=fresh();
    s.night=int(input.night,1,4);
    s.field=one(input.field,names);
    s.freq=int(input.freq,0,1000); s.gain=int(input.gain,0,100); s.volume=int(input.volume,0,100);
    s.filter=one(input.filter,['wide','narrow']);
    s.elapsed=int(input.elapsed,0,86399); s.call=bits(input.call,4);
    s.report=flag(input.report); s.unread=flag(input.unread);
    s.partner=one(input.partner,['','mara','ivo']);
    s.decision=one(input.decision,['',...Object.keys(endings)]);
    s.ending=one(input.ending,['',...Object.keys(endings)]);
    const crossings=input.crossings??(s.ending?[s.ending]:[]);
    if(!Array.isArray(crossings)||crossings.length>4||new Set(crossings).size!==crossings.length)fail();
    s.crossings=crossings.map(id=>one(id,Object.keys(endings)));
    if(s.ending && !s.crossings.includes(s.ending))fail();
    s.draft=bits(input.draft,length(s));
    if(!Array.isArray(input.cadence) || input.cadence.length!==Math.max(0,(s.call||s.draft).length-1))fail();
    s.cadence=input.cadence.map(v=>int(v,0,60000));
    s.cup=flag(input.cup??false);if(s.cup&&!s.call)fail();
    s.erased=bits(input.erased,1);
    s.brush=bits(input.brush??'',1);
    s.contact=int(input.contact,0,2);
    s.survey=int(input.survey,0,3);s.route=int(input.route,0,3);s.surveyOn=flag(input.surveyOn);
    if(!Array.isArray(input.found)||input.found.length!==4)fail();
    s.found=input.found.map(v=>int(v,0,3));
    s.listen=int(input.listen,-1,11);
    if(s.listen>=0 && s.found[Math.floor(s.listen/3)]<=s.listen%3)fail();
    if(s.surveyOn && (!s.ending || s.survey===3))fail();
    if((s.crossings.length || s.found.some(Boolean)) && (s.night!==4 || !input.archive.some(t=>t.id==='last')))fail();
    if(typeof input.notes!=='string' || input.notes.length>5000) fail();
    s.notes=input.notes;
    for(const [k,v] of Object.entries(input.hints || {})) {
      if(!/^(end|silent|survey-[0-3]-[0-2]|[1-4]-(report|code|first|echo|lark-kite|lark|kite|center|last))$/.test(k)) fail();
      s.hints[k]=int(v,1,3);
    }
    for(const t of input.archive){
      const id=one(t.id,Object.keys(channels)), c=channels[id];
      if((id==='spare'&&!Shortwave.visible(s)) || has(s,id) || (c.night && t.night!==c.night) || (id==='center'&&!bearings(s))) fail();
      const f=one(t.filter,['wide','narrow']);
      const tol=id==='first'?5:f==='wide'?3:2;
      if(c.filter!=='either' && c.filter!==f) fail();
      s.archive.push({id,night:int(t.night,1,s.night),freq:int(t.freq,c.at-tol,c.at+tol),gain:int(t.gain,c.min,c.max),filter:f});
    }
    s.lastTape=one(input.lastTape,s.archive.length?s.archive.map(t=>t.id):['']);
    for(let i=1;i<s.night;i++) if(!has(s,primary({night:i}))) fail();
    if((s.night>1 || s.report) ? s.call.length!==4 : s.call!=='') fail();
    if((s.night>2)!==Boolean(s.partner)) fail();
    if((s.contact && !has(s,'echo')) || (s.night>2 && s.contact!==2))fail();
    if(s.night===4 && s.draft && (!s.decision || s.decision==='silent'))fail();
    if((s.draft || s.report || s.decision) && !ready(s)) fail();
    if(s.decision && s.night!==4 || s.ending && s.ending!==s.decision || s.report && s.night===4) fail();
    if((s.report || s.ending) && (s.night===1?s.call:s.draft)!==(s.night===1?s.draft:solution(s))) fail();
    if(input.far!=null)s.far=FarBank.restore(input.far,s,fail);
    return s;
  }
  return {fields,names,contacts,nights,times,letters,channels,endings,fresh,primary,has,bearings,ready,lost,pending,targets,sideCount,frequency,reverse,question,codes,solution,length,symbol,getLetter,band,receive,objective,guidance,hintId,capture,conclude,transmit,advance,restore};
})();
