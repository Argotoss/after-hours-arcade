'use strict';

// This directory is deliberately independent of the receiver and its save file.
const Annex = (() => {
  const rooms = [
    ['Radio room', [
      ['recorder','The Lost Reels','Interlock waveforms in a room that remembers.'],
      ['blind','Blind Frequency','Repair three loops of damaged tape.'],
      ['pulse','Pulse Alphabet','Learn to speak in lengths of light.'],
      ['echo','Echo Canyon','Find a path through the mountains.']
    ]],
    ['Night watch', [
      ['eclipse','Shadow Transit','Read a star by what passes in front of it.'],
      ['beacon','Beacon Keeper','Keep the observatory alive in a snowstorm.']
    ]],
    ['On the mountain', [
      ['switchback','Switchback','Route supply trains across the ridge.'],
      ['sounding','Sounding Ice','Probe the lake and locate its lost objects.'],
      ['downwind','Downwind','Ride the upper winds and land a balloon.'],
      ['fieldbook','Night Sounds','Match a sound to its visual signature.'],
    ]],
    ['Instrument workshop', [
      ['negative','The Negative','Develop the missing parts of a photograph.'],
      ['zenith','Clockwork Zenith','Bring a mechanical model of the sky into alignment.'],
      ['lab2','Orbit Exchange','Dispatch messages between moving satellites.'],
      ['lab4','Relay Loom','Wire a patchboard or build your own puzzle.'],
      ['lab3','Meteor Choir','Catch a fleeting pattern on a long exposure.'],
      ['lab1','Optical Bench','Move glass plates to recover a stellar spectrum.'],
    ]],
    ['Small instruments', [
      ['fold','Paper Sky','Fold a chart to match stars on opposite faces.'],
      ['frost','Frost Line','Clear the frozen dish with coupled heater controls.'],
      ['meridian','Meridian','Take a night sight with a brass sextant.'],
    ]]
  ];
  function directory() {
    return '<label class="shelf-search">Find a game<input type="search" autocomplete="off" id="shelf-search" placeholder="Try “tape” or “satellite”"></label>'+
      '<p id="no-games" class="prose" hidden>No matches. Clear the search to see all rooms.</p>'+
      rooms.map(([title,items])=>'<section class="annex-shelf"><h3 class="section-label">'+title+'</h3>'+
      items.map(([slug,name,description])=>
        '<a href="extras/'+slug+'/index.html"><span><strong>'+name+'</strong><small>'+description+'</small></span><svg aria-hidden="true" class="icon"><use href="#i-right"/></svg></a>'
      ).join('')+'</section>').join('');
  }
  function filter(query,root) {
    const term=query.trim().toLowerCase();
    let matches=0;
    for(const group of root.querySelectorAll('.annex-shelf')){
      let found=false;
      for(const link of group.querySelectorAll('a')){
        link.hidden=!link.textContent.toLowerCase().includes(term);
        if(!link.hidden){found=true;matches++;}
      }
      group.hidden=!found;
    }
    root.querySelector('#no-games').hidden=matches>0;
  }
  return {directory,filter};
})();
