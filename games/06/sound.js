'use strict';
// All sound is synthesised on this desk. Speech is represented by the transcript.
let context,master,playing=null,audioTimer,liveSound=null;
const resumeAt={};
function engine(){
 if(!S.settings.sound||document.hidden)return null;
 try{
 if(!context){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return null;
 context=new Audio({latencyHint:'interactive'});
 master=context.createGain();master.gain.value=.45;master.connect(context.destination);
 }
 if(context.state==='suspended')context.resume().catch(()=>{});
 master.gain.value=.45;return context;
 }catch{return null}
}
function tone(hz,at,duration,amplitude,type='sine',out=master,endHz){
 const c=context,n=c.createOscillator(),gain=c.createGain(),t=c.currentTime+at;
 n.type=type;n.frequency.value=hz;
 if(endHz)n.frequency.exponentialRampToValueAtTime(endHz,t+duration);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amplitude,t+.009);
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 n.connect(gain);gain.connect(out);n.start(t);n.stop(t+duration+.01);
}
function hiss(when,duration,level,hz,out=master,q=.25){
 if(duration<.001)return;
 const c=context,rate=16000,b=c.createBuffer(1,Math.floor(rate*Math.min(duration,.82)),rate),data=b.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const src=c.createBufferSource(),pass=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime+when;
 src.buffer=b;src.loop=true;pass.type='bandpass';pass.frequency.value=hz;pass.Q.value=q;
 gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(level,t+Math.min(.01,duration*.15));gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
 src.connect(pass);pass.connect(gain);gain.connect(out);src.start(t);src.stop(t+duration+.01)
}
function soundCue(id){
 if(!engine())return;
 if(id==='clap'){
 for(let i=0;i<42;i++){
 const t=.05+i*.042+Math.random()*.04;
 hiss(t,.092+Math.random()*.09,.18+Math.random()*.15,720+Math.random()*1150,master,.8);
 }
 tone(2070,.84,.18,.04);tone(2430,.91,.2,.04);
 tone(620,2,.08,.23,'triangle');tone(405,2.035,.13,.24,'triangle');hiss(2.03,.1,.24,740)
 }else if(id==='tune')hiss(0,.09,.04,1300);
 else if(id==='click')tone(584,0,.13,.11);
 else if(id==='send'){tone(490,0,.2,.13);tone(735,.09,.3,.11)}
 else if(id==='found'){tone(659,0,.58,.14);tone(988,.11,.52,.11);tone(1318,.24,.8,.05)}
 else if(id==='end')[220,330,440,554,659].forEach((hz,i)=>tone(hz,i*.23,3.8,.12));
}
function muteAudio(){
 stopIdent();stopHouseChime();if(master)master.gain.value=0;
}
function stopAudio(){
 stopIdent();stopHouseChime();clearInterval(audioTimer);
 if(liveSound){liveSound.disconnect();liveSound=null}
 if(playing){resumeAt[playing.id]=playing.time;playing=null}
 syncPlayer();
}
function soundscape(r,offset){
 if(!engine())return;
 const bus=context.createGain();bus.connect(master);liveSound=bus;
 const t=(hz,at,len,gain,type='sine',end)=>{if(at>=offset)tone(hz,at-offset,len,gain,type,bus,end)};
 for(let j=0;j<r.duration-offset;j+=2.1)hiss(j,Math.min(4.1,r.duration-offset-j),.036,570,bus);
 for(let j=0;j<r.duration;j+=3.8)t(62,j,4,.065,'sine',59);
 if(r.sound==='bells'){
 const ring=at=>[740,554.36].forEach((h,i)=>{
  t(h,at+i*.67,3.8,.17);t(h*2.013,at+i*.67,1.3,.048);t(h*3.04,at+i*.67,.56,.035)
 });
 if(r.id==='tone'){t(184,.1,3,.18);for(let i=0;i<3;i++)t(560,3+i*.32,.63,.1);ring(8.7);t(551,16,2,.07,'sine',554)}else ring(.1);
 }else if(r.sound==='heron')for(const s of [.4,2.1,4,9.3,11.4]){t(760,s,.3,.09,'triangle',490);t(1130,s+.09,.23,.06,'sine',515)}
 else if(r.sound==='tape')for(let j=0;j<r.duration;j+=1.75)t(158,j,.28,.065,'sine',105);
 if(['ksFlowers','ksFly'].includes(r.id)){
 for(let j=0;j<16;j++){let at=.86+j*(j<4?.7:.39);if(at>=offset)hiss(at-offset,.15,.23,970,bus)}
 }
 if(r.sound==='room')for(let j=0;j<14;j++)t(540+620*Math.random(),.23+j*.06,.51,.034);
 if(r.sound==='brass'){
  const tap=(at,hz,vol)=>{t(hz,at,.13,vol,'triangle',hz*.52);t(hz*.56,at+.01,.23,vol*.65)};
  tap(.18,205,.27);tap(.52,203,.25);
  [740,554.36].forEach((hz,i)=>{t(hz,2.4+i*.67,2.5,.15);t(hz*2.013,2.4+i*.67,1.3,.048)});
  t(188,3.8,.52,.06,'triangle',249);
  for(let i=0;i<8;i++)t(94+i*4,4.14+i*.14,.25,.065,'triangle',88);
  [5.8,6.11,6.44,6.95].forEach(at=>tap(at,164,.16));
  [7.6,7.94,8.35,9.23,9.51,9.81,10.36].forEach(at=>tap(at,221,.105));
  tap(11.42,208,.09);
 }
 if(r.id==='count')for(let j=0;j<3;j++)t(120+j*82,10+j*.68,2,.04,'triangle')
}
function playTape(id,offset){
 stopMixer();
 if(playing?.id===id&&offset===undefined){stopAudio();return}
 stopAudio();
 const r=byId(id);if(!r?.duration)return;
 const from=clamp(offset??resumeAt[id]??0,0,r.duration);
 const start=performance.now()/1000-(from>=r.duration-.05?0:from);
 playing={id,time:from};
 soundscape(r,from>=r.duration-.05?0:from);
 syncPlayer();
 audioTimer=setInterval(()=>{
 if(!playing)return;
 playing.time=performance.now()/1000-start;
 if(playing.time>=r.duration){playing.time=0;stopAudio();return}
 syncPlayer();
 },120);
}
function syncPlayer(){
 const el=$('[data-player]');if(!el)return;
 const id=el.dataset.player,r=byId(id);if(!r)return;
 const on=playing?.id===id,t=on?playing.time:resumeAt[id]||0;
 const btn=$('.transport',el);
 if(btn&&btn.dataset.playing!==String(on)){
 btn.dataset.playing=String(on);btn.innerHTML=ico(on?'pause':'play',19);btn.setAttribute('aria-label',on?'Pause recording':'Play recording')
 }
 const range=$('input',el);range.value=t;
 $('.progress-time',el).textContent=fmt(t);
 el.style.setProperty('--pos',(t/r.duration*100)+'%');
 const chunks=$$('.transcript-line',el.parentElement);
 const current=chunks.filter(n=>Number(n.dataset.arg.split(':')[1])<=t).at(-1);
 chunks.forEach(n=>n.classList.toggle('spoken',on&&n===current));
}
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function player(r){
 return `<div class="player" data-player="${r.id}">
 ${button('play',r.id,ico('play',19),'play-round transport','aria-label="Play recording"')}
 <div class="scrub"><div class="clip-bars">${bars(120,r.id)}</div><input type="range" min="0" max="${r.duration}" step="0.1" value="0" aria-label="Seek recording" data-tape="${r.id}"></div>
 <small><span class="progress-time">0:00</span> / ${fmt(r.duration)}</small></div>`;
}
function transcript(r){
 const paras=r.body.split('\n\n'),len=r.body.length;
 let pos=0;
 return player(r)+'<div class="audio-label">Field sound &nbsp;·&nbsp; Speech transcribed</div><div class="transcript">'+paras.map((p,i)=>{
 const time=i?Math.floor(pos/len*r.duration):0;pos+=p.length+2;
 return button('seek',r.id+':'+time,`<small>${fmt(time)}</small><span>${esc(p)}</span>`,'transcript-line')
 }).join('')+'</div>';
}
document.addEventListener('change',e=>{
 const id=e.target.dataset.tape;if(id)playTape(id,Number(e.target.value));
});

// Short station identifiers. The captions supply the same information silently.
const stationSounds={
 884:'Four clear beeps, then the soft sweep of wind.',
 912:'A cello plays a scale. The F sharp comes out twice.',
 963:'Two falling bells. A drive belt slips against a wheel.',
 1018:'A low horn holds one note over an idling motor.',
 1047:'Three dry clicks cut the announcement short.'
};
let stationBus;
function stopIdent(){
 if(stationBus){stationBus.disconnect();stationBus=null}
}
function playIdent(freq){
 const msg=stationSounds[freq];if(!msg)return;
 const caption=$('.call-caption');if(caption)caption.textContent=msg;
 stopMixer();stopAudio();
 if(!engine())return;
 const bus=context.createGain();stationBus=bus;bus.connect(master);
 const note=(f,t,len,g=.12,wave='sine',end)=>tone(f,t,len,g,wave,bus,end);
 if(freq===963){
 [740,554.36].forEach((f,i)=>{note(f,.05+i*.67,3.8,.17);note(f*2.013,.05+i*.67,1.3,.048);note(f*3.04,.05+i*.67,.56,.035)});
 note(188,1.8,.52,.06,'triangle',249);hiss(1.81,.42,.045,1670,bus);
 }else if(freq===884){
 for(let i=0;i<4;i++)note(698,i*.33,.21);
 hiss(1.25,2.4,.11,460,bus);
 }else if(freq===912){
 [130.81,146.83,164.81,180,185,196,220,246.94,261.63].forEach((f,i)=>{
 note(f,i*.29,i===8?1.32:.76,.14,'triangle',f*1.005);
 note(f*2,i*.29,.44,.032);
 });
 }else if(freq===1018){
 for(let j=0;j<13;j++)note(67,j*.24,.34,.1,'sine',47);
 note(146.83,.24,2.94,.18,'triangle');note(220,.32,2.16,.11);
 hiss(0,3.4,.057,329,bus);
 }else for(let i=0;i<3;i++){hiss(.5*i,.13,.18,813,bus);note(489,.5*i,.1,.07,'triangle')}
}
