// Only accept portable, bounded snapshots. Text fields are rendered as text.
(() => {
  'use strict';
  function valid(s) {
    const int=(v,lo,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
    const str=(v,max)=>typeof v==='string'&&v.length<=max;
    const list=(a,max)=>Array.isArray(a)&&a.length<=max;
    const unique=a=>new Set(a).size===a.length;
    const bool=v=>typeof v==='boolean';
    const {layout,goals,kinds,MAX}=World;
    if(!s||!int(s.serial,1,1e9)||!int(s.current,1,s.serial)||!list(s.runs,24)||
       !s.runs.every(r=>r&&int(r.uid,1,s.serial))||!unique(s.runs.map(r=>r.uid))||
       !s.runs.some(r=>r.uid===s.current)||![1,2,4].includes(s.speed)||!bool(s.playing)||
       !bool(s.quiet)||!str(s.draft,136)||!list(s.earned,goals.length)||!unique(s.earned)||
       !s.earned.every(i=>int(i,0,goals.length-1)))return false;
    return s.runs.every(r=>{
      if(!str(r.seed,136)||!r.seed.trim()||!str(r.topic,72)||!int(r.nonce,0,4294967295)||
        !(r.demo==null||bool(r.demo))||!list(r.posts,MAX+1)||!r.posts.length||
        !list(r.likes,MAX+1)||!unique(r.likes)||!r.likes.every(i=>int(i,0,r.posts.length-1))||
        !(r.prediction==null||int(r.prediction,1,20))||!(r.split==null||int(r.split,0,r.posts.length-1))||!(r.from==null||int(r.from,1,s.serial))) return false;
      if(r.finalLikes!=null&&(!list(r.finalLikes,MAX+1)||!unique(r.finalLikes)||
        !r.finalLikes.every(i=>int(i,0,r.posts.length-1))||r.posts.length!==MAX+1))return false;
      const seen=new Set();
      return r.posts.every((p,i)=>{
        if(!p||!str(p.text,1024)||!str(p.phrase,200)||!int(p.time,0,MAX*4)||
          !int(p.reach,0,1e6)||!int(p.hearts,0,1e6))return false;
        if(!i)return p.id===0&&p.kind==='seed'&&p.parent===-1&&p.text===r.seed&&!p.art;
        if((r.demo&&i<=14&&p.id!==i)||!int(p.id,1,20)||!kinds.includes(p.kind)||!int(p.parent,0,i-1)||
          (i<layout.length&&(seen.has(p.id)||(layout[i][2]!==p.parent&&World.neighbors[i]!==p.parent))))return false;
        seen.add(p.id);
        return !p.art||(['moon','signal','dream','food','nature'].includes(p.art)&&int(p.variant,0,3));
      });
    });
  }
  function download(state) {
    const file=new Blob([JSON.stringify({format:'dead-internet/1',state})],{type:'application/json'});
    const url=URL.createObjectURL(file);
    const a=document.createElement('a');
    a.href=url;
    a.download='dead-internet-'+state.serial+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  async function read(file){
    if(file.size>2e6)throw Error('This file is larger than a Dead Internet save.');
    let data;
    try{data=JSON.parse(await file.text());}catch{}
    if(data?.format!=='dead-internet/1'||!valid(data.state))throw Error('This file isn’t a valid Dead Internet save.');
    // Optional investigation records live beside the original game state.
    // Reject malformed imports before any change to the user's local game.
    if(globalThis.RumorEngine&&!data.state.runs.every(r=>{
      if(r.control!=null&&!RumorEngine.validate(r.control,r))return false;
      if(r.clippings==null)return true;
      return Array.isArray(r.clippings)&&r.clippings.length<=World.MAX+1&&
        r.clippings.every(c=>RumorEngine.validate(c,r));
    }))throw Error('This file has a damaged investigation.');
    return data.state;
  }
  globalThis.Archive={valid,download,read};
})();
