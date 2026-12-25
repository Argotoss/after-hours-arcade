/* GODSIM — household decisions. The caller owns the calendar and applies all deltas. */
(function (root) {
  "use strict";

  function context(w) {
    const l=w?.watch?.legacy;
    if (!l?.heirloom) return null;
    const p=root.Sim.person(w,w.watch.current);
    const t=w.towns[p?.site], n=w.nations[t?.nation];
    if (!p || p.died || !t?.pop || !n) return null;
    const links=root.Sim.adjacent(w,t.id)
      .map(edge=>({edge,town:root.Sim.other(w,edge,t.id)}))
      .filter(link=>link.town?.pop)
      .sort((a,b)=>a.edge.d-b.edge.d);
    const foreign=links.find(link=>link.town.nation!==n.id);
    const news=l.memories?.find(m=>m.year===w.year && m.type==='trade');
    const market=(news && links.find(link=>link.edge.open && link.town.id===news.site)) ||
      links.find(link=>link.edge.open);
    const war=w.relations.find(r=>r.war && (r.a===n.id || r.b===n.id));
    const enemy=war && w.nations[war.a===n.id?war.b:war.a];
    const site=w.sites[t.id], room=Math.max(0,root.Sim.maxFood(w,t)-t.food);
    const item=l.heirloom.name.replace(/^The /,'the ');
    const flights=l.counts?.exile??w.watch.flights??0;
    const lean=t.stress>0 || t.food<t.pop*.18;
    const dry=t.drought>=w.year || t.scar>=w.year;
    return {w,p,t,n,l,h:l.heirloom,item,flights,site,here:site.name,seat:w.sites[p.seat].name,room,
      market,foreign,enemy,lean,dry,next:root.Sim.TECH[n.tech],exile:p.seat!==p.site};
  }

  // Grain scales with the number of mouths in the *present* village. A return
  // in kind can be sold when there is too little space to store the delivery.
  const sacks=(c,percent)=>Math.ceil(c.t.pop*percent/100);
  const delivery=(c,percent,price)=>c.room>=sacks(c,5)?{grain:sacks(c,percent)}:{coin:price};
  const study=(c,points,fee)=>c.next?{research:points}:{coin:fee};
  // A return expedition can rebuild in the very year a village was lost.
  const aliveSince=(town,q)=>!!town?.pop && town.founded<=q.year && !(town.charter>q.serial);
  const councilSince=(nation,year)=>!!nation && !nation.fallen && nation.founded<=year;

  function deltas(c,effects) {
    const result={};
    for (const [name,value] of Object.entries(effects)) {
      let amount=value;
      if (name==='grain') amount=Math.max(-c.t.food,Math.min(c.room,value));
      if (name==='condition') amount=Math.max(-c.h.condition,Math.min(100-c.h.condition,value));
      if (name==='research' && !c.next) continue;
      if (name==='standing' && !c.foreign) continue;
      // Preserve the actual prices. Affordability is checked by the caller.
      if (amount) result[name]=amount;
    }
    return result;
  }

  // A numeric suffix in a choice key preserves the fact quoted in the offer
  // (a destination, a census count, a discovery level) across saves and heirs.
  function choice(key,label,detail,effects,delay=0,mark) {
    return {label,detail,effects,delay,key:mark==null?key:key+'.'+mark};
  }
  function ask(title,text,...options) {
    return {title,text,options:options.filter(Boolean)};
  }
  const outcome=(title,text,effects)=>({title,text,effects});

  // Keep each promise beside its possible endings. The name before the first
  // dot is the petition id. Only the plain choice data leaves this module.
  const stories={
    mark:{
      offer(c) {
        const {p,here,item}=c;
        return ask('A mark of their own',
          `${p.first} can copy a pattern from ${item} for a family stamp. What should the mark promise in ${here}?`,
          choice('bread','Bread on credit','Back the bakers. If their ovens go cold, the family owes the flour.',
            {ties:p.trait==='Generous'?11:8,condition:-6,...delivery(c,15,2)},9),
          choice('copies','Sell stamped copies','Take cash now. Keep the original at least half intact to prove it is yours.',
            {coin:7,condition:-13},16,c.h.repairs),
          choice('bench','Sponsor a learner',c.next?'Share the tools. A new discovery earns the family a fee.':'Teach the craft. The next generation can inherit a paying bench.',
            {coin:-4,ties:4,research:p.trait==='Inventive'?20:15},26,c.n.tech));
      },
      bread(c) {
        if (!c.intact) return outcome('An oven far from home',
          `The ovens ${c.who} backed in ${c.there} are gone. A baker accepts the family mark for a small loaf in ${c.here}.`,
          {ties:3,...delivery(c,8,2)});
        if (c.lean) return outcome('The flour comes due',
          `The bakers call in ${c.who}’s guarantee. The family buys flour for ${c.here} at the lean-season price.`,
          {coin:-4,ties:6,grain:sacks(c,28)});
        return outcome('Bread for the guarantor',
          `The bakers settle ${c.who}’s account in full. They stamp the last loaf upside down so it can never be sold twice.`,
          {coin:5,ties:3});
      },
      copies(c,repairs) {
        if (c.h.condition<50 || c.h.kind!==c.q.kind) return outcome('A better original',
          `A buyer brings back a copy bearing ${c.who}’s mark. Its edges are clearer than the family’s proof. The buyer wants a refund.`,
          {coin:-4,ties:-3});
        if (c.h.repairs>repairs) return outcome('The repairer’s proof',
          `The join on ${c.item} is newer than ${c.who}’s copies. A mender shows how the edges match and wins a bonus for the house.`,
          {coin:8,ties:6});
        return outcome('The telltale nick',
          `One tiny flaw in ${c.item} matches every copy sold by ${c.who}. Buyers pay again for the right to use the mark.`,
          {coin:5,ties:4});
      },
      bench(c,level) {
        if (!c.banner) return outcome('A portable trade',
          `${c.who} paid for a learner’s tools in ${c.there}. The old council’s fee is lost, but the tools reach ${c.here}.`,
          {condition:12,ties:3});
        if (c.oldNation.tech>level || (level===root.Sim.TECH.length && c.heir)) return outcome('A bench earns its keep',
          `The learner sponsored by ${c.who} offers ${c.p.first} a share of the workshop fees. There is room at the bench for two.`,
          {coin:10,ties:5});
        return outcome('Still learning',
          `The bench ${c.who} paid for earns no fee yet. Its careful drawings are worth keeping.`,study(c,13,3));
      }
    },

    keys:{
      offer(c) {
        const parent=root.Sim.person(c.w,c.p.parent);
        const first=parent?`${c.p.first} takes up ${parent.first}’s place.`:`${c.p.first} must settle the family succession.`;
        return ask('The second key',`${first} Who else may open the case that holds ${c.item}?`,
          choice('kin','Give a key to kin','Many hands mean wear. Keep 40 ties and kin will mend the damage later.',
            {condition:-8,ties:9},24),
          choice('keeper','Hire a keeper','Pay for careful handling. A change of head releases the deposit.',
            {coin:-4,condition:19},40),
          choice('patron','Lease a viewing key','A private collector pays well. The family loses its say for a time.',
            {coin:8,ties:-6,condition:-4}));
      },
      kin(c) {
        if (c.l.ties>=40) return outcome('A circle of menders',
          `The key ${c.who} left with kin comes back tied to a pouch of fine tools. Everyone takes a turn at the repair.`,
          {condition:26,ties:4});
        return outcome('One key too many',
          `Nobody will stand surety for ${c.who}’s spare key. ${c.p.first} pays to have the lock changed.`,{coin:-3,condition:5});
      },
      keeper(c) {
        if (c.heir) return outcome('A deposit in two names',
          `The keeper turns out a pocket sewn inside the case. ${c.who}’s deposit belongs to ${c.p.name} now, with interest.`,
          {coin:8,condition:9});
        return outcome('The keeper renews',
          `${c.who} still holds the first key. The keeper spends the deposit on a fitted lining for ${c.item}.`,
          {condition:18,ties:3});
      }
    },

    table:{
      offer(c) {
        const child=root.Sim.person(c.w,c.p.child);
        return ask('The long table',
          child?`${c.p.first} is setting a place for ${child.first}. What should the next keeper of the chest learn at supper?`:
            `${c.p.first} wants one custom to outlive this generation of House ${c.p.family}. Who should sit at the long table?`,
          choice('guest','Invite a stranger','Spend on hospitality. A future flight from home could make it priceless.',
            {coin:-3,ties:10,standing:6},38,c.flights),
          choice('story','Trade family stories','Earn a storyteller’s fee. A new head may give the tale a new ending.',
            {coin:4,condition:-5},32),
          choice('empty','Leave a place empty','Keep a quiet seat for the dead. Use the supper money to tend the heirloom.',
            {ties:-3,condition:13}));
      },
      guest(c,flights) {
        if (c.flights>flights) return outcome('A place set in return',
          `After the family’s flight, a guest of ${c.who} offers a room in ${c.here}. There is already a bowl at every place.`,
          {coin:9,ties:8,...(c.room?{grain:sacks(c,25)}:{})});
        return outcome('A longer table',
          `${c.who}’s invitation brings a visitor to ${c.here} with a purse of small coins. Each coin buys a place for another guest.`,
          {coin:4,ties:5,standing:5});
      },
      story(c) {
        return c.heir?outcome('A new last verse',
          `${c.p.first} sings the story ${c.who} sold. This time it ends with the singer’s own name. The listeners ask for an encore.`,
          {ties:10,coin:4}):outcome('A familiar ending',
          `${c.who} knows every word of the supper story. So does the audience. They sing along instead of paying.`,{ties:6});
      }
    },

    refuge:{
      offer(c) {
        return ask('A bundle for the road',
          `The family is sheltering in ${c.here}, away from ${c.seat}. ${c.p.first} has space in the pack for one more promise.`,
          choice('cache','Hide a box at home','Leave a stake in the old village. Collect it only if the family returns.',
            {coin:-3,ties:5},32,c.p.seat),
          choice('bench','Share a workbench','Use the heirloom to teach a trade. A thriving host may repay the lesson.',
            {condition:-9,ties:8,research:10},18,c.t.pop),
          choice('pack','Travel light','Sell the wrapping and some tools. Keep the proceeds close.',
            {coin:6,condition:-12}));
      },
      cache(c,seat) {
        const old=c.w.sites[seat].name;
        if (c.t.id===seat) return outcome('Under the doorstep',
          `Back at ${old}, ${c.p.first} opens the box hidden for ${c.who}. The coins are dry and the tools still fit the heirloom.`,
          {coin:9,condition:20});
        if (c.w.towns[seat]?.pop) return outcome('A box out of reach',
          `People live at ${old} again. The box ${c.who} left there is beyond reach. A messenger brings word to ${c.here}.`,{ties:4});
        return outcome('A marker in the grass',
          `${old} is still empty. A search for ${c.who}’s box costs a day’s wages and turns up only the marker.`,{coin:-1,ties:2});
      },
      bench(c,pop) {
        if (!c.intact) return outcome('A workbench in pieces',
          `The workshop ${c.who} shared in ${c.there} has scattered. Its smallest tools reach the family in ${c.here}.`,{condition:12});
        if (c.origin.pop>=pop) return outcome('The host pays tuition',
          `There are enough hands in ${c.there} to fill the bench. The learners send ${c.who}’s family a share of their earnings.`,
          {coin:9,ties:6,standing:5});
        return outcome('An unpaid lesson',
          `Fewer hands remain in ${c.there} than when ${c.who} offered a bench. The learners send their patterns in place of pay.`,
          {ties:4,...study(c,10,2)});
      }
    },

    threshold:{
      offer(c) {
        return ask('The front room',
          `There is room by the door in ${c.here}. ${c.p.first} can put it to work or keep it ready for the next arrival.`,
          choice('shelter','Keep a spare bed','Forgo rent. New arrivals or a war will bring help to the door.',
            {ties:8,condition:-4},15),
          choice('rent','Take rent in advance','Crowd the household. If the village shrinks, the tenant can claim a refund.',
            {coin:7,ties:-4},20,c.t.pop),
          choice('store','Build a dry cupboard','Pay to protect the heirloom. Lay in provisions where there is room.',
            {coin:-4,condition:16,grain:sacks(c,18)}));
      },
      shelter(c) {
        if (!c.intact || c.exile) return outcome('The bed travels',
          `The guest bed ${c.who} set aside is a roll of wool and two stout straps. It makes a fine case on the road.`,
          {condition:14,ties:4});
        if (c.enemy || c.t.migrants>0 || c.t.unrest>25) return outcome('A guest with a cart',
          `There is a taker for ${c.who}’s spare bed. The guest brings a cart of supplies to share in ${c.here}.`,
          {ties:7,...delivery(c,32,8)});
        return outcome('A quiet room',
          `The spare bed ${c.who} kept stands ready in ${c.here}. Neighbors offer a little money toward the linen.`,{coin:2,ties:3});
      },
      rent(c,pop) {
        return !c.intact || c.origin.pop<pop?outcome('Rent returned',
          `The old count of ${pop} residents in ${c.there} no longer backs ${c.who}’s lease. A tenant calls in the refund.`,
          {coin:-5,ties:3}):outcome('Another term',
          `${c.there} has room for a tenant and a customer. The front room ${c.who} let is earning a second term’s rent.`,
          {coin:6,ties:2});
      }
    },

    letters:{
      offer(c) {
        return ask('Letters across the line',
          `War between ${c.n.name} and ${c.enemy.name} puts a price on every message. Whose letters should ${c.p.first} carry?`,
          choice('kin','Carry family letters','Work for food. Peace between these two councils could open a paid service.',
            {condition:-8,ties:7,...delivery(c,12,2)},12,c.enemy.id),
          choice('orders','Carry sealed orders','Collect a fee. The wrong banner over the village will make these papers costly.',
            {coin:8,ties:-5},17),
          choice('ransom','Buy safe passage','Pay for the messengers. An open route between the two nations earns a free load.',
            {coin:-4,ties:5,standing:c.p.trait==='Diplomatic'?19:14},9,c.enemy.id));
      },
      kin(c,id) {
        const foe=c.w.nations[id];
        if (!c.oldCouncil || !councilSince(foe,c.q.year)) return outcome('No address left',
          `One of the councils on ${c.who}’s bundle of letters is gone. The families sort the letters by hand and leave a tip.`,
          {coin:3,ties:6});
        if (root.Sim.relation(c.w,c.q.nation,id)?.war) return outcome('Another crossing',
          `${foe.name} and ${c.oldNation.name} are at war. A runner asks for new soles to carry the replies to ${c.who}’s letters.`,
          {coin:-2,ties:7});
        return outcome('The replies are heavier',
          `${c.oldNation.name} and ${foe.name} are at peace. The replies to ${c.who}’s letters come with paid orders for the next post.`,
          {coin:9,ties:5,standing:6});
      },
      orders(c) {
        return c.banner?outcome('The courier’s pension',
          `The seal on ${c.who}’s orders still matches the seal in ${c.there}. The council pays a courier’s pension.`,
          {coin:6,ties:3}):outcome('Papers in the fire',
          `The old orders carried by ${c.who} could put the family at risk. ${c.p.first} buys them back for the fire.`,
          {coin:-5,ties:-3});
      },
      ransom(c,id) {
        const safe=c.oldCouncil && councilSince(c.w.nations[id],c.q.year) &&
          root.Sim.borders(c.w,{a:c.q.nation,b:id}).some(edge=>edge.open);
        return safe?outcome('Safe conduct',
          `An open route links the two sides. A convoy honors ${c.who}’s payment and carries provisions free of charge.`,
          {ties:6,...delivery(c,30,8)}):outcome('A road still barred',
          `No open route links the two old sides. The messengers divide what is left of ${c.who}’s passage money.`,
          {coin:2,ties:3});
      }
    },

    watchfire:{
      offer(c) {
        const place=c.site.water==='Coast'?'shore':c.site.water==='River'?'riverbank':'ridge';
        return ask('The night watch',
          `A lamp on the ${place} at ${c.here} can guide strangers in or warn them away. Which signal should ${c.p.first} give?`,
          choice('light','Guide people in','Burn good oil. Travelers can bring supplies if the roads stay open.',
            {coin:-3,ties:8,standing:8},10),
          c.t.food>0 && choice('dark','Hide the stores','Keep a private reserve. Neighbors will remember if the village goes hungry.',
            {coin:5,ties:-4,grain:-sacks(c,9)},9),
          choice('guard','Stand watch in person','Take the hard shift. A change of rule may make a witness useful.',
            {ties:5,condition:c.p.trait==='Resolute'?-3:-6},21));
      },
      light(c) {
        if (c.market && c.intact && c.t.id===c.q.site) return outcome('The answering lamp',
          `A signal comes back from ${c.w.sites[c.market.town.id].name}. A caravan follows ${c.who}’s light to ${c.here} with a full load.`,
          {ties:4,...delivery(c,27,7)});
        return outcome('A lamp indoors',
          `The lamp ${c.who} lit for travelers is wanted at home. A mender works by it well into the night.`,{condition:12,ties:3});
      },
      dark(c) {
        return c.lean?outcome('A door unbarred',
          `Hungry neighbors ask for the reserve ${c.who} hid. The family makes up the shortfall out of its own purse.`,
          {ties:-4,coin:-3,grain:sacks(c,20)}):outcome('Oil saved',
          `No emergency calls for ${c.who}’s private stores today. The last of the good oil sells at market.`,{coin:4});
      },
      guard(c) {
        return c.banner?outcome('A watch relieved',
          `The council at ${c.there} excuses the household from its next night watch in ${c.who}’s name.`,
          {condition:8,coin:2}):outcome('A witness at dawn',
          `The old council no longer holds ${c.there}. A watch tally kept by ${c.who} helps neighbors prove where they belong.`,
          {ties:13,standing:7});
      }
    },

    flour:{
      offer(c) {
        const cause=c.t.scar>=c.w.year?'Fire has scarred the fields.':c.t.drought>=c.w.year?'Drought has cut the harvest.':
          c.t.stress?'Hunger has reached the village.':'A little extra grain would stretch the stores.';
        return ask('Flour before seed',
          `${cause} ${c.p.first} can bring grain to ${c.here} today. Who should bear the cost?`,
          choice('advance','Borrow against harvests','Take a large delivery. The lender will ask for grain or family credit.',
            {grain:sacks(c,43),ties:2},8),
          choice('buy','Buy seed outright','Pay now and keep the next crop. A full granary earns a dividend.',
            {coin:-5,grain:sacks(c,32),ties:7},13),
          choice('pledge','Pledge the heirloom','Risk wear for grain. Keep the heirloom at 65% or better to recover the bond.',
            {condition:-16,grain:sacks(c,25),ties:9},18));
      },
      advance(c) {
        if (c.t.food>=sacks(c,40)) return outcome('The lender’s scoop',
          `The granary in ${c.here} can cover ${c.who}’s advance. A level scoop settles the debt and restores the family’s credit.`,
          {grain:-sacks(c,24),ties:5});
        if (c.l.ties>=35) return outcome('A debt divided',
          `There is too little grain for ${c.who}’s lender. Neighbors pass a bowl and each pays a little of the debt.`,
          {ties:-7,coin:-1});
        return outcome('Payable in coin',
          `Grain is scarce in ${c.here}. The lender collects ${c.who}’s debt at the cash price. The next loan will be harder to find.`,
          {coin:-5,ties:-4});
      },
      buy(c) {
        if (c.t.food>=root.Sim.maxFood(c.w,c.t)*.75) return outcome('Seed for sale',
          `The stores in ${c.here} are nearly full. The last share of ${c.who}’s seed fund sells for enough to start again.`,
          {coin:8,ties:3});
        return outcome('Another sowing',
          `The seed fund ${c.who} bought pays in kind this year. ${c.p.first} carries the sacks to the village store.`,
          {grain:sacks(c,24),ties:4});
      },
      pledge(c) {
        if (c.h.kind===c.q.kind && c.h.condition>=65) return outcome('The bond redeemed',
          `The lender inspects ${c.item} and returns ${c.who}’s bond. Even the wrapping is worth something.`,
          {coin:7,condition:6});
        return outcome('A bond forfeited',
          `The family cannot show the lender a sound heirloom. The bond ${c.who} put up for grain goes to pay the repairer.`,
          {condition:11,ties:-4});
      }
    },

    well:{
      offer(c) {
        return ask('A well in common',
          `${c.p.first} can join a digging party in ${c.here}. How should they divide the water when the first bucket comes up?`,
          choice('turns','Give every door a turn','Take a modest share. A lean year will bring the village together.',
            {ties:8,condition:-5,...delivery(c,16,2)},17),
          (c.next || c.room>0) && choice('buy','Pay for a deep shaft','Buy water for the fields and study the soil as the shaft goes down.',
            {coin:-5,grain:sacks(c,34),research:12,ties:5}),
          choice('sell','Sell the first draw','Keep the proceeds. If rain comes, buyers get a second draw for free.',
            {coin:6,ties:-5},8));
      },
      turns(c) {
        if (!c.intact || c.t.id!==c.q.site) return outcome('A coil of rope',
          `The old well at ${c.there} is out of reach. The knots on ${c.who}’s rope still show how to divide a day’s water.`,
          {ties:5,...study(c,9,2)});
        return c.lean?outcome('The night bucket',
          `In lean times the diggers add a night shift. Every door on ${c.who}’s list gets water for a patch of grain.`,
          {grain:sacks(c,38),ties:6}):outcome('The water carrier',
          `There is enough water in ${c.here} to hire a carrier. ${c.who}’s family gets a share of the fee.`,{coin:5,ties:3});
      },
      sell(c) {
        return c.intact && c.origin.rain>=c.w.year?outcome('Rain in the bucket',
          `Rain at ${c.there} makes good on ${c.who}’s offer. An extra draw costs the family nothing and wins back some friends.`,
          {ties:9}):outcome('A dear drink',
          `The buyers of ${c.who}’s first draw ask for the second. There is no rain bonus to claim. Some leave angry.`,
          {coin:3,ties:-4});
      }
    },

    shadow:{
      offer(c) {
        const cube=c.w.sites[c.w.cube.site].name;
        const where=c.w.cube.site===c.t.id?'here':`at ${cube}`;
        return ask('A shadow for sale',
          `${c.p.first} wants to sell a cloth cut to the shape of the Cube’s shadow ${where}. The shadow moves as the day goes on.`,
          choice('noon','Sell only noon','A single pattern is cheap to make. Keepers may pay for the right to certify it.',
            {coin:5,condition:-6},18),
          choice('hours','Cut one for each hour','Fund a public set. An open school could make the set valuable.',
            {coin:-4,ties:5,research:16},21),
          choice('play','Stage a shadow play','Tour the cloth. The tale earns more if rival faiths worship the Cube.',
            {ties:7,condition:-8,standing:5},14));
      },
      noon(c) {
        if (c.w.cube?.law==='temple' || (!c.w.cube?.law && c.t.faith===4)) return outcome('The keeper’s stamp',
          `A keeper buys the right to mark ${c.who}’s noon cloth. No other hour may carry the stamp.`,{coin:8,ties:4});
        if (c.t.faith===5 || c.w.cube?.law==='school') return outcome('A minute past noon',
          `A pupil lays a second cloth beside ${c.who}’s pattern. Both shadows fit, a minute apart. Buyers demand a discount.`,
          {coin:-3,research:10,ties:2});
        return outcome('Shade for a stall',
          `There is little interest in certifying ${c.who}’s cloth in ${c.here}. A stallholder buys it for a patch of shade.`,{coin:3});
      },
      hours(c) {
        if (c.w.cube?.law==='school' || c.t.faith===5) return outcome('A clock made of cloth',
          `Pupils lay out ${c.who}’s set in a ring. By matching a shadow to a hem they can tell the hour. The family earns a fee.`,
          {coin:8,ties:6,research:18});
        return outcome('A quilt of hours',
          `${c.p.first} stitches ${c.who}’s cloths into a quilt. The smallest piece goes around the heirloom.`,
          {ties:4,condition:17});
      },
      play(c) {
        const audience=new Set(root.Sim.living(c.w).map(t=>t.faith));
        if (audience.has(4) && audience.has(5)) return outcome('Two curtain calls',
          `Both the Six Faces and the Open Hand want ${c.who}’s shadow play. Each pays for a different ending.`,
          {coin:9,ties:6,standing:6});
        return outcome('One small audience',
          `The cloth from ${c.who}’s play turns a wall in ${c.here} into a stage. Admission is a handful of grain.`,
          {ties:3,...delivery(c,10,3)});
      }
    },

    pilgrims:{
      offer(c) {
        const shrine=c.w.sites[c.w.cube.site].name;
        return ask('The path of small stones',
          `A pilgrim bound for the Cube at ${shrine} asks ${c.p.first} for a stone from ${c.here}. What will mark the path?`,
          choice('road','Set a stone for everyone','Offer a guide’s services. An inhabited shrine could support a steady trade.',
            {ties:c.p.trait==='Devout'?11:7,condition:-6,standing:5},25),
          choice('garden','Plant a pilgrim garden','Pay for a patch of seed. Local converts can keep the garden growing.',
            {coin:-3,grain:sacks(c,16),ties:5},19),
          choice('toll','Charge for a keepsake','Take the pilgrim’s money. Neighbors dislike a toll on an ordinary stone.',
            {coin:6,ties:-5,standing:-5}));
      },
      road(c) {
        const host=c.w.towns[c.w.cube?.site];
        if (!host?.pop) return outcome('The stones lead to grass',
          `The Cube stands in an empty settlement. The stones set out for ${c.who} still show the way to those who travel on foot.`,
          {ties:6,coin:-2});
        if (c.w.cube.chapters?.measure || c.t.echo>=36) return outcome('A guide’s wages',
          `Pilgrims pay ${c.p.first} to trace ${c.who}’s stones to the Cube. Some pay for the walk back as well.`,
          {coin:9,ties:4,standing:6});
        return outcome('A path for neighbors',
          `Few pilgrims look for guides in ${c.here}. Neighbors use ${c.who}’s stones to mark a useful shortcut.`,{ties:5,coin:2});
      },
      garden(c) {
        if (c.intact && c.origin.faith>=4 && c.t.id===c.q.site) return outcome('A sixth of a harvest',
          `The faithful tend ${c.who}’s garden in ${c.there}. They leave a share at the family door after the gathering.`,
          {ties:6,...delivery(c,31,7)});
        return outcome('Seeds in a pocket',
          `Only a packet of seeds comes back to the family from ${c.who}’s pilgrim garden. There is enough for one row.`,
          {ties:3,...delivery(c,8,2)});
      }
    },

    cargo:{
      offer(c) {
        const dest=c.market.town.id, other=c.w.sites[dest];
        const cargo=other.resource.toLowerCase(), abroad=c.market.town.nation===c.foreign?.town.nation;
        return ask('Space on the return trip',
          `A carrier offers ${c.p.first} space on the route from ${c.here} to ${other.name}. The return cargo is ${cargo}.`,
          choice('share','Buy a cargo share','Bet on this route. A closed crossing traps the investment.',
            {coin:-5,ties:3,standing:abroad?5:0},15,dest),
          choice('porter','Work the return trip','Spend time on the road. An open route will bring food or a second wage.',
            {coin:c.p.trait==='Restless'?5:3,condition:-9},11,dest),
          choice('gift','Exchange gifts',abroad?'Call in favors to make friends at the border. Bring home a useful gift.':
            'Call in favors to equip the household and stock local kitchens.',
            {ties:-5,standing:abroad?14:0,condition:abroad?6:13,...delivery(c,22,3)}));
      },
      share(c,dest) {
        const name=c.w.sites[dest].name;
        const edge=originalRoute(c,dest);
        if (!edge?.open) return outcome('A share in an empty cart',
          `The crossing between ${c.there} and ${name} cannot honor ${c.who}’s share. The carrier returns a wheel in settlement.`,
          {condition:7,coin:1});
        if (edge.traded) return outcome('A cargo twice sold',
          `Grain is moving between ${c.there} and ${name}. The carriers pay ${c.who}’s family for the outward and return trips.`,
          {coin:13,ties:5});
        return outcome('A share paid out',
          `The road from ${c.there} to ${name} is open. The carrier counts out ${c.who}’s share, including the profit.`,
          {coin:9,ties:3});
      },
      porter(c,dest) {
        const name=c.w.sites[dest].name;
        if (!originalRoute(c,dest)?.open) return outcome('The long way home',
          `The old crossing to ${name} is unavailable. The crew ${c.who} joined asks the family to help pay for a detour.`,
          {coin:-2,ties:4});
        return outcome('The porter’s portion',
          `The route to ${name} is open. The crew delivers the second half of ${c.who}’s wages at the family door.`,
          {ties:3,...delivery(c,23,5)});
      }
    },

    crossing:{
      offer(c) {
        const {town,edge}=c.foreign;
        const far=c.w.sites[town.id].name, other=c.w.nations[town.nation];
        return ask('The price of a crossing',
          `The road to ${far} was ${edge.open?'open':'closed'} in year ${c.w.year}. What should ${c.p.first} offer the traders of ${other.name}?`,
          choice('bond','Underwrite the road','Risk family coin to improve relations. An open border pays the bond back.',
            {coin:-4,standing:c.p.trait==='Diplomatic'?22:17,ties:3},14,town.id),
          choice('fee','Sell advance passes','Bank the money. Angry neighbors may shut the gate on the next shipment.',
            {coin:7,standing:-13},12,town.id),
          choice('signal','Teach common signals','Pass the heirloom around as a sign of trust. Share what the traders know.',
            {condition:-8,ties:5,standing:7,research:9}));
      },
      bond(c,dest) {
        const far=c.w.sites[dest].name;
        if (!originalRoute(c,dest)?.open) return outcome('The bond stays locked',
          `There is no open crossing to ${far} under the terms ${c.who} signed. A few traders still remember the attempt.`,{ties:5});
        if (c.origin.nation===c.w.towns[dest].nation) return outcome('A border disappears',
          `${far} and ${c.there} answer to one council. ${c.who}’s bond comes back with a fee for retiring the gate.`,
          {coin:7,ties:7});
        return outcome('A bargain kept',
          `The crossing to ${far} is open across the border. ${c.who}’s bond comes back with a share of the gate receipts.`,
          {coin:10,ties:3});
      },
      fee(c,dest) {
        if (!originalRoute(c,dest)?.open) return outcome('A toll without travelers',
          `The old road to ${c.w.sites[dest].name} cannot take traffic. Traders demand part of ${c.who}’s gate fee back.`,
          {coin:-5,ties:-4});
        return outcome('The last gate fee',
          `Traders on the road to ${c.w.sites[dest].name} pay ${c.who}’s fee once more. They send someone to bargain it down.`,
          {coin:4,ties:-2});
      }
    },

    model:{
      offer(c) {
        const [name,resource]=c.next;
        const material=resource.toLowerCase(), stocked=c.n.stock.includes(resource);
        return ask('A model on the bench',
          `A model of ${name} for ${c.n.name} needs ${material}. ${c.p.first} can ${stocked?'draw on local supplies':'go looking for a supplier'}.`,
          choice('share','Pass it around','Spread the idea quickly. A discovery in this nation will bring paying pupils.',
            {condition:-7,ties:5,research:stocked?19:12},14,c.n.tech),
          choice('reserve','Buy the materials',`Pay to secure ${material}. A lasting supply makes the workshop profitable.`,
            {coin:-4,research:c.p.trait==='Inventive'?27:23},22,c.n.tech),
          choice('rights','Sell the first model','Slow public work for a fee. The buyer wants a refund if the invention falls behind.',
            {coin:7,ties:-3,research:-10},12,c.n.tech));
      },
      share(c,level) {
        const name=root.Sim.TECH[level][0];
        if (c.oldCouncil && c.oldNation.tech>level) return outcome('Pupils at the door',
          `${c.oldNation.name} now knows ${name}. Pupils ask the household for a copy of ${c.who}’s model.`,
          {coin:6,ties:6});
        return outcome('A model for parts',
          `${c.who}’s model of ${name} has brought no paying pupils. ${c.p.first} sorts the parts and saves the useful pieces.`,
          {condition:12,ties:2});
      },
      reserve(c,level) {
        const material=root.Sim.TECH[level][1];
        if (c.oldCouncil && c.oldNation.stock.includes(material)) return outcome('The price of a sample',
          `${c.oldNation.name} has access to ${material.toLowerCase()}. Buyers match their samples against ${c.who}’s stock and pay for the service.`,
          {coin:9,research:11});
        return outcome('The last sample',
          `The supply ${c.who} counted on has failed. One piece of ${material.toLowerCase()} makes it back to the family for study.`,
          {condition:6,...study(c,14,3)});
      },
      rights(c,level) {
        if (c.oldCouncil && c.oldNation.tech>level) return outcome('The buyer returns',
          `${root.Sim.TECH[level][0]} is known in ${c.oldNation.name}. The buyer of ${c.who}’s model pays for the next drawing.`,
          {coin:5,ties:2});
        return outcome('A claim on the model',
          `The promised discovery lacks a certificate from the old council. The buyer claims a refund on ${c.who}’s model.`,
          {coin:-6,ties:-3});
      }
    },

    sky:{
      offer(c) {
        const modern=c.n.tech>=16;
        return ask('The sky over the fields',
          modern?`${c.p.first} can put a report from ${c.here} on the radio. Who should get the first weather reading?`:
            `${c.p.first} can pay a watcher to read the clouds above ${c.here}. Who should get the first weather reading?`,
          choice('fields','Warn the growers','Buy seed for a trial. The leaner the season, the more a warning is worth.',
            {coin:-4,ties:7,grain:sacks(c,20)},12),
          choice('market','Tell the market first','Get paid for the forecast. Bad weather can make merchants turn on the family.',
            {coin:6,ties:-3},10),
          choice('public','Teach everyone to read it','Take on a public lesson. A growing village will pay for another.',
            {condition:-6,ties:6,research:11},27,c.t.pop));
      },
      fields(c) {
        return c.lean?outcome('A crop cut early',
          `With provisions tight in ${c.here}, the growers act on ${c.who}’s warning. They cut the grain while the heads are still green.`,
          {grain:sacks(c,39),ties:9}):outcome('A clear sky',
          `The growers have little need of ${c.who}’s warning today. They return a share of the seed money.`,
          {coin:3,ties:4});
      },
      market(c) {
        if (!c.intact || c.origin.drought>=c.w.year || c.origin.scar>=c.w.year)
          return outcome('An unwelcome forecast',
            `The fields at ${c.there} cannot deliver what the merchants want. They hold ${c.who}’s family to the price.`,
            {coin:-5,ties:-3});
        return outcome('The price before noon',
          `Merchants pay for an early reading over ${c.there}. They use the rate ${c.who} set for the first report.`,
          {coin:6,standing:4});
      },
      public(c,pop) {
        if (c.intact && c.origin.pop>pop) return outcome('A larger class',
          `${c.there} has grown since ${c.who} offered a weather lesson. New listeners pass the hat for another.`,
          {coin:7,ties:5});
        return outcome('A lesson by heart',
          `There is no larger audience for ${c.who}’s lesson. The household keeps the weather signs alive at home.`,
          {ties:4,...study(c,10,2)});
      }
    },

    seal:{
      offer(c) {
        const own=c.p.id===c.t.speaker;
        const role=own?(c.t.id===c.n.capital?`speaks for ${c.n.name}`:`speaks for ${c.here}`):`lives under the banner of ${c.n.name}`;
        return ask('Whose seal counts?',
          `${c.p.first} ${role}. The family can place its claims in the hands of the council or its neighbors.`,
          choice('crown','Accept a council retainer','Collect a fee. The council must still hold this place when the seal is checked.',
            {coin:8,ties:-5},28),
          choice('doors','Ask the neighbors','Leave an impression of the heirloom at each door. Local claims can survive conquest.',
            {condition:-9,ties:9},26),
          choice('copy','Pay for two copies','Keep a duplicate out of town. It travels with the family through a change of rule.',
            {coin:-4,condition:9,standing:12,ties:4},19));
      },
      crown(c) {
        if (!c.banner) return outcome('The wrong seal',
          `The old council cannot collect dues in ${c.there}. The family must surrender part of ${c.who}’s retainer.`,
          {coin:-6,ties:-3});
        if (c.origin.speaker===c.p.id && c.oldNation.capital===c.q.site) return outcome('Both sides of the desk',
          `${c.p.first} speaks for ${c.oldNation.name} and must rule on the family’s own claim. The retainer goes to the village.`,
          {ties:12,...delivery(c,26,3)});
        return outcome('A seal in good order',
          `The council still holds ${c.there}. It stamps ${c.who}’s claim again and pays for another term.`,{coin:7,ties:3});
      },
      doors(c) {
        if (!c.intact) return outcome('A claim without a door',
          `The doors that held ${c.who}’s impressions are gone. One neighbor keeps a copy for the family.`,{ties:5,condition:6});
        if (!c.banner) return outcome('Enough witnesses',
          `The ruler of ${c.there} has changed. Enough neighbors bring out ${c.who}’s impressions to secure the family’s claim.`,
          {coin:10,ties:8});
        return outcome('A small local claim',
          `The witnesses to ${c.who}’s claim in ${c.there} agree on a modest payment for the household.`,{coin:4,ties:4});
      },
      copy(c) {
        return !c.banner || c.t.id!==c.q.site?outcome('The traveling copy',
          `The duplicate ${c.who} paid for reaches ${c.p.first} in ${c.here}. The family presents its claim and recovers its stake.`,
          {coin:8,ties:6}):outcome('Two identical seals',
          `The seals on both copies of ${c.who}’s claim agree. A clerk returns the extra copy in a padded case.`,
          {condition:11,ties:3});
      }
    },

    council:{
      offer(c) {
        const office=c.p.id===c.t.speaker;
        return ask('A seat by the door',
          `${c.p.first} can ${office?'set aside':'sponsor'} a listening seat at the council of ${c.here}. Whose complaints should come first?`,
          choice('tools','Hear the workshops','Let people bring tools to the hearing. The household takes on the repair bill.',
            {ties:7,condition:-6,research:13},16),
          choice('elders','Pay for elders to travel','Build a circle of witnesses. They can support the next head of the house.',
            {coin:-4,ties:10},39),
          choice('dealers','Hear traders for a fee','Earn money and impress foreign traders. Residents wait longer.',
            {coin:6,ties:-7,standing:10}));
      },
      tools(c) {
        if (c.h.condition<40) return outcome('First in the queue',
          `The repair bill ${c.who} accepted now includes the family’s own heirloom. The workshop offers a reduced price.`,
          {condition:23,coin:-3});
        return outcome('A public repair day',
          `The workshops pool their tools for the hearing ${c.who} arranged. One repair settles a dozen complaints.`,
          {condition:10,ties:7});
      },
      elders(c) {
        if (c.heir && c.p.id===c.t.speaker) return outcome('A vote of confidence',
          `The witnesses sponsored by ${c.who} speak up for ${c.p.first} at the council. A collection covers the cost of office.`,
          {coin:8,ties:10});
        if (c.heir) return outcome('A seat for the heir',
          `The circle of elders gives ${c.p.first} a hearing in ${c.who}’s name. The family leaves with a small grant.`,
          {coin:6,ties:5});
        return outcome('The same petitioner',
          `${c.who} comes to the elders in person. They put the unused travel money back in the family purse.`,
          {coin:3,ties:4});
      }
    },

    mender:{
      offer(c) {
        const part={
          key:'the leaf in its bow',seal:'the little bird in the impression',bowl:'the sparrow inside the rim',
          spindle:'the line of black knots',compass:'the scratch beside the needle',bell:'the loose bead in the handle',
          tablet:'the writing that appears in rain',lamp:'the bubble that splits the flame'
        }[c.h.kind]||'its smallest mark';
        return ask('The mender’s question',
          `A mender turns over ${c.item} and points to ${part}. How much of the old work should remain?`,
          choice('whole','Restore every detail','Keep the heirloom at 70% or better and a collector may fund the next repair.',
            {coin:-5,condition:36},23),
          choice('lesson','Call in skilled friends','Trade favors for a repair lesson. The next keeper can use it again.',
            {ties:-7,condition:25,research:8},35),
          choice('patch','Make a simple patch','Do the work at home. Below 35% condition, a second repair will cost you.',
            {condition:13},13));
      },
      whole(c) {
        if (c.h.kind===c.q.kind && c.h.condition>=70) return outcome('A collector’s offer',
          `The detail ${c.who} saved is still clear on ${c.item}. A collector pays to take a tracing of it.`,
          {coin:8,ties:4});
        return outcome('The cost of keeping it',
          `The old work ${c.who} tried to preserve is hard to see. A collector leaves just enough for a little polish.`,
          {condition:9,coin:1});
      },
      lesson(c) {
        return c.heir?outcome('A steady second hand',
          `${c.p.first} tries the repair ${c.who} learned. The join holds so well that a neighbor asks for a lesson too.`,
          {condition:22,coin:4,ties:5}):outcome('An old hand at work',
          `${c.who} remembers the mender’s lesson well enough to save the cost of a new fitting.`,
          {condition:14,coin:2});
      },
      patch(c) {
        if (c.h.condition<35) return outcome('Through the patch',
          `The patch ${c.who} made has worn thin. A mender asks for coin and a favor to put it right.`,
          {coin:-3,ties:-3,condition:16});
        return outcome('A patch worth copying',
          `The simple patch ${c.who} made has served its purpose. A neighbor pays to learn the stitch.`,
          {coin:3,ties:3});
      }
    },

    craft:{
      offer(c) {
        const lesson={
          Speaker:'hear a dispute without interrupting',Weaver:'turn a frayed edge into a border',
          Potter:'judge the heat of a kiln by its color',Healer:'pick the right hour to cut mint',
          Carver:'find the grain in a knot of wood',Miller:'tell coarse meal from fine by touch',
          Boatwright:'find a leak with a pinch of dust',Herder:'call a scattered flock with two notes',
          Singer:'keep time through a silent verse',Gardener:'save seed from the strongest head',
          Smith:'hear a hidden crack in a blade',Courier:'carry a message without leaving a mark',
          Surveyor:'pace out a field in the dark'
        }[c.p.career]||'make careful repairs';
        return ask('A lesson worth keeping',
          `${c.p.first} can teach someone to ${lesson}. Who should know the trick?`,
          choice('home','Keep it in the family','Teach at home. A new head with a gift for the work could make a living from it.',
            {ties:5,condition:6},37),
          choice('school','Open a class','Forfeit paid work. Keep 45 ties and friends will fill the classroom.',
            {coin:-3,ties:8,research:c.p.trait==='Inventive'?23:16},19),
          choice('sell','Sell one private lesson','Pocket the fee. The village must look elsewhere for a teacher.',
            {coin:7,ties:-5}));
      },
      home(c) {
        if (!c.heir) return outcome('A second lesson',
          `${c.who} is still head of the household. There is time for one more slow demonstration of the family trick.`,
          {condition:9,ties:4});
        const elder=root.Sim.person(c.w,c.q.person);
        if (c.p.trait==='Inventive' || c.p.trait===elder?.trait) return outcome('A trick improved',
          `${c.p.first} adds a flourish to ${c.who}’s lesson. Customers ask for the new version by name.`,
          {coin:10,ties:5,research:10});
        return outcome('A different talent',
          `${c.p.first} uses ${c.who}’s lesson for household work. A small saving on every job adds up.`,{coin:4,condition:8});
      },
      school(c) {
        if (c.l.ties>=45) return outcome('More pupils than places',
          `Friends pass on word of ${c.who}’s class. Pupils wait in pairs for a place at the family table.`,
          {coin:8,ties:4,research:9});
        return outcome('One eager pupil',
          `A single pupil seeks out the class ${c.who} opened. The lesson costs nothing and wins a friend.`,
          {ties:7,condition:6});
      }
    },

    trees:{
      offer(c) {
        return ask('Trees for another lifetime',
          `A strip of land near ${c.here} could take a row of fruit trees. ${c.p.first} must decide who gets the first picking.`,
          choice('heir','Plant for an heir','Pay for slow-growing trees. A successor in the same village inherits the crop.',
            {coin:-5,ties:5},44),
          choice('common','Plant for everyone','Put in the work yourself. A larger village can tend a larger orchard.',
            {condition:-7,ties:8},25,c.t.pop),
          choice('timber','Take a timber advance','Sell the future wood. If the land is lost, the buyer can demand payment.',
            {coin:6,ties:-3},30));
      },
      heir(c) {
        if (!c.intact || c.t.id!==c.q.site) return outcome('A cutting from home',
          `The orchard planted for ${c.who} is out of the family’s reach. A cutting travels to ${c.here} wrapped in wet cloth.`,
          {ties:5,condition:6});
        if (c.heir) return outcome('Someone else’s summer',
          `${c.p.first} picks the fruit ${c.who} set aside for an heir. A child can reach the lowest branch without a ladder.`,
          {ties:9,...delivery(c,45,13)});
        return outcome('The first windfalls',
          `${c.who} is still here to taste the fruit. The first picking goes to market while the best trees wait for an heir.`,
          {ties:4,...delivery(c,23,6)});
      },
      common(c,pop) {
        if (!c.intact || c.origin.scar>=c.w.year) return outcome('A handful of pits',
          `The ground at ${c.there} cannot support ${c.who}’s orchard today. The family shares out the pits for planting elsewhere.`,
          {ties:6});
        const full=c.origin.pop>pop;
        return full?outcome('A ladder at every tree',
          `${c.there} has more hands than when ${c.who} planted the row. The pickers send a loaded cart to House ${c.p.family}.`,
          {ties:6,...delivery(c,34,8)}):outcome('The reachable branches',
          `There are fewer pickers than ${c.who} hoped for. The family gets a basket from the lowest branches.`,
          {ties:3,...delivery(c,12,3)});
      },
      timber(c) {
        if (!c.banner || c.origin.scar>=c.w.year) return outcome('A timber debt',
          `The old claim to wood at ${c.there} cannot be honored. The buyer presents ${c.who}’s tally for a refund.`,
          {coin:-6,ties:-3});
        return outcome('A well-seasoned bargain',
          `The buyer collects the timber ${c.who} promised. A straight offcut makes a fine new case for ${c.item}.`,
          {coin:3,condition:14});
      }
    },

    fair:{
      offer(c) {
        const fee=c.p.trait==='Diplomatic'?9:7;
        return ask('One day at the fair',
          `There is a place for House ${c.p.family} at the fair in ${c.here}. How should ${c.p.first} fill the stall?`,
          choice('show','Display the heirloom','Sell tickets. Keep it at 60% condition or better to draw a second crowd.',
            {coin:c.h.condition>=30?fee:3,condition:-11},11),
          choice('swap','Trade favors for tools','Draw on old friendships to repair the heirloom and sell the spare tools.',
            {ties:-6,coin:4,condition:14}),
          choice('food','Run a public kitchen','Pay for a meal. If grain runs low later, the cooks will answer a call for help.',
            {coin:-3,ties:10,grain:sacks(c,12)},16));
      },
      show(c) {
        return c.h.condition>=60?outcome('One more admission',
          `A small crowd asks to see ${c.item} as ${c.who} displayed it at the fair. The ticket bowl fills twice.`,
          {coin:6,ties:4}):outcome('A covered exhibit',
          `The heirloom is too worn for another show like ${c.who}’s. An admirer pays for a better cover instead.`,
          {condition:9,ties:2});
      },
      food(c) {
        if (c.lean) return outcome('The cooks return',
          `The cooks from ${c.who}’s fair stall hear that stores are low. Each brings a sack to ${c.here}.`,
          {grain:sacks(c,36),ties:5});
        return outcome('The copper pot',
          `The cooks return the pot from ${c.who}’s stall with the day’s spare coins rattling inside.`,
          {coin:4,ties:4});
      }
    },

    register:{
      offer(c) {
        return ask('A page full of promises',
          `A moneylender offers to share the risk of the family’s promises. How many more should ${c.p.first} take on?`,
          choice('cover','Buy a guarantee','If two other replies are still pending at review, the lender pays out.',
            {coin:-7,ties:3},18),
          choice('surety','Stand surety instead','Take a fee now. Two other pending replies at review will cost more than the fee.',
            {coin:6,ties:3},15),
          choice('friends','Hire friends as clerks','Spend favors to put the papers in order and reline the chest.',
            {ties:-8,condition:17,research:12}));
      },
      cover(c) {
        if (otherPromises(c)>=2) return outcome('The small print',
          `The lender counts at least two more replies to come. ${c.who}’s guarantee pays enough to cover a difficult year.`,
          {coin:13,ties:5});
        return outcome('An unused guarantee',
          `Fewer than two replies are outstanding. The lender returns a little of ${c.who}’s premium and keeps the rest.`,
          {coin:3,ties:3});
      },
      surety(c) {
        if (otherPromises(c)>=2) return outcome('Too many names',
          `The lender finds at least two other promises on the books. ${c.p.first} must make good on ${c.who}’s pledge.`,
          {coin:-10,ties:-5});
        return outcome('A page turned',
          `The family has fewer than two replies left to collect. The lender tears up ${c.who}’s bond and adds a small fee.`,
          {coin:4,ties:4});
      }
    },

    orbit:{
      offer(c) {
        return ask('One light from home',
          `A survey from orbit can pick out a single light in ${c.here}. Where should ${c.p.first} put the family beacon?`,
          choice('silo','Light the granary','Pay for a beacon. An empty store will be first in line for a relief shipment.',
            {coin:-9,ties:7,grain:sacks(c,30)},16),
          choice('roof','Light the family roof','Sell the picture. If the family leaves, a stranger may own the view.',
            {coin:8,condition:-7},29),
          c.foreign && choice('road','Mark a crossing','Use favors to guide travelers. An open road will bring back the investment.',
            {ties:-12,standing:21,condition:9},23,c.foreign.town.id));
      },
      silo(c) {
        if (!c.intact || c.t.id!==c.q.site) return outcome('An old coordinate',
          `The light ${c.who} paid for marks the wrong granary for the family now. Surveyors send a map to ${c.here}.`,
          {ties:4,coin:2});
        if (c.lean) return outcome('The light burns red',
          `A red point at ${c.there} signals a shortage. The surveyors recognize ${c.who}’s beacon and send a full shipment.`,
          {grain:sacks(c,60),ties:10});
        return outcome('A clear signal',
          `${c.there} has enough grain to get by. The surveyors offer to rent ${c.who}’s beacon as a fixed point on the map.`,
          {coin:7,ties:4});
      },
      roof(c) {
        if (!c.intact || c.t.id!==c.q.site) return outcome('A picture of elsewhere',
          `The roof in ${c.who}’s picture is no longer the family home. ${c.p.first} buys back a print to keep in the chest.`,
          {coin:-5,ties:6});
        if (c.heir) return outcome('Two points of light',
          `${c.p.first} adds a lamp beside the one in ${c.who}’s picture. A buyer asks for a print of both generations together.`,
          {coin:10,ties:6});
        return outcome('A familiar roof',
          `${c.who} points out the light above the family roof. A surveyor buys a second picture to check the scale.`,
          {coin:4,ties:3});
      },
      road(c,dest) {
        if (originalRoute(c,dest)?.open) return outcome('A line from above',
          `The crossing from ${c.there} to ${c.w.sites[dest].name} is open. Carriers pay the family to keep ${c.who}’s signal lit.`,
          {coin:9,ties:12});
        return outcome('A light on an empty road',
          `The crossing marked for ${c.who} is out of service. The family brings the light indoors to work by.`,
          {condition:13,ties:4});
      }
    },

    chest:{
      offer(c) {
        return ask('A weight in the chest',
          `${c.p.first} weighs the household purse against ${c.item}. Which will House ${c.p.family} need more in a generation?`,
          choice('silver','Lend to the council','Risk a large sum. The same council must still govern here to repay it.',
            {coin:-10,ties:6,standing:8},33),
          choice('work','Buy a fitted case','Protect the heirloom. A successor can sell the case if the family falls on hard times.',
            {coin:-7,condition:28},31),
          choice('neighbors','Rent out the chest','Lend the empty chest for a fee. The heirloom must travel in plain cloth.',
            {coin:5,condition:-7}));
      },
      silver(c) {
        return c.banner?outcome('The long loan',
          `The council in ${c.there} counts out the principal and interest on ${c.who}’s loan. It takes two purses.`,
          {coin:18,ties:4}):outcome('A worthless note',
          `The council that borrowed from ${c.who} no longer governs ${c.there}. The household keeps the note as a warning.`,
          {coin:1,ties:3});
      },
      work(c) {
        if (c.heir && c.l.coin<10) return outcome('The case pays for supper',
          `${c.p.first} sells the fitted case ${c.who} bought. The heirloom travels in plain cloth and the family can eat.`,
          {coin:9,condition:-6,grain:sacks(c,22)});
        return outcome('A close fit',
          `The fitted case ${c.who} bought keeps grit out of the wrapping. The heirloom needs little more than a wipe.`,
          {condition:13,ties:4});
      }
    }
  };

  // Check the exact route that was bought. The nearest market at payoff time
  // might be in a different country, or either end may have been resettled.
  function originalRoute(c,dest) {
    if (!c.intact || !aliveSince(c.w.towns[dest],c.q)) return null;
    return c.w.routes.find(r=>(r.a===c.q.site && r.b===dest) || (r.b===c.q.site && r.a===dest));
  }

  // The scheduler may still hold today's replies while resolving this one.
  function otherPromises(c) {
    return c.l.pledges?.filter(q=>q.due>c.w.year).length||0;
  }

  function select(c,trigger) {
    const {w,t,n,l,h,exile,enemy,market,foreign,next,lean,dry}=c;
    const recent=l.recent||[];
    const fresh=id=>id && !recent.includes(id);
    const commerce=[market && 'cargo',foreign && 'crossing','fair'];
    const discoveries=[next?'model':'orbit','sky','craft'];
    const heard=w.cube && (trigger==='cube' || w.cube.site===t.id || t.heard || t.echo>=8 || t.faith>=4);
    const worship=heard?['shadow','pilgrims']:[];
    const urgent=[];
    if (h.condition<=38) urgent.push('mender');
    if (lean || dry) urgent.push(c.room>0 && 'flour','well');
    if (exile) urgent.push('refuge');
    if (l.coin<4) urgent.push('fair');
    if (enemy) urgent.push('letters','watchfire');
    if (otherPromises(c)>=2) urgent.push('register');

    // Concrete changes take precedence. When a theme has just been seen, let
    // other circumstances suggest a petition before repeating the same one.
    let focus;
    switch (trigger) {
      case 'founding': return 'mark';
      case 'succession': focus=['keys','table','craft']; break;
      case 'exile': focus=exile?['refuge','threshold','table']:['threshold','table']; break;
      case 'return': focus=['threshold','trees','table']; break;
      case 'war': focus=[enemy && 'letters','watchfire','seal']; break;
      case 'famine': focus=[c.room>0 && 'flour','well','fair']; break;
      case 'cube': focus=worship; break;
      case 'trade': focus=commerce; break;
      case 'invention': focus=discoveries; break;
      case 'government': focus=['seal','council','table']; break;
      case 'peace': focus=[foreign && 'crossing','threshold','table']; break;
      default: focus=[];
    }
    const first=focus.find(fresh) || urgent.find(fresh);
    if (first) return first;

    const pool=['craft','trees','table','threshold','fair','well','sky',
      h.condition<78 && 'mender',l.coin>=10 && 'chest',t.speaker===c.p.id && 'council',
      market && 'cargo',foreign && 'crossing',next?'model':'orbit',...worship].filter(Boolean);
    const available=pool.filter(fresh);
    if (!available.length) {
      // 'recent' is newest first. Even a very long history can never exhaust
      // the deck or turn an ineligible story into a candidate.
      return pool.reduce((a,b)=>recent.indexOf(a)>recent.indexOf(b)?a:b);
    }
    const index=w.year+c.p.line*7+c.p.generation*3+t.id*5+n.tech;
    return available[index%available.length];
  }

  function offer(w,trigger) {
    const c=context(w);
    if (!c) return null;
    const id=select(c,trigger);
    const {title,text,options}=stories[id].offer(c);
    return {id,title,text,options:options.map(o=>({...o,key:id+'.'+o.key,effects:deltas(c,o.effects)}))};
  }

  function resolve(w,pledge) {
    const c=context(w);
    const [id,action,mark]=String(pledge?.key||'').split('.');
    const story=Object.hasOwn(stories,id) && stories[id];
    if (!c || !story || !Object.hasOwn(story,action) || action==='offer') {
      return outcome('An unsigned page','There is no matching promise to settle.',{});
    }
    const origin=w.towns[pledge.site], oldNation=w.nations[pledge.nation];
    const intact=aliveSince(origin,pledge), oldCouncil=councilSince(oldNation,pledge.year);
    const banner=intact && oldCouncil && origin.nation===pledge.nation;
    const heir=c.p.generation>pledge.generation;
    const there=w.sites[pledge.site].name, who=pledge.personName;
    const result=story[action]({...c,q:pledge,origin,oldNation,intact,oldCouncil,banner,heir,there,who},Number(mark));
    return {...result,effects:deltas(c,result.effects)};
  }

  root.Petitions={offer,resolve};
})(globalThis);
