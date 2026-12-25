// The closing tape uses the listener's actual fader positions, including retakes.
(() => {
  const $ = id => document.getElementById(id);
  const duration = 16 * 60 / 94;
  const time = n => Math.floor(n/60) + ':' + String(Math.floor(n%60)).padStart(2,'0');
  let active = false, frame, place = 0, last = -1, startAt, tracks, names, onMix, onEnd;
  const tape = $('tape');
  function stop() {
    active = false;
    window.cancelAnimationFrame(frame);
    $('cassette').classList.remove('turning');
    $('tapePlay').textContent = 'Play';
  }
  function display() {
    const index = Math.min(tracks.length-1,Math.floor(place / duration));
    const elapsed = place - index * duration;
    const track = tracks[index];
    let level = track.amount;
    if (track.opening !== undefined) {
      const t = Math.min(1,Math.max(0,(elapsed/duration-.35)/.3));
      level = Math.round(track.opening + t * (track.amount - track.opening));
    }
    if (last!==index) {
      $('tapeLabel').textContent = String(index+1).padStart(2,'0')+' / '+track.person;
      $('tapeNames').textContent = names[track.first]+' + '+names[track.second];
      $('tapeSleeves').innerHTML = sleeve(track.first)+sleeve(track.second);
      last = index;
    }
    $('tapeTime').textContent = time(place)+' / '+time(duration*tracks.length);
    $('scrub').value = place;
    $('scrub').setAttribute('aria-valuetext',time(place)+' · '+track.person);
    $('tapeMix').textContent = level+'%  /  '+(100-level)+'%';
    if (active) onMix(track.first,track.second,100-level);
  }
  function step(now) {
    if (!active) return;
    if (now-startAt>=duration*tracks.length*1000) {
      place = duration*tracks.length; display(); stop(); onMix(null,null,50);
      $('tapePlay').textContent = 'Replay';
      return;
    }
    place = Math.max(0,(now-startAt)/1000);
    if (!step.prev || now-step.prev>75) { display(); step.prev = now; }
    frame = window.requestAnimationFrame(step);
  }
  function play() {
    if (place>=duration*tracks.length) place = 0;
    active = true;
    startAt = performance.now()-place*1000;
    $('cassette').classList.add('turning');
    $('tapePlay').textContent = 'Pause';
    display(); frame = window.requestAnimationFrame(step);
  }
  function pause() { stop(); onMix(null,null,50); }
  $('tapePlay').onclick = () => active ? pause() : play();
  $('scrub').oninput = e => {
    place = +e.target.value;
    startAt = performance.now()-place*1000;
    display();
    if (!active) $('tapePlay').textContent = 'Play';
  };
  document.addEventListener('visibilitychange',()=>{ if (active && document.hidden) pause(); });
  tape.onclose = () => { stop(); onEnd(); };
  window.playTape = (set, records, side, mix, resume) => {
    tracks = set; names = records; onMix = mix; onEnd = resume;
    last = -1; place = 0;
    $('tapeSide').textContent = '88.3 FM / SIDE '+side;
    $('scrub').max = duration*set.length;
    tape.showModal();
    play();
  };
})();
