/* After Hours. One tick is a tenth of a second. Source time survives a splice. */
const Night = (() => {
  const people=['Mara','Leo','Cleo','Dev']
  const notes=['Bride','Groom','Maid of honor','Best man']
  const scoreNames={tension:'Noir',romance:'Velvet',comedy:'Capers',none:'Silence'}
  const kinds={talk:'On set',booth:'Confessional',proof:'Evidence',look:'Reaction',dinner:'Dinner'}
  const raw=[
    ['deny',2,'booth','Under oath','anger','00:36','Cleo is answering the question “Did you kiss Leo?”',
      ['I',5],['never',7],['kissed Leo.',14],['They paid me',13],['to walk in.',13]],
    ['door',0,'hall','Room 409','shock','23:19','Mara finds a duplicate key tucked inside the wedding program.',
      ['Why did you take',13],['my husband upstairs?',18]],
    ['song',1,'suite','Behind closed doors','guilt','23:26','Leo had booked a surprise session for Mara’s wedding song.',
      ['I spent the night',14],['with Cleo.',11],['We were recording',14],['your song.',10]],
    ['smile',2,'roof','Private joke','laugh','22:40','Cleo is laughing at a joke about the ice sculpture, well before the walk.', ['A knowing smile',15]],
    ['card',-1,'card','The keycard','cool','23:21','The reverse of the card identifies the room. Keep the flip to show it.',
      ['Room 409',16],['Audio suite',22]],
    ['paid',2,'booth','Name your price','guilt','00:42','Cleo agreed to a staged entrance. She was never paid to kiss anyone.',
      ['Production offered me',16],['five thousand',11],['to stage that entrance.',19],['So I did it.',12]],
    ['invoice',-1,'invoice','Petty cash','cool','00:51','Dev photographs an invoice that production left in the printer.',
      ['Payment',18],['Payer & purpose',20]],
    ['takes',3,'hall','The witness','side','23:27','Dev saw the director reset the lift. The third take is the one that aired.',
      ['They did it',10],['three times.',11],['The walk, I mean.',14],['For the camera.',12]],
    ['stare',0,'roof','Dead silence','anger','22:58','Mara is watching her veil float away in the pool.', ['A long stare',15]],
    ['clock',-1,'clock','Corridor camera','cool','23:16','A slate enters the security picture. Its take number matters.',
      ['23:16',18],['Take 03',20]],
    ['secret',1,'booth','Keep it quiet','worry','00:29','The surprise song was a cover of the first tune they danced to.',
      ['I told her',9],['to keep it a secret.',15],['Mara hadn’t heard',14],['the song yet.',11]],
    ['vow',0,'booth','No more takes','soft','01:05','Mara speaks directly to the director after everyone else has gone home.',
      ['I trust Leo.',12],['I don’t trust',12],['the people behind',12],['that camera.',11]],
    ['blink',1,'hall','Averted eyes','guilt','22:53','Leo is checking his reflection in the lift doors.', ['A nervous glance',14]],
    ['nod',3,'roof','One slow nod','deadpan','22:45','Dev is agreeing to another tray of canapés.', ['A quiet nod',12]],
    ['orders',3,'booth','The call sheet','shock','01:08','A production note instructs the crew to leave Leo out of the plan.',
      ['The director wrote,',15],['“Get her to lead him in.',20],['Don’t tell the groom.”',19]]
  ]
  const all=raw.map(([id,who,spot,title,mood,time,context,...bits])=>{
    let length=0
    const parts=bits.map(([words,size],index)=>{
      const part={words,size,index,start:length}
      length+=size
      return part
    })
    const kind=who<0?'proof':spot==='booth'?'booth':bits.length===1?'look':'talk'
    return {id,who,spot,title,mood,time,context,parts,length,kind,full:(1<<bits.length)-1}
  })
  const media=Object.fromEntries(all.map(s=>[s.id,s]))
  // A reel identifies an episode's actual closing shot. Earlier groups give
  // Game.clips the exact previous cast decisions that produced that footage.
  function dinner(tape){
    if(typeof tape!=='string'||tape.length>15||!/^(?:[0-9][0-3][0-3](?:[012][0-9]|30)){1,3}$/.test(tape))return []
    const history=[],reels=[]
    for(let i=0;i<tape.length;i+=5){
      const episode=i/5,id='reel'+tape.slice(0,i+5)
      const angle=Game.angles[+tape[i+1]],target=+tape[i+2]
      if(!media[id]){
        const original=Game.clips({episode,history})[+tape[i]]
        const {who,title,mood,base,line}=original
        const length=Math.round(base*10),time='EP 0'+(episode+1)
        const context='You closed “'+Game.titles[episode]+'” on this shot. '+original.context
        const parts=[{words:line||title,size:length,start:0,index:0}]
        media[id]={id,who,title,spot:'dinner',time,mood,context,parts,length,kind:'dinner',full:1,
          original,episode,angle,target,hold:Number(tape.slice(i+3,i+5))}
      }
      history.push({angle,target})
      reels.push(media[id])
    }
    return reels
  }
  const limit=10
  const shot=(id,mask=media[id].full,hold=media[id].hold??4)=>({id,mask,hold,accent:false,hit:-1,quiet:false,cover:'',coverMask:0,lead:0,tail:0})
  const fresh=()=>({cut:[shot('door'),shot('deny',7),{...shot('blink',1,7),accent:true},shot('song',3)],score:'tension'})
  const equals=(a,b)=>a.cut.length===b.cut.length&&a.score===b.score&&a.cut.every((x,i)=>Object.keys(x).every(k=>x[k]===b.cut[i][k]))
  const has=(s,n)=>!!(s.mask&(1<<n))
  const otherTake=s=>s.id==='deny'?'paid':s.id==='paid'?'deny':''
  function seam(left,right){
    if(!left||!right||otherTake(left)!==right.id||left.hold>4)return ''
    const last=left.parts.at(-1),first=right.parts[0]
    if(left.id==='deny'&&last.index===3&&first.index===1){
      if(has(right,2))return 'staged'
      if(has(left,0)&&has(left,2)&&!has(left,1))return 'price'
      return 'amount'
    }
    if(left.id==='paid'&&last.index===1&&first.index===4)return 'walk'
    return ''
  }
  function normalize(data) {
    if(!data||typeof data.score!=='string'||!Object.hasOwn(scoreNames,data.score)||!Array.isArray(data.cut)||data.cut.length>limit)return null
    const cut=[]
    for(const input of data.cut){
      if(!input||typeof input.id!=='string')return null
      if(input.id.startsWith('reel')&&!Object.hasOwn(media,input.id))dinner(input.id.slice(4))
      if(!Object.hasOwn(media,input.id))return null
      const {id,mask,hold,cover,accent,lead=0,tail=0,quiet=false,hit=-1}=input
      const src=media[id]
      if(!Number.isInteger(mask)||mask<1||mask>src.full||!Number.isInteger(hold)||hold<0||hold>(src.kind==='dinner'?30:25))return null
      if(typeof accent!=='boolean'||typeof cover!=='string'||(cover&&(media[cover]?.kind!=='look'||src.kind!=='booth')))return null
      if(typeof quiet!=='boolean'||!Number.isInteger(hit)||hit< -1||hit>=src.parts.length)return null
      const active=src.parts.filter(p=>has(input,p.index))
      const [front,back]=[active[0].size,active.at(-1).size]
      if(![lead,tail].every(n=>Number.isInteger(n)&&n>=0)||lead>front-3||tail>back-3||(active.length===1&&lead+tail>front-3))return null
      // Earlier saves only had a full-shot overlay. A range uses source bits,
      // so removing and restoring a word inside it keeps the picture in sync.
      const range=cover?(input.coverMask??src.full):0
      if(!Number.isInteger(range)||range<0||range>src.full)return null
      const coverMask=(range&mask)?range:0
      cut.push({id,mask,hold,accent:accent&&!quiet,hit:accent&&!quiet&&hit>=0&&has(input,hit)?hit:-1,quiet,cover:coverMask?cover:'',coverMask,lead,tail})
    }
    return {score:data.score,cut}
  }
  function compile(draft) {
    let ticks=0
    const shots=draft.cut.map((s,index)=>{
      const src=media[s.id],start=ticks
      const parts=src.parts.filter(p=>has(s,p.index)).map(p=>({...p}))
      let line=[],rollAt=null
      parts.forEach((p,i)=>{
        const left=i===0?s.lead:0,right=i===parts.length-1?s.tail:0
        p.in=p.start+left;p.out=p.start+p.size-right
        p.at=ticks;p.duration=p.out-p.in
        p.covered=!!(s.cover&&(s.coverMask&(1<<p.index)))
        if(!p.covered)rollAt=null
        else if(rollAt===null)rollAt=ticks
        p.rollAt=rollAt
        ticks+=p.duration
        line.push(p)
        if(/[.?!…][”"]?$/.test(p.words)||i===parts.length-1){
          const sentence=line.map(v=>v.words).join(' ')
          for(const bit of line)bit.caption=sentence
          line=[]
        }
      })
      const spoken=ticks-start
      ticks+=s.hold
      const hitAt=parts.find(p=>p.index===s.hit)?.at??start
      return {...s,src,index,start,parts,spoken,end:ticks,duration:ticks-start,hitAt}
    })
    for(let i=1;i<shots.length;i++){
      const a=shots[i-1],b=shots[i]
      const link=seam(a,b)
      if(!link)continue
      a.outgoing=b.incoming=link
      const front=link==='walk'?a.parts.filter(p=>p.index<2):a.parts.slice(-1)
      const back=link==='walk'?b.parts.slice(0,1):b.parts.filter(p=>p.index<3)
      const line=[...front,...back].map(p=>p.words).join(' ').replace(/\.?$/,'.')
      for(const p of [...front,...back])p.caption=line
    }
    return {shots,ticks,marks:shots.map(s=>({at:s.hitAt/10,kind:s.src.kind,accent:s.accent,quiet:s.quiet,start:s.start/10,end:s.end/10}))}
  }
  function at(sequence,position) {
    if(!sequence.shots.length)return null
    const t=Math.max(0,Math.min(position,sequence.ticks))
    const s=sequence.shots.find(x=>t<x.end)||sequence.shots.at(-1)
    const p=s.parts.find(x=>t<x.at+x.duration)||s.parts.at(-1)
    const local=t-s.start,rest=local>=s.spoken
    const sourceTime=(p.in+Math.max(0,Math.min(p.duration-.01,t-p.at)))/10
    const picture=p.covered?media[s.cover]:s.src
    const pictureTime=p.covered?(t-p.rollAt)/10:sourceTime+(rest&&s.src.kind!=='proof'?(local-s.spoken)/10:0)
    const silent=s.src.kind==='look'||s.src.kind==='proof'||(s.src.kind==='dinner'&&!s.src.original.line)
    return {s,p,local,rest,sourceTime,picture,pictureTime,caption:rest||silent?'':p.caption}
  }
  // Split on a source phrase, never halfway through a syllable. The two
  // pieces have the same total length and only one head sting and tail hold.
  function split(draft,index,before){
    if(draft.cut.length>=limit||!draft.cut[index])return null
    const cut=draft.cut.slice(),s=cut[index]
    const left=s.mask&((1<<before)-1),right=s.mask&~left
    if(!left||!right||!has(s,before))return null
    const later=s.accent&&s.hit>=before
    cut.splice(index,1,{...s,mask:left,hold:0,tail:0,accent:s.accent&&!later},{...s,mask:right,lead:0,accent:later})
    return normalize({...draft,cut})
  }
  // A cutaway between two fragments of a single sentence still sounds like
  // one statement. Reconstruct that line before interpreting its meaning.
  function statements(shots){
    const lines=[]
    for(const s of shots){
      if(s.src.kind==='look')continue
      const last=lines.at(-1)
      const gap=s.start-(last?.spokenEnd??0)
      if(last?.id===s.id&&last.parts.at(-1).index<s.parts[0].index&&
        gap<=(s.src.kind==='proof'?0:26)){
        last.parts.push(...s.parts)
        last.index=s.index
        last.hold=s.hold
        last.spokenEnd=s.start+s.spoken
        last.mask|=s.mask
      }else lines.push({...s,parts:s.parts.slice(),spokenEnd:s.start+s.spoken})
    }
    return lines
  }
  function omitted(sequence){
    return statements(sequence.shots).reduce((n,s)=>n+s.src.parts.length-s.parts.length,0)
  }
  function readable(s){
    const reveal=s.parts.find(p=>p.index===1)
    return !!reveal&&reveal.duration+s.hold>=9
  }
  function diagnose(s){
    const keep=(...idx)=>idx.every(i=>has(s,i))
    if(s.id==='deny'&&keep(0,2)&&!keep(1))return 'The denial now sounds like an admission.'
    if(s.id==='deny'&&keep(0,1,2))return 'The denial is intact.'
    if(s.id==='paid'&&keep(0,1,2))return 'The payer, amount and reason are all on record.'
    if(s.id==='song'&&keep(0,1)&&!keep(2,3))return 'The reason they were alone is missing.'
    if(s.id==='takes'&&keep(0,1)&&!keep(2))return 'Viewers will have to guess what happened three times.'
    if(s.id==='secret'&&keep(0,1)&&!keep(2,3))return 'The secret has no explanation.'
    if(media[s.id].kind==='proof')return !keep(1)?'The cut ends before the reveal.':readable(s)?'There’s time to read the reveal.':'Hold the reveal for at least 0.9s to let it register.'
    if(s.cover)return 'The voice continues over a reaction filmed earlier.'
    return media[s.id].context
  }
  function report(draft){
    const {shots,ticks}=compile(draft)
    const quiet=shots.filter(s=>s.quiet).reduce((n,s)=>n+s.duration,0)
    const score=quiet===ticks?'none':draft.score
    const lines=statements(shots)
    const shown=(s,...ids)=>ids.every(i=>has(s,i)&&(s.src.kind!=='proof'||i!==1||readable(s)))
    const lastMatch=matches=>lines.findLast(matches)?.index??-1
    const find=(id,...parts)=>lastMatch(s=>s.id===id&&shown(s,...parts))
    const denial=find('deny',0,1,2)
    const lie=lastMatch(s=>s.id==='deny'&&shown(s,0,2)&&!shown(s,1))
    const song=Math.max(find('song',2,3),find('secret',2,3),find('card',1))
    const bought=shots.findLastIndex(s=>s.incoming==='price')
    const joined=shots.findLastIndex(s=>s.incoming==='staged'||s.incoming==='walk')
    const pay=Math.max(find('invoice',1),find('paid',0,1,2),joined)
    const setup=Math.max(find('clock',1),find('takes',1,2,3),find('orders',0,1))
    const evidence=[song,pay,setup].filter(i=>i>=0).length
    const reasons=[]
    let doubt=0,misquotes=0,accents=0
    const covers=[]
    const reprise=shots.findLast(s=>s.src.kind==='dinner')?.src
    const attacks=[0,0,0,0]
    if(reprise){
      doubt+=({scandal:3,honest:-2,comic:0,mystery:1})[reprise.angle]
      if(reprise.angle==='scandal')attacks[reprise.target]+=2
      reasons.push('The last shot of “'+Game.titles[reprise.episode]+'” reminded viewers how they saw '+people[reprise.target]+' at dinner.')
    }
    for(const [i,s] of shots.entries()){
      const prev=shots[i-1]
      const a=s.src.who
      if(s.accent&&score!=='none'){
        accents++
        const reveal=s.src.kind==='proof'&&s.hit===1&&readable(s)
        const confession=s.id==='deny'&&s.hit===2
        doubt+=reveal?-1:confession?3:1
        if(reveal)reasons.push('The music hit as the evidence came into focus.')
        if(confession)reasons.push('The accent under “kissed Leo” made the words linger.')
      }
      if(s.cover){
        const face=media[s.cover].who
        const phrase=s.parts.filter(p=>p.covered).map(p=>p.words).join(' ')
        const hidesJump=s.parts.some((p,i)=>i>0&&s.parts[i-1].index+1!==p.index&&(p.covered||s.parts[i-1].covered))
        const targeted=hidesJump||s.parts.some(p=>!p.covered)
        const weight=targeted?3:2
        doubt+=weight;attacks[face]+=weight
        covers.push({face,phrase,speaker:a,source:s.cover,at:s.index,hidesJump})
      }
      if(s.src.kind==='look'&&prev&&prev.src.who!==a){attacks[a]+=2;doubt+=1+(s.hold>=10?1:0)}
    }
    for(const s of lines){
      const a=s.src.who
      if(s.id==='deny'&&shown(s,0,2)&&!shown(s,1)){misquotes++;doubt+=6;attacks[2]+=6}
      if((s.id==='song'||s.id==='takes'||s.id==='secret')&&shown(s,0,1)&&!shown(s,2)){misquotes++;doubt+=3;attacks[a]+=3}
      if(s.id==='paid'&&shown(s,1)&&!shown(s,2)){doubt+=2;attacks[2]+=2}
      if(s.id==='door')doubt+=2
      if(s.src.kind==='proof'&&!shown(s,1))doubt+=1
    }
    if(bought>=0){
      reasons.push('Two separate answers became “I kissed Leo. They paid me five thousand.”')
      doubt+=5;attacks[2]+=4
    }
    if(joined>=0)reasons.push('The two booth takes link the payment to the walk.')
    const splice=covers.length>0||lines.some(s=>s.mask!==s.src.full)
    const music=Math.round(({tension:3,romance:-2,comedy:-1,none:0}[score])*(1-quiet/Math.max(1,ticks)))
    if(score!=='none'&&quiet)reasons.push('You dropped the score for '+(quiet/10).toFixed(1)+' seconds.')
    const pressure=doubt+music
    const proof=pay>=0&&(setup>=0||song>=0||find('deny',3,4)>=0)
    const lastLie=lie>denial&&lie>Math.max(pay,setup)
    let angle='doubt'
    if(bought>Math.max(denial,pay,setup))angle='price'
    else if(proof&&!lastLie)angle='expose'
    else if(lastLie||(pressure>=8&&misquotes>0&&song<0&&denial<0&&pay<0))angle='fabricate'
    else if(song>=0&&lie<=denial)angle='clear'
    else if(denial>=0&&denial>lie&&pressure<=5)angle='clear'
    if(lie>=0)reasons.push(lie>denial?'Cleo’s “never” is missing from the last admission.':'The later denial contradicts the earlier splice.')
    if(pay>=0)reasons.push('The audience saw that the entrance was paid for.')
    if(setup>=0)reasons.push('A second take or a production order is on record.')
    if(song>=0)reasons.push('The recording session explains the room.')
    if(shots.some(s=>s.src.kind==='proof'&&has(s,1)&&!readable(s)))reasons.push('A reveal flashed past in under 0.9 seconds. Few viewers could read it.')
    for(const v of covers){
      const src=media[v.source]
      reasons.push(people[v.face]+'’s '+src.time+' reaction ran under “'+v.phrase+'”'+(v.hidesJump?' and concealed a cut.':'.'))
    }
    if(!reasons.length)reasons.push('The edit leaves the reason for the visit unresolved.')
    const last=shots.filter(s=>s.src.who>=0).at(-1)
    const blamed=angle==='expose'?2:attacks.some(Boolean)?attacks.indexOf(Math.max(...attacks)):last?.src.who??1
    const heat=Math.min(100,Math.max(9,18+pressure*4+new Set(shots.map(s=>s.id)).size*3+evidence*6))
    return {angle,evidence,heat,cuts:shots.length,misquotes,score,blamed,last:last?.src.who??0,splice,accents,reasons,covers,lie:lie>=0,reprise}
  }
  return {people,notes,scoreNames,kinds,all,media,limit,shot,fresh,normalize,equals,compile,at,report,has,diagnose,split,readable,dinner,otherTake,omitted}
})()
