/* The campaign desk stores decisions only. Source text, effects and returns
   are always rebuilt from this season's stories, including on save import. */
window.Campaign = (() => {
  'use strict';
  const bins = ['Supports', 'Challenges', 'Set aside'];
  const file = week => ElectionFiles.get(week);
  const empty = () => ({sorting:[-1,-1,-1,-1],verified:false,route:-1});
  function correct(week,sorting) {
    return file(week).cards.map((card,i) => card.bin === sorting[i]);
  }
  function restore(week,raw) {
    const {sorting,verified,route} = raw;
    if (!Array.isArray(sorting) || sorting.length !== 4 ||
        sorting.some(n => !Number.isInteger(n) || n < -1 || n > 2) ||
        typeof verified !== 'boolean' || (verified && !correct(week,sorting).every(Boolean)) ||
        !Number.isInteger(route) || route < -1 || route > 3) throw Error('Invalid campaign desk');
    return {sorting:[...sorting],verified,route};
  }
  function investigate(story,week) {
    CampaignCopy.revise(week,story);
    const report = file(week).report;
    story.options.push({...report,requires:[],exclusive:true});
  }
  function sort(d,index,bin) {
    if (d.verified || !Number.isInteger(index) || index < 0 || index >= 4 ||
        !Number.isInteger(bin) || bin < -1 || bin >= bins.length) return false;
    d.sorting[index] = bin;
    return true;
  }
  function verify(s) {
    const d = s.draft;
    if (d.verified || d.sorting.includes(-1)) return null;
    const matches = correct(s.week,d.sorting);
    if (matches.every(Boolean)) {
      d.verified = true;
      d.picks.council = s.stories.council.options.findIndex(o => o.exclusive);
    }
    return matches;
  }
  return {bins,file,empty,restore,investigate,sort,verify};
})();
