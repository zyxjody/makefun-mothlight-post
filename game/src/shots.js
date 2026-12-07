// Screenshot staging: ?shot=cover|boathouse|lamp|ending puts the real game
// into a mid-story state so the maker's screenshots show actual play.
// Nothing here is a mock-up — it only sets the same flags a player would.

export function applyShot(state, name) {
  const f = state.flags;
  if (name === "cover") {
    state.scene = "dock";
    f.metBram = true;
    f.heardKey = true;
    f.heardOil = true;
    f.tookMagnet = true;
    f.tookTwine = true;
    state.inventory = ["magnet", "twine"];
    state.minutes = 23 * 60 + 51;
    return {
      wrenX: 668,
      speaker: "Bram",
      text: "Brass sinks, but brass answers to a magnet. Fish my key out of the dark, postie.",
    };
  }
  if (name === "boathouse") {
    state.scene = "boathouse";
    f.metBram = true;
    f.heardKey = true;
    f.heardOil = true;
    f.tookMagnet = true;
    f.tookTwine = true;
    f.fishedKey = true;
    f.doorOpen = true;
    f.tookCan = true;
    f.tookMatches = true;
    f.metMiso = true;
    state.inventory = ["brass-key", "oil-can", "matches"];
    state.minutes = 23 * 60 + 55;
    return {
      wrenX: 700,
      speaker: "Miso",
      text: "Mrrp. (The shelf, the stove, the matches — Miso supervised all of it.)",
    };
  }
  if (name === "lamp") {
    state.scene = "lamp";
    f.metBram = true;
    f.heardKey = true;
    f.heardOil = true;
    f.tookMagnet = true;
    f.tookTwine = true;
    f.fishedKey = true;
    f.doorOpen = true;
    f.tookCan = true;
    f.filledCan = true;
    f.tookMatches = true;
    f.lampOiled = true;
    state.inventory = ["brass-key", "oil-can", "matches"];
    state.minutes = 23 * 60 + 58;
    return {
      wrenX: 520,
      speaker: "Wren",
      text: "Oiled, wicked, ready. One match, and the moths come home.",
    };
  }
  if (name === "ending") {
    state.scene = "dock";
    f.metBram = true;
    f.heardKey = true;
    f.heardOil = true;
    f.tookMagnet = true;
    f.tookTwine = true;
    f.fishedKey = true;
    f.doorOpen = true;
    f.tookCan = true;
    f.filledCan = true;
    f.tookMatches = true;
    f.lampOiled = true;
    f.lit = true;
    state.won = true;
    state.inventory = ["brass-key", "oil-can", "matches"];
    state.minutes = 24 * 60;
    return {
      wrenX: 760,
      speaker: "Bram",
      text: "THERE she is! The Mothlight, lit like a promise — and the mail boat answering!",
    };
  }
  return null;
}
