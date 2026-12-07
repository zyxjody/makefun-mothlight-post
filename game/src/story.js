// The Mothlight Post — story state, hotspots and every puzzle rule.
// This file is pure logic: no DOM, no canvas, so the walkthrough test can
// play the whole game headlessly.

export const ITEMS = {
  magnet:        { name: "horseshoe magnet", blurb: "Heavy, cold, and keen to hold on to things." },
  twine:         { name: "ball of twine",    blurb: "Smells of tar and low tide." },
  "magnet-line": { name: "magnet on twine",  blurb: "A fishing rod for things that are not fish." },
  "brass-key":   { name: "brass key",        blurb: "Still dripping. It has a moth stamped on the bow." },
  "oil-can":     { name: "empty oil can",    blurb: "It rattles with one last drop." },
  "full-oil-can":{ name: "full oil can",     blurb: "Lamp oil, sloshing gently. Mind your scarf." },
  matches:       { name: "tin of matches",   blurb: "Dry, thank goodness. Bram keeps them by the stove." },
};

export const HOTSPOTS = {
  dock: [
    { id: "gull",       label: "gull on a post",   verb: "Talk to",    x: 52,   y: 238, w: 96,  h: 120, walkX: 170 },
    { id: "boathouse",  label: "boathouse door",   verb: "Open",       x: 282,  y: 288, w: 104, h: 182, walkX: 334 },
    { id: "bell",       label: "tide bell",        verb: "Ring",       x: 452,  y: 252, w: 72,  h: 150, walkX: 470 },
    { id: "bram",       label: "Bram the keeper",  verb: "Talk to",    x: 548,  y: 306, w: 92,  h: 168, walkX: 512 },
    { id: "crate",      label: "fish crate",       verb: "Search",     x: 678,  y: 392, w: 124, h: 84,  walkX: 724 },
    { id: "dark-water", label: "dark water",       verb: "Peer into",  x: 596,  y: 482, w: 176, h: 50,  walkX: 668 },
    { id: "net",        label: "fishing net",      verb: "Untangle",   x: 816,  y: 292, w: 132, h: 168, walkX: 862 },
    { id: "oil-drum",   label: "oil drum",         verb: "Inspect",    x: 962,  y: 378, w: 86,  h: 100, walkX: 986 },
    { id: "stairs",     label: "lighthouse stairs",verb: "Climb",      x: 1104, y: 318, w: 118, h: 158, walkX: 1148 },
  ],
  boathouse: [
    { id: "exit-door",  label: "dock door",        verb: "Leave by",   x: 64,   y: 232, w: 112, h: 244, walkX: 150 },
    { id: "shelf",      label: "keeper's shelf",   verb: "Search",     x: 404,  y: 268, w: 170, h: 130, walkX: 478 },
    { id: "table",      label: "chart table",      verb: "Look at",    x: 618,  y: 348, w: 190, h: 104, walkX: 700 },
    { id: "miso",       label: "Miso the cat",     verb: "Talk to",    x: 842,  y: 392, w: 150, h: 88,  walkX: 872 },
    { id: "tide-chart", label: "tide chart",       verb: "Read",       x: 972,  y: 150, w: 210, h: 164, walkX: 1040 },
    { id: "stove",      label: "iron stove",       verb: "Warm hands at", x: 1086, y: 340, w: 126, h: 138, walkX: 1096 },
  ],
  lamp: [
    { id: "stairs-down",label: "stairs down",      verb: "Descend",    x: 84,   y: 320, w: 124, h: 160, walkX: 168 },
    { id: "moths",      label: "sleeping moths",   verb: "Watch",      x: 286,  y: 118, w: 196, h: 140, walkX: 372 },
    { id: "logbook",    label: "keeper's logbook", verb: "Read",       x: 318,  y: 398, w: 168, h: 78,  walkX: 398 },
    { id: "lamp",       label: "the Mothlight",    verb: "Tend",       x: 548,  y: 128, w: 196, h: 268, walkX: 646 },
    { id: "window",     label: "harbour window",   verb: "Look out of",x: 952,  y: 104, w: 252, h: 248, walkX: 1046 },
  ],
};

export function createState() {
  return {
    scene: "dock",
    inventory: [],
    flags: {
      metBram: false, heardKey: false, heardOil: false,
      tookMagnet: false, tookTwine: false, fishedKey: false,
      doorOpen: false, tookCan: false, filledCan: false,
      tookMatches: false, lampOiled: false, lit: false,
      rangBell: false, metMiso: false, readLog: false,
    },
    minutes: 23 * 60 + 47,
    actions: 0,
    won: false,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

function take(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
}

function tick(state) {
  state.actions += 1;
  if (!state.flags.lit && state.minutes < 23 * 60 + 59) state.minutes += 1;
}

export function clockText(state) {
  const hours24 = Math.floor(state.minutes / 60) % 24;
  const hours = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const mins = state.minutes % 60;
  return `${hours}:${String(mins).padStart(2, "0")}`;
}

export function objectiveFor(state) {
  const f = state.flags;
  if (f.lit) return "The mail boat is coming in. You did it, Wren.";
  if (f.lampOiled) return "Strike a match and light the Mothlight.";
  if (f.filledCan) return "Carry the oil up the lighthouse stairs.";
  if (f.tookCan) return "Fill the oil can at the drum on the dock.";
  if (f.doorOpen) return "Find the oil can and matches in the boathouse.";
  if (f.fishedKey) return "Unlock the boathouse with the brass key.";
  if (has(state, "magnet-line")) return "Fish the brass key out of the dark water.";
  if (f.heardKey) return "The key is in the water. Something magnetic, on a line…";
  if (f.metBram) return "Bram needs his boathouse open and his lamp fed.";
  return "Find out why the harbour light is dark.";
}

const line = (who, text) => ({ who, text });
const say = (...lines) => ({ lines });

export function combineItems(state, first, second) {
  tick(state);
  const pair = [first, second].sort().join("+");
  if (pair === "magnet+twine") {
    take(state, "magnet");
    take(state, "twine");
    give(state, "magnet-line");
    return {
      ...say(line("Wren", "Magnet, meet twine. Twine, meet magnet. Now we fish for keys.")),
      sfx: "combine",
    };
  }
  if (pair === "full-oil-can+matches" || pair === "matches+oil-can") {
    return say(line("Wren", "Not in my satchel, thank you. The lamp first, then the match."));
  }
  return say(line("Wren", `The ${ITEMS[first].name} and the ${ITEMS[second].name} regard each other politely. Nothing happens.`));
}

export function talkChoices(state, who) {
  if (who === "bram") {
    const choices = [
      { id: "light", label: "“Why is the light out?”" },
      { id: "boat", label: "“When does the mail boat come?”" },
    ];
    if (state.flags.heardKey && !state.flags.fishedKey) {
      choices.push({ id: "key", label: "“About that key…”" });
    }
    if (state.flags.doorOpen && !state.flags.lit) {
      choices.push({ id: "thanks", label: "“Boathouse is open.”" });
    }
    choices.push({ id: "bye", label: "“Back to work.”" });
    return choices;
  }
  if (who === "miso") {
    return [
      { id: "miso-oil", label: "“Where does Bram keep the oil?”" },
      { id: "miso-bye", label: "“Good cat.”" },
    ];
  }
  return [];
}

export function talkChoice(state, who, choiceId) {
  tick(state);
  const f = state.flags;
  if (who === "bram") {
    if (choiceId === "light") {
      f.heardKey = true;
      f.heardOil = true;
      if (f.doorOpen) {
        return say(
          line("Bram", "You got her open, then. Oil can's on my shelf, matches by the stove — mind Miso, she supervises."),
          line("Wren", "And the lamp itself?"),
          line("Bram", "Thirsty, is all. Feed her oil, give her a match, and she'll remember her manners."),
        );
      }
      return say(
        line("Bram", "Lamp drank her last oil at eleven. Went for the can, and dropped my boathouse key straight through the dock boards."),
        line("Wren", "Into the harbour?"),
        line("Bram", "Into the dark, aye. Brass, with a moth on it. It'll be sitting in the mud below us, glinting at the crabs."),
      );
    }
    if (choiceId === "boat") {
      return say(
        line("Bram", "Midnight, with the tide. She steers by the Mothlight or she doesn't come in at all."),
        line("Wren", "No pressure, then."),
        line("Bram", "Thirteen minutes of it, postie. Every letter in Saltwick is on that boat."),
      );
    }
    if (choiceId === "key") {
      return say(
        line("Bram", "Brass sinks, but brass answers to a magnet. There's one in the fish crate, and twine in my net, if your fingers are nimble."),
        line("Wren", "Magnet on a line. Fishing, but for keys."),
        line("Bram", "Best kind. Nothing to gut afterwards."),
      );
    }
    if (choiceId === "thanks") {
      return say(
        line("Bram", "I heard the lock give from here. You're a marvel, Wren. Now — oil, then flame, then we both pretend we were never worried."),
      );
    }
    return say(line("Bram", "Aye. Mind the wet boards."));
  }
  if (who === "miso") {
    if (choiceId === "miso-oil") {
      return say(
        line("Miso", "Mrrp."),
        line("Wren", "The shelf. Of course. You could have just said."),
        line("Miso", "Mrrp."),
      );
    }
    return say(line("Miso", "Prrt."), line("Wren", "I'll take that as a blessing."));
  }
  return say(line("Wren", "…"));
}

function useItemOn(state, hotspotId, item) {
  const f = state.flags;
  if (hotspotId === "dark-water" && item === "magnet-line") {
    if (f.fishedKey) return say(line("Wren", "Only crabs down there now, and they have unionised."));
    f.fishedKey = true;
    take(state, "magnet-line");
    give(state, "brass-key");
    return {
      ...say(
        line("Wren", "Down you go… past the crab pot… there — a small, stubborn clink."),
        line("Wren", "One brass key, freshly caught. Bram, your moth is coming home."),
      ),
      sfx: "splash",
    };
  }
  if (hotspotId === "boathouse" && item === "brass-key") {
    if (f.doorOpen) return say(line("Wren", "Already open. The key can retire."));
    f.doorOpen = true;
    return {
      ...say(line("Wren", "The lock turns like it was only pretending to be stuck. In we go.")),
      goto: "boathouse",
      sfx: "unlock",
    };
  }
  if (hotspotId === "oil-drum" && item === "oil-can") {
    f.filledCan = true;
    take(state, "oil-can");
    give(state, "full-oil-can");
    return {
      ...say(line("Wren", "Glug, glug, glug. One full can of lamp oil, and only a little on my boot.")),
      sfx: "pour",
    };
  }
  if (hotspotId === "lamp" && item === "full-oil-can") {
    if (f.lampOiled) return say(line("Wren", "She's full. Any more and she'll be wearing it."));
    f.lampOiled = true;
    take(state, "full-oil-can");
    give(state, "oil-can");
    return {
      ...say(
        line("Wren", "Easy… easy. The wick drinks it up like it has been dreaming of this."),
        line("Wren", "Now she just needs a flame."),
      ),
      sfx: "pour",
    };
  }
  if (hotspotId === "lamp" && item === "matches") {
    if (!f.lampOiled) {
      return say(line("Wren", "A dry wick and a match is just a small, sad fire. Oil first."));
    }
    f.lit = true;
    state.won = true;
    state.minutes = 24 * 60;
    return {
      ...say(
        line("Wren", "Strike… hold… catch —"),
        line("Bram", "THERE she is! The Mothlight, lit like a promise!"),
        line("Wren", "Midnight, Bram. Right on time."),
      ),
      sfx: "win",
      won: true,
    };
  }
  if (hotspotId === "bram" && item === "brass-key") {
    return say(line("Bram", "That's her! Keep hold of it, postie — the boathouse lock is the one that wants it, not me."));
  }
  if (hotspotId === "miso" && item === "matches") {
    return say(line("Miso", "Mrrp."), line("Wren", "Agreed. No matches for cats."));
  }
  if (hotspotId === "dark-water" && item === "magnet") {
    return say(line("Wren", "If I drop the magnet in, I'll need a second magnet to fetch the first. Twine, Wren. Tie it on."));
  }
  if (hotspotId === "dark-water" && item === "twine") {
    return say(line("Wren", "Twine alone catches nothing but compliments. It wants something magnetic on the end."));
  }
  return null;
}

export function interact(state, hotspotId, item = null) {
  tick(state);
  const f = state.flags;

  if (item) {
    const used = useItemOn(state, hotspotId, item);
    if (used) return used;
    const target = Object.values(HOTSPOTS).flat().find((h) => h.id === hotspotId);
    return say(line("Wren", `The ${ITEMS[item].name} has no business with the ${target ? target.label : "that"}.`));
  }

  switch (hotspotId) {
    case "bram": {
      if (!f.metBram) {
        f.metBram = true;
        return {
          ...say(
            line("Bram", "Wren! Tell me you've come to admire the dark, because the light's out and my key's in the harbour."),
            line("Wren", "Start from the beginning, Bram."),
          ),
          choicesFor: "bram",
        };
      }
      return { ...say(line("Bram", "Ask away, postie. Quickly, mind — the tide won't wait, and neither will she.")), choicesFor: "bram" };
    }
    case "gull":
      return say(
        line("Gull", "Kree!"),
        line("Wren", "Yes, I know. Midnight. We're working on it."),
      );
    case "bell": {
      if (!f.rangBell) {
        f.rangBell = true;
        return { ...say(line("Wren", "One ring for the tide. The harbour answers with a slap of water under the boards.")), sfx: "bell" };
      }
      return { ...say(line("Bram", "Ring it again and you'll summon every boat in the county."), line("Wren", "Tempting.")), sfx: "bell" };
    }
    case "crate": {
      if (!f.tookMagnet) {
        f.tookMagnet = true;
        give(state, "magnet");
        return { ...say(line("Wren", "Under the nets and fish scales: a horseshoe magnet. Bram hoards the strangest treasures.")), sfx: "pickup" };
      }
      return say(line("Wren", "Fish scales, a bent nail, and the smell of Tuesday. Nothing else."));
    }
    case "net": {
      if (!f.tookTwine) {
        f.tookTwine = true;
        give(state, "twine");
        return { ...say(line("Wren", "A ball of tarred twine, untangled from the net. My fingers will smell of harbour for a week.")), sfx: "pickup" };
      }
      return say(line("Wren", "The net is mended, mostly. Bram's knots are better than his luck tonight."));
    }
    case "dark-water": {
      if (f.fishedKey) return say(line("Wren", "Black water, green weed, one crab giving me a look."));
      if (f.heardKey) return say(line("Wren", "Something down there glints when the moon moves. Brass, in the mud, just out of reach."));
      return say(line("Wren", "The harbour at night: black glass, and something glinting far below the boards."));
    }
    case "oil-drum": {
      if (has(state, "oil-can")) return say(line("Wren", "Lamp oil, and I have the can for it. Select the can, then the drum."));
      if (f.filledCan) return say(line("Wren", "The drum gurgles, satisfied. So is my boot, unfortunately."));
      return say(line("Wren", "A drum of lamp oil, chained to the post. It wants a can, not cupped hands. I checked my dignity: no."));
    }
    case "boathouse": {
      if (f.doorOpen) return { ...say(line("Wren", "Into the warm, then.")), goto: "boathouse" };
      if (has(state, "brass-key")) return say(line("Wren", "Locked, but I have the key. Select it, then the door."));
      return say(line("Wren", "Locked fast. Through the window: shelves, a stove, and a cat judging me."));
    }
    case "stairs":
      return { ...say(line("Wren", "Ninety-one steps. I count them every time, like that helps.")), goto: "lamp" };
    case "exit-door":
      return { ...say(line("Wren", "Back out into the salt air.")), goto: "dock" };
    case "stairs-down":
      return { ...say(line("Wren", "Down we go, knees first.")), goto: "dock" };
    case "shelf": {
      if (!f.tookCan) {
        f.tookCan = true;
        give(state, "oil-can");
        return { ...say(line("Wren", "Bram's oil can, exactly where a keeper would keep it. Empty as a promise, for now.")), sfx: "pickup" };
      }
      return say(line("Wren", "Jars of screws, a spare wick, three kinds of string. A keeper's whole religion."));
    }
    case "table": {
      if (!f.tookMatches) {
        f.tookMatches = true;
        give(state, "matches");
        return { ...say(line("Wren", "A tin of matches beside the chart, dry as toast. Into the satchel.")), sfx: "pickup" };
      }
      return say(line("Wren", "Charts, dividers, and a mug that says WORLD'S OKAYEST KEEPER. Bram bought it himself."));
    }
    case "miso": {
      if (!f.metMiso) {
        f.metMiso = true;
        return { ...say(line("Miso", "Mrrp."), line("Wren", "Miso. Supervising, I see.")), choicesFor: "miso" };
      }
      return { ...say(line("Miso", "Prrt.")), choicesFor: "miso" };
    }
    case "tide-chart":
      return say(line("Wren", "High tide, midnight, marked in red and underlined twice. The mail boat rides it in — if she can see us."));
    case "stove":
      return say(line("Wren", "Warm iron, kettle ticking. Five seconds of this and I could face any harbour."));
    case "moths":
      return say(line("Wren", "A hundred moths asleep in the rafters, waiting for their light like parishioners."));
    case "logbook": {
      if (!f.readLog) {
        f.readLog = true;
        return say(line("Wren", "“11:02 pm. Lamp out. Key in harbour. Postie dispatched.” Bram writes the log before things happen. Optimist."));
      }
      return say(line("Wren", "The last line is still waiting for its ending."));
    }
    case "lamp": {
      if (f.lit) return say(line("Wren", "She burns steady and gold, and the moths are coming home."));
      if (f.lampOiled) return say(line("Wren", "Oiled, wicked, ready. She wants a match — select the tin, then the lamp."));
      if (has(state, "full-oil-can")) return say(line("Wren", "The great lens, dark as a held breath. Select the full oil can, then the lamp."));
      return say(line("Wren", "The Mothlight: a lens taller than me, cold and dry. She needs oil before she needs fire."));
    }
    case "window": {
      if (f.lit) return say(line("Wren", "There — the mail boat's lantern, answering ours. She's coming in."));
      return say(line("Wren", "Out there, past the breakwater, a small light is feeling its way toward us. Hurry, Wren."));
    }
    default:
      return say(line("Wren", "Nothing to do there but admire it."));
  }
}
