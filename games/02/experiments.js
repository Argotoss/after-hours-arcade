/* Starting conditions and read-only observations for the chronicle. */
(function (root) {
  "use strict";
  const {Sim} = root;
  const number = n => n.toLocaleString("en-US");

  function advance(w, years) {
    for (let i = 0; i < years; i++) Sim.step(w);
  }

  function teach(w, site, level) {
    for (let i = Sim.level(w, w.towns[site]); i < level; i++) Sim.intervene(w, "inspire", site);
  }

  root.Experiments = [
    {
      id: "shrine",
      title: "The Empty Shrine",
      seed: "Embermere",
      description: "Three meteors empty the Cube’s village. Its story leaves with the survivors. A truce could let merchants carry it farther.",
      question: "How far can a faith travel from the ruins?",
      setup(w) {
        // The first hamlet has one road out. Give it time to adopt the rite.
        Sim.intervene(w, "cube", 0);
        Sim.step(w);
        for (let i = 0; i < 3; i++) Sim.intervene(w, "meteor", 0);
      },
      observe(w) {
        const site = w.cube.site;
        const home = Sim.label(w, site) + (w.towns[site].pop ? " is inhabited again." : " stands empty.");
        const others = Sim.living(w).filter(t => t.id !== site);
        if (!others.length) return home + " No other village remains.";
        const faithful = others.filter(t => t.faith >= 4);
        if (!faithful.length) {
          const strongest = others.sort((a, b) => b.echo - a.echo)[0];
          return home + " The Cube’s influence in " + Sim.label(w, strongest.id) + " is " + Math.round(strongest.echo) + "%.";
        }
        if (faithful.length === 1) return home + " " + Sim.label(w, faithful[0].id) + " follows the Cube.";
        const realms = new Set(faithful.map(t => t.nation)).size;
        const reach = realms === 1 ? "one nation" : realms + " nations";
        return home + " " + faithful.length + " villages in " + reach + " follow the Cube.";
      }
    },
    {
      id: "rain",
      title: "The Eighth Rain",
      seed: "Saffren",
      description: "Two gifts of grain bring new mouths to the driest village. One wet harvest remains. Let the last rain fall or call down another.",
      question: "Can the village feed itself when the rain runs out?",
      setup(w) {
        const dry = Sim.living(w).sort((a, b) => w.sites[a.id].wet - w.sites[b.id].wet || b.pop - a.pop)[0];
        w.experimentData = {site: dry.id};
        Sim.intervene(w, "rain", dry.id);
        Sim.intervene(w, "bounty", dry.id);
        Sim.intervene(w, "bounty", dry.id);
        advance(w, 7);
      },
      observe(w) {
        const {site} = w.experimentData;
        const t = w.towns[site], name = Sim.label(w, site);
        if (!t.pop) return name + " has stood empty since year " + number(t.fallen) + ".";
        const rain = t.rain >= w.year ? " Rain through year " + number(t.rain) + "." : "";
        return name + " needs " + number(t.pop) + " measures of grain. Fields yield " + number(t.harvest) +
          ". Stores hold " + number(t.food) + "." + rain;
      }
    },
    {
      id: "bronze",
      title: "Bronze at the Gate",
      seed: "Torvane",
      description: "One of two rival capitals has mastered bronze. Teach its neighbor the secret, fill the granaries or bind the rivals to peace.",
      question: "Can the threatened capital keep its banner?",
      setup(w) {
        // These two founding rivals share a border between their capitals.
        const border = Sim.relation(w, 0, 1);
        for (let i = 0; i < 8 && !border.war; i++) Sim.step(w);
        const [defender, rival] = w.nations.slice(0, 2).sort((a, b) => w.towns[a.capital].pop - w.towns[b.capital].pop);
        w.experimentData = {site: defender.capital, defender: defender.id, rival: rival.id};
        teach(w, rival.capital, 3);
      },
      observe(w) {
        const {site, defender, rival} = w.experimentData;
        const t = w.towns[site], name = Sim.label(w, site);
        if (!t.pop) return name + " fell silent in year " + number(t.fallen) + ".";
        const banner = w.nations[t.nation].name + " holds " + name + ".";
        const home = w.nations[defender], foe = w.nations[rival];
        if (home.fallen || home.founded > 1) return banner + " The original council is gone.";
        if (t.nation !== defender) return banner + " " + home.name + " rules from " + Sim.label(w, home.capital) + ".";
        if (foe.fallen || foe.founded > 1) return banner + " The rival council is gone.";
        const border = Sim.relation(w, defender, rival);
        if (!Sim.borders(w, border).length) return banner + " The rivals no longer share a border.";
        if (border.war) return banner + " " + number(t.pop) + " residents. War with " +
          foe.name + " since year " + number(border.war) + ".";
        if (border.until >= w.year) return banner + " Peace with " + foe.name + " through year " + number(border.until) + ".";
        return banner + " Standing with " + foe.name + " is " + Math.round(border.value) + ".";
      }
    },
    {
      id: "keel",
      title: "The First Keel",
      seed: "Windelune",
      description: "A thirty-year truce gives two nations time to build the first keelboat. Inspire a workshop or let the shipwrights race.",
      question: "Who will lead the world into the Age of Sails?",
      setup(w) {
        const borders = w.routes.filter(r => w.towns[r.a].nation !== w.towns[r.b].nation);
        const rivals = r => Sim.relation(w, w.towns[r.a].nation, w.towns[r.b].nation).rival;
        // Keelboats extend trade range from 236 to 336 on the atlas.
        const crossings = borders.filter(r => r.d > 236 && r.d <= 336);
        const {a, b} = crossings.find(rivals) || crossings[0] || borders.find(rivals);
        w.experimentData = {a, b, nations: [w.towns[a].nation, w.towns[b].nation]};
        for (const site of [a, b]) {
          Sim.intervene(w, "peace", site);
          teach(w, site, 5);
        }
        advance(w, 8);
      },
      observe(w) {
        const {a, b, nations} = w.experimentData;
        if (w.era < 2) {
          const contenders = nations.map(id => w.nations[id]).filter(n => !n.fallen && n.founded === 1);
          if (!contenders.length) return "Both founding councils have fallen. The race is open to the world.";
          const progress = contenders.map(n => Math.floor(100 * n.know / Sim.nextCost(n)) + "% in " + n.name);
          return "Keelboat research stands at " + progress.join(" and ") + ".";
        }
        const first = w.milestones.find(e => e.type === "era" && e.title === Sim.ERAS[2][0]);
        const result = first ? w.nations[first.nations[0]].name + " led the way in year " + number(first.year) + "." :
          "The Age of Sails has begun.";
        const route = w.routes.find(r => r.a === a && r.b === b);
        return result + " The " + Sim.label(w, a) + "–" + Sim.label(w, b) + " route is " + (route?.open ? "open." : "closed.");
      }
    },
    {
      id:"homecoming",
      title:"The Door Without a House",
      seed:"Hearthwake",
      description:"A family flees with its heirloom. A letter in the lining of the chest could pay for the road home. The fields are still burning.",
      question:"Spend the family purse on a return, or make a life in exile?",
      setup(w) {
        const seat=0,original=w.towns[seat];
        Sim.follow(w,original.artisan);
        root.Household.inscribe(w,"haven");
        Sim.step(w);
        for(let i=0;i<5 && original.pop;i++)Sim.intervene(w,"meteor",seat);
        if(Sim.homecoming(w)?.reason)Sim.intervene(w,"bounty",w.watch.site);
        w.experimentData={seat,line:w.watch.line,family:w.watch.family,flight:w.year};
      },
      observe(w) {
        const {seat,line,family,flight}=w.experimentData;
        const p=Object.values(w.people).find(person=>person.line===line && !person.died && person.role!=="Heir");
        const home=w.towns[seat];
        if(!p)return "The old house stood at "+Sim.label(w,seat)+".";
        const text="House "+family+" · Generation "+p.generation+" · "+Sim.label(w,p.site)+". ";
        if(p.site!==seat)return text+"The family fled in year "+flight+". Open its family page to plan the journey back to "+Sim.label(w,seat)+".";
        return text+number(home.pop)+" people live in the village again. "+(home.scar>=w.year?"The soil will recover after year "+home.scar+".":"The old scars have healed.");
      }
    }
  ];
})(globalThis);
