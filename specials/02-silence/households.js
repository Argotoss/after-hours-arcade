// One living population per branch. Each interval resolves in at most eight
// pulses, so a crossing of twelve thousand years costs no more than a century.
window.SilenceHouses = (() => {
  'use strict';
  const names=['The Keepers','The Makers','The Pilots'];
  const perks=['kin','craft','bond'];
  const work=['kinship','insight','accord'];
  const starts=[18,13,12];
  const trials=[
    ['A late frost','A kiln fire','An early flood'],
    ['A failed harvest','A shortage of ore','Salt in the wells'],
    ['A fever','A mine collapse','A winter of ice'],
    ['A grass fire','A glass blight','A broken dam'],
    ['A grain beetle','A city fire','A season of gales'],
    ['A crowded winter','A boiler failure','Smoke over the river'],
    ['A drought','A grid failure','A poisoned tide'],
    ['An orchard blight','A cracked airlock','An orbital storm'],
    ['A failed seed vault','A fuel shortage','A broken sail'],
    ['An empty nursery','A failing reactor','An error in the charts'],
    ['A memory plague','A mirrored sun','A tide of dust'],
    ['A vanishing name','A counterfeit archive','A duplicated star']
  ];
  const prices=[
    ['The Keepers set an extra place for every missing cousin.','The Keepers teach each child the route home by heart.'],
    ['The Makers rebuild a workshop with parts from three ages.','The Makers send their apprentices to every branch.'],
    ['The Pilots follow a new current beyond the maps.','The Pilots learn to recognize a ship by its silence.']
  ];
  function forecast(state,random){
    const target=Math.floor(random(133+state.step)*3);
    return {target,name:trials[state.step][target]};
  }
  function bonus(state){
    return state.ward>=0 && state.ward<3?{[perks[state.ward]]:3}:{};
  }
  function advance(s,delta,span,random,hazard) {
    const {target,name}=forecast(s,random);
    const start=s.houses.slice(), moves=[];
    const ticks=Math.min(8,Math.max(3,Math.round(Math.log2(span+1)-1)));
    const food=.039+.00074*s.kin+.0006*s.craft+.00028*s.bond;
    let population=start.slice();
    const balanced=s.ward===-1;
    const sheltered=target===s.ward;
    const scale=1+Math.min(1.7,span/2800)*.087;
    let lost=0, imitations=0, fostered=0;
    for(let t=0;t<ticks;t++){
      const born=population.map((n,i)=>{
        const local=.031*random(1600+s.step*60+t*4+i);
        const talent=Number(delta[perks[i]]>0)*.026;
        const care=i===s.ward ? .025 : balanced ? .01 : 0;
        return n*(1+(food+local+talent+care)*scale);
      });
      if(t===Math.floor(ticks/2)){
        const loss=(.43-.0023*s[perks[target]])*(sheltered ? .17 : balanced ? .76 : 1);
        lost=born[target]*loss;
        born[target]-=lost;
        if(!sheltered&&s.kin>45){
          const refuge=(s.kin-45)/180;
          for(let i=0;i<3;i++)if(i!==target){
            const travelers=Math.min(lost*refuge,born[i]*.05);
            born[i]-=travelers;
            born[target]+=travelers;
            fostered+=travelers;
          }
        }
      }
      if(t===ticks-1&&hazard){
        imitations=born.reduce((sum,n)=>sum+n*.48,0);
        born.forEach((n,i)=>{born[i]=n*.52;});
      }
      population=born;
      moves.push(Math.round(born.reduce((total,x)=>total+x,0)));
    }
    const finish=population.map(n=>Math.max(1,Math.round(n)));
    const pop=finish.reduce((sum,n)=>sum+n,0);
    moves[moves.length-1]=pop;
    const largest=finish.indexOf(Math.max(...finish));
    return {start,finish,moves,pop,ward:s.ward,span,target,name,lost:Math.round(lost),
      imitations:Math.round(imitations),fostered:Math.round(fostered),
      custom:prices[largest][s.step<6?0:1]};
  }
  return {names,work,starts,bonus,forecast,advance};
})();
