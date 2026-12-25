/* Backstage. All dates, stages and songs belong to this fictional river circuit. */
(() => {
  'use strict';
  const songs = [
    ['Neon Bruise', 'Grit', 196, 4, 'guitar', 140, 40, [0,3,7,10,7,5,3,-2]],
    ['Slow Motion', 'Haze', 242, 2, 'bass', 93, 45, [7,10,12,10,5,7,3,0]],
    ['Cheap Thrills', 'Hook', 174, 5, 'vox', 156, 43, [12,12,7,9,7,4,2,4]],
    ['Turnstile Heart', 'Hook', 203, 3, 'drums', 122, 38, [7,4,7,9,12,9,7,2]],
    ['Flood Warning', 'Grit', 158, 5, 'drums', 166, 42, [0,0,3,5,6,5,3,10]],
    ['Half a Signal', 'Haze', 226, 1, 'vox', 82, 41, [12,9,7,4,2,4,7,9]],
    ['Motorway Flowers', 'Haze', 218, 3, 'guitar', 110, 38, [0,7,9,7,4,12,9,7]],
    ['Bad Reception', 'Grit', 181, 3, 'bass', 133, 41, [0,3,7,8,7,3,5,-2]],
    ['Exit Signs', 'Hook', 198, 4, 'vox', 148, 45, [0,4,7,11,12,7,4,2]],
    ['Locker 19', 'Grit', 139, 5, 'guitar', 174, 38, [3,0,5,0,7,6,5,3]],
    ['Sunken Cinema', 'Haze', 263, 2, 'drums', 86, 43, [7,12,15,14,10,7,5,3]],
    ['Last Bus Home', 'Hook', 247, 5, 'bass', 126, 40, [12,11,7,4,9,7,4,7]]
  ].map(([title,style,seconds,power,lead,bpm,root,melody],id)=>({id,title,style,seconds,power,lead,bpm,root,melody}));
  const dates = ['Fri 12 Sep','Sat 20 Sep','Thu 02 Oct','Fri 10 Oct','Sat 18 Oct','Sun 26 Oct','Fri 07 Nov','Sat 15 Nov'];
  const styles = ['Grit','Haze','Hook'];
  const ids = ['basement','coast','downtown'];
  const rooms = [
    ['The Spillway','Bolt Cutters','Underpass 9','The Foundry','Switch House','Union Hall','Dry Dock','Floodlight'],
    ['Low Tide','Pier Six','Glasshouse','The Drift','Ferry Club','North Jetty','Breakwater','Floodlight'],
    ['The Arcade','Side Door','Club Violet','Mercury','The Palace','Civic Square','The Rialto','Floodlight']
  ];
  const districts = ['Lower Ward','Riverfront','Downtown'];
  const capacity = [80,140,220,350,525,800,1250,2200];
  const guarantees = [65,90,120,165,220,280,360,540];
  const stages = ['Boiler Stage','River Stage','Beacon Stage'];
  const clip = (n,l=0,h=100)=>Math.min(h,Math.max(l,n));
  const sum = a=>a.reduce((x,y)=>x+y,0);
  const sceneData = id=>window.BackstageStory.scenes.find(x=>x.id===id);
  const fresh = (band='Velvet Static')=>({
    version:1,band,gig:1,route:0,phase:'prep',cash:120,fans:12,energy:80,bond:65,scene:15,
    trust:{vox:50,guitar:50,bass:50,drums:50},affinity:{basement:0,coast:0,downtown:0},
    decisions:{},records:[],history:[],set:[0,1,2],catalog:[0,1,2,3,4,5],
    day:'',bonus:0,live:null,seed:Math.floor(Math.random()*1000000),notes:[],mix:0
  });
  const randomAt=(s,n)=> {
    const x=Math.sin(184.37*(s.seed+1)+n*41.51)*13871.541;
    return x-Math.floor(x);
  };
  function venue(s, i=s.route, gig=s.gig) {
    const idx=gig-1, scene=ids[i], final=gig===8;
    const home=s.affinity[scene]||0;
    const tier=final?(s.fans>=700||s.scene>=72?2:s.fans>=340||s.scene>=45?1:0):0;
    const cap=Math.round(capacity[idx]*(final?[.65,1,1.5][tier]:[1,.9,1.25][i]));
    const name=rooms[i][idx];
    const style=styles[i];
    return {i,scene,style,cap,venue:name,gig,date:dates[idx],variant:idx,
      district:final?stages[i]+' · '+['Opening','Sunset','Headline'][tier]:districts[i],
      pay:Math.round(guarantees[idx]*[1,.85,1.35][i])+home*8,
      goal:54+idx*3+[0,-3,5][i]-(home>1?3:0),
      bonus:['Build scene','Recover energy','Reach more fans'][i],
      brief:['Hit hard on the first beat. Save a big finish for the front row.',
        'Let the first song breathe. Bring the room up slowly.',
        'Open with a hook. Give the balcony a chorus to take home.'][i],
      title:name, band:s.band};
  }
  function apply(s,effects={}) {
    for(const [k,v] of Object.entries(effects)){
      if(Object.hasOwn(s.trust,k)) s.trust[k]=clip(s.trust[k]+v);
      else if(k==='cash') s.cash+=v;
      else if(k==='fans') s.fans=Math.max(0,s.fans+v);
      else if(['energy','bond','scene'].includes(k)) s[k]=clip(s[k]+v);
    }
  }
  const trackCost = s=>sum(s.set.map(id=>songs[id].power))+5;
  function breakdown(s){
    const v=venue(s),set=s.set.map(i=>songs[i]), [first,mid,last]=set;
    const room=set.filter(x=>x.style===v.style).length;
    const opener=[first.power>=4,first.power<=2,first.style==='Hook'][v.i];
    const contrast=Math.abs(first.power-mid.power)>=2||Math.abs(last.power-mid.power)>=2;
    const signature=last.power>=4 && last.power>=mid.power;
    const surprise=set.filter(x=>!(s.history.at(-1)?.set.includes(x.id))).length;
    const releases=new Set(s.records.flatMap(record=>record.tracks));
    const known=set.filter(song=>releases.has(song.id)).length;
    const trust=sum(set.map(x=>s.trust[x.lead]))/3;
    const stamina=trackCost(s);
    return [
      ['House sound',22],
      ['Crowd taste',room*7],
      ['Opener',opener?7:0],
      ['Dynamics',contrast?5:0],
      ['Big finish',signature?6:0],
      ['Fresh songs',s.history.length?surprise*2:0],
      ['On record',known*2],
      ['Chemistry',Math.floor(s.bond/8)],
      ['Trust',Math.floor(trust/9)],
      ['Energy',s.energy<stamina?-12:s.energy<35?-3:Math.floor(s.energy/14)],
      ['Day off',s.bonus]
    ];
  }
  const estimate=s=>sum(breakdown(s).map(x=>x[1]));
  const days=[
    {id:'rest',label:'Take the day off',desc:'Sleep late, mend cables, share a meal.',effects:{energy:26,bond:6}},
    {id:'rehearse',label:'Rehearse',desc:'Tighten the stops and starts. +10 show score.',effects:{energy:-9,bond:4},bonus:10},
    {id:'street',label:'Paste up flyers',desc:'Turn the last bus stop into a billboard.',effects:{cash:-25,fans:26,scene:3}},
    {id:'benefit',label:'Host an all-ages matinee',desc:'Give the door money to a new rehearsal room.',effects:{energy:-8,scene:14,bond:4}},
    {id:'shift',label:'Work the coat check',desc:'Hold down a late shift for studio money.',effects:{energy:-6,cash:85}}
  ];
  function downtime(s,id){
    const day=days.find(a=>a.id===id);
    if(!day||s.phase!=='prep'||s.day||s.cash<-(day.effects.cash||0)) return false;
    apply(s,day.effects);s.day=day.label;s.bonus=day.bonus||0;
    return true;
  }
  function unlock(s,id) {
    if(!songs[id]||s.catalog.includes(id)) return;
    s.catalog.push(id);
    return songs[id].title;
  }
  const formats=[
    {name:'Demo',cost:35,qty:1,royalty:7,boost:18,scene:5,tag:'A home dub for the tape exchange.'},
    {name:'Single',cost:95,qty:1,royalty:24,boost:55,scene:2,tag:'A polished mix for college radio.'},
    {name:'EP',cost:210,qty:3,royalty:56,boost:115,scene:9,tag:'All three songs on tonight’s set.'}
  ];
  function release(s,{format,id,title,variant}){
    const f=formats[format],v=venue(s);
    if(!f||s.day||s.phase!=='prep'||s.cash<f.cost||!s.catalog.includes(id)) return false;
    const tracks=f.qty===3?s.set.slice():[id];
    if(s.records.some(r=>r.format===format&&tracks.every(i=>r.tracks.includes(i))))return false;
    const reach=f.boost+Math.round(s.scene*.25)+v.gig*3;
    s.records.push({...v,format,tracks,title:title.trim().slice(0,30)||songs[tracks[0]].title,variant,reach,royalty:f.royalty});
    s.day='Released a '+f.name.toLowerCase();
    apply(s,{cash:-f.cost,fans:reach,scene:f.scene});
    tracks.forEach(n=>apply(s,{[songs[n].lead]:5}));
    return true;
  }
  const complications=[
    ['Feedback loop','A floor monitor shrieks just as the count-in starts.','Cut the monitors','Trust the drummer and play by eye.','Ride the squeal','Turn the noise into an opening riff.'],
    ['No barrier','The first row has spilled onto the lip of the stage.','Make space','Step back and turn the front row into a choir.','Dive into the room','Run the long mic cable down the aisle.'],
    ['Radio red light','A college station points a pair of mics at the stage.','Play it clean','Give the station a tight, dry take.','Stretch the intro','Make a live version worth trading.'],
    ['Three minutes late','The sound engineer flashes a cut-it-short signal.','Skip the intro','Go straight for the chorus.','Borrow a minute','Run the full intro and take the heat.'],
    ['House lights','A power dip throws the room into half-light.','Strip it back','Bass drum, one voice and a hundred hands.','Blow the fuse','Bring in every amp on the downbeat.']
  ];
  function eventFor(s){
    const pool=window.BackstageStory.events[s.gig-1];
    const allowed=pool.filter(x=>x.when&&x.when(s));
    const candidates=allowed.length?allowed:pool.filter(x=>!x.when);
    return candidates[Math.floor(randomAt(s,100+s.gig)*candidates.length)];
  }
  function start(s){
    if(s.phase!=='prep')return;
    const score=estimate(s),parts=breakdown(s);
    const event=eventFor(s);
    s.live={step:0,score,parts,feedback:'',event:event.id,net:{cash:s.cash,fans:s.fans,bond:s.bond,scene:s.scene,energy:s.energy},moves:[],incident:(s.seed+s.gig*3)%complications.length};
    s.phase='live';
    apply(s,{energy:-trackCost(s)});
  }
  function moment(s){
    const l=s.live, x=complications[l.incident];
    const current=songs[l.festival?.log.at(-1)?.id??s.set[l.step]];
    if(l.step===1) return window.BackstageStory.events[s.gig-1].find(e=>e.id===l.event)||eventFor(s);
    const safe=s.trust[current.lead]>=58 || s.bond>=75;
    if(l.step===0) return {title:x[0],body:x[1],choices:[
      {label:x[2],detail:x[3],effects:{bond:3},points:4,result:'The band locks in. Even the people at the bar turn around.'},
      {label:x[4],detail:x[5],effects:{energy:-7},points:s.energy>=27?10:-4,result:s.energy>=27?'A sharp left turn. The room goes with you.':'The band runs out of breath before the refrain.'},
      {label:'Hand off the lead',detail:'Let the song’s writer steer. Trust of 58 or chemistry of 75 pays off.',effects:{[current.lead]:9},points:safe?12:1,result:safe?'A nod, a small grin, and an opening you’ll never play the same way twice.':'The handoff is a little rough. Next time it will be easier.'}
    ]};
    return {title:s.gig===8?'One last chorus':'The last song',body:s.gig===8?'Past the last tower of lights, a thousand phone screens sway. How should they remember you?':'The last chorus comes around. You have time for one more move.',choices:[
      {label:'Give them the mic',detail:'Let the crowd sing it home. Best with a Hook or a released song.',effects:{scene:5},points:current.style==='Hook'||s.records.some(r=>r.tracks.includes(current.id))?11:4,result:'The last few words belong to the crowd.'},
      {label:'Leave it all onstage',detail:'Go for a double-time ending. You need 18 energy left.',effects:{energy:-12},points:s.energy>=18?13:-5,result:s.energy>=18?'The final chord hits like a door kicked open.':'A stick slips. The ending falls apart a bar early.'},
      {label:'Take a bow together',detail:'Leave the amps humming and walk off arm in arm.',effects:{bond:8,energy:4},points:5,result:'Four silhouettes, shoulder to shoulder. Someone saves the photo.'}
    ]};
  }
  function choose(s,index){
    if(s.phase!=='live')return;
    const l=s.live,m=moment(s),c=m.choices[index];
    if(!c) return;
    if(l.step===1)s.decisions[m.id]=index;
    apply(s,c.effects);
    const points=c.points??(s.bond>=55?5:1);
    l.score+=points;
    l.parts.push([['Opening move','Band decision','Closing move'][l.step],points]);
    l.moves.push({title:m.title,label:c.label,result:c.result});
    l.feedback=c.result;
    if(++l.step===3) settle(s);
  }
  function settle(s){
    const l=s.live,score=clip(l.score);
    // Keep the advertised stage and capacity even if the band wins fans mid-set.
    const v=l.festival?{...l.festival.venue,band:s.band}:venue(s),delta=score-v.goal;
    const grade=delta>=20?'S':delta>=10?'A':delta>=0?'B':delta>=-10?'C':'D';
    const count=Math.floor(v.cap*clip(.32+(s.fans+30)/(v.cap*2.35)+s.scene/450,.26,1));
    const fans=Math.round(count*(.08+score*.0031)*(v.i===2?1.23:1))+4;
    const merch=Math.floor(count*(score >= v.goal ? .27 : .1));
    const royalties=sum(s.records.map(r=>r.royalty));
    const pay=v.pay+merch+royalties;
    const gain=v.i===0?8:3;
    apply(s,{cash:pay,fans,bond:delta>=0?4:-6,scene:gain+(delta>=10?3:0),energy:v.i===1?10:0});
    s.affinity[v.scene]++;
    const lead=songs[s.set[2]].lead;
    apply(s,{[lead]:4});
    const unlocked=unlock(s,[6,7,8,9,10,11][s.gig-1]);
    const show={...v,grade,score,count,fans,pay,merch,royalties,guarantee:v.pay,set:s.set.slice(),opener:songs[s.set[0]].title,closer:songs[s.set[2]].title,
      unlocked,parts:l.parts,moves:l.moves,net:Object.fromEntries(Object.keys(l.net).map(k=>[k,s[k]-l.net[k]]))};
    show.review=window.BackstageStory.review(s,show);
    s.history.push(show);s.live=null;s.phase='review';
  }
  function advance(s){
    if(s.phase!=='review')return;
    if(s.gig===8){s.phase='ending';return;}
    s.phase='booking';
  }
  function book(s,i){
    if(s.phase!=='booking'||!ids[i])return;
    s.gig++;s.route=i;s.phase='prep';s.day='';s.bonus=0;
    apply(s,{energy:18});
  }
  window.Tour={fresh,songs,dates,ids,styles,days,formats,venue,sceneData,estimate,breakdown,trackCost,downtime,release,start,moment,choose,advance,book,apply};
})();
