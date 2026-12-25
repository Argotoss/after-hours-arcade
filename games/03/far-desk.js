'use strict';

const FarDesk=(()=>{
  function connect(ui){
    const {state,$,save,deferSave,render,show,close,button,prose,section,row,strip,audioBtn,icon,startPlayback,stopPlayback,
      announce,toast,openReply,playTone}=ui;
    const B=FarBank,S=Station;
    const btn=(act,label,id='',cls='')=>button('far-'+act,label,id,cls);
    const primary=(act,label,id='')=>btn(act,label,id,'primary');
    const page=(sub,title,body)=>show('far','Far Bank  /  '+sub,title,body);
    const back=()=>btn('leave','Return to shift');
    const tune=()=>button('close','Back to receiver','','primary');
    const narr=body=>'<div class="narration">'+prose(body)+'</div>';
    const lead=text=>'<div class="lead">'+text+'</div>';
    const remember=()=>{save();render();};
    const f=()=>state().far;
    let dispose;
    function cleanup(){const fn=dispose;dispose=null;if(fn)fn();}
    function art(stage,choice=f()?.choice){
      const s=state();
      return '<div class="postcard">'+FarArt.draw({stage,call:s.call,
        seed:s.call?B.seed(s):78,choice,cup:s.cup,partner:s.partner,mark:f()?.mark||''})+'</div>';
    }
    function portrait(){
      const c=$('portrait').getContext('2d');
      c.clearRect(0,0,56,56);c.fillStyle='#192b2d';c.fillRect(0,0,56,56);
      c.fillStyle='#e7dabe';
      for(let y=3;y<54;y+=2){
        const x=28+1.6*Math.sin(y*.34),w=Math.sin(Math.PI*y/56)*18;
        for(let i=-Math.floor(w);i<=w;i+=2){
          const angle=Math.atan2(y-27,i),r=Math.hypot(i,(y-27)*.73);
          if(Math.cos(r*.94+angle*3)>0||r<4)c.fillRect(Math.floor(x+i),y,1.5,1.2);
        }
      }
      for(const [i,p] of [...state().call].entries())c.fillRect(9+10*i,51,p==='1'?8:2,2);
    }
    function switchLabel(){
      const s=state(),el=$('winding'),aux=B.active(s);
      el.querySelector('span').textContent=aux?'Return to shift':s.far&&s.far.stage!=='end'?'Resume Far Bank':'Far Bank';
      el.classList.toggle('live',!!s.call);el.classList.toggle('aux',aux);
      el.title=aux?'Return to your shift (B)':'Far Bank · listen below Wren (B)';
      $('observatory').classList.toggle('far-active',aux);
    }
    function invitation(){
      const s=state();
      if(!s.call)return '';
      return '<div class="far-note"><span>'+(s.far?s.far.stage==='end'?B.titles[s.far.choice]:'Your other line is still open.':
        'An amber thread runs underneath the three knocks.')+'</span>'+btn('open',s.far?'Far Bank':'Inspect thread','','small')+'</div>'+returnClue();
    }
    function returnClue(){
      const s=state(),pending=B.pending(s);
      if(!pending.length)return '';
      if(s.surveyOn)return lead('The fourth lamp is lit. Finish or leave your Afterlight patrol to hear the reply.');
      return lead('Fourth lamp · record on Wren'+pending.map(id=>{
        const t=B.returnSignal(s,id);
        return '<br>'+B.names[id]+' · '+S.frequency(t.at)+' MHz · '+t.filter+' · gain '+Math.round((t.min+t.max)/2);
      }).join(''));
    }
    function returnList(){
      const s=state();
      if(!B.fate(s))return '';
      return section('Fourth lamp · '+s.far.returns.length+' / 3')+returnClue()+
        '<div class="tape-list">'+s.far.returns.map(k=>btn('return',icon('play')+B.titles[k]+' · '+S.frequency(B.returnSignal(s,k).at)+' MHz',k)).join('')+'</div>';
    }
    function catchReturn(){
      const s=state(),r=S.receive(s),id=r.p.returnOf;
      if(!B.waiting(s,r))return;
      s.far.returns.push(id);s.far.mainTape=id;s.unread=true;remember();listenReturn(id);
    }
    function listenReturn(id){
      const s=state();
      if(!s.far?.returns.includes(id))return;
      const t=B.returnSignal(s,id);
      const [name,first,second]={
        hold:['Relief operator','In the duty book a second shift has been ruled in beneath yours. You know those three taps. They were the first thing you said to Sable.',
          'Behind them, the ferryman’s voice. “Go and get your dinner. I can see the pier from here.”'],
        carry:['Outward mail','A hatch slams. The three taps you used to surprise her come racing down a passage, from door to door.',
          'At the last door somebody says, very distinctly, “I’d better ask the people in the town where they want to go.”'],
        cut:['Lost property','One small noise survived the cut. The incomplete click of two knitting needles. Then your first three taps, made with the points.',
          'The woman at the bus stop has finished a mitten. She puts it on a fence post, thumb out, in case the bus comes back.']
      }[id];
      const gaps=id==='carry'?s.far.pauses.slice(2):s.far.pauses.slice(0,2);
      const intervals=gaps.map(t=>t?t+' ms':'break').join(' · ');
      page('Main winding  /  '+S.frequency(t.at)+' MHz',name,strip(t.code,'far-heard')+
        (intervals?section('Your key intervals · '+intervals):'')+
        narr(first)+prose(second)+lead('This loop has gone quiet on Wren. A copy is in Notebook → Tapes.')+
        row(audioBtn()+btn('returnReplay','Replay',id)+button('book','All tapes','tapes')+tune()));
      playReturn(id);
    }
    function playReturn(id){
      const s=state(),gaps=s.far.pauses;
      const timing=id==='cut'?[420,420,420,...gaps.slice(0,2)]:id==='carry'?gaps.slice(2):gaps.slice(0,2);
      startPlayback(B.returnSignal(s,id).code,$('far-heard'),false,.83,timing);
    }
    function coda(ending){
      const s=state(),id=B.fate(s);
      if(!id)return '';
      const heard=s.far.returns.includes(id);
      const echo={
        hold:{
          keep:'The first house behind the second door is a lamp shop. All its clocks say it’s your turn.',
          pass:'You still go down to light the landing. The boat is light-years away. You’re giving it a way back.',
          home:'There is one lit window above the waterline. When the street below it goes dark, you climb the steps to work.',
          silent:'Every evening you and Sable sit on opposite sides of the dark glass. The night shift is mostly looking out for one another.'
        },
        carry:{
          keep:'A coat hangs in the second hall. Every time you reach into its pocket you pull out a different night sky.',
          pass:'In the outpost recording, a girl on the bow calls out the names of the stars. A town repeats them, getting better each time.',
          home:'A black ferry sails beneath the swimmers. On its bow a girl tries on the faces the water gives her.',
          silent:'The dish has stopped. On its cold enamel someone is writing postcards in frost, one for each family on board.'
        },
        cut:{
          keep:'One place at the long table is left empty. Nobody minds. Sometimes the bus is late.',
          pass:'The ferry leaves a gap in its passenger list. The receiving station marks it “travelling independently.”',
          home:'For the first time in thirty years the woman on the shore can listen to the water without hearing a bell.',
          silent:'The last bus pulls up at the observatory. You get on. The woman in the borrowed coat moves her bag so you can sit down.'
        }
      }[id][ending];
      const human=s.partner==='mara'?{
        hold:'Mara has welded a second hook beside yours for a relief operator’s coat.',
        carry:'Mara has added a question mark after DESTINATION on every ticket.',
        cut:'Mara fixes the loose stitch in the mitten. For the thumb she uses red wool.'
      }[id]:{
        hold:'In Ivo’s ledger the last column has changed from HOURS LOST to HOURS SLEPT.',
        carry:'Ivo leaves a blank reel by the door. He wants to hear how the town votes.',
        cut:'In the archive a new envelope holds a bus ticket and a short piece of wool.'
      }[id];
      return '<div class="entry">'+section('Far Bank · '+B.titles[id])+prose(echo)+(heard?prose(human):returnClue())+'</div>';
    }
    function open(){
      const s=state();
      if(B.active(s)){leave();return;}
      if(!s.call){
        page('Auxiliary winding','A fourth light',art('first')+
          narr('Three knocks on Wren. A fourth lamp lights up behind the glass. You haven’t switched on the transmitter.')+
          '<div class="far-glass">'+section('Tap on the glass · transmitter off')+
          '<div class="far-panes" id="far-panes"></div><div class="typewriter">'+
          btn('glass','<i class="short-key"></i>Short','0','key')+btn('glass','<i class="long-key"></i>Long','1','key')+
          '</div><p id="glass-answer" role="status"></p></div>'+
          prose('Record Wren and send a four-pulse call sign to trace the light. The Far Bank switch will remember you.')+
          row(audioBtn()+primary('guide',S.ready(s)?'Finish my call':'Find the three knocks')));
        glass();
        return;
      }
      if(s.far){
        B.toggle(s);remember();
        if(B.ready(s))resume();else brief();
        return;
      }
      page('Auxiliary winding','The light under the pier',art('first')+
        '<div class="weave"><span>Your key</span>'+strip(s.call+'_','far-first','outgoing')+'<span>Far lamp</span>'+strip(B.code(s),'far-reply-lamp')+'</div>'+
        narr('A lamp goes on across the lake. For every short note you sent, it stays on a long time. For every long note, just a wink.')+
        prose('Then a fifth light. '+(s.erased?'It answers the note you took back. Nobody could have heard that one.':s.brush?'It remembers the '+(s.brush==='1'?'long':'short')+' tap you made on the glass before you sent anything.':'You only sent four.'))+
        lead('Listen through the spare winding. Your shift and dial settings will wait for you. Press B to switch back.')+
        row(audioBtn()+btn('pair',icon('play')+'Replay')+primary('enter','Listen below Wren')));
      playLamp();
    }
    function playLamp(){
      const s=state();
      startPlayback(B.code(s),$('far-reply-lamp'),false,.63,[],{code:s.call,el:$('far-first'),lamp:$('drawer-content').querySelector('.far-spark')});
    }
    function glass(bit){
      const s=state();
      if(s.call||!$('far-panes'))return;
      if(bit==='0'||bit==='1'){
        s.brush=bit;stopPlayback();playTone(bit,B.other(bit));save();
      }
      const a=s.brush;
      const spark=$('drawer-content').querySelector('.far-spark');
      if(spark&&a){
        spark.setAttribute('opacity',a==='0'?'.72':'.3');
        if(bit&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          spark.getAnimations().forEach(effect=>effect.cancel());
          spark.animate([{opacity:.02},{opacity:1,offset:.12},{opacity:.97,offset:.77},{opacity:a==='0'?.72:.3}],
            {duration:a==='0'?760:285,easing:'ease-out'});
        }
      }
      $('far-panes').innerHTML='<span>Your hand</span>'+strip(a||'_','','outgoing')+'<span>Across the lake</span>'+strip(a?B.other(a):'_');
      $('glass-answer').textContent=a?a==='1'?'A long tap. The far lamp answers with one short blink.':'A short tap. The far lamp holds a long note.':'Try a short or long tap. Watch the far lamp.';
    }
    function leave(){
      if(!B.active(state()))return;
      B.toggle(state());close();render();announce('Back on shift. '+S.objective(state()));
      const s=state(),reply=B.returnSignal(s,B.pending(s)[0]||'');
      toast(reply&&!s.surveyOn?'Fourth lamp on Wren · '+S.frequency(reply.at)+' · '+reply.filter+' · gain '+Math.round((reply.min+reply.max)/2):
        'Night '+s.night+' restored · '+s.field+' · '+S.frequency(s.freq)+' MHz');
    }
    function brief(){
      const s=state(),stage=f().stage;
      const title=stage==='hunt'?'The spare winding':stage==='search'?'A mark on the water':'Check the line';
      page('Receiver',title,prose(B.letter(s))+lead(B.objective(s))+row(back()+tune()));
    }
    function record(r){
      const s=state();
      if(B.ready(s)&&!B.reflection(s,r)){resume();return;}
      if(!r.locked){const msg=B.objective(s);announce(msg);toast(msg);return;}
      if(r.p.note){
        if(!f().echoes.includes(s.field))f().echoes.push(s.field);
        f().last=s.field;
        remember();reflection(s.field);return;
      }
      if(B.capture(s,r)){remember();resume();}
    }
    function module(kind,replay=false){
      const s=state(),a=f(),target=a.stage;
      const data={
        phase:['01  /  Wren','A voice in the difference',FarPhase],
        answer:['02  /  Open circuit','The keeper of the lamp',FarAnswer],
        patch:['03  /  Two wires','The rope between us',FarPatch]
      }[kind];
      page(replay?'Duplicate reel  /  '+data[0]:data[0],data[1],
        (replay?lead('Practice copy · the original tape and your answers stay in the notebook.'):'')+
        '<div id="far-instrument"></div>'+row((replay?btn('archive','All tapes'):back())+audioBtn()+button('close',replay?'Close copy':'Keep settings')));
      const root=$('far-instrument');
      dispose=data[2].mount(root,{call:s.call,seed:B.seed(s),code:B.code(s),mark:a.mark,saved:replay?null:a.scratch,onTone:playTone,
        onChange(v){if(!replay&&root.isConnected&&a.stage===target){a.scratch=v;deferSave();}},
        onSolved(bit){
          if(!root.isConnected||a.stage!==target)return;
          if(replay){tape(kind==='phase'?0:1);return;}
          if(kind==='phase'){B.change(s,'answer');remember();reveal();}
          if(kind==='answer'&&['0','1'].includes(bit)){
            a.probes=a.scratch.first+a.scratch.second;
            a.pauses=[...a.scratch.gaps,...a.scratch.later];
            a.mark=bit;B.change(s,'search');remember();mark();
          }
          if(kind==='patch'){B.change(s,'choice');remember();leader();}
        }});
    }
    function reveal(){
      const s=state(),tail=s.erased?'The fifth light is the opposite of the pulse you erased.':s.brush?'The fifth is the answer to your tap on the glass.':'It gives the last pulse a second answer.';
      page('Recovered tape  /  01','Somebody holding the door',art('answer')+
        '<div class="weave"><span>You</span>'+strip(s.call+'_','','outgoing')+'<span>Below</span>'+strip(B.code(s),'far-heard')+'</div>'+
        prose('Every note has been turned inside out. '+tail)+
        narr('“Here,” the visitor says above us. Under it a second voice says, “Still.”')+
        prose('Five letters press through the back of the paper. <b>S A B L E</b>. The ink is on the wrong side.')+
        row(btn('below','Replay')+primary('talk','Answer Sable')));
      startPlayback(B.code(s),$('far-heard'),false,.63);
    }
    function mark(){
      const s=state();
      page('Lamp marked',f().mark==='0'?'A light in the shallows':'A light in deep water',
        art('answer')+narr(f().mark==='0'?'She flashes your short note. A pencil line of light runs uphill, toward the road that used to take the children to school.':
        'She holds your long note until it lights the underside of the ferry. Somebody has written the date of tomorrow’s crossing in chalk.')+
        lead(B.letter(s))+prose('Find the answering peak on the chart. The other peaks return pieces of your own transmission.')+row(back()+tune()));
    }
    function resume(){
      const a=f();
      if(a.stage==='answer')a.scratch?.v===1?module('answer'):reveal();
      else if(a.stage==='choice')a.scratch?.solved===true?witness():leader();
      else if(a.stage==='send')confirm();
      else if(a.stage==='end')ending(a.choice);
      else if(['phase','patch'].includes(a.stage))module(a.stage);
      else brief();
    }
    function hint(){
      const s=state(),a=f();
      if(B.ready(s)){resume();return;}
      a.hint=Math.max(1,a.hint);save();
      page('Field notes','Follow the thread',B.hints(s).slice(0,a.hint).map((text,i)=>section(['Listen','Narrow it down','Exact settings'][i])+prose(text)).join('')+
        row((a.hint<3?btn('hint',a.hint===1?'Another hint':'Reveal settings'):'')+(a.stage==='tune'?btn('choose','Change route'):'')+tune()));
    }
    function leader(){
      const a=f(),s=state(),review=a.stage!=='choice'||a.scratch?.solved===true;
      page('Recovered tape  /  Splice 03','Twelve seconds on the pier',
        '<div id="far-leader"></div>'+row(back()+audioBtn()+(review?btn('witness','Read the transcript'):button('close','Keep settings'))));
      const root=$('far-leader');
      dispose=FarLeader.mount(root,{call:s.call,mark:a.mark,saved:review?null:a.scratch,onTone:playTone,
        onChange(v){if(!review&&root.isConnected){a.scratch=v;deferSave();}},
        onSolved(){if(root.isConnected)witness();}});
    }
    function witness(){
      const a=f(),left='010'+a.mark,right='100'+B.other(a.mark);
      page('Recovered tape  /  02','There was a girl on the rope',art('witness')+
        '<div class="weave"><span>Visitor</span>'+strip(left,'far-visitor')+'<span>Sable</span>'+strip(right,'far-sable','outgoing')+'</div>'+
        row(btn('voice','Play visitor','visitor','small')+btn('voice','Play Sable','sable','small'))+
        narr('“The girl ran ahead of the others. She was small. She had to put the rope round her waist twice.”')+
        prose('One bell to cross. Three knocks to stop the ferry leaving. The girl on the landing kept knocking while the last family ran downhill.')+
        prose('The visitor heard <b>HERE</b>. Sable kept the rest of the sentence.')+
        '<blockquote class="far-quote">“Somebody is still here.”</blockquote>'+
        prose('The girl went home that evening. The lights that learned her shape have held the ferry for thirty years.')+
        row(btn('leader','Wind tape again')+primary('choose','Ask what she needs')));
    }
    const stakes={
      hold:'Give the lamp your call sign. She can sleep. The boat and the town will wait for you every night.',
      carry:'Send her aboard with the town. Everything she saw can travel. The girl will never get her face back.',
      cut:'Let her put the rope down. The lamp will go dark. Nobody will remember who waited on the pier.'
    };
    function choose(){
      page('A hand on the rope','Who keeps watch?',art('choice')+
        narr('“I was made of the seconds between the bell and the knock. My first thought was that I might have a turn at being late.”')+
        '<div class="far-options">'+B.routes.map(k=>btn('route','<b>'+B.names[k]+(f().seen.includes(k)?'  ✓':'')+'</b><span>'+stakes[k]+'</span>',k)).join('')+'</div>'+
        prose('You’ll tune the chosen line before sending. You can try another answer later.')+row(btn('witness','Read the two voices')+back()));
    }
    function route(id){
      if(!B.routes.includes(id))return;
      const s=state(),a=f();
      a.tapes=a.tapes.slice(0,2);a.choice=id;if(a.last==='t2')a.last='t1';B.change(s,'tune');
      remember();page('Line selected',B.names[id],prose(stakes[id])+lead(B.letter(s))+row(btn('choose','Change route')+tune()));
    }
    function confirm(){
      const s=state(),a=f(),t=B.target(s);
      const off=a.choice==='cut',sub='Line open  /  '+S.frequency(a.tapes[2].freq)+' MHz';
      if(off){
        page(sub,'The last inch of rope',art('choice')+narr('“'+B.letter(s)+'”')+
          lead(s.gain?'The line is still carrying '+s.gain+' units of gain. Lower it to zero on the receiver.':'No voltage. The relay is waiting for your hand.')+
          prose(stakes.cut)+row(btn('choose','Change route')+(s.gain?tune():primary('commit','Release the rope'))));
        return;
      }
      const hold=a.choice==='hold';
      page(sub,B.names[a.choice],section(hold?'Visitor · four notes':'Sable · four notes')+strip(t.code,'far-heard')+
        narr('“'+B.letter(s)+'”')+
        '<div class="compose-label">'+section('Your reply · signature attached')+btn('lastHint','Hint','','small')+'</div>'+
        '<div id="far-reply"></div><div class="typewriter">'+btn('tap','<i class="short-key"></i>Short','0','key')+
        btn('tap','<i class="long-key"></i>Long','1','key')+btn('tap',icon('back')+'Undo','back','key')+'</div>'+
        '<p id="far-status" class="answer" role="status"></p><div id="far-help"></div>'+
        prose(stakes[a.choice])+row(btn('choose','Change route')+btn('listen','Test')+primary('commit','Transmit')));
      updateReply();startPlayback(t.code,$('far-heard'));
    }
    function updateReply(){
      const s=state(),a=f(),n=a.draft.length;
      $('far-reply').innerHTML=strip(a.draft.padEnd(4,'_'),'far-out','outgoing');
      $('drawer-content').querySelectorAll('[data-action="far-tap"]').forEach(b=>b.disabled=b.dataset.id==='back'?!n:n===4);
      $('drawer-content').querySelector('[data-action="far-listen"]').disabled=!n;
      $('drawer-content').querySelector('[data-action="far-commit"]').disabled=n!==4;
      $('far-status').textContent=n===4?'Ready to send.':n+' / 4 pulses';
      const hints=a.choice==='hold'?['Recall how Sable answered each tap.','Keep the order. Trade long for short and short for long.']:
        ['Sable wants to face the other way.','Read the line right to left. Keep the lengths.'];
      hints.push('Send '+S.symbol(B.finalCode(s))+'.');
      $('far-help').innerHTML=a.hint?lead(hints[a.hint-1]):'';
    }
    function tap(id){
      const a=f();
      if(!$('far-reply'))return;
      stopPlayback();
      if(id==='back')a.draft=a.draft.slice(0,-1);
      else if(a.draft.length<4&&['0','1'].includes(id)){a.draft+=id;playTone(id);}
      updateReply();save();
    }
    function key(e){
      if(e.key.toLowerCase()==='b'&&!e.repeat){
        e.preventDefault();if(B.active(state()))leave();else close();
        return;
      }
      if(e.key.toLowerCase()==='h'&&!e.repeat){
        const help=$('drawer-content').querySelector('.fp-hint,[data-fx="hint"],[data-fl="hint"]');
        if(help){e.preventDefault();help.click();return;}
      }
      const isGlass=$('far-panes');
      if(!$('far-reply')&&!isGlass)return;
      const k=e.key.toLowerCase(),v={'.':'0','0':'0','-':'1','1':'1',backspace:'back',h:'hint'}[k];
      if(!v)return;
      e.preventDefault();
      if(isGlass){if(!e.repeat&&['0','1'].includes(v))glass(v);return;}
      if(!e.repeat){if(v==='hint')command('lastHint');else tap(v);}
    }
    function commit(){
      const s=state(),a=f();
      if(a.stage!=='send')return;
      if(B.finish(s)){remember();ending(a.choice,true);return;}
      const bad=[...a.draft].findIndex((bit,i)=>bit!==B.finalCode(s)[i]);
      if(bad>=0&&$('far-status')){
        $('far-status').textContent='The rope catches on pulse '+(bad+1)+'. Undo to try again.';
        $('far-out').children[bad].classList.add('mismatch');
      }
    }
    function ending(id,live=false){
      const s=state(),a=f();
      if(!a.seen.includes(id))return;
      const message={
        hold:['The last light in the valley goes out. Three floors above the receiver a floorboard creaks. Sable is going to bed.',
          'You learn to wake one minute before the bell. In winter you put your feet on a warm brick. On the first night of spring a sleepy hand takes the next watch.'],
        carry:['She gets on the ferry backward. She wants to see what the girl saw as the rope came loose.',
          'The next morning the oldest woman in the village looks into a teaspoon. She can see the kitchen tiles right through her face. Somewhere overhead, a girl has the whole bow to herself.'],
        cut:['For the first time, water passes between the boat and its reflection. A woman in a borrowed coat walks up the road alone.',
          'You see her at the bus stop on Thursday. You know her by the way she lets the bus leave without her. In the gap where her name should be, a small, unaccountable joy.']
      }[id];
      const detail=a.mark==='0'?{hold:'She leaves the little lamp burning for you.',carry:'One brief light goes past the moon.',cut:'Her coat has one bright button.'}:
        {hold:'Her long goodnight takes all the ink in the printer.',carry:'A long gold wake reaches all the way to the window.',cut:'She has time to walk the long way home.'};
      const reply=a.probes?(id==='hold'?a.probes.slice(0,3):id==='carry'?a.probes.slice(3):''):'';
      const memory=reply?section(id==='hold'?'Your first three taps · from the next room':'The three taps that surprised her · from the bow')+strip(reply,'far-last'):'';
      page('Other shore  /  '+a.seen.length+' of 3 answers',B.titles[id],art('end',id)+narr(message[0])+prose(message[1])+memory+lead(detail[id])+
        row(btn('archive','Tapes')+btn('choose','Try another answer')+primary('leave','Return to shift')));
      if(live&&reply)startPlayback(reply,$('far-last'),false,.63,id==='carry'?a.pauses.slice(2):a.pauses.slice(0,2));
    }
    const fragments={
      Wren:'A key going down, then coming back up. On this side of the lake your chair is empty.',
      Heron:'The first two notes arrive in the sound of a cup being set down. The rest come through the handle.',
      Kite:'Someone is unpicking a name embroidered in a coat collar. Each stitch comes out with a tiny ping.',
      Lark:'At the top of the hill a child counts backward to keep a bus from coming.',
      Rook:'Two people draw breath at once. They both say “after you.” The tape runs out.'
    };
    function reflection(field){
      if(!f().echoes.includes(field))return;
      page('Reflection  /  '+field,'The sound of this room',strip(state().call,'far-heard','outgoing')+
        narr(fragments[field])+prose('A reflection of your own call. '+B.objective(state()))+
        row(btn('archive','All tapes')+btn('play','Replay',state().call)+tune()));
      startPlayback(state().call,$('far-heard'));
    }
    function log(){
      const s=state(),a=f();
      return section('Auxiliary winding')+prose(B.objective(s))+lead(B.letter(s))+
        row(back()+primary('resume',B.ready(s)?'Resume contact':'Read the slip'))+
        (a.stage==='tune'?row(btn('choose','Change route')):'')+
        (a.seen.length?section('Other shores')+row(a.seen.map(k=>btn('end',B.titles[k],k,'small')).join('')):'')+
        section('Main winding · Night '+s.night)+prose('Your shift is on hold at '+a.standby.field+' · '+S.frequency(a.standby.freq)+' MHz. Return to your shift to use its tapes.');
    }
    function archive(){
      const a=f();
      return section('Far Bank · intercepted loops')+(a.tapes.length?'<div class="tape-list">'+a.tapes.map((t,i)=>btn('tape','<span><b>'+
        ['Under the knocks','Hands on the rope',B.names[a.choice]][i]+'</b><small>'+t.field+' · '+S.frequency(t.freq)+' MHz · '+t.filter+' · '+t.gain+'</small></span>'+icon('play'),i)).join('')+'</div>':
        prose('No auxiliary tapes yet. Record the narrow thread under the three knocks.'))+
        (a.probes?row(btn('exchange','Play the conversation','','small')):'')+
        section('Reflections · '+a.echoes.length+' / 5')+
        (a.echoes.length?row(a.echoes.map(k=>btn('reflection',k,k,'small')).join('')):'')+
        (a.echoes.length<5?prose('Each star can return a copy of your own call. Look for an ECHO line on '+S.names.filter(k=>!a.echoes.includes(k)).join(', ')+'.'):
          lead('All five reflections are here. The little click after the last one is the transmitter key coming back up, on the other side of the glass.'))+
        row(back()+tune());
    }
    function exchange(){
      const a=f();
      if(!a.probes)return;
      const duet=[0,1].map(i=>{
        const code=a.probes.slice(i*3,i*3+3),response=[...code].map(B.other).join('');
        const gaps=a.pauses.slice(i*2,i*2+2).map(t=>t?t+' ms':'break').join(' · ');
        return section((i?'When you changed a note':'What she learned')+(gaps?' · '+gaps:''))+
          '<div class="weave"><span>You</span>'+strip(code,'far-you-'+i,'outgoing')+'<span>Sable</span>'+strip(response,'far-she-'+i)+'</div>'+
          row(btn('exchangePlay','You',i,'small')+btn('exchangePlay','Sable',i+2,'small'));
      }).join('');
      page('Open circuit  /  Key log','The first conversation',duet+
        section('Your mark · '+(a.mark==='0'?'short · northwest':'long · southeast'))+
        row(audioBtn()+btn('archive','All tapes')+tune()));
    }
    function exchangePlay(id){
      const a=f(),i=id%2;
      let code=a.probes.slice(i*3,i*3+3);
      if(id>1)code=[...code].map(B.other).join('');
      startPlayback(code,$((id>1?'far-she-':'far-you-')+i),false,id>1?.63:1,a.pauses.slice(i*2,i*2+2));
    }
    function tape(i){
      const s=state(),a=f(),p=a.tapes[i];
      if(!p)return;
      const code=B.target(s,['hunt','search','tune'][i]).code;
      let tracks=section(['Wren · original','Eight slots · raw tape','Carrier'][i])+strip(code,'far-heard')+
        row(audioBtn()+btn('play','Replay',code));
      if(i===0&&a.stage!=='phase'){
        tracks+=section('Under the knocks · isolated')+strip(B.code(s),'far-isolated')+
          row(btn('practice','Null again','phase','small')+btn('below','Play Sable','','small'));
      }
      if(i===1&&a.stage!=='patch'){
        tracks+='<div class="weave"><span>Visitor</span>'+strip('010'+a.mark,'far-visitor')+'<span>Sable</span>'+strip('100'+B.other(a.mark),'far-sable','outgoing')+'</div>'+
          row(btn('voice','Play visitor','visitor','small')+btn('voice','Play Sable','sable','small')+
            btn('practice','Patch again','patch','small')+btn('leader','Wind the leader','','small'));
      }
      page('Playback  /  '+p.field+' · '+S.frequency(p.freq)+' MHz',['Under the knocks','Hands on the rope',B.names[a.choice]][i],
        tracks+prose(['The auxiliary recording of your first encounter on Wren.',
          'Both sides of the cable. The fourth note of each line marks who holds the lamp.','The carrier at the moment you armed the final line.'][i])+
        row(btn('archive','All tapes')+primary('resume','Continue contact')));
      startPlayback(code,$('far-heard'));
    }
    function playback(){
      if(f().echoes.includes(f().last))reflection(f().last);
      else if(f().tapes.length)tape(f().tapes.length-1);
      else page('Tape deck','Auxiliary tapes',archive());
    }
    function command(act,id){
      const s=state(),a=f();
      if(act==='open'){open();return;}
      if(act==='glass'){glass(id);return;}
      if(act==='pair'){playLamp();return;}
      if(act==='play'){startPlayback(id,$('far-heard'));return;}
      if(act==='return'){listenReturn(id);return;}
      if(act==='returnReplay'){playReturn(id);return;}
      if(act==='guide'&&!s.call){
        if(S.ready(s)){openReply();return;}
        s.field='Wren';s.freq=684;s.gain=52;s.filter='wide';close();render();announce(S.objective(s));return;
      }
      if(act==='enter'&&s.call&&!B.active(s)){B.toggle(s);close();render();announce(B.objective(s));return;}
      if(!B.active(s))return;
      switch(act){
        case 'leave':leave();break;
        case 'resume':resume();break;
        case 'practice':module(id,true);break;
        case 'below':startPlayback(B.code(s),$('far-isolated')||$('far-heard'),false,.63);break;
        case 'exchange':exchange();break;
        case 'exchangePlay':exchangePlay(Number(id));break;
        case 'talk':if(a.stage==='answer')module('answer');break;
        case 'voice':startPlayback(id==='visitor'?'010'+a.mark:'100'+B.other(a.mark),$('far-'+id),false,id==='visitor'?1:.63);break;
        case 'witness':witness();break;
        case 'leader':leader();break;
        case 'choose':choose();break;
        case 'route':route(id);break;
        case 'tap':tap(id);break;
        case 'listen':startPlayback(a.draft,$('far-out'));break;
        case 'lastHint':a.hint=a.hint%3+1;updateReply();save();break;
        case 'commit':commit();break;
        case 'hint':a.hint=Math.min(3,a.hint+1);hint();break;
        case 'archive':page('Tape deck','Auxiliary tapes',archive());break;
        case 'tape':tape(Number(id));break;
        case 'reflection':reflection(id);break;
        case 'end':ending(id);break;
      }
    }
    return {open,invitation,switchLabel,portrait,record,playback,log,archive,hint,command,cleanup,key,catchReturn,listenReturn,returnList,coda};
  }
  return {connect};
})();
