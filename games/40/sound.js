/* A tiny felt-key instrument, entirely synthesized on first interaction. */
window.musicBox=(()=>{
  let context=null,enabled=true;
  const tune={pick:[392],drop:[329.63],undo:[440,330],tick:[659],open:[392,523.25,659.26],flower:[698.46,880],trip:[293.66,220,146.83],walk:[261.63,392],arrive:[392,493.88,587.33,783.99],finish:[329.63,392,493.88,587.33,659.26,783.99,987.77,1174.66]};
  function unlock(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!enabled||!AC)return;
    try{context ||= new AC();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}
  }
  function note(hz,when,length,amplitude){
    const gain=context.createGain();
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(amplitude,when+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,when+length);
    gain.connect(context.destination);
    const osc=context.createOscillator();
    osc.type='sine';osc.frequency.setValueAtTime(hz,when);
    osc.frequency.exponentialRampToValueAtTime(hz*.994,when+length);
    osc.connect(gain);osc.start(when);osc.stop(when+length+.01);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
  function play(name){
    if(!enabled||!context||context.state!=='running')return;
    const light=['pick','tick','drop'].includes(name);
    tune[name].forEach((hz,i)=>{
      const start=context.currentTime+i*(name==='finish'?.125:.084);
      note(hz,start,light?.13:.61,light?.042:.069);
      note(hz*2.002,start,light?.055:.24,.017);
    });
  }
  return {unlock,play,set(value){enabled=value;if(enabled){unlock();play('pick')}}};
})();
