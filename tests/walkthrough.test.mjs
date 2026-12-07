// Headless walkthrough of The Mothlight Post: the whole puzzle chain,
// the wrong turns a player will try first, and the NPCs remembering.
// Run with: node tests/walkthrough.test.mjs

import assert from "node:assert/strict";
import {
  createState, interact, combineItems, talkChoice, talkChoices,
  objectiveFor, clockText, has,
} from "../game/src/story.js";

let checks = 0;
function check(name, fn) {
  fn();
  checks += 1;
  console.log(`ok ${checks} - ${name}`);
}

const state = createState();

check("the story opens at 11:47 with a dark harbour", () => {
  assert.equal(clockText(state), "11:47");
  assert.match(objectiveFor(state), /dark/);
  assert.equal(state.scene, "dock");
});

check("Bram explains the key and the oil, and remembers being asked", () => {
  const first = interact(state, "bram");
  assert.equal(first.choicesFor, "bram");
  const light = talkChoice(state, "bram", "light");
  assert.match(light.lines.map((l) => l.text).join(" "), /key/);
  assert.ok(state.flags.heardKey);
  const ids = talkChoices(state, "bram").map((c) => c.id);
  assert.ok(ids.includes("key"), "Bram offers the key topic once it matters");
});

check("the magnet and twine are where Bram said they were", () => {
  interact(state, "crate");
  interact(state, "net");
  assert.ok(has(state, "magnet"));
  assert.ok(has(state, "twine"));
});

check("half a fishing rod catches nothing", () => {
  const magnetOnly = interact(state, "dark-water", "magnet");
  assert.match(magnetOnly.lines[0].text, /Twine/);
  const twineOnly = interact(state, "dark-water", "twine");
  assert.match(twineOnly.lines[0].text, /magnetic/);
  assert.ok(!state.flags.fishedKey);
});

check("magnet plus twine makes the key-fishing line", () => {
  const combined = combineItems(state, "magnet", "twine");
  assert.equal(combined.sfx, "combine");
  assert.ok(has(state, "magnet-line"));
  assert.ok(!has(state, "magnet"));
});

check("fishing the dark water lands the brass key", () => {
  const caught = interact(state, "dark-water", "magnet-line");
  assert.equal(caught.sfx, "splash");
  assert.ok(has(state, "brass-key"));
  assert.match(objectiveFor(state), /Unlock/);
});

check("the boathouse stays locked until the key is used on it", () => {
  const locked = interact(state, "boathouse");
  assert.equal(locked.goto, undefined);
  const opened = interact(state, "boathouse", "brass-key");
  assert.equal(opened.goto, "boathouse");
  state.scene = "boathouse";
});

check("Bram notices the open boathouse", () => {
  const ids = talkChoices(state, "bram").map((c) => c.id);
  assert.ok(ids.includes("thanks"));
});

check("Miso supervises, and the shelf and table give up their goods", () => {
  const cat = interact(state, "miso");
  assert.equal(cat.choicesFor, "miso");
  interact(state, "shelf");
  interact(state, "table");
  assert.ok(has(state, "oil-can"));
  assert.ok(has(state, "matches"));
});

check("matches on a dry lamp are refused with a reason", () => {
  state.scene = "lamp";
  const refused = interact(state, "lamp", "matches");
  assert.match(refused.lines[0].text, /Oil first/);
  assert.ok(!state.flags.lit);
});

check("the drum fills the can, and only the can", () => {
  state.scene = "dock";
  const filled = interact(state, "oil-drum", "oil-can");
  assert.equal(filled.sfx, "pour");
  assert.ok(has(state, "full-oil-can"));
});

check("oil, then flame: the Mothlight lights at midnight", () => {
  state.scene = "lamp";
  interact(state, "lamp", "full-oil-can");
  assert.ok(state.flags.lampOiled);
  assert.ok(has(state, "oil-can"), "the empty can comes back");
  const lit = interact(state, "lamp", "matches");
  assert.equal(lit.won, true);
  assert.ok(state.won);
  assert.equal(clockText(state), "12:00");
  assert.match(objectiveFor(state), /mail boat/);
});

check("nonsense combinations get a polite refusal, not a crash", () => {
  const fresh = createState();
  interact(fresh, "crate");
  interact(fresh, "net");
  const silly = combineItems(fresh, "magnet", "magnet");
  assert.ok(silly.lines.length > 0);
  const wrong = interact(fresh, "bell", "magnet");
  assert.match(wrong.lines[0].text, /no business/);
});

console.log(`\n${checks} checks passed — the mail boat makes it in.`);
