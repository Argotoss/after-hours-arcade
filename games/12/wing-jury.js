/* The jury reads the film up to the last bell. Encores earn no points. */
(() => {
  'use strict';
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const references=new WeakMap();

  // Compare corridors, not speed or mileage. A loop back onto the entire
  // printed route skips none of it, however long the ball spent in orbit.
  function detour(level,trail) {
    if(!level.solution?.length || !trail.length)return false;
    if(!references.has(level)){
      const plan=Office.simulate(level,level.solution);
      while(!plan.ended && !plan.finish)plan.step();
      references.set(level,plan.finish?plan.balls.find(b=>b.red).trail:[]);
    }
    const skipped=[];
    for(const [x,y] of references.get(level)){
      if(trail.some(([u,v])=>(u-x)**2+(v-y)**2<60**2))continue;
      if(skipped.some(p=>distance(p,{x,y})<38))continue;
      skipped.push({x,y});
      if(skipped.length===3)return true;
    }
    return false;
  }

  function evidence(level,build,frame,events) {
    const {parts,balls}=frame, fixed=level.fixed.length;
    const red=balls.find(b=>b.red);
    const last=events.findLastIndex(e=>e.kind==='ring');
    const film=events.slice(0,last+1);
    const births=new Map(), duty=new Map(), copiers=new Set();
    // Copies are appended in firing order, even when a copy makes a copy.
    for(const e of film)if(e.kind==='copier')births.set(fixed+build.length+births.size,e);
    const who=e=>e.ballId??(balls.length===1?red.id:undefined);
    function enlist(id,t){
      if(id==null || duty.get(id)>=t)return;
      duty.set(id,t);
      const birth=births.get(id);
      if(birth){
        copiers.add(birth.id);
        enlist(who(birth),birth.t);
      }
    }
    if(last>=0)enlist(red.id,events[last].t);
    for(const e of film)if(e.kind==='click' && parts[e.id]?.goal)enlist(who(e),e.t);

    const active=new Set(), odd=new Set(Office.oddTools);
    let mixed=false, duet=false, relay=false, cups=false, route=[];
    for(const [id,end] of duty){
      const ball=parts[id], birth=births.get(id);
      if(!ball?.trail)continue;
      if(id>=fixed && !birth)active.add('ball');
      const hits=[];
      function record(p,t){
        const exit=p.type==='portal'?parts[p.mate]:p;
        if(exit)hits.push({p,exit,t,added:p.id>=fixed || exit.id>=fixed});
      }
      if(birth)record(parts[birth.id],birth.t);
      for(const e of film){
        if(who(e)!==id || e.t>end)continue;
        const p=parts[e.id];
        if(!p)continue;
        if(p.type==='copier' && !copiers.has(p.id))continue;
        if((odd.has(p.type) && e.kind===p.type) || e.kind==='boing' || e.kind==='flip' ||
          (e.kind==='tap' && (p.type==='ramp'||p.type==='belt')))record(p,e.t);
      }
      // The engine samples before motion on ticks 1, 6, 11, ... . Fans
      // and gentle rolling contacts don't make sounds. Require two samples.
      const first=birth?Math.ceil((Math.round(birth.t/Office.dt)-1)/5)*5+1:1;
      const count=Math.floor((Math.round(end/Office.dt)-first)/5)+1;
      const trail=ball.trail.slice(0,Math.min(ball.points??Infinity,count));
      if(ball.red)route=trail;
      for(const p of parts){
        const fan=p.type==='fan';
        if(!fan && p.type!=='ramp' && p.type!=='belt')continue;
        const {w,h}=Office.size(p);
        let prior=false;
        for(let i=0;i<trail.length;i++){
          const [x,y,cut]=trail[i], d=Office.local(p,x,y);
          const inside=fan ? d.x>0 && d.x<246 && Math.abs(d.y)<46 :
            Math.abs(d.x)<w/2 && Math.abs(Math.abs(d.y)-Office.R-h/2)<3;
          if(prior && inside && !cut){record(p,(first+(i-1)*5)*Office.dt);break}
          prior=inside;
        }
      }

      // Each physical mechanism gets one turn per ball. A cup and its mate
      // form a single mechanism. Overlaid parts cannot form a handoff.
      const seen=new Set();
      let prev,warped;
      for(const hit of hits.sort((a,b)=>a.t-b.t)){
        const {p,exit,added}=hit;
        if(seen.has(p.id))continue;
        seen.add(p.id);seen.add(exit.id);
        if(prev && distance(prev.exit,p)<50)continue;
        if(added)active.add(p.type);
        if(p.type==='portal'){
          if(warped && (added || warped.added))cups=true;
          warped=hit;
        }
        if(prev && (prev.added || added) && prev.t<hit.t && prev.p.type!==p.type){
          const a=odd.has(prev.p.type), b=odd.has(p.type);
          if(a!==b)mixed=true;
          if(a && b)duet=true;
          if(prev.p.type==='portal')relay=true;
        }
        prev=hit;
      }
    }
    return {active,mixed,duet,relay,cups,copy:copiers.size>0,route};
  }

  function evaluate(level,build,frame,events=[]) {
    if(frame.ended!=='win')return {
      score:0,headline:'The jury is still out',
      reason:frame.ended==='cat'?'The witness has whiskers. Steer every ball clear of the cat.':
        'Finish the commission first. The jury only marks working inventions.',
      awards:[],breakdown:[]
    };
    const {active,mixed,duet,relay,cups,copy,route}=evidence(level,build,frame,events);
    const plan=level.solution||[], par=level.par??plan.length, saved=par-build.length;
    const bypass=detour(level,route);
    // Match each planned part only once. Replacing the second glove in a
    // pair counts. Clipping a new toy onto an unchanged plan doesn't.
    const remaining=plan.map(p=>p.type);
    for(const p of build){
      const index=remaining.indexOf(p.type);
      if(index!==-1)remaining.splice(index,1);
    }
    const novel=[...active].find(type=>!plan.some(p=>p.type===type));
    const swap=novel && (remaining.length>0 || bypass || copy);
    const name=novel==='ball'?'Steel ball':Office.types[novel]?.name;
    // A genuine substitution can beat even a well-choreographed blueprint
    // at equal cost. Doing it on a new flight path earns the full thirty.
    const originality=swap?(bypass?30:22):(bypass?15:0);
    const special=copy || cups || relay;
    const teamwork=special && (mixed || duet || cups)?20:special || mixed?15:duet?8:0;
    const breakdown=[
      {label:'Approval',points:30},
      {label:'Thrift',points:Math.max(0,Math.min(20,15+5*saved))},
      {label:'Originality',points:originality},
      {label:'Teamwork',points:teamwork}
    ];
    const score=breakdown.reduce((sum,row)=>sum+row.points,0);
    const awards=[];
    function award(id,title,detail){awards.push({id,title,detail})}
    if(copy)award('carbon-copy','Carbon copy','A printed ball pressed a required switch.');
    if(cups)award('tea-service','Full tea service','One ball travelled through two different pairs of cups.');
    else if(relay)award('tea-break','Tea break','A teacup handed its passenger to another mechanism.');
    if(mixed)award('mixed-media','Mixed media','An Annex device and a workshop part shared a ball.');
    else if(duet)award('double-act','Double act','Two different Annex devices worked in sequence.');
    if(saved>0)award('shoestring','On a shoestring','Finished '+saved+' part'+(saved===1?'':'s')+' below the target.');
    if(bypass)award('scenic-route','Scenic route','Red skipped a stretch of the official flight path.');
    if(swap)award('substitute','Surprise appointment',name+' earned a place outside the official parts list.');
    const [headline,reason]=
      copy?['The understudy takes a bow','A copy pressed the switch. The original has requested a smaller share of the work.']:
      cups?['A storm in four teacups','Two separate tea services on one trip. The timetable is a work of fiction.']:
      relay?['Tea with consequences','The passenger left the cup and went straight back to work. No biscuit.']:
      saved>0?['The art of leaving things out','Under the part budget. The spare screws have been awarded a holiday.']:
      bypass?['The road less patented','Red skipped part of the official route. The map department is taking it personally.']:
      swap?['A novel appointment','“'+name+'” just joined the parts list. The jury is sharpening its pencils.']:
      saved<0?['Approved in triplicate','Try retiring a part. The jury counts the whole drawing, including the furniture.']:
      mixed || duet?['A well-rehearsed double act','A fine partnership. Try replacing one partner to give the jury a plot twist.']:
      ['By the book','It works. For a plot twist, swap a part or send red on a different route.'];
    return {score,headline,reason,awards,breakdown};
  }

  // A tiny ribbon with the Office's least impartial examiner.
  function medal(score) {
    const metal=score>=80?'#ffc449':score>=60?'#a6d9d2':'#eea46e';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 60" width="56" height="60" aria-hidden="true">
      <g stroke="#192f3b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#f15b42" d="M16 32 8 56l10-4 5 6 5-18 6 18 5-7 10 4-10-25Z"/>
      <circle cx="28" cy="24" r="21" fill="${metal}"/>
      <path d="M14 16q3-6 10-7" fill="none" stroke="#fff5d9" stroke-width="3"/>
      <path fill="#fff5d9" d="M15 27l2-13 8 5h6l8-5 2 13q0 11-13 11T15 27Z"/>
      <path fill="none" d="M20 26q2 3 4 0m8 0q2 3 4 0m-9 4h2l-1 1zm-13 0-5 1m33-1 5 1"/>
      <path fill="#fff5d9" d="M46 2l2 5 6 2-6 2-2 6-2-6-5-2 5-2Z"/></g></svg>`;
  }
  globalThis.OddJury={evaluate,medal};
})();
