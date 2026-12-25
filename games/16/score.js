/* A garden is eight bars. Each place along the track represents an eighth note. */
'use strict';
window.Score = (() => {
  const N = 64;
  const keys = {'D major':62, 'G major':55, 'C major':60, 'F major':65, 'A minor':57, 'E minor':64, 'D minor':62};
  const weathers = ['Clear', 'Breeze', 'Rain', 'Lanterns'];
  const parts = ['firefly','flower','glass','train','hill'];
  const titles = {firefly:'Fireflies',flower:'Flowers',glass:'Glass',train:'Train',hill:'Hills',erase:'Eraser'};
  const voices = {firefly:'Harp',flower:'Chords',glass:'Chimes',train:'Bass',hill:'Rhythm'};
  const presets = [
    {
      name:'Moonlit Meadow', palette:'dusk', tempo:86, key:'D major', weather:'Clear',
      description:'A lilting harp beneath a crescent moon',
      firefly:[[3,.40],[6,.53],[10,.64],[14,.72],[19,.49],[22,.40],[26,.34],[30,.18],[35,.32],[38,.56],[42,.70],[46,.54],[51,.39],[54,.48],[58,.32],[62,.19]],
      flower:[[1,.64],[9,.89],[17,.38],[25,.65],[33,.82],[41,.22],[49,.55],[57,.40]],
      glass:[[5,.16],[12,.49],[23,.72],[37,.55],[44,.83],[55,.40],[60,.21]],
      train:[[0,.55],[8,.38],[16,.73],[24,.16],[32,.55],[40,.95],[48,.73],[56,.16]],
      hills:[.37,.52,.56,.58,.54,.42,.29,.26,.24,.25,.29,.37,.45,.52,.57,.60,.59,.56,.52,.46,.39,.33,.31,.33,.41,.47,.54,.66,.72,.68,.59,.5]
    },
    {
      name:'Apricot Skies', palette:'sunset', tempo:106, key:'G major', weather:'Breeze',
      description:'A bright, skipping tune on a warm wind',
      firefly:[[0,.62],[3,.41],[5,.49],[8,.71],[11,.61],[13,.52],[15,.43],[18,.82],[21,.70],[24,.53],[28,.34],[31,.21],[32,.41],[35,.51],[37,.61],[40,.81],[43,.70],[45,.51],[48,.43],[51,.34],[53,.53],[56,.63],[60,.40]],
      glass:[[1,.18],[7,.41],[14,.56],[20,.73],[26,.44],[34,.64],[42,.59],[46,.83],[54,.30],[58,.19],[63,.15]],
      flower:[[2,.25],[12,.85],[16,.63],[22,.39],[27,.83],[32,.27],[43,.34],[50,.67],[56,.82],[61,.44]],
      train:[[0,.61],[6,.91],[8,.31],[16,.05],[22,.76],[24,.34],[30,.16],[32,.52],[38,.74],[40,.92],[48,.38],[54,.60],[56,.18],[62,.37]],
      hills:[.33,.44,.62,.77,.85,.82,.67,.64,.59,.63,.66,.75,.81,.77,.62,.52,.37,.29,.31,.46,.59,.69,.79,.80,.71,.64,.58,.68,.78,.85,.72,.5]
    },
    {
      name:'Rain on the Lake', palette:'rain', tempo:72, key:'A minor', weather:'Rain',
      description:'Raindrops answer a slow glass melody',
      glass:[[0,.34],[3,.52],[6,.61],[9,.82],[12,.6],[14,.43],[17,.56],[20,.24],[23,.34],[28,.54],[30,.65],[34,.84],[36,.71],[39,.62],[42,.38],[46,.13],[49,.35],[52,.39],[55,.62],[57,.83],[60,.68],[62,.48]],
      flower:[[1,.36],[11,.64],[20,.87],[26,.32],[35,.71],[41,.52],[50,.68],[58,.34]],
      firefly:[[4,.36],[11,.49],[15,.31],[22,.56],[25,.62],[32,.74],[38,.51],[45,.34],[51,.27],[56,.41],[62,.32]],
      train:[[0,.54],[8,.05],[16,.31],[24,.75],[32,.56],[40,.93],[48,.14],[56,.3]],
      hills:[.5,.51,.41,.31,null,null,.13,.22,.35,.53,.58,.45,.27,.15,null,null,.17,.22,.36,.48,.53,.42,.37,.31,.29,.2,null,null,.23,.32,.4,.46]
    },
    {
      name:'Northern Lights', palette:'aurora', tempo:94, key:'E minor', weather:'Clear',
      description:'Slow chords under ribbons of green light',
      firefly:[[2,.21],[4,.45],[7,.65],[10,.76],[16,.53],[19,.36],[20,.22],[23,.43],[26,.54],[29,.76],[33,.88],[36,.75],[39,.52],[42,.45],[47,.66],[50,.76],[55,.5],[57,.32],[59,.21],[62,.45]],
      flower:[[0,.2],[5,.47],[10,.78],[16,.89],[21,.66],[26,.51],[32,.33],[37,.5],[42,.72],[48,.82],[53,.56],[58,.37]],
      glass:[[1,.68],[13,.36],[18,.53],[27,.62],[30,.84],[38,.63],[45,.48],[54,.32],[61,.67]],
      train:[[0,.56],[8,.32],[14,.76],[16,.05],[24,.95],[32,.54],[40,.74],[46,.38],[48,.13],[56,.32]],
      hills:[.24,.27,.35,.34,.38,.32,.25,.18,.2,.24,.36,.47,.54,.53,.37,.32,.25,.21,.23,.26,.3,.32,.35,.44,.52,.55,.49,.42,.35,.31,.28,.21]
    }
  ];
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  function preset(index=0) {
    const p=presets[index];
    const {name,palette,tempo,key,weather}=p;
    const notes=parts.slice(0,4).flatMap(type=>p[type].map(([step,y])=>({type,step,y})));
    const tracks=Object.fromEntries(parts.map(k=>[k,{volume:.8,muted:false,solo:false}]));
    return {version:1,name,palette,tempo,key,weather,notes,hills:[...p.hills],tracks,volume:.76,evolve:true};
  }
  function blank(source=preset()) {
    return {...preset(),name:'Untitled garden',palette:source.palette,tempo:source.tempo,key:source.key,weather:source.weather,volume:source.volume,notes:[],hills:Array(32).fill(null)};
  }
  const inRange=(x,lo=0,hi=1)=>Number.isFinite(x) && x>=lo && x<=hi;
  function validate(s) {
    function check(ok){if(!ok) throw new Error('Choose a valid Sound Garden composition (.json).');}
    check(s && s.version===1 && typeof s.name==='string' && s.name.trim() && s.name.length<=42);
    check(presets.some(item=>item.palette===s.palette) && typeof s.key==='string' && Object.hasOwn(keys,s.key) && weathers.includes(s.weather));
    check(inRange(s.tempo,64,128) && Number.isInteger(s.tempo) && inRange(s.volume));
    check(Array.isArray(s.hills) && s.hills.length===32 && s.hills.every(v=>v===null||inRange(v)));
    check(s.evolve===undefined || typeof s.evolve==='boolean');
    check(s.tracks && Array.isArray(s.notes) && s.notes.length<=N*4);
    const tracks={};
    for (const k of parts) {
      const t=s.tracks[k];
      check(t && inRange(t.volume) && typeof t.solo==='boolean' && typeof t.muted==='boolean');
      tracks[k]={volume:t.volume,muted:t.muted,solo:t.solo};
    }
    const seen=new Set();
    const notes=s.notes.map(n=>{
      check(n && parts.slice(0,4).includes(n.type) && inRange(n.step,0,63) && Number.isInteger(n.step) && inRange(n.y));
      const id=n.type+n.step;
      check(!seen.has(id));seen.add(id);
      return {type:n.type,step:n.step,y:n.y};
    });
    const {version,name,palette,tempo,key,weather,volume}=s;
    return {version,name:name.trim(),palette,tempo,key,weather,volume,hills:[...s.hills],notes,tracks,evolve:s.evolve??true};
  }
  function audible(s,type) {
    const track=s.tracks[type];
    return !track.muted && (!parts.some(k=>s.tracks[k].solo) || track.solo);
  }
  const xFor=step=>.035+step*.93/64;
  const stepFor=x=>clamp(Math.round((x-.035)*64/.93),0,63);
  const duration=s=>30/s.tempo;
  function pitch(key,degree,octave=0) {
    const tones=key.endsWith('minor')?[0,3,5,7,10]:[0,2,4,7,9];
    return keys[key]+tones[(degree%5+5)%5]+12*(Math.floor(degree/5)+octave);
  }
  // Each flower has a pentatonic voicing, from low open fifths to a bright added sixth.
  const chords=[[0,3,5,7],[-2,1,3,5],[-1,2,4,5],[0,2,3,6],[1,3,5,8]];
  const roots=[-1,-2,0,1,2];
  function tones(s,n) {
    const degree=Math.round(n.y*9);
    const play=(d,o)=>pitch(s.key,d,o);
    if(n.type==='flower') return chords[Math.round(n.y*4)].map(d=>play(d,-1));
    if(n.type==='train') return [play(roots[Math.round(n.y*4)],-2)];
    if(n.type==='firefly') return [play(degree,0)];
    if(n.type==='glass') return [play(degree,1)];
    return [play(Math.round(n.y*4),-1)];
  }
  function noteName(midi) {return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi%12]+(Math.floor(midi/12)-1);}
  function at(s,step) {
    const list=s.notes.filter(n=>n.step===step);
    const y=s.hills[Math.floor(step/2)];
    if(y!==null && (step%2===0 || y>.58)) list.push({type:'hill',step,y});
    return list;
  }
  // Phrase operations are bijections. No event is lost at the left or
  // right edge of the garden and mirroring twice restores the timing.
  function transform(s,type,action){
    const shift=action==='early'?-2:action==='late'?2:0;
    const time=i=>action==='reverse'?N-1-i:(i+shift+N)%N;
    const level=y=>action==='invert'?Math.round((1-y)*100000)/100000:y;
    if(type==='hill'){
      const ridge=Array(N/2);
      s.hills.forEach((v,i)=>{ridge[Math.floor(time(2*i)/2)]=v===null?null:level(v);});
      s.hills=ridge;
    }else{
      s.notes=s.notes.map(n=>n.type===type?{...n,step:time(n.step),y:level(n.y)}:n);
    }
  }
  return {N,keys,weathers,parts,titles,voices,presets,preset,blank,validate,clamp,audible,xFor,stepFor,duration,tones,noteName,at,transform};
})();
