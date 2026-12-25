/* A route sends the first handcart to one ward, at the expense of the rest.
   One copy can reach a whole boarding house. Readers and electors are separate. */
window.Wards = (() => {
  'use strict';
  const districts = [
    {name:'East Quay', beat:'dock', second:'wire', stands:23, register:6420, base:-5, price:1.2, issue:'Cargo, safety and the night shift'},
    {name:'Rookery', beat:'rook', second:'council', stands:26, register:7860, base:5, price:1.6, issue:'Clean water and the rent book'},
    {name:'West Line', beat:'life', second:'dock', stands:29, register:7150, base:4, price:0.9, issue:'Street fares and working hours'},
    {name:'Court Hill', beat:'council', second:'wire', stands:22, register:5500, base:-7, price:0.45, issue:'City contracts and appointments'}
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const weights=[1.5,1,.65];
  function affinity(ward,key) {
    return key===ward.beat ? 1 : key===ward.second ? .55 : key==='council' ? .4 : .15;
  }
  function interest(ward,items) {
    return items.reduce((v,a,i)=>v+weights[i]*affinity(ward,a.key),0);
  }
  function draw({route,items,price}) {
    if(route<0)return 0;
    const ward=districts[route];
    // The trade-off is visible in the press estimate before printing.
    return Math.round((interest(ward,items)-1.5)*7 + (2-price)*(ward.price-1)*5)*50;
  }
  function split(copies,shares) {
    const total=shares.reduce((a,b)=>a+b,0);
    const exact=shares.map(w=>w*copies/total);
    const piles=exact.map(Math.floor);
    const left=copies-piles.reduce((a,b)=>a+b,0);
    const order=piles.map((n,i)=>({i,part:exact[i]-n})).sort((a,b)=>b.part-a.part);
    for(let i=0;i<left;i++)piles[order[i].i]++;
    return piles;
  }
  function resolve({week,previous,items,copies,ad,price,trust,care,poll,route}) {
    const lastTotal=previous?.reduce((n,r)=>n+r.readers,0);
    const shares=districts.map((ward,i)=>{
      const old=previous?100*previous[i].readers/lastTotal:ward.stands;
      const base=ward.stands*.75+old*.25;
      const first=route<0 ? 1 : route===i ? 1.56 : .85;
      const market=.72+interest(ward,items)*.22+(2-price)*.14*ward.price;
      return base*first*market;
    });
    const sales=split(copies,shares);
    return districts.map((ward,i)=>{
      const last=previous?.[i];
      const support=last ? 100*last.reed/last.voters : clamp(poll+ward.base,2,98);
      const reach=clamp(sales[i]/(ward.register*.42),.32,1.52);
      const influence=(.56+trust/140)*reach;
      const columns=items.map((a,j)=> {
        const local=affinity(ward,a.key);
        const slant=a.reform*(.58+local*.59);
        // A civic story without an endorsement can still draw voters to the polls.
        return weights[j]*slant*influence;
      });
      const adSwing=ad===1 ? -1.65*reach : 0;
      const change=columns.reduce((v,c)=>v+c,adSwing);
      const share=clamp(support+change,2,98);
      const activity=items.reduce((v,a,j)=>v+weights[j]*affinity(ward,a.key)*(a.care*.39+a.trust*.26+1.1),0);
      const turnout=clamp(62+(last ? (last.turnout-62)*.6 : 0)+(care-50)*.045+
        activity*reach+(week===8?4:0)+(2-price)*ward.price,40,94);
      const voters=Math.round(ward.register*turnout/100);
      const reed=Math.round(voters*share/100);
      const pivot=columns.reduce((best,n,j)=>Math.abs(n)>Math.abs(columns[best])?j:best,0);
      const cause=Math.abs(columns[pivot])>Math.abs(adSwing) ? items[pivot].beat :
        adSwing ? 'Paid announcement' : ward.issue;
      return {id:i,name:ward.name,readers:sales[i],reed,voters,turnout:Math.round(turnout*10)/10,
        swing:Math.round((100*reed/voters-support)*10)/10||0,cause};
    });
  }
  function tally(wards) {
    const reed=wards.reduce((a,r)=>a+r.reed,0);
    const voters=wards.reduce((a,r)=>a+r.voters,0);
    const vale=voters-reed;
    const winner=reed>vale?'Reed':'Vale';
    return {reed,vale,voters,winner,margin:Math.abs(reed-vale),poll:Math.round(100*reed/voters)};
  }
  return {districts,weights,draw,resolve,tally};
})();
