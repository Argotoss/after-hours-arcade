window.TidesStory = {
  intro: "The survey boat Kestrel is overdue. Follow her five log buoys down through the Sound and bring her crew of six home.",

  records: [
    {
      title: "A pilot, please",
      location: "Sunlace Shoal",
      text: "Two taps, a pause, a long low note. In every port on the Sound that means “Send a pilot.” Kestrel had six aboard. You turn the first wax cylinder under the needle. “Tide mill trials, noon. Every lamp on the quay came on together. Even the little one inside the clock. For a minute you could see the gears.”",
      choices: [
        {
          label: "Mend the harbor wire",
          consequence: "+15% scan range · Port can hear your dive",
          effect: { range: 15 },
          flag: "harborWire"
        },
        {
          label: "Strip the relay buoy",
          consequence: "+24 power and 1 patch · Cuts the line to shore",
          effect: { power: 24, patches: 1 },
          flag: "relaySalvage"
        }
      ]
    },
    {
      title: "The other pilot",
      location: "Bell Gardens",
      text: "“Quiet on deck. Listen.” Two taps. The long note cuts a groove so deep the needle sticks. “That’s her. Big old fish with a lamp under her chin. A mile of little ones in her wake.” Among the bells of kelp, a ribbon of golden fry turns with your lantern. You turn it back. They follow.",
      choices: [
        {
          label: "Fit the cylinder’s timing wheel",
          consequence: "18% less lantern drain · Keep the pilot call",
          effect: { efficiency: 18 },
          flag: "pilotCall"
        },
        {
          label: "Fit its padded brass casing",
          consequence: "16% less damage · Recover the call with 4 scans",
          effect: { shield: 16 },
          flag: "brassCasing"
        }
      ]
    },
    {
      title: "A river rubbed out",
      location: "Glass Narrows",
      text: "Tilt the mill company’s copper chart in the light. An old river shows through the fresh blue varnish. It slips under a ridge of glass and skirts the new mill wheel. In the margin, a line in Kestrel’s neat survey hand. “The young still try to turn here. The mill draws harder than they can swim.”",
      choices: [
        {
          label: "Trace the river into your sonar",
          consequence: "+20% scan range · Keep the route past the wheel",
          effect: { range: 20 },
          flag: "oldRiver"
        },
        {
          label: "Patch with the copper chart plate",
          consequence: "+28 hull and 1 patch · Recover the route with 4 echoes",
          effect: { hull: 28, patches: 1 },
          flag: "copperPlate"
        }
      ]
    },
    {
      title: "Forty boats out",
      location: "Emberfall",
      text: "Chains climb through the hot springs to the old fog bells overhead. Their battery still holds a charge. On Kestrel’s fourth spool, a call to shore. “Stop the wheel! You’re pulling the whole spring hatch into the blades.” A crackle. “Forty boats out in fog. That wheel powers the harbor light.” Then, very close to the needle, “How much do we weigh?”",
      choices: [
        {
          label: "Restart the fog bells",
          consequence: "+8 spare power · The fleet can find port in darkness",
          effect: { power: 8 },
          flag: "fogBells"
        },
        {
          label: "Take the whole battery",
          consequence: "+32 power · The fleet relies on the harbor light",
          effect: { power: 32 },
          flag: "bellBattery"
        }
      ]
    },
    {
      title: "Six at the glass",
      location: "The Still Eye",
      text: "Kestrel lies wedged between two blades. Her keel has stopped the wheel cold. Six faces at the glass. One by one they hold up their supper plates, each with a word in soot. PULL. US. FREE. IT. STARTS. AGAIN. A finger traces the bend of a river in the mist and taps twice. Above them the young hang in their millions, every little wick turned up to watch you.",
      choices: [
        {
          label: "Couple Kestrel’s horn to your sonar",
          consequence: "+15% scan range · Warn the young or call a wild pilot",
          effect: { range: 15 },
          flag: "pilotHorn"
        },
        {
          label: "Rig Kestrel’s wide tow lamp",
          consequence: "15% less lantern drain · Shelter the young or lead them",
          effect: { efficiency: 15 },
          flag: "towLamp"
        }
      ]
    }
  ],

  echoes: [
    {
      title: "The last tram",
      text: "Six return tickets tied with green thread. On the back of the top one, in the conductor’s hand, “Ring twice if I’m to wait.”"
    },
    {
      title: "In good order",
      text: "A limpet has built its shell around a brass inspection tag. Under the hinge you can still make out KEEP CLEAR OF MARINE GROWTH."
    },
    {
      title: "Pilot school",
      text: "A little fish whistles through a gap in its teeth. Twice it gets a bubble. On the third try your depth needle trembles."
    },
    {
      title: "Galley book",
      text: "“One egg per hand. Stir when the deck rolls to port. Fold when it rolls back.” A butter stain takes care of the rest."
    },
    {
      title: "Against the grain",
      text: "A flake of paint falls from your bow, sinks a foot, changes its mind and sails briskly upstream. There’s a current under this one."
    },
    {
      title: "Winter moorings",
      text: "A photograph sealed between two panes of glass. Forty fishing boats tied up for winter. The old fog bells wear tall white hats of snow."
    },
    {
      title: "Sounding lead",
      text: "The tallow in the hollow of the weight holds a pinch of pink sand. The nearest beach of that color is on the far side of the ridge."
    },
    {
      title: "Night watch",
      text: "A clutch of eggs shines inside a broken lamp. One blinks. A thousand answer, tracing the curve of a river in the dark."
    }
  ],

  finale(flags = [], scanCount = 0, echoCount = 0) {
    const kept = new Set(flags);
    const wire = kept.has("harborWire");
    const bells = kept.has("fogBells");
    const horn = kept.has("pilotHorn");
    const call = kept.has("pilotCall")
      ? "The timing wheel holds the pilot call."
      : scanCount >= 4 ? "Your wildlife scans fill in the missing notes of the pilot call." : "";
    const river = kept.has("oldRiver")
      ? "The chart shows a way around the blades."
      : echoCount >= 4 ? "Your echoes trace the old river around the blades." : "";

    const harbor = bells
      ? "The fog bells are guiding the fleet in."
      : wire
        ? "Your wire can warn the fleet to wait offshore."
        : "Forty boats are feeling their way toward the rocks.";
    const fleet = bells
      ? "All forty boats come home by ear."
      : wire
        ? "Warned in time, the fleet rides out the fog offshore."
        : "Two boats struck the rocks in the dark. Their crews are safe on the beach.";
    const tram = echoCount >= 8
      ? "At the foot of the hill you ring twice. The last tram waits."
      : "";
    const tell = (...lines) => lines.filter(Boolean).join(" ");

    const choices = [
      {
        label: "Tow Kestrel clear at once",
        endingTitle: "The price of light",
        endingText: tell(
          "The towline sings. Six pilots rise with the tide.",
          bells
            ? "The harbor light sweeps over forty boats already safe inside the bells."
            : "The harbor light picks forty sails out of the fog and leads them home.",
          horn
            ? "Your horn scatters the outer shoals. The rest of the hatch goes through the blades."
            : "A few hundred fry find shelter under your lamp. The rest go through the blades.",
          tram,
          wire
            ? "At the inquiry they play one minute of your recording. The mill never runs again."
            : "By spring the mill has a second wheel."
        )
      },
      {
        label: "Blow the wheel apart",
        endingTitle: bells ? "Home by ear" : "The long night",
        endingText: tell(
          "The wheel cracks like a supper plate. You tow six pilots and half a boat home through a river of moving stars.",
          horn
            ? "For miles the young answer every blast of your horn."
            : "The last fry leaves the circle of your lamp at the quay.",
          fleet,
          tram,
          wire
            ? "The port votes to keep the river free."
            : "The pilots sell what’s left of Kestrel to fight the plans for a new mill."
        )
      }
    ];

    if (call && river) {
      const after = wire
        ? "From then on, the mill stands still for one tide each spring."
        : "Next spring, six pilots and a little submarine report for duty again.";
      choices.push({
        label: horn ? "Call the wild pilot into the river" : "Lead the hatch up the old river",
        endingTitle: horn ? "The seventh pilot" : "A lantern at the bend",
        endingText: tell(
          horn
            ? "Two taps. Your horn runs out of breath halfway through the long note. Something longer than the herring pier finishes it for you. A lamp lifts under the ridge. The whole hatch follows her."
            : "Two flashes and a long, bright burn. You slip under the ridge. For a mile you dare not look back. At the bend a million little lamps draw level with yours.",
          "You pull Kestrel free. Six plates tap the glass. The wheel turns in empty water.",
          fleet,
          tram,
          after
        )
      });
    }

    return {
      title: "The turn of the tide",
      text: tell(
        "A rivet snaps. Kestrel’s crew has strapped a sounding charge to the hub. Tow them free and the blades will take the hatch. Fire the charge and the harbor stays dark.",
        harbor,
        call || "The low notes of the pilot call are missing from your scans.",
        river || "Your echoes fall short of the far end of the river."
      ),
      choices
    };
  }
};
