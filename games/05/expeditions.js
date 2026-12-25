/* Independent local games. The atlas never fetches or starts them in the background. */
(function(root){
  'use strict';
  const shelves=[
    ["pulsar","Pulsar Match","clock","Turn three pulsars until their pulses agree."],
    ["fold","The Fold","route","Fold the path of a probe through a pair of wormholes."],
    ["transit","Transit Detective","light","Fit the shadows of unseen worlds against a star."],
    ["strata","Strata","archive","Brush through layers of lunar history and put the discoveries in order."],
    ["choir","Dust Choir","wave","Tune waves until the right islands of dust light up."],
    ["tide","Tidal Lock","true","Keep a migrating settlement in the last habitable band of twilight."],
    ["fieldbook","Fieldbook","book","Piece together a greeting in a language made of shapes."],
    ["redshift","Redshift","bars","Separate atmospheres from the light of a star."],
    ["lab1","Prism Weave","trace","Redirect three colors of starlight into an array of alien eyes."],
    ["lab2","The Last Relay","route","Rescue a cargo of living archives ahead of a supernova."],
    ["lab3","Parallax Diver","target","Move two telescopes apart until an invisible relic comes into focus."],
    ["lab4","Sky Loom","star","Trace luminous creatures in a single stroke, then make one of your own."],
    ['calendar','The Longest Day','clock','Turn five clocks built for minds that barely agree on the meaning of now.'],
    ['strange','Strange Bodies','leaf','Change the senses of three alien bodies. See the portrait they make of you.'],
    ['dark','Dark Forest','radio','Every transmission costs a year. Decide who should learn your location.'],
    ['relics','Relic Hunter','target','Turn dead machines until their shadows reveal the minds that built them.'],
    ['orbit','Sunsmith','galaxy','Launch planets into stable resonances and hear their orbital music.'],
    ['ark','Seedship','route','Carry a civilization through nine strange worlds and decide where the voyage ends.']
  ];
  root.Expeditions=function(a,p){
    const cards=shelves.map(([dir,title,glyph,copy])=>`<a class="list-row expedition" href="extras/${dir}/index.html">
      <span class="site-icon">${icon(glyph)}</span><span class="list-copy"><strong>${title}</strong><small>${copy}</small></span>${icon('arrow')}</a>`).join('');
    p.modal('expeditions',icon('star')+' Field guide','Other expeditions',`
      <p class="intro">These games open in this tab with their own rules and saves. Use your browser’s Back button to return to the galaxy.</p>
      <div class="exp-search"><label for="exp-query" class="sr-only">Find an expedition</label><input id="exp-query" type="search" placeholder="Find an expedition" autocomplete="off"><span id="exp-count" class="mono muted" aria-live="polite"></span></div>
      <div id="exp-list" class="list">${cards}</div>${p.foot(a.action('guide','Field guide','text-button')+a.action('close','Back to galaxy','secondary'))}`);
    const input=a.$('exp-query');
    const links=[...a.$('exp-list').querySelectorAll('a')];
    input.oninput=()=>{
      const q=input.value.toLowerCase().trim();
      let shown=0;
      for(const row of links) {
        row.hidden=!row.textContent.toLowerCase().includes(q);
        if(!row.hidden)shown++;
      }
      a.$('exp-count').textContent=shown+' of '+links.length;
    };
    input.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      const matches=links.filter(row=>!row.hidden);
      if(matches.length===1){e.preventDefault();matches[0].click();}
    };
    input.oninput();
  };
})(globalThis);
