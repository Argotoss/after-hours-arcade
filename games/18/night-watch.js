/* A time-coded watch party. All the viewers know is the material in the cut. */
const NightWatch=(()=>{
  const names=['On the sofa','Night desk','One more replay']
  const colors=['#ffc579','#a8f3d9','#e2beff']
  function feed(plan,score){
    const events=[],seen=new Set()
    let alibi=false,invoice=false,staging=false
    for(const s of plan.shots){
      const read=(...bits)=>bits.every(i=>Night.has(s,i))
      const cue=(who,words,part=s.parts[0],delay=4)=>{
        const at=Math.min(s.end-.2,part.at+Math.min(delay,part.duration+s.hold-.3))
        events.push({who,words,at,index:s.index})
      }
      const on=(i)=>s.parts.find(p=>p.index===i)||s.parts[0]
      const prev=plan.shots[s.index-1]
      const key=s.id+'.'+s.mask+'.'+s.cover+'.'+s.coverMask
      if(seen.has(key)){
        cue(2,s.src.kind==='proof'?'Same frame twice. Freeze it. Let me read the small print.':'You ran that twice. Did you think I’d believe it the second time?')
        continue
      }
      seen.add(key)
      if(s.src.kind==='dinner'){
        cue(0,'The dinner! I remember yelling at the television in this exact spot.')
        continue
      }
      if(s.incoming==='price'){
        cue(1,'Five thousand for a kiss? Hang on. Her earrings moved between those words.',s.parts[0],3)
        continue
      }
      if(s.incoming==='staged'||s.incoming==='walk'){
        cue(0,'The fee was for the walk? I’m rewinding the lift footage.',s.parts.at(-1),3)
        invoice=true
        continue
      }
      if(s.src.kind==='proof'){
        const reveal=Night.readable(s)
        if(read(0)&&(!reveal||on(0).duration>=11)){
          if(s.id==='card')cue(0,reveal?'Four oh nine. That’s the room.':'Turn it over! The address is always on the back.')
          if(s.id==='invoice')cue(1,reveal?'That is a deeply suspicious number of zeroes.':'Five thousand. Who wrote the check?')
          if(s.id==='clock')cue(2,reveal?'23:16. Write that down.':'Just as I was getting my glasses out.')
        }
        if(reveal){
          if(s.id==='card'){
            cue(2,invoice?'Audio suite. So they bought a walk to a recording studio.':'AUDIO SUITE. I would like to retract several statements.',on(1),8)
            alibi=true
          }
          if(s.id==='invoice'){
            cue(1,staging?'A staged entrance. And now we know who paid for all the takes.':'The producer paid for the entrance. Who approved the expense?',on(1),8)
            invoice=true
          }
          if(s.id==='clock'){
            cue(0,invoice?'Take three. Did she get paid by the trip?':'TAKE THREE? They had to rehearse walking down a hall?',on(1),8)
            staging=true
          }
        }else if(read(1))cue(2,'I got half a second of that. Can somebody pause it?',on(1),2)
        continue
      }
      if(s.src.kind==='look'){
        const long=s.hold>=10
        const looks={
          blink:alibi?'Even I’d look nervous if you made me sing.':long?'Why are we still on his face? I’m confessing and I wasn’t even there.':'Look at his eyes. He knows something.',
          smile:prev?.id==='door'?'She’s LAUGHING at the bride?':'I want in on whatever joke she’s hearing.',
          nod:long?'That is an awfully long yes.':'Dev agrees. With which bit, exactly?',
          stare:prev?.id==='deny'?'I don’t think Mara bought a word of that.':'Somebody go and take the glass out of her hand.'
        }
        cue(long?1:0,looks[s.id],s.parts[0],Math.min(10,s.duration*.35))
        continue
      }
      if(s.cover){
        const p=s.parts.find(part=>part.covered)
        const opinion={
          smile:'Is that a smile? Right on “'+p.words+'”?',
          blink:'Leo looks like he’d like to leave his own face.',
          stare:'I’ve seen that stare. It means find your own ride home.',
          nod:'Dev nodding over “'+p.words+'” is going in the group chat.'
        }
        cue(2,opinion[s.cover],p,3)
      }
      const prior=events.length
      switch(s.id){
        case 'door':
          cue(0,alibi?'Mara, we know why! Someone tell her.':read(1)?'She said “my husband” like she was reading out a charge.':'Why did you take WHAT? Please let her finish.',on(1))
          break
        case 'deny':
          if(read(0,2)&&!read(1))cue(0,alibi?'A kiss? Wait. I thought we’d cleared him.':'SHE KISSED HIM. Nobody touch the remote.',on(2),3)
          else if(read(1,2))cue(1,'“Never.” I want that in the minutes.',on(1),3)
          if(read(3,4))cue(2,'Did she say they paid her to walk in? Who’s they?',on(4),5)
          break
        case 'song':
          if(read(0,1)&&!read(2,3))cue(0,'“With Cleo.” Can we have the next sentence please?',on(1))
          if(read(2,3)){cue(0,'Oh. A wedding song. My sister is deleting a very long text.',on(3));alibi=true}
          break
        case 'paid':
          if(read(0,1,2)){cue(1,staging?'That’s a lot of money for three short walks.':'Put the producer in that chair next.',on(2),7);invoice=true}
          else if(read(1))cue(2,read(2)?'Five thousand just for walking in? I’m in the wrong line of work.':'Five thousand for what? I need the other half of that sentence.',on(1))
          break
        case 'takes':
          if(read(1,2,3)){cue(1,'The walk. For the camera. This hall needs a union.',on(3));staging=true}
          else if(read(0,1)&&!read(2))cue(0,'THREE TIMES? Sorry, I’m being asked to keep my voice down.',on(1))
          break
        case 'secret':
          if(read(2,3)){cue(2,'It was a song. That is one expensive way to ruin a surprise.',on(3));alibi=true}
          else if(read(0,1))cue(1,'Rule one of keeping a secret. Take the microphone off.',on(1))
          break
        case 'orders':
          if(read(0,1)){cue(2,read(2)?'If the groom didn’t know, who was the director directing?':'“Get her to lead him in.” I’d like the rest of that order.',read(2)?on(2):on(1));staging=true}
          break
        case 'vow':
          if(read(1,2,3))cue(0,'She’s looking straight down the lens. I feel like I owe her an apology.',on(3))
          else if(read(0))cue(0,'She trusts him. Has anyone else here tried that?',on(0))
          break
      }
      if(prior===events.length&&!s.cover){
        if(s.quiet&&score!=='none')cue(1,'They cut the music and suddenly I’m holding my breath.')
        else cue(2,'That felt short. Let '+Night.people[s.src.who]+' finish.')
      }
    }
    // A very fast montage can outrun the room. Keep one legible reaction
    // per beat, preferring a specific cutaway to a simultaneous line reading.
    const distinct=[]
    for(const item of events.sort((a,b)=>a.at-b.at)){
      const previous=distinct.at(-1)
      if(previous&&previous.index===item.index&&item.at-previous.at<8)continue
      distinct.push(item)
    }
    return distinct
  }
  // Three friends under the blue light of the set. Each face has a separate
  // speaking pose and prop, driven by the same clock as the subtitles.
  function sofa(){
    const ink='#1c1331'
    const path=(d,fill,w=1.6,line=ink)=>'<path d="'+d+'" stroke="'+line+'" stroke-width="'+w+'" fill="'+fill+'"/>'
    const pen=(d,w=2,color=ink)=>path(d,'none',w,color)
    const oval=(x,y,rx,ry,fill,w=0,line=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'"/>'
    const dot=(x,y,r,c,w=0)=>oval(x,y,r,r,c,w)
    const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
    const group=(body,t='',attrs='')=>'<g transform="'+t+'" '+attrs+'>'+body+'</g>'
    const star=(x,y)=>group(path('M0 -7Q0 0 5 0Q0 0 0 7Q0 0 -5 0Q0 0 0 -7','#fceaad',0),'translate('+x+' '+y+')')
    const skin=['#ffc090','#ac594a','#f78e7d'],shadow=['#e68165','#773d4b','#d05769']
    const hair=['#873757','#251933','#372c66'],tee=['#fa8556','#63d9ca','#bb95e6']
    const faces=[0,1,2].map(n=>{
      const wig=hair[n],tone=skin[n],shade=shadow[n],fabric=tee[n]
      const curls=Array.from({length:9},(_,i)=>{
        const a=i/8*3.48-.18
        return dot(27*Math.cos(a),-27*Math.sin(a)-2,11+Math.sin(i*3)*2,wig,1.3)
      }).join('')
      const back=n===0?path('M-25 16Q-42 2 -29 -14Q-31 -31 -12 -32Q-1 -44 15 -31Q37 -31 31 -6L35 11L25 20Z',wig):
        n===1?curls+oval(0,-5,33,32,wig):
        path('M-29 31Q-43 19 -33 -11Q-29 -38 3 -36Q32 -36 32 -9L37 34L22 40L-18 37Z',wig)
      const fringe=n===0?path('M-29 -11 Q-19 -41 12 -30Q34 -29 25 -11Q17 -12 12 -20Q10 -15 5 -11L3 -20Q-11 -7 -28 -6Z',wig,0)+pen('M-19 -23Q-12 -30 -4 -28M-14 -17L-8 -20',2,'#df6b64'):
        n===1?dot(-18,-16,10,wig)+dot(-6,-21,10,wig)+dot(7,-22,9,wig)+dot(17,-17,9,wig)+pen('M-25 -28Q-20 -35 -14 -31 M-8 -35Q-5 -39 1 -37',2,'#68598a'):
        path('M-28 1Q-32 -36 4 -33Q30 -35 29 -6Q9 -8 2 -21Q-5 -10 -24 -8L-26 8Z',wig,0)+pen('M-23 -17Q-14 -28 -3 -28M12 -24L18 -19',2,'#625695')
      const features=[-1,1].map(side=>group(
        oval(10,0,6.8,5.1,'#ffecdb',1.25)+oval(10,-1,3.8,4.4,ink)+dot(9,-3,1.05,'#fff')+
        pen('M4 -9 Q10 -12 16 -9',2.2)+oval(17,8,4.2,2.4,shade)+
        (n===1?oval(11,0,10.5,9.5,'#c7ffff21',1.8,'#ffcb71')+pen('M4 -5L8 -7',1.5,'#e1fff6'):''),
        'scale('+side+' 1)')).join('')
      const face=back+dot(-25,5,6,tone,1.6)+dot(25,5,6,tone,1.6)+
        path('M-25 -7Q-24 -28 0 -26Q25 -26 25 -4L23 10Q18 25 0 26Q-20 25 -24 9Z',tone)+
        path('M-23 -4Q-23 13 -14 17Q-4 26 15 18Q2 31 -13 21Q-24 16 -23 -4Z',shade,0)+
        fringe+features+pen('M0 1L-2 7L1 8',1.4,shade)+
        (n===1?pen('M-2 -1H2',2,'#ffcb71')+dot(26,12,2.7,'#ffd678',1.2):'')+
        group(pen(n===2?'M-6 15Q0 11 7 14':'M-6 13Q1 17 7 12',1.7),'','class="closedLip"')+
        group(oval(0,14,6,5,ink)+oval(0,17,3.6,1.8,'#f67884'),'','class="openLip"')
      const chest=path('M-44 76L-40 45Q-37 28 -12 25L0 29L13 24Q39 28 41 48L45 80Z',fabric)+
        path('M-13 22Q-13 37 0 39Q14 36 13 22Z',tone)+
        pen('M-31 34Q-38 42 -37 55M-19 39L-15 44',2.5,'#ffedcd85')
      const popcorn=Array.from({length:10},(_,i)=>dot(-12+i%5*6,Math.floor(i/5)*6+Math.sin(i*4)*2,5,'#ffdb8d',.8)).join('')
      const prop=n===0?group(popcorn+path('M-17 7H17L12 37H-12Z','#fff2c7')+pen('M-11 9L-8 35M0 9V35M11 9L8 35',4,'#e45059'),'translate(9 42) rotate(-8)'):
        n===1?group(oval(13,11,7,7,'none',3,'#f7b76d')+path('M-14 3H13Q16 30 1 30Q-15 30 -14 3Z','#f9ae63')+oval(0,3,13,3,ink)+pen('M-5 -4Q-10 -10 -5 -17M3 -3Q8 -10 4 -15',1.5,'#ffe9cc95'),'translate(5 46)'):
        group(rect(-10,-19,20,37,ink,3)+rect(-7,-16,14,28,'#8576d1',2)+dot(0,15,1.4,'#affff2')+dot(-3,-12,1.5,ink),'translate(-16 48) rotate(-15)')
      const hand=oval(n===2?-6:20,60,8,10,tone,1.2)
      return group(chest+group(face,'','class="fanHead"')+group(prop+hand,'','class="fanHand"'),
        'translate('+[67,160,253][n]+' '+[63,58,66][n]+')','data-fan="'+n+'"')
    }).join('')
    const room=rect(0,0,320,135,'#281d3a')+rect(13,0,292,76,'#463463')+
      Array.from({length:21},(_,i)=>rect(13+i*14,53-Math.sin(i*9)*13,12,38,'#312748')).join('')+
      [90,228].map(x=>rect(x,0,4,91,'#251935')).join('')+star(27,22)+star(109,12)+star(205,32)+star(289,15)+
      path('M0 128V80Q0 60 23 55Q75 45 110 58Q160 48 211 58Q254 47 299 55Q320 59 320 79V135H0Z','#963e61')+
      pen('M3 78Q12 53 89 59M225 60Q301 51 316 73',2,'#e37b88')
    return '<svg class="sofa" aria-hidden="true" viewBox="0 0 320 135" stroke-linecap="round" stroke-linejoin="round">'+room+faces+'</svg>'
  }
  function react(parent,who,seconds){
    const nod=Math.max(0,1-seconds*1.6)*Math.sin(seconds*8)
    for(const node of parent.querySelectorAll('[data-fan]')){
      const active=+node.dataset.fan===who
      node.classList.toggle('speaking',active)
      node.querySelector('.fanHead').setAttribute('transform',active?'translate(0 '+(-4-5*nod)+') rotate('+nod*6+')':'translate(0 1)')
      node.querySelector('.fanHand').setAttribute('transform',active?'translate(0 '+(-3-7*nod)+')':'translate(0 0)')
      node.classList.toggle('talking',active&&seconds<1.6&&Math.cos(seconds*14)>.05)
    }
  }
  return {feed,sofa,react,names,colors}
})()
