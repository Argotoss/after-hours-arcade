'use strict';
(() => {
// The tenants, the model and the model's tenants share one little save word.
const DARK=1, SEVEN=2, FRAME=12, STAR=16, WIDE=32, WHALE=64;
const MAIL=[128,256,512], SKY=1024, MOON=4096, MOTHS=16384, POST=32768;
const state=()=>S.sections.ad||0;
const has=bit=>!!(state()&bit);
const wheel=bit=>Math.floor(state()/bit)&3;
const frame=()=>Math.min(2,(state()&FRAME)>>2);
function change(next,el){
  S.sections.ad=next;
  persist();redraw();
  // Keep the keyboard on the same switch, even when its label has changed.
  const {act:id,val}=el.dataset;
  const toPhoto=id==='adFrame'&&frame()===2;
  const button=screenEl.querySelector(toPhoto?'[data-go="adMini"]':`[data-act="${id}"][data-val="${val}"]`)||
    screenEl.querySelector('[data-act="adFrame"]');
  if(button){
    if(screenEl.querySelector('#adCaption'))button.setAttribute('aria-describedby',id==='adSwitch'?'adCaption':'adScene adCaption');
    if(id==='adMail'&&has(MAIL[val]))button.setAttribute('aria-describedby','adLetter'+val);
    button.focus({preventScroll:true});
  }
}
actions.adSwitch=(_,el)=>change((state()^DARK)|SEVEN,el);
actions.adFrame=(v,el)=>{
  const n=v==='back'?frame()-1:(frame()+1)%3;
  if(n>=0)change((state()&~FRAME)|(n<<2)|(n===2?STAR:0),el);
};
// Developing the park photo also changes the first print on Pip's site.
actions.adWide=(_,el)=>change(has(WIDE)?state()&~WIDE:(state()|WIDE)&~FRAME,el);
actions.adMail=(v,el)=>change(state()^MAIL[v],el);
actions.adRoll=(v,el)=>{
  const bit=[SKY,MOON,MOTHS][v];
  const sky=(state()|POST)&~WHALE;
  const next=bit===MOTHS ? sky^bit : (sky&~(bit*3))|((wheel(bit)+1)%4)*bit;
  change(next,el);
};
actions.adWhale=(_,el)=>change(state()^WHALE,el);
actions.adKnock=(_,el)=>{
  if(el.dataset.playing){stopClip();return}
  if(!audioReady())return;
  stopMusic();stopClip();
  clipBus=bus();
  const t=context.currentTime+.04;
  for(const offset of [0,.16,.51]){
    note(clipBus,61,t+offset,.12,.17,'triangle',.69);
    note(clipBus,73,t+offset,.08,.08,'sine',.68);
    note(clipBus,49,t+1.48+offset,.39,.2,'triangle',.69);
    note(clipBus,37,t+1.48+offset,.82,.16,'sine',.83);
  }
  el.dataset.playing=el.textContent;el.textContent='■ Stop taps';
  clipTimer=setTimeout(stopClip,3000);
};

// Small, integer-coordinate illustrations. All the views use the same sky.
const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const ink=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const art=(w,h,label,inside)=>`<svg ${w===240?'id="adScene" ':''}viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges">${inside}</svg>`;
const spark=(x,y,c='#fff6ae',s=1)=>at(x,y,ink('M0 -3H1V-1H2V0H4V1H2V2H1V4H0V2H-1V1H-3V0H-1V-1H0Z',c),s);
const star=(x,y,s=1)=>at(x,y,ink('M0 -5L2 -1H6L3 2L4 6L0 4L-4 6L-3 2L-6 -1H-2Z','#ffde56')+box(-1,-1,2,2,'#ffffbe'),s);
const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const skies=[
  ['ink blue','#0e1233','#191e4c','#2b3265','#4f5081','#b099be'],
  ['peach fizz','#743f78','#b25077','#df715e','#f69761','#ffd585'],
  ['peppermint','#112c42','#164559','#19626b','#32917d','#a0e0a0'],
  ['blackcurrant','#251439','#482467','#823378','#ad5398','#ef91ab']
];
const moons=['a crescent moon','a ringed planet','a giant goldfish','an open eye'];
const skyName=()=>has(WHALE)?'a blue whale carrying six little houses':`${moons[wheel(MOON)]} in ${skies[wheel(SKY)][0]} skies${has(MOTHS)?' with white moths':''}`;
function moon(){
  const edge='#272047',bright='#fff3b9';
  switch(wheel(MOON)){
    case 0:return ink('M-3 -11Q-14 -7 -10 4Q-4 16 7 9L11 5Q0 10 -4 1Q-7 -4 -3 -11',bright)+box(-9,-2,1,5,'#ffdea2')+spark(4,-4);
    case 1:return disc(0,0,11,edge)+disc(0,0,10,'#ed7967')+ink('M-9 -4L6 -7L9 -4L-10 1M-7 6L10 1L8 6L-2 10Z','#ffb76a')+
      ink('M-9 0Q-32 12 -5 5Q24 -2 9 -5Q32 -5 -1 6Q-34 15 -9 0Z',bright)+spark(15,-9);
    case 2:return ink('M-9 -1Q-17 -12 -24 -8L-19 -2L-22 8Q-15 8 -10 2Q1 13 15 3L19 0Q12 -7 5 -7L1 -11L-6 -10L-5 -6Z','#ff9753')+
      ink('M-12 -1L-21 -6L-15 0L-19 6M-4 -5Q-4 2 3 6L-5 8L-8 4M9 -5L5 -6L8 1L3 6L10 4Z','#fff3c0')+
      box(11,-3,3,3,edge)+box(12,-3,1,1,'#fff')+box(18,1,2,1,'#f66047')+box(22,-2,2,2,bright)+box(25,-6,1,1,bright);
    default:return ink('M-16 0Q0 -17 16 0Q0 17 -16 0Z',bright)+disc(0,0,8,'#da595e')+disc(0,0,5,'#2a163a')+
      box(-3,-4,3,3,'white')+ink('M-16 0Q0 -18 16 0Q0 -13 -16 0M-8 -5L-11 -10L-6 -6M-1 -7V-13L1 -7M7 -6L11 -11L9 -5',edge);
  }
}
function whale(){
  return ink('M5 22L17 24L13 20L3 19L-5 12L8 13L22 20L27 27L34 23L41 14L51 10L47 20L38 30L45 33L59 29L91 12L113 10L133 12L145 18L150 26L149 33L140 40L113 46L90 46L65 42L47 35L33 33L25 29Z','#548ed1')+
    ink('M150 28L143 32L121 34L100 34L89 40L102 41L137 38L148 33L142 39L117 45L93 46L68 42L56 37L43 34L64 36L88 31L113 32L136 31Z','#c6f7ed')+
    ink('M81 33L77 39L57 49L72 48L95 40L103 32M39 31L66 26L82 18L73 28L55 32Z','#335bab')+
    ink('M100 13L120 11L136 15L142 20L133 17L118 15L105 16Z','#87c9e6')+
    box(123,24,4,4,'#102753')+box(124,24,2,1,'white')+box(133,29,6,1,'#274b85')+
    times(6,i=>at(61+i*10,[23,18,14,12,11,11][i],box(0,-8,8,8,i%2?'#ffbf6e':'#ffe6b7')+
      ink('M-1 -8L4 -13L9 -8Z',i%2?'#c44264':'#652052')+box(2,-6,2,3,'#582851')+box(5,-4,2,4,'#ab6057')))+
    ink('M117 8L112 -1L107 -5L114 -4L118 3L123 -6L129 -7L124 -3L120 8Z','#aefffa')+spark(109,-9)+spark(130,-4);
}
function sky(wide=false){
  const n=wheel(SKY),p=skies[n];
  const lights=times(85,i=>box((i*73+11)%240,(i*i*3+i*5+5)%81,i%13?1:2,1,i%3?'#fff0c1':p[5]));
  const wisps=times(5,i=>at((i*83+11)%245-13,25+(i*29)%44,ink('M0 3H7V2H18V0H31V1H35V3H53V4H0Z',p[3])));
  const stripes=n===2?times(42,i=>box(i*5,Math.round(22+10*Math.sin(i/5))-(i%6),4,8+i%6,i%2?'#318d85':'#3aa291')):n===3?
    ink('M73 0L56 19L60 22L42 35L55 20L52 17ZM173 12L190 26L187 27L209 47L180 26L183 24Z','#ffd8fc'):'';
  const bugs=has(MOTHS)?times(9,i=>at((i*67+16)%230,9+(i*13)%48,ink('M0 0L-5 -3L-4 1L-2 3L0 2L2 3L4 0L5 -3Z','#f3f6c6')+box(0,-1,1,4,'#e7a25a'),i%2?0.65:1)):'';
  const orb=has(WHALE)?at(wide?36:4,wide?15:9,whale(),wide?1.08:0.47):at(wide?125:31,wide?33:22,moon(),wide?2:1);
  return box(0,0,240,116,p[1])+box(0,13,240,103,p[2])+box(0,35,240,81,p[3])+box(0,51,240,65,p[4])+box(0,69,240,47,p[5])+stripes+lights+wisps+orb+bugs;
}
function roofs(y){
  return at(0,y,times(16,i=>at(i*16,-((i*17)%13),box(0,0,17,60,'#2c2844')+box(10,-6,3,7,'#2c2844')+
    ink('M-1 0L5 -5H12L18 0Z','#1b1933')+times(4,k=>box(3+(k%2)*7,4+(k>>1)*8,3,4,(i+k)%3?'#3e3959':'#efad72'))))+
    times(9,i=>at(i*29-8,11-(i*11)%12,box(0,0,30,55,'#15162d')+box(4,-4,4,6,'#15162d')+box(13,5,4,6,i%3?'#1e213d':'#80a6ae')+box(19,5,4,6,'#9b795d'))));
}
const roomLights=['#ffd598','#ffbb77','#a6eee0','#ffde92','#ffc692','#fec07d'];
function windowPane(i,lit){
  const shadow='#32213d';
  const lives=[
    ink('M5 13V9H7V6H6V4H8V6H10V4H12V6H11V10H14V13Z',shadow)+box(3,10,3,1,shadow),
    box(3,9,13,1,shadow)+box(4,4,7,5,'#dca571')+box(5,5,5,3,'#90cfef')+box(13,6,2,3,shadow),
    ink('M7 13L5 9L2 7L5 7L4 3L9 8L11 4L12 8L16 5L14 10H11V13Z',shadow),
    box(12,5,1,8,shadow)+ink('M8 7L10 3H15L17 7Z','#bf6862')+box(2,9,6,4,shadow),
    box(4,8,12,5,'#653a40')+box(6,5,7,4,'#db685a')+box(6,4,2,2,shadow)+box(13,6,3,1,shadow),
    disc(13,7,2,shadow)+ink('M9 13L10 9H15L18 13Z',shadow)+box(3,8,4,5,'#8e4760')
  ];
  return box(-2,-2,24,17,'#17162c')+box(-1,-1,22,15,'#796079')+box(0,0,20,13,lit?roomLights[i]:'#282844')+
    (lit?lives[i]:box(2,1,16,2,'#343552'))+ink('M0 0H5L2 9V13H0ZM20 0H16L18 8V13H20Z',lit?'#c16b57':'#201c37')+
    box(9,0,1,13,shadow)+box(0,3,20,1,shadow)+box(-3,13,26,2,'#93829a')+box(-2,15,24,1,'#251d34');
}
function court(dark){
  const wall=dark?'#412f49':'#593955',deep='#241c37';
  const rooms=times(6,i=>at(i%2?53:-2,4+Math.floor(i/2)*23,windowPane(i,!dark)));
  const visitor=box(26,23,19,21,'#2a1835')+box(27,24,17,18,'#ff8059')+box(29,25,13,17,'#ffe07d')+
    ink('M31 42L32 36H33V33H32V30H33V29H37V30H38V33H37V35L39 33L40 29H41V36L38 38V42Z','#23182e')+
    box(25,42,21,2,'#e5a682')+box(24,44,23,1,deep);
  return at(85,31,box(-8,-5,87,82,deep)+box(-6,-3,83,79,wall)+
    times(18,i=>box(-5,i*4,81,1,'#492d49'))+
    times(46,i=>box((i*43)%78-5,(i*17%18)*4+1,3+(i%4),1,i%2?'#825069':'#73435e'))+
    box(22,-1,2,75,'#402640')+box(47,-1,2,75,'#402640')+box(-9,-6,89,3,'#1b1933')+box(-8,-7,87,2,'#977793')+
    box(-6,-10,83,3,'#392842')+box(-7,-11,85,1,'#b79596')+box(4,-18,8,7,'#2e203a')+box(3,-19,10,2,'#503452')+
    ink('M51 -10V-27H52V-10M43 -25H60V-24H43M46 -28H57V-27H46M47 -21H56V-20H47','#171733')+
    box(24,48,23,2,'#997386')+box(26,50,19,24,'#1b1830')+box(28,51,15,21,'#35505a')+box(29,52,13,6,'#242138')+
    box(35,51,1,21,deep)+box(32,61,2,1,'#e8c175')+box(37,61,2,1,'#e8c175')+box(23,72,25,2,'#ae8393')+box(20,74,31,2,'#5d435d')+
    rooms+(dark?visitor:''));
}
function street(){
  const night=has(DARK);
  const bushes=times(15,i=>at(i<7?i*11:162+(i-7)*11,98-(i*29)%8,
    disc(1,3,8,'#152130')+disc(5,-1,5,'#19303c')+box(3,-4,2,1,'#346060')+box(6,-2,2,1,'#346060')+box(0,5,13,16,'#101629')));
  const poles=times(2,i=>at(i?195:45,i?76:71,box(-1,0,2,36,'#11152b')+box(-4,-6,8,6,'#19152c')+box(-3,-5,6,4,'#ffe48a')+box(-5,-7,10,1,'#14162a')+box(-2,-9,4,2,'#14162a')));
  return art(240,116,`Thimble Court under ${skyName()}. ${night?'All six kitchens are dark. A figure waves from a bright seventh window in the middle of the brick wall.':'Six lit kitchens, three on each side of a blank brick wall.'}`,
    sky()+roofs(78)+court(night)+bushes+poles+box(0,107,240,9,'#171428')+box(83,107,75,1,'#54405a')+
    times(22,i=>box(i*41%228,109+i%6,2+i%8,1,i%3?'#36334e':'#776175')));
}

// The same two fingers in a cold hallway and in the light of a craft lamp.
function fingers(day,backlit=false){
  const [edge,shade,skin,light,nail]=day?
    ['#812f53','#c86968','#f79b79','#ffd4a3','#873f92']:
    ['#0d1020','#38314d','#786079','#c59898','#542760'];
  const outline=ink('M12 0H106L108 35L104 50L97 61L94 78L88 86L80 88L72 84L70 78L72 58L75 48L72 41L63 42L58 52L57 75L53 96L47 102L38 104L28 100L23 92L20 72L22 52L18 48L13 57L7 57L2 52L1 41L8 16Z',edge);
  if(backlit)return outline+
    ink('M14 0L6 40L14 17L29 0ZM103 4L103 36L92 63L95 45ZM25 57L24 74L28 93L34 97L29 74L32 44ZM73 79L80 85L86 83L78 80L77 57Z','#554055');
  return outline+
    ink('M15 0H104L106 34L101 49L95 60L92 78L86 84L80 86L73 82L72 77L75 58L78 47L73 38L62 40L55 52L55 75L51 95L45 100L36 101L28 97L25 90L22 70L24 51L19 42L14 54L8 55L4 51L3 42L10 16Z',shade)+
    ink('M20 0H102L103 27L97 42L90 55L89 75L83 81L77 80L75 73L79 54L81 44L75 32L58 35L49 50L51 67L48 92L42 97L32 96L28 91L24 67L30 49L26 39L22 35L15 41L10 49L8 43L12 21Z',skin)+
    ink('M22 4L17 23L13 38L24 28L35 25L44 26L26 21L31 5M33 42L40 36L46 36L36 53L34 68L29 69L27 59M84 33L88 41L83 60L80 56L84 45L80 36M95 2L97 24L94 33L102 26L100 3Z',light)+
    ink('M24 33L34 28L46 30L34 31M37 34L43 32L50 34M32 63L41 60L49 63L40 62M34 66L41 64L46 66L40 65M79 29L89 26L95 30L87 28M79 58L84 55L91 56L83 57',shade)+
    ink('M28 75L32 70L44 69L50 73L49 89L45 94L34 95L29 91ZM77 65L81 61H89L92 64L90 77L85 81H79L76 77Z',edge)+
    ink('M30 76L34 71L44 70L48 74L47 89L44 92L35 93L31 90ZM79 66L82 62H88L90 65L88 76L84 79H80L78 77Z',nail)+
    ink('M31 76L34 73L39 72L34 77V87H32ZM80 67L83 63H86L82 68L81 73H80Z','#e7afd6')+
    star(40,82,1.15);
}
function landing(n){
  const half=ink('M0 0L89 20V75L0 116Z','#30404b')+
    times(14,i=>{
      const x=Math.floor(88*(1-(1-i/14)**2));
      return box(x,Math.floor(x*.22),i<6?3:1,Math.floor(116-x*.68),'#354a53');
    })+
    ink('M0 61L89 54V76L0 116Z','#172331')+
    ink('M0 62L89 54V56L0 65ZM0 110L89 74V76L0 117Z','#53706c')+
    ink('M4 13L46 21V94L4 114ZM61 25L80 27V79L61 88Z','#0a1525')+
    ink('M9 17L43 23V93L9 108ZM63 27L78 29V79L63 85Z','#223442')+
    ink('M13 21L39 26V58L13 61ZM13 66L39 62V90L13 101ZM66 31L76 32V56L66 59ZM66 61L76 58V78L66 82Z','#192634')+
    ink('M41 24L43 23V93L41 94ZM77 30L78 29V79L77 80Z','#47716a')+
    box(34,59,3,7,'#131824')+box(33,60,4,3,'#b67e50')+box(34,60,2,1,'#ffec9b')+
    box(72,57,2,3,'#be965f')+box(23,33,8,5,'#141a29')+box(24,34,6,2,'#ac8d60')+
    box(49,33,9,16,'#202334')+box(50,34,7,13,'#986342')+box(51,35,5,11,'#303345')+
    box(52,36,3,7,'#f3bf67')+box(53,37,2,5,'#ffffb3')+box(53,29,1,6,'#1c2431')+
    ink('M0 0L90 19V23L0 4Z','#0b1524');
  const light=ink('M100 75L139 75L169 116H69Z','#f0b462')+ink('M105 75L127 75L95 116H34Z','#ffde90');
  const eye=box(105,28,30,17,'#915d56')+
    ink('M105 37Q120 19 135 37Q119 51 105 37Z','#160f24')+
    ink('M106 37Q119 25 134 37Q119 48 106 37Z','#fff2c8')+
    disc(120,36,6,'#396061')+disc(120,36,4,'#0e1221')+box(121,33,2,2,'#fff9c9')+
    ink('M105 31L111 28L115 27L119 29L113 29ZM119 27L126 27L134 31L126 29Z','#1d1424')+
    box(114,28,1,17,'#241925')+box(126,28,1,17,'#241925');
  const door=box(98,22,44,55,'#121422')+box(100,24,40,52,'#99654c')+box(102,25,36,50,'#48333b')+
    box(105,28,30,17,'#171b29')+times(6,i=>box(106+(i%3)*10,29+(i>>1)*8,8,7,i%3?'#f8cb79':'#dd9361'))+
    (has(WIDE)?eye:'')+
    box(113,50,14,4,'#201e29')+box(114,51,12,1,'#a57652')+box(105,54,3,3,'#ffcd76')+
    box(108,58,24,13,'#362a34')+box(101,74,38,2,'#ffe389');
  const open=box(97,22,46,54,'#111122')+box(99,24,42,52,'#e4975d')+
    ink('M101 25H139V75H101Z','#ffe093')+
    ink('M102 25L85 18V82L102 75Z','#392733')+ink('M100 29L88 23V44L100 46ZM100 54L88 54V75L100 71Z','#201d29')+
    box(87,48,3,3,'#e1a465');
  const view=box(0,0,240,116,'#111c28')+
    ink('M0 0H240L151 20H89Z','#293c44')+ink('M35 0H205L149 16H91Z','#37484c')+
    box(89,20,62,55,'#435558')+
    ink('M0 116L89 75H151L240 116Z','#57413e')+
    times(7,i=>box(0,76+i*i,240,1,'#241f30'))+
    ink('M18 116L96 75H144L222 116Z','#281927')+ink('M28 116L98 75H142L212 116Z','#8c3941')+
    ink('M33 116L99 75H101L42 116ZM207 116L141 75H139L198 116Z','#cc8658')+
    ink('M45 116L102 75H138L195 116Z','#6e2b3c')+
    times(4,i=>at(120,79+i*i*3,ink('M-16 0L0 -3L16 0L0 4Z','#a8524d')+ink('M-10 0L0 -2L10 0L0 2Z','#6b2938'),.35+i*.4))+
    ink('M86 95H96V97H99V101H95V103H89V101H82V98H86Z','#492538')+box(99,95,2,2,'#492538')+
    half+`<g transform="translate(240 0) scale(-1 1)">${half}</g>`+
    box(119,1,2,9,'#0c1826')+box(116,9,8,3,'#141822')+ink('M113 12H127L130 17H110Z','#cc8551')+box(113,17,14,2,'#ffdd8a')+box(118,19,4,2,'#fff6b8')+
    (n?light+open:door)+
    (n===1?ink('M113 74L145 71L188 116H133Z','#311f31')+at(98,26,fingers(false,true),.51):
      n===2?ink('M63 0H202L220 56L198 91L219 116H57L40 88Z','#151424')+at(43,-24,fingers(false),1.31):'')+
    ink('M0 0H41L12 8L0 30ZM240 0H199L228 8L240 30ZM0 116V84L13 103L36 116ZM240 116V84L227 103L204 116Z','#0b0c1a');
  return art(240,116,[
    has(WIDE)?'The same empty hall. One huge open eye now fills the glass in the far door.':'Empty apartment hall. Warm light leaks under a door at the end of the red runner.',
    'The end door is open. Two jointed legs in silhouette stretch down through the door frame and start up the runner.',
    'Two enormous fingers on the carpet. Purple polish and a gold star on the nearest nail.'
  ][n],view);
}

function workbench(){
  const wall=box(0,0,240,116,'#e5b174')+times(18,i=>box(14*i,0,1,72,'#d59778'))+
    box(0,71,240,45,'#97614f')+box(0,74,240,42,'#ba7853')+times(5,i=>box(0,81+8*i,240,1,'#aa654f'))+
    ink('M0 0H99L65 70H0Z','#f4c985')+
    ink('M16 73L25 14H29L21 73M23 13L44 8L45 11L23 17Z','#80505a')+box(12,70,19,4,'#743d53')+
    ink('M40 5L53 7L61 17L33 23Z','#3c7976')+ink('M34 23L61 17L55 22L38 26Z','#fff2bc');
  const room=box(29,91,157,8,'#743d4c')+box(32,94,152,3,'#ffc980')+box(39,44,135,46,'#663b51')+
    box(41,46,131,43,'#739790')+times(22,i=>box(41+i*6,46,2,43,'#66918b'))+
    times(3,i=>at(49+47*i,50,box(-2,-2,21,34,'#3f3040')+box(0,0,17,31,'#82514e')+box(2,2,13,13,'#eab66c')+
      box(8,2,1,13,'#613c47')+box(3,19,6,1,'#522c36')+box(13,20,2,2,'#ffd966')))+
    box(39,42,136,3,'#ffdfa0')+ink('M41 45L31 36H164L175 45Z','#b97c61')+
    ink('M40 45L32 36V95L40 81ZM174 45L184 34V94L174 81Z','#844556')+
    ink('M40 81H174L184 94H31Z','#ecab66')+ink('M52 82H164L171 91H46Z','#b44449')+box(52,89,113,1,'#ffb55e')+
    ink('M67 83H74V86H70V87H65V84H67Z','#7d3745')+
    box(70,54,4,10,'#4e4256')+box(71,55,2,7,'#fff1a8')+box(136,54,4,10,'#4e4256')+box(137,55,2,7,'#fff1a8')+
    ink('M160 85V77H157V72H160V70H162V73H164V78H162V85Z','#40233c');
  const hand=ink('M93 33L107 13L128 0H238L206 36L158 53L138 56L112 47Z','#872f53')+
    ink('M97 34L106 17L133 0H231L208 30L176 45L147 53L126 47Z','#c86968')+
    ink('M98 34L111 15L133 0H231L189 27L135 42Z','#f79b79')+
    ink('M107 27L117 16L142 4L170 1L153 7L116 23Z','#ffd4a3')+
    at(88,28,fingers(true),.59)+
    ink('M155 0H240V40L209 47L175 51L162 34Z','#5b3769')+
    ink('M158 0H240V30L200 40L174 42Z','#ad6d99')+
    times(5,i=>at(163+4*i,i*9,spark(0,0,'#ffcf93')));
  const desk=box(8,103,148,9,'#fbd991')+times(37,i=>box(11+4*i,103,1,i%4?3:6,'#8e5d43'))+
    ink('M161 107L219 94L226 97L169 111L154 110Z','#7e4652')+ink('M168 106L219 94L224 96L169 109Z','#f75453')+
    box(193,62,28,31,'#9b4865')+box(190,60,34,5,'#f9d99b')+box(190,91,34,5,'#f9d99b')+
    times(7,i=>box(195,68+3*i,22,1,'#dc7380'))+
    box(12,85,11,12,'#8f797c')+box(10,95,15,3,'#dbccc3')+box(13,85,4,10,'#d6c6b6')+
    times(3,i=>box(14,86+3*i,2,1,'#857381'));
  return art(240,116,'A hand with a gold star on its purple nail walks two fingers on the red runner of a tabletop model. A very small figure stands by the right door.',wall+room+hand+desk);
}
function park(){
  const far=ink('M31 0H135L107 15L100 39L92 56L72 61L61 54L60 42L67 29L42 25Z','#26192e')+
    ink('M37 0H122L103 13L91 40L79 49L66 45L71 28L87 12L55 23Z','#774559')+
    ink('M74 28L92 5L106 0L89 18L82 33Z','#c48278');
  const near=ink('M122 0H213L192 26L180 49L165 59L146 55L137 43L136 29L140 12Z','#251b37')+
    ink('M129 0H209L183 30L176 48L164 55L148 52L140 41L139 29L145 13Z','#905267')+
    ink('M143 0H191L178 18L172 27L151 32L143 24L149 12Z','#c08182')+
    ink('M142 32L150 22L163 20L176 27L175 41L166 51L152 48L144 42Z','#431f4c')+
    ink('M146 32L151 25L162 23L173 28L172 40L165 48L154 46L147 40Z','#793f82')+
    ink('M148 33L152 26L159 25L154 30L152 39L149 38Z','#cc93bf')+star(162,36,1.4);
  return art(240,116,'Thimble Court seen across the park. A colossal hand with the same gold star on its nail is lifting the roof of the actual building.',
    sky()+far+roofs(80)+at(24,21,court(false),.8)+box(79,35,84,5,'#100d22')+box(83,38,74,1,'#ffd283')+
    ink('M78 32L162 26L164 33L78 38Z','#5f415d')+ink('M78 32L162 26L164 29L78 35Z','#cda3a0')+near+
    box(0,106,240,10,'#0b1325')+times(13,i=>at(i*21-5,107-(i*17%3),disc(1,1,7,'#101a2d')+box(0,-6,3,1,'#293948'))));
}
function theatre(inside){
  const sill=box(0,0,240,5,'#4e3046')+box(0,5,240,2,'#ac7061')+
    times(2,i=>at(i?224:0,0,box(0,0,16,116,'#623b48')+box(2,0,4,116,'#a6665a')+box(11,0,2,116,'#855355')))+
    box(0,100,240,16,'#60374b')+box(0,101,240,3,'#f1ba84')+box(0,105,240,4,'#a55e59')+
    box(15,86,210,4,'#6e3f4a')+box(15,86,210,1,'#e1a271')+
    ink('M28 0L42 15L48 43L46 62L34 71L41 95L38 102H0V0ZM214 0L201 10L192 40L198 61L207 66L200 90L203 101H240V0Z','#85365c')+
    ink('M24 0L38 29L40 52L35 59L26 40L20 27L27 57L21 83L18 100H4L14 65L7 13ZM209 0L202 27L200 48L204 58L214 33L211 57L215 70L223 100H233L221 60L230 10Z','#bf5261')+
    box(4,61,36,6,'#dfa355')+box(201,61,36,6,'#dfa355')+box(5,62,33,1,'#ffe491')+box(202,62,33,1,'#ffe491')+
    ink('M54 101L51 89H68L65 101Z','#ae5146')+ink('M58 90L53 82L47 79L54 77L60 86L59 71L64 74L63 84L70 79L76 81L62 89Z','#24564f')+
    box(50,87,19,3,'#e58453')+box(166,93,13,8,'#e9b55b')+box(167,93,11,2,'#b06944')+box(179,94,4,6,'#e9b55b')+box(179,95,3,3,'#543242');
  const stage=times(2,i=>at(i?231:0,0,box(0,0,9,116,'#4a183d')+times(7,k=>disc(4,8+16*k,2,'#ffec93'))))+
    box(9,110,222,6,'#4a183d')+times(14,i=>at(i*16+8,110,ink('M0 0L8 6L16 0Z','#e74e77')))+
    ink('M21 100L23 73L25 100M204 95L207 69L210 95M207 70L207 66H221L214 70L221 73H208Z','#0a1028')+
    ink('M23 72Q115 93 207 72V73Q115 94 23 73Z','#31203e')+
    times(11,i=>at(28+i*17,74+Math.round(9*Math.sin(i/3.2)),ink('M-7 0H7L0 7Z',i%2?'#f54779':'#f8cb4f')));
  return art(240,116,`${inside?'Through a tiny kitchen window':'Above a theatre of paper rooftops'}, ${skyName()}.`,
    sky(true)+roofs(95)+(inside?sill:stage));
}
function envelope(open){
  return art(36,28,'A little airmail envelope',box(2,10,32,17,'#4a3246')+
    (open?ink('M2 10L18 0L34 10Z','#936467')+box(6,5,24,16,'#fff6b8')+box(10,9,16,1,'#c27f67')+box(10,12,11,1,'#c27f67'):'')+
    ink('M3 11L18 18L33 11V26H3Z','#e5b075')+ink('M3 26L18 15L33 26Z','#ffe4a3')+
    (open?'':ink('M3 11H33L18 20Z','#fff2c8'))+box(16,17,5,5,'#a53058'));
}
function badge(toy){
  if(!toy)return envelope(true);
  return art(36,28,'Ringed planet',box(0,0,36,28,'#331c59')+spark(5,5)+spark(30,21)+
    disc(18,14,9,'#fe8c6a')+ink('M9 10L22 7L26 10L9 16Z','#ffd569')+ink('M10 13Q-5 24 16 17Q39 9 25 9Q45 9 16 19Q-8 26 10 13Z','#fff8a4'));
}

const address='www.shoalnet.net/~thimble/';
const startLink=()=>L('adHub','Thimble Court');
const hallLink=()=>L('adHall','Look through No. 7 »');
const toyLink=()=>L('adSky','Sky in a Tin');
const cases=()=>has(SEVEN)?hallLink():L('adHub','Try the kitchen lights »');
layouts.adCourt=(_,html)=>`<div class="adBook">
  <header><span>Bellwether Bay &nbsp; / &nbsp; Residents’ Association</span>
    ${L('adHub','<b>Thimble Court</b>','adMast')}
    <small>• &nbsp; Established 1964 &nbsp; • &nbsp; Online since 1999 &nbsp; •</small>
  </header>
  <nav aria-label="Thimble Court">${L('adHub','The building')} <i>✦</i> ${L('adNotes','Noticeboard')} <i>✦</i> ${toyLink()}</nav>
  ${html}
  <footer>Website by pipette, 2A &nbsp; · &nbsp; ${L('forum','Bay forums')} &nbsp; · &nbsp; ${L('directory','Regional directory')} &nbsp; · &nbsp; ${L('home','Low Tide')}</footer>
</div>`;
page('adHub',address,'Thimble Court • After dark','adCourt',()=>{
  const dark=has(DARK);
  return `<div class="adYard"><section>
    <h1>How many windows do you see?</h1>
    ${act('adSwitch',street()+`<span><i aria-hidden="true">${dark?'○':'●'}</i> ${dark?'Turn the kitchens back on':'Switch off all six kitchen lights'}</span>`,'','adSwitch')}
    <div id="adCaption" class="adResult">${dark?
      `<b>Seven.</b> See the one waving? That’s a solid brick wall between my kitchen and Rue’s. <strong>${hallLink()}</strong>`:
      (has(SEVEN)?`<b>It’s gone.</b> I saved the pictures I took from inside. <strong>${hallLink()}</strong>`:
      'There are six flats and we each get one kitchen. Now try the switch. <em>— pipette</em>')}</div>
  </section>
  <aside class="adNeighbors">
    <h2>On the landing</h2>
    <p><b>28 Aug ’04</b><br>Somebody’s poked a hole in the plaster on the second floor. Yes, it was me.</p>
    ${L('adNotes',badge(false)+'<span>Noticeboard<br><small>3 tenant disputes</small></span>','adTicket')}
    ${L('adSky',badge(true)+'<span>Sky in a Tin<br><small>Make a sky!</small></span>','adTicket adToyTicket')}
    ${has(STAR)?`<p>${L('adMini','Rue’s photos of the hand »')}</p>`:''}
    ${has(POST)?`<p>${L('adTiny','A letter for the weather department »')}</p>`:''}
  </aside></div>`;
},{tags:'apartments horror ghost house puzzle tenants lights seventh window'});

function mail(i,name,body,label,answer){
  const open=has(MAIL[i]);
  return `<article><h2>${name}</h2><p>${body}</p>
    ${act('adMail',envelope(open)+`<span>${open?'Fold the reply':label}</span>`,i,'adFold')}
    ${open?`<div class="adLetter" id="adLetter${i}">${answer}</div>`:''}</article>`;
}
page('adNotes',address+'notices.htm','Thimble Court • Please stop posting seeds','adCourt',()=>`
  <div class="adNotices"><h1>Noticeboard</h1>
  ${mail(0,'Mrs Orpin, 1A','Another envelope with one poppy seed in it. That makes four. Can the joker in 2B please pack it in?','Read the writing on the seed',
    `<b>RENT FOR AUGUST</b><br>Flat 1A, small. Sorry this is late.<p><em>Mrs Orpin adds</em> &nbsp; Rue, I owe you an apology. I’ve put the last three months on a roll.</p>`)}
  ${mail(1,'Dot, 3B','Whoever hung that enormous fish over the washing lines, you made my mother faint.','Read Mum’s correction',
    `I did a cartwheel. You’ve never seen me do one because you never come round. <p>Let me know when ${L('adSky','the fish')} is coming back.</p>`)}
  ${mail(2,'Rue, 2B','Pip, please quit tapping on that wall. You’re making my little chairs walk across the table.','See what Pip found',
    `I stopped at midnight. I’ve got my ear against the wall now. It’s still doing it. <p>${cases()}</p>`)}
  </div>`);

layouts.adHole=(_,html)=>`<div class="adDarkroom">
  <header><b>SMALL HOURS</b><span>pipette’s photo log &nbsp; / &nbsp; 28.08.04</span></header>
  ${html}
  <footer>${L('adHub','« Back to the yard')} &nbsp; · &nbsp; ${L('adNotes','Tenant replies')} &nbsp; · &nbsp; ${L('photos','Mira’s photo album')}</footer>
</div>`;
page('adHall','www.shoalnet.net/~smallhours/no7.htm','Small Hours • Inside No. 7','adHole',()=>{
  if(!has(SEVEN))return `<h1>No light on the film.</h1><p>${cases()}</p>`;
  const n=frame();
  const text=[
    has(WIDE)?'I printed the first shot again. <b>That’s my left eye in the glass.</b> I had it shut when I took this.':
      'On our side the window is the size of a stamp. I put my lens against it. That’s our hall. Even the stain on the runner.',
    'Two legs came in through the door. They bent in about six places. The feet made a noise like somebody tapping on a fish tank.',
    'The foot had a fingernail.<br><b>I put that little gold star on Rue’s nail after tea.</b>'
  ][n];
  return `<div class="adRollbar"><h1>Inside No. 7</h1><span>0${n+1} / 03</span></div>
    <div class="adNegative">${landing(n)}</div>
    <div id="adCaption" class="adStory">${text}</div>
    <div class="adDevelop">
      ${n===2?L('adMini','See Rue’s side of this »','adMore'):''}
      ${act('adFrame',n===2?'Start again':'Next picture »','next',n===2?'adAgain':'adMore')}
      ${n?act('adFrame','« Previous','back','adAgain'):''}
    </div>
    <div class="adSounds">${act('adKnock','▶ Hear the taps','','adPlay')}<span><b>0:03</b> &nbsp; Tap-tap … tap. A pause. The same three taps come back an octave lower.</span></div>`;
},{requires:()=>has(SEVEN)});

layouts.adCraft=(_,html)=>`<div class="adScraps"><header>✿ &nbsp; rue’s little things &nbsp; ✿</header>
  ${html}
  <footer>${startLink()} &nbsp; ♥ &nbsp; ${L('adNotes','My neighbours')} &nbsp; ♥ &nbsp; ${L('links','Mira’s links')}</footer>
</div>`;
page('adMini','www.shoalnet.net/~rue/oneinch.htm','Rue’s Little Things • One inch to the foot','adCraft',()=>{
  if(!has(STAR))return `<h1>Which photograph?</h1><p>${cases()}</p>`;
  const wide=has(WIDE);
  return `<h1>${wide?'I was still in 2B.':'I can explain the hand.'}</h1>
    <figure class="adPrint">${wide?park():workbench()}<figcaption>${wide?'Dot’s picture from the park':'My entry for the miniature show'} &nbsp; / &nbsp; 12:48 am</figcaption></figure>
    <div id="adCaption" class="adExplain">${wide?
      'That’s my nail lifting the roof off our building. <b>How many times did we make this house?</b>':
      'I was walking my fingers down the hall of my model. Pip, that little window in our wall looks right into it.'}</div>
    ${act('adWide',wide?'« Back to my worktable':'See what Dot caught at the same minute »','','adDevelopPhoto')}
    <p class="adPS">${wide?`P.S. I made a ${L('adSky','toy sky for the model')}. Please tell me it only works on the model.`:
      `Compare it with ${L('adHall','Pip’s pictures')}.`}</p>
    ${wide?`<p class="adPS"><b>Update!</b> ${L('adHall',frame()?'Go back to the first picture on Pip’s site »':'Pip’s first picture has changed »')}</p>`:''}`;
},{requires:()=>has(STAR)});

layouts.adTheatre=(_,html)=>`<div class="adTin">
  <header><span>★ &nbsp; RUE’S CUT-OUTS &nbsp; ★</span><h1>Sky in a Tin</h1></header>
  ${html}
  <footer>${L('adHub','Look up from the yard')} &nbsp; ✦ &nbsp; ${L('adNotes','Feedback')} &nbsp; ✦ &nbsp; ${L('links','More things to click')}</footer>
</div>`;
page('adSky','www.shoalnet.net/~rue/skytin.htm','Sky in a Tin • A pocket planetarium','adTheatre',()=>{
  const skyLabel=skies[wheel(SKY)][0],moonLabel=moons[wheel(MOON)];
  const labels=[['Sky',skyLabel],['Moon',moonLabel.replace(/^an? /,'')],['Moths',has(MOTHS)?'out':'asleep']];
  return `<p class="adToyIntro">Three strips of film and a biscuit tin. Click a wheel to change the sky!</p>
    <div class="adProscenium">${theatre(false)}</div>
    <div class="adWheels">${labels.map(([label,value],i)=>act('adRoll',`<b>${label} »</b><span>${value}</span>`,i,'adWheel')).join('')}</div>
    <div class="adDispatch" id="adCaption">
      ${has(POST)?
        `${has(WHALE)?'The little tenants have put a whale in the sky. Turn a wheel to get your sky back.':`Pip says there’s ${skyName()} over ${L('adHub','the real building')}, too.`}
          ${L('adTiny',envelope(true)+'<b>A note came out of the tin »</b>','adPostmark')}`:
        'Made for the roof of a very small house. &nbsp; <i>32 skies to try!</i>'}
    </div>`;
},{tags:'toy weather maker stars planets fish after dark'});

layouts.adPost=(_,html)=>`<div class="adSmall">
  <header>✦ &nbsp; The Small Post &nbsp; ✦</header>
  ${html}
  <footer>${toyLink()} &nbsp; · &nbsp; ${startLink()} &nbsp; · &nbsp; ${L('directory','All of Bellwether Bay')}</footer>
</div>`;
page('adTiny','www.shoalnet.net/~thimble/small/sky.htm','The Small Post • To the weather department','adPost',()=>{
  if(!has(POST))return `<h1>Nothing through the slot yet.</h1><p>${L('adSky','Turn a wheel on the sky machine »')}</p>`;
  const wishes=[
    'We’ve hooked a swing on the bottom point of the moon.',
    'Thank you for the planet. Someone’s gone out on the ring with a pair of skates.',
    'The fish has been looking in all our windows. It thinks we’re in a bowl.',
    'Would you mind asking the eye to blink? We’ve been waiting for a chance to change.'
  ];
  const details=['We can see the stars in the teaspoon drawer.','The milk has gone the colour of peaches.','Everything smells of chewing gum.','The thunder rattles our teeth.'];
  return `<h1>Dear Weather Department,</h1>
    <div class="adSill">${theatre(true)}</div>
    <div class="adNote" id="adCaption">${has(WHALE)?
      (has(WIDE)?'There. Six little houses, one for each family. In case the big hand comes back for your roof.':'There. Six little houses, one for each family. We left the windows open. Wave if you can see us.') :
      `${wishes[wheel(MOON)]} ${has(MOTHS)?'Also, one of your moths has landed on the school.':details[wheel(SKY)]} <b>Can we take a turn?</b>`}
      <p>With love from 1A, small</p>
    </div>
    ${act('adWhale',has(WHALE)?'Give me my sky back':'Let the little tenants make a sky »','','adReply')}
    ${has(WHALE)?`<p class="adLook">${L('adHub','See it over Thimble Court »')}</p>`:''}`;
},{requires:()=>has(POST)});
})();
