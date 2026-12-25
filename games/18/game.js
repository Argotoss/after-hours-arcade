/* Story and timeline math. All times are in seconds. */
const Game = (() => {
  const people=['Mara','Leo','Cleo','Dev']
  const roles=['The bride','The groom','Maid of honor','Best man']
  const titles=['The Plus-One','The Lost Toast','For the Record']
  const styles=['tension','romance','comedy','none']
  const angles=['scandal','honest','comic','mystery']
  const labels={scandal:'The villain edit',honest:'The full picture',comic:'The punchline',mystery:'The cliffhanger'}
  const note=[
    'Four friends. One wedding. The bride’s ex is on the guest list. Who put him there?',
    'A recording of the toast turns up at dinner. Everyone has heard the first half.',
    'At the last dinner before the wedding, Mara and Leo have a decision to make.'
  ]
  function clips(s) {
    const prev=s.history[s.episode-1]||{angle:'mystery',target:0}
    const picked=people[prev.target]
    const first=[
      [0,'The invitation','You invited my ex?','Mara just found a place card for her ex, Kit.','shock',2.4,1.1],
      [1,'The confession','I called him, yes.','Leo is answering Mara. He has the invoice in his pocket.','guilt',2.2,1.3],
      [2,'The laugh','','The waiter called the soup “a wet salad.”','laugh',1.3,.7],
      [3,'Side-eye','','Dev is watching a moth circle the candle.','side',1.4,1.1],
      [2,'The real reason','He’s catering the wedding.','Cleo booked Kit’s restaurant six months ago.','cool',2.6,.9],
      [1,'Long silence','','Leo is waiting for the ice bucket.','worry',1.3,1.7],
      [3,'The pact','I was sworn to secrecy.','Dev is talking about the surprise honeymoon.','guilt',2.5,1],
      [0,'A little toast','','Mara is raising a glass to the kitchen staff.','toast',1.5,.5],
      [0,'One night','I wanted one night without him.','Mara and Kit ran this restaurant together.','anger',3,.8],
      [3,'The fine print','The deposit was nonrefundable.','Dev lost the receipt and found it in his jacket.','deadpan',2.8,.7]
    ]
    const second=[
      [prev.target,'Last night',({scandal:'You made me look guilty.',honest:'Thank you for leaving that part in.',comic:'Even my dentist sent me the clip.',mystery:'My phone won’t stop ringing.'})[prev.angle],picked+' watched your edit twice before dinner.',prev.angle==='comic'?'laugh':'anger',3,.8],
      [0,'The recording','Why is there a tape of my ex?','Kit recorded his toast in the coatroom.','worry',2.9,1.1],
      [3,'Spit take','','Dev thinks someone swapped his water for gin.','laugh',1.4,.6],
      [2,'Caught looking','','Cleo checks the clock above the bar.','side',1.2,.9],
      [1,'Second half','“…because they deserve forever.”','Leo plays the missing end of Kit’s toast.','soft',3,.7],
      [0,'A cold stare','','Mara spots a lens behind the flowers.','anger',1.3,1.3],
      [2,'First half','He said, “I give them a week…”','Cleo stopped the tape before the sentence ended.','shock',2.8,1.2],
      [1,'No comment','','Leo silently counts the glasses.','guilt',1.2,1.1],
      [3,'The splice','I cut the tape. It was four hours.','Dev volunteered to edit the wedding video.','deadpan',3.3,.6],
      [2,'The missing words','“…in my villa, on the house…”','The middle of the toast was on the other side of the tape.','toast',2.7,.8]
    ]
    const last=[
      [prev.target,'The morning after',({scandal:'I took the mic off this morning.',honest:'You played the whole tape. Finally.',comic:'They’re selling mugs with my face on.',mystery:'You left me mid-sentence. Again.'})[prev.angle],picked+' asked to speak before anyone touched the wine.',prev.angle==='comic'?'side':'worry',3,.9],
      [0,'The ultimatum','I’m calling it off.','Mara has found the wedding broadcast contract.','anger',2.3,1.5],
      [2,'A tiny smile','','Cleo notices the cake has a tiny sugar dog.','laugh',1.3,.5],
      [1,'Looking away','','Leo sees the director gesture for another take.','side',1.3,1.2],
      [0,'What she meant','The TV special. Not the wedding.','Mara tears up the release form.','soft',3,.9],
      [3,'Speechless','','Dev checks whether his microphone is on.','shock',1.3,1.4],
      [2,'The offer','They offered us a second season.','The contract is in Cleo’s bag.','cool',2.8,.5],
      [0,'Cheers','','Mara raises a glass to the boom operator.','toast',1.6,.5],
      [1,'A private vow','I want a life with you, off camera.','Leo moves his chair next to Mara.','soft',3.4,.8],
      [3,'The last word','Do we still get to eat the cake?','Dev has been at the table for nine hours.','deadpan',2.8,.8]
    ]
    // The edit becomes part of the next shoot, including who was left out.
    if(s.episode===1){
      if(prev.angle==='scandal'){
        second[3]=[prev.target,'Camera shy','','After the backlash, '+picked+' checks whether the red light is still on.','side',1.5,1.4]
        second[8]=[3,'The splice','I cut the tape. Leave '+picked+' out of it.','Dev takes responsibility for the four-hour recording.','anger',3.3,.7]
      } else if(prev.angle==='comic'){
        second[2]=[prev.target,'Encore','','The waiter asks '+picked+' to recreate the moment that made the whole room laugh.','laugh',1.6,.5]
      } else if(prev.angle==='honest'){
        second[8]=[3,'A clean copy','You were fair last night. Take the master.','Dev slips the complete recording across the table.','soft',3.6,.5]
      } else {
        second[5]=[0,'Waiting','','Mara is reading a stranger’s theory about '+picked+' on the back of a menu.','worry',1.6,1.6]
      }
    }
    if(s.episode===2){
      if(prev.angle==='scandal')last[6]=[2,'The offer','They’ll double it if '+picked+' walks out.','Cleo found an extra clause in the broadcast contract.','guilt',3.2,1.1]
      if(prev.angle==='comic')last[9]=[3,'The last word','I’m more of a wedding prop at this point.','The crew has already filmed Dev cutting the cake six times.','deadpan',3.4,.7]
      if(prev.angle==='mystery')last[3]=[prev.target,'Cut short','','The sound operator warns '+picked+' that another tape is missing.','guilt',1.5,1.8]
      if(prev.angle==='honest')last[7]=[1,'To the editor','','Leo raises his glass to the person who played the rest of Kit’s toast.','toast',1.7,.8]
      const opening=s.history[0]
      if(opening && opening.target===prev.target)last[5]=[prev.target,'In the spotlight','','Two episodes in a row. '+picked+' notices every camera is pointed at the same chair.','shock',1.3,1.4]
    }
    return [first,second,last][s.episode].map(([who,title,line,context,mood,base,pause],id)=>({id,who,title,line,context,mood,base,pause}))
  }
  function starter(episode,history) {
    const s={episode,history,score:'tension',cut:[]}, source=clips(s)
    s.cut=[[0,3,1],[0,6,3],[0,1,3]][episode].map(id=>({id,pause:source[id].pause}))
    return s
  }
  const fresh=()=>starter(0,[])
  const round=x=>Math.round(x*1000)/1000
  const sequence=s=>{const src=clips(s);return s.cut.map(c=>({...src[c.id],pause:c.pause}))}
  const duration=s=>round(sequence(s).reduce((sum,c)=>sum+c.base+c.pause,0))
  function locate(s,time) {
    const seq=sequence(s)
    let local=Math.max(0,time)
    for (let index=0;index<seq.length;index++) {
      const len=round(seq[index].base+seq[index].pause)
      if(local<len || index===seq.length-1) return {index, local:Math.min(local,len)}
      local=round(local-len)
    }
    return {index:-1,local:0}
  }
  function outcome(s) {
    const cut=sequence(s), ids=cut.map(c=>c.id), tail=cut.at(-1), has=id=>ids.includes(id)
    const reveal=s.episode===1?9:4, setup=s.episode===0?0:s.episode===1?6:1
    const resolved=has(reveal)&&has(setup)&&ids.lastIndexOf(reveal)>ids.indexOf(setup)
    const looks=cut.filter((c,i)=>!c.line&&cut[i-1]?.line)
    const lingering=cut.filter(c=>c.pause>=1.5)
    const laugh=cut.find((c,i)=>c.mood==='laugh'&&i>0)
    const lastLook=looks.at(-1)
    let target=lastLook?.who??tail?.who??0
    const mystery=(!tail?.line?3:0)+(!resolved?2:0)+(s.score==='none'?1:0)+(tail?.pause>=1.5?2:0)
    const scandal=(s.score==='tension'?3:0)+looks.length*2+lingering.length+(has(1)&&!resolved?1:0)
    const honest=(resolved?7:0)+(s.score==='romance'?4:0)+(tail?.id===reveal?2:0)+(s.episode===2&&has(8)?3:0)
    const comic=(s.score==='comedy'?6:0)+(laugh?3:0)+(tail?.mood==='deadpan'?4:0)+(new Set(ids).size<ids.length?2:0)
    const weights={mystery,scandal,honest,comic}
    const angle=Object.keys(weights).sort((a,b)=>weights[b]-weights[a])[0]
    if(angle==='honest')target=cut.find(c=>c.id===reveal)?.who??target
    if(angle==='comic')target=(tail?.mood==='deadpan'?tail: laugh||tail)?.who??0
    const reach=Number((.42+new Set(ids).size*.17+looks.length*.21+weights[angle]*.14+(s.episode*.6)).toFixed(1))
    return {angle,target,reach,resolved,looks:looks.length,held:lingering.length}
  }
  function air(s) {
    if(s.history.length===3||!s.cut.length) return s
    const entry={...outcome(s),score:s.score,cut:s.cut.map(c=>({...c}))}
    const history=[...s.history,entry]
    return history.length===3?{...s,history}:starter(s.episode+1,history)
  }
  function restore(raw) {
    try {
      const data=JSON.parse(raw)
      const valid=e=>e&&styles.includes(e.score)&&Array.isArray(e.cut)&&e.cut.length<=8&&e.cut.every(c=>c&&Number.isInteger(c.id)&&c.id>=0&&c.id<10&&Number.isFinite(c.pause)&&c.pause>=0&&c.pause<=3)
      if(!valid(data)||!Array.isArray(data.history)||data.history.length>3||data.episode!==Math.min(2,data.history.length))return fresh()
      let s=fresh()
      const edit=e=>({score:e.score,cut:e.cut.map(({id,pause})=>({id,pause}))})
      for(const entry of data.history) {
        if(!valid(entry)||!entry.cut.length)return fresh()
        s=air({...s,...edit(entry)})
        const h=s.history.at(-1)
        if(h.angle!==entry.angle||h.target!==entry.target)return fresh()
      }
      return s.history.length===3?s:{...s,...edit(data)}
    } catch {return fresh()}
  }
  return {fresh,clips,sequence,duration,locate,outcome,air,restore,people,roles,titles,styles,angles,labels,note}
})()
