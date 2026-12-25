/* Ink miniatures for the family register. Each object carries its own inlay,
   maker's marks and seams. All paint is local, with no SVG fragment references. */
(function (root) {
  "use strict";

  const ink='#392920', gilt='#e7ae4c', sun='#fff2b6', brass='#8e542c', ivory='#f6e5bb';
  // Recess, shade, body, light, reflection, weathering.
  const surfaces={
    bronze:['#513425','#89502d','#c9823b','#ecaf55','#ffdf8a','#42796a'],
    wood:  ['#492621','#74371f','#aa572c','#d88a48','#ffc575','#7c4c32'],
    clay:  ['#602e27','#963f2a','#d26a40','#e9935c','#ffca87','#99674e'],
    silver:['#303946','#526273','#92a3a9','#d6dbcd','#fffbee','#596364'],
    iron:  ['#222836','#39404c','#5d6e7c','#95a6a8','#dbe4dc','#a45630'],
    glass: ['#153c42','#206365','#419995','#73caba','#d3fff2','#497779']
  };
  const badges=[
    'M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z',
    'M-7 3L-4-4L-1 0L2-6L7 3H3L2-1L0 3Z',
    'M0-7L3-4L1-2L6-3L4 1L1 2L1 6H-1V2L-4 1L-6-3L-1-2L-3-4Z',
    'M-5-5Q-1-1 5-6Q8 1 1 6L1 2Q-4 4-6-2L-2-1Z',
    'M-7 0Q0-8 7 0Q0 8-7 0ZM-2.5 0A2.5 2.5 0 1 0 2.5 0A2.5 2.5 0 1 0-2.5 0',
    'M-7-4L-3-1L0-6L3-1L7-4L5 3H-5ZM-4 4H4V6H-4Z',
    'M0-7L6 0L0 7L-6 0ZM0-3L-2.5 0L0 3L2.5 0Z',
    'M-6 4Q-4-3 0-6Q4-3 6 4L1 1L0 7L-1 1Z'
  ];
  const signs={
    birth:'M0-4V4M-4 0H4M-2.8-2.8L2.8 2.8M-2.8 2.8L2.8-2.8',
    succession:'M-4-2L-2 0L0-3L2 0L4-2L3 2H-3ZM-2 4H2',
    war:'M-3-4L3 3M3-4L-3 3M-4 1L-1 4M1 4L4 1',
    exile:'M-4 3L-1-3L1 3M0-1H5L3-3M5-1L3 1',
    return:'M-4 0L0-4L4 0M-3 0V3H3V0M0 3V1',
    famine:'M-3 4L0 1L-1-1L3-4M-2-3L-1-1M2 2L4 1',
    cube:'M0-4L4-2V2L0 4L-4 2V-2ZM-4-2L0 0L4-2M0 0V4',
    trade:'M-4-1.6H4L2-3.6M4 1.6H-4L-2 3.6',
    peace:'M-4 4Q2 1 3-4M-1 2Q-4 2-4-1Q-1-1-1 2M1 0Q3-2 4 0Q3 2 1 0',
    invention:'M-1 2C-6-3 0-6 2-3Q4-1 1 2ZM-1 4H1',
    oath:'M0 0C-5-7-6 6 0 0C6-6 5 7 0 0ZM0 0V4',
    gift:'M-3-1H3V3H-3ZM0 3V-1Q-4-2-2-4L0-1Q4-2 2-4Z'
  };
  const stones={
    birth:'#22645a',succession:'#27456a',war:'#a52d25',exile:'#8d462b',
    return:'#315e78',famine:'#51302a',cube:'#56318b',trade:'#146464',
    peace:'#48692f',invention:'#98531e',oath:'#433464',gift:'#923f54'
  };
  const own=(table,key)=>Object.prototype.hasOwnProperty.call(table,key);
  const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'};
  const escape=value=>String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>entities[c]);
  function hash(key) {
    let n=2166136261;
    for(let i=0;i<key.length;i++) n=Math.imul(n^key.charCodeAt(i),16777619);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    return (n^(n>>>15))>>>0;
  }
  function mix(a,b,t) {
    const x=parseInt(a.slice(1),16), y=parseInt(b.slice(1),16);
    let color='#';
    for(const shift of [16,8,0]) {
      const l=(x>>shift)&255, r=(y>>shift)&255;
      color+=Math.round(l+(r-l)*t).toString(16).padStart(2,'0');
    }
    return color;
  }

  const fill=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'"'+(opacity===1?'':' opacity="'+opacity+'"')+'/>';
  const line=(d,c=ink,w=1.5)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  const cut=(d,c,w=2.6,edge=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const oval=(x,y,rx,ry,c,edge,w=1.5)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"'+
    (edge?' stroke="'+edge+'" stroke-width="'+w+'"':'')+'/>';
  const dot=(x,y,r,c,edge,w)=>oval(x,y,r,r,c,edge,w);
  const group=(t,art)=>'<g transform="'+t+'">'+art+'</g>';
  const at=(x,y,s,art)=>group('translate('+x+' '+y+') scale('+s+')',art);
  const turn=(angle,x,y,art)=>group('rotate('+angle+' '+x+' '+y+')',art);
  // Flat pieces cast their outline as well as a soft shadow at the foot.
  const cast=(transform,art)=>'<g opacity=".13" transform="'+transform+'">'+art+'</g>';
  function shadow(x,y,r) {
    return '<g opacity=".17">'+oval(x+2,y,r,5,'#805333')+
      oval(x-2,y-1,r*.72,3.8,'#492511')+
      line('M'+(x-r-2)+' '+(y+3)+'h9m2 0h4M'+(x+r-4)+' '+y+'h8',ink,1)+'</g>';
  }

  // A family keeps its sigil. Its setting follows the craft of each object.
  const mounts={
    seal:'M-5-10H5L11-4V4L5 10H-5L-11 4V-4Z',
    spindle:'M0-12L12 0L0 12L-12 0Z',
    tablet:'M-11-8L0-10L11-8L10 6L0 11L-10 6Z',
    bell:'M0-12Q4-8 9-7L10 2Q9 8 0 11Q-9 8-10 2L-9-7Q-4-8 0-12Z',
    lamp:'M-12 0Q0-19 12 0Q0 19-12 0Z'
  };
  function badge(a,x,y,r) {
    const mount=mounts[a.kind];
    const bezel=mount
      ? cut(mount,gilt,1.7)+group('scale(.8)',cut(mount,a.dye,1.4,brass))+
        group('translate(0 -.65) scale(.9)',line(mount,sun,.72))
      : dot(0,0,10,gilt,ink,1.9)+dot(0,0,8.2,a.dye,brass,1.2)+
        line('M-8-4Q-6-9 0-9',sun,1.6)+line('M5 7Q8 6 9 2',brass,1.2);
    const symbol=badges[a.family%badges.length];
    return at(x,y,r/10,bezel+(a.detail?group('translate(.4 .9)',fill(symbol,a.enamel)):'')+fill(symbol,sun));
  }
  function rivet(x,y,r=2.3) {
    return dot(x,y,r,gilt,ink,1.1)+dot(x-r*.28,y-r*.35,r*.45,sun);
  }

  // Two pen passes across a small patch of exposed material. These marks
  // follow the local curvature of a rim, handle or foot, even on a tilted piece.
  const finishes={
    bronze:['M-6 1L-3-2M-3 2L0-1M1 2L4-1M4 2L6 0','M-6-2L-5-3M1 0L3-2'],
    wood:  ['M-7 1Q-3-3 0-1T7-1M-5 3Q-3 1 1 2T6 2','M-7-1Q-2-5 2-2L6-3M-2 1H0'],
    clay:  ['M-7-1Q-2 2 6 0M-5 1L-4 2M0 3H2','M-6-3Q-2-1 3-2M5 2H7'],
    silver:['M-7 2L-4 0M1 2L4 0M4 2L7 0','M-6 0L-2-3M-2 1L3-3M1 1L5-2'],
    iron:  ['M-6 0L-4-1M-4 2L-2 1M-1-2H1M3 2L5 1M5-1H6','M-6 2H-5M-2 0L0-1M2 0L5-2'],
    glass: ['M-6 3L-2 2L3-3M3 2L7-2','M-6 1L-2-3M-3 1L1-3M3 0L6-3']
  };
  function finish(a,spots) {
    if(!a.detail && a.condition>=80) return '';
    const [groove,sheen]=finishes[a.material];
    let art='';
    for(let i=0;i<spots.length;i++) {
      const [x,y,angle,s]=spots[(i+(a.serial>>>16))%spots.length];
      let strokes=a.detail?line(groove,a.shade,.9)+line(sheen,a.flash,1.22):'';
      if(a.condition<80-i*24) {
        const damage=a.condition<45-i*10;
        const patch='M-8 0L-5-3L-2-2L1-4L3-2L7-1L5 3L2 2L-2 4L-4 2L-7 3Z';
        strokes+=fill(patch,a.patina,damage ? .88 : .57)+
          line('M-6 1L-2-1M0 1L5-2',a.deep,damage?1.9:1.15)+
          line('M-4 1L-2 0M1 2L4 0',a.flash,1);
        if(damage) strokes+=dot(-5,-1.7,1.1,a.deep)+dot(4,1.6,.95,ink);
      }
      if(strokes) art+=group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',strokes);
    }
    return art;
  }

  // The newest three events get full pictographs. Earlier events leave small
  // punch marks along a second edge, with a bounded amount of ink.
  function punches(a,x,y,angle,s) {
    const n=Math.min(6,a.marks.length-3);
    if(n<=0 || !a.detail) return '';
    let art='';
    for(let i=0;i<n;i++) {
      const m=a.marks[a.marks.length-3-n+i];
      const color=own(stones,m.type)?stones[m.type]:a.deep;
      const dx=(2*i-n+1)*1.8;
      const notch=m.type==='succession'?'M-1.5-2L0-1L1.5-2L1 2H-1Z':'M-1.3-2H1.3L0 2Z';
      art+=group('translate('+dx+' 0) rotate('+(m.year%2?12:-12)+')',
        cut(notch,color,.5,ink)+line('M-1.1 2.4H1.1',a.flash,.85));
    }
    return group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',art);
  }
  function stamp(a,mark) {
    const type=mark.type;
    if(!own(signs,type)) return dot(0,0,5,a.enamel,gilt,1.7)+dot(0,0,1.8,sun);
    const cube=type==='cube', hard=type==='war'||type==='exile'||type==='famine';
    const rim=cube?'#caa4fa':gilt;
    const outline=cube?'M0-7L6-3.5V3.5L0 7L-6 3.5V-3.5Z':hard?'M0-7L7 0L0 7L-7 0Z':'';
    const base=outline?cut(outline,stones[type],1.6):dot(0,0,6,stones[type],ink,1.3);
    if(!a.detail) {
      if(cube) return base+fill('M0-5L5-2L0 1L-5-2ZM-4-1L-1 1V5L-4 3Z','#f1cbff');
      if(type==='succession') return base+fill('M-4-3L-2 0L0-4L2 0L4-3L3 3H-3Z',sun);
      return base+line(signs[type],sun,1.9);
    }
    const edge=outline?group('scale(.86)',line(outline,rim,1)):dot(0,0,5.25,'none',rim,.95);
    return base+edge+line(signs[type],cube?'#f6ddff':sun,1.28);
  }

  // Coordinates are engraved on the actual piece, in its own local frame.
  // Repairs re-use the broken edges, so a restoration retains the same scar.
  function history(a,places,breaks) {
    let art='';
    const fixed=Math.min(a.repairs,breaks.length);
    const cracks=(a.condition<73)+(a.condition<43)+(a.condition<20);
    const start=(a.serial>>>8)%breaks.length;
    for(let i=0;i<Math.min(breaks.length,fixed+cracks);i++) {
      const [seam,x,y,angle]=breaks[(i+start)%breaks.length];
      if(i<fixed) {
        art+=line(seam,ink,4.4)+line(seam,gilt,3)+group('translate(-.38 -.4)',line(seam,sun,1.1));
        // Once every edge is mended, stress opens the oldest join first.
        if(i+breaks.length<fixed+cracks) art+=line(seam,ink,1.2);
        const clamp=cut('M-4-1.7L0-.9L4-1.7V1.7L0 .9L-4 1.7Z',gilt,1.05)+
          line('M-3-1L0-.4L3-1',sun,.77);
        art+=group('translate('+x+' '+y+') rotate('+angle+')',
          clamp+(a.repairs>i+breaks.length?group('translate(0 3.3)',clamp):''));
      } else {
        if(a.detail) art+=group('translate(1 1)',line(seam,a.flash,1.25));
        art+=line(seam,ink,a.detail?2.3:3);
      }
    }
    const n=Math.min(places.length,a.marks.length);
    for(let i=0;i<n;i++) {
      const mark=a.marks[a.marks.length-1-i], [x,y,s=1]=places[i];
      art+=at(x,y,s,stamp(a,mark));
    }
    return art;
  }

  function key(a) {
    const {deep,shade,base,light,flash}=a;
    const bow=(a.serial&1
      ? 'M60 2C74 2 85 13 85 27Q85 43 68 51L66 55H54L52 51Q35 43 35 27C35 13 46 2 60 2Z'
      : 'M60 2L69 5Q83 6 83 19L87 27L83 35Q82 46 69 49L66 55H54L51 49Q38 46 37 35L33 27L37 19Q37 6 51 5Z')+
      'M60 12A15 15 0 1 0 60 42A15 15 0 1 0 60 12Z';
    const wards=['H84V95H78V101H84V110','H86V93L79 97L86 102V110','H83V94H75V100H80V105H85V110'];
    const bit='M54 46H66V85'+wards[(a.serial>>>1)%3]+'H65L64 115H56L54 109Z';
    return shadow(80,105,27)+turn(-39,60,60,
      cast('translate(0 5)',fill(bow,ink)+fill(bit,ink))+
      cut(bit,base)+fill('M61 49H66V86H82V90H65V106H83V109H64L63 114H60Z',shade)+
      line('M57 63V106L59 111M68 88H80M68 102H73',flash,2.1)+
      line('M64 68V105M69 94V99H73',deep,1.6)+
      cut(bow,base)+line('M39 29A21 21 0 0 1 67 7M73 10L78 15',flash,3.1)+
      line('M81 26Q81 42 63 48M43 29Q42 15 56 10',shade,3.3)+
      line('M46 37Q59 54 74 37',light,1.6)+
      (a.detail?line('M38 22L42 21M39 18L43 17M41 33L44 32M76 22L81 20M77 33L80 34',deep,1.2):'')+
      cut('M53 7L60 2L67 7L60 12Z',a.dye,1.6)+
      rivet(40,27,3)+rivet(80,27,3)+
      cut('M51 51H69L71 55L68 62H52L49 55Z',a.dye,2)+
      line('M51 54H69M53 60H67',gilt,2.4)+
      finish(a,[[75,91,0,.84],[74,12,43,.75],[60,101,90,.93]])+
      badge(a,60,46,10.5)+punches(a,60,101,90,.74)+
      history(a,[[60,72,.78],[60,83,.75],[71,104,.67]],
        [['M54 91L59 88L60 92L66 89',60,91,78],['M41 12L46 13L45 17L48 18',46,15,-42],
          ['M77 43L74 40L77 38L73 35',75,39,-40]]));
  }

  function seal(a) {
    const {deep,shade,base,light,flash}=a;
    const handle=a.serial&1?'C23 15 42 5 60 5C80 5 95 18 78 39':'L35 25L40 12L53 5H67L80 12L85 25L78 39';
    return shadow(53,106,35)+turn(17,60,60,
      cut('M43 57Q45 50 42 39'+handle+'Q75 48 80 61L90 69H31Z',base)+
      fill('M59 6Q87 12 69 37L67 47L70 58L78 65H89L79 59Q74 49 78 39Q96 9 59 6Z',shade)+
      fill('M48 37Q27 12 59 9C41 16 50 26 54 35L52 47L53 56L42 61Q48 53 48 37Z',light)+
      line('M42 24Q39 15 52 11M52 39V47',flash,3.5)+
      (a.detail?line('M43 28Q49 38 59 36M77 29L73 35M73 48L75 54M68 50L69 53',deep,1.35):'')+
      cut('M75 41Q89 33 96 39L94 45L100 50Q89 45 76 47Z',a.dye,1.8)+
      cut('M77 42Q90 44 99 57L92 55L89 62Q85 49 75 46Z',a.enamel,1.8)+
      line('M79 43Q88 40 92 42M82 46L90 53',gilt,1.45)+
      cut('M42 38Q60 43 78 38L76 47Q60 52 44 47Z',a.dye,1.8)+
      line('M46 40Q60 44 75 40M47 46Q60 49 73 46',gilt,1.5)+
      rivet(77,43,3.2)+
      cut('M24 71Q26 57 60 55Q94 57 96 71L96 86H24Z',shade)+
      fill('M26 71Q30 57 60 57Q80 57 88 65Q52 55 26 76Z',light)+
      line('M29 70L30 75M33 66L34 71M38 63L39 68M82 63L81 67M87 66L86 71M91 70L90 75',deep,1.65)+
      oval(60,85,36,23,base,ink,2.8)+oval(60,85,31,18,deep,flash,2.3)+
      oval(60,85,27,14,a.dye,gilt,1.2)+
      line('M38 85L45 80L43 85L45 90ZM82 85L75 80L77 85L75 90Z',gilt,1.9)+
      finish(a,[[58,60,0,.83],[60,13,0,1.12],[70,33,-18,.74]])+
      group('translate(60 85) scale(1.3 .91)',badge(a,0,0,12.1))+punches(a,60,44,0,1.04)+
      history(a,[[60,23,1.05],[46,24,.75],[74,24,.75]],
        [['M27 92L34 89L34 94L41 95L42 97',34,92,103],['M71 7L68 13L72 15L69 19',69,13,16],
          ['M92 76L86 80L89 85L84 88',87,82,27]]));
  }

  function bowl(a) {
    const {deep,shade,base,light,flash}=a;
    const ear=a.serial&1?'M12 43C0 33 3 59 19 58':'M12 42L5 43Q3 56 19 58';
    const handle=line(ear,ink,7.1)+line(ear,base,3.4)+line('M6 45L7 50',flash,1.45);
    return shadow(61,99,39)+
      handle+group('translate(120 0) scale(-1 1)',handle)+
      cut('M42 79H78L85 94Q63 105 35 94Z',shade)+
      line('M38 92Q60 99 82 92',gilt,2.5)+
      cut('M8 40Q12 86 60 91Q106 88 112 40Z',base)+
      fill('M13 46Q25 86 65 84Q100 78 108 49Q98 88 60 90Q22 86 13 46Z',shade)+
      fill('M15 44Q21 76 48 81Q35 71 33 49Z',light)+
      cut('M11 45Q60 63 109 45L105 59Q60 79 15 59Z',a.dye,1.9)+
      line('M15 50Q60 67 105 50M18 58Q60 74 102 58',gilt,1.8)+
      (a.detail?line(a.family&1?'M20 53L24 58L29 55L34 61L40 58L45 64M75 64L80 58L86 61L91 55L96 58L100 53':
        'M20 53Q22 60 27 56T36 59T45 62M75 62Q81 56 85 59T94 56T100 53',ivory,1.35):'')+
      oval(60,39,52,16,light,ink,2.9)+oval(60,39,46,11.9,shade,deep,1.8)+
      fill('M15 39Q40 18 102 36Q70 30 55 40Q40 46 26 46Q18 44 15 39Z',deep)+
      fill('M40 48Q65 35 97 42Q85 51 52 50Z',base)+
      line('M24 39Q35 30 55 31M77 45L91 42',light,1.3)+
      line('M11 37Q14 29 40 26M46 26L56 25M25 49Q53 57 80 52',flash,2.7)+
      line('M25 67Q32 76 43 79M78 80L91 73',flash,1.9)+
      finish(a,[[79,78,-24,1.07],[40,75,25,1.04],[64,33,0,1.16]])+
      badge(a,60,67,13)+punches(a,60,94,0,1.1)+history(a,[[36,59,.91],[84,59,.91],[60,36,.83]],
        [['M100 48L95 55L97 62L90 64L88 73L82 75L81 84',89,68,23],['M15 47L22 54L21 59L29 64L28 70',24,61,-28],
          ['M53 89L49 81L52 78L48 73',50,81,-11]]);
  }

  function spindle(a) {
    const {shade,base,light,flash}=a;
    const thread=a.serial&1?'M62 15C72 22 107 52 94 76Q89 90 101 92Q110 94 104 86':
      'M62 15C86 22 105 50 94 65S94 96 106 86Q111 79 102 79';
    const yarn=a.condition<40?mix(a.dye,ivory,.23):a.dye;
    return shadow(57,110,24)+turn(19,60,60,
      line(thread,ink,3.5)+line(thread,yarn,1.8)+
      cut('M57 13Q53 8 59 5Q67 1 66 10L63 11L62 8Q57 8 63 14L66 96L60 116L54 96Z',base,2.2)+
      line('M59 16L57 92L60 106',flash,2.2)+
      cut('M54 24C44 34 31 49 37 65L48 78H72L83 65C89 49 76 34 66 24Z',yarn)+
      fill('M65 26Q86 60 57 76L71 77Q94 55 65 26Z',a.enamel)+
      line('M52 29Q59 38 76 41M46 36Q59 52 83 55M39 48Q57 65 80 67M37 59Q48 72 70 75',gilt,2.4)+
      line('M71 32Q63 42 42 45M77 40Q64 53 38 56M81 51Q65 64 40 66M80 61Q60 73 48 74',ivory,2.7)+
      (a.detail?line('M48 38Q58 35 65 29M44 49L56 46M45 60L63 55M55 68L70 61',sun,1.45)+
        line('M72 36L76 39M74 47L80 49M75 58L80 59M42 56L47 60',shade,1.2):'')+
      (a.condition<52?line('M42 54Q26 57 34 69M77 48Q91 47 90 59',ink,3.1)+
        line('M42 54Q26 57 34 69M77 48Q91 47 90 59',ivory,1.6):'')+
      oval(60,79,31,11,light,ink,2.6)+
      cut('M29 79Q59 94 91 79L86 91Q60 104 34 91Z',base)+
      line('M33 84Q60 96 87 84',flash,2)+
      line('M37 91Q60 100 83 91',shade,2.6)+
      finish(a,[[49,77,5,.9],[71,77,-5,.9],[60,19,90,.6]])+
      badge(a,60,55,11.5)+punches(a,60,79,0,1.1)+history(a,[[60,89,.98],[44,86,.74],[76,86,.74]],
        [['M34 74L39 81L36 85L42 94',38,82,-23],['M79 73L76 78L81 81L79 87L83 91',79,80,-25],
          ['M55 101L59 99L60 103L64 100',60,101,88]]));
  }

  // Combine all the marks of each weight into one path on the dial.
  const ticks=['','',''];
  for(let i=0;i<32;i++) {
    const theta=i*Math.PI/16;
    const point=r=>(60+r*Math.sin(theta)).toFixed(2)+' '+(65-r*Math.cos(theta)).toFixed(2);
    const rank=i%4===0?0:i%2===0?1:2;
    ticks[rank]+='M'+point(33)+'L'+point(rank===0?27:30);
  }
  function compass(a) {
    const {deep,shade,base,light,flash}=a;
    const bearing=(a.serial%55)+17;
    return shadow(61,111,34)+cast('translate(3 3)',dot(60,66,47,ink))+
      dot(60,15,10,'none',ink,6.6)+dot(60,15,10,'none',gilt,3.1)+
      line('M51 12Q53 5 61 5',sun,1.8)+
      cut('M52 18H68L71 27H49Z',base,2.1)+
      dot(60,66,47,shade,ink,2.8)+dot(60,64,46,base,ink,1.9)+
      line('M17 65A43 43 0 0 1 69 22',flash,3.3)+line('M103 65Q101 96 74 105',deep,3)+
      dot(60,65,38,deep,ink,1.9)+dot(60,65,35,ivory,gilt,1.7)+
      fill('M31 46Q57 32 91 51Q66 17 31 46Z','#c6a674')+
      line(ticks[0],deep,2.3)+line(ticks[1]+(a.detail?ticks[2]:''),deep,a.detail?1.1:1.55)+
      (a.detail?dot(60,65,22,'none',brass,.8)+
        fill('M41 46L60 58L79 46L67 65L79 84L60 72L41 84L53 65Z','#c09a5a'):'')+
      cut('M60 35L66 59L90 65L66 71L60 95L54 71L30 65L54 59Z',gilt,1.4,brass)+
      fill('M60 35V65L54 59ZM90 65H60L66 59ZM60 95V65L66 71ZM30 65H60L54 71Z',brass)+
      fill('M60 33L64 42L60 40L56 42Z','#9b3824')+
      turn(bearing,60,65,cut('M60 32L68 65L60 96L52 65Z',a.enamel,2.1)+
        fill('M60 34L66.5 65H53.5Z',a.dye)+fill('M60 34V64L54 65Z',light)+
        fill('M60 95V66H66Z',flash))+
      finish(a,[[32,34,-42,.84],[90,36,47,.8],[27,91,51,.76]])+
      badge(a,60,65,9.5)+rivet(18,65)+rivet(102,65)+punches(a,60,24,0,.92)+
      history(a,[[60,106,.86],[43,102,.83],[77,102,.83]],
        [['M24 38L34 42L35 50L43 49L48 58',35,47,-25],['M103 83L94 78L89 81L83 76L78 78',89,81,104],
          ['M74 21L76 30L71 33L73 41',74,31,22]]);
  }

  function bell(a) {
    const {deep,shade,base,light,flash}=a;
    const tilt=7+(a.serial%8);
    const flutes=a.serial&8?'M36 58Q35 41 45 33M41 58Q42 41 49 36M79 58Q78 41 71 36M84 58Q85 41 75 33':
      'M36 58L42 52L44 45L47 50M84 58L78 52L76 45L73 50';
    return shadow(54,111,37)+turn(tilt,60,60,
      dot(60,17,11,'none',ink,9)+dot(60,17,11,'none',base,4.7)+
      line('M49 17Q49 8 60 6',flash,2.1)+
      cut('M17 88C38 66 23 24 60 22C97 24 82 66 103 88Q60 104 17 88Z',base)+
      fill('M63 24Q87 39 73 86L99 89C82 68 96 30 63 24Z',shade)+
      fill('M52 27Q39 34 36 61L28 84L41 82Q47 67 46 48Z',light)+
      (a.detail?group('translate(1 0)',line(flutes,flash,1.2))+line(flutes,shade,1.25):'')+
      line('M49 32Q39 39 39 54M38 59L36 65',flash,3.2)+
      cut('M45 24Q60 19 75 24L78 31Q60 27 42 31Z',gilt,2)+
      cut('M31 63Q60 53 89 63L93 76Q60 65 27 76Z',a.dye,1.8)+
      line('M32 65Q60 56 88 65M31 72Q60 63 89 72',gilt,1.7)+
      cut('M16 85Q60 70 104 85L107 94H13Z',light)+
      fill('M71 79L103 86L105 91L75 86Z',shade)+
      oval(60,94,47,10,deep,ink,2.6)+oval(60,95,41,6.5,ink,base,1.5)+
      line('M20 86Q43 78 66 80M23 97Q51 106 86 101',flash,2.3)+
      turn(-tilt,60,90,cut('M56 90H64L65 99Q74 111 60 114Q46 111 55 99Z',base,2.1)+
        fill('M62 93H63L64 101Q72 109 59 113Q65 108 62 100Z',shade)+
        line('M58 93V100L55 105',flash,2.3))+
      finish(a,[[78,47,74,1.14],[42,45,-74,1.06],[61,79,0,.75]])+
      badge(a,60,52,12.8)+punches(a,60,33,0,1)+history(a,[[60,70,.9],[42,68,.79],[78,68,.79]],
        [['M88 82L83 75L85 70L79 64L80 56L75 52',80,62,-8],['M22 84L31 78L30 73L36 69',31,76,15],
          ['M68 23L67 31L71 34L68 39',68,31,-13]]));
  }

  const wedges=[
    'm-4-4l7 1-4 2-1 5zm5 5l4-1-3 4z','m-4-3l7 3-7 3zm6-1h3l-1 8z',
    'm-4-4h4l-2 8zm4 3l5-3-2 6z','m-4-3h8l-3 3zm0 4h7l-4 3z'
  ];
  function tablet(a) {
    const {deep,shade,base,light,flash}=a;
    const edge='M27 13L88 10L99 18L101 87L96 101L86 106L28 109L19 99L18 26Z';
    let writing='';
    for(let i=0;a.detail && i<18;i++) {
      const stroke=(a.serial>>>((i*3)%26))%4;
      writing+='M'+(33+(i%6)*10)+' '+(55+Math.floor(i/6)*11)+wedges[stroke];
    }
    const script=a.detail?group('translate(.4 1.1)',fill(writing,flash))+fill(writing,deep):
      line('M30 55H42M50 55H55M64 55H84M30 66H49M58 66H68M76 66H84M30 77H37M46 77H62M71 77H80',deep,3.9);
    return shadow(61,109,36)+turn(-8,60,60,
      cast('translate(3 4)',fill(edge,ink))+cut(edge,shade)+
      cut('M25 13L82 9L93 14L96 39L92 43L96 47L94 94L87 101L25 103L17 94L16 25Z',base)+
      fill('M19 93V26L26 15L81 11L90 15L31 21L24 28L22 96Z',light)+
      line('M20 36L21 24L28 16L58 14M65 14L78 13',flash,2.3)+
      line('M92 53L91 89L83 98L31 100',shade,2.3)+
      (a.detail?line('M96 54L99 51M96 60L99 57M96 66L99 63M96 72L99 69M77 103L81 101M69 104L73 102M61 104L65 102',deep,1.3):'')+
      cut('M26 27Q57 21 86 24V39Q56 38 26 42Z',a.dye,1.9)+
      line('M30 30L42 29M70 27H82M30 38L41 37M71 35H82',gilt,1.6)+
      badge(a,56,32,12.5)+
      line('M29 48L84 46M29 84L84 82',shade,1.7)+script+
      line('M33 91L40 96M38 90L44 94M74 90L80 94M80 89L85 92',deep,1.5)+
      finish(a,[[90,61,90,.9],[23,54,90,.83],[66,100,0,.74]])+
      punches(a,57,17,-3,1)+history(a,[[57,92,1],[43,92,.88],[71,91,.88]],
        [['M94 42L84 45L78 42L68 49L69 56L61 62',74,45,58],['M19 76L26 73L32 80L38 78L42 84L39 101',32,80,-35],
          ['M34 13L36 21L31 26L35 32',35,21,14]]));
  }

  function lamp(a) {
    const {deep,shade,base,light,flash}=a;
    return shadow(61,103,37)+
      turn((a.serial%15)-7,22,47,
        line('M13 21L9 16M31 17L35 11M37 30L44 28M6 34L11 35',gilt,2.3)+
        cut('M22 51C1 39 26 24 20 9C31 18 42 38 22 51Z','#e77822',2.1,'#963e23')+
        fill('M22 48C12 41 25 32 24 22Q35 39 22 48Z','#ffc647')+
        fill('M22 47Q17 43 24 35Q29 42 22 47Z',sun))+
      cut('M77 59C101 23 121 51 109 72Q103 85 81 86L82 74C112 76 106 36 85 66Z',base)+
      line('M85 54Q107 31 110 57',flash,2.6)+line('M108 67Q105 80 88 81',shade,3)+
      cut('M43 87L76 87L83 99Q60 106 36 99Z',shade)+
      line('M39 98Q60 103 79 98',gilt,2.5)+
      cut('M8 50L33 52Q43 63 60 60Q86 55 95 70Q93 95 61 96Q32 95 26 76L15 63Z',base)+
      fill('M13 54L30 56Q39 68 52 68L47 82Q39 80 33 72Z',light)+
      fill('M27 73Q62 101 93 68Q95 89 64 94Q37 94 27 73Z',shade)+
      line('M13 54L28 56L35 62M34 78Q41 87 52 88',flash,2.7)+
      oval(21,51,12,3.3,light,ink,1.7)+oval(21,51,8,1.8,deep)+
      line('M21 45L23 51',ink,3.8)+line('M20 45L21 47','#ffc04d',1.45)+
      (a.condition<55?fill('M12 54L28 55L29 62L26 59L23 63L22 59L18 60Z',deep,.63):'')+
      cut('M35 64Q41 48 64 48Q86 48 94 66Q62 82 35 64Z',a.dye,2.1)+
      oval(64,51,17,6.5,gilt,ink,2.2)+oval(64,51,12,3.5,deep)+
      line('M40 63Q63 75 89 64M51 49Q56 46 65 46',sun,1.9)+
      (a.detail?line('M43 61L48 58L54 63M74 63L80 58L85 61M55 51L63 50',gilt,1.5):'')+
      finish(a,[[26,62,43,.89],[108,59,84,.73],[60,99,0,.69]])+
      badge(a,62,76,12.4)+punches(a,60,98,0,1.03)+history(a,[[41,72,.89],[82,73,.89],[63,60,.75]],
        [['M34 87L40 83L45 85L49 78L48 73',44,84,108],['M86 89L79 85L80 79L74 76',80,82,-25],
          ['M17 51L23 58L21 65L28 69',22,60,-14]]);
  }

  const drawings={key,seal,bowl,spindle,compass,bell,tablet,lamp};

  function draw(item,size=120) {
    const px=Number.isFinite(size)&&size>0?size:120;
    const kind=own(drawings,item.kind)?item.kind:'tablet';
    const material=own(surfaces,item.material)?item.material:'bronze';
    const condition=Number.isFinite(item.condition)?Math.max(0,Math.min(100,item.condition)):100;
    const repairs=Number.isFinite(item.repairs)?Math.max(0,Math.floor(item.repairs)):0;
    const list=Array.isArray(item.marks)?item.marks:[];
    // Take a local window so either chronological or newest-first lists work.
    const newestFirst=list[0]?.year>list[list.length-1]?.year;
    const marks=(newestFirst?list.slice(0,9).reverse():list.slice(-9))
      .filter(m=>m && typeof m.type==='string' && Number.isFinite(m.year));
    const [deep,shade,body,lit,shine,patina]=surfaces[material];
    const color=/^#[0-9a-f]{6}$/i.test(item.color)?item.color:'#266657';
    // Keep pale banner dyes dark enough to show the gold cutwork.
    const rgb=parseInt(color.slice(1),16);
    const brightness=(3*(rgb>>16)+6*((rgb>>8)&255)+(rgb&255))/2550;
    const wear=1-condition/100, dye=mix(color,ink,Math.max(.13,brightness-.36)+wear*.12);
    const a={
      kind,material,patina,deep,shade,base:mix(body,patina,wear*.52),light:mix(lit,patina,wear*.47),
      flash:mix(shine,body,wear*.46),dye,enamel:mix(dye,ink,.42),
      family:hash(String(item.seed)),serial:hash(item.seed+'|'+item.id),
      detail:px>=72,condition,repairs,marks
    };
    const recent=marks.slice(-3).map(m=>m.type+' in year '+m.year).join(', ');
    const title=escape((item.name||'Heirloom')+' — '+material+' '+kind);
    const desc=escape('Condition '+Math.round(condition)+'%. '+repairs+' repair'+(repairs===1?'':'s')+'.'+
      (recent?' Recent marks include '+recent+'.':''));
    return '<svg xmlns="http://www.w3.org/2000/svg" class="relic-art" role="img" aria-label="'+title+
      '" width="'+px+'" height="'+px+'" viewBox="0 0 120 120" fill="none" stroke="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round">'+
      '<title>'+title+'</title><desc>'+desc+'</desc>'+drawings[kind](a)+'</svg>';
  }

  root.RelicArt={draw};
})(globalThis);
