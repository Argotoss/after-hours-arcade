'use strict';
// A miniature three-song sequencer. Sound is entirely optional and starts on a click.
const tracks=[
 {title:'Glass Buoys',artist:'paper moons',beat:.255,bass:[45,41,48,43],tune:[76,0,72,76,79,0,76,0,72,0,69,72,76,0,0,0,79,76,0,72,74,0,76,0,71,0,67,0,69,0,71,74]},
 {title:'Bus Home',artist:'Lake Effects',beat:.216,bass:[50,45,47,43],tune:[78,0,76,0,74,76,0,81,0,76,0,73,71,0,73,0,74,0,73,0,71,0,66,69,71,0,0,0,69,0,67,0]},
 {title:'Still Light',artist:'Nettle',beat:.36,bass:[48,43,41,45],tune:[72,0,0,67,71,0,0,0,67,0,0,62,69,0,67,0,65,0,69,0,72,0,0,0,76,0,0,74,72,0,0,0]}
];
let context,master,musicBus,clipBus,playing=false,beat=0,nextWhen=0,musicTimer=0,clipTimer=0;
function audioReady(){
 if(document.hidden)return false;
 try{
  if(!context){context=new (window.AudioContext||window.webkitAudioContext)();master=context.createGain();master.connect(context.destination);changeVolume()}
  if(context.state==='suspended')context.resume().catch(()=>{});
  return true
 }catch{toast('Sound is unavailable. All clues have written captions.');return false}
}
function changeVolume(){if(master)master.gain.value=S.volume*.42}
function bus(){let n=context.createGain();n.connect(master);return n}
function note(out,midi,time,duration,amp=.2,type='sine',bend=0){
 const osc=context.createOscillator(),gain=context.createGain(),freq=440*2**((midi-69)/12);
 osc.type=type;osc.frequency.value=freq;if(bend)osc.frequency.exponentialRampToValueAtTime(freq*bend,time+duration);
 gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(amp,time+.012);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
 osc.connect(gain);gain.connect(out);osc.start(time);osc.stop(time+duration+.01)
}
function tick(){
 if(!playing||document.hidden)return;
 if(nextWhen<context.currentTime-.3)nextWhen=context.currentTime;
 const t=tracks[S.track];
 while(nextWhen<context.currentTime+.12){
   const b=beat%32,chord=t.bass[Math.floor(b/8)],time=nextWhen;
   if(t.tune[b]){
    note(musicBus,t.tune[b],time,t.beat*3,.22,'triangle');
    note(musicBus,t.tune[b],time+t.beat*1.5,t.beat*2.7,.065);
   }
   if(b%4===0)note(musicBus,chord,time,t.beat*6,.24);
   if(beat%2===0)note(musicBus,chord+[12,19,24,19][(b%8)/2],time,t.beat*3,.11);
   if(b%8===0)note(musicBus,54,time,.27,.12,'sine',.37);
   if(beat>31&&b%4===2)note(musicBus,93,time,.065,.044,'triangle',.55);
   nextWhen+=t.beat;beat=(beat+1)%128
 }
 updatePlayer()
}
function playMusic(){
 if(!audioReady())return;
 stopClip();playing=true;musicBus=bus();nextWhen=context.currentTime+.02;tick();musicTimer=setInterval(tick,92);updatePlayer()
}
function stopMusic(){clearInterval(musicTimer);playing=false;if(musicBus)musicBus.disconnect();musicBus=null;updatePlayer()}
function updatePlayer(){
 const el=$('#tune');
 if(el){
   el.querySelector('.trackname').textContent='0'+(S.track+1)+' · '+tracks[S.track].title;
   el.querySelector('.artist').textContent=tracks[S.track].artist;el.classList.toggle('playing',playing);
   const button=el.querySelector('[data-act=play]');button.textContent=playing?'Ⅱ':'▶';button.setAttribute('aria-label',playing?'Pause':'Play');
   el.querySelector('.progress i').style.width=(beat/128*100)+'%';
   el.querySelectorAll('.bars i').forEach((b,i)=>b.style.height=(playing?20+Math.abs(Math.sin(beat*.34+i**2*.15))*80:[34,70,44,86,57,65,29,79,35,48][i])+'%')
 }
 const a=$('#line');if(a){let b=$('#pauseAnywhere');if(playing&&!el&&!b)a.insertAdjacentHTML('beforeend',act('play','Ⅱ Pause music','','bevel'));if(playing&&!el){a.querySelector('button').id='pauseAnywhere'}else b?.remove()}
}
function stopClip(){clearTimeout(clipTimer);if(clipBus)clipBus.disconnect();clipBus=null;document.querySelectorAll('[data-playing]').forEach(x=>{x.textContent=x.dataset.playing;delete x.dataset.playing})}
function pauseAudio(){stopMusic();stopClip();if(context?.state==='running')context.suspend().catch(()=>{})}
function silence(){pauseAudio();beat=0;updatePlayer()}
function sample(id,el){
 if(el.dataset.playing){stopClip();return}
 if(!audioReady())return;stopMusic();stopClip();clipBus=bus();let t=context.currentTime+.02,duration=2.8;
 const effects={
  courtBells:()=>{
   // Twelve answering doorbells in each block. Each new roof joins a beat later.
   const pattern=[0,7,12,16,14,7,9,12,7,4,0,7];
   for(let block=0;block<5;block++){
    const root=[60,53,57,55,60][block];
    pattern.forEach((offset,i)=>note(clipBus,root+offset,t+block*.59+i*.18,.67,.085,i%3?'sine':'triangle'));
   }
   duration=5.1;
  },
  weather:()=>{for(let i=0;i<4;i++)note(clipBus,i===3?81:76,t+i*.48,.18,.33)},
  bell:()=>{for(let i=0;i<2;i++)for(let n of [67,79,86,90])note(clipBus,n,t+i*.82,1.9,n===67?.23:.07)},
  song:()=>[76,72,76,79,76,72,69,72].forEach((n,i)=>n&&note(clipBus,n,t+i*.29,.65,.25,'triangle')),
  light:()=>{for(let i of [0,.37,1.15]){note(clipBus,48,t+i,i>1?1.12:.35,.34,'triangle',.96);note(clipBus,55,t+i,i>1?.95:.33,.15)}},
  knock:()=>{for(const off of [0,.28]){note(clipBus,91,t+off,.56,.14);note(clipBus,103,t+off,.34,.06)}for(const off of [1.32,1.66])note(clipBus,84,t+off,.6,.1)},
  hinge:()=>{note(clipBus,54,t,.96,.16,'triangle',1.72);note(clipBus,71,t+.14,.77,.07,'sine',1.24);note(clipBus,47,t+1.33,.4,.36,'triangle',.48)},
  wave:()=>{for(let i=0;i<35;i++)note(clipBus,49+i%10,t+i*.051,.82,.027,'sine',.74);note(clipBus,84,t+1.2,.38,.1)},
  doors:()=>{
   // Eleven door tones close down the street. Their echoes return in reverse.
   const doors=[72,69,67,65,64,62,60,55,53,52,48];
   doors.forEach((pitch,i)=>{
    const at=i*.26;
    note(clipBus,pitch,t+at,.22,.15,'triangle',.79);
    note(clipBus,pitch-12,t+at+.06,.21,.095,'sine',.72);
    note(clipBus,pitch+12,t+3.06+(10-i)*.26,.78,.135);
    note(clipBus,pitch+19,t+3.12+(10-i)*.26,.57,.047,'triangle');
   });
   duration=6.6;
  },
  cat:()=>{note(clipBus,73,t,.45,.2,'triangle',1.33);note(clipBus,77,t+.25,.55,.18,'triangle',.66);duration=1}
 };
 effects[id]?.();el.dataset.playing=el.textContent;el.textContent='■ Stop';clipTimer=setTimeout(stopClip,duration*1000)
}
Object.assign(actions,{
 play:()=>playing?stopMusic():playMusic(),
 track:v=>{stopMusic();beat=0;S.track=(S.track+Number(v)+tracks.length)%tracks.length;persist();playMusic();updatePlayer()},
 sample
});
