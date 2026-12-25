'use strict';
function fileLink(id,css=''){
 const r=byId(id),icon=r?.app==='files'?'doc':r?.app||((PEOPLE[id]&&threads[id])?'messages':id);
 const name=r?recordTitle(r):PEOPLE[id]?.name||APPS[id]?.[0];
 return button('record',id,ico(icon,16)+'<span>'+esc(name)+'</span>'+ico('right',13),'file-link '+css);
}
function openFavours(id){
 if(!S.signal.route||S.signal.ending)return [];
 return favours.filter(f=>f.who===id&&!S.replies.includes('f-'+f.id)&&f.needs.some(d=>d==='gift'?S.gift:seen(d)));
}
function getThread(id){
 const list=threads[id].slice();
 for(const key of S.replies){
 if(key.startsWith('house:')){
  const post=brassPosts[key.slice(6)];
  if(post?.[0]===id)list.push(['them',post[1],'Now']);
  continue;
 }
 const favour=favours.find(f=>key==='f-'+f.id&&id===f.who);
 if(favour){list.push(['me',favour.prompt,'Now'],['them',favour.answer,'Now']);continue}
 const reply=replies[id].find(r=>id+'-'+r[0]===key);if(!reply)continue;
 list.push(['me',reply[1],'Now'],['them',reply[2],'Now']);
 if(reply[3])list.push(['file',reply[3],'Now']);
 }
 if(id==='iona'&&KitchenLine.mail())list.push(['them',KitchenLine.mail(),'Later']);
 if(S.signal.ending&&id==='kit')list.push(['them',ENDINGS[S.signal.ending].reply,'Later']);
 if(S.signal.ending){
 for(const f of favours)if(id===f.who&&S.replies.includes('f-'+f.id))list.push(['them',f[S.signal.ending],'Now']);
 if(id==='kit'&&HouseAfter.result())list.push(['them',HouseAfter.result().message,'Now']);
 }
 return list;
}
function bars(count,id=''){
 const phase=id.charCodeAt(0)||1;
 return Array.from({length:count},(_,i)=>{
 const h=4+Math.abs(Math.sin(i*.48+phase)*Math.cos(i*.38+phase)*18)+Math.abs(Math.sin(i*3.1+phase*.14)*8);
 return '<i style="height:'+Math.round(h)+'px"></i>'
 }).join('');
}
function clip(id){
 const r=byId(id);
 return button('clip',id,`<span class="play-round">${ico('play',18)}</span><span class="clip-bars">${bars(32,id)}</span><small>0:${r.duration}</small>`,'message-clip','aria-label="Open and play Nell’s last voice message"');
}
renderers.messages=v=>{
 const id=v.id;
 if(!id)return `<div class="thread-list scroll"><div class="app-heading"><h2>Messages</h2><span>3 conversations</span></div>${Object.keys(threads).map(k=>{
 const list=getThread(k),last=list.at(-1),text=last[0]==='clip'?'Voice message · 0:23':last[0]==='file'?byId(last[1])?.title||APPS[last[1]]?.[0]:last[1];
 return button('thread',k,avatar(k,44)+'<div class="thread-excerpt"><strong>'+PEOPLE[k].name+(openFavours(k).length?' •':'')+'</strong><time>'+last[2]+'</time><p>'+esc(text)+'</p></div>','thread-row');
 }).join('')}</div>`;
 const person=PEOPLE[id],log=getThread(id),requests=openFavours(id);
 const choices=S.signal.ending?[]:replies[id].filter(r=>!S.replies.includes(id+'-'+r[0])&&!(id==='kit'&&r[0]==='door'&&houseAnswered('door')));
 const canReply=choices.length||requests.length;
 return `<div class="chat">
 <header class="chat-head">${iconButton('thread','','left','All conversations','back-button',20)}${avatar(id,40)}
 <div class="contact"><strong>${person.name}</strong><small>${person.detail}</small></div>
 ${id==='kit'&&!S.signal.ending?iconButton('open','house','house',houseAnswered('door')?'Return to the Housephone':'Answer Milo on the Housephone','hp-quick'+(houseAnswered('door')?'':' waiting'),20):''}
 ${iconButton('contact','','info','About '+person.name,'',17)}</header>
 ${v.info?`<div class="contact-bio">${esc(person.bio)}</div>`:''}
 <div class="conversation">
 ${log.map(([who,text,time],i)=>{
 const showTime=i===0||time.includes('Oct')||time==='Later';
 return (showTime?`<time class="chat-time">${time.includes('Oct')||time==='Later'?time:(deskDay()===23?'Yesterday, ':'Today, ')+time}</time>`:'')+(who==='clip'?clip(text):who==='file'?fileLink(text,'attachment'):`<div class="bubble ${who}">${esc(text)}</div>`);
 }).join('')}</div>
 ${v.reply&&canReply?`<div class="choices"><div class="between"><b>Choose a reply</b>${iconButton('reply','','close','Cancel reply')}</div>${requests.map(f=>button('send-reply','f-'+f.id,esc(f.prompt)+ico('send',15),'reply-option special-request')).join('')}${choices.map(r=>button('send-reply',id+'-'+r[0],esc(r[1])+ico('send',15),'reply-option')).join('')}</div>`:''}
 <footer class="chat-foot">${canReply?button('reply','',`<span>Reply to ${person.name.split(' ')[0]}…</span><i>${ico('up',16)}</i>`,'reply-bar'):id==='kit'&&HouseAfter.available()&&!HouseAfter.result()?HouseAfter.link():button('thread','',ico('left',15)+' All conversations','soft')}</footer></div>`;
};
Object.assign(actions,{
 thread(id){openApp('messages',{id,reply:false,info:false})},
 reply(){const v=view('messages');v.reply=!v.reply;v.info=false;drawWindow('messages');save()},
 contact(){const v=view('messages');v.info=!v.info;v.reply=false;drawWindow('messages');save()},
 'send-reply'(key){if(!S.replies.includes(key))S.replies.push(key);view('messages').reply=false;drawWindow('messages');refresh('signal');save();soundCue('send')},
 clip(id){openRecord(id);playTape(id)}
});

function dateKey(r){
 const [day,month,,stamp]=r.date.split(' ');
 const [hour,minute]=stamp.split(':').map(Number);
 const m='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(month);
 return Date.UTC(2087,m,Number(day),hour,minute);
}
const sortedRecords=()=>allRecords().slice().sort((a,b)=>dateKey(b)-dateKey(a));
const hasMixer=()=>!!renderers.mixer;
const kept=id=>S.pins.includes(id);
function keeper(id){
 return iconButton('keep',id,kept(id)?'saved':'bookmark',kept(id)?'Remove from Saved':'Save in Files',kept(id)?'kept':'');
}
function detailTools(r,back='list'){
 const bin=S.trash.includes(r.id);
 return `<div class="detail-tools"><div class="hstack">${button(back,r.app,ico('left',16)+(r.app==='files'?'Files':APPS[r.app][0]),'back-link')}</div>
 <div class="hstack">
 ${!r.mine?iconButton('compare-one',r.id,'trace','Compare in Timeline')+iconButton('annotate',r.id,'notes','Make a note about this'):''}
 ${r.folder?iconButton('file-menu',r.id,'more','File actions'):''}
 ${keeper(r.id)}${bin?iconButton('untrash',r.id,'undo','Restore from Trash'):''}
 </div></div>`;
}
function references(r){
 const ids=[...(r.links||[])];
 if(r.id===KEEPSAKE.from)ids.push(KEEPSAKE.start);
 const links=ids.length?`<div class="references"><span class="eyebrow">Related</span><div class="ref-links">${ids.map(t=>fileLink(t)).join('')}</div></div>`:'';
 const windowLink=['sill','landing','bellBook'].includes(r.id)&&!S.signal.ending?'<div class="hv-ref">'+kitchenButton()+'</div>':'';
 return links+windowLink+brassCompare(r.id)+(typeof memoryCard==='function'?memoryCard(r.id):'');
}
function docBody(r){
 if(r.mine)return `<label class="sr" for="edit-title">Note title</label><input id="edit-title" data-note-title="${r.id}" placeholder="Untitled" value="${esc(r.title)}" maxlength="64">
 ${r.source&&byId(r.source)?'<div class="source-note">'+fileLink(r.source)+'</div>':''}
 <textarea data-note-body="${r.id}" aria-label="Note text" placeholder="Write something for this desk…" maxlength="12000">${esc(r.body)}</textarea><span class="subtle">Stored on this desk · Personal</span>`;
 const person=r.person
 ?button('thread',r.person,avatar(r.person,35)+'<span>'+esc(r.by)+'</span>'+ico('messages',14),'sender-link','aria-label="Open conversation with '+esc(r.by)+'"')
 :'<span class="document-by">'+esc(r.by)+'</span>';
 return `<div class="doc-meta">${person}<time>${esc(r.date)}</time></div>
 <h2>${esc(recordTitle(r))}</h2>
 ${r.id==='bellBook'&&!S.signal.ending?HouseHook.render():''}
 ${r.id==='bellSeal'?HouseSlip.render():''}
 ${r.app==='wave'?transcript(r):`<div class="prose ${r.formal?'formal':''}">${esc(r.body)}</div>`}
 ${references(r)}`;
}
function rowDoc(r,id,app){
 const unread=r.unread&&!seen(r.id);
 const heading=app==='mail'?r.by:recordTitle(r);
 const subtitle=app==='mail'?recordTitle(r):r.by;
 return button('record',r.id,`
 <div class="row-title">${unread?'<i class="unread"></i>':''}<strong>${esc(heading)}</strong>${kept(r.id)?ico('saved',13):''}</div>
 <div class="row-sub">${esc(subtitle)}</div>
 <div class="row-date">${r.app==='wave'?fmt(r.duration)+' &nbsp;·&nbsp; ':''}${esc(r.date)}</div>`,'doc-row'+(r.id===id?' selected':''));
}
function reader(app,v){
 const all=sortedRecords().filter(r=>r.app===app&&!S.trash.includes(r.id));
 const docs=all.filter(r=>v.filter!=='unread'||r.unread&&!seen(r.id));
 const r=byId(v.id);
 const name={mail:'Inbox',notes:'Notes',wave:'Recordings'}[app];
 const extra=app==='mail'?button('unread','',v.filter==='unread'?'Show all':'Unread','micro'):(app==='notes'?iconButton('new-note','','notes','New note'):hasMixer()?button('open','mixer',ico('wave',16)+' Mixer','micro'):'');
 const home=app==='mail'?['Letters to Nell','Select a message to read it.']:app==='notes'?['From Nell’s desk','Open a note, or write your own.']:['Field recordings','Open a tape for sound and a transcript.'];
 return `<div class="split ${r?'has-doc':''}"><aside class="library">
 <div class="between library-head"><h3>${name}</h3>${extra}</div>
 <div class="scroll" data-scroll>${docs.map(d=>rowDoc(d,v.id,app)).join('')||'<div class="empty">Nothing here.</div>'}</div>
 </aside><article class="reader">
 ${r?detailTools(r)+`<div class="scroll document" data-scroll>${docBody(r)}</div>`:blank(app,...home,app==='notes'?button('new-note','','New note','soft'):app==='wave'&&hasMixer()?button('open','mixer','Open field mixer','soft'):'')}
 </article></div>`;
}
for(const app of ['mail','wave','notes'])renderers[app]=v=>reader(app,v);
function blank(icon,title,text,extra=''){
 return `<div class="blank">${obj(icon,62)}<strong>${esc(title)}</strong><span>${esc(text)}</span>${extra}</div>`;
}
function fileItem(r){
 const source=r.app==='files'?'doc':r.app;
 return button('record',r.id,`<span class="file-icon">${r.image?`<img src="${photoPath(r.image)}" alt="">`:obj(source,43)}</span><span class="filename">${esc(recordTitle(r))}</span><small>${r.date.split(' · ')[0]}${kept(r.id)?' '+ico('saved',12):''}</small>`,'file-tile');
}
renderers.files=v=>{
 const folder=v.folder||'home',r=byId(v.id);
 const set=folder==='kept'?S.pins.map(byId):folder==='recent'?S.seen.map(byId):folder==='trash'?S.trash.map(byId):sortedRecords().filter(d=>!S.trash.includes(d.id)&&d.folder&&(folder==='home'||folder===d.folder));
 const rows=set.filter(Boolean);
 const icons={home:'home',personal:'person',work:'files',kept:'bookmark',recent:'clock',trash:'trash'};
 return `<div class="split file-browser ${r?'has-doc':''}">
 <aside class="file-rail"><div class="owner">${avatar('nell',35)}<div>Nell Vey<small>Cable House · 4C</small></div></div>
 ${Object.entries(FOLDERS).map(([id,title])=>button('folder',id,ico(icons[id],16)+title,'side-choice'+(id===folder?' selected':''))).join('')}
 <div class="files-foot">${button('open','trace',ico('trace',15)+' Timeline','side-choice')}${button('search','',ico('search',15)+' Search','side-choice')}</div></aside>
 <article class="reader">${r?detailTools(r)+`<div class="scroll document" data-scroll>${docBody(r)}</div>`:`
 <header class="between files-head"><div class="hstack">${folder==='home'?'':iconButton('folder','home','left','Home')}<h3>${FOLDERS[folder]}</h3><span class="subtle">${rows.length}</span></div><div class="hstack">${iconButton('new-note','','notes','New note')}${iconButton('file-view','',v.rows?'grid':'list',v.rows?'Show grid':'Show list')}</div></header>
 <div class="file-mobile">${button('open','trace','Timeline','micro')}${Object.entries(FOLDERS).map(([id,name])=>button('folder',id,name,id===folder?'micro selected':'micro')).join('')}</div>
 <div class="file-pane scroll" data-scroll>
 ${folder==='home'?`<div class="folder-pair">${['personal','work'].map(k=>button('folder',k,obj(k,41)+FOLDERS[k]+ico('right',15),'soft')).join('')}</div><div class="eyebrow">All local files</div>`:''}
 ${folder==='trash'?'<p class="empty small">Files here can still be opened and restored.</p>':''}
 <div class="file-grid ${v.rows?'file-rows':''}">${rows.map(fileItem).join('')}</div>
 ${rows.length?'':blank(folder==='trash'?'trash':'files',folder==='kept'?'Nothing saved yet':'Nothing here',folder==='kept'?'Use the bookmark button in any record.':'Open a record to add it to Recent.')}
 </div>`}</article></div>`;
};
renderers.photos=v=>{
 const r=byId(v.id),roll=sortedRecords().filter(d=>d.app==='photos'&&!S.trash.includes(d.id));
 if(!r)return `<div class="scroll"><div class="app-heading"><h2>Camera roll</h2><span>${roll.length} photographs · 2087</span></div><div class="gallery">
 ${roll.map(d=>button('record',d.id,`<img src="${photoPath(d.image)}" alt="${esc(d.alt)}"><strong>${esc(d.title)}</strong><small>${d.date}</small>`,'thumb')).join('')}
 </div></div>`;
 const photo=`<img src="${photoPath(r.image)}" alt="${esc(r.alt)}">`;
 return `<div class="photo-view ${v.zoom?'zoom':''}">${detailTools(r)}
 <div class="scroll" data-scroll>
 <div class="image-stage">
 ${iconButton('photo-step','-1','left','Previous photo','',24)}
 ${button('zoom','',photo,'photograph','aria-label="'+(v.zoom?'Fit photo':'Enlarge photo')+'"')}${iconButton('photo-step','1','right','Next photo','',24)}
 </div>
 <div class="caption"><div class="between"><h2>${esc(recordTitle(r))}</h2>${iconButton('wall',r.image,'photos','Set as wallpaper')}</div>
 <div class="doc-meta">${esc(r.by)} <time>${r.date}</time></div>
 <div class="prose">${esc(r.body)}</div>
 <details><summary>Image description</summary><p>${esc(r.alt)}</p></details>${references(r)}</div>
 </div></div>`;
};
const money=value=>Math.abs(value).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
renderers.wallet=v=>{
 const rows=sortedRecords().filter(d=>d.app==='wallet'),r=byId(v.id);
 const balance=392.6+rows.reduce((s,d)=>s+d.amount,0);
 return `<div class="split ledger ${r?'has-doc':''}"><aside class="library">
 <div class="credit-card"><div class="between"><strong>Merrow Mutual</strong>${ico('planet',17)}</div>
 <div class="balance">₥ ${money(balance)}</div><div class="between"><span>NELL VEY</span><span>•• 04</span></div></div>
 <div class="library-head between"><h3>Activity</h3></div>
 <div class="scroll" data-scroll>${rows.map(d=>button('record',d.id,`<div><strong>${esc(d.title)}</strong><small>${d.date}</small></div><b class="${d.amount>0?'plus-amount':''}">${d.amount>0?'+':'−'}${money(d.amount)}</b>`,'entry'+(r===d?' selected':''))).join('')}</div>
 </aside><article class="reader">${r?detailTools(r)+`<div class="scroll document" data-scroll><div class="receipt"><span class="eyebrow">Transaction receipt</span><h2>${esc(r.title)}</h2><strong>${r.amount<0?'−':'+'} ₥ ${money(r.amount)}</strong><p>${esc(r.body)}</p><div>${r.date} · ${esc(r.by)}</div></div>${references(r)}</div>`:blank('wallet','Household account','Select an entry to see the receipt.')}</article></div>`;
};
renderers.news=v=>{
 const r=byId(v.id),rows=sortedRecords().filter(d=>d.app==='news');
 return `<div class="scroll newspaper"><div class="masthead">${button('list','news','The Basin Post')}<span>Wednesday, 22 October 2087 &nbsp; · &nbsp; Evening edition</span></div>
 ${r?`<div class="story-page">${detailTools(r)}<div class="eyebrow">${esc(r.section)}   /   ${r.date}</div><h2>${esc(r.title)}</h2><div class="prose">${esc(r.body)}</div>${references(r)}</div>`:`<div class="headlines">${rows.map((d,i)=>button('record',d.id,`${i===0?'<img src="assets/basin.webp" alt="">':''}<div><small>${d.section}  /  ${d.date.split(' · ')[0]}</small><h2>${d.title}</h2><p>${esc(d.body.split('\n')[0])}</p></div>`,'headline')).join('')}</div>`}</div>`;
};
renderers.calendar=v=>{
 const rows=sortedRecords().filter(d=>d.app==='calendar').reverse(),r=byId(v.id);
 const day=v.day||deskDay(), dayEvents=rows.filter(d=>d.day===day);
 return `<div class="agenda scroll"><section class="month"><div class="between"><h2>October <span>2087</span></h2>${button('day',deskDay(),'Today','micro')}</div>
 <div class="calendar-grid">${['M','T','W','T','F','S','S'].map(s=>'<small>'+s+'</small>').join('')}<span></span><span></span>
 ${Array.from({length:31},(_,i)=>button('day',i+1,(i+1)+(rows.some(r=>r.day===i+1)?'<i></i>':''),'day'+(i+1===day?' selected':'')+(i+1===deskDay()?' today':''),'aria-label="October '+(i+1)+'"')).join('')}</div>
 <div class="calendar-legend"><i></i> Scheduled &nbsp;·&nbsp; This month’s local copy</div></section>
 <div class="schedule"><header class="between"><h3>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][(day+1)%7]}, ${day} Oct</h3>${r?keeper(r.id):''}</header>
 ${dayEvents.map(d=>button('record',d.id,`<small>${d.time}</small><span><b>${esc(d.title)}</b><small>${esc(d.by)}</small></span>`,'event'+(d===r?' selected':''))).join('')||'<p class="empty">A free day.</p>'}
 ${r?`<div class="event-desc"><div class="prose">${esc(r.body)}</div>${r.id==='dayoff'&&HouseAfter.available()?'<div class="hp-annotation">Pip · '+esc(HouseAfter.result()?.note||'I still have a question for you.')+'</div>'+HouseAfter.link('micro'):''}${references(r)}</div>`:''}
 </div></div>`;
};
function syncFiles(){
 for(const id of ['files','mail','notes','wave','photos','wallet','news','calendar','signal','trace','house'])if(getWin(id))refresh(id);
 paintDock();save();
}
function moveFile(id,restore){
 S.trash=restore?S.trash.filter(t=>t!==id):uniq([id,...S.trash]);
 if(!restore){
 for(const a of ['files','wave','notes','photos'])if(view(a).id===id)view(a).id=null;
 if(playing?.id===id)stopAudio();
 }
 syncFiles();toast(restore?'Restored to '+FOLDERS[byId(id).folder]+'.':'Moved to Trash. You can restore it at any time.')
}
Object.assign(actions,{
 play:id=>playTape(id),
 seek(key){const [id,t]=key.split(':');playTape(id,Number(t))},
 list(id){if(id==='wave')stopAudio();openApp(id,{id:null,zoom:false})},
 keep(id){
 const had=kept(id);S.pins=had?S.pins.filter(t=>t!==id):[id,...S.pins];syncFiles();toast(had?'Removed from Saved.':'Saved in Files · Saved.')
 },
 unread(){const v=view('mail');v.filter=v.filter==='unread'?'all':'unread';v.id=null;drawWindow('mail');save()},
 'file-view'(){const v=view('files');v.rows=!v.rows;drawWindow('files');save()},
 'file-menu'(id,el){
 const bin=S.trash.includes(id);
 const body=button('rename',id,'Rename…','menu-item')+button('duplicate',id,'Copy text to a new note','menu-item')+button(bin?'untrash':'trash',id,bin?'Restore file':'Move to Trash','menu-item');
 show('<div class="menu glass">'+body+'</div>','menu',el);overlay='menu:file';
 },
 trash:id=>moveFile(id,false),untrash:id=>moveFile(id,true),
 rename(id){
 modal('Rename file','<input autofocus data-rename style="width:100%" value="'+esc(recordTitle(byId(id)))+'" aria-label="File name" maxlength="64">',button('dismiss','','Cancel','soft')+button('rename-now',id,'Rename','primary'));
 $('[data-rename]').select();
 },
 'rename-now'(id,el){
 const title=$('[data-rename]',el.closest('.dialog')).value.trim();if(!title){toast('The file name was left unchanged.');return}
 if(byId(id).mine)byId(id).title=title;else S.renamed[id]=title;
 syncFiles()
 },
 duplicate(id){const r=byId(id);createNote('Copy of '+recordTitle(r),r.body)},
 'new-note'(){createNote()},
 'compare-one'(id){
 const v=view('trace'),other=(v.pair||[]).find(k=>k!==id&&seen(k)&&byId(k));
 openApp('trace',{saved:false,pair:other?[other,id]:[id]})
 },
 annotate(id){const r=byId(id);createNote(('On '+recordTitle(r)).slice(0,64),'',id);$('[data-note-body]')?.focus()},

 'photo-step'(direction){
 const roll=sortedRecords().filter(d=>d.app==='photos'&&!S.trash.includes(d.id));
 if(!roll.length)return;
 const idx=roll.findIndex(r=>r.id===view('photos').id);openRecord(roll[(idx+Number(direction)+roll.length)%roll.length].id)
 },
 zoom(){const v=view('photos');v.zoom=!v.zoom;drawWindow('photos');save()},
 wall(id){S.settings.wall=id;wallpaper();refresh('tools');save();toast('Wallpaper changed.')},
 day(day){openApp('calendar',{day:Number(day),id:null})}
});
function createNote(title='',body='',source=null){
 const id='n'+Date.now().toString(36);
 S.notes.unshift({app:'notes',folder:'personal',mine:true,source,id,title:title||'Untitled',by:'This desk',body,date:deskDay()+' Oct · '+when(false)[0]});
 openRecord(id);refresh('files');
 const input=$('#edit-title');input.focus();input.select();
}
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('[data-rename]')){e.preventDefault();$('[data-do="rename-now"]')?.click()}
 if(e.key==='Enter'&&e.target.matches('[data-note-title]')){e.preventDefault();$('[data-note-body]').focus()}
});
document.addEventListener('input',e=>{
 const title=e.target.dataset.noteTitle,body=e.target.dataset.noteBody;
 if(!title&&!body)return;
 const r=byId(title||body);if(!r?.mine)return;
 if(title){
 r.title=e.target.value.trim()||'Untitled';
 const el=$('.notes-window .doc-row.selected strong');if(el)el.textContent=r.title;
 }else r.body=e.target.value;
 refresh('files');save();
});
