/* A charge sheet is built only from the sealed take. Each statement is tied to
   the same frozen frame, event and actor the player can inspect in the viewer. */
(() => {
  'use strict';
  const names=['Otis Bell','Vivian March','Nell Reed'];
  const roles=['Night porter','Gallery director','Film technician'];
  const stamp=t=>'00:00:'+String(t).padStart(2,'0');
  function prepare(frames) {
    const end=frames[frames.length-1], lift=frames[end.lift], lead=end.crew.length-1;
    const event=(f,k,id)=>f.events.some(e=>e.kind===k&&(id===undefined||e.id===id));
    const find=k=>frames.find(f=>event(f,k,lead));
    const seen=event(lift,'seen',lead);
    const camera=event(lift,'film',lead);
    const east=frames.find(f=>f.crew[lead].x>5);
    const through=east&&!event(east,'portrait',lead)&&frames.slice(0,east.t).reverse().find(f=>event(f,'cross',lead));
    const mirror=east&&event(east,'portrait',lead)&&east;
    const held=through&&frames[through.t-1];
    const claims=[];
    const add=(id,w,title,t,line,press,answer,note,reply,hint,truth=false)=>{
      claims.push({id,w,title,t,line,press,answer,note,reply,hint,truth});
    };
    // The porter blends a glimpse at another time with an invented one.
    add('watch',0,'The sighting',lift.t,
      seen?'“When the bird left its perch I was looking the other way. I saw no one near it.”':
        '“I saw the thief lift it. Clear as day. Two black gloves under the glass.”',
      '“I mean the very second the bird came off the perch. I remember the click.”',
      'eyes',seen?'The porter was watching the plinth during the lift.':'The plinth was outside the porter’s sight line.',
      seen?'“All right. I let the coat go by. I thought it was the director collecting her property.”':
        '“The click carried. I suppose I made up the gloves after I saw the photographs.”',
      'Freeze the lift. The amber squares show exactly where the porter could see.');
    const passage=through||mirror;
    if(through) {
      add('entry',0,'The gate',through.t,
        held.seal?'“A second thief had to stand on that brass plate while the first one crossed.”':
          '“Just one coat in the gallery. The gate must have been wedged with a weight.”',
        '“The iris records the load just as you step through it. The reading never lies.”',
        'floor',held.seal?'A brass weight opened the gate.':'A recorded thief opened the gate from the west wing.',
        held.seal?'“A brass slug. I counted a coat that wasn’t there.”':'“Two of you at once. I gave the magistrate only one description.”',
        'At the first crossing, check the iris log for the load that opened it.');
    } else if(passage) {
      add('entry',0,'The crossing',passage.t,
        '“That iron gate is the only way through. Whoever took the Canary came under the arch.”',
        '“Those landscapes? Two different oils. Neither canvas has a door.”',
        'floor','The thief passed through the twin portraits.',
        '“I remember the frames swinging now. I was told the draught did that.”',
        'Find the first crossing and look for the destination in the floor log.');
    }
    const bell=frames.find(f=>event(f,'bell'));
    if(bell) add('call',0,'Room service',bell.t,
      '“The little brass bell sounded. I had to go and answer it, even with thieves on the floor.”',
      '“Six seconds on the electric call board. It leaves a mark beside my rounds.”',
      'eyes','The bell diverted the porter from his usual rounds.',
      '“By the time I reached the desk there was nobody to serve.”',
      'Look for the bell on the porter’s patrol record. A truthful detail is worth confirming.',true);
    add('mass',1,'Under the dome',lift.t,
      end.swap?'“The scale dropped straight to zero. I checked the empty perch myself.”':
        '“The bird never left its stand. The needle stayed at six hundred and twenty grams.”',
      '“That wire registers whatever you put on it. It cannot tell glass from brass.”',
      'scale',end.swap?'A brass seal kept the load at 620 g.':'The plinth dropped from 620 g to zero.',
      end.swap?'“That wretched little seal. The night manager showed it to me at breakfast.”':
        '“Then it really was gone. I hadn’t the nerve to look.”',
      'Compare the plinth reading before and after the lift.');
    if(end.finish==='v') {
      add('exit',1,'The getaway',end.t,
        '“The staff scale counted six hundred and twenty extra grams when the thief stepped out.”',
        '“We weigh staff on the way in and out. The machine subtracts the weight of their equipment.”',
        'floor','The thief signed out without the bird. The parcel tube was empty.',
        '“No difference? I looked at the date on that slip. I should have looked at the figures.”',
        'Read the final staff door receipt in the floor log.');
      add('ceramic',1,'The urn',end.stashAt,
        '“The blue urn was empty all evening. It has been sealed for twenty years.”',
        '“There is a second set of scales underneath it. Earthquake precautions.”',
        'scale','The blue urn gained exactly the weight of the missing model.',
        '“Find a ladder. And tell the insurance man to wait downstairs.”',
        'Check the object file when the bird disappeared into the urn.');
    } else add('exit',1,'The getaway',end.t,
      end.finish==='d'?'“That bird went out through the staff door inside a coat.”':
        '“It went down the parcel tube. Not a soul walked it out.”',
      '“Both exits stamp a receipt. I threw it away with the morning post.”',
      'floor',end.finish==='d'?'The parcel chute recorded the Canary.':'The carrier left on foot through the staff door.',
      end.finish==='d'?'“A receipt in the street box? Of course. The tube makes two.”':
        '“Someone did sign out. I was hoping to keep the staff out of it.”',
      'Check the last frame for a door stamp or a dispatch receipt.');
    if(end.ledger) add('deed',1,'Who owns it?',find('deed').t,
      '“I bought the Canary for the museum. It has never been on loan.”',
      '“Read the flyleaf, if you must. The last line has been scratched out.”',
      'scale','The loan expired at midnight. The makers’ guild authorized collection.',
      '“They would have sold it to pay the glassworkers. I thought I could keep it one more season.”',
      'At the moment you copied the register, read the ownership entry in the object file.');
    add('image',2,'The negative',lift.t,
      camera?'“The camera was running when the bird was lifted. The negative shows a coat.”':
        '“The spool was stuck when the bird was lifted. There is no fresh picture of the thief.”',
      camera?'“I never said it showed a face. Just the back of a coat.”':
        '“The timecode runs on a separate motor. Check the exposure number.”',
      'film',camera?'A fresh photograph shows a coat, with no face visible.':'The lens repeated an old exposure during the lift.',
      camera?'“You see it too, then. That’s as much as my camera can swear to.”':
        '“Yes. The projector advanced but the film stayed perfectly still.”',
      'What did the camera record on the second the Canary moved?',true);
    const other=lift.crew.find(p=>p.id!==lead&&p.x<5);
    if(other) add('double',2,'Two coats',lift.t,
      '“We only ever had one intruder. The entire west wing was empty when the Canary moved.”',
      '“The porter calls those blue shapes reflections. The floor contacts would settle it.”',
      'floor','At the lift, coat '+(other.id+1)+' was at '+square(other)+' while coat '+(lead+1)+' stood at the plinth.',
      '“Two sets of feet. Then a glimpse of a coat proves very little about the person inside.”',
      'Check the floor log at the lift. Find two sets of feet in separate rooms at the same second.');
    const loop=frames.find(f=>event(f,'loop'));
    if(loop) add('splice',2,'The splice',loop.t,
      '“No one touched my console. Every exposure was fresh all night.”',
      '“The spool motor ran even if the lens was covered. Why ask about the switch?”',
      'film','The console held a single negative in the gate for nine seconds.',
      '“I left an old trick wired in for rehearsals. Somebody found it.”',
      'Look at the exposure counter when the console was used.');
    add('original',2,'The original',0,
      '“The bird under glass at midnight was the original. I fitted those springs myself.”',
      '“The maker’s drawing gives the weight. One thousand eight hundred and forty grams, with the base.”',
      'scale','The original weighs 1,840 g. The bird on display weighed only 620 g before anyone arrived.',
      '“I made the lighter one. The director wanted the original insured right up to closing time.”',
      'Wind back to the untouched plinth at midnight. Compare the weight with the maker’s drawing.');
    return {claims,lead};
  }
  const sources={eyes:'Patrol',floor:'Floor log',scale:'Object file',film:'Camera'};
  const square=p=>String.fromCharCode(65+p.x)+(p.y+1);
  function proof(f,source) {
    const id=f.crew.length-1, me=f.crew[id];
    const event=kind=>f.events.find(e=>e.kind===kind&&e.id===id);
    switch(source) {
      case 'eyes': {
        const facing=f.guard.dx===1?'east':f.guard.dx===-1?'west':f.guard.dy===1?'south':'north';
        const seen=f.eyes.some(p=>window.TrialWorld.same(p,me));
        return 'Porter at '+square(f.guard)+', facing '+facing+'. Coat '+(id+1)+' at '+square(me)+
          (seen?' is in his sight line.':' is outside his sight line.')+
          (f.t<f.bell?' The service bell is ringing.':'');
      }
      case 'floor': {
        if(event('leave')&&f.finish==='v') return 'Staff scales • Change in cargo 0 g. No dispatch in the parcel tube.';
        if(event('leave')) return f.finish==='d'?'Dispatch 09 • One glass bird down the street chute.':'West door • A coat left on foot carrying the bird.';
        if(event('portrait')) return 'Paint residue • Coat '+(id+1)+' crossed through the '+(event('portrait').detail==='m'?'Dawn':'Dusk')+' canvas to '+square(me)+'.';
        if(event('cross')) return 'Arch passage • The iris opened under '+(event('cross').detail==='weight'?'a brass weight.':'the feet of a recorded thief.');
        if(event('trip')) return 'Beam interrupted by coat '+(id+1)+' at the arch.';
        if(f.crew.length>1) return 'Floor contacts • '+f.crew.map(p=>'Coat '+(p.id+1)+' at '+square(p)).join(', ')+'. Iris '+(f.gate?'open.':'closed.');
        return 'Coat '+(id+1)+' at '+square(me)+'. Iris '+(f.gate?'open, held by '+(f.seal?'brass':'a coat'):'closed')+'. No exit stamp.';
      }
      case 'scale':
        return (f.lift===null?'A glass bird on the perch. Load 620 g.':f.swap?'A brass seal on the perch. Load 620 g.':'Empty perch. Load 0 g.')+
          (f.stashAt!==null?' Urn sensor +620 g at '+stamp(f.stashAt)+'.':'')+
          (f.ledger?' Loan expired at midnight. The makers’ guild authorized recovery of its model.':'');
      case 'film':
        if(f.freeze>f.t) return 'Loop • Exposure '+f.negative+' is repeating. No new picture.';
        return 'Fresh exposure '+f.t+' • '+(event('film')?'A coat is visible under the camera. Face obscured.':'No picture of coat '+(id+1)+'.');
    }
  }
  function verdict(record,frame,closing) {
    const knows=k=>record.solved.includes(k);
    const n=record.solved.length, exact=closing.exit===frame.finish&&closing.bird==='copy';
    const trust=record.trust;
    if(closing.plea==='doubt'&&exact&&knows('ceramic')&&knows('exit')&&trust>=2)
      return ['urn','Still on display','A bailiff reaches into the Hollow Queen. The little glass bird begins to sing. The judge dismisses the removal charge and the museum advertises an entirely new exhibit.'];
    if(closing.plea==='return'&&knows('deed')&&knows('original')&&exact&&trust>=2)
      return ['guild','Restitution','The clerk turns the page. At midnight the guild acquired the right to collect its model. The glassworkers leave with the bird. You leave with a receipt.'];
    if(closing.plea==='expose'&&exact&&knows('original')&&knows('mass')&&knows('image')&&knows('exit')&&trust>=3)
      return ['fraud','The director indicted','A 620 g model was insured as a 1,840 g automaton. The court dismisses the theft charge. By lunch the director is explaining her premiums to a second jury.'];
    if(closing.plea==='doubt'&&exact&&knows('entry')&&knows('watch')&&knows('image')&&trust>=2&&frame.heat===0)
      return ['ghost','No one in the frame','Not one live exposure, not one sighting, not one tripped beam. The police file now lists the accused as a defect in the building.'];
    if(closing.plea==='doubt'&&exact&&knows('double')&&knows('watch')&&knows('image')&&trust>=2)
      return ['echo','An impossible alibi','The film cannot distinguish one coat from its recordings. The foreperson passes back a note. “Which of them would we convict?”'];
    if(exact&&knows('original')&&n>=3&&trust>=2)
      return ['clear','Not guilty','The indictment names the celebrated original. You proved the bird on the stand was a copy. The museum gets its little singer back and the charge falls apart.'];
    if((n>=2&&trust>0)||(exact&&knows('original')))
      return ['split','Hung jury','Half the jurors believe your reconstruction. The others want better proof of exactly what left the museum. The judge allows another hearing.'];
    return ['guilty','Guilty','The gallery’s account carried the room. You have one last roll of film and leave to appeal. Find the difference between the bird you took and the one on the charge sheet.'];
  }
  window.TrialCourt={prepare,proof,verdict,sources,names,roles,stamp,square};
})();
