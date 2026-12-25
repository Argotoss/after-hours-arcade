// The Breakwater district uses the same interlocking as the inland campaign.
// Times in the notices and timetable are seconds from the start of the watch.
(() => {
  'use strict';
  const names={A:'Clifftop',B:'Drydock',C:'Beacon',D:'Haven'};
  const shifts=[{
    title:'Squall Line', subtitle:'The first lifeboat call',
    briefing:'Two rescue crews need the crossing. The upper line floods first. A wave breaks over the lower bridge just before the second crew arrives.',
    tip:'Hold F01. Switch C to B for R02, then release F01 once the rescue train enters.',
    plans:[
      'Hold F01 and M05. Cross C and D. Release F01 as soon as R02 enters. After L03 enters, cross A. Reset D after E04 enters, then release M05 as R06 enters.',
      'Hold F01 and M05. Cross C for R02. Release F01 alongside L03 when the upper line reopens. Cross A and D for the next pair of crossings. Reset D and release M05 when R06 enters.'
    ],
    start:'20:40', theme:'night', target:5,
    closures:[
      {line:'AC',start:12,end:29,reason:'Flooded cutting'},
      {line:'BD',start:46,end:54,reason:'Wave over the bridge'}
    ],
    trains:[
      {id:'F01',kind:'freight',from:'B',to:'D',at:0,due:48},
      {id:'R02',kind:'rescue', from:'C',to:'B',at:3,due:31},
      {id:'L03',kind:'local',  from:'A',to:'C',at:11,due:49},
      {id:'E04',kind:'express',from:'D',to:'A',at:27,due:62},
      {id:'M05',kind:'mail',   from:'D',to:'B',at:44,due:90},
      {id:'R06',kind:'rescue', from:'A',to:'D',at:51,due:80}
    ]
  }];
  const lineName = line => line==='X'?'Both crossovers':line[0]+' ↔ '+line[1];
  const Y=window.Yard;
  const enterBy = t => t.due-Y.duration(t.from,t.to)-6;

  // Warn while the decision can still be rewound. Assume the dispatcher
  // sets the intended route and holds all other uncommitted traffic.
  function rescueBlocked(s,t) {
    if(t.actual)return t.actual!==t.to || t.end>t.due;
    let earliest=Math.max(s.now,t.at+6);
    for(const other of s.trains){
      if(other.actual && Y.conflict(t.from,t.to,other.from,other.actual))
        earliest=Math.max(earliest,other.cleared);
    }
    let closed;
    while((closed=Y.closure(s,t.from,t.to,earliest)))earliest=closed.end;
    return earliest>enterBy(t);
  }
  window.Breakwater={names,shifts,lineName,enterBy,rescueBlocked};
})();
