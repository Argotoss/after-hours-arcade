/* A score is eight bars. Each pair of bars holds four trumpet positions
   followed by four bell positions. Only the player owns elapsed time. */
'use strict';
window.SunhouseScore=(()=>{
  const {clamp}=Score;
  const F=SunhouseFlight;
  const parts={call:'Trumpets',answer:'Bells',bass:'Roots',chord:'Strings',drum:'Seeds'};
  const styles=['Honey step','Broken swing','Half light','Four to the floor'];
  const modes={follow:'Follow',mirror:'Mirror',round:'Round',free:'Independent'};
  const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  const movements=['First light','New shoots','Full bloom','In the shade','Second sun','Orchid hour','Blue hush','Homeward'];
  const stepMap=[
    [0,2,3,6, 0,1,4,6, 0,2,4,5, 0,3,5,7],
    [0,1,3,5, 0,2,3,7, 0,3,4,6, 0,1,4,7],
    [0,2,4,6, 0,3,4,7, 0,2,5,7, 0,2,4,6],
    [0,2,5,6, 0,1,3,6, 0,1,4,6, 0,2,3,7]
  ];
  const phrases=[
    {name:'Amber Path',about:'A low, round bass under two voices trading four-note phrases.',bpm:96,root:62,minor:true,
      style:0,light:.58,dew:.39,flutter:.31,energy:.63,reply:'follow',route:'bow',
      call:[3,5,4,2, 3,null,5,6, 4,5,7,5, 3,null,2,4],
      answer:[6,5,null,3, 5,4,2,3, 7,6,4,2, 5,3,null,1],
      bass:[0,4,2,3,0,4,1,3], drums:[1,.32,.71,.24,.89,.3,.64,.4,.94,.33,.74,.34,1,.41,.72,.54]},
    {name:'Velvet Rain',about:'A crooked swing. Every climb in the canopy earns a falling reply.',bpm:103,root:57,minor:true,
      style:1,light:.43,dew:.63,flutter:.58,energy:.7,reply:'mirror',route:'eight',
      call:[5,6,3,null, 4,3,5,7, 8,6,null,4, 3,5,4,2],
      answer:[3,null,5,4, 4,5,3,1, 0,2,4,null, 5,3,4,6],
      bass:[0,2,4,3,1,2,0,4],drums:[1,.46,.91,.63,.79,.41,.88,.36,.95,.46,.95,.28,.8,.71,.99,.67]},
    {name:'Leaf Shadows',about:'Long chords and an unhurried tune with room for a breath.',bpm:73,root:60,minor:false,
      style:2,light:.48,dew:.57,flutter:.38,energy:.31,reply:'follow',route:'arc',
      call:[2,null,4,null, 5,null,2,3, 4,5,null,7, 4,null,3,null],
      answer:[4,null,5,2, 3,2,null,0, 6,null,4,5, 3,2,0,null],
      bass:[0,3,4,2,1,3,4,0],drums:[.83,0,.33,.25,.78,.28,.44,0,.85,.25,0,.45,.82,.16,.38,.29]},
    {name:'Glass Current',about:'A bouncing octave, quick string strokes and a reply that starts one flower later.',bpm:118,root:59,minor:true,
      style:3,light:.77,dew:.27,flutter:.23,energy:.86,reply:'round',route:'swell',
      call:[3,5,6,5, 4,5,7,null, 3,5,6,5, 7,6,4,2],
      answer:[5,3,5,6, null,4,5,7, 5,3,5,6, 2,7,6,4],
      bass:[0,0,4,2,0,1,4,3],drums:[1,.67,.91,.54,1,.65,.95,.67,1,.62,.9,.76,1,.77,.94,.84]}
  ];
  function pathFor(route){
    const path=Array(64).fill(null);
    if(route==='none')return path;
    for(let i=0;i<64;i+=4){
      const a=i/32*Math.PI;
      let x=.5-.39*Math.cos(a),y=.7+.18*Math.sin(a*2+.32);
      if(route==='eight'){x=.5+.39*Math.sin(a-.84);y=.53+.34*Math.sin(2*a-1.68);}
      if(route==='arc'){x=.5-.29*Math.cos(a);y=.55+.31*Math.sin(a);}
      if(route==='swell'){x=.5-.4*Math.cos(a);y=.58+.22*Math.sin(3*a)+.11*Math.cos(2*a);}
      F.paint(path,i,x,y);
    }
    return path;
  }
  function preset(source=0){
    const {about,route,call,answer,bass,drums,...base}=phrases[source];
    return {version:1,source,...base,volume:.72,evolve:true,variation:0,
      call:[...call],answer:[...answer],bass:[...bass],drums:[...drums],
      path:pathFor(route),flightDepth:.43,flightNotes:true,pinned:Array(16).fill(false),
      levels:{call:1,answer:.91,bass:1,drum:.82,chord:.79},muted:[],solo:[]};
  }
  function blank(s){
    return {...preset(s.source),name:'New planting',root:s.root,minor:s.minor,bpm:s.bpm,style:s.style,volume:s.volume,
      call:Array(16).fill(null),answer:Array(16).fill(null),bass:Array(8).fill(null),drums:Array(16).fill(0),path:pathFor('none')};
  }

  // Rebuild owned fields on every import. Earlier local v1 scores have no
  // response settings. Pin their old bell parts rather than rewriting them.
  function validate(v){
    const fail=()=>{throw new Error('This is not a valid Sunhouse score.');};
    const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:fail();
    const unit=v=>Number.isFinite(v)&&v>=0&&v<=1?v:fail();
    const bool=v=>typeof v==='boolean'?v:fail();
    const arr=(v,n,read)=>Array.isArray(v)&&v.length===n?Array.from(v,x=>read(x)):fail();
    function partList(v){
      if(!Array.isArray(v)||v.length>5||v.some(x=>!Object.prototype.hasOwnProperty.call(parts,x)||typeof x!=='string'))fail();
      return [...new Set(v)];
    }
    if(!v||v.version!==1||typeof v.name!=='string'||!v.name.trim()||v.name.length>52||/[\u0000-\u001f]/.test(v.name))fail();
    const source=int(v.source??0,0,phrases.length-1);
    const reply=v.reply??'follow';
    if(typeof reply!=='string'||!Object.prototype.hasOwnProperty.call(modes,reply))fail();
    const flowers=a=>arr(a,16,x=>x===null?null:int(x,0,9));
    return {version:1,source,name:v.name.trim(),bpm:int(v.bpm,64,128),root:int(v.root,55,66),minor:bool(v.minor),
      style:int(v.style,0,3),volume:unit(v.volume),light:unit(v.light),dew:unit(v.dew),flutter:unit(v.flutter),
      energy:unit(v.energy),evolve:bool(v.evolve),variation:int(v.variation??0,0,7),reply,call:flowers(v.call),answer:flowers(v.answer),
      bass:arr(v.bass,8,x=>x===null?null:int(x,0,4)),drums:arr(v.drums,16,unit),
      path:arr(v.path,64,p=>p===null?null:arr(p,2,unit)),flightDepth:unit(v.flightDepth??.43),
      flightNotes:bool(v.flightNotes??true),pinned:arr(v.pinned??Array(16).fill(true),16,bool),
      levels:Object.fromEntries(Object.keys(parts).map(k=>[k,unit(v.levels?.[k])])),
      muted:partList(v.muted),solo:partList(v.solo)};
  }

  function pitch(s,degree){
    const scale=s.minor?[0,3,5,7,10]:[0,2,4,7,9];
    return s.root+scale[(degree%5+5)%5]+12*Math.floor(degree/5);
  }
  const note=(s,d,octave=true)=>d===null?'Rest':names[pitch(s,d)%12]+(octave?Math.floor(pitch(s,d)/12)-1:'');
  const key=s=>names[s.root%12]+(s.minor?' minor':' major');
  const onset=(s,type,i)=>Math.floor(i/4)*16+(type==='answer'?8:0)+stepMap[s.style][i];
  const link=(s,i)=>s.reply==='free'?null:s.reply==='round'?(i&12)+((i+1)&3):i;
  const sounding=(s,k)=>s.levels[k]>0&&!s.muted.includes(k)&&(!s.solo.length||s.solo.includes(k));
  function respond(s,i){
    const j=link(s,i),d=s.call[i];
    if(j===null||s.pinned[j])return;
    if(d===null){s.answer[j]=null;return;}
    if(s.reply==='mirror')s.answer[j]=clamp(8-d,0,9);
    else if(s.reply==='round')s.answer[j]=d;
    else {
      const leap=[2,1,-1,-2, 2,-1,-2,-1, 2,1,-2,1, 2,1,-1,-2][i];
      const next=d+leap;
      s.answer[j]=next<0||next>9?d-leap:next;
    }
  }
  function plant(s,type,i,d){
    s[type][i]=d;
    if(type==='answer')s.pinned[i]=true;
    if(type==='call')respond(s,i);
  }
  function relink(s,all=false){
    if(s.reply==='free')return;
    if(all)s.pinned.fill(false);
    for(let i=0;i<16;i++)respond(s,i);
  }
  function togglePin(s,j){
    s.pinned[j]=!s.pinned[j];
    if(!s.pinned[j]){
      const source=s.call.findIndex((_,i)=>link(s,i)===j);
      if(source>=0)respond(s,source);
    }
  }
  function mix(s,phase,position){
    const p=position??F.sample(s.path,phase);
    const depth=p?s.flightDepth:0;
    // Let a closed echo stay dry, and let the Sun reach both endpoints.
    const bend=(v,delta)=>clamp(v+delta*depth*4*v*(1-v));
    return {bpm:s.bpm,volume:s.volume,light:bend(s.light,p?(p.y-.5)*.89:0),
      dew:bend(s.dew,p?p.x-.5:0),flutter:bend(s.flutter,(p?.y??0)*.19),
      levels:Object.fromEntries(Object.keys(parts).map(k=>[k,sounding(s,k)?s.levels[k]:0]))};
  }
  function bloom(s,type,i,pass=0){
    const answer=type==='answer',d=s[type][i],tick=30/s.bpm;
    const emphasis=[1,.94,1.04,.78,1,1.08,.82,.97][pass];
    const velocity=(i%4===0?.8:i%4===3?.7:.63)*emphasis*(.935+.065*Math.cos(i*1.8+pass));
    const step=onset(s,type,i),room=i%4===3?8-step%8:onset(s,type,i+1)-step;
    const legato=pass===3||pass===6;
    const length=tick*Math.min(room+.16,(legato?2.45:1.55)+(i%4===3?.6:0));
    const delay=tick*((answer?.035:.005)+(step%2?[.045,.088,.016,.009][s.style]:0));
    return {type,i,midi:pitch(s,d),velocity,length,delay,pan:(answer?.27:-.27)+(i%4-1.5)*.064};
  }
  function events(s,step,pass){
    const type=step%16<8?'call':'answer';
    const out=SunhouseGroove.events(s,step,pass);
    for(const ev of out)ev.i=ev.type==='drum'?step%16:Math.floor(step/8);
    const first=Math.floor(step/16)*4,tick=30/s.bpm;
    for(let i=first;i<first+4;i++){
      if(s[type][i]===null||onset(s,type,i)!==step)continue;
      const main=bloom(s,type,i,pass);
      const j=type==='call'?link(s,i):null;
      if(j!==null&&s.answer[j]!==null){
        const reply=bloom(s,'answer',j,pass);
        out.push({...main,reply:j,arrival:onset(s,'answer',j)-step+reply.delay/tick});
      }else out.push(main);
      // A tiny answering grace at the end of one phrase. Keep the principal
      // note and the player's rests intact, even on the busiest variation.
      if((pass===2||pass===5)&&i%4===3&&step%8<=6&&s.energy>.36){
        const d=s[type][i];
        out.push({...main,velocity:main.velocity*.4,midi:pitch(s,d+(d>=5?-1:1)),length:.52*tick,delay:1.01*tick});
      }
    }
    const wing=s.flightNotes&&F.event(s.path,step,pass);
    if(wing)out.push({type:'answer',i:-1,midi:pitch(s,wing.degree),velocity:wing.velocity*.74,
      pan:wing.pan,length:wing.length*tick,delay:.14*tick});
    return out;
  }
  function audible(s,pass){
    if(!s.volume)return false;
    for(let i=0;i<64;i++){
      if(events(s,i,pass).some(e=>sounding(s,e.type)))return true;
    }
    return false;
  }

  // The sun catches the outline of the current pair of bars. Build a little
  // rising handbell figure out of that planting, leaving an empty bed quiet.
  function sunlight(s,phase){
    const bar=Math.floor(phase/8)%8,first=Math.floor(bar/2)*4;
    const seeds=[s.bass[bar],...s.call.slice(first,first+4),...s.answer.slice(first,first+4)];
    const degrees=[...new Set(seeds.filter(x=>x!==null))].sort((a,b)=>a-b);
    if(!degrees.length)return [];
    if(degrees.length===1)degrees.push((degrees[0]+5)%10);
    degrees.sort((a,b)=>a-b);
    const tick=30/s.bpm;
    return [0,.5,1,1.75,3].map((offset,i)=>{
      const d=degrees[Math.round([0,.33,.72,1,.46][i]*(degrees.length-1))];
      return {type:'answer',i:-2,midi:pitch(s,d),length:tick*(i===3?2.45:1.55),
        delay:offset*tick,velocity:[.46,.34,.37,.45,.26][i],pan:[-.38,.14,-.2,.43,.09][i]};
    });
  }

  // Preview a reply immediately after the call, outside the playing clock.
  function audition(s,type,i,pass){
    if(type==='bass'||type==='drum'){
      const step=type==='bass'?i*8:i;
      const attacks=events(s,step,pass).filter(e=>e.type===type||type==='bass'&&e.type==='chord');
      if(type==='bass'&&!attacks.some(e=>e.type==='chord')){
        const chord=events(s,step+1,pass).find(e=>e.type==='chord');
        if(chord)attacks.push(chord);
      }
      return attacks.map(e=>({...e,length:Math.min(.6,e.length),delay:0}));
    }
    if(s[type][i]===null)return [];
    const a=[{...bloom(s,type,i),delay:0,length:.35}];
    const j=link(s,i);
    if(type==='call'&&j!==null&&s.answer[j]!==null){
      a[0].reply=j;
      a.push({...bloom(s,'answer',j),delay:.26,length:.36});
    }
    return a;
  }
  return {parts,phrases,styles,modes,names,movements,preset,blank,validate,pathFor,pitch,note,key,onset,
    link,plant,relink,togglePin,sounding,mix,events,audition,audible,sunlight};
})();
