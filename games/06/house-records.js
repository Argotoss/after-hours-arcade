'use strict';
// Household records only enter the desk index when the player recovers them.
// Like other found papers they can be renamed, annotated, saved or put in Trash.
const brassRecords={
 door:{
  id:'bellBook',app:'files',folder:'personal',date:'13 Sep · 20:16',
  title:'Inside the lower hook',by:'Nell · back of a rent envelope',
  body:`If Milo ever takes this hook down, give him his marble back. It’s in the screw hole behind the fish. I was nine and he was unbearable.

HOUSE BELLS · do not paint over contacts

K is a knock. B is a bell. Nobody checks names on this line. If you have to reach the laundry, ask either neighbour for the return. Read it backwards to go the other way.

I promised 4B we’d let it ring right up until he reached the door. The man at the bakery just wants to know if anybody’s had breakfast.

The brass strip underneath is a flood stop. If we ever need it, send somebody to both. One household can’t do the whole night.`,
  links:['flat','house','kit']
 },
 four:{
  id:'bellSeal',app:'files',folder:'work',date:'22 Oct · 11:40',
  title:'Mechanical trip receipt · 06',by:'Civic Acoustics · sealed duplicate',
  body:`22 OCT 2087      11:40:00
WASHHOUSE SIX    VOICE UPLINK
DISCONNECT       BY ORDER OF HABITATION
RETURN PATH      HOUSE BELLS ONLY

Adjacent domestic timers reverted to 60 seconds. Carbon copy deposited in service case 4B.

Certified by the mechanical counter at Relay 06. Retain the original edge for Witness.

[The corner has been folded over a scrap of blue wool. “He’ll need those extra seconds, please put them back.”]`,
  formal:true,proof:'cut',links:['relay','panel','house','signal']
 },
 bakery:{
  id:'bellBread',app:'files',folder:'personal',date:'21 Oct · 07:15',
  title:'The rider’s copy',by:'Cinder Mill · folded under the heel',
  body:`Charged to 4C     ½ brown
Returned          heel, egg on
Change            one egg, tomorrow

Nell, I can’t keep taking your breakfast. Yesterday I tried to give it to the old chap in 4B and he said he’d been doing the same thing. We stood on the landing for a long time dividing an egg with a bicycle key.

I’ll do the frying tomorrow. You leave your pan out.

[The bike at the bottom of the slip has a very small egg where the headlamp should be.]`,
  links:['bread','bakery','house']
 },
 wash:{
  id:'bellReturn',app:'wave',folder:'work',date:'22 Oct · 18:51',
  title:'Return from Washhouse Six',by:'Bell circuit · private contact pickup',
  duration:12,sound:'brass',proof:'life',
  body:`[22 October, 18:51. Washhouse Six. Two close taps on the receiver.]

[The linen hoist rings, high then low. The catch slips. Several people drag a bench across the floor.]

[Someone drums on the bench. A smaller hand tries it, misses the last beat and tries again.]

[Speech cut out by hand. At the desk end, a very quiet knock in reply.]`,
  links:['tone','last','house','signal']
 }
};
// Keep arrivals in the same order as the player's chosen replies.
const brassPosts={
 door:['kit','There really is an envelope. The lower hook wobbles. I think there’s something behind it. I’m here if someone needs to take a turn at the key.'],
 marble:['kit','Oh. My little sea. Put it somewhere safe, would you? If anything happens I’ll be at the tram hall.'],
 receipt:['ren','That slip in 4B was punched by a spring. The Office can change a time stamp. I’d like to see them unpunch a hole.'],
 flash:['iona','Two flashes. I see you, little kitchen. The pilot boat can carry one envelope from your door.'],
 watch:['kit','Got the rota. I can do nine to midnight. Could you tell Pip not to play the chimes every quarter like he did at New Year?']
};
function brassPost(key){
 const token='house:'+key;
 if(S.signal.ending||S.replies.includes(token))return;
 S.replies.push(token);refresh('messages');
}
function recoverBrassRecord(station){
 const item=brassRecords[station];
 if(!item||byId(item.id))return;
 S.notes.unshift({...item});
 if(station==='door')brassPost('door');
 if(station==='wash'){
  S.elapsed=Math.max(9*60,S.elapsed);paintClock();
 }
 refresh('files');
 if(item.app!=='files')refresh(item.app);
 refresh('messages');
 refresh('signal');
}
function brassRecordLink(station){
 const r=brassRecords[station];
 if(!r||!byId(r.id))return '';
 return fileLink(r.id,'hp-paper'+(seen(r.id)?'':' fresh'));
}
function brassCompare(id){
 if(S.signal.ending||S.signal.witness||!['bellReturn','bellSeal'].includes(id))return '';
 const match=id==='bellReturn'?'cut':'life';
 const other=S.seen.map(byId).filter(Boolean).find(r=>r.proof===match);
 if(!other)return '';
 return button('brass-compare',id,ico('trace',16)+'<span>Compare with '+esc(recordTitle(other))+'</span>','soft hp-pair');
}
actions['brass-compare']=id=>{
 const other=S.seen.map(byId).find(r=>r?.proof===(id==='bellReturn'?'cut':'life'));
 if(other&&seen(id))openApp('trace',{saved:false,pair:[id,other.id]});
};
