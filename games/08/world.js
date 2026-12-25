(() => {
  'use strict';
  const DEMO = 'What if the moon is just a shy disco ball?';
  const MAX = 32;
  const kinds = ['echo', 'remix', 'misquote', 'belief'];
  const suggestions = [
    DEMO, 'Every mushroom is a tiny umbrella with retirement plans.',
    'Rain is the sky trying to remember a song.', 'I think the vending machine misses me.',
    'There should be a train for people who just want to wave goodbye.',
    'Clouds are just mountains on their day off.', 'The library has started lending out dreams.',
    'My toaster keeps printing little maps of the ocean.', 'Would a ghost need a library card?',
    'Pigeons have a better public transit map than we do.', 'Every soup has a favorite spoon.',
    'Someone taught the trees to applaud.', 'The ocean sounds like a really big computer fan.'
  ];
  // Slots describe the shape of the map. A person's position is their first appearance.
  const layout = [
    [49,49], [30,30,0], [64,27,0], [72,58,0], [49,78,0], [26,61,0],
    [11,18,1], [49,10,2], [89,41,3], [69,86,4], [11,80,5], [12,45,1],
    [80,12,2], [90,70,3], [30,88,5], [31,6,1], [64,7,2], [89,90,13],
    [60,68,4], [7,62,11], [92,24,12]
  ];
  // Adjacent pathways can compete for second-hand authors. Keep the starter
  // composition consistent while user-run branches respond to hearts and reach.
  const neighbors={7:1,8:2,9:3,11:5,14:4,15:6,16:7,17:9,18:3,19:5,20:8};
  const sample = [
    null,
    ['echo','what if the moon is just a shy disco ball? passing this along because i need everyone to look up.',540],
    ['belief','That would explain why it only comes out after dark.',694],
    ['misquote','Apparently the moon used to work at a nightclub??',865],
    ['echo','“A shy disco ball.” Keeping that one in my pocket for the walk home.',430],
    ['remix','new genre just dropped: lunar house',612],
    ['echo','The whole bakery went outside to check. We are still out here.',275],
    ['remix','one small step for a wallflower. one giant leap for dancekind.',555],
    ['misquote','Wait. They CLOSED the nightclub on the moon?',748],
    ['belief','Sometimes it hides for a month. Stage fright is a serious thing.',429],
    ['remix','lunar house but it’s just crickets and someone trying to parallel park',817],
    ['belief','As a planet, I can confirm the moon has never once made eye contact.',1287],
    ['echo','I looked up. It looked away. I looked away. It looked up.',956],
    ['misquote','so we’re all going to the moon on friday? what’s the dress code',734],
    ['remix','made a flyer for the shy disco ball. doors open at moonrise ✧',1628]
  ];
  const empty = () => Object.fromEntries(kinds.map(k=>[k,0]));
  function hash(value) {
    let n=2166136261;
    for (const ch of value) n=Math.imul(n ^ ch.codePointAt(0),16777619);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    return (n^(n>>>15))>>>0;
  }
  function random(n) {
    return () => {
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return n / 4294967296;
    };
  }
  const clean = s => s.replace(/\s+/gu,' ').trim();
  const cut = (s,max) => Array.from(s).length<=max ? s : Array.from(s).slice(0,max-1).join('')+'…';
  function subject(s) {
    const words = s.match(/[\p{L}\p{N}]+/gu) || [];
    const stop = 'the a be an has for that what who this those this it if is where from want just are only with my yours people i me you your of to and would could should do can on at when every like think really keeps have their us each other trying need or not better out was about started there might all'.split(' ');
    const good=words.filter(w=>!stop.includes(w.toLowerCase()));
    return cut((good.length?good:words).slice(0,2).join(' ').toLowerCase() || 'the signal',30);
  }
  function theme(s) {
    if (/moon|space|star|alien|sunset|planet|night|disco/i.test(s)) return 'moon';
    if (/toast|soup|cheese|bread|pizza|snack|coffee|tea\b|bake|food|cake/i.test(s)) return 'food';
    if (/water|cloud|rain|ocean|bird|mountain|tree|garden|mushroom|frog|flower|sky|forest|sea\b/i.test(s)) return 'nature';
    if (/robot|signal|machine|radio|comput|screen|phone|net|tv\b/i.test(s)) return 'signal';
    return 'dream';
  }
  function make(seed,nonce=0) {
    return {seed,nonce,likes:[],posts:[{id:0,kind:'seed',parent:-1,text:seed,reach:54,hearts:8,phrase:cut(seed,64),time:0}],topic:subject(seed)};
  }
  function fork(run,index) {
    index = Math.max(0,Math.min(run.posts.length-1,Math.trunc(index)));
    return {...run,posts:run.posts.slice(0,index+1).map(p=>({...p})),likes:run.likes.filter(i=>i<=index),
      nonce:hash(run.nonce+'-'+index+'-fork')||1, split:index, demo:false, prediction:null, finalLikes:null,control:undefined,clippings:undefined};
  }
  function stats(r) {
    const counts=empty(), fame=Array(21).fill(0), groups=new Set();
    let reach=0, star=0;
    for (const p of r.posts) {
      reach+=p.reach;
      if (!p.id) continue;
      counts[p.kind]++; fame[p.id]+=p.reach; groups.add(Cast.people[p.id].circle);
    }
    for(const i of r.finalLikes||r.likes) fame[r.posts[i].id]+=250;
    fame[0]=0;
    for (let i=1;i<fame.length;i++) if(fame[i]>fame[star]) star=i;
    return {counts,reach,star,fame,circles:groups.size};
  }
  function choose(list,weight,roll) {
    const values=list.map(weight);
    let at = roll()*values.reduce((a,b)=>a+b,0);
    return list.find((_,i)=>(at-=values[i])<0) ?? list.at(-1);
  }
  function advance(r) {
    const posts=r.posts, turn=posts.length;
    if (turn>MAX) return null;
    const people=Cast.people, seen=posts.map(p=>p.id), demo=r.demo&&sample[turn];
    const roll=random(hash([r.seed,r.nonce,turn,r.likes.join('.')].join('|')));
    const pick=arr=>arr[Math.floor(roll()*arr.length)];
    const lower=r.seed.toLowerCase();
    const available=people.map((_,i)=>i).slice(1).filter(id=>turn<=20?!seen.includes(id):!seen.slice(-4).includes(id)&&seen.filter(a=>a===id).length<3);
    const matches=p=>p.likes.some(t=>lower.includes(t.toLowerCase()));
    const alternate=neighbors[turn];
    const parent=turn<=20?(!demo&&alternate?
      choose([layout[turn][2],alternate],i=>(r.likes.includes(i)?5:1)*(posts[i].reach+550),roll)
      :layout[turn][2]):choose(posts.map((_,i)=>i).slice(1),i=>{
      const p=posts[i];
      return (r.likes.includes(i)?9:1)*(p.reach/800+0.5)*(i>turn-8?2:1)/(1+posts.filter(c=>c.parent===i).length);
    },roll);
    const source=posts[parent], speaker=people[source.id];
    const id=demo ? turn : choose(available.filter(i=>i!==source.id),i=>{
      const p=people[i];
      return 1+(matches(p)?5:0)+(p.friend===source.id?8:0)+(p.rival===source.id?7:0)+(p.circle===speaker.circle?3:0);
    },roll);
    const person=people[id], friend=person.friend===source.id, rival=person.rival===source.id;
    const kind=demo?demo[0]:choose(kinds,k=>{
      return 1+(person.bias===k?5:0)+(friend&&k==='echo'?8:0)+(rival&&k==='misquote'?10:0)
        +(source.kind===k?1.5:0)+(k==='belief'&&matches(person)?3:0)
        +(k==='remix'&&/[!♪✧*]/u.test(r.seed)?3:0)+(k==='misquote'&&r.seed.includes('?')?2:0)
        +(k==='echo'&&r.seed.length<28?3:0);
    },roll);
    let phrase=source.phrase, topic=r.topic;
    if (kind==='misquote') phrase=pick(['the secret '+topic+' club',topic+' after midnight','the great '+topic+' shortage','a second '+topic,topic+' has been cancelled']);
    if (kind==='remix') phrase=pick([topic+' FM','the '+topic+' cinematic universe',topic+' but make it tiny',topic+' on ice',topic+' season']);
    if (demo) phrase=({1:'a shy disco ball',3:'the lunar nightclub',5:'lunar house',8:'a closed nightclub on the moon',14:'the moonrise disco'})[turn]||source.phrase;
    const variant=Math.floor(roll()*10000);
    const tag='#'+topic.split(/\s+/).map(s=>Array.from(s).map((ch,i)=>i?ch:ch.toUpperCase()).join('')).join('').replace(/[^\p{L}\p{N}]/gu,'');
    const write=variant=>Cast.write({id,kind,seed:r.seed,topic,phrase:clean(phrase),parent:{...source,name:speaker.name},turn,variant,repeat:seen.includes(id),friend,rival,tag});
    let text=demo?demo[1]:write(variant);
    if(!demo&&posts.some(p=>p.text===text)){
      // A repeated callback should add something to the joke.
      for(let n=1;n<5&&posts.some(p=>p.text===text);n++) text=write(variant+n);
      if(posts.some(p=>p.text===text))text='@'+speaker.name+' '+text+' '+tag;
    }
    const reach=demo?demo[2]:Math.floor((115+roll()**2*1250+Math.min(550,source.reach*0.23))*(matches(person)?1.35:1)*(r.likes.includes(parent)?1.65:1)*(rival?1.25:1));
    const post={id,kind,parent,text,reach,phrase,hearts:Math.max(1,Math.round(reach*(.028+roll()*.115))),time:posts.at(-1).time+1+Math.floor(roll()*3)};
    if ((demo&&turn===14)||(!demo&&kind==='remix'&&turn-(posts.findLastIndex(p=>p.art))>=6)) {
      post.art=theme(r.seed); post.variant=variant%4;
    }
    posts.push(post);
    if(turn===MAX) r.finalLikes=[...r.likes];
    return post;
  }
  function starter() {
    const r=make(DEMO);r.demo=true;
    for(let i=0;i<14;i++) advance(r);
    return r;
  }
  const goals=[
    {title:'Broken telephone',description:'Get 5 misquotes in one cascade.',hint:'A question mark invites speculation.',test:r=>stats(r).counts.misquote>=5},
    {title:'The fan club',description:'Give a heart to a post that gets 3 direct responses.',hint:'Back an early reply. Hearts draw attention in the second wave.',test:r=>r.likes.some(i=>r.posts.filter(p=>p.parent===i).length>=3)},
    {title:'On repeat',description:'Get 10 echoes in a single timeline.',hint:'Try a very short sentence. Fewer than 28 characters travels well.',test:r=>stats(r).counts.echo>=10},
    {title:'Remix culture',description:'Collect 3 pieces of pixel art in one timeline.',hint:'An exclamation or a musical note gives remixers ideas.',test:r=>r.posts.filter(p=>p.art).length>=3},
    {title:'Small celebrity',description:'Help one character earn 3,500 fame.',hint:'A heart adds 250 fame. A return appearance adds the new audience.',test:r=>Math.max(...stats(r).fame)>=3500},
    {title:'Glitch in time',description:'Finish an alternate timeline with at least 5 beliefs.',hint:'Fork a timeline with a few true believers and see it through.',test:r=>r.split!=null&&r.posts.length>MAX&&stats(r).counts.belief>=5}
  ];
  globalThis.World={DEMO,MAX,layout,neighbors,kinds,suggestions,make,starter,advance,stats,fork,goals,hash,theme,subject};
})();
