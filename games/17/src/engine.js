"use strict";

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const smooth = t => t * t * (3 - 2 * t);
const stamp = t => [Math.floor(t / 60), Math.floor(t % 60)].map(n => String(n).padStart(2, '0')).join(':');
// Keep a slight negative bank rounded to zero from displaying as “-0°”.
const num = n => (Math.round(n) || 0).toLocaleString('en-US');
const lastAt = (rows, t) => {
  let index = 0;
  while (index < rows.length - 1 && rows[index + 1][0] <= t) index++;
  return index;
};
function interpolate(rows, t) {
  const idx = lastAt(rows, t);
  const a = rows[idx], b = rows[idx + 1] || a;
  const f = b === a ? 0 : ramp(t, a[0], b[0]);
  return a.slice(1).map((value, i) => mix(value, b[i + 1], f));
}
function reading(c, t, branch) {
  if (!branch || t <= branch.at) return interpolate(c.data, t);
  const lo = Math.min(Math.floor(t), c.time);
  const hi = Math.min(lo + 1, c.time);
  return branch.frames[lo].map((n, i) => mix(n, branch.frames[hi][i], t - lo));
}
function displayValue(c, index, value) {
  if (c.id === 'echo' && index === 2) return String(Math.round(value)).padStart(3, '0');
  if (c.id === 'swell' && index && Math.round(value) > 0) return '+' + num(value);
  return num(value);
}
function track(c, t, branch) {
  const point = interpolate(c.map.course, t);
  if (!branch || t <= branch.at) return point;
  let ratio = branch.corrected * smooth(ramp(t, branch.at, branch.at + 32));
  const plan = interpolate(c.map.plan, t);
  return point.map((n, i) => mix(n, plan[i], ratio));
}

function records(c) {
  const list = [];
  c.radio.forEach(([t, speaker, text, proof], i) => {
    list.push({key:'r'+i, t, type:'radio', title:speaker, text, proof});
  });
  c.events.forEach(([t, type, title, text, proof], i) => {
    list.push({key:'e'+i, t, type, title, text, proof});
  });
  return list;
}
function findRecord(c, key) {
  if(c.id==='ember'&&typeof key==='string'&&key[0]==='x')return contactRecord(c,key);
  if (/^t\d+$/.test(key)) {
    const t = Number(key.slice(1));
    if (t > c.time) return null;
    const values = reading(c, t);
    const text = c.channels.map(([name, unit], i) => name + ' ' + displayValue(c,i,values[i]) + (/[°%]/.test(unit)?'':' ') + unit).join(' · ')+
      (c.id==='ember'?' · '+emberStatus(t):'');
    const proof = c.windows.find(([a,b]) => a <= t && t <= b)?.[2];
    return {key, t, type:'trace', title:'Instrument snapshot', text, proof};
  }
  return records(c).find(row => row.key === key);
}
// A contact strip is immutable evidence. Its compact key records the ruler and
// both corrections as they were when marked, independent of later adjustments.
function contactKey({cursor,pier,feed}){return 'x'+cursor+'_'+pier+'_'+feed;}
function contactTimes({cursor,pier,feed}){
  return [
    {raw:cursor,at:cursor},
    {raw:cursor-pier,at:cursor-pier-11},
    {raw:cursor-feed,at:cursor-feed-8}
  ];
}
function contactRecord(c,key){
  const parts=/^x(\d{1,3})_(-?\d{1,2})_(-?\d{1,2})$/.exec(key);
  if(!parts)return null;
  const [,t,pier,feed]=parts.map(Number);
  const sync={cursor:t,pier,feed};
  if(t>c.time||Math.abs(pier)>15||Math.abs(feed)>15||contactKey(sync)!==key)return null;
  const [,b,v]=contactTimes(sync);
  if([b,v].some(row=>row.at<0||row.at>c.time))return null;
  const clocks=evaluateClocks(sync),aligned=clocks.every(row=>row.ok);
  const source=emberFrame(c,v.at);
  const label=source.feed==='black'?'black screen':(source.feed==='wide'?'wide lens ':'pod lens ')+num(source.tilt)+'°';
  const film='A '+stamp(t)+' · bank '+num(reading(c,t)[1])+'° · '+emberStatus(t)+'. B '+stamp(b.raw)+' · wing lights at '+num(reading(c,b.at)[1])+'°. C '+stamp(v.raw)+' · '+label+'.';
  const notes=clocks.filter(row=>!row.ok).map(row=>row.name+' is '+Math.abs(row.delta)+' s '+(row.delta>0?'late':'early')+' on the ruler.');
  const proof=aligned?c.windows.find(([a,z])=>a<=t&&t<=z)?.[2]:undefined;
  return {key,t,type:'trace',title:'Three-film contact strip',text:film,proof,sync,notes};
}
function evaluateClocks(sync) {
  const signed=n=>(n<0?'−':n>0?'+':'')+Math.abs(n)+' s';
  return [['Pier',33,135,'pier'],['Viewer',30,132,'feed']].map(([name,open,close,key])=>{
    const offset=sync?.[key]??0, delta=open+offset-22;
    const when=Math.abs(delta)+' s '+(delta<0?'early':'late');
    const explain=delta?
      'Your double flash falls at '+stamp(open+offset)+' against 00:22 on A. The closing flash falls at '+stamp(close+offset)+' against 02:04. Both are '+when+'.':
      'Both flashes match at 00:22 and 02:04. '+(key==='pier'?
        'The pier’s level wings at B 01:15 coincide with the drive click at A 01:04.':
        'The viewer’s blackout at C 01:31 matches the shutter contact at A 01:23. The picture always arrives eight seconds late.');
    return {name,ok:delta===0,delta,setting:signed(offset),explain};
  });
}
function gradeReport(c,report){
  return grade(c,report.picks,report.pins,report.sync);
}
function grade(c, picks, pins, sync) {
  const correct = c.questions.map((q, i) => q[2] === picks[i]);
  const support = c.proof.map((_, i) => pins.find(key => findRecord(c, key)?.proof === i));
  const clocks=c.id==='ember'?evaluateClocks(sync):[];
  const weights=clocks.length?[20,15,15]:[30,20,20];
  const score = correct.reduce((n,ok,i)=>n+(ok?weights[i]:0),0) +
    support.filter(Boolean).length * 10 + clocks.filter(row=>row.ok).length*10;
  const rank = score === 100 ? 'A+' : score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 55 ? 'C' : 'D';
  return {correct, support, score, rank,weights,clocks,closed:score>=90&&clocks.every(row=>row.ok)};
}

// A source change affects the film, never the independent pod sensor.
function emberFeed(t,branch){
  if(branch?.held)return 'pod';
  if(t>=(branch?.wideAt??101))return 'wide';
  return t>=83?'black':'pod';
}
function emberStatus(t){
  const motor=t<62?'Drive idle':t<64?'Return command':t<82?'Shaft marks apart':'Pod at stop';
  const feeds={pod:'Pod on air',black:'Shutter closed',wide:'Wide on air'};
  return motor+' · '+feeds[emberFeed(t)];
}
function emberFrame(c,t,path){
  const [,bank,pod]=reading(c,t,path);
  const feed=emberFeed(t,path);
  const tilt=feed==='black'?null:bank+(feed==='pod'?pod:0);
  return {feed,tilt,lost:tilt===null||Math.abs(tilt)>15};
}
// In the viewer's reference frame, a relay bypass drops the queued frames at
// the switch. It changes delivery, not the underlying film or the pod sensor.
function projectedFrame(c,time,path,viewer){
  const live=path?.move===2&&time>=path.at;
  const at=time-(viewer&&!live?8:0);
  if(at<0)return {at,feed:'leader',tilt:null,lost:false};
  return {at,...emberFrame(c,at,path)};
}
// Two questions from the pier are about the received programme. A relay
// bypass can skip a frame entirely. A closed shutter still sends a frame.
function festivalScreen(c,path){
  let shell=null,fan=null;
  for(let second=0;second<=c.time;second++){
    const frame=projectedFrame(c,second,path,true);
    if(frame.at===97)shell={second,shown:!frame.lost};
    if(frame.feed==='wide'&&!frame.lost&&fan===null)fan=second;
    if(frame.at>97&&fan!==null)break;
  }
  const shellSeen=shell?.shown===true,fanSeen=fan!==null;
  return {
    shell:{seen:shellSeen,time:shell?.second??path.at,
      note:!shell?'Skipped in bypass':shellSeen?'Caught on film':'Shutter closed'},
    fan:{seen:fanSeen,time:fan??109,note:fanSeen?'All 27 on screen':'Never on screen'},
    response:shellSeen?
      (fanSeen?'“There’s the last star. And look, that crooked little line is my wish.”':
        '“We saw the last star break in two. Did they forget our fan?”'):
      (shell?'“We missed the last star, but that’s our fan in the corner.”':
        '“The picture jumped right past the last star. Our fan still made it.”')
  };
}
function simulateFilm(c,move,at,frames){
  const held=move===1&&at<64;
  const wideAt=move===0?Math.min(101,at+6):101;
  if(held)for(let t=at+1;t<=c.time;t++)frames[t][2]=0;
  const result={frames,at,move,corrected:0,held,wideAt,label:c.sim.metric,unit:c.sim.unit};
  const lost=[];
  let baseline=0;
  for(let t=0;t<c.time;t++){
    if(emberFrame(c,t,result).lost)lost.push(t);
    if(emberFrame(c,t).lost)baseline++;
  }
  result.value=lost.length;
  result.screen=festivalScreen(c,result);
  result.outcome=!lost.length?'safe':lost.length<baseline?'close':'worse';
  result.detail='Recorded loss '+baseline+' s · '+(lost.length?stamp(lost[0])+' to '+stamp(lost.at(-1)+1)+' lost':'No lost frames');
  if(move===2)result.message=c.sim.fail+' Switch to Viewer time at '+stamp(at)+' to see the eight-second jump.';
  else if(move===1)result.message=held?'The drive stops before the split opens at 01:04. The original lens carries the whole show.':'At 01:04 the shaft slips free. Canceling the motor after that cannot pull the camera back.';
  else if(at+6>=101)result.message='The spare needs six seconds. The recorded switch at 01:41 already restores the show by then.';
  else result.message='The wide camera takes over at '+stamp(wideAt)+'. '+(lost.length?c.sim.partial:c.sim.success)+' The original pod still reaches 112°.';
  return result;
}

/* The model has one-second steps, with continuous interpolation between them.
   A branch can only change samples after the chosen intervention. The original
   tape and all evidence are kept untouched. */
function simulate(c, move, at) {
  const s = c.sim;
  at = clamp(Math.round(at), s.min, s.max);
  const frames = Array.from({length:c.time+1}, (_, t) => reading(c, t));
  if(c.id==='ember')return simulateFilm(c,move,at,frames);
  let outcome, message, value, detail, corrected = 0, label = s.metric, unit = s.unit;
  if (c.id === 'echo') {
    // Staying east gets progressively harder once the turn has started.
    corrected = move === 0 ? 1 - ramp(at, 70, 114) : 0;
    const margin = move === 1 ? Math.round(640 * (1 - ramp(at, 107, 145))) : 0;
    for (let t = at + 1; t <= c.time; t++) {
      const row = frames[t];
      const blend = smooth(ramp(t, Math.max(70, at), Math.max(70, at) + 35)) * corrected;
      const climb = smooth(ramp(t, Math.max(85, at), Math.max(85, at) + 28)) * margin;
      row[0] = mix(row[0], 6160 + 1.8 * (t - 70), blend) + climb;
      row[1] = mix(row[1], 181, blend) - climb * 0.021;
      row[2] = at <= 70 && move === 0 && t >= 70 ? 88 : mix(row[2], 88, blend);
    }
    const stayEast = corrected >= .74;
    value = stayEast ? Math.round(frames[169][0] - 4230) : Math.round(frames[169][0] - (7100 - corrected * 850));
    outcome = stayEast || value >= 400 ? 'safe' : value < 80 ? 'worse' : 'close';
    message = stayEast ? s.success : move === 2 ? s.fail : move === 0 ? s.partial :
      margin >= 320 ? 'An earlier warning buys extra height. The course is still wrong, but the aircraft clears the saddle comfortably.' :
      'There is little climb time left. The warning changes the height by only ' + num(margin) + ' ft.';
    if (stayEast) label = 'Valley clearance';
    detail = stayEast ? 'East valley · 4,230 ft floor' : 'North pass · recorded gap 80 ft';
  } else if (c.id === 'frost') {
    // Integrate the difference between demand and supply. The safety cutout latches.
    let reserve = frames[at][2], cut = at >= 117, cutAt = cut ? 117 : null;
    for (let t = at + 1; t <= c.time; t++) {
      let draw = frames[t][1] + (t >= 118 ? 18 : 0);
      if (move === 0 && !cut) draw -= 3;
      if (move === 1 && t >= 41 && t < 133) draw -= 12;
      if (move === 2 && t <= at + 30) draw += 8;
      if (cut) draw -= 18;
      reserve = clamp(reserve - (draw - 40) * (draw > 40 ? .079 : .05), 0, 94);
      if (!cut && reserve <= 10) { cut = true; cutAt = t; draw -= move === 0 ? 15 : 18; }
      frames[t][1] = draw;
      frames[t][2] = reserve;
    }
    value = Math.round(reserve);
    outcome = !cut && value >= 20 ? 'safe' : cut ? 'worse' : 'close';
    detail = cut ? 'Keeper disconnected the lights at ' + stamp(cutAt) : 'Lights connected through arrival';
    message = cut ? (at >= 117 ? 'Keeper has already latched off. Restoring the reserve cannot reverse the blackout.' : move === 2 ? s.fail :
      'The reserve still crosses 10%. Keeper cuts the light rail for the rest of the flight.') :
      move === 1 ? (value >= 20 ? s.success : 'The lights stay on, but the reserve ends below 20%. Disconnect the second bed sooner.') : s.partial;
  } else {
    // The cradle needs time to reel in. A late retrieval cannot erase an earlier peak.
    const restraint = move === 2 ? (at < 31 ? 0 : 11 + Math.abs(frames[at][1]) / 15) : 0;
    for (let t = at + 1; t <= c.time; t++) {
      const row = frames[t];
      if (move === 2) {
        const grip = smooth(ramp(t, at, at + Math.max(1, restraint)));
        const settle = smooth(ramp(t, Math.max(at,38), Math.max(at,38) + 6 + restraint));
        row[1] *= 1 - grip;
        row[2] *= 1 - settle;
        row[0] += 626 * smooth(ramp(t, Math.max(at, 58), Math.max(at,58) + 36)) * settle * (1 - ramp(at,52,87));
      }
      if (move === 0 && at < 66) {
        row[2] *= 1 - .24 * smooth(ramp(t,66,74));
        row[0] += 115 * smooth(ramp(t,66,90));
      }
    }
    const second = frames.slice(39);
    value = Math.round(Math.max(...second.map(row=>row[2])));
    const low = Math.min(...second.map(row=>row[0]));
    outcome = value < 15 && low > 800 ? 'safe' : value < 38 ? 'close' : 'worse';
    detail = 'Lowest altitude ' + num(low) + ' ft · recorded low 510 ft';
    message = outcome === 'safe' ? s.success : move === 1 ? s.fail :
      move === 0 && at < 66 ? s.partial : 'The bell already has too much time on the rail. Rewind to before it reaches the right stop.';
  }
  return {frames, at, move, outcome, message, value, corrected, label, unit, detail};
}
