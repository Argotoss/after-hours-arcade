/* Natural History. The amplifier, the wind-up bird and every sound in the
   gallery run on the same integer clock as a thief's recorded inputs. */
(function(root){
  'use strict';
  const C=typeof module==='undefined'?root.Clockwork:require('./engine.js');
  const Bird=typeof module==='undefined'?root.Dodo:require('./dodo.js');
  const launch=[3,6],piano=[10,2],sensor=[9,5],consolePad=[3,8];
  const speaker=[20,1],windowSeat=[13,1];
  const route=[[3,6],[4,6],[5,6],[5,5],[6,5],[7,5],[8,5],sensor];
  const on=(a,p)=>C.at(p,a.x,a.y);
  const control=a=>on(a,launch)?'dodo':on(a,piano)?'roar':on(a,consolePad)?'patch':null;
  const FUSE=110,COOL=180,CHIRP=60,QUACK=100;
  const roaring=w=>w.t<w.net.until;
  const inFlight=w=>w.net.bird.dir>0;
  const remaining=w=>Bird.remaining(w.net.bird);
  const home=n=>!n.bird.dir&&!n.parked;
  function action(w,a){
    const n=w.net;
    switch(control(a)){
      case 'dodo': return n.bird.dir?'Reverse':n.parked?'Recall':'Wind key';
      case 'roar': return 'Roar';
      case 'patch':return n.patch===null?'Patch PA':'Unplug';
      default:return '';
    }
  }
  function init(w){
    w.net={
      until:0,cool:0,organist:null,uses:0,hardA:false,hardS:false,
      bird:Bird.create(route),parked:false,driver:null,patch:null,linked:false,
      opened:-1,call:-1,voice:'',copies:0,quacks:0,redirected:0,ensemble:false
    };
  }
  function listen(w,p,source,until) {
    for(const g of w.guards) {
      g.investigate=p.slice();g.until=until;g.rest=0;g.source=source;
      if(!g.left&&on(g,p)){
        if(source==='Fossil organ')g.d='L';
        if(source==='Dodo intercom')g.d='R';
      }
    }
  }
  function update(w,landed,actions,mark) {
    const n=w.net;
    // Timed events are credited to the operator at the device that fired,
    // even if the operator is halfway across the museum by then.
    const event=(type,i,p,text)=>mark(w,type,{i,x:p[0],y:p[1]},text);
    const sound=(p,type)=>w.sounds.push({p,t:w.t,type});
    n.hardA=!!w.down.A;n.hardS=!!w.down.S;

    // Explicit actions take priority over automatic landings. Multiple
    // thieves on one control produce just one edge on the circuit.
    const fired=new Set();
    for(const a of [...actions,...landed]){
      const k=control(a);
      if(!k||fired.has(k))continue;
      if(!actions.includes(a)&&(k==='patch'||(k==='dodo'&&!home(n))))continue;
      fired.add(k);
      if(k==='dodo'){
        n.driver=a.i;
        const outbound=Bird.launch(n.bird,w.t)==='outbound';
        event('dodo',a.i,launch,outbound?'Dodo winding toward A':'Dodo recalled');
      }else if(k==='patch'){
        n.patch=n.patch===null?a.i:null;
        event('patch',a.i,consolePad,n.patch===null?'Intercom unplugged':
          n.parked?'Dodo wired to the nursery':'Intercom primed · dodo needed on A');
      }else if(w.t>=n.cool){
        n.uses++;n.organist=a.i;
        n.until=w.t+FUSE;n.cool=w.t+COOL;
        event('roar',a.i,piano,'Fossil roar · 5.5s blackout');
        sound(piano,'Roar');
      }else if(actions.includes(a)){
        event('cool',a.i,piano,'Organ cooling · '+((n.cool-w.t)/C.HZ).toFixed(1)+'s');
      }
    }

    const edge=Bird.step(n.bird,w.t);
    n.parked=Bird.parked(n.bird);
    if(edge==='arrived')event('park',n.driver,sensor,'Dodo holding A');
    if(edge==='home'){
      event('home',n.driver,launch,'Dodo back at the key');
      n.driver=null;
    }
    if(n.parked)w.down.A=true;
    const roar=roaring(w);
    if(roar){w.down.A=true;w.down.S=true;}
    if(w.t===n.until-20)event('overload',n.organist,piano,'Backup starts in one second');
    if(w.t===n.until)event('restore',n.organist,piano,w.down.S?'Backup on · console still held':'Power back · beams armed');

    // The intercom needs a physical connection at both ends. The organ
    // bypasses the locks but commandeers the amplifier while it roars.
    if(!n.hardS&&n.patch!==null){
      event('patch',n.patch,consolePad,'Console released · intercom unplugged');
      n.patch=null;
    }
    const wasLinked=n.linked;
    n.linked=n.patch!==null&&n.parked&&!roar;
    const quack=n.linked&&!wasLinked;
    if(quack){
      n.quacks++;
      event('quack',n.patch,speaker,'Quack! Guard to the nursery speaker');
      sound(speaker,'Quack');
      listen(w,speaker,'Dodo intercom',w.t+QUACK);
    }
    if(roar)listen(w,windowSeat,'Fossil organ',n.until);

    if(w.carrier<0)return;
    const bearer=w.team.find(a=>a.i===w.carrier);
    const hatch=n.opened<0;
    if(hatch){
      n.opened=w.t;
      n.usedFossil=roar;n.conductor=roar?n.organist:null;
      for(const g of w.guards)g.hurry=9;
    }
    if((w.t-n.opened)%CHIRP)return;
    n.call=w.t;
    const here=C.pos(bearer).map(Math.round);
    const prefix=hatch?'Hatched! ':'Chirp · ';
    let note;
    if(roar){
      n.voice='masked';note='the roar masks the call';
    }else if(n.linked&&n.copies<2){
      n.voice='copied';n.copies++;
      const operator=n.patch;
      if(operator!==bearer.i)n.redirected++;
      if(n.usedFossil&&w.t===n.opened+CHIRP&&new Set([n.conductor,operator,bearer.i]).size===3)n.ensemble=true;
      note='the dodo answers at the speaker';
      if(!quack)sound(speaker,'Quack');
      listen(w,speaker,'Dodo intercom',w.t+CHIRP);
    }else{
      n.voice='real';note='guard chasing the call';
      sound(here,'Chirp');
      listen(w,here,'Hatchling',w.t+CHIRP);
    }
    event(hatch?'hatch':'chirp',bearer.i,n.voice==='copied'?speaker:here,prefix+note);
  }
  function explain(w,hazard,g){
    const n=w.net;
    if(hazard==='laser'){
      if(n.uses&&w.t-n.until>=0&&w.t-n.until<50)
        return 'The organ fell silent and the beam came back. Leave an echo on the lightning console, or start the roar later.';
      return 'The dodo opens the bars. The red beam has its own circuit. Hold the lightning console or play the organ before crossing.';
    }
    if(g.source==='Hatchling')return n.copies===2?
      'The dodo could only copy two calls. The third gave you away. Clear the gate sooner, or drown it out with a roar.':
      'The hatchling chirped and the guard ran toward the sound. Patch the dodo into the console before you lift the egg.';
    if(g.source==='Fossil organ')return 'The roar drew the guard to the listening window. Wait for the cone to turn north before crossing.';
    if(g.source==='Dodo intercom')return 'The guard was racing to the nursery speaker. Delay the runner a few steps so the guard crosses first.';
    if(!g.investigate)return 'The guard was on patrol. A dodo on A and a patched console will send a quack to the far corner.';
    return '';
  }
  const level=C.prepare({
    name:'The Last Egg',wing:'Natural History',jewel:'Amber Egg',theme:7,natural:true,
    line:'The catalogue described it as dormant. It has just asked for breakfast.',
    tip:'Step right to wind the dodo. Move down twice to the lightning console. Use Patch PA, then record. Your echo will send a quack across the hall. Or play the fossil organ for a 5.5-second blackout.',
    time:45,par:15,crew:3,start:[2,6],exit:[2,9],loot:[18,5],seal:[1,3],
    walls:[[12,0,1,4],[12,6,1,4],[5,2,5,1,'fossil'],[15,3,4,1,'rope'],
      [4,8,2,1],[7,7,3,1],[14,8,2,1],[19,1,1,1,'owl'],[1,1,1,1,'jar'],
      [0,0,1,1,'plant'],[0,9,1,1,'plant'],[11,0,1,1,'plant'],[11,9,1,1,'plant'],
      [20,0,1,1,'plant'],[20,9,1,1,'plant'],[17,8,1,1,'jar']],
    carpets:[[1,5,3,5],[4,4,8,2],[12,4,4,2],[16,4,4,3],[9,1,3,3]],
    doors:[{keys:['A'],cells:[[12,4],[12,5]],vertical:true}],
    plates:[{key:'A',at:sensor},{key:'S',at:consolePad}],
    beams:[{cells:[[13,0],[13,1],[13,2],[13,3],[13,4],[13,5],[13,6],[13,7],[13,8],[13,9]],switch:'S'}],
    bells:[],glass:[[15,6],[16,6],[17,6]],
    guards:[{route:[[17,2,'D',1.8],[14,2,'D',1],[14,7,'R',1.5],[19,7,'U',1.5]],speed:12,range:4.7}],
    wires:[['A',sensor,[12,5]],['S',consolePad,[3,9],[10,9],[10,6],[11,6],[11,5],[13,5]]],
    mechanism:{init,update,control,explain}
  });
  // Sample the actual shared simulation once, keeping only changes. The
  // timeline remains faithful to failed moves and interrupted distractions.
  function schedule(tapes,limit){
    const lanes=[
      {name:'Gate',off:'Locked',color:'#68ddc3',read:w=>w.down.A&&'Open'},
      {name:'Beam',off:'Armed',color:'#7ad7ff',read:w=>w.down.S&&'Dark'},
      {name:'Organ',off:'Silent',color:'#ffbe68',read:w=>roaring(w)&&'Roaring'},
      {name:'Intercom',off:'Idle',color:'#b8a0f4',read:w=>w.net.linked&&'Linked'},
      {name:'Guard',off:'Patrol',color:'#ff9385',read:w=>{
        const g=w.guards[0];
        if(!g.investigate)return '';
        return ({'Dodo intercom':'Dodo','Fossil organ':'Organ',Hatchling:'Chirp'})[g.source]||g.source;
      }}
    ];
    const changes=new Set([0]);
    for(const lane of lanes)lane.spans=[];
    const world=C.play(level,tapes,limit,w=>{
      for(const lane of lanes){
        const value=lane.read(w)||lane.off;
        const previous=lane.spans.at(-1);
        if(previous?.value===value)previous.to=w.t;
        else{
          lane.spans.push({from:w.t,to:w.t,value});
          changes.add(w.t);
        }
      }
    });
    for(const e of world.events)changes.add(e.t);
    changes.add(world.t);
    return {world,lanes,changes:[...changes].sort((a,b)=>a-b)};
  }
  // These short demonstrations use the same commands as the keyboard. They
  // end on the first trick, before a thief ever enters the vault.
  function walk(steps){
    return [...steps].map(s=>s==='X'?s:s.padEnd(C.STEP,'.')).join('');
  }
  const setups={
    dodo:{
      name:'The bird on the wire',tape:walk('RDDX'),length:86,
      cue:w=>w.net.linked?'The guard heard a quack. Record on the console and send a second thief.':
        w.net.patch!==null?'Patch PA connects the console. Wait for the dodo to reach A.':
        w.net.driver!==null?'Two steps down to the lightning console.':'One step right winds the bird.'
    },
    organ:{
      name:'The loud way in',tape:walk('UUU'+'R'.repeat(8)+'U'),length:100,
      cue:w=>roaring(w)?'The beams go dark and the bars lift for 5.5 seconds. Make it count.':
        'Follow the lower edge of the skeleton to its keyboard. No dodo required.'
    }
  };
  const tricks=[
    {id:'dodo',icon:'dodo',name:'The foster parent',
      goal:'Have another thief divert a call on the intercom. Leave the organ alone.',
      earned:w=>w.net.redirected>0&&!w.net.uses},
    {id:'organ',icon:'fossil',name:'A one-bone band',
      goal:'Alone, keep the seal and hatch the egg during a roar. Leave the dodo at home.',
      earned:w=>w.team.length===1&&w.seal&&w.net.usedFossil&&!w.events.some(e=>e.type==='dodo')},
    {id:'quiet',icon:'laser',name:'Visiting hours',
      goal:'Get away without a roar, a quack or a broken pane of glass.',
      earned:w=>!w.net.uses&&!w.net.quacks&&!Object.keys(w.broken).length},
    {id:'trio',icon:'power',name:'Three-part harmony',
      goal:'One thief plays the organ, one patches the dodo, one steals. Mask the hatch, then divert the very next call.',
      earned:w=>w.net.ensemble}
  ];
  const api={level,route,launch,piano,sensor,consolePad,speaker,windowSeat,roaring,setups,tricks,schedule,
    control,action,remaining,inFlight,FUSE,COOL,CHIRP,QUACK};
  if(typeof module!=='undefined')module.exports=api;
  else root.Natural=api;
})(globalThis);
