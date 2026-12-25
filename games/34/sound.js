/* Short, locally synthesized notes. Nothing plays before the first gesture. */
(() => {
'use strict';
let ac,out,muted=false;
function unlock(){
 if(muted)return;
 try{
  if(!ac){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   ac=new Audio();out=ac.createGain();out.gain.value=.46;out.connect(ac.destination);
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{ac=null}
}
function tone(hz,final,duration,vol=.14,delay=0,wave='sine'){
 if(!ac||muted)return;
 const time=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(hz,time);
 osc.frequency.exponentialRampToValueAtTime(final,time+duration);
 gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(vol,time+.01);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
 osc.connect(gain);gain.connect(out);osc.start(time);osc.stop(time+duration+.01);
}
function play(name){
 switch(name){
 case 'aim':tone(288,410,.13,.1);break;
 case 'target':tone(659,659,.16,.09);break;
 case 'launch':tone(260,960,.34,.19,0,'triangle');tone(190,56,.14,.12);break;
 case 'lift':tone(480,725,.29,.068);tone(720,1260,.27,.055,.06);break;
 case 'miss':tone(355,202,.24,.14);tone(233,148,.33,.13,.095);break;
 case 'land':case 'perfect':case 'win':
  tone(152,63,.18,.28);
  (name==='win'?[523,659,784,1047,1319,1568,2093]:name==='perfect'?[659,880,1109,1319]:[523,784,1047])
  .forEach((f,i)=>{tone(f,f,.34,.17,i*.081);tone(f*2,f*2,.22,.036,i*.081)});
 }
}
function toggle(){
 muted=!muted;
 if(out)out.gain.value=muted?0:.46;
 if(!muted){unlock();play('target')}
 return muted;
}
window.PostSound={unlock,play,toggle};
})();
