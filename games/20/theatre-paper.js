'use strict';
// The ticket starts as a folded scrap in the movement and opens out into
// a passenger's keepsake. Its punches match the ones cut during the day.
window.StarlingPaper=(()=>{
  const ink='#1d4950',red='#974126';
  const pen=(d,w=1.5,color=ink)=>P(d,'none',color,w,'stroke-linecap="round" stroke-linejoin="round"');
  const text=(x,y,n,t,c=ink,letter=1)=>T(x,y,n,t,c,'font-weight="bold" letter-spacing="'+letter+'"');
  const rail=many(2,k=>G(0,13+k*134,
    R(12,0,500,4,0,ink)+P('M13 8H511','none',ink,1.3)+many(48,i=>P('M'+(15+i*10.4)+' 3l3 -4l3 4','#f5d992'))));
  const packet='M6 4H518V62C493 62 493 98 518 98V158H6V98C31 98 31 62 6 62Z';
  const hull=P('M-54-4L55-8L42 7H-40Z',ink)+
    pen('M-48-1L44-4',1.2,'#ffecab')+R(-37,-24,67,18,1,'none',ink,2)+
    pen('M-40-24H33M5-7V-34H28V-8M2-35H31M-23-24L-27-39H-18L-14-24M16-35V-49M-48-2V-14Q-3-19 16-46Q29-25 46-19V-7')+
    many(5,i=>R(-33+i*7,-20,4,7,0,ink))+many(2,i=>R(9+i*9,-30,6,9,0,ink))+
    P('M16-49L-2-48L2-44L-2-39L16-41Z',red)+
    pen('M-47 15Q-40 9-33 15T-19 15T-5 15T9 15T23 15T37 15T51 15M-31 23H-4M7 23H36');
  const brand=G(86,83,C(0,0,47,'none',ink,1.4)+C(0,0,44,'none',ink,.9)+
    G(0,9,'<g transform="scale(.68)">'+hull+'</g>')+star(-18,-18,.64,red)+star(23,-15,.49,red)+
    pen('M-9 33H10',2.2,red),-6);
  function sketch(){
    const casing='M23 58V16H33L40 10H54Q70-1 86 10H100L107 16H117V58Z';
    const edge=pen(casing,1.85)+pen('M27 20H113V51H27ZM24 54H116M32 58V62H42V58M98 58V62H108V58M31 22V47M109 22V47',1.2);
    const scene=G(68,40,'<g transform="scale(.33)">'+hull+'</g>')+
      pen('M91 46L94 31H98L101 46M92 31V27L96 23L100 27V31ZM83 45Q96 44 106 47M37 33Q41 29 44 35Q46 30 51 30',1.35)+
      C(43,41,2,'none',ink)+star(61,26,.38,red)+star(82,30,.24,red);
    const key=pen('M64 54Q53 47 53 53Q53 60 64 54M64 54Q75 47 75 54Q75 61 64 54',1.7,red);
    return '<svg viewBox="0 0 140 70" aria-hidden="true">'+G(0,0,edge+scene+key,-1)+
      pen('M13 21l-5-4m6-4l-1-6m109 11l5-8m-3 13l8-2M11 65Q67 60 125 64',1.4)+'</svg>';
  }
  function ticket(s){
    const cuts=(s.pass?.marks||TicketMarks.snapshot(s.memories)).map((mark,j)=>TicketMarks.impression(j,mark)).join('');
    const stencil=s.aboard?'ABOARD':'ONE SEAT';
    const pass=P(packet,s.lens?'#bfdbb5':'#f6d88c',ink,3)+rail+brand+
      R(144,31,241,99,3,'none',ink,1.1)+
      text(264,56,17,'LANTERN FERRY',ink,2.1)+pen('M159 65H370M159 103H370',.85)+
      text(264,92,23,'THE REPAIRER',ink,1)+
      text(264,122,13,'RESERVED   ·   BY THE WHEEL',ink,.62)+
      P('M400 5V157','none',red,1.5,'stroke-dasharray="4 4"')+
      text(453,49,12,'Nº  044',red,1.2)+
      G(453,79,R(-45,-15,90,30,3,'none',red,2.3)+text(0,5,14,stencil,red,.7),-9)+
      text(453,119,12,s.drive?'EXPRESS':'LOCAL',ink,1.2)+
      P(packet,'url(#patina)')+
      pen('M140 5L143 55L140 92L144 157M403 26L402 64L404 95L403 157',2,'#fffada77');
    return '<div class="starling-ticket"><svg viewBox="0 0 524 163" role="img" aria-label="Lantern ferry. One seat by the wheel reserved for the repairer.">'+pass+'</svg>'+
      (cuts?'<div class="ferry-cuts" aria-label="Saved ticket punches">'+cuts+'</div>':'')+'</div>';
  }
  function note(s){
    const lens=s.lens?'The green pane casts a square of sea light across your apron.':'The amber glass leaves a butter-yellow square on your apron.';
    const pace=s.drive?'The boat is already nosing round the bend.':'The boat waits an extra moment at the landing, just long enough for Pop.';
    const text=s.aboard?'The little room above the pier is empty now. Someone has left your lamp on. '+pace:
      s.discoveries===7?'Behind the lining of the envelope, a second ticket. There’s a hole where the fare should be. '+lens:
      'There’s something stiff beneath the paper lining. Three little glints on the stage match three pinholes in the envelope.';
    const letter='<p class="memory">You always mend things for people who go on the boat. Then you stay here and miss it.</p>'+
      '<p class="memory">I made the green apron out of my old school bag. That’s you in the window. We brought the boat to you this time.</p>'+
      '<p class="memory signed">— Minnow</p>';
    return letter+(s.discoveries===7?ticket(s):'')+'<p class="postscript">'+text+'</p>';
  }
  function detail(s,i){
    if(i===0)return s.aboard?'An empty stool. The lamp is still lit in case you come back late.':
      s.marks[0]===0?'The clock is hanging from a little brass chain. Your compass mark has found its way into the sky.':
      s.memories&1?'The clock reads ten past ten. One minute beyond the time Pop brought it in.':
      'Your own green mat. Even the nick from the day the screwdriver slipped is there.';
    if(i===1)return s.aboard?'Beside the skipper, one tiny hand waves back in a scrap of green.':
      s.marks[1]===0?'A pair of gulls have come loose from the edges of your ticket. They lift at the sound of the horn.':
      s.memories&2?'A piano chord drifts across the landing. The boat answers on cue. One chair is empty.':
      'There’s an empty chair beside the skipper. A bit of green thread is tied to its back.';
    if(s.marks[2]===0)return 'A tiny moon where your punch bit through the yellow paper. Light shines through the swallow’s wing.';
    if(s.marks[2]===1)return 'Another paper swallow darts along behind the first. One for each of you.';
    return s.memories&4?'Two little stars on the swallow’s wings. The paper is the same yellow as the ticket in the music box.':
      'The paper swallow circles a crease in the sky. A ticket has been folded into the scenery.';
  }
  function slip(s){
    const ring=(x,angle)=>G(x,46,C(0,0,29,'none',ink,1.7)+C(0,0,25,'none',ink,.9)+
      many(12,i=>G(0,0,pen('M0-22V-24',1.6),i*30))+
      G(0,0,P('M-6 10L0-21L6 10L0 6Z',red)+C(0,0,3,'#f8e6ae',ink,1.4),angle)+
      pen('M-4-34L0-39L4-34',1.9));
    const key=s.drive===null?'A wheel cut from brass pulls its neighbor back. The steel one carries it along.':
      s.drive?'With blue steel, a neighbor goes the same way.':'With brass, a neighbor goes the other way.';
    const dials=ring(76,0)+ring(170,0)+ring(264,0)+
      pen('M109 45H135L129 40M135 45L129 50M203 45H229L223 40M229 45L223 50',2.1,red)+
      text(76,92,15,'I')+text(170,92,15,'II')+text(264,92,15,'III');
    return '<svg class="fold-diagram" viewBox="0 0 340 100" role="img" aria-label="Three cam pointers aligned, all pointing up from left to right.">'+dials+'</svg>'+
      '<p class="memory">Set the one by the lighthouse first. All three noses due north.</p><p>'+key+'</p>'+
      '<p class="postscript">Along the crease, in small capitals, “Don’t open the envelope until the boat can move.”</p>';
  }
  return {ticket,note,detail,slip,sketch};
})();
