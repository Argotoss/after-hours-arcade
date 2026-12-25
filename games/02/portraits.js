/* Painted miniatures for the family register. Everything fits inside the
   round bezel, so repeated portraits need no clip paths, ids or shared defs. */
(function (root) {
  "use strict";

  const ink='#38251f', gold='#e8b65b', glint='#fff0b0', linen='#f4deb2';
  // Midtone, warm shadow, light. The shadow doubles as the underpainting.
  const complexions=[
    ['#f2c99e','#c58968','#ffe4bd'], ['#e5af7e','#b77452','#ffdaab'],
    ['#cf895e','#9b533b','#f4b77e'], ['#b47250','#814330','#e29a6d'],
    ['#955639','#683324','#ca8054'], ['#784331','#512922','#b36a4a'],
    ['#d89f70','#a2664b','#f5c995'], ['#bf8158','#884b34','#eeb580']
  ];
  const tresses=[
    ['#302828','#685048'], ['#493127','#976144'], ['#733b26','#c47440'],
    ['#362927','#835542'], ['#a36833','#eab963'], ['#24242a','#565054'],
    ['#583929','#a67147'], ['#342d27','#766043']
  ];
  // The atlas's banner dyes, muted against parchment and paired with a lining.
  const cloth=[
    ['#266657','#163e3a','#65a28a'], ['#3b5f8c','#203854','#799abe'],
    ['#a44432','#622c28','#db7951'], ['#b37228','#754024','#ebae53'],
    ['#28797b','#16444c','#70aba1'], ['#744663','#442c45','#b48094'],
    ['#a04751','#622e3b','#d48274'], ['#6b733f','#384328','#a4aa6b'],
    ['#905535','#562f27','#ce8853'], ['#555b7f','#33364f','#9194b2']
  ];
  const papers=['#d9b675','#9eae99','#bc9d78','#89a6a4','#c69b74','#b6b387'];

  function hash(key) {
    let h=2166136261;
    for (let i=0;i<key.length;i++) h=Math.imul(h^key.charCodeAt(i),16777619);
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return (h^(h>>>16))>>>0;
  }
  const paint=(d,c,alpha=1)=>'<path d="'+d+'" fill="'+c+'"'+(alpha===1?'':' opacity="'+alpha+'"')+'/>';
  const line=(d,c=ink,width=1.4)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'"/>';
  const cut=(d,c,width=1.75,edge=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+width+'"/>';
  const dot=(x,y,r,c,edge,width=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+
    (edge?' stroke="'+edge+'" stroke-width="'+width+'"':'')+'/>';
  const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';

  // The two visible slivers of sky carry the engraving around the sitter.
  function ground(paper,detail) {
    return dot(50,50,48.8,'#b17b3d','#644429',1.8)+dot(50,50,46.6,paper)+
      dot(50,42.5,35.6,'#ebcc8b','#ffe3a3',.9)+
      paint('M4.54 57L14 54L18 55L29 48L78 51L85 54L96 49A46 46 0 0 1 4.54 57Z','#755732',.26)+
      paint('M7.26 67Q23 56 39 61L72 57L94.13 63A46 46 0 0 1 7.26 67Z','#544831',.36)+
      line('M9 44H19M7 48H15M86 39H91M81 43H93M13 57H23M81 61H89','#ffe0a2',1.35)+
      (detail ? line('M10 40h5m5-7h4M7 51h5m2 0h4m64-4h10M14 63h7m55-5h7M12 69h6m65-3h6','#866536',.72)+
        line('M15 25L21 28M19 21L23 24M23 17L26 21M28 14L30 18M72 14L70 18M77 17L74 21M81 21L77 24M85 25L79 28','#f8db94',1.14)+
        paint('M15 31l1.2 4.1L20 36l-3.8 1.1L15 41l-1-3.9-3.6-1.1 3.6-.9ZM85 27l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',glint) : '');
  }
  const rim=dot(50,50,46.1,'none','#734821',1.45)+dot(50,50,47.5,'none','#f8d684',1.45)+
    line('M6 38A46 46 0 0 1 43 4.6M84 81A46 46 0 0 1 56 95.6','#fff0b0',.95);

  // Each cut has its own outer mass, fringe and directional brushwork.
  // The hair is painted in two passes so the ears can sit between them.
  const styles=[
    { // Side sweep
      back:'M25 47Q19 27 31 18Q44 8 62 17Q78 23 73 46L69 59L56 61L33 58Z',
      front:'M25 43C21 34 21 29 24 24L20 25Q23 17 36 15L33 12Q49 8 59 16Q75 16 73 41L67 45L65 50L63 37Q59 35 56 27Q44 36 32 34L38 30Q29 31 25 43Z',
      light:'M25 25Q35 15 50 16Q36 18 32 23L40 21Q34 25 25 25M36 29Q49 24 55 18Q52 25 36 29M60 21Q69 23 69 34Q66 26 60 21Z',
      nib:'M26 30Q34 28 41 23M45 29Q52 26 56 21M60 25Q61 30 65 34'
    },
    { // Loose waves
      back:'M26 28C14 43 25 55 14 65Q23 64 25 60Q26 68 19 74Q35 77 44 66L61 71Q75 77 84 67Q78 68 78 59Q83 56 78 45C79 25 70 13 54 14Q32 10 26 28Z',
      front:'M24 50C19 42 17 28 27 22Q34 10 48 13C62 8 76 22 75 37Q74 42 68 44Q68 39 64 36Q52 33 49 23Q44 31 31 34Q24 38 24 50Z',
      light:'M24 35Q22 21 41 17Q29 23 31 25L40 22Q31 30 24 35M50 17Q60 13 69 27Q59 19 50 17M53 23Q57 28 65 31Q56 30 53 23Z',
      nib:'M30 31Q41 26 45 20M52 20Q63 23 67 29M71 29Q73 35 70 38',
      backLight:'M21 58Q26 55 23 46M30 65Q33 60 28 54M74 63Q77 59 73 55M68 66Q72 64 71 60'
    },
    { // Tight curls
      back:'M23 53Q16 50 19 41Q14 36 20 29Q19 20 29 19Q32 12 38 14Q47 6 55 12Q64 9 68 17Q78 17 77 26Q84 31 79 39Q84 45 78 49Q80 57 74 59Q69 66 64 62L34 64Q23 65 23 53Z',
      front:'M23 45Q18 40 22 34Q17 28 25 24Q22 18 34 17Q36 10 45 14Q53 8 59 15Q69 13 70 21Q79 23 75 31Q80 36 72 41L67 47Q63 45 64 39Q59 37 61 32Q53 34 52 28Q46 33 41 28Q38 35 32 32Q32 37 27 38L26 45Z',
      light:'M23 30Q23 22 31 25Q26 25 23 30M29 22Q34 14 39 21Q34 19 29 22M40 19Q43 13 49 18Q45 17 40 19M49 25Q49 18 57 22Q52 22 49 25M56 17Q64 13 65 21Q61 17 56 17M63 27Q71 22 71 30Q68 26 63 27Z',
      nib:'M25 34q-3-3 2-5m6-2q3-5 7-1m1-3q4-3 6 0m8 3q1-3 5-1m6 11q-1-5 4-4',
      backLight:'M21 46q0 5 4 5m49 3q4 0 3-5M20 33q-2 2 0 5'
    },
    { // Pinned chignon
      back:'M25 46Q21 27 34 19Q44 12 57 16C63 7 78 15 78 24Q84 32 75 39Q77 58 61 65L32 60Z',
      front:'M25 42Q21 29 31 20Q44 8 60 17Q75 20 73 41L68 44L66 48Q64 36 60 34Q53 29 52 23Q43 30 33 31Q28 33 25 42Z',
      light:'M26 33Q31 19 48 17Q35 21 33 26L44 22Q36 28 26 33M56 20Q65 20 70 31Q64 24 56 20M56 25Q60 30 66 32Q59 32 56 25Z',
      nib:'M39 26Q50 22 52 18M60 27Q65 30 67 35M26 36L29 33',
      backLight:'M62 15Q73 14 75 23M75 26Q80 30 75 35'
    },
    { // Centre part, hair gathered for a plait
      plait:true,
      back:'M23 37Q25 12 47 15Q70 12 74 36L76 60L69 70L56 65L29 71L22 62Z',
      front:'M25 49C18 40 19 25 29 20Q36 12 46 15Q55 10 64 17Q78 24 73 41L68 44Q69 49 66 53Q66 43 60 37L46 24Q40 31 31 35Q25 39 25 49Z',
      light:'M24 36Q22 23 42 17Q32 23 32 25L41 21Q35 29 24 36M48 18Q61 15 68 28Q57 20 48 18M51 23Q66 29 67 38Q60 29 51 23Z',
      nib:'M46 17V22M27 37Q40 29 43 24M53 28L62 36M69 30L71 38',
      backLight:'M25 48Q26 60 25 62M28 52Q28 59 31 63'
    },
    { // Windblown
      back:'M26 51Q19 39 24 30Q29 9 56 15Q75 17 73 37L75 48L72 46L74 57L70 55L71 62L31 60L24 55L27 54Z',
      front:'M25 43Q19 35 24 28L19 30Q20 21 30 20L27 16Q34 17 41 12L40 16Q48 9 58 12L55 15Q69 13 71 25L75 23L73 31L77 30L72 42L67 43L65 49L62 35L58 37L55 28Q53 33 44 36L46 30Q40 35 33 36L37 29Q27 32 25 43Z',
      light:'M24 27L35 20L34 23L45 17Q42 24 24 27M40 29Q48 18 56 18Q50 21 47 26L48 23ZM60 18Q68 20 67 28Q63 20 60 18M59 25L69 35L63 32Z',
      nib:'M25 33L33 28M49 28L54 22M60 29L64 35M68 37L70 31'
    },
    { // Close crop
      back:'M24 43Q21 18 45 15Q71 13 73 38L70 57L59 61L29 54Z',
      front:'M25 43C21 22 32 14 47 14C67 13 76 25 72 41L68 43L65 49L64 36Q59 34 57 27Q53 24 45 29Q37 26 33 29Q28 31 25 43Z',
      light:'M26 33Q28 18 46 17L35 22L39 22Q30 25 26 33M48 17Q62 15 68 28Q58 20 48 17M59 26L67 31L66 35Z',
      nib:'M34 26l4-2m4 0 4-2m2 2 4-2m5 1 3 1m7 11 1 4'
    }
  ];

  const firstCurl={
    back:'M25 42Q22 28 35 21Q47 15 62 22Q74 30 71 43L68 49L29 46Z',
    front:'M25 41Q21 27 35 20Q42 16 48 18Q44 13 40 14Q46 8 54 15Q64 14 67 22Q74 29 71 40L68 44Q67 33 60 29Q63 34 57 35Q59 30 54 28Q45 28 44 22Q30 25 25 41Z',
    light:'M27 33Q31 22 42 21Q31 26 27 33M47 15Q57 16 59 23Q54 18 47 15M47 22Q49 25 55 25Q49 28 47 22Z',
    nib:'M33 24L39 21M61 21Q67 24 68 31'
  };

  function costume(a) {
    const {role,era,skin:[skin,shadow,light],dye:[main,dark,bright],detail,child,speaker}=a;
    const apron=['Smith','Potter','Carver','Boatwright'].includes(role);
    const oldCut=era<2, tailored=era>=4 && !child;
    const edge=speaker ? gold : role==='Healer' ? '#fff1cb' : bright;
    let s=cut('M14 79Q18 72 33 68L40 63H61L68 67Q82 71 86 79A46.23 46.23 0 0 1 14 79Z',main)+
      paint('M52 95L65 67Q82 72 85 79Q75 93 52 95M15 79L30 74L24 85Z',dark)+
      paint('M17 77Q26 69 36 69L32 75L26 76L22 81L23 77ZM66 69Q77 70 82 77L75 75L70 79Z',bright)+
      cut('M38 56L60 54L62 68L69 71L49 85L31 71L38 67Z',shadow)+
      paint('M39 64Q41 74 59 68L48 81L35 71L39 69Z',skin)+
      paint('M37 70L47 76L41 75Z',light);

    if (child || role==='Exile') {
      // A soft wrap for small heirs and a travelling mantle for exiles.
      s+=cut('M31 65Q39 77 65 79L58 91Q36 87 24 72Z',bright)+
        cut('M67 64Q55 80 28 87L37 93Q60 89 76 72Z',main)+
        line('M30 71Q37 77 45 79M35 88Q58 81 69 69',linen,2.1)+
        line('M45 89Q60 84 68 77',dark,2);
    } else if (era===6) {
      s+=cut('M31 62L46 74L63 61L72 66L61 81L54 95H43L35 80L24 69Z',dark)+
        cut('M34 64L45 74L63 62L66 68L45 82L31 71Z',main,1.3)+
        line('M32 68L45 79L65 65M45 79L49 94',edge,1.9)+
        line('M26 73L32 80M23 75L30 83M66 79L73 72M68 82L76 74',bright,1.7)+
        paint('M59 74L60 78L64 79L60 80L59 84L58 80L54 79L58 78Z',glint);
    } else if (tailored) {
      s+=cut('M35 65L48 77L65 64L58 94L43 95Z',linen)+
        cut('M43 77L48 75L53 78L50 83L53 95H45L47 83Z',dark,1.3)+
        cut('M35 62L46 95L25 79L30 77L25 70ZM63 61L51 95L73 81L68 78L73 71Z',main)+
        line('M33 65L41 86L31 79M65 64L56 88L68 81',edge,2)+
        line('M34 66L41 73L48 77L60 70',linen,1.9);
    } else if (apron) {
      const leather=role==='Smith' ? '#54362d' : '#884d2d';
      s+=cut('M32 68L38 81Q49 84 60 81L66 66L72 69L65 92Q50 99 32 92L26 71Z',leather)+
        line('M30 70L35 84Q48 88 63 84L69 69','#ce9157',1.8)+
        dot(35,81,1.9,gold,ink)+dot(63,81,1.9,gold,ink);
    } else if (oldCut) {
      s+=cut('M33 65L51 84L47 94Q31 82 23 71ZM64 64L74 70L45 95L39 91Z',dark,1.45)+
        line('M30 69L45 84M68 68L42 92',edge,3.8)+
        line('M30 68L45 83M68 67L42 91',speaker ? glint : linen,1.15);
    } else {
      s+=cut('M34 63Q44 77 61 66L67 63L69 73L54 94L43 94L28 73Z',linen)+
        cut('M29 64L44 77L39 82L50 95L19 74ZM67 63L53 77L58 82L51 95L79 73Z',dark)+
        line('M29 67L41 77L36 82L46 93M68 66L56 77L61 82L54 93',edge,2.1)+
        line('M43 76L48 81L56 74M44 82L48 86L53 82','#ab794d',1.2);
    }
    if (speaker) {
      s+=line('M23 74Q30 84 48 86Q65 85 77 74','#734225',3.3)+
        line('M23 73Q30 83 48 85Q65 84 77 73',gold,1.9)+
        dot(49,85,5.5,gold,ink,1.6)+dot(49,85,3.65,dark,'#97602d',1)+
        paint('M49 81L50 84L53 85L50 86L49 89L48 86L45 85L48 84Z',glint);
    } else if (role==='Healer' || role==='Gardener') {
      s+=line('M64 87L74 73',glint,1.7)+
        cut('M67 82Q60 76 67 72Q71 77 67 82M69 81Q74 76 78 79Q75 84 69 81Z','#9cad5f',1.1);
    } else if (role==='Courier' || role==='Surveyor' || role==='Herder') {
      s+=line('M74 71L45 93',ink,6.2)+line('M74 71L45 93','#975532',4.4)+
        cut('M60 77L65 83L60 87L55 81Z',gold,1.1)+line('M59 81L61 83',ink,1.6);
    }
    if (detail) s+=line('M18 79L23 76M22 82L25 79M26 85L28 82M77 81L79 78M74 84L76 81M71 86L73 83',linen,.88);
    return s;
  }

  // The cheek and chin are painted over a darker silhouette. The family
  // determines the jaw, the bridge of the nose, and the set of the eyes.
  const jaws=[
    'Q66 59 59 64L51 69Q44 73 38 68L30 60Q26 55 26 45',
    'L65 59Q63 64 54 68L49 71Q42 73 36 69L29 62Q26 58 26 45',
    'Q66 61 58 66Q47 75 37 68Q26 61 26 45',
    'L64 57L58 62L48 70Q44 72 40 69L32 62Q26 57 26 45'
  ];
  const noses=[
    'M45 45Q45 50 42 53Q41 55 45 55L47 54',
    'M45 44L43 49L40.5 53Q41 55 45 55L48 54',
    'M45 45Q45 49 42 52Q40 54 43 55Q46 56 48 54Q50 55 49 52',
    'M45 45L44 50Q39 54 44 54L47 53'
  ];
  const brows=[
    'M29 39Q34 34 41 38L41 40Q35 37 29 39M50 38Q57 33 63 38Q57 36 50 40Z',
    'M29 38Q33 35 41 38L41 40L33 38ZM50 38L59 35L64 38L58 37.5L50 40Z',
    'M29 39Q32 34 41 37L41 39Q34 37 29 39M50 37Q59 33 63 39Q58 36 50 39Z',
    'M29 37Q36 35 41 38L41 40L31 39ZM50 38Q56 35 63 36L61 38L50 40Z'
  ];
  function expression(a) {
    const {family,individual,child,elder,detail,skin:[,shadow,light]}=a;
    const warm=a.trait==='Generous' || a.trait==='Diplomatic' || child;
    const relaxed=warm || (individual>>>6)%3===1;
    const iris=['#39524a','#4c382a','#805226','#344859'][(family>>>12)%4];
    const gaze=(individual>>>19)%3-1;
    const spacing=[.93,1,1.05][(family>>>9)%3];
    // Both eyes share a single gaze. The nearer eye is a little wider.
    let eyes=paint(brows[(family>>>15)%4],ink)+
      paint('M30 44Q35 38 41 44Q35 49 30 44M50 44Q56 38 62 43Q57 48 50 44Z','#fbe6bf')+
      dot(35+gaze,43.6,2.45,iris)+dot(55.5+gaze,43.2,2.55,iris)+
      dot(35+gaze,43.6,1.48,'#211b19')+dot(55.5+gaze,43.2,1.55,'#211b19')+
      line('M30 43.5Q35 39.5 40.5 43.7M50.5 43.7Q56 39 61.5 43L63 42.6',ink,1.75)+
      paint('M'+(33.9+gaze)+' 42h1.45v1.45h-1.45ZM'+(54.4+gaze)+' 41.6h1.5v1.5h-1.5Z','#fff7d5');
    if (detail || elder) eyes+=line('M32 46Q35 47 37 46M54 46Q58 47 61 45',shadow,1.15);
    if (elder) eyes+=line('M29 43L27.8 42M30 45L28 46M62 44L65 43M62 46L64 47M33 48L37 48.5M54 48Q58 49 60 47',ink,.85);
    const eyeHeight=child ? 1.14 : a.trait==='Resolute' ? .89 : 1;
    let s=group('translate(46 '+(child?47:44)+') scale('+spacing+' '+eyeHeight+') translate(-46 -44)',eyes);
    if (!child) s+=paint('M46 44L43 51L40 53L45 56L49 54L47 52Z',shadow,.87);
    s+=line(child ? 'M44 51L42 53Q42 55 46 54' : noses[(family>>>6)%4],ink,1.42)+
      paint('M43 52L45 48L45 52Z',light)+
      paint('M38 59.4L43 57.7L45 58.2L47 57.6L52 59Q46 65 40 61Z','#ab4336',.72)+
      line(relaxed ? 'M38.5 58.6Q44.5 62.6 52 58' :
        a.trait==='Inventive' ? 'M39 59Q46 61 52 57.8' : 'M39 60Q43 58.7 46 59.6L52 59.4',ink,1.6)+
      line('M43 62Q45 62.8 48 61.7',light,1.25);
    if (detail && (family>>>18)%3===0) {
      s+=line('M31 49h.2M33 51h.2M35 49.5h.2M54 50h.2M57 51.5h.2M59 49h.2',shadow,1.55);
    }
    if (elder) s+=line('M37 54L34 58L35 62M52 54Q56 57 55 62M39 34Q45 33 51 34M42 65L48 65',shadow,1.35);
    if (a.era>=3 && !child && (a.role==='Surveyor' || (individual>>>16)%7===0)) {
      s+=line('M42 44Q45 41 49 44M63 43L70 42M29 44L26 43',ink,1.8)+
        dot(35.5,44,6.65,'none',ink,1.65)+dot(56,44,7.15,'none',ink,1.65)+
        line('M30 41Q31 38 35 38M50 41Q52 38 55 38',glint,1.2);
    }
    return s;
  }

  function features(a) {
    const {skin:[skin,shadow,light],family,child,detail,individual}=a;
    const jaw=child ? 'Q66 59 56 64Q46 69 37 65Q26 60 26 45' : jaws[(family>>>3)%4];
    const outline='M26 45C24 28 32 18 46 18Q70 16 69 42L67 50'+jaw+'Z';
    const chin=child ? 'Q48 67 38 64Q28 60 27 48' : 'Q48 70 40 67L33 61Q27 56 27 48';
    let s=cut('M28 43Q20 38 23 48Q24 54 29 53Z',shadow,1.5)+
      cut(outline,shadow,1.95)+
      paint('M27 48Q24 28 42 23Q55 20 61 33L60 38L63 42L60 46L62 50L59 53L56 60'+chin+'Z',skin)+
      paint('M29 39Q31 29 44 29L52 31L46 34L36 34ZM29 46L38 48L32 51ZM49 48L60 46L57 50L52 50Z',light,.74)+
      paint('M28 50L35 49L38 53L33 55L29 53ZM51 51L60 48L61 52L56 55L51 54Z','#b34232',.27)+
      cut('M66 44C71 37 78 40 74 49Q71 56 66 54',skin,1.55)+
      line('M69 45Q74 42 72 47L69 50',shadow,2.1)+
      line('M70 45Q73 43 72 46',ink,1.02);
    if (detail) s+=line('M62 52L60 55M63 54L61 57M63 57L60 61M59 61L57 64M52 65L49 67',shadow,.9);
    s+=expression(a);
    if (!child && !a.style.plait && ((individual>>>14)%4===0 || a.role==='Singer')) {
      s+=dot(70,54,1.95,gold,ink,1.1)+cut('M70 55L73 60L70 63L67 60Z',gold,1.12)+line('M70 57L69 60',glint,1.25);
    }
    return s;
  }

  function beard(a) {
    const {hair:[base,light],individual,age}=a;
    const cutType=(individual>>>11)%9;
    if (age<21 || cutType>2) return '';
    let s='';
    if (cutType===1) {
      s=cut('M27 48Q30 56 36 58L39 63Q44 67 52 62L55 57Q62 55 66 44L66 55Q65 64 58 68L47 76L36 71L29 63Z',base,1.55)+
        paint('M32 60L37 65L40 70L35 67ZM43 67L46 67L45 73ZM53 65L61 59L58 65L50 71Z',light)+
        line('M32 65L35 68M49 67L47 72M54 68L58 65',base,1.3);
    } else if (cutType===2) {
      s=cut('M37 64Q41 66 45 64Q52 66 55 61L53 69L46 77L45 74L42 75Q37 70 37 64Z',base,1.35)+
        paint('M39 66L43 68L44 73ZM47 68L52 65L48 72Z',light);
    }
    return s+cut('M45 57Q40 54 37 57L33 60Q40 61 45 58Q50 62 57 59Q53 58 51 56Q48 55 45 57Z',base,1.12)+
      line('M38 58L41 57M48 57L52 58',light,.95);
  }

  function locks(a) {
    const {hair:[base,light],style,detail,age,greyAt}=a;
    let s=cut(style.front,base,1.85)+paint(style.light,light);
    if (detail) s+=line(style.nib,light,1.08);
    if (age>=greyAt-6) s+=paint('M62 34L67 38L66 46L65 40ZM25 38L30 32L27 39L25 42Z','#e7d7b6',.82);
    if (style.plait) {
      s+=cut('M70 54Q78 55 75 62Q78 66 73 70Q74 75 68 78L68 83L61 87L63 79Q59 74 64 70Q61 66 66 62Q63 57 70 54Z',base,1.6)+
        paint('M68 56Q69 61 74 61Q71 57 68 56M66 62Q67 65 73 67Q70 63 66 62M66 69Q65 72 70 74Q70 71 66 69M63 76L67 78L63 82Z',light)+
        line('M75 61Q69 62 67 65M74 67Q69 67 65 71M72 73Q68 73 65 76',ink,1.35)+
        line('M62 78L68 80',gold,2.7);
    }
    return s;
  }

  function circlet(a) {
    const {leader,era,individual,dye:[main,dark]}=a;
    const type=(individual>>>8)%4;
    if (type===3) {
      // An asymmetric gilt comb keeps the silhouette of the hair intact.
      return cut('M70 35Q60 30 61 19Q67 21 70 31Q68 20 75 17Q79 28 70 35Z',gold,1.5)+
        line('M70 33Q73 29 74 22M68 31L64 24',glint,1.4)+
        dot(69,35,4.6,gold,ink,1.25)+dot(69,35,2.85,main,'#7c4227',.96)+dot(68,34,1,glint);
    }
    if (type===0) {
      // A laurel tied behind the ear, leaving the fringe visible.
      return line('M23 32Q35 27 44 21M52 24Q57 33 73 36',ink,4)+
        line('M23 32Q35 27 44 21M52 24Q57 33 73 36',gold,2.1)+
        cut('M26 30Q22 25 28 21Q30 26 26 30M29 30Q34 26 39 30Q34 34 29 30M34 26Q32 21 38 18Q38 24 34 26M38 25Q42 22 47 26Q42 28 38 25M54 27Q52 21 57 18Q59 24 54 27M58 31Q58 25 64 24Q64 29 58 31M60 32Q56 37 51 33Q55 30 60 32M66 34Q66 28 72 27Q71 32 66 34Z',gold,1.1)+
        paint('M25 29L27 23L27 27M35 24L37 20L37 22M55 25L57 20L57 23M60 30L63 25L62 28Z',glint)+
        dot(71,36,3.8,gold,ink,1.3)+dot(71,36,2,main);
    }
    if (type===1 && !leader) {
      return cut('M22 30Q42 12 73 26L74 33Q45 21 23 37Z',main)+
        line('M24 32Q44 18 72 29',gold,2)+
        cut('M60 22L67 29L61 36L55 28Z',gold,1.3)+dot(61,28.5,2.55,dark,glint,.98);
    }
    // A village fillet or a taller repoussé band for the capital.
    let s=leader ? cut('M25 30L23 22L33 24L35 16L42 21L47 11L53 21L61 16L62 24L72 22L70 32Q45 24 25 34Z',gold,1.55)+
      paint('M26 26L34 28L35 22L43 25L47 16L50 26L60 22L60 27L69 25L69 30L42 27L27 32Z','#a8652c') : '';
    s+=cut('M24 30Q42 20 72 28L71 34Q46 25 24 36Z',gold,1.42)+
      line('M26 31Q44 22 70 29',glint,1.4)+
      cut(era>=4 ? 'M46 19L49 25L55 27L49 30L46 36L43 30L37 27L43 25Z' :
        'M46 20L53 27L46 34L39 27Z',gold,1.45)+
      dot(46,27,3.25,main,ink,1.1)+dot(45,26,1,glint);
    if (leader) s+=dot(32,30,1.4,dark)+dot(61,29,1.4,dark);
    return s;
  }

  function cap(a) {
    const [main,dark,bright]=a.dye;
    const modern=a.era>=4;
    return cut('M24 35Q16 32 18 24Q22 17 34 12Q51 5 64 11Q76 12 78 24Q80 29 73 34Q50 25 24 35Z',main)+
      paint('M19 29Q27 23 40 22Q29 23 28 26L57 22Q66 21 74 15Q82 27 72 33Q43 25 19 29Z',dark)+
      paint('M21 27Q34 13 54 13Q39 15 34 20L49 17L45 19Q28 22 21 27M52 12Q64 11 70 16L62 17Z',bright)+
      cut('M25 28Q46 20 73 28L72 35Q47 27 24 35Z',dark,1.5)+
      line('M26 30Q43 23 71 30',bright,1.4)+
      (modern ? cut('M19 33Q34 26 65 31Q49 34 35 36Q21 38 19 33Z',dark,1.6) : '')+
      dot(65,29,3.8,gold,ink,1.3)+dot(65,29,1.65,dark)+dot(64,27.5,.9,glint);
  }

  function headwear(a) {
    const {role,speaker,era,child,individual}=a;
    const [main,dark,bright]=a.dye;
    if (child) return '';
    if (speaker) {
      if (era>=3 && (individual>>>22)%4===1) return cap(a);
      return circlet(a);
    }
    if (role==='Gardener' || (role==='Herder' && era<4)) {
      return cut('M23 30L28 16Q44 4 66 13L75 28Z','#d4a554')+
        paint('M33 18Q44 13 54 16L45 18L41 22L32 24Z','#ffe09b')+
        cut('M28 24Q44 19 66 22L69 28L26 30Z',main,1.15)+
        cut('M13 34Q26 23 54 24Q80 24 86 31Q80 36 64 33Q49 29 33 35Q17 39 13 34Z','#ca9244')+
        line('M17 33Q42 21 81 30','#ffe19d',2.2)+
        line('M21 34L23 32M27 33L29 30M34 31L36 29M66 29L68 31M73 30L75 32','#85532d',1.25);
    }
    if (role==='Healer' || role==='Weaver' || role==='Miller' || role==='Exile') {
      const white=role==='Healer' || role==='Miller';
      const fold=white ? '#b79872' : dark;
      return cut('M21 33Q18 18 33 13Q48 6 62 11Q76 14 77 32L73 41L66 34Q57 32 46 27Q33 28 23 40Z',white ? linen : main)+
        paint('M22 32Q37 20 61 16Q52 21 42 23Q68 17 74 28Q60 22 52 26L73 33L74 38L62 33L46 27Q35 27 23 39Z',fold)+
        line('M25 27Q39 17 55 15M47 22Q62 20 71 26',white ? '#fff1c8' : bright,2.35)+
        line('M27 32Q44 22 62 19',ink,1.05)+
        (role==='Healer' ? cut('M59 20Q53 16 57 12Q62 14 59 20M60 21Q61 15 67 16Q66 21 60 21Z','#6e854c',1.1) : '');
    }
    if (role==='Boatwright' || role==='Courier' || role==='Surveyor' || (role==='Herder' && era>=4)) return cap(a);
    if (role==='Smith' || role==='Potter' || (role==='Carver' && (individual&1))) {
      return cut('M24 28Q45 24 69 29L77 26L74 34L79 40L70 37Q48 29 24 35Z',main,1.65)+
        paint('M26 29Q45 25 69 32L55 31L46 29L28 32Z',bright)+
        line('M70 30L69 36M72 34L74 36',dark,2);
    }
    if (role==='Singer') {
      return cut('M67 36Q62 21 73 16Q78 25 67 36Z',bright,1.35)+line('M67 36L72 22',glint,1.5)+
        dot(67,35,3.7,gold,ink,1.35)+dot(67,35,1.75,main);
    }
    return '';
  }

  // Deceased sitters keep the clothes of the age in which they lived.
  function eraAt(w,p) {
    if (!p.died || !w.milestones) return w.era || 0;
    let era=0;
    for (const e of w.milestones) if (e.type==='era' && e.year<=p.died) era++;
    return era;
  }

  function face(w,p,size=44) {
    const sizeAttr=Number.isFinite(size) && size>0 ? size : 44;
    const key=w.seed+'|'+(p.line ?? p.family ?? p.id);
    const family=hash(key), individual=hash(key+'|'+p.id);
    const age=(p.died || w.year)-p.born;
    const town=w.towns?.[p.site], nation=w.nations?.[town?.nation];
    const leader=town && nation && !p.died && town.speaker===p.id && nation.capital===town.id && !nation.fallen;
    const speaker=p.role==='Speaker';
    const greyAt=47+(individual>>>25)%11;
    const hair=age>=greyAt+13 ? ['#b2a28a','#f7e6bf'] :
      age>=greyAt ? ['#756557','#c9b99d'] : tresses[(family>>>20)%tresses.length];
    const style=age<3 ? firstCurl : styles[(individual>>>3)%styles.length];
    // Only a serving speaker wears the current nation's colours. A change
    // of borders cannot repaint a portrait already in the register.
    const palette=speaker && !p.died && town?.nation>=0 ? town.nation : (family>>>22);
    const a={
      age,family,individual,leader,speaker,style,hair,greyAt,
      role:p.role,trait:p.trait,era:eraAt(w,p),dye:cloth[palette%cloth.length],
      skin:complexions[family%complexions.length],detail:sizeAttr>=56,child:age<14,elder:age>=56
    };

    // Rotate hair and face about the same point, keeping the shoulders still.
    const breadth=age<3 ? 1.12 : a.child ? 1.055 : [.94,.98,1.02,1.065][(family>>>10)%4];
    const tilt=[-4,-2,0,2,4][(individual>>>20)%5];
    const pose='translate(50 50) rotate('+tilt+') scale('+breadth+' 1) translate(-50 -50)';
    const rear=cut(style.back,hair[0],1.9)+(style.backLight ? line(style.backLight,hair[1],1.7) : '');
    const head=features(a)+beard(a)+locks(a)+headwear(a);
    const bust=group(pose,rear)+costume(a)+group(pose,head);
    return '<svg xmlns="http://www.w3.org/2000/svg" class="portrait" width="'+sizeAttr+'" height="'+sizeAttr+
      '" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="none" stroke-linejoin="round" stroke-linecap="round">'+
      ground(papers[(family>>>26)%papers.length],a.detail)+
      (individual&1 ? group('translate(100 0) scale(-1 1)',bust) : bust)+rim+'</svg>';
  }

  root.Portrait={face};
})(globalThis);
