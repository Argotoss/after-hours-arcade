(function(root){
  'use strict';
  const U=typeof module==='undefined'?root.Universe:require('./universe.js');
  const C=typeof module==='undefined'?root.Chorus:require('./chorus.js');
  const K=typeof module==='undefined'?root.Kiln:require('./kiln.js');
  const Q=typeof module==='undefined'?root.Couriers:require('./couriers.js');
  const speeds=[1,100,1000,10000,100000,1e6,10e6,50e6,200e6,500e6];
  const layers=['trace','active','ruins','outpost','quiet'];
  const keys={auto:'great-filter.v1.state',checkpoint:'great-filter.v1.checkpoint'};
  function defaults(){
    const view=()=>({now:U.EPOCH,selected:0,received:true,speed:7,pins:[]});
    return {
      version:1,lacuna:false,contact:C.fresh(),contactBackup:null,mode:'case',caseId:0,muted:[],pin:null,
      cases:U.CASES.map(()=>({...view(),read:[],solved:false})),
      sandbox:{...view(),seed:U.CASES[0].seed,params:{...U.DEFAULTS}}
    };
  }
  const cap=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const seedOK=s=>typeof s==='string'&&/^[A-Z0-9][A-Z0-9-]{0,17}$/.test(s);
  function clean(raw){
    try{
      const data=typeof raw==='string'?JSON.parse(raw):raw;
      const out=defaults();
      const requireValid=valid=>{if(!valid)throw new Error('Unsupported or incomplete survey');};
      function getView(o){
        requireValid(cap(o.now,0,U.END)&&cap(o.selected,0,U.COUNT-1)&&
          cap(o.speed,0,speeds.length-1)&&typeof o.received==='boolean');
        const pins=o.pins??[];
        requireValid(Array.isArray(pins)&&pins.every(id=>cap(id,0,U.COUNT-1)));
        return {now:o.now,selected:o.selected,speed:o.speed,received:o.received,pins:[...new Set(pins)]};
      }
      function getConfig(o){
        const {emergence,hazard,window,travel,trust}=o.params;
        requireValid(seedOK(o.seed)&&cap(emergence,0,100)&&cap(hazard,0,99)&&
          cap(travel,0,20)&&cap(trust,0,100)&&U.WINDOWS.includes(window));
        return {seed:o.seed,params:{emergence,hazard,window,travel,trust}};
      }
      requireValid(data.version===1&&['case','sandbox','contact'].includes(data.mode)&&cap(data.caseId,0,U.CASES.length-1));
      requireValid(Array.isArray(data.muted)&&data.muted.every(v=>layers.includes(v)));
      out.lacuna=data.lacuna===true;
      out.mode=data.mode;out.caseId=data.caseId;out.muted=Array.from(new Set(data.muted));
      requireValid(Array.isArray(data.cases)&&data.cases.length===U.CASES.length);
      out.cases=data.cases.map(o=>{
        const read=[...new Set(o.read)];
        requireValid(Array.isArray(o.read)&&read.every(v=>cap(v,0,4))&&typeof o.solved==='boolean'&&(!o.solved||read.length>=3));
        return {...getView(o),read,solved:o.solved};
      });
      out.sandbox={...getView(data.sandbox),...getConfig(data.sandbox)};
      function getContact(c){
        requireValid(['case','sandbox'].includes(c.previous));
        const log=C.cleanLog(c.log),seen=c.seen??0,muted=c.muted??[];
        requireValid(Array.isArray(muted)&&muted.every(group=>layers.includes(group)));
        requireValid(cap(seen,0,(1<<log.length)-1));
        return {...getView(c),previous:c.previous,muted:[...new Set(muted)],log,letters:K.clean(c.letters,log),pulses:Q.clean(c.pulses,log),witnesses:C.certificates(log,c.witnesses),seen,localTime:c.localTime!==false,autoPause:c.autoPause!==false};
      }
      if(data.contact!==undefined)out.contact=getContact(data.contact);
      else requireValid(data.mode!=='contact');
      if(data.contactBackup!=null)out.contactBackup=getContact(data.contactBackup);
      out.pin=data.pin===null?null:getConfig(data.pin);
      return out;
    } catch {return null;}
  }
  // Opening a save from a different version or with one damaged section
  // must never replace it with defaults on the first automatic write.
  const protectedSlots=new Map();
  function load(slot='auto'){
    let raw;
    try{raw=root.localStorage.getItem(keys[slot]);}catch{return null;}
    if(raw===null){protectedSlots.delete(slot);return null;}
    const valid=clean(raw);
    if(valid){protectedSlots.delete(slot);return valid;}
    protectedSlots.set(slot,raw);
    if(slot!=='auto')return null;
    // Keep recoverable progress in memory. Imports and checkpoints still
    // require a fully valid document before they can replace live data.
    try{
      const partial=JSON.parse(raw);
      if(!partial||partial.version!==1)return null;
      const withoutBackup=clean({...partial,contactBackup:null});
      if(withoutBackup)return withoutBackup;
      const mode=partial.mode==='contact'?'case':partial.mode;
      return clean({...partial,mode,contact:undefined,contactBackup:null});
    }catch{return null;}
  }
  function save(data,slot='auto',replace=false){
    if(protectedSlots.has(slot)&&!replace)return false;
    try{
      root.localStorage.setItem(keys[slot],JSON.stringify(data));
      protectedSlots.delete(slot);
      return true;
    }catch{return false;}
  }
  const protectedCopy=(slot='auto')=>protectedSlots.get(slot)??null;
  const api={defaults,clean,load,save,protectedCopy,seedOK,speeds,layers};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SurveyStore=api;
})(globalThis);
