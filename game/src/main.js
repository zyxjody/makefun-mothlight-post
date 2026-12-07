// The Mothlight Post — input, walking, dialogue and the satchel.
// The story rules live in story.js, the painting in art.js; this file
// only turns clicks and keys into walks, lines and choices.

import { drawScene, SCENE_W, SCENE_H } from "./art.js";
import {
  HOTSPOTS, ITEMS, createState, interact, combineItems,
  talkChoices, talkChoice, objectiveFor, clockText,
} from "./story.js";
import { playSfx, setMuted, isMuted } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const verbLabel = document.getElementById("verb-label");
const objectiveText = document.getElementById("objective-text");
const speakerEl = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogue-text");
const choicesEl = document.getElementById("choices");
const inventoryEl = document.getElementById("inventory");
const clockEl = document.getElementById("clock-time");
const titleCard = document.getElementById("title-card");
const helpCard = document.getElementById("help-card");
const endingCard = document.getElementById("ending-card");
const endingStats = document.getElementById("ending-stats");

const ITEM_ICONS = {
  magnet: `<svg viewBox="0 0 48 40"><path d="M10 6 v14 a14 14 0 0 0 28 0 V6" fill="none" stroke="#d84a3a" stroke-width="9"/><rect x="5" y="2" width="10" height="11" fill="#e9edf2"/><rect x="33" y="2" width="10" height="11" fill="#e9edf2"/></svg>`,
  twine: `<svg viewBox="0 0 48 40"><circle cx="24" cy="20" r="15" fill="#c8a86a"/><path d="M11 14 q13 8 26 0 M10 22 q14 8 28 0 M14 9 q10 12 20 22 M34 9 q-10 12 -20 22" fill="none" stroke="#8a6f3c" stroke-width="2.4"/><path d="M37 30 q8 4 6 9" fill="none" stroke="#c8a86a" stroke-width="3"/></svg>`,
  "magnet-line": `<svg viewBox="0 0 48 40"><path d="M6 3 q18 10 22 20" fill="none" stroke="#c8a86a" stroke-width="3"/><path d="M22 20 v6 a8 8 0 0 0 16 0 v-6" fill="none" stroke="#d84a3a" stroke-width="7"/><rect x="18" y="17" width="8" height="8" fill="#e9edf2"/><rect x="34" y="17" width="8" height="8" fill="#e9edf2"/></svg>`,
  "brass-key": `<svg viewBox="0 0 48 40"><circle cx="13" cy="20" r="9" fill="none" stroke="#e8b34b" stroke-width="5"/><path d="M21 20 h20 M34 20 v8 M41 20 v11" stroke="#e8b34b" stroke-width="5" fill="none"/></svg>`,
  "oil-can": `<svg viewBox="0 0 48 40"><path d="M14 12 h18 v24 h-18 z" fill="#c87a44"/><path d="M30 14 l12 -9 l3 4 l-12 9" fill="#a85f30"/><path d="M16 12 a7 7 0 0 1 14 0" fill="none" stroke="#7a3e20" stroke-width="3.4"/><rect x="18" y="20" width="10" height="9" fill="#f0e2bc"/></svg>`,
  "full-oil-can": `<svg viewBox="0 0 48 40"><path d="M14 12 h18 v24 h-18 z" fill="#c87a44"/><path d="M30 14 l12 -9 l3 4 l-12 9" fill="#a85f30"/><path d="M16 12 a7 7 0 0 1 14 0" fill="none" stroke="#7a3e20" stroke-width="3.4"/><path d="M23 18 q6 8 0 12 q-6 -4 0 -12" fill="#ffd873"/></svg>`,
  matches: `<svg viewBox="0 0 48 40"><rect x="6" y="12" width="36" height="18" rx="4" fill="#31477e"/><rect x="6" y="12" width="36" height="7" rx="3" fill="#e8ddc0"/><path d="M16 26 l6 -8 M26 26 l6 -8" stroke="#e8b34b" stroke-width="3"/><circle cx="23" cy="17" r="2.6" fill="#d84a3a"/><circle cx="33" cy="17" r="2.6" fill="#d84a3a"/></svg>`,
};

let state = createState();
let started = false;
let selectedItem = null;
let hoverId = null;
let focusIndex = -1;
let walkTarget = null;
let pendingAction = null;
let lineQueue = [];
let lineTimer = 0;
let choicesFor = null;
let endingShown = false;

const view = {
  t: 0,
  wrenX: 430,
  facing: 1,
  walking: false,
  walkPhase: 0,
  hoverId: null,
  focusId: null,
};

function refreshHud() {
  objectiveText.textContent = objectiveFor(state);
  clockEl.textContent = clockText(state);
  renderInventory();
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i += 1) {
    const item = state.inventory[i];
    const button = document.createElement("button");
    button.type = "button";
    if (!item) {
      button.className = "slot empty";
      button.disabled = true;
      button.innerHTML = `<span class="slot-name">·</span>`;
    } else {
      button.className = "slot" + (item === selectedItem ? " selected" : "");
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", item === selectedItem ? "true" : "false");
      button.title = `${ITEMS[item].name} — ${ITEMS[item].blurb}`;
      button.innerHTML = `${ITEM_ICONS[item]}<span class="slot-name">${ITEMS[item].name}</span>`;
      button.addEventListener("click", () => pickItem(item));
    }
    inventoryEl.appendChild(button);
  }
}

function showLine(line) {
  speakerEl.textContent = line.who;
  dialogueText.textContent = line.text;
}

function presentResult(result) {
  if (result.sfx) playSfx(result.sfx);
  lineQueue = [...(result.lines || [])];
  choicesFor = result.choicesFor || null;
  choicesEl.hidden = true;
  choicesEl.innerHTML = "";
  advanceLines(true);
  if (result.goto) {
    state.scene = result.goto;
    view.wrenX = result.goto === "dock" ? 420 : result.goto === "boathouse" ? 300 : 300;
    focusIndex = -1;
  }
  refreshHud();
  if (result.won && !endingShown) {
    endingShown = true;
    window.setTimeout(showEnding, 3400);
  }
}

function advanceLines(first = false) {
  window.clearTimeout(lineTimer);
  if (lineQueue.length === 0) {
    if (choicesFor) showChoices(choicesFor);
    return;
  }
  if (!first && lineQueue.length === 1 && choicesFor) {
    // Last line before choices: leave it up while the choices appear.
  }
  const line = lineQueue.shift();
  showLine(line);
  if (lineQueue.length > 0) {
    lineTimer = window.setTimeout(() => advanceLines(), 2800);
  } else if (choicesFor) {
    lineTimer = window.setTimeout(() => showChoices(choicesFor), 900);
  }
}

function showChoices(who) {
  choicesEl.innerHTML = "";
  for (const choice of talkChoices(state, who)) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice.label;
    button.addEventListener("click", () => {
      playSfx("click");
      choicesEl.hidden = true;
      const result = talkChoice(state, who, choice.id);
      result.choicesFor = choice.id === "bye" || choice.id === "miso-bye" ? null : who;
      presentResult(result);
    });
    choicesEl.appendChild(button);
  }
  choicesEl.hidden = false;
}

function pickItem(item) {
  if (!started) return;
  playSfx("click");
  if (selectedItem && selectedItem !== item) {
    const first = selectedItem;
    selectedItem = null;
    presentResult(combineItems(state, first, item));
    return;
  }
  selectedItem = selectedItem === item ? null : item;
  if (selectedItem) {
    showLine({ who: "Satchel", text: `${ITEMS[item].name} — ${ITEMS[item].blurb}` });
  }
  renderInventory();
}

function hotspotAt(x, y) {
  return HOTSPOTS[state.scene].find(
    (spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h,
  ) || null;
}

function useHotspot(spot) {
  if (!started || state.won && spot.id !== "window" && spot.id !== "bram") {
    if (!started) return;
  }
  playSfx("click");
  walkTarget = spot.walkX;
  pendingAction = () => {
    const item = selectedItem;
    selectedItem = null;
    presentResult(interact(state, spot.id, item));
  };
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * SCENE_W,
    y: (event.clientY - rect.top) / rect.height * SCENE_H,
    px: event.clientX - rect.left,
    py: event.clientY - rect.top,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(event);
  const spot = started ? hotspotAt(point.x, point.y) : null;
  hoverId = spot ? spot.id : null;
  view.hoverId = hoverId;
  if (spot) {
    verbLabel.hidden = false;
    verbLabel.textContent = selectedItem
      ? `Use ${ITEMS[selectedItem].name} on ${spot.label}`
      : `${spot.verb} ${spot.label}`;
    verbLabel.style.left = `${point.px}px`;
    verbLabel.style.top = `${point.py}px`;
    canvas.style.cursor = "pointer";
  } else {
    verbLabel.hidden = true;
    canvas.style.cursor = started ? "crosshair" : "default";
  }
});

canvas.addEventListener("mouseleave", () => {
  hoverId = null;
  view.hoverId = null;
  verbLabel.hidden = true;
});

canvas.addEventListener("click", (event) => {
  if (!started) return;
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    useHotspot(spot);
  } else if (point.y > 400) {
    walkTarget = Math.max(70, Math.min(1210, point.x));
    pendingAction = null;
  }
});

document.getElementById("dialogue").addEventListener("click", (event) => {
  if (event.target.closest("#choices")) return;
  if (lineQueue.length > 0) advanceLines();
});

function startGame() {
  started = true;
  titleCard.hidden = true;
  playSfx("bell");
  showLine({ who: "Wren", text: "Thirteen minutes to midnight, and the harbour light is dark. Bram first." });
  refreshHud();
}

function restartGame() {
  state = createState();
  selectedItem = null;
  walkTarget = null;
  pendingAction = null;
  lineQueue = [];
  choicesFor = null;
  endingShown = false;
  endingCard.hidden = true;
  view.wrenX = 430;
  focusIndex = -1;
  started = true;
  titleCard.hidden = true;
  showLine({ who: "Wren", text: "Again, then. Thirteen minutes, one dark harbour, no time to waste." });
  refreshHud();
}

function showEnding() {
  endingStats.textContent =
    `Lit at midnight in ${state.actions} actions. Every letter in Saltwick is on its way.`;
  endingCard.hidden = false;
}

document.getElementById("start-button").addEventListener("click", startGame);
document.getElementById("again-button").addEventListener("click", restartGame);
document.getElementById("restart-button").addEventListener("click", restartGame);
document.getElementById("help-button").addEventListener("click", () => {
  helpCard.hidden = !helpCard.hidden;
});
document.getElementById("help-close").addEventListener("click", () => {
  helpCard.hidden = true;
});
document.getElementById("sound-button").addEventListener("click", (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? "✕" : "♪";
  if (!isMuted()) playSfx("click");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "h" || event.key === "H") {
    helpCard.hidden = !helpCard.hidden;
    return;
  }
  if (event.key === "m" || event.key === "M") {
    document.getElementById("sound-button").click();
    return;
  }
  if (event.key === "r" || event.key === "R") {
    restartGame();
    return;
  }
  if (!started) {
    if (event.key === "Enter" || event.key === " ") startGame();
    return;
  }
  const spots = HOTSPOTS[state.scene];
  if (event.key === "Tab") {
    event.preventDefault();
    focusIndex = (focusIndex + (event.shiftKey ? spots.length - 1 : 1)) % spots.length;
    const spot = spots[focusIndex];
    view.focusId = spot.id;
    showLine({
      who: "Look",
      text: selectedItem
        ? `Use the ${ITEMS[selectedItem].name} on the ${spot.label}? Enter to try.`
        : `${spot.verb} the ${spot.label}. Enter to go.`,
    });
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (lineQueue.length > 0) advanceLines();
    else if (focusIndex >= 0) useHotspot(spots[focusIndex]);
  } else if (event.key === "ArrowLeft" || event.key === "a") {
    walkTarget = Math.max(70, view.wrenX - 150);
    pendingAction = null;
  } else if (event.key === "ArrowRight" || event.key === "d") {
    walkTarget = Math.min(1210, view.wrenX + 150);
    pendingAction = null;
  } else if (event.key === "Escape") {
    selectedItem = null;
    helpCard.hidden = true;
    renderInventory();
  } else if (/^[1-6]$/.test(event.key)) {
    const item = state.inventory[Number(event.key) - 1];
    if (item) pickItem(item);
  }
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  view.t += dt;
  if (walkTarget !== null) {
    const dx = walkTarget - view.wrenX;
    if (Math.abs(dx) < 6) {
      view.wrenX = walkTarget;
      walkTarget = null;
      view.walking = false;
      if (pendingAction) {
        const action = pendingAction;
        pendingAction = null;
        action();
      }
    } else {
      view.walking = true;
      view.facing = dx > 0 ? 1 : -1;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), 340 * dt);
      view.wrenX += step;
      view.walkPhase += dt * 11;
      if (Math.sin(view.walkPhase) > 0.96) playSfx("step");
    }
  } else {
    view.walking = false;
  }
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  drawScene(ctx, state, view);
  requestAnimationFrame(frame);
}

// Screenshot staging (?shot=cover and friends) — the real game, mid-story.
const shotName = new URLSearchParams(window.location.search).get("shot");
if (shotName) {
  const staged = applyShot(state, shotName);
  if (staged) {
    started = true;
    titleCard.hidden = true;
    view.wrenX = staged.wrenX;
    view.facing = shotName === "cover" ? -1 : 1;
    showLine({ who: staged.speaker, text: staged.text });
    if (shotName === "ending") {
      endingStats.textContent = "Lit at midnight. Every letter in Saltwick is on its way.";
    }
  }
}

refreshHud();
requestAnimationFrame(frame);
